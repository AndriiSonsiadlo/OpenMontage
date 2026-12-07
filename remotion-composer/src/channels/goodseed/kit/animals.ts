// @ts-nocheck
// Estate life for "The Road Home": farm animals and fire/light effects drawn with the Pen helpers (same ink + soft
// shading as the cast). Every function draws side-on, facing screen-right, standing on the bottom edge of its canvas.
import { Pen, INK, mul, mix, shade, rrect, ellPts, rad, DEF_LIGHT, thickAngle, SH_CLOTH, curve, rotPts } from "./toon";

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
// kind: flock variety (the hero lamb is kind 0). 0 white/dark face, 1 cream/pale face, 2 grey/black face, 3 brown,
// 4 black sheep, 5 ram with curled horns, 6 white with a spotted face.
export const SHEEP_KINDS = [
  { wool: "#f7f1e2", face: "#4a3a34" }, { wool: "#f3ead2", face: "#ecd6c2", pale: true }, { wool: "#d2cdc4", face: "#2a2426" },
  { wool: "#c39468", face: "#6a4630" }, { wool: "#4d4349", face: "#8a7a78" }, { wool: "#f4eedf", face: "#5a463c", horns: true },
  { wool: "#f6f0e0", face: "#f0e2d2", pale: true, spots: "#3a3034" },
];
export const drawLamb = (p: Pen, o: { mood?: string; look?: number; lie?: number; step?: number; dirty?: number; blink?: number; tilt?: number; kind?: number }) => {
  const mood = o.mood ?? "calm", lk = o.look ?? 0, lie = o.lie ?? 0, st = o.step ?? 0, dirt = o.dirty ?? 0;
  const K: any = SHEEP_KINDS[o.kind ?? 0] ?? SHEEP_KINDS[0];
  const wool = (o.kind ?? 0) === 0 && (mood === "lost" || dirt > 0) ? "#ece4d2" : K.wool, face = K.face, hoof = "#2e2420";
  const hi = mix(wool, "#ffffff", 0.45), lip = K.pale ? "#8a5a4a" : "#e8d8c8";
  const by = 250 + 70 * lie - Math.abs(Math.sin(st * Math.PI * 2)) * 7 * (1 - lie); // body drops when lying; bobs when walking
  // legs (hidden when lying)
  if (lie < 0.8) for (const [x, ph] of [[190, 0], [400, 0.5], [150, 0.5], [420, 0]] as const) {
    const sw = Math.sin((st + ph) * Math.PI * 2) * 14 * (1 - lie), ly = 330 + 70 * lie;
    p.stroke([[x, ly], [x + sw, 440]], 24, K.pale ? mix(face, "#6a5048", 0.35) : face); p.dot(x + sw, 442, 13, hoof);
  }
  // body: a lumpy cloud of wool
  const pts: number[][] = [];
  for (let i = 0; i < 72; i++) { const t = (i / 72) * Math.PI * 2, r = 1 + 0.08 * Math.abs(Math.sin(t * 8)); pts.push([300 + Math.cos(t) * 195 * r, by + Math.sin(t) * 125 * r]); }
  p.poly(pts, wool, 8);
  for (const [dx, dy, r] of [[-90, -40, 40], [0, -60, 46], [90, -36, 40], [-40, 10, 36], [60, 20, 34]]) p.ell(300 + dx, by + dy, r, r * 0.8, hi, 0);
  if (dirt > 0) for (const [dx, dy, r] of [[-120, 40, 14], [-40, 70, 10], [80, 60, 12], [140, 10, 9], [10, -20, 8]]) p.ell(300 + dx, by + dy, r * (0.6 + dirt), r * 0.7 * (0.6 + dirt), "#8a6a44", 0);
  if (dirt > 0.3) for (const [dx, dy] of [[-150, -10], [110, -60], [-20, 80]]) p.ell(300 + dx, by + dy, 7, 7, "#6a7a3a", 3);
  // tail
  p.ell(110, by - 30, 26, 22, wool, 6);
  // head: rounder and bigger than the farm sheep, so its feelings read.
  // lost: the head turns back over the shoulder (toward the tail), one ear droops: a searching look.
  const back = mood === "lost", worried = mood === "worried" || back;
  const hx = back ? 175 : 470 + 10 * lk, hy = by - 70 - 60 * lk - (back ? 40 : 0), ang = (o.tilt ?? 0) - 18 * lk;
  const fx = back ? -1 : 1; // which way the face points
  p.ell(hx - 36 * fx, hy - 48, 46, 34, wool, 6); // topknot
  for (const s of [-1, 1]) {
    const droop = back && s === 1 ? 26 : mood === "sleep" ? 14 : 0, rot = back && s === 1 ? 55 : mood === "sleep" ? s * 35 : 0;
    p.ell(hx + s * 52, hy - 10 + droop, 32, 13, face, 5, 0, 360, rot);
  }
  if (K.horns) for (const s of [-1, 1]) { const cx = hx + s * 60, cy = hy + 18; p.arc(cx, cy, 26, 30, s > 0 ? -90 : 90, s > 0 ? 200 : 380, 22, INK); p.arc(cx, cy, 26, 30, s > 0 ? -90 : 90, s > 0 ? 200 : 380, 14, "#d9c49a"); } // curled horns behind the face
  p.ell(hx, hy + 10, 62, 54, face, 8, 0, 360, ang * fx);
  p.ell(hx - 30 * fx, hy - 38, 40, 28, wool, 0);
  if (K.spots) for (const [dx, dy, r] of [[-26, 6, 16], [20, 28, 12], [30, -14, 9]]) p.ell(hx + dx * fx, hy + dy, r, r * 0.85, K.spots, 0);
  // eyes
  const bl = o.blink ?? 0, ey = hy - 2;
  for (const s of [-1, 1]) {
    const ex = hx + s * 22 + 6 * fx;
    if (mood === "sleep" || bl > 0.5 || mood === "joy") { p.arc(ex, ey + (mood === "joy" ? 4 : 0), 10, 6, mood === "joy" ? 200 : 20, mood === "joy" ? 340 : 160, 4, "#fff"); continue; }
    p.ell(ex, ey, 13, 15, "#fff", 0); p.dot(ex + 2 * fx, ey + 3 - 4 * lk, 7, "#1e1614"); p.dot(ex + 4 * fx, ey, 2.4, "#fff");
    if (worried) p.stroke([[ex - 12, ey - 20 + s * 4], [ex + 10, ey - 20 - s * 4]], 4, "#d8cbb8"); // brows up in the middle
  }
  // nose and mouth
  const mx = hx + 6 * fx;
  p.ell(mx, hy + 38, 14, 8, "#2a1e1a", 0);
  if (mood === "bleat") p.ell(mx, hy + 52, 13, 15, "#7a2e2e", 3);
  else if (mood === "joy" || mood === "calm") p.arc(mx, hy + 44, 12, 7, 20, 160, 4, lip); // relaxed little smile
  else p.stroke([[mx - 10, hy + 50], [mx, hy + 46], [mx + 10, hy + 50]], 3.5, lip);
};

// ---------------------------------------------------------------------------
// Wolf: design 700 x 440, ground 430, faces screen-right. A lean, dangerous predator for a family audience: raised
// hackles, ears pinned back, low brow, slanted glowing eyes, a lifted lip over the canines. No blood, never touches anyone.
// step: walk/run cycle. crouch 0..1: shoulders down, ready to spring. eyes 0..1: dark .. glowing yellow. snarl 0..1: lip
// lifts, jaw opens. lunge 0..1: airborne spring, body stretched. flinch 0..1: head pulled back, eyes screwed shut (the light).
// ---------------------------------------------------------------------------
export const WOLF_W = 700, WOLF_H = 440;
type WolfO = { step?: number; crouch?: number; eyes?: number; snarl?: number; lunge?: number; flinch?: number };
const wolfGeo = (o: WolfO) => { const cr = o.crouch ?? 0, ln = o.lunge ?? 0, fc = o.flinch ?? 0;
  const by = 236 + 50 * cr - 70 * ln; return { by, hx: 520 + 30 * ln - 34 * fc, hy: by - 48 + 66 * cr + 16 * ln + 12 * fc }; };
/** Where the eye is in design units (700 x 440), for the glow card. */
export const wolfEye = (o: WolfO): [number, number] => { const { hx, hy } = wolfGeo(o); return [hx + 46, hy - 16]; };
// a jointed wolf leg: a thick upper part, a thin lower part, a paw with claws. Back legs bend backward at the hock.
const wleg = (p: Pen, hip: number[], paw: number[], w: number, col: string, back: boolean) => {
  const dx = paw[0] - hip[0], dy = paw[1] - hip[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux; // n points forward
  const at = (t: number, s: number) => [hip[0] + ux * L * t + nx * s, hip[1] + uy * L * t + ny * s];
  // hind: knee forward, hock sharply back. front: elbow slightly back, wrist nearly straight
  const mid = back ? at(0.36, 24) : at(0.42, -10), low = back ? at(0.74, -22) : at(0.84, 4);
  const thigh = [[hip[0] - w * 1.1, hip[1] - 14], [hip[0] + w * 1.1, hip[1] - 14], [mid[0] + w * 0.55, mid[1]], [mid[0] - w * 0.55, mid[1]]];
  p.stroke([mid, low, paw], w * 0.78 + 8, INK); p.stroke([mid, low, paw], w * 0.78, col);
  p.poly(thigh, col, 4); p.dot(mid[0], mid[1], w * 0.52, col);
  p.ell(paw[0] + 8, paw[1] - 5, w * 0.85, w * 0.42, col, 4);
  for (const k of [0, 1, 2]) p.poly([[paw[0] + 14 + k * 7, paw[1] - 2], [paw[0] + 26 + k * 7, paw[1] + 4], [paw[0] + 18 + k * 7, paw[1] + 2]], "#e8e2d2", 2); }; // claws
export const drawWolf = (p: Pen, o: WolfO) => {
  const st = o.step ?? 0, cr = o.crouch ?? 0, ey = o.eyes ?? 0, sn = o.snarl ?? 0, ln = o.lunge ?? 0, fc = o.flinch ?? 0;
  const fur = "#5a606e", dk = "#33373f", belly = "#9aa0ac", { by, hx, hy } = wolfGeo(o);
  const sw = (ph: number) => 30 * Math.sin((st + ph) * 6.28), lift = (ph: number) => Math.max(0, Math.sin((st + ph) * 6.28 + 1.6)) * 18;
  // in the lunge the back legs push off behind, the front legs reach forward; on the ground they walk
  const hind = (x: number, ph: number) => (ln > 0.05 ? [x - 150 * ln, 426 - 40 * ln * (1 - ln) * 4] : [x + sw(ph) - 14 * cr, 426 - lift(ph)]);
  const fore = (x: number, ph: number) => (ln > 0.05 ? [x + 150 * ln, by + 90] : [x + sw(ph) + 16 * cr, 426 - lift(ph)]);
  const far = mul(fur, [0.68, 0.68, 0.76]), rot = rad(-4 + 8 * cr + 6 * ln);
  wleg(p, [240, by + 30], hind(228, 0.5), 22, far, true);
  wleg(p, [445, by + 30], fore(462, 0), 20, far, false);
  // a bushy tail held low and stiff behind: a threat, not a wag
  const tl = (y: number) => y + 30 * cr;
  p.poly([...curve([200, by - 30], [120, tl(by - 30)], [36, tl(by - 6)]), [20, tl(by + 10)], [46, tl(by + 16)], [80, tl(by + 2)], [70, tl(by + 22)], ...curve([110, tl(by + 8)], [160, tl(by + 10)], [205, by + 10])], dk, 7);
  // the body: deep chest, tucked waist, high rump; hackles raised along the back
  const outline = [...curve([190, by - 34], [310, by - 64], [440, by - 70]), ...curve([440, by - 70], [520, by - 34], [492, by + 58]).slice(1),
    ...curve([492, by + 58], [370, by + 28], [262, by + 54]).slice(1), ...curve([262, by + 54], [168, by + 40], [190, by - 34]).slice(1)];
  const bp = rotPts(outline, rot, 335, by);
  for (let k = 0; k < 11; k++) { const [x, y] = rotPts([[215 + k * 24, by - 56 - 12 * Math.sin((k / 10) * 3)]], rot, 335, by)[0], ht = (24 + 16 * (k % 2)) * (0.55 + 0.45 * Math.max(sn, cr));
    p.poly([[x - 14, y + 10], [x + 8, y - ht], [x + 16, y + 10]], dk, 5); }
  body(p, bp, fur, 8);
  p.clip(bp, () => { p.poly(rotPts([[200, by - 80], [460, by - 90], [440, by - 40], [210, by - 20]], rot, 335, by), dk, 0); // dark saddle
    p.poly(rotPts([[300, by + 70], [490, by + 70], [480, by + 30], [380, by + 26]], rot, 335, by), belly, 0); // pale belly
    for (const [x, y] of [[250, by], [300, by + 10], [420, by + 6]]) p.stroke(rotPts([[x, y], [x + 22, y + 26]], rot, 335, by), 4, "rgba(30,32,40,.35)"); });
  wleg(p, [262, by + 34], hind(256, 0), 26, fur, true);
  wleg(p, [470, by + 34], fore(492, 0.5), 24, fur, false);
  // thick neck and ruff, jagged fur at the throat
  p.poly([...curve([380, by - 62], [hx - 70, hy - 30], [hx - 30, hy - 30]), [hx - 10, hy + 40], ...curve([hx - 20, hy + 46], [hx - 50, by + 10], [480, by + 40])], fur, 7); // a thick neck tapering into the shoulders
  for (let k = 0; k < 5; k++) { const x = hx - 80 + k * 16, y = hy + 32 + k * 9; p.poly([[x - 12, y], [x - 34, y + 30], [x + 8, y + 14]], fur, 4); }
  // ears: tall and pointed, laid back flat; flatter still when the light hits
  for (const d of [-18, 6]) { const tip = [hx - 70 + d - 20 * fc, hy - 96 + 30 * fc];
    p.poly([[hx - 30 + d, hy - 30], tip, [hx + 10 + d, hy - 40]], d < 0 ? dk : fur, 6);
    if (d > 0) p.poly([[hx - 20 + d, hy - 36], [tip[0] + 12, tip[1] + 18], [hx + 2 + d, hy - 40]], "#3a2e34", 0); }
  // the lower jaw opens on a hinge as the snarl grows: dark red mouth, white teeth
  const hinge: [number, number] = [hx + 20, hy + 26], ja = rad(4 + 22 * sn), tip = hx + 150;
  const jawPts = rotPts([[hx + 10, hy + 22], [tip - 18, hy + 24], [tip - 24, hy + 38], [hx + 8, hy + 52]], ja, hinge[0], hinge[1]);
  if (sn > 0.08) p.poly([[hx + 20, hy + 18], [tip - 8, hy + 18], jawPts[2], jawPts[3]], "#5a1018", 0);
  p.poly(jawPts, belly, 6);
  if (sn > 0.08) { const L = Math.min(1, sn * 1.5);
    p.poly(rotPts([[tip - 50, hy + 24], [tip - 42, hy + 24 - 24 * L], [tip - 34, hy + 24]], ja, hinge[0], hinge[1]), "#f6f0e0", 3); } // lower canine
  // the head: a wedge from a broad skull to a long muzzle, cheek fur jagged
  p.poly([[hx - 56, hy + 16], [hx - 50, hy - 18], [hx - 10, hy - 44], [hx + 56, hy - 36], [tip - 6, hy - 6], [tip + 4, hy + 6], [tip - 2, hy + 20],
    [hx + 30, hy + 24], [hx - 6, hy + 50], [hx - 18, hy + 36], [hx - 38, hy + 52], [hx - 44, hy + 32]], fur, 7);
  p.poly([[hx + 30, hy + 24], [tip - 2, hy + 20], [tip - 10, hy + 10], [hx + 40, hy + 10]], belly, 0); // pale upper lip
  if (sn > 0.08) { const L = Math.min(1, sn * 1.5);
    for (const x of [60, 78, 96]) p.poly([[hx + x - 6, hy + 20], [hx + x, hy + 20 + 10 * L], [hx + x + 6, hy + 20]], "#f6f0e0", 2.5);
    p.poly([[tip - 34, hy + 18], [tip - 27, hy + 18 + 32 * L], [tip - 18, hy + 18]], "#f6f0e0", 4); } // the long upper canine
  if (sn > 0.3) for (const k of [0, 1, 2]) p.stroke([[hx + 74 + k * 14, hy - 22 + k * 4], [hx + 80 + k * 14, hy - 10 + k * 4]], 4.5, INK); // snarl wrinkles
  p.ell(tip - 2, hy + 4, 14, 11, INK, 0); // nose
  // eye: a narrow slanted almond painted bright yellow with a slit pupil and a catchlight (no glow); screwed shut when the light hits
  if (fc > 0.5) p.stroke([[hx + 26, hy - 12], [hx + 66, hy - 20]], 7, INK);
  else { p.poly([[hx + 20, hy - 6], [hx + 44, hy - 28], [hx + 76, hy - 16], [hx + 46, hy - 2]], mix("#6a5a20", "#fff23a", ey), 4); p.ell(hx + 48, hy - 15, 4, 10, INK, 0);
    if (ey > 0.5) p.dot(hx + 55, hy - 20, 3, "#ffffff"); } // pale lemon with a catchlight: reads bright in the dark without a glow
  p.stroke([[hx + 4, hy - 40], [hx + 76, hy - 22]], 12, INK); // heavy brow angled down to the nose
};

// Owl: design 500 x 420, faces right. fly 0 perched (wings folded) .. 1 gliding (wings spread); flap -1..1.
export const OWL_W = 500, OWL_H = 420;
export const drawOwl = (p: Pen, o: { fly?: number; flap?: number }) => {
  const fl = o.fly ?? 0, fp = o.flap ?? 0, brown = "#7a5a3e", dk = "#4a3424", pale = "#e8d8b8";
  const cx = 250, cy = 250 - 40 * fl;
  if (fl > 0.05) for (const near of [false, true]) { const up = (-60 - 110 * fp) * fl, dir = near ? 1 : -1;
    p.poly([[cx - 20, cy - 10], [cx + dir * 30 - 190 * fl, cy + up], [cx - 230 * fl, cy + up * 0.4 + 40], [cx - 60, cy + 40]], near ? brown : dk, 6); }
  p.ell(cx, cy + 20, 70, 90 - 20 * fl, brown, 7, 0, 360, -20 * fl);
  p.ell(cx + 6, cy + 40, 44, 58 - 14 * fl, pale, 0);
  for (const k of [0, 1, 2]) p.stroke([[cx - 10 + k * 14, cy + 24 + k * 16], [cx + k * 14, cy + 30 + k * 16]], 4, "rgba(74,52,36,.7)");
  const hx = cx + 30, hy = cy - 66;
  p.poly([[hx - 46, hy - 26], [hx - 40, hy - 66], [hx - 20, hy - 34]], brown, 5); p.poly([[hx + 16, hy - 34], [hx + 34, hy - 66], [hx + 40, hy - 26]], brown, 5); // ear tufts
  p.ell(hx, hy, 58, 50, brown, 7); p.ell(hx + 4, hy + 2, 46, 38, pale, 0);
  for (const dx of [-18, 22]) { p.ell(hx + dx, hy - 2, 15, 15, "#ffc030", 4); p.dot(hx + dx + 2, hy - 2, 7, INK); }
  p.poly([[hx, hy + 8], [hx + 8, hy + 30], [hx + 14, hy + 8]], "#c89a40", 3);
  if (fl < 0.5) for (const dx of [-20, 10]) p.stroke([[cx + dx, cy + 100], [cx + dx, cy + 118]], 8, "#c89a40");
};

// Goat: design 600 x 460, ground 430, faces right. step 0..1 walk/bound cycle, leap 0..1 lifts it off the ground, kind 0 brown, 1 white.
export const GOAT_W = 600, GOAT_H = 460;
export const drawGoat = (p: Pen, o: { step?: number; leap?: number; kind?: number }) => {
  const st = o.step ?? 0, lp = o.leap ?? 0, [fur, dk, light] = [["#9a6a42", "#6b4528", "#d9b892"], ["#ece6da", "#b5ab98", "#ffffff"]][o.kind ?? 0];
  const by = 250 - 60 * lp, foot = 428 - 60 * lp, sw = (ph: number) => 30 * Math.sin((st + ph) * 6.28) + 30 * lp;
  for (const [x, ph] of [[205, 0.5], [400, 0]] as const) leg(p, [x, by + 40], [x + sw(ph), foot], 20, mul(fur, [0.78, 0.78, 0.78]), dk);
  p.poly([[150, by - 30], [118, by - 70], [150, by - 50]], fur, 6); // short tail up
  const bp = ellPts(300, by, 160, 70, 0, 360, -4);
  body(p, bp, fur, 8);
  p.clip(bp, () => p.ell(300, by + 52, 140, 26, light, 0));
  for (const [x, ph] of [[225, 0], [420, 0.5]] as const) leg(p, [x, by + 45], [x - sw(ph), foot + 2], 22, fur, dk);
  const hx = 480, hy = by - 80;
  p.stroke(curve([hx - 10, hy - 30], [hx - 40, hy - 100], [hx - 90, hy - 96]), 18, INK); p.stroke(curve([hx - 10, hy - 30], [hx - 40, hy - 100], [hx - 90, hy - 96]), 10, "#c9b48a"); // horn curling back
  p.poly([[hx - 30, hy - 8], [hx - 92, hy + 6], [hx - 40, hy + 22]], dk, 6); // ear
  const nk = curve([hx - 80, by - 10], [hx - 40, hy + 60], [hx - 6, hy + 10]); p.stroke(nk, 76, INK); p.stroke(nk, 62, fur); // neck
  p.ell(hx, hy, 52, 44, fur, 8);
  p.poly([[hx + 20, hy - 20], [hx + 92, hy + 18], [hx + 82, hy + 46], [hx + 26, hy + 40]], fur, 7); // long face
  p.poly([[hx + 54, hy + 40], [hx + 64, hy + 84], [hx + 74, hy + 42]], dk, 4); // beard
  p.ell(hx + 14, hy - 8, 13, 11, "#fff6d6", 4); p.ell(hx + 16, hy - 8, 7, 3, INK, 0); // goat eye, sideways pupil
  p.dot(hx + 86, hy + 24, 6, INK);
};

// Camel: design 900 x 860, ground 840, faces right, side profile. step 0..1 walk, head -1 down .. 1 up.
export const CAMEL_W = 900, CAMEL_H = 860;
export const drawCamel = (p: Pen, o: { step?: number; head?: number }) => {
  const st = o.step ?? 0, hd = o.head ?? 0, fur = "#d4a464", dk = "#a87a3e", light = "#ecc98e";
  const by = 440, sw = (ph: number) => 26 * Math.sin((st + ph) * 6.28);
  for (const [x, ph] of [[300, 0.5], [560, 0]] as const) leg(p, [x, by + 40], [x + sw(ph), 838], 26, mul(fur, [0.8, 0.8, 0.8]), dk);
  p.stroke(curve([200, by - 10], [160, by + 40], [170, by + 120]), 12, INK); p.dot(170, by + 128, 12, dk); // tail
  body(p, ellPts(400, by - 70, 130, 120, 0, 360, 0), fur, 8); // the hump; the body drawn next hides its base
  const bp = ellPts(420, by, 240, 100, 0, 360, 0);
  body(p, bp, fur, 8);
  p.clip(bp, () => p.ell(400, by - 70, 122, 112, fur, 0)); // no ink line between hump and back
  p.clip(bp, () => p.ell(420, by + 82, 210, 30, light, 0));
  for (const [x, ph] of [[320, 0], [580, 0.5]] as const) leg(p, [x, by + 50], [x - sw(ph), 840], 28, fur, dk);
  const nx = 620, ny = by - 30, hx = 790, hy = 230 - 50 * hd;
  p.stroke(curve([nx, ny], [nx + 120, ny - 40], [hx - 20, hy + 30]), 92, INK); p.stroke(curve([nx, ny], [nx + 120, ny - 40], [hx - 20, hy + 30]), 78, fur); // long curved neck
  p.ell(hx, hy, 70, 48, fur, 8);
  p.poly([[hx + 30, hy - 20], [hx + 120, hy + 4], [hx + 112, hy + 44], [hx + 30, hy + 40]], fur, 7);
  p.ell(hx - 40, hy - 40, 14, 22, dk, 5); // ear
  p.ell(hx + 10, hy - 12, 14, 12, "#fff6d6", 4); p.dot(hx + 14, hy - 12, 6, INK);
  p.stroke([[hx - 6, hy - 26], [hx + 26, hy - 22]], 8, INK); // heavy sleepy lid
  p.stroke([[hx + 100, hy + 32], [hx + 116, hy + 30]], 4, INK); p.dot(hx + 108, hy + 12, 5, INK);
};

// Heron: design 600 x 700, ground 690, faces right. fly 0 standing .. 1 wings fully up (take-off), flap -1..1 wing beat.
export const HERON_W = 600, HERON_H = 700;
export const drawHeron = (p: Pen, o: { fly?: number; flap?: number }) => {
  const fl = o.fly ?? 0, fp = o.flap ?? 0, grey = "#9aa7b8", dk = "#5d6a7c", white = "#eef2f6";
  const by = 380 - 180 * fl;
  for (const dx of [-14, 14]) p.stroke([[300 + dx, by + 60], [300 + dx - 40 * fl, 688 - 240 * fl]], 9, "#d8a24a"); // thin legs, trail back in flight
  const wing = (near: boolean) => { const up = (-120 - 170 * (0.6 + 0.4 * fp)) * fl, x0 = near ? 300 : 280, tip = near ? 40 : -60;
    p.poly([[x0 + 40, by - 20], [x0 + tip, by + up], [x0 - 150, by + up * 0.55 + 20], [x0 - 60, by + 20]], near ? "#c3ccd8" : dk, 7);
    if (near) for (const k of [0.35, 0.6, 0.85]) p.stroke([[x0 + tip * k - 150 * (1 - k) * 0.5, by + up * k], [x0 - 60 + 60 * k, by + 10]], 3, "rgba(40,50,70,.45)"); };
  if (fl > 0.05) wing(false);
  const bp = ellPts(300, by, 110, 60, 0, 360, -18);
  body(p, bp, grey, 7);
  p.clip(bp, () => p.ell(320, by + 40, 90, 22, white, 0));
  if (fl > 0.05) wing(true);
  const nk = curve([370, by - 30], [420 + 40 * fl, by - 140 + 60 * fl], [450 + 60 * fl, by - 190 + 120 * fl]);
  p.stroke(nk, 40, INK); p.stroke(nk, 28, white);
  const hx = 460 + 60 * fl, hy = by - 200 + 120 * fl;
  p.ell(hx, hy, 34, 28, white, 6);
  p.stroke([[hx - 20, hy - 22], [hx - 70, hy - 30]], 8, INK); // black crest
  p.poly([[hx + 24, hy - 6], [hx + 120, hy + 6], [hx + 24, hy + 12]], "#e0b040", 5); // long beak
  p.dot(hx + 8, hy - 6, 6, INK);
};

// Butterfly: design 200 x 200, centre (100,100), seen from above. flap: 0 open .. 1 closed. hue: 0 blue (morpho), 1 orange, 2 yellow.
export const drawButterfly = (p: Pen, o: { flap?: number; hue?: number }) => {
  const f = o.flap ?? 0, k = 1 - 0.8 * f, [c0, c1] = [["#2f7cf0", "#7fe0ff"], ["#f08a2c", "#ffd080"], ["#f2d04a", "#fff6b0"]][o.hue ?? 0];
  for (const s of [-1, 1]) {
    const up = ellPts(100 + s * 36 * k, 78, 38 * k + 3, 32, 0, 360, s * 22), lo = ellPts(100 + s * 26 * k, 124, 26 * k + 3, 22, 0, 360, -s * 28);
    p.g.save(); const gr = p.g.createRadialGradient(100, 100, 4, 100 + s * 40 * k, 80, 60); gr.addColorStop(0, c1); gr.addColorStop(0.55, c0); gr.addColorStop(1, mix(c0, "#0a1a40", 0.55));
    for (const pts of [up, lo]) { p.g.beginPath(); pts.forEach(([x, y], i) => (i ? p.g.lineTo(x, y) : p.g.moveTo(x, y))); p.g.closePath(); p.g.fillStyle = gr; p.g.fill(); p.g.lineWidth = 5; p.g.strokeStyle = INK; p.g.stroke(); }
    p.g.restore();
    for (const a of [-30, 0, 30]) p.stroke([[100 + s * 6 * k, 96], [100 + s * 50 * k * Math.cos(rad(a)), 80 + 34 * Math.sin(rad(a))]], 1.6, "rgba(20,30,60,.55)");
    p.dot(100 + s * 52 * k, 70, 5 * k + 1, "#ffffff"); p.dot(100 + s * 30 * k, 128, 3.5 * k + 1, "#ffffff");
  }
  p.ell(100, 100, 7, 34, "#1e1a2e", 0);
  p.stroke(curve([98, 68], [90, 52], [80, 44]), 3, INK); p.stroke(curve([102, 68], [110, 52], [120, 44]), 3, INK);
  p.dot(80, 44, 4, INK); p.dot(120, 44, 4, INK);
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
