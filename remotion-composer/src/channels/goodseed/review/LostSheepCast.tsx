// Review sheet for GoodSeed ep 2 library candidates: shepherd, onlooker, lamb, carry pose.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, drawPerson, drawLamb, drawCarry, SHEPHERD, ONLOOKER, LAMB_W } from "../kit";

type Cell = [string, number, (p: Pen) => void];
const cells: Cell[] = [
  ["shepherd: warm", 600, (p) => drawPerson(p, SHEPHERD, { expr: "warm", facing: 1, armR: { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" } })],
  ["shepherd: counting", 600, (p) => drawPerson(p, SHEPHERD, { expr: "squint", facing: -1, armR: { e: [0.4, 0.1], h: [0.5, -0.3], front: true } })],
  ["shepherd: worried", 600, (p) => drawPerson(p, SHEPHERD, { expr: "sad", facing: 1, armR: { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" } })],
  ["shepherd: walking", 600, (p) => drawPerson(p, SHEPHERD, { expr: "lost", facing: 1, mode: "walk", phase: 0.25 })],
  ["shepherd: hears it", 600, (p) => drawPerson(p, SHEPHERD, { expr: "hope", facing: -1 })],
  ["shepherd: back", 600, (p) => drawPerson(p, SHEPHERD, { back: true, mode: "walk", phase: 0.1 })],
  ["carry (the turn)", 600, (p) => drawCarry(p, SHEPHERD, { expr: "joy", lambMood: "joy" })],
  ["onlooker: asks", 600, (p) => drawPerson(p, ONLOOKER, { expr: "concern", facing: 1, look: 1, armR: { e: [0.3, 0.35], h: [0.5, 0.1], front: true } })],
  ["lamb: calm", LAMB_W, (p) => { p.g.translate(0, 400); drawLamb(p, { mood: "calm" }); }],
  ["lamb: lost (dusk)", LAMB_W, (p) => { p.g.translate(0, 400); drawLamb(p, { mood: "lost", look: -0.4, dirty: 0.6 }); }],
  ["lamb: bleat", LAMB_W, (p) => { p.g.translate(0, 400); drawLamb(p, { mood: "bleat", look: 0.5, dirty: 0.6 }); }],
  ["lamb: asleep", LAMB_W, (p) => { p.g.translate(0, 400); drawLamb(p, { mood: "sleep", lie: 1 }); }],
];
const Box: React.FC<{ c: Cell }> = ({ c: [label, w, draw] }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const g = ref.current!.getContext("2d")!; g.clearRect(0, 0, w, 1000); draw(new Pen(g)); }, [draw, w]);
  return (
    <div style={{ margin: 6, textAlign: "center", fontFamily: "sans-serif", fontSize: 22, color: "#333" }}>
      <canvas ref={ref} width={w} height={1000} style={{ width: 300, height: 500, background: "#dfe8d8", borderRadius: 8 }} />
      <div>{label}</div>
    </div>
  );
};
export const LostSheepCast: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", padding: 12 }}>
    {cells.map((c) => <Box key={c[0]} c={c} />)}
  </AbsoluteFill>
);
