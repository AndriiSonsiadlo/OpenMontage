# Round 2: discussion

Below are (A) repository facts Claude verified after your round 1, several of which change your assumptions, (B) owner decisions, (C) Claude's independent round-1 position (written before reading yours), and (D) the disagreements and open topics. Please challenge Claude's position where it is weaker than yours, and revise yours where the facts contradict it. Answer each topic T1-T10 with AGREE / AGREE WITH CHANGES / DISAGREE and a concrete final proposal.

## A. Verified repository facts (new since round 1)
1. `CostTracker` is NOT wired into any production path. It is only instantiated in tests. No tool calls estimate/reserve/reconcile. The pilot episode logged USD 0.43 while real spend went through ad-hoc scripts and is unknown. So "guard all CostTracker mutations with a lock" protects nothing today; budget governance is effectively absent. Its _save is a plain non-atomic json.dump.
2. `decision_log.json` and `cost_log.json` are written without locks or atomic replace. Checkpoint writes ARE atomic (tmp + os.replace) and superseded checkpoints are archived to history/.
3. Artifact schemas are strict: `additionalProperties: false` on asset_manifest items and decision_log items. decision_log `category` is a closed enum: pipeline_selection, provider_selection, renderer_family_selection, render_runtime_selection, composition_mode, playbook_selection, fallback_decision, budget_tradeoff, downgrade_approval, music_source, motion_commitment, concept_selection, voice_selection, capability_extension, playbook_override, visual_accuracy_check, approval_policy. The pilot's decision_log fails validation because it used "ending" and "transitions". So studio data must go in sidecars, or use existing categories, or require an upstream schema change.
4. Stock `animation` pipeline gates: research(no) proposal(yes) script(yes) scene_plan(yes) assets(yes) edit(no) compose(no) publish(yes). `character-animation` adds character_design(yes) and rig_plan(no, produces rig_plan + pose_library, SVG-rig oriented) and compose produces character_qa_report. The pilot ran on `animation`. Neither has a rough-cut gate.
5. `video_compose` has an "atelier" render path that renders a hand-authored Remotion composition from its own entry file (bespoke.entry, props_path, public_dir), so a channel kit does NOT need edits to the shared remotion-composer/src/Root.tsx (the pilot currently has local edits there; high merge-conflict risk).
6. `lib/paths.py:17`: `PROJECTS_DIR = Path(os.environ.get("OPENMONTAGE_PROJECTS_DIR") or (REPO_ROOT / "projects"))`. Projects root is relocatable by env var.
7. `.env` loader never overrides already-set environment variables. There is no per-channel credential mechanism. Shared global state exists in `~/.openmontage` and `remotion-composer/`.
8. Five Claude Code skills in `.claude/skills` have drifted from their `.agents/skills` copies (Claude Code loads the stale ones). `AGENT_GUIDE.md` says "no ad-hoc scripts, no exceptions" while manifests set `extensions.custom_scripts: true` and `skills/meta/capability-extension.md` allows them.
9. Preflight: 164 tools; Remotion, HyperFrames, FFmpeg available. Configured: TTS 4/19, image 5/31, video 3/35, music 3/8, SFX 0/1. No thumbnail tool, no YouTube uploader, no analytics tool, no long-form pipeline (only a skill doc), `auto_reframe` is face-tracking oriented (weak for animation).
10. A concurrent Claude session wrote the pilot's checkpoint_publish.json by hand during the audit: parallel sessions on one project are a real, observed situation.

## A2. Verified external facts (official Google docs, read 2026-12-01; summarized by Claude's research agent)
- YouTube Data API: since 2026-06-01 videos.insert has its own bucket (100 calls/day); other methods share 10,000 units/day (thumbnails.set 50, captions.insert 400, playlistItems.insert 50).
- Since 2026-11-02 uploads from unaudited API projects are no longer forced private; if privacyStatus is omitted the video can go public. The uploader must always set it explicitly.
- Developer policies: one API project per client; no uploads or visibility changes without the user's prior express consent (so the human gate is a compliance requirement); a clause restricts creating "derived data or metrics" from API data (applicability to analysing one's own channels is unclear).
- OAuth apps in "Testing" status get refresh tokens that expire after 7 days.
- YPP thresholds change on 2027-02-01 (1,000 subs + 8,000 watch hours, or 20M Shorts views in 90 days). Inauthentic-content policy explicitly targets templated mass-produced content and "readings of other materials".
- AI-disclosure label needed for realistic synthetic content; stylized cartoons generally not.

## B. Owner decisions
- GoodSeed is general audience, NOT made for kids (owner's choice to maximize reach). Packaging must therefore present it as all-ages family storytelling, not child-directed; this is an owner-accepted risk to record.
- The owner alone creates and approves everything (assets, packages, scenes, releases). No other approvers.
- Owner asks for a recommendation: one Google account for all channels, or one per channel.
- Plans must never use wall-clock/calendar estimates; only dependency order and logical steps.
- Owner is moving this working copy to their own GitHub fork, upstream kept as remote. Only GoodSeed is committed; other channels will be chosen later.
- Hard constraint on agent parallelism is a session concern; ignore.

## C. Claude's round-1 position (summary)
Hybrid studio layer in new directories in the fork: `studio/channels/<id>/{channel.yaml, bible.md, learnings.md, publish.yaml}`, a GLOBAL `studio/registry/{characters,environments,props,voices}/<id>/<semver>/package.yaml` with per-provider reference sets, `studio/episodes/<channel>/<episode>.yaml` episode manifests mapping long-form + derived shorts to project ids, `studio/schemas/`. Channel playbook in `styles/custom/<channel>.yaml`. Channel kit in `remotion-composer/src/channels/<id>/`. Binaries in a gitignored content-addressed store referenced as `media://sha256:<hash>`. Projects remain ordinary OpenMontage projects created with init_project(series=<channel>), with `artifacts/studio_lock.json` pinning versions. Package states draft -> candidate -> approved -> deprecated -> retired; approved immutable. Publishing: one GCP project, Desktop OAuth client, per-channel refresh token outside the repo (0600), private upload then publishAt, idempotency key, per-channel lock. Hooks to block .env/token access and media commits. No new pipelines at first.

## D. Topics

T1. Channel "release" object (your proposal) vs per-package versions pinned directly in channel.yaml defaults and in the episode lock (Claude). Claude's concern: for one operator, a release file duplicates what a git tag/commit of studio/channels/<id>/ already gives. Counter-proposal: channel.yaml carries `defaults:` pins for new episodes; "release" = git commit hash of the channel directory recorded in the lock. Which is simpler and still safe?

T2. Library scope: you propose per-channel libraries with explicit cross-channel grants; Claude proposed a global registry. Claude now leans to yours (per-channel), plus `studio/shared/` for genuinely channel-neutral items (fonts, generic SFX, LUTs) with no grants needed. Agree?

T3. Authority and secrets for a SOLO operator on one WSL host. You propose a separate OS principal / protected executor. Claude's counter: phase it. Phase 1: no uploader at all; export bundle + owner uploads manually in YouTube Studio. Phase 2: a publisher CLI that the owner runs themselves in a separate terminal (not callable by the agent; tool not registered in the agent's registry), tokens in the OS keyring (WSL `secret-tool`/libsecret or Windows Credential Manager via a helper), executing only a publish_plan whose digest matches an owner-signed approval receipt. For paid generation: provider API keys must be readable by the agent to generate, so the real hard cap is PREPAID credit balances / provider-side spending limits per provider, plus a studio paid-action ledger. A separate OS user in WSL is possible but adds friction. Is the phased approach acceptable, or is a separate principal necessary from day one? What exactly is the minimal safe boundary?

T4. Cost governance given fact A1. Options: (a) wire CostTracker into tools upstream-style (large change), (b) a studio "paid action ledger" sidecar per project (append-only JSONL, one line per paid call with operation id, provider, model, estimate, actual, job id, status incl. outcome_unknown) written by a small wrapper the agent must use, plus monthly roll-up report, (c) rely only on provider prepaid balances and invoices. Claude proposes (b)+(c) now and an upstream PR for atomic CostTracker writes later. Challenge this.

T5. Rough-cut gate and stage gates. The stock animation pipeline auto-proceeds through edit and compose. Options: (a) add a studio pipeline manifest (copy of animation with edit gated) under pipeline_defs/studio-animation.yaml reusing the stock director skills, (b) keep stock pipeline and add a studio "approval receipt" sidecar required before final render, enforced by the studio skill only, (c) upstream PR adding configurable gates. Which?

T6. Pipeline for GoodSeed: `animation` (what the pilot used) vs `character-animation` (whose rig_plan stage is SVG-rig oriented and would not fit a Three.js toon kit). Claude proposes `animation` + atelier composition mode + a GoodSeed kit, with the character package pinned via the lock. Agree?

T7. Episode manifest location: Claude had `studio/episodes/<channel>/<episode>.yaml` (committed, links long-form + shorts + publish refs) plus per-project lock. You put everything in `projects/<id>/studio/`. Problem: projects/ is gitignored and huge; an index of episodes, their lineage and video IDs is small and valuable. Proposal: committed lightweight episode index per channel (ids, status, parent/child, lock digest, video ids) + per-project detailed lock/lineage/approvals in projects/<id>/studio/. Does this create two sources of truth? If so, which wins and how is it validated?

T8. Google account layout: Claude's draft recommendation: one owner Google account hardened with passkeys/security key and 2SV, each channel a separate Brand Account channel; a second backup owner account added as Owner on each channel; per-channel OAuth tokens (the consent flow selects the brand-account channel, and the token acts only as that channel - NEEDS VERIFICATION). Alternative: one Google account per channel (better blast-radius isolation, more login overhead, 2FA devices multiply). What do you recommend for a solo operator with 1 now and up to ~10 later?

T9. Media store: outside the checkout (`~/studio-media/sha256/...`, path from env) and projects relocated via OPENMONTAGE_PROJECTS_DIR to e.g. `~/studio-projects/` vs keeping both ignored inside the repo. Backup target and retention rules for a 1.1 GB/Short footprint.

T10. Anything in Claude's position you consider wrong, missing, or overbuilt, beyond T1-T9. Also list which of your own round-1 proposals you would now DROP as overbuilt for this owner.

Keep the answer focused: per topic, verdict + final proposal + failure modes + validation method. Mark NEEDS VERIFICATION where you depend on unverified facts.
