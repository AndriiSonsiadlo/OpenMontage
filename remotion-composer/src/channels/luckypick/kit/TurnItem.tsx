// A photoreal item sprite that turns back and forth on its spot (rotateY with perspective) for boards
// where the item art is an angled photo (paper boats seen from above) rather than a texture for 3D bars.
// The swing period must divide the Short's length so the loop seam is invisible.
import React from "react";
import { Img, staticFile } from "remotion";

export const swing = (frame: number, period: number, phase = 0, amp = 24) =>
  Math.sin(((frame + phase) / period) * Math.PI * 2) * amp;

export const TurnItem: React.FC<{
  src: string;
  x: number; // centre, in the parent's coordinates
  y: number;
  w: number; // sprite width px
  frame: number;
  period: number;
  phase?: number;
  amp?: number; // deg
  tilt?: number; // in-plane rotation, deg
  z?: number;
}> = ({ src, x, y, w, frame, period, phase = 0, amp = 24, tilt = 0, z = 2 }) => {
  const a = swing(frame, period, phase, amp);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, transform: `translateY(-50%) rotate(${tilt}deg)`, perspective: 700, zIndex: z }}>
      <div
        style={{
          position: "absolute",
          left: w * 0.12,
          right: w * 0.12,
          bottom: -4,
          height: 16,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(40,20,0,0.32), rgba(40,20,0,0))",
          transform: `scaleX(${Math.cos((a * Math.PI) / 180)})`,
        }}
      />
      <Img src={staticFile(src)} style={{ display: "block", width: w, transform: `rotateY(${a}deg)` }} />
    </div>
  );
};

// Rules v2 (owner 2026-12-07): a flat photo never fakes a 3D turn. It floats (+/-amp px) and wobbles
// (+/-wob deg) instead. The period must divide the Short's length so the loop seam is invisible.
export const FloatItem: React.FC<{
  src: string;
  x: number; // centre, in the parent's coordinates
  y: number;
  w: number;
  frame: number;
  period: number;
  phase?: number;
  amp?: number;
  wob?: number;
  z?: number;
}> = ({ src, x, y, w, frame, period, phase = 0, amp = 6, wob = 3, z = 2 }) => {
  const t = ((frame + phase) / period) * Math.PI * 2;
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y,
        width: w,
        transform: `translateY(calc(-50% + ${Math.sin(t) * amp}px)) rotate(${Math.sin(t + 1.3) * wob}deg)`,
        filter: `drop-shadow(0 ${6 - Math.sin(t) * 2}px 4px rgba(40,20,0,0.3))`,
        zIndex: z,
      }}
    />
  );
};
