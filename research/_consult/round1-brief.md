# Round 1: independent investigation request

## 1. The problem

One operator (working through Claude Code as the AI agent) wants to run three independent English-language, worldwide, faceless animated YouTube channels on top of an existing open-source framework, OpenMontage:

1. DarkFrame Stories: cinematic horror, mysteries, psychological stories.
2. GoodSeed Stories: Christian, biblical and meaningful storytelling (cartoon style). One 60 s Short already produced.
3. Beyond Reality: science, history, technology, "what if" documentaries.

Formats: YouTube Shorts (~60 s, 9:16) and long-form (5-10 min, 16:9), cinematic 2D/3D animation, AI images and AI video clips, narration, music, SFX. Shorts are sometimes cut from long-form episodes.
Business priorities: fastest realistic path to monetization, sustainable cost (total production budget USD 100-300 per month), high retention, original recognizable content (YouTube's July 2025 "inauthentic content" policy penalizes mass-produced, repetitive content), consistent publishing, reusable assets.
Hard requirement: visual consistency of characters, environments, props and style across scenes, episodes, and different generation models/providers.
Required capabilities: channel bible, visual style playbooks, character registry, asset registry, voice registry, episode manifests, prompt versioning, asset provenance, production state, approval workflows with human-in-the-loop, reusable environments/characters, scene continuity, QA, cost tracking, production analytics, publishing to three separate YouTube channels with separate credentials (YouTube Data API v3 + Analytics API), and an analytics feedback loop into topics/scripts/thumbnails.
Principles: preserve existing OpenMontage capabilities; avoid unnecessary dependencies; avoid duplicate registries; keep permanent channel identity separate from episode artifacts; versioned creative specifications; reproducible generation; track provenance of all generated assets; support Windows 11 + WSL2; Python and TypeScript; keep large generated media out of Git; human approval gates for expensive and creative decisions; modular; must scale beyond three channels later; do not build a new asset database prematurely.

## 2. Verified facts about the existing repository (OpenMontage)

Architecture is "instruction-driven, agent-first": the AI agent is the orchestrator. There is deliberately NO Python orchestrator. Python exists only for tools and persistence.
Flow: agent reads a pipeline manifest (YAML, `pipeline_defs/<name>.yaml`) -> reads the stage "director skill" (markdown, `skills/pipelines/<pipeline>/<stage>-director.md`) -> calls tools (Python `BaseTool` subclasses under `tools/`, discovered by `tools/tool_registry.py`) -> self-reviews using a reviewer skill (max 2 rounds, advisory) -> writes a checkpoint -> pauses for human approval where the manifest says `human_approval_default: true`.

Knowledge layers: Layer 1 `tools/` (registry: capability, provider, status, cost, install_instructions); Layer 2 `skills/` (how OpenMontage uses tools; pipeline director skills, meta skills, creative skills); Layer 3 `.agents/skills/` (vendor/technology knowledge, e.g. prompting guides for Kling, Seedance, FLUX, ElevenLabs, Remotion, Three.js).

Pipelines (13 manifests): animated-explainer, animation, character-animation, cinematic, documentary-montage, hybrid, avatar-spokesperson, clip-factory, podcast-repurpose, talking-head, screen-demo, localization-dub, framework-smoke. Stage state machine is typically `research -> proposal -> script -> scene_plan -> assets -> edit -> compose -> publish`. Example: character-animation stages and approval gates: research(no), proposal(yes), script(yes), character_design(yes), rig_plan(no), scene_plan(yes), assets(yes), edit(no), compose(no), publish(yes).
Pipeline manifest top-level fields: name, version, description, category, stability, compatible_playbooks, required_skills, production_modes, stages, default_checkpoint_policy, reference_input, metadata, orchestration, extensions. `extensions` currently has booleans custom_scripts, custom_playbooks, custom_skills, custom_tools.

Projects: every production run is a workspace `projects/<project-id>/` (the whole `projects/` dir is gitignored) with `artifacts/`, `assets/{images,video,audio,music}`, `renders/`, checkpoints `checkpoint_<stage>.json`, `decision_log.json`, `project.json`. `lib/checkpoint.py::init_project(project_id, *, title, pipeline_type, pipeline_dir=None, style_playbook=None, series=None)` writes project.json with fields version, created_at, project_id, title, pipeline_type, optional style_playbook, optional series. `series` groups episodes of one show in the Backlot UI; projects stay flat on disk.
Checkpoints: JSON-schema validated; statuses completed/failed/awaiting_human/in_progress; a gated stage cannot be written `completed` without human_approved=True (enforced in code); superseded checkpoints archived to `projects/<id>/history/`. Checkpoint writes are atomic (write tmp then os.replace).
Canonical artifacts (JSON schemas in `schemas/artifacts/`, ~20): brief, research_brief, proposal_packet, script, scene_plan, asset_manifest, edit_decisions, render_report, publish_log, decision_log, cost_log, review, final_review, character_design, rig_plan, pose_library, action_timeline, character_qa_report, source_media_review, video_analysis_brief.
- asset_manifest asset item fields: id, type, path, source_tool, scene_id, prompt, seed, model, cost_usd, duration_seconds, resolution, format, quality_score, subtype, generation_summary, provider, license, original_url, voice_performance.
- decision_log: decisions[] with decision_id, stage, category, subject, options_considered, selected, reason, user_visible, user_approved, confidence. Append-only; (category, subject) identifies a decision; latest entry wins.
- cost_log: budget_total_usd, budget_reserved_usd, budget_spent_usd, entries[] (id, tool, operation, status, estimated_usd, reserved_usd, actual_usd, timestamp, details). `tools/cost_tracker.py` CostTracker does estimate -> reserve -> reconcile per project; persists one cost_log.json per project with a plain (non-atomic, unlocked) json.dump. No cross-project aggregation known yet.
- publish_log: entries[] with platform, status, url, video_id, visibility, export_path, timestamp, metadata_used, error. There is NO YouTube uploader; `tools/publishers/export_bundle.py` only exports a bundle.
- character_design: style{visual_style, palette, line_style, texture}, characters[]{id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints}. It is a per-project artifact, not a cross-episode registry.
Style playbooks: `styles/*.yaml` presets plus generated ones in `styles/custom/*.yaml`, validated by `schemas/styles/playbook.schema.json` (required: identity, visual_language, typography, motion, audio, asset_generation, quality_rules; optional: overlays, taste_profile, chart_palette, color_rules, overrides). Loader `styles/playbook_loader.py`.
Tools: ~200 provider tools incl. many video generators (Veo, Kling incl. Kling "elements" reference subjects, Seedance, Sora, Runway, MiniMax, Wan, LTX, Hunyuan, Pika, Vidu, Higgsfield, local ComfyUI), image generators (FLUX, GPT Image, Imagen, Seedream, Ideogram, Recraft, Qwen, local diffusion), ~25 TTS providers, music (ElevenLabs Music, Google Lyria, Suno, Pixabay, user `music_library/`), SFX, lip sync, upscale, visual_qa, composition_validator, scene detection, transcription, subtitle generation, auto_reframe (for 9:16), clip-factory pipeline (many clips from a long source). Selector tools (tts_selector, image_selector, video_selector) route across providers. `tools/character/character_animation.py` provides local character specs, SVG rig plans, pose libraries, action timelines, QA. 3D: threejs_world, threejs_asset_catalog (CC0 GLB), blender_world, atlas_3d/fal_3d mesh generation.
Composition runtimes: Remotion (React, `remotion-composer/`), HyperFrames (HTML/GSAP), FFmpeg.
Backlot: a local browser board (`backlot/`, Python server) that derives everything from files on disk in projects/ (observer, never a blocker).
Config: `config.yaml` (global budget mode observe|warn|cap, total_usd, single_action_approval_usd, checkpoint policy). Secrets in a gitignored `.env` loaded by `lib/env_loader.py`.
Repo is a clone of an active public upstream; the operator works on `main` with local changes. Additions in new files/directories minimize merge conflicts; edits to upstream files are riskier.

## 3. Evidence from the first real episode (GoodSeed, "The Road Home", 60 s Short)
- Look chosen after the owner rejected AI image generation and a rounded-primitive 3D look: a code-driven Remotion build: toon-shaded Three.js world with ink lines + flat "ink bean-head" character cards, a different transition at every cut. Code lives in `remotion-composer/src/roadhome2/` (~3,500 lines TS: engine, cast, animals, story, toon shader, paint), currently uncommitted and episode-named.
- The channel's style rules ("style_pack.md": narrator voice ID, music rules, verse overlay styling, no end card, integrity rules such as no texture clipping and clean limb anatomy in seated poses) live only inside the gitignored episode folder.
- The episode used ad-hoc per-project Python scripts outside the framework: gen_vo.py, gen_music_el.py, gen_sfx2.py, build_timeline.py, update_board.py, make_deliverables.py.
- 15 decision_log entries (categories: capability_extension, concept_selection, ending, motion_commitment, music_source, playbook_override, provider_selection, render_runtime_selection, transitions, voice_selection).
- Project folder size: 1.1 GB for one 60 s Short (voice candidates, music cues, renders, snapshots).
- The owner works with hard approval gates (character sheet, voices, keyframes + cost, rough cut), reviews in the browser, and wants options side by side.

## 4. Environment
Windows 11 + WSL2 (repo lives in the WSL filesystem), NVIDIA RTX 4070 Ti SUPER 16 GB, Windows Chrome for review. Configured provider keys today: ElevenLabs, OpenAI, Google (free tier), Pixabay. Claude Code with skills, subagents, hooks, MCP servers.

## 5. What I want from you (independent investigation)

Do NOT wait for or assume a proposal from Claude. Produce your own:
1. Your understanding of the core architectural problem in 5-10 bullet points, including requirements you think are missing or under-specified.
2. At least three distinct candidate architectures for the multi-channel studio on top of OpenMontage (for example: shared pipeline + channel config; per-channel pipelines + shared infra; hybrid; or something else you think is better, e.g. a separate "studio" repository that consumes OpenMontage as a dependency). For each: structure, where channel identity lives, where episode artifacts live, how registries work, upstream-merge risk, and what breaks at 10 channels.
3. Score each against: visual consistency 20%, production quality 15%, maintainability 15%, automation potential 15%, cost efficiency 15%, scalability 10%, reproducibility 10% (1-5 per criterion, justify each).
4. Your recommended architecture, with: component responsibilities; directory structure; channel configuration and isolation strategy; character/asset/environment/voice registry design (identity, versioning, approval states, provenance, how episodes pin versions, how per-provider reference sets are stored so consistency survives model changes); episode lifecycle (stages, artifacts, gates) including Shorts derived from long-form; where large binaries live and how manifests reference them; validation strategy.
5. Concurrency and failure: two episodes or two channels produced in parallel, interrupted stages, retries of paid generations, idempotent publishing, partial failures, registry updates mid-production.
6. Security: three YouTube channels' OAuth tokens, API keys, account isolation, what the AI agent must never be able to do without a human.
7. Claude Code organization: which skills/subagents/hooks would you define, and how to keep per-channel context from bloating every session.
8. Testing/QA/observability strategy.
9. The top 10 risks you see, and anything important not covered above.
Mark every point where you need a repository fact you were not given as NEEDS VERIFICATION.

## 6. Late update from the owner (important)
- Only GoodSeed is committed. The owner will separately analyze which other niches to launch; DarkFrame and Beyond Reality are provisional. More channels will be added over time ("a factory with a conveyor per channel, posting to different YouTube channels"). Design so that adding channel N is data + optional channel-specific skills/kit, with no framework changes.
- The owner has forked OpenMontage to their own GitHub repository and will move this working copy (including the untracked GoodSeed work) there, keeping upstream as a remote. So "private fork with upstream remote" is the actual repository situation, not just an option.
