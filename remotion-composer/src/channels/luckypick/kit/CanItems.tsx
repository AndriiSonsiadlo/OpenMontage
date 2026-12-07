// Real 3D drink cans for LuckyPick boards (rules v2, owner 2026-12-07: real products in their real
// packages, turning around themselves). A cylinder carries the product's full printed wrap (a flat
// texture, logo in the middle), with a brushed-aluminium lid and base. One WebGL canvas over the board;
// 1 world unit = 1 px (orthographic), like SpinItems.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { loadAll, tex } from "./SpinItems";

export type CanItem = {
  x: number; // can axis, px on the 1080-wide canvas
  y: number; // base of the can, px from the canvas top
  wrap: string; // full printed wrap, logo centred (staticFile path)
  scale?: number; // 1 = 104 px wide, 176 px tall (a 330 ml can)
  phase?: number; // frames into the turn at frame 0
};

const R = 52, HGT = 176;
const METAL = new THREE.MeshStandardMaterial({ color: "#D9DDE1", metalness: 0.9, roughness: 0.32 });
const DARK = new THREE.MeshStandardMaterial({ color: "#9EA4AA", metalness: 0.9, roughness: 0.4 });

const Can: React.FC<{ it: CanItem; frame: number; period: number; height: number }> = ({ it, frame, period, height }) => {
  const wrap = useMemo(() => {
    const t = tex(it.wrap);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    // Show the logo part of the wrap on the front half (real wraps put nutrition panels at the edges).
    t.repeat.set(0.62, 1);
    t.offset.set(0.19, 0);
    return new THREE.MeshStandardMaterial({ map: t, metalness: 0.35, roughness: 0.38 });
  }, [it.wrap]);
  // One full turn per period; theta starts at pi so the wrap's centre (the logo) faces the camera at angle 0.
  // Eased: slow while the logo faces the camera, quick through the back (the board reads on any frame).
  const t = (((frame + (it.phase ?? 0)) % period) + period) % period / period;
  const angle = (t - (0.75 * Math.sin(t * Math.PI * 2)) / (Math.PI * 2)) * Math.PI * 2;
  const s = it.scale ?? 1;
  const body = HGT - 22;
  return (
    <group position={[it.x - 540, height / 2 - it.y, 0]} scale={[s, s, s]}>
      <group rotation={[0.16, 0, 0]}>
        <group rotation={[0, angle, 0]}>
          <mesh position={[0, 11 + body / 2, 0]} material={wrap}>
            <cylinderGeometry args={[R, R, body, 64, 1, true, Math.PI, Math.PI * 2]} />
          </mesh>
          {/* shoulder and lid */}
          <mesh position={[0, HGT - 7.5, 0]} material={METAL}>
            <cylinderGeometry args={[R * 0.84, R, 15, 64]} />
          </mesh>
          <mesh position={[0, HGT + 0.5, 0]} material={DARK}>
            <cylinderGeometry args={[R * 0.8, R * 0.84, 2, 64]} />
          </mesh>
          <mesh position={[R * 0.25, HGT + 2, 0]} rotation={[0, 0, 0]} material={METAL}>
            <boxGeometry args={[R * 0.55, 2, R * 0.28]} />
          </mesh>
          {/* base */}
          <mesh position={[0, 5.5, 0]} material={METAL}>
            <cylinderGeometry args={[R, R * 0.82, 11, 64]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const CanBoard: React.FC<{ items: CanItem[]; height: number; period: number }> = ({ items, height, period }) => {
  const frame = useCurrentFrame();
  const srcs = useMemo(() => [...new Set(items.map((i) => i.wrap))], [items.map((i) => i.wrap).join()]);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("LuckyPick can wraps"));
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
      <ambientLight intensity={1.6} />
      <directionalLight position={[-300, 500, 800]} intensity={2.0} />
      <directionalLight position={[500, 100, 300]} intensity={0.8} />
      {items.map((it, i) => (
        <Can key={i} it={it} frame={frame} period={period} height={height} />
      ))}
    </ThreeCanvas>
  );
};
