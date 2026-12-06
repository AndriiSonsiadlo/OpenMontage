import { cancelRender, continueRender, delayRender } from "remotion";

import playfairItalicUrl from "../fonts/PlayfairDisplay-Italic-latin.woff2";
import playfairUrl from "../fonts/PlayfairDisplay-latin.woff2";
import spaceGroteskUrl from "../fonts/SpaceGrotesk-latin.woff2";
import nunito900Url from "../fonts/Nunito-900-latin.woff2";
import loraItalicUrl from "../fonts/Lora-Italic-latin.woff2";

/**
 * Fonts bundled with the compositions instead of fetched from Google Fonts at
 * render time, so a render needs no network and a flaky connection cannot fail
 * it. The files are the exact latin woff2 files @remotion/google-fonts
 * requested (Space Grotesk v22, Playfair Display v40; SIL OFL 1.1, licences in
 * ../fonts), registered the same way: one FontFace per requested weight, same
 * family name, same unicode range, so glyphs render identically.
 *
 * Registration is DEFERRED to a microtask. Remotion's delay-render module runs
 * `window.remotion_delayRenderHandles = []` when it is evaluated, and this
 * bundle holds two copies of it. A handle created during bundle evaluation,
 * before the second copy ran, was wiped from the list while its timeout
 * survived: continueRender could not find it and the render failed "not
 * cleared after 28000ms" (2 of 3 collage renders, measured 2026-09-16). A
 * microtask runs after the whole synchronous bundle evaluation — so after every
 * Remotion init — and before any frame can be captured.
 */

const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

const loaded = new Set<string>();

const register = (family: string, url: string, style: "normal" | "italic", weights: string[]) => {
  if (typeof FontFace === "undefined") return family;
  for (const weight of weights) {
    const key = `${family}-${style}-${weight}`;
    if (loaded.has(key)) continue;
    loaded.add(key);
    queueMicrotask(() => {
      const handle = delayRender(`Loading bundled font ${key}`);
      const face = new FontFace(family, `url(${url}) format('woff2')`, { weight, style, unicodeRange: LATIN });
      face
        .load()
        .then(() => {
          document.fonts.add(face);
          continueRender(handle);
        })
        // Never silently fall back to a system font: fail the render.
        .catch((err) => cancelRender(new Error(`Bundled font ${key} failed to load: ${err}`)));
    });
  }
  return family;
};

export const loadSpaceGrotesk = (weights: string[]) => ({ fontFamily: register("Space Grotesk", spaceGroteskUrl, "normal", weights) });
export const loadPlayfair = (style: "normal" | "italic", weights: string[]) => ({
  fontFamily: register("Playfair Display", style === "italic" ? playfairItalicUrl : playfairUrl, style, weights),
});

// GoodSeed kit fonts: the exact files @remotion/google-fonts 4.0.484 fetched
// for the pilot (Nunito v32 normal 900, Lora v37 italic; one variable file
// serves Lora italic 400 and 500). SIL OFL 1.1, licences in ../fonts.
export const loadNunito = (weights: string[]) => ({ fontFamily: register("Nunito", nunito900Url, "normal", weights) });
export const loadLoraItalic = (weights: string[]) => ({ fontFamily: register("Lora", loraItalicUrl, "italic", weights) });

// LuckyPick kit font: Lilita One latin (Google Fonts, SIL OFL 1.1, licence in ../fonts).
import lilitaOneUrl from "../fonts/LilitaOne-latin.woff2";
export const loadLilitaOne = () => ({ fontFamily: register("Lilita One", lilitaOneUrl, "normal", ["400"]) });
