// The Lost Sheep (GoodSeed Short), 59.5 s, 9:16. Shot plan: studio-data/projects/goodseed-lost-sheep-short (scene_plan).
// sh02 is the approved motion sample, played uncut through its own timeline (LostSheepSample.at).
// Every walking card has an id and a move, and every shot carries its next frame, so the engine and
// scripts/check_walk.mjs can prove nothing walks backward on screen.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, Sequence, Audio, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import { Film, WILDS, mixLight, Pen, PROP_AT, drawLamb, drawPerson, drawCarry, drawWolf, drawGoat, drawCamel, drawHeron, drawGlow, drawOwl, wolfEye, VerseOverlay, GOODSEED_AMBER,
  SHEPHERD, ONLOOKER, FRIEND_A, FRIEND_B, LAMB_W, WOLF_W, GOAT_W, CAMEL_W, HERON_W, OWL_W } from "../kit";
import { at as sampleAt } from "./LostSheepSample";
import { loadNunito } from "../../../lib/localFonts";
import WORDS from "./lostSheepWords.json";
import SFX from "./lostSheepSfx.json";

const { fontFamily: NUNITO } = loadNunito(["900"]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const V = (a: number[], b: number[], t: number) => a.map((x, i) => lerp(x, b[i], t));
const W = WILDS, H = (x: number, z: number) => Math.max(0, W.H(x, z)), pz = W.pz;

// ---- timeline (frames at 30 fps)
// v3 (80 s): sh04 is the walk (forest-shot code below still uses sh05/sh08 as the clearing and home origins)
const S = { sh01: 0, sh02: 69, sh03: 519, sh04: 825, sh05: 918, sh08: 1350, end: 2078 };
export const SHORT_FRAMES = S.end;

// ---- cards
const WALK = 1.3 / 30; // shepherd walking speed, metres per frame
const shepPose = (o: any) => (p: any) => drawPerson(p, SHEPHERD, o);
const lanternArm = { e: [-0.3, 0.3], h: [-0.45, 0.25], front: true, prop: "lantern" } as any;
const staffArm = { e: [0.35, 0.3], h: [0.3, 0.1], front: true, prop: "staff" } as any;
const shep = (key: string, o: any, x: number, y: number, z: number, extra: any = {}) => ({ id: "shep", key: "shep-" + key, draw: shepPose(o), x, y, z, ground: y, ...extra });
const lamb = (id: string, o: any, x: number, y: number, z: number, move?: number[], h = 2.3) =>
  ({ id, key: id + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 540); drawLamb(p, o); }, x, y, z, ground: y, dw: LAMB_W, h, res: 1100, move });
const wolf = (id: string, o: any, x: number, y: number, z: number, move?: number[]) =>
  ({ id, key: id + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 545); drawWolf(p, o); }, x, y, z, ground: y, dw: WOLF_W, h: 3.1, res: 1100, move });
const goat = (id: string, o: any, x: number, y: number, z: number, move?: number[]) =>
  ({ id, key: id + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 545); drawGoat(p, o); }, x, y, z, ground: y, dw: GOAT_W, h: 2.1, res: 900, move });
const camel = (o: any, x: number, y: number, z: number) => ({ key: "camel" + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 135); drawCamel(p, o); }, x, y, z, ground: y, dw: CAMEL_W, h: 2.6, res: 900 });
const heron = (o: any, x: number, y: number, z: number, move?: number[]) =>
  ({ id: "heron", key: "heron" + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 285); drawHeron(p, o); }, x, y, z, ground: 0, dw: HERON_W, h: 1.6, res: 900, move, blob: !move });
const neighbour = (id: string, L: any, o: any, x: number, z: number, move?: number[]) =>
  ({ id, key: id + JSON.stringify(o), draw: (p: any) => drawPerson(p, L, o), x, y: 0, z, move, front: !!move });

// ---- the lantern: a soft halo card and a warm point light, both placed on the drawn lantern of a card
const lanternCache: Record<string, number[]> = {};
const lanternIn = (key: string, draw: (p: any) => void) => {
  if (typeof document === "undefined") return [300, 600]; // the walk check runs in Node: the glow position does not matter there
  if (!lanternCache[key]) { const c = document.createElement("canvas"); c.width = 600; c.height = 1000; delete PROP_AT.lantern; draw(new Pen(c.getContext("2d")!)); lanternCache[key] = PROP_AT.lantern ? [...PROP_AT.lantern] : [300, 600]; }
  return lanternCache[key];
};
const lanternGlow = (card: any, cam: any, k = 1) => {
  const [X, Y] = lanternIn(card.key, card.draw), h = card.h || 2.25, w = (h * (card.dw || 600)) / 1000;
  const ry = Math.atan2(cam.pos[0] - card.x, cam.pos[2] - card.z), side = (X / (card.dw || 600) - 0.5) * w * (card.flipped ? -1 : 1);
  const x = card.x + Math.cos(ry) * side, z = card.z - Math.sin(ry) * side, y = card.y + h * (0.975 - Y / 1000);
  const toCam = new THREE.Vector3(cam.pos[0] - x, 0, cam.pos[2] - z).normalize().multiplyScalar(0.08);
  return { halo: { key: "lhalo", draw: (p: any) => { p.g.scale(1000 / 256, 1000 / 256); drawGlow(p.g, "rgba(255,190,110,0.95)"); }, x: x + toCam.x, y: y - 0.62 * 0.475 * k, z: z + toCam.z, dw: 1000, h: 0.62 * k, res: 256, emissive: 1.4, additive: true, blob: false, shadow: false, order: 4 },
    light: { pos: [x, y + 0.1, z + 0.15], color: "#ffb060", i: 4.2 * k, dist: 11 } };
};
// cards that face their motion are flipped by the engine; the glow needs to know the same flip
const facingFlip = (move: number[] | undefined, cam: any, x: number, z: number) => {
  if (!move) return false; const c = new THREE.PerspectiveCamera(cam.fov, 1080 / 1920, 0.05, 1500); c.position.set(...(cam.pos as [number, number, number])); c.lookAt(...(cam.look as [number, number, number])); c.updateMatrixWorld();
  const p0 = new THREE.Vector3(x, 1, z).project(c), p1 = new THREE.Vector3(x + move[0], 1 + move[1], z + move[2]).project(c); return p1.x - p0.x < 0;
};

// ---- shared helpers for the night: lightning, rain, glowing points on cards
const flashAt = (g: number, at0: number) => Math.max(0, 1 - Math.abs(g - at0) / 3) * (g >= at0 - 3 ? 1 : 0);
const stormRain = (c: number[]) => ({ at: [c[0], 0, c[2] - 6], box: [26, 14, 22], n: 2200, speed: 15, len: 0.55, slant: -2.5, alpha: 0.42 });
const rainOf = (c: number[], k: number) => (k > 0.02 ? { ...stormRain(c), alpha: 0.42 * k, n: Math.round(2200 * k) + 10 } : null);
// a point drawn on a card (design units of its canvas, 1000 high) in world space; same placement as lanternGlow
const cardPoint = (card: any, cam: any, X: number, Y: number) => { const h = card.h || 2.25, dw = card.dw || 600, w = (h * dw) / 1000;
  const ry = Math.atan2(cam.pos[0] - card.x, cam.pos[2] - card.z), side = (X / dw - 0.5) * w * (card.flipped ? -1 : 1);
  return [card.x + Math.cos(ry) * side, card.y + h * (0.975 - Y / 1000), card.z - Math.sin(ry) * side]; };
const glowCard = (p: number[], cam: any, size: number, col: string, k = 1.6) => { const d = new THREE.Vector3(cam.pos[0] - p[0], cam.pos[1] - p[1], cam.pos[2] - p[2]).normalize().multiplyScalar(0.12);
  return { key: "glow" + col, draw: (q: any) => { q.g.scale(1000 / 256, 1000 / 256); drawGlow(q.g, col); }, x: p[0] + d.x, y: p[1] + d.y - 0.475 * size, z: p[2] + d.z, dw: 1000, h: size, res: 256, emissive: k, additive: true, blob: false, shadow: false, order: 4 }; };
// a wolf card plus the glow of its eyes. flip: which way it faces when standing (true = left); moving wolves face their motion.
const wolfCard = (id: string, o: any, x: number, y: number, z: number, cam: any, flip: boolean, move?: number[], alpha = 1) => {
  const c: any = { ...wolf(id, o, x, y, z, move), alpha, ...(move ? {} : { flip }) }; c.flipped = move ? facingFlip(move, cam, x, z) : flip;
  const [ex, ey] = wolfEye(o), eye = cardPoint(c, cam, ex, ey + 545);
  return { card: c, eye, glow: null }; };
const owl = (o: any, x: number, y: number, z: number, move?: number[]) =>
  ({ id: "owl", key: "owl" + JSON.stringify(o), draw: (p: any) => { p.g.translate(0, 600); drawOwl(p, o); }, x, y, z, ground: y, dw: OWL_W, h: 1.3, res: 700, move, blob: false, shadow: false });

// ---- sh01: storm hook in the dark forest. Push in on the lamb under the roots; lightning shows three pairs of eyes in the trees.
const FX = W.flamb[0], FZ = W.flamb[2];
const sh01 = (g: number): any => {
  const t = sm(g / 69), fl = flashAt(g, 30) + 0.6 * flashAt(g, 38);
  const cam = { pos: V([240.25, 0.55, -2.2], [240.2, 0.5, -2.9], t), look: [240.1, 1.5, -12], fov: 60 };
  const ws = [["h1", 237.8, -10.2, false], ["h2", 241.2, -10.4, true], ["h3", 242.8, -9.8, true]].map(([id, x, z, fp]: any, k) =>
    wolfCard(id, { crouch: 0.5, eyes: 1, snarl: 0.3 * fl, step: k * 0.3 }, x, 0, z, cam, fp, undefined, 0.35 + 0.65 * fl));
  return { set: "wilds", light: "forestStorm", lightMod: { hemi: 1.35 + fl * 1.1 }, cam, flash: fl * 0.02, rain: stormRain(cam.pos),
    actors: [lamb("hero", { mood: "lost", look: -0.3, dirty: 0.6, blink: g > 20 && g < 24 ? 1 : 0 }, FX, 0, FZ), ...ws.map((w) => w.card), ...ws.map((w) => w.glow).filter(Boolean)],
    dust: null, shadowAt: [FX, 0, FZ - 2], shadowExt: 12, dof: { focus: 3.2, cinf: 1.8 } };
};

// ---- sh03: the count at the barn gate at sunset. Three last sheep pass him into the fold; his hand stays up; the
// camera pushes past it to the empty path; he latches the gate, takes the lantern and walks off right.
const GX = -74, GZ = 4;
// the last three sheep are inside before the camera starts to follow him (g 96), so none of them slides backward on screen
const sheepIn = (g: number) => [0, 1, 2].map((k) => { const x = -68.5 - (g - k * 12) * 0.16; return { k, x, gone: x < GX - 0.3, alpha: sm((x - (GX - 0.3)) / 0.8) }; });
const sh03 = (g: number, co?: (g: number, cam: any) => any): any => {
  const push = sm((g - 52) / 34), leave = sm((g - 96) / 40);
  const sx = g < 100 ? -71.6 : -71.6 + (g - 100) * WALK, sz = 5.2;
  const counting = g < 84, hasLantern = g >= 92;
  const camPos = V(V([-66.6, 1.45, 9.6], [-67.6, 1.35, 8.4], sm(g / 52)), [-66.2, 1.5, 9.0], push * 0.5);
  let cam: any = { pos: [camPos[0] + leave * 3.2, camPos[1], camPos[2]], look: V(V([-73.4, 1.15, 4.4], [-60, 1.0, 4.6], push), [sx + 1.2, 1.05, sz], leave), fov: lerp(44, 40, push) };
  if (co) cam = co(g, cam);
  const pose = counting ? { expr: "squint", facing: -1, armR: { e: [0.4, 0.1], h: [0.5, -0.3], front: true } }
    : !hasLantern ? { expr: "sad", facing: 1, armR: staffArm } : { expr: "sad", facing: 1, mode: g >= 100 ? "walk" : "stand", phase: g >= 100 ? ((g - 100) / 22) % 1 : 0, armR: staffArm, armL: lanternArm };
  const move = g >= 100 ? [WALK * 30, 0, 0] : undefined, s = shep(JSON.stringify(pose).length + "-" + Math.round((pose as any).phase * 8 || 0) + (counting ? "c" : hasLantern ? "l" : "s"), { ...pose, phase: Math.round(((pose as any).phase || 0) * 16) / 16 }, sx, 0, sz, { move });
  const lit = hasLantern ? lanternGlow({ ...s, flipped: facingFlip(move, cam, sx, sz) }, cam, sm((g - 92) / 6)) : null;
  const sheep = sheepIn(g).filter((q) => !q.gone && q.x < -63.5).map((q) => ({ ...lamb("ewe" + q.k, { kind: [1, 0, 3][q.k], mood: "calm", step: Math.round(g / 2.5) / 8 }, q.x, 0, 4.7 - q.k * 0.25, [-4.8, 0, 0], 1.9), alpha: q.alpha }));
  return { set: "journey", light: "barnSunset", cam, village: true, flock: "fold", gateOpen: lerp(1.25, 0, sm((g - 84) / 10)), pegLantern: !hasLantern,
    actors: [s, ...sheep, ...(lit ? [lit.halo] : [])], lights: lit ? [lit.light] : [],
    dust: { at: [-72, 0, 6], box: [16, 4, 10], n: 500, size: 0.045, color: "#ffd8a0", glow: 1.3, drift: 0.25, rise: 0.03, seed: 3 },
    shadowAt: [-71, 0, 5], shadowExt: 10, dof: { focus: 5.5, cinf: 2.0 } };
};

// ---- sh04: one walk to the right at night while the storm builds: clear pines with fireflies; dunes as the wind rises
// and far lightning flickers; the lake where the first rain breaks the moon's reflection; the canyon in a downpour, where a
// thunder crack sends two goats bolting past; then the dark forest, where an owl slips off its branch. Each place is
// joined by the weather itself: a gust of sand, a cloud over the moon, a sheet of rain, the forest closing in.
// The camera tracks a little slower than him, so he always moves forward on screen.
const SEG = [{ s: 0, x0: 6 }, { s: 50, x0: 58 }, { s: 110, x0: 107 }, { s: 190, x0: 139 }, { s: 246, x0: 207 }];
const JOINS = [[50, 24], [110, 25], [190, 10], [246, 26]]; // [walk frame, transition mode]
const segOf = (g: number) => (g >= 246 ? 4 : g >= 190 ? 3 : g >= 110 ? 2 : g >= 50 ? 1 : 0);
// the storm as one value per frame: 0 clear .. 1 full storm; rain 0..1; lightning flashes
const walkWeather = (i: number, g: number) => {
  const storm = [0, 0.45 * sm((g - 50) / 60), 0.5 + 0.3 * sm((g - 150) / 40), 1, 1][i], rain = [0, 0, 0.6 * sm((g - 150) / 40), 1, 1][i];
  const fl = i === 1 ? 0.45 * flashAt(g, 92) : i === 3 ? flashAt(g, 212) + 0.5 * flashAt(g, 220) : i === 4 ? 0.6 * flashAt(g, 258) : 0;
  const L: any = i === 4 ? mixLight("forestStorm", "forestStorm", 0) : mixLight("nightWalk", "canyonStorm", storm);
  return { storm, rain, fl, light: { ...L, hemi: L.hemi + fl * 1.1, sunSize: (L.sunSize || 0) * 0.42 } };
};
const walkShot = (i: number, g: number, kk?: number, ex?: string): any => {
  const sg = SEG[i], k = kk ?? g - sg.s, sx = sg.x0 + k * WALK, sz = pz(sx), sy = H(sx, sz);
  const cx = sg.x0 - 0.9 + k * WALK * 0.8, cz = pz(cx) + 5.6, cy = Math.max(H(cx, cz), H(cx, pz(cx))) + 1.1;
  // each place has its own angle: pines side-on with trunks passing, dunes wide and high (him small on the crest),
  // lake low over the water, canyon a low hero angle in the rain, forest side-on again
  const VA = [{ dz: 5.6, dy: 1.1, fov: 46, ly: 1.25 }, { dz: 9.5, dy: 2.4, fov: 40, ly: 1.0 }, { dz: 4.6, dy: 0.5, fov: 50, ly: 1.4 }, { dz: 6.2, dy: 1.0, fov: 46, ly: 1.4 }, { dz: 5.6, dy: 1.1, fov: 46, ly: 1.25 }][i];
  const cz2 = pz(cx) + VA.dz, cy2 = Math.max(H(cx, cz2), H(cx, pz(cx))) + VA.dy;
  const cam = { pos: [cx, cy2, cz2], look: [cx + 1.3, sy + VA.ly, sz], fov: VA.fov };
  const wx = walkWeather(i, g);
  const gr = sg.s + k; // animals move in real time; the weather may run slower than the walk
  const ph = Math.round((((sg.s + k) / 22) % 1) * 16) / 16, swing = Math.sin(ph * Math.PI * 2);
  const pose = { expr: ex ?? (i >= 3 ? "stern" : "neutral"), facing: 1, mode: "walk", phase: ph, armR: { ...staffArm, h: [0.3 + 0.06 * swing, 0.1] }, armL: { ...lanternArm, e: [-0.3 - 0.05 * swing, 0.3], h: [-0.45 - 0.1 * swing, 0.25 - 0.03 * Math.abs(swing)] } };
  const move = [WALK * 30, 0, 0], s = shep("walk" + pose.phase + pose.expr, pose, sx, sy, sz, { move, yaw: 0.35 }); // turned a little toward his way
  const lit = lanternGlow({ ...s, flipped: facingFlip(move, cam, sx, sz) }, cam);
  const extra: any[] = [];
  if (i === 1) extra.push(camel({ head: Math.sin(g / 20) * 0.4 }, 60.2, H(60.2, -10), -10)); // on the crest behind him, left of his head, clear of the staff
  if (i === 2) { const up = sm((gr - 140) / 26); extra.push(heron({ fly: up, flap: up > 0 ? Math.sin(gr * 0.6) : 0 }, 106.6 + Math.max(0, gr - 140) * 0.13, up * up * 2.2, -3.8, /* steady sideways speed: faster than the camera all the way */ up > 0.02 ? [3.0, 2.2, 0] : undefined)); }
  if (i === 3 && gr >= 212) [0, 1].forEach((n) => { const q = gr - 212 - n * 5, x = SEG[3].x0 + 22 * WALK + 7.5 - q * 0.24, lp = Math.abs(Math.sin(q * 0.35)); // bolting at the thunder crack
    if (q >= 0) extra.push(goat("goat" + n, { kind: n, leap: lp, step: (q / 9) % 1 }, x, lp * 0.35, pz(x) - 2.4 - n * 0.8, [-7.2, 0, 0])); });
  if (i === 4) { const fly = sm((gr - 252) / 6), q = Math.max(0, gr - 252); extra.push(owl({ fly, flap: fly > 0 ? Math.sin(gr * 0.7) : 0 }, 208.7 + q * 0.12, 2.98 - q * 0.02, -4.1, fly > 0.02 ? [3.6, -0.6, 0] : undefined)); }
  const dust = i === 0 ? { at: [sx + 4, 0, sz - 2], box: [26, 5, 14], n: 220, size: 0.09, color: "#d8ff8a", glow: 2.4, drift: 0.6, rise: 0, seed: 4 }
    : i === 1 ? { at: [sx + 4, sy, sz], box: [30, 4, 18], n: 1100 + Math.round(900 * wx.storm), size: 0.04, color: "#ffd8a0", glow: 0.9, drift: 0.1, rise: 0, wind: [-5 - 9 * wx.storm, 0.8], seed: 5 }
    : i === 2 ? { at: [sx + 4, 0, sz - 3], box: [24, 4, 12], n: Math.round(160 * (1 - wx.rain)) + 1, size: 0.08, color: "#d8ff8a", glow: 2.2, drift: 0.5, rise: 0, seed: 6 } : null;
  return { set: "wilds", light: wx.light, cam, flash: wx.fl * 0.02, actors: [s, lit.halo, ...extra], lights: [lit.light], dust, rain: rainOf(cam.pos, wx.rain),
    beam: { from: lit.light.pos, to: [sx + 5, sy + 0.1, sz + 0.4], alpha: 0.14 },
    shadowAt: [sx, sy, sz], shadowExt: 10, dof: { focus: 6.4, cinf: 1.8 }, moonDir: [0.6, 0.75, -1],
    state: (film: any) => { if (film.wl) film.wl.moonGlint.forEach((m: any, j: number) => (m.material.opacity = (0.55 + 0.35 * Math.sin(g * 0.15 + j)) * (1 - wx.rain))); } };
};

// ---- sh05-sh07: the clearing in the dark forest, one continuous shot (g counts from sh05).
// Beat plan (out/m6-dark-forest.md): bleat; three wolves come out of the dark; the leader crouches and springs (the scariest
// frame, g 99, in profile, with open ground still between it and the lamb); lightning, and his lantern beam hits its face;
// he steps into the gap and plants the staff; the wolf flinches; the pack runs. The wolves never touch the lamb.
// Then he frees the lamb, lifts it, the storm breaks into stars, and he turns home. The camera only moves while nobody walks.
const WIDE = { pos: [241.05, 0.95, 0.0], look: [241.05, 0.8, -6.5], fov: 64 }; // close: the tall frame only fits about 3 m side to side
const PUSH = { pos: [241.1, 0.9, -0.7], look: [241.15, 0.8, -6.5], fov: 62 }; // a slow push while the leader crouches // the upright frame is narrow: the whole fight happens in x 239.4..244.6
type WP = { x: number; y: number; z: number; o: any; flip: boolean; move?: number[]; alpha: number };
const packAt = (id: string, g: number): WP | null => {
  if (g < 15 || g >= 222) return null;
  const fade = sm((g - 15) / 30), run = g >= 171 ? g - 171 : -1;
  if (id === "w1") { // the leader
    if (run >= 0) return { x: 242.35 + run * 0.24, y: 0, z: -5.8, o: { eyes: 1, crouch: 0.2, step: (g / 9) % 1, snarl: 0.4 }, flip: false, move: [7.2, 0, 0], alpha: 1 };
    if (g < 57) return { x: 243.55, y: 0, z: -5.8, o: { crouch: 0.35, eyes: 1, snarl: 0.2 }, flip: true, alpha: fade };
    if (g < 80) { const u = (g - 57) / 23; return { x: lerp(243.55, 243.05, u), y: 0, z: -5.8, o: { crouch: 0.4, eyes: 1, snarl: 0.3 + 0.7 * u, step: (g / 14) % 1 }, flip: true, move: [-0.65, 0, 0], alpha: 1 }; }
    if (g < 96) return { x: 243.05, y: 0, z: -5.8, o: { crouch: lerp(0.4, 1, sm((g - 80) / 12)), eyes: 1, snarl: 1 }, flip: true, alpha: 1 };
    if (g < 103) { const u = (g - 96) / 7; return { x: lerp(243.05, 242.35, u), y: Math.sin(u * Math.PI) * 0.4, z: -5.8, o: { lunge: Math.sin(u * Math.PI), eyes: 1, snarl: 1 }, flip: true, move: [-3.0, 0, 0], alpha: 1 }; }
    return { x: 242.35, y: 0, z: -5.8, o: g < 150 ? { crouch: 0.7, eyes: 1, snarl: 0.8 } : { crouch: 0.6, flinch: 1, snarl: 0.5 + 0.5 * Math.abs(Math.sin((g - 150) * 0.5)) }, flip: true, alpha: 1 };
  }
  const [x0, x1, z, fp] = id === "w2" ? [243.2, 242.6, -9.0, true] : [239.8, 240.3, -10.5, false]; // w3 stays far back-left, above the lamb on screen, never overlapping it
  if (run >= 0) return { x: x1 + (fp ? 1 : -1) * run * 0.26, y: 0, z, o: { eyes: 1, crouch: 0.2, step: ((g + 4) / 9) % 1, snarl: 0.3 }, flip: !fp, move: [(fp ? 1 : -1) * 7.8, 0, 0], alpha: 1 };
  if (g < 57) return { x: x0, y: 0, z, o: { crouch: 0.4, eyes: 1, snarl: 0.2 }, flip: fp, alpha: fade };
  if (g < 80) { const u = (g - 57) / 23; return { x: lerp(x0, x1, u), y: 0, z, o: { crouch: 0.5, eyes: 1, snarl: 0.5, step: ((g + 5) / 14) % 1 }, flip: fp, move: [(x1 - x0) / 23 * 30, 0, 0], alpha: 1 }; }
  return { x: x1, y: 0, z, o: g >= 150 && g < 171 ? { crouch: 0.6, flinch: 0.6, snarl: 0.6, eyes: 1 } : { crouch: 0.6, eyes: 1, snarl: 0.7 }, flip: fp, alpha: 1 };
};
const forest = (g: number, co?: (g: number, cam: any) => any, wolves = true): any => { // wolves: only the hook shows them (owner, 2026-12-04)
  const toStars = sm((g - 280) / 110), rainA = 1 - sm((g - 250) / 120);
  const kneel = g >= 240 && g < 300, carry = g >= 300, home = g >= 372;
  let cam: any;
  if (g < 12) cam = { pos: [240.5, 0.75, -2.0], look: [240.0, 0.6, -5.6], fov: 50 }; // close on the lamb as it bleats
  else if (g < 240) { const t = sm((g - 12) / 45), p = sm((g - 80) / 16); cam = { pos: V(V([240.5, 0.75, -2.0], WIDE.pos, t), PUSH.pos, p), look: V(V([240.0, 0.6, -5.6], WIDE.look, t), PUSH.look, p), fov: lerp(lerp(50, WIDE.fov, t), PUSH.fov, p) }; } // pull back to show what is coming, push in on the crouch, then hold
  else if (g < 300) { const t = sm((g - 240) / 60); cam = { pos: V(PUSH.pos, [239.4, 1.2, 0.2], t), look: V(PUSH.look, [240.6, 0.9, -5.0], t), fov: lerp(PUSH.fov, 44, t) }; } // in close while he kneels
  else { const t = sm((g - 300) / 100), u2 = sm((g - 372) / 50); cam = { pos: V(V([239.4, 1.2, 0.2], [241.4, 2.7, 1.6], t), [243.4, 2.4, 2.4], u2), look: V(V([240.6, 0.9, -5.0], [241.0, 2.0, -4.6], t), [239.2, 1.6, -4.2], u2), fov: lerp(44, 48, t) }; }
  if (co) cam = co(g, cam) || cam;
  const fl = flashAt(g, 102) + 0.5 * flashAt(g, 110) + 0.7 * flashAt(g, 40);
  const actors: any[] = [], glows: any[] = [], lights: any[] = [];
  if (!carry) actors.push({ ...lamb("hero", { mood: g < 15 || (g >= 62 && g < 78) ? "bleat" : kneel ? "calm" : "lost", look: kneel ? 0.4 : g > 60 && g < 200 ? 0.5 : -0.3, dirty: 0.6, blink: g % 70 < 3 ? 1 : 0 }, FX, 0, FZ) });
  let leaderEye: number[] | null = null;
  for (const id of wolves ? ["w1"] : []) /* one wolf is enough (owner, 2026-12-04) */ { const w = packAt(id, g); if (!w || w.x > 252 || w.x < 232) continue;
    const c = wolfCard(id, w.o, w.x, w.y, w.z, cam, w.flip, w.move, w.alpha); c.card.onTop = true; c.card.order = id === "w1" ? 3 : 2.5; actors.push(c.card); if (c.glow) glows.push(c.glow); if (id === "w1") leaderEye = c.eye; }
  // the shepherd: runs in from the left at the lunge, plants the staff in the gap, then goes to the lamb
  let card: any = null; const SX = 241.0, SZ = -5.3; // between the lamb and the wolf, on nearly the same line, so he does not hide the wolf
  if (carry) {
    const walkK = home ? g - 372 : 0, x = home ? 241.0 - walkK * WALK : 241.0, mv = home ? [-WALK * 30, 0, 0] : undefined;
    card = { id: "shep", key: "carry" + (home ? Math.round(((walkK / 22) % 1) * 8) : "s") + (g % 90 < 3 ? "b" : ""), draw: (p: any) => drawCarry(p, SHEPHERD, { expr: "joy", lambMood: "joy", mode: home ? "walk" : "stand", phase: home ? Math.round(((walkK / 22) % 1) * 16) / 16 : 0, lantern: true, blink: g % 90 < 3 ? 1 : 0 }), x, y: 0, z: SZ, move: mv, front: true };
  } else if (kneel) {
    card = shep("reach", { expr: "warm", facing: -1, armL: { e: [-0.45, 0.35], h: [-0.75, 0.62], front: true }, armR: { e: [0.3, 0.3], h: [0.45, 0.25], front: true, prop: "lantern" } }, 240.7, 0, SZ);
  } else if (g >= 100) {
    const running = g < 140, toLamb = g >= 222, raised = g < 171;
    const x = running ? lerp(238.6, SX, (g - 100) / 40) : toLamb ? lerp(SX, 240.7, (g - 222) / 18) : SX;
    const lift = g >= 140 && g < 150, arm = raised ? { e: [-0.25, -0.25], h: [-0.32, -0.82], front: true, prop: "lantern" } : lanternArm;
    const pose = { expr: toLamb ? "warm" : "stern", facing: toLamb ? -1 : 1, mode: running ? "run" : toLamb ? "walk" : "stand", phase: running ? Math.round(((g / 14) % 1) * 16) / 16 : toLamb ? Math.round(((g / 22) % 1) * 16) / 16 : 0,
      armL: arm, armR: { ...staffArm, h: lift ? [0.35, -0.45] : [0.3, 0.1] } };
    card = shep("p" + JSON.stringify(pose), pose, x, 0, SZ, { move: running ? [1.8, 0, 0] : toLamb ? [-0.5, 0, 0] : undefined });
  }
  if (card) { actors.push(card);
    const lit = lanternGlow({ ...card, flipped: card.move && !card.front ? facingFlip(card.move, cam, card.x, card.z) : (card.key || "").includes("reach") }, cam, 1);
    actors.push(lit.halo); lights.push(lit.light);
    var beam: any = g < 171 && leaderEye ? { from: lit.light.pos, to: leaderEye, alpha: 0.34, r: 0.9 } : g < 240 ? { from: lit.light.pos, to: [FX, 0.6, FZ], alpha: 0.3 * (1 - sm((g - 200) / 40)), r: 0.8 } : null; }
  lights.push({ pos: [244, 3.0, -2.5], color: "#90a0e0", i: 4.5, dist: 14 }, { pos: [240, 2.6, -7.5], color: "#8090d0", i: 3.0, dist: 9 }); // cold rim on the wolves' side; lightning boosts it
  actors.push(...glows);
  const focusOn = carry || kneel ? [241, SZ] : [241.0, -5.6];
  return { set: "wilds", light: mixLight("forestStorm", "starsClear", toStars), lightMod: { hemi: 1.35 + fl * 1.1 }, flash: fl * 0.02, cam, actors, lights, beam,
    rain: rainOf(cam.pos, rainA), dust: toStars > 0.2 ? { at: [FX, 0, FZ + 2], box: [14, 5, 10], n: Math.round(240 * toStars), size: 0.08, color: "#d8ff8a", glow: 2.2, drift: 0.5, rise: 0.02, seed: 7 } : null,
    shadowAt: [FX + 1, 0, -5], shadowExt: 10, dof: { focus: Math.hypot(cam.pos[0] - focusOn[0], cam.pos[2] - focusOn[1]), cinf: 1.6 } };
};

// ---- sh08-sh10: home at night. He walks in under the gate lamp; the camera rises over the gate and swings round to the
// yard as neighbours come out with lamps and bread; back to his face; then a crane up over the supper and the full fold.
const neighbours = [
  { id: "n1", L: ONLOOKER, dx: -83.0, arm: { armL: lanternArm } }, { id: "n2", L: { ...FRIEND_A, robe: "#b8485a", plainRobe: true, hat: "cloth", cloth: "#f0e0c0", band: "#7a5a3a" }, dx: -76.4, arm: { armR: { e: [0.3, 0.2], h: [0.45, -0.05], front: true, prop: "bread" } } },
  { id: "n3", L: { ...FRIEND_B, robe: "#3f6a9a", plainRobe: true, hat: "cloth", cloth: "#e8dcc4", band: "#a8742a", beard: "#1f1a1c" }, dx: -69.8, arm: { armL: lanternArm } }, { id: "n4", L: { ...ONLOOKER, robe: "#7d2436", beard: undefined, hat: "cloth", cloth: "#e8d8b8" }, dx: -63.2, arm: { armR: { e: [0.3, 0.2], h: [0.45, -0.05], front: true, prop: "bread" } } }];
// the last shot (g >= 310): everyone celebrates; arms rise and fall in turn (stepped so drawn cards are reused), small hops
const cheerAt = (g: number, i: number) => { if (g < 310) return { on: false, up: 0, hop: 0, tilt: 0 }; const c = g - 310, k = sm(c / 15);
  return { on: true, up: k * Math.round((0.5 + 0.5 * Math.sin((c + i * 9) / 7)) * 4) / 4, hop: k * 0.07 * Math.max(0, Math.sin((c + i * 6) / 5)), tilt: k * Math.round(Math.sin((c + i * 11) / 12) * 3) * 0.03 }; };
const home = (g: number, co?: (g: number, cam: any) => any, ex?: (g: number) => string): any => { // g counts from sh08; ex: his face per frame (V2 speaks)
  const walkIn = g < 75, sz = lerp(8.6, 5.4, Math.min(1, g / 75));
  let cam: any;
  if (g < 75) cam = { pos: V([-74, 1.75, 0.6], [-74, 1.95, -1.6], sm(g / 75)), look: [-74, 1.75, 7], fov: 44 };
  else if (g < 150) { const t = sm((g - 75) / 75), a = lerp(-Math.PI / 2, Math.PI * 0.32, t), r = lerp(7.0, 4.6, t);
    cam = { pos: [-74 + Math.cos(a) * r * 0.75, lerp(1.95, 2.6, Math.sin(t * Math.PI)) + 0.3 * t, 5.4 + Math.sin(a) * r], look: V([-74, 1.75, 7], [-76, 1.5, 10.4], t), fov: lerp(44, 42, t) }; }
  else if (g < 240) { const t = sm((g - 150) / 90); cam = { pos: V([-74 + Math.cos(Math.PI * 0.32) * 3.45, 2.9, 5.4 + Math.sin(Math.PI * 0.32) * 4.6], [-79.5, 2.0, 3.6], t), look: V([-76, 1.5, 10.4], [-81.5, 1.3, 9.6], t), fov: 42 }; }
  else if (g < 300) { const t = sm((g - 240) / 60); cam = { pos: V([-79.5, 2.0, 3.6], [-74.4, 1.75, 9.4], t), look: V([-81.5, 1.3, 9.6], [-73.7, 1.85, 5.4], t), fov: lerp(42, 36, t) }; } // straight through the gate: both posts stay out of frame
  else { const t = sm((g - 300) / 135); cam = { pos: [lerp(-74.4, -70, t), lerp(1.75, 15, sm(t * 2)), lerp(9.4, 25, sm((t - 0.3) / 0.7))], /* up first, then back, so it clears the roofs */ look: V([-73.7, 1.85, 5.4], [-74, 0.5, 2], t), fov: lerp(36, 46, t) }; } // rise up and back over the roofs: the supper, the gate and the full fold
  if (co) cam = co(g, cam) || cam;
  const actors: any[] = [];
  const sc = cheerAt(g, 4);
  const hx = ex ? ex(g) : "joy";
  const card = { id: "shep", key: "home" + hx + (walkIn ? Math.round(((g / 22) % 1) * 8) : "s") + (g % 80 < 3 ? "b" : ""), draw: (p: any) => drawCarry(p, SHEPHERD, { expr: hx, lambMood: "joy", mode: walkIn ? "walk" : "stand", phase: walkIn ? Math.round(((g / 22) % 1) * 16) / 16 : 0, lantern: true, blink: g % 80 < 3 ? 1 : 0 }), x: -74, y: sc.hop * 0.7, z: sz, move: walkIn ? [0, 0, -(3.2 / 75) * 30] : undefined, front: true };
  actors.push(card);
  const lit = lanternGlow({ ...card, flipped: false }, cam, 1); actors.push(lit.halo);
  // neighbours step out of their doors toward the yard from g 150, then gather round him
  neighbours.forEach((n, i) => { const k = g - 150 - i * 12; if (k < 0) return; const out = sm(k / 40), gather = sm((g - 250) / 60);
    const gx = -74 + [-2.4, -1.25, 1.25, 2.4][i], x = lerp(n.dx, gx, gather), z = lerp(lerp(10.0, 8.4, out), 5.0 + (i % 2) * 0.6, gather); // they gather beside him, not between him and the camera
    const walking = (k < 40) || (gather > 0 && gather < 1);
    const pose = { expr: g > 250 ? "joy" : "warm", facing: 0, mode: walking ? "walk" : "stand", phase: walking ? Math.round(((k / 22) % 1) * 16) / 16 : 0, ...n.arm };
    const c = cheerAt(g, i), up = c.up, side = n.arm.armL ? "armL" : "armR", sx = side === "armL" ? -1 : 1; // the last shot: they lift bread and lamps in turn, sway and hop
    const cp = c.on ? { ...pose, expr: "joy", headTilt: c.tilt, blink: (g + i * 17) % 90 < 3 ? 1 : 0, [side]: { ...(n.arm as any)[side], e: [sx * 0.3, lerp(0.2, -0.3, up)], h: [sx * lerp(0.45, 0.4, up), lerp(-0.05, -0.85, up)] } } : pose;
    const nc = neighbour(n.id, n.L, cp, x, z, walking ? [(x - lerp(n.dx, gx, sm((g - 1 - 250) / 60))) * 30 || 0.01, 0, -1.2] : undefined); nc.y = c.hop; actors.push(nc); });
  const lamps = neighbours.filter((n) => n.arm.armL).map((n) => actors.find((a) => a.id === n.id)).filter(Boolean).map((a: any) => lanternGlow({ ...a, flipped: false }, cam, 0.8));
  lamps.forEach((l) => actors.push(l.halo));
  return { set: "journey", light: "feast", cam, village: true, night: true, gateLamp: true, gateOpen: 1.25, flock: "fold", pegLantern: false, actors,
    lights: [lit.light, ...lamps.slice(0, 2).map((l) => l.light)],
    dust: { at: [-74, 0, 4], box: [30, 6, 20], n: 420, size: 0.08, color: "#d8ff8a", glow: 2.3, drift: 0.5, rise: 0.02, seed: 8 },
    shadowAt: [-74, 0, 5], shadowExt: g > 300 ? 22 : 10, dof: { focus: Math.hypot(cam.pos[0] + 74, cam.pos[2] - card.z, cam.pos[1] - 1.5), cinf: g > 300 ? 0.8 : 2.0 } };
};

// ---- the hook (0-2.3 s): lightning shows the leader wolf's snarl close, pushing in; a lightning cut to the lamb alone
// under the roots, bleating. Both are the clearing itself (forest), so the hook is the real danger, seen early.
const hookWolf = (f: number) => { const st = forest(70 + f * 0.6, () => ({ pos: [lerp(241.95, 242.1, sm(f / 34)), 0.72, lerp(-4.2, -4.55, sm(f / 34))], look: [242.5, 0.68, -5.8], fov: 40 }));
  const fl = flashAt(f, 4) + 0.7 * flashAt(f, 13); return { ...st, lightMod: { hemi: 1.9 + fl * 1.6 }, flash: fl * 0.03 }; };
const hookLamb = (f: number) => { const st = forest(f * 0.4, () => ({ pos: V([240.6, 0.8, -2.4], [240.4, 0.72, -3.1], sm(f / 35)), look: [240.0, 0.75, -5.6], fov: 44 }));
  return { ...st, lightMod: { hemi: 1.6 + flashAt(f, 22) * 1.4 }, flash: flashAt(f, 22) * 0.025 }; };

// ---- assembly: a list of shots, each a frame -> state, joined by a transition at every cut (Road Home pacing:
// about 2 s a shot, a different effect at most cuts). Shots inside one place reuse that place's action with a new
// camera (co), so the action runs on unbroken across the cut. sh02 (0-17.3 s) is the approved sample, uncut.
const withNext = (fn: (g: number) => any, g: number) => ({ ...fn(g), next: fn(g + 1) });
type Shot = { at: number; play: (f: number) => any; mode?: number; len?: number; ctr?: number[]; fx?: any };
const shot = (at: number, fn: (g: number) => any, g0: number, fx: any = { grain: 0.04 }) => (f: number) => ({ A: withNext(fn, g0 + f - at), fx });
const SX03 = (g: number) => (g < 100 ? -71.6 : -71.6 + (g - 100) * WALK);
const F0 = S.sh05, H0 = S.sh08;
const fcam = (pos: number[], look: number[], fov: number) => () => ({ pos, look, fov });
const fo = (co: any) => (g: number) => forest(g, co), ho = (co: any) => (g: number) => home(g, co);
// ---- v3 shots (plan v3, approved 2026-12-04)
// the barn: after the push to the empty path, the camera comes back to his face while he waits and decides
const barn = (g: number) => sh03(g, (h, c) => { const k = sm((h - 64) / 12); if (k <= 0) return c; const x = SX03(h); // then stays with him as he walks out
  const near = { pos: [x + 1.7, 1.5, 8.6], look: [x, 1.45, 5.2], fov: 38 }; return { pos: V(c.pos, near.pos, k), look: V(c.look, near.look, k), fov: lerp(c.fov, near.fov, k) }; });
const OLD = [50, 60, 80, 56, 18], SEGF = 99, SRCH = S.sh04; // the old weather beats of each place, spread over 99 frames
const search = (i: number) => (L: number) => walkShot(i, SEG[i].s + (L * OLD[i]) / SEGF, L);
// he hears the lamb: walks in at the edge of the clearing, stops, raises the lantern, a bleat, the camera follows his look
const HX = 236.8, HZ = -4.3;
const hear = (L: number): any => {
  const walking = L < 50, x = walking ? HX - (50 - L) * WALK : HX, t = sm((L - 100) / 70);
  const cam = { pos: V([235.6, 1.15, -0.9], [238.4, 0.9, -1.4], t), look: V([HX + 0.3, 1.35, HZ], [FX, 0.65, FZ], t), fov: lerp(44, 40, t) };
  const st = forest(84, () => cam, false), raise = sm((L - 60) / 14);
  const pose = walking ? { expr: "stern", facing: 1, mode: "walk", phase: Math.round(((L / 22) % 1) * 16) / 16, armR: staffArm, armL: lanternArm }
    : { expr: L > 95 ? "warm" : "stern", facing: 1, armR: staffArm, armL: { e: [-0.3 + 0.05 * raise, 0.3 - 0.55 * raise], h: [-0.45 + 0.13 * raise, 0.25 - 1.07 * raise], front: true, prop: "lantern" } };
  const card = shep("hear" + JSON.stringify(pose), pose, x, 0, HZ, { move: walking ? [WALK * 30, 0, 0] : undefined });
  const lit = lanternGlow({ ...card, flipped: false }, cam, 1);
  const lmb = { ...lamb("hero", { mood: "lost", look: L > 120 ? 0.5 : -0.3, dirty: 0.6, blink: L % 70 < 3 ? 1 : 0 }, FX, 0, FZ) };
  return { ...st, actors: [lmb, card, lit.halo], lights: [...(st.lights || []), lit.light], beam: L > 74 ? { from: lit.light.pos, to: V([HX + 3, 0.9, HZ - 1], [FX, 0.6, FZ], t), alpha: 0.22 * sm((L - 74) / 30), r: 0.8 } : null }; // the beam grows in, never pops
};
// the rescue effects on top of the clearing: the staff strikes stone (flash, a ring of light, sparks, camera shake)
const rescue = (g: number, co?: any): any => {
  const st = forest(g, co, false), u = (g - 141) / 22;
  if (u < 0 || u > 1) return st;
  const k = 1 - u, sh = 0.05 * k * k, c = st.cam;
  const cam = { ...c, pos: [c.pos[0] + sh * Math.sin(g * 2.3), c.pos[1] + sh * Math.cos(g * 3.1), c.pos[2]] };
  const ring = glowCard([241.2, 0.15, -5.3], cam, 0.4 + 1.4 * u, "rgba(255,210,140,0.95)", 0.9 * k);
  return { ...st, cam, actors: [...st.actors, ring],
    dust: { at: [241.2, 0.2, -5.3], box: [1.6, 1.2, 1.2], n: 160, size: 0.05, color: "#ffd080", glow: 3.2 * k, drift: 1.6, rise: 0.5, seed: 11 } };
};
// home along the road: carrying the lamb, walking left along the path toward the gate; the camera walks backward ahead of him
const road = (L: number): any => {
  const x = -50 - L * WALK, cx = -49.5 - L * WALK * 0.8; // out on the road, past the bales by the fence
  const cam = { pos: [-50 - 160 * WALK * 0.8 - 2.4, 1.55, 6.6], look: [x, 1.35, 4.6], fov: 44 }; // waits ahead: he comes toward us
  const st = home(0, () => cam);
  const card = { id: "shep", key: "road" + Math.round(((L / 22) % 1) * 16) + (L % 80 < 3 ? "b" : ""), draw: (p: any) => drawCarry(p, SHEPHERD, { expr: "joy", lambMood: "joy", mode: "walk", phase: Math.round(((L / 22) % 1) * 16) / 16, lantern: true, blink: L % 80 < 3 ? 1 : 0 }), x, y: 0, z: 4.6, move: [-WALK * 30, 0, 0], front: true };
  const lit = lanternGlow({ ...card, flipped: false }, cam, 1);
  return { ...st, actors: [card, lit.halo], lights: [lit.light], shadowAt: [x, 0, 4.6], dof: { focus: Math.hypot(cam.pos[0] - x, cam.pos[2] - 4.6), cinf: 1.8 } };
};
// a shot whose n frames play clearing time g0..g1 (slow motion when the span is short, fast when long)
// the wolf comes toward the lamb, which here is toward the camera: it may walk at us
const atUs = (st: any) => ({ ...st, actors: st.actors.map((a: any) => (a.id === "w1" ? { ...a, front: true } : a)) });
const tshot = (at: number, n: number, g0: number, g1: number, fn: (g: number) => any, fx: any = { grain: 0.04 }) => (f: number) => ({ A: withNext((x) => fn(x), g0 + ((f - at) * (g1 - g0)) / n), fx });
const SKY_LANTERNS = { at: [-74, 4, 2], box: [34, 14, 24], n: 70, size: 0.22, color: "#ffb060", glow: 3.0, drift: 0.15, rise: 0.45, seed: 9 };
const CUT = 322, HE = 1320, RS = 1440, RD = 1930 - CUT, NB = 2090 - CUT, RJ = 2250 - CUT; // hear, rescue, road, neighbours, rejoice (frames); CUT = the wolf beats removed
const SHOTS: Shot[] = [
  { at: 0, play: shot(0, hookWolf, 0, { grain: 0.05, zb: 0.03 }) },
  { at: 34, play: shot(34, hookLamb, 0, { grain: 0.05 }), mode: 11, len: 8 },
  { at: S.sh02, play: (f) => sampleAt(f - S.sh02, { noFade: true }), mode: 11, len: 12 }, // lightning cut into the sunny meadow
  // the barn at dusk, one continuous shot: the count (slowed), a long wait at the empty path, then he goes
  { at: 519, play: (f) => { const L = f - 519, g = L < 90 ? L * 52 / 90 : L < 230 ? 52 + (L - 90) * 34 / 140 : 86 + (L - 230) * 48 / 76; return { A: withNext(barn, g), fx: { leak: 0.14, leakCol: "#ffb070" } }; }, mode: 17, len: 16 },
  // the search: about 3.3 s a place, he stays in the middle of the frame, each place dissolves in its own weather
  ...SEG.map((_, i): Shot => ({ at: SRCH + i * SEGF, play: shot(SRCH + i * SEGF, search(i), 0, { grain: 0.04 }), mode: i === 4 ? 17 : i ? JOINS[i - 1][1] : 17, len: i ? 26 : 20 })) /* the branch wipe read as an empty frame at this pace */,
  // no wolf after the hook (owner, 2026-12-04): he hears the lamb, then goes to it, lifts it and turns home
  { at: HE, play: (f) => ({ A: withNext(hear, 40 + (f - HE) * 1.2), fx: { grain: 0.04 } }), mode: 17, len: 14 },
  { at: RS, play: shot(RS, (g) => rescue(g), 222, { grain: 0.05 }), mode: 17, len: 14 },
  { at: RD, play: shot(RD, road, 0, { leak: 0.14, leakCol: "#ffb060" }), mode: 19, len: 20 },
  { at: NB, play: shot(NB, ho((g: number) => ({ pos: V([-73.0, 2.6, -0.6], [-74.6, 2.2, 0.4], sm((g - 140) / 170)), look: [-75.4, 1.25, 8.0], fov: 50 })), 140, { leak: 0.16, leakCol: "#ffb060" }), mode: 17, len: 16 },
  { at: RJ, play: (f) => { const L = f - RJ, up = sm((L - 40) / 110); const A = withNext((g) => ({ ...home(g, () => ({ pos: V([-74.0, 2.4, -6.5], [-74.0, 2.0, -6.0], up), look: V([-74.0, 1.3, 5.2], [-74.0, 11.0, 6.0], up), fov: 50 })), dust: SKY_LANTERNS }), 310 + L); // wide with the friends, then a slow tilt up past the sky lanterns into the stars
      return { A, fx: { leak: 0.18, leakCol: "#ffb060", fade: sm((f - (S.end - 30)) / 30) } }; }, mode: 17, len: 16 },
];
export const at = (f: number): any => {
  let k = 0; while (k + 1 < SHOTS.length && f >= SHOTS[k + 1].at) k++;
  for (const n of [k, k + 1]) { const B = SHOTS[n]; if (!n || !B || !B.mode) continue; const h = (B.len || 12) / 2;
    if (f >= B.at - h && f < B.at + h) return { A: SHOTS[n - 1].play(Math.min(f, B.at - 1)).A, B: B.play(Math.max(f, B.at)).A, mode: B.mode, t: (f - (B.at - h)) / (2 * h), ctr: B.ctr }; }
  return SHOTS[k].play(f);
};

// ---- text, in the look of The Road Home: Nunito 900 with an ink outline, amber key words; the verse card is VerseOverlay
const inkText = (size: number, color: string): React.CSSProperties => ({ fontFamily: NUNITO, fontWeight: 900, fontSize: size, color, lineHeight: 1.05,
  WebkitTextStroke: "4px rgba(20,14,10,0.85)", paintOrder: "stroke fill", textShadow: "0 8px 26px rgba(0,0,0,0.55)" } as any);
const Title: React.FC = () => {
  const f = useCurrentFrame(); if (f > 68) return null;
  const pop = (at: number) => spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 160, mass: 0.7 } });
  const w1 = pop(8), w2 = pop(16), out = interpolate(f, [52, 66], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (<AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 300, opacity: out }}>
    <div style={{ textAlign: "center" }}>
      <div style={{ ...inkText(118, "#FFFFFF"), opacity: Math.min(1, w1 * 1.4), transform: `translateY(${(1 - w1) * 40}px) scale(${0.7 + 0.3 * w1})` }}>THE LOST</div>
      <div style={{ ...inkText(196, GOODSEED_AMBER), opacity: Math.min(1, w2 * 1.4), transform: `translateY(${(1 - w2) * 40}px) scale(${0.7 + 0.3 * w2})`, marginTop: 6 }}>SHEEP</div>
    </div>
  </AbsoluteFill>);
};
// where each of Jon's lines starts on the film (seconds); the edit may still tighten s3. s10 is shown as the verse card.
export const LINE_AT: Record<string, number> = { s2: 2.6, s3: 17.5, s3b: 24.0, s4: 31.0, s5: 45.0, s7: 48.07, s8: 56.67, s9: 59.47 };
const KEY = new Set(["hundred", "butterfly", "farther", "short", "rain", "lamb", "found", "shoulders", "rejoicing", "home", "friends", "neighbours"]);
type Wd = { text: string; start: number; end: number; key: boolean };
const CHUNKS = (() => { const out: { words: Wd[]; start: number; end: number }[] = [];
  for (const [line, at] of Object.entries(LINE_AT)) { let cur: Wd[] = []; const flush = () => { if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; };
    for (const w of (WORDS as any)[line] as { text: string; start: number; end: number }[]) { const clean = w.text.toLowerCase().replace(/[^a-z-]/g, "");
      cur.push({ text: w.text.replace(/\.\.\.$/, "..."), start: w.start + at, end: w.end + at, key: KEY.has(clean) }); if (cur.length >= 3 || /[.,;:?!]$/.test(w.text)) flush(); }
    flush(); }
  out.sort((a, b) => a.start - b.start); out.forEach((c, i) => { const n = out[i + 1]; c.end = Math.min(n ? n.start - 0.02 : c.end + 0.6, c.end + 0.5); }); return out; })();
// how much Jon is speaking around frame f, 0..1, ramped over about half a second so the music never jumps
const duck = (f: number) => { const t = f / 30; let k = 0; for (const c of CHUNKS) k = Math.max(k, Math.min(sm((t - c.start + 0.5) / 0.5), sm((c.end + 0.6 - t) / 0.5)));
  return Math.max(k, Math.min(sm((t - 64.07) / 0.6), sm((68.87 - t) / 0.6))); }; // and under the verse card
const Captions: React.FC = () => {
  const frame = useCurrentFrame(), t = frame / 30, chunk = CHUNKS.find((c) => t >= c.start - 0.04 && t <= c.end); if (!chunk) return null;
  return (<div style={{ position: "absolute", left: 60, right: 60, top: 1330, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px" }}>
    {chunk.words.map((w, i) => { const wf = Math.round(w.start * 30), pop = spring({ frame: frame - wf, fps: 30, config: { damping: 12, stiffness: 220, mass: 0.6 } }), shown = frame >= wf - 1, active = t >= w.start && t <= w.end + 0.08;
      return <span key={i} style={{ ...inkText(86, w.key ? GOODSEED_AMBER : "#FFFFFF"), WebkitTextStroke: "3px rgba(20,14,10,0.85)", lineHeight: 1.15, display: "inline-block", opacity: shown ? 1 : 0,
        textShadow: "0 6px 18px rgba(0,0,0,0.55), 0 0 4px rgba(0,0,0,0.6)", transform: `translateY(${(1 - pop) * 18}px) scale(${(shown ? 0.8 + 0.2 * pop : 0.8) * (active ? 1.06 : 1)})` }}>{w.text}</span>; })}
  </div>);
};
const VERSE = ["“Rejoice with me;", "for I have found", "my sheep", "which was lost.”"];
// the score, cut where the wolf beats were removed: [film frame, source frame, length], short fades at each join
const MUSIC = [[0, 0, 81], [69, 375, 1377], [1434, 1756, 700]]; // the hook keeps the storm sting; the theme (source 12.5 s) starts with shot 2 (owner, 2026-12-05)
const Driver: React.FC<{ still?: number; zoom?: number }> = ({ still, zoom = 1 }) => {
  const frame = still ?? useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => { const st = at(frame); const sh = zoom > 1 && st.A?.actors?.find((a: any) => a.id === "shep");
    if (sh) { const c = st.A.cam; st.A = { ...st.A, cam: { ...c, fov: c.fov / zoom, look: [sh.x, 1.55, sh.z] } }; } // thumbnail: a longer lens on his face, so it stays sharp
    film.render(st, frame); }, 1);
  return null;
};
export const LostSheepShort: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver />
    </ThreeCanvas>
    {MUSIC.map(([from, src, len]) => <Sequence key={from} from={from} durationInFrames={len}><Audio src={staticFile("lostsheep/music_v3n.mp3")} startFrom={src}
      volume={(f) => (0.42 - 0.2 * duck(from + f)) * Math.min(1, (f + 1) / 12, (len - f) / 12)} /></Sequence>)}
    {SFX.map((x) => <Sequence key={x.id} from={Math.round(x.at * 30)}><Audio src={staticFile(`lostsheep/sfx/${(x as any).file ?? x.id}.mp3`)} volume={(f) => x.vol * Math.min(1, f / 3)} /></Sequence>)}
    {Object.entries({ ...LINE_AT, s10: 64.67 }).map(([k, at]) => <Sequence key={k} from={Math.round(at * 30)}><Audio src={staticFile(`lostsheep/${k}.mp3`)} /></Sequence>)}
    <Title />
    <Captions />
    <VerseOverlay lines={VERSE} reference="LUKE 15:6 (KJV)" title="The Parable of the Lost Sheep" startSec={64.27} endSec={69.27} soft />
  </AbsoluteFill>
);

// the thumbnail (Road Home look): one film frame of him carrying the lamb, title on top, no captions. ?frame picks the film frame.
export const LostSheepThumb: React.FC<{ frame?: number; zoom?: number }> = ({ frame = 1680, zoom = 1.9 }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
      <Driver still={frame} zoom={zoom} />
    </ThreeCanvas>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ ...inkText(150, "#FFFFFF"), WebkitTextStroke: "10px #2a1014" }}>THE LOST</div>
        <div style={{ ...inkText(250, GOODSEED_AMBER), WebkitTextStroke: "12px #2a1014", marginTop: 4 }}>SHEEP</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// shared with the V2 cut (LostSheepV2.tsx)
export { V, lerp, sm, WALK, staffArm, lanternArm, shep, lamb, lanternGlow, flashAt, FX, FZ, sh03, walkShot, forest, home, SKY_LANTERNS, withNext, inkText };
