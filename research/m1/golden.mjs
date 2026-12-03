// M1 golden capture for the GoodSeed pilot (composition RoadHome2).
//
// Usage: node golden.mjs <remotion-composer dir> <output dir>
//
// Renders, from the given checkout:
//   stills/   full-size PNGs: the middle frame of every shot, every cut frame
//             (the centre of each transition) and two verse-overlay frames
//   motion/   short H.264 segments (with audio) for seated limbs, occlusion,
//             line weight, the verse overlay and several transitions
//   audio/    the whole soundtrack as WAV
// and writes manifest.json (frame list, render settings, toolchain versions).
// Checksums are computed afterwards by checksums.sh, so they cover exactly the
// bytes on disk.
//
// Settings are fixed on purpose: scale 1, PNG stills, gl "angle" (the same
// value the pilot's _stills.mjs used), default composition props.
import { createRequire } from "module";
import path from "path";
import fs from "fs";
import { execFileSync } from "child_process";

const [root, out] = process.argv.slice(2).map((p) => path.resolve(p));
if (!root || !out) { console.error("usage: node golden.mjs <remotion-composer dir> <output dir>"); process.exit(2); }
const req = createRequire(path.join(root, "package.json"));
const { bundle } = req("@remotion/bundler");
const { selectComposition, renderStill, renderMedia } = req("@remotion/renderer");

const COMP = "RoadHome2";
const chromiumOptions = { gl: "angle" };
// Motion and audio renders: a few tabs and a long timeout, so a busy machine does not fail the run.
const mediaOpts = { concurrency: 2, timeoutInMilliseconds: 240000 };
const skipStills = process.env.SKIP_STILLS === "1"; // reuse stills already on disk
const tl = JSON.parse(fs.readFileSync(path.join(root, "src/roadhome/timeline.json"), "utf8"));

// Stills: one mid-shot frame per shot, one frame at every cut, two verse frames.
const stills = [];
for (const s of tl.shots) stills.push({ name: `mid_${s.id}`, frame: s.from + Math.floor(s.dur / 2), kind: "mid-shot" });
for (const s of tl.shots.slice(1)) stills.push({ name: `cut_${s.id}`, frame: s.from, kind: "transition-centre" });
const v0 = Math.round(tl.verse.start * tl.fps), v1 = Math.round(tl.verse.end * tl.fps);
stills.push({ name: "verse_early", frame: v0 + 30, kind: "verse-overlay" });
stills.push({ name: "verse_full", frame: v1 - 20, kind: "verse-overlay" });

// Motion segments: [from, to] inclusive frame ranges.
const at = (id) => tl.shots.find((s) => s.id === id);
const around = (id, half) => [at(id).from - half, at(id).from + half];
const segments = [
  { name: "seated_toast_sh03a", range: [at("sh03a").from + 10, at("sh03a").from + 45], kind: "seated limbs" },
  { name: "seated_table_sh01a", range: [at("sh01a").from + 20, at("sh01a").from + 50], kind: "seated limbs, occlusion by table" },
  { name: "rain_low_sit_sh05b", range: [at("sh05b").from + 20, at("sh05b").from + 50], kind: "line weight, low sit, rain overlay" },
  { name: "feast_sh13c", range: [at("sh13c").from + 30, at("sh13c").from + 60], kind: "occlusion, crowd seated" },
  { name: "verse_overlay", range: [v1 - 50, v1 - 10], kind: "verse overlay" },
  { name: "tr_ember_sh03b", range: around("sh03b", 12), kind: "transition: ember disintegrate" },
  { name: "tr_shatter_sh06", range: around("sh06", 13), kind: "transition: mirror shatter" },
  { name: "tr_move_sh08a", range: around("sh08a", 15), kind: "transition: continuous camera move" },
  { name: "tr_bokeh_sh13a", range: around("sh13a", 15), kind: "transition: bokeh (during verse)" },
];

for (const d of ["stills", "motion", "audio"]) fs.mkdirSync(path.join(out, d), { recursive: true });
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.tsx"), publicDir: path.join(root, "public") });
const composition = await selectComposition({ serveUrl, id: COMP, inputProps: {}, chromiumOptions });

for (const s of stills) {
  if (skipStills && fs.existsSync(path.join(out, "stills", `${s.name}.png`))) continue;
  await renderStill({ serveUrl, composition, frame: s.frame, output: path.join(out, "stills", `${s.name}.png`), imageFormat: "png", scale: 1, chromiumOptions, inputProps: {} });
  console.log("still", s.name, s.frame);
}
for (const g of segments) {
  await renderMedia({ serveUrl, composition, ...mediaOpts, codec: "h264", frameRange: g.range, outputLocation: path.join(out, "motion", `${g.name}.mp4`), chromiumOptions, inputProps: {} });
  console.log("segment", g.name, g.range.join("-"));
}
await renderMedia({ serveUrl, composition, ...mediaOpts, codec: "wav", outputLocation: path.join(out, "audio", "full.wav"), chromiumOptions, inputProps: {} });
console.log("audio full.wav");

const run = (cmd, ...args) => { try { return execFileSync(cmd, args, { cwd: root, encoding: "utf8" }).trim(); } catch { return null; } };
const ver = (p) => JSON.parse(fs.readFileSync(req.resolve(`${p}/package.json`), "utf8")).version;
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify({
  composition: COMP, width: composition.width, height: composition.height, fps: composition.fps, durationInFrames: composition.durationInFrames,
  inputProps: {}, settings: { scale: 1, imageFormat: "png", gl: "angle", segmentCodec: "h264 (Remotion default CRF)", audio: "wav", ...mediaOpts },
  source: { root, gitCommit: run("git", "rev-parse", "HEAD"), gitDirty: run("git", "status", "--porcelain", "--", ".") !== "" },
  toolchain: { node: process.version, remotion: ver("remotion"), renderer: ver("@remotion/renderer"), lockfileSha256: run("sha256sum", "package-lock.json")?.split(" ")[0] },
  network: "needs internet: fonts load from Google Fonts at render time (M0 finding)",
  stills, segments, elapsedSeconds: Math.round((Date.now() - t0) / 1000),
}, null, 2));
console.log("done in", Math.round((Date.now() - t0) / 1000), "s");
process.exit(0);
