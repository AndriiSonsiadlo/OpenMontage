# LuckyPick: should the channel get its own production workflow (pipeline)?

## Facts
- OpenMontage runs every video through a pipeline manifest (pipeline_defs/<name>.yaml): ordered stages, each with a director skill (markdown instructions), required artifacts, checkpoint and a human-approval flag. The Backlot board shows a project's stages and gates from that manifest.
- studio/channels/luckypick/channel.yaml: formats.short.workflows: [animation]. That is the stock long-form animation pipeline: research -> proposal (+sample) -> script -> scene_plan -> assets -> edit -> compose -> publish. Human approval is on by default at proposal, sample, script, scene_plan, assets and publish. Its directors are written for narrated explainer-style animation (narration script, scene plan of many scenes, TTS, generated music).
- GoodSeed (story channel) uses studio-animation: a generated copy of animation with one intended difference (owner approves a half-size preview at edit; motion-led). A test fails if it drifts from animation.yaml.
- LuckyPick Short = 5.0-6.5 s, 9:16, fixed template in Remotion: a 3x3 "last like digit = your X" board of photoreal spinning items (top), one or two reaction memes with original audio (bottom), Slipkin mascot rig doing a different action per Short, captions, no-attribution music plus generated SFX, -15 LUFS, invisible loop seam. Each Short is one small data file rendered by the kit.
- Owner rules: Shorts are delivered publish-ready with no owner interruption; Claude consults ChatGPT twice per Short (plan, then a key-frame review of the render) and logs it; paid calls inside the flow are pre-approved; one outcome per viewer (single-outcome rules only); every aspect varies from the previous Short (rule wording, food, gag cell, Slipkin cell/action/props, memes, music); rights log for every asset; owner approves before going public (upload is private by default).
- Two pilot Shorts were made under `animation`. One project filled all 8 checkpoints with mostly ceremonial content (research brief, narration-style script, scene plan for a 5 s board); the other skipped checkpoints entirely, so Backlot showed nothing useful.

## Options
A. Keep `animation` (no new code; stages and gates do not match the work and the autonomy rule).
B. Switch to `studio-animation` (same mismatch, plus a preview gate).
C. New pipeline `luckypick-short` (own manifest + thin director skills), roughly:
   1. brief: premise + payoff sentence, single-outcome rule, food family, gag cell, Slipkin cell/action/props, diff check against the last 3 Shorts, ChatGPT plan consult. No human gate.
   2. assets: item images, meme clips with original audio, music, SFX, Slipkin props; rights log entries required. No human gate.
   3. compose: Short data file -> kit render; QA (duration, loudness, caption safe area, black/frozen frames, loop seam, mute read), ChatGPT key-frame review, fixes. No human gate.
   4. publish: deliverables (mp4, cover.png, upload.md with title, description, hashtags, rights log), private upload; human approval = the owner's single "go public" check.
   Reuse stock compose/publish director text where it fits by pointing to it.
D. Something else.

## Questions
1. AGREE / AGREE WITH CHANGES / DISAGREE with C over A and B. Is a separate pipeline worth the maintenance for one channel, or should it be a generic "template-short" pipeline other faceless template channels could reuse (name it)?
2. The exact stage list, each stage's required artifacts, and which (if any) gates need the owner. Should "brief" and "assets" be merged?
3. What must the brief stage check so consecutive Shorts don't trigger the inauthentic / mass-produced content policy (what to compare, how many previous Shorts)?
4. What should the per-Short performance review (24 h / 72 h / 7 d / 28 d) be: a stage in this pipeline, or a separate channel-level routine?
5. Anything in the current setup that is risky or wrong. Say UNSURE where you are.
Keep it under 700 words.
