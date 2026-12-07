// LuckyPick board kit: the fixed 3x3 board every LuckyPick Short shares.
// Layout rules live in studio/channels/luckypick/director-notes.md.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadLilitaOne, loadNunito } from "../../../lib/localFonts";

export const W = 1080;
export const H = 1920;
export const BOARD_BOTTOM = 1130; // board ends here; the reaction panel fills the rest
export const CELL = 290; // cell width
export const CELL_H = 282; // cell height
// Centred grid (owner, 2026-12-06): column and row centres.
export const COLS = [226, 540, 854];
export const ROWS = [383, 680, 977];
// Hand-arranged feel: small per-cell offsets (ChatGPT round 7 table; sums to zero).
export const JITTER: { dx: number; dy: number; s: number; r: number }[] = [
  { dx: -3, dy: -2, s: 1.0, r: -1.6 },
  { dx: 2, dy: 3, s: 0.97, r: 1.1 },
  { dx: 3, dy: 1, s: 1.02, r: -0.7 },
  { dx: 1, dy: 2, s: 1.02, r: 0.7 },
  { dx: -1, dy: -1, s: 1.0, r: -1.1 },
  { dx: -2, dy: -3, s: 0.98, r: 1.8 },
  { dx: -1, dy: -1, s: 0.97, r: -1.7 },
  { dx: 1, dy: 2, s: 1.01, r: 1.3 },
  { dx: 0, dy: -1, s: 1.0, r: -0.4 },
];

export const HEAD = loadLilitaOne().fontFamily;
export const BODY = loadNunito(["900"]).fontFamily;

export const C = {
  teal: "#13545B",
  tealDeep: "#07383E",
  seaGlass: "#64BDB9",
  ivory: "#FFF1D6",
  ink: "#2A1A0E",
  gold: "#FFC83D",
  cell: "#FFF6E6",
};

// Ivory letters with a dark-brown outline, the logo's lettering style.
export const outlined = (px: number): React.CSSProperties => ({
  color: C.ivory,
  WebkitTextStroke: `${Math.round(px * 0.09)}px ${C.ink}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${Math.round(px * 0.06)}px 0 ${C.ink}`,
});

// Per-Short layout (owner, 2026-12-06): each Short authors small differences (split height, row
// spacing, per-cell offsets) so boards are not pixel-identical. Defaults are Short 1's values.
export type Layout = {
  boardBottom: number;
  cols: number[];
  rows: number[];
  cellH: number;
  jitter: typeof JITTER;
};
export const DEFAULT_LAYOUT: Layout = { boardBottom: BOARD_BOTTOM, cols: COLS, rows: ROWS, cellH: CELL_H, jitter: JITTER };

// Cell index 0..8 in reading order; digit labels "0/1", "2" ... "9".
export const cellCenter = (i: number, L: Layout = DEFAULT_LAYOUT) => ({
  x: L.cols[i % 3] + L.jitter[i].dx,
  y: L.rows[Math.floor(i / 3)] + L.jitter[i].dy,
});
export const cellXY = (i: number, L: Layout = DEFAULT_LAYOUT) => {
  const c = cellCenter(i, L);
  return { x: c.x - CELL / 2, y: c.y - L.cellH / 2 };
};
export const DIGITS = ["0/1", "2", "3", "4", "5", "6", "7", "8", "9"];

export const BoardBackground: React.FC<{ height?: number }> = ({ height = BOARD_BOTTOM }) => (
  <AbsoluteFill
    style={{
      height,
      background: `radial-gradient(ellipse 80% 70% at 50% 40%, ${C.teal}, ${C.tealDeep})`,
    }}
  />
);

export const HANDLE = "@LuckyPickMemes";

// YouTube play mark, drawn (no emoji): red rounded rectangle with a white triangle.
const YouTubeMark: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 1.42} height={h} viewBox="0 0 142 100" style={{ display: "block" }}>
    <rect x="0" y="0" width="142" height="100" rx="28" fill="#FF0033" />
    <path d="M57 29 L57 71 L94 50 Z" fill="#FFFFFF" />
  </svg>
);

// Profile-style channel header (like a post header): avatar, name, YouTube mark and handle.
export const ChannelBadge: React.FC = () => (
  <div style={{ position: "absolute", top: 14, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
    <Img
      src={staticFile("luckypick/brand/avatar.png")}
      style={{ width: 86, height: 86, borderRadius: 43, border: `4px solid ${C.ivory}`, boxShadow: `0 4px 0 ${C.ink}88` }}
    />
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
      <span style={{ fontFamily: HEAD, fontSize: 42, lineHeight: "46px", ...outlined(42) }}>LuckyPick Memes</span>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <YouTubeMark h={26} />
        <span style={{ fontFamily: BODY, fontWeight: 900, fontSize: 28, lineHeight: "30px", color: C.seaGlass, letterSpacing: 0.3 }}>{HANDLE}</span>
      </div>
    </div>
  </div>
);

// Faint handle over the meme panel, against re-uploads (like CerealMemes' over-meme mark).
export const MemeWatermark: React.FC<{ top: number; left?: number }> = ({ top, left }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: left ?? 0,
      width: left === undefined ? W : undefined,
      textAlign: left === undefined ? "center" : "left",
      fontFamily: HEAD,
      fontSize: 64,
      color: "rgba(255,255,255,0.22)",
      WebkitTextStroke: "2px rgba(0,0,0,0.12)",
      letterSpacing: 2,
      zIndex: 8,
      pointerEvents: "none",
    }}
  >
    {HANDLE}
  </div>
);

export const Masthead: React.FC<{ rule: [string, string] }> = ({ rule }) => (
  <>
    <ChannelBadge />
    <div
      style={{
        position: "absolute",
        top: 116,
        width: W,
        textAlign: "center",
        fontFamily: HEAD,
        fontSize: 54,
        lineHeight: "58px",
        ...outlined(54),
      }}
    >
      {rule[0]}
      <br />
      <span style={{ color: C.gold }}>{rule[1]}</span>
    </div>
  </>
);

// squash: 0..1 vertical squeeze for the 0/1 flip (1 = flat).
export const DigitTab: React.FC<{ digit: string; squash?: number }> = ({ digit, squash = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: 10,
      top: 10,
      minWidth: 64,
      height: 64,
      padding: "0 12px",
      borderRadius: 32,
      background: C.tealDeep,
      border: `4px solid ${C.seaGlass}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontSize: 44,
      color: C.ivory,
      boxSizing: "border-box",
      zIndex: 3,
    }}
  >
    <span style={{ display: "inline-block", transform: `scaleY(${1 - squash * 0.7})`, filter: squash > 0.3 ? "blur(1px)" : undefined }}>
      {digit}
    </span>
  </div>
);

export const CellFrame: React.FC<{
  i: number;
  label: string;
  bg?: string;
  outline?: number; // 0..1 gold outline flash
  rim?: number; // 0..1 warm-gold inner keyline
  digit?: string; // overrides the default tab text (the 0/1 flip)
  squash?: number;
  dy?: number; // local recoil
  layout?: Layout;
  labelBg?: string; // optional plate behind the label, for items that turn under it
  children?: React.ReactNode;
}> = ({ i, label, bg = C.cell, outline = 0, rim = 0, digit, squash = 0, dy = 0, layout = DEFAULT_LAYOUT, labelBg, children }) => {
  const { x, y } = cellXY(i, layout);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + dy,
        width: CELL,
        height: layout.cellH,
        borderRadius: 28,
        background: bg,
        boxShadow: `0 6px 0 ${C.ink}55, 0 0 0 ${outline * 10}px rgba(255,200,61,${outline}), inset 0 0 0 4px rgba(255,176,32,${rim})`,
        overflow: "visible",
      }}
    >
      {children}
      <DigitTab digit={digit ?? DIGITS[i]} squash={squash} />
      <div
        style={{
          position: "absolute",
          bottom: 12,
          width: CELL,
          textAlign: "center",
          fontFamily: BODY,
          fontWeight: 900,
          fontSize: 34,
          color: C.ink,
          zIndex: 5,
        }}
      >
        {labelBg ? <span style={{ background: labelBg, borderRadius: 16, padding: "0 14px" }}>{label}</span> : label}
      </div>
    </div>
  );
};

// A food item centered in its cell. scale 1 = about two-thirds of the cell.
export const Item: React.FC<{ src: string; scale?: number; rotate?: number; dy?: number; outline?: number }> = ({
  src,
  scale = 1,
  rotate = 0,
  dy = 0,
  outline = 0, // px of dark-brown edge (before scale), keeps tiny items visible on cream
}) => (
  <Img
    src={staticFile(src)}
    style={{
      position: "absolute",
      left: (CELL - 230) / 2,
      top: (CELL - 230) / 2 - 18 + dy,
      width: 230,
      height: 230,
      objectFit: "contain",
      transform: `scale(${scale}) rotate(${rotate}deg)`,
      filter: outline
        ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => `drop-shadow(${a * outline}px ${b * outline}px 0 #79431F)`).join(" ")
        : undefined,
      zIndex: 2,
    }}
  />
);

// Cell 5: Slipkin's bonus cell with slowly turning gold rays.
export const BonusRays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 28, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: -CELL / 2,
          top: -CELL_H / 2,
          width: CELL * 2,
          height: CELL * 2,
          background: `repeating-conic-gradient(#FFE08A 0deg 12deg, ${C.gold} 12deg 24deg)`,
          transform: `rotate(${f * 0.8}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.75), rgba(255,255,255,0) 60%)",
        }}
      />
    </div>
  );
};

// Bold meme caption: white fill, black outline.
export const MemeCaption: React.FC<{
  text: string;
  top: number;
  cx?: number; // horizontal centre
  size?: number;
  scale?: number;
  opacity?: number;
}> = ({ text, top, cx = W / 2, size = 84, scale = 1, opacity = 1 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: cx - W / 2,
      width: W,
      textAlign: "center",
      fontFamily: HEAD,
      fontSize: size,
      color: "white",
      WebkitTextStroke: `${Math.round(size * 0.17)}px #17120F`,
      paintOrder: "stroke fill",
      transform: `scale(${scale})`,
      opacity,
      zIndex: 10,
    }}
  >
    {text}
  </div>
);

// Small maker's mark on the reaction panel.
export const MakerMark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: BOARD_BOTTOM + 128,
      right: 36,
      display: "flex",
      alignItems: "center",
      gap: 10,
      opacity: 0.8,
      zIndex: 10,
    }}
  >
    <Img src={staticFile("luckypick/brand/avatar.png")} style={{ width: 54, height: 54, borderRadius: 27 }} />
    <span style={{ fontFamily: HEAD, fontSize: 30, ...outlined(30) }}>@LuckyPickMemes</span>
  </div>
);

// Dark caption bar between the board and the reaction panel ("ME WITH 7:").
export const CaptionBar: React.FC<{ text: string; top: number; height: number; size?: number }> = ({ text, top, height, size = 60 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      width: W,
      height,
      background: "rgba(23,18,15,0.84)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontSize: size,
      color: "white",
      WebkitTextStroke: "6px #17120F",
      paintOrder: "stroke fill",
      zIndex: 10,
    }}
  >
    {text}
  </div>
);
