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
  // 1 drift: the lamb (big) grazes down the green tongue; the flock walks uphill behind, the spur between
  { set: "hillside", light: "golden", cam: { pos: [-13.6, 1.1, 11.6], look: [-19.2, 0.8, 5.0], fov: 44 },
    actors: [lamb("hero", { mood: "calm", look: -0.6 }, -16.8, 0, 8.6), ...flock(-27, -5, 10, 3)], shadowAt: [-18, 0, 4], shadowExt: 14, dof: { focus: 2.8, cinf: 4 } },
  // 2 the count: profile at the rock gap, sheep pass one by one, shepherd taps
  { set: "hillside", light: "golden", cam: { pos: [13.4, 1.7, 4.2], look: [7.6, 1.1, -1.4], fov: 46 },
    actors: [sh("sh", { expr: "squint", facing: -1, armR: { e: [0.4, 0.1], h: [0.5, -0.3], front: true } }, 8.6, 0, -2.9), lamb("c1", { mood: "calm", step: 0.3 }, 8, 0, 0, 1.7), lamb("c2", { mood: "calm", step: 0.7 }, 5.0, 0, 0.2, 1.7), lamb("c3", { mood: "calm", step: 0.1 }, 3.2, 0, 0.1, 1.7), lamb("c0", { mood: "joy", step: 0.5 }, 11.0, 0, 0.6, 1.7)],
    shadowAt: [8, 0, 0], shadowExt: 10, dof: { focus: 7.5, cinf: 2 } },
  // 3 olive terrace at sunset
  { set: "hillside", light: "sunset", cam: { pos: [33, 1.6, 6.2], look: [37.5, 1.5, 0.4], fov: 46 },
    actors: [sh("sh", { expr: "lost", facing: 1, mode: "walk", phase: 0.25 }, 37, 0, 1.4)], shadowAt: [37, 0, 1], shadowExt: 12, dof: { focus: 6, cinf: 3 } },
  // 4 limestone ridge at dusk, small figure on the skyline
  { set: "hillside", light: "twilight", cam: { pos: [70, 5.6, 8], look: [74.6, 5.2, -0.6], fov: 40 },
    actors: [sh("sh", { expr: "sad", facing: 1, armR: staff }, 74.6, 3.95, -0.6)], shadowAt: [76, 4, 0], shadowExt: 12, dof: { focus: 15, cinf: 1.5 } },
  // 5 dry riverbed under the storm shadow
  { set: "hillside", light: "dusk", cam: { pos: [106, 4.2, 2.4], look: [116, 0.6, 0], fov: 46 },
    actors: [sh("sh", { back: true, mode: "walk", phase: 0.1 }, 114, 0, 0.3)], shadowAt: [116, 0, 0], shadowExt: 12, dof: { focus: 6.5, cinf: 2 } },
  // 6 spring hollow by moonlight: the lost lamb, big, on the bank among reeds
  { set: "hillside", light: "moonlit", cam: { pos: [155.6, 0.8, 7.0], look: [154.6, 0.7, 3.2], fov: 38 },
    actors: [lamb("lost", { mood: "lost", look: -0.2, dirty: 0.7 }, 154.6, 0, 3.4)], shadowAt: [154.6, 0, 3.4], shadowExt: 6, dof: { focus: 3.3, cinf: 4 } },
  // 7 the carry by the pool, moonlit
  { set: "hillside", light: "moonlit", cam: { pos: [157.6, 1.5, 7.2], look: [154.6, 1.7, 3.4], fov: 38 },
    actors: [{ key: "carry", draw: (p: any) => drawCarry(p, SHEPHERD, { expr: "joy", lambMood: "joy" }), x: 154.6, y: 0, z: 3.4 }], shadowAt: [154.6, 0, 3.4], shadowExt: 6, dof: { focus: 4.6, cinf: 3 } },
  // 8 wide: the whole journey from above at dusk (drone)
  { set: "hillside", light: "sunset", cam: { pos: [-4, 6.5, 18], look: [-22, 0, -2], fov: 46 },
    actors: [...flock(-22, -3, 14, 7), lamb("far", { mood: "calm", look: -0.6 }, -15, 0, 12, 1.7)], shadowAt: [-18, 0, 4], shadowExt: 40, dof: { focus: 60, cinf: 0.5 } },
];

const Driver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => film.render({ A: shots[Math.min(frame, shots.length - 1)], fx: {} }, frame), 1);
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
    const t = sm(f / 44), lz = lerp(7.4, 9.2, f / 44);
    return { ...shots[0], cam: { pos: [lerp(-12.8, -12.2, t), 0.85, lz + 2.2], look: [-17.2, 0.75, lz - 1], fov: lerp(42, 38, t) },
      actors: [lamb(`hero${f}`, { mood: "calm", look: -0.6 + 0.3 * Math.sin(f / 9), step: f / 14 }, -16.8, 0, lz), ...shots[0].actors.slice(1)],
      fx: { leak: 0.2, leakCol: "#ffb070" } };
  }
  const g = f - 45, t = sm(g / 44);
  return { ...shots[5], cam: { pos: [155.6, 0.8, lerp(7.6, 6.2, t)], look: [154.6, 0.7, 3.2], fov: lerp(40, 34, t) },
    actors: [lamb(`lost${g}`, { mood: "lost", look: -0.2, dirty: 0.7, blink: g > 28 && g < 33 ? 1 : 0 }, 154.6, 0, 3.4)],
    fx: { grain: 0.04 } };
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
