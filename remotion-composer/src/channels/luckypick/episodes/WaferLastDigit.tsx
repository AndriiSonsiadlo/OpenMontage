// LuckyPick pilot 1 (v5): "Like Count's Last Digit = Your Wafer".
// 0-74 "PEOPLE WHO PICKED 5:" + Dwight "Yesss!" (original audio); 75 cut to "ME WITH 8:",
// ACTUAL SIZE lands at 79 and 8 snaps to a crumb while Derek peers at the tiny model,
// then "What is this?" / "A center for ants?!"; the last 12 frames reset for the loop.
// Slipkin is the puppet rig (kit/SlipkinRig): cheers, raises a magnifier to his eye, jolts at the stamp, peers, shrugs.
// No "#" in on-screen text (owner, 2026-12-06).
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  BOARD_BOTTOM,
  BoardBackground,
  BonusRays,
  C,
  CELL,
  CellFrame,
  HEAD,
  JITTER,
  Masthead,
  MemeWatermark,
  W,
  cellCenter,
  cellXY,
} from "../kit/Board";
import { SpinBoard, SpinItem } from "../kit/SpinItems";
import { BASE_POSE, RigPose, SlipkinRig, poseAt } from "../kit/SlipkinRig";

export const WAFER_FRAMES = 216; // 7.2 s = two 108-frame turns, so the spin loops seamlessly
const END = WAFER_FRAMES;
const CUT = 75;
const HIT = CUT + 4;
const RESET = END - 12;
const SPIN = END / 2;

const T = "luckypick/wafer3d/";
const CELLS: Record<number, { key: string; label: string; top?: string }> = {
  0: { key: "c01_chocolate", label: "Chocolate", top: "top_cocoa" },
  1: { key: "c2_vanilla", label: "Vanilla" },
  2: { key: "c3_strawberry", label: "Strawberry" },
  3: { key: "c4_hazelnut", label: "Hazelnut" },
  5: { key: "c6_matcha", label: "Matcha" },
  6: { key: "c7_peanut", label: "Peanut Butter" },
  7: { key: "c8_lucky_lab", label: "Lucky Lab" },
  8: { key: "c9_black_sesame", label: "Black Sesame" },
};
const PHASE = [4, 36, 13, 79, 9, 48, 29, 67, 88];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// #8 size: a little jumbo, crumb after the stamp, back to jumbo for the loop seam.
const eightScale = (f: number) => {
  if (f < HIT) return 1.12;
  if (f < HIT + 5) return interpolate(f, [HIT, HIT + 5], [1.12, 0.2], clamp);
  if (f < HIT + 9) return interpolate(f, [HIT + 5, HIT + 9], [0.2, 0.24], clamp);
  if (f < END - 8) return 0.24;
  return interpolate(f, [END - 8, END - 1], [0.24, 1.12], clamp);
};

// The 0/1 tab flips once a second: 1 on f0, swaps at f20, 50, 80 ...
const SWAPS = [13, 40, 67, 94, 121, 148, 175, 202]; // every 27 frames; an even count keeps 1 at the loop seam
const zeroOne = (f: number) => {
  const n = SWAPS.filter((s) => f >= s).length;
  const near = SWAPS.map((s) => Math.abs(f - s)).reduce((a, b) => Math.min(a, b), 99);
  const squash = near <= 2 ? [1, 0.6, 0.15][near] : 0;
  return { digit: n % 2 ? "0" : "1", squash };
};

const CHEER: RigPose = { ...BASE_POSE, lh: [-58, -72], rh: [58, -72], lg: "fist", rg: "fist", lgr: -12, rgr: 12, happy: true, mouth: "grin", brow: 0.5 };
const INSPECT: RigPose = { ...BASE_POSE, lh: [-60, 22], rh: [50, 22], lg: "fist", rg: "fist", magnifier: 1, look: [0.2, 1], lid: 0.2, mouth: "flat", brow: -0.3 };
const SHOCK: RigPose = { ...INSPECT, lh: [-62, -30], lg: "open", lgr: -20, eyeScale: 1.25, brow: 1, mouth: "o", lid: 0, clover: 14 };
const PEER: RigPose = { ...INSPECT, hop: -4, squash: 0.96, lid: 0.45, skeptic: 1, look: [0.1, 1] };
const SHRUG: RigPose = { ...BASE_POSE, lh: [-72, -6], rh: [72, -2], lg: "open", rg: "fist", lgr: -55, magnifier: 1, magAngle: -50, brow: 0.9, mouth: "o", look: [0, 0] };
const KEYS: [number, RigPose][] = [
  [0, CHEER],
  [CUT, INSPECT],
  [HIT, SHOCK],
  [HIT + 22, PEER],
  [CUT + 77, SHRUG],
  [END - 12, CHEER],
];
const slipkinPose = (f: number): RigPose => {
  const p = { ...poseAt(f, KEYS, 6) };
  const cheering = f < CUT - 3 || f >= END - 12;
  if (cheering) {
    const s = Math.sin((f / 15) * Math.PI);
    p.hop = Math.abs(s) * 14;
    p.squash = p.hop < 3 ? 0.92 : 1 + p.hop / 220;
    const pump = Math.sin((f / 15) * 2 * Math.PI) * 6;
    p.lh = [p.lh[0], p.lh[1] - pump];
    p.rh = [p.rh[0], p.rh[1] - pump];
  }
  if (f >= HIT && f < HIT + 8) p.hop += Math.sin(((f - HIT) / 8) * Math.PI) * 10; // jolt at the stamp
  if (f >= CUT + 77 && f < END - 12) p.tilt = Math.sin((f - CUT - 77) / 4) * 4; // disbelief head shake
  if (!p.happy) {
    const b = (f + 7) % 46; // blink
    if (b < 4) p.lid = Math.max(p.lid, [0.6, 1, 1, 0.5][b]);
  }
  return p;
};

const Stamp: React.FC<{ f: number }> = ({ f }) => {
  if (f < HIT - 4 || f > RESET + 7) return null;
  const { x, y } = cellXY(7);
  const drop = interpolate(f, [HIT - 4, HIT], [-16, 0], clamp);
  const sx = f < HIT ? 1.3 : interpolate(f, [HIT, HIT + 4], [1.05, 1], clamp);
  const sy = f < HIT ? 1.3 : interpolate(f, [HIT, HIT + 4], [0.94, 1], clamp);
  const lift = interpolate(f, [RESET, RESET + 7], [0, -40], clamp);
  const op = interpolate(f, [HIT - 4, HIT - 2, RESET, RESET + 7], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x + 66,
        top: y + 14 + drop + lift,
        width: CELL - 110,
        textAlign: "center",
        fontFamily: HEAD,
        fontSize: 40,
        lineHeight: "40px",
        color: "#D7263D",
        border: "7px double #D7263D",
        borderRadius: 14,
        padding: "8px 0",
        background: "rgba(255,255,255,0.6)",
        transform: `rotate(-9deg) scale(${sx}, ${sy})`,
        opacity: op,
        zIndex: 6,
      }}
    >
      ACTUAL
      <br />
      SIZE
    </div>
  );
};

const Board: React.FC<{ f: number }> = ({ f }) => {
  const rim = f < 9 ? interpolate(f, [0, 8], [0.35, 0.85]) : interpolate(f, [8, 22, 64], [0.85, 0.35, 0], clamp);
  const recoil = f === HIT || f === HIT + 1 ? 3 : f === HIT + 2 ? -1 : 0;
  const z = zeroOne(f);
  const items: SpinItem[] = Object.entries(CELLS).map(([k, c]) => {
    const i = Number(k);
    const ctr = cellCenter(i);
    return {
      x: ctr.x,
      y: ctr.y - 22 + (i === 7 ? recoil + (f >= HIT && f < END - 8 ? 62 : 0) : 0),
      side: `${T}side_${c.key}.jpg`,
      end: `${T}end_${c.key}.jpg`,
      top: `${T}${c.top ?? "top_golden"}.jpg`,
      scale: JITTER[i].s * (i === 7 ? eightScale(f) : 1),
      tilt: JITTER[i].r,
      phase: PHASE[i],
    };
  });
  return (
    <AbsoluteFill style={{ height: BOARD_BOTTOM }}>
      <BoardBackground />
      <Masthead rule={["LIKE COUNT'S LAST DIGIT", "= YOUR WAFER"]} />
      {Object.entries(CELLS).map(([k, c]) => {
        const i = Number(k);
        return (
          <CellFrame
            key={i}
            i={i}
            label={c.label}
            bg="#FFFFFF"
            dy={i === 7 ? recoil : 0}
            digit={i === 0 ? z.digit : undefined}
            squash={i === 0 ? z.squash : 0}
          />
        );
      })}
      <CellFrame i={4} label="PICK ANY" bg={C.gold} rim={rim}>
        <BonusRays />
        <SlipkinRig p={slipkinPose(f)} x={CELL / 2 + 4} ground={216} scale={1} frame={f} />
      </CellFrame>
      <SpinBoard items={items} height={BOARD_BOTTOM} period={SPIN} />
      <Stamp f={f} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      top: BOARD_BOTTOM + 8,
      left: 0,
      width: W,
      height: 104,
      background: "rgba(23,18,15,0.82)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontSize: 64,
      color: "white",
      WebkitTextStroke: "6px #17120F",
      paintOrder: "stroke fill",
      zIndex: 10,
    }}
  >
    {text}
  </div>
);

// "Sneaky Quirky Music" by STAROSTIN (Pixabay Content License, no attribution needed) under the clips' own audio; dips under dialogue.
const musicVol = (f: number) => (f < CUT ? 0.16 : interpolate(f, [CUT, CUT + 6], [0.3, 0.12], clamp));

export const WaferLastDigit: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <OffthreadVideo
        src={staticFile("luckypick/wafer/react_all.mp4")}
        style={{ position: "absolute", left: 0, top: BOARD_BOTTOM + 112, width: W, height: 1920 - BOARD_BOTTOM - 112 }}
      />
      <Board f={f} />
      <MemeWatermark top={1540} />
      <div style={{ position: "absolute", top: BOARD_BOTTOM, width: W, height: 8, background: C.ink, zIndex: 9 }} />
      <Caption text={f < CUT ? "PEOPLE WHO PICKED 5:" : "ME WITH 8:"} />
      <Audio src={staticFile("luckypick/wafer/music_quirky.wav")} volume={musicVol} />
      <Sequence from={HIT}>
        <Audio src={staticFile("luckypick/wafer/sfx_stamp.wav")} volume={1} />
      </Sequence>
      <Sequence from={HIT + 6}>
        <Audio src={staticFile("luckypick/wafer/sfx_squeak.wav")} volume={0.55} />
      </Sequence>
    </AbsoluteFill>
  );
};
