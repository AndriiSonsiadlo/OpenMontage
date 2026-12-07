// LuckyPick Short 12: "Jell-O Jackpot" (plan: research/_consult/out/luckypick-jello-plan.md).
// Mode B: Slipkin owns cell 9 (Cherry leaves the board) with a fortune slip in his mouth. Eight real Jell-O boxes.
// He yanks a pull ring (6-14) and the boxes spin like slot reels, stopping in a ripple (12-46), while his slip
// flickers LUCKY / UNLUCKY and lands on LUCKY. He bows (48-58); the ring gives one late click (61) and the slip
// flips to UNLUCKY on the Grail Knight's "poorly" (62). Gold outline on 9 for 15 frames. He holds the stare,
// checks nobody saw (112-124), turns the slip back to LUCKY by hand (126-132) and resets, so 149 leads into 0.
// Meme: Indiana Jones and the Last Crusade (1989), the Grail Knight "He chose poorly." on every frame, no seam
// caption (the slip and the verdict make the link), one subtitle line.
import React from "react";
import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BoardBackground, CellFrame, HEAD, Masthead, MemeWatermark, W, cellCenter, cellXY, gridLayout } from "../kit/Board";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";
import { SpinBoard, SpinItem } from "../kit/SpinItems";

export const JELLO_FRAMES = 150; // 5.0 s
const END = JELLO_FRAMES;
const L = gridLayout({ gutter: 22 });
const REACT_TOP = L.boardBottom;
const JB = "luckypick/jelly/brands/";
const J = "luckypick/jello/";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const BOXES = [
  { box: "strawberry", label: "Strawberry" },
  { box: "orange", label: "Orange" },
  { box: "blackcherry", label: "Black Cherry" },
  { box: "peach", label: "Peach" },
  { box: "lime", label: "Lime" },
  { box: "berryblue", label: "Berry Blue" },
  { box: "raspberry", label: "Raspberry" },
  { box: "lemon", label: "Lemon" },
];

// ---- timing ----
const YANK = 6; // hands on the ring
const SPIN0 = 12; // reels start
const STOP = (i: number) => 26 + i * 3; // ripple stop, last reel at 47
const LANDED = 46; // slip settles on LUCKY
const CLICK = 61; // the late ratchet click
const FLIP = 62; // UNLUCKY, on "poorly"
const PEEK = 112;
const FIXED = 130; // slip turned back to LUCKY

// Reel angle: two and a half quick turns, easing into front-on at the stop, a small overshoot settle.
const reelAngle = (i: number, f: number) => {
  const stop = STOP(i);
  if (f < SPIN0 || f > stop + 8) return 0;
  if (f <= stop) {
    const t = (f - SPIN0) / (stop - SPIN0);
    return (1 - Math.pow(1 - t, 2.2)) * Math.PI * 4; // ends exactly front-on (4 pi)
  }
  return Math.sin(((f - stop) / 8) * Math.PI * 2) * 0.12 * (1 - (f - stop) / 8);
};

// ---- Slipkin in cell 9 ----
const S = 1.0;
const c9 = cellXY(8, L);
const RIG_X = c9.x + 118;
const RIG_GROUND = c9.y + L.cellH - 58;
const bodyY = (p: RigPose) => RIG_GROUND - (34 + p.hop + 62 * p.squash) * S;
const RING_X = c9.x + 252;
const RING_Y0 = c9.y + 112; // ring centre at rest
const ringY = (f: number) =>
  RING_Y0 +
  interpolate(f, [YANK, YANK + 4, YANK + 8, YANK + 12, YANK + 16, YANK + 20], [0, 44, 44, -8, 4, 0], clamp) +
  (f >= CLICK && f < CLICK + 6 ? [0, -5, 3, -2, 1, 0][f - CLICK] : 0);
const toRing = (p: RigPose, f: number, dx = 0): [number, number] => [(RING_X + dx - RIG_X) / S, (ringY(f) + 14 - bodyY(p)) / S];

const IDLE: RigPose = { ...BASE_POSE, lh: [-104, 6], rh: [84, 4], lg: "open", rg: "open", feet: 16, look: [0.8, -0.2], mouth: "smile" };
const REACH: RigPose = { ...IDLE, tilt: 8, rg: "fist", look: [1, -0.1], brow: 0.4, mouth: "flat" };
const WATCH: RigPose = { ...IDLE, look: [-1, -0.6], eyeScale: 1.12, brow: 0.6, mouth: "o" };
const BEAM: RigPose = { ...IDLE, happy: true, mouth: "grin", lh: [-90, -40], rh: [80, -42], lgr: -30, rgr: 30, tilt: -2, look: [0, 0] };
const BOW: RigPose = { ...BEAM, squash: 0.84, hop: -6, tilt: -10, lh: [-108, 4], rh: [86, 6], lgr: 0, rgr: 0, happy: true };
const STARE: RigPose = { ...IDLE, happy: false, mouth: "grin", look: [0, 0.9], lid: 0.35, brow: -0.2, lh: [-104, 8], rh: [84, 8] };
const PEEKL: RigPose = { ...STARE, look: [-1, 0], lid: 0.2, mouth: "flat", tilt: -4 };
const PEEKR: RigPose = { ...STARE, look: [1, 0], lid: 0.2, mouth: "flat", tilt: 4 };
const FIX: RigPose = { ...PEEKR, rh: [78, 30], rg: "point", rgr: -60, look: [-0.2, 0.9], mouth: "flat" };
const KEYS: [number, RigPose][] = [
  [0, IDLE],
  [YANK, REACH],
  [YANK + 14, WATCH],
  [LANDED, BEAM],
  [50, BOW],
  [58, BOW],
  [63, { ...STARE, squash: 0.96 }],
  [PEEK, STARE],
  [116, PEEKL],
  [121, PEEKR],
  [126, FIX],
  [133, FIX],
  [140, IDLE],
];

const slipAt = (f: number): { text: string; flip: number } => {
  // flicker during the spin: the card turns edge-on and the word changes each time
  if (f >= SPIN0 && f < LANDED) {
    const k = Math.floor((f - SPIN0) / 4);
    const ph = (f - SPIN0) % 4;
    return { text: k % 2 ? "UNLUCKY" : "LUCKY", flip: ph === 3 ? 0.9 : ph === 0 && f > SPIN0 ? 0.5 : 0 };
  }
  if (f >= FLIP - 2 && f < FLIP + 2) return { text: f < FLIP ? "LUCKY" : "UNLUCKY", flip: [0.6, 1, 1, 0.5][f - FLIP + 2] };
  if (f >= FLIP && f < FIXED) {
    if (f >= FIXED - 3) return { text: "UNLUCKY", flip: [0.5, 0.85, 1][f - FIXED + 3] };
    return { text: "UNLUCKY", flip: 0 };
  }
  if (f >= FIXED && f < FIXED + 3) return { text: "LUCKY", flip: [1, 0.7, 0.3][f - FIXED] };
  return { text: "LUCKY", flip: 0 };
};

const SWAPS = [15, 52, 89, 126];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

const slipkinPose = (f: number): RigPose => {
  const p = { ...poseAt(f, KEYS, 5) };
  if (f >= YANK && f < YANK + 14) {
    p.rh = toRing(p, f, -6);
    p.rg = "fist";
  }
  const s = slipAt(f);
  p.slipText = s.text;
  p.slipFlip = s.flip;
  p.slipColor = s.text === "LUCKY" ? "#1E7A3C" : "#B3261E";
  const b = (f + 17) % 43; // blink, never on the seam or the flip
  if (b < 4 && f > 3 && f < 146 && Math.abs(f - FLIP) > 4 && !p.happy) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

const Ring: React.FC<{ f: number }> = ({ f }) => {
  const y = ringY(f);
  const top = c9.y + 18;
  return (
    <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 4, pointerEvents: "none" }}>
      <rect x={RING_X - 16} y={top - 6} width={32} height={12} rx={4} fill="#8A6020" stroke="#4A3210" strokeWidth={2.5} />
      <path d={`M ${RING_X} ${top} L ${RING_X} ${y - 18}`} stroke="#4A3210" strokeWidth={6} />
      <path d={`M ${RING_X} ${top} L ${RING_X} ${y - 18}`} stroke="#C99634" strokeWidth={3} />
      <circle cx={RING_X} cy={y} r={18} fill="none" stroke="#4A3210" strokeWidth={11} />
      <circle cx={RING_X} cy={y} r={18} fill="none" stroke="#E2B24A" strokeWidth={6} />
      <path d={`M ${RING_X - 12} ${y - 10} A 16 16 0 0 1 ${RING_X + 4} ${y - 17}`} stroke="#FFF0B8" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const p = slipkinPose(f);
  const z = zeroOne(f);
  const boxes: SpinItem[] = BOXES.map((b, i) => {
    const c = cellCenter(i, L);
    const side = `${JB}${b.box}-side.png`;
    return { x: c.x, y: c.y - 22, side: `${JB}${b.box}-front.jpg`, back: `${JB}${b.box}-front.jpg`, end: side, top: side, dims: [186, 124, 44], pitch: 0.15, angle: reelAngle(i, f) };
  });
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule="LIKE'S LAST DIGIT = YOUR JELL-O" />
      {[...BOXES.map((b) => b.label), "Slipkin's Luck"].map((label, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={label}
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
          outline={i === 8 ? interpolate(f, [FLIP, FLIP + 2, FLIP + 13, FLIP + 16], [0, 0.9, 0.9, 0], clamp) : 0}
        />
      ))}
      <SpinBoard items={boxes} height={L.boardBottom} period={END} />
      <Ring f={f} />
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
    </AbsoluteFill>
  );
};

// Lip sync: line.wav starts at src 128.1 s, the Knight shot at 129.0 s; hold his first frame for 27 frames, then 1x.
const KNIGHT_IN = 27;
const musicVol = (f: number) => interpolate(f, [0, 3, 40, 56, 140, 149], [0.1, 0.5, 0.5, 0.18, 0.18, 0.1], clamp);

export const JelloJackpot: React.FC = () => {
  const f = useCurrentFrame();
  const knight = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={KNIGHT_IN}>
        <Freeze frame={0}>
          <OffthreadVideo src={staticFile(`${J}knight.mp4`)} muted style={knight} />
        </Freeze>
      </Sequence>
      <Sequence from={KNIGHT_IN}>
        <OffthreadVideo src={staticFile(`${J}knight.mp4`)} muted style={knight} />
      </Sequence>
      <Board f={f} />
      <MemeWatermark top={REACT_TOP + 600} left={48} />
      <div style={{ position: "absolute", top: REACT_TOP + 44, width: W, textAlign: "center", fontFamily: HEAD, fontSize: 64, color: "#FFE08A", WebkitTextStroke: "8px #17120F", paintOrder: "stroke fill", zIndex: 10 }}>
        {f < 4 ? "" : f < FLIP ? "“He chose...”" : "“He chose poorly.”"}
      </div>
      <Audio src={staticFile(`${J}line.wav`)} volume={(t) => interpolate(t, [0, 2, 140, 149], [0, 1, 1, 0.2], clamp)} />
      <Audio src={staticFile(`${J}music.wav`)} volume={musicVol} />
      <Sequence from={YANK + 3}>
        <Audio src={staticFile(`${J}sfx_ring.wav`)} volume={0.8} />
      </Sequence>
      <Sequence from={SPIN0 + 4}>
        <Audio src={staticFile(`${J}sfx_reels.wav`)} volume={0.7} />
      </Sequence>
      <Sequence from={CLICK}>
        <Audio src={staticFile(`${J}sfx_click.wav`)} volume={1} />
      </Sequence>
      <Sequence from={FIXED - 2}>
        <Audio src={staticFile(`${J}sfx_paper.wav`)} volume={0.8} />
      </Sequence>
    </AbsoluteFill>
  );
};
