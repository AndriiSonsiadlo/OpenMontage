// Motion sample for The Lost Sheep (Short), round 2b. One continuous camera move: high over the stream, down to the
// shepherd with his flock on the hill, across to the lamb that wanders off after a glowing butterfly. Then one
// unbroken move up into the sky and down into the forest at dusk. 15 s, 9:16. Particles live in the world, so the camera flies through them.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { Film, mixLight, drawLamb, drawButterfly, drawGlow, drawPerson, SHEPHERD, LAMB_W } from "../kit";

export const SAMPLE_FRAMES = 450;
const CUT = 300; // middle of the sky dissolve between the meadow and the forest
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const pathZ = (x: number) => 4 + (x > 12 ? Math.sin(x * 0.12) * 2 : 0);
const HILL = (x: number, z: number) => { const d = Math.hypot((x + 26) / 24, (z + 12) / 14); return d < 1 ? 2.4 * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 0; };

// hero lamb card (the 600 x 460 drawing sits on the bottom of a 1000-unit card). A walking lamb never looks back.
const lamb = (o: any, x: number, z: number, move?: number[]) =>
  ({ id: "hero", key: "hero" + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 540); drawLamb(p, o); }, x, y: 0, z, dw: LAMB_W, h: 2.3, res: 1100, move,
     looksBack: !!move && o.mood === "lost" });
// a blue morpho butterfly that glows a little: the card plus a soft halo behind it
const fly = (f: number, x: number, y: number, z: number) => {
  const flap = Math.round(Math.abs(Math.sin(f * 0.85)) * 4) / 4;
  return [
    { key: "halo", draw: (p: any) => { p.g.scale(1000 / 256, 1000 / 256); drawGlow(p.g, "rgba(110,200,255,0.85)"); }, x, y: y - 0.32, z: z - 0.01, dw: 1000, h: 0.9, res: 256, emissive: 1.1, additive: true, blob: false, shadow: false },
    { key: `bf-${flap}`, draw: (p: any) => { p.g.scale(5, 5); drawButterfly(p, { flap, hue: 0 }); }, x, y, z, dw: 1000, h: 0.26, res: 420, emissive: 1.25, blob: false, shadow: false },
  ];
};
const shepherd = { key: "shep", draw: (p: any) => drawPerson(p, SHEPHERD, { expr: "warm", facing: 1, armR: { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" } }), x: -26, y: HILL(-26, -10), z: -10, ground: HILL(-26, -10) };

// animated parts of the journey set
const tick = (film: any, f: number) => {
  const jy = film.jy; if (!jy) return;
  jy.leaves.forEach((l: any) => { const k = ((f / 30) * 0.12 * l.sp + l.ph / 6) % 1; l.s.mesh.position.set(l.x + Math.sin(f * 0.05 + l.ph) * 0.8, l.y0 * (1 - k), l.z + Math.cos(f * 0.04 + l.ph) * 0.5); l.s.mesh.rotation.z = Math.sin(f * 0.1 + l.ph); });
  jy.glints.forEach((g: any, i: number) => { g.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(f * 0.21 + i * 1.7)); });
  jy.shafts.forEach((m: any, i: number) => { m.material.opacity = 0.16 + 0.07 * Math.sin(f * 0.03 + i); });
};

// ---- shot A (frames 0..CUT+8): high over the stream, down to the shepherd, across to the lamb already walking after the
// butterfly; then the butterfly climbs and the camera tilts up after it into the sky.
const K: [number, number[], number[], number][] = [
  [0, [-14, 17, 34], [-21, 0, 10], 50],      // high over the stream and the footbridge
  [80, [-15, 11, 20], [-25, 1.5, -6], 46],   // over the bridge, sinking toward the hill
  [140, [-21, 4.6, 4], [-26, 2.8, -10], 42], // the shepherd among his flock (the lamb is off to the left)
  [195, [-34.4, 1.6, 8.5], [-33.9, 0.7, 3], 40], // swing LEFT to the lamb: it comes in from the left, already walking right
];
const pos = new THREE.CatmullRomCurve3(K.map((k) => new THREE.Vector3(...k[1])), false, "centripetal");
const look = new THREE.CatmullRomCurve3(K.map((k) => new THREE.Vector3(...k[2])), false, "centripetal");
const u = (f: number) => { // frame -> curve parameter, eased within each keyframe segment
  for (let i = 0; i < K.length - 1; i++) if (f <= K[i + 1][0]) { const t = (f - K[i][0]) / (K[i + 1][0] - K[i][0]); return (i + (i === 0 ? sm(t) * 0.5 + t * 0.5 : sm(t) * 0.3 + t * 0.7)) / (K.length - 1); }
  return 1;
};
const fovAt = (f: number) => { for (let i = 0; i < K.length - 1; i++) if (f <= K[i + 1][0]) return lerp(K[i][3], K[i + 1][3], sm((f - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][3]; };
const WALK0 = 100, SPEED = 1.15 / 30; // the lamb walks from WALK0 (before the camera reaches it), metres per frame
const lambX = (f: number) => -34 + (Math.max(WALK0, f) - 195) * SPEED;
const LZ = pathZ(0) - 1.0;
// butterfly in shot A: leads the lamb, then climbs into the sky from frame 232
// camera x while tracking: slower than the lamb, so the lamb always moves forward on screen
const camXA = (f: number) => lambX(f) - 0.4 - (f - 195) * SPEED * 0.25;
const flyA = (f: number) => { const lx = lambX(f), up = sm((f - 232) / 60);
  // while climbing it drifts over to straight above the camera's aim, so the camera only tilts and never pans
  return [lerp(lx + 0.85 + Math.sin(f / 9) * 0.12, camXA(f) + 0.5, up), 1.05 + Math.sin(f / 6) * 0.08 + up * up * 7.5, LZ + 0.35]; };
const trackA = (f: number) => { const cx = camXA(f), up = sm((f - 228) / 64), b = flyA(f);
  const p = new THREE.Vector3(cx, lerp(1.6, 1.0, sm((f - 195) / 40)) + up * 0.6, LZ + 5.5);
  const l = new THREE.Vector3(cx + 0.5, lerp(0.7, b[1], up), lerp(LZ, b[2], up)); // aim moves only up: a pure tilt, no pan
  return { p, l, fov: lerp(40, 48, up) }; };
const shotA = (f: number): any => {
  const w = sm((f - 172) / 40), tr = trackA(f);
  const p = pos.getPoint(u(Math.min(f, 195))).lerp(tr.p, w), l = look.getPoint(u(Math.min(f, 195))).lerp(tr.l, w);
  const lx = lambX(f), walking = f >= WALK0, b = flyA(f);
  return { set: "journey", light: mixLight("morning", "golden", sm((f - 150) / 200) * 0.35), state: tick,
    cam: { pos: p.toArray(), look: l.toArray(), fov: lerp(fovAt(Math.min(f, 195)), tr.fov, w) },
    actors: [shepherd,
      lamb({ mood: "calm", look: 0.4 + 0.15 * Math.sin(f / 8), blink: f > 182 && f < 186 ? 1 : 0, step: walking ? Math.round((f - WALK0) / 2.5) / 8 : 0 }, lx, LZ, walking ? [SPEED * 30, 0, 0] : undefined),
      ...(f > 120 ? fly(f, b[0], b[1], b[2]) : [])],
    dust: { at: [-22, 0, -4], box: [36, 9, 28], n: 1300, size: 0.05, color: "#fff2b8", glow: 1.5, drift: 0.3, rise: 0.05, seed: 1 },
    shadowAt: [lerp(-24, lx, sm((f - 140) / 60)), 0, lerp(-6, LZ, sm((f - 140) / 60))], shadowExt: lerp(36, 9, sm(f / 180)),
    dof: { focus: Math.max(3.2, p.distanceTo(l)), cinf: lerp(0.6, 3.2, sm((f - 60) / 140)) * (1 - 0.7 * sm((f - 232) / 50)) } };
};
const fxA = { leak: 0.28, leakCol: "#fff0b0", grain: 0.03 };

// ---- shot B (from frame CUT-8): the butterfly drifts down out of a dusk sky ringed by treetops; the camera tilts down
// with it and finds the lamb walking deep in the forest. The camera tracks a little slower than the lamb.
// first straight down to half height, then a long diagonal glide down to the lamb
const flyB = (g: number, lx: number, lz: number) => { const d1 = sm(g / 40), d2 = sm((g - 34) / 56);
  return [lx + 3.4 - d2 * 2.75 + Math.sin(g / 9) * 0.12 * d2, lerp(lerp(8.5, 4.9, d1), 1.05, d2) + Math.sin(g / 6) * 0.08, lz + 0.3]; }; // ends just ahead of the lamb's nose: both stay in frame
const shotB = (g: number): any => {
  const lx = 20.5 + g * SPEED, lz = pathZ(lx), dz = 0.24 * Math.cos(lx * 0.12) * SPEED * 30, cx = 20.5 + g * SPEED * 0.8, t = g / (SAMPLE_FRAMES - CUT + 12);
  const b = flyB(g, lx, lz), dn = sm((g - 18) / 70);
  const trackL = new THREE.Vector3(cx + 0.75, Math.min(lerp(0.85, 1.35, sm(t)), (0.75 + b[1]) / 2 + 0.25), pathZ(cx)); // between the lamb and the butterfly
  return { set: "journey", light: mixLight("golden", "forestDusk", 0.6 + 0.4 * sm(t)), state: tick,
    cam: { pos: [cx + 0.2, lerp(1.5, 0.85, dn) + 0.5 * sm((t - 0.4) / 0.6), pathZ(cx) + 4.6], look: new THREE.Vector3(...b).lerp(trackL, dn).toArray(), fov: lerp(48, 46, dn) },
    actors: [lamb({ mood: t > 0.5 ? "worried" : "calm", look: t > 0.5 ? 0.2 : 0.5, step: Math.round(g / 2.5) / 8 }, lx, lz, [SPEED * 30, 0, dz]),
      ...fly(g, b[0], b[1], b[2])],
    dust: { at: [lx + 4, 0, lz - 4], box: [26, 10, 16], n: 900, size: 0.07, color: "#ffc870", glow: 1.4, drift: 0.35, rise: -0.08, seed: 2 },
    shadowAt: [lx, 0, lz], shadowExt: 8, dof: { focus: 4.6, cinf: 1.2 * dn } };
};
const fxB = { leak: 0.22, leakCol: "#ff9a40", grain: 0.035 };

// the next frame of the same shot rides along, so the engine can check on-screen walking direction
const withNext = (fn: (f: number) => any, f: number) => ({ ...fn(f), next: fn(f + 1) });
export const at = (f: number, o: { noFade?: boolean } = {}) => {
  // inside the sky both shots show only sky and the butterfly, centred in both: a plain mix (no blur) keeps the butterfly
  // sharp and in place while the sky turns from morning to dusk, so the move reads as one shot
  if (f >= CUT - 12 && f < CUT + 12) return { A: withNext(shotA, f), B: withNext(shotB, f - (CUT - 12)), mode: 1, t: sm((f - (CUT - 12)) / 24), fx: fxA };
  if (f < CUT) return { A: withNext(shotA, f), fx: fxA };
  return { A: withNext(shotB, f - (CUT - 12)), fx: { ...fxB, fade: o.noFade ? 0 : sm((f - (SAMPLE_FRAMES - 16)) / 16) } };
};

const Driver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => film.render(at(frame) as any, frame), 1);
  return null;
};
export const LostSheepSample: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver />
    </ThreeCanvas>
  </AbsoluteFill>
);
