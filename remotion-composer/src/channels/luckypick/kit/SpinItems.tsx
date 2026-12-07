// Real 3D turntable spin for LuckyPick board items: photo textures on lit boxes,
// one WebGL canvas over the whole board. 1 world unit = 1 px (orthographic camera).
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";

export type SpinItem = {
  x: number; // centre on the 1080-wide canvas, px
  y: number; // centre, px from the top of the canvas
  side: string; // long-side texture (staticFile path)
  end: string; // short-end texture
  top: string; // top/bottom texture
  scale?: number; // 1 = 210 px long bar
  tilt?: number; // in-plane rotation, degrees
  phase?: number; // frames into the turn at frame 0
  dims?: [number, number, number]; // box width, height, depth in px at scale 1 (default: the 210x62x66 bar)
  back?: string; // back-face texture (default: side); real packages have a different back
  pitch?: number; // camera tilt in radians (default 0.42; boxes standing upright read better near 0.15)
  z?: number; // depth in px (negative = behind other items; orthographic, so size is unchanged)
  angle?: number; // radians, overrides the turntable (episodes that drive the turn themselves, e.g. slot reels)
  hold?: number; // 0 = even turn; 0.5-1 = rest front-on, then one smooth full turn mid-period (stagger phases within the rest)
};

// Textures load before the canvas mounts: @remotion/three only redraws on frame
// changes, so a texture arriving after the first draw would leave the box black.
const LOADER = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
export const loadAll = (srcs: string[]) =>
  Promise.all(
    srcs.filter((s) => !cache.has(s)).map(
      (src) =>
        new Promise<void>((ok, fail) =>
          LOADER.load(
            staticFile(src),
            (t) => {
              t.colorSpace = THREE.SRGBColorSpace;
              t.anisotropy = 8;
              cache.set(src, t);
              ok();
            },
            undefined,
            () => fail(new Error(`texture failed: ${src}`)),
          ),
        ),
    ),
  );
export const tex = (src: string) => cache.get(src)!;

const L = 210, HGT = 62, D = 66; // bar size in px at scale 1

const Bar: React.FC<{ it: SpinItem; frame: number; period: number; height: number }> = ({ it, frame, period, height }) => {
  const mats = useMemo(() => {
    const m = (src: string) => new THREE.MeshStandardMaterial({ map: tex(src), roughness: 0.75, metalness: 0 });
    const side = m(it.side), end = m(it.end), top = m(it.top), back = it.back ? m(it.back) : side;
    // BoxGeometry face order: +x, -x, +y, -y, +z, -z
    return [end, end, top, top, side, back];
  }, [it.side, it.end, it.top, it.back]);
  const t = ((((frame + (it.phase ?? 0)) % period) + period) % period) / period;
  // hold > 0: rest front-on (a slight sway) for the first and last hold*0.4 of the period, one smooth full turn between.
  const a = (it.hold ?? 0) * 0.4;
  const u = Math.min(1, Math.max(0, (t - a) / (1 - 2 * a)));
  const angle = it.angle !== undefined ? it.angle : a > 0 ? (u * u * (3 - 2 * u)) * Math.PI * 2 + 0.12 * Math.sin(t * Math.PI * 4) : t * Math.PI * 2;
  const s = it.scale ?? 1;
  return (
    <group position={[it.x - 540, height / 2 - it.y, it.z ?? 0]} rotation={[0, 0, (-(it.tilt ?? 0) * Math.PI) / 180]} scale={[s, s, s]}>
      <group rotation={[it.pitch ?? 0.42, 0, 0]}>
        <mesh rotation={[0, angle, 0]} material={mats}>
          <boxGeometry args={it.dims ?? [L, HGT, D]} />
        </mesh>
      </group>
    </group>
  );
};

export const SpinBoard: React.FC<{ items: SpinItem[]; height: number; period?: number }> = ({
  items,
  height,
  period = 90,
}) => {
  const frame = useCurrentFrame();
  const srcs = useMemo(() => [...new Set(items.flatMap((i) => [i.side, i.end, i.top, ...(i.back ? [i.back] : [])]))], [items.map((i) => i.side + i.back).join()]);
  const [ready, setReady] = useState(() => srcs.every((s) => cache.has(s)));
  const [handle] = useState(() => (ready ? null : delayRender("LuckyPick textures")));
  useEffect(() => {
    if (ready) return;
    loadAll(srcs)
      .then(() => {
        setReady(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [ready]);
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
      <ambientLight intensity={1.5} />
      <directionalLight position={[-300, 500, 800]} intensity={2.2} />
      <directionalLight position={[400, -200, 300]} intensity={0.5} />
      {items.map((it, i) => (
        <Bar key={i} it={it} frame={frame} period={period} height={height} />
      ))}
    </ThreeCanvas>
  );
};
