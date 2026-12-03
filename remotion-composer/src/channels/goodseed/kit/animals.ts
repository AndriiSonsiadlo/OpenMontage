// @ts-nocheck
// Estate life for "The Road Home": farm animals and fire/light effects drawn with the Pen helpers (same ink + soft
// shading as the cast). Every function draws side-on, facing screen-right, standing on the bottom edge of its canvas.
import { Pen, INK, mul, mix, shade, rrect, ellPts, rad, DEF_LIGHT, thickAngle, SH_CLOTH, curve } from "./toon";

const LIGHT = DEF_LIGHT, THICK = thickAngle(DEF_LIGHT);
const body = (p: Pen, pts, col: string, ow: number) => { p.gradFill(pts, col, mul(col, SH_CLOTH), LIGHT, 0.3); p.inkRing(pts, ow, THICK); };
const leg = (p: Pen, a, b, w: number, col: string, hoof = INK) => {
  p.stroke([a, b], w + 7, INK); p.stroke([a, b], w, col);
  p.ell(b[0], b[1] - w * 0.2, w * 0.62, w * 0.42, hoof, 0);
};

// ---------------------------------------------------------------------------
// Cow: design 1000 x 700, ground y 690. kind 0 = brown/white, 1 = black/white, 2 = red-brown. head 0 up .. 1 grazing.
// ---------------------------------------------------------------------------
export const COW_W = 1000, COW_H = 700;
export const drawCow = (p: Pen, o: { kind?: number; head?: number; tail?: number; step?: number }) => {
  const kind = o.kind ?? 0, hd = o.head ?? 0, tl = o.tail ?? 0, st = o.step ?? 0;
  const base = ["#f4ede0", "#f6f4ef", "#a8552f"][kind], spot = ["#8a4f2a", "#25222a", "#7a3a1f"][kind], legC = mix(base, INK, 0.12);
  const ow = 9;
  // far legs (shaded)
  for (const [x, ph] of [[330, 0.5], [640, 0]]) leg(p, [x, 470], [x + 14 * Math.sin((st + ph) * 6.28), 680], 46, mul(legC, [0.78, 0.78, 0.84]));
  // tail
  const tx = 175, ty = 300, sw = (tl - 0.5) * 70;
  p.stroke(curve([tx, ty], [tx - 40 + sw * 0.4, 420], [tx - 20 + sw, 540]), 13, INK);
  p.stroke(curve([tx, ty], [tx - 40 + sw * 0.4, 420], [tx - 20 + sw, 540]), 7, base);
  p.ell(tx - 20 + sw, 560, 18, 34, spot, 6);
  // body
  const bp = rrect(180, 250, 760, 500, 110);
  body(p, bp, base, ow);
  p.clip(bp, () => {
    if (kind !== 2) for (const [x, y, rx, ry] of [[300, 300, 90, 70], [520, 430, 110, 60], [640, 290, 60, 50], [420, 260, 50, 40]]) p.ell(x, y, rx, ry, spot, 0);
    else p.ell(470, 500, 260, 40, mul(base, [0.85, 0.85, 0.9]), 0);
  });
  // udder
  if (kind !== 2) p.ell(300, 505, 46, 26, "#f2a9a6", 6);
  // near legs
  for (const [x, ph] of [[250, 0], [700, 0.5]]) leg(p, [x, 470], [x + 14 * Math.sin((st + ph) * 6.28), 688], 50, legC);
  // neck + head (rotates down to graze)
  const a = rad(-8 + 62 * hd), hx = 760, hy = 330;
  const H = (x: number, y: number) => [hx + (x - hx) * Math.cos(a) - (y - hy) * Math.sin(a), hy + (x - hx) * Math.sin(a) + (y - hy) * Math.cos(a)];
  const neck = [H(720, 270), H(850, 250), H(860, 380), H(730, 430)];
  body(p, neck as any, base, ow);
  const head = [H(830, 230), H(930, 240), H(985, 330), H(960, 410), H(880, 420), H(820, 340)];
  body(p, head as any, kind === 1 ? "#25222a" : base, ow);
  const mz = H(950, 380); p.ell(mz[0], mz[1], 46, 34, "#f0b3a4", 7, 0, 360, 40 * hd);
  const ns = H(965, 380); p.dot(ns[0], ns[1], 6, INK);
  const ey = H(895, 300); p.dot(ey[0], ey[1], 10, INK); p.dot(ey[0] + 3, ey[1] - 3, 3, "#ffffff");
  const er = H(835, 255); p.ell(er[0] - 20, er[1], 44, 18, kind === 1 ? "#25222a" : spot, 6, 0, 360, -20 + 60 * hd);
  const hn = H(860, 235); p.poly([[hn[0] - 8, hn[1]], [hn[0] + 10, hn[1] - 48], [hn[0] + 16, hn[1] + 2]], "#f3ead2", 5);
};

// ---------------------------------------------------------------------------
// Sheep: design 600 x 460, ground y 450. Fluffy scalloped wool, dark face and legs.
// ---------------------------------------------------------------------------
export const SHEEP_W = 600, SHEEP_H = 460;
export const drawSheep = (p: Pen, o: { head?: number }) => {
  const hd = o.head ?? 0, wool = "#f5f0e4", face = "#3a3238";
  for (const x of [190, 400]) p.stroke([[x, 330], [x, 445]], 26, face);
  const pts = [];
  for (let i = 0; i < 64; i++) { const t = (i / 64) * Math.PI * 2, r = 1 + 0.07 * Math.abs(Math.sin(t * 7)); pts.push([300 + Math.cos(t) * 190 * r, 250 + Math.sin(t) * 120 * r]); }
  body(p, pts, wool, 8);
  for (const x of [150, 420]) p.stroke([[x, 340], [x + 6, 448]], 26, face);
  const hy = 210 + 120 * hd, hx = 490 + 20 * hd;
  p.ell(hx, hy, 62, 48, face, 8, 0, 360, 20 + 40 * hd);
  p.ell(hx - 40, hy - 40, 50, 40, wool, 7);
  p.ell(hx - 60, hy - 4, 30, 14, face, 6, 0, 360, -30);
  p.dot(hx + 16, hy - 8, 7, "#fff"); p.dot(hx + 18, hy - 8, 4, INK);
};

// ---------------------------------------------------------------------------
// GoodSeed ep 2 sheep (the lost one and the flock): design 600 x 460, ground 445.
// mood: calm | lost | bleat | joy | sleep. look: -1 down .. 1 up. lie: 0 standing, 1 lying.
// dirty: 0..1 burrs and mud after the night out. scale the flock with this same card.
// ---------------------------------------------------------------------------
export const LAMB_W = 600, LAMB_H = 460;
export const drawLamb = (p: Pen, o: { mood?: string; look?: number; lie?: number; step?: number; dirty?: number; blink?: number; tilt?: number }) => {
  const mood = o.mood ?? "calm", lk = o.look ?? 0, lie = o.lie ?? 0, st = o.step ?? 0, dirt = o.dirty ?? 0;
  const wool = mood === "lost" || dirt > 0 ? "#ece4d2" : "#f7f1e2", face = "#4a3a34", hoof = "#2e2420";
  const by = 250 + 70 * lie; // body drops when lying
  // legs (hidden when lying)
  if (lie < 0.8) for (const [x, ph] of [[190, 0], [400, 0.5], [150, 0.5], [420, 0]] as const) {
    const sw = Math.sin((st + ph) * Math.PI * 2) * 14 * (1 - lie), ly = 330 + 70 * lie;
    p.stroke([[x, ly], [x + sw, 440]], 24, face); p.dot(x + sw, 442, 13, hoof);
  }
  // body: a lumpy cloud of wool
  const pts: number[][] = [];
  for (let i = 0; i < 72; i++) { const t = (i / 72) * Math.PI * 2, r = 1 + 0.08 * Math.abs(Math.sin(t * 8)); pts.push([300 + Math.cos(t) * 195 * r, by + Math.sin(t) * 125 * r]); }
  p.poly(pts, wool, 8);
  for (const [dx, dy, r] of [[-90, -40, 40], [0, -60, 46], [90, -36, 40], [-40, 10, 36], [60, 20, 34]]) p.ell(300 + dx, by + dy, r, r * 0.8, "#ffffff", 0);
  if (dirt > 0) for (const [dx, dy, r] of [[-120, 40, 14], [-40, 70, 10], [80, 60, 12], [140, 10, 9], [10, -20, 8]]) p.ell(300 + dx, by + dy, r * (0.6 + dirt), r * 0.7 * (0.6 + dirt), "#8a6a44", 0);
  if (dirt > 0.3) for (const [dx, dy] of [[-150, -10], [110, -60], [-20, 80]]) p.ell(300 + dx, by + dy, 7, 7, "#6a7a3a", 3);
  // tail
  p.ell(110, by - 30, 26, 22, wool, 6);
  // head: rounder and bigger than the farm sheep, so its feelings read.
  // lost: the head turns back over the shoulder (toward the tail), one ear droops: a searching look.
  const back = mood === "lost";
  const hx = back ? 175 : 470 + 10 * lk, hy = by - 70 - 60 * lk - (back ? 40 : 0), ang = (o.tilt ?? 0) - 18 * lk;
  const fx = back ? -1 : 1; // which way the face points
  p.ell(hx - 36 * fx, hy - 48, 46, 34, wool, 6); // topknot
  for (const s of [-1, 1]) {
    const droop = back && s === 1 ? 26 : mood === "sleep" ? 14 : 0, rot = back && s === 1 ? 55 : mood === "sleep" ? s * 35 : 0;
    p.ell(hx + s * 52, hy - 10 + droop, 32, 13, face, 5, 0, 360, rot);
  }
  p.ell(hx, hy + 10, 62, 54, face, 8, 0, 360, ang * fx);
  p.ell(hx - 30 * fx, hy - 38, 40, 28, wool, 0);
  // eyes
  const bl = o.blink ?? 0, ey = hy - 2;
  for (const s of [-1, 1]) {
    const ex = hx + s * 22 + 6 * fx;
    if (mood === "sleep" || bl > 0.5 || mood === "joy") { p.arc(ex, ey + (mood === "joy" ? 4 : 0), 10, 6, mood === "joy" ? 200 : 20, mood === "joy" ? 340 : 160, 4, "#fff"); continue; }
    p.ell(ex, ey, 13, 15, "#fff", 0); p.dot(ex + 2 * fx, ey + 3 - 4 * lk, 7, "#1e1614"); p.dot(ex + 4 * fx, ey, 2.4, "#fff");
    if (back) p.stroke([[ex - 12, ey - 20 + s * 4], [ex + 10, ey - 20 - s * 4]], 4, "#d8cbb8"); // brows up in the middle
  }
  // nose and mouth
  const mx = hx + 6 * fx;
  p.ell(mx, hy + 38, 14, 8, "#2a1e1a", 0);
  if (mood === "bleat") p.ell(mx, hy + 52, 13, 15, "#7a2e2e", 3);
  else if (mood === "joy" || mood === "calm") p.arc(mx, hy + 44, 12, 7, 20, 160, 4, "#e8d8c8"); // relaxed little smile
  else p.stroke([[mx - 10, hy + 50], [mx, hy + 46], [mx + 10, hy + 50]], 3.5, "#e8d8c8");
};

// ---------------------------------------------------------------------------
// Chicken: design 300 x 300, ground 292. peck 0 / 1.
// ---------------------------------------------------------------------------
export const HEN_W = 300, HEN_H = 300;
export const drawHen = (p: Pen, o: { peck?: number; col?: string }) => {
  const pk = o.peck ?? 0, col = o.col ?? "#f2efe6";
  p.stroke([[130, 210], [124, 290]], 9, "#e0a23a"); p.stroke([[160, 210], [168, 290]], 9, "#e0a23a");
  const bp = ellPts(140, 170, 90, 62, 0, 360, -8);
  body(p, bp, col, 7);
  p.poly([[60, 150], [20, 90], [50, 160]], col, 6);
  const hx = 210 + 26 * pk, hy = 110 + 90 * pk;
  p.ell(hx, hy, 40, 38, col, 7);
  p.poly([[hx - 12, hy - 34], [hx - 2, hy - 58], [hx + 8, hy - 38], [hx + 18, hy - 54], [hx + 22, hy - 30]], "#d9342b", 5);
  p.poly([[hx + 34, hy - 6], [hx + 66, hy + 6], [hx + 34, hy + 14]], "#efb12e", 5);
  p.ell(hx + 22, hy + 26, 10, 14, "#d9342b", 4);
  p.dot(hx + 12, hy - 6, 6, INK);
};

// ---------------------------------------------------------------------------
// Dog: design 700 x 500, ground 490. mode stand | run; phase 0..1; wag 0..1.
// ---------------------------------------------------------------------------
export const DOG_W = 700, DOG_H = 500;
export const drawDog = (p: Pen, o: { mode?: string; phase?: number; wag?: number }) => {
  const run = o.mode === "run", ph = o.phase ?? 0, wag = o.wag ?? 0, fur = "#c98a46", dark = "#7a4a26", belly = "#f3dcb4";
  const two = Math.PI * 2, bob = run ? 18 * Math.sin(two * ph * 2) : 0, stretch = run ? Math.sin(two * ph) : 0;
  const by = 260 + bob;
  const legs = (x: number, phase: number, col: string) => {
    const s = run ? Math.sin(two * (ph + phase)) : 0;
    const top: any = [x, by + 40], foot: any = [x + s * 90, 482 - Math.max(0, Math.cos(two * (ph + phase))) * (run ? 50 : 0)];
    p.stroke([top, [(top[0] + foot[0]) / 2 + 10, (top[1] + foot[1]) / 2], foot], 34, INK); p.stroke([top, [(top[0] + foot[0]) / 2 + 10, (top[1] + foot[1]) / 2], foot], 26, col);
  };
  legs(240, 0.5, mul(fur, [0.8, 0.8, 0.85])); legs(470, 0.0, mul(fur, [0.8, 0.8, 0.85]));
  // tail
  const ta = rad(-40 + 50 * (run ? 0.6 : wag));
  p.stroke([[170, by - 20], [170 - 90 * Math.cos(ta), by - 20 - 90 * Math.sin(ta)]], 30, INK);
  p.stroke([[170, by - 20], [170 - 90 * Math.cos(ta), by - 20 - 90 * Math.sin(ta)]], 20, fur);
  const bp = rrect(160 - stretch * 10, by - 70, 520 + stretch * 10, by + 70, 70);
  body(p, bp, fur, 8);
  p.clip(bp, () => p.ell(340, by + 70, 160, 40, belly, 0));
  legs(200, 0.0, fur); legs(500, 0.5, fur);
  // head
  const hx = 560, hy = by - 100;
  const hp = rrect(hx - 60, hy - 60, hx + 70, hy + 60, 55);
  body(p, hp, fur, 8);
  p.poly(rrect(hx + 30, hy - 6, hx + 130, hy + 50, 24), belly, 7);
  p.dot(hx + 124, hy + 10, 12, INK);
  p.dot(hx + 30, hy - 18, 11, INK); p.dot(hx + 33, hy - 21, 3.5, "#fff");
  p.ell(hx - 30, hy - 10 + (run ? -10 : 0), 30, 62, dark, 7, 0, 360, run ? -40 : 10);
  if (run) p.ell(hx + 90, hy + 62, 16, 22, "#e86e78", 5);
};

// ---------------------------------------------------------------------------
// Horse: design 1000 x 900, ground 890. head 0 up .. 1 down.
// ---------------------------------------------------------------------------
export const HORSE_W = 1000, HORSE_H = 900;
export const drawHorse = (p: Pen, o: { head?: number; tail?: number }) => {
  const hd = o.head ?? 0, tl = o.tail ?? 0, coat = "#8a5532", mane = "#2e1f1a", legC = mul(coat, [0.85, 0.82, 0.86]);
  for (const x of [330, 660]) leg(p, [x, 560], [x, 880], 40, mul(legC, [0.8, 0.8, 0.86]), "#2a1d18");
  const sw = (tl - 0.5) * 60;
  p.stroke(curve([200, 380], [140 + sw * 0.4, 520], [170 + sw, 700]), 40, INK);
  p.stroke(curve([200, 380], [140 + sw * 0.4, 520], [170 + sw, 700]), 28, mane);
  const bp = rrect(190, 350, 780, 600, 120);
  body(p, bp, coat, 9);
  for (const x of [260, 720]) leg(p, [x, 560], [x, 886], 44, legC, "#2a1d18");
  const a = rad(-10 + 70 * hd), hx = 740, hy = 400;
  const H = (x: number, y: number) => [hx + (x - hx) * Math.cos(a) - (y - hy) * Math.sin(a), hy + (x - hx) * Math.sin(a) + (y - hy) * Math.cos(a)];
  const neck = [H(700, 380), H(820, 160), H(900, 180), H(860, 460)];
  body(p, neck as any, coat, 9);
  const head = [H(820, 120), H(890, 110), H(990, 300), H(960, 350), H(880, 300)];
  body(p, head as any, coat, 9);
  const mn = [H(700, 360), H(800, 140), H(830, 160), H(740, 380)];
  p.poly(mn as any, mane, 6);
  const ey = H(880, 190); p.dot(ey[0], ey[1], 10, INK);
  const ns = H(960, 320); p.dot(ns[0], ns[1], 7, INK);
  const er = H(840, 110); p.poly([[er[0], er[1]], [er[0] + 10, er[1] - 50], [er[0] + 28, er[1] + 4]], coat, 6);
};

// ---------------------------------------------------------------------------
// Fire, flame, smoke, lantern glow, sky lantern, bulb
// ---------------------------------------------------------------------------
/** bonfire on a 600 x 800 canvas (logs on the bottom); t = 0..1 flicker phase */
export const drawFire = (p: Pen, t: number) => {
  const tw = (k: number) => Math.sin(t * Math.PI * 2 * (1 + k) + k * 2.3);
  const tongue = (cx: number, w: number, h: number, col: string, k: number) => {
    const top = 720 - h * (0.85 + 0.15 * tw(k)), lean = 30 * tw(k + 3);
    p.poly([[cx - w, 720], [cx - w * 0.6, 720 - h * 0.45], [cx + lean, top], [cx + w * 0.6, 720 - h * 0.5], [cx + w, 720]], col, 0);
  };
  tongue(300, 210, 560, "#e5482a", 0); tongue(220, 120, 400, "#f06a2a", 1); tongue(390, 130, 430, "#f06a2a", 2);
  tongue(300, 150, 420, "#ffa531", 3); tongue(250, 80, 300, "#ffd25a", 4); tongue(340, 80, 280, "#ffd25a", 5); tongue(300, 70, 180, "#fff2b8", 6);
  // logs
  p.poly(rrect(110, 700, 500, 760, 26), "#6b3f24", 8); p.poly(rrect(160, 720, 560, 778, 26), "#5a331d", 8);
  p.poly([[60, 790], [130, 740], [470, 770], [540, 795]], "#3a2a22", 7);
};
/** candle flame on a 100 x 200 canvas */
export const drawFlame = (p: Pen, t: number) => {
  const l = 8 * Math.sin(t * 6.28);
  p.poly([[50 - 26, 170], [50 + l, 30 + 8 * Math.cos(t * 12.5)], [50 + 26, 170], [50, 196]], "#ffb43a", 0);
  p.poly([[50 - 14, 175], [50 + l * 0.6, 80], [50 + 14, 175], [50, 194]], "#fff0b0", 0);
};
/** soft chimney smoke puff column on a 300 x 600 canvas */
export const drawSmoke = (p: Pen, t: number) => {
  for (let i = 0; i < 6; i++) {
    const k = (i / 6 + t) % 1, y = 560 - k * 520, r = 30 + k * 70, x = 150 + Math.sin(k * 5 + i) * 30 + k * 40;
    p.ell(x, y, r, r * 0.8, `rgba(225,215,210,${(0.55 * (1 - k)).toFixed(3)})`, 0);
  }
};
/** radial glow (additive) on a 256 x 256 canvas */
export const drawGlow = (g: CanvasRenderingContext2D, col: string) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, col); gr.addColorStop(0.25, col.replace(/[\d.]+\)$/, "0.45)")); gr.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
/** paper sky lantern on a 200 x 260 canvas */
export const drawSkyLantern = (p: Pen) => {
  p.poly([[40, 30], [160, 30], [175, 220], [25, 220]], "#ffb24a", 7);
  p.poly([[60, 40], [140, 40], [150, 200], [50, 200]], "#ffe39a", 0);
  p.ell(100, 225, 40, 12, "#ff7a2a", 5);
};
