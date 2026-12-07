// Slipkin puppet rig: photoreal body and props (public/luckypick/rig/) with an SVG face and
// tube limbs, so he moves continuously (hops, squash, reaching hands, blinking, looking).
// An episode passes a pose for the current frame; build poses with `mixPose` between keyframes.
import React from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { HEAD } from "./Board";

export type Glove = "open" | "fist" | "point";
export type Mouth = "smile" | "grin" | "o" | "flat";
export type RigPose = {
  hop: number; // px above the ground
  tilt: number; // deg, body lean left/right
  squash: number; // 1 = normal, <1 flattened (landing), >1 stretched
  lh: [number, number]; // left hand, relative to body centre (screen axes)
  rh: [number, number];
  lg: Glove;
  rg: Glove;
  lgr: number; // glove rotation, deg
  rgr: number;
  feet: number; // half distance between the feet
  look: [number, number]; // pupils, -1..1
  lid: number; // 0 open .. 1 closed (squint)
  happy: boolean; // ^ ^ eyes
  brow: number; // -1 frown .. 1 raised
  skeptic: number; // 0..1, one brow up one down
  mouth: Mouth;
  eyeScale: number; // >1 wide eyes (shock)
  magnifier: number; // 0 hidden .. 1 in the right hand
  magAngle: number; // deg
  clover: number; // extra clover swing, deg
  slipReach?: number; // px the paper slip unrolls sideways to the right (0 = normal tongue)
  slipAngle?: number; // deg, rotates the unrolled slip around the mouth (negative = up)
  slipText?: string; // mode B fortune slip: a larger paper card hangs from the mouth with this message
  slipFlip?: number; // 0..1 the card turns edge-on (1 = edge-on, text hidden) while the message changes
  slipColor?: string; // message ink (default dark ink)
  cheek?: number; // 0..1 right cheek bulge (a stolen scoop)
  curl?: number; // 0..1 caramel curl poking out of the mouth
  stick?: { src: string; angle: number; len: number; w: number; hand?: "l" | "r" }; // a held prop (putter, stirrer) hanging from between the hands (or one hand); angle deg, 0 = straight down, + = end swings right
  rgs?: number; // right glove scale (a wave that must read at phone size)
};

const R = "luckypick/rig/";
const BW = 124; // body width px
const BH = 124;
const LEG = 34;
const INK = "#2A1A0E";

const ease = Easing.inOut(Easing.cubic);
const NUM: (keyof RigPose)[] = ["hop", "tilt", "squash", "lgr", "rgr", "feet", "lid", "brow", "skeptic", "eyeScale", "magnifier", "magAngle", "clover"];

// Blend two poses; discrete fields (gloves, mouth, happy) switch at the midpoint.
export const mixPose = (a: RigPose, b: RigPose, t: number): RigPose => {
  const k = ease(Math.min(1, Math.max(0, t)));
  const out: any = { ...(k < 0.5 ? a : b) };
  for (const n of NUM) out[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * k;
  for (const n of ["lh", "rh", "look"] as const) out[n] = [a[n][0] + (b[n][0] - a[n][0]) * k, a[n][1] + (b[n][1] - a[n][1]) * k];
  return out as RigPose;
};

// Pose at frame f from [frame, pose] keys (holds between keys, eases across `blend` frames).
export const poseAt = (f: number, keys: [number, RigPose][], blend = 6): RigPose => {
  let p = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, next] = keys[i];
    if (f >= at) p = next;
    else if (f > at - blend) p = mixPose(p, next, (f - (at - blend)) / blend);
  }
  return p;
};

// Page position of a hand for a rig drawn at (x, ground, scale), so an episode can attach a prop (a chain knob) to it.
export const rigHand = (p: RigPose, side: "l" | "r", x: number, ground: number, scale = 1): [number, number] => {
  const bodyY = -LEG - p.hop - (BH / 2) * p.squash;
  const h = side === "l" ? p.lh : p.rh;
  return [x + h[0] * scale, ground + (bodyY + h[1]) * scale];
};

const rot = (x: number, y: number, deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};

const Tube: React.FC<{ a: [number, number]; b: [number, number]; bend: number }> = ({ a, b, bend }) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * bend, cy = my + (dx / len) * bend;
  const d = `M ${a[0]} ${a[1]} Q ${cx} ${cy} ${b[0]} ${b[1]}`;
  return (
    <>
      <path d={d} stroke="#24150C" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#7A5236" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} transform="translate(-1.6,-1.2)" />
    </>
  );
};

const Eye: React.FC<{ cx: number; cy: number; p: RigPose; scale: number; side: -1 | 1 }> = ({ cx, cy, p, scale, side }) => {
  const rx = 10.5 * scale, ry = 13.5 * scale;
  if (p.happy) {
    return <path d={`M ${cx - rx} ${cy + 3} Q ${cx} ${cy - ry * 1.1} ${cx + rx} ${cy + 3}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
  }
  const lid = Math.min(0.92, p.lid);
  const ery = ry * (1 - lid);
  const px = cx + p.look[0] * rx * 0.42, py = cy + p.look[1] * ery * 0.4;
  const pr = rx * (p.eyeScale > 1.1 ? 0.42 : 0.58);
  const id = `eye${side}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={Math.max(1, ery)} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx + 1.4} ry={Math.max(1, ery) + 1.4} fill={INK} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={Math.max(1, ery)} fill="#FBFBF7" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py} r={pr} fill="#20120A" />
        <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={pr * 0.3} fill="white" />
      </g>
    </g>
  );
};

const Face: React.FC<{ p: RigPose }> = ({ p }) => {
  // Body-local normalised positions read off the body sprite: one eye on each lobe, mouth across the crease.
  const L: [number, number] = [BW * 0.31, BH * 0.4];
  const Rr: [number, number] = [BW * 0.65, BH * 0.38];
  const magEye = 1 + 0.55 * p.magnifier; // the right eye reads magnified behind the lens
  const browY = (y: number) => y - 19 * p.eyeScale - p.brow * 5;
  const mouth: [number, number] = [BW * 0.47, BH * 0.64];
  const slipTop = mouth[1] + (p.mouth === "o" ? 8 : 3);
  return (
    <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <Eye cx={L[0]} cy={L[1]} p={p} scale={p.eyeScale} side={-1} />
      <Eye cx={Rr[0]} cy={Rr[1]} p={p} scale={p.eyeScale * magEye} side={1} />
      {/* brows */}
      <path
        d={`M ${L[0] - 11} ${browY(L[1]) + 2 - p.skeptic * 3} Q ${L[0]} ${browY(L[1]) - 4} ${L[0] + 11} ${browY(L[1]) + 1 + p.skeptic * 4}`}
        stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round"
      />
      <path
        d={`M ${Rr[0] - 11} ${browY(Rr[1]) + 1 - p.skeptic * 6} Q ${Rr[0]} ${browY(Rr[1]) - 4 - p.skeptic * 6} ${Rr[0] + 11} ${browY(Rr[1]) + 2 - p.skeptic * 3}`}
        stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round"
        transform={`translate(0 ${-(magEye - 1) * 10})`}
      />
      {/* mouth */}
      {p.mouth === "o" && <ellipse cx={mouth[0]} cy={mouth[1]} rx={7} ry={9} fill="#4A160E" stroke={INK} strokeWidth={1.5} />}
      {p.mouth === "grin" && (
        <path d={`M ${mouth[0] - 17} ${mouth[1] - 5} Q ${mouth[0]} ${mouth[1] + 16} ${mouth[0] + 17} ${mouth[1] - 5} Z`} fill="#4A160E" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      )}
      {p.mouth === "smile" && (
        <path d={`M ${mouth[0] - 13} ${mouth[1] - 3} Q ${mouth[0]} ${mouth[1] + 9} ${mouth[0] + 13} ${mouth[1] - 3}`} stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      )}
      {p.mouth === "flat" && (
        <path d={`M ${mouth[0] - 10} ${mouth[1] + 1} L ${mouth[0] + 10} ${mouth[1] - 1}`} stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
      )}
      {/* the paper slip, always out of the mouth (owner rule); a message card in mode B, unrolls sideways when slipReach > 0 */}
      {p.slipText ? (
        <g transform={`rotate(${-p.tilt * 0.6} ${mouth[0]} ${slipTop})`}>
          <g transform={`translate(${mouth[0]} 0) scale(${Math.max(0.04, 1 - (p.slipFlip ?? 0))} 1) translate(${-mouth[0]} 0)`}>
            {/* readable on a phone: about 170x56 rig px; keep the gloves off it (text is never covered) */}
            <rect x={mouth[0] - 86} y={slipTop + 2} width={172} height={56} rx={4} fill="#FBF7EC" stroke={INK} strokeWidth={4} />
            <text x={mouth[0]} y={slipTop + 45} textAnchor="middle" fontFamily={HEAD} fontSize={p.slipText.length > 6 ? 38 : 44} fill={p.slipColor ?? INK} letterSpacing={0.5}>
              {p.slipText}
            </text>
          </g>
          <rect x={mouth[0] - 7} y={slipTop - 2} width={14} height={7} rx={2} fill="#F7F2E6" stroke="#CFC3A8" strokeWidth={1} />
        </g>
      ) : (p.slipReach ?? 0) > 1 ? (
        <g transform={`rotate(${(p.slipAngle ?? 0) - p.tilt} ${mouth[0]} ${slipTop})`}>
          <path
            d={`M ${mouth[0] - 6} ${slipTop - 2} L ${mouth[0] + 6 + p.slipReach!} ${slipTop - 6} L ${mouth[0] + 6 + p.slipReach!} ${slipTop + 11} L ${mouth[0] - 6} ${slipTop + 15} Z`}
            fill="#F7F2E6" stroke={INK} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke"
          />
          <ellipse cx={mouth[0] + 6 + p.slipReach!} cy={slipTop + 2.5} rx={5} ry={9.5} fill="#EDE4D0" stroke={INK} strokeWidth={3} />
        </g>
      ) : (
      <g transform={`rotate(5 ${mouth[0]} ${slipTop})`}>
        <rect x={mouth[0] - 8} y={slipTop} width={16} height={21} rx={1.5} fill="#F7F2E6" stroke="#CFC3A8" strokeWidth={1} />
        <line x1={mouth[0] - 8} y1={slipTop + 12} x2={mouth[0] + 8} y2={slipTop + 12} stroke="#E2D8C2" strokeWidth={1} />
      </g>
      )}
      {(p.curl ?? 0) > 0.02 && (
        <path
          d={`M ${mouth[0] + 8} ${mouth[1] - 2} q ${14 * p.curl!} ${-4 * p.curl!} ${18 * p.curl!} ${-16 * p.curl!} q ${3 * p.curl!} ${-10 * p.curl!} ${-7 * p.curl!} ${-9 * p.curl!}`}
          stroke="#B8670F" strokeWidth={9} fill="none" strokeLinecap="round"
        />
      )}
    </svg>
  );
};

const GloveImg: React.FC<{ at: [number, number]; kind: Glove; rotate: number; mirror: boolean; scale?: number }> = ({ at, kind, rotate, mirror, scale = 1 }) => (
  <Img
    src={staticFile(`${R}glove_${kind}.png`)}
    style={{
      position: "absolute",
      left: at[0] - 22,
      top: at[1] - 23,
      width: 44,
      height: 46,
      objectFit: "contain",
      transform: `rotate(${rotate}deg) scale(${mirror ? -scale : scale}, ${scale})`,
    }}
  />
);

// Draws Slipkin with his feet centred at (x, ground) inside the parent box.
export const SlipkinRig: React.FC<{ p: RigPose; x: number; ground: number; scale?: number; frame: number }> = ({
  p,
  x,
  ground,
  scale = 1,
  frame,
}) => {
  // Everything below is in rig space: origin at the ground point, y up = negative.
  const sx = 2 - p.squash, sy = p.squash;
  const hipY = -LEG - p.hop;
  const body: [number, number] = [0, hipY - (BH / 2) * sy];
  const toWorld = (lx: number, ly: number): [number, number] => {
    const [rx, ry] = rot(lx * sx, ly * sy, p.tilt);
    return [body[0] + rx, body[1] + ry];
  };
  const shL = toWorld(-BW * 0.38, BH * 0.08), shR = toWorld(BW * 0.39, BH * 0.06);
  const hipL = toWorld(-BW * 0.15, BH * 0.44), hipR = toWorld(BW * 0.13, BH * 0.44);
  const hand = (h: [number, number]): [number, number] => [body[0] + h[0], body[1] + h[1]];
  const lh = hand(p.lh), rh = hand(p.rh);
  const footY = 0;
  const fL: [number, number] = [-p.feet, footY - 2], fR: [number, number] = [p.feet, footY - 2];
  const lift = p.hop * 0.25; // feet tuck up a little in the air
  const shadowW = 92 * Math.max(0.45, 1 - p.hop / 70);
  const clover = toWorld(BW * 0.03, -BH * 0.47);
  const cloverRot = p.tilt + Math.sin(frame / 6) * 5 + p.clover;
  const W = 300, H = 300, OX = W / 2, OY = H - 20; // local canvas
  const S = (pt: [number, number]): [number, number] => [OX + pt[0], OY + pt[1]];
  const sneaker = (pt: [number, number], mirror: boolean) => (
    <Img
      src={staticFile(`${R}sneaker.png`)}
      style={{
        position: "absolute",
        left: S(pt)[0] - 25 + (mirror ? -6 : 6),
        top: S(pt)[1] - 26 - lift,
        width: 50,
        transform: `scaleX(${mirror ? -1 : 1})`,
      }}
    />
  );
  return (
    <div
      style={{
        position: "absolute",
        left: x - OX,
        top: ground - OY,
        width: W,
        height: H,
        transformOrigin: `${OX}px ${OY}px`,
        transform: `scale(${scale})`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: OX - shadowW / 2,
          top: OY - 7,
          width: shadowW,
          height: 14,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(40,20,0,0.35), rgba(40,20,0,0))",
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <Tube a={S(hipL)} b={S([fL[0] - 2, fL[1] - 14 - lift])} bend={-3} />
        <Tube a={S(hipR)} b={S([fR[0] + 2, fR[1] - 14 - lift])} bend={3} />
      </svg>
      {sneaker(fL, true)}
      {sneaker(fR, false)}
      <Img
        src={staticFile(`${R}clover.png`)}
        style={{
          position: "absolute",
          left: S(clover)[0] - 21,
          top: S(clover)[1] - 48,
          width: 42,
          transformOrigin: "50% 100%",
          transform: `rotate(${cloverRot}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: S(body)[0] - BW / 2,
          top: S(body)[1] - BH / 2,
          width: BW,
          height: BH,
          transform: `rotate(${p.tilt}deg) scale(${sx}, ${sy})`,
        }}
      >
        <Img src={staticFile(`${R}body.png`)} style={{ position: "absolute", left: 0, top: 0, width: BW, height: BH, filter: "drop-shadow(0 2px 2px rgba(60,30,0,0.35))" }} />
        {(p.cheek ?? 0) > 0.01 && (
          <div
            style={{
              position: "absolute",
              left: BW * 0.74 - 24,
              top: BH * 0.6 - 24,
              width: 48,
              height: 48,
              borderRadius: "50%",
              overflow: "hidden",
              transform: `scale(${1 + 0.85 * p.cheek!})`,
              boxShadow: `0 ${3 * p.cheek!}px ${5 * p.cheek!}px rgba(80,40,0,${0.35 * p.cheek!})`,
            }}
          >
            <Img src={staticFile(`${R}body.png`)} style={{ position: "absolute", left: -(BW * 0.74 - 24), top: -(BH * 0.6 - 24), width: BW, height: BH }} />
          </div>
        )}
        <Face p={p} />
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <Tube a={S(shL)} b={S(lh)} bend={8} />
        <Tube a={S(shR)} b={S(rh)} bend={-8} />
      </svg>
      {p.magnifier > 0.02 && (
        <Img
          src={staticFile(`${R}magnifier.png`)}
          style={{
            position: "absolute",
            // anchor the handle end (bottom-right of the sprite) in the right glove
            left: S(rh)[0] - 58,
            top: S(rh)[1] - 60,
            width: 62,
            transformOrigin: "94% 97%",
            transform: `rotate(${p.magAngle}deg) scale(${interpolate(p.magnifier, [0, 1], [0.2, 1])})`,
            opacity: Math.min(1, p.magnifier * 2),
          }}
        />
      )}
      {p.stick && (() => {
        const at = p.stick.hand === "l" ? S(lh) : p.stick.hand === "r" ? S(rh) : [(S(lh)[0] + S(rh)[0]) / 2, (S(lh)[1] + S(rh)[1]) / 2];
        return (
        <Img
          src={staticFile(p.stick.src)}
          style={{
            position: "absolute",
            left: at[0] - p.stick.w / 2,
            top: at[1] - 10,
            width: p.stick.w,
            height: p.stick.len,
            transformOrigin: `50% 10px`,
            transform: `rotate(${-p.stick.angle}deg)`,
            filter: "drop-shadow(1.5px 0 0 #6b4320) drop-shadow(-1.5px 0 0 #6b4320)",
          }}
        />
        );
      })()}
      <GloveImg at={S(lh)} kind={p.lg} rotate={p.lgr} mirror />
      <GloveImg at={S(rh)} kind={p.rg} rotate={p.rgr} mirror={false} scale={p.rgs ?? 1} />
    </div>
  );
};

export const BASE_POSE: RigPose = {
  hop: 0,
  tilt: 0,
  squash: 1,
  lh: [-74, 8],
  rh: [74, 8],
  lg: "open",
  rg: "open",
  lgr: 0,
  rgr: 0,
  feet: 22,
  look: [0, 0],
  lid: 0,
  happy: false,
  brow: 0,
  skeptic: 0,
  mouth: "smile",
  eyeScale: 1,
  magnifier: 0,
  magAngle: 0,
  clover: 0,
};
