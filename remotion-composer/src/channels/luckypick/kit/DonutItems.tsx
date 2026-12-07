// Real 3D doughnuts for LuckyPick boards: a flattened torus (or a filled bun) lying tilted toward
// the camera, a top-down photo projected straight down onto it, turning around its own axis like a
// lazy Susan so the hole always shows. Optional loose doughnut holes (glazed spheres) roll over the
// board. One WebGL canvas over the board; 1 world unit = 1 px (orthographic), like SpinItems.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { loadAll, tex } from "./SpinItems";

export type Donut = {
  x: number;
  y: number; // centre, px from the canvas top
  photo: string; // square top-down photo, doughnut filling the frame (staticFile path)
  ring: boolean; // false = filled bun (jelly, Boston cream)
  hole?: number; // hole radius / outer radius (ring only), default 0.3
  scale?: number; // 1 = 190 px across
  tilt?: number; // in-plane rotation, deg
  phase?: number; // frames into the turn at frame 0
};
export type Ball = {
  x: number;
  y: number; // centre on screen
  z?: number; // depth; above the doughnuts by default
  roll: number; // radians rolled (rotation around the axis across the travel direction)
  dir: number; // travel direction on screen, radians (0 = right, -PI/2 = up)
  scale?: number;
  shadow?: number; // 0..1 contact shadow
  socket?: number; // 0..1 dark hole showing behind a seated ball (reads as depth)
};

export const DONUT_R = 95; // outer radius at scale 1
export const DONUT_LEAN = 0.62; // rad the doughnut top leans toward the camera
export const BALL_R = 28;

// Planar top-down UVs: u,v from the vertex's x,y in the doughnut's own plane.
const planarUV = (g: THREE.BufferGeometry, r: number) => {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = 0.5 + p.getX(i) / (2 * r);
    uv[i * 2 + 1] = 0.5 + p.getY(i) / (2 * r);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};

const ringGeo = (hole: number) => {
  const ri = DONUT_R * hole;
  const tube = (DONUT_R - ri) / 2;
  const g = new THREE.TorusGeometry(ri + tube, tube, 32, 96);
  g.scale(1, 1, 0.78); // real doughnuts are flatter than a round tube
  return planarUV(g, DONUT_R);
};
const bunGeo = () => {
  const g = new THREE.SphereGeometry(DONUT_R, 64, 32);
  g.rotateX(Math.PI / 2); // poles on the z axis, so the photo maps onto the top
  g.scale(1, 1, 0.42);
  return planarUV(g, DONUT_R);
};

const DonutMesh: React.FC<{ d: Donut; frame: number; period: number; height: number }> = ({ d, frame, period, height }) => {
  const m = useMemo(() => {
    const geo = d.ring ? ringGeo(d.hole ?? 0.3) : bunGeo();
    const mat = new THREE.MeshPhysicalMaterial({ map: tex(d.photo), roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 });
    return { geo, mat };
  }, [d.photo, d.ring, d.hole]);
  const spin = (((frame + (d.phase ?? 0)) % period) / period) * Math.PI * 2;
  const s = d.scale ?? 1;
  return (
    <group position={[d.x - 540, height / 2 - d.y, 0]} rotation={[0, 0, (-(d.tilt ?? 0) * Math.PI) / 180]} scale={[s, s, s]}>
      <group rotation={[-DONUT_LEAN, 0, 0]}>
        <mesh geometry={m.geo} material={m.mat} rotation={[0, 0, -spin]} />
      </group>
    </group>
  );
};

const BallMesh: React.FC<{ b: Ball; photo: string; height: number }> = ({ b, photo, height }) => {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex(photo), roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }), [photo]);
  const shadowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3a2410", transparent: true, opacity: 0.3, depthWrite: false }), []);
  const s = b.scale ?? 1;
  // roll axis lies in the screen plane, perpendicular to the travel direction (screen y is down, world y is up)
  const axis = new THREE.Vector3(Math.sin(b.dir), Math.cos(b.dir), 0).normalize();
  const q = new THREE.Quaternion().setFromAxisAngle(axis, b.roll);
  return (
    <group position={[b.x - 540, height / 2 - b.y, b.z ?? 300]} scale={[s, s, s]}>
      {(b.shadow ?? 1) > 0.01 && (
        <mesh position={[3, -BALL_R * 0.78, -BALL_R]} scale={[1, 0.36, 1]} material={shadowMat}>
          <circleGeometry args={[BALL_R * 1.05 * (b.shadow ?? 1), 32]} />
        </mesh>
      )}
      {(b.socket ?? 0) > 0.01 && (
        <mesh position={[0, 4, -BALL_R * 1.1]} scale={[1.1, 0.8, 1]}>
          <circleGeometry args={[BALL_R * 1.02, 40]} />
          <meshBasicMaterial color="#2a1405" transparent opacity={0.85 * b.socket!} depthWrite={false} />
        </mesh>
      )}
      <mesh quaternion={q} material={mat}>
        <sphereGeometry args={[BALL_R, 48, 32]} />
      </mesh>
    </group>
  );
};

export const DonutBoard: React.FC<{ items: Donut[]; balls?: Ball[]; ballPhoto?: string; height: number; period?: number }> = ({
  items,
  balls = [],
  ballPhoto,
  height,
  period = 75,
}) => {
  const frame = useCurrentFrame();
  const srcs = useMemo(() => [...new Set([...items.map((i) => i.photo), ...(ballPhoto ? [ballPhoto] : [])])], [items.map((i) => i.photo).join()]);
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("LuckyPick doughnut textures"));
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
      <ambientLight intensity={1.25} />
      <directionalLight position={[-300, 500, 800]} intensity={2.3} />
      <directionalLight position={[400, -200, 300]} intensity={0.5} />
      {items.map((d, i) => (
        <DonutMesh key={i} d={d} frame={frame} period={period} height={height} />
      ))}
      {ballPhoto && balls.map((b, i) => <BallMesh key={`b${i}`} b={b} photo={ballPhoto} height={height} />)}
    </ThreeCanvas>
  );
};
