import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen } from "../channels/goodseed/kit/toon";
import { drawPerson, drawHug, drawTogetherBack, DANIEL, DANIEL_WORN, FATHER, FRIEND_A, HUG_W } from "../channels/goodseed/kit/cast";

const cells: [string, (p: Pen) => void][] = [
  ["d-cocky", (p) => drawPerson(p, DANIEL, { expr: "cocky", facing: 1, armR: { e: [0.3, 0.2], h: [0.25, -0.2], front: true, prop: "envelope" } })],
  ["d-realize", (p) => drawPerson(p, DANIEL_WORN, { expr: "realize" })],
  ["d-cry", (p) => drawPerson(p, DANIEL_WORN, { expr: "cry", tears: 0.3, facing: -1 })],
  ["d-walk", (p) => drawPerson(p, DANIEL_WORN, { expr: "tired", facing: -1, mode: "walk", phase: 0.2 })],
  ["f-warm", (p) => drawPerson(p, FATHER, { expr: "warm", facing: 1 })],
  ["f-sad", (p) => drawPerson(p, FATHER, { expr: "sad", facing: 1, mode: "sit" })],
  ["f-run", (p) => drawPerson(p, FATHER, { expr: "runjoy", facing: 1, mode: "run", phase: 0.3, tilt: 8 })],
  ["f-joy", (p) => drawPerson(p, FATHER, { expr: "joy", tears: 0.5 })],
  ["friend", (p) => drawPerson(p, FRIEND_A, { expr: "laugh", armR: { e: [0.35, -0.2], h: [0.3, -0.6], prop: "glass" } })],
  ["d-back", (p) => drawPerson(p, DANIEL_WORN, { back: true, mode: "walk", phase: 0.1 })],
];
const Cell: React.FC<{ draw: (p: Pen) => void; w?: number }> = ({ draw, w = 600 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const g = ref.current!.getContext("2d")!; g.clearRect(0, 0, w, 1000); draw(new Pen(g)); }, [draw, w]);
  return <canvas ref={ref} width={w} height={1000} style={{ width: (w / 600) * 200, height: 333, background: "#d9e4ea", margin: 4 }} />;
};
export const CastTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", padding: 10 }}>
    {cells.map(([k, d]) => <Cell key={k} draw={d} />)}
    <Cell w={HUG_W} draw={(p) => drawHug(p, { danielExpr: "plead", fatherExpr: "joy", tears: 0.4 })} />
    <Cell w={HUG_W} draw={(p) => drawTogetherBack(p, { phase: 0.2 })} />
  </AbsoluteFill>
);
