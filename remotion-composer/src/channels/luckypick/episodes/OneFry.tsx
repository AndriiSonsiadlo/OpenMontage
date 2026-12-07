// LuckyPick Short 6: "Truffle fries. Technically." (plan: research/_consult/out/lp6-plan.md).
// Last like digit picks your fries. Cell 9 is an absurdly large black-and-gold boat, empty on frame 0.
// Rules v2 (owner 2026-12-07): the bottom panel is a meme on every frame (no portion cam), flat photos float
// and wobble instead of fake 3D turns, symmetric grid, safe top, seam caption.
// Slipkin, in cell 4, turns a brass portion dial to 1 (2-9) and cranks the machine (9-19); a lump travels
// down the brass pipe and exactly ONE truffle Parmesan fry drops into the huge boat (18-24, tiny tik),
// while Oliver! (1968) asks "Please, sir... I want some more." (original audio, f0-88). Cut at 88 to Bumble's
// "MORE?!": the dial springs back to 0 and the machine sucks the one fry back up the pipe (owner 2026-12-07).
// Gold outline on 9 only when the fry lands (rules v2.1); digit line "ME WITH 9:" (Oliver), "EVERYONE EXCEPT 9:" (Bumble). Cut at 132
// to Oliver's frightened face; frame 149 matches frame 0. No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BoardBackground, C, CELL, CellFrame, HEAD, Masthead, MemeWatermark, SeamCaption, W, cellXY, gridLayout } from "../kit/Board";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";
import { FloatItem } from "../kit/TurnItem";

export const FRY_FRAMES = 150; // 5.0 s
const CUT2 = 88; // Oliver -> Bumble
const CUT3 = 132; // Bumble -> Oliver's frightened face
const LAND = 24;
const FEED = 92; // "MORE?!": the fry is sucked back up the pipe
const SUCK = 7; // frames from the boat to the nozzle
const SWING = FRY_FRAMES / 2; // two float cycles per loop

// Rules v2: symmetric grid; a 28 px gutter carries the brass pipe.
const L = gridLayout({ gutter: 28, cellH: 266 });
const REACT_TOP = L.boardBottom;

const F = "luckypick/fries/";
const BOATS: { src: string; label: string; size?: number }[] = [
  { src: "seasalt", label: "Sea Salt" },
  { src: "cajun", label: "Cajun" },
  { src: "garlic", label: "Garlic Butter" },
  { src: "rosemary", label: "Rosemary Salt" },
  { src: "chilicheese", label: "Chili Cheese" },
  { src: "saltvinegar", label: "Salt & Vinegar" },
  { src: "periperi", label: "Peri-Peri" },
  { src: "sourcream", label: "Sour Cream & Onion" },
  { src: "bigboat", label: "Truffle Parmesan" },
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
// Huge boat in cell 9 (local px): fills the cell but stays inside it (rules v2: nothing cut off).
const BIG = { x: CELL / 2 + 12, y: 128, w: 230 };
const FRY_REST = { x: CELL / 2 + 4, y: 134, w: 88, r: -9 }; // landed fry, local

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
const dialValue = (f: number) => (f >= 6 && f < FEED + 2 ? "1" : "0");
const dialSquash = (f: number) => {
  const d = Math.min(Math.abs(f - 6), Math.abs(f - (FEED + 2)));
  return d <= 2 ? [1, 0.6, 0.15][d] : 0;
};
const crankAngle = (f: number) => interpolate(f, [9, 19], [0, 720], { ...clamp, easing: ease }) - 90;
// Lump travelling along the pipe 0..1 (stub to nozzle) while cranking.
const lumpT = (f: number) =>
  f >= 11 && f <= 19 ? interpolate(f, [11, 19], [0, 1]) : f >= FEED + SUCK && f <= FEED + SUCK + 9 ? interpolate(f, [FEED + SUCK, FEED + SUCK + 9], [1, 0]) : null;
// Fry: null = not there; otherwise position in cell 9 local px.
const fryAt = (f: number): { x: number; y: number; r: number; s: number } | null => {
  if (f < 18) return null;
  if (f < LAND) {
    const t = Easing.in(Easing.quad)((f - 18) / (LAND - 18));
    return { x: FRY_REST.x, y: interpolate(t, [0, 1], [NOZ.y - c9.y + 6, FRY_REST.y]), r: interpolate(t, [0, 1], [-70, FRY_REST.r]), s: 1 };
  }
  if (f >= FEED + SUCK) return null;
  if (f >= FEED) {
    // sucked straight up out of the boat into the nozzle, the drop played backwards and faster
    const t = Easing.in(Easing.quad)((f - FEED) / SUCK);
    return { x: FRY_REST.x, y: interpolate(t, [0, 1], [FRY_REST.y, NOZ.y - c9.y + 6]), r: interpolate(t, [0, 1], [FRY_REST.r, -70]), s: 1 };
  }
  const k = f - LAND;
  const bounce = k < 6 ? Math.sin((k / 6) * Math.PI) * -7 : 0;
  return { x: FRY_REST.x, y: FRY_REST.y + bounce, r: FRY_REST.r, s: k < 2 ? [0.94, 0.97][k] : 1 };
};

const IDLE: RigPose = { ...BASE_POSE, lh: [-58, 24], rh: [54, 26], lg: "open", rg: "open", feet: 16, look: [0.8, 0.2], mouth: "smile" };
const PROUD: RigPose = { ...IDLE, happy: true, mouth: "grin", lh: [-60, -36], lg: "open", lgr: -30, tilt: -3 };
const SKEPTIC: RigPose = { ...IDLE, skeptic: 1, look: [1, 0.5], mouth: "flat", brow: 0.2 };
const SHOCK: RigPose = { ...IDLE, eyeScale: 1.3, mouth: "o", brow: 1, lh: [-66, -14], rh: [62, -14], look: [1, 0.6] };
const KEYS: [number, RigPose][] = [
  [0, IDLE],
  [3, { ...IDLE, tilt: 8, look: [0.6, -0.2], lid: 0.2, mouth: "flat" }], // reach the dial
  [9, { ...IDLE, tilt: 4, look: [0.3, 0.3], brow: 0.3, mouth: "flat" }], // crank
  [20, { ...IDLE, look: [1, 0.7], eyeScale: 1.1 }], // watch the drop
  [28, PROUD],
  [70, PROUD],
  [82, SKEPTIC],
  [94, SHOCK],
  [130, IDLE],
];

const slipkinPose = (f: number): RigPose => {
  const p: RigPose = { ...poseAt(f, KEYS, 6) };
  // right hand: dial 6-22 (twist), crank 22-36 (follows the knob), then back down
  if (f >= 1 && f < 23) {
    const dial = handTo(p, DIAL.x - DIAL.r * 0.2, DIAL.y + 4);
    const a = (crankAngle(f) * Math.PI) / 180;
    const knob = handTo(p, CRANK.x + Math.cos(a) * CRANK.r, CRANK.y + Math.sin(a) * CRANK.r);
    const rest = IDLE.rh;
    const mix = (u: [number, number], v: [number, number], t: number): [number, number] => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    if (f < 3) p.rh = mix(rest, dial, ease((f - 1) / 2));
    else if (f < 7) {
      p.rh = dial;
      p.rg = "fist";
      p.rgr = interpolate(f, [3, 6], [-20, 40], clamp);
    } else if (f < 9) p.rh = mix(dial, knob, ease((f - 7) / 2));
    else if (f < 19) {
      p.rh = knob;
      p.rg = "fist";
    } else p.rh = mix(knob, rest, ease((f - 19) / 4));
    if (f >= 3 && f < 19) p.rg = "fist";
  }
  if (f >= 9 && f < 19) p.hop = Math.abs(Math.sin(((f - 9) / 5) * Math.PI)) * 3;
  if (f < 2 || f >= 130) p.feet = 16 + Math.sin((f / FRY_FRAMES) * Math.PI * 4) * 2;
  const b = (f + 17) % 56; // blink
  if (b < 4 && !p.happy) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  return p;
};

// The 0/1 tab flips about once a second; an even number of flips keeps "1" on frame 0 and across the seam.
const SWAPS = [30, 63, 96, 129];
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
  const shake = f >= 9 && f < 19 ? Math.sin(f * 2.3) * 1.2 : 0;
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
  const fry = fryAt(f);
  const inBoat = f >= LAND && f < FEED;
  const sw = (sc: number, withFry: boolean) => {
    const a = Math.sin(((f + PHASE[8]) / SWING) * Math.PI * 2) * 2.5; // in-plane wobble, never a fake 3D turn
    return (
      <div style={{ position: "absolute", left: BIG.x - BIG.w / 2, top: BIG.y, width: BIG.w, transform: `translateY(-50%) scale(${sc})` }}>
        <div style={{ position: "relative", transform: `rotate(${a}deg)` }}>
          <Img src={staticFile(`${F}bigboat.png`)} style={{ display: "block", width: BIG.w }} />
          {withFry && fry && (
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
      {sw(1, inBoat)}
      {fry && !inBoat && (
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
      <Masthead rule="LAST LIKE DIGIT = YOUR FRIES" />
      {BOATS.map((b, i) => (
        <CellFrame
          key={i}
          i={i}
          layout={L}
          label={b.label}
          bg={C.cell}
          outline={i === 8 ? interpolate(f, [LAND, LAND + 2, LAND + 13, LAND + 16], [0, 0.9, 0.9, 0], clamp) : 0} // payoff only (rules v2.1)
          digit={i === 0 ? z.digit : undefined}
          squash={i === 0 ? z.squash : 0}
        >
          {i === 8 ? (
            <Cell9 f={f} />
          ) : i === 3 ? (
            <FloatItem src={`${F}${b.src}.png`} x={150} y={60} w={104} frame={f} period={SWING} phase={PHASE[i]} amp={4} />
          ) : (
            <FloatItem src={`${F}${b.src}.png`} x={CELL / 2} y={108} w={172} frame={f} period={SWING} phase={PHASE[i]} />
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

// Our own subtitle for the muted read (the clip itself has no burned-in text).
const Subtitle: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: REACT_TOP + 84, left: 0, width: W, textAlign: "center", fontFamily: HEAD, fontSize: 56, color: "#FFE08A", WebkitTextStroke: "8px #17120F", paintOrder: "stroke fill", zIndex: 10 }}>
    {text}
  </div>
);

// "Royal Majestic Waltz Music" by MondaMusic (Pixabay Content License, no attribution needed).
const musicVol = (f: number) => interpolate(f, [0, CUT2, CUT3, 149], [0.09, 0.06, 0.12, 0.09], clamp); // quiet under the dialogue

export const OneFry: React.FC = () => {
  const f = useCurrentFrame();
  const video = { position: "absolute", left: 0, top: REACT_TOP, width: W, height: 1920 - REACT_TOP, objectFit: "cover" } as const;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={CUT2}>
        <OffthreadVideo src={staticFile(`${F}oliver.mp4`)} style={video} volume={1} />
      </Sequence>
      <Sequence from={CUT2} durationInFrames={CUT3 - CUT2}>
        <OffthreadVideo src={staticFile(`${F}bumble.mp4`)} style={video} volume={0.8} />
      </Sequence>
      <Sequence from={CUT3}>
        <OffthreadVideo src={staticFile(`${F}oliver2.mp4`)} style={video} volume={0.5} />
      </Sequence>
      <Board f={f} />
      <MemeWatermark top={1600} left={40} />
      <SeamCaption text={f >= CUT2 && f < CUT3 ? "EVERYONE EXCEPT 9:" : "ME WITH 9:"} y={L.boardBottom} size={70} digitColor="#FFE08A" dy={-6} />
      {f < CUT3 && <Subtitle text={f < 36 ? "\u201CPlease, sir...\u201D" : f < CUT2 ? "\u201C...I want some more.\u201D" : "\u201CMORE?!\u201D"} />}
      <Audio src={staticFile(`${F}music.wav`)} volume={musicVol} />
      <Sequence from={2}>
        <Audio src={staticFile(`${F}sfx_dial.wav`)} volume={0.6} />
      </Sequence>
      <Sequence from={9}>
        <Audio src={staticFile(`${F}sfx_crank.wav`)} volume={0.55} />
      </Sequence>
      <Sequence from={LAND - 1}>
        <Audio src={staticFile(`${F}sfx_tik.wav`)} volume={0.9} />
      </Sequence>
      <Sequence from={FEED}>
        <Audio src={staticFile(`${F}sfx_suck.wav`)} volume={0.6} />
      </Sequence>
    </AbsoluteFill>
  );
};
