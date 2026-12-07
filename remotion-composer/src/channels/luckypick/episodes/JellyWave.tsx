// LuckyPick Short 7: "Why did my lime jelly wave back?" (plan: research/_consult/out/lp7-plan.md).
// Like count's last digit picks one of nine 3D fruit jellies. Slipkin stands IN cell 5 and peels a
// frosted silicone hand mould off the Lime jelly (two tugs, a rolling peel, stuck at the fingertips).
// f84 the mould pops off: the jelly hand recoils, then WAVES; Slipkin, frozen, waves back once; the
// hand answers with a bigger wave; he jams the mould back on (seated f142) and is back at the f0 grip.
// Meme panel "ME WITH 5:": Frankenstein (1931) creature's hand insert (f142-149 + f0-83, one continuous
// excerpt across the seam), hard cut on the pop to Henry "It's alive!" (f84-141).
// No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BoardBackground, C, CellFrame, HEAD, Layout, Masthead, MemeWatermark, W, cellCenter } from "../kit/Board";
import { JellyBoard, JellyHand, JellyItem } from "../kit/JellyItems";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";

export const JELLY_FRAMES = 150; // 5.0 s
const END = JELLY_FRAMES;
const POP = 84;
const SEAT = 142;

// Short 7's authored layout: wider cells, shorter board than Short 2, offsets from ChatGPT's table.
const L: Layout = {
  boardBottom: 1094,
  cols: [214, 540, 866],
  rows: [381, 664, 947],
  cellH: 274,
  cellW: 300,
  jitter: [
    { dx: -4, dy: 2, s: 0.98, r: -2.0 },
    { dx: 3, dy: -3, s: 1.02, r: 1.5 },
    { dx: 1, dy: 1, s: 1.0, r: 0.5 },
    { dx: 4, dy: 2, s: 1.01, r: 2.0 },
    { dx: 0, dy: 0, s: 1.0, r: 0 },
    { dx: -4, dy: -2, s: 0.99, r: -2.0 },
    { dx: 2, dy: -3, s: 0.99, r: -1.5 },
    { dx: -3, dy: 1, s: 1.02, r: 2.5 },
    { dx: 1, dy: 2, s: 0.99, r: -1.0 },
  ],
};
const CAP_TOP = 1100;
const CAP_H = 84;
const REACT_TOP = CAP_TOP + CAP_H;

const J = "luckypick/jelly/";
const FLAVOURS = [
  { tex: "strawberry", label: "Strawberry", period: 150 },
  { tex: "mandarin", label: "Mandarin", period: 75 },
  { tex: "blackcurrant", label: "Blackcurrant", period: 150 },
  { tex: "mango", label: "Mango", period: 150 },
  { tex: "lime", label: "Lime", period: 150 },
  { tex: "peach", label: "Peach", period: 75 },
  { tex: "raspberry", label: "Raspberry", period: 150 },
  { tex: "pineapple", label: "Pineapple", period: 75 },
  { tex: "sourcherry", label: "Sour Cherry", period: 75 },
];
const PHASE = [0, 41, 97, 23, 0, 12, 128, 60, 31];
const JELLY_S = 1.22;
const SAUCER_DY = 50; // saucer line below the cell centre

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const keys = (f: number, ks: [number, number][]) => interpolate(f, ks.map((k) => k[0]), ks.map((k) => k[1]), { ...clamp, easing: ease });

// Cell 5 geometry (page px).
const c5 = cellCenter(4, L);
const HX = c5.x + 40; // wrist pivot x
const HY = c5.y + SAUCER_DY + 6; // sprite base
const HH = 176; // hand sprite height
const ASPECT = 374 / 560;
const PIVOT = 0.17;

// ---- the hand ----
const cutAt = (f: number) => {
  if (f < 7) return 0;
  if (f < 17) return keys(f, [[7, 0], [12, 0.05], [17, 0.02]]);
  if (f < 29) return keys(f, [[17, 0.02], [24, 0.1], [29, 0.085]]);
  if (f < 54) return keys(f, [[29, 0.085], [54, 0.45]]);
  if (f < 70) return keys(f, [[54, 0.45], [70, 0.79]]);
  if (f < POP) return keys(f, [[70, 0.79], [83, 0.82]]);
  if (f < 136) return 1;
  if (f < SEAT) return interpolate(f, [136, SEAT], [0.88, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return 0;
};
const waveAngle = (f: number) => {
  if (f >= 70 && f < POP) return keys(f, [[70, 0], [83, -14]]);
  if (f >= POP && f < 89) return keys(f, [[POP, -14], [87, 9], [89, 0]]);
  if (f >= 89 && f < 109) return -22 * Math.sin((2 * Math.PI * (f - 89)) / 20);
  if (f >= 115 && f < 131) return -30 * Math.sin((2 * Math.PI * (f - 115)) / 16);
  if (f >= 136 && f < 146) return keys(f, [[136, 0], [139, -4], [143, 2], [146, 0]]); // yields inside the mould
  return 0;
};
const handAt = (f: number): JellyHand => {
  const a = waveAngle(f);
  return {
    x: HX,
    y: HY,
    height: HH,
    src: `${J}hand.png`,
    mould: `${J}mould.png`,
    angle: a,
    tipLag: Math.max(-5, Math.min(5, waveAngle(f - 2) - a)),
    stretch: f >= 70 && f < 89 ? keys(f, [[70, 1], [83, 1.06], [86, 0.98], [89, 1]]) : 1,
    shear: 2 * Math.sin((2 * Math.PI * f) / 75),
    yaw: 8 * Math.sin((2 * Math.PI * f) / 150),
    cut: cutAt(f),
    squash: f >= SEAT && f < 148 ? keys(f, [[SEAT, 0], [143, 0.022], [145, -0.011], [148, 0]]) : 0,
    mouldOpacity: 0.9,
  };
};
// Page point on the hand's (pinky-side) outline at height v, following the bend.
const LEFT: [number, number][] = [[0, 0.19], [0.15, 0.2], [0.23, 0.21], [0.31, 0.15], [0.4, 0.12], [0.5, 0.1], [0.6, 0.065], [0.7, 0.037], [0.8, 0.03], [1, 0.03]];
const leftU = (v: number) => interpolate(v, LEFT.map((p) => p[0]), LEFT.map((p) => p[1]), clamp) - 0.03;
const handPoint = (h: JellyHand, u: number, v: number) => {
  let x = (u - 0.5) * HH * ASPECT, y = v * HH;
  const py = PIVOT * HH;
  if (v > PIVOT) {
    y = py + (y - py) * h.stretch;
    const w = Math.min(1, (v - PIVOT) / 0.25), ws = w * w * (3 - 2 * w);
    const r = (-(h.angle * ws) * Math.PI) / 180, dx = x, dy = y - py;
    x = dx * Math.cos(r) - dy * Math.sin(r);
    y = py + dx * Math.sin(r) + dy * Math.cos(r);
  }
  return { x: HX + x, y: HY - y };
};
const cuffPoint = (f: number) => {
  const h = handAt(f);
  const v = Math.max(0.12, Math.min(0.86, h.cut + 0.015));
  return handPoint(h, leftU(v), v);
};

// ---- Slipkin ----
const S = 0.58;
const RIG_GROUND = c5.y + SAUCER_DY + 14;
const BX = c5.x - 67;
const rigX = (f: number) =>
  BX + keys(f, [[0, 0], [7, 0], [12, -7], [17, -2], [24, -11], [29, -9], [53, -7], [69, -12], [83, -23], [89, -17], [131, -17], [138, 6], [SEAT, 4], [149, 0.4]]);
const bodyCentre = (x: number, p: RigPose) => ({ x, y: RIG_GROUND - (34 + p.hop + 62 * p.squash) * S });

const GRIP: RigPose = { ...BASE_POSE, lg: "fist", rg: "fist", lgr: -20, rgr: 10, feet: 20, look: [0.9, 0.2], mouth: "flat", brow: 0.2 };
const TUG: RigPose = { ...GRIP, tilt: -8, squash: 1.03, brow: 0.5, mouth: "o", lid: 0.2 };
const PEEL: RigPose = { ...GRIP, tilt: -5, look: [0.9, -0.3] };
const STRAIN: RigPose = { ...GRIP, tilt: -16, squash: 1.05, feet: 26, look: [0.9, -0.8], lid: 0.45, brow: 0.8, mouth: "grin", clover: -10 };
const SIT: RigPose = { ...GRIP, tilt: -4, hop: -30, squash: 0.94, feet: 34, eyeScale: 1.3, look: [0.6, -0.5], lid: 0, brow: 1, mouth: "o", lg: "fist", rg: "fist" };
const WAVEBACK: RigPose = { ...SIT, rg: "open", rgr: 0 };
const CROUCH: RigPose = { ...GRIP, tilt: 10, hop: 0, squash: 0.9, feet: 22, eyeScale: 1.15, brow: 0.9, look: [0.9, -0.6], mouth: "flat" };
const POSES: [number, RigPose][] = [
  [0, GRIP], [12, TUG], [17, GRIP], [24, TUG], [30, PEEL], [70, PEEL], [80, STRAIN], [87, SIT], [105, SIT], [109, WAVEBACK], [128, WAVEBACK], [131, SIT], [137, CROUCH], [SEAT, CROUCH], [149, GRIP],
];
const FROZEN = (f: number) => f >= 89 && f < 132;

// Where the bunched mould is (page px), or null while it sits on the hand.
const bunchedAt = (f: number, p: RigPose, x: number): { x: number; y: number; s: number; r: number; flat?: number } | null => {
  if (f < POP || f >= 136) return null;
  const b = bodyCentre(x, p);
  const lap = { x: b.x + 30, y: b.y + 40 };
  if (f < 89) {
    const from = cuffPoint(83);
    const t = ease(interpolate(f, [POP, 89], [0, 1], clamp));
    return { x: lerp(from.x - 10, lap.x, t), y: lerp(from.y, lap.y, t) - Math.sin(t * Math.PI) * 18, s: lerp(0.6, 0.4, t), r: lerp(-30, 0, t) };
  }
  if (f < 132) return { ...lap, s: 0.4, r: 0, flat: 0.55 };
  const tips = handPoint(handAt(f), 0.4, 0.95);
  const t = ease(interpolate(f, [132, 136], [0, 1], clamp));
  return { x: lerp(lap.x, tips.x, t), y: lerp(lap.y, tips.y - 8, t), s: lerp(0.4, 0.6, t), r: lerp(0, 160, t) };
};

// 0..1: gloves pull away from the stuck cuff, stretching a strip of silicone (f66-83).
const pullAt = (f: number) => (f >= 66 && f < POP ? keys(f, [[66, 0], [83, 1]]) : 0);
const Stretch: React.FC<{ f: number }> = ({ f }) => {
  const k = pullAt(f);
  if (k < 0.05) return null;
  const c = cuffPoint(f);
  const len = Math.hypot(18 * k, 4 * k) + 4;
  return (
    <div
      style={{
        position: "absolute", left: c.x - len + 2, top: c.y - 3, width: len, height: 13, borderRadius: 6,
        transformOrigin: "100% 50%", transform: `rotate(${Math.atan2(4, 18) * (180 / Math.PI)}deg) scaleY(${1 - 0.35 * k})`,
        background: "linear-gradient(180deg, #FFFFFF 0%, #E3EDF3 55%, #9FB1BC 100%)", opacity: 0.95, boxShadow: "0 1px 1px rgba(60,40,10,0.3)",
      }}
    />
  );
};

const slipkinAt = (f: number) => {
  const p: RigPose = { ...poseAt(f, POSES, 5) };
  const x = rigX(f);
  const b = bodyCentre(x, p);
  const rel = (pt: { x: number; y: number }): [number, number] => [(pt.x - b.x) / S, (pt.y - b.y) / S];
  const bun = bunchedAt(f, p, x);
  if (bun) {
    p.lh = rel({ x: bun.x - 22 * bun.s, y: bun.y + 6 });
    p.rh = rel({ x: bun.x + 26 * bun.s, y: bun.y + 2 });
    if (f >= 105 && f < 131) {
      // the empty right glove waves back beside his cheek
      const up = keys(f, [[105, 0], [109, 1], [127, 1], [131, 0]]);
      p.rh = [lerp(p.rh[0], 60, up), lerp(p.rh[1], -60, up)];
      p.rgs = lerp(1, 1.3, up);
      p.rgr = keys(f, [[109, 0], [111, -16], [115, 0]]) + (f >= 115 && f < 127 ? 0 : 0);
      p.rg = up > 0.5 ? "open" : "fist";
    }
  } else {
    const c = cuffPoint(f);
    const k = pullAt(f);
    p.lh = rel({ x: c.x - 4 - 18 * k, y: c.y - 3 - 4 * k });
    p.rh = rel({ x: c.x + 3 - 18 * k, y: c.y + 10 - 4 * k });
  }
  if (FROZEN(f)) p.clover = -Math.sin(f / 6) * 5; // cancels the rig's idle clover swing: he stops moving
  else {
    const bl = (f + 9) % 47;
    if (bl < 4) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][bl]);
  }
  return { p, x, bun };
};

// ---- other jellies ----
const OUTER = [0, 2, 6, 8];
const jiggle = (i: number, f: number) => {
  const d = OUTER.includes(i) ? 1 : 0;
  const hit = f >= POP + d && f < 99 + d ? keys(f - d, [[POP, 0], [86, 0.025], [89, -0.013], [93, 0.006], [99, 0]]) : 0;
  return { squash: hit + 0.006 * Math.sin((2 * Math.PI * (f + PHASE[i])) / 75), sway: 0.8 * Math.sin((2 * Math.PI * (f + 2 * PHASE[i])) / 75) };
};

// The 0/1 tab: six swaps, none on frame 0; "1" shows across the seam (ChatGPT round lp7-plan).
const SWAPS = [15, 40, 65, 90, 115, 140];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

const COUNTER = "radial-gradient(ellipse 72% 58% at 50% 60%, #FFFFFF 0%, #FFF3DC 45%, #EBD3A8 100%)";
const GAG = "radial-gradient(ellipse 70% 62% at 58% 55%, #FFE7A0 0%, #F2B640 55%, #C98620 100%)";

const Board: React.FC<{ f: number }> = ({ f }) => {
  const z = zeroOne(f);
  const s = slipkinAt(f);
  const items: JellyItem[] = FLAVOURS.flatMap((fl, i) => {
    if (i === 4) return [];
    const c = cellCenter(i, L);
    const j = jiggle(i, f);
    return [{ x: c.x, y: c.y + SAUCER_DY, tex: `${J}${fl.tex}.jpg`, scale: JELLY_S * L.jitter[i].s, tilt: L.jitter[i].r, phase: PHASE[i], period: fl.period, seed: i, ...j }];
  });
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule={["LIKE COUNT: KEEP THE LAST DIGIT", "THAT'S YOUR JELLY"]} />
      {FLAVOURS.map((fl, i) => (
        <CellFrame key={i} i={i} layout={L} label={fl.label} bg={i === 4 ? GAG : COUNTER} digit={i === 0 ? z.digit : undefined} squash={i === 0 ? z.squash : 0} />
      ))}
      <JellyBoard items={items} hand={handAt(f)} handSaucer={{ x: HX, y: HY - 4 }} height={L.boardBottom} />
      <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
        <Stretch f={f} />
        <SlipkinRig p={s.p} x={s.x} ground={RIG_GROUND} scale={S} frame={f} />
        {s.bun && (
          <Img
            src={staticFile(`${J}bunched.png`)}
            style={{ position: "absolute", left: s.bun.x - 55, top: s.bun.y - 45, width: 110, transform: `scale(${s.bun.s}, ${s.bun.s * (s.bun.flat ?? 1)}) rotate(${s.bun.r}deg)` }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute", top: CAP_TOP, left: 0, width: W, height: CAP_H, background: "rgba(23,18,15,0.86)",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontSize: 60, color: "white",
      WebkitTextStroke: "6px #17120F", paintOrder: "stroke fill", zIndex: 10,
    }}
  >
    {text}
  </div>
);

// "Toy Theme" by NastelBom (Pixabay 442638, no attribution needed); its tick at 16.285 s lands on f84.
// The excerpt plays continuously from f142 through the seam to f84, then stops for Henry.
const musicVol = (f: number) => interpolate(f, [0, 70, 83, 86, 92], [0.22, 0.22, 0.26, 0.12, 0], clamp);
const insertVol = (f: number) => interpolate(f, [0, 76, 82, 83], [1, 1, 0.3, 0], clamp); // drops "Look" at the cut

export const JellyWave: React.FC = () => {
  const f = useCurrentFrame();
  const video = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={POP}>
        <OffthreadVideo src={staticFile(`${J}insert.mp4`)} startFrom={8} style={video} volume={(t) => insertVol(t)} />
      </Sequence>
      <Sequence from={POP} durationInFrames={SEAT - POP}>
        <OffthreadVideo src={staticFile(`${J}henry.mp4`)} style={video} volume={1.15} />
      </Sequence>
      <Sequence from={SEAT} durationInFrames={END - SEAT}>
        <OffthreadVideo src={staticFile(`${J}insert.mp4`)} style={video} />
      </Sequence>
      <Board f={f} />
      <MemeWatermark top={1236} left={56} size={45} />
      <div style={{ position: "absolute", top: L.boardBottom, width: W, height: CAP_TOP - L.boardBottom, background: C.ink, zIndex: 9 }} />
      <Caption text="ME WITH 5:" />
      <Sequence durationInFrames={95}>
        <Audio src={staticFile(`${J}music.wav`)} startFrom={8} volume={(t) => musicVol(t)} />
      </Sequence>
      <Sequence from={SEAT} durationInFrames={END - SEAT}>
        <Audio src={staticFile(`${J}music.wav`)} volume={0.22} />
      </Sequence>
      <Sequence from={9} durationInFrames={POP - 9}>
        <Audio src={staticFile(`${J}sfx_peel.wav`)} volume={(t) => interpolate(t, [0, 60, 74, 75], [0.5, 0.6, 0.7, 0], clamp)} />
      </Sequence>
      <Sequence from={POP}>
        <Audio src={staticFile(`${J}sfx_pop.wav`)} volume={0.6} />
      </Sequence>
      <Sequence from={87} durationInFrames={14}>
        <Audio src={staticFile(`${J}sfx_settle.wav`)} volume={0.18} />
      </Sequence>
      <Sequence from={SEAT - 1} durationInFrames={END - SEAT + 1}>
        <Audio src={staticFile(`${J}sfx_slap.wav`)} volume={(t) => interpolate(t, [0, 4, 8], [0.55, 0.55, 0], clamp)} />
      </Sequence>
    </AbsoluteFill>
  );
};
