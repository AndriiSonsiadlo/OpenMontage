# 06 - OpenMontage capability audit (for a multi-channel animated YouTube studio)

Date: 2026-12-01. Repo HEAD: `2e003e6` (main, upstream calesthio/OpenMontage) plus local uncommitted work in `remotion-composer/` (`src/Root.tsx`, `package.json`, `package-lock.json` modified; `src/roadhome/`, `src/roadhome2/`, `_stills.mjs` untracked).
Scope: read-only audit. Nothing was installed, committed, or generated, and no paid API was called.

How evidence is marked:
- **[code]**: I read the implementation (path:line).
- **[run]**: I ran a command in this session.
- **[docs]**: the claim comes only from docs or skills and was not checked in code.
- **[inferred]**: my own reasoning from the evidence, not a direct observation.

---

## 0. Preflight and test results

- `python` is not on PATH on this machine. The project venv is `.venv/` (Python 3.10.21), so preflight ran with `.venv/bin/python` **[run]**. Note: `.claude/commands/backlot.md` and `.claude/launch.json` both call bare `python`, so on this machine they only work inside the activated venv.
- `registry.discover()` found 164 tools **[run]**.
- `provider_menu_summary()` **[run]**:
  - Runtimes: ffmpeg, remotion and hyperframes are all true.
  - tts: 4 of 19 configured (elevenlabs, gemini, google_tts, openai).
  - image_generation: 5 of 31 (google_imagen, local_diffusion, openai, pixabay, multi).
  - video_generation: 3 of 35 (gemini_omni, openai, pixabay).
  - music_generation: 3 of 8 (elevenlabs, google).
  - music_search: 1 of 2 (pixabay_music).
  - music_library: 0 of 1.
  - sound_effects: 0 of 1. The only provider is `minicut`.
  - subtitle: 2 of 2.
  - publish: 1 of 1 (local `export_bundle`).
  - avatar: 0 of 5.
  - character_animation: 6 of 6.
  - analysis: 9 of 14.
  - enhancement: 2 of 7.
  - video_post: 9 of 10.
  - voice_conversion: 0 of 1.
  - corpus_population: 0 of 1.
  - It also lists 83 setup offers and 2 runtime warnings: `diagram_gen` needs `mmdc`, plus a VRAM note for `comfyui_video`.
- `python -m pytest tests/contracts -q -x` **did not run**: `No module named pytest` in `.venv`, and pytest is not in system python3 either. `requirements-dev.txt` (pytest>=8, pytest-asyncio, httpx) has not been installed. The audit forbade installs, so **I claim no test results**.
  - The test suite does exist: `tests/contracts` (45 files), `tests/lib` (14), `tests/tools` (about 90), `tests/backlot` (8), `tests/qa` (6), `tests/eval`.
  - `make test-contracts` exists (`Makefile:103`) but needs the dev dependencies first.
- As a substitute I validated the-road-home's checkpoints read-only with `lib.checkpoint.validate_checkpoint` **[run]**:
  - All 8 `checkpoint_*.json` are valid, and `get_next_stage(...,'animation')` returns `None` (the run is complete).
  - The project-level `decision_log.json` **fails** schema validation: decision d12 has category `ending` and d11 has `transitions`. Neither is in the `category` enum of `schemas/artifacts/decision_log.schema.json`, so this file was edited by hand outside the writer.
- Note on timing: `projects/the-road-home/checkpoint_publish.json` was written at 2026-12-01T11:50Z, during this audit, by another session. It has status `completed` and a hand-built `publish_log`. `events.jsonl` has no `export_bundle` call, so the tool was not used **[run]**.

---

## 1. Current architecture overview (how a production actually runs today)

There is no runtime orchestrator. The LLM agent is the control plane:
- It reads a YAML manifest and markdown director skills.
- It calls Python `BaseTool`s.
- It persists JSON checkpoints.

Backlot is a read-only observer that derives everything from disk.

```mermaid
flowchart LR
  U[Owner in chat] <-->|gates: approve / revise| A[LLM agent]
  A -->|reads| M[pipeline_defs/*.yaml<br/>stages, tools_available,<br/>human_approval_default]
  A -->|reads per stage| S[skills/pipelines/&lt;p&gt;/*-director.md<br/>skills/meta, skills/creative]
  A -->|reads before generation| L3[.agents/skills/* Layer 3]
  A -->|registry.discover / selectors| R[tools/tool_registry.py]
  R --> T[BaseTool subclasses<br/>tools/audio, graphics, video, ...]
  T -->|execute wrapped by| W1[_cache_execute<br/>lib/asset_cache.py opt-in]
  T -->|execute wrapped by| W2[_instrument_execute<br/>lib/events.py]
  W2 -->|append| EV[(projects/&lt;id&gt;/events.jsonl)]
  T -->|files| AS[(projects/&lt;id&gt;/assets, renders)]
  A -->|init_project| PJ[(projects/&lt;id&gt;/project.json)]
  A -->|write_checkpoint| CK[(checkpoint_&lt;stage&gt;.json<br/>+ history/)]
  CK -->|decision_log merged| DL[(decision_log.json)]
  CK -. canonical artifacts embedded .-> ART[asset_manifest, edit_decisions,<br/>render_report, publish_log ...]
  T -->|video_compose| RC[Remotion / HyperFrames / FFmpeg]
  BL[Backlot server<br/>backlot/server.py + state.py] -->|watchfiles + SSE, GET only| PJ & CK & DL & EV & AS
  BL --> BR[Browser board / library / series]
  CT[tools/cost_tracker.py CostTracker] -. not instantiated by any runtime code .-> X[(cost_log.json, nowhere by default)]
```

Data flow facts:
- Canonical artifacts live **inside** the checkpoint JSON under `artifacts`, keyed by name. `CANONICAL_STAGE_ARTIFACTS` is at `lib/checkpoint.py:30-40` **[code]**: research→research_brief, proposal→proposal_packet, idea→brief, script, scene_plan, assets→asset_manifest, edit→edit_decisions, compose→render_report, publish→publish_log.
- The agent may also write copies under `artifacts/`. Backlot reads `artifacts/script.json` for the script card (`backlot/README.md`) **[docs]**.
- Every `BaseTool.execute` is auto-wrapped at class creation (`tools/base_tool.py:414-430`) **[code]**:
  - Events go to `projects/<id>/events.jsonl` (`tools/base_tool.py:155-245`). A call is attributed only when an input path resolves under `PROJECTS_DIR` (`lib/events.py:46-71`).
  - Output caching is optional (`tools/base_tool.py:345-410`).
- `video_compose` routes on `edit_decisions.render_runtime`. It also has an **atelier** path for hand-authored Remotion entries: `edit_decisions.bespoke.{entry, composition_id, props_path, public_dir, scale, crf, concurrency}` at `tools/video/video_compose.py:984-1040` **[code]**.
- What the-road-home actually did: it **did not** go through `video_compose`. There are no `video_compose` events in `events.jsonl`, and its `edit_decisions` has no `bespoke` block. Renders were done with npx/Remotion and `_stills.mjs` outside the tool layer **[run]/[inferred]**.

---

## 2. Capability inventory

| Capability area | What exists (files) | Status | Evidence |
|---|---|---|---|
| Pipeline manifests | 13 manifests in `pipeline_defs/` (animation, animated-explainer, character-animation, cinematic, documentary-montage, clip-factory, ...) | works | `lib/pipeline_loader.py:39-77` loads and validates; all gate stages listed by `.venv` run (animation: research, proposal*, script*, scene_plan*, assets*, edit, compose, publish*) **[run]** |
| Stage gating / approvals | `lib/checkpoint.py` write-time gate + prerequisite check | works | GATE VIOLATION `lib/checkpoint.py:497-514`; predecessors must be completed+approved `304-366`; proposal needs `approval.status` approved `149-157` **[code]** |
| Checkpoint history | `history/` copy-on-supersede | works | `lib/checkpoint.py:369-405`; the-road-home has 22 archived checkpoints **[run]** |
| Decision log | `decision_log.schema.json`, merge in checkpoint writer | partial | Merge dedups by `decision_id` only and silently drops updates to an existing id (`lib/checkpoint.py:432-435`) **[code]**. Proof: `update_board.py` writes d15 `selected: title_intro_no_outro`, but `decision_log.json` still shows `title_intro_brand_tag` **[run]**. The on-disk file is schema-invalid (see section 0). |
| Asset manifest / provenance | `asset_manifest.schema.json` with prompt, seed, model, cost_usd, provider, license, original_url, voice_performance | schema works, usage poor | Schema at `schemas/artifacts/asset_manifest.schema.json:12-55`, `additionalProperties:false` **[code]**. In the-road-home all 52 assets lack `prompt`/`cost_usd`. `source_tool` values `elevenlabs_music`, `elevenlabs_sfx`, `remotion_three` are not registered tool names. Sfx have no provider **[run]**. |
| Cost tracking | `tools/cost_tracker.py` (estimate/reserve/reconcile, modes observe/warn/cap), `cost_log.schema.json` | stub in practice | `CostTracker(` is instantiated only in tests (`tests/contracts/test_phase0_contracts.py`, `tests/tools/test_cost_tracker_governance.py`, `tests/qa/test_08_end_to_end.py`), never in lib/tools/backlot **[code, grep]**. `docs/ARCHITECTURE.md:311` says it "enforces spending controls across the pipeline" **[docs]**: stale. `tools/provider_pricing.py` is 5 lines, one exception class. |
| Spend observability | `cost_usd` in events.jsonl finish events; board cost meter reads checkpoint `cost_snapshot` or `asset_manifest.total_cost_usd` | partial | `backlot/state.py:627-635` **[code]**. the-road-home: no `cost_snapshot` in any checkpoint; events record only $0.43 (openai_image $0.106 + elevenlabs_tts $0.328). Ad-hoc ElevenLabs VO/music/SFX calls are invisible **[run]**. |
| Asset reuse cache | `lib/asset_cache.py` content-addressed, global dir | works, opt-in | Off unless `OPENMONTAGE_ASSET_CACHE` set (`lib/asset_cache.py:93-101`). Dir `~/.openmontage/asset_cache` (`:104-114`). Single-artifact tools only; TTS-with-sidecar excluded (docstring `:52-57`). Stochastic tools never cached **[code]**. It is a dedup cache, not a searchable asset library. |
| Footage corpus | `lib/corpus.py`, `tools/video/corpus_builder.py`, `clip_search.py` | works (documentary) | Project-scoped `corpus_dir` with CLIP embeddings + JSONL provenance (`lib/corpus.py:1-29, 90-181`) **[code]**. `corpus_population` 0/1 configured **[run]**. |
| Series grouping | `project.json` `series` string; Backlot library pages | works, thin | `init_project(..., series=None)` `lib/checkpoint.py:212-268`. Backlot `_series_of` `backlot/state.py:673-683`, `library.js:77-200` **[code]**. Only a UI label: no series-level config, style, cast, or budget. the-road-home has no `series` field **[run]**. |
| Channel concept | none | absent | No channel field in any schema or lib/backlot code **[code, grep]** |
| Character registry | `tools/character/character_animation.py` (spec, SVG rig, pose library, action timeline, rig renderer, reviewer); `character_design.schema.json` | partial, project-scoped | Character item fields: id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints **[code]**. Outputs go to `output_path`, defaulting under `PROJECTS_DIR/character-preview` (`character_animation.py:522`). No cross-project lookup. GoodSeed cast lives in TS (`remotion-composer/src/roadhome2/cast.ts:20-26`) and does not use this system. |
| Voice registry | none | absent | No voice registry/library code **[code, grep]**. Voice choice lives only in `decision_log` and the hand-written `deliverables/style_pack.md` (Jon, `MFZUKuGQUsGJPQjTS4wC`, eleven_v3, stability 0.5 / similarity 0.8 / style 0.25). |
| Prompt versioning | none beyond checkpoint history + asset `prompt` field | absent | No prompt registry. Prompts live hardcoded in ad-hoc scripts (`gen_vo.py`, `gen_music_el.py`, `gen_sfx2.py`) **[code]**. |
| Style system | `styles/*.yaml` (5 presets), `styles/custom/` (1: sky-spectrum), `playbook_loader.py`, `lib/playbook_generator.py`, `lib/hyperframes_style_bridge.py` | works | Discovery `styles/playbook_loader.py:73-83`. Load: preset wins over custom (`:37-63`) and is validated by JSON schema (`:67-70`). The checkpoint writer fails closed on an unknown playbook (`lib/checkpoint.py:98-115`) **[code]**. GoodSeed style is a markdown pack, not a playbook (checkpoints have `style_playbook: None`) **[run]**. |
| Narration TTS | 19 TTS tools + `tts_selector`; `elevenlabs_tts` supports eleven_v3, `with_timestamps` with `.alignment.json` sidecar | works, one gap | `tools/audio/elevenlabs_tts.py:148-160, 261-350` **[code]**. Gap: `words_from_alignment` (`:450-470`) does not strip v3 audio tags like `[quietly]`, so tags become caption "words". `gen_vo.py` re-implemented exactly that stripping **[code]**. |
| Music | `music_gen` (ElevenLabs /v1/music), `google_music` (Lyria), `elevenlabs_soundtrack`, `fal_elevenlabs_music`, `suno_music`, `pixabay_music`, `freesound_music`, `music_library`, `minicut_music(_fit)` | works | `tools/audio/music_gen.py:151-171`: prompt + length + force_instrumental only. No `model_id` or output_format; `gen_music_el.py` passes `model_id: music_v1` and `output_format` **[code]**. |
| SFX | `minicut_sfx` (ElevenLabs SFX via the MiniCut broker CLI); `music_gen` claims `generate_sfx` | gap | `music_gen.py:48-51` advertises `generate_sfx` and agent_skill `sound-effects`, but only calls `/v1/music` **[code]**. There is no direct ElevenLabs `/v1/sound-generation` tool, hence `gen_sfx2.py` and decision d6 `capability_extension: elevenlabs_direct`. |
| Audio mix / loudness | `tools/audio/audio_mixer.py` (mix, duck, fade, normalize, segmented_music), `audio_enhance` | works | capabilities `audio_mixer.py:44`; 10+ mixer tests in `tests/tools/` **[code]** (not run). the-road-home mixed inside Remotion (`roadhome2/music.json`) and loudnormed outside **[inferred]**. |
| Subtitles | `subtitle_gen` (SRT/VTT/caption JSON from word timestamps), `remotion_caption_burn`, Remotion `CaptionOverlay` | works | `tools/subtitle/subtitle_gen.py:28-41` **[code]**. the-road-home made its SRT with `make_deliverables.py`, because its word list came from its own `timeline.json` **[code]**. |
| Thumbnails | none | absent | No thumbnail tool **[code, grep]**. `export_bundle` accepts `thumbnail_path` / `thumbnail_concept` only (`tools/publishers/export_bundle.py` input schema). The publish director asks only for a "thumbnail concept". The-road-home pulled frames by hand (`deliverables/thumb_candidates/`, `thumbnails/`). |
| Publishing | `tools/publishers/export_bundle.py` (local packaging, writes `publish_log`), `publish_log.schema.json`, `publish-director.md` per pipeline | partial | Local only; `supports.uploads: False` (`export_bundle.py:54-60`). Docstring says a YouTube uploader "can be added later" (`:14-16`) **[code]**. The schema has `url`, `video_id`, `visibility`, `metadata_used.chapters`. |
| Analytics | none | absent | No YouTube Data/Analytics API code (grep for googleapiclient / youtube analytics: no hits) **[code, grep]** |
| Long-form | `skills/creative/long-form.md` (chapters, retention, LUFS per chapter) | docs-only | Titled "Long-Form Video Pipeline", but no long-form manifest exists and no manifest references the skill (only `skills/INDEX.md:138`) **[code, grep]**. Chapters exist only as `export_bundle` description lines (`export_bundle.py:135-150`). |
| Shorts from long-form | `clip-factory` pipeline (beta), `auto_reframe`, `silence_cutter`, `video_trimmer` | partial | `auto_reframe` is face-tracked or center crop (`tools/video/auto_reframe.py:59-67, 168-179`). Fine for talking heads; for animation, center crop is likely wrong [inferred]. clip-factory is built around ingesting source footage (`pipeline_defs/clip-factory.yaml:3-6`). |
| Render profiles | `lib/media_profiles.py` (youtube_landscape, youtube_4k, youtube_shorts, ...) | partial, stale | `YOUTUBE_SHORTS max_duration_seconds=60` (`lib/media_profiles.py:60-69`) is stale: YouTube Shorts has allowed up to 3 min since Oct 2024. `ffmpeg_output_args` (`:155-165`) sets no audio bitrate, loudness, or GOP. Used by `video_compose`, `video_stitch`, `hyperframes_compose` **[code]**. |
| QA | `visual_qa` (frames, codec, caption-occlusion), `composition_validator`, `character_animation_reviewer`, `lib/variation_checker.py`, `lib/slideshow_risk.py`, `lib/delivery_promise.py`, `final_review` schema | partial | `composition_validator` only checks ExplainerProps JSON (`tools/analysis/composition_validator.py:2-6`). Not applicable to bespoke Remotion. `visual_qa` is EXPERIMENTAL (`visual_qa.py:30-35`). The-road-home did QA with `sheet.sh` contact sheets and a hand-filled `final_review` (`update_board.py`) **[code]**. |
| Reference analysis | `video_analyzer`, `scene_detect`, `frame_sampler`, `audio_energy`, `video_downloader` | works | Used in the-road-home (events.jsonl). The first attempt failed with `No module named 'yt_dlp'` **[run]**. |
| Composition runtimes | Remotion (`remotion-composer/`), HyperFrames, FFmpeg; atelier path | works | `video_compose.py:984-1040` **[code]**; preflight shows all three **[run]** |
| Ink Theater | `ink-theater/` (HyperFrames JS engine, mocap) | works (other style) | `ink-theater/README.md`. Not used by GoodSeed. |
| Backlot board | `backlot/server.py`, `state.py`, `ui/` | works | GET-only routes `backlot/server.py:179-275`, binds 127.0.0.1. The-road-home also kept its own `review/index.html` (owner preference). |
| Agent instruction layers | `skills/` (Layer 2), `.agents/skills/` (93 dirs, Layer 3), `.claude/skills/` (49 dirs), `.claude/commands/` (backlot, reel, ink-art, animated-drawing) | works, duplicated | See section 4 |

---

## 3. Multi-channel studio assessment (specific questions)

- **Series or channel support.**
  - Series is one optional string in `project.json`. `init_project` writes it (`lib/checkpoint.py:219, 262-263`), and Backlot groups by it.
  - There is no channel entity, and no series-level home for style pack, cast, voice, budget, cadence or upload defaults.
  - Projects stay flat under one `PROJECTS_DIR`. That root can be overridden per process with `OPENMONTAGE_PROJECTS_DIR` (`lib/paths.py:17`), which gives a cheap way to run one projects root per channel. Backlot then shows only that root [inferred from `backlot/server.py` using `PROJECTS_DIR`].
- **Character registry.** There is a schema and tools for SVG rigs, but all of it is project-scoped. GoodSeed's cast is TypeScript code (`roadhome2/cast.ts`). No cross-episode character lookup exists. **Gap.**
- **Asset registry and reuse across projects.**
  - `asset_cache` is global but only dedups identical deterministic or seeded calls, and it is off by default.
  - `corpus` is retrieval for stock footage.
  - Neither is a tagged library ("all approved thunder SFX", "Father character sheet"). **Gap.**
- **Voice registry.** Absent. **Gap.**
- **Prompt versioning.** Absent. Checkpoint `history/` versions artifacts, not prompts. **Gap.**
- **Provenance in asset_manifest.** The schema is good enough (prompt, seed, model, provider, cost_usd, license, original_url, generation_summary). It is not enforced, and the-road-home filled only the minimum. Also, `additionalProperties:false` on items means a studio cannot add fields such as `voice_id`, `prompt_version` or `channel` without editing the upstream schema.
- **Cost tracking across projects.** None. `CostTracker` is per instance with an optional `cost_log_path` (`tools/cost_tracker.py:43-62`), and nothing calls it. `events.jsonl` cost is per project and misses out-of-framework calls. Monthly studio spend (USD 100-300 budget) cannot be computed today. **Gap.**
- **Approval workflow.** This is strong at write time: per-gate enforcement, prerequisite checks, history.
  - Weakness 1: anyone can write a `completed` checkpoint with `human_approved=True` after the fact. the-road-home's `update_board.py` does exactly that.
  - Weakness 2: approval evidence is a boolean, with no approver or time beyond the checkpoint timestamp.
  - Weakness 3: the decision-log merge drops updates (see section 2).
- **QA tools.** Generic probes (visual_qa, final_review schema, variation/slideshow checkers) work. Nothing checks GoodSeed-style integrity rules (limb clipping, texture separation). That was manual contact-sheet review.
- **Publishing.** Local bundle only: no upload, no scheduling, no per-channel credentials.
- **Analytics.** Absent.
- **Long-form.** Docs only. There is no manifest for 8-20 min story or documentary episodes with chapters, and no chapter-aware edit or render.
- **Shorts derived from long-form.**
  - `clip-factory` plus `auto_reframe` target face footage.
  - For code-built animation the better path is re-rendering the same Remotion composition at 1080x1920 with a different camera [inferred]. Nothing supports this yet.
- **Subtitles.** Tool support is fine. Burn-in for bespoke work is done inside the composition.
- **Thumbnails.** No tool. Image generators plus `frame_sampler` could be composed [inferred].
- **Music and SFX.** Music is fine. ElevenLabs SFX direct is missing (needs a tool), and `music_gen` lacks `model_id` and `output_format`.
- **Render profiles.** The Shorts 60 s cap is stale, and there is no loudness or audio-bitrate field. the-road-home mastered to -14 LUFS / -1.5 dBTP by hand (style_pack.md "Master").

---

## 4. Duplicated, incomplete, stale

**Duplicated**
- `.claude/skills/` (49) vs `.agents/skills/` (93) **[run]**:
  - 43 of the shared names are identical.
  - 5 differ: `ai-video-gen`, `d3-viz`, `elevenlabs`, `remotion-best-practices`, `text-to-speech`. Example: `.agents/skills/elevenlabs/SKILL.md` has the v4 transports and OpenMontage routing section, and the `.claude` copy lacks it.
  - The naming is inconsistent too: `.claude/skills/video_toolkit` vs `.agents/skills/video-toolkit`.
  - Claude Code loads `.claude/skills`, so the owner's sessions get stale copies of 5 skills.
- Pipeline rows: `documentary-montage` is listed twice in `AGENT_GUIDE.md` (lines 254 and 260) and twice in `PROJECT_CONTEXT.md` (lines 99 and 105).
- Same-provider tools are mostly intentional host variants rather than waste (counted via registry **[run]**):
  - ElevenLabs 4: elevenlabs_tts, fal_elevenlabs_tts, fal_elevenlabs_music, elevenlabs_soundtrack, plus `music_gen` and 6 `minicut_*` brokered ElevenLabs/other calls.
  - Kling 8, Wan 4, Seedance 3, FLUX 4, LTX 3.
  - `tools/graphics/image_gen.py` is explicitly deprecated in favor of `image_selector` (`image_gen.py:3-8`) but is still registered.
- Two GoodSeed engines: `remotion-composer/src/roadhome/` (v1) and `roadhome2/`. roadhome2 still imports `../roadhome/timeline.json` (`roadhome2/story.ts:6`, `RoadHome2.tsx:7`), so v1 cannot simply be deleted.
- `roadhome2/toon.ts:1-7` carries leftover riflemen and officer outfits from the third-party kit (MIT, mromidev/claude-animated-shorts). That needs license attribution kept.

**Stale or contradictory docs vs code**
- Script rules conflict:
  - `AGENT_GUIDE.md:51-67` (Rule Zero, "No exceptions", "Do NOT write ad-hoc Python scripts") and `:723`.
  - `skills/meta/capability-extension.md:5` says it "replaces the blanket 'do NOT write ad-hoc Python scripts' rule". It allows project-scoped scripts in `projects/<name>/scripts/` with a decision-log entry and no external API calls without approval (`:13, 22-28`).
  - Manifests set `extensions.custom_scripts: true` (`pipeline_defs/animation.yaml:24-28`; schema default true).
- `docs/ARCHITECTURE.md:311` says CostTracker "enforces spending controls across the pipeline". It is not wired (section 2).
- `PROJECT_CONTEXT.md`:
  - `:45` gives the state machine as `idea -> script -> ...`. Most production manifests use `research -> proposal -> ...`.
  - `:82` says "8 Remotion components".
  - `:111` says "7 skills: idea through publish".
- `skills/INDEX.md` has mojibake (UTF-8 BOM and double-encoded arrows and dashes, e.g. lines 1, 24, 137-138) and says "92 installed skills" (`:24`). There are 93 dirs.
- `lib/playbook_generator.py:3` says "existing 4 playbooks". There are 5 presets plus custom.
- `lib/media_profiles.py:66` says Shorts max 60 s (stale platform fact).
- `AGENT_GUIDE.md:203-218` gives the project layout `assets/subtitles.srt` and `renders/final.mp4`. Actual runs use `deliverables/` and ad-hoc names. The layout is not enforced; `init_project` creates only artifacts, assets/{images,video,audio,music} and renders (`lib/checkpoint.py:236-244`).
- `music_gen` capability `generate_sfx` is unimplemented (`tools/audio/music_gen.py:48-51` vs `:151`).
- `docs/ARCHITECTURE.md:43`: `lib/providers/` is "reserved", and it holds only an empty `__init__.py`.

**Incomplete**
- Cost governance, thumbnails, upload, analytics and long-form are missing entirely.
- Asset-cache multi-artifact support is listed as a non-goal (`lib/asset_cache.py:52-57`).
- `composition_validator` covers the templated Explainer only.

---

## 5. What the-road-home had to do outside the framework, and what that implies

| Ad-hoc artifact | What it does | Why (evidence) | Implication |
|---|---|---|---|
| `gen_vo.py` | Batch ElevenLabs v3 with-timestamps per line. Strips `[tag]` audio tags from alignment, writes `.alignment.json`. Reads `.env` by hand. Raw urllib. | `elevenlabs_tts` doesn't strip v3 tags (`elevenlabs_tts.py:450-470`) and has no batch-by-script-section mode **[code]** | Need a script-to-narration batch tool with tag-aware alignment and a voice profile input. The tool call would also restore events and cost. |
| `gen_music_el.py`, `gen_music.py` | ElevenLabs Music with `model_id`/`output_format`; Lyria via `GoogleMusic` (that one does use the tool) | `music_gen` has no model or format params (`music_gen.py:157-165`). Lyria free key had zero quota (decision d14) | Extend `music_gen` or add a per-cue music tool. Keep cue sheets as data. |
| `gen_sfx2.py` | ElevenLabs `/v1/sound-generation` | No direct SFX tool (section 2). Decision d6 `capability_extension` | Add `elevenlabs_sfx` tool (new file, low conflict). |
| `build_timeline.py` | Measures VO with ffprobe, builds word-level timeline, shot cut times, music cue placement. Writes into `remotion-composer/src/roadhome/timeline.json` and `src/roadhome2/music.json` with absolute paths. | No tool turns narration timings into an edit timeline for bespoke compositions **[inferred]** | Biggest reusable gap: a "narration-driven timeline" step that writes `edit_decisions` and a props JSON the atelier entry reads via `bespoke.props_path`, instead of editing source files. |
| `update_board.py` | Retro-writes assets/edit/compose checkpoints, hand-built `asset_manifest`, `decision_log`, `final_review`. Extracts per-scene snapshots. | Ad-hoc generation bypassed the tools, so nothing recorded provenance. Backlot only shows what is on disk. | Provenance must be written at generation time by tools. Retro-writing also loses decision updates (merge dedup bug). |
| `make_deliverables.py` | SRT from the timeline's word chunks plus scripture card | `subtitle_gen` expects transcriber output, not the composition's chunking | Captions should come from the same chunk data the composition renders. |
| `sheet.sh`, `_stills.mjs` | Contact sheets and Remotion still renders for QA | No contact-sheet QA tool for bespoke compositions | Add a "render stills / contact sheet" QA tool. Style integrity rules then become a checklist the reviewer applies. |
| `deliverables/style_pack.md` | Channel bible: look, cast rules, transitions, text, sound, master, integrity rules | Playbook schema is generic; no series-level store | Needs a series/channel profile: playbook YAML plus voice, cast and integrity rules. |
| `deliverables/youtube_metadata.md`, `thumbnails/`, `checkpoint_publish.json` | Hand-written metadata and thumbnails; publish_log written by hand | No thumbnail tool; `export_bundle` not used | Use `export_bundle`, then add thumbnail and upload tools. |
| `remotion-composer/src/Root.tsx` edits | Registers RoadHome, RoadHome2, GoodSeedAvatar, CastTest | Not needed: atelier mode supports a project-local entry with its own Root (`video_compose.py:995-1000`) | Move to a separate entry to stop editing an upstream file. |

Other process signals:
- The-road-home scripts live at the project root, not `projects/<id>/scripts/`, and they made paid external calls. capability-extension asks for user approval before any external API call; d6 is the only extension logged.
- `projects/` is gitignored (`.gitignore`, "Project workspaces"). So the only Short produced, plus its scripts and its style pack, is **not version-controlled**.
- Spend for the episode is unknown. Only $0.43 shows in events.

---

## 6. Interfaces a studio layer would touch (exact, verified)

### 6.1 Project init and project.json
- Signature **[code]** (`lib/checkpoint.py:212-220`):
  `init_project(project_id: str, *, title: str, pipeline_type: str, pipeline_dir: Optional[Path] = None, style_playbook: Optional[str] = None, series: Optional[str] = None) -> Path`
- It creates `artifacts/`, `assets/{images,video,audio,music}` and `renders/`.
- `project.json` fields written: `version` ("1.0"), `created_at` (preserved on re-run), `project_id`, `title`, `pipeline_type`, `style_playbook` (if given), `series` (if given) (`:255-263`).
- The function is idempotent and merges other existing keys, so extra keys survive re-init [code: loads marker then setdefault/overwrite].
- Backlot reads `series` via `_series_of` (`backlot/state.py:673-683`).
- Default root is `PROJECTS_DIR = $OPENMONTAGE_PROJECTS_DIR or <repo>/projects` (`lib/paths.py:17`).

### 6.2 Checkpoint API (`lib/checkpoint.py`)
- `write_checkpoint(pipeline_dir, project_id, stage, status, artifacts, *, pipeline_type=None, style_playbook=None, checkpoint_policy="guided", human_approval_required=False, human_approved=False, review=None, cost_snapshot=None, error=None, metadata=None) -> Path` (`:442-458`).
  - Backfills `pipeline_type` and `style_playbook` from project.json (`:460-475`).
  - Then: gate check, prerequisite check, schema validation, decision-log merge, archive, atomic replace.
- `read_checkpoint(pipeline_dir, project_id, stage)` (`:590`), `get_latest_checkpoint` (`:603`, by mtime), `get_completed_stages` (`:625`), `get_next_stage` (`:647`), `validate_checkpoint` (`:174`).
- Checkpoint schema top level: version, project_id, pipeline_type, stage, status, timestamp, artifacts (required); style_playbook, checkpoint_policy, human_approval_required, human_approved, review, cost_snapshot, error, metadata.

### 6.3 Artifact schemas (top-level / item fields)
- **asset_manifest**: `version` "1.0", `assets[]`, `total_cost_usd`, `metadata`.
  - Item required: id, type, path, source_tool, scene_id.
  - Item optional: prompt, seed, model, cost_usd, duration_seconds, resolution, format, quality_score, subtype, generation_summary, provider, license, original_url, voice_performance{source_section_id, delivery_cues_applied, provider_text_used, provider_settings, sample_approved, sample_path, review_notes}.
  - `type` enum: image, video, audio, narration, music, sfx, diagram, animation, 3d_asset, 3d_world, code_snippet, subtitle, font, lut.
  - Items are `additionalProperties:false`, but top-level `metadata` is free-form.
- **decision_log**: version, project_id, decisions[].
  - Item required: decision_id, stage, category, subject, options_considered, selected, reason.
  - Item optional: user_visible, user_approved, confidence.
  - `category` enum: pipeline_selection, provider_selection, renderer_family_selection, render_runtime_selection, composition_mode, playbook_selection, fallback_decision, budget_tradeoff, downgrade_approval, music_source, motion_commitment, concept_selection, voice_selection, capability_extension, playbook_override, visual_accuracy_check, approval_policy.
- **cost_log**: version, budget_total_usd, budget_reserved_usd, budget_spent_usd, entries[], metadata.
  - Entry required: id, tool, operation, status (estimated, reserved, completed, failed, refunded), timestamp.
  - Entry optional: estimated_usd, reserved_usd, actual_usd, details.
  - Entries are `additionalProperties:false`: no project or channel field.
- **publish_log**: version, entries[], metadata.
  - Entry required: platform, status (published, exported, failed, draft, pending_review), timestamp.
  - Entry optional: url, video_id, visibility, export_path, metadata_used{title, description, hashtags, chapters}, error.
- **character_design**: version, characters[] (required); style, metadata.
  - Character required: id, role, body_type, style, required_emotions, required_actions.
  - Character optional: display_name, silhouette_notes, required_views, props, constraints.
- **brief**: required version, title, hook, key_points, tone, style, target_platform, target_duration_seconds; also core_message, cta, target_audience, reference_material, angle_options, selected_angle, metadata.
- **scene_plan**: version, scenes[] (required); style_playbook, metadata.
  - Scene required: id, type, description, start_seconds, end_seconds.
  - Scene optional: script_section_id, framing, movement, transition_in, transition_out, overlay_notes, shot_language, shot_intent, narrative_role, information_role, hero_moment, character_actions, texture_keywords, required_assets.
- **proposal_packet**: version, concept_options, selected_concept, production_plan, cost_estimate, approval (all required); metadata.

### 6.4 Pipeline manifest schema (`schemas/pipelines/pipeline_manifest.schema.json`)
- Top level: name, version, stages (required); description, category, stability, compatible_playbooks, required_skills, production_modes, default_checkpoint_policy, reference_input, metadata, orchestration, **extensions**.
- `extensions` has exactly `custom_scripts` (default true), `custom_playbooks` (true), `custom_skills` (true), `custom_tools` (false), with `additionalProperties:false`.
- Stage-level fields used by code: `name`, `skill`, `produces`, `tools_available`, `review_focus`, `success_criteria`, `human_approval_default` (see manifests; gate read via `get_stage_human_approval_default`).
- Manifests are discovered by `list_pipelines` over `pipeline_defs/` (`lib/pipeline_loader.py:73`), so a new manifest file is picked up with no registration.

### 6.5 Playbooks
- Schema top level, required: identity, visual_language, typography, motion, audio, asset_generation, quality_rules.
- Schema top level, optional: overlays, taste_profile, chart_palette, color_rules, overrides.
- Discovery: `list_playbooks()` globs `styles/*.yaml` plus `styles/custom/*.yaml` (`styles/playbook_loader.py:73-83`).
- `load_playbook(name)` checks the preset first, then `custom/`. A preset wins on a name clash. The result is validated against the JSON schema (`:37-70`).
- `lib/playbook_generator.py:200` `save_playbook` writes generated playbooks to `styles/custom/`.

### 6.6 BaseTool contract (`tools/base_tool.py:424-477`)
- Identity and behaviour fields: name, version, tier, stability, execution_mode, determinism, runtime, dependencies, install_instructions, capability, provider, capabilities.
- Schema fields: input_schema, output_schema, artifact_schema, progress_schema.
- Selection fields: supports, best_for, not_good_for, provider_matrix, resource_profile, retry_policy, resume_support, idempotency_key_fields, side_effects, fallback, fallback_tools, agent_skills, user_visible_verification, quality_score, historical_success_rate.
- Methods: `execute(inputs)->ToolResult`, `estimate_cost`, `estimate_runtime`, `dry_run`, `get_status`, `get_info`, `cache_key`, `idempotency_key`.
- `ToolResult` includes `success`, `data`, `error`, `artifacts`, `cost_usd`, `duration_seconds`, `model`, `seed`, `from_cache` (`:134-145`).
- A new tool file under `tools/<pkg>/` is auto-discovered by the registry with no registration (`skills/INDEX.md` "Adding New Tools" **[docs]**; registry discover **[run]**).

### 6.7 Cost tracker
- `CostTracker(budget_total_usd=10.0, reserve_pct=0.10, single_action_approval_usd=0.50, require_approval_for_new_paid_tool=True, mode=BudgetMode.WARN, cost_log_path=None)` (`tools/cost_tracker.py:43-62`).
- Methods: `estimate(tool, operation, estimated_usd)->entry_id`, `reserve`, `approve_tool`, `reconcile(entry_id, actual_usd, success)`, `refund`, `estimate_from_reference`, `cost_snapshot()`.
- Storage: only where `cost_log_path` points. There is no default location and no aggregation (`_save` `:490-503`).

---

## 7. Concurrency, resumability, globals

- **Checkpoints**:
  - Written to `<path>.json.tmp`, then `os.replace` (atomic on POSIX), after archiving the old file to `history/` (`lib/checkpoint.py:578-585`).
  - There is **no file lock**. Two writers to the same project and stage race, and the last one wins.
- **decision_log.json**:
  - Read-modify-write with plain `open(path,"w")`. It is **not atomic and not locked** (`lib/checkpoint.py:421-439`).
  - Concurrent checkpoint writes in one project can lose decisions.
  - Existing ids are never updated (`:432-435`).
- **events.jsonl**: append under a **process-local** `threading.Lock` (`lib/events.py:77-95`). Multi-process appends rely on OS append semantics, which are generally fine for short lines [inferred].
- **cost_log** (if anyone used it): plain `open(...,"w")`, no lock, not atomic (`tools/cost_tracker.py:490-503`).
- **Global shared state outside `projects/<id>`**:
  - `~/.openmontage/asset_cache` (filelock-protected, LRU, 20 GB cap; `lib/asset_cache.py:30-46, 104-124`).
  - `~/.openmontage/clips_cache` (`tools/video/clip_cache.py:102`).
  - `~/.minicut` (`tools/minicut_cli.py:54`) and `~/.piper/models` (`tools/audio/piper_tts.py:114`).
  - `remotion-composer/` shared by all bespoke work: `public/`, `src/Root.tsx`, `node_modules`. the-road-home's `build_timeline.py` writes into `remotion-composer/src/...` and `public/roadhome/`.
  - The Backlot thumbnail cache is written atomically via tmp+replace (`backlot/server.py:358-375`).
- **Two projects in parallel**:
  - Python-side state is per project directory, so it is safe.
  - Conflicts arise only through shared `remotion-composer/` files (public assets, Root.tsx, timeline JSON written into `src/`) and the shared cache (locked).
  - Recommendation [inferred]: keep per-project `public_dir` and props via the atelier `bespoke.public_dir` and `props_path` fields.
- **Resume after interruption**:
  - `get_next_stage` returns the first stage without a `completed` checkpoint whose `pipeline_type` matches (`lib/checkpoint.py:625-660`). An `in_progress` or `failed` stage is re-entered.
  - Within a stage, resume depends on the agent and on `metadata.partial_progress`. Tools declare `resume_support` (default NONE).
  - The asset cache can make re-runs free, but only for seeded or deterministic single-file outputs. Stochastic TTS, music and SFX are re-paid.
  - The stage prerequisite check blocks `awaiting_human`/`completed` on later stages until predecessors are completed and approved (`:304-366`).

## 8. Secrets handling

- `.env` at the repo root is loaded at import time by `tools/base_tool.py:26-60` (`_load_dotenv`, custom parser that strips quotes and inline comments). It **never overrides** non-empty existing env vars.
- `lib/env_loader.py:15-24` has `load_env()` with the same no-override rule via `python-dotenv`, plus `get_env` and `require_env`.
- `.env` is gitignored (`.gitignore:44` `*.env`). `.claude/settings.local.json` is gitignored (`.gitignore:63`); it holds only `env.ENABLE_TOOL_SEARCH` and a SessionStart hook (key names only inspected).
- Google service-account auth: `GOOGLE_APPLICATION_CREDENTIALS` points to a JSON key file, and an OAuth token is minted in memory (`tools/google_credentials.py:35-36, 96-136`). No token cache files were found in lib/tools.
- MiniCut keeps state under `~/.minicut`.
- the-road-home scripts re-parse `/home/dev/projects/OpenMontage/.env` by hand with absolute paths (`gen_vo.py:4-5`, `gen_music_el.py:4-5`) or via `python-dotenv` (`gen_sfx2.py:3-4`).
- Per-channel credentials (for example one YouTube OAuth token per channel) have **no** existing mechanism.

---

## 9. Upstream-sync risk

The owner works on `main` tracking upstream. The upstream tree is very active: 40 recent merges, many touching tools, backlot and docs. That includes `backlot/ui/library.js`, which series grouping rewrote on 2026-11-06.

**Low risk (new files or dirs only)**
- New tools: `tools/audio/elevenlabs_sfx.py`, a thumbnail tool, `tools/publishers/youtube_upload.py`, a narration-timeline tool. They are auto-discovered, so no registry edit is needed.
- New pipeline manifest `pipeline_defs/<studio>-story.yaml`, plus `skills/pipelines/<studio>-story/*-director.md` and `skills/creative/<channel>.md`.
- Channel playbooks in `styles/custom/*.yaml`, discovered automatically.
- A studio layer in a new top-level dir (for example `studio/`) holding channel profiles, cast, voices, prompt library and a cross-project spend ledger.
  - It could read `projects/*/events.jsonl`, `checkpoint_*.json` and `project.json` (extra keys survive `init_project`).
  - It could set `OPENMONTAGE_PROJECTS_DIR` per channel.
- Bespoke Remotion engines in their own entry (`remotion-composer/projects/<slug>/index.tsx`, used via atelier `bespoke.entry`).
  - That dir is gitignored (`.gitignore:86`), which means zero conflict but also no versioning.
  - Track it in a separate repo or a nested git [inferred].

**Medium risk (shared files that upstream also edits)**
- `remotion-composer/package.json` / `package-lock.json`: three and @remotion/three were added locally. Lockfile conflicts are likely on any upstream dependency bump.
- `.claude/skills/*`: already diverged from `.agents/skills`.

**High risk (edits to core upstream files)**
- `remotion-composer/src/Root.tsx`: edited now, and avoidable via an atelier entry.
- Schema changes such as adding `channel` / `prompt_version` / `voice_id` to `asset_manifest` items, a project field to cost_log entries, or new decision categories (the-road-home already needed `transitions` and `ending`). These touch `additionalProperties:false` schemas that upstream revises.
- `lib/checkpoint.py`: fixing the decision-log merge or adding locks.
- `lib/media_profiles.py`: Shorts duration and loudness.
- `backlot/state.py` / `ui/*`: channel-level views.
- `AGENT_GUIDE.md`: contradictions.
- These are better upstreamed as PRs than carried locally.

---

## 10. Recommendations: reuse / extend / add / avoid

**Reuse as-is**
- Checkpoint gates, prerequisite enforcement and `history/` (`lib/checkpoint.py`).
- Backlot board and series pages (set `series` in project.json for every episode).
- Registry, selectors and Layer 3 skills; `elevenlabs_tts` with `with_timestamps`; `google_music`/`music_gen`; `audio_mixer`; `subtitle_gen`; `export_bundle` for the publish stage.
- Atelier render path in `video_compose` (`bespoke.entry/props_path/public_dir`) for code-built animation.
- `lib/corpus.py` and documentary-montage for the science channel's stock and archive b-roll.
- Opt-in `asset_cache` (set `OPENMONTAGE_ASSET_CACHE=1`), with the caveat that it covers seeded or deterministic calls only.
- Style playbooks in `styles/custom/` for each channel's visual tokens.

**Extend (preferably upstream PRs)**
- `elevenlabs_tts`: strip v3 `[tags]` from word timings; batch per script section.
- `music_gen`: add `model_id`/`output_format`; remove the false `generate_sfx` claim.
- `lib/checkpoint.py` decision-log merge: atomic write plus "latest wins per (category, subject)" or a revision id. Add the categories the studio needs.
- `lib/media_profiles.py`: Shorts up to 180 s; loudness and audio-bitrate targets.
- Sync `.claude/skills` with `.agents/skills`, or symlink them.

**Add (new files, low conflict)**
- `elevenlabs_sfx` tool.
- Narration-to-timeline tool that writes `edit_decisions` plus a props JSON.
- Contact-sheet/stills QA tool, with integrity checklist in a skill.
- Thumbnail tool.
- YouTube upload publisher (per-channel OAuth) and an analytics puller.
- A studio layer:
  - channel and series profiles (playbook ref, voice profile, cast refs, integrity rules, upload defaults);
  - a voice registry and a prompt library with versions;
  - a cross-project spend ledger built from `events.jsonl`, with every paid call routed through tools so it is captured;
  - a long-form pipeline manifest with chapters, plus a "Shorts from long-form re-render" path for code-built compositions.

**Avoid**
- More project-root ad-hoc scripts that call providers directly. They erase provenance and cost and force retro-written checkpoints (`update_board.py`).
- Editing `remotion-composer/src/Root.tsx` and `src/*` for episode data. Use a per-series atelier entry plus props.
- Relying on `CostTracker` as if it were enforced: it is not wired.
- Using `auto_reframe` for animation reframing.
- Using the deprecated `image_gen`.
- Hand-editing `decision_log.json`: the schema-invalid categories there will break strict consumers.
- Keeping the only copy of channel bibles (style_pack.md) and engine code in gitignored or untracked locations.
