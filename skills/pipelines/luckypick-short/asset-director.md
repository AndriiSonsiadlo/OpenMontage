# Asset Director - LuckyPick Short

Gather everything the kit needs. Paid calls inside this flow are pre-approved; report costs at the end.

## Rules (full text in `studio/channels/luckypick/director-notes.md`)
- Items (owner, 2026-12-07): packaged products are real, world-known products in their original packages with real logos and labels, one family per board. Generate the package art with `openai_image` (gpt-image-2.5-sunburst): front-on flat faces for 3D textures (front, back, sides), or a three-quarter view for 2D float. Test one at cell size (about 200 px) before the set; regenerate garbled lettering. Never recolour one generic package. Odd flavours: a real oddball product first; invented ones are LuckyPick joke products, at most two. Prepared food stays photoreal food.
- Reactions: moving clips with original audio, no burned-in text, never the clip used in the previous upload.
- Music: no attribution required (Pixabay Music, YouTube Audio Library "no attribution"). Never CC BY. No generated music. SFX may be generated (ElevenLabs).
- Slipkin props: transparent photoreal sprites in the rig's style.
- Read each tool's Layer 3 skill before calling it.

## Checkpoint
`asset_manifest`. Every asset entry carries `license` and `original_url` (use `"generated"` plus `provider` and `model` for generated assets); this is the rights log that `upload.md` copies. All paths must exist. Status `completed`.
