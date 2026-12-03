// Review stills for the Lost Sheep journey world, framed like the planned Short (9:16).
// frame i = shot i below.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { Film, drawPerson, drawLamb, drawCarry, LAMB_W, SHEPHERD } from "../kit";

const lamb = (key: string, o: any, x: number, y: number, z: number, h = 1.9) =>
  ({ key, draw: (p: any) => { p.g.translate(0, 540); drawLamb(p, o); }, x, y, z, dw: LAMB_W, h, res: 900 });
const sh = (key: string, o: any, x: number, y: number, z: number) => ({ key, draw: (p: any) => drawPerson(p, SHEPHERD, o), x, y, z });
const staff = { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" };
const flock = (cx: number, cz: number, n: number, seed = 1) => Array.from({ length: n }, (_, i) => {
  const a = i * 2.39 + seed, d = 0.8 + Math.sqrt(i) * 0.95;
  return lamb(`fl${seed}-${i}`, { mood: i % 4 ? "calm" : "joy", look: (i % 3 - 1) * 0.4, step: i * 0.3 }, cx + Math.cos(a) * d, 0, cz + Math.sin(a) * d * 0.7, 1.7);
});

const shots: any[] = [
  // 1 hook: lamb fills the frame at the fork, golden; flock small behind
  { set: "hillside", light: "golden", cam: { pos: [-15.4, 0.9, 6.0], look: [-17.4, 0.65, 3.4], fov: 40 },
    actors: [lamb("hero", { mood: "calm", look: 0.3 }, -17, 0, 3.6), ...flock(-6, 1, 7, 3)], shadowAt: [-14, 0, 3], shadowExt: 12, dof: { focus: 3.2, cinf: 4 } },
  // 2 fold: crane over the fenced fold, shepherd at the gate counting
  { set: "hillside", light: "golden", cam: { pos: [6, 6.5, 14], look: [0, 0.5, -2], fov: 42 },
    actors: [sh("sh", { expr: "squint", facing: -1, armR: staff }, 0.9, 0, 3.6), ...flock(0, -4, 18, 1)], shadowAt: [0, 0, -2], shadowExt: 14, dof: { focus: 13, cinf: 1.5 } },
  // 3 olive grove at dusk, shepherd walking
  { set: "hillside", light: "sunset", cam: { pos: [34, 1.3, 5.2], look: [38.5, 1.3, 1], fov: 42 },
    actors: [sh("sh", { expr: "lost", facing: 1, mode: "walk", phase: 0.25 }, 38, 0, 1)], shadowAt: [38, 0, 1], shadowExt: 12, dof: { focus: 5.5, cinf: 3 } },
  // 4 stream: crossing the stones
  { set: "hillside", light: "twilight", cam: { pos: [61, 0.9, 5], look: [64.2, 0.9, 0.2], fov: 44 },
    actors: [sh("sh", { expr: "squint", facing: 1, mode: "walk", phase: 0.5 }, 64, 0.25, 0.1)], shadowAt: [64, 0, 0], shadowExt: 10, dof: { focus: 5.4, cinf: 3 } },
  // 5 thorns: a tuft of wool on a thorn, shepherd behind
  { set: "hillside", light: "twilight", cam: { pos: [82, 1.1, 4.4], look: [86, 1.1, 1], fov: 40 },
    actors: [sh("sh", { expr: "sad", facing: 1, armR: { e: [0.4, 0.1], h: [0.55, -0.2], front: true } }, 86, 0, 1)], shadowAt: [86, 0, 1], shadowExt: 10, dof: { focus: 5, cinf: 3 } },
  // 6 gorge: tall walls, night falling, shepherd small and alone
  { set: "hillside", light: "moonlit", cam: { pos: [108, 1.2, 0.5], look: [124, 3.2, 0], fov: 50 },
    actors: [sh("sh", { back: true, mode: "walk", phase: 0.1 }, 116, 0, 0.2)], shadowAt: [118, 0, 0], shadowExt: 14, dof: { focus: 8, cinf: 2 } },
  // 7 ledge: the lost lamb, close and big
  { set: "hillside", light: "moonlit", cam: { pos: [145.5, 5.9, 2.6], look: [146, 5.8, -0.8], fov: 38 },
    actors: [lamb("lost", { mood: "lost", look: -0.2, dirty: 0.7 }, 146, 5.25, -0.6)], shadowAt: [146, 5.2, -0.6], shadowExt: 6, dof: { focus: 3.4, cinf: 4 } },
  // 8 the carry, low angle under the night sky
  { set: "hillside", light: "moonlit", cam: { pos: [144.6, 6.0, 3.4], look: [146, 6.4, -0.4], fov: 40 },
    actors: [{ key: "carry", draw: (p: any) => drawCarry(p, SHEPHERD, { expr: "joy", lambMood: "joy" }), x: 146, y: 5.25, z: -0.4 }], shadowAt: [146, 5.2, -0.4], shadowExt: 6, dof: { focus: 4.5, cinf: 3 } },
];

const Driver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => film.render({ A: shots[Math.min(frame, shots.length - 1)], fx: { motes: 0.4, motesCol: "#ffe2a8", motesUp: 0.2 } }, frame), 1);
  return null;
};
export const HILL_SHOTS = shots.length;
export const HillsideTest: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver />
    </ThreeCanvas>
  </AbsoluteFill>
);

// Motion sample (90 frames): the hook (camera tracks the walking lamb) then the lost lamb at night (slow push-in, blink).
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => t * t * (3 - 2 * t);
const motionAt = (f: number) => {
  if (f < 45) {
    const t = sm(f / 44), lx = lerp(-17.6, -16.4, f / 44);
    return { ...shots[0], cam: { pos: [lerp(-15.8, -14.6, t), lerp(0.85, 0.95, t), lerp(6.4, 5.7, t)], look: [lx - 0.4, 0.65, 3.4], fov: lerp(42, 38, t) },
      actors: [lamb(`hero${f}`, { mood: "calm", look: 0.3 * Math.sin(f / 9), step: f / 14 }, lx, 0, 3.6), ...shots[0].actors.slice(1)],
      fx: { motes: 0.5, motesCol: "#ffe2a8", motesUp: 0.2, leak: 0.25, leakCol: "#ffb070" } };
  }
  const g = f - 45, t = sm(g / 44);
  return { ...shots[6], cam: { pos: [145.5, lerp(6.1, 5.85, t), lerp(3.4, 2.2, t)], look: [146, 5.8, -0.8], fov: lerp(40, 34, t) },
    actors: [lamb(`lost${g}`, { mood: "lost", look: -0.2, dirty: 0.7, blink: g > 28 && g < 33 ? 1 : 0 }, 146, 5.25, -0.6)],
    fx: { motes: 0.3, motesCol: "#cdd8ff", motesUp: -0.3, grain: 0.04 } };
};
const MotionDriver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => { const st: any = motionAt(frame); film.render({ A: st, fx: st.fx }, frame); }, 1);
  return null;
};
export const HillsideMotion: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <MotionDriver />
    </ThreeCanvas>
  </AbsoluteFill>
);
