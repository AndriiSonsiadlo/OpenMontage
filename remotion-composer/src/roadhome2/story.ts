// @ts-nocheck
// Shot plan for "The Road Home" in the cartoon-short-kit look. Timed to the narration (../roadhome/timeline.json).
// Screen direction: home (the farmhouse at x = -36) is always screen-left; the city side is screen-right (+x).
// Every shot change has its own transition (TR): same-place changes are continuous camera moves, place changes use a
// compositor effect, and no effect is used twice.
import TL from "../roadhome/timeline.json";
import { drawPerson, drawHug, drawTogetherBack, drawToast, DANIEL, DANIEL_WORN, DANIEL_ROBE, FATHER, FRIEND_A, FRIEND_B, HUG_W } from "../channels/goodseed/kit/cast";
import { drawDog, DOG_W } from "../channels/goodseed/kit/animals";
import { fxPuff } from "../channels/goodseed/kit/toon";
import { mixLight } from "../channels/goodseed/kit/engine";

export const FPS = TL.fps;
const SHOT_LIST = TL.shots;
const LINES = TL.lines;

// ---------- motion helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const glide = (f, d, A, B, ease = smooth) => { const t = ease(f / Math.max(1, d)); return { pos: lerp3(A.pos, B.pos, t), look: lerp3(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t), up: A.up }; };
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (((f + seed * 13) % per) + per) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const swapBlink = (f, s) => { const k = f - s + 2; return k >= 0 && k < 4 ? [0.5, 1, 1, 0.5][k] : 0; };
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const fr = (x) => ((x % 1) + 1) % 1;
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** handheld / impact shake added to a camera */
const shake = (cam, f, amp, seed = 1) => ({ ...cam, pos: cam.pos.map((v, i) => v + amp * (Math.sin(f * (0.9 + i * 0.37) + seed * (i + 1)) * 0.6 + Math.sin(f * (2.3 + i * 0.71) + seed) * 0.4)), roll: (cam.roll || 0) + amp * 40 * Math.sin(f * 1.3 + seed) });

const clean = (t) => t.toLowerCase().replace(/[^a-z']/g, "");
const wordAt = (line, prefix) => { const w = LINES[line].words.find((x) => clean(x.text).startsWith(prefix)); return Math.round((w ? w.start : LINES[line].start) * FPS); };
const talkAt = (g, line, from) => {
  const t = g / FPS, ws = LINES[line].words, i0 = from ? Math.max(0, ws.findIndex((x) => clean(x.text).startsWith(from))) : 0;
  const w = ws.slice(i0).find((x) => t >= x.start && t <= x.end);
  if (!w) return null;
  return ["talkA", "talkB", "talkC", "talkB"][Math.floor((t - w.start) * 12) % 4];
};

// ---------- people + small actors ----------
const SU = 0.00225;
const SIT_DROP = 44 * SU;
const person = (L, key, o, x, y, z, extra = {}) => ({ key: `${key}|${JSON.stringify(o)}`, draw: (p) => drawPerson(p, L, o), x, y, z, ...extra });
/** a seated character on a taller card so the legs can reach the floor (y = where the plain card's bottom would be) */
const seated = (L, key, o, x, y, z, extra = {}) => {
  const k = 0.78, h = 2.25 / k, oo = { ...o, floor: Math.round(y / SU + 21) };
  return { key: `S${key}|${JSON.stringify(oo)}`, draw: (p) => { p.g.scale(k, k); drawPerson(p, L, oo); }, x, y: y - (h - 2.25), z, h, dw: 600 * k, ...extra, res: Math.round(((extra as any).res || 2000) / k) };
};
const personWide = (L, key, o, x, y, z, extra = {}) => ({ key: `W${key}|${JSON.stringify(o)}`, draw: (p) => { p.g.translate(100, 0); drawPerson(p, L, o); }, x, y, z, dw: 800, ...extra });
const dog = (o, x, z, extra = {}) => ({ key: `dog|${JSON.stringify(o)}`, draw: (p) => { p.g.translate(0, 500); drawDog(p, o); }, x, y: 0, z, dw: DOG_W, h: 1.05, res: 700, ...extra });
/** a skein of birds flying home (screen-left); flap 0..1 */
const birds = (f, x, y, z) => ({ key: `birds|${Math.floor(f / 3) % 4}`, x, y, z, dw: 1000, h: 6, res: 500, blob: false, shadow: false,
  draw: (p) => { const k = Math.floor(f / 3) % 4, w = [26, 10, -14, 10][k];
    for (let i = 0; i < 7; i++) { const bx = 120 + i * 110 + (i % 2) * 20, by = 300 + Math.abs(i - 3) * 60 + (i % 2) * 18;
      p.stroke([[bx - 40, by - w], [bx, by], [bx + 40, by - w]], 9, "#2a2234"); } } });
/** a banknote fluttering down (club) */
const note = (f, i, x0, z) => { const age = fr(f / 70 + hash(i)), y = 2.6 - age * 2.0, sw = Math.sin(f * 0.15 + i * 2) * 0.25;
  return { key: `note${i}`, x: x0 + sw, y, z, dw: 1000, h: 0.09, res: 120, blob: false, shadow: false, roll: Math.sin(f * 0.2 + i) * 0.9, alpha: age > 0.92 ? 0 : 1,
    draw: (p) => { p.poly([[40, 260], [960, 260], [960, 740], [40, 740]], "#8fc27a", 28); p.ell(500, 500, 130, 160, "#6aa858", 18); } }; };

// ---------- the guests and the feast (shared by every banquet shot so camera moves never pop) ----------
const SKINS = ["#ffdcbc", "#f5c9a0", "#e8b48a", "#c99067", "#8d5a3c", "#f7d0ad"];
const TOPS = ["#c4486b", "#3f78c2", "#5a9a6a", "#e6a823", "#8a5ac9", "#d9653a", "#2f8a8a", "#b8a46a", "#e07a9a", "#4a6aa8"];
const HAIRS = ["#4b2d1f", "#1f1a1c", "#d9a64a", "#bdb9b1", "#8a3a1f", "#3a2a20"];
const guestLook = (i) => {
  const kid = i % 7 === 5;
  return { skin: SKINS[i % SKINS.length], top: TOPS[(i * 3) % TOPS.length], pants: ["#2f3346", "#4a3a2a", "#34507e"][i % 3], shoes: "#3a2a20",
    hair: HAIRS[(i * 5) % HAIRS.length], build: kid ? "kid" : i % 4 === 2 ? "stout" : "adult", long: i % 3 === 1, skirt: i % 3 === 1 ? TOPS[(i * 7 + 2) % TOPS.length] : undefined,
    beard: i % 5 === 3 ? "#bdb9b1" : undefined, messy: i % 4 === 0 };
};
const SEATS = [-33.2, -32.15, -31.1, -30.05, -27.95, -26.9, -25.85];
const feastCast = (g, o = {}) => {
  const res = o.res || 1100, A = [];
  // seated guests behind the table, laughing / eating / talking
  SEATS.forEach((x, i) => {
    const L = guestLook(i), cyc = Math.floor((g + i * 23) / 34) % 4, raise = (g + i * 17) % 90 < 30;
    A.push(seated(L, `g${i}`, { mode: "sit", facing: i < 4 ? 1 : -1, expr: ["laugh", "joy", "runjoy", "warm"][cyc], blink: blinkAt(g, i + 3), seed: 4 + i,
      armR: raise ? { e: [0.32, 0.1], h: [0.25, -0.3], front: true, prop: "goblet" } : { e: [0.3, 0.42], h: [0.28, 0.6], front: true, prop: i % 2 ? "bread" : null } }, x, 0.49 - SIT_DROP, 5.3, { res }));
  });
  // the circle dance round the fire
  const F = [-21.0, 8.6];
  for (let i = 0; i < 6; i++) {
    const a = g * 0.035 + (i / 6) * Math.PI * 2, x = F[0] + Math.cos(a) * 1.75, z = F[1] + Math.sin(a) * 1.25, ph = fr(g / 22 + i * 0.37);
    const L = guestLook(i + 8), up = Math.sin(ph * Math.PI * 2) > 0;
    A.push(person(L, `d${i}`, { mode: "walk", phase: q(ph, 1), expr: i % 2 ? "laugh" : "runjoy", seed: 9 + i, blink: 0,
      armL: { e: [-0.32, up ? -0.1 : 0.2], h: [-0.45, up ? -0.55 : 0.0] }, armR: { e: [0.32, up ? 0.2 : -0.1], h: [0.45, up ? 0.0 : -0.55] } },
      x, Math.abs(Math.sin(ph * Math.PI * 2)) * 0.08, z, { res: 900, flip: Math.sin(a) > 0 }));
  }
  // fiddler, kids chasing, the dog
  A.push(person({ ...guestLook(20), hat: "straw" }, "fid", { facing: -1, expr: "joy", seed: 21, tilt: Math.sin(g * 0.3) * 3, blink: blinkAt(g, 21),
    armL: { e: [-0.25, 0.05], h: [0.0, -0.08], front: true, prop: "fiddle" }, armR: { e: [0.4, 0.15 + 0.08 * Math.sin(g * 0.6)], h: [0.05 + 0.25 * Math.sin(g * 0.6), 0.02], front: true } }, -23.4, 0, 10.4, { res: 900 }));
  for (let k = 0; k < 2; k++) { const a = -g * 0.05 + k * Math.PI, x = -28.6 + Math.cos(a) * 1.5, z = 8.7 + Math.sin(a) * 0.55;
    A.push(person({ ...guestLook(5 + k * 7), build: "kid" }, `kid${k}`, { mode: "run", phase: q(fr(g / 14 + k * 0.5), 1), expr: "runjoy", seed: 30 + k, facing: Math.sin(a) > 0 ? 1 : -1 }, x, 0, z, { res: 800 })); }
  A.push(dog({ mode: "stand", wag: q(fr(g / 8), 1) > 0.5 ? 1 : 0 }, -24.6, 7.9, { flip: true }));
  // father + son at the head of the table, the toast
  A.push({ key: `toast|${o.raise ?? 0}|${o.fe || "joy"}|${o.de || "laugh"}|${blinkAt(g, 2)}|${blinkAt(g, 5)}`, draw: (p) => drawToast(p, { fatherExpr: o.fe || "joy", danielExpr: o.de || "laugh", raise: o.raise ?? 0, blinkF: blinkAt(g, 2), blinkD: blinkAt(g, 5) }),
    x: -25.3, y: 0, z: 7.0, dw: HUG_W, res: o.toastRes || 1400 });
  return A;
};
const feastLights = (g) => {
  const fl = 0.8 + 0.2 * Math.sin(g * 0.7) + 0.1 * Math.sin(g * 1.9);
  return [{ pos: [-21, 1.2, 8.6], color: "#ff8a3a", i: 9 * fl, dist: 13 }, { pos: [-29, 2.2, 7.2], color: "#ffc070", i: 6, dist: 11 }, { pos: [-25, 3.6, 9.5], color: "#ffd8a0", i: 3.5, dist: 12 }];
};
const skyLanternState = (g0) => (film, f) => {
  film.skyLanterns.forEach((m, i) => {
    const age = (g0 - i * 5) / FPS; if (age < 0) return;
    m.visible = true; const sx = -30 + hash(i) * 10, sz = 4.5 + hash(i + 9) * 6;
    m.position.set(sx + age * (0.35 + hash(i + 3) * 0.3), 1.6 + age * (1.3 + hash(i + 5) * 0.5) + age * age * 0.2, sz - age * 0.25);
  });
};

// ---------- shots ----------
const KIT_F = [-0.95, 0, 0], KIT_D = [0.95, 0, 0], SEAT = 0.49;
const sitY = SEAT - SIT_DROP;
const fatherAtTable = (f, expr, extra = {}) => seated(FATHER, "F", { mode: "sit", facing: 1, expr, blink: blinkAt(f, 2), armL: { e: [0.02, 0.4], h: [0.36, 0.5], front: true }, armR: { e: [0.02, 0.4], h: [-0.28, 0.52], front: true }, ...extra }, KIT_F[0], sitY + 0.05, 0, { ry: 0 });
const WORKERS = [{ skin: "#e8b48a", top: "#c9b48a", pants: "#4a5a7a", shoes: "#4a2e1c", hair: "#3a2a20", build: "adult", hat: "straw" },
  { skin: "#c99067", top: "#9a3a2a", pants: "#3a3a40", shoes: "#4a2e1c", hair: "#1f1a1c", build: "stout", hat: "straw", beard: "#3a2a20" },
  { skin: "#f5c9a0", top: "#5a7a4a", pants: "#6e4a2c", shoes: "#4a2e1c", hair: "#c98a3a", build: "adult", long: true }];

const S = {
  // 0: intro. Golden hour on the road to the house; lamps lit, birds cross, gold dust. Title is an overlay; zoom-through into the kitchen
  sh00: (f, d) => ({
    set: "country", light: "golden", porch: true, lamps: 22,
    cam: glide(f, d, { pos: [-5.5, 1.1, 4.6], look: [-36, 5.4, 2.4], fov: 46 }, { pos: [-12.5, 1.6, 4.4], look: [-36, 5.6, 2.4], fov: 46 }),
    actors: [birds(f * 0.6, -24 - (f / FPS) * 1.2, 7.4, -6)],
    dof: { focus: 20, cinf: 2 },
    streak: 0.4, glow: 0.45,
    fx: { motes: 0.55, motesCol: "#ffe2a8", motesUp: 0.25, leak: 0.25, leakCol: "#ffb070", fade: 1 - smooth(ramp(f, 0, 12)) },
  }),
  // 1a: the ask. Opens out of black on a rack focus; lamp dust hangs in the warm light.
  sh01a: (f, d) => ({
    set: "kitchen", light: "home",
    cam: glide(f, d, { pos: [0.1, 1.4, 2.9], look: [0.55, 1.12, 0], fov: 42 }, { pos: [0.3, 1.38, 2.45], look: [0.75, 1.14, 0], fov: 40 }),
    actors: [
      fatherAtTable(f, "warm"),
      seated(DANIEL, "D", { mode: "sit", facing: -1, expr: f < 40 ? "cocky" : "neutral", blink: blinkAt(f, 5), headTilt: -3, armL: { e: [-0.4, 0.3], h: [-0.36 - 0.16 * smooth(ramp(f, 4, 30)), 0.14 - 0.1 * smooth(ramp(f, 4, 30))], front: true }, armR: { e: [0.22, 0.38], h: [-0.22, 0.44], front: true } }, KIT_D[0], sitY + 0.05, 0, { ry: 0 }),
    ],
    dof: { focus: lerp(0.9, 3.0, smooth(ramp(f, 0, 26))), cinf: lerp(14, 6, smooth(ramp(f, 0, 26))) },
    fx: { motes: 0.35, motesCol: "#ffd9a0", motesUp: 0.3 },
  }),
  // 1b: the father's face falls on "alive"; the lamp dims and the dust stops glowing
  sh01b: (f, d, w) => {
    const s = w("s01", "alive") - 3, k = ramp(f, s, s + 25);
    return {
      set: "kitchen", light: "home", lightMod: { sunI: lerp(1.9, 1.2, k), gain: "#" + ["fff0dc", "f0e4d8"][k > 0.5 ? 1 : 0] },
      fill: { pos: [0, 1.7, 0.3], color: "#ffc27a", i: lerp(1.6, 0.8, k) },
      cam: glide(f, d, { pos: [-0.2, 1.38, 2.6], look: [-0.95, 1.2, 0], fov: 34 }, { pos: [-0.35, 1.37, 2.2], look: [-0.95, 1.2, 0], fov: 33 }),
      actors: [fatherAtTable(f, f < s ? "warm" : "sad", { blink: Math.max(blinkAt(f, 2), swapBlink(f, s)), headTilt: f < s ? 0 : 4 }),
        seated(DANIEL, "D", { mode: "sit", facing: -1, expr: "neutral", blink: blinkAt(f, 5), armL: { e: [-0.4, 0.3], h: [-0.52, 0.04], front: true }, armR: { e: [0.22, 0.38], h: [-0.22, 0.44], front: true } }, KIT_D[0], sitY + 0.05, 0, { ry: 0 })],
      dof: { focus: 2.5, cinf: 10 },
      fx: { motes: 0.35 * (1 - k), motesCol: "#ffd9a0", motesUp: 0.3 },
    };
  },
  // 2a: low insert. The envelope slides across the table.
  sh02a: (f, d) => {
    const k = smooth(ramp(f, 0, d - 4));
    return {
      set: "kitchen", light: "home", lightMod: { sunI: 1.2 },
      cam: glide(f, d, { pos: [-0.5, 1.16, 1.25], look: [-0.5, 0.96, 0], fov: 38 }, { pos: [-0.2, 1.14, 1.15], look: [-0.22, 0.96, 0], fov: 36 }),
      actors: [personWide(FATHER, "F", { mode: "sit", facing: 1, expr: "sad", blink: blinkAt(f, 2), armR: { e: [0.4, 0.12], h: [0.55 + 0.5 * k, 0.1], front: true, prop: "envelope" }, armL: { e: [0.02, 0.36], h: [0.3, 0.44], front: true } }, KIT_F[0], sitY + 0.05, 0, { ry: 0 })],
      dof: { focus: 1.4, cinf: 9 },
    };
  },
  // 2b: Daniel grinning with the envelope, turned toward the city (screen-right); cold city light on him
  sh02b: (f, d) => ({
    set: "kitchen", light: "home", lightMod: { sun: "#cfe9f0", az: 340, el: 25 },
    cam: glide(f, d, { pos: [0.65, 1.38, 2.7], look: [0.95, 1.2, 0], fov: 34 }, { pos: [0.75, 1.36, 2.3], look: [0.95, 1.2, 0], fov: 33 }),
    actors: [seated(DANIEL, "D", { mode: "sit", facing: 1, legFacing: -1, expr: "cocky", blink: blinkAt(f, 5), armR: { e: [0.3, 0.3], h: [0.12, 0.08], front: true, prop: "envelope" } }, KIT_D[0], sitY + 0.05, 0, { ry: 0 })],
    dof: { focus: 2.6, cinf: 9 },
    fx: { chroma: 0.003 * ramp(f, 10, 37) },
  }),
  // 3a: the club. A toast; the inheritance literally rains down; strobe + colour fringing on the beat
  sh03a: (f, d) => {
    const up = smooth(ramp(f, 3, 16));
    const toast = (s) => ({ e: [s * 0.35, -0.05 - 0.15 * up], h: [s * 0.3, -0.35 - 0.3 * up], prop: "glass" });
    const beat = (f % 15) < 2;
    return {
      set: "club", light: "club",
      state: (film) => { film.beams.forEach((b, i) => { b.rotation.z = Math.sin(f * 0.07 + i * 2) * 0.5 + (i ? -0.3 : 0.3); b.visible = true; }); film.neon.forEach((n, i) => (n.visible = (f + i * 5) % 18 < 14)); film.glasses.forEach((gl) => { gl.visible = true; gl.rotation.z = 0; }); },
      cam: glide(f, d, { pos: [-0.25, 1.36, 2.3], look: [0, 1.2, -1.0], fov: 46 }, { pos: [0.25, 1.36, 2.15], look: [0, 1.2, -1.0], fov: 45 }),
      actors: [
        seated(FRIEND_A, "A", { mode: "sit", facing: 1, expr: "laugh", blink: blinkAt(f, 7), armR: toast(1), seed: 6 }, -0.62, 0.45 - SIT_DROP, -1.2),
        seated(FRIEND_B, "B", { mode: "sit", facing: -1, expr: "runjoy", blink: blinkAt(f, 9), armL: toast(-1), seed: 4 }, 0.62, 0.45 - SIT_DROP, -1.2),
        seated(DANIEL, "D", { mode: "sit", facing: 0, expr: "runjoy", blink: blinkAt(f, 5), armR: toast(1) }, 0, 0.45 - SIT_DROP, -1.0),
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => note(f, i, -0.9 + i * 0.3, -0.6 + hash(i) * 0.5)),
      ],
      fill: { pos: [0, 1.8, 0.8], color: "#9b6bff", i: 1.2 + 0.5 * Math.sin(f * 0.4) },
      flash: beat ? 0.08 : 0,
      dof: { focus: 3.3, cinf: 7 },
      fx: { chroma: beat ? 0.012 : 0.004, motes: 0.5, motesCol: "#b58bff", motesUp: -0.6 },
    };
  },
  // 3b: same booth, empty; one neon tube left; one note on the floor
  sh03b: (f, d) => ({
    set: "club", light: "clubEmpty",
    state: (film) => { film.beams.forEach((b) => (b.visible = false)); film.neon.forEach((n, i) => (n.visible = i === 1 && (f % 40 > 3))); film.glasses.forEach((gl, i) => { gl.rotation.z = i % 2 ? Math.PI / 2 : 0; }); },
    cam: glide(f, d, { pos: [0.25, 1.36, 2.15], look: [0, 1.2, -1.0], fov: 45 }, { pos: [0.2, 1.34, 1.85], look: [0, 1.2, -1.0], fov: 43 }),
    actors: [seated(DANIEL, "D", { mode: "sit", facing: 0, expr: "lost", blink: blinkAt(f, 5) }, 0, 0.45 - SIT_DROP, -1.0),
      { key: "floornote", x: 0.6, y: 0.01, z: 0.3, flat: true, rot: 0.5, dw: 1000, h: 0.1, res: 120, blob: false, shadow: false, draw: (p) => { p.poly([[40, 260], [960, 260], [960, 740], [40, 740]], "#8fc27a", 28); } }],
    dof: { focus: 3.0, cinf: 7 },
    fx: { motes: 0.25, motesCol: "#9fb8d0", motesUp: 0.15 },
  }),
  // 3c: close on Daniel and the phone glow (the camera pushes through from 3b)
  sh03c: (f, d) => ({
    set: "club", light: "clubEmpty", fill: { pos: [0, 1.0, -0.6], color: "#8ff3ea", i: 2.2 + 0.3 * Math.sin(f * 0.5) },
    state: (film) => { film.beams.forEach((b) => (b.visible = false)); film.neon.forEach((n, i) => (n.visible = i === 1)); },
    cam: glide(f, d, { pos: [0.08, 1.3, 1.35], look: [0, 1.1, -1.0], fov: 34 }, { pos: [0.06, 1.28, 1.0], look: [0, 1.08, -1.0], fov: 33 }),
    actors: [seated(DANIEL, "D", { mode: "sit", facing: 0, expr: "lost", blink: blinkAt(f, 5), headTilt: 0, armR: { e: [0.2, 0.42], h: [-0.02, 0.52], front: true, prop: "phone" }, armL: { e: [-0.2, 0.42], h: [-0.08, 0.6], front: true } }, 0, 0.45 - SIT_DROP, -1.0)],
    dof: { focus: 2.2, cinf: 12 },
  }),
  // 4a: back kitchen, scrubbing pans (worn hoodie); handheld; steam rising off the sink
  sh04a: (f, d) => {
    const a = f * 0.55, cx = Math.cos(a), cy = Math.sin(a);
    const suds = [0, 1, 2, 3].map((i) => { const age = fr(f / 40 + i * 0.25); return { key: `sud${i}`, x: -0.05 + 0.3 * hash(i + Math.floor(f / 40 + i * 0.25)), y: 0.95 + age * 0.55, z: 0.05, h: 0.05, res: 120, blob: false, shadow: false, alpha: age > 0.85 ? 0 : 0.9,
      draw: (p) => { p.ell(500, 500, 330, 330, "rgba(240,250,255,0.35)", 34); p.ell(400, 390, 90, 70, "rgba(255,255,255,0.9)", 0); } }; });
    return {
      set: "backKitchen", light: "cold",
      cam: shake(glide(f, d, { pos: [0.05, 1.62, 2.35], look: [0.12, 1.12, -0.45], fov: 42 }, { pos: [0.1, 1.58, 2.0], look: [0.12, 1.12, -0.45], fov: 40 }), f, 0.005),
      actors: [person(DANIEL_WORN, "D", { facing: 0, expr: "tired", blink: blinkAt(f, 5), headTilt: 5, armL: { e: [-0.34, 0.34], h: [-0.12, 0.5], front: true }, armR: { e: [0.34, 0.3], h: [0.08 + 0.07 * cx, 0.46 + 0.035 * cy], front: true, prop: "sponge" } }, 0.12, 0, -0.45), ...suds],
      dof: { focus: 1.9, cinf: 8 },
      fx: { motes: 0.4, motesCol: "#dfeef0", motesUp: 1.6 },
    };
  },
  // 4b: the alley behind the restaurant: on a crate beside the bus tub, eating what customers left. Fork goes plate -> mouth, he chews.
  sh04b: (f, d) => {
    const c = ((f + 6) % 44) / 44, up = c < 0.28 ? smooth(c / 0.28) : c < 0.42 ? 1 : c < 0.7 ? 1 - smooth((c - 0.42) / 0.28) : 0;
    const chew = c >= 0.38 && c < 0.8 ? (Math.floor(f / 4) % 2 ? "eat" : "ashamed") : up > 0.8 ? "eat" : "ashamed";
    return {
      set: "alley", light: "night", lightMod: { hemi: 1.05, sunI: 1.2 },
      cam: glide(f, d, { pos: [0.3, 1.45, 2.9], look: [0.0, 1.0, -0.3], fov: 42 }, { pos: [0.22, 1.42, 2.5], look: [-0.02, 1.02, -0.3], fov: 40 }),
      actors: [person(DANIEL_WORN, "D", { facing: 0, expr: chew, blink: blinkAt(f, 5), headTilt: 4,
        armL: { e: [-0.3, 0.38], h: [0.2, 0.56], front: true, prop: "plate" },
        armR: { e: [lerp(0.3, 0.34, up), lerp(0.38, 0.22, up)], h: [lerp(-0.1, -0.4, up), lerp(0.5, 0.02, up)], front: true, over: up > 0.35, prop: "fork" } }, -0.1, 0, 0.05, { ry: 0 })],
      dof: { focus: 1.9, cinf: 10 },
      fx: { motes: 0.25, motesCol: "#ffd9a0", motesUp: 0.6, grain: 0.03 },
    };
  },
  // 5a: night, the tiny rented room, rain on the glass
  sh05a: (f, d) => ({
    set: "room", light: "night",
    cam: glide(f, d, { pos: [1.45, 1.35, 2.5], look: [-0.2, 0.75, -0.8], fov: 44 }, { pos: [1.2, 1.3, 2.1], look: [-0.25, 0.75, -0.8], fov: 42 }),
    actors: [person(DANIEL_WORN, "D", { mode: "sit", low: true, facing: 1, expr: "tired", blink: blinkAt(f, 5), armR: { e: [0.3, 0.14], h: [0.27, 0.27], front: true } }, -0.45, 0.22 - SIT_DROP, -0.75), rain(f, 0.9, 1.75, -1.44)],
    dof: { focus: 2.7, cinf: 5 },
  }),
  // 5b: push in on the realization; the memory of home opens above him (workers at a full table, the estate in sun)
  sh05b: (f, d, w, g) => {
    const s = w("s05", "workers") - 3, k = ramp(f, s, s + 30), m0 = w("s05", "even") - 4;
    const st = {
      set: "room", light: f < s ? "night" : "nightWarm", fill: { pos: [0.5, 1.3, 0.2], color: "#ffb45e", i: 0.4 + 1.8 * k + (f < 6 ? 2.5 * (1 - f / 6) : 0) },
      cam: glide(f, d, { pos: [-0.25, 1.15, 1.7], look: [-0.45, 1.02, -0.75], fov: 36 }, { pos: [-0.33, 1.12, 1.2], look: [-0.45, 1.0, -0.75], fov: 35 }),
      actors: [person(DANIEL_WORN, "D", { mode: "sit", low: true, facing: 0, expr: f < s ? "lost" : "realize", blink: Math.max(blinkAt(f, 5), swapBlink(f, s)), headTilt: f < s ? -3 : 2, look: f > m0 ? 0.6 : 0 }, -0.45, 0.22 - SIT_DROP, -0.75), rain(f, 0.9, 1.75, -1.44)],
      dof: { focus: 2.1, cinf: 12 },
    };
    const it = smooth(ramp(f, m0, m0 + 16)) * (1 - smooth(ramp(f, d - 6, d + 4)));
    if (it > 0) st.overlay = { state: S.mem(f - m0, 60, g), t: it, at: [0.5, 0.84, 0.16] };
    return st;
  },
  // memory (inset only): the father's workers at a full table in front of the barn, cattle grazing, golden afternoon
  mem: (f, d, g) => ({
    set: "country", light: "golden", lightMod: { az: 120, el: 30 },
    cam: glide(f, d, { pos: [-19.0, 1.35, -3.4], look: [-19.0, 1.0, -7.2], fov: 46 }, { pos: [-19.0, 1.4, -3.9], look: [-19.0, 1.05, -7.2], fov: 44 }),
    actors: WORKERS.map((L, i) => seated(L, `w${i}`, { mode: "sit", facing: [1, 0, -1][i], expr: ["laugh", "runjoy", "joy"][(i + Math.floor(f / 20)) % 3], seed: 3 + i, blink: blinkAt(f, i),
      armR: i === 1 ? { e: [0.3, 0.1], h: [0.22, -0.25 + 0.1 * Math.sin(f * 0.3)], front: true, prop: "bread" } : { e: [0.3, 0.42], h: [0.28, 0.6], front: true, prop: i === 2 ? "goblet" : null } }, -19.8 + i * 0.8, 0.46 - SIT_DROP, -7.3, { res: 900 })),
    shadowAt: [-19, 0, -7], shadowExt: 8,
    dof: { focus: 3.6, cinf: 5 },
  }),
  // 6: rehearsing the speech to a cracked mirror; the strip light flickers
  sh06: (f, d, w, g) => {
    const tk = talkAt(g, "s06", "i'm");
    const o = { expr: tk || "ashamed", blink: blinkAt(f, 5), headTilt: 3, armL: { e: [-0.3, 0.5], h: [-0.2, 0.92] }, armR: { e: [0.3, 0.5], h: [0.2, 0.92] } };
    const fl = (f % 71) < 3 || (f % 71 > 5 && f % 71 < 7);
    return {
      set: "bath", light: "bath", lightMod: fl ? { hemi: 0.5, sunI: 0.5 } : {},
      cam: glide(f, d, { pos: [0.62, 1.72, 1.9], look: [-0.12, 1.55, -1.5], fov: 38 }, { pos: [0.5, 1.7, 1.45], look: [-0.12, 1.55, -1.5], fov: 36 }),
      actors: [
        person(DANIEL_WORN, "Dr", o, -0.15, 0, -1.7, { ry: 0, flip: true, blob: false, shadow: false }),
        person(DANIEL_WORN, "Db", { ...o, back: true, expr: "ashamed" }, -0.32, 0, 0.1),
      ],
      dof: { focus: 3.0, cinf: 6 },
      fx: { grain: 0.05 },
    };
  },
  // 7: the long road home at dusk; a crane drifts down; birds fly home ahead of him; sun flare
  sh07: (f, d) => {
    const x = 8 - (f / FPS) * 1.0;
    return {
      set: "country", light: "dusk",
      cam: glide(f, d, { pos: [17, 5.2, 13.5], look: [-12, 2.6, -2], fov: 46 }, { pos: [14.6, 3.1, 12.6], look: [-13, 2.2, -2], fov: 45 }),
      actors: [person(DANIEL_WORN, "D", { facing: -1, mode: "walk", phase: q(((f / FPS) * 1.0) / 1.6 % 1), expr: "tired" }, x, 0, 0.3), birds(f, -6 - f * 0.12, 14, -30)],
      shadowAt: [x, 0, 0], shadowExt: 14,
      dof: { focus: 18, cinf: 0 },
      streak: 0.5,
      fx: { motes: 0.25, motesCol: "#ffd9a0", motesUp: 0.2, leak: 0.25 },
    };
  },
  // 8a: from inside the house, the father stands; a tiny figure on the road; chimney smoke, cattle beyond the fence
  sh08a: (f, d) => {
    const st = smooth(ramp(f, 6, 30)), far = 6 - (f / FPS) * 0.6;
    return {
      set: "country", light: "dusk", cutaway: true,
      cam: glide(f, d, { pos: [-36.2, 2.05, 0.35], look: [6, 1.3, -0.6], fov: 48 }, { pos: [-35.9, 2.02, 0.32], look: [6, 1.3, -0.6], fov: 46 }),
      actors: [
        person(FATHER, "F", { mode: st < 0.5 ? "sit" : "stand", back: true }, lerp(-31.6, -31.15, st), st < 0.5 ? 0.25 + 0.42 - SIT_DROP : 0.25, -0.3),
        person(DANIEL_WORN, "D", { facing: -1, mode: "walk", phase: q((f / FPS) / 1.6 % 1), expr: "tired" }, far, 0, 0.3),
      ],
      shadowAt: [-31, 0, -0.3], shadowExt: 6,
      dof: { focus: 4.2, cinf: 3 },
    };
  },
  // 8b: close on the father: squint, then he SEES him (dolly-zoom: the world stretches behind him)
  sh08b: (f, d, w) => {
    const s = w("s08", "saw") + 1, k = smooth(ramp(f, s - 2, s + 16));
    const fov = lerp(22, 42, k), dist = 1.95 * Math.tan((33 * Math.PI) / 360) / Math.tan((fov * Math.PI) / 360), dir = [0.937, 0.15, 0.35];
    const ctr = [-31.6, 1.55, -0.3], pre = 0.15 * (1 - ramp(f, 0, s));
    return {
      set: "country", light: "dusk", lightMod: { az: 20, el: 14 },
      cam: { pos: [ctr[0] + dir[0] * (dist + pre), ctr[1] + 0.2, ctr[2] + dir[2] * (dist + pre)], look: ctr, fov },
      actors: [person(FATHER, "F", { facing: 1, expr: f < s ? "squint" : "hope", blink: Math.max(blinkAt(f, 2), swapBlink(f, s)), headTilt: f < s ? -3 : 0 }, -31.6, 0.25, -0.3)],
      shadowAt: [-31.6, 0, -0.3], shadowExt: 4,
      dof: { focus: dist, cinf: 12 },
      fx: { leak: 0.35 * k, leakCol: "#ffb070", chroma: 0.006 * Math.sin(Math.PI * k) },
    };
  },
  // 9: HERO. He ran. FOV punch, speed lines, shake; the dog runs with him; dust puffs; cattle look up
  sh09: (f, d) => {
    const x = -27 + (f / FPS) * 3.2, ph = ((f / FPS) * 3.2) / 1.5, punch = Math.exp(-f / 5);
    const puffs = [0, 1, 2].map((i) => { const age = ((f + i * 6) % 18) / 18; return { key: `puff${Math.floor(age * 6)}`, draw: (p) => fxPuff(p, age), x: x - 0.4 - age * 1.0 - i * 0.2, y: 0.02, z: 0.1, h: 0.6 + age * 0.4, blob: false, shadow: false, alpha: 0.85, res: 600 }; });
    return {
      set: "country", light: "golden",
      cam: shake({ pos: [x + 1.3, 1.2, 3.0], look: [x + 0.25, 1.05, 0], fov: 42 + 24 * punch, roll: -2 }, f, 0.012 + 0.05 * punch, 3),
      actors: [person(FATHER, "F", { facing: 1, mode: "run", phase: q(ph % 1), expr: "runjoy", tilt: 9, blink: 0 }, x, 0, 0), ...puffs,
        dog({ mode: "run", phase: q(fr((f / FPS) * 3.2 / 1.1), 1) }, x - 0.05 + 0.15 * Math.sin(f * 0.2), 0.95)],
      shadowAt: [x, 0, 0], shadowExt: 5,
      dof: { focus: 3.6, cinf: 7 },
      fx: { lines: 0.25 + 0.6 * punch, ctr: [0.55, 0.45], motes: 0.3, motesCol: "#ffe0a0", motesUp: 0.4, zb: 0.04 * punch },
    };
  },
  // 10: HERO. The embrace; Daniel mid-speech, then he breaks. Gold dust in the air, flare across the sun
  sh10: (f, d) => {
    const br = Math.round(d * 0.45);
    return {
      set: "country", light: "golden", lightMod: { az: 255, el: 12 },
      cam: glide(f, d, { pos: [-10.0, 1.42, 3.1], look: [-10.0, 1.22, 0], fov: 42 }, { pos: [-10.0, 1.42, 2.45], look: [-10.0, 1.25, 0], fov: 38 }, easeOut),
      actors: [{ key: `hug|${f < br ? "a" : "b"}|${q(fr(f / 30), 1)}|${blinkAt(f, 2)}`, draw: (p) => drawHug(p, { danielExpr: f < br ? "plead" : "cry", fatherExpr: "joy", tears: q(fr(f / 30), 1), blinkD: swapBlink(f, br), blinkF: blinkAt(f, 2), sway: Math.sin(f * 0.1) * 1.2 }), x: -10, y: 0, z: 0, dw: HUG_W }],
      shadowAt: [-10, 0, 0], shadowExt: 4,
      dof: { focus: 2.6, cinf: 9 },
      streak: 0.6, glow: 0.5,
      fx: { motes: 0.55, motesCol: "#ffe2a8", motesUp: 0.25 },
    };
  },
  // 11: the camera arcs around the embrace to the father's face, tears of joy
  sh11: (f, d, w) => {
    // close on the father, then at "He was waiting for his son" the camera swings over to frame both faces
    const s2 = w("s11", "he") - 8, k2 = smooth(ramp(f, s2, s2 + 26)), f1 = Math.min(f, s2);
    const a = lerp(-0.35, -0.05, smooth(f1 / s2)), r = lerp(2.2, 1.9, smooth(f1 / s2));
    const close = { pos: [-10.2 + Math.sin(a) * r, 1.52, Math.cos(a) * r], look: [-10.21, 1.36, 0], fov: 33 };
    const t2 = clamp((f - s2) / Math.max(1, d - s2));
    const two = { pos: [lerp(-9.7, -9.74, t2), 1.46, lerp(2.7, 2.45, t2)], look: [-9.94, 1.32, 0], fov: 38 };
    return {
      set: "country", light: "golden", lightMod: { az: 255, el: 10, sunI: 3.3 },
      cam: { pos: lerp3(close.pos, two.pos, k2), look: lerp3(close.look, two.look, k2), fov: lerp(close.fov, two.fov, k2) },
      actors: [{ key: `hug11|${q(fr(f / 30), 1)}|${blinkAt(f, 2)}`, draw: (p) => drawHug(p, { danielExpr: "cry", fatherExpr: "joy", tears: q(fr(f / 30), 1), blinkF: 0, sway: Math.sin(f * 0.08) }), x: -10, y: 0, z: 0, dw: HUG_W }],
      shadowAt: [-10, 0, 0], shadowExt: 4,
      dof: { focus: lerp(r, 2.5, k2), cinf: 14 },
      streak: 0.7, glow: 0.5,
      fx: { motes: 0.5, motesCol: "#ffe2a8", motesUp: 0.2, leak: 0.2 },
    };
  },
  // 12: walking home together at dusk; time-lapse to night: the road lanterns light one by one toward them,
  //     stars come out, fireflies; the banquet already glows beside the house
  sh12: (f, d, w, g) => {
    const x = -18 - (f / FPS) * 0.8, k = smooth(f / d), up = smooth(ramp(f, 8, d - 4));
    return {
      set: "country", light: mixLight("sunset", "twilight", k), feast: true, porch: true, lamps: Math.floor(lerp(0, 22, smooth(ramp(f, 10, d - 20)))),
      cam: { pos: [lerp(x + 3.4, x + 1.2, up), lerp(1.75, 7.8, up), lerp(0.3, 3.6, up)], look: [lerp(-36, -31, up), lerp(2.6, 0.9, up), lerp(-1.2, 4.2, up)], fov: lerp(44, 50, up) },
      actors: [{ key: `back|${q(((f / FPS) * 0.8 / 1.4) % 1)}`, draw: (p) => drawTogetherBack(p, { phase: q(((f / FPS) * 0.8 / 1.4) % 1) }), x, y: 0, z: 0, dw: HUG_W },
        dog({ mode: "run", phase: q(fr((f / FPS) * 2.6 / 1.1), 1) }, x - 1.2 - (f / FPS) * 1.6, 0.9, { flip: true }),
        ...feastCast(g, { raise: 0, fe: "joy", de: "joy", res: 500, toastRes: 700 }).filter((a) => !/^(toast|dog)/.test(String(a.key)))],
      lights: feastLights(g).map((l) => ({ ...l, i: l.i * lerp(0.2, 0.8, k) })),
      shadowAt: [x - 4, 0, 2], shadowExt: 12,
      dof: { focus: lerp(4.5, 14, up), cinf: lerp(4, 2, up) },
      streak: 0.4, glow: 0.5,
      fx: { motes: 0.5 * k, motesCol: "#d8ff8a", motesUp: 0.1, leak: 0.2 * (1 - k), leakCol: "#ffb070" },
    };
  },
  // 13a: the banquet. Rise from behind the bonfire over the dancers to the long table, the house lit beyond
  sh13a: (f, d, w, g) => ({
    set: "country", light: "feast", feast: true, night: true, porch: true, lamps: 22, moonDir: [0.6, 0.35, -0.7],
    cam: glide(f, d, { pos: [-17.2, 0.9, 12.6], look: [-22.5, 1.2, 8.0], fov: 50 }, { pos: [-17.6, 3.3, 14.2], look: [-27.5, 1.3, 5.8], fov: 48 }),
    actors: feastCast(g, { raise: 0, fe: "joy", de: "laugh" }),
    lights: feastLights(g),
    shadowAt: [-27, 0, 7], shadowExt: 10,
    dof: { focus: lerp(6, 9.5, f / d), cinf: 4 },
    fx: { motes: 0.7, motesCol: "#ffa040", motesUp: 2.2 },
  }),
  // 13b: the toast: the father raises his cup, his son in the best robe with a ring on his hand
  sh13b: (f, d, w, g) => {
    const rz = smooth(ramp(f, 4, 22));
    return {
      set: "country", light: "feast", feast: true, night: true, porch: true, lamps: 22, moonDir: [0.6, 0.35, -0.7],
      cam: glide(f, d, { pos: [-24.5, 1.45, 10.3], look: [-25.35, 1.35, 7.0], fov: 38 }, { pos: [-24.6, 1.48, 9.9], look: [-25.35, 1.38, 7.0], fov: 37 }),
      actors: feastCast(g, { raise: q(rz, 1), fe: "joy", de: f > 20 ? "joy" : "laugh", toastRes: 2000 }),
      lights: feastLights(g),
      shadowAt: [-25.3, 0, 7], shadowExt: 6,
      dof: { focus: 3.1, cinf: 13 },
      streak: 0.45,
      fx: { motes: 0.6, motesCol: "#ffa040", motesUp: 2.0 },
    };
  },
  // 13c: pull back and rise into the night: sky lanterns lift off, the lit road runs out to the horizon. Fade.
  sh13c: (f, d, w, g) => ({
    set: "country", light: "feast", feast: true, night: true, porch: true, lamps: 22, moonDir: [0.5, 0.3, -0.8],
    cam: glide(f, d, { pos: [-24.4, 1.9, 11.0], look: [-25.6, 1.6, 7.0], fov: 40 }, { pos: [-38.0, 7.5, 15.5], look: [-2.0, 6.2, -6.0], fov: 54 }, (t) => smooth(t * 0.92)),
    actors: feastCast(g, { raise: 1, fe: "joy", de: "joy", res: 700, toastRes: 1100 }),
    lights: feastLights(g),
    state: skyLanternState(f + 30),
    shadowAt: [-27, 0, 7], shadowExt: 12,
    dof: { focus: 12, cinf: 3 },
    fx: { motes: 0.5, motesCol: "#ffa040", motesUp: 2.0},
  }),
  // 14: outro hold: same night sky, lanterns keep rising; text is an overlay
  sh14: (f, d, w, g) => {
    const d13 = SHOT_LIST.find((x) => x.id === "sh13c").dur, c0 = glide(d13 * 0.92 / 0.92, d13, { pos: [-24.4, 1.9, 11.0], look: [-25.6, 1.6, 7.0], fov: 40 }, { pos: [-38.0, 7.5, 15.5], look: [-2.0, 6.2, -6.0], fov: 54 }, (t) => smooth(t * 0.92));
    const k = f / d;
    return {
      set: "country", light: "feast", feast: true, night: true, porch: true, lamps: 22, moonDir: [0.5, 0.3, -0.8],
      cam: { pos: [c0.pos[0] - 0.9 * k, c0.pos[1] + 0.5 * k, c0.pos[2] + 0.6 * k], look: c0.look, fov: c0.fov },
      actors: feastCast(g, { raise: 1, fe: "joy", de: "joy", res: 700, toastRes: 1100 }),
      lights: feastLights(g),
      state: skyLanternState(f + 30 + d13),
      shadowAt: [-27, 0, 7], shadowExt: 12,
      dof: { focus: 12, cinf: 3 },
      fx: { motes: 0.5, motesCol: "#ffa040", motesUp: 2.0, fade: smooth(ramp(f, d - 14, d)) },
    };
  },
};

// rain streaks on the window glass (drawn card, fixed to the window plane)
const rain = (f, x, y, z) => ({
  key: `rain${f % 8}`, x, y: y - 0.55, z: z + 0.01, ry: 0, h: 1.15, blob: false, shadow: false, alpha: 0.75, res: 1000,
  draw: (p) => { for (let i = 0; i < 26; i++) { const sx = ((i * 97) % 520) + 40, sp = 1 + ((i * 7) % 5) * 0.2, sy = (((f * 22 * sp + i * 173) % 1100) + 1100) % 1100 - 100; p.stroke([[sx, sy], [sx - 4, sy + 70]], 5, "rgba(210,232,255,0.8)"); } },
});

// ---------- transitions (keyed by the incoming shot; len in frames, centred on the cut) ----------
// move = one continuous camera move inside the same place (actors swap at the midpoint, hidden by motion blur)
// mode = compositor effect (engine COMPOSITE): 2 zoom punch, 3 whip pan, 5 glitch, 6 ember disintegrate, 8 screen glow,
// 9 clock wipe, 10 rain drip, 11 lightning, 12 mirror shatter, 13 bloom, 14 carousel, 15 split screen, 16 impact, 18 tilt push, 19 bokeh
const TR = {
  sh01a: { mode: 7, len: 16, ctr: [0.5, 0.45] },
  sh01b: { move: true, len: 16, arc: [0.25, 0.04, 0.1] },
  sh02a: { move: true, len: 14, arc: [0, -0.12, 0] },
  sh02b: { mode: 3, len: 10 },
  sh03a: { mode: 5, len: 12 },
  sh03b: { mode: 6, len: 20 },
  sh03c: { move: true, len: 14 },
  sh04a: { mode: 8, len: 16, ctr: [0.5, 0.42] },
  sh04b: { mode: 9, len: 16, ctr: [0.5, 0.5] },
  sh05a: { mode: 10, len: 18 },
  sh05b: { mode: 11, len: 14 },
  sh06: { mode: 12, len: 22, ctr: [0.6, 0.62] },
  sh07: { mode: 13, len: 18, ctr: [0.5, 0.6] },
  sh08a: { move: true, len: 26, arc: [0, 4.5, 0] },
  sh08b: { mode: 21, len: 16, ctr: [0.54, 0.5] },
  sh09: { mode: 2, len: 8, ctr: [0.5, 0.5] },
  sh10: { mode: 16, len: 12, ctr: [0.5, 0.55] },
  sh11: { move: true, len: 22, arc: [-0.2, 0.05, 0.15] },
  sh12: { mode: 18, len: 16 },
  sh13a: { mode: 19, len: 26 },
  sh13b: { move: true, len: 18, arc: [0.3, 0.4, 0.4] },
  sh13c: { move: true, len: 20 },
};
export const TRANSITIONS = TR;

const mixCam = (A, B, t, arc) => {
  const s = Math.sin(Math.PI * t);
  return { pos: lerp3(A.pos, B.pos, t).map((v, i) => v + (arc ? arc[i] * s : 0)), look: lerp3(A.look, B.look, t), fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll || 0, B.roll || 0, t), up: A.up };
};

export const TOTAL = TL.totalFrames;
const shotState = (sh, g) => {
  const f = g - sh.from;
  const w = (line, word) => wordAt(line, word) - sh.from;
  const st = S[sh.id](f, sh.dur, w, g);
  st.id = sh.id;
  return st;
};
/** frame g -> { A, B?, mode, t, ctr, fx, inset } for Film.render */
export const stateAt = (g) => {
  const i = Math.max(0, SHOT_LIST.findIndex((s) => g >= s.from && g < s.from + s.dur));
  const idx = g >= SHOT_LIST[SHOT_LIST.length - 1].from ? SHOT_LIST.length - 1 : i;
  const sh = SHOT_LIST[idx], nxt = SHOT_LIST[idx + 1];
  let prev = null, next = null;
  if (nxt && TR[nxt.id] && g >= nxt.from - TR[nxt.id].len / 2) { prev = sh; next = nxt; }
  else if (idx > 0 && TR[sh.id] && g < sh.from + TR[sh.id].len / 2) { prev = SHOT_LIST[idx - 1]; next = sh; }
  if (prev) {
    const tr = TR[next.id], t = clamp((g - (next.from - tr.len / 2)) / tr.len);
    const A = shotState(prev, g), B = shotState(next, g);
    if (tr.move) {
      const e = smooth(t), base = t < 0.5 ? A : B;
      base.cam = mixCam(A.cam, B.cam, e, tr.arc);
      base.dof = { focus: lerp(A.dof?.focus ?? 5, B.dof?.focus ?? 5, e), cinf: lerp(A.dof?.cinf ?? 0, B.dof?.cinf ?? 0, e) };
      const fx = { ...(base.fx || {}) }; fx.zb = (fx.zb || 0) + 0.07 * Math.sin(Math.PI * t); fx.ctr = [0.5, 0.5];
      delete base.overlay;
      return { A: base, fx };
    }
    delete A.overlay; delete B.overlay;
    return { A, B, mode: tr.mode, t, ctr: tr.ctr, fx: { ...((t < 0.5 ? A.fx : B.fx) || {}), fade: 0 } };
  }
  const cur = shotState(sh, g);
  if (cur.overlay) return { A: cur, B: cur.overlay.state, mode: 22, t: cur.overlay.t, inset: cur.overlay.at, fx: cur.fx };
  return { A: cur, fx: cur.fx };
};
