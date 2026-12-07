// GoodSeed channel kit: the reusable look of the channel, with no episode story.
// - toon:    ink pen, shading and effects for flat character cards
// - paint:   painted textures for the 3D world
// - engine:  three.js world, lights, camera film and transition compositing
// - animals: cows, sheep, hens, dog, horse, fire, lanterns
// - cast:    the recurring characters and how to draw them
// Episodes import from here and keep their own story (shots, timing, transitions).
export * from "./toon";
export * from "./animals";
export * from "./cast";
export { Film, LIGHTS, WILDS, mixLight, toon as toonMaterial } from "./engine";
export * as paint from "./paint";
export { VerseOverlay, GOODSEED_AMBER } from "./VerseOverlay";
export type { VerseOverlayProps } from "./VerseOverlay";
export { drawCarry } from "./carry";
