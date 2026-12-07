// Review sheet for GoodSeed ep 2 library candidates: shepherd, onlooker, lamb, carry pose.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, drawPerson, drawLamb, drawCarry, drawWolf, drawButterfly, drawGoat, drawCamel, drawHeron, drawOwl, SHEPHERD, ONLOOKER, LAMB_W } from "../kit";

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
// round 2 (2026-12-03): flock types, wolf, butterfly, lantern
export const cells2: Cell[] = [
  ...["hero white", "cream", "grey", "brown", "black sheep", "ram", "spotted face"].map((n, k) => [n, LAMB_W, (p: Pen) => { p.g.translate(0, 400); drawLamb(p, { kind: k, mood: "calm", look: k % 2 ? 0.3 : -0.2 }); }] as Cell),
  ["wolf: sneaking (day)", 600, (p) => { p.g.translate(0, 520); p.g.scale(0.85, 0.85); drawWolf(p, { crouch: 0.8, step: 0.2 }); }],
  ["wolf: eyes at night", 600, (p) => { p.g.translate(0, 520); p.g.scale(0.85, 0.85); drawWolf(p, { crouch: 0.2, eyes: 1 }); }],
  ["butterfly (blue, glowing in the film)", 600, (p) => { p.g.translate(50, 250); p.g.scale(2.5, 2.5); drawButterfly(p, { flap: 0.15, hue: 0 }); }],
  ["shepherd: lantern", 600, (p) => drawPerson(p, SHEPHERD, { expr: "sad", facing: 1, armR: { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" }, armL: { e: [-0.3, 0.3], h: [-0.45, 0.25], front: true, prop: "lantern" } })],
];
// round 3 (2026-12-04): new animals from the script
export const cells3: Cell[] = [
  ["goat (brown): standing", 600, (p) => { p.g.translate(0, 520); drawGoat(p, { kind: 0 }); }],
  ["goat (white): leaping", 600, (p) => { p.g.translate(0, 520); drawGoat(p, { kind: 1, leap: 1, step: 0.25 }); }],
  ["camel on the dune", 600, (p) => { p.g.translate(0, 380); p.g.scale(0.66, 0.66); drawCamel(p, { step: 0.1, head: 0.3 }); }],
  ["heron: standing", 600, (p) => { p.g.translate(0, 280); drawHeron(p, {}); }],
  ["heron: taking off", 600, (p) => { p.g.translate(0, 280); drawHeron(p, { fly: 1, flap: 1 }); }],
  ["wolf: stalking", 600, (p) => { p.g.translate(0, 520); p.g.scale(0.85, 0.85); drawWolf(p, { crouch: 0.5, step: 0.2, eyes: 1, snarl: 0.4 }); }],
  ["wolf: snarl, ready to spring", 600, (p) => { p.g.translate(0, 520); p.g.scale(0.85, 0.85); drawWolf(p, { crouch: 1, eyes: 1, snarl: 1 }); }],
  ["wolf: lunge", 600, (p) => { p.g.translate(0, 520); p.g.scale(0.85, 0.85); drawWolf(p, { lunge: 1, eyes: 1, snarl: 1 }); }],
  ["wolf: flinch from the light", 600, (p) => { p.g.translate(0, 520); p.g.scale(0.85, 0.85); drawWolf(p, { crouch: 0.6, flinch: 1, snarl: 0.6 }); }],
  ["owl", 600, (p) => { p.g.translate(50, 420); drawOwl(p, {}); }],
  ["owl: gliding", 600, (p) => { p.g.translate(50, 420); drawOwl(p, { fly: 1, flap: 0.5 }); }],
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
export const LostSheepCast2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f4efe4", flexDirection: "row", flexWrap: "wrap", padding: 10 }}>
    {cells2.map((c, i) => <Box key={i} c={c} />)}
  </AbsoluteFill>
);
export const LostSheepCast3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f4efe4", flexDirection: "row", flexWrap: "wrap", padding: 10 }}>
    {cells3.map((c, i) => <Box key={i} c={c} />)}
  </AbsoluteFill>
);
