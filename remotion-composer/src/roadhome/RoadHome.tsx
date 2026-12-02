// GoodSeed: "The Road Home". Fully procedural (no generated images).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";
import TL from "./timeline.json";
import { SHOTS } from "./Shots";

const { fontFamily: NUNITO } = loadNunito("normal", { weights: ["900"], subsets: ["latin"] });
const { fontFamily: LORA } = loadLora("italic", { weights: ["400", "500"], subsets: ["latin"] });

export const RH_FPS = TL.fps;
export const RH_DURATION = TL.totalFrames;
const AMBER = "#FFB84D";

type Word = { text: string; start: number; end: number; key: boolean; line: string };
const WORDS = TL.words as Word[];
const LINES = TL.lines as Record<string, { start: number; end: number; file: string; words: Word[] }>;
const SHOT_LIST = TL.shots as { id: string; from: number; dur: number }[];
const shotFrom = (id: string) => SHOT_LIST.find((s) => s.id === id)!.from;

const clean = (t: string) => t.toLowerCase().replace(/[^a-z']/g, "");
const wordFrame = (line: string, prefix: string) => {
  const w = LINES[line].words.find((x) => clean(x.text).startsWith(prefix.toLowerCase()));
  return Math.round((w ? w.start : LINES[line].start) * RH_FPS);
};
// 0..1 mouth-open signal while the narrator speaks words of `line` (optionally from a word on)
const talkSignal = (frame: number, line: string, from?: string) => {
  const t = frame / RH_FPS;
  const ws = LINES[line].words;
  const startIdx = from ? Math.max(0, ws.findIndex((x) => clean(x.text).startsWith(from))) : 0;
  const w = ws.slice(startIdx).find((x) => t >= x.start && t <= x.end);
  if (!w) return 0;
  return 0.35 + 0.65 * Math.abs(Math.sin((t - w.start) * 18));
};

// ---------------------------------------------------------------------------
// Captions: word-level, chunks of up to 3 words, lower third
// ---------------------------------------------------------------------------
type Chunk = { words: Word[]; start: number; end: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  let lastLine = "";
  for (const w of WORDS) {
    if (w.line !== lastLine) flush();
    lastLine = w.line;
    cur.push(w);
    const punct = /[.,:?!…"]$/.test(w.text) || w.text.endsWith("...");
    if (cur.length >= 3 || punct || w.key) flush();
  }
  flush();
  // extend each chunk until the next one starts (max +0.5s) so captions don't flicker
  out.forEach((c, i) => {
    const next = out[i + 1];
    c.end = Math.min(next ? next.start - 0.02 : c.end + 0.6, c.end + 0.5);
  });
  return out;
})();

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunk = CHUNKS.find((c) => t >= c.start - 0.04 && t <= c.end);
  if (!chunk) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1330, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px" }}>
      {chunk.words.map((w, i) => {
        const wf = Math.round(w.start * fps);
        const pop = spring({ frame: frame - wf, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
        const shown = frame >= wf - 1;
        const active = t >= w.start && t <= w.end + 0.08;
        const txt = w.text.replace(/^"|"$/g, "").replace(/\.\.\.$/, "...");
        return (
          <span
            key={i}
            style={{
              fontFamily: NUNITO,
              fontWeight: 900,
              fontSize: 86,
              lineHeight: 1.15,
              color: w.key ? AMBER : "#FFFFFF",
              opacity: shown ? 1 : 0,
              transform: `translateY(${(1 - pop) * 18}px) scale(${(shown ? 0.8 + 0.2 * pop : 0.8) * (active ? 1.06 : 1)})`,
              display: "inline-block",
              WebkitTextStroke: "3px rgba(20,14,10,0.85)",
              paintOrder: "stroke fill",
              textShadow: "0 6px 18px rgba(0,0,0,0.55), 0 0 4px rgba(0,0,0,0.6)",
            }}
          >
            {txt}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Verse card (scene 12): calm serif, centered, line by line
// ---------------------------------------------------------------------------
const VERSE = [
  "“But when he was yet",
  "a great way off,",
  "his father saw him,",
  "and had compassion, and ran,",
  "and fell on his neck,",
  "and kissed him.”",
];
const Verse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = TL.verse.start * fps;
  const t1 = TL.verse.end * fps;
  const per = Math.min(16, (t1 - t0 - 40) / (VERSE.length + 1));
  const out = interpolate(frame, [t1 - 12, t1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 300, opacity: out }}>
      <div style={{ textAlign: "center", fontFamily: LORA, fontStyle: "italic", color: "#FFF8EC", textShadow: "0 3px 16px rgba(60,25,5,0.65)" }}>
        {VERSE.map((l, i) => {
          const o = interpolate(frame, [t0 + i * per, t0 + i * per + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ fontSize: 58, lineHeight: 1.32, opacity: o, transform: `translateY(${(1 - o) * 10}px)` }}>
              {l}
            </div>
          );
        })}
        <div
          style={{
            marginTop: 30,
            fontSize: 40,
            fontStyle: "normal",
            letterSpacing: 2,
            opacity: interpolate(frame, [t0 + VERSE.length * per, t0 + VERSE.length * per + 14], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          Luke 15:20 (KJV)
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Per-shot grade (warm home / cold city) + vignette
// ---------------------------------------------------------------------------
const GRADE: Record<string, string> = {
  sh01a: "rgba(255,170,90,0.08)",
  sh01b: "rgba(255,170,90,0.06)",
  sh02a: "rgba(255,170,90,0.08)",
  sh02b: "rgba(120,200,220,0.05)",
  sh03a: "rgba(40,180,190,0.08)",
  sh03b: "rgba(70,120,140,0.14)",
  sh03c: "rgba(70,120,140,0.14)",
  sh04a: "rgba(90,140,150,0.12)",
  sh04b: "rgba(90,140,150,0.14)",
  sh05a: "rgba(40,80,120,0.14)",
  sh05b: "rgba(40,80,120,0.1)",
  sh06: "rgba(90,130,140,0.14)",
  sh07: "rgba(255,150,90,0.06)",
  sh08a: "rgba(255,160,90,0.07)",
  sh08b: "rgba(255,160,90,0.08)",
  sh09: "rgba(255,180,90,0.1)",
  sh10: "rgba(255,190,100,0.12)",
  sh11: "rgba(255,190,100,0.14)",
  sh12: "rgba(255,170,90,0.1)",
  sh13: "rgba(255,150,80,0.1)",
};

const ShotLayer: React.FC<{ id: string; dur: number; from: number }> = ({ id, dur, from }) => {
  const f = useCurrentFrame();
  const Shot = SHOTS[id];
  const dip = id === "sh12" || id === "sh13" ? interpolate(f, [0, 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: 35, near: 0.05, far: 400 }} gl={{ antialias: true }}>
        <Shot f={f} d={dur} w={(line, word) => wordFrame(line, word) - from} talk={(line, fromWord) => talkSignal(f + from, line, fromWord)} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: GRADE[id], mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "#1a0f08", opacity: dip * 0.9 }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Sound: narration, motivated SFX, optional music bed with ducking
// ---------------------------------------------------------------------------
const SFX: { file: string; at: number; vol: number; loop?: boolean; dur?: number }[] = [
  { file: "envelope", at: shotFrom("sh02a") + 2, vol: 0.8 },
  { file: "club", at: shotFrom("sh03a"), vol: 0.5, dur: shotFrom("sh04a") - shotFrom("sh03a") },
  { file: "plates", at: shotFrom("sh04a") + 4, vol: 0.45 },
  { file: "rain", at: shotFrom("sh05a"), vol: 0.4, loop: true, dur: shotFrom("sh07") - shotFrom("sh05a") },
  { file: "gravel", at: shotFrom("sh07"), vol: 0.45, dur: shotFrom("sh08a") - shotFrom("sh07") + 10 },
  { file: "porch", at: shotFrom("sh08a") + 8, vol: 0.6 },
  { file: "running", at: shotFrom("sh09"), vol: 0.55 },
  { file: "hug", at: shotFrom("sh10") + 4, vol: 0.7 },
];

const narrationActive = (frame: number) => {
  const t = frame / RH_FPS;
  return Object.values(LINES).some((l) => t >= l.start - 0.15 && t <= l.end + 0.15);
};

export const RoadHome: React.FC<{ musicSrc?: string | null; musicDb?: number; duckDb?: number }> = ({ musicSrc = null, musicDb = -8, duckDb = -20 }) => {
  const frame = useCurrentFrame();
  const verseOn = frame >= TL.verse.start * RH_FPS && frame <= TL.verse.end * RH_FPS;
  const ranSilenceStart = Math.round((LINES.s09.start - 0.6) * RH_FPS);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOT_LIST.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <ShotLayer id={s.id} dur={s.dur} from={s.from} />
        </Sequence>
      ))}
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
      {!verseOn && <Captions />}
      <Verse />

      {Object.entries(LINES).map(([id, l]) => (
        <Sequence key={id} from={Math.round(l.start * RH_FPS)} name={`vo-${id}`}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      {SFX.map((s) => (
        <Sequence key={s.file} from={s.at} durationInFrames={s.dur} name={`sfx-${s.file}`}>
          <Audio src={staticFile(`roadhome/sfx/${s.file}.mp3`)} volume={s.vol} loop={s.loop} />
        </Sequence>
      ))}
      {musicSrc && (
        <Audio
          src={staticFile(musicSrc)}
          volume={(f) => {
            // ducking: base level, -20 dB under narration, near-silence before "...and ran."
            const base = Math.pow(10, musicDb / 20);
            const duck = narrationActive(f) ? Math.pow(10, (duckDb - musicDb) / 20) : 1;
            const hush = f >= ranSilenceStart && f < ranSilenceStart + 15 ? 0.08 : 1;
            const fadeOut = interpolate(f, [RH_DURATION - 45, RH_DURATION], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
            return base * duck * hush * fadeOut;
          }}
        />
      )}
    </AbsoluteFill>
  );
};
