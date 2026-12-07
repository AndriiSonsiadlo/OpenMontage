// LuckyPick Short 3: "A hole in one. Literally." (plan: research/_consult/out/lp3-plan.md).
// One meme for the whole Short: "ME WITH 0/1:" + Caddyshack, Carl Spackler "It's in the hole!" (original audio).
// Slipkin stands in cell 8 with a coffee-stirrer putter; contact on f8 (Carl's swing), the glazed doughnut hole
// rolls left, up the gutter past Boston Cream, climbs the Original Glazed rim, rides it and drops into the ring
// on "hole" (f127). Hold, then a bakery tissue sweeps the screen (f137-149) and resets the board under it, so
// frame 149 leads into frame 0 (ball teed, putter grounded). No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BoardBackground, C, CellFrame, COLS, HEAD, Layout, Masthead, MemeWatermark, W, cellCenter } from "../kit/Board";
import { BALL_R, Ball, DONUT_LEAN, DONUT_R, Donut, DonutBoard } from "../kit/DonutItems";
import { BASE_POSE, RigPose, SlipkinRig, mixPose, poseAt } from "../kit/SlipkinRig";

export const DONUT_FRAMES = 150; // 5.0 s, two 75-frame turns of every doughnut
const END = DONUT_FRAMES;
const HIT = 8; // stirrer contact, on Carl's swing
const RIM_END = 120; // ball tips off the rim into the hole
const SEAT = 127; // seated on Carl's "hole"
const WIPE = 137; // tissue enters at the top

// Short 3's authored layout (ChatGPT lp3-plan, section E): board 24 px taller than Short 2, shorter cells.
const L: Layout = {
  boardBottom: 1128,
  cols: COLS,
  rows: [385, 672, 959],
  cellH: 270,
  jitter: [
    { dx: 0, dy: 0, s: 1.0, r: 0 },
    { dx: 3, dy: -2, s: 0.994, r: 1.5 },
    { dx: -3, dy: 2, s: 1.006, r: -1.5 },
    { dx: -4, dy: 1, s: 0.992, r: -2.0 },
    { dx: 4, dy: -1, s: 1.008, r: 2.0 },
    { dx: -2, dy: -2, s: 1.004, r: -1.0 },
    { dx: 2, dy: 2, s: 0.996, r: 1.0 },
    { dx: 1, dy: 0, s: 1.0, r: 0.5 },
    { dx: -1, dy: 0, s: 1.0, r: -0.5 },
  ],
};
const CAP_TOP = 1136;
const CAP_H = 100;
const REACT_TOP = CAP_TOP + CAP_H;

const D = "luckypick/donut/";
// hole = measured hole radius / outer radius of each photo (crop script in the project's artifacts).
const CELLS: { tex: string; label: string; ring: boolean; hole?: number }[] = [
  { tex: "glazed", label: "Original Glazed", ring: true, hole: 0.2 },
  { tex: "raspberry", label: "Raspberry Jelly", ring: false },
  { tex: "maple", label: "Maple Pecan", ring: true, hole: 0.17 },
  { tex: "blueberry", label: "Blueberry Cake", ring: true, hole: 0.2 },
  { tex: "boston", label: "Boston Cream", ring: false },
  { tex: "coconut", label: "Toasted Coconut", ring: true, hole: 0.15 },
  { tex: "chocolate", label: "Chocolate Iced", ring: true, hole: 0.19 },
  { tex: "cinnamon", label: "Cinnamon Sugar", ring: true, hole: 0.19 },
  { tex: "cider", label: "Apple Cider", ring: true, hole: 0.18 },
];
const PHASE = [0, 41, 17, 63, 29, 52, 8, 35, 70];
const ITEM_DY = -18; // doughnut sits above the label
const BASE_S = 0.9;
const CIN_DX = 62; // Cinnamon Sugar moves right to leave Slipkin room in cell 8
const CIN_S = 0.72;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the 0/1 doughnut and points on it (local doughnut space -> screen) ----
const G_S = 0.98; // glazed scale
const g0 = cellCenter(0, L);
const GC = { x: g0.x, y: g0.y + ITEM_DY };
const RHO = ((1 + 0.2) / 2) * DONUT_R; // ring centre-line radius
const TUBE_TOP = ((DONUT_R * (1 - 0.2)) / 2) * 0.78; // tube half-thickness after flattening
const BALL_S = 1;
const BR = BALL_R * BALL_S;
const sinL = Math.sin(DONUT_LEAN), cosL = Math.cos(DONUT_LEAN);
const onGlazed = (lx: number, ly: number, lz: number) => ({
  x: GC.x + lx * G_S,
  y: GC.y - (ly * cosL + lz * sinL) * G_S,
  z: (-ly * sinL + lz * cosL) * G_S,
});
const rimAt = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return onGlazed(RHO * Math.cos(a), RHO * Math.sin(a), TUBE_TOP + BR * 0.92);
};
const SEATED_H = 8;
const seated = onGlazed(0, 0, SEATED_H);

// ---- the putt: one path sampled into points with arc length ----
type PP = { x: number; y: number; z: number; sh: number };
const TEE = { x: 404, y: 1040 - BR };
const bez = (p0: number[], p1: number[], p2: number[], p3: number[], n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t;
    return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
  });
const RIM_IN = -50, RIM_OUT = 62; // degrees on the ring, screen lower-right round to the back
const floorIn = onGlazed((DONUT_R + BR * 0.7) * Math.cos((RIM_IN * Math.PI) / 180), (DONUT_R + BR * 0.7) * Math.sin((RIM_IN * Math.PI) / 180), 0);
const PATH: PP[] = (() => {
  const pts: PP[] = [{ ...TEE, z: 300, sh: 1 }];
  const floor = (xy: number[]) => pts.push({ x: xy[0], y: xy[1], z: 300, sh: 1 });
  bez([TEE.x, TEE.y], [388, TEE.y], [385, 990], [385, 945], 40).forEach(floor);
  for (let i = 1; i <= 60; i++) floor([385, lerp(940, 600, i / 60)]);
  bez([385, 600], [385, 540], [floorIn.x + 18, floorIn.y + 30], [floorIn.x, floorIn.y], 40).forEach(floor);
  const r0 = rimAt(RIM_IN);
  for (let i = 1; i <= 8; i++) {
    const t = ease(i / 8); // climb the rim
    pts.push({ x: lerp(floorIn.x, r0.x, t), y: lerp(floorIn.y, r0.y, t) - Math.sin(t * Math.PI) * 6, z: lerp(300, r0.z + 60, t), sh: 1 - t });
  }
  for (let i = 1; i <= 60; i++) {
    const r = rimAt(lerp(RIM_IN, RIM_OUT, i / 60));
    pts.push({ ...r, z: r.z + 60, sh: 0 });
  }
  return pts;
})();
const CUM = PATH.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p.x - PATH[i - 1].x, p.y - PATH[i - 1].y) : 0], []);
const TOTAL = CUM[CUM.length - 1];
// Speed keys (relative px/frame), scaled so the path ends exactly at RIM_END: a firm strike, a steady
// roll up the 4/5 corridor, then the putt dies along the lip (ChatGPT lp3-plan, section C).
const VK: [number, number][] = [[HIT, 9], [HIT + 6, 7], [42, 5.2], [72, 4.6], [100, 3.6], [RIM_END, 2.2]];
const vAt = (f: number) => interpolate(f, VK.map((k) => k[0]), VK.map((k) => k[1]), clamp);
const RAW = Array.from({ length: RIM_END - HIT + 1 }, (_, i) => i).reduce<number[]>((a, i) => [...a, i ? a[i - 1] + (vAt(HIT + i - 1) + vAt(HIT + i)) / 2 : 0], []);
const distAt = (f: number) => {
  const t = Math.min(RIM_END - HIT, Math.max(0, f - HIT));
  const i = Math.floor(t), k = t - i;
  const r = i >= RAW.length - 1 ? RAW[RAW.length - 1] : lerp(RAW[i], RAW[i + 1], k);
  return (r / RAW[RAW.length - 1]) * TOTAL;
};
const pointAt = (s: number): PP & { dir: number } => {
  let i = CUM.findIndex((c) => c >= s);
  if (i <= 0) i = 1;
  const a = PATH[i - 1], b = PATH[i];
  const t = (s - CUM[i - 1]) / Math.max(1e-6, CUM[i] - CUM[i - 1]);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), sh: lerp(a.sh, b.sh, t), dir: Math.atan2(b.y - a.y, b.x - a.x) };
};

const SWAP_BALL = 140; // tissue covers the 0/1 cell: the seated ball goes
const SWAP_TEE = 142; // tissue covers cell 8: Slipkin and the teed ball reset

const ballAt = (f: number): Ball | null => {
  if (f >= SWAP_BALL && f < SWAP_TEE) return null;
  if (f >= SWAP_TEE || f <= HIT) return { x: TEE.x, y: TEE.y, z: 300, roll: 0, dir: Math.PI, scale: BALL_S, shadow: 1 };
  if (f <= RIM_END) {
    const s = distAt(f);
    const p = pointAt(s);
    return { x: p.x, y: p.y, z: p.z, roll: s / BR, dir: p.dir, scale: BALL_S, shadow: p.sh };
  }
  // tip off the rim into the hole, a small settle, then sit
  const end = pointAt(TOTAL);
  const roll = TOTAL / BR;
  if (f < SEAT) {
    const t = Easing.in(Easing.quad)(interpolate(f, [RIM_END, SEAT], [0, 1], clamp));
    return { x: lerp(end.x, seated.x, t), y: lerp(end.y, seated.y, t) - Math.sin(t * Math.PI) * 5, z: lerp(end.z, seated.z + 40, t), roll: roll + t * 1.4, dir: end.dir + Math.PI * 0.8, scale: BALL_S, shadow: 0 };
  }
  const bob = f < SEAT + 6 ? Math.sin(((f - SEAT) / 6) * Math.PI) * 3 : 0;
  return { x: seated.x, y: seated.y - bob, z: seated.z + 40, roll: roll + 1.4, dir: end.dir + Math.PI * 0.8, scale: BALL_S, shadow: 0, socket: 1 };
};

// ---- Slipkin in cell 8, with the stirrer putter ----
const S = 0.82;
const RIG_X = 488;
const RIG_GROUND = 1040;
const HEAD_AT = { x: RIG_X - 4, y: RIG_GROUND - (34 + 70) * S };
const STICK = { src: `${D}stirrer.png`, len: 76, w: 12 };
const grip = (a: number) => ({ ...STICK, angle: a });

const ADDRESS: RigPose = { ...BASE_POSE, tilt: -5, lh: [-50, 24], rh: [-38, 27], lg: "fist", rg: "fist", lgr: -20, rgr: 20, feet: 18, look: [-0.9, -0.6], mouth: "flat", brow: 0.2, stick: grip(-17) };
const STRIKE: RigPose = { ...ADDRESS, stick: grip(-28) }; // closes the air gap on contact
const BACK: RigPose = { ...ADDRESS, tilt: -2, lh: [-38, 24], rh: [-26, 27], look: [-0.7, 0.6], stick: grip(30) };
const THROUGH: RigPose = { ...ADDRESS, tilt: -9, lh: [-60, 18], rh: [-48, 21], look: [-0.9, 0.1], stick: grip(-70) };
const WATCH: RigPose = { ...THROUGH, tilt: -11, lid: 0.2, brow: 0.5, stick: grip(-48) };
const STEER: RigPose = { ...WATCH, tilt: -15, lh: [-62, 14], rh: [-50, 17], mouth: "o", eyeScale: 1.12, brow: 0.8, lid: 0, stick: grip(-78) };
const CHEER: RigPose = { ...ADDRESS, tilt: 6, lh: [-70, 6], rh: [58, -78], lg: "open", rg: "fist", lgr: 0, rgr: -10, happy: true, mouth: "grin", brow: 1, look: [0, 0], stick: { ...grip(160), hand: "r" } };
const KEYS: [number, RigPose][] = [
  [0, ADDRESS],
  [6, BACK],
  [HIT, STRIKE],
  [13, THROUGH],
  [34, WATCH],
  [96, STEER],
  [SEAT + 3, CHEER],
];

const slipkinPose = (f: number, ball: Ball | null): RigPose => {
  if (f >= SWAP_TEE) return { ...ADDRESS };
  let p: RigPose;
  if (f <= HIT) p = f < 6 ? mixPose(ADDRESS, BACK, f / 6) : mixPose(BACK, STRIKE, (f - 6) / 2); // fast forward stroke
  if (f === HIT) p = { ...STRIKE };
  else p = { ...poseAt(f, KEYS, 5) };
  if (ball && f > 20 && f < SEAT) {
    const dx = ball.x - HEAD_AT.x, dy = ball.y - HEAD_AT.y, n = Math.hypot(dx, dy) || 1;
    p.look = [dx / n, dy / n * 0.9]; // eyes ride the ball
  }
  if (f > 40 && f < SEAT) p.tilt += Math.sin((f - 40) / 9) * 2; // body English
  if (f >= SEAT + 1 && f < SEAT + 11) p.hop = Math.sin(((f - SEAT - 1) / 10) * Math.PI) * 18;
  const b = (f + 21) % 47; // blink
  if (b < 4 && !p.happy && f > 20) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

// The 0/1 tab flips (ChatGPT lp3-plan): four flips, "1" on the seat and on frame 0.
const SWAPS = [8, 46, 83, 121];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 1 ? [0.35, 0.2][near] : 0 }; // glyph stays >= 75 % tall so a squashed 0 never reads as 8 (ChatGPT lp3-review)
};

// The tissue sweep: top edge y per frame (1300 x 901 sheet, rotated -3 deg).
const TISSUE_H = 901;
const tissueTop = (f: number) => interpolate(f, [WIPE, END - 1], [-TISSUE_H - 20, 1925], clamp);

const Sparkle: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - SEAT) / 10;
  if (t < 0 || t > 1) return null;
  const stars = [
    [-34, -26, 1],
    [30, -34, 0.8],
    [40, 10, 0.6],
    [-26, 18, 0.55],
  ];
  return (
    <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 6, pointerEvents: "none" }}>
      {stars.map(([dx, dy, k], i) => {
        const s = 16 * k * Math.sin(Math.min(1, t * 1.4) * Math.PI);
        const x = seated.x + dx * (0.7 + t * 0.6), y = seated.y + dy * (0.7 + t * 0.6);
        return (
          <path
            key={i}
            d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`}
            fill="#FFF7D6"
            stroke="#FFC83D"
            strokeWidth={1.5}
            opacity={1 - t * 0.6}
          />
        );
      })}
    </svg>
  );
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const z = zeroOne(f);
  const ball = ballAt(f);
  const p = slipkinPose(f, ball);
  const items: Donut[] = CELLS.map((c, i) => {
    const ctr = cellCenter(i, L);
    const j = L.jitter[i];
    return {
      x: ctr.x + (i === 7 ? CIN_DX : 0),
      y: ctr.y + ITEM_DY + (i === 7 ? -10 : 0),
      photo: `${D}${c.tex}.jpg`,
      ring: c.ring,
      hole: c.hole,
      scale: i === 0 ? G_S : BASE_S * j.s * (i === 7 ? CIN_S / BASE_S : 1),
      tilt: j.r,
      phase: PHASE[i],
    };
  });
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Img
        src={staticFile(`${D}box.jpg`)}
        style={{ position: "absolute", left: 8, top: 234, width: W - 16, height: L.boardBottom - 234 - 2, objectFit: "fill", borderRadius: 10, boxShadow: `0 10px 24px rgba(0,0,0,0.35)` }}
      />
      <Masthead rule={["LAST LIKE DIGIT", "= YOUR DOUGHNUT"]} />
      {CELLS.map((c, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={c.label}
          bg={i === 4 ? C.gold : "#F7EEDB"}
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
          labelDx={i === 7 ? 40 : 0}
        />
      ))}
      <DonutBoard items={items} balls={ball ? [ball] : []} ballPhoto={`${D}glazed.jpg`} height={L.boardBottom} period={75} />
      <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
      <Sparkle f={f} />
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
      background: "rgba(23,18,15,0.86)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontSize: 66,
      color: "white",
      WebkitTextStroke: "6px #17120F",
      paintOrder: "stroke fill",
      zIndex: 10,
    }}
  >
    {text}
  </div>
);

// "Jazz Lounge" by The_Mountain (Pixabay Content License, no attribution needed), ducked under Carl's whisper and call.
const musicVol = (f: number) => interpolate(f, [0, 66, 78, 138, 146, 149], [0.14, 0.14, 0.05, 0.05, 0.12, 0.14], clamp);

export const DonutHoleInOne: React.FC = () => {
  const f = useCurrentFrame();
  const video = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  const tt = tissueTop(f);
  // The preroll (the 0.4 s before frame 0) shows above the tissue's top edge, so the meme loops under it too.
  const prerollClip = Math.max(0, tt + 34 - REACT_TOP);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <OffthreadVideo src={staticFile(`${D}carl.mp4`)} startFrom={12} style={video} />
      {f >= WIPE && prerollClip > 0 && (
        <Sequence from={WIPE + 1}>
          <OffthreadVideo src={staticFile(`${D}carl.mp4`)} startFrom={0} muted style={{ ...video, clipPath: `inset(0 0 ${Math.max(0, 1920 - REACT_TOP - prerollClip)}px 0)` }} />
        </Sequence>
      )}
      <Board f={f} />
      <MemeWatermark top={1258} left={40} />
      <div style={{ position: "absolute", top: L.boardBottom, width: W, height: CAP_TOP - L.boardBottom, background: C.ink, zIndex: 9 }} />
      <Caption text="ME WITH 0/1:" />
      {f >= WIPE && (
        <Img
          src={staticFile(`${D}tissue.png`)}
          style={{
            position: "absolute",
            left: -110,
            top: tt,
            width: 1300,
            height: TISSUE_H,
            transform: "rotate(-3deg)",
            filter: "drop-shadow(0 18px 22px rgba(0,0,0,0.35))",
            zIndex: 20,
          }}
        />
      )}
      <Audio src={staticFile(`${D}music.wav`)} volume={musicVol} />
      <Sequence from={HIT - 1}>
        <Audio src={staticFile(`${D}sfx_tick.wav`)} volume={0.9} />
      </Sequence>
      <Sequence from={HIT + 1} durationInFrames={RIM_END - HIT - 20}>
        <Audio src={staticFile(`${D}sfx_roll.wav`)} volume={(i) => interpolate(i, [0, 60, 85], [0.55, 0.4, 0], clamp)} />
      </Sequence>
      <Sequence from={RIM_END - 22}>
        <Audio src={staticFile(`${D}sfx_rim.wav`)} volume={0.6} />
      </Sequence>
      <Sequence from={SEAT - 1}>
        <Audio src={staticFile(`${D}sfx_seat.wav`)} volume={0.9} />
      </Sequence>
      <Sequence from={WIPE - 1}>
        <Audio src={staticFile(`${D}sfx_swish.wav`)} volume={0.45} />
      </Sequence>
    </AbsoluteFill>
  );
};
