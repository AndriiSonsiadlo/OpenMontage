// LuckyPick Short 5: pickle soda light (plan: research/_consult/out/lp5-plan.md).
// Rules v2 (owner 2026-12-07): real products in real packages (eight 3D cans with their printed wraps, the real
// Lester's Fixins Pickle Soda bottle in cell 2), symmetric grid, safe top, seam captions; the light clicks on
// exactly at the cut from 8 (Burns) to 2 (Michael), so 2 never lights during 8's payoff.
// Three soda-fountain shelves. Slipkin stands in cell 6 under a brass pull chain whose
// cord runs along the gutters to the display light behind cell 2. He looks at 2 (7), reaches up and takes
// the knob (11-20), takes the slack (29), yanks (31): click on 32, the light comes on and the whole pickle
// inside the Dill Pickle bottle reads as a silhouette on 34. Hard cut on 40 from Mr. Burns "Mm-hmm.
// Excellent." (ME WITH 8:, the whole 40-frame shot) to Michael Scott "No, God! No, God, please no!"
// (PEOPLE WHO GOT 2:), original audio, one jump cut in his silent stare (frame 112). Slipkin turns to camera
// (60-131), lets go on 180; the light is dark by 188 and frame 194 leads into frame 0.
// Owner: the DILL PICKLE label reads from frame 0; the light reveals what is inside, not the name.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BoardBackground, C, CELL, CellFrame, Masthead, MemeWatermark, SeamCaption, W, cellCenter, cellXY, gridLayout } from "../kit/Board";
import { CanBoard, CanItem } from "../kit/CanItems";
import { BottleBoard, BottleItem } from "../kit/BottleItems";
import { BASE_POSE, RigPose, SlipkinRig, poseAt, rigHand } from "../kit/SlipkinRig";

export const SODA_FRAMES = 195; // 6.5 s, one full turn of every bottle
const END = SODA_FRAMES;
const CUT = 40;
const CLICK = 40; // = CUT: the light and the reaction change together
const SH = 8; // the grab and yank moved 8 frames later than v1

// Rules v2: symmetric grid (default 24 px gutters).
const L = gridLayout();
const SHELF = [6, 8, 10]; // chrome shelf front depth per row, top to bottom (stepped)
const SHELF_H = 56;
const REACT_TOP = L.boardBottom;

const S5 = "luckypick/soda/";
const B = `${"luckypick/soda/"}brands/`;
const SODAS: { label: string; wrap: string }[] = [
  { label: "Cherry Coke", wrap: "coke-cherry" },
  { label: "Pickle Soda", wrap: "lesters-pickle" }, // Lester's Fixins (Rocket Fizz), a real glass bottle
  { label: "Fanta Orange", wrap: "fanta-orange" },
  { label: "Fanta Grape", wrap: "fanta-grape" },
  { label: "Ginger Beer", wrap: "bundaberg-ginger" },
  { label: "Sprite", wrap: "sprite" },
  { label: "Fanta Strawberry", wrap: "fanta-strawberry" },
  { label: "A&W Cream Soda", wrap: "aw-cream" },
  { label: "A&W Root Beer", wrap: "aw-rootbeer" },
];
const PHASE = [0, 0, -12, 10, -16, 14, -6, 0, 16]; // every product starts logo-forward (frame 0 reads); small offsets so they never turn in lockstep

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Shelf top (bottle base) of a cell.
const baseY = (i: number) => cellXY(i, L).y + L.cellH - SHELF_H;

// Slipkin in cell 6 (index 5); the lemon-lime bottle moves left to give him room.
const S = 0.88;
const c6 = cellXY(5, L);
const RIG_X = c6.x + 198;
const RIG_GROUND = baseY(5) + 2;
const LIME_DX = -56;
// Pull chain: fixture at the cell top, knob resting above his right shoulder.
const CHAIN_X = c6.x + 266;
const CHAIN_TOP = c6.y + 6;
const KNOB_REST = c6.y + 92;

const REST: RigPose = { ...BASE_POSE, lh: [-60, 26], rh: [56, 26], feet: 16, look: [0, 0.1], mouth: "smile" };
const LOOK2: RigPose = { ...REST, look: [-1, -0.8], brow: 0.2, mouth: "flat" };
const LOOKUP: RigPose = { ...LOOK2, look: [0.7, -1], brow: 0.4 };
const REACH: RigPose = { ...LOOKUP, rh: [76, -50], rgr: -20, tilt: 3 };
const GRIP: RigPose = { ...REACH, rg: "fist" };
const LOWER: RigPose = { ...GRIP, squash: 0.94, rh: [76, -40], tilt: 5, brow: 0.6, look: [0.5, -0.9] };
const YANK: RigPose = { ...LOWER, squash: 0.86, rh: [72, 4], tilt: 7, lid: 0.3, mouth: "grin" };
const SHOCK: RigPose = { ...YANK, squash: 1.04, hop: 3, eyeScale: 1.32, mouth: "o", brow: 1, lid: 0, look: [-1, -0.8], lh: [-66, -6], lg: "open" };
const STARE: RigPose = { ...SHOCK, hop: 0, squash: 1, eyeScale: 1.18, mouth: "flat", brow: 0.6 };
const DEAD: RigPose = { ...STARE, look: [0, 0.05], eyeScale: 1, lid: 0.38, brow: -0.15, mouth: "flat", lh: [-60, 26], tilt: 2 };
const LETGO: RigPose = { ...DEAD, rg: "open", rh: [64, 10] };
const KEYS: [number, RigPose][] = [
  [0, REST],
  [7, LOOK2],
  [11 + SH, LOOKUP],
  [17 + SH, REACH],
  [20 + SH, GRIP],
  [29 + SH, LOWER],
  [31 + SH, YANK],
  [36 + SH, SHOCK],
  [48 + SH, STARE],
  [131, DEAD],
  [181, LETGO],
  [192, REST],
];

// Backlight 0..1: weak ignition on the click, full on 46; released on 183, dark by 188.
const light = (f: number) => {
  if (f < CLICK || f >= 188) return 0;
  if (f < CLICK + 2) return 0.35;
  if (f < 183) return 1;
  return interpolate(f, [183, 184, 185, 188], [1, 0.45, 0.6, 0], clamp);
};

const slipkinPose = (f: number): RigPose => {
  const p = { ...poseAt(f, KEYS, 6) };
  if (f < 4 || f >= 190) p.feet = 16 + Math.sin((f / END) * Math.PI * 6) * 2.5; // idle shuffle, loops
  const b = (f + 7) % 49; // blink
  if (b < 4 && !p.happy && (f < 30 + SH || f > 60 + SH)) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

// Knob: in the glove from contact (17) to release (180), then springs back with a small bounce.
const knobAt = (f: number, p: RigPose): [number, number] => {
  if (f >= 17 + SH && f < 180) {
    const [hx, hy] = rigHand(p, "r", RIG_X, RIG_GROUND, S);
    const k = f < 20 + SH ? (f - 17 - SH) / 3 : 1; // the knob settles into the fist
    return [CHAIN_X + (hx + 2 - CHAIN_X) * k, KNOB_REST + (hy - 6 - KNOB_REST) * k];
  }
  if (f >= 180 && f < 194) {
    const [hx, hy] = rigHand(poseAt(179, KEYS, 6), "r", RIG_X, RIG_GROUND, S);
    const t = (f - 180) / 14;
    const d = Math.exp(-4 * t) * Math.cos(t * Math.PI * 3);
    return [CHAIN_X + (hx + 2 - CHAIN_X) * d * 0.6, KNOB_REST + (hy - 6 - KNOB_REST) * d];
  }
  return [CHAIN_X + Math.sin((f / END) * Math.PI * 4) * 1.2, KNOB_REST];
};

const ballChain = (x0: number, y0: number, x1: number, y1: number) => {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6.6));
  return Array.from({ length: n + 1 }, (_, k) => [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
};

const Chain: React.FC<{ knob: [number, number] }> = ({ knob }) => (
  <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 3, pointerEvents: "none" }}>
    <defs>
      <radialGradient id="brass" cx="35%" cy="30%" r="70%">
        <stop offset="0" stopColor="#FFF3C2" />
        <stop offset="0.45" stopColor="#D9A93E" />
        <stop offset="1" stopColor="#6E4A12" />
      </radialGradient>
    </defs>
    {/* ceiling fixture */}
    <rect x={CHAIN_X - 13} y={CHAIN_TOP - 6} width={26} height={9} rx={3} fill="url(#brass)" stroke="#4A300B" strokeWidth={1.2} />
    {ballChain(CHAIN_X, CHAIN_TOP + 3, knob[0], knob[1] - 14).map(([x, y], k) => (
      <circle key={k} cx={x} cy={y} r={3} fill="url(#brass)" stroke="#5A3C0E" strokeWidth={0.5} />
    ))}
    {/* pear-shaped pull knob */}
    <path
      d={`M ${knob[0]} ${knob[1] - 16} C ${knob[0] + 10} ${knob[1] - 8} ${knob[0] + 11} ${knob[1] + 8} ${knob[0]} ${knob[1] + 10} C ${knob[0] - 11} ${knob[1] + 8} ${knob[0] - 10} ${knob[1] - 8} ${knob[0]} ${knob[1] - 16} Z`}
      fill="url(#brass)" stroke="#4A300B" strokeWidth={1.2}
    />
  </svg>
);

// Rubber cord from the chain fixture along the gutters into the cell 2 lamp box.
const Cord: React.FC<{ on: number; f: number }> = ({ on, f }) => {
  const c2 = cellXY(1, L), c3 = cellXY(2, L);
  const gutY = (c2.y + L.cellH + c6.y) / 2 + 1;
  const gutX = (c2.x + CELL + c3.x) / 2;
  const boxY = c2.y + 120;
  const d = `M ${CHAIN_X} ${CHAIN_TOP - 4} L ${CHAIN_X} ${gutY} L ${gutX} ${gutY} L ${gutX} ${boxY} L ${c2.x + CELL - 34} ${boxY}`;
  return (
    <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 1, pointerEvents: "none" }}>
      <path d={d} stroke="#15100C" strokeWidth={5} fill="none" strokeLinejoin="round" />
      <path d={d} stroke="#5B5048" strokeWidth={1.4} fill="none" strokeLinejoin="round" transform="translate(-1,-1)" />
      {/* the yank travels down the cord as a spark (29-33) so the pull visibly causes the light, sound off */}
      {f >= 29 + SH && f <= 34 + SH && (
        <path d={d} pathLength={100} stroke="#FFE27A" strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="16 200"
          strokeDashoffset={interpolate(f, [29 + SH, 33 + SH], [0, -88], clamp)} style={{ filter: "drop-shadow(0 0 6px #FFD34D)" }} />
      )}
      {/* switch box on the lamp panel: its pilot snaps on with the click */}
      <rect x={c2.x + CELL - 48} y={boxY - 14} width={28} height={28} rx={4} fill="#C9CED1" stroke="#2A2A2A" strokeWidth={2} />
      <circle cx={c2.x + CELL - 34} cy={boxY} r={5.5} fill={on > 0 ? "#FFF2A8" : "#5E5236"} stroke="#2A2A2A" strokeWidth={1}
        style={on > 0 ? { filter: "drop-shadow(0 0 7px #FFD34D)" } : undefined} />
    </svg>
  );
};

// Subway-tile back wall of a fountain niche plus its chrome shelf (the label sits on the shelf front).
const Niche: React.FC<{ row: number; bonus?: boolean }> = ({ row, bonus }) => (
  <>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 28,
        background: [
          "repeating-linear-gradient(0deg, rgba(150,160,155,0.28) 0 2px, transparent 2px 30px)",
          "repeating-linear-gradient(90deg, rgba(150,160,155,0.22) 0 2px, transparent 2px 60px)",
          bonus ? "linear-gradient(#FFF2C6, #FFE39A)" : "linear-gradient(#FBFCF8, #E9EFEA)",
        ].join(","),
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: SHELF_H,
        borderRadius: "0 0 28px 28px",
        background: "linear-gradient(#F4F6F7, #C6CDD1 55%, #A9B1B6)",
        borderTop: `${SHELF[row]}px solid #8E979C`,
        boxSizing: "border-box",
        boxShadow: "0 -3px 6px rgba(0,0,0,0.18)",
      }}
    />
  </>
);

// The display light behind the Dill Pickle bottle: frosted panel, warm when on.
const LampPanel: React.FC<{ on: number }> = ({ on }) => (
  <div
    style={{
      position: "absolute",
      left: 62,
      right: 62,
      top: 34,
      bottom: SHELF_H + 4,
      borderRadius: 16,
      zIndex: 1,
      background:
        on > 0
          ? `radial-gradient(ellipse 60% 55% at 50% 52%, rgba(255,255,246,${on}), rgba(255,236,160,${0.92 * on}) 60%, rgba(236,206,120,${0.85 * on}))`
          : "linear-gradient(#DCE3E0, #C9D2CE)",
      border: "3px solid #9AA3A6",
      boxShadow: on > 0 ? `0 0 ${60 * on}px ${22 * on}px rgba(255,226,140,${0.55 * on})` : "inset 0 0 10px rgba(0,0,0,0.12)",
    }}
  />
);

// The 0/1 tab flips once a second (30, 60 ... 180): six flips end on the opening "1".
const SWAPS = [30, 60, 90, 120, 150, 180];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const z = zeroOne(f);
  const p = slipkinPose(f);
  const on = light(f);
  const c2 = cellCenter(1, L);
  const lester: BottleItem[] = [
    { x: c2.x, y: baseY(1) + 1, liquid: "#9DB83A", murk: 1.0, cap: "#C9A227", band: "#4F7A23", labelImg: `${B}lesters-pickle-wrap.png`, scale: 1.04, phase: PHASE[1], inside: `${S5}pickle.jpg`, lit: on },
  ];
  const cans: CanItem[] = SODAS.flatMap((s, i) =>
    i === 1 ? [] : [{ x: cellCenter(i, L).x + (i === 5 ? LIME_DX : 0), y: baseY(i) + 1, wrap: `${B}${s.wrap}-wrap.png`, phase: PHASE[i] }],
  );
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule="LIKES: LAST DIGIT = YOUR SODA" />
      {SODAS.map((s, i) => (
        <CellFrame key={i} i={i} layout={L} label={s.label} bg="transparent" digit={i === 0 ? z.digit : undefined} squash={i === 0 ? z.squash : 0}
          outline={i === 7 ? interpolate(f, [0, 4, CUT - 2, CUT], [0.9, 0.9, 0.9, 0], clamp) : i === 1 ? interpolate(f, [CUT, CUT + 3, 176, 186], [0, 0.9, 0.9, 0], clamp) : 0}>
          <Niche row={Math.floor(i / 3)} />
          {i === 1 && <LampPanel on={on} />}
        </CellFrame>
      ))}
      <Cord on={on} f={f} />
      <CanBoard items={cans} height={L.boardBottom} period={END} />
      <BottleBoard items={lester} height={L.boardBottom} period={END} backlight={{ x: c2.x, y: baseY(1) - 80, on }} />
      {/* soft bloom over the lit bottle, under the labels */}
      {on > 0 && (
        <div
          style={{
            position: "absolute",
            left: c2.x - 120,
            top: baseY(1) - 230,
            width: 240,
            height: 240,
            background: `radial-gradient(closest-side, rgba(255,246,200,${0.35 * on}), rgba(255,246,200,0))`,
            mixBlendMode: "screen",
            zIndex: 3,
            pointerEvents: "none",
          }}
        />
      )}
      <Chain knob={knobAt(f, p)} />
      <div style={{ position: "absolute", inset: 0, zIndex: 4 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
    </AbsoluteFill>
  );
};

// "Synth Pop" by The_Mountain (Pixabay Content License, no attribution needed), ducked under the clips' dialogue.
const musicVol = (f: number) => interpolate(f, [0, 38, 42, 108, 112, 124, 128, 186, 194], [0.07, 0.07, 0.05, 0.05, 0.1, 0.1, 0.05, 0.05, 0.07], clamp);

export const SodaPickleLight: React.FC = () => {
  const f = useCurrentFrame();
  const video = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={CUT}>
        <OffthreadVideo src={staticFile(`${S5}burns.mp4`)} style={video} />
      </Sequence>
      <Sequence from={CUT}>
        <OffthreadVideo src={staticFile(`${S5}michael.mp4`)} style={video} />
      </Sequence>
      <Board f={f} />
      <MemeWatermark top={1496} left={44} />
      <SeamCaption text={f < CUT ? "8 GANG RIGHT NOW:" : "WHEN THE LIKES END IN 2:"} y={L.boardBottom} />
      <Audio src={staticFile(`${S5}music.wav`)} volume={musicVol} />
      <Sequence from={17 + SH}>
        <Audio src={staticFile(`${S5}sfx_grab.wav`)} volume={0.25} />
      </Sequence>
      <Sequence from={CLICK}>
        <Audio src={staticFile(`${S5}sfx_click.wav`)} volume={0.8} />
      </Sequence>
      <Sequence from={CLICK + 1}>
        <Audio src={staticFile(`${S5}sfx_ignite.wav`)} volume={0.22} />
      </Sequence>
      <Sequence from={181}>
        <Audio src={staticFile(`${S5}sfx_release.wav`)} volume={0.18} />
      </Sequence>
    </AbsoluteFill>
  );
};
