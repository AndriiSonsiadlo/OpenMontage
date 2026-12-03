// @ts-nocheck
// Render engine for "The Road Home" in the cartoon-short-kit look: a toon-shaded, hand-painted 3D world, flat character
// cards (Pen drawings) as camera-facing billboards, then ink lines (normal/depth edges), grade + vignette, thin-lens DOF.
// Ported from the kit's engine/main.js (plain three.js) to run inside a Remotion <ThreeCanvas>.
import * as THREE from "three";
import * as P from "./paint";
import { Pen, fxCloud } from "./toon";
import * as AN from "./animals";
import { drawPerson } from "./cast";

// ---------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx = 1, ry = 1, color = "#ffffff") => toon({ map: P.tex(c, rx, ry), color });
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

const tiles = (base, line, n = 8) => {
  const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const r = P.rng(5);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`; g.fillRect(i * 512 / n + 3, j * 512 / n + 3, 512 / n - 6, 512 / n - 6); }
  g.strokeStyle = line; g.lineWidth = 6;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * 512 / n, 0); g.lineTo(i * 512 / n, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 512 / n); g.lineTo(512, i * 512 / n); g.stroke(); }
  return c;
};
const wallpaper = (base, stripe) => {
  const [c, g] = cv(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 26, 0, 12, 512);
  const r = P.rng(9); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,50,20,${r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
  return c;
};
const skyTex = (top, hor, sun) => {
  const [c, g] = cv(256, 512); const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top); gr.addColorStop(0.75, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  if (sun) { const rg = g.createRadialGradient(160, 380, 0, 160, 380, 140); rg.addColorStop(0, sun); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 512); }
  g.fillStyle = "#6a5a3a"; g.beginPath(); g.moveTo(0, 430); for (let x = 0; x <= 256; x += 16) g.lineTo(x, 420 - 18 * Math.sin(x / 40)); g.lineTo(256, 512); g.lineTo(0, 512); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const nightTex = () => {
  const [c, g] = cv(256, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0e1a33"); gr.addColorStop(1, "#24375a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#15203a"; [[10, 260, 70, 252], [90, 200, 60, 312], [160, 300, 90, 212]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
  g.fillStyle = "#ffcf7a"; [[30, 300], [110, 240], [120, 300], [190, 340]].forEach(([x, y]) => g.fillRect(x, y, 14, 18));
  const rg = g.createRadialGradient(200, 150, 0, 200, 150, 70); rg.addColorStop(0, "rgba(255,190,110,.9)"); rg.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

const NOINK = "noink";
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------------------------------------------------------------------------
// Light presets (palette: warm amber home / cold teal city / night / dusk / golden)
// ---------------------------------------------------------------------------
export const LIGHTS = {
  home: { sky: "#ffe2bd", ground: "#7a5a3c", hemi: 1.05, sun: "#ffd2a0", sunI: 1.9, az: 200, el: 38, tint: "#fff3e4", sat: 1.1, gain: "#fff0dc", lift: "#000000", vig: 0.26, fog: null },
  club: { sky: "#6a78c0", ground: "#1a1426", hemi: 0.7, sun: "#7fe0d8", sunI: 1.4, az: 30, el: 50, tint: "#c6ecee", sat: 1.15, gain: "#d8f4f6", lift: "#05040a", vig: 0.36, fog: null },
  clubEmpty: { sky: "#4a5680", ground: "#120f1c", hemi: 0.55, sun: "#6fb8c8", sunI: 0.9, az: 30, el: 50, tint: "#a9c8d2", sat: 0.9, gain: "#c6dce4", lift: "#020208", vig: 0.4, fog: null },
  cold: { sky: "#d6ecef", ground: "#3a4448", hemi: 1.05, sun: "#eafcff", sunI: 1.5, az: 120, el: 60, tint: "#e2eeee", sat: 0.9, gain: "#e2f0f2", lift: "#000000", vig: 0.28, fog: null },
  night: { sky: "#6582a8", ground: "#151b26", hemi: 0.75, sun: "#93b2da", sunI: 1.0, az: 300, el: 35, tint: "#aebfd8", sat: 0.88, gain: "#c6d6ee", lift: "#020309", vig: 0.36, fog: null },
  nightWarm: { sky: "#6582a8", ground: "#151b26", hemi: 0.8, sun: "#ffbb78", sunI: 1.4, az: 300, el: 30, tint: "#d6c8c0", sat: 0.95, gain: "#e6dcd4", lift: "#020309", vig: 0.32, fog: null },
  bath: { sky: "#b9d3d6", ground: "#2f383c", hemi: 0.9, sun: "#d6eef2", sunI: 1.1, az: 160, el: 70, tint: "#cfdcdc", sat: 0.85, gain: "#d8e6e8", lift: "#010204", vig: 0.34, fog: null },
  dusk: { sky: "#b09ac8", ground: "#6a4c40", hemi: 1.0, sun: "#ffb46c", sunI: 2.6, az: 200, el: 11, tint: "#fff0dc", sat: 1.12, gain: "#fff2e2", lift: "#000000", vig: 0.26,
    fog: ["#f2b98e", 60, 520], skyTop: "#6f6eb0", skyHor: "#ffc27e", sunDisc: "#fff0c8", sunSize: 0.004 },
  golden: { sky: "#c8a0b8", ground: "#7a5236", hemi: 1.1, sun: "#ffc078", sunI: 3.0, az: 205, el: 14, tint: "#fff4e0", sat: 1.14, gain: "#fff1da", lift: "#000000", vig: 0.24,
    fog: ["#ffc89a", 50, 480], skyTop: "#8a78b8", skyHor: "#ffd08a", sunDisc: "#fff4d0", sunSize: 0.005 },
  sunset: { sky: "#a088b8", ground: "#5a3c34", hemi: 0.95, sun: "#ff9a5a", sunI: 2.4, az: 205, el: 5, tint: "#ffe6cc", sat: 1.14, gain: "#ffe8d4", lift: "#000000", vig: 0.3,
    fog: ["#f0a07a", 60, 520], skyTop: "#4f4a8a", skyHor: "#ffa06a", sunDisc: "#fff0c0", sunSize: 0.006 },
  twilight: { sky: "#7a78b0", ground: "#3a2c34", hemi: 0.8, sun: "#ff8a5a", sunI: 1.2, az: 205, el: 2, tint: "#f2dcd0", sat: 1.1, gain: "#f4e4dc", lift: "#030308", vig: 0.32,
    fog: ["#8a6a8a", 60, 480], skyTop: "#2a2c62", skyHor: "#e0806a", sunDisc: "#000000", sunSize: 0, stars: 0.35, glow: 0.6 },
  // GoodSeed ep 2: moonlit hills. Deep blue sky with stars and a moon, but faces and wool still read.
  moonlit: { sky: "#7a8cc8", ground: "#1e2438", hemi: 1.0, sun: "#cdd8ff", sunI: 1.5, az: 140, el: 38, tint: "#c8d2f0", sat: 0.95, gain: "#dde4fa", lift: "#03040c", vig: 0.34,
    fog: ["#232c52", 50, 360], skyTop: "#070b24", skyHor: "#34407a", sunDisc: "#f6f0d8", sunSize: 0.0022, stars: 1, glow: 0.9, streak: 0.25 },
  feast: { sky: "#4a5a8a", ground: "#2a1a10", hemi: 0.55, sun: "#9db4e6", sunI: 0.55, az: 150, el: 40, tint: "#ffdcb8", sat: 1.14, gain: "#fff0dc", lift: "#04030a", vig: 0.36,
    fog: ["#1c2238", 40, 320], skyTop: "#060a1c", skyHor: "#2a2f5a", sunDisc: "#f4eedc", sunSize: 0.0016, stars: 1, glow: 1.0, streak: 0.35 },
};
const toC = (c) => new THREE.Color(c);
/** blend two light presets (keys or objects); colours in linear space, numbers linear, fog arrays blended */
export const mixLight = (a, b, t) => {
  const A = typeof a === "string" ? LIGHTS[a] : a, B = typeof b === "string" ? LIGHTS[b] : b, o = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[k], y = B[k];
    if (typeof x === "string" && typeof y === "string") o[k] = "#" + toC(x).lerp(toC(y), t).getHexString();
    else if (typeof x === "number" || typeof y === "number") o[k] = (x ?? 0) + ((y ?? 0) - (x ?? 0)) * t;
    else if (Array.isArray(x) && Array.isArray(y)) o[k] = ["#" + toC(x[0]).lerp(toC(y[0]), t).getHexString(), x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
    else o[k] = t < 0.5 ? x : y;
  }
  return o;
};

// ---------------------------------------------------------------------------
// The film: one scene with all sets (one visible at a time), cards, post chain
// ---------------------------------------------------------------------------
export class Film {
  constructor(renderer, camera) {
    this.r = renderer; this.cam = camera;
    const scene = (this.scene = new THREE.Scene());
    this.hemi = new THREE.HemisphereLight("#fff", "#fff", 1); scene.add(this.hemi);
    const sun = (this.sun = new THREE.DirectionalLight("#fff", 2)); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
    scene.add(sun); scene.add(sun.target);
    this.fill = new THREE.PointLight("#fff", 0, 12, 1.6); scene.add(this.fill);
    this.pts = [0, 1, 2].map(() => { const l = new THREE.PointLight("#fff", 0, 14, 1.4); scene.add(l); return l; });
    this.sprites = []; this.texCache = {};
    scene.fog = new THREE.Fog("#fff", 1e4, 2e4);
    // sky dome (exteriors)
    this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 }, stars: { value: 0 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
      uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize, stars; varying vec3 vP;
        float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
        void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
          float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
          if (stars > 0. && vP.y > 0.) { vec2 g = vec2(atan(vP.z, vP.x)*260., asin(vP.y)*260.); vec2 id = floor(g), fr = fract(g)-.5; float h = h21(id);
            float s = step(.988, h) * smoothstep(.22, .0, length(fr)) * (0.5 + 0.5*h21(id+7.)); c += vec3(1.,.96,.88) * s * stars * 1.6 * smoothstep(0.02, 0.2, vP.y); }
          gl_FragColor = vec4(c,1.); }`,
    }));
    this.sky.userData.sky = true; scene.add(this.sky);
    this.M = this.materials();
    this.sets = {
      kitchen: this.kitchen(), alley: this.alley(), club: this.club(), backKitchen: this.backKitchen(), room: this.room(), bath: this.bath(), country: this.country(), hillside: this.hillside(),
    };
    for (const k in this.sets) scene.add(this.sets[k]);
    this.pools = { A: [], B: [] }; this.fxCards = [];
    this.blobTex = P.tex(P.radial("20,14,30", 0.6));
    this.post();
  }

  materials() {
    const M = {
      plank: texM(P.planks(1), 2, 2), plankDark: texM(P.planks(3), 2, 2, "#b08a6a"), wood: toon({ color: "#8a5a36" }), woodDark: toon({ color: "#5e3b22" }),
      plaster: texM(P.plaster(8, 38), 2, 2, "#fff1dc"), plasterBlue: texM(P.plaster(18, 210), 2, 2, "#c9d4e0"), plasterGrey: texM(P.plaster(28, 200), 2, 2, "#d3d8da"),
      wallpaper: texM(wallpaper("#f0d9b0", "#e6c896"), 3, 1.5), grass: texM(P.grass(6), 60, 60), dirt: texM(P.dirt(7), 2, 30),
      roof: texM(P.roof(9), 2, 2), stone: texM(P.stone(4), 1, 1), tileWhite: texM(tiles("#dbe9e8", "#9fb6b6"), 3, 2), tileBlue: texM(tiles("#a9c4c6", "#7f9b9e"), 3, 2),
      tileFloor: texM(tiles("#6f7b7e", "#4f5a5d", 6), 4, 4), steel: toon({ color: "#a7b2b6" }), steelDark: toon({ color: "#6d777b" }),
      teal: toon({ color: "#1f6f74" }), tealDark: toon({ color: "#164f55" }), clubFloor: toon({ color: "#231d30" }), clubWall: toon({ color: "#2a2340" }),
      cream: toon({ color: "#f3e8cf" }), white: toon({ color: "#f6f6f0" }), red: toon({ color: "#c4573b" }), blue: toon({ color: "#3d6a8a" }),
      mattress: toon({ color: "#c9cdd0" }), blanket: toon({ color: "#5c6f86" }), leaf: toon({ color: "#6f8f3c" }), leaf2: toon({ color: "#86a44a" }), trunk: toon({ color: "#6a4a32" }),
      hill: toon({ color: "#8a8a48" }), hillFar: toon({ color: "#9a8a5a" }), fence: toon({ color: "#7a5638" }), roofRed: texM(P.roof(19), 2, 2, "#ffb9a0"),
      glass: new THREE.MeshToonMaterial({ gradientMap: grad, color: "#cdeef2", transparent: true, opacity: 0.55 }),
    };
    const wheat = (() => { const [c, g] = cv(512, 512); g.fillStyle = "#d9b45a"; g.fillRect(0, 0, 512, 512); const r = P.rng(31);
      for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "rgba(170,120,40,.35)" : "rgba(255,230,150,.3)"; g.fillRect(0, i * 16, 512, 8); }
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${150 + r() * 80},${110 + r() * 60},40,.5)`; g.fillRect(r() * 512, r() * 512, 2, 6); } return c; })();
    Object.assign(M, { wheat: texM(wheat, 6, 4), barnRed: texM(P.planks(21), 1, 1, "#d0584a"), barnDoor: texM(P.planks(22), 1, 1, "#b04a3a"), roofDark: toon({ color: "#4a4248" }),
      silo: texM(P.stone(23, 210, 8, 70), 3, 4), hay: toon({ color: "#d9b45a" }), orchard: toon({ color: "#5f8a34" }), cloth: toon({ color: "#f4efe4" }),
      roast: toon({ color: "#9a5428" }), gold: toon({ color: "#e0b040" }), stoneGrey: toon({ color: "#8a8680" }) });
    M.lanternOff = toon({ color: "#4a4038" });
    const em = (c, i = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false });
    M.bulb = em("#ffd38a"); M.bulb.color.multiplyScalar(2.6); M.lanternOn = em("#ffc070"); M.lanternOn.color.multiplyScalar(2.2);
    M.bulb.userData = { emissive: true }; M.lanternOn.userData = { emissive: true };
    M.lamp = em("#fff2c8"); M.neonT = em("#5ff2e6"); M.neonV = em("#b58bff"); M.tube = em("#effcff"); M.windowWarm = em("#ffcf7a");
    M.dusk = new THREE.MeshBasicMaterial({ map: skyTex("#7d6aa8", "#ffb070", "rgba(255,230,170,.9)"), fog: false });
    M.night = new THREE.MeshBasicMaterial({ map: nightTex(), fog: false });
    for (const k of ["lamp", "neonT", "neonV", "tube", "windowWarm", "dusk", "night"]) M[k].userData = { emissive: true };
    return M;
  }

  // ---------- helpers ----------
  add(geo, mat, x = 0, y = 0, z = 0, parent, opts = {}) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true;
    if (opts.noink) m.userData.ndSkip = true;
    parent.add(m); return m;
  }
  tbox(w, h, d, t = 2) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
    return g;
  }
  plane(w, h, mat, parent, pos, rot = [0, 0, 0], opts = {}) {
    const m = this.add(new THREE.PlaneGeometry(w, h), mat, pos[0], pos[1], pos[2], parent, { cast: false, ...opts }); m.rotation.set(...rot); return m;
  }

  // ---------- sets (metres; a standing card is ~1.75 m) ----------
  kitchen() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    this.plane(14, 14, M.plank, G, [0, 0, 0], [-Math.PI / 2, 0, 0]);
    this.add(B(14, 3.2, 0.2), M.wallpaper, 0, 1.6, -2.6, G, { cast: false });
    this.add(B(0.2, 3.2, 10), M.wallpaper, -4.2, 1.6, 2, G, { cast: false });
    this.add(B(0.2, 3.2, 10), M.wallpaper, 4.2, 1.6, 2, G, { cast: false });
    this.add(B(14, 0.25, 0.25), M.woodDark, 0, 0.12, -2.45, G);
    // window with the dusk outside (home side, screen-left)
    this.plane(1.6, 1.2, M.dusk, G, [-1.6, 1.75, -2.48]);
    this.add(B(1.8, 0.1, 0.18), M.cream, -1.6, 1.12, -2.42, G); this.add(B(1.8, 0.1, 0.12), M.cream, -1.6, 2.38, -2.44, G);
    this.add(B(0.1, 1.3, 0.12), M.cream, -2.47, 1.75, -2.44, G); this.add(B(0.1, 1.3, 0.12), M.cream, -0.73, 1.75, -2.44, G); this.add(B(0.06, 1.2, 0.1), M.cream, -1.6, 1.75, -2.44, G);
    // cupboard, shelf + plates
    this.add(B(1.6, 0.9, 0.6), M.wood, 2.4, 0.45, -2.2, G); this.add(B(1.7, 0.06, 0.66), M.cream, 2.4, 0.92, -2.2, G);
    this.add(B(1.6, 0.06, 0.3), M.wood, 2.4, 1.9, -2.38, G);
    for (let i = 0; i < 4; i++) { const c = this.add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 20), M.white, 1.9 + i * 0.32, 2.08, -2.4, G); c.rotation.x = Math.PI / 2; }
    // table + chairs
    this.add(B(1.4, 0.08, 1.0, 1), M.plankDark, 0, 0.78, 0, G);
    for (const [x, z] of [[-0.62, -0.42], [0.62, -0.42], [-0.62, 0.42], [0.62, 0.42]]) this.add(B(0.08, 0.78, 0.08), M.woodDark, x, 0.39, z, G);
    const CZ = 0; // chairs in line with the table
    for (const x of [-1.08, 1.08]) { this.add(B(0.5, 0.06, 0.5), M.wood, x, 0.46, CZ, G); this.add(B(0.06, 0.5, 0.5), M.wood, x + Math.sign(x) * 0.3, 0.75, CZ, G);
      for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) this.add(B(0.05, 0.46, 0.05), M.woodDark, x + dx, 0.23, CZ + dz, G); }
    // mugs, bread
    this.add(new THREE.CylinderGeometry(0.06, 0.055, 0.11, 16), M.blue, -0.12, 0.875, -0.42, G); this.add(new THREE.CylinderGeometry(0.06, 0.055, 0.11, 16), M.red, 0.42, 0.875, -0.32, G);
    const loaf = this.add(new THREE.SphereGeometry(0.08, 16, 10), toon({ color: "#d99a4a" }), 0.05, 0.85, -0.35, G); loaf.scale.set(1.5, 0.7, 1);
    // pendant lamp
    this.add(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4), M.woodDark, 0, 2.6, 0, G, { cast: false });
    const shadeM = this.add(new THREE.ConeGeometry(0.28, 0.22, 24, 1, true), toon({ color: "#e0b468", side: THREE.DoubleSide }), 0, 1.95, 0, G, { cast: false });
    this.add(new THREE.SphereGeometry(0.07, 12, 8), M.lamp, 0, 1.86, 0, G, { cast: false, noink: true });
    // envelope on the table (shot 2a animates it)
    G.userData.fill = { pos: [0, 1.7, 0.3], color: "#ffc27a", i: 1.6 };
    return G;
  }
  club() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    this.plane(20, 20, M.clubFloor, G, [0, 0, 0], [-Math.PI / 2, 0, 0]);
    this.add(B(20, 5, 0.2), M.clubWall, 0, 2.5, -2.2, G, { cast: false });
    // neon strips
    this.neon = [];
    for (let i = 0; i < 3; i++) { const n = this.add(B(4.5, 0.06, 0.04), i % 2 ? M.neonV : M.neonT, 0, 2.2 + i * 0.5, -2.08, G, { cast: false, noink: true }); this.neon.push(n); }
    // booth
    this.add(B(3.4, 0.45, 0.8), M.teal, 0, 0.22, -1.1, G); this.add(B(3.4, 1.0, 0.25), M.tealDark, 0, 0.75, -1.55, G);
    for (const s of [-1, 1]) this.add(B(0.3, 0.7, 0.9), M.tealDark, s * 1.7, 0.35, -1.1, G);
    // table + glasses
    this.add(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 32), M.steelDark, 0, 0.72, -0.25, G); this.add(new THREE.CylinderGeometry(0.05, 0.15, 0.72, 12), M.steelDark, 0, 0.36, -0.25, G);
    this.glasses = [];
    for (const [x, z] of [[-0.25, -0.1], [0.2, -0.3], [0.0, 0.05], [0.32, 0.0]]) this.glasses.push(this.add(new THREE.CylinderGeometry(0.045, 0.035, 0.14, 14), M.glass, x, 0.815, z - 0.25, G, { noink: true }));
    // light beams (additive, no ink)
    this.beams = [];
    for (const [c, x] of [["#4ff0e0", -1.5], ["#b07bff", 1.5]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.position.set(x, 3.4, -0.6); m.userData.ndSkip = true; G.add(m); this.beams.push(m);
    }
    G.userData.fill = { pos: [0, 1.8, 1.2], color: "#58d8d0", i: 1.4 };
    return G;
  }
  backKitchen() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    this.plane(16, 16, M.tileFloor, G, [0, 0, 0], [-Math.PI / 2, 0, 0]);
    this.add(B(16, 3.4, 0.2), M.tileWhite, 0, 1.7, -1.4, G, { cast: false });
    this.add(B(3.2, 0.9, 0.7), M.steel, 0.9, 0.45, -1.0, G); this.add(B(1.0, 0.06, 0.55), M.steelDark, 0.6, 0.91, -1.0, G);
    const fau = this.add(new THREE.TorusGeometry(0.16, 0.025, 8, 20, Math.PI), M.steel, 0.6, 1.08, -1.25, G);
    for (let i = 0; i < 5; i++) this.add(new THREE.CylinderGeometry(0.26 - i * 0.015, 0.22 - i * 0.015, 0.08, 24), i % 2 ? M.steelDark : M.steel, 1.75, 0.95 + i * 0.085, -0.95, G);
    this.add(B(2.4, 0.05, 0.35), M.steel, -1.2, 1.75, -1.2, G);
    for (let i = 0; i < 5; i++) { const c = this.add(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 20), M.white, -2.0 + i * 0.4, 1.94, -1.22, G); c.rotation.x = Math.PI / 2 - 0.1; }
    this.add(new THREE.CapsuleGeometry(0.035, 1.6, 4, 8), M.tube, 0.3, 2.9, -0.4, G, { cast: false, noink: true }).rotation.z = Math.PI / 2;
    this.add(B(1.5, 0.9, 0.5), M.steel, 0.15, 0.45, -0.1, G); this.add(B(1.56, 0.04, 0.56), M.steelDark, 0.15, 0.92, -0.1, G);
    this.add(B(0.62, 0.012, 0.36), toon({ color: "#7d9aa0" }), 0.1, 0.945, -0.1, G, { noink: true });
    { const pl = this.add(new THREE.CylinderGeometry(0.13, 0.1, 0.018, 24), M.white, 0.2, 0.965, -0.2, G); pl.rotation.x = 0.5; }
    for (let i = 0; i < 14; i++) { const r = 0.025 + ((i * 37) % 10) * 0.004; this.add(new THREE.SphereGeometry(r, 10, 8), M.white, -0.14 + ((i * 53) % 48) / 100, 0.955 + ((i * 11) % 3) * 0.012, -0.16 + ((i * 29) % 24) / 100, G, { noink: true, cast: false }); }
    for (let i = 0; i < 6; i++) { const c = this.add(new THREE.CylinderGeometry(0.15, 0.12, 0.022, 20), i % 2 ? M.white : toon({ color: "#e8e2d2" }), 0.66 + (i % 2) * 0.01, 0.955 + i * 0.024, 0.02, G); }
    this.add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 12), toon({ color: "#4a8a5a" }), -0.45, 1.0, -0.12, G);
    G.userData.fill = { pos: [0.3, 2.6, 0.2], color: "#d6f6ff", i: 1.6 };
    return G;
  }
  room() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    this.plane(12, 12, M.plankDark, G, [0, 0, 0], [-Math.PI / 2, 0, 0]);
    this.add(B(12, 3, 0.2), M.plasterBlue, 0, 1.5, -1.6, G, { cast: false });
    this.add(B(0.2, 3, 8), M.plasterBlue, -2.6, 1.5, 1.5, G, { cast: false });
    this.plane(1.3, 1.1, M.night, G, [0.9, 1.75, -1.48]);
    this.add(B(1.5, 0.08, 0.2), M.plasterGrey, 0.9, 1.17, -1.42, G); this.add(B(0.06, 1.1, 0.08), M.plasterGrey, 0.9, 1.75, -1.46, G); this.add(B(1.3, 0.06, 0.08), M.plasterGrey, 0.9, 1.75, -1.46, G);
    this.add(B(1.9, 0.22, 1.0, 1), M.mattress, -0.6, 0.11, -0.8, G);
    const bl = this.add(B(0.9, 0.12, 0.9, 1), M.blanket, -1.1, 0.27, -0.8, G); bl.rotation.y = 0.2;
    this.add(new THREE.CylinderGeometry(0.17, 0.2, 0.5, 12), M.steelDark, 1.9, 0.25, -1.1, G); // bin
    G.userData.fill = { pos: [1.0, 1.8, -1.0], color: "#ffb05e", i: 0.6 };
    return G;
  }
  alley() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    const brick = texM(tiles("#8a4636", "#5a2a20", 10), 4, 2);
    this.plane(14, 14, texM(tiles("#4a4e52", "#3a3d40", 4), 6, 6), G, [0, 0, 0], [-Math.PI / 2, 0, 0]);
    this.add(B(14, 4, 0.2), brick, 0, 2, -1.2, G, { cast: false });
    this.add(B(0.2, 4, 8), brick, -2.6, 2, 2.5, G, { cast: false });
    // back door of the restaurant with a warm caged bulb above it
    this.add(B(1.0, 2.1, 0.08), M.woodDark, 1.15, 1.05, -1.08, G); this.add(B(1.16, 0.1, 0.12), M.steelDark, 1.15, 2.14, -1.06, G);
    this.add(B(0.05, 0.05, 0.05), M.steel, 1.45, 1.05, -1.02, G);
    this.add(new THREE.SphereGeometry(0.08, 12, 8), M.lamp, 1.15, 2.42, -0.98, G, { cast: false, noink: true });
    this.add(B(0.24, 0.05, 0.2), M.steelDark, 1.15, 2.52, -1.0, G);
    // bins, crates, cardboard, a vent
    for (const [x, z] of [[-1.7, -0.75], [-1.1, -0.8]]) { this.add(new THREE.CylinderGeometry(0.28, 0.25, 0.85, 18), toon({ color: "#3f5a44" }), x, 0.43, z, G); this.add(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 18), toon({ color: "#2f4434" }), x, 0.88, z, G); }
    this.add(B(0.5, 0.47, 0.42), M.wood, 0.0, 0.235, -0.35, G);   // his crate
    this.add(B(0.5, 0.42, 0.42), M.wood, 0.62, 0.21, -0.5, G);    // crate with the bus tub of leftovers
    this.add(B(0.48, 0.14, 0.34), toon({ color: "#5a6a74" }), 0.62, 0.49, -0.5, G);
    for (let i = 0; i < 4; i++) { const c = this.add(new THREE.CylinderGeometry(0.12, 0.1, 0.02, 18), M.white, 0.56 + (i % 2) * 0.1, 0.57 + i * 0.022, -0.5 + (i % 2) * 0.04, G); c.rotation.z = (i % 2 ? 0.2 : -0.15); }
    this.add(B(0.6, 0.4, 0.5), toon({ color: "#b08a5a" }), -0.75, 0.2, -0.85, G); this.add(B(0.45, 0.3, 0.4), toon({ color: "#c49a66" }), -0.72, 0.55, -0.85, G);
    this.add(B(0.6, 0.4, 0.06), M.steelDark, -0.4, 2.6, -1.08, G);
    G.userData.fill = { pos: [1.15, 2.2, -0.4], color: "#ffbf70", i: 2.2 };
    return G;
  }
  bath() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    this.plane(12, 12, M.tileFloor, G, [0, 0, 0], [-Math.PI / 2, 0, 0]);
    // wall with a mirror opening (x -0.5..0.5, y 1.3..2.3) at z = -0.8; the mirrored room lives behind it
    this.add(B(5.5, 3.2, 0.12), M.tileBlue, -3.25, 1.6, -0.8, G, { cast: false }); this.add(B(5.5, 3.2, 0.12), M.tileBlue, 3.25, 1.6, -0.8, G, { cast: false });
    this.add(B(1.0, 1.3, 0.12), M.tileBlue, 0, 0.65, -0.8, G, { cast: false }); this.add(B(1.0, 0.9, 0.12), M.tileBlue, 0, 2.75, -0.8, G, { cast: false });
    for (const [w, h, x, y] of [[1.12, 0.06, 0, 2.33], [1.12, 0.06, 0, 1.27], [0.06, 1.12, -0.53, 1.8], [0.06, 1.12, 0.53, 1.8]]) this.add(B(w, h, 0.08), M.steel, x, y, -0.76, G);
    this.add(B(8, 3.2, 0.12), M.tileBlue, 0, 1.6, -3.4, G, { cast: false });
    this.plane(8, 3, M.tileFloor, G, [0, 0.001, -2.1], [-Math.PI / 2, 0, 0]);
    // cracks on the glass
    this.cracks = new THREE.Group(); G.add(this.cracks);
    { const [c, g] = cv(1024, 1024); let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      const ix = 732, iy = 312, rays = [];
      const seg = (pts, w, dark) => { g.lineCap = "round"; g.lineJoin = "round";
        g.strokeStyle = "rgba(20,40,48,0.55)"; g.lineWidth = w + 2.5; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + 2, y + 2) : g.moveTo(x + 2, y + 2)); g.stroke();
        g.strokeStyle = "rgba(250,255,255,0.95)"; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
      const walk = (x, y, ang, len, w, depth) => { const pts = [[x, y]]; let L = 0;
        while (L < len) { const st = 18 + rnd() * 30; ang += (rnd() - 0.5) * 0.7; x += Math.cos(ang) * st; y += Math.sin(ang) * st; L += st; pts.push([x, y]);
          if (depth < 2 && rnd() < 0.16) walk(x, y, ang + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.6), len * 0.35, Math.max(1.2, w * 0.6), depth + 1); }
        for (let i = 1; i < pts.length; i++) seg([pts[i - 1], pts[i]], Math.max(1.2, w * (1 - i / pts.length)), true); return pts; };
      for (let i = 0; i < 11; i++) { const ang = (i / 11) * Math.PI * 2 + rnd() * 0.4; rays.push(walk(ix, iy, ang, 280 + rnd() * 620, 5.5, 0)); }
      for (const R of [46, 110, 190]) for (let i = 0; i < 11; i++) { if (rnd() < 0.35) continue; const a0 = (i / 11) * Math.PI * 2 + 0.2, a1 = a0 + (Math.PI * 2) / 11;
        const pts = []; for (let k = 0; k <= 4; k++) { const a = a0 + (a1 - a0) * (k / 4), r = R * (0.85 + rnd() * 0.3); pts.push([ix + Math.cos(a) * r, iy + Math.sin(a) * r]); } seg(pts, R < 60 ? 3 : 2, true); }
      for (let i = 0; i < 9; i++) { const a = rnd() * Math.PI * 2, r = 8 + rnd() * 36; g.fillStyle = `rgba(255,255,255,${0.18 + rnd() * 0.25})`; g.beginPath();
        g.moveTo(ix + Math.cos(a) * r, iy + Math.sin(a) * r); g.lineTo(ix + Math.cos(a + 0.5) * (r + 22), iy + Math.sin(a + 0.5) * (r + 22)); g.lineTo(ix + Math.cos(a + 0.9) * r, iy + Math.sin(a + 0.9) * r); g.fill(); }
      const rg = g.createRadialGradient(ix, iy, 0, ix, iy, 60); rg.addColorStop(0, "rgba(255,255,255,0.7)"); rg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = rg; g.fillRect(ix - 60, iy - 60, 120, 120);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      this.plane(1.0, 1.0, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }), this.cracks, [0, 1.8, -0.79], [0, 0, 0], { noink: true }); }
    // sink
    this.add(B(0.9, 0.18, 0.5, 1), M.white, 0, 0.95, -0.5, G); this.add(B(0.22, 0.86, 0.22), M.white, 0, 0.43, -0.6, G);
    this.add(new THREE.SphereGeometry(0.08, 12, 8), M.tube, 0, 2.7, 0.2, G, { cast: false, noink: true });
    G.userData.fill = { pos: [0, 2.5, 0.3], color: "#d4ecf2", i: 1.2 };
    return G;
  }
  // ---------- sprites: pre-drawn animated billboards living in a set (animals, flames, smoke, workers) ----------
  frames(key, n, dw, dh, pxH, draw) {
    if (this.texCache[key]) return this.texCache[key];
    const W = Math.round((pxH * dw) / dh), out = [];
    for (let i = 0; i < n; i++) {
      const [c, g] = cv(W, pxH); g.scale(W / dw, pxH / dh); draw(new Pen(g), i);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; out.push(t);
    }
    return (this.texCache[key] = out);
  }
  /** opts: { h: world height, aspect: dw/dh, pick(f) -> frame index, flip, emissive, additive, glowK (HDR gain), noShadow, tag, ry } */
  sprite(frames, x, y, z, parent, o) {
    const em = !!o.emissive;
    const mat = em ? new THREE.MeshBasicMaterial({ map: frames[0], transparent: true, depthWrite: !o.additive, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, toneMapped: false, side: THREE.DoubleSide })
      : new THREE.MeshBasicMaterial({ map: frames[0], transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, fog: true });
    if (em) mat.color.setScalar(o.glowK ?? 1);
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(o.h * o.aspect * (o.flip ? -1 : 1), o.h, 1);
    if (em) { m.userData.ndSkip = true; m.castShadow = false; m.renderOrder = 3; }
    else { m.userData.nd = cardNd(frames[0]); m.castShadow = !o.noShadow; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frames[0], alphaTest: 0.5 }); }
    parent.add(m);
    const s = { mesh: m, frames, pick: o.pick || (() => 0), em, tag: o.tag, ry: o.ry, cur: -1 };
    this.sprites.push(s); return s;
  }
  updateSprites(f, tint) {
    for (const s of this.sprites) {
      if (!s.mesh.parent.visible || !s.mesh.visible) continue;
      let p = s.mesh.parent, vis = true; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
      if (!vis) continue;
      const i = ((s.pick(f) % s.frames.length) + s.frames.length) % s.frames.length;
      if (i !== s.cur) { const t = s.frames[i]; s.mesh.material.map = t; if (s.mesh.userData.nd) s.mesh.userData.nd.uniforms.map.value = t; if (s.mesh.customDepthMaterial) s.mesh.customDepthMaterial.map = t; s.cur = i; }
      if (!s.em) s.mesh.material.color.set(tint);
      const wp = new THREE.Vector3(); s.mesh.getWorldPosition(wp);
      if (s.ry === undefined) s.mesh.rotation.y = Math.atan2(this.cam.position.x - wp.x, this.cam.position.z - wp.z) - (s.mesh.parent.rotation?.y || 0);
    }
  }

  // ---------- GoodSeed ep 2: the shepherd's journey (The Lost Sheep) ----------
  // One long world along +x (screen-right = away from home). Zones (x):
  //   meadow fork -24..-6 | fenced fold 0 | olive grove 24..52 | stream 64 | thorn brake 78..92 | gorge 104..140 | ledge 146 (y 5)
  // Marks for shots: this.J = { fold, gate, fork, grove, stream, thorns, gorge, ledge, trail }
  hillside() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a), r = P.rng(1505);
    const T = (c) => toon({ color: c });
    const grass = T("#8fb05a"), grassDk = T("#6c8f45"), rock = T("#b0a594"), rockDk = T("#857b6c"), rockWarm = T("#a8876a");
    const ground = this.plane(1200, 1200, grass, G, [60, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true;
    const J = (this.J = {});
    // distant layered hills all round (painted look)
    const hill = (x, z, rad, h, m) => { const o = this.add(new THREE.SphereGeometry(rad, 28, 14), m, x, -rad * 0.82 * (1 - h), z, G, { cast: false }); o.scale.y = h; o.receiveShadow = true; return o; };
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 150 + r() * 200; hill(60 + Math.cos(a) * d, Math.sin(a) * d, 40 + r() * 60, 0.45 + r() * 0.2, i % 3 ? M.hillFar : M.hill); }
    hill(-40, -40, 30, 0.4, grassDk); hill(10, -55, 36, 0.45, grass); hill(70, -60, 40, 0.5, grassDk);
    // ---- the dirt trail: fold -> grove -> stream -> thorns -> gorge
    const strip = (x0, z0, x1, z1, w = 1.5, y = 0.02) => { const L = Math.hypot(x1 - x0, z1 - z0), m = this.plane(L + 0.6, w, M.dirt, G, [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0]); m.rotation.z = -Math.atan2(z1 - z0, x1 - x0); };
    const trail = [[-22, 6], [-10, 3], [4, 5], [16, 2], [28, 3], [40, -1], [52, 1], [60, 0], [68, 0], [78, 2], [92, 0], [104, 0], [140, 0]];
    for (let i = 0; i < trail.length - 1; i++) if (trail[i][0] !== 60) strip(trail[i][0], trail[i][1], trail[i + 1][0], trail[i + 1][1]);
    strip(-10, 3, -24, -6, 1.1); // the fork: the side path the lamb takes
    J.trail = trail; J.fork = [-10, 0, 3];
    // ---- dense grass (instanced blades, no ink lines) and wildflowers
    const blade = new THREE.ConeGeometry(0.03, 0.34, 3); blade.translate(0, 0.17, 0);
    const bladeMat = T("#7fa24c"), bladeMat2 = T("#9cbf5c");
    for (const [mat, n] of [[bladeMat, 9000], [bladeMat2, 6000]]) {
      const im = new THREE.InstancedMesh(blade, mat, n), o = new THREE.Object3D();
      for (let i = 0; i < n; i++) { let x, z; do { x = -40 + r() * 200; z = -26 + r() * 46; } while ((x > 100 && Math.abs(z) < 8) || (Math.abs(x - 64) < 3));
        o.position.set(x, 0, z); o.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); const k = 0.6 + r() * 0.6; o.scale.set(k, k * (0.7 + r() * 0.6), k); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.userData.ndSkip = true; im.receiveShadow = true; G.add(im);
    }
    const flower = new THREE.SphereGeometry(0.045, 6, 5);
    for (const c of ["#f4ecd0", "#f0c040", "#d77aa8", "#9a8ae0", "#ff8a5a"]) {
      const im = new THREE.InstancedMesh(flower, T(c), 500), o = new THREE.Object3D();
      for (let i = 0; i < 500; i++) { const x = -36 + r() * 130, z = -22 + r() * 40; o.position.set(x, 0.3 + r() * 0.1, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.userData.ndSkip = true; G.add(im);
    }
    // ---- fenced sheepfold at x 0: low dry-stone base + wooden post-and-rail fence, a gate facing +z
    const fold = new THREE.Group(); fold.position.set(0, 0, -4); G.add(fold); J.fold = [0, 0, -4]; J.gate = [0, 0, 3];
    const R = 7, N = 56, gateA = Math.PI / 2;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2; if (Math.abs(a - gateA) < 0.14) continue;
      const st = this.add(new THREE.DodecahedronGeometry(0.28 + r() * 0.08, 0), i % 2 ? rockDk : rock, Math.cos(a) * R, 0.22, Math.sin(a) * R, fold); st.scale.y = 0.75; st.rotation.y = r() * 3;
    }
    for (let i = 0; i < 28; i++) {
      const a0 = (i / 28) * Math.PI * 2, a1 = ((i + 1) / 28) * Math.PI * 2;
      const p0 = [Math.cos(a0) * R, Math.sin(a0) * R], p1 = [Math.cos(a1) * R, Math.sin(a1) * R];
      const nearGate = Math.abs(a0 - gateA) < 0.2 || Math.abs(a1 - gateA) < 0.2;
      this.add(B(0.14, 1.35, 0.14), M.fence, p0[0], 0.68, p0[1], fold);
      if (nearGate) continue;
      for (const y of [0.75, 1.15]) { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), m = this.add(B(L + 0.1, 0.08, 0.06), M.fence, (p0[0] + p1[0]) / 2, y, (p0[1] + p1[1]) / 2, fold); m.rotation.y = -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); }
    }
    // the gate: a swinging frame of rails on a hinge post (this.gateHinge.rotation.y opens it)
    this.gateHinge = new THREE.Group(); this.gateHinge.position.set(-0.85, 0, R); fold.add(this.gateHinge);
    for (const y of [0.5, 0.85, 1.2]) this.add(B(1.7, 0.08, 0.06), M.fence, 0.85, y, 0, this.gateHinge);
    const brace = this.add(B(1.9, 0.07, 0.05), M.fence, 0.85, 0.85, 0, this.gateHinge); brace.rotation.z = 0.4;
    // straw, a water trough and a lean-to shelter inside the fold
    this.plane(5, 3, T("#d8b85a"), fold, [-2.5, 0.03, -3], [-Math.PI / 2, 0, 0.3]);
    this.add(B(2.2, 0.45, 0.6, 1), M.wood, 3, 0.23, -2, fold); this.add(B(2.0, 0.05, 0.45), T("#6a9ab8"), 3, 0.43, -2, fold, { cast: false });
    const shed = new THREE.Group(); shed.position.set(-3, 0, -5); fold.add(shed);
    for (const [x, z] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) this.add(B(0.14, 2.2, 0.14), M.woodDark, x, 1.1, z, shed);
    const rf = this.add(B(3.6, 0.12, 2.2), T("#c9a45a"), 0, 2.3, 0, shed); rf.rotation.x = -0.18;
    // a stone hut with a warm doorway beside the fold (home for the ending)
    const hut = new THREE.Group(); hut.position.set(-12, 0, -9); hut.rotation.y = 0.5; G.add(hut); J.hut = [-12, 0, -9];
    this.add(new THREE.CylinderGeometry(2.4, 2.6, 2.4, 16), rockWarm, 0, 1.2, 0, hut);
    const hr = this.add(new THREE.ConeGeometry(3.0, 1.8, 16), T("#c9a45a"), 0, 3.2, 0, hut);
    this.add(B(0.9, 1.6, 0.1), M.windowWarm, 0, 0.8, 2.5, hut, { cast: false, noink: true });
    // ---- olive grove 24..52: gnarled trunks, silver-green crowns, fallen leaves
    const olive = T("#97a878"), oliveDk = T("#738a5c"), oliveLt = T("#b8c4a0");
    const tree = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = r() * 6; G.add(t);
      for (let k = 0; k < 2; k++) { const tr = this.add(new THREE.CylinderGeometry(0.12, 0.28, 2.2, 7), M.trunk, (k - 0.5) * 0.3, 1.0, 0, t); tr.rotation.z = (k ? 0.28 : -0.22); }
      for (let k = 0; k < 6; k++) { const c = this.add(new THREE.SphereGeometry(0.75 + r() * 0.45, 10, 8), [olive, oliveDk, oliveLt][k % 3], Math.cos(k * 1.1) * 1.1, 2.3 + r() * 0.7, Math.sin(k * 1.1) * 1.0, t); c.scale.y = 0.65; }
      return t; };
    J.grove = [38, 0, 1];
    for (let i = 0; i < 34; i++) { const x = 22 + r() * 32, z = -14 + r() * 28; if (Math.abs(z - 1) < 2.2) continue; tree(x, z, 0.9 + r() * 0.5); }
    for (const x of [8, 14, -18, -26, 60, 74]) tree(x, -10 - r() * 6, 1.1 + r() * 0.3);
    // ---- the stream at x 64: water ribbon along z, banks, stepping stones, reeds
    const water = new THREE.MeshToonMaterial({ gradientMap: grad, color: "#5a8ab8", emissive: "#24466a", emissiveIntensity: 0.35 });
    this.water = this.plane(5.2, 120, water, G, [64, 0.04, 0], [-Math.PI / 2, 0, 0], { noink: true }); J.stream = [64, 0, 0];
    for (let i = 0; i < 40; i++) { const z = -60 + i * 3 + r(); for (const sx of [-1, 1]) { const b = this.add(new THREE.DodecahedronGeometry(0.3 + r() * 0.3, 0), rockDk, 64 + sx * (2.6 + r() * 0.4), 0.1, z, G); b.scale.y = 0.5; } }
    for (const [x, z] of [[62.4, 0.3], [63.6, -0.2], [64.8, 0.4], [66, -0.1]]) { const b = this.add(new THREE.CylinderGeometry(0.42, 0.5, 0.25, 9), rock, x, 0.12, z, G); b.rotation.y = r(); }
    const reed = new THREE.CylinderGeometry(0.025, 0.03, 1.2, 4); reed.translate(0, 0.6, 0);
    { const im = new THREE.InstancedMesh(reed, T("#6a8a3a"), 600), o = new THREE.Object3D();
      for (let i = 0; i < 600; i++) { const sx = r() > 0.5 ? 1 : -1; o.position.set(64 + sx * (2.4 + r() * 1.4), 0, -40 + r() * 80); o.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); o.scale.y = 0.6 + r() * 0.8; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      im.userData.ndSkip = true; G.add(im); }
    // ---- thorn brake 78..92: dark tangled bushes with hooked thorns either side of the trail
    const thornMat = T("#4e5a34"), thornDk = T("#3a4228"), hookMat = T("#2e2a22");
    J.thorns = [85, 0, 1];
    for (let i = 0; i < 60; i++) { const x = 76 + r() * 18, side = r() > 0.5 ? 1 : -1, z = 1 + side * (1.6 + r() * 7);
      const bush = new THREE.Group(); bush.position.set(x, 0, z); G.add(bush); const s = 0.7 + r() * 0.9;
      for (let k = 0; k < 4; k++) { const c = this.add(new THREE.DodecahedronGeometry(0.6 * s, 0), k % 2 ? thornMat : thornDk, (r() - 0.5) * s, 0.5 * s + r() * 0.4 * s, (r() - 0.5) * s, bush); c.scale.y = 0.8; }
      for (let k = 0; k < 10; k++) { const th = this.add(new THREE.ConeGeometry(0.035, 0.28, 4), hookMat, (r() - 0.5) * 1.6 * s, 0.3 + r() * 1.1 * s, (r() - 0.5) * 1.6 * s, bush, { cast: false }); th.rotation.set(r() * 3, 0, r() * 3); } }
    // ---- the gorge 104..140: two tall broken rock walls, gravel floor, fallen boulders
    J.gorge = [120, 0, 0];
    this.plane(40, 9, T("#9a8a72"), G, [122, 0.03, 0], [-Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) for (let i = 0; i < 26; i++) {
      const x = 102 + i * 1.6 + r(), h = 7 + r() * 7 + (i > 18 ? 2 : 0), w = 1.8 + r() * 1.4;
      const blk = this.add(B(w, h, 2.6 + r() * 2, 1), r() > 0.5 ? rockWarm : rockDk, x, h / 2, side * (4.2 + r() * 0.8 + h * 0.06), G); blk.rotation.y = (r() - 0.5) * 0.4; blk.rotation.z = side * (r() - 0.5) * 0.12;
      if (r() > 0.6) { const cap = this.add(new THREE.DodecahedronGeometry(0.9 + r() * 0.6, 0), rock, x, h + 0.3, side * (4.4 + r()), G); cap.scale.y = 0.6; }
    }
    for (let i = 0; i < 40; i++) { const b = this.add(new THREE.DodecahedronGeometry(0.12 + r() * 0.35, 0), r() > 0.5 ? rock : rockDk, 104 + r() * 36, 0.08, (r() - 0.5) * 6, G); b.scale.y = 0.6; }
    // ---- the ledge at the gorge's end: a shelf in the cliff, sheltered by an overhang; the lamb waits here
    J.ledge = [146, 5, -1.5];
    this.add(B(8, 5, 8, 1), rockDk, 147, 2.5, -2, G);
    this.add(B(5, 0.5, 3.4, 1), rock, 146, 5.0, -0.6, G);
    const over = this.add(B(6, 1.2, 3, 1), rockWarm, 147, 8.4, -2.2, G); over.rotation.z = 0.08;
    for (let i = 0; i < 6; i++) { const st = this.add(B(1.4, 0.4, 1.2, 1), rock, 140 + i * 1.0, 0.25 + i * 0.85, 0.8 - i * 0.18, G); st.rotation.y = 0.1 * i; } // rough steps up
    for (let i = 0; i < 30; i++) { const t = this.add(new THREE.ConeGeometry(0.05, 0.5, 3), grassDk, 144 + r() * 4, 5.2, -1.6 + r() * 2, G, { cast: false, noink: true }); t.rotation.z = (r() - 0.5) * 0.5; }
    // painted clouds
    this.hClouds = []; const cr = P.rng(77);
    for (let i = 0; i < 12; i++) {
      const [c, g] = cv(600, 400); const pen = new Pen(g); pen.ol = 0; g.translate(300, 200); g.scale(1.4, 1.2); g.translate(-300, -200); fxCloud(pen, i + 3);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false, color: "#ffd9c0" }));
      const a = cr() * Math.PI * 2, d = 520 + cr() * 200; m.position.set(60 + Math.cos(a) * d, 80 + cr() * 140, Math.sin(a) * d * 0.8); m.scale.setScalar(140 + cr() * 120);
      m.userData.ndSkip = true; m.renderOrder = -1; G.add(m); this.hClouds.push(m);
    }
    G.userData.exterior = true;
    return G;
  }

  country() {
    const G = new THREE.Group(), M = this.M, B = (...a) => this.tbox(...a);
    const ground = this.plane(900, 900, M.grass, G, [0, 0, 0], [-Math.PI / 2, 0, 0]); ground.receiveShadow = true;
    const road = this.plane(100, 3.2, M.dirt, G, [15, 0.01, 0], [-Math.PI / 2, 0, 0]);
    M.dirt.map.repeat.set(30, 1.2);
    const r = P.rng(44);
    // ---- the family estate: a big two-storey farmhouse with wings, veranda, chimneys (porch faces +x, the road) ----
    const H = (this.house = new THREE.Group()); H.position.set(-36, 0, 0); H.rotation.y = Math.PI / 2; G.add(H); this.houseWin = [];
    this.add(B(7, 3.4, 5.5, 2), M.plaster, 0, 1.7, 0, H);
    this.add(B(7.2, 0.22, 5.7), M.cream, 0, 3.45, 0, H);
    this.add(B(7, 2.8, 5.5, 2), M.plaster, 0, 4.9, 0, H);
    const rf = this.add(new THREE.ConeGeometry(5.6, 2.8, 4), M.roofRed, 0, 7.7, 0, H); rf.rotation.y = Math.PI / 4; rf.scale.set(1.08, 1, 0.85);
    for (const s of [-1, 1]) { // one-storey wings
      this.add(B(4.2, 3.0, 4.6, 2), M.plaster, s * 5.6, 1.5, -0.4, H);
      const wr = this.add(new THREE.ConeGeometry(3.4, 1.6, 4), M.roofRed, s * 5.6, 3.8, -0.4, H); wr.rotation.y = Math.PI / 4; wr.scale.set(0.95, 1, 0.9);
      this.houseWin.push(this.add(B(1.0, 1.0, 0.06), M.windowWarm, s * 5.6, 1.7, 1.93, H, { cast: false }));
    }
    for (const x of [1.9, -2.2]) this.add(B(0.6, 2.2, 0.6), M.stone, x, 8.2, x > 0 ? 0.6 : -0.8, H);
    this.chimneys = [[1.9, 9.3, 0.6], [-2.2, 9.3, -0.8]];
    this.houseWin = this.houseWin || []; this.houseFront = [];
    for (const x of [-2, 2]) { const w = this.add(B(1.0, 1.0, 0.06), M.windowWarm, x, 1.9, 2.77, H, { cast: false }); this.houseWin.push(w); this.houseFront.push(w, this.add(B(1.2, 0.08, 0.14), M.cream, x, 1.36, 2.8, H)); }
    for (const x of [-2.3, 0, 2.3]) { const w = this.add(B(0.9, 1.1, 0.06), M.windowWarm, x, 5.0, 2.77, H, { cast: false }); this.houseWin.push(w);
      this.houseFront.push(w, this.add(B(1.1, 0.08, 0.16), M.cream, x, 4.4, 2.8, H), this.add(B(0.14, 1.2, 0.08), M.blue, x - 0.62, 5.0, 2.8, H), this.add(B(0.14, 1.2, 0.08), M.blue, x + 0.62, 5.0, 2.8, H)); }
    for (const x of [-2, 2]) this.houseFront.push(this.add(B(1.2, 0.22, 0.3), M.red, x, 1.25, 2.95, H)); // flower boxes
    this.houseFront.push(this.add(B(1.0, 2.0, 0.06), M.woodDark, 0, 1.0, 2.77, H));
    // veranda: deck, posts, roof, side railings, hanging lanterns
    this.add(B(7.6, 0.25, 2.4, 1), M.plank, 0, 0.12, 4.0, H);
    for (const x of [-3.6, -1.6, 1.6, 3.6]) this.add(B(0.16, 2.9, 0.16), M.cream, x, 1.55, 5.1, H);
    { const vr = this.add(B(7.9, 0.14, 2.75, 2), M.roofRed, 0, 3.22, 4.05, H); vr.rotation.x = 0.15;
      const vc = this.add(B(7.7, 0.04, 2.6), M.plank, 0, 3.1, 4.0, H); vc.rotation.x = 0.15;
      this.add(B(7.7, 0.16, 0.16), M.cream, 0, 2.95, 5.1, H); this.add(B(7.9, 0.24, 0.08), M.cream, 0, 2.99, 5.4, H);
      this.add(B(7.7, 0.16, 0.16), M.cream, 0, 3.36, 2.84, H); }
    for (const s of [-1, 1]) { this.add(B(2.0, 0.08, 0.08), M.cream, s * 2.6, 1.15, 5.1, H); for (let i = 0; i < 6; i++) this.add(B(0.05, 0.8, 0.05), M.cream, s * (1.75 + i * 0.36), 0.7, 5.1, H); }
    this.porchLamps = [];
    for (const x of [-1.6, 1.6]) this.porchLamps.push(this.add(B(0.22, 0.3, 0.22), M.lanternOff, x, 2.6, 5.0, H, { cast: false, noink: true }));
    this.chair = new THREE.Group(); H.add(this.chair); this.chair.position.set(0.3, 0.25, 4.4);
    this.add(B(0.55, 0.06, 0.5), M.wood, 0, 0.42, 0, this.chair); this.add(B(0.55, 0.6, 0.06), M.wood, 0, 0.75, -0.25, this.chair);
    for (const [dx, dz] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) this.add(B(0.05, 0.42, 0.05), M.woodDark, dx, 0.21, dz, this.chair);
    // ---- barn (gambrel), silo, windmill, cottages, paddock ----
    const barn = new THREE.Group(); barn.position.set(-20, 0, -13); G.add(barn);
    const sh = new THREE.Shape(); [[-4, 0], [4, 0], [4, 4], [2.8, 6], [0, 7.2], [-2.8, 6], [-4, 4]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: false }); bg.translate(0, 0, -5);
    this.add(bg, M.barnRed, 0, 0, 0, barn);
    for (const [a, b] of [[[4, 4], [2.8, 6]], [[2.8, 6], [0, 7.2]], [[-4, 4], [-2.8, 6]], [[-2.8, 6], [0, 7.2]]]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = this.add(B(L + 0.3, 0.22, 10.6), M.roofDark, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, 0, barn);
      m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    }
    this.add(B(3.2, 3.6, 0.1), M.barnDoor, 0, 1.8, 5.02, barn);
    for (const s of [-1, 1]) { const x = this.add(B(4.6, 0.16, 0.06), M.white, 0, 1.8, 5.1, barn); x.rotation.z = s * 0.84; }
    for (const [w, h, x, y] of [[3.4, 0.16, 0, 3.65], [3.4, 0.16, 0, 0.05], [0.16, 3.7, -1.65, 1.8], [0.16, 3.7, 1.65, 1.8]]) this.add(B(w, h, 0.08), M.white, x, y, 5.1, barn);
    this.add(B(1.2, 1.2, 0.08), M.white, 0, 5.3, 5.05, barn); this.add(B(1.0, 1.0, 0.1), M.woodDark, 0, 5.3, 5.06, barn);
    this.add(new THREE.CylinderGeometry(1.7, 1.7, 10, 24), M.silo, -13.5, 5, -14.5, G);
    this.add(new THREE.SphereGeometry(1.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.steel, -13.5, 10, -14.5, G);
    for (let i = 1; i < 5; i++) this.add(new THREE.CylinderGeometry(1.73, 1.73, 0.12, 24), M.steelDark, -13.5, i * 2, -14.5, G);
    const wm = new THREE.Group(); wm.position.set(-3, 0, -24); G.add(wm);
    this.add(new THREE.CylinderGeometry(0.2, 0.9, 10, 6), M.steelDark, 0, 5, 0, wm);
    this.windmill = new THREE.Group(); this.windmill.position.set(0, 10, 0.6); wm.add(this.windmill);
    for (let i = 0; i < 12; i++) { const bl = this.add(B(0.35, 1.9, 0.04), M.white, 0, 1.25, 0, new THREE.Group()); const arm = bl.parent; arm.rotation.z = (i / 12) * Math.PI * 2; this.windmill.add(arm); }
    this.add(new THREE.SphereGeometry(0.3, 12, 8), M.red, 0, 0, 0.05, this.windmill);
    this.add(B(0.06, 1.2, 1.8), M.red, 0, 10, -1.2, wm);
    const cottage = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; G.add(c);
      this.add(B(4, 2.6, 3.4, 2), M.plaster, 0, 1.3, 0, c); const cr = this.add(new THREE.ConeGeometry(3.2, 1.6, 4), M.roofRed, 0, 3.4, 0, c); cr.rotation.y = Math.PI / 4; cr.scale.set(1, 1, 0.8);
      this.houseWin.push(this.add(B(0.8, 0.8, 0.06), M.windowWarm, -0.9, 1.5, 1.72, c, { cast: false }), this.add(B(0.8, 0.8, 0.06), M.windowWarm, 0.9, 1.5, 1.72, c, { cast: false }));
      this.add(B(0.8, 1.7, 0.06), M.woodDark, 0, 0.85, 1.72, c); };
    cottage(-46, -11, Math.PI / 2.4); cottage(-47, 11, Math.PI / 1.7); cottage(-30, -22, 0.2);
    // paddock + horses near the barn
    const ring = (cx, cz, rx, rz, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      const p0 = [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz], p1 = [cx + Math.cos(b) * rx, cz + Math.sin(b) * rz];
      this.add(B(0.12, 1.1, 0.12), M.fence, p0[0], 0.55, p0[1], G);
      for (const y of [0.45, 0.9]) { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), m = this.add(B(L, 0.07, 0.05), M.fence, (p0[0] + p1[0]) / 2, y, (p0[1] + p1[1]) / 2, G); m.rotation.y = -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); } } };
    ring(-31, -10, 4.5, 3.2, 16);
    // picnic table in the farmyard (the workers' meal in the memory inset)
    this.add(B(2.4, 0.08, 0.9, 1), M.plank, -19, 0.78, -6.6, G);
    for (const [x, z] of [[-20.1, -6.25], [-17.9, -6.25], [-20.1, -6.95], [-17.9, -6.95]]) this.add(B(0.08, 0.78, 0.08), M.woodDark, x, 0.39, z, G);
    this.add(B(2.4, 0.06, 0.32), M.wood, -19, 0.46, -7.35, G);
    const loaf = this.add(new THREE.SphereGeometry(0.12, 16, 10), toon({ color: "#d99a4a" }), -19.3, 0.88, -6.55, G); loaf.scale.set(1.6, 0.7, 1);
    this.add(new THREE.CylinderGeometry(0.18, 0.12, 0.12, 16), M.wood, -18.5, 0.88, -6.5, G);
    for (const [x, c] of [[-18.55, "#d94a3a"], [-18.42, "#e8b23a"], [-18.6, "#7cae3a"]]) this.add(new THREE.SphereGeometry(0.06, 10, 8), toon({ color: c }), x, 0.97, -6.5 + (x + 18.5) * 0.3, G);
    for (const x of [-19.9, -18.2]) this.add(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 12), M.blue, x, 0.88, -6.4, G);
    // ---- fields: wheat, hay bales, orchard ----
    this.plane(44, 26, M.wheat, G, [32, 0.02, -24], [-Math.PI / 2, 0, 0]);
    for (let i = 0; i < 9; i++) { const b = this.add(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 20), M.hay, 14 + r() * 36, 0.75, -14 - r() * 20, G); b.rotation.z = Math.PI / 2; b.rotation.y = r() * 3; }
    // fences, trees, bushes, hills
    for (let x = -26; x < 60; x += 2.6) this.add(B(0.12, 1.0, 0.12), M.fence, x, 0.5, -2.6, G);
    this.add(B(86, 0.07, 0.05), M.fence, 17, 0.75, -2.6, G); this.add(B(86, 0.07, 0.05), M.fence, 17, 0.4, -2.6, G);
    for (let x = -8; x < 18; x += 2.2) this.add(B(0.12, 0.8, 0.12), M.fence, x, 0.4, 5.4, G);
    this.add(B(26, 0.07, 0.05), M.fence, 5, 0.6, 5.4, G);
    const tree = (x, z, s, k = r()) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); G.add(t);
      this.add(new THREE.CylinderGeometry(0.15, 0.22, 1.8, 8), M.trunk, 0, 0.9, 0, t); const c = this.add(new THREE.SphereGeometry(1.2, 12, 10), k > 0.5 ? M.leaf : M.leaf2, 0, 2.5, 0, t); c.scale.y = 1.1; return t; };
    tree(-40, -6, 1.6); tree(-31, 7.5, 1.3); tree(-8, 9, 1.4); tree(6, -10, 1.3); tree(22, 9, 1.5); tree(38, -9, 1.4); tree(-46, 4, 1.8); tree(-26, -20, 1.5);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const t = tree(-56 + i * 3.2, -24 + j * 3.4, 0.75, 0.2); t.children[1].material = M.orchard;
      for (let k = 0; k < 4; k++) this.add(new THREE.SphereGeometry(0.16, 8, 6), M.red, Math.cos(k * 1.7) * 0.9, 2.4 + Math.sin(k * 2.3) * 0.6, Math.sin(k * 1.7) * 0.9 + 0.3, t, { cast: false }); }
    for (let i = 0; i < 40; i++) { const x = -40 + r() * 100, z = (r() > 0.5 ? 1 : -1) * (3.5 + r() * 14); if (x < -20 && z > 3 && z < 13) continue; const b = this.add(new THREE.SphereGeometry(0.5 + r() * 0.6, 10, 8), M.leaf2, x, 0.2, z, G); b.scale.y = 0.6; }
    for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 170 + r() * 160; const h = this.add(new THREE.SphereGeometry(45 + r() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, G, { cast: false }); h.scale.y = 0.5; }
    // ---- road lanterns (lit by the story, from the house outward) ----
    this.roadLamps = [];
    for (let i = 0; i < 22; i++) { const x = -29 + i * 4.2;
      this.add(B(0.1, 2.3, 0.1), M.woodDark, x, 1.15, 1.95, G); this.add(B(0.5, 0.06, 0.06), M.woodDark, x - 0.2, 2.25, 1.95, G);
      const l = this.add(B(0.2, 0.26, 0.2), M.lanternOff, x - 0.38, 2.05, 1.95, G, { cast: false, noink: true }); this.roadLamps.push(l); }
    // ---- painted clouds ----
    this.clouds = [];
    const cr = P.rng(90);
    for (let i = 0; i < 10; i++) {
      const [c, g] = cv(600, 400); const pen = new Pen(g); pen.ol = 0; g.translate(300, 200); g.scale(1.4, 1.2); g.translate(-300, -200); fxCloud(pen, i + 1);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false, color: "#ffd9c0" }));
      const a = Math.PI * (0.55 + cr() * 0.9), d = 520 + cr() * 200; m.position.set(Math.cos(a) * d, 90 + cr() * 120, Math.sin(a) * d * 0.8); m.scale.setScalar(140 + cr() * 120);
      m.userData.ndSkip = true; m.renderOrder = -1; G.add(m); this.clouds.push(m);
    }
    // ---- livestock + workers (pre-drawn animated sprites) ----
    const day = (this.dayLife = new THREE.Group()); G.add(day);
    const cowF = [0, 1, 2].map((k) => this.frames(`cow${k}`, 9, AN.COW_W, AN.COW_H, 520, (p, i) => AN.drawCow(p, { kind: k, head: [0, 0.5, 1][Math.floor(i / 3)], tail: [0, 0.5, 1][i % 3] })));
    const cr2 = P.rng(7);
    for (let i = 0; i < 16; i++) {
      const x = -15 + (i % 8) * 3.6 + cr2() * 2, z = -5.5 - Math.floor(i / 8) * 5 - cr2() * 4, off = Math.floor(cr2() * 400), k = i % 3;
      if ((x > -22 && x < -16 && z > -9) || (x > -13.5 && x < -6.5 && z > -9)) continue;
      this.sprite(cowF[k], x, 0, z, G, { h: 1.55, aspect: AN.COW_W / AN.COW_H, flip: cr2() > 0.5, tag: "cow",
        pick: (f) => { const c = ((f + off) % 300) / 300, hd = c < 0.45 ? 2 : c < 0.52 ? 1 : c < 0.92 ? 0 : 1, tl = Math.floor(((f + off) % 48) / 16); return hd * 3 + [0, 1, 2][tl]; } });
    }
    const sheepF = this.frames("sheep", 2, AN.SHEEP_W, AN.SHEEP_H, 300, (p, i) => AN.drawSheep(p, { head: i }));
    for (let i = 0; i < 11; i++) { const off = Math.floor(cr2() * 200); this.sprite(sheepF, -6 + cr2() * 22, 0, 7 + cr2() * 7, G, { h: 0.85, aspect: AN.SHEEP_W / AN.SHEEP_H, flip: cr2() > 0.5, tag: "sheep", pick: (f) => (((f + off) % 160) < 90 ? 1 : 0) }); }
    const horseF = this.frames("horse", 4, AN.HORSE_W, AN.HORSE_H, 520, (p, i) => AN.drawHorse(p, { head: i >> 1, tail: i & 1 }));
    for (const [x, z, off] of [[-32.5, -10.5, 0], [-29.5, -9.2, 90]]) this.sprite(horseF, x, 0, z, G, { h: 1.9, aspect: AN.HORSE_W / AN.HORSE_H, flip: off > 0, pick: (f) => ((((f + off) % 220) < 120 ? 2 : 0) + (((f + off) % 40) < 20 ? 1 : 0)) });
    const henF = [this.frames("hen", 2, AN.HEN_W, AN.HEN_H, 160, (p, i) => AN.drawHen(p, { peck: i })), this.frames("henB", 2, AN.HEN_W, AN.HEN_H, 160, (p, i) => AN.drawHen(p, { peck: i, col: "#b5652e" }))];
    for (let i = 0; i < 7; i++) { const off = Math.floor(cr2() * 50); this.sprite(henF[i % 2], -27 + cr2() * 5, 0, 2.6 + cr2() * 1.6, day, { h: 0.38, aspect: 1, flip: cr2() > 0.5, pick: (f) => (((f + off) % 26) < 9 ? 1 : 0) }); }
    const WORKERS = [{ skin: "#e8b48a", top: "#c9b48a", pants: "#4a5a7a", shoes: "#4a2e1c", hair: "#3a2a20", build: "adult", hat: "straw" },
      { skin: "#c99067", top: "#9a3a2a", pants: "#3a3a40", shoes: "#4a2e1c", hair: "#1f1a1c", build: "stout", hat: "straw" },
      { skin: "#f5c9a0", top: "#5a7a4a", pants: "#6e4a2c", shoes: "#4a2e1c", hair: "#c98a3a", build: "adult", hat: "straw", long: true }];
    WORKERS.forEach((L, i) => {
      const fr = this.frames(`worker${i}`, 2, 600, 1000, 360, (p, k) => drawPerson(p, L, { facing: i % 2 ? -1 : 1, expr: "warm", seed: 3 + i,
        armR: { e: [0.35, 0.1 + 0.3 * k], h: [0.6, -0.2 + 0.6 * k], front: true, prop: "pitchfork" }, armL: { e: [0.2, 0.4], h: [0.45, 0.35 + 0.3 * k], front: true } }));
      this.sprite(fr, 18 + i * 3.4, 0, -9.5 - i * 1.6, day, { h: 2.25, aspect: 0.6, pick: (f) => (((f + i * 17) % 50) < 25 ? 0 : 1) });
    });
    const smokeF = this.frames("smoke", 8, 300, 600, 256, (p, i) => AN.drawSmoke(p, i / 8));
    for (const [x, y, z] of this.chimneys) { const wp = new THREE.Vector3(x, y, z).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 2)).add(H.position);
      const s = this.sprite(smokeF, wp.x, wp.y, wp.z, G, { h: 3.2, aspect: 0.5, pick: (f) => Math.floor(f / 4), noShadow: true }); s.mesh.material.alphaTest = 0.02; s.mesh.userData.ndSkip = true; s.mesh.castShadow = false; }
    G.add(this.feastSet());
    G.userData.exterior = true;
    return G;
  }

  // ---------- the welcome-home banquet in the yard beside the house (night; visible when S.feast) ----------
  feastSet() {
    const F = (this.feast = new THREE.Group()), M = this.M, B = (...a) => this.tbox(...a);
    // long table with a white cloth, benches behind (guests face the camera, +z)
    this.add(B(9.4, 0.32, 1.25, 1), M.cloth, -29, 0.66, 6.0, F); this.add(B(9.2, 0.06, 1.1, 1), M.cloth, -29, 0.84, 6.0, F);
    this.add(B(9.2, 0.06, 0.35), M.wood, -29, 0.46, 5.25, F);
    this.add(B(1.25, 0.06, 0.35), M.wood, -24.0, 0.46, 6.0, F);
    // roast calf on a platter, bread, fruit, goblets, plates, candles
    this.add(new THREE.CylinderGeometry(0.55, 0.55, 0.04, 32), M.steel, -29, 0.89, 6.05, F).scale.set(1.4, 1, 0.8);
    const calf = this.add(new THREE.SphereGeometry(0.34, 20, 14), M.roast, -29, 1.04, 6.05, F); calf.scale.set(1.5, 0.62, 0.8);
    for (const s of [-1, 1]) this.add(new THREE.SphereGeometry(0.08, 10, 8), M.leaf, -29 + s * 0.5, 0.95, 6.15, F);
    const flameF = this.frames("flame", 6, 100, 200, 96, (p, i) => AN.drawFlame(p, i / 6));
    const glowT = (() => { const [c, g] = cv(256, 256); AN.drawGlow(g, "rgba(255,190,110,1)"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return [t]; })();
    this.glowT = glowT;
    const r = P.rng(12);
    for (let i = 0; i < 11; i++) {
      const x = -33.4 + i * 0.88;
      if (Math.abs(x + 29) > 0.6) { this.add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 10), M.white, x, 0.97, 6.25, F, { cast: false });
        const off = Math.floor(r() * 6); this.sprite(flameF, x, 1.07, 6.25, F, { h: 0.09, aspect: 0.5, emissive: true, glowK: 2.4, pick: (f) => Math.floor(f / 2) + off }); }
      const px = x + 0.44;
      if (px < -24.6) { this.add(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 20), M.white, px, 0.88, 5.75, F, { cast: false }); this.add(new THREE.CylinderGeometry(0.04, 0.025, 0.16, 10), M.gold, px + 0.15, 0.96, 5.95, F, { cast: false }); }
      if (i % 3 === 1) { const l = this.add(new THREE.SphereGeometry(0.09, 12, 8), toon({ color: "#d99a4a" }), x + 0.2, 0.92, 6.4, F); l.scale.set(1.6, 0.7, 1); }
      if (i % 3 === 2) for (const [dx, c] of [[0, "#c43a2a"], [0.09, "#e8b23a"], [0.04, "#5e8a2e"]]) this.add(new THREE.SphereGeometry(0.055, 10, 8), toon({ color: c }), x + dx, 0.93, 6.35 + dx, F, { cast: false });
    }
    // string lights between four poles (catenaries), warm HDR bulbs
    const poles = [[-34.6, 4.2], [-34.6, 9.8], [-23.2, 4.2], [-23.2, 9.8]];
    for (const [x, z] of poles) this.add(B(0.12, 4.3, 0.12), M.woodDark, x, 2.15, z, F);
    this.bulbs = [];
    const wire = (a, b, n, sag) => { for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = 4.2 - sag * 4 * t * (1 - t);
      const m = this.add(new THREE.SphereGeometry(0.055, 8, 6), M.bulb, x, y - 0.08, z, F, { cast: false, noink: true }); this.bulbs.push(m); } };
    wire(poles[0], poles[3], 22, 1.0); wire(poles[1], poles[2], 22, 1.0); wire(poles[0], poles[2], 18, 0.6); wire(poles[1], poles[3], 18, 0.6); wire(poles[0], poles[1], 10, 0.4);
    // bonfire: stone ring, logs + animated fire sprite, glow
    this.fire = [-21.0, 0, 8.6];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; this.add(new THREE.SphereGeometry(0.16, 8, 6), M.stoneGrey, this.fire[0] + Math.cos(a) * 0.75, 0.08, this.fire[2] + Math.sin(a) * 0.75, F); }
    const fireF = this.frames("fire", 8, 600, 800, 400, (p, i) => AN.drawFire(p, i / 8));
    this.sprite(fireF, this.fire[0], 0.02, this.fire[2], F, { h: 1.7, aspect: 0.75, emissive: true, glowK: 1.9, pick: (f) => Math.floor(f / 2) });
    const halo = this.sprite(glowT, this.fire[0], -0.6, this.fire[2] + 0.05, F, { h: 3.4, aspect: 1, emissive: true, additive: true, glowK: 0.55 });
    // standing torches by the path
    for (const [x, z] of [[-24.2, 3.4], [-33.8, 3.4], [-22.0, 11.0]]) { this.add(B(0.08, 1.8, 0.08), M.woodDark, x, 0.9, z, F); this.add(new THREE.CylinderGeometry(0.1, 0.06, 0.16, 10), M.steelDark, x, 1.86, z, F);
      const off = Math.floor(r() * 6); this.sprite(flameF, x, 1.9, z, F, { h: 0.42, aspect: 0.5, emissive: true, glowK: 2.0, pick: (f) => Math.floor(f / 2) + off }); }
    // sky lanterns (positioned by the story)
    const slT = this.frames("skylantern", 1, 200, 260, 128, (p) => AN.drawSkyLantern(p));
    this.skyLanterns = [];
    for (let i = 0; i < 26; i++) { const s = this.sprite(slT, 0, -50, 0, F, { h: 0.6, aspect: 200 / 260, emissive: true, glowK: 1.6 }); this.skyLanterns.push(s.mesh); }
    F.visible = false;
    return F;
  }

  // ---------- cards (two pools so a transition can show two shots without redrawing) ----------
  card(i, pool) {
    const P0 = this.pools[pool];
    if (P0[i]) return P0[i];
    const c = document.createElement("canvas"); c.width = 1200; c.height = 2000;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5 - 0.025, 0);
    const mesh = new THREE.Mesh(geo, mat); mesh.userData.nd = cardNd(t); mesh.castShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false, fog: true }));
    blob.rotation.x = -Math.PI / 2; blob.userData.ndSkip = true; blob.renderOrder = 1;
    this.scene.add(mesh); this.scene.add(blob);
    return (P0[i] = { c, g: c.getContext("2d"), t, mat, mesh, blob, key: "" });
  }
  /** actor: { key, draw(p), x, y, z, dw?, h?, res? (canvas px height), flip?, ry?, flat?, alpha?, blob?, ground?, tint?, emissive? } */
  drawActors(list, tint, pool) {
    for (const k in this.pools) this.pools[k].forEach((c) => { c.mesh.visible = c.blob.visible = false; });
    list.forEach((a, i) => {
      const c = this.card(i, pool), dw = a.dw || 600, CH = a.res || 2000, CW = Math.round((CH * dw) / 1000);
      const key = a.key + "|" + dw + "|" + CH;
      if (key !== c.key) {
        if (c.c.width !== CW || c.c.height !== CH) { c.c.width = CW; c.c.height = CH; c.t.dispose(); }
        c.key = key;
        c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.clearRect(0, 0, CW, CH); c.g.setTransform(CW / dw, 0, 0, CH / 1000, 0, 0);
        a.draw(new Pen(c.g)); c.t.needsUpdate = true;
      }
      const h = a.h || 2.25, w = (h * dw) / 1000, m = c.mesh;
      m.visible = true; m.position.set(a.x, a.y, a.z); m.scale.set(w * (a.flip ? -1 : 1), h, 1);
      if (a.flat) m.rotation.set(-Math.PI / 2, 0, a.rot || 0);
      else if (a.ry !== undefined) m.rotation.set(0, a.ry, a.roll || 0);
      else m.rotation.set(0, Math.atan2(this.cam.position.x - a.x, this.cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
      if (a.emissive) { c.mat.color.setScalar(a.emissive); c.mat.toneMapped = false; m.userData.ndSkip = true; } else { c.mat.color.set(a.tint || tint); m.userData.ndSkip = false; }
      c.mat.opacity = a.alpha ?? 1; c.mat.transparent = true; c.mat.blending = a.additive ? THREE.AdditiveBlending : THREE.NormalBlending; c.mat.depthWrite = !a.additive;
      m.castShadow = a.shadow !== false && !a.emissive; m.renderOrder = a.order || 2;
      if (a.blob !== false && !a.flat && !a.emissive) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.015, a.z); c.blob.scale.set(0.95 * (h / 2.25) * (dw / 600), 0.55 * (h / 2.25), 1); }
    });
  }

  // ---------- post chain ----------
  post() {
    const fsGeo = new THREE.PlaneGeometry(2, 2);
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
    const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
    this.inkU = { col: { value: null }, nd: { value: null }, res: { value: new THREE.Vector2(1080, 1920) }, px: { value: 2.5 }, sat: { value: 1.08 },
      lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
    this.inkScene = this.fs(new THREE.ShaderMaterial({ uniforms: this.inkU, vertexShader: VS,
      fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
      float edgeAt(vec2 uv, float r){
        vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
        float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
        for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
          vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
          float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
          if (card && ds > 0.) continue;
          if (card) ds = 1e4;
          vec3 ns = s.rgb*2.-1.;
          e = max(e, smoothstep(.006, .02, (ds - d)/d));
          if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
        }
        return e * (1. - smoothstep(140., 520., d)*.8);
      }
      void main(){
        vec3 c = texture2D(col, vUv).rgb;
        float e = edgeAt(vUv, px);
        c = mix(c, vec3(.012,.01,.014), e);
        float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
        c = c*gain + lift;
        vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
        c = mix(c, vec3(1.), flash);
        gl_FragColor = vec4(c,1.); }` }));
    this.dofU = { src: { value: null }, nd: { value: null }, res: { value: new THREE.Vector2(1080, 1920) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 },
      glow: { value: 0 }, streak: { value: 0 }, thr: { value: 0.92 } };
    const dm = new THREE.ShaderMaterial({ uniforms: this.dofU, vertexShader: VS,
      fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near, glow, streak, thr; varying vec2 vUv;
      float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
      void main(){
        float c0 = coc(vUv); vec3 col;
        if (cinf < .5 || c0 < .6) col = texture2D(src, vUv).rgb;
        else { vec3 acc = vec3(0.); float wsum = 0.;
          for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
            vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
            float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
            acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
          col = acc/max(wsum,1e-3); }
        float k = res.y/1920.;
        if (glow > 0.) { vec3 g = vec3(0.);
          for (int i=0;i<28;i++){ float fi = float(i); float r = (6. + fi*fi*0.22)*k; float a = fi*2.39996; vec2 o = vec2(cos(a), sin(a))*r/res;
            g += max(texture2D(src, vUv+o).rgb - thr, 0.) * (1.15 - fi/28.); }
          col += g*glow*0.16; }
        if (streak > 0.) { vec3 s = vec3(0.);
          for (int i=-16;i<=16;i++){ float fi = float(i); vec2 o = vec2(fi*26.*k/res.x, 0.); s += max(texture2D(src, vUv+o).rgb - thr - .15, 0.) * (1. - abs(fi)/17.); }
          col += s*streak*vec3(.75,.85,1.)*0.22; }
        gl_FragColor = vec4(col, 1.); }` });
    dm.toneMapped = false;
    this.dofScene = this.fs(dm);
    // compositor: transitions between two rendered shots + screen effects (in display space)
    this.cU = { tA: { value: null }, tB: { value: null }, t: { value: 0 }, mode: { value: 0 }, res: { value: new THREE.Vector2(1080, 1920) }, ctr: { value: new THREE.Vector2(0.5, 0.5) },
      frame: { value: 0 }, grain: { value: 0.035 }, chroma: { value: 0 }, lines: { value: 0 }, motes: { value: 0 }, motesCol: { value: new THREE.Color(1, 0.8, 0.5) }, motesUp: { value: 1 },
      leak: { value: 0 }, leakCol: { value: new THREE.Color(1, 0.6, 0.25) }, box: { value: 0 }, fade: { value: 0 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 1, 1) },
      zb: { value: 0 }, dblur: { value: new THREE.Vector2(0, 0) }, inset: { value: new THREE.Vector3(0.5, 0.7, 0.3) }, tint: { value: new THREE.Color(1, 1, 1) } };
    const cm = new THREE.ShaderMaterial({ uniforms: this.cU, vertexShader: VS, fragmentShader: COMPOSITE });
    cm.toneMapped = false;
    this.compScene = this.fs(cm);
    this.rtW = 0;
  }
  ensureTargets() {
    const v = new THREE.Vector2(); this.r.getDrawingBufferSize(v);
    if (v.x === this.rtW && v.y === this.rtH) return;
    this.rtW = v.x; this.rtH = v.y;
    for (const k of ["rtColor", "rtNd", "rtInk", "rtA", "rtB"]) this[k]?.dispose();
    this.rtColor = new THREE.WebGLRenderTarget(v.x, v.y, { samples: 4, type: THREE.HalfFloatType });
    this.rtNd = new THREE.WebGLRenderTarget(v.x, v.y, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.rtInk = new THREE.WebGLRenderTarget(v.x, v.y, { type: THREE.HalfFloatType });
    this.rtA = new THREE.WebGLRenderTarget(v.x, v.y, { type: THREE.HalfFloatType });
    this.rtB = new THREE.WebGLRenderTarget(v.x, v.y, { type: THREE.HalfFloatType });
    this.inkU.col.value = this.rtColor.texture; this.inkU.nd.value = this.rtNd.texture; this.inkU.res.value.set(v.x, v.y);
    this.dofU.src.value = this.rtInk.texture; this.dofU.nd.value = this.rtNd.texture; this.dofU.res.value.set(v.x, v.y);
    this.cU.tA.value = this.rtA.texture; this.cU.tB.value = this.rtB.texture; this.cU.res.value.set(v.x, v.y);
  }
  swapForNd(on) {
    this.scene.traverse((o) => {
      if (!o.isMesh && !o.isSprite) return;
      if (on) {
        o.userData.mat0 = o.material;
        if (o.userData.ndSkip || o === this.sky || (o.material && o.material.userData && o.material.userData.emissive)) { o.userData.vis0 = o.visible; o.visible = false; return; }
        o.material = o.userData.nd || ndMat;
      } else {
        o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
      }
    });
  }

  // ---------- one shot into a target ----------
  /** S: { set, light (key | object), lightMod, cam:{pos,look,fov,roll,up}, actors, dof, state(film,f)?, shadowAt?, fill?, lights?: [{pos,color,i,dist}],
   *       feast?, lamps? (road lanterns lit), porch?, sky lanterns via state } */
  renderShot(S, f, target, pool) {
    const r = this.r, cam = this.cam, L = { ...(typeof S.light === "string" ? LIGHTS[S.light] : S.light), ...(S.lightMod || {}) };
    for (const k in this.sets) this.sets[k].visible = k === S.set;
    const set = this.sets[S.set];
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemi;
    this.sun.color.set(L.sun); this.sun.intensity = L.sunI;
    const fl = S.fill || set.userData.fill; this.fill.intensity = fl ? fl.i * (L.fillK ?? 1) : 0; if (fl) { this.fill.position.set(...fl.pos); this.fill.color.set(fl.color); }
    this.pts.forEach((p, i) => { const d = (S.lights || [])[i]; p.intensity = d ? d.i : 0; if (d) { p.position.set(...d.pos); p.color.set(d.color); p.distance = d.dist || 14; } });
    const ext = !!set.userData.exterior; this.sky.visible = ext;
    if (L.fog) { this.scene.fog.color.set(L.fog[0]); this.scene.fog.near = L.fog[1]; this.scene.fog.far = L.fog[2]; } else { this.scene.fog.near = 1e4; this.scene.fog.far = 2e4; }
    if (ext) { this.skyU.top.value.set(L.skyTop); this.skyU.hor.value.set(L.skyHor); this.skyU.sunCol.value.set(L.sunDisc || "#000"); this.skyU.sunSize.value = L.sunSize || 0; this.skyU.stars.value = L.stars || 0; }
    cam.position.set(...S.cam.pos); cam.up.set(...(S.cam.up || [0, 1, 0])); cam.lookAt(...S.cam.look); cam.rotateZ(((S.cam.roll || 0) * Math.PI) / 180);
    cam.fov = S.cam.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.sky.position.copy(cam.position);
    if (this.clouds) for (const c of this.clouds) { c.quaternion.copy(cam.quaternion); c.material.color.set(L.cloud || "#ffd9c0"); c.material.opacity = L.cloudA ?? 1; }
    const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180, dir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    this.skyU.sunDir.value.copy(S.moonDir ? new THREE.Vector3(...S.moonDir).normalize() : dir);
    const focus = new THREE.Vector3(...(S.shadowAt || S.cam.look));
    this.sun.position.copy(focus).addScaledVector(dir, 60); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera, e = S.shadowExt || 8; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 140; sc.updateProjectionMatrix();
    // per-shot set state resets
    if (this.houseFront) this.houseFront.forEach((m) => (m.visible = !S.cutaway));
    if (this.feast) { this.feast.visible = !!S.feast; this.dayLife.visible = !S.night; }
    if (this.roadLamps) this.roadLamps.forEach((m, i) => (m.material = i < (S.lamps || 0) ? this.M.lanternOn : this.M.lanternOff));
    if (this.porchLamps) this.porchLamps.forEach((m) => (m.material = S.porch ? this.M.lanternOn : this.M.lanternOff));
    if (this.windmill) this.windmill.rotation.z = -f * 0.02;
    if (this.skyLanterns) this.skyLanterns.forEach((m) => (m.visible = false));
    if (S.state) S.state(this, f);
    this.drawActors(S.actors || [], L.tint, pool);
    this.updateSprites(f, L.tint);
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.setRenderTarget(this.rtColor); r.setClearColor(0x000000, 1); r.clear(); r.render(this.scene, cam);
    const fog = this.scene.fog; this.scene.fog = null; r.shadowMap.autoUpdate = false;
    this.swapForNd(true); r.setRenderTarget(this.rtNd); r.setClearColor(0x000000, 0); r.clear(); r.render(this.scene, cam); this.swapForNd(false);
    this.scene.fog = fog; r.shadowMap.autoUpdate = true;
    const k = this.rtH / 1920;
    this.inkU.px.value = 2.5 * k; this.inkU.flash.value = S.flash || 0; this.inkU.vig.value = L.vig ?? 0.22;
    this.inkU.sat.value = L.sat; this.inkU.gain.value.set(L.gain || "#ffffff"); this.inkU.lift.value.set(L.lift || "#000000");
    r.setRenderTarget(this.rtInk); r.render(this.inkScene, this.fsCam);
    const D = S.dof || { focus: 5, cinf: 0 };
    this.dofU.focus.value = D.focus; this.dofU.cinf.value = D.cinf * k; this.dofU.near.value = D.near ?? 1;
    this.dofU.glow.value = S.glow ?? L.glow ?? 0.25; this.dofU.streak.value = S.streak ?? L.streak ?? 0; this.dofU.thr.value = S.thr ?? 0.92;
    r.setRenderTarget(target); r.render(this.dofScene, this.fsCam);
  }

  // ---------- one frame: X = { A, B?, mode, t, ctr?, fx? } ----------
  render(X, f) {
    this.ensureTargets();
    this.renderShot(X.A, f, this.rtA, "A");
    if (X.B) this.renderShot(X.B, f, this.rtB, "B");
    const U = this.cU, fx = X.fx || {};
    U.mode.value = X.B ? X.mode : 0; U.t.value = X.t || 0; U.ctr.value.set(...(X.ctr || fx.ctr || [0.5, 0.5])); U.frame.value = f;
    U.grain.value = fx.grain ?? 0.035; U.chroma.value = fx.chroma || 0; U.lines.value = fx.lines || 0; U.motes.value = fx.motes || 0; U.motesCol.value.set(fx.motesCol || "#ffd08a"); U.motesUp.value = fx.motesUp ?? 1;
    U.leak.value = fx.leak || 0; U.leakCol.value.set(fx.leakCol || "#ff9a40"); U.box.value = fx.box || 0; U.fade.value = fx.fade || 0; U.flash.value = fx.flash || 0; U.flashCol.value.set(fx.flashCol || "#ffffff");
    U.zb.value = fx.zb || 0; U.dblur.value.set(...(fx.dblur || [0, 0])); U.inset.value.set(...(X.inset || [0.5, 0.7, 0.3])); U.tint.value.set(fx.tint || "#ffffff");
    this.r.setRenderTarget(null); this.r.render(this.compScene, this.fsCam);
  }
}

const COMPOSITE = `
uniform sampler2D tA, tB; uniform float t, frame, grain, chroma, lines, motes, motesUp, leak, box, fade, flash, zb; uniform int mode;
uniform vec2 res, ctr, dblur; uniform vec3 motesCol, leakCol, flashCol, inset, tint; varying vec2 vUv;
#define PI 3.14159265
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1.,0.)), f.x), mix(h21(i+vec2(0.,1.)), h21(i+vec2(1.,1.)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i=0;i<5;i++){ s += a*vn(p); p *= 2.03; a *= .5; } return s; }
float asp(){ return res.x/res.y; }
vec2 P(vec2 uv){ return (uv-ctr)*vec2(asp(),1.); }
vec3 S(sampler2D s, vec2 uv){ return texture2D(s, clamp(uv, vec2(.001), vec2(.999))).rgb; }
vec3 bDir(sampler2D s, vec2 uv, vec2 d){ if (length(d) < .0005) return S(s,uv); vec3 a = vec3(0.); for (int i=0;i<12;i++) a += S(s, uv + d*(float(i)/11.-.5)); return a/12.; }
vec3 bZoom(sampler2D s, vec2 uv, vec2 c, float k){ if (k < .001) return S(s,uv); vec3 a = vec3(0.); for (int i=0;i<12;i++) a += S(s, c + (uv-c)*(1. - k*float(i)/11.)); return a/12.; }
vec3 bDisc(sampler2D s, vec2 uv, float r){ if (r < .0005) return S(s,uv); vec3 a = vec3(0.); for (int i=0;i<16;i++){ float fi=float(i); float rr = sqrt((fi+.5)/16.)*r; float an = fi*2.39996; a += S(s, uv + vec2(cos(an)/asp(), sin(an))*rr); } return a/16.; }
vec3 A(vec2 uv){ vec3 c = zb > 0. ? bZoom(tA, uv, ctr, zb) : bDir(tA, uv, dblur); return c; }
vec3 screen(vec3 a, vec3 b){ return 1. - (1.-a)*(1.-b); }
vec2 vor(vec2 p, out float id){ vec2 n = floor(p), f = fract(p); float d1 = 8., d2 = 8.; id = 0.;
  for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++){ vec2 g = vec2(float(i),float(j)); vec2 o = vec2(h21(n+g), h21(n+g+19.)); float d = length(g+o-f);
    if (d < d1){ d2 = d1; d1 = d; id = h21(n+g+3.7); } else if (d < d2) d2 = d; } return vec2(d1, d2); }
vec3 comp(vec2 uv){
  float e = smoothstep(0.,1.,t);
  if (mode == 0) return A(uv);
  if (mode == 1) return mix(A(uv), S(tB,uv), e);
  if (mode == 2) { // zoom punch through a flash
    vec3 c; if (t < .5){ float k = t*2.; c = bZoom(tA, ctr + (uv-ctr)/(1.+.7*k*k), ctr, .35*k*k); } else { float k = (1.-t)*2.; c = bZoom(tB, ctr + (uv-ctr)*(1.-.35*k*k), ctr, .3*k*k); }
    return c + vec3(1.,.95,.85)*max(0., 1.-abs(t-.5)*7.)*.8; }
  if (mode == 3) { // whip pan (content slides right) with heavy motion blur
    float bw = .45*sin(PI*t); vec2 q = uv - vec2(e,0.); return q.x >= 0. ? bDir(tA, q, vec2(bw,0.)) : bDir(tB, q+vec2(1.,0.), vec2(bw,0.)); }
  if (mode == 4) { // film burn / light leak
    vec3 c = mix(A(uv), S(tB,uv), smoothstep(.4,.6,t)); float a = sin(PI*t);
    vec2 q = uv*vec2(1.,.6); float b1 = smoothstep(.75,0., length(q - vec2(-.2+1.4*t, .35))), b2 = smoothstep(.6,0., length(q - vec2(1.1-1.2*t, .2+.2*t)));
    vec3 L = vec3(1.,.45,.12)*b1*1.4 + vec3(1.,.85,.45)*b2 + vec3(1.,.7,.4)*fbm(uv*3.+t*2.)*.5; return screen(c, L*a*1.3); }
  if (mode == 5) { // digital glitch
    vec2 bl = floor(uv*vec2(6.,46.)) + floor(frame*.5)*7.; float n = h21(bl), a = sin(PI*t);
    vec2 q = uv + vec2((h21(bl+3.)-.5)*.18*a*step(.55,n), 0.); bool useB = h21(bl+9.) < t*1.25-.12;
    vec3 c; if (useB) c = vec3(S(tB,q+vec2(.012*a,0.)).r, S(tB,q).g, S(tB,q-vec2(.012*a,0.)).b); else c = vec3(S(tA,q+vec2(.02*a,0.)).r, S(tA,q).g, S(tA,q-vec2(.02*a,0.)).b);
    c *= 1. - .25*a*step(.5, fract(uv.y*res.y*.25)); return c + vec3(.2,.9,.85)*a*step(.93,n)*.35; }
  if (mode == 6) { // disintegrate into embers
    float n = fbm(uv*vec2(4.,7.)); float th = t*1.35-.2; vec3 c = n < th ? S(tB,uv) : S(tA,uv);
    return c + vec3(1.,.55,.15)*smoothstep(.025,0.,abs(n-th))*1.6*sin(PI*t); }
  if (mode == 7) { // zoom-through
    vec3 a = bZoom(tA, ctr + (uv-ctr)/(1.+3.*t*t), ctr, .5*t), b = bZoom(tB, ctr + (uv-ctr)*(1.-.45*(1.-t)), ctr, .3*(1.-t)); return mix(a, b, smoothstep(.3,.7,t)); }
  if (mode == 8) { // screen-light wash (phone glow)
    vec3 w = mix(A(uv), vec3(.62,1.,.96), .55)*1.15;
    if (t < .5) return mix(bZoom(tA, ctr + (uv-ctr)/(1.+5.*t*t), ctr, .4*t), w, smoothstep(.05,.5,t)); return mix(w, S(tB,uv), smoothstep(.5,.95,t)); }
  if (mode == 9) { // clock wipe with a bright hand
    vec2 p = P(uv); float an = fract(atan(p.x, p.y)/(2.*PI) + 1.); float k = smoothstep(an-.004, an+.004, t*1.02);
    return mix(A(uv), S(tB,uv), k) + vec3(.9,.95,1.)*smoothstep(.012,0.,abs(an-t*1.02))*.7*step(.02,t)*step(t,.98); }
  if (mode == 10) { // rain drip wipe from the top
    float col = floor(uv.x*70.), sp = .55+.9*h21(vec2(col,1.)); float y = 1.-uv.y, fr = t*1.7*sp - .2*h21(vec2(col,4.));
    float k = smoothstep(fr, fr-.05, y); return mix(A(uv), S(tB,uv), k) + vec3(.75,.85,1.)*smoothstep(.015,0.,abs(y-fr))*.6; }
  if (mode == 11) { // lightning cut
    vec3 c = t < .5 ? A(uv) : S(tB,uv); float fl = exp(-abs(t-.42)*45.) + .7*exp(-abs(t-.62)*35.); return c + vec3(.8,.88,1.)*fl*1.4; }
  if (mode == 12) { // mirror shatter: cells fall away, cracks glint
    float id; vec2 v = vor(P(uv)*7.+3., id); float rev = step(id, t*1.25-.1);
    vec2 drop = vec2((id-.5)*.04, -.25*t*t*(.5+id))*step(id, t*1.25+.15)*(1.-rev);
    vec3 c = rev > .5 ? S(tB,uv) : S(tA, uv - drop);
    return c + vec3(.9,1.,1.)*smoothstep(.035,0.,v.y-v.x)*sin(PI*min(t*1.4,1.))*.9; }
  if (mode == 13) { // overexposed bloom through, anamorphic flare
    float k1 = smoothstep(0.,.5,t), k2 = 1.-smoothstep(.5,1.,t); vec3 w = vec3(1.,.9,.7);
    vec3 c = t < .5 ? A(uv)*(1.+1.3*k1) + w*k1*.35 : S(tB,uv)*(1.+1.3*k2) + w*k2*.35;
    return c + vec3(1.,.75,.45)*exp(-abs(uv.y-ctr.y)*60.)*sin(PI*t)*1.2; }
  if (mode == 14) { // card carousel slide left
    float s = 1. - .14*sin(PI*t); vec2 q = (uv-.5)/s+.5; q.x += e*1.08; vec3 c = vec3(.02,.015,.02);
    if (q.x >= 0. && q.x <= 1. && q.y >= 0. && q.y <= 1.) c = S(tA,q); else if (q.x-1.08 >= 0. && q.x-1.08 <= 1. && q.y >= 0. && q.y <= 1.) c = S(tB, q-vec2(1.08,0.)); return c; }
  if (mode == 15) { // diagonal split screen that holds, then B takes over
    float ed = t < .3 ? mix(1.2, 0., smoothstep(0.,.3,t)) : t < .72 ? 0. : mix(0., -1.2, smoothstep(.72,1.,t));
    float d = dot(uv-.5, normalize(vec2(-1.,1.6))); float k = smoothstep(ed-.002, ed+.002, d);
    vec3 c = mix(A(uv + vec2(0., -.18*smoothstep(0.,.3,t)*(1.-smoothstep(.72,1.,t)))), S(tB, uv + vec2(0., .12*(1.-smoothstep(.72,1.,t))*smoothstep(0.,.3,t))), k);
    return mix(c, vec3(1.,.95,.85), smoothstep(.006,0.,abs(d-ed))*.9); }
  if (mode == 16) { // impact: radial burst rays + flash at the cut
    vec2 p = P(uv); float an = atan(p.y,p.x); float ray = step(.45, h21(vec2(floor(an*18./PI), 2.))); float fl = exp(-abs(t-.5)*12.);
    vec3 c = t < .5 ? bZoom(tA, uv, ctr, .25*fl) : bZoom(tB, uv, ctr, .25*fl); return mix(c, vec3(1.,.96,.84), fl*(.35 + .65*ray*smoothstep(.05,.6,length(p)))); }
  if (mode == 17) { // soft blurred dissolve
    float r = .02*sin(PI*t); return mix(bDisc(tA,uv,r), bDisc(tB,uv,r), smoothstep(.2,.8,t)); }
  if (mode == 18) { // vertical push (tilt) with motion blur
    float bw = .4*sin(PI*t); float y = uv.y + e; return y <= 1. ? bDir(tA, vec2(uv.x,y), vec2(0.,bw)) : bDir(tB, vec2(uv.x,y-1.), vec2(0.,bw)); }
  if (mode == 19) { // bokeh reveal: B blooms out of lights
    vec2 p = uv*vec2(asp(),1.)*4.2; vec2 n = floor(p); float m = 0., ring = 0.;
    for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++){ vec2 g = n+vec2(float(i),float(j)); vec2 c = g + vec2(h21(g), h21(g+5.)); float dl = h21(g+11.)*.55;
      float r = max(0., (t-dl)*3.2); float d = length(p-c); m = max(m, smoothstep(r, r-.08, d)); ring = max(ring, smoothstep(.08,0.,abs(d-r))*step(.01,r)); }
    return mix(A(uv), S(tB,uv), m) + vec3(1.,.8,.5)*ring*.25*(1.-t); }
  if (mode == 20) { // swirl
    vec2 p = P(uv); float l = length(p); float an = 7.*sin(PI*t)*smoothstep(.9,0.,l); vec2 q = vec2(cos(an)*p.x - sin(an)*p.y, sin(an)*p.x + cos(an)*p.y)/vec2(asp(),1.)+ctr;
    return mix(S(tA,q), S(tB,q), smoothstep(.4,.6,t)); }
  if (mode == 21) { // eye-focus iris: A closes to a point on the distant figure, B opens from the same point
    vec2 p = P(uv); float l = length(p); float R = t < .5 ? mix(1.3, .02, smoothstep(0.,.5,t)) : mix(.02, 1.3, smoothstep(.5,1.,t));
    float m = smoothstep(R, R-.025, l); vec3 col = t < .5 ? bZoom(tA, ctr + (uv-ctr)/(1.+.5*t*t*4.), ctr, .2*t) : S(tB, ctr + (uv-ctr)*(1.-.18*(1.-t)*(1.-t)*4.));
    return col*m + vec3(1.,.82,.55)*smoothstep(.03,0.,abs(l-R))*.35*step(.03,R)*(1.-m*0.); }
  if (mode == 22) { // memory inset: B in a soft warm circle over A
    vec2 p = (uv-inset.xy)*vec2(asp(),1.); float R = inset.z*smoothstep(0.,1.,t); float d = length(p); float m = smoothstep(R, R-.03, d);
    vec3 b = S(tB, vec2(.5,.52) + (uv-inset.xy)*1.75); float l = dot(b, vec3(.3,.59,.11)); b = mix(b, vec3(l)*vec3(1.12,.98,.78), .35) * (1. - .5*smoothstep(R*.55, R, d));
    vec3 a = A(uv)*(1.-.35*t); return mix(a, b, m) + vec3(1.,.9,.7)*smoothstep(.02,0.,abs(d-R))*.5*step(.01,R); }
  return A(uv);
}
void main(){
  vec2 uv = vUv; vec3 c;
  if (chroma > 0.) { vec2 d = (uv-.5)*chroma; c = vec3(comp(uv+d).r, comp(uv).g, comp(uv-d).b); } else c = comp(uv);
  c *= tint;
  c = clamp(linearToOutputTexel(vec4(c,1.)).rgb, 0., 1.);
  if (motes > 0.) { vec3 m = vec3(0.);
    for (int L=0; L<3; L++){ float fl = float(L); float sc = 9. + fl*7.; vec2 q = uv*vec2(asp(),1.)*sc + vec2(sin(frame*.01+fl)*.6, -frame*(.006+.004*fl)*motesUp*sc*.2);
      vec2 n = floor(q), f = fract(q); float h = h21(n+fl*13.); vec2 o = vec2(.2+.6*h21(n+2.+fl), .2+.6*h21(n+5.+fl));
      float r = .05 + .1*h21(n+7.); float tw = .6+.4*sin(frame*.15 + h*30.); m += motesCol * smoothstep(r, r*.2, length(f-o)) * step(.62, h) * tw * (1.-fl*.25); }
    c = screen(c, m*motes); }
  if (lines > 0.) { vec2 p = P(uv); float an = atan(p.y,p.x); float n = h21(vec2(floor(an*110./PI), floor(frame*.5))); float L = step(.8,n)*smoothstep(.3,.75,length(p)); c = mix(c, vec3(1.), L*lines*.75); }
  if (leak > 0.) { float b = smoothstep(.9,0., length((uv - vec2(.95+.1*sin(frame*.02), .85))*vec2(1.,.7))); c = screen(c, leakCol*b*leak); }
  c += (h21(uv*res + fract(frame*.137)*100.)-.5)*grain;
  c = mix(c, flashCol, flash);
  c *= 1.-fade;
  if (uv.y < box || uv.y > 1.-box) c = vec3(0.);
  gl_FragColor = vec4(c,1.);
}`;
