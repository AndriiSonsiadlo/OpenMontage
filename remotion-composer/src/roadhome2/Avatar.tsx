// GoodSeed channel avatar options, drawn in the cartoon-short-kit ink style (flat fills, thick dark outlines).
// Rendered as stills: <Composition id="GoodSeedAvatar" ... defaultProps={{ variant: "sprout" }} />
import React from "react";
import { AbsoluteFill } from "remotion";

const INK = "#2a1a10";
const SW = 9; // outline width in a 400 x 400 viewBox

const Leaves: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M0 0 C0 -30 0 -52 0 -78" stroke={INK} strokeWidth={SW + 8} fill="none" />
    <path d="M0 0 C0 -30 0 -52 0 -78" stroke="#7fbf4a" strokeWidth={SW} fill="none" />
    <path d="M0 -60 C-22 -60 -58 -72 -70 -118 C-30 -120 -6 -98 0 -60 Z" fill="#9ad15c" stroke={INK} strokeWidth={SW} />
    <path d="M-8 -68 C-26 -78 -44 -92 -56 -110" stroke="#c9ec8e" strokeWidth={5} fill="none" />
    <path d="M0 -76 C6 -120 40 -146 92 -146 C86 -98 48 -72 0 -76 Z" fill="#7fbf4a" stroke={INK} strokeWidth={SW} />
    <path d="M10 -86 C30 -104 54 -120 78 -132" stroke="#b6e07a" strokeWidth={5} fill="none" />
  </g>
);

const Sun: React.FC<{ cx: number; cy: number; r: number }> = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r * 1.35} fill="#ffd27a" opacity={0.35} />
    <circle cx={cx} cy={cy} r={r} fill="#ffc35a" stroke={INK} strokeWidth={SW - 2} />
  </g>
);

const BG: React.FC<{ id: string; top: string; bot: string }> = ({ id, top, bot }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bot} />
      </linearGradient>
    </defs>
    <rect width="400" height="400" fill={`url(#${id})`} />
  </>
);

// A: a sprout rising from a heart-shaped mound of soil in front of a low sun
const Sprout = () => (
  <svg viewBox="0 0 400 400" width="100%" height="100%">
    <BG id="ga" top="#ffb36b" bot="#f7d9a0" />
    <Sun cx={200} cy={190} r={92} />
    <path d="M-10 300 C80 270 320 270 410 300 L410 410 L-10 410 Z" fill="#6f9a3c" stroke={INK} strokeWidth={SW} />
    <path d="M200 330 C150 300 118 262 146 238 C166 222 190 232 200 250 C210 232 234 222 254 238 C282 262 250 300 200 330 Z" fill="#7a4a2a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M160 248 C170 240 182 242 188 250" stroke="#a4683e" strokeWidth={6} fill="none" strokeLinecap="round" />
    <Leaves x={200} y={252} s={1.05} />
  </svg>
);

// B: an open book; the sprout grows out of its pages, light spilling up
const Book = () => (
  <svg viewBox="0 0 400 400" width="100%" height="100%">
    <BG id="gb" top="#2f3a5e" bot="#7a5a7a" />
    <circle cx={200} cy={200} r={150} fill="#ffcf7a" opacity={0.22} />
    <circle cx={200} cy={210} r={105} fill="#ffd98f" opacity={0.3} />
    {[...Array(9)].map((_, i) => { const a = (-150 + i * 15) * (Math.PI / 180); return <path key={i} d={`M200 250 L${200 + Math.cos(a) * 190} ${250 + Math.sin(a) * 190}`} stroke="#ffe2a0" strokeWidth={6} opacity={0.35} />; })}
    <path d="M200 270 C160 250 100 248 58 262 L58 334 C100 320 160 322 200 344 Z" fill="#fff4dc" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M200 270 C240 250 300 248 342 262 L342 334 C300 320 240 322 200 344 Z" fill="#fbe9c6" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M58 334 C100 320 160 322 200 344 C240 322 300 320 342 334 L342 350 C300 338 240 342 200 362 C160 342 100 338 58 350 Z" fill="#8a3a2a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${84} ${282 + i * 14} C${120} ${274 + i * 14} ${160} ${276 + i * 14} ${182} ${286 + i * 14}`} stroke="#c9b48a" strokeWidth={4} fill="none" />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M${218} ${286 + i * 14} C${240} ${276 + i * 14} ${280} ${274 + i * 14} ${316} ${282 + i * 14}`} stroke="#c9b48a" strokeWidth={4} fill="none" />)}
    <Leaves x={200} y={276} s={1.0} />
  </svg>
);

// C: a road winding up to a small house with a lit window; the sprout in the foreground
const Road = () => (
  <svg viewBox="0 0 400 400" width="100%" height="100%">
    <BG id="gc" top="#f59b6a" bot="#ffd9a0" />
    <Sun cx={268} cy={150} r={54} />
    <path d="M-10 214 C90 190 300 192 410 214 L410 410 L-10 410 Z" fill="#86a44a" stroke={INK} strokeWidth={SW} />
    <path d="M150 214 L174 214 C176 260 230 300 330 410 L150 410 C140 330 172 270 150 214 Z" fill="#d9a066" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={128} y={160} width={66} height={52} fill="#e8c9a0" stroke={INK} strokeWidth={SW - 2} />
    <path d="M118 166 L161 128 L204 166 Z" fill="#c4573b" stroke={INK} strokeWidth={SW - 2} strokeLinejoin="round" />
    <rect x={150} y={176} width={22} height={20} fill="#ffcf5a" stroke={INK} strokeWidth={5} />
    <circle cx={161} cy={186} r={22} fill="#ffcf5a" opacity={0.35} />
    <Leaves x={92} y={350} s={0.95} />
  </svg>
);

export const AVATARS = { sprout: Sprout, book: Book, road: Road } as const;
export const GoodSeedAvatar: React.FC<{ variant: keyof typeof AVATARS; circlePreview?: boolean }> = ({ variant, circlePreview }) => {
  const V = AVATARS[variant] || Sprout;
  return (
    <AbsoluteFill style={{ background: circlePreview ? "#0f0f0f" : "transparent" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: circlePreview ? "50%" : 0, overflow: "hidden" }}>
        <V />
      </div>
    </AbsoluteFill>
  );
};
