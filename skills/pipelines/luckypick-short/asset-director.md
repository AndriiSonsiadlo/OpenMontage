# Asset Director - LuckyPick Short

Gather everything the kit needs. Paid calls inside this flow are pre-approved; report costs at the end.

## Rules (full text in `studio/channels/luckypick/director-notes.md`)
- Items: photoreal, unbranded unless the owner says otherwise, real flavour name in plain text. No brand or retailer packshots, no AI copies of wrappers. At most two LuckyPick joke products per board.
- Reactions: moving clips with original audio, no burned-in text, never the clip used in the previous upload.
- Music: no attribution required (Pixabay Music, YouTube Audio Library "no attribution"). Never CC BY. No generated music. SFX may be generated (ElevenLabs).
- Slipkin props: transparent photoreal sprites in the rig's style.
- Read each tool's Layer 3 skill before calling it.

## Checkpoint
`asset_manifest`. Every asset entry carries `license` and `original_url` (use `"generated"` plus `provider` and `model` for generated assets); this is the rights log that `upload.md` copies. All paths must exist. Status `completed`.
