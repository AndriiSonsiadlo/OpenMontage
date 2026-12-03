import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
// Paths come from where this file sits, never from a fixed checkout.
// OUT_DIR picks the output folder; default: <repo>/projects/the-road-home/renders.
const root = path.dirname(fileURLToPath(import.meta.url));
const outBase = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.join(root, "..", "projects", "the-road-home", "renders");
const tl = JSON.parse(fs.readFileSync(root + "/src/roadhome/timeline.json"));
const only = process.argv[2] ? process.argv[2].split(",") : null;
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.tsx"), publicDir: path.join(root, "public") });
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const comp = await selectComposition({ serveUrl, id: process.env.COMP || "RoadHome", inputProps, chromiumOptions: { gl: "angle" } });
const scale = process.env.SCALE ? Number(process.env.SCALE) : 0.5, outDir = path.join(outBase, process.env.DIR || "stills");
fs.mkdirSync(outDir, { recursive: true });
if (process.env.FRAMES) { for (const fr of process.env.FRAMES.split(",").map(Number)) { const t = Date.now();
  await renderStill({ serveUrl, composition: comp, frame: fr, output: `${outDir}/${process.env.NAME || "f" + String(fr).padStart(4, "0")}.png`, inputProps, chromiumOptions: { gl: "angle" }, scale }); console.log("frame", fr, Date.now() - t, "ms"); } process.exit(0); }
for (const s of tl.shots) {
  if (only && !only.includes(s.id)) continue;
  const fr = s.from + Math.round(s.dur * (process.env.AT ? Number(process.env.AT) : 0.6));
  const t = Date.now();
  await renderStill({ serveUrl, composition: comp, frame: fr, output: `${outDir}/${s.id}.png`, chromiumOptions: { gl: "angle" }, scale: process.env.SCALE ? Number(process.env.SCALE) : 0.5 });
  console.log(s.id, fr, Date.now() - t, "ms");
}
