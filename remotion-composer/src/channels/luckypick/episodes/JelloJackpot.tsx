// LuckyPick Short 12: "Jell-O Jackpot" (plans: research/_consult/out/luckypick-jello-plan.md and luckypick-textlines.md).
// Nine real Jell-O boxes. Slipkin visits cell 9 (Cherry) as the player: he yanks a slot pull ring (20-28), all nine
// boxes spin like reels and stop front-on (24-50), and two bonus Cherry boxes pop out behind 9's box with a gold x3
// (50-74). His slip shows AGAIN! and he pulls a second time (75-94); only 9 spins. Click (95, on the Grail Knight's
// "poorly"): the bonus boxes retract, one Cherry remains, gold outline on 9 for 15 frames. He tucks AGAIN! away
// (125-135) and resets, so 149 leads into 0. Every digit keeps its own box; 9 only loses a bonus it never had.
// Digit line "PEOPLE WHO DIDN'T GET 9:" at the seam; caption "He chose poorly." below the Knight's chin.
import React from "react";
import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BoardBackground, CellFrame, HEAD, Masthead, MemeWatermark, SeamCaption, W, cellCenter, cellXY, gridLayout } from "../kit/Board";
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
  { box: "cherry", label: "Cherry" },
];

// ---- timing ----
const YANK1 = 20;
const SPIN1 = 24;
const STOP1 = (i: number) => 34 + i * 2; // ripple stop, 9 last at 50
const BONUS = 50; // two bonus Cherry boxes pop out
const AGAIN = 75; // slip shows AGAIN!
const YANK2 = 78;
const SPIN2 = 82;
const STOP2 = 94;
const CLICK = 95; // on "poorly": the bonus retracts
const TUCK = 128; // AGAIN! goes back in his mouth

// Audio line (src 128.1 s) starts at LINE; "He" f37, "chose" f79, "poorly" f95. The Knight picture (src 129.0 s)
// holds its first frame until LINE + 27, then plays at 1x in lip sync.
const LINE = 33;
const KNIGHT_IN = LINE + 27;

// Reel angle: quick turns easing into front-on at the stop, a small overshoot settle.
const spin = (f: number, a: number, b: number, turns: number) => {
  if (f < a || f > b + 8) return 0;
  if (f <= b) return (1 - Math.pow(1 - (f - a) / (b - a), 2.2)) * Math.PI * 2 * turns;
  return Math.sin(((f - b) / 8) * Math.PI * 2) * 0.12 * (1 - (f - b) / 8);
};
const reelAngle = (i: number, f: number) => (i === 8 && f >= SPIN2 - 2 ? spin(f, SPIN2, STOP2, 2) : spin(f, SPIN1, STOP1(i), 2));

// ---- cell 9 staging: box on the left, ring in the middle, Slipkin on the right ----
const c9 = cellXY(8, L);
const BOX9 = { x: c9.x + 84, y: c9.y + 104, s: 0.7 };
const S = 0.72;
const RIG_X = c9.x + 236;
const RIG_GROUND = c9.y + L.cellH - 64;
const bodyY = (p: RigPose) => RIG_GROUND - (34 + p.hop + 62 * p.squash) * S;
const RING_X = c9.x + 176;
const RING_Y0 = c9.y + 96;
const pull = (f: number, at: number) => interpolate(f, [at, at + 4, at + 8, at + 12, at + 16, at + 20], [0, 40, 40, -8, 4, 0], clamp);
const ringY = (f: number) => RING_Y0 + pull(f, YANK1) + pull(f, YANK2) + (f >= CLICK && f < CLICK + 6 ? [0, -5, 3, -2, 1, 0][f - CLICK] : 0);
const toRing = (p: RigPose, f: number): [number, number] => [(RING_X + 8 - RIG_X) / S, (ringY(f) + 12 - bodyY(p)) / S];
const bonusScale = (f: number) =>
  interpolate(f, [BONUS, BONUS + 4, BONUS + 7, BONUS + 9], [0, 1.12, 0.96, 1], clamp) * interpolate(f, [CLICK, CLICK + 6], [1, 0], clamp);

const IDLE: RigPose = { ...BASE_POSE, lh: [-74, 10], rh: [70, 8], lg: "open", rg: "open", feet: 14, look: [-0.8, -0.1], mouth: "smile" };
const REACH: RigPose = { ...IDLE, tilt: -8, lg: "fist", look: [-1, 0], brow: 0.4, mouth: "flat" };
const WATCH: RigPose = { ...IDLE, look: [-1, -0.4], eyeScale: 1.12, brow: 0.6, mouth: "o" };
const JOY: RigPose = { ...IDLE, happy: true, mouth: "grin", lh: [-70, -50], rh: [70, -52], lgr: -30, rgr: 30, hop: 8, look: [0, 0] };
const GREED: RigPose = { ...IDLE, look: [-1, 0.2], mouth: "grin", brow: 0.3, tilt: -4 };
const SHOCK: RigPose = { ...IDLE, eyeScale: 1.3, mouth: "o", brow: 1, lh: [-72, -24], rh: [70, -24], look: [-1, 0.3] };
const FLAT: RigPose = { ...IDLE, mouth: "flat", lid: 0.4, look: [0, 0.6], brow: -0.2 };
const KEYS: [number, RigPose][] = [
  [0, IDLE],
  [YANK1, REACH],
  [YANK1 + 12, WATCH],
  [BONUS + 2, JOY],
  [66, JOY],
  [AGAIN, GREED],
  [YANK2, REACH],
  [YANK2 + 12, WATCH],
  [CLICK + 1, SHOCK],
  [108, FLAT],
  [TUCK - 3, { ...FLAT, rh: [20, 0], rg: "point", rgr: -60 }],
  [TUCK + 4, FLAT],
  [140, IDLE],
];

const slipkinPose = (f: number): RigPose => {
  const p = { ...poseAt(f, KEYS, 5) };
  for (const y of [YANK1, YANK2])
    if (f >= y && f < y + 14) {
      p.lh = toRing(p, f);
      p.lg = "fist";
    }
  if (f >= AGAIN && f < TUCK) {
    p.slipText = "AGAIN!";
    p.slipColor = "#B3261E";
    p.slipFlip = f < AGAIN + 3 ? [1, 0.6, 0.2][f - AGAIN] : f >= TUCK - 3 ? [0.3, 0.7, 1][f - (TUCK - 3)] : 0;
  }
  const b = (f + 17) % 43; // blink, never on the seam or the click
  if (b < 4 && f > 3 && f < 146 && Math.abs(f - CLICK) > 4 && !p.happy) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

const Ring: React.FC<{ f: number }> = ({ f }) => {
  const y = ringY(f);
  const top = c9.y + 18;
  return (
    <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 4, pointerEvents: "none" }}>
      <rect x={RING_X - 14} y={top - 6} width={28} height={11} rx={4} fill="#8A6020" stroke="#4A3210" strokeWidth={2.5} />
      <path d={`M ${RING_X} ${top} L ${RING_X} ${y - 15}`} stroke="#4A3210" strokeWidth={6} />
      <path d={`M ${RING_X} ${top} L ${RING_X} ${y - 15}`} stroke="#C99634" strokeWidth={3} />
      <circle cx={RING_X} cy={y} r={15} fill="none" stroke="#4A3210" strokeWidth={10} />
      <circle cx={RING_X} cy={y} r={15} fill="none" stroke="#E2B24A" strokeWidth={5} />
    </svg>
  );
};

// Gold "x3" over 9's box while the bonus is out.
const Times3: React.FC<{ f: number }> = ({ f }) => {
  const k = bonusScale(f);
  if (k <= 0.02) return null;
  return (
    <div style={{ position: "absolute", left: c9.x + 82, top: c9.y + 10, width: 76, textAlign: "center", fontFamily: HEAD, fontSize: 46, color: "#FFC83D", WebkitTextStroke: "7px #4A3210", paintOrder: "stroke fill", transform: `scale(${k})`, zIndex: 4 }}>
      {"×3"}
    </div>
  );
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const p = slipkinPose(f);
  const z = zeroOne(f);
  const k = bonusScale(f);
  const box = (b: string, x: number, y: number, scale: number, angle: number, depth = 0): SpinItem => {
    const side = `${JB}${b}-side.png`;
    return { x, y, side: `${JB}${b}-front.jpg`, back: `${JB}${b}-front.jpg`, end: side, top: side, dims: [186, 124, 44], pitch: 0.15, angle, scale, z: depth };
  };
  const boxes: SpinItem[] = BOXES.map((b, i) => {
    if (i === 8) return box(b.box, BOX9.x, BOX9.y, BOX9.s, reelAngle(8, f));
    const c = cellCenter(i, L);
    return box(b.box, c.x, c.y - 22, 1, reelAngle(i, f));
  });
  if (k > 0.02)
    for (const dx of [-42, 46]) boxes.push(box("cherry", BOX9.x + dx, BOX9.y - 22 * k, BOX9.s * 0.82 * k, reelAngle(8, f), -80));
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule="LIKE'S LAST DIGIT = YOUR JELL-O" />
      {BOXES.map((b, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={b.label}
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
          outline={i === 8 ? interpolate(f, [CLICK, CLICK + 2, CLICK + 13, CLICK + 16], [0, 0.9, 0.9, 0], clamp) : 0}
        />
      ))}
      <SpinBoard items={boxes} height={L.boardBottom} period={END} />
      <Ring f={f} />
      <Times3 f={f} />
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
    </AbsoluteFill>
  );
};

// The 0/1 tab flips about once a second (owner decision: keep the flip).
const SWAPS = [15, 52, 89, 126];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

const musicVol = (f: number) => interpolate(f, [0, 3, 30, 40, 140, 149], [0.1, 0.5, 0.5, 0.18, 0.18, 0.1], clamp);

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
      <SeamCaption text="PEOPLE WHO DIDN'T GET 9:" y={L.boardBottom} font="nunito" size={66} dy={4} />
      {/* caption (transcription) below the Knight's chin, never on his face */}
      {f >= LINE + 4 && f < 142 && (
        <div style={{ position: "absolute", top: REACT_TOP + 300, width: W, textAlign: "center", fontFamily: HEAD, fontSize: 62, color: "#FFE08A", WebkitTextStroke: "8px #17120F", paintOrder: "stroke fill", zIndex: 10 }}>
          {f < CLICK ? "“He chose...”" : "“He chose poorly.”"}
        </div>
      )}
      <Sequence from={LINE}>
        <Audio src={staticFile(`${J}line.wav`)} volume={(t) => interpolate(t, [0, 2, END - LINE - 6, END - LINE], [0, 1, 1, 0.3], clamp)} />
      </Sequence>
      <Audio src={staticFile(`${J}music.wav`)} volume={musicVol} />
      {[YANK1, YANK2].map((y) => (
        <Sequence key={y} from={y + 3}>
          <Audio src={staticFile(`${J}sfx_ring.wav`)} volume={0.8} />
        </Sequence>
      ))}
      <Sequence from={SPIN1 + 2}>
        <Audio src={staticFile(`${J}sfx_reels.wav`)} volume={0.7} />
      </Sequence>
      <Sequence from={SPIN2} durationInFrames={14}>
        <Audio src={staticFile(`${J}sfx_reels.wav`)} volume={0.5} />
      </Sequence>
      <Sequence from={CLICK}>
        <Audio src={staticFile(`${J}sfx_click.wav`)} volume={1} />
      </Sequence>
      <Sequence from={AGAIN}>
        <Audio src={staticFile(`${J}sfx_paper.wav`)} volume={0.6} />
      </Sequence>
      <Sequence from={TUCK - 2}>
        <Audio src={staticFile(`${J}sfx_paper.wav`)} volume={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};
