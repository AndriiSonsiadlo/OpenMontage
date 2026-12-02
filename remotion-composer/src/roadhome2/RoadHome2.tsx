// GoodSeed: "The Road Home" v2, in the cartoon-short-kit look (flat ink cards in a painted toon world).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";
import TL from "../roadhome/timeline.json";
import { useThree, useFrame } from "@react-three/fiber";
import { Film } from "./engine";
import { stateAt } from "./story";

const { fontFamily: NUNITO } = loadNunito("normal", { weights: ["900"], subsets: ["latin"] });
const { fontFamily: LORA } = loadLora("italic", { weights: ["400", "500"], subsets: ["latin"] });

export const RH2_FPS = TL.fps;
export const RH2_DURATION = TL.totalFrames;
const RH_FPS = TL.fps;
const RH_DURATION = TL.totalFrames;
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
  "and had compassion,",
  "and ran,",
  "and fell on his neck,",
  "and kissed him.”",
];
const Verse: React.FC<{ soft?: boolean }> = ({ soft }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = TL.verse.start * fps;
  const t1 = TL.verse.end * fps;
  const per = 16;
  const inn = interpolate(frame, [t0 - 6, t0 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = interpolate(frame, [t1 - 14, t1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < t0 - 6 || frame > t1) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 250, opacity: Math.min(inn, out) }}>
      <div
        style={{
          textAlign: "center", fontFamily: LORA, fontStyle: "normal", fontWeight: 500, color: "#FFF8EC",
          ...(soft
            ? { background: "radial-gradient(ellipse 62% 58% at 50% 50%, rgba(18,8,4,0.66) 0%, rgba(18,8,4,0.42) 55%, rgba(18,8,4,0) 100%)", padding: "90px 80px 80px", width: 1080,
                textShadow: "0 2px 4px rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.7)" }
            : { background: "linear-gradient(180deg, rgba(24,12,6,0.72), rgba(24,12,6,0.6))", borderRadius: 44, padding: "46px 54px 40px", width: 940,
                boxShadow: "0 12px 60px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,200,120,0.28)", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }),
        }}
      >
        {VERSE.map((l, i) => {
          const o = interpolate(frame, [t0 + i * per, t0 + i * per + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{ fontSize: 64, lineHeight: 1.34, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
              {l}
            </div>
          );
        })}
        <div
          style={{
            marginTop: 26, fontSize: 42, fontFamily: NUNITO, fontWeight: 900, letterSpacing: 3, color: AMBER,
            opacity: interpolate(frame, [t0 + VERSE.length * per, t0 + VERSE.length * per + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          LUKE 15:20 (KJV)
        </div>
        <div
          style={{
            marginTop: 14, fontSize: 52, fontFamily: LORA, fontStyle: "italic", fontWeight: 600, color: "#FFFFFF",
            textShadow: "0 2px 4px rgba(30,12,2,0.9), 0 4px 22px rgba(30,12,2,0.9)",
            opacity: interpolate(frame, [t0 + VERSE.length * per + 8, t0 + VERSE.length * per + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          The Parable of the Prodigal Son
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Intro title (over the opening road shot) and outro card (over the night sky)
// ---------------------------------------------------------------------------
const inkText = (size: number, color: string): React.CSSProperties => ({
  fontFamily: NUNITO, fontWeight: 900, fontSize: size, color, lineHeight: 1.05, WebkitTextStroke: "4px rgba(20,14,10,0.85)", paintOrder: "stroke fill",
  textShadow: "0 8px 26px rgba(0,0,0,0.5)",
});
const pop = (frame: number, at: number, fps: number) => spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 160, mass: 0.7 } });
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = TL.intro * fps;
  if (frame > end) return null;
  const out = interpolate(frame, [end - 18, end - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w1 = pop(frame, 12, fps), w3 = pop(frame, 22, fps), sub = interpolate(frame, [36, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", justifyContent: "flex-start", paddingTop: 210 }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ ...inkText(128, "#FFFFFF"), opacity: Math.min(1, w1 * 1.4), transform: `translateY(${(1 - w1) * 40}px) scale(${0.7 + 0.3 * w1})` }}>THE ROAD</div>
        <div style={{ ...inkText(210, AMBER), opacity: Math.min(1, w3 * 1.4), transform: `translateY(${(1 - w3) * 40}px) scale(${0.7 + 0.3 * w3})`, marginTop: 6 }}>HOME</div>
        <div style={{ margin: "26px auto 0", width: 520 * sub, height: 6, borderRadius: 3, background: AMBER, opacity: 0.9 }} />
      </div>
    </AbsoluteFill>
  );
};
const Seed: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 92 C50 70 50 58 50 44" stroke="#9BD16B" strokeWidth="7" strokeLinecap="round" fill="none" />
    <path d="M50 52 C30 52 18 40 16 22 C36 22 48 32 50 52 Z" fill="#B7E07E" stroke="#2a3a1c" strokeWidth="4" strokeLinejoin="round" />
    <path d="M50 44 C52 26 66 14 86 14 C86 34 72 46 50 44 Z" fill="#9BD16B" stroke="#2a3a1c" strokeWidth="4" strokeLinejoin="round" />
    <ellipse cx="50" cy="92" rx="22" ry="5" fill="#5a3a22" />
  </svg>
);
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = TL.outro.start * fps, e = TL.outro.end * fps;
  if (frame < s - 8 || frame > e) return null;
  const f = frame - (s - 8);
  const fade = interpolate(frame, [e - 10, e], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p1 = pop(f, 0, fps);
  return (
    <AbsoluteFill style={{ opacity: fade, alignItems: "center", justifyContent: "flex-start", paddingTop: 360 }}>
      <div style={{ textAlign: "center", padding: "70px 90px", background: "radial-gradient(ellipse 60% 55% at 50% 50%, rgba(10,8,20,0.55), rgba(10,8,20,0))" }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * p1})`, opacity: Math.min(1, p1 * 1.4), display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
          <Seed size={118} />
          <span style={{ ...inkText(124, "#FFFFFF") }}>Good<span style={{ color: AMBER }}>Seed</span></span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// The film: one canvas, the engine renders every frame (manual multi-pass)
// ---------------------------------------------------------------------------
const Driver: React.FC = () => {
  const frame = useCurrentFrame();
  const { gl, camera } = useThree();
  const film = React.useMemo(() => new Film(gl, camera), [gl, camera]);
  useFrame(() => {
    film.render(stateAt(frame), frame);
  }, 1);
  return null;
};
const FilmCanvas: React.FC = () => (
  <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Driver />
  </ThreeCanvas>
);

// ---------------------------------------------------------------------------
// Sound: narration, motivated SFX, optional music bed with ducking
// ---------------------------------------------------------------------------
const SFX: { file: string; at: number; vol: number; loop?: boolean; dur?: number }[] = [
  { file: "envelope", at: shotFrom("sh02a") + 2, vol: 0.8 },
  { file: "whoosh", at: shotFrom("sh02b") - 6, vol: 0.35 },
  { file: "glitch", at: shotFrom("sh03a") - 6, vol: 0.3 },
  { file: "club", at: shotFrom("sh03a"), vol: 0.28, dur: shotFrom("sh04a") - shotFrom("sh03a") },
  { file: "plates", at: shotFrom("sh04a") + 4, vol: 0.45 },
  { file: "rain", at: shotFrom("sh05a"), vol: 0.4, loop: true, dur: shotFrom("sh07") - shotFrom("sh05a") },
  { file: "thunder", at: shotFrom("sh05b") - 4, vol: 0.45 },
  { file: "shatter", at: shotFrom("sh06") - 10, vol: 0.35 },
  { file: "gravel", at: shotFrom("sh07"), vol: 0.45, dur: shotFrom("sh08a") - shotFrom("sh07") + 10 },
  { file: "farm", at: shotFrom("sh07"), vol: 0.35, dur: shotFrom("sh09") - shotFrom("sh07") },
  { file: "porch", at: shotFrom("sh08a") + 8, vol: 0.6 },
  { file: "whoosh", at: shotFrom("sh09") - 5, vol: 0.4 },
  { file: "running", at: shotFrom("sh09"), vol: 0.55 },
  { file: "hug", at: shotFrom("sh10") + 4, vol: 0.7 },
  { file: "lanterns", at: shotFrom("sh12") + 6, vol: 0.35 },
  { file: "feast", at: shotFrom("sh13a") - 12, vol: 0.5 },
];
// music cues (google_music / Lyria), listed in music.json once generated: { file, at (s), dur (s), vol, fadeIn, fadeOut }
import MUSIC from "./music.json";

const _narrationActive = (frame: number) => {
  const t = frame / RH_FPS;
  return Object.values(LINES).some((l) => t >= l.start - 0.15 && t <= l.end + 0.15);
};

export const RoadHome2: React.FC<{ verseStyle?: "panel" | "soft"; hideText?: boolean }> = ({ verseStyle = "soft", hideText = false }) => {
  const frame = useCurrentFrame();
  const verseOn = frame >= TL.verse.start * RH_FPS && frame <= TL.verse.end * RH_FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FilmCanvas />
      {!hideText && !verseOn && frame > TL.intro * RH_FPS && frame < TL.outro.start * RH_FPS && <Captions />}
      {!hideText && <Verse soft={verseStyle === "soft"} />}
      {!hideText && <Intro />}
      {Object.entries(LINES).map(([id, l]) => (
        <Sequence key={id} from={Math.round(l.start * RH_FPS)} name={`vo-${id}`}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
      {(MUSIC as any[]).map((m, i) => {
        const from = Math.round(m.at * RH_FPS), dur = Math.round(m.dur * RH_FPS);
        return (
          <Sequence key={`mus${i}`} from={from} durationInFrames={dur} name={`music-${i}`}>
            <Audio src={staticFile(m.file)} startFrom={Math.round((m.offset || 0) * RH_FPS)}
              volume={(f) => {
                const g = f + from, fade = Math.min(1, f / Math.max(1, (m.fadeIn || 0.3) * RH_FPS), (dur - f) / Math.max(1, (m.fadeOut || 0.8) * RH_FPS));
                return m.vol * Math.max(0, fade) * (_narrationActive(g) ? 0.42 : 1);
              }} />
          </Sequence>
        );
      })}
      {SFX.map((s, i) => (
        <Sequence key={s.file + i} from={s.at} durationInFrames={s.dur} name={`sfx-${s.file}`}>
          <Audio src={staticFile(`roadhome/sfx/${s.file}.mp3`)} volume={s.vol} loop={s.loop} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
