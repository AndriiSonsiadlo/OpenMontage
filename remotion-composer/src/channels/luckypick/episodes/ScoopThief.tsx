// LuckyPick Short 2: "Last digit of the likes = your scoop" (owner switched from pick-three, 2026-12-06) (plan: research/_consult/out/luckypick-short2.md).
// 0-105 "EVERYONE EXCEPT 8:" + Holt "Vindication!" (original audio). Slipkin stands in cell 7 beside Mango,
// eyes 8 (64), unrolls his paper-slip tongue (90), grabs the Salted Caramel scoop (103), pulls it into his cheek
// (106-119) on the hard cut to "ME WITH 8:" + Vizzini "Inconceivable!". He pushes the caramel curl back in, it
// springs out; a hiccup pops the scoop back onto the 8 cone (180-188) and he settles into the frame 0 pose.
// No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BoardBackground, C, CELL, CellFrame, COLS, HEAD, Layout, Masthead, MemeWatermark, W, cellCenter, cellXY } from "../kit/Board";
import { ConeBoard, ConeItem, Topping } from "../kit/ConeItems";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";

export const SCOOP_FRAMES = 195; // 6.5 s, one full turn of every cone
const END = SCOOP_FRAMES;
const CUT = 106;

// Short 2's authored layout (ChatGPT round, section E): board 26 px shorter than Short 1, tighter rows.
const L: Layout = {
  boardBottom: 1104,
  cols: COLS,
  rows: [374, 662, 950],
  cellH: 276,
  jitter: [
    { dx: -5, dy: 2, s: 1.01, r: -1.0 },
    { dx: 4, dy: -3, s: 0.99, r: 0.8 },
    { dx: 2, dy: 1, s: 1.0, r: -0.4 },
    { dx: -3, dy: -2, s: 0.99, r: 0.6 },
    { dx: 1, dy: 3, s: 1.01, r: -0.5 },
    { dx: 3, dy: -1, s: 1.0, r: 0.3 },
    { dx: -8, dy: 1, s: 0.98, r: -0.8 },
    { dx: 5, dy: -2, s: 1.02, r: 0.7 },
    { dx: 1, dy: 1, s: 1.0, r: 0.3 },
  ],
};
const CAP_TOP = 1112;
const CAP_H = 92;
const REACT_TOP = CAP_TOP + CAP_H;

const I = "luckypick/icecream/";
const FLAVOURS: { tex: string; label: string; topping: Topping }[] = [
  { tex: "chocolate", label: "Chocolate", topping: "stick" },
  { tex: "strawberry", label: "Strawberry", topping: "cherry" },
  { tex: "mint", label: "Mint Chip", topping: "stick" },
  { tex: "vanilla", label: "Vanilla", topping: "cherry" },
  { tex: "cookiedough", label: "Cookie Dough", topping: "stick" },
  { tex: "pistachio", label: "Pistachio", topping: "none" },
  { tex: "mango", label: "Mango", topping: "cherry" },
  { tex: "caramel", label: "Salted Caramel", topping: "curl" },
  { tex: "blueberry", label: "Blueberry", topping: "stick" },
];
const PHASE = [0, 71, 23, 140, 47, 166, 98, 120, 31];
const CONE_DY = -16; // cone centre sits a little above the cell centre, clear of the label
const MANGO_DX = -64; // Mango moves left to leave Slipkin room in cell 7

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Slipkin in cell 7 (index 6), page coordinates.
const S = 0.82;
const c7 = cellXY(6, L);
const RIG_X = c7.x + CELL - 70;
const RIG_GROUND = c7.y + L.cellH - 44;
// Mouth (slip root) in page coordinates for a pose: body centre, then the face's mouth offset rotated by the lean.
const mouthAt = (p: RigPose) => {
  const by = RIG_GROUND - (34 + p.hop + 62 * p.squash) * S;
  const r = (p.tilt * Math.PI) / 180;
  const lx = -3.7 * (2 - p.squash), ly = 20 * p.squash;
  return { x: RIG_X + (lx * Math.cos(r) - ly * Math.sin(r)) * S, y: by + (lx * Math.sin(r) + ly * Math.cos(r)) * S };
};

// Cell 8 (index 7) scoop centre on screen (scoop sits ~38 px above the cone centre after the 3D tilt).
const c8 = cellCenter(7, L);
const SCOOP8 = { x: c8.x, y: c8.y + CONE_DY - 38 * L.jitter[7].s };

const SIT: RigPose = { ...BASE_POSE, lh: [-60, 26], rh: [56, 26], lg: "open", rg: "open", feet: 16, mouth: "smile", look: [0, 0.1] };
const EYE: RigPose = { ...SIT, look: [1, -0.4], lid: 0.25, brow: 0.3, mouth: "flat" };
const LEAN: RigPose = { ...EYE, tilt: 9, rh: [72, -6], rg: "fist", rgr: 20, lh: [-54, 22], lid: 0.1 };
const STRETCH: RigPose = { ...LEAN, tilt: 12, eyeScale: 1.1, brow: 0.6 };
const STUFFED: RigPose = { ...SIT, tilt: 2, look: [-0.7, -0.2], lid: 0.35, brow: 0.5, mouth: "flat", cheek: 1, curl: 1, lh: [-58, 24], rh: [56, 24] };
const PUSH: RigPose = { ...STUFFED, lh: [-4, 14], lg: "point", lgr: 60, look: [0.2, 0.4] };
const CLAMP: RigPose = { ...STUFFED, lh: [-22, 16], rh: [16, 18], lg: "open", rg: "open", lgr: 70, rgr: -70, eyeScale: 1.15, brow: 0.9, look: [0, 0] };
const HICCUP: RigPose = { ...CLAMP, eyeScale: 1.35, cheek: 0, curl: 0, mouth: "o", lh: [-62, -20], rh: [62, -20], brow: 1 };
const KEYS: [number, RigPose][] = [
  [0, SIT],
  [64, EYE],
  [76, LEAN],
  [96, STRETCH],
  [110, STUFFED],
  [136, PUSH],
  [148, STUFFED],
  [163, CLAMP],
  [181, HICCUP],
  [192, SIT],
];

// Slip reach (body px at scale 1) and the scoop's flight, 0..1 along mouth <-> cell 8.
const reachT = (f: number) => {
  if (f < 90) return 0;
  if (f <= 99) return ease(interpolate(f, [90, 99], [0, 1]));
  if (f <= 103) return 1; // hold the contact so it reads
  if (f <= 105) return 1 + 0.06 * Math.sin(((f - 103) / 2) * Math.PI); // two-frame stretch on contact
  if (f <= 111) return ease(interpolate(f, [106, 111], [1, 0]));
  return 0;
};
// Where the stolen scoop is: 1 = on the 8 cone, 0 = in the mouth; null = drawn on the cone as normal.
const flightT = (f: number): number | null => {
  if (f < CUT || f >= 190) return null;
  if (f <= 111) return reachT(f);
  if (f < 180) return 0;
  return ease(interpolate(f, [180, 190], [0, 1])); // halfway at 185, seated on 190
};

const slipkinPose = (f: number): RigPose => {
  const p = { ...poseAt(f, KEYS, 7) };
  if (f < 64 || f >= 188) p.feet = 16 + Math.sin((f / END) * Math.PI * 6) * 3; // idle foot shuffle, loops
  if (f >= 136 && f < 148) p.curl = interpolate(f, [136, 140, 145, 148], [1, 0.25, 0.25, 1.1], clamp); // pushed in, springs out
  if (f >= 161 && f < 180) p.cheek = 1 + 0.12 * Math.sin((f - 161) * 1.4); // wobble before the hiccup
  if (f >= 180 && f < 186) p.hop = Math.sin(((f - 180) / 6) * Math.PI) * 16;
  const r = reachT(f);
  if (r > 0) {
    const m = mouthAt(p);
    const dx = SCOOP8.x - 30 - m.x, dy = SCOOP8.y - m.y;
    p.slipReach = (Math.hypot(dx, dy) / S) * r;
    p.slipAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
  }
  const b = (f + 11) % 52; // blink
  if (b < 4 && !p.happy) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

// The 0/1 tab flips about once a second; six flips keep "1" on both sides of the loop seam,
// and none lands on frame 0 (the board must be readable there).
const SWAPS = [16, 49, 81, 114, 146, 179];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const z = zeroOne(f);
  const p = slipkinPose(f);
  const t = flightT(f);
  const items: ConeItem[] = FLAVOURS.map((fl, i) => {
    const ctr = cellCenter(i, L);
    return {
      x: ctr.x + (i === 6 ? MANGO_DX : 0),
      y: ctr.y + CONE_DY,
      scoop: `${I}${fl.tex}.jpg`,
      waffle: `${I}waffle.png`,
      topping: fl.topping,
      scale: L.jitter[i].s * (i === 6 ? 0.86 : 1),
      tilt: L.jitter[i].r,
      phase: PHASE[i],
      seed: i + 2,
      scoopScale: i === 7 && t !== null ? 0 : 1,
    };
  });
  if (t !== null) {
    // the stolen scoop on its own, between the 8 cone and Slipkin's mouth, shrinking as it nears the mouth
    const m = mouthAt(p);
    const k = lerp(0.42, 1, t) * L.jitter[7].s;
    const x = lerp(m.x + 14, SCOOP8.x, t), y = lerp(m.y, SCOOP8.y, t);
    items.push({ ...items[7], x, y: y + 38 * k, scale: k, tilt: 0, scoopScale: 1, noCone: true });
  }
  const swallowed = t !== null && t < 0.08; // fully inside the cheek: hide the 3D scoop
  if (swallowed) items.pop();
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule={["LAST DIGIT OF THE LIKES", "= YOUR SCOOP"]} />
      {FLAVOURS.map((fl, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={fl.label}
          bg={i === 4 ? C.gold : "#FFFFFF"}
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
        >
        </CellFrame>
      ))}
      <ConeBoard items={items} height={L.boardBottom} period={END} />
      <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      top: CAP_TOP,
      left: 0,
      width: W,
      height: CAP_H,
      background: "rgba(23,18,15,0.84)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontSize: 60,
      color: "white",
      WebkitTextStroke: "6px #17120F",
      paintOrder: "stroke fill",
      zIndex: 10,
    }}
  >
    {text}
  </div>
);

// "Sneaky Tiptoe Music" by alex-morgan (Pixabay Content License, no attribution needed), under the clips' own audio.
const musicVol = (f: number) => interpolate(f, [0, 40, 50, 100, 106, 112, 150, 160, 180, 194], [0.1, 0.1, 0.16, 0.16, 0.08, 0.08, 0.08, 0.18, 0.2, 0.12], clamp);

export const ScoopThief: React.FC = () => {
  const f = useCurrentFrame();
  const video = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={CUT}>
        <OffthreadVideo src={staticFile(`${I}holt.mp4`)} style={video} />
      </Sequence>
      <Sequence from={CUT}>
        <OffthreadVideo src={staticFile(`${I}viz.mp4`)} style={video} />
      </Sequence>
      <Board f={f} />
      <MemeWatermark top={1508} left={36} />
      <div style={{ position: "absolute", top: L.boardBottom, width: W, height: CAP_TOP - L.boardBottom, background: C.ink, zIndex: 9 }} />
      <Caption text={f < CUT ? "EVERYONE EXCEPT 8:" : "ME WITH 8:"} />
      <Audio src={staticFile(`${I}music.wav`)} volume={musicVol} />
      <Sequence from={90}>
        <Audio src={staticFile(`${I}sfx_unroll.wav`)} volume={0.7} />
      </Sequence>
      <Sequence from={103}>
        <Audio src={staticFile(`${I}sfx_slurp.wav`)} volume={0.8} />
      </Sequence>
      <Sequence from={145}>
        <Audio src={staticFile(`${I}sfx_boing.wav`)} volume={0.55} />
      </Sequence>
      <Sequence from={180}>
        <Audio src={staticFile(`${I}sfx_hiccup.wav`)} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
