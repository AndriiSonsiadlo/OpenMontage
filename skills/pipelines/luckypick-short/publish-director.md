# Publish Director - LuckyPick Short

Package the Short and stop at the owner's single gate.

## Process
1. Fill `<project>/deliverables/`: final mp4, `cover.png`, `upload.md` with `## Title`, `## Description` (CTA line, then hashtag line), `## Pinned comment` (one line the owner posts and pins after publishing, see director-notes Publish) and `## Asset rights log` from `asset_manifest`. Title, description and hashtag rules are in `studio/channels/luckypick/director-notes.md`; the closing line is `brand/youtube-cta.md`, word for word.
2. Use the `studio-release` skill for the release folder and checks. Upload only as private (`channel.yaml` `publish.default_visibility_on_upload`). A successful upload is not release approval.
3. Write the `publish` checkpoint with status `awaiting_human` (its `publish_log` entry: `status: pending_review`, `visibility: private`), present the deliverables, and END YOUR TURN. Going public waits for the owner's check: the rule works, products are accurate, rights are logged, and the ending reads on a phone with the sound off.

## After release
Performance reviews (24 h, 72 h, 7 d, 28 d) are a channel routine keyed to the public release time, not a stage of this pipeline. Lessons go to `learnings.md` only with the owner's approval.
