// GoodSeed verse overlay (library package goodseed:element:verse-overlay@1).
// A scripture passage shown line by line, then its reference in amber caps,
// then the story's name in italics. "soft" style: a soft dark shadow, no box.
// Each episode passes its own lines, reference, title and timing.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadLoraItalic, loadNunito } from "../../../lib/localFonts";

const { fontFamily: NUNITO } = loadNunito(["900"]);
const { fontFamily: LORA } = loadLoraItalic(["400", "500"]);
export const GOODSEED_AMBER = "#FFB84D";

export type VerseOverlayProps = {
  lines: string[];
  reference: string;      // e.g. "LUKE 15:20 (KJV)"
  title?: string;         // e.g. "The Parable of the Prodigal Son"
  startSec: number;
  endSec: number;
  soft?: boolean;         // true = soft shadow (channel default); false = old boxed panel
};

export const VerseOverlay: React.FC<VerseOverlayProps> = ({ lines, reference, title, startSec, endSec, soft = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = startSec * fps;
  const t1 = endSec * fps;
  const per = 16;
  const inn = interpolate(frame, [t0 - 6, t0 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = interpolate(frame, [t1 - 14, t1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < t0 - 6 || frame > t1) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 250, opacity: Math.min(inn, out) }}>
      <div
        style={{
          textAlign: "center", fontFamily: LORA, fontStyle: "normal", fontWeight: 500, color: "#FFF8EC",
          ...(soft
            ? { background: "radial-gradient(ellipse 62% 58% at 50% 50%, rgba(18,8,4,0.66) 0%, rgba(18,8,4,0.42) 55%, rgba(18,8,4,0) 100%)", padding: "90px 80px 80px", width: 1080,
                textShadow: "0 2px 4px rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.7)" }
            : { background: "linear-gradient(180deg, rgba(24,12,6,0.72), rgba(24,12,6,0.6))", borderRadius: 44, padding: "46px 54px 40px", width: 940,
                boxShadow: "0 12px 60px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,200,120,0.28)", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }),
        }}
      >
        {lines.map((l, i) => {
          const o = interpolate(frame, [t0 + i * per, t0 + i * per + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ fontSize: 64, lineHeight: 1.34, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
              {l}
            </div>
          );
        })}
        <div
          style={{
            marginTop: 26, fontSize: 42, fontFamily: NUNITO, fontWeight: 900, letterSpacing: 3, color: GOODSEED_AMBER,
            opacity: interpolate(frame, [t0 + lines.length * per, t0 + lines.length * per + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {reference}
        </div>
        {title ? (
          <div
            style={{
              marginTop: 14, fontSize: 52, fontFamily: LORA, fontStyle: "italic", fontWeight: 600, color: "#FFFFFF",
              textShadow: "0 2px 4px rgba(30,12,2,0.9), 0 4px 22px rgba(30,12,2,0.9)",
              opacity: interpolate(frame, [t0 + lines.length * per + 8, t0 + lines.length * per + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            {title}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
