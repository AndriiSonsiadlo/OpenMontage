// Flat photoreal items (pizza slices, cookies, crackers) on a tilted 3D turntable: a top-down
// cutout lies on the counter and turns in its own plane around the centroid of its alpha mask,
// so anything parented to the pivot (a hat, a strand) stays put while the item turns.
import React from "react";
import { Img, staticFile } from "remotion";

export type FlatItem = {
  src: string; // transparent top-down cutout (staticFile path)
  x: number; // pivot on the page, px
  y: number;
  w: number; // drawn width, px
  aspect: number; // h / w of the cutout
  cx: number; // alpha centroid, 0..1 of the cutout width
  cy: number; // alpha centroid, 0..1 of the cutout height
  angle: number; // in-plane turn, deg
  tiltX?: number; // how far the counter leans away from the camera, deg
};

export const FlatSpin: React.FC<{ it: FlatItem; z?: number }> = ({ it, z = 2 }) => {
  const h = it.w * it.aspect;
  return (
    <div style={{ position: "absolute", left: it.x, top: it.y, width: 0, height: 0, zIndex: z, filter: "drop-shadow(0 7px 5px rgba(60,30,5,0.38))" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `perspective(1100px) rotateX(${it.tiltX ?? 38}deg)` }}>
        <Img
          src={staticFile(it.src)}
          style={{
            position: "absolute",
            left: -it.cx * it.w,
            top: -it.cy * h,
            width: it.w,
            height: h,
            transformOrigin: `${it.cx * 100}% ${it.cy * 100}%`,
            transform: `rotate(${it.angle}deg)`,
          }}
        />
      </div>
    </div>
  );
};
