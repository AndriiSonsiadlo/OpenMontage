// @ts-nocheck
// GoodSeed ep 2: the shepherd carrying the lamb across his shoulders (the turn of The Lost Sheep).
// Design 600 x 1000, soles at 975, like drawPerson. The lamb lies across the neck, its legs held in
// front by both hands, so the arms never cross the face and no limb is hidden behind the head.
import { Pen } from "./toon";
import { drawPerson, Look } from "./cast";
import { drawLamb } from "./animals";

export let HOOVES: number[][] = [[118, 440], [482, 440]];
export const drawCarry = (p: Pen, L: Look, o: { expr?: string; lambMood?: string; mode?: "stand" | "walk"; phase?: number; blink?: number; lambBlink?: number; dirty?: number; lantern?: boolean } = {}) => {
  const g = p.g;
  // 1. the lamb first, BEHIND the shepherd: lying across both shoulders, wider than his head,
  //    its head out to screen right at shoulder height so both faces stay clear.
  g.save();
  g.translate(300, 352); g.scale(1.08, 1.0); g.translate(-300, -320);
  drawLamb(p, { mood: o.lambMood ?? "joy", lie: 1, look: 0.1, dirty: o.dirty ?? 0.4, blink: o.lambBlink ?? 0 });
  g.restore();
  // 2. the shepherd on top; both hands come up in front of the shoulders to hold the lamb's legs
  drawPerson(p, L, {
    expr: o.expr ?? "joy", mode: o.mode ?? "stand", phase: o.phase ?? 0, blink: o.blink ?? 0,
    armL: { e: [-0.5, 0.45], h: [-0.52, 0.02], front: true },
    armR: { e: [0.5, 0.45], h: [0.52, 0.02], front: true, prop: o.lantern ? "lantern" : undefined },
  });
  // 3. the lamb's front and back hooves, gathered in his hands
  // a stretch of lamb leg above each cupped hand and the hoof peeking below it, so the grip reads
  for (const [x, y] of HOOVES) { p.stroke([[x + 4, y - 95], [x, y - 22]], 22, "#4a3a34"); p.stroke([[x, y + 18], [x - 2, y + 34]], 22, "#4a3a34"); p.dot(x - 2, y + 40, 13, "#2e2420"); }
};
