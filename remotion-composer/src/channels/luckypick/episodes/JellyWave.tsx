// LuckyPick Short 7: "Why did my lime jelly wave back?" (plan: research/_consult/out/lp7-plan.md).
// Rules v2 (owner 2026-12-07): eight real Jell-O boxes turn in 3D around the served Lime jelly in cell 5;
// symmetric grid, safe top, seam caption.
// Like count's last digit picks one of nine Jell-O flavours. Slipkin stands IN cell 5 and peels a
// frosted silicone hand mould off the Lime jelly (two tugs, a rolling peel, stuck at the fingertips).
// f84 the mould pops off: the jelly hand recoils, then WAVES; Slipkin, frozen, waves back once; the
// hand answers with a bigger wave; he jams the mould back on (seated f142) and is back at the f0 grip.
// Meme panel "ME WITH 5:": Frankenstein (1931) creature's hand insert (f142-149 + f0-83, one continuous
// excerpt across the seam), hard cut on the pop to Henry "It's alive!" (f84-141).
// No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BoardBackground, CellFrame, Masthead, MemeWatermark, SeamCaption, W, cellCenter, gridLayout } from "../kit/Board";
import { SpinBoard, SpinItem } from "../kit/SpinItems";
import { JellyBoard, JellyHand } from "../kit/JellyItems";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";

export const JELLY_FRAMES = 150; // 5.0 s
const END = JELLY_FRAMES;
const POP = 84;
const SEAT = 142;

// Rules v2: symmetric grid, an 18 px gutter for this Short.
const L = gridLayout({ gutter: 18 });
const REACT_TOP = L.boardBottom;

const J = "luckypick/jelly/";
const FLAVOURS = [
  { box: "strawberry", label: "Strawberry" },
  { box: "orange", label: "Orange" },
  { box: "blackcherry", label: "Black Cherry" },
  { box: "peach", label: "Peach" },
  { box: "lime", label: "Lime" }, // served: the jelly hand
  { box: "berryblue", label: "Berry Blue" },
  { box: "raspberry", label: "Raspberry" },
  { box: "lemon", label: "Lemon" },
  { box: "cherry", label: "Cherry" },
];
const JB = `${"luckypick/jelly/"}brands/`;
const PHASE = [0, 41, 97, 23, 0, 12, 128, 60, 31];
const BOX_PHASE = [0, -38, 22, -14, 0, 34, -26, 8, 40]; // every box starts front-on (frame 0 reads)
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
const bunchedAt = (f: number, p: RigPose, x: number) => {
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
  const boxes: SpinItem[] = FLAVOURS.flatMap((fl, i) => {
    if (i === 4) return [];
    const c = cellCenter(i, L);
    const side = `${JB}${fl.box}-side.png`;
    return [{ x: c.x, y: c.y - 22, side: `${JB}${fl.box}-front.jpg`, back: `${JB}${fl.box}-front.jpg`, end: side, top: side, dims: [186, 124, 44], pitch: 0.15, hold: 0.75, phase: BOX_PHASE[i] }];
  });
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule="LIKE'S LAST DIGIT = YOUR JELL-O" />
      {FLAVOURS.map((fl, i) => (
        <CellFrame key={i} i={i} layout={L} label={fl.label} bg={i === 4 ? GAG : COUNTER} digit={i === 0 ? z.digit : undefined} squash={i === 0 ? z.squash : 0} />
      ))}
      <SpinBoard items={boxes} height={L.boardBottom} period={END} />
      <JellyBoard items={[]} hand={handAt(f)} handSaucer={{ x: HX, y: HY - 4 }} height={L.boardBottom} />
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
      <MemeWatermark top={REACT_TOP + 64} left={56} size={45} />
      <SeamCaption text="ME WITH 5:" y={L.boardBottom} />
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
