// LuckyPick Short 6: "Truffle fries. Technically." (plan: research/_consult/out/lp6-plan.md).
// Last like digit picks your fries. Cell 9 is an absurdly large black-and-gold boat, empty on frame 0.
// Slipkin, in cell 4, turns a brass portion dial to 1 (6-22) and cranks the machine (22-36); a lump travels
// down the brass pipe and exactly ONE truffle Parmesan fry drops into the huge boat (36-42, tiny tik).
// The bottom panel is a "PORTION CAM: 9" close-up until the hard cut at 60 to "ME WITH 9:" + Oliver! (1968)
// "Please, sir, I want some more." (original audio). Cut at 144 to Bumble's "MORE?!": the dial springs back
// to 0 and the machine's belt feeds the loaded boat out and an identical empty one in (Slipkin's hands stay
// off). Back to the cam at 185; frame 194 matches frame 0. No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BoardBackground, C, CELL, CellFrame, COLS, HEAD, Layout, Masthead, MemeWatermark, W, cellXY } from "../kit/Board";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";
import { TurnItem } from "../kit/TurnItem";

export const FRY_FRAMES = 195; // 6.5 s
const CUT = 60; // portion cam -> Oliver
const CUT2 = 144; // Oliver -> Bumble
const BACK = 185; // Bumble -> portion cam (loop bridge)
const LAND = 42;
const FEED = 150; // belt advance on "MORE?!"
const SWING = FRY_FRAMES / 2; // two back-and-forth turns per loop

// Short 6's authored layout: wider row 2/3 gutter for the pipe, shorter cells, new offset table.
const L: Layout = {
  boardBottom: 1116,
  cols: COLS,
  rows: [376, 664, 968],
  cellH: 270,
  jitter: [
    { dx: 4, dy: -1, s: 1.0, r: 0.9 },
    { dx: -2, dy: 2, s: 1.01, r: -0.6 },
    { dx: -4, dy: 0, s: 0.99, r: 1.2 },
    { dx: 3, dy: 1, s: 1.0, r: -0.3 },
    { dx: 0, dy: -2, s: 1.0, r: 0.5 },
    { dx: -3, dy: 1, s: 1.01, r: -1.1 },
    { dx: 5, dy: 0, s: 0.98, r: 0.6 },
    { dx: -1, dy: -1, s: 1.0, r: -0.8 },
    { dx: -2, dy: 0, s: 1.0, r: 0 },
  ],
};
const CAP_TOP = 1122;
const CAP_H = 88;
const REACT_TOP = CAP_TOP + CAP_H;

const F = "luckypick/fries/";
const BOATS: { src: string; label: string; size?: number }[] = [
  { src: "seasalt", label: "Sea Salt" },
  { src: "cajun", label: "Cajun" },
  { src: "garlic", label: "Garlic Butter" },
  { src: "rosemary", label: "Rosemary Salt" },
  { src: "chilicheese", label: "Chili Cheese" },
  { src: "saltvinegar", label: "Salt & Vinegar", size: 32 },
  { src: "periperi", label: "Peri-Peri" },
  { src: "sourcream", label: "Sour Cream & Onion", size: 25 },
  { src: "bigboat", label: "Truffle Parmesan", size: 29 },
];
const PHASE = [0, 31, 62, 12, 77, 44, 90, 20, 0];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

// ---- geometry (page coordinates) ----
const c4 = cellXY(3, L);
const c5 = cellXY(4, L);
const c9 = cellXY(8, L);
const MACH = { x: 150, y: 64, w: 118 }; // machine sprite in cell 4 local px
const MACH_H = (MACH.w * 968) / 776;
const DIAL = { x: c4.x + MACH.x + MACH.w * 0.495, y: c4.y + MACH.y + MACH_H * 0.548, r: MACH.w * 0.29 };
const CRANK = { x: c4.x + MACH.x + 4, y: c4.y + MACH.y + MACH_H * 0.62, r: 20 };
const STUB = { x: c4.x + MACH.x + MACH.w * 0.847, y: c4.y + MACH.y + 2 };
const GX = (c4.x + CELL + c5.x) / 2; // column gutter
const GY = (c4.y + L.cellH + c9.y) / 2; // row 2/3 gutter
const NOZ = { x: c9.x + CELL / 2, y: c9.y + 30 }; // nozzle mouth
const PIPE: [number, number][] = [
  [STUB.x, STUB.y],
  [STUB.x, c4.y + 46],
  [GX, c4.y + 46],
  [GX, GY],
  [NOZ.x, GY],
  [NOZ.x, NOZ.y - 14],
];
// Huge boat in cell 9 (local px): wider than the cell, clipped by it.
const BIG = { x: CELL / 2, y: 122, w: 330 };
const FRY_REST = { x: CELL / 2 - 10, y: 128, w: 118, r: -9 }; // landed fry, local

// Slipkin in cell 4, left of the machine.
const S = 0.66;
const RIG_X = c4.x + 104;
const RIG_GROUND = c4.y + 218;
const bodyAt = (p: RigPose) => ({ x: RIG_X, y: RIG_GROUND - (34 + p.hop + 62 * p.squash) * S });
const handTo = (p: RigPose, x: number, y: number): [number, number] => {
  const b = bodyAt(p);
  return [(x - b.x) / S, (y - b.y) / S];
};

// ---- timing ----
const dialValue = (f: number) => (f >= 16 && f < FEED + 2 ? "1" : "0");
const dialSquash = (f: number) => {
  const d = Math.min(Math.abs(f - 16), Math.abs(f - (FEED + 2)));
  return d <= 2 ? [1, 0.6, 0.15][d] : 0;
};
const crankAngle = (f: number) => interpolate(f, [22, 36], [0, 720], { ...clamp, easing: ease }) - 90;
// Lump travelling along the pipe 0..1 (stub to nozzle) while cranking.
const lumpT = (f: number) => (f < 26 || f > 37 ? null : interpolate(f, [26, 37], [0, 1]));
// Fry: null = not there; otherwise position in cell 9 local px.
const fryAt = (f: number): { x: number; y: number; r: number; s: number } | null => {
  if (f < 36) return null;
  if (f < LAND) {
    const t = Easing.in(Easing.quad)((f - 36) / (LAND - 36));
    return { x: FRY_REST.x, y: interpolate(t, [0, 1], [NOZ.y - c9.y + 6, FRY_REST.y]), r: interpolate(t, [0, 1], [-70, FRY_REST.r]), s: 1 };
  }
  const k = f - LAND;
  const bounce = k < 6 ? Math.sin((k / 6) * Math.PI) * -7 : 0;
  return { x: FRY_REST.x, y: FRY_REST.y + bounce, r: FRY_REST.r, s: k < 2 ? [0.94, 0.97][k] : 1 };
};
// Belt offset: the loaded boat moves down and out, the empty one follows in from above.
const beltAt = (f: number) => interpolate(f, [FEED, FEED + 26], [0, L.cellH + 40], { ...clamp, easing: ease });

const IDLE: RigPose = { ...BASE_POSE, lh: [-58, 24], rh: [54, 26], lg: "open", rg: "open", feet: 16, look: [0.8, 0.2], mouth: "smile" };
const PROUD: RigPose = { ...IDLE, happy: true, mouth: "grin", lh: [-60, -36], lg: "open", lgr: -30, tilt: -3 };
const SKEPTIC: RigPose = { ...IDLE, skeptic: 1, look: [1, 0.5], mouth: "flat", brow: 0.2 };
const SHOCK: RigPose = { ...IDLE, eyeScale: 1.3, mouth: "o", brow: 1, lh: [-66, -14], rh: [62, -14], look: [1, 0.6] };
const KEYS: [number, RigPose][] = [
  [0, IDLE],
  [8, { ...IDLE, tilt: 8, look: [0.6, -0.2], lid: 0.2, mouth: "flat" }], // reach the dial
  [22, { ...IDLE, tilt: 4, look: [0.3, 0.3], brow: 0.3, mouth: "flat" }], // crank
  [38, { ...IDLE, look: [1, 0.7], eyeScale: 1.1 }], // watch the drop
  [46, PROUD],
  [118, PROUD],
  [130, SKEPTIC],
  [150, SHOCK],
  [176, IDLE],
];

const slipkinPose = (f: number): RigPose => {
  const p: RigPose = { ...poseAt(f, KEYS, 6) };
  // right hand: dial 6-22 (twist), crank 22-36 (follows the knob), then back down
  if (f >= 4 && f < 40) {
    const dial = handTo(p, DIAL.x - DIAL.r * 0.2, DIAL.y + 4);
    const a = (crankAngle(f) * Math.PI) / 180;
    const knob = handTo(p, CRANK.x + Math.cos(a) * CRANK.r, CRANK.y + Math.sin(a) * CRANK.r);
    const rest = IDLE.rh;
    const mix = (u: [number, number], v: [number, number], t: number): [number, number] => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    if (f < 8) p.rh = mix(rest, dial, ease((f - 4) / 4));
    else if (f < 19) {
      p.rh = dial;
      p.rg = "fist";
      p.rgr = interpolate(f, [10, 16], [-20, 40], clamp);
    } else if (f < 22) p.rh = mix(dial, knob, ease((f - 19) / 3));
    else if (f < 36) {
      p.rh = knob;
      p.rg = "fist";
    } else p.rh = mix(knob, rest, ease((f - 36) / 4));
    if (f >= 8 && f < 36) p.rg = "fist";
  }
  if (f >= 22 && f < 36) p.hop = Math.abs(Math.sin(((f - 22) / 7) * Math.PI)) * 3;
  if (f < 4 || f >= 176) p.feet = 16 + Math.sin((f / FRY_FRAMES) * Math.PI * 4) * 2;
  const b = (f + 17) % 56; // blink
  if (b < 4 && !p.happy) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

// The 0/1 tab flips about once a second; an even number of flips keeps "1" on frame 0 and across the seam.
const SWAPS = [18, 51, 83, 116, 148, 178];
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  return { digit: n % 2 ? "0" : "1", squash: near <= 2 ? [1, 0.6, 0.15][near] : 0 };
};

// ---- parts ----
const brass = (d: string, w: number) => (
  <>
    <path d={d} stroke="#4A3210" strokeWidth={w + 4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} stroke="#B9862B" strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} stroke="#F6DB8C" strokeWidth={w * 0.28} fill="none" strokeLinejoin="round" strokeLinecap="round" transform="translate(-1.5,-1.5)" opacity={0.9} />
  </>
);

const along = (t: number) => {
  const seg = PIPE.slice(1).map((p, i) => Math.hypot(p[0] - PIPE[i][0], p[1] - PIPE[i][1]));
  let d = t * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const u = d / seg[i];
      return [PIPE[i][0] + (PIPE[i + 1][0] - PIPE[i][0]) * u, PIPE[i][1] + (PIPE[i + 1][1] - PIPE[i][1]) * u];
    }
    d -= seg[i];
  }
  return PIPE[PIPE.length - 1];
};

const Pipe: React.FC<{ f: number }> = ({ f }) => {
  const d = "M " + PIPE.map((p) => p.join(" ")).join(" L ");
  const t = lumpT(f);
  const lump = t === null ? null : along(t);
  const nz = NOZ;
  return (
    <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, zIndex: 6, overflow: "visible", pointerEvents: "none" }}>
      {brass(d, 11)}
      {lump && <ellipse cx={lump[0]} cy={lump[1]} rx={11} ry={11} fill="#C99634" stroke="#4A3210" strokeWidth={2.5} />}
      {/* flared nozzle */}
      <path d={`M ${nz.x - 9} ${nz.y - 16} L ${nz.x + 9} ${nz.y - 16} L ${nz.x + 17} ${nz.y} L ${nz.x - 17} ${nz.y} Z`} fill="#B9862B" stroke="#4A3210" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M ${nz.x - 7} ${nz.y - 13} L ${nz.x - 12} ${nz.y - 3}`} stroke="#F6DB8C" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
};

const Machine: React.FC<{ f: number }> = ({ f }) => {
  const a = crankAngle(f);
  const kx = CRANK.x + Math.cos((a * Math.PI) / 180) * CRANK.r, ky = CRANK.y + Math.sin((a * Math.PI) / 180) * CRANK.r;
  const shake = f >= 22 && f < 36 ? Math.sin(f * 2.3) * 1.2 : 0;
  const sq = dialSquash(f);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
      <Img
        src={staticFile(`${F}machine.png`)}
        style={{ position: "absolute", left: c4.x + MACH.x + shake, top: c4.y + MACH.y, width: MACH.w, filter: "drop-shadow(0 4px 3px rgba(60,30,0,0.35))" }}
      />
      <svg width={W} height={L.boardBottom} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {/* dial window: big portion number */}
        <circle cx={DIAL.x + shake} cy={DIAL.y} r={DIAL.r} fill="#FFF8E8" />
        <text
          x={DIAL.x + shake}
          y={DIAL.y + 15}
          textAnchor="middle"
          fontFamily={HEAD}
          fontSize={44}
          fill="#B01818"
          transform={`translate(0 ${DIAL.y * sq * 0.7}) scale(1 ${1 - sq * 0.7})`}
        >
          {dialValue(f)}
        </text>
        {/* crank: axle, arm, knob */}
        {brass(`M ${CRANK.x} ${CRANK.y} L ${kx} ${ky}`, 7)}
        <circle cx={CRANK.x} cy={CRANK.y} r={6} fill="#8A6020" stroke="#4A3210" strokeWidth={2} />
        <circle cx={kx} cy={ky} r={6.5} fill="#5A2A10" stroke="#2A1A0E" strokeWidth={2} />
      </svg>
    </div>
  );
};

const Cell9: React.FC<{ f: number }> = ({ f }) => {
  const o = beltAt(f);
  const fry = fryAt(f);
  const sw = (dy: number, withFry: boolean) => {
    const a = Math.sin(((f + PHASE[8]) / SWING) * Math.PI * 2) * 6;
    return (
      <div style={{ position: "absolute", left: BIG.x - BIG.w / 2, top: BIG.y + dy, width: BIG.w, transform: "translateY(-50%)", perspective: 900 }}>
        <div style={{ position: "relative", transform: `rotateY(${a}deg)` }}>
          <Img src={staticFile(`${F}bigboat.png`)} style={{ display: "block", width: BIG.w }} />
          {withFry && fry && f >= LAND && (
            <Img
              src={staticFile(`${F}fry.png`)}
              style={{
                position: "absolute",
                left: fry.x - (CELL / 2 - BIG.w / 2) - FRY_REST.w / 2,
                top: fry.y - (BIG.y - (BIG.w * 625) / 981 / 2) - 14,
                width: FRY_REST.w,
                transform: `rotate(${fry.r}deg) scale(${fry.s}, ${2 - fry.s})`,
                filter: "drop-shadow(0 3px 2px rgba(0,0,0,0.55))",
              }}
            />
          )}
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden", zIndex: 2 }}>
      {sw(o, true)}
      {o > 0 && sw(o - L.cellH - 40, false)}
      {fry && f < LAND && (
        <Img
          src={staticFile(`${F}fry.png`)}
          style={{
            position: "absolute",
            left: fry.x - FRY_REST.w / 2,
            top: fry.y - 14,
            width: FRY_REST.w,
            transform: `rotate(${fry.r}deg)`,
            filter: "drop-shadow(0 3px 2px rgba(0,0,0,0.55))",
          }}
        />
      )}
    </div>
  );
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const z = zeroOne(f);
  const p = slipkinPose(f);
  return (
    <AbsoluteFill style={{ height: L.boardBottom }}>
      <BoardBackground height={L.boardBottom} />
      <Masthead rule={["LAST LIKE DIGIT", "DECIDES YOUR FRIES"]} />
      {BOATS.map((b, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={b.label}
          labelSize={b.size}
          bg={i === 4 ? C.gold : C.cell}
          outline={i === 8 ? interpolate(f, [14, 20, BACK, 192], [0, 0.9, 0.9, 0], clamp) : 0}
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
        >
          {i === 8 ? (
            <Cell9 f={f} />
          ) : i === 3 ? (
            <TurnItem src={`${F}${b.src}.png`} x={150} y={54} w={104} frame={f} period={SWING} phase={PHASE[i]} tilt={L.jitter[i].r} />
          ) : (
            <TurnItem src={`${F}${b.src}.png`} x={CELL / 2} y={112} w={178 * L.jitter[i].s} frame={f} period={SWING} phase={PHASE[i]} tilt={L.jitter[i].r} />
          )}
        </CellFrame>
      ))}
      <Pipe f={f} />
      <Machine f={f} />
      <div style={{ position: "absolute", inset: 0, zIndex: 7 }}>
        <SlipkinRig p={p} x={RIG_X} ground={RIG_GROUND} scale={S} frame={f} />
      </div>
    </AbsoluteFill>
  );
};

// Close-up of cell 9 in the reaction panel (pushes in while the fry drops).
const CAM_FOCUS = { x: c9.x + CELL / 2, y: c9.y + 118 };
const PortionCam: React.FC<{ f: number }> = ({ f }) => {
  const z = f < CUT ? interpolate(f, [0, LAND], [2.1, 2.7], { ...clamp, easing: Easing.out(Easing.cubic) }) : 2.1;
  const H = 1920 - REACT_TOP;
  return (
    <div style={{ position: "absolute", left: 0, top: REACT_TOP, width: W, height: H, overflow: "hidden", background: C.tealDeep }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: L.boardBottom, transformOrigin: "0 0", transform: `translate(${W / 2 - CAM_FOCUS.x * z}px, ${300 - CAM_FOCUS.y * z}px) scale(${z})` }}>
        <Board f={f} />
      </div>
      {/* hide the neighbouring cell so the cam shows only 9 */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.max(0, W / 2 + (c9.x - 10 - CAM_FOCUS.x) * z), background: C.tealDeep }} />
      {/* rec dot, a camera tell */}
      <div style={{ position: "absolute", left: 40, top: 30, width: 26, height: 26, borderRadius: 13, background: "#E0262B", opacity: Math.floor(f / 15) % 2 ? 0.35 : 1, boxShadow: "0 0 0 4px rgba(255,255,255,0.8)" }} />
    </div>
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
      fontSize: 62,
      color: "white",
      WebkitTextStroke: "6px #17120F",
      paintOrder: "stroke fill",
      zIndex: 10,
    }}
  >
    {text}
  </div>
);

// Our own subtitle for the muted read (the clip itself has no burned-in text).
const Subtitle: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: REACT_TOP + 22, left: 0, width: W, textAlign: "center", fontFamily: HEAD, fontSize: 56, color: "#FFE08A", WebkitTextStroke: "8px #17120F", paintOrder: "stroke fill", zIndex: 10 }}>
    {text}
  </div>
);

// "Royal Majestic Waltz Music" by MondaMusic (Pixabay Content License, no attribution needed).
const musicVol = (f: number) => interpolate(f, [0, 38, 41, 47, 50, 56, CUT, 140, CUT2, 180, BACK, 194], [0.75, 0.75, 0.5, 0.5, 0.75, 0.75, 0.09, 0.09, 0.06, 0.06, 0.7, 0.75], clamp);

export const OneFry: React.FC = () => {
  const f = useCurrentFrame();
  const video = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  const meme = f >= CUT && f < BACK;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {!meme && <PortionCam f={f} />}
      <Sequence from={CUT} durationInFrames={CUT2 - CUT}>
        <OffthreadVideo src={staticFile(`${F}oliver.mp4`)} style={video} volume={1} />
      </Sequence>
      <Sequence from={CUT2} durationInFrames={BACK - CUT2}>
        <OffthreadVideo src={staticFile(`${F}bumble.mp4`)} style={video} volume={0.8} />
      </Sequence>
      <Board f={f} />
      {meme && <MemeWatermark top={1560} left={40} />}
      <div style={{ position: "absolute", top: L.boardBottom, width: W, height: CAP_TOP - L.boardBottom, background: C.ink, zIndex: 9 }} />
      <Caption text={meme ? "ME WITH 9:" : "PORTION CAM: 9"} />
      {meme && <Subtitle text={f < 96 ? "\u201CPlease, sir...\u201D" : f < CUT2 ? "\u201C...I want some more.\u201D" : "\u201CMORE?!\u201D"} />}
      <Audio src={staticFile(`${F}music.wav`)} volume={musicVol} />
      <Sequence from={9}>
        <Audio src={staticFile(`${F}sfx_dial.wav`)} volume={0.6} />
      </Sequence>
      <Sequence from={22}>
        <Audio src={staticFile(`${F}sfx_crank.wav`)} volume={0.55} />
      </Sequence>
      <Sequence from={LAND - 1}>
        <Audio src={staticFile(`${F}sfx_tik.wav`)} volume={0.9} />
      </Sequence>
      <Sequence from={FEED}>
        <Audio src={staticFile(`${F}sfx_feed.wav`)} volume={0.5} />
      </Sequence>
    </AbsoluteFill>
  );
};
