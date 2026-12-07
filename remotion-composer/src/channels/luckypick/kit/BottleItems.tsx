// Real 3D turntable soda bottles for LuckyPick boards: clear lathe glass with environment
// reflections, tinted liquid with rising bubbles, a crown cap and a one-sided paper label so
// the turn reads. Optional: something floating inside (a pickle) and a backlight (`lit`) that
// turns the liquid translucent so the inside reads as a silhouette.
// One WebGL canvas over the board; 1 world unit = 1 px (orthographic), like SpinItems.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loadAll, tex } from "./SpinItems";

export type BottleItem = {
  x: number; // bottle axis, px on the 1080-wide canvas
  y: number; // base of the bottle, px from the canvas top
  liquid: string; // soda colour
  murk?: number; // 0 clear .. 1 opaque liquid
  cap: string; // crown cap colour
  band: string; // label stripe colour
  labelImg?: string; // real product label (flat print, staticFile path); replaces the plain stripe label
  scale?: number; // 1 = 196 px tall
  tilt?: number; // in-plane rest angle, deg
  phase?: number; // frames into the turn at frame 0
  inside?: string; // texture of a pickle floating inside (staticFile path)
  lit?: number; // 0..1 backlight
};

// Classic soda bottle profile (radius, height), base at y=0.
const PROFILE: [number, number][] = [
  [0, 0], [26, 0], [30, 2], [32, 8], [32.5, 70], [32, 104], [30, 116], [25, 132], [18, 147], [13.5, 160],
  [12.5, 174], [13.5, 181], [15.5, 183], [15.5, 188], [13, 190],
];
const FILL = 150;
const WIDE = 1.22; // a chubby vintage fountain bottle reads better in a 290 px cell
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * WIDE, y)), 56);
const GLASS = lathe(PROFILE);
const LIQUID_BASE: [number, number][] = [[0, 3], [27, 3]];
const LIQUID_GEO = lathe([...LIQUID_BASE, ...PROFILE.filter(([, y]) => y > 3 && y < FILL).map(([r, y]): [number, number] => [r - 2.6, y]), [10.9, FILL], [0, FILL]]);

// Pickle: a bumpy, slightly bent capsule.
const pickleGeo = () => {
  const g = new THREE.CapsuleGeometry(17, 82, 10, 28);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const th = Math.atan2(v.z, v.x);
    const wart = Math.pow(Math.max(0, Math.sin(5 * th + v.y * 0.5) * Math.sin(v.y * 0.62 + 1.3)), 3); // knobbly warts
    const bump = 1 + 0.22 * wart + 0.05 * Math.sin(11 * th - v.y * 0.3);
    const taper = 1 - 0.12 * Math.pow(v.y / 50, 2) - (v.y > 0 ? 0.22 * Math.pow(v.y / 58, 3) : 0); // one end narrower
    v.x *= bump * taper;
    v.z *= bump * taper;
    v.x += 0.009 * v.y * v.y - 9 + 0.06 * v.y; // crooked banana bend
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

const labelTexture = (band: string) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d")!;
  x.fillStyle = "#F3EAD6";
  x.fillRect(0, 0, 256, 128);
  x.fillStyle = band;
  x.fillRect(0, 44, 256, 40);
  x.fillStyle = "rgba(60,40,20,0.55)";
  x.fillRect(0, 34, 256, 3);
  x.fillRect(0, 91, 256, 3);
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(120,90,60,${Math.random() * 0.05})`;
    x.fillRect(Math.random() * 256, Math.random() * 128, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  return null;
};

// Glass edge: a fresnel rim (dark at grazing angles, clear face-on) so clear glass reads on a white wall.
const RIM = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {},
  vertexShader: `varying vec3 vN; varying vec3 vV;
    void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV;
    void main() { float f = pow(1.0 - abs(dot(normalize(vN), vec3(0.0, 0.0, 1.0))), 2.2);
      gl_FragColor = vec4(0.16, 0.24, 0.22, clamp(f * 0.85, 0.0, 0.8)); }`,
});

const rand = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

const Bottle: React.FC<{ it: BottleItem; i: number; frame: number; period: number; height: number }> = ({ it, i, frame, period, height }) => {
  const lit = it.lit ?? 0;
  const m = useMemo(() => {
    const glass = new THREE.MeshPhysicalMaterial({
      color: "#F4FBF8", roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
      transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.8,
    });
    const liquid = new THREE.MeshPhysicalMaterial({
      color: it.liquid, roughness: 0.2, envMapIntensity: 0.35, transparent: true, depthWrite: false, emissive: new THREE.Color(it.liquid),
    });
    // far wall of the liquid: what glows behind the floating thing when backlit
    const liquidBack = new THREE.MeshBasicMaterial({ color: it.liquid, transparent: true, depthWrite: false, side: THREE.BackSide });
    const cap = new THREE.MeshStandardMaterial({ color: it.cap, metalness: 0.85, roughness: 0.28 });
    const label = new THREE.MeshStandardMaterial({ map: it.labelImg ? tex(it.labelImg) : labelTexture(it.band), roughness: 0.7, side: THREE.DoubleSide });
    if (it.labelImg) label.map!.colorSpace = THREE.SRGBColorSpace;
    const bubble = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
    const pickle = it.inside ? new THREE.MeshStandardMaterial({ map: tex(it.inside), roughness: 0.45 }) : null;
    return { glass, liquid, liquidBack, cap, label, bubble, pickle, pickleGeo: it.inside ? pickleGeo() : null };
  }, [it.liquid, it.cap, it.band, it.inside, it.labelImg]);
  const murk = it.murk ?? 0.35;
  m.liquid.opacity = THREE.MathUtils.lerp(0.78 + 0.21 * murk, 0.22, lit);
  m.liquid.emissiveIntensity = 0.03 + 0.25 * lit;
  m.liquidBack.opacity = 0.9 * lit;
  m.liquidBack.color.set("#D8F06A").lerp(new THREE.Color("#FFF8C8"), 0.35 * lit);
  if (m.pickle) m.pickle.color.set("#FFFFFF").lerp(new THREE.Color("#050A02"), lit); // backlit: it goes dark
  const angle = (((frame + (it.phase ?? 0)) % period) / period) * Math.PI * 2;
  const s = it.scale ?? 1;
  const bubbles = Array.from({ length: 9 }, (_, k) => {
    const cycles = 2 + (k % 2); // whole cycles per loop, so the seam is clean
    const t = ((frame / period) * cycles + rand(i * 31 + k)) % 1;
    const r = 6 + rand(k + i * 7) * 24, a = rand(k * 3 + i) * Math.PI * 2;
    return { p: [Math.cos(a) * r, 8 + t * (FILL - 30), Math.sin(a) * r] as [number, number, number], s: 1.2 + rand(k + 9 * i) * 1.6 };
  });
  return (
    <group position={[it.x - 540, height / 2 - it.y, 0]} rotation={[0, 0, (-(it.tilt ?? 0) * Math.PI) / 180]} scale={[s, s, s]}>
      <group rotation={[0.1, 0, 0]}>
        <group rotation={[0, angle, 0]}>
          {m.pickle && m.pickleGeo && (
            <mesh geometry={m.pickleGeo} material={m.pickle} position={[3, 74, 0]} rotation={[0.1, 0.3, 0.16]} renderOrder={0} />
          )}
          {lit > 0 && <mesh geometry={LIQUID_GEO} material={m.liquidBack} renderOrder={1} />}
          <mesh geometry={LIQUID_GEO} material={m.liquid} renderOrder={1} />
          {bubbles.map((b, k) => (
            <mesh key={k} position={b.p} material={m.bubble} renderOrder={2}>
              <sphereGeometry args={[b.s, 8, 6]} />
            </mesh>
          ))}
          <mesh position={[0, it.labelImg ? 56 : 52, 0]} material={m.label}>
            <cylinderGeometry args={[33.2 * WIDE, 33.2 * WIDE, it.labelImg ? 64 : 50, 40, 1, true, -1.15, 2.3]} />
          </mesh>
          <mesh geometry={GLASS} material={m.glass} renderOrder={3} />
          <mesh geometry={GLASS} material={RIM} renderOrder={4} />
          <mesh position={[0, 191.5, 0]} material={m.cap}>
            <cylinderGeometry args={[15.2 * WIDE, 16.4 * WIDE, 8, 21]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const BottleBoard: React.FC<{ items: BottleItem[]; height: number; period: number; backlight?: { x: number; y: number; on: number } }> = ({
  items,
  height,
  period,
  backlight,
}) => {
  const frame = useCurrentFrame();
  const srcs = useMemo(() => [...new Set(items.flatMap((i) => [...(i.inside ? [i.inside] : []), ...(i.labelImg ? [i.labelImg] : [])]))], []);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("LuckyPick bottle textures"));
  useEffect(() => {
    loadAll(srcs)
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, []);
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
      <ambientLight intensity={0.55} />
      <directionalLight position={[-300, 500, 800]} intensity={1.5} />
      <directionalLight position={[400, -200, 300]} intensity={0.5} />
      {backlight && backlight.on > 0 && (
        <pointLight position={[backlight.x - 540, height / 2 - backlight.y, -120]} intensity={backlight.on * 4} distance={260} decay={0} color="#FFF1C4" />
      )}
      {items.map((it, i) => (
        <Bottle key={i} it={it} i={i} frame={frame} period={period} height={height} />
      ))}
    </ThreeCanvas>
  );
};
