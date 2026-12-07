// LuckyPick Short 4: "The pizza pulled back" (plan: research/_consult/out/lp4-plan.md).
// Frame 0: Slipkin stands hatless in cell 3; his chef's hat sits in the cheese of the 7 Four Cheese slice.
// He telescopes a pizza server across the board (10-28), hooks the brim (28), reels the hat home on a
// cheese strand (32-58), nearly gets it on his head (58-64), loses the tug-of-war (64-100): the blade slips
// out from under the brim at 100, the intact strand snaps the hat back onto the slice (lands 110, on the
// gulls' "Mine!"), he falls on his bottom, gets up and aims again, so frame 149 leads into frame 0.
// Meme: Finding Nemo gulls ("Mine?" on the rope, then the sail), original audio, caption "Mine!" on the rope shot; digit line "ME WITH 3:" (rope) then "PEOPLE WHO GOT 7:" (sail).
// Rules v2.1 (owner 2026-12-07): v4 gag kept (Slipkin in cell 3 by BBQ Chicken steals his hat back from 7);
// symmetric grid, safe top; labels sit under the strand, server and Slipkin; gold outline on 7 at the snap-back.
// No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CELL, CellFrame, HEAD, Masthead, MemeWatermark, SeamCaption, W, cellCenter, cellXY, gridLayout } from "../kit/Board";
import { FlatSpin } from "../kit/FlatSpinItems";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";

export const PIZZA_FRAMES = 150; // 5.0 s, one full turn of every slice
const END = PIZZA_FRAMES;

const L = gridLayout({ gutter: 20, cellH: 272 });
const REACT_TOP = L.boardBottom;

const I = "luckypick/pizza/";
// Cutout sizes and alpha centroids measured from the generated sheet.
const SLICES = [
  { src: "margherita", label: "Margherita", aspect: 323 / 315, cx: 0.493, cy: 0.637, start: -28, ax: 6, ay: -3 },
  { src: "pepperoni", label: "Pepperoni", aspect: 323 / 312, cx: 0.499, cy: 0.64, start: 126, ax: -8, ay: 4 },
  { src: "bbq", label: "BBQ Chicken", aspect: 325 / 319, cx: 0.5, cy: 0.637, start: -72, ax: -66, ay: 6 },
  { src: "mushroom", label: "Mushroom Garlic", aspect: 338 / 319, cx: 0.497, cy: 0.617, start: 54, ax: 10, ay: -5 },
  { src: "hawaiian", label: "Hawaiian", aspect: 337 / 316, cx: 0.496, cy: 0.619, start: -144, ax: -3, ay: 2 },
  { src: "pesto", label: "Pesto Chicken", aspect: 337 / 321, cx: 0.499, cy: 0.619, start: 92, ax: 8, ay: -6 },
  { src: "fourcheese", label: "Four Cheese", aspect: 318 / 320, cx: 0.497, cy: 0.628, start: -12, ax: 0, ay: 0 },
  { src: "hothoney", label: "Hot Honey", aspect: 317 / 318, cx: 0.499, cy: 0.631, start: 38, ax: 5, ay: -4 },
  { src: "veg", label: "Roasted Veg", aspect: 319 / 324, cx: 0.499, cy: 0.629, start: -54, ax: 4, ay: 4 },
];
const SLICE_W = 190;
const SLICE_DY = -14; // pivots sit a little above the cell centre, clear of the label

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ramp = (f: number, a: number, b: number, fn = ease) => fn(interpolate(f, [a, b], [0, 1], clamp));
type P = { x: number; y: number };
const mix = (a: P, b: P, t: number): P => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

// Slice 7 (index 6) pivot; the tug drags it 18 px right and 16 px up, then it springs home.
const c7 = cellCenter(6, L);
const HOME7: P = { x: c7.x, y: c7.y + SLICE_DY };
const slide7 = (f: number): P => {
  let k = 0;
  if (f >= 64 && f < 100) k = ramp(f, 66, 84) + (f >= 84 ? 0.08 * Math.sin((f - 84) * 1.7) * ramp(f, 84, 96) : 0);
  else if (f >= 100 && f < 114) k = interpolate(f, [100, 104, 108, 114], [1, -0.18, 0.06, 0], clamp);
  return { x: HOME7.x + 18 * k, y: HOME7.y - 16 * k };
};

// Slipkin in cell 3 (index 2), right side of the cell.
const S = 0.82;
const c3 = cellXY(2, L);
const RIG_X = c3.x + CELL - 62;
const RIG_GROUND = c3.y + L.cellH - 56;
const bodyY = (p: RigPose) => RIG_GROUND - (34 + p.hop + 62 * p.squash) * S;
const handPage = (p: RigPose, h: [number, number]): P => ({ x: RIG_X + h[0] * S, y: bodyY(p) + h[1] * S });

const AIM: RigPose = { ...BASE_POSE, lh: [-50, 16], rh: [-28, 28], lg: "fist", rg: "fist", lgr: -30, rgr: -30, look: [-1, 0.6], mouth: "flat", brow: 0.3, feet: 18 };
const EXTEND: RigPose = { ...AIM, tilt: -6, feet: 24, lh: [-58, 12], rh: [-36, 24], brow: 0.5 };
const REEL: RigPose = { ...AIM, tilt: 4, lh: [-34, -26], rh: [-12, -10], look: [-0.5, -0.7], mouth: "o", eyeScale: 1.1, brow: 0.6 };
const OVERHEAD: RigPose = { ...REEL, tilt: 0, lh: [-26, -66], rh: [-6, -54], look: [-0.2, -1], mouth: "grin", eyeScale: 1.05 };
const TUG: RigPose = { ...OVERHEAD, tilt: 20, lh: [-46, -50], rh: [-26, -38], feet: 34, mouth: "flat", eyeScale: 1, brow: -0.6, lid: 0.3, look: [-1, -0.1] };
const STRAIN: RigPose = { ...TUG, tilt: 24, lid: 0.5, brow: -1, squash: 0.95 };
const FALL: RigPose = { ...STRAIN, tilt: 22, squash: 0.78, lh: [-62, -36], rh: [40, -58], lg: "open", rg: "open", lgr: 0, rgr: 0, eyeScale: 1.35, mouth: "o", feet: 34, lid: 0, brow: 0.9, look: [-1, 0.4] };
// seated: hips dropped (negative hop folds the legs forward)
const DEADPAN: RigPose = { ...AIM, tilt: 6, hop: -24, squash: 0.92, feet: 40, lid: 0.4, brow: 0, look: [-1, 0.6] };
const FLINCH: RigPose = { ...DEADPAN, eyeScale: 1.3, lid: 0, brow: 0.9, mouth: "o" };
const UP: RigPose = { ...AIM, squash: 1.06, hop: 5 };
const KEYS: [number, RigPose][] = [
  [0, AIM],
  [12, EXTEND],
  [30, EXTEND],
  [44, REEL],
  [58, OVERHEAD],
  [74, TUG],
  [94, STRAIN],
  [104, FALL],
  [108, { ...FALL, hop: -24, squash: 0.85, feet: 40 }],
  [111, FLINCH],
  [118, DEADPAN],
  [128, DEADPAN],
  [137, UP],
  [143, AIM],
];

const slipkinPose = (f: number): RigPose => {
  const p = { ...poseAt(f, KEYS, 6) };
  if (f >= 64 && f < 100) p.tilt += Math.sin(f * 1.9) * 1.2 * ramp(f, 70, 96); // effort shake
  if (f >= 100 && f < 104) p.hop = Math.sin(((f - 100) / 4) * Math.PI) * 10; // jolt before the plop
  const b = (f + 21) % 47; // blink, never on the seam
  if (b < 4 && f > 3 && f < 146 && p.eyeScale < 1.2) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

// Server: base between the gloves, tip from the plan. Hat bottom sits on the blade while carried.
const HOOK: P = { x: HOME7.x + 26, y: HOME7.y + 4 };
const HOLD: P = { x: RIG_X - 26, y: RIG_GROUND - 126 }; // hat top stays below the rule line (y >= 296) at full stretch
const AIM_LEN = 70;
const BLADE = 84;
const serverBase = (p: RigPose) => mix(handPage(p, p.lh), handPage(p, p.rh), 0.5);
const serverTip = (f: number, p: RigPose): P => {
  const base = serverBase(p);
  const toward = (len: number, tgt: P) => {
    const dx = tgt.x - base.x, dy = tgt.y - base.y, d = Math.hypot(dx, dy) || 1;
    return { x: base.x + (dx / d) * len, y: base.y + (dy / d) * len };
  };
  const aimTip = toward(AIM_LEN, HOME7);
  if (f < 10) return aimTip;
  if (f < 32) {
    const d = Math.hypot(HOOK.x - base.x, HOOK.y - base.y);
    const t = ramp(f, 10, 28, Easing.out(Easing.cubic));
    const tip = toward(lerp(AIM_LEN, d, t), HOOK);
    if (f >= 28) tip.y -= interpolate(f, [28, 31], [0, 8], clamp); // tip the brim up
    return tip;
  }
  if (f < 64) {
    const start = { x: HOOK.x, y: HOOK.y - 8 };
    const t = ramp(f, 32, 58);
    const tip = mix(start, HOLD, t);
    if (f >= 58) tip.y += interpolate(f, [58, 63], [0, 10], clamp); // lowered toward his head
    return tip;
  }
  if (f < 100) {
    const t = ramp(f, 64, 80);
    return { x: HOLD.x + 12 * t, y: HOLD.y + 10 - 6 * t }; // pulled up and back
  }
  // blade cleared the brim: whip back, then collapse to the aim pose
  const whip = { x: RIG_X + 34, y: RIG_GROUND - 150 };
  if (f < 112) {
    const from = { x: HOLD.x + 12, y: HOLD.y + 4 };
    return f < 104 ? mix(from, whip, ramp(f, 100, 104, Easing.out(Easing.quad))) : mix(whip, toward(AIM_LEN, { x: base.x - 60, y: base.y + 10 }), ramp(f, 104, 112));
  }
  if (f < 128) return toward(AIM_LEN, { x: base.x - 60, y: base.y + 10 }); // lies loose in his gloves
  return mix(toward(AIM_LEN, { x: base.x - 60, y: base.y + 10 }), aimTip, ramp(f, 128, 142));
};

const HAT_W = 94;
const HAT_H = HAT_W * (702 / 672);
const HAT_FLOOR = 304 + HAT_H + 6; // lowest allowed bottom-centre y for a hat whose top is at y=304 (rotation margin)
// Hat bottom-centre on the page, its rotation and squash; onSlice = parented to the 7 pivot.
const hatState = (f: number, p: RigPose) => {
  const piv = slide7(f);
  const seat = { x: piv.x, y: piv.y + 8 }; // band sunk a little into the cheese
  if (f < 28 || f >= 110) {
    const sq = f >= 110 && f < 122 ? interpolate(f, [110, 112, 115, 118, 122], [1, 0.78, 1.08, 0.97, 1], clamp) : 1;
    return { at: seat, rot: 0, sq, onSlice: true };
  }
  const tip = serverTip(f, p);
  const base = serverBase(p);
  const d = Math.hypot(tip.x - base.x, tip.y - base.y) || 1;
  const dir = { x: (tip.x - base.x) / d, y: (tip.y - base.y) / d };
  if (f < 100) {
    // riding on the blade, 60 px back from the tip so the steel shows; during the tug it slides out to the tip
    const slip = f >= 72 ? 54 * ramp(f, 72, 98) : 0;
    const back = 60 - slip;
    // floor: the hat top never rises past y=304, clear of the rule line (rules v2: text is never covered)
    const on = { x: tip.x - dir.x * back, y: Math.max(HAT_FLOOR, tip.y - dir.y * back - 4) };
    const rot = f < 40 ? -8 * ramp(f, 28, 34) : interpolate(f, [40, 58], [-8, 4], clamp) + (f >= 72 ? -6 * ramp(f, 72, 98) : 0);
    return { at: on, rot, sq: 1, onSlice: false };
  }
  // recoil: accelerates back along the strand with a low arc, spinning a little
  const from = (() => {
    const pp = slipkinPose(99);
    const t9 = serverTip(99, pp), b9 = serverBase(pp);
    const d9 = Math.hypot(t9.x - b9.x, t9.y - b9.y) || 1;
    return { x: t9.x - ((t9.x - b9.x) / d9) * 4, y: t9.y - ((t9.y - b9.y) / d9) * 4 - 4 };
  })();
  const t = interpolate(f, [100, 104, 110], [0, 0.45, 1], clamp);
  const at = mix(from, seat, t);
  at.y -= Math.sin(t * Math.PI) * 46;
  return { at, rot: -14 * t + 360 * 0, sq: 1, onSlice: false };
};

// Cheese strand from the 7 pivot to the hat band (12-18 px body, dark outline so it reads on the tile).
const Strand: React.FC<{ f: number; from: P; to: P }> = ({ f, from, to }) => {
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const width = Math.max(11, 19 - len / 110);
  // slack sag while reeling, taut and trembling during the tug, a wave on the recoil
  let sag = 0;
  if (f < 64) sag = 70 * ramp(f, 36, 50) - 40 * ramp(f, 50, 58);
  else if (f < 100) sag = 30 * (1 - ramp(f, 64, 72)) + Math.sin(f * 2.3) * (2 + 3 * ramp(f, 72, 98));
  else sag = 34 * Math.sin(((f - 100) / 10) * Math.PI);
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const nx = -(to.y - from.y) / (len || 1), ny = (to.x - from.x) / (len || 1);
  const sgn = ny < 0 ? -1 : 1; // sag downward on screen
  const d = `M ${from.x} ${from.y} Q ${mx + nx * sag * sgn * 2} ${my + ny * sag * sgn * 2} ${to.x} ${to.y}`;
  return (
    <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 4, overflow: "visible" }}>
      <path d={d} stroke="#5A3208" strokeWidth={width + 6} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#F4CF63" strokeWidth={width} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#FFF3C4" strokeWidth={width * 0.3} fill="none" strokeLinecap="round" transform="translate(-1.5,-2)" opacity={0.9} />
      <ellipse cx={from.x} cy={from.y + 2} rx={width * 1.5} ry={width * 0.8} fill="#F4CF63" stroke="#5A3208" strokeWidth={3} />
    </svg>
  );
};

const Hat: React.FC<{ at: P; rot: number; sq: number; z: number }> = ({ at, rot, sq, z }) => (
  <Img
    src={staticFile(`${I}hat.png`)}
    style={{
      position: "absolute",
      left: at.x - HAT_W / 2,
      top: at.y - HAT_H,
      width: HAT_W,
      height: HAT_H,
      transformOrigin: "50% 100%",
      transform: `rotate(${rot}deg) scale(${1 + (1 - sq) * 0.5}, ${sq})`,
      filter: "drop-shadow(0 0 1.5px #3A2208) drop-shadow(0 0 1px #3A2208) drop-shadow(0 4px 3px rgba(40,20,0,0.35))",
      zIndex: z,
    }}
  />
);

const Server: React.FC<{ base: P; tip: P }> = ({ base, tip }) => {
  const len = Math.hypot(tip.x - base.x, tip.y - base.y);
  const ang = (Math.atan2(tip.y - base.y, tip.x - base.x) * 180) / Math.PI;
  const handle = Math.max(0, len - BLADE + 6);
  return (
    <div style={{ position: "absolute", left: base.x, top: base.y, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: "0 0", zIndex: 4 }}>
      <div
        style={{
          position: "absolute",
          left: -14,
          top: -5,
          width: handle + 14,
          height: 10,
          borderRadius: 5,
          border: "2px solid #2B2B2B",
          boxSizing: "border-box",
          // telescoping steel tube: a seam every 46 px
          background: "repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 44px, #4A4A4A 44px 46px), linear-gradient(180deg, #F2F2F2, #9A9A9A 60%, #6E6E6E)",
        }}
      />
      <Img src={staticFile(`${I}server.png`)} style={{ position: "absolute", left: handle - 6, top: -BLADE * (300 / 665) / 2, width: BLADE, filter: "drop-shadow(0 0 1.5px #1E1E1E) drop-shadow(0 0 1.5px #1E1E1E) drop-shadow(0 0 1px #1E1E1E)" }} />
    </div>
  );
};

// The 0/1 tab flips about once a second; six flips keep "1" on both sides of the loop seam.
const SWAPS = [12, 37, 62, 87, 112, 137];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const z = zeroOne(f);
  const p = slipkinPose(f);
  const hat = hatState(f, p);
  const base = serverBase(p);
  const tip = serverTip(f, p);
  const strandOn = f >= 30 && f < 110;
  return (
    <AbsoluteFill style={{ height: L.boardBottom, overflow: "hidden" }}>
      <Img src={staticFile(`${I}counter.jpg`)} style={{ position: "absolute", left: 0, top: -120, width: W, height: 1620, filter: "brightness(0.82) saturate(1.1) sepia(0.12)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(42,26,14,0.82) 0, rgba(42,26,14,0.78) 210px, rgba(42,26,14,0.5) 290px, rgba(42,26,14,0) 330px)" }} />
      <Masthead rule="READ THE LIKES. LAST DIGIT = YOUR SLICE" />
      {SLICES.map((s, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={s.label}
          bg="rgba(255,246,230,0.86)"
          labelBg="rgba(255,246,230,0.92)"
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
          outline={i === 6 ? interpolate(f, [109, 111, 122, 125], [0, 0.9, 0.9, 0], clamp) : 0}
        />
      ))}
      {SLICES.map((s, i) => {
        const c = cellCenter(i, L);
        const piv = i === 6 ? slide7(f) : { x: c.x + s.ax, y: c.y + SLICE_DY + s.ay };
        const k = i === 2 ? 0.8 : 1;
        return (
          <FlatSpin
            key={s.src}
            it={{ src: `${I}${s.src}.png`, x: piv.x, y: piv.y, w: SLICE_W * k, aspect: s.aspect, cx: s.cx, cy: s.cy, angle: s.start + (f / END) * 360 }}
          />
        );
      })}
      {strandOn && <Strand f={f} from={slide7(f)} to={{ x: hat.at.x - HAT_W * 0.3, y: hat.at.y - 4 }} />}
      {hat.onSlice && (
        <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}>
          {/* melted cheese around the sunk band */}
          <ellipse cx={hat.at.x} cy={hat.at.y - 2} rx={HAT_W * 0.58} ry={11} fill="#F4CF63" stroke="#5A3208" strokeWidth={2.5} />
        </svg>
      )}
      <Hat at={hat.at} rot={hat.rot} sq={hat.sq} z={hat.onSlice ? 4 : 6} />
      {hat.onSlice && (
        <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}>
          <path
            d={`M ${hat.at.x - HAT_W * 0.5} ${hat.at.y - 6} q ${HAT_W * 0.25} 12 ${HAT_W * 0.5} 2 q ${HAT_W * 0.25} 10 ${HAT_W * 0.5} -2`}
            fill="#F4CF63" stroke="#5A3208" strokeWidth={2} transform={`translate(0 ${0})`}
          />
        </svg>
      )}
      <Server base={base} tip={tip} />
      <div style={{ position: "absolute", inset: 0, zIndex: 5 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
    </AbsoluteFill>
  );
};

// Pizzeria roll-up shutter over the meme panel: 45% down at the seam, up by frame 6.
const shutterAt = (f: number) => (f < 6 ? 0.45 * (1 - f / 6) : f > 141 ? 0.45 * ((f - 141) / 9) : 0);
const Shutter: React.FC<{ k: number }> = ({ k }) =>
  k <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: REACT_TOP,
        width: W,
        height: (1920 - REACT_TOP) * k,
        zIndex: 7,
        background: "repeating-linear-gradient(180deg, #C9CDD1 0 22px, #8E949A 22px 26px, #E3E6E8 26px 30px)",
        borderBottom: "10px solid #4A4F55",
        boxShadow: "0 8px 12px rgba(0,0,0,0.45)",
      }}
    />
  );

// "cool suspense pizzicato" by MaherAlhilo (Pixabay Content License, no attribution needed), from 6.0 s.
// Score hole from f90: the recoil is silent, the gulls own the payoff; no music crosses the seam.
const musicVol = (f: number) => interpolate(f, [0, 4, 60, 70, 86, 92], [0, 0.22, 0.22, 0.16, 0.16, 0], clamp);
const memeVol = (f: number) => interpolate(f, [0, 6, 134, 149], [0.3, 1, 1, 0.2], clamp); // soft seam under the shutter

export const PizzaPullsBack: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <OffthreadVideo src={staticFile(`${I}nemo.mp4`)} volume={memeVol} style={{ position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" }} />
      <Shutter k={shutterAt(f)} />
      <Board f={f} />
      <MemeWatermark top={1496} left={48} />
      <SeamCaption text={f < 75 ? "ME WITH 3:" : "PEOPLE WHO GOT 7:"} y={L.boardBottom} size={72} dy={6} />
      {/* caption (transcription), "Mine!" on the rope shot only (owner) */}
      {f < 75 && (
        <div style={{ position: "absolute", top: REACT_TOP + 96, width: W, textAlign: "center", fontFamily: HEAD, fontSize: 60, color: "#FFE08A", WebkitTextStroke: "8px #17120F", paintOrder: "stroke fill", zIndex: 10 }}>
          {"\u201CMine!\u201D"}
        </div>
      )}
      <Audio src={staticFile(`${I}music.wav`)} volume={musicVol} />
      <Sequence from={10}>
        <Audio src={staticFile(`${I}sfx_telescope.wav`)} volume={0.55} />
      </Sequence>
      <Sequence from={31}>
        <Audio src={staticFile(`${I}sfx_peel.wav`)} volume={0.6} />
      </Sequence>
      <Sequence from={70}>
        <Audio src={staticFile(`${I}sfx_squeak.wav`)} volume={0.45} />
      </Sequence>
      <Sequence from={104}>
        <Audio src={staticFile(`${I}sfx_thud.wav`)} volume={0.5} />
      </Sequence>
      <Sequence from={110}>
        <Audio src={staticFile(`${I}sfx_splat.wav`)} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};
