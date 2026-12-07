// Real 3D moulded fruit jellies for LuckyPick boards: a fluted castle-mould jelly with a photo
// texture (fruit pieces), glossy clearcoat with room reflections and a fake backlit glow, on a
// glass saucer, turning; plus a photoreal jelly-hand sprite on a bending mesh with a frosted
// silicone mould that rolls up and down it. One WebGL canvas, 1 world unit = 1 px (orthographic).
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loadAll, tex } from "./SpinItems";

export type JellyItem = {
  x: number; // centre of the saucer, px from the canvas left
  y: number; // saucer (jelly base) line, px from the canvas top
  tex: string; // jelly surface texture (staticFile path)
  scale?: number;
  tilt?: number; // in-plane art tilt, deg
  phase?: number; // frames into the turn at frame 0
  period?: number; // frames per turn
  squash?: number; // + compress, - stretch (fraction of height)
  sway?: number; // deg, rocks around the base
  seed?: number;
};

// The jelly hand: a sprite on a bending mesh. Angles in deg, negative = lean left.
export type JellyHand = {
  x: number; // wrist pivot x, px
  y: number; // base (bottom of the sprite) y, px
  height: number; // sprite height on screen, px
  src: string;
  mould: string;
  angle: number; // palm tilt from the wrist
  tipLag: number; // extra fingertip bend
  stretch: number; // 1 = normal length above the wrist
  shear: number; // px at the fingertips (idle jelly drift)
  yaw: number; // deg, slow turn
  cut: number; // 0 = mould fully on, 1 = mould off; the mould covers v > cut
  squash?: number; // whole-hand compression (mould slap)
  mouldOpacity?: number;
};

const PIVOT = 0.17; // wrist pivot, fraction of the sprite height from its base
const ASPECT = 374 / 560; // hand.png width / height

const wrapped = (src: string, rx: number, ry: number) => {
  const t = tex(src).clone();
  t.wrapS = THREE.MirroredRepeatWrapping;
  t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
};

// Castle-mould profile (r, y) in px at scale 1, then vertical flutes around it.
const jellyGeo = (seed: number) => {
  const prof: [number, number][] = [
    [0.01, 0], [54, 0], [57, 4], [56, 14], [52, 22], [54, 34], [53, 46], [47, 54], [46, 66], [47, 76], [41, 84], [36, 94], [28, 103], [16, 109], [0.01, 111],
  ];
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  const flutes = 10 + (seed % 2) * 2;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const th = Math.atan2(v.x, v.z);
    const k = 1 + 0.07 * Math.cos(flutes * th) * Math.min(1, v.y / 10);
    pos.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  g.computeVertexNormals();
  return g;
};

const saucerGeo = () =>
  new THREE.LatheGeometry(
    ([[0.01, 0], [62, 0], [72, 3], [80, 8], [84, 11], [83, 13], [76, 10], [64, 6], [0.01, 5]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r, y)),
    72,
  );

const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  return null;
};

const Jelly: React.FC<{ it: JellyItem; frame: number; height: number; saucer: THREE.BufferGeometry; glass: THREE.Material }> = ({ it, frame, height, saucer, glass }) => {
  const m = useMemo(() => {
    const map = wrapped(it.tex, 3, 1);
    const mat = new THREE.MeshPhysicalMaterial({
      map,
      emissiveMap: map,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.2, // light passing through from the backlit counter
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 0.9,
      sheen: 0.3,
    });
    return { mat, geo: jellyGeo(it.seed ?? 1) };
  }, [it.tex, it.seed]);
  const period = it.period ?? 150;
  const angle = (((frame + (it.phase ?? 0)) % period) / period) * Math.PI * 2;
  const s = it.scale ?? 1;
  const q = it.squash ?? 0;
  return (
    <group position={[it.x - 540, height / 2 - it.y, 0]} rotation={[0, 0, (-(it.tilt ?? 0) * Math.PI) / 180]} scale={[s, s, s]}>
      <group rotation={[0.34, 0, 0]}>
        <mesh geometry={saucer} material={glass} position={[0, -6, 0]} />
        <group rotation={[0, 0, (-(it.sway ?? 0) * Math.PI) / 180]} scale={[1 + q * 0.5, 1 - q, 1 + q * 0.5]}>
          <mesh geometry={m.geo} material={m.mat} rotation={[0, angle, 0]} />
        </group>
      </group>
    </group>
  );
};

// Bend: every vertex above the wrist turns about the pivot by an angle that grows over the
// wrist (0.17-0.42) and then holds, so the palm swings as one piece; fingertips add tipLag.
const deform = (h: JellyHand, u: number, v: number): [number, number] => {
  const H = h.height, Wd = H * ASPECT;
  let x = (u - 0.5) * Wd;
  let y = v * H;
  const py = PIVOT * H;
  if (v > PIVOT) {
    y = py + (y - py) * h.stretch;
    const w = Math.min(1, (v - PIVOT) / 0.25);
    const ws = w * w * (3 - 2 * w);
    const tip = Math.max(0, (v - 0.6) / 0.4);
    const a = (-(h.angle * ws + h.tipLag * tip * tip) * Math.PI) / 180; // screen: negative angle leans left
    const dx = x, dy = y - py;
    x = dx * Math.cos(a) - dy * Math.sin(a);
    y = py + dx * Math.sin(a) + dy * Math.cos(a);
    x += h.shear * v * v;
  }
  y *= 1 - (h.squash ?? 0);
  return [x, y];
};

const NU = 14, NV = 36;
const meshGeo = () => {
  const g = new THREE.BufferGeometry();
  const idx: number[] = [];
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  g.setIndex(idx);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 2), 2));
  return g;
};
// Fill a grid covering v0..v1 of the sprite; `geoV` lets the mould sit on the hand's shape.
const fill = (g: THREE.BufferGeometry, h: JellyHand, v0: number, v1: number, grow = 1) => {
  const p = g.attributes.position as THREE.BufferAttribute, t = g.attributes.uv as THREE.BufferAttribute;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const k = j * (NU + 1) + i, u = i / NU, v = v0 + (v1 - v0) * (j / NV);
    const [x, y] = deform(h, 0.5 + (u - 0.5) * grow, v);
    p.setXYZ(k, x, y, 0);
    t.setXY(k, u, v);
  }
  p.needsUpdate = true;
  t.needsUpdate = true;
  g.computeBoundingSphere();
};

const Hand: React.FC<{ h: JellyHand; height: number }> = ({ h, height }) => {
  const r = useMemo(() => {
    const basic = (src: string) => {
      const t = tex(src);
      return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
    };
    const under = basic(h.mould);
    under.color.set("#7d8f9b");
    return { hand: basic(h.src), mould: basic(h.mould), roll: basic(h.mould), under, g1: meshGeo(), g2: meshGeo(), g3: meshGeo(), g4: meshGeo() };
  }, [h.src, h.mould]);
  fill(r.g1, h, 0, 1);
  const on = h.cut < 0.995;
  if (on) {
    fill(r.g2, h, Math.max(0, h.cut), 1);
    // rolled cuff: the band of mould just above the cut, drawn wider and thicker
    // a 6 px lip with a 2 px shaded underside (ChatGPT review lp7-review)
    fill(r.g3, h, Math.max(0, h.cut - 0.012), Math.min(1, h.cut + 0.022), 1.14);
    fill(r.g4, h, Math.max(0, h.cut - 0.024), Math.max(0, h.cut - 0.012), 1.12);
  }
  r.mould.opacity = h.mouldOpacity ?? 0.92;
  r.roll.color.set("#f4fbff");
  return (
    <group position={[h.x - 540, height / 2 - h.y, 10]} rotation={[0, (h.yaw * Math.PI) / 180, 0]}>
      <mesh geometry={r.g1} material={r.hand} renderOrder={1} />
      {on && <mesh geometry={r.g2} material={r.mould} renderOrder={2} />}
      {on && h.cut > 0.01 && <mesh geometry={r.g4} material={r.under} renderOrder={3} />}
      {on && h.cut > 0.01 && <mesh geometry={r.g3} material={r.roll} renderOrder={4} />}
    </group>
  );
};

export const JellyBoard: React.FC<{ items: JellyItem[]; hand?: JellyHand; handSaucer?: { x: number; y: number }; height: number }> = ({ items, hand, handSaucer, height }) => {
  const frame = useCurrentFrame();
  const srcs = useMemo(() => [...new Set([...items.map((i) => i.tex), ...(hand ? [hand.src, hand.mould] : [])])], []);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("LuckyPick jelly textures"));
  useEffect(() => {
    loadAll(srcs)
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, []);
  const shared = useMemo(
    () => ({
      saucer: saucerGeo(),
      glass: new THREE.MeshPhysicalMaterial({ color: "#eaf6fb", roughness: 0.03, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.38, envMapIntensity: 1.6, side: THREE.DoubleSide }),
    }),
    [],
  );
  if (!ready) return null;
  return (
    <ThreeCanvas
      width={1080}
      height={height}
      orthographic
      camera={{ zoom: 1, position: [0, 0, 1000], near: 1, far: 3000 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}
      style={{ position: "absolute", left: 0, top: 0, zIndex: 2, pointerEvents: "none" }}
    >
      <Env />
      <ambientLight intensity={0.9} />
      <directionalLight position={[-300, 500, 800]} intensity={1.8} />
      <directionalLight position={[200, 300, -600]} intensity={1.6} />
      {items.map((it, i) => (
        <Jelly key={i} it={it} frame={frame} height={height} saucer={shared.saucer} glass={shared.glass} />
      ))}
      {handSaucer && (
        <group position={[handSaucer.x - 540, height / 2 - handSaucer.y, 0]} rotation={[0.34, 0, 0]} scale={[0.9, 0.9, 0.9]}>
          <mesh geometry={shared.saucer} material={shared.glass} position={[0, -6, 0]} />
        </group>
      )}
      {hand && <Hand h={hand} height={height} />}
    </ThreeCanvas>
  );
};
