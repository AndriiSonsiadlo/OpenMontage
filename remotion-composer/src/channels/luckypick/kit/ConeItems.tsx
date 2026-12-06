// Real 3D turntable ice cream cones for LuckyPick boards: a waffle cone, a lumpy scoop with a
// photo texture (mirrored so the wrap has no seam) and one off-centre topping, so the turn reads.
// One WebGL canvas over the board; 1 world unit = 1 px (orthographic), like SpinItems.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { loadAll, tex } from "./SpinItems";

export type Topping = "stick" | "cherry" | "curl" | "none";
export type ConeItem = {
  x: number;
  y: number; // centre of the whole cone, px from the canvas top
  scoop: string; // scoop surface texture (staticFile path)
  waffle: string; // cone texture
  topping?: Topping;
  scoopScale?: number; // 0 = scoop gone (licked off), 1 = full
  scale?: number;
  tilt?: number; // in-plane rotation, deg
  phase?: number; // frames into the turn at frame 0
  seed?: number; // scoop lump shape
  noCone?: boolean; // a scoop on its own (flying out of a cone)
};

const wrapped = (src: string, rx: number, ry: number) => {
  const t = tex(src).clone();
  t.wrapS = THREE.MirroredRepeatWrapping;
  t.wrapT = THREE.MirroredRepeatWrapping;
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
};

// Lumpy scoop: sphere pushed out by a few low-frequency waves, bottom squashed into a ruffled lip.
const scoopGeo = (seed: number) => {
  const g = new THREE.SphereGeometry(60, 64, 48);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const th = Math.atan2(v.z, v.x), ph = Math.acos(v.y);
    let r = 1 + 0.05 * Math.sin(5 * th + seed) * Math.sin(3 * ph + seed * 0.7) + 0.03 * Math.sin(9 * th + 2 * ph + seed * 1.9);
    if (v.y < -0.2) r *= 1 + 0.07 * Math.sin(14 * th + seed); // ruffled lip where the scoop sits on the cone
    v.multiplyScalar(60 * r);
    if (v.y < 0) v.y *= 0.62;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};

const Cone: React.FC<{ it: ConeItem; frame: number; period: number; height: number }> = ({ it, frame, period, height }) => {
  const m = useMemo(() => {
    const scoopMat = new THREE.MeshStandardMaterial({ map: wrapped(it.scoop, 2, 1), roughness: 0.62, metalness: 0 });
    const coneMat = new THREE.MeshStandardMaterial({ map: wrapped(it.waffle, 3, 1.4), roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
    const stickMat = new THREE.MeshStandardMaterial({ map: wrapped(it.waffle, 0.4, 1), roughness: 0.8, color: "#c98a4a" });
    const curlMat = new THREE.MeshPhysicalMaterial({ color: "#b8670f", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 });
    const cherryMat = new THREE.MeshPhysicalMaterial({ color: "#b5101c", roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });
    return { scoopMat, coneMat, stickMat, cherryMat, curlMat, geo: scoopGeo(it.seed ?? 1) };
  }, [it.scoop, it.waffle, it.seed]);
  const angle = (((frame + (it.phase ?? 0)) % period) / period) * Math.PI * 2;
  const s = it.scale ?? 1;
  const ss = it.scoopScale ?? 1;
  return (
    <group position={[it.x - 540, height / 2 - it.y, 0]} rotation={[0, 0, (-(it.tilt ?? 0) * Math.PI) / 180]} scale={[s, s, s]}>
      <group rotation={[0.32, 0, 0]}>
        <group rotation={[0, angle, 0]}>
          {/* cone: tip down, open mouth at y=10 */}
          {!it.noCone && <>
          <mesh position={[0, -55, 0]} rotation={[Math.PI, 0, 0]} material={m.coneMat}>
            <coneGeometry args={[50, 130, 48, 1, true]} />
          </mesh>
          <mesh position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.coneMat}>
            <torusGeometry args={[50, 5, 12, 48]} />
          </mesh>
          </>}
          {ss > 0.01 && (
            <group position={[0, 10 + 30 * ss, 0]} scale={[ss, ss, ss]}>
              <mesh geometry={m.geo} material={m.scoopMat} />
              {it.topping === "stick" && (
                <mesh position={[22, 58, 8]} rotation={[0.2, 0, -0.45]} material={m.stickMat}>
                  <cylinderGeometry args={[7, 7, 80, 16]} />
                </mesh>
              )}
              {it.topping === "curl" && (
                <mesh position={[30, 52, 14]} rotation={[0.3, 0.4, 0.2]} material={m.curlMat}>
                  <torusGeometry args={[16, 5, 12, 32, Math.PI * 1.5]} />
                </mesh>
              )}
              {it.topping === "cherry" && (
                <mesh position={[14, 56, 18]} material={m.cherryMat}>
                  <sphereGeometry args={[14, 24, 16]} />
                </mesh>
              )}
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

export const ConeBoard: React.FC<{ items: ConeItem[]; height: number; period?: number }> = ({ items, height, period = 75 }) => {
  const frame = useCurrentFrame();
  const srcs = useMemo(() => [...new Set(items.flatMap((i) => [i.scoop, i.waffle]))], [items.map((i) => i.scoop).join()]);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("LuckyPick cone textures"));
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
      <ambientLight intensity={1.2} />
      <directionalLight position={[-300, 500, 800]} intensity={2.4} />
      <directionalLight position={[400, -200, 300]} intensity={0.6} />
      {items.map((it, i) => (
        <Cone key={i} it={it} frame={frame} period={period} height={height} />
      ))}
    </ThreeCanvas>
  );
};
