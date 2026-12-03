// Review stills for the new hillside set: frame 0 = golden afternoon at the fold, frame 1 = dusk on the ridge.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { Film, drawPerson, drawLamb, LAMB_W, SHEPHERD } from "../kit";

const lamb = (key: string, o: any, x: number, y: number, z: number, h = 1.9) =>
  ({ key, draw: (p: any) => { p.g.translate(0, 540); drawLamb(p, o); }, x, y, z, dw: LAMB_W, h, res: 600 });

const shots = [
  { set: "hillside", light: "golden", cam: { pos: [4, 1.7, 17], look: [-4, 1.0, 4], fov: 40 },
    actors: [
      { key: "sh", draw: (p: any) => drawPerson(p, SHEPHERD, { expr: "warm", facing: -1, armR: { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" } }), x: -1.5, y: 0, z: 9 },
      ...[[-7, 5], [-5, 7.5], [-8.5, 8], [-4, 4], [-6.5, 3], [-3.2, 6.4]].map(([x, z], i) => lamb(`f${i}`, { mood: "calm", look: i % 2 ? -0.5 : 0 }, x, 0, z, 1.7)),
    ],
    shadowAt: [-4, 0, 6], shadowExt: 14, dof: { focus: 8, cinf: 3 } },
  { set: "hillside", light: "dusk", cam: { pos: [11, 3.3, -46.5], look: [14, 2.8, -52], fov: 36 },
    actors: [lamb("lost", { mood: "lost", look: -0.3, dirty: 0.6 }, 14, 2.3, -51.5, 1.9)],
    shadowAt: [14, 2.3, -52], shadowExt: 8, dof: { focus: 9, cinf: 3 } },
];

const Driver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => film.render({ A: shots[Math.min(frame, shots.length - 1)], fx: {} }, frame), 1);
  return null;
};
export const HillsideTest: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1920} height={1080} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver />
    </ThreeCanvas>
  </AbsoluteFill>
);
