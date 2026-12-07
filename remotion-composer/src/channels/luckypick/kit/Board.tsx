// LuckyPick board kit: the fixed 3x3 board every LuckyPick Short shares.
// Layout rules live in studio/channels/luckypick/director-notes.md.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { loadLilitaOne, loadNunito } from "../../../lib/localFonts";

export const W = 1080;
export const H = 1920;
// Rules v2 (owner, 2026-12-07; director-notes "Board"): symmetric grid, every gap equal, safe top.
// A Short may change only the whole grid (gutter, cell size, top) through gridLayout(), never single cells.
export type GridSpec = { gutter?: number; cellW?: number; cellH?: number; top?: number; seamGap?: number };
export const gridGeometry = ({ gutter = 24, cellW = 300, cellH = 270, top = 306, seamGap = 26 }: GridSpec = {}) => {
  const margin = (1080 - 3 * cellW - 2 * gutter) / 2;
  const cols = [0, 1, 2].map((c) => margin + cellW / 2 + c * (cellW + gutter));
  const rows = [0, 1, 2].map((r) => top + cellH / 2 + r * (cellH + gutter));
  const gridBottom = top + 3 * cellH + 2 * gutter;
  return { cols, rows, cellW, cellH, gutter, margin, gridBottom, boardBottom: gridBottom + seamGap };
};
const G0 = gridGeometry();
export const BOARD_BOTTOM = G0.boardBottom; // the seam: board above, meme below
export const CELL = G0.cellW; // cell width
export const CELL_H = G0.cellH; // cell height
export const COLS = G0.cols;
export const ROWS = G0.rows;
// Kept for old episodes; must stay all zero (owner 2026-12-07: no per-cell offsets, sizes or angles).
const ZERO = { dx: 0, dy: 0, s: 1, r: 0 };
export const JITTER: { dx: number; dy: number; s: number; r: number }[] = Array.from({ length: 12 }, () => ZERO);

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

// Per-Short layout: build it with gridLayout(); jitter stays all zero.
export type Layout = {
  boardBottom: number;
  cols: number[];
  rows: number[];
  cellH: number;
  jitter: typeof JITTER;
  cellW?: number; // defaults to CELL
};
export const gridLayout = (spec: GridSpec = {}): Layout => {
  const g = gridGeometry(spec);
  return { boardBottom: g.boardBottom, cols: g.cols, rows: g.rows, cellH: g.cellH, cellW: g.cellW, jitter: JITTER };
};
export const DEFAULT_LAYOUT: Layout = gridLayout();

// Cell index 0..8 in reading order; digit labels "0/1", "2" ... "9".
export const cellCenter = (i: number, L: Layout = DEFAULT_LAYOUT) => ({
  x: L.cols[i % 3] + L.jitter[i].dx,
  y: L.rows[Math.floor(i / 3)] + L.jitter[i].dy,
});
export const cellXY = (i: number, L: Layout = DEFAULT_LAYOUT) => {
  const c = cellCenter(i, L);
  return { x: c.x - (L.cellW ?? CELL) / 2, y: c.y - L.cellH / 2 };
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
  <div style={{ position: "absolute", top: 98, width: W, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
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
export const MemeWatermark: React.FC<{ top: number; left?: number; size?: number }> = ({ top, left, size = 64 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: left ?? 0,
      width: left === undefined ? W : undefined,
      textAlign: left === undefined ? "center" : "left",
      fontFamily: HEAD,
      fontSize: size,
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

// Width of a text run in px (fonts are loaded before any frame renders).
let measureCtx: CanvasRenderingContext2D | null = null;
export const textWidth = (text: string, font: string) => {
  if (typeof document === "undefined") return text.length * 0.6 * parseFloat(font.split("px")[0].split(" ").pop()!);
  measureCtx ??= document.createElement("canvas").getContext("2d")!;
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
};
// Largest size from max down to min (step 1) at which text fits maxW; min if nothing fits.
export const fitSize = (text: string, family: string, weight: number | string, maxW: number, max: number, min: number) => {
  for (let px = max; px > min; px--) if (textWidth(text, `${weight} ${px}px ${family}`) <= maxW) return px;
  return min;
};

// Rule line (owner 2026-12-07): short, with "=", one line at y=214-284, fitted to the width.
// The part from "=" on is gold.
export const Masthead: React.FC<{ rule: string | [string, string]; top?: number }> = ({ rule, top = 212 }) => {
  if (Array.isArray(rule)) rule = rule.join(" "); // old two-line rules become one fitted line
  const px = fitSize(rule, HEAD, 400, W - 2 * 48, 62, 40);
  const eq = rule.indexOf("=");
  return (
    <>
      <ChannelBadge />
      <div style={{ position: "absolute", top: top + (72 - px * 1.1) / 2, width: W, textAlign: "center", fontFamily: HEAD, fontSize: px, lineHeight: `${Math.round(px * 1.1)}px`, whiteSpace: "nowrap", ...outlined(px) }}>
        {eq < 0 ? rule : rule.slice(0, eq)}
        {eq >= 0 && <span style={{ color: C.gold }}>{rule.slice(eq)}</span>}
      </div>
    </>
  );
};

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

// Label that never leaves its cell (owner 2026-12-07): 12 px clearance each side; max size down to 28 px
// on one line, then two balanced lines, then down to 24 px.
const fitLabel = (label: string, maxW: number, max: number) => {
  const font = (px: number) => `900 ${px}px ${BODY}`;
  const one = fitSize(label, BODY, 900, maxW, max, 27);
  if (one > 27 || !label.includes(" ")) return { px: one > 27 ? one : fitSize(label, BODY, 900, maxW, 27, 18), lines: [label] };
  const words = label.split(" ");
  let best: string[] = [label], bestW = Infinity;
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(" "), b = words.slice(k).join(" ");
    const w = Math.max(textWidth(a, font(max)), textWidth(b, font(max)));
    if (w < bestW) (bestW = w), (best = [a, b]);
  }
  const px = Math.min(...best.map((t) => fitSize(t, BODY, 900, maxW, Math.min(max, 30), 22)));
  return { px, lines: best };
};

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
  labelDx?: number; // nudge the label sideways (it still stays inside the cell)
  labelBg?: string; // optional plate behind the label, for items that turn under it
  labelSize?: number; // max label size (auto-fitted down from here)
  children?: React.ReactNode;
}> = ({ i, label, bg = C.cell, outline = 0, rim = 0, digit, squash = 0, dy = 0, layout = DEFAULT_LAYOUT, labelDx = 0, labelBg, labelSize = 34, children }) => {
  const { x, y } = cellXY(i, layout);
  const cw = layout.cellW ?? CELL;
  const pad = 12 + Math.abs(labelDx) + (labelBg ? 14 : 0);
  const fit = fitLabel(label, cw - 2 * pad, labelSize);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + dy,
        width: cw,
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
          bottom: fit.lines.length > 1 ? 8 : 12,
          left: labelDx,
          width: cw,
          textAlign: "center",
          fontFamily: BODY,
          fontWeight: 900,
          fontSize: fit.px,
          lineHeight: `${Math.round(fit.px * 1.08)}px`,
          color: C.ink,
          whiteSpace: "nowrap",
          zIndex: 3, // owner 2026-12-07: text stays on a back layer; Slipkin and moving props (layer 4+) pass over it
        }}
      >
        {fit.lines.map((t, k) => (
          <div key={k}>{labelBg ? <span style={{ background: labelBg, borderRadius: 16, padding: "0 14px" }}>{t}</span> : t}</div>
        ))}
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

// Seam caption (owner 2026-12-07): no bar, the caption sits on the seam between board and meme,
// centred on y, fitted to the width.
// Digit line on the seam (rules: default forms only, e.g. "PEOPLE WHO GOT 8:"). Per-Short look: font, size,
// digit colour and a small vertical nudge vary from Short to Short like a human editor's (director-notes, digit line).
export const SeamCaption: React.FC<{
  text: string;
  y?: number;
  size?: number;
  scale?: number;
  opacity?: number;
  font?: "lilita" | "nunito";
  digitColor?: string; // colours the digits and "OR"-separated digit groups (SpinMaze style); default all white
  dy?: number; // px, nudge within the seam band (-14..+14)
}> = ({ text, y = BOARD_BOTTOM, size = 70, scale = 1, opacity = 1, font = "lilita", digitColor, dy = 0 }) => {
  const family = font === "nunito" ? BODY : HEAD;
  const weight = font === "nunito" ? 900 : 400;
  const px = fitSize(text, family, weight, W - 2 * 60, size, 48);
  const parts = digitColor ? text.split(/(\d(?:\/\d)?)/) : [text];
  return (
    <div
      style={{
        position: "absolute",
        top: y - px * 0.42 + dy, // mostly on the meme, so the stroke clears the bottom-row labels
        width: W,
        textAlign: "center",
        fontFamily: family,
        fontWeight: weight,
        fontSize: px,
        lineHeight: `${Math.round(px * 1.2)}px`,
        color: "white",
        WebkitTextStroke: `${Math.round(px * 0.17)}px #17120F`,
        paintOrder: "stroke fill",
        whiteSpace: "nowrap",
        transform: `scale(${scale})`,
        opacity,
        zIndex: 12,
      }}
    >
      {parts.map((t, i) => (/^\d/.test(t) && digitColor ? <span key={i} style={{ color: digitColor }}>{t}</span> : <React.Fragment key={i}>{t}</React.Fragment>))}
    </div>
  );
};

// Slim dark caption bar between the board and the meme, for busy meme tops.
export const CaptionBar: React.FC<{ text: string; top?: number; height?: number; size?: number }> = ({ text, top = BOARD_BOTTOM, height = 72, size = 56 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      width: W,
      height,
      background: "rgba(23,18,15,0.88)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontSize: fitSize(text, HEAD, 400, W - 120, size, 40),
      color: "white",
      WebkitTextStroke: "6px #17120F",
      paintOrder: "stroke fill",
      whiteSpace: "nowrap",
      zIndex: 10,
    }}
  >
    {text}
  </div>
);
