// @ts-nocheck
// GoodSeed cast for "The Road Home": Daniel and his father as flat bean-head cards, drawn with the Pen / head / face
// helpers in toon.ts (design space 600 x 1000, soles at y = 975). Our own designs: hoodie with hood + messy hair,
// navy cardigan over a cream shirt + grey beard, expressions with tears, hand props, back views and a hug card.
import {
  Pen, INK, mul, shade, mix, headBlob, blobPts, thickAngle, FACE, faceFront, hatOn, curve, lerp2, rad, BUILD, footStroke,
  SH_SKIN, SH_CLOTH, SH_FELT, ellPts, rrect, DEF_LIGHT,
} from "./toon";

type P2 = [number, number];

// ---------------------------------------------------------------------------
// Locked looks (style pack)
// ---------------------------------------------------------------------------
export type Look = {
  skin: string; top: string; pants: string; shoes: string; hair: string; build: "adult" | "stout" | "kid";
  hood?: boolean; messy?: boolean; dirty?: boolean; cardigan?: boolean; shirt?: string; beard?: string;
  hat?: "straw" | "cloth"; long?: boolean; skirt?: string; robe?: string; ring?: boolean;
  cloth?: string; band?: string; plainRobe?: boolean;
};
export const DANIEL: Look = { skin: "#ffdcbc", top: "#e6a823", pants: "#34507e", shoes: "#f4f1ea", hair: "#4b2d1f", build: "adult", hood: true, messy: true };
export const DANIEL_WORN: Look = { ...DANIEL, top: "#bf9a3e", dirty: true };
export const FATHER: Look = { skin: "#f7d0ad", top: "#2f4a82", pants: "#6e4a2c", shoes: "#4a2e1c", hair: "#bdb9b1", build: "stout", cardigan: true, shirt: "#f3e7cf", beard: "#e3dfd7" };
/** welcome home: the best robe (burgundy, gold trim) over the clean hoodie, a ring, new shoes */
export const DANIEL_ROBE: Look = { ...DANIEL, shoes: "#6a3a1e", robe: "#7d2436", ring: true };
/** GoodSeed ep 2: the shepherd. Undyed wool tunic, earth-brown cloak, striped head cloth, short dark beard. */
export const SHEPHERD: Look = { skin: "#d9a57a", top: "#e6d6b4", pants: "#8a6a48", shoes: "#5a3a22", hair: "#3a2a20", build: "adult",
  robe: "#7a5a3a", plainRobe: true, beard: "#3e2c22", hat: "cloth", cloth: "#efe4cc", band: "#4a6a8a" };
/** a listener who objects: concerned, not a villain. Deep teal robe, grey beard, head cloth. */
export const ONLOOKER: Look = { skin: "#e0b48c", top: "#d8cbb0", pants: "#5a4a3a", shoes: "#4a3424", hair: "#8a8478", build: "stout",
  robe: "#2f5a5e", plainRobe: true, beard: "#bdb6aa", hat: "cloth", cloth: "#d8d0bf", band: "#7d2436" };
export const FRIEND_A: Look = { skin: "#f5c9a0", top: "#c4486b", pants: "#2f3346", shoes: "#2a2430", hair: "#d9a64a", build: "adult" };
export const FRIEND_B: Look = { skin: "#c99067", top: "#3f78c2", pants: "#2f3346", shoes: "#f4f1ea", hair: "#1f1a1c", build: "adult", messy: true };

// ---------------------------------------------------------------------------
// Expressions (added to the shared face table)
// ---------------------------------------------------------------------------
Object.assign(FACE, {
  warm: { eye: ["dot", "dot"], brow: [-1, -2], mouth: "smile" },
  concern: { eye: ["dot", "dot"], brow: [-7, 5], mouth: "dash" },
  sad: { eye: ["small", "small"], brow: [-7, 4], mouth: "frown" },
  cocky: { eye: ["lid", "lid"], brow: [3, -5], mouth: "grin" },
  lost: { eye: ["small", "small"], brow: [-4, 3], mouth: "dash" },
  tired: { eye: ["slit", "slit"], brow: [-3, 3], mouth: "dash" },
  ashamed: { eye: ["slit", "slit"], brow: [-6, 4], mouth: "frown" },
  realize: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "o" },
  squint: { eye: ["slit", "slit"], brow: [4, -2], mouth: "dash" },
  hope: { eye: ["shock", "shock"], brow: [-6, -3], mouth: "O" },
  plead: { eye: ["dot", "dot"], brow: [-7, 4], mouth: "O" },
  cry: { eye: ["squeeze", "squeeze"], brow: [-7, 4], mouth: "O" },
  joy: { eye: ["happy", "happy"], brow: [-5, 1], mouth: "smileWide" },
  runjoy: { eye: ["happy", "happy"], brow: [-6, 0], mouth: "grin" },
  talkA: { eye: ["slit", "slit"], brow: [-6, 4], mouth: "o" },
  talkB: { eye: ["slit", "slit"], brow: [-6, 4], mouth: "O" },
  talkC: { eye: ["slit", "slit"], brow: [-6, 4], mouth: "dash" },
  eat: { eye: ["slit", "slit"], brow: [-6, 4], mouth: "o" },
});

// ---------------------------------------------------------------------------
// Props held in a hand (drawn in front of the body)
// ---------------------------------------------------------------------------
export type PropK = "staff" | "envelope" | "glass" | "phone" | "plate" | "pan" | "fork" | "pitchfork" | "goblet" | "fiddle" | "bread" | "sponge" | "lantern" | null;
/** where the last drawn prop sits in design units (the story places world light on the drawn lantern) */
export const PROP_AT: Record<string, P2> = {};
const drawProp = (p: Pen, k: PropK, [hx, hy]: P2, u: number, ow: number) => {
  switch (k) {
    case "staff": { // a shepherd's crook, taller than the man, hook at the top
      p.stroke([[hx + 4 * u, hy + 330 * u], [hx - 4 * u, hy - 300 * u]], 13 * u, INK);
      p.stroke([[hx + 4 * u, hy + 330 * u], [hx - 4 * u, hy - 300 * u]], 8 * u, "#8a5a32");
      const hook: P2[] = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (i / 14); hook.push([hx - 4 * u + 26 * u - Math.cos(t) * 26 * u, hy - 300 * u - Math.sin(t) * 30 * u]); }
      p.stroke(hook, 13 * u, INK); p.stroke(hook, 8 * u, "#8a5a32");
      return;
    }
    case "lantern": { // an oil lantern hanging from the hand; its light is added in the world by the shot
      PROP_AT.lantern = [hx, hy + 52 * u];
      p.stroke([[hx, hy], [hx, hy + 26 * u]], 3 * u, INK);
      p.poly([[hx - 16 * u, hy + 30 * u], [hx + 16 * u, hy + 30 * u], [hx + 9 * u, hy + 20 * u], [hx - 9 * u, hy + 20 * u]], "#4a3a2a", ow * 0.5);
      p.poly(rrect(hx - 14 * u, hy + 30 * u, hx + 14 * u, hy + 72 * u, 4 * u), "#ffd27a", ow * 0.6);
      p.ell(hx, hy + 52 * u, 7 * u, 12 * u, "#fff6d0", 0);
      p.stroke([[hx - 15 * u, hy + 72 * u], [hx + 15 * u, hy + 72 * u]], 6 * u, "#4a3a2a");
      return;
    }
    case "envelope": {
      const pts: P2[] = [[hx - 26 * u, hy - 30 * u], [hx + 26 * u, hy - 34 * u], [hx + 28 * u, hy + 2 * u], [hx - 24 * u, hy + 6 * u]];
      p.poly(pts, "#f4e6c6", ow * 0.7);
      p.stroke([[hx - 25 * u, hy - 30 * u], [hx + 1 * u, hy - 12 * u], [hx + 26 * u, hy - 34 * u]], 2 * u);
      break;
    }
    case "glass":
      p.poly([[hx - 9 * u, hy - 34 * u], [hx + 9 * u, hy - 34 * u], [hx + 7 * u, hy - 2 * u], [hx - 7 * u, hy - 2 * u]], "#d9f2f4", ow * 0.6);
      p.poly([[hx - 8 * u, hy - 20 * u], [hx + 8 * u, hy - 20 * u], [hx + 7 * u, hy - 3 * u], [hx - 7 * u, hy - 3 * u]], "#f0b53e", 0);
      p.poly([[hx - 9 * u, hy - 34 * u], [hx + 9 * u, hy - 34 * u], [hx + 7 * u, hy - 2 * u], [hx - 7 * u, hy - 2 * u]], null, ow * 0.6);
      break;
    case "phone":
      p.poly(rrect(hx - 11 * u, hy - 36 * u, hx + 11 * u, hy + 2 * u, 3 * u), "#23242c", ow * 0.6);
      p.poly(rrect(hx - 8 * u, hy - 32 * u, hx + 8 * u, hy - 2 * u, 2 * u), "#8ff3ea", 0);
      break;
    case "plate":
      p.ell(hx, hy - 4 * u, 34 * u, 10 * u, "#f7f6f0", ow * 0.6);
      p.ell(hx - 9 * u, hy - 7 * u, 8 * u, 4 * u, "#b5793c", 1.5 * u);
      p.ell(hx + 8 * u, hy - 5 * u, 6 * u, 3.5 * u, "#7c9a3a", 1.5 * u);
      p.ell(hx + 1 * u, hy - 2 * u, 5 * u, 3 * u, "#d6b26a", 1.5 * u);
      break;
    case "pan":
      p.ell(hx, hy - 6 * u, 30 * u, 12 * u, "#8b9396", ow * 0.6);
      p.ell(hx, hy - 7 * u, 22 * u, 8 * u, "#6b7275", 1.5 * u);
      p.band([[hx + 26 * u, hy - 6 * u], [hx + 58 * u, hy - 12 * u]], "#3b3f44", 5 * u, 1.5 * u, "round");
      break;
    case "pitchfork":
      p.band([[hx - 30 * u, hy + 120 * u], [hx + 22 * u, hy - 110 * u]], "#9a6a3a", 5 * u, 1.5 * u, "round");
      for (const k of [-1, 0, 1]) p.band([[hx + 22 * u + k * 6 * u, hy - 108 * u], [hx + 28 * u + k * 9 * u, hy - 140 * u]], "#a7b2b6", 2.4 * u, 1 * u, "round");
      p.band([[hx + 12 * u, hy - 108 * u], [hx + 34 * u, hy - 106 * u]], "#a7b2b6", 3 * u, 1 * u, "round");
      break;
    case "goblet":
      p.poly([[hx - 11 * u, hy - 40 * u], [hx + 11 * u, hy - 40 * u], [hx + 6 * u, hy - 20 * u], [hx - 6 * u, hy - 20 * u]], "#e0b040", ow * 0.6);
      p.ell(hx, hy - 39 * u, 10 * u, 3 * u, "#8a1f2e", 0);
      p.band([[hx, hy - 20 * u], [hx, hy - 4 * u]], "#e0b040", 3 * u, 1.2 * u);
      p.ell(hx, hy - 3 * u, 8 * u, 3 * u, "#e0b040", 1.6 * u);
      break;
    case "fiddle":
      p.ell(hx + 6 * u, hy + 4 * u, 20 * u, 28 * u, "#a8582a", ow * 0.6, 0, 360, -40);
      p.band([[hx + 14 * u, hy - 14 * u], [hx + 44 * u, hy - 48 * u]], "#3a2418", 5 * u, 1.2 * u);
      break;
    case "bread":
      p.ell(hx, hy - 8 * u, 22 * u, 13 * u, "#d99a4a", ow * 0.6);
      p.stroke([[hx - 8 * u, hy - 14 * u], [hx - 2 * u, hy - 4 * u]], 1.6 * u, "#a8682a"); p.stroke([[hx + 4 * u, hy - 15 * u], [hx + 10 * u, hy - 5 * u]], 1.6 * u, "#a8682a");
      break;
    case "sponge":
      p.poly(rrect(hx - 16 * u, hy - 14 * u, hx + 16 * u, hy + 4 * u, 4 * u), "#f2d54a", ow * 0.6);
      p.poly(rrect(hx - 16 * u, hy - 14 * u, hx + 16 * u, hy - 7 * u, 3 * u), "#4f9a4a", 0);
      for (const [dx, dy, r] of [[-20, -20, 6], [-8, -26, 4], [18, -18, 5]]) p.ell(hx + dx * u, hy + dy * u, r * u, r * u, "rgba(255,255,255,0.85)", 1.2 * u);
      break;
    case "fork":
      p.band([[hx, hy - 2 * u], [hx - 4 * u, hy - 30 * u]], "#c9ced2", 3 * u, 1.2 * u, "round");
      break;
  }
};

// ---------------------------------------------------------------------------
// One character, front (or 3/4 via facing) or back view
// ---------------------------------------------------------------------------
/** arm pose: elbow and hand offsets from the shoulder in head-heights (screen x: + = right); front = drawn over the body */
export type Arm = { e: P2; h: P2; front?: boolean; over?: boolean; prop?: PropK };
export type PersonOpts = {
  expr?: string; facing?: -1 | 0 | 1; mode?: "stand" | "sit" | "walk" | "run"; phase?: number; blink?: number; look?: number;
  tilt?: number; headTilt?: number; armL?: Arm; armR?: Arm; tears?: number; back?: boolean; seed?: number; light?: number;
  hideArms?: boolean;
  /** seated: extra leg length (person units below the sole) so the feet reach the floor; needs a taller card (see story.seated) */
  floor?: number;
  /** seated on something low (floor mattress): knees up, feet resting on the surface */
  low?: boolean;
  /** seated: direction the legs point (defaults to facing), e.g. toward the table when the body turns to camera */
  legFacing?: -1 | 0 | 1;
};

/** a simple head cloth (keffiyeh-like): covers the crown and falls to the shoulders, held by a band. */
const headCloth = (p: Pen, L: Look, H: any, hc: number, u: number, ow: number, facing: number, back: boolean) => {
  const c = L.cloth || "#efe4cc", x = 300 + 3 * u * facing;
  // the cloth falling behind the head to the shoulders
  if (back) {
    // tapered fall of cloth down the back of the head, gathered at the neck
    const tail: P2[] = [[x - H.a * 1.08, hc - 0.25 * H.b], [x + H.a * 1.08, hc - 0.25 * H.b], [x + H.a * 0.8, hc + 0.75 * H.b], [x + H.a * 0.45, hc + 1.12 * H.b], [x - H.a * 0.45, hc + 1.12 * H.b], [x - H.a * 0.8, hc + 0.75 * H.b]];
    p.poly(tail, shade(c, 0.95), ow * 0.8);
    for (const dx of [-0.35, 0.05, 0.4]) p.stroke([[x + dx * H.a, hc - 0.1 * H.b], [x + dx * H.a * 0.8, hc + 1.0 * H.b]], 2.2 * u, shade(c, 0.78));
  }
  // crown cap
  const cap: P2[] = [];
  for (let i = 0; i <= 20; i++) { const t = Math.PI * (1 + i / 20); cap.push([x + Math.cos(t) * H.a * 1.08, hc - 0.15 * H.b + Math.sin(t) * H.b * 1.05]); }
  p.poly(cap, shade(c, back ? 0.92 : 1), ow * 0.8);
  if (!back) for (const s of [-1, 1]) p.poly([[x + s * H.a * 1.08, hc - 0.2 * H.b], [x + s * H.a * 0.9, hc - 0.2 * H.b], [x + s * H.a * 1.0, hc + 1.0 * H.b], [x + s * H.a * 1.22, hc + 1.05 * H.b]], shade(c, 0.9), ow * 0.7);
  // band
  p.band([[x - H.a * 1.06, hc - 0.55 * H.b], [x, hc - 0.62 * H.b], [x + H.a * 1.06, hc - 0.55 * H.b]], L.band || "#4a6a8a", 8 * u, 1.6 * u);
};

export const personMetrics = (L: Look, seed = 3) => {
  const Bd = BUILD[L.build], H = headBlob(seed, Bd.a, 0), HH = 2 * H.b;
  return { HH, u: (2 * H.a) / 100, Bd };
};

export const drawPerson = (p: Pen, L: Look, o: PersonOpts = {}) => {
  const { expr = "neutral", facing = 0, mode = "stand", phase = 0, blink = 0, look = 0, tilt = 0, headTilt = 0, tears = 0,
    back = false, seed = 3, light = DEF_LIGHT } = o;
  const Bd = BUILD[L.build], two = Math.PI * 2;
  const H = headBlob(seed, Bd.a, back ? 0 : facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  const walk = mode === "walk", run = mode === "run";
  const bob = walk ? 0.015 * tall * Math.cos(2 * two * phase) : run ? 0.03 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob - (run ? 0.02 * tall : 0);
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(L.pants, INK, 0.3), armCol = mix(L.robe || L.top, INK, 0.22), skin = L.skin;
  const legW = 7 * u, footW = 8 * u, armW = 8 * u;

  // ---- legs ----
  p.rot = null;
  if (mode === "sit") {
    const fl = o.floor ?? 0, facing = (o.legFacing ?? o.facing ?? 0) as number;
    for (const side of (facing ? [-facing, facing] : [-1, 1])) {
      if (o.low) {
        // sitting on a low surface: knees up, feet resting on the surface beside the hips
        const fd = facing || side, far = facing && side !== facing ? 1 : 0, dx = facing ? -facing * far * 6 * u : side * 4 * u;
        const col = far ? mix(legCol, INK, 0.25) : legCol;
        const h: P2 = [300 + fd * 8 * u + dx, hipY], kn: P2 = [300 + fd * (facing ? 60 : 26) * u + dx, hipY - 24 * u], f: P2 = [300 + fd * (facing ? 78 : 30) * u + dx, torsoBot - 3 * u];
        p.stroke([h, kn], legW, col);
        p.stroke([kn, f], legW, col);
        footStroke(p, [f[0] - fd * 3 * u, f[1]], [f[0] + fd * 11 * u, f[1] + 1 * u], footW, L.shoes);
      } else if (facing) {
        // seated side-on at a table: thighs run forward along the seat, shins drop under the table, toes forward
        const far = side === facing ? 0 : 1, dx = -facing * far * 5 * u, dy = -far * 2 * u;
        const h: P2 = [300 + facing * 4 * u + dx, hipY + dy], kn: P2 = [300 + facing * (fl ? 70 : 50) * u + dx, hipY + 2 * u + dy], f: P2 = [300 + facing * (fl ? 78 : 72) * u + dx, sole - 6 * u + fl];
        p.stroke([h, kn], legW, far ? mix(legCol, INK, 0.25) : legCol);
        p.stroke(curve(kn, [(kn[0] + f[0]) / 2 + facing * 2 * u, (kn[1] + f[1]) / 2], f), legW, far ? mix(legCol, INK, 0.25) : legCol);
        footStroke(p, [f[0] - facing * 3 * u, f[1]], [f[0] + facing * 11 * u, f[1] + 1 * u], footW, L.shoes);
      } else {
        // seated, seen from the front: legs hang straight down from the seat edge, slightly apart, toes forward
        const h: P2 = [300 + side * 13 * u, hipY], k: P2 = [300 + side * 17 * u, (hipY + sole + fl) / 2], f: P2 = [300 + side * 18 * u, sole - 6 * u + fl];
        p.stroke(curve(h, k, f), legW, legCol);
        footStroke(p, [f[0] - side * 4 * u, f[1]], [f[0] + side * 8 * u, f[1] + 1 * u], footW, L.shoes);
      }
    }
  } else {
    const Lf = walk ? (facing ? 40 : 34) : run ? (facing ? 150 : 95) : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * Lf;
      const kick = run ? Math.cos(two * (phase + ph)) * 26 * u : 0;
      const fwd = run && facing ? facing : 0;
      const step = walk && facing ? Math.cos(two * (phase + ph)) * 9 * u * facing : 0; // a short stride; the legs stay apart and never cross
      const hx = 300 + side * 15 * u, fx = fwd ? 300 + side * 6 * u + fwd * kick * 2.6 : 300 + side * 20 * u + kick + step, fy = sole - 4 * u - up;
      const k: P2 = fwd ? [(hx + fx) / 2 + fwd * up * 0.42, (hipY + fy) / 2 - up * 0.28] : [(hx + fx) / 2 + side * (1.5 * u + up * 0.16) + (walk && facing ? facing * up * 0.5 : 0), (hipY + fy) / 2 - up * 0.18];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      const fs = back ? -1 : 1;
      footStroke(p, [fx - side * 3 * u * fs, fy], [fx + side * 13 * u * fs, fy + 0.5 * u], footW, L.shoes);
    }
  }

  if (L.skirt && mode !== "sit") {
    const top = hipY - 0.1 * HH, bot = sole - 0.55 * Bd.legs * HH;
    p.poly([[300 - 19 * u, top], [300 + 19 * u, top], [300 + 30 * u, bot], [300 - 30 * u, bot]], L.skirt, 4 * u);
  }
  // ---- upper body (rotates about the hips) ----
  const sway = walk ? 1.0 * Math.sin(two * phase) : run ? 2.2 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const T = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: L.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * (back ? 0 : facing), rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * (back ? 0 : facing), tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const sw = walk ? Math.sin(two * phase) : run ? Math.sin(two * phase) : 0;
  const defaultArm = (side: number): Arm => {
    if (mode === "sit") return { e: [side * 0.33, 0.4], h: [side * 0.28, 0.85] };
    if (run) { const s = side * sw; return { e: [side * 0.3, 0.32 - 0.12 * s], h: [side * 0.12 - 0.05 * s, 0.05 - 0.22 * s] }; }
    const fwd = side < 0 ? -sw : sw;
    return { e: [side * 0.33, 0.48], h: [side * (0.36 - 0.03 * fwd), 0.92 - Math.abs(fwd) * 0.04] };
  };
  const armPts = (side: number, a: Arm): [P2, P2, P2] => {
    const S = sh(side);
    return [S, [S[0] + a.e[0] * HH, S[1] + a.e[1] * HH], [S[0] + a.h[0] * HH, S[1] + a.h[1] * HH]];
  };
  const arms = ([-1, 1] as const).map((side) => {
    const a = (side < 0 ? o.armL : o.armR) ?? defaultArm(side);
    return { a, pts: armPts(side, a) };
  });
  const drawArm = (x: { a: Arm; pts: [P2, P2, P2] }) => {
    p.stroke(curve(x.pts[0], x.pts[1], x.pts[2]), armW + 3.5 * u, INK);
    p.stroke(curve(x.pts[0], x.pts[1], x.pts[2]), armW, armCol);
    if (x.a.prop) drawProp(p, x.a.prop, x.pts[2], u, ow);
    p.dot(x.pts[2][0], x.pts[2][1], 6.5 * u, INK);
    p.dot(x.pts[2][0], x.pts[2][1], 4.6 * u, skin);
    if (L.ring && x === arms[1]) { p.dot(x.pts[2][0] + 2 * u, x.pts[2][1] + 1 * u, 2.4 * u, "#ffd24a"); p.dot(x.pts[2][0] + 1.4 * u, x.pts[2][1] + 0.2 * u, 0.9 * u, "#ffffff"); }
  };
  if (!o.hideArms) for (const x of arms) if (!x.a.front) drawArm(x);

  // torso
  p.gradFill(tp, L.top, mul(L.top, SH_CLOTH), light);
  p.clip(tp, () => {
    if (!back && L.hood) {
      // kangaroo pocket + drawstrings
      const py = torsoBot - 0.36 * HH;
      p.poly(rrect(tcx - 0.55 * T.a, py - 0.15 * HH, tcx + 0.55 * T.a, py + 0.12 * HH, 8 * u), shade(L.top, 0.9), 2.2 * u);
      for (const s of [-1, 1]) {
        p.stroke([[tcx + s * 9 * u, chin + 0.05 * HH], [tcx + s * 10 * u, chin + 0.36 * HH]], 2.6 * u, "#f4efe2");
        p.dot(tcx + s * 10 * u, chin + 0.37 * HH, 3 * u, "#f4efe2");
      }
    }
    if (back && L.hood) {
      p.poly([[tcx - 0.62 * T.a, chin - 0.05 * HH], [tcx + 0.62 * T.a, chin - 0.05 * HH], [tcx + 0.3 * T.a, chin + 0.42 * HH], [tcx, chin + 0.5 * HH], [tcx - 0.3 * T.a, chin + 0.42 * HH]],
        shade(L.top, 0.88), 2.4 * u);
    }
    if (L.cardigan && !back) {
      p.poly([[tcx - 0.42 * T.a, chin - 0.1 * HH], [tcx + 0.42 * T.a, chin - 0.1 * HH], [tcx, chin + 0.55 * HH]], L.shirt!, 2 * u);
      for (const s of [-1, 1]) p.poly([[tcx, chin + 0.02 * HH], [tcx + s * 0.4 * T.a, chin - 0.06 * HH], [tcx + s * 0.22 * T.a, chin + 0.12 * HH]], "#ffffff", 1.8 * u);
      for (let i = 0; i < 3; i++) { const y = chin + 0.62 * HH + i * 0.2 * HH; p.dot(tcx + 1.5 * u, y, 3.6 * u, INK); p.dot(tcx + 1.5 * u, y, 2.6 * u, "#c9a46a"); }
      p.stroke([[tcx, chin + 0.55 * HH], [tcx, torsoBot + 0.1 * HH]], 2 * u, shade(L.top, 0.7));
      for (const s of [-1, 1]) p.stroke([[tcx + s * 0.35 * T.a, torsoBot - 0.32 * HH], [tcx + s * 0.75 * T.a, torsoBot - 0.32 * HH]], 2 * u, shade(L.top, 0.7));
    }
    if (L.robe) {
      for (const s of [-1, 1]) {
        const panel: P2[] = [[tcx + s * 1.2 * T.a, chin - 0.2 * HH], [tcx + s * 0.18 * T.a, chin - 0.05 * HH], [tcx + s * 0.32 * T.a, torsoBot + 0.2 * HH], [tcx + s * 1.2 * T.a, torsoBot + 0.2 * HH]];
        p.poly(panel, back ? L.robe : L.robe, 0);
        if (!back) p.stroke([panel[1], panel[2]], 5 * u, L.plainRobe ? shade(L.robe, 0.75) : "#e8c050");
      }
      if (back) p.poly([[tcx - 1.2 * T.a, chin - 0.2 * HH], [tcx + 1.2 * T.a, chin - 0.2 * HH], [tcx + 1.2 * T.a, torsoBot + 0.2 * HH], [tcx - 1.2 * T.a, torsoBot + 0.2 * HH]], L.robe, 0);
    }
    if (L.dirty) {
      for (const [dx, dy, r] of [[-0.4, 0.5, 9], [0.35, 0.8, 7], [0.1, 0.25, 6], [-0.15, 1.0, 8]] as const)
        p.ell(tcx + dx * T.a, chin + dy * HH, r * u, r * 0.7 * u, "#7a6236", 0);
    }
  });
  p.inkRing(tp, ow, thick);
  // hood collar around the neck (front)
  if (L.hood && !back) {
    const pts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI * (i / 16); pts.push([tcx - Math.cos(t) * 0.62 * T.a, chin - 0.04 * HH + Math.sin(t) * 0.12 * HH]); }
    p.band(pts, shade(L.top, 0.92), 0.1 * HH, 2 * u, "round");
  }
  if (!o.hideArms) for (const x of arms) if (x.a.front && !x.a.over) drawArm(x);

  // ---- head ----
  const Ah = A + headTilt;
  const cp = (() => { const [x, y] = [300, chin]; if (!A) return [x, y]; const c = Math.cos(rad(A)), s = Math.sin(rad(A)); return [300 + (x - 300) * c - (y - hipY) * s, hipY + (x - 300) * s + (y - hipY) * c]; })();
  p.rot = Ah ? [rad(Ah), 300, chin, cp[0] - 300, cp[1] - chin] : null;
  const hp = blobPts(300, hc, H);
  if (L.long) { const lp = ellPts(300, hc + 0.35 * H.b, H.a * 1.18, H.b * 1.22); p.poly(lp, L.hair, ow * 0.8); }
  if (back) {
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.clip(hp, () => p.ell(300, hc - 0.1 * H.b, H.a * 1.2, H.b * 0.98, L.hair, 0));
    p.inkRing(hp, ow, thick);
    if (L.messy) messyTufts(p, H, hc, u, ow, L.hair, true);
    if (L.hat === "cloth") headCloth(p, L, H, hc, u, ow, 0, true);
    p.rot = null;
    return;
  }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  if (L.beard) {
    p.clip(hp, () => {
      const bx = 300 + 6 * u * facing;
      const bp = ellPts(bx, hc + 0.86 * H.b, H.a * 0.96, H.b * 0.5);
      p.shadedFill(bp, L.beard!, mul(L.beard!, [0.86, 0.85, 0.9]), light, H.a);
      p.arc(bx, hc + 0.86 * H.b, H.a * 0.96, H.b * 0.5, 192, 348, 2.6 * u, mul(L.beard!, [0.62, 0.6, 0.66]));
    });
  }
  if (L.messy) messyTufts(p, H, hc, u, ow, L.hair, false);
  hairCap(p, hp, H, hc, u, L.hair, L.beard ? 0.6 : 0.5, facing, !!L.messy, light);
  p.inkRing(hp, ow, thick);
  faceFront(p, 300, hc, W, expr, facing, look, blink, false, skin, undefined, false);
  if (L.hat === "cloth") headCloth(p, L, H, hc, u, ow, facing, false);
  if (L.hat === "straw") {
    p.ell(300 + 4 * u * facing, hc - 0.55 * H.b, H.a * 1.55, H.b * 0.22, "#e8cf7a", ow * 0.8);
    p.poly(rrect(300 - 0.72 * H.a, hc - 1.25 * H.b, 300 + 0.72 * H.a, hc - 0.55 * H.b, 22 * u), "#e8cf7a", ow * 0.8);
    p.band([[300 - 0.72 * H.a, hc - 0.68 * H.b], [300 + 0.72 * H.a, hc - 0.68 * H.b]], "#a8442e", 7 * u, 1.4 * u);
  }
  if (tears > 0) {
    const fx = 300 + 7 * u * facing;
    for (const side of [-1, 1]) {
      const x = fx + side * 13 * u + side * 3 * u, y0 = hc + 9 * u, t = (tears + (side > 0 ? 0.45 : 0)) % 1;
      p.stroke([[x, y0], [x + side * 1.5 * u, y0 + 22 * u]], 3.6 * u, "#9fd8ff");
      p.ell(x + side * 2 * u, y0 + 16 * u + t * 30 * u, 4.2 * u, 6 * u, "#9fd8ff", 1.8 * u);
    }
  }
  // arms raised over the face (eating, covering the mouth) are drawn last
  if (!o.hideArms && arms.some((x) => x.a.over)) { p.rot = A ? [rad(A), 300, hipY] : null; for (const x of arms) if (x.a.over) drawArm(x); }
  p.rot = null;
};

/** spiky messy crown: tufts behind the hair cap (bases hidden by the cap) */
const messyTufts = (p: Pen, H, hc: number, u: number, ow: number, col: string, back: boolean) => {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = rad(200 + (140 * i) / (n - 1)), jit = ((i * 37) % 7) / 7;
    const bx = 300 + Math.cos(a) * H.a * 0.92, by = hc + Math.sin(a) * H.b * 0.92;
    const tx = 300 + Math.cos(a + rad(6 - 12 * jit)) * H.a * (1.22 + 0.1 * jit), ty = hc + Math.sin(a) * H.b * (1.2 + 0.12 * jit);
    const nx = -Math.sin(a), ny = Math.cos(a);
    p.poly([[bx - nx * 14 * u, by - ny * 14 * u], [tx, ty], [bx + nx * 14 * u, by + ny * 14 * u]], col, ow * 0.75);
  }
  if (back) p.ell(300, hc - 0.05 * H.b, H.a * 0.9, H.b * 0.8, col, 0);
};
/** hair cap clipped to the head: top of the head down to a scalloped hairline (cutK = fraction of b above centre) */
const hairCap = (p: Pen, hp: P2[], H, hc: number, u: number, col: string, cutK: number, facing: number, messy: boolean, light: number) => {
  const cut = hc - cutK * H.b, edge: P2[] = [], n = messy ? 7 : 5;
  for (let i = 0; i <= n * 4; i++) {
    const t = i / (n * 4), x = 300 - 1.15 * H.a + t * 2.3 * H.a;
    const dip = messy ? Math.abs(Math.sin(t * n * Math.PI)) * 13 * u : Math.abs(Math.sin(t * n * Math.PI)) * 5 * u;
    const side = Math.max(0, Math.abs(x - 300 - 10 * u * facing) / H.a - 0.72) * 1.6 * H.b; // sideburns drop at the temples
    edge.push([x, cut + dip + side]);
  }
  const pts: P2[] = [[300 - 1.3 * H.a, hc - 1.4 * H.b], [300 + 1.3 * H.a, hc - 1.4 * H.b], ...edge.reverse()];
  p.clip(hp, () => {
    p.shadedFill(pts, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.stroke(edge, 2.6 * u, INK);
  });
};
/** two fringe strands over the forehead */
const fringe = (p: Pen, H, hc: number, u: number, ow: number, col: string, facing: number) => {
  const y0 = hc - H.b * 0.55, x0 = 300 + 8 * u * facing;
  p.poly([[x0 - 24 * u, y0 - 6 * u], [x0 - 4 * u, y0 - 4 * u], [x0 - 18 * u, y0 + 16 * u]], col, ow * 0.7);
  p.poly([[x0 - 2 * u, y0 - 6 * u], [x0 + 22 * u, y0 - 6 * u], [x0 + 12 * u, y0 + 13 * u]], col, ow * 0.7);
};

// ---------------------------------------------------------------------------
// Two-person cards (design 800 x 1000): the embrace, and walking home together (from behind)
// ---------------------------------------------------------------------------
export const HUG_W = 800;
export const drawHug = (p: Pen, o: { danielExpr: string; fatherExpr: string; tears: number; blinkD?: number; blinkF?: number; light?: number; sway?: number }) => {
  const g = p.g, light = o.light ?? DEF_LIGHT, s = o.sway ?? 0;
  // Daniel (right, facing left), arms mostly hidden behind his father
  g.save(); g.translate(100 + 115, 0);
  drawPerson(p, DANIEL_WORN, { expr: o.danielExpr, facing: -1, tears: o.tears, blink: o.blinkD, light, tilt: -4 + s, headTilt: -6,
    armL: { e: [-0.35, 0.25], h: [-0.7, 0.3] }, armR: { e: [0.2, 0.45], h: [0.05, 0.75] } });
  g.restore();
  // Father (left, facing right) holding him tight: right arm across Daniel's back in front
  g.save(); g.translate(100 - 95, 12);
  drawPerson(p, FATHER, { expr: o.fatherExpr, facing: 1, tears: o.tears * 0.8 + 0.3, blink: o.blinkF, light, tilt: 5 - s, headTilt: 7,
    armL: { e: [-0.3, 0.45], h: [-0.15, 0.8] }, armR: { e: [0.5, 0.25], h: [0.95, 0.2], front: true } });
  g.restore();
  // Daniel's hand over his father's shoulder
  const { HH, u } = personMetrics(FATHER);
  // only the hand shows, gripping the top of the shoulder (the arm is behind the father's back); no floating sleeve
  const hx = 100 - 95 + 300 - 0.3 * HH, hy = 975 - 1.32 * HH - 1.15 * HH + 0.1 * HH + 12;
  p.dot(hx, hy, 6.5 * u, INK); p.dot(hx, hy, 4.6 * u, DANIEL_WORN.skin);
};

export const drawTogetherBack = (p: Pen, o: { phase: number; light?: number }) => {
  const g = p.g, light = o.light ?? DEF_LIGHT;
  g.save(); g.translate(100 + 105, 0);
  drawPerson(p, DANIEL_WORN, { back: true, mode: "walk", phase: o.phase + 0.25, light, tilt: -2 });
  g.restore();
  g.save(); g.translate(100 - 95, 14);
  drawPerson(p, FATHER, { back: true, mode: "walk", phase: o.phase, light, tilt: 3, armR: { e: [0.4, -0.05], h: [0.85, 0.0], front: true } });
  g.restore();
};

/** welcome-home toast (design 800 x 1000): the father raises a goblet, his arm round his son in the best robe */
export const drawToast = (p: Pen, o: { fatherExpr: string; danielExpr: string; raise: number; blinkD?: number; blinkF?: number; tears?: number; light?: number }) => {
  const g = p.g, light = o.light ?? DEF_LIGHT, k = o.raise;
  g.save(); g.translate(100 + 120, 0);
  drawPerson(p, DANIEL_ROBE, { expr: o.danielExpr, facing: -1, blink: o.blinkD, light, tilt: -2, headTilt: -4, tears: o.tears || 0,
    armR: { e: [0.3, 0.2 - 0.3 * k], h: [0.15, -0.15 - 0.45 * k], front: true, prop: "goblet" } });
  g.restore();
  g.save(); g.translate(100 - 100, 10);
  drawPerson(p, FATHER, { expr: o.fatherExpr, facing: 1, blink: o.blinkF, light, tilt: 4, headTilt: 5,
    armL: { e: [-0.32, 0.2 - 0.3 * k], h: [-0.2, -0.2 - 0.5 * k], front: true, prop: "goblet" }, armR: { e: [0.5, 0.25], h: [0.98, 0.1], front: true } });
  g.restore();
};
