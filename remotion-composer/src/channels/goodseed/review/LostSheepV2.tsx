// The Lost Sheep V2 (GoodSeed Short), 43 s, 9:16. Plans: research/_consult/out/m6-v2.md (owner approved 2026-12-06),
// retention pass research/_consult/out/m6-v2-review.md. Opens on the lamb under the roots, then the count at the gate.
// The search is one walk that stops on a sound; the climax is contact (he reaches, the lamb leans in), then the carry,
// the neighbours, and the verse over a warm close two-shot. Reuses the V1 places and actions (LostSheepShort.tsx).
import React from "react";
import { AbsoluteFill, useCurrentFrame, spring, interpolate, Sequence, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { Film, drawCarry, GOODSEED_AMBER, SHEPHERD } from "../kit";
import { V, lerp, sm, WALK, staffArm, shep, lamb, lanternGlow, FX, FZ, sh03, forest, home, SKY_LANTERNS, withNext, inkText } from "./LostSheepShort";
import { loadLoraItalic } from "../../../lib/localFonts";

export const V2_FRAMES = 1290;
const { fontFamily: LORA } = loadLoraItalic(["400"]);
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const focus = (cam: any, p: number[], cinf = 1.8) => ({ focus: dist(cam.pos, p), cinf });
// night readability: a cool moon rim behind the people and a stronger lantern pool, the forest itself stays dark
const readable = (st: any, at: number[]) => ({ ...st, lightMod: { ...(st.lightMod || {}), hemi: (st.lightMod?.hemi ?? 1.35) * 1.25 },
  lights: [...(st.lights || []).map((l: any) => (l.color === "#ffb060" ? { ...l, i: l.i * 1.5, dist: 8 } : l)), { pos: [at[0] - 1.4, 2.4, at[2] - 1.6], color: "#a8b8ff", i: 3.2, dist: 6 }] });

// ---- A (0-1 s): the lamb already under the roots, flinching at the storm
const lambFear = (L: number) => { const st = forest(30 + L * 0.2, () => ({ pos: V([FX - 0.25, 0.66, FZ + 1.5], [FX - 0.3, 0.64, FZ + 1.25], L / 30), look: [FX - 0.45, 0.57, FZ], fov: 30 }), false);
  const actors = st.actors.map((a: any) => (a.id === "hero" ? lamb("hero", { mood: "lost", look: L < 12 ? -0.3 : 0.2, dirty: 0.6, blink: L > 10 && L < 15 ? 1 : 0 }, FX + (L > 10 && L < 16 ? -0.02 : 0), 0, FZ) : a)); // a flinch
  return readable({ ...st, actors, dof: focus(st.cam, [FX - 0.45, 0.57, FZ]) }, [FX, 0, FZ]); };
// ---- B (1-4.5 s): the gate, medium: the last sheep clears his raised hand; the hand stays up; his face falls
const SX = -71.6, SZ = 5.2;
const count = (L: number) => sh03(20 + L * 0.68, () => ({ pos: V([-69.2, 1.5, 9.0], [-69.5, 1.5, 8.6], L / 105), look: [-71.3, 1.2, 4.9], fov: 40 }));
// ---- C (4.5-6.5 s): the lantern lights his face as he turns to go
const SX03 = (g: number) => (g < 100 ? SX : SX + (g - 100) * WALK);
const lightUp = (L: number) => sh03(88 + L * 0.27, (g) => { const x = SX03(g); return { pos: [x + 1.0, 1.6, 7.3], look: [x, 1.45, SZ], fov: 34 }; });
// ---- D/E (6.5-14 s): the forest: he walks, stops mid-step, looks off the path; then we follow his look to the roots
const HX = 236.8, HZ = -4.3;
const hear = (L: number, cam: any, focusOn: number[], ex?: string): any => {
  const walking = L < 50, x = walking ? HX - (50 - L) * WALK : HX, turned = L >= 58, raise = sm((L - 100) / 14);
  const st = forest(84, () => cam, false);
  const pose = walking ? { expr: "concern", facing: 1, mode: "walk", phase: Math.round(((L / 22) % 1) * 16) / 16, armR: staffArm, armL: { e: [-0.3, 0.3], h: [-0.45, 0.25], front: true, prop: "lantern" } }
    : { expr: ex ?? (turned ? "realize" : "concern"), facing: turned ? 1 : 0, armR: staffArm,
      armL: { e: [-0.3 + 0.05 * raise, 0.3 - 0.55 * raise], h: [-0.45 + 0.13 * raise, 0.25 - 1.07 * raise], front: true, prop: "lantern" } };
  const card = shep("v2h" + JSON.stringify(pose), pose, x, 0, HZ, { move: walking ? [WALK * 30, 0, 0] : undefined });
  const lit = lanternGlow({ ...card, flipped: false }, cam, 1), turn = sm((L - 135) / 20); // the lamb turns toward the light
  const lmb = lamb("hero", { mood: "lost", look: lerp(-0.3, 0.6, turn), dirty: 0.6, blink: L % 70 < 3 ? 1 : 0 }, FX, 0, FZ);
  const beam = L > 100 ? { from: lit.light.pos, to: V([HX + 3, 0.9, HZ - 1], [FX, 0.6, FZ], sm((L - 100) / 40)), alpha: 0.26 * sm((L - 100) / 24), r: 0.9 } : null;
  return readable({ ...st, cam, actors: [lmb, card, lit.halo], lights: [...(st.lights || []), lit.light], beam, dof: focus(cam, focusOn) }, [x, 0, HZ]);
};
const walkStop = (L: number) => { const l = L * 0.7, x = l < 50 ? HX - (50 - l) * WALK : HX; // the camera tracks beside him at his speed, then holds
  return hear(l, { pos: [x + 0.45, 1.6, HZ + 2.4], look: [x + 0.25, 1.45, HZ], fov: 36 }, [x, 1.5, HZ]); };
const gaze = (L: number) => hear(100 + L * 0.5, { pos: V([HX + 1.2, 1.1, HZ + 0.6], [FX - 1.1, 0.8, FZ + 0.9], sm(L / 120)), look: [FX - 0.2, 0.55, FZ], fov: lerp(32, 30, L / 120) }, [FX, 0.5, FZ]); // past him, along the lantern beam
// ---- F (14-20.5 s): the reunion. The lamb looks up; his face goes from worry to recognition to joy;
// in profile he kneels and reaches, the lamb leans into his hands; cut on his rise to the carry
const lookUp = (L: number) => { const st = forest(214, () => ({ pos: [FX - 0.15, 0.6, FZ + 1.2], look: [FX - 0.45, 0.62, FZ], fov: 30 }), false);
  const actors = st.actors.filter((a: any) => a.id !== "shep").map((a: any) => (a.id === "hero" ? lamb("hero", { mood: "lost", look: lerp(0.2, 0.9, sm(L / 30)), dirty: 0.6, blink: L > 30 && L < 34 ? 1 : 0 }, FX, 0, FZ) : a));
  return readable({ ...st, actors, dof: focus(st.cam, [FX - 0.45, 0.6, FZ]) }, [FX, 0, FZ]); };
const knows = (L: number) => hear(95, { pos: [HX + 0.5, 1.62, HZ + 2.2], look: [HX + 0.05, 1.5, HZ], fov: 32 }, [HX, 1.5, HZ], // lantern still low, so it never covers his face
  L < 14 ? "concern" : L < 28 ? "hope" : "joy");
const contact = (L: number) => { const g = 240 + L * 0.72; // the kneel (240-300), the lift at the end
  const st = forest(g, () => ({ pos: [240.5, 1.05, -2.6], look: [240.5, 0.95, -5.5], fov: 46 }), false);
  const lean = sm((L - 25) / 20), actors = st.actors.map((a: any) => (a.id === "hero" ? lamb("hero", { mood: "joy", look: 0.3, dirty: 0.6, tilt: 0.12 * lean }, FX + 0.12 * lean, 0, FZ) : a));
  return readable({ ...st, actors, dof: focus(st.cam, [240.4, 0.7, -5.5]) }, [240.5, 0, -5.3]); };
// ---- G (20.5-24 s): out of the trees toward home, the camera walks backward ahead of him
const walkHome = (L: number): any => {
  const x = -50 - L * WALK, cam = { pos: [x - 2.15, 1.62, 6.9], look: [x + 0.05, 1.5, 4.6], fov: 40 };
  const st = home(0, () => cam);
  const card = { id: "shep", key: "v2road" + Math.round(((L / 22) % 1) * 16) + (L % 80 < 3 ? "b" : ""), draw: (p: any) => drawCarry(p, SHEPHERD, { expr: "joy", lambMood: "joy", mode: "walk", phase: Math.round(((L / 22) % 1) * 16) / 16, lantern: true, blink: L % 80 < 3 ? 1 : 0 }), x, y: 0, z: 4.6, move: [-WALK * 30, 0, 0], front: true };
  const lit = lanternGlow({ ...card, flipped: false }, cam, 1);
  return { ...st, actors: [card, lit.halo], lights: [lit.light], shadowAt: [x, 0, 4.6], dof: focus(cam, [x, 1.5, 4.6]) };
};
// ---- H/I (24-35 s): the neighbours come out with lamps; he speaks; they close around him
const SPEAK0 = 26.4, SPEAK1 = 29.4;
const talk = (f: number) => { const t = f / 30; return t >= SPEAK0 && t < SPEAK1 && !(t > SPEAK0 + 1.07 && t < SPEAK0 + 1.5) ? ["talkA", "talkB", "joy"][Math.floor(f / 4) % 3] : "joy"; };
const gather = (f: number) => ({ ...home(150 + (f - 720) * 0.9, () => { const t = sm((f - 720) / 240);
  return { pos: V([-73.6, 2.4, -3.4], [-74.0, 2.2, -2.4], t), look: V([-74.6, 1.3, 7.0], [-74.3, 1.4, 5.6], t), fov: lerp(52, 46, t) }; }, () => talk(f)), gateLamp: false });
// ---- J (35-43 s): a warm close two-shot of him and the lamb, still, composed for the verse above them
const closeTwo = (f: number) => ({ ...home(330 + (f - 1050), () => ({ pos: V([-74.0, 1.5, 2.85], [-74.0, 1.5, 3.05], (f - 1050) / 240), look: [-74.0, 1.95, 5.4], fov: 48 })), gateLamp: false, dust: SKY_LANTERNS });

type Shot = { at: number; play: (f: number) => any; mode?: number; len?: number };
const sh = (at: number, fn: (L: number) => any, fx: any = { grain: 0.04 }) => (f: number) => ({ A: withNext(fn, f - at), fx });
const SHOTS: Shot[] = [
  { at: 0, play: sh(0, lambFear, { grain: 0.05 }) },
  { at: 30, play: sh(30, count, { leak: 0.12, leakCol: "#ffb070" }) },
  { at: 135, play: sh(135, lightUp, { leak: 0.14, leakCol: "#ffb070" }), mode: 17, len: 8 },
  { at: 195, play: sh(195, walkStop, { grain: 0.05 }), mode: 17, len: 12 },
  { at: 300, play: sh(300, gaze, { grain: 0.05 }), mode: 17, len: 10 },
  { at: 420, play: sh(420, lookUp), mode: 17, len: 10 },
  { at: 465, play: sh(465, knows), mode: 17, len: 8 },
  { at: 525, play: sh(525, contact), mode: 17, len: 10 },
  { at: 615, play: sh(615, walkHome, { leak: 0.14, leakCol: "#ffb060" }), mode: 17, len: 16 },
  { at: 720, play: (f) => ({ A: withNext(gather, f), fx: { leak: 0.16, leakCol: "#ffb060" } }), mode: 17, len: 14 },
  { at: 1050, play: (f) => ({ A: withNext(closeTwo, f), fx: { leak: 0.16, leakCol: "#ffb060", fade: sm((f - (V2_FRAMES - 20)) / 20) } }), mode: 17, len: 16 },
];
export const at = (f: number): any => {
  let k = 0; while (k + 1 < SHOTS.length && f >= SHOTS[k + 1].at) k++;
  for (const n of [k, k + 1]) { const B = SHOTS[n]; if (!n || !B || !B.mode) continue; const h = (B.len || 12) / 2;
    if (f >= B.at - h && f < B.at + h) return { A: SHOTS[n - 1].play(Math.min(f, B.at - 1)).A, B: B.play(Math.max(f, B.at)).A, mode: B.mode, t: (f - (B.at - h)) / (2 * h) }; }
  return SHOTS[k].play(f);
};

// ---- sound. Voice: the s3 read cut to "Ninety-nine... One short."; "There was his lamb." on his recognition; the shepherd's line.
const VO = [{ src: "lostsheep/s3.mp3", at: 1.0, from: 0, len: 1.85 }, { src: "lostsheep/s3.mp3", at: 3.0, from: 4.9, len: 1.5 },
  { src: "lostsheep/s5.mp3", at: 15.6, from: 0, len: 2.2 }, { src: "lostsheep/v2/shep_1.mp3", at: SPEAK0, from: 0, len: 3.1 }];
const CHUNKS = [{ start: 1.21, end: 2.85, words: [["Ninety-nine...", 1.21, false]] }, { start: 3.06, end: 4.6, words: [["One", 3.06, true], ["short.", 3.13, true]] },
  { start: 15.87, end: 17.7, words: [["There", 15.87, false], ["was", 16.04, false], ["his", 16.44, false], ["lamb.", 16.66, true]] },
  { start: SPEAK0 + 0.05, end: SPEAK0 + 1.3, words: [["Rejoice", SPEAK0 + 0.05, true], ["with", SPEAK0 + 0.55, false], ["me!", SPEAK0 + 0.75, false]] },
  { start: SPEAK0 + 1.5, end: SPEAK1 + 0.3, words: [["I", SPEAK0 + 1.5, false], ["have", SPEAK0 + 1.62, false], ["found", SPEAK0 + 1.85, true], ["my", SPEAK0 + 2.2, false], ["lost", SPEAK0 + 2.35, true], ["sheep.", SPEAK0 + 2.6, true]] }] as { start: number; end: number; words: [string, number, boolean][] }[];
const SFX = [["thunder1", 0.0, 0.7], ["rain", 0.0, 0.3], ["bleat2", 0.3, 0.45], ["sheep", 1.0, 0.35], ["gate", 4.0, 0.5], ["lantern", 4.6, 0.7], ["rain", 6.5, 0.3],
  ["bleat1", 8.6, 0.75], ["bleat2", 12.6, 0.6], ["chime", 15.5, 0.35], ["crickets", 20.6, 0.3], ["bell", 23.0, 0.3], ["crowd", 24.0, 0.45], ["cheer", 30.0, 0.5], ["crowd", 33.0, 0.35]] as [string, number, number][];
// the score is the 52 s V2 track re-cut at phrase boundaries: [film s, source s, length s]
const MUSIC = [[0, 0, 4.6], [4.5, 6, 2.1], [6.5, 9.5, 3.6], [10, 14, 4.1], [14, 20, 3.1], [17, 24, 3.6], [20.5, 30, 3.6], [24, 35, 8.1], [32, 41, 11]] as [number, number, number][];
const duck = (t: number) => Math.max(...CHUNKS.map((c) => Math.min(sm((t - c.start + 0.4) / 0.4), sm((c.end + 0.5 - t) / 0.4))));

const Captions: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / 30, c = CHUNKS.find((x) => t >= x.start - 0.04 && t <= x.end); if (!c) return null;
  return (<div style={{ position: "absolute", left: 60, right: 60, top: 1300, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px" }}>
    {c.words.map(([w, s, key], i) => { const wf = Math.round(s * 30), pop = spring({ frame: frame - wf, fps: 30, config: { damping: 12, stiffness: 220, mass: 0.6 } }), shown = frame >= wf - 1;
      return <span key={i} style={{ ...inkText(86, key ? GOODSEED_AMBER : "#FFFFFF"), WebkitTextStroke: "3px rgba(20,14,10,0.85)", lineHeight: 1.15, display: "inline-block", opacity: shown ? 1 : 0,
        textShadow: "0 6px 18px rgba(0,0,0,0.55), 0 0 4px rgba(0,0,0,0.6)", transform: `translateY(${(1 - pop) * 18}px) scale(${shown ? 0.8 + 0.2 * pop : 0.8})` }}>{w}</span>; })}
  </div>);
};
// the verse: the whole thought at once, large, above their heads on a soft dark scrim, clear of the Shorts controls
const Verse: React.FC = () => {
  const f = useCurrentFrame(), a = interpolate(f, [1068, 1092], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), r = interpolate(f, [1100, 1124], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f < 1060) return null;
  return (<AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 160, height: 760, background: "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(10,8,20,0.62), rgba(10,8,20,0) 75%)", opacity: a }} />
    <div style={{ position: "relative", textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 16}px)`, padding: "0 90px" }}>
      <div style={{ fontFamily: LORA, fontStyle: "italic", fontSize: 76, lineHeight: 1.28, color: "#fff8ec", textShadow: "0 4px 20px rgba(0,0,0,0.75)" }}>{"“Rejoice with me; for I have found my sheep which was lost.”"}</div>
      <div style={{ ...inkText(46, GOODSEED_AMBER), WebkitTextStroke: "2px rgba(20,14,10,0.85)", marginTop: 34, letterSpacing: 4, opacity: r }}>LUKE 15:6</div>
    </div>
  </AbsoluteFill>);
};
const Driver: React.FC = () => {
  const frame = useCurrentFrame(), { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => film.render(at(frame), frame), 1);
  return null;
};
export const LostSheepV2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver />
    </ThreeCanvas>
    {MUSIC.map(([at, src, len], i) => { const n = Math.round(len * 30); return <Sequence key={"m" + i} from={Math.round(at * 30)} durationInFrames={n}>
      <Audio src={staticFile("lostsheep/v2/music_v2.mp3")} startFrom={Math.round(src * 30)} volume={(f) => (0.45 - 0.2 * duck(at + f / 30)) * Math.min(1, (f + 1) / 6, (n - f) / 6)} /></Sequence>; })}
    {SFX.map(([id, s, v], i) => <Sequence key={i} from={Math.round(s * 30)}><Audio src={staticFile(`lostsheep/sfx/${id}.mp3`)} volume={(f) => v * Math.min(1, f / 3)} /></Sequence>)}
    {VO.map((x, i) => <Sequence key={"vo" + i} from={Math.round(x.at * 30)} durationInFrames={Math.round(x.len * 30)}><Audio src={staticFile(x.src)} startFrom={Math.round(x.from * 30)} /></Sequence>)}
    <Captions />
    <Verse />
  </AbsoluteFill>
);
