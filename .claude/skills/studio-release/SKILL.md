---
name: studio-release
description: Prepare a finished studio episode for the owner to upload to YouTube by hand. Runs the release check (rights, revocations), builds the export folder and the release checklist, and records the video id after the owner uploads. Use when an episode's final render is approved.
disable-model-invocation: true
---

# Studio release

The owner uploads by hand (manual publishing comes first; doc 13 phase scope). You prepare everything and record the result.

## 1. Release check (must pass)
```bash
python -m studio lock verify <project-dir>
python -m studio lock release-check <project-dir>
```
If either prints a problem, stop and show it to the owner. Do not build the export. Pending rights block release until the owner records the evidence and approves a cleared package version.

## 2. Build the export folder
In `<project-dir>/release/`:
- the approved final video, plus its sha256
- title, description, tags, chapter marks (long form), the playlist from channel.yaml
- the thumbnail, if one was approved
- `checklist.md` (below)

## 3. Checklist for the owner
- Audience: the channel's designation (GoodSeed: general audience, NOT "Made for Kids"). Confirm for this episode.
- AI disclosure: the channel default (`ai_disclosure_default`). Add "altered or synthetic content" if anything realistic was generated. Mention AI music or voice clearly in the description.
- Originality: one or two sentences on what is new in this episode (story, script, staging). Compare with recent episodes.
- Rights: every pin cleared (step 1).
- Upload as **private** first, watch it on YouTube, then schedule or publish.

## 4. After the owner uploads
Ask for the video id and URL. Add one entry to the project's `publish_log` (status, video_id, url, visibility, metadata_used). Never upload, delete or change videos yourself.
