# PROPOSAL BUNDLE

=================== FILE: 00-executive-summary.md ===================
# 00. Executive summary: AI-assisted multi-channel YouTube animation studio on OpenMontage

Status: research and design complete, pending owner approval. Nothing has been implemented. Prepared 2026-12-01/02.
Method: 8 research workstreams (docs 01-10), consolidated by Claude as lead architect, co-designed and challenged by ChatGPT (`gpt-6.2-astra`) as independent reviewer over three discussion rounds plus a final critical review (`_consult/`). Agreed decisions and open owner decisions: `_consult/agreement-ledger.md`. All plans are ordered by dependency; no calendar or wall-clock estimates are used.

## The answer in one paragraph
Build a thin **studio layer inside your fork** of OpenMontage: each channel is a versioned **channel pack** (config, bible, style playbook, executable animation kit, and a channel-local library of approved characters, environments, voices and elements). Episodes stay ordinary OpenMontage projects that **pin exact versions** of everything they use. Large media lives outside Git in a content-addressed store. Paid generation passes through one **spend guard** with a journal, and prepaid provider balances cap it hard. Publishing starts as a **manual upload** in YouTube Studio, and the agent never gets YouTube credentials. Prove it on **GoodSeed episode 2** before adding any other channel.

## Answers to the 12 questions

1. **Best architecture.** Hybrid "channel packs + shared workflow families" (option C), weighted score 4.45/5 vs separate studio repo 4.30, config-only 3.55, pipeline-per-channel 3.10 (doc 11 s.5, doc 07). It reuses all OpenMontage stages and governance while allowing each channel its own executable visual identity.

2. **Reuse from OpenMontage.** Pipelines and stage directors, gated atomic checkpoints, decision_log, asset_manifest provenance fields, Backlot (with `series` grouping and relocatable projects root), style playbooks in `styles/custom/`, the tool registry and selectors, the **atelier** Remotion render path (no shared Root.tsx edits), ElevenLabs TTS with word timestamps, audio_mixer, subtitle_gen, export_bundle, character_design schema, Kling elements client, clip_embedder, visual_qa (doc 06).

3. **Add or modify.**
   - Add (new files): `studio/` (channel packs, libraries, schemas, `python -m studio` validation/lock/media/catalog/report commands), `pipeline_defs/studio-animation.yaml` (rough-cut gate), channel kits under `remotion-composer/src/channels/<id>/`, `styles/custom/<id>.yaml`, studio skills and read-only reviewer subagents.
   - Modify (three small, generic, upstreamable patches): clean per-attempt atelier staging (fixes a real stale-file and slug-collision bug); per-project locking for decision_log plus checkpoint predecessor check (two sessions already collided on the pilot); an optional spend-guard seam at the `BaseTool.execute` boundary.
   - Fix first: commit the untracked GoodSeed kit and style pack, make the pilot's decision_log schema-valid, resolve the stale `.claude/skills` copies.

4. **Claude Code skills to install.** None in phase 1. Instead remove noise: about 160 skills overflow the listing budget, so OpenMontage skill descriptions are being silently dropped. Disable the `engineering` plugin and `clangd-lsp`, keep one copy of the Matt Pocock skills, switch off the stale `.claude/skills` Layer-3 copies via `skillOverrides`, disconnect Gmail for this project. Do not install any YouTube MCP server (doc 08).

5. **Custom skills to create.** `studio-intake` (owner-invoked; loads one channel's context and opens the episode), `studio-library` (drafts candidate packages, never promotes), `studio-release` (release package, export bundle, record video id), `studio-learn` (owner-exported metrics to a dated brief). Subagents: script/editorial, continuity, compliance reviewers with Read/Grep/Glob only (doc 08 s.3, doc 11 s.8).

6. **MCP and APIs worth connecting.** Keep playwright and chrome-devtools (Windows Chrome) for review pages. APIs, in priority order: enable billing on the existing Google key (Gemini Omni video, Nano Banana images, Lyria music have no free tier); add fal (or Runway Dev) for hero video clips; ElevenLabs stays for narration. YouTube Data/Analytics APIs only later, through an owner-run program outside the agent's reach (docs 04, 10).

7. **Organizing channels, characters, assets, episodes.** `studio/channels/<id>/` holds permanent identity; `library/<kind>/<name>/<version>/package.yaml` holds approved, immutable versions (`candidate -> approved -> deprecated`, revocation blocks use); episodes are projects in `~/studio-data/projects/<channel>-<slug>` with `studio/episode.lock.json`; derived Shorts are their own projects with `lineage.json`; a generated catalog per channel lists episodes and video ids (specs in `research/specs/`).

8. **Consistent cinematic animation.** Consistency is an acceptance test, not a prompt. GoodSeed keeps its code-driven kit (characters cannot drift). Generative routes use per-model reference bindings approved per shot type (portrait vs full-body motion), canaried against a golden set before batches, with the deterministic kit as fallback and silent provider fallback forbidden. Visual regression on golden frames guards the kit (docs 05, 11).

9. **Automation without generic mass-produced content.** Automate the plumbing (locks, provenance, validation, QA checks, exports), not the creative decisions. Hard owner gates at concept, script, keyframes + cost, assets, rough cut and release; an originality statement per release; fewer, differentiated options; cadence follows quality. YouTube's inauthentic-content policy explicitly targets templated mass-produced AI content and "readings of other materials" (docs 01, 03).

10. **Safe publishing and compliance.** Manual upload first, in a separate Chrome profile without remote debugging. Always private first, then owner review, then schedule/public. Per-release audience assessment (GoodSeed is general audience by owner decision, packaged as all-ages family storytelling), AI-disclosure only for realistic synthetic content, rights record for every asset. Later automation must explicitly set `privacyStatus` (since 2026-11-02 unaudited API uploads are no longer forced private), and needs owner consent for every upload and visibility change, as Google's developer policy requires (docs 03, 10; checklist in 03).

11. **What each video costs** (doc 09, retries included, prices checked 2026-12-01):

| Approach | 60 s Short | 5-min | 10-min |
|---|---|---|---|
| Code-driven (GoodSeed style) | ~$1.1 | ~$5.5 | ~$11 |
| Hybrid (stills + parallax + ~10% AI clips) | ~$5 | ~$22 | ~$41 |
| Fully generated (MiniMax H3 768p) | ~$18 | ~$86 | ~$171 |

Thumbnail: cents (composed frame + title treatment). With one channel, money is not the constraint; owner review capacity is. With three channels, $200/month supports roughly 28 Shorts + 7 long-form episodes on the code-driven/hybrid mix. No ad revenue before YPP, which from 2027-02-01 needs 1,000 subscribers + 8,000 watch hours (or 20M Shorts views in 90 days).

12. **What first.** M0 owner decisions and account hygiene, then M1 rescue the GoodSeed pilot and move it to your fork with a restore test, then M2 repo hygiene and M3 the three core patches, then M4 the studio skeleton with a fixture channel, M5 the GoodSeed pack and kit extraction, M6 the rough-cut gate and Claude Code layer, M7 spend governance, and M8 a second GoodSeed long-form episode (aim for at least 8 minutes for mid-roll and watch hours) plus a derived Short, released manually. Channel N comes only after your niche analysis (doc 01 gives a scored framework: space/astronomy, science "what if", mythology/folklore ranked above horror) (doc 13).

## Decisions only the owner can make
- H1: accept that the agent can read provider API keys, with exposure capped by prepaid balances and auto-recharge off, until an isolated dispatcher exists.
- H3: whether to use a hardware security key for signed approvals (optional).
- Backup device and off-host provider (recommended: restic snapshots + `rclone copy --immutable`).
- Which niches become channels 2..N, and their names (name/handle availability was deliberately not searched).
- The country the studio legally operates from: some open-weight video model licenses exclude the EU, UK, US and South Korea (doc 04).

## Document map
01 market, 02 competitors, 03 compliance + checklist, 04 AI tech + provider comparison, 05 consistency, 06 OpenMontage audit, 07 architecture comparison + OSS survey, 08 Claude Code layer, 09 economics + `models/cost-model.yaml`, 10 publishing/analytics design, 11 recommended architecture (decision records), 12 risk register, 13 roadmap, `specs/` (channel config, library package, character package, episode lock/lineage/catalog, spend journal), `sources.md`, `_consult/` (ChatGPT exchange, usage and cost log, agreement ledger).

=================== FILE: 11-recommended-architecture.md ===================
# 11. Recommended architecture: the OpenMontage multi-channel studio

Status: PROPOSAL for owner approval. Nothing here is implemented. Date: 2026-12-01.
Review: co-designed by Claude (lead, with repository access) and ChatGPT `gpt-6.2-astra` as independent reviewer over three discussion rounds; see `research/_consult/agreement-ledger.md` for which decisions are AGREED and which are NEEDS_HUMAN_REVIEW, and `research/_consult/out/` for the full exchange.
Notation: **[EXISTS]** = verified in the current repository (path:line); **[NEW]** = proposed addition; **[PATCH]** = proposed small edit to an upstream file; **[OWNER]** = owner decision.
No time estimates are used anywhere in this blueprint; order is expressed by dependencies only.

---

## 1. Repository analysis and current architecture overview

Full audit: `research/06-openmontage-capability-audit.md`. Summary of what matters for a studio:

```mermaid
flowchart LR
  A[Agent: Claude Code] -->|reads| M[pipeline_defs/*.yaml]
  A -->|reads| S[skills/pipelines/*/stage-director.md + skills/meta]
  A -->|calls| T[tools/* BaseTool via tool_registry]
  T -->|auto-wrapped execute| E[projects/id/events.jsonl]
  A -->|writes| C[projects/id/checkpoint_stage.json - atomic, gated]
  A -->|writes| D[decision_log.json / asset_manifest / edit_decisions ...]
  C --> B[Backlot board - reads disk only]
  D --> B
  T --> R[video_compose: Remotion / HyperFrames / FFmpeg / atelier]
```

Verified facts the design depends on:

| Fact | Evidence |
|---|---|
| Agent-first: no Python orchestrator; Python = tools + persistence | PROJECT_CONTEXT.md, AGENT_GUIDE.md |
| Gated checkpoints, atomic writes, history archive | lib/checkpoint.py:578-585 [EXISTS] |
| `init_project(..., style_playbook=None, series=None)`; `series` only groups projects in Backlot | lib/checkpoint.py:211-266, backlot/state.py:673-683 [EXISTS] |
| Projects root relocatable via `OPENMONTAGE_PROJECTS_DIR`; Backlot follows it | lib/paths.py:17, backlot/state.py:17 [EXISTS] |
| Artifact schemas strict (`additionalProperties: false`); `decision_log.category` closed enum | schemas/artifacts/*.schema.json [EXISTS] |
| Every `BaseTool.execute` auto-wrapped (cache + event instrumentation with `cost_usd`) | tools/base_tool.py:155-247, 414-421 [EXISTS] |
| `CostTracker` exists but no production code path uses it; non-atomic save | tools/cost_tracker.py:490-503; audit 06 [EXISTS, unused] |
| `decision_log.json` / `cost_log.json` writes unlocked, non-atomic | audit 06 [EXISTS] |
| Atelier render: hand-authored Remotion entry, staged by copy into `remotion-composer/projects/<slug>/`, slug from `projects/<slug>` path segment, mtime-skip copy | tools/video/video_compose.py:980-1237 [EXISTS] |
| Registry discovers everything under `tools/` | tools/tool_registry.py:119-128 [EXISTS] |
| Custom playbooks in `styles/custom/*.yaml` validated by playbook schema | styles/playbook_loader.py:20-83 [EXISTS] |
| No YouTube uploader, analytics, thumbnail tool, long-form pipeline | audit 06 |
| GoodSeed pilot: kit untracked in `remotion-composer/src/roadhome2/`, style pack in gitignored project, ad-hoc paid scripts, decision_log fails schema, spend unknown | audit 06, 05 |

What already solves part of the problem (REUSE): pipelines + director skills, checkpoint gates, decision_log, asset_manifest provenance fields (prompt, seed, model, provider, license, cost), Backlot with `series`, style playbooks, tool registry and selectors, atelier render path, `elevenlabs_tts` with word timestamps, audio_mixer, subtitle_gen, export_bundle, character_design schema, Kling elements client, clip_embedder, visual_qa.

What is missing (ADD): a channel concept, cross-episode libraries, episode pinning, binary store, spend authority, rough-cut gate, catalog of episodes/video ids, publishing (later), analytics (later).

What is broken or drifting (FIX FIRST): untracked pilot code and style pack, decision_log validity, `.claude/skills` drift from `.agents/skills`, ad-hoc-script policy contradiction, atelier stale staging, unlocked log writes.

---

## 2. Requirements

### Functional
- F1 Add a channel by adding data (+ optional kit and channel notes); no framework edits (test: fixture channel).
- F2 Each channel has a bible, a style playbook, pinned defaults, and a channel-local library of characters, environments, props, voices, music/SFX, recurring elements.
- F3 Episodes pin exact versions of everything they use; later library changes never alter an in-flight or published episode.
- F4 Shorts derived from long-form record parentage (parent project, master digest, source ranges) and have their own approval and publication record.
- F5 Every generated asset has provenance (tool, provider, model, prompt or prompt ref, seed if supported, inputs, cost, license).
- F6 Human approval gates: concept, script, design/keyframes + cost, assets, rough cut, release.
- F7 Paid generation is journaled with reservation before dispatch, and blocked when unbounded.
- F8 Export a publish bundle per release; record the video id after the owner uploads. (Automated upload is a later, gated capability.)
- F9 Catalog of episodes per channel (ids, parent/child, lock digest, video ids) available without the large workspaces.
- F10 Reports: spend per channel/episode/period, waiting-on-owner items, unknown-outcome operations, storage growth.

### Non-functional
- N1 Visual consistency is an acceptance criterion, not a prompt feature: shots are accepted against approved references.
- N2 Reproducibility: from a clean checkout + media backup, a published episode can be re-assembled without a paid reroll.
- N3 Minimal upstream diff; new files preferred; each upstream edit small, generic, upstreamable.
- N4 Large media never in Git.
- N5 Windows 11 + WSL2; data on the WSL Linux filesystem.
- N6 The agent can never publish, change visibility, delete videos, enroll accounts, raise spend ceilings, or approve library packages on its own.
- N7 Context economy: a session loads only the selected channel's context.
- N8 Scales to ~10 channels on one host and one operator; revisit on a second writer host.

---

## 3. Architecture and component responsibilities

```mermaid
flowchart TB
  subgraph Repo[Owner fork of OpenMontage - git]
    OM[OpenMontage core: tools, pipelines, skills, schemas, Backlot]
    ST[studio/ : channels, libraries, schemas, python -m studio]
    KIT[remotion-composer/src/channels/id/ : channel kits]
    PB[styles/custom/id.yaml : channel playbooks]
    PM[pipeline_defs/studio-*.yaml : gated variants]
    CS[.claude/skills/studio-* and .claude/agents/*]
  end
  subgraph Data[~/studio-data - outside git]
    PR[projects/ - OPENMONTAGE_PROJECTS_DIR]
    MD[media/sha256/..]
    OPS[ops/journal.sqlite]
    AN[analytics/]
  end
  subgraph Owner[Owner-controlled, not agent-accessible]
    YT[YouTube Studio in owner browser]
    PP[Provider dashboards: prepaid balances]
    KEY[optional hardware signing key]
  end
  CS --> ST
  ST -->|lock resolve, media materialize| PR
  OM -->|BaseTool guard seam| OPS
  PR -->|export bundle| YT
```

| Component | Responsibility | Not responsible for |
|---|---|---|
| OpenMontage core [EXISTS] | Stages, director skills, tools, checkpoints, artifacts, rendering, Backlot | Channel identity, cross-episode libraries, spend authority |
| `studio/channels/<id>/` [NEW] | Permanent channel identity: channel.yaml, bible, notes for directors, library, generated catalog | Episode artifacts, secrets |
| `studio/shared/library/` [NEW] | Items cleared for studio-wide use (fonts, generic SFX, LUTs) with rights records | Distinctive cast, settings, voices |
| `python -m studio` [NEW] | Bounded operations: validate, lock resolve/verify, media put/verify/materialize, catalog build/check, reports | Choosing stages, calling providers, approving, settling charges |
| Spend guard + journal [NEW + PATCH] | Reserve before billable dispatch, record outcome, veto unbounded calls | Being a hard cap while keys are agent-readable (it is ADVISORY) |
| `pipeline_defs/studio-animation.yaml` [NEW] | `animation` stages with `edit` gated and a playable rough cut | New director logic (reuses stock directors) |
| Channel kit [NEW, extracted from pilot] | Executable visual identity: cast, world, shader, camera and transition primitives | Episode story, dialogue, timing |
| Claude Code layer [NEW] | Studio skills that load one channel's context; read-only reviewer subagents; ergonomic hooks | Security boundaries |
| Owner domain [OWNER] | Uploads, visibility, account enrollment, provider balances, package approval | |

---

## 4. Repository and directory structure

```text
OpenMontage/ (owner fork; upstream kept as remote)
  studio/                                  [NEW, committed, text + small refs only]
    README.md
    schemas/                               channel, package, episode_lock, lineage, catalog_entry, approval
    studio/                                python package: python -m studio ...
    tests/                                 offline contract + fixture tests (fixture channel "zz-fixture")
    shared/library/<kind>/<id>/<version>/package.yaml
    channels/
      goodseed/
        channel.yaml                       identity, formats, workflows, default pins, QA checks, target alias
        bible.md                           editorial promise, audience, tone, boundaries
        director-notes.md                  channel rules injected into stage work (from style_pack.md)
        learnings.md                       owner-approved analytics learnings
        library/{characters,environments,props,voices,music,elements}/<id>/<version>/package.yaml
        prompts/<template-id>/<version>.md (only if generative routes are used)
        catalog/<project-id>.json          GENERATED, never hand-edited
  styles/custom/goodseed.yaml              [NEW] channel playbook (existing schema)
  pipeline_defs/studio-animation.yaml      [NEW] gated variant of animation
  remotion-composer/src/channels/goodseed/ [NEW] kit extracted from src/roadhome2
  .claude/skills/studio-*/SKILL.md         [NEW] thin entry points
  .claude/agents/*.md                      [NEW] read-only reviewers
  tools/base_tool.py                       [PATCH] optional spend-guard seam
  tools/video/video_compose.py             [PATCH] clean per-attempt atelier staging
  lib/checkpoint.py / decision log writer  [PATCH] per-project lock + predecessor check

~/studio-data/                             [NEW, outside git, backed up]
  projects/<project-id>/                   OPENMONTAGE_PROJECTS_DIR (absolute path)
    project.json, checkpoint_*.json, artifacts/, assets/, renders/   [EXISTS layout]
    studio/episode.lock.json               [NEW] pins; revisions archived
    studio/lineage.json                    [NEW] parent/derivation edges
    studio/editorial_decisions.json        [NEW] decisions outside the decision_log enum
    studio/approvals/                      [NEW] receipts (preview digest, scope)
  media/sha256/<ab>/<digest>.<ext>         content-addressed, immutable
  ops/journal.sqlite                       paid-operation journal (stdlib sqlite3)
  analytics/<channel>/                     owner-exported or collected metrics (later)
```

Why a `projects` path segment: atelier staging derives the slug from the directory after a literal `projects` segment (video_compose.py:1193-1200); `~/studio-data/projects/<id>` keeps slug = project id.

---

## 5. Channel configuration and isolation strategy

Spec and full example: `research/specs/channel-config-spec.md`.

- Channel identity = `channel.yaml.id` (stable, path-safe, namespaced in library ids). It is never inferred from project-name prefix, `series`, narrator, or YouTube login. `series` is still set to the channel id for Backlot grouping only.
- `channel.yaml` holds: identity, language, audience designation, formats with allowed workflows, default pins for NEW episodes, QA check names, generation routes allowed (with provider bindings required), budget envelope per format, publish target alias (no secrets).
- Isolation rules (validator-enforced): an episode lock may reference only its own channel library or `studio/shared`; a cross-channel reference needs an explicit owner clearance record and points to the original package (no copies); credentials are per channel handle and verified against expected YouTube channel id before any mutation (later phase).
- Adding channel N: create `studio/channels/<id>/` (+ optional kit + playbook). The fixture channel test proves no core edit is required.

Decision record DR-1: Hybrid studio layer in the fork (D1)
- Alternatives: A config-only shared pipeline; B pipeline per channel; D separate studio repo consuming OpenMontage.
- Pros: reuses all stages and governance; allows executable channel kits; additions are new files. Cons: a few small upstream patches.
- Why: the decisive test "can episode two reuse the approved world and cast without copying episode one or teaching YAML how to draw" passes only for C/D; D adds release engineering (atelier entries must live inside the composer tree; manifests use repo-relative paths) with no present benefit.
- Failure modes: core edits creep in per channel; mitigated by the fixture-channel test and an upstream-diff allowlist.
- Validation: fixture channel resolves, validates and renders a placeholder shot with zero core edits; stock smoke pipeline still passes.

Scoring (weights from the brief; 1-5). Three independent scorings: ChatGPT round 1, Claude (doc 11 draft, identical to ChatGPT's after discussion), and the doc-07 evidence audit. Reconciled final = doc-07 audit (accepted by the lead: C's real scaling limits are owner review capacity and storage, so Scalability 4 for both C and D; D's packaging does not reduce output quality or generation cost).

| | Consistency 20 | Quality 15 | Maintain. 15 | Automation 15 | Cost 15 | Scale 10 | Reprod. 10 | Draft | Final |
|---|---|---|---|---|---|---|---|---|---|
| A config-only | 3 | 3 | 4 | 4 | 4 | 4 | 3 | 3.70 | 3.55 |
| B per-channel pipelines | 4 | 4 | 2 | 3 | 3 | 2 | 3 | 3.25 | 3.10 |
| C hybrid (chosen) | 5 | 5 | 4 | 4 | 4 | 4 | 5 | 4.55 | 4.45 |
| D separate studio repo | 5 | 5 | 3 | 4 | 4 | 4 | 5 | 4.10 | 4.30 |

Cell values are the reconciled final scores; "Draft" is the earlier weighted total for comparison. C leads D by 0.15. D's rejection rests on one verified constraint (atelier entries must resolve `node_modules` inside `remotion-composer/`, video_compose.py:995-1003) and on release-engineering overhead with no present benefit. Revisit D if a second operator or team joins. C's reproducibility score of 5 applies to the design; the pilot as it exists today would score 2 until M1's restore test passes.

---

## 6. Asset and character registry design (the "library")

Spec: `research/specs/library-package-spec.md` (generic, all kinds) and `research/specs/character-package-spec.md` (character details; its lifecycle section is superseded by D4 below).

- One package format for all kinds: `<channel>:<kind>:<id>@<version>`; directory `library/<kind>/<id>/<version>/package.yaml`.
- Contents: identity, kind-specific design (character: turnaround, expressions, palette hex, proportions, wardrobe variants, forbidden changes; environment: layout, scale, lighting states, cameras, landmarks; voice: provider, voice id, model, settings, pronunciation, audition sample, consent/license), canonical media by digest, rights, provider bindings, QA thresholds, approval record.
- Mapping to existing schema: a character package's `design` block maps 1:1 to `character_design.characters[]` fields (id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints). The per-project `character_design` artifact remains the project's selected/adapted cast; `asset_manifest` remains the project's takes. Neither is the library.
- Provider bindings: per model family, the exact reference files by digest, transforms, prompt adapter version, provider subject ids (e.g. Kling elements are account-bound), calibration shots, the shot domains they were approved for (portrait vs full-body motion), and model version as reported. The canonical art is the authority; bindings are replaceable. A new model must pass a canary against the golden set before paid sequence production; failing routes are ineligible, and the deterministic kit is the fallback. Silent selector fallback is forbidden for pinned identities.
- Lifecycle (D4): `candidate -> approved -> deprecated`; rejected = review outcome; revoked = blocking event that stops new generation and release even for old pins. Approved contents immutable; a change is a new version. Only the owner promotes [OWNER]. Optional hardware-key-signed approval commits (D16, NEEDS_HUMAN_REVIEW H3).
- Promotion path: project art enters the library only by explicit promotion (agent drafts a candidate package with digests and contact sheet; owner approves).
- Binaries: `media://sha256:<digest>` resolves into `~/studio-data/media/`; `python -m studio media materialize` copies verified bytes into the project-relative `assets/...` paths that OpenMontage tools expect. Small reference images (< ~1 MB) may also be committed for review convenience; the digest remains authoritative.

Decision record DR-2: files + JSON Schema, no asset database (D3, D6)
- Alternatives: SQLite/Postgres asset DB; DAM (Kitsu/AYON); global registry.
- Pros: diffable, reviewable, backed up with git, no service. Cons: no rich query; mitigated by generated indexes.
- Failure modes: dangling refs, duplicate ids, digest mismatch. Validation: `python -m studio validate` checks id uniqueness, schema, digests, references, channel scope, rights expiry; index rebuild from clean checkout is deterministic.

---

## 7. Pipeline and artifact lifecycle

```mermaid
flowchart LR
  I[Intake: studio-intake skill] --> R[research]
  R --> P[proposal - GATE]
  P -->|write episode.lock r1| S[script - GATE]
  S --> SP[scene_plan - GATE: keyframes + itemized cost]
  SP --> A[assets - GATE: per-scene filmstrip]
  A --> E[edit - GATE in studio-animation: playable rough cut]
  E --> C[compose - final render, QA]
  C --> REL[publish - GATE: release package]
  REL --> X[export bundle -> owner uploads -> record video id]
  X --> L[learn: metrics snapshot -> learnings proposal]
```

- Intake (studio-intake skill): owner picks channel + format; resolves channel defaults; `init_project(project_id, title, pipeline_type, style_playbook=<channel playbook>, series=<channel id>)` [EXISTS]; writes nothing pinned yet; provenance records which pins research/paid tests used.
- Proposal approval -> `studio/episode.lock.json` revision 1 (repo commit, channel.yaml digest, playbook, kit commit, workflow manifest digest, package versions, bindings, budget envelope). Unresolved casting/design is marked unresolved and blocks dependent production; never silently filled from latest defaults (D5).
- Re-pin = new lock revision with `previous_lock_digest`, changed bindings, reason, approval ref, affected stages; approvals that depended on changed inputs are invalidated.
- Edit gate (D8): the edit stage produces a playable preview render (atelier, `scale: 0.5`) and records preview digest + input digests; compose proceeds only on that approved input set.
- Derivative Short (F4): new project, own lock, `lineage.json` with parent project id, parent master digest, source time ranges, scene/asset ids; reuse approved footage/VO; reframe from authored cameras/layouts (not face-tracking `auto_reframe`); new hook/payoff if needed; own approval, video id, analytics.
- Release package: master digest, thumbnail, title, description, tags, audience designation, AI-disclosure choice, rights list, target channel alias, requested visibility/schedule. Owner uploads manually (phase 1) and the agent records the confirmed video id in `publish_log` [EXISTS schema] and the catalog entry is regenerated.

Decision record DR-3: rough-cut gate via a studio manifest variant (D8)
- Alternatives: skill-only receipt (easy to skip); upstream configurable gates (not a prerequisite).
- Failure modes: drift from stock `animation.yaml`. Validation: contract test diffs the variant against the stock manifest and fails on unexpected differences; hand-written `checkpoint_edit.json` without preview digest does not qualify a release package.

Decision record DR-4: GoodSeed on `animation` + atelier + channel kit (D7)
- Alternatives: `character-animation` (its rig_plan stage is SVG-rig oriented and does not fit a Three.js toon kit); templated Remotion scenes (rejected look).
- Validation: golden-frame and motion comparison of pilot shots re-rendered through the extracted kit; a new scene with the same cast renders without importing pilot story code.

---

## 8. Skills and agent organization

Detailed audit and inventory: `research/08-claude-code-skills-and-agents.md`.

| Item | Scope | Purpose |
|---|---|---|
| `studio-intake` skill | project, owner-invoked (`disable-model-invocation: true`) | Load the channel index, then the selected channel's channel.yaml, bible excerpt, director-notes and pins; create project; present missing approvals. "Loads only one channel" is a context-economy rule, not isolation: the validator's channel-scope check (D3) is the control. Re-invoke after context compaction |
| `studio-library` skill | project | Draft candidate packages, contact sheets, impact diffs; never promote (promotion is an owner record, D4/D16) |
| `studio-release` skill | project, owner-invoked | Build the release package and export bundle; record video id after owner upload |
| `studio-learn` skill | project, owner-invoked | Turn owner-exported metrics into a dated brief and proposed learnings (owner approves) |
| Channel director notes | data, loaded by intake | Channel rules (e.g. GoodSeed integrity rules) applied inside stock stage directors; keep short (only the first part of a skill survives compaction) |
| Subagents: script/editorial reviewer, continuity reviewer, compliance reviewer | `.claude/agents/`, tool allowlist `Read, Grep, Glob` (+ `WebFetch` for compliance); no `memory` field (it enables writes), no `Skill`, no `Agent` | Return findings by artifact/shot id; never write approvals; max-2-rounds is an instruction tracked by the main session, not a mechanism |
| Hooks | project settings + a git `pre-commit` twin | Ergonomics only: block staging media/large files (Claude PreToolUse on git commands is best-effort; owner commits need the git hook), secret-pattern scan on Write/Edit, schema lint on studio files (PostToolUse feeds errors back; it cannot undo). Stale-lock warning lives in `studio-intake`, not a SessionStart hook. Not a security boundary (sessions run in bypass mode with no deny rules, doc 08 s.2.6) |
| Context layering | `CLAUDE.local.md` (gitignored, short pointer), path-scoped `.claude/rules/studio.md` | No `@imports` of channel bibles (imports load every session); one channel per session; move GoodSeed-specific auto-memory into `studio/channels/goodseed/director-notes.md` once it exists |

Prerequisite (D20): the five drifted `.claude/skills` copies are stale in every case (`.agents/skills` is newer, doc 08 s.2.2). Recommended (doc 08 option C, local settings only, zero upstream diff): set `skillOverrides` to off/name-only for the `.claude/skills` Layer-3 copies and rely on AGENT_GUIDE Rule Zero step 5 (read `.agents/skills/<x>/SKILL.md` by path); add a drift contract test; offer the INDEX.md/symlink correction upstream. Also reduce listing overflow (about 160 skills exceed the listing budget, so OpenMontage skill descriptions are being dropped): disable the `engineering` plugin and `clangd-lsp`, keep one copy of the Matt Pocock skills, disconnect the Gmail connector for this project. Align the ad-hoc-script policy before adding studio skills.

---

## 9. Data schemas and validation strategy

New schemas under `studio/schemas/` (draft 2020-12, `additionalProperties: false`): `channel`, `library_package`, `episode_lock`, `lineage`, `catalog_entry`, `approval_record`, `editorial_decisions`. Specs: `research/specs/`.

- Stock artifacts keep stock schemas unmodified (no new fields, no enum extension). Studio facts live in sidecars and are joined by stable ids and digests; a disagreement between sidecar and artifact is a validation error, never resolved by mtime.
- `python -m studio validate [--channel X] [--project Y]`: schema, id uniqueness, digest checks against media store, scope/isolation rules, rights expiry and revocations, lock vs files, catalog regenerate-and-diff.
- Stock validators continue to run on stock artifacts (`lib/checkpoint.py`).

---

## 10. Error handling, recovery, concurrency and versioning

| Situation | Behavior |
|---|---|
| Two projects in parallel | Independent workspaces and immutable pins. Per-project write lock for decision_log/sidecars (read-modify-write + atomic replace) [PATCH]; checkpoint writes verify the expected predecessor digest [PATCH]. GPU/render slots limited separately. |
| Two sessions on one project (observed in audit) | Second writer waits or opens read-only; stale writer fails the predecessor check. |
| Stage crash | Outputs go to attempt-local paths, validated, then published; checkpoint written last; on resume verify referenced files/digests/approvals; quarantine partials. |
| Paid call: veto, timeout, crash | Guard reserves before dispatch (durable op id); on exception or death after possible submit -> `outcome_unknown`, hold retained, no auto-retry; reconcile via provider job id/history or owner. Intentional reroll = new operation. |
| Unknown price (`quote_required`) | Auto-dispatch only within an owner-approved bounded ceiling (model, count, duration, retries); else veto and offer owner-dispatched action. |
| Library update mid-episode | Pins hold; explicit re-pin creates lock revision and invalidates dependent approvals. Revocation blocks new use even of old pins. |
| Atelier render | Fresh attempt-specific staging dir, lock across copy/bundle/render, cleanup after [PATCH]. |
| Upload ambiguity (later phase) | Never blind retry; reconcile against the channel; explicit `privacyStatus: private`. |
| Versioning | Packages: immutable versions; channel defaults: git commits; episode: lock revisions; schemas: `schema_version` with migrations in `python -m studio migrate`; kits: git commit pinned in lock; stock manifest drift: contract test. |

Decision record DR-5: spend guard at the BaseTool boundary + SQLite journal (D11, D12)
- Alternatives: wire CostTracker (fixes a path nobody calls); JSONL per project (cannot reserve across projects atomically); invoices only (too late).
- Pros: one generic seam covers every registered tool; stock behavior unchanged when unset. Cons: an upstream file edit; bypassable while keys are agent-readable (labelled ADVISORY).
- Failure modes: double reservation (selector + provider), cache hits counted, swallowed failures. Mitigation: reserve only for directly billable invocations (explicit classification of enabled routes), guard placed inside cache-miss path and outside instrumentation suppression, unclassified paid routes blocked in guarded mode.
- Validation: veto -> zero provider requests; selector with two paid attempts -> two reservations; cache hit -> none; kill after submit -> hold, no resubmit; two projects race last funds -> one wins.

---

## 11. Testing and QA strategy

- Contract tests (offline, no keys): studio schemas, fixture channel, isolation, lock immutability, catalog determinism, manifest-variant drift, stock smoke pipeline unaffected.
- Failure tests: guard veto/kill/race; atelier stale-file and deleted-import cases; concurrent decision_log writes; restore of an episode at a different path without paid rerolls.
- Visual regression for GoodSeed: golden frames and short motion segments captured BEFORE kit extraction (seated limbs, occlusion, line weight, verse overlay, transitions); tolerant image diff + owner side-by-side; half-size preview and 2 fps contact-sheet audit before full renders (existing owner rule).
- Episode QA (automated, advisory): black/frozen frames, loudness and clipping, caption timing and safe areas for 9:16 and 16:9, duration, repeated shots, rights and credits complete, release package complete.
- Consistency QA for generated routes: embedding similarity against the golden set (existing `lib/clip_embedder.py`), plus owner review; scores are advisory.
- Originality gate per release: the owner states the episode-specific contribution (original script, staging, research); reviewed against recent releases (inauthentic-content policy, see 03).
- Observability: `python -m studio report` derived from files and the journal: waiting-on-owner items, unknown-outcome operations, reserved vs actual spend, cost per finished minute, reroll rate, storage growth, number of approval gates and candidate reviews per episode.

---

## 12. Cost and scalability

Details: `research/09-production-economics.md`, `research/models/cost-model.yaml`, `research/04-ai-animation-technology-review.md`.
- Default production approach is code-driven/hybrid; generated video is an accent (04 finds 25% AI-video runtime pushes long-form alone past USD 300/month).
- Budget envelope per format in channel.yaml; journal reservations count against the monthly envelope including subscriptions and holds.
- Scaling limits are owner review capacity, storage growth (~1.1 GB per pilot Short), API quotas (YouTube: 100 videos.insert/day; 10,000 units for other methods, see 10), and GPU render slots; not the number of manifests.
- Retention: keep approved masters, references, selected takes, locks, rights, approvals, costs, publish records; reclaim rejected candidates and caches only after owner acceptance and verified backup; never purge anything reachable from a retained lock, derivative or unresolved operation.

---

## 13. Security

- Phase 1 has no YouTube credentials on the host: owner uploads via YouTube Studio in a browser profile the agent does not operate. Note: the owner's global instruction routes agent browser automation to Windows Chrome on CDP port 9222; YouTube Studio must be used in a SEPARATE Chrome profile/instance that is not started with remote debugging.
- Google accounts (D15): one hardened operating account (passkeys/security key, 2SV), one Brand Account channel per show, a separately hardened recovery owner kept out of routine and agent sessions; one GCP project later; each channel credential verified against the expected channel id before any mutation.
- Provider keys: in `.env` (gitignored), readable by the agent (owner-accepted risk H1, NEEDS_HUMAN_REVIEW); hard exposure bound = prepaid balances with auto-recharge OFF and enforced provider limits; journal advisory.
- Any later publisher/analytics collector: outside `tools/`, owner-controlled install, credentials unavailable to the agent, minimal scopes, explicit `privacyStatus`, no delete implementation, wrong-channel plans fail closed.
- Untrusted input: downloaded research, provider responses, subtitles, analytics text are data, never instructions.
- Hooks and gitignore are ergonomics, not boundaries; documented as such.

---

## 14. Alternatives considered and rejected

| Alternative | Reason rejected |
|---|---|
| Pipeline per channel (B) | Copies stage governance; ten drifting workflows; score 3.25 |
| Config-only shared pipeline (A) | Cannot carry executable identity (GoodSeed kit); score 3.70 |
| Separate studio repo + pinned OpenMontage (D) | Release engineering burden; atelier entries must live in composer tree; no present benefit; score 4.10 |
| Channel release BOM files | Duplicates git commit + lock pins |
| Global registry with grants | Over-built; per-channel + shared covers needs |
| Asset DB / DAM (Kitsu, AYON) | Service overhead for one operator; see 07 |
| Wiring CostTracker first | No production path calls it |
| Extending stock schemas/enums | Merge risk; strict schemas; sidecars instead |
| `character-animation` for GoodSeed | SVG rig_plan stage does not fit the Three.js toon kit |
| Building the YouTube uploader first | Compliance + security risk without production evidence; manual upload suffices for first releases |
| Launching provisional channels in parallel | No demand evidence; review capacity; fixture channel proves extensibility instead |

---

## 15. Risks

See `research/12-risk-register.md`.

## 16. Implementation plan

See `research/13-implementation-roadmap.md` (milestones by dependency; each independently verifiable).

## Owner decisions still open (NEEDS_HUMAN_REVIEW)

- H1 Accept agent-readable provider keys with prepaid-balance bounding until an isolated dispatcher exists.
- H3 Adopt a hardware security key for signed approvals (optional; otherwise approvals are recorded, not cryptographically bound, and privileged actions stay manual).
- Backup target for `~/studio-data`: recommended restic snapshots to a separate physical device plus `rclone copy --immutable` of the media store to an off-host bucket (doc 07); owner picks device and provider.
- Which niches become channels 2..N (owner's separate analysis; see 01/02 for inputs).

=================== FILE: specs/channel-config-spec.md ===================
# Spec: channel configuration (`studio/channels/<id>/channel.yaml`)

Status: PROPOSAL. Schema file to be created: `studio/schemas/channel.schema.json` (JSON Schema 2020-12, `additionalProperties: false`).
Principle: permanent channel identity lives here; episode artifacts never do. No secrets in this file.

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `schema_version` | string | yes | e.g. "1" |
| `id` | string `^[a-z][a-z0-9-]{1,31}$` | yes | Stable, never reused. Used in library ids `<id>:<kind>:<name>@<ver>` and as Backlot `series` |
| `display_name` | string | yes | Public channel name |
| `status` | enum `active`, `pilot`, `paused`, `retired` | yes | |
| `language` | BCP-47 | yes | |
| `audience` | object | yes | `designation: general\|made_for_kids` [OWNER]; `description`; `per_release_check: true` (always true; validator enforces) |
| `ai_disclosure_default` | enum `none_stylized`, `required_realistic`, `per_release` | yes | See doc 03 |
| `playbook` | string | yes | Name resolvable by `styles/playbook_loader.load_playbook` (existing) |
| `kit` | object | no | `path` (under `remotion-composer/src/channels/<id>/`), `entry_template` |
| `docs` | object | yes | `bible: bible.md`, `director_notes: director-notes.md`, `learnings: learnings.md` |
| `formats` | map | yes | per format key (`short`, `long`): `aspect`, `max_seconds`, `workflows` (allowed pipeline names, e.g. `studio-animation`), `budget_envelope_usd`, `derivable_from` |
| `defaults` | object | yes | Pins for NEW episodes only: list of library refs (`goodseed:character:traveler@1`), `voices`, `music`, `elements` |
| `generation_routes` | list | yes | Allowed paid routes: `tool`, `provider`, `model`, `billing: direct\|delegating\|none`, `ceiling_usd_per_call`, `requires_binding: true\|false`. Routes not listed are ineligible for this channel |
| `qa` | object | yes | Named checks to run (`integrity_limbs`, `no_texture_clipping`, `caption_safe_area`, `loudness_-14lufs`, ...) and thresholds |
| `publish` | object | yes | `target_alias` (e.g. `yt-goodseed`), `expected_channel_id` (UC..., filled at enrollment), `default_category`, `playlists`, `default_visibility_on_upload: private` (constant) |
| `shared_clearances` | list | no | Cross-channel references the owner cleared: `ref`, `scope`, `approved_in` |

## Example (GoodSeed, values from the pilot's decision_log and style pack; illustrative, not yet approved)

```yaml
schema_version: "1"
id: goodseed
display_name: GoodSeed Stories
status: pilot
language: en
audience:
  designation: general          # owner decision 2026-12-01
  description: All-ages family storytelling; not child-directed packaging
  per_release_check: true
ai_disclosure_default: none_stylized
playbook: goodseed
kit:
  path: remotion-composer/src/channels/goodseed
  entry_template: remotion-composer/src/channels/goodseed/templates/episode-entry.tsx
docs:
  bible: bible.md
  director_notes: director-notes.md
  learnings: learnings.md
formats:
  short:
    aspect: "9:16"
    max_seconds: 60
    workflows: [studio-animation]
    budget_envelope_usd: 6.00
    derivable_from: [long]
  long:
    aspect: "16:9"
    max_seconds: 600
    workflows: [studio-animation]
    budget_envelope_usd: 25.00
defaults:
  library:
    - goodseed:character:traveler@1
    - goodseed:environment:estate@1
    - goodseed:element:verse-overlay@1
  voices: [goodseed:voice:narrator-jon@1]
generation_routes:
  - {tool: elevenlabs_tts, provider: elevenlabs, model: eleven_v3, billing: direct, ceiling_usd_per_call: 1.00, requires_binding: true}
  - {tool: music_gen, provider: elevenlabs, model: "<as reported by music_gen at binding time>", billing: direct, ceiling_usd_per_call: 1.00, requires_binding: false}
qa:
  checks: [integrity_no_texture_clipping, integrity_limb_anatomy, caption_safe_area, loudness, black_frozen_frames, duration]
  preview: {scale: 0.5, contact_sheet_fps: 2}
publish:
  target_alias: yt-goodseed
  expected_channel_id: null      # filled during manual enrollment
  default_category: "Film & Animation"
  playlists: []
  default_visibility_on_upload: private
```

Budget and ceiling numbers above are placeholders until doc 09 is approved.

## Validation rules
1. `id` unique across `studio/channels/`; directory name equals `id`.
2. Every `defaults` ref resolves to an `approved` package in this channel or `studio/shared`, or to a cleared cross-channel ref.
3. Every workflow exists in `pipeline_defs/`.
4. `playbook` loads and validates with the existing playbook loader.
5. `publish.default_visibility_on_upload` must be `private`.
6. No key matching secret patterns (`key`, `token`, `secret`, `password`) anywhere.

=================== FILE: specs/library-package-spec.md ===================
# Spec: library packages (asset, character, environment, prop, voice, music, element registry)

Status: PROPOSAL. Supersedes the lifecycle and layout sections of `character-package-spec.md` where they differ (agreed decisions D3, D4 in `_consult/agreement-ledger.md`). Character-specific design fields remain as defined in `character-package-spec.md`.

## Identity and layout
- Reference: `<channel>:<kind>:<name>@<version>`; `channel` is a channel id or `shared`.
- `kind` in: `character`, `environment`, `prop`, `voice`, `music`, `sfx`, `element` (titles, lower thirds, verse overlay, transitions), `font`, `lut`.
- Path: `studio/channels/<channel>/library/<kind>/<name>/<version>/package.yaml` or `studio/shared/library/<kind>/<name>/<version>/package.yaml`.
- `version`: positive integer. A new version for any change to approved content. (Semver adds little for art; "major" identity changes are flagged by `identity_change: true`.)

## package.yaml fields

| Field | Required | Notes |
|---|---|---|
| `schema_version` | yes | |
| `ref` | yes | Must equal the path-derived reference |
| `state` | yes | `candidate`, `approved`, `deprecated` |
| `identity_change` | yes | true if visibly different identity from previous version |
| `supersedes` | no | previous version ref |
| `summary` | yes | one paragraph |
| `design` | yes | kind-specific; for `character` it maps 1:1 to `character_design.characters[]` (id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints) plus `palette` (hex), `proportions`, `wardrobe_variants`, `forbidden_changes` |
| `media` | yes | list of `{role, ref: "media://sha256:<hex>", mime, bytes, width, height}`; roles e.g. `turnaround`, `expression_sheet`, `golden_frame`, `audition`, `master` |
| `kit_binding` | no | for code-driven identities: kit path + exported symbol + kit commit at approval |
| `provider_bindings` | no | list: `{provider, model, model_version_reported, tool, mode, reference_media: [refs], transforms, prompt_adapter: "<template>@<ver>", provider_subject_id, account_bound: bool, approved_domains: [portrait, full_body_static, full_body_motion, seated, prop_interaction], calibration_media: [refs]}` |
| `voice` | kind=voice | `provider, voice_id, model, settings, pronunciation_lexicon, consent_and_license` |
| `rights` | yes | `source` (generated/owned/licensed/CC0), `license`, `license_url_or_evidence`, `commercial_use: true`, `attribution`, `expires`, `restrictions` |
| `qa` | no | thresholds, e.g. embedding similarity floor vs golden frames |
| `provenance` | yes | creating project id, asset_manifest ids, tools/models used |
| `approval` | when approved | `{approved_by: owner, approved_at, statement, content_digest, signed_commit: optional}` |
| `events` | no | append-only: `{type: deprecated\|revoked\|rejected_review, at, reason}` |

`content_digest` = sha256 of the canonical serialization of package.yaml without `approval` and `events` plus all referenced media digests.

## Lifecycle
- `candidate`: drafted by agent or owner. Usable only in projects explicitly marked exploratory.
- `approved`: owner only. Immutable thereafter (validator compares `content_digest`).
- `deprecated`: not selectable for new defaults; existing pins remain valid.
- `revoked` event: blocks new generation and release for every pin of this version, regardless of signatures.
- `rejected`: recorded as a review outcome; package may stay as a candidate record or be deleted before approval.

## Rules
1. Episode locks may only pin `approved` (or `deprecated` if already pinned) versions in their own channel or `shared`, or cleared cross-channel refs.
2. A provider binding is usable only for its `approved_domains`. A route without a binding for a required identity is ineligible; no silent fallback.
3. Account-bound subject ids (e.g. Kling elements) must be rebuildable from `reference_media`.
4. Shared items need `rights.commercial_use: true` and a studio-wide `scope`.

## Media store
- `~/studio-data/media/sha256/<first2>/<digest>.<ext>`, files read-only after write.
- `python -m studio media put <file>` -> digest; `verify` rehashes; `materialize <ref> <project>/assets/...` copies (never hard-links) into project paths for stock tools.

=================== FILE: specs/episode-manifest-spec.md ===================
# Spec: episode lock, lineage, editorial decisions, catalog entry

Status: PROPOSAL. An "episode" is an ordinary OpenMontage project (`~/studio-data/projects/<project-id>/`) plus studio sidecars in `<project>/studio/`. There is no second editable episode manifest (decision D6): the committed catalog is generated.

## Project id
`<channel>-<slug>[-s<n>]` (e.g. `goodseed-prodigal-son`, `goodseed-prodigal-son-s1`). Path-safe, globally unique across channels and archives (validator). The prefix is a convenience; authority is `episode.lock.json.channel_id`.

## `studio/episode.lock.json` (written at proposal approval; revisions archived as `studio/locks/r<N>.json`)

| Field | Notes |
|---|---|
| `schema_version` | |
| `project_id`, `channel_id`, `format` (`short`/`long`) | |
| `revision`, `previous_lock_digest` | r1 has null |
| `workflow` | `{pipeline: "studio-animation", manifest_digest}` |
| `repo` | `{commit, dirty: false}`; approval gates refuse a dirty baseline |
| `channel_yaml_digest` | |
| `playbook` | `{name, digest}` |
| `kit` | `{path, commit}` |
| `pins` | list of `{ref, content_digest}` from the library |
| `bindings` | provider bindings selected for this episode `{ref, provider, model}` |
| `unresolved` | list of pins still to decide; dependent stages blocked |
| `budget_envelope_usd` | |
| `parent` | for derivatives: `{project_id, master_digest}` |
| `reason`, `approval_ref`, `affected_stages` | required for revisions > 1 |
| `created_at` | |

## `studio/lineage.json`
`{parent_project_id, parent_master_digest, segments: [{source_start_s, source_end_s, scene_ids, asset_ids}], reframe: authored_camera|crop_reviewed, new_elements: [vo, hook, music]}`. Parent recuts never overwrite children.

## `studio/editorial_decisions.json`
For decisions outside the stock `decision_log.category` enum (e.g. ending, transitions). Same shape as decision_log items plus `category` free text; stock decision_log stays schema-valid.

## `studio/approvals/<gate>-<n>.json`
`{gate: rough_cut|release|paid_batch, subject_digests: {...}, preview_digest, scope, ceiling_usd, approved_by: owner, at, statement}`. Material input changes invalidate it (validator recomputes digests).

## Catalog entry (GENERATED) `studio/channels/<channel>/catalog/<project-id>.json`
`{project_id, channel_id, format, title, lock_digest, parent_project_id, milestone, milestone_as_of, published: [{platform, video_id, channel_id, recorded_at}]}`. Built by `python -m studio catalog build`; `--check` regenerates and diffs. Mismatch with source records is an error to reconcile, never "latest wins". If the workspace archive is lost the entry still identifies the episode but cannot restore it.

## Relationship to stock artifacts
- `project.json` unchanged (`series` = channel id).
- `asset_manifest` unchanged: generated takes and provenance; missing input edges (reference media digests) go to `lineage.json`/journal records keyed by asset id.
- `publish_log` unchanged: one entry per confirmed upload (status, video_id, url, visibility, metadata_used).
- `decision_log` unchanged and schema-valid.

=================== FILE: specs/spend-journal-spec.md ===================
# Spec: spend guard seam and paid-operation journal

Status: PROPOSAL (decisions D11, D12). The journal is ADVISORY while provider keys are agent-readable; the hard exposure bound is prepaid provider balances with auto-recharge off.

## Seam [PATCH to tools/base_tool.py]
- Optional guard factory selected by trusted startup configuration (owner-controlled config file, not an arbitrary env-imported module). Unset = stock behavior.
- Call site: inside the cache-miss path of the wrapped `execute`, before the implementation runs, outside the instrumentation's exception suppression. `before(tool, inputs, estimate)` may raise `SpendVetoed`; returns an operation id. `after(op_id, result | exception)`.
- Reserve only for tools classified `billing: direct` in the channel's `generation_routes` (or a studio route table); `delegating` (selectors) and `none` are not reserved; unclassified tools with runtime API/HYBRID are vetoed in guarded mode.
- Estimate: `BaseTool.estimate_cost` / `dry_run` [EXISTS]. If `quote_required` or stale, allowed only when an owner-approved bounded ceiling exists for that route (model, count, duration, retries); otherwise veto with an "owner dispatch" message.

## Journal (`~/studio-data/ops/journal.sqlite`, stdlib sqlite3, WAL mode)

```sql
CREATE TABLE operations (
  op_id TEXT PRIMARY KEY,            -- uuid
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  project_id TEXT NOT NULL, channel_id TEXT NOT NULL, period TEXT NOT NULL,  -- budget period key e.g. 2026-12
  tool TEXT NOT NULL, provider TEXT, model TEXT,
  input_digest TEXT NOT NULL, call_id TEXT,  -- events.jsonl correlation
  ceiling_usd REAL NOT NULL, estimate_usd REAL,
  state TEXT NOT NULL CHECK (state IN ('reserved','dispatched','settled','failed_no_charge','outcome_unknown','released')),
  provider_job_id TEXT, actual_usd REAL, note TEXT
);
CREATE TABLE envelopes (period TEXT, channel_id TEXT, envelope_usd REAL, fixed_usd REAL, PRIMARY KEY (period, channel_id));
```

- Reservation transaction (`BEGIN IMMEDIATE`): sum of `reserved+dispatched+outcome_unknown` ceilings + settled actuals + fixed costs for the period must stay within the envelope; else veto. No transaction held across network calls.
- `outcome_unknown` keeps its hold until reconciled by the owner path (no CLI for agents to clear holds).
- Project archive does not remove journal rows.
- Reports: `python -m studio report spend --period 2026-12` (per channel, per episode, per route, unknown outcomes, reroll rate).

## Tests
Veto -> zero provider requests; cache hit -> no reservation; selector with two paid attempts -> two reservations at leaves only; kill after dispatch -> `outcome_unknown`, no resubmit on restart; two projects race last funds -> exactly one succeeds; telemetry disabled -> veto still works.

=================== FILE: 12-risk-register.md ===================
# 12. Risk register

Scale: Likelihood (L) and Impact (I) 1-5; score = L x I. Owner = who acts. Sources: docs 03-11, ChatGPT rounds 1-3 (`_consult/out/`).

| # | Risk | L | I | Score | Early warning | Mitigation | Owner |
|---|---|---|---|---|---|---|---|
| R1 | Loss of the only approved visual implementation (untracked `src/roadhome2`, style pack in gitignored project) | 4 | 5 | 20 | Clean clone cannot render a pilot shot | Roadmap M1: commit kit to the fork, back up workspace, golden frames, restore test before any refactor | Claude + owner |
| R2 | Content judged inauthentic / mass-produced (templated stories, scripture or creepypasta readings) -> no YPP or demonetization | 3 | 5 | 15 | Owner cannot state episode-specific contribution; similar titles/structures | Originality gate per release (doc 11 s.11); slow cadence over volume; vary formats; learnings loop | Owner |
| R3 | Agent spends unbounded money (retries, parallel calls, unknown prices) | 3 | 4 | 12 | Unknown-outcome ops, spend without journal rows | Prepaid balances, auto-recharge off (hard bound); guard seam + journal (advisory); quote_required vetoed | Owner + Claude |
| R4 | Wrong-channel or unintended public publication | 2 | 5 | 10 | Any YouTube credential on the agent host | Phase 1 manual upload in a separate Chrome profile without remote debugging; later owner-side publisher, explicit `privacyStatus: private`, channel-id check | Owner |
| R5 | False cross-provider consistency (portrait passes, motion fails) | 4 | 3 | 12 | Owner rejects shots late; drift in seated/profile poses | Bindings approved per shot domain; canary on golden set before batches; deterministic kit fallback; no silent selector fallback | Claude |
| R6 | Made-for-kids misclassification for GoodSeed (general audience chosen) -> FTC/COPPA exposure or YouTube override | 3 | 4 | 12 | YouTube flips setting; child-directed thumbnails/titles | Per-release audience assessment; all-ages packaging; check setting after each upload (doc 03) | Owner |
| R7 | Rights failure: AI asset licenses (FLUX dev non-commercial, InstantID research-only, regional open-weight exclusions), music Content ID, Bible translation copyright | 3 | 4 | 12 | Package without rights record | `rights` mandatory in packages; validator blocks missing/expired; prefer public-domain KJV/WEB text; library allowlist of licenses | Claude + owner |
| R8 | Owner review becomes the bottleneck | 4 | 3 | 12 | Growing waiting-on-owner queue | Fewer, differentiated options; reject early at script/keyframe gates; report gate counts per episode | Owner |
| R9 | Disk loss or unrepeatable cloud output | 3 | 4 | 12 | Manifest points to expired URL or missing file | Content-addressed store, backup to separate device + off-host, restore drill in M1 and per release | Owner |
| R10 | Upstream drift / merge conflicts | 3 | 3 | 9 | Large patches in core files | Upstream-diff allowlist (3 small patches); offer them upstream; manifest-variant drift test; smoke tests on merge | Claude |
| R11 | Concurrent sessions corrupt project logs (observed: hand-written checkpoint by another session) | 3 | 3 | 9 | Schema-invalid logs, lost decisions | Per-project lock + atomic replace; predecessor-digest check; one writer policy | Claude |
| R12 | Stale atelier staging renders old code | 3 | 3 | 9 | Deleted module still renders | Clean per-attempt staging patch (M3) | Claude |
| R13 | Provider model retirement (Veo 3.1 preview retired 2026-10-22; Sora API shut down 2026-09-24) | 4 | 2 | 8 | Tool errors, price changes | Canonical art authoritative; rebuildable bindings; event-triggered re-verification of 04/09 | Claude |
| R14 | Optimizing on misleading analytics (small samples, Shorts vs long mixed) | 3 | 3 | 9 | Pivots after one video | Compare like cohorts; dated snapshots; owner approves learnings | Owner |
| R15 | API derived-data restriction conflicts with automated analytics scoring | 2 | 3 | 6 | Policy text | Manual Studio export first; verify applicability before collector (doc 10) | Owner |
| R16 | Leaked secrets (keys in `.env` readable by agent, logs, MCP config) | 2 | 4 | 8 | Secret scan hits | No YouTube tokens on host in phase 1; prepaid bounds; secret-scan hook (ergonomic); never log tokens/upload URLs | Owner + Claude |
| R17 | Studio over-building before episode two | 3 | 3 | 9 | DB/scheduler/dashboard work before M8 | Roadmap order; explicit drop list (doc 11 s.14) | Claude |
| R18 | YPP threshold change (from 2027-02-01: 1,000 subs + 8,000 watch hours) lengthens path to revenue | 5 | 3 | 15 | n/a (announced) | Prioritize long-form >= 8 min for watch hours; Shorts as funnel; budget assumes no revenue before YPP (doc 09) | Owner |
| R19 | Pricing data in repo stale (many estimates off 2-7x; fal "quote_required") | 5 | 2 | 10 | Journal estimate vs actual gap | Bounded ceilings, reconcile actuals, update provider_pricing upstream | Claude |
| R20 | Channel account compromise affects all channels (one operating account) | 2 | 5 | 10 | Login alerts | Passkeys/security key, separate recovery owner, no agent access to browser profile | Owner |

=================== FILE: 13-implementation-roadmap.md ===================
# 13. Implementation roadmap

Ordered by dependency only (owner rule: no calendar or wall-clock estimates). Each milestone is small, independently verifiable, and has an explicit acceptance test. Nothing starts before the owner approves the architecture (doc 11).

```mermaid
flowchart TD
  M0[M0 Owner decisions and account hygiene] --> M1
  M1[M1 Rescue pilot + move to owner fork] --> M2[M2 Repo hygiene]
  M1 --> M3[M3 Three small core patches]
  M2 --> M4[M4 Studio skeleton + fixture channel]
  M3 --> M4
  M4 --> M5[M5 GoodSeed channel pack + kit extraction]
  M5 --> M6[M6 studio-animation gate + Claude Code layer]
  M3 --> M7[M7 Spend guard + journal enabled]
  M6 --> M8[M8 GoodSeed episode 2 + derived Short, manual release]
  M7 --> M8
  M8 --> M9[M9 Manual learning loop]
  M8 --> M10[M10 Owner-side publisher - gated]
  M9 --> M11[M11 Channel N onboarding after niche analysis]
```

| Milestone | Depends on | Steps | Acceptance test |
|---|---|---|---|
| **M0 Owner decisions and hygiene** | approval of doc 11 | Decide H1 (agent-readable keys + prepaid bound), H3 (security key), backup target. Set prepaid balances, auto-recharge off, on each paid provider in use. Harden Google account (passkey/security key, 2SV), confirm GoodSeed Brand Account and add recovery owner. Create a separate Chrome profile for YouTube Studio not launched with remote debugging. | Owner checklist in doc 03 signed off; no YouTube credential present on the WSL host |
| **M1 Rescue the pilot and move to the fork** | M0 | Inventory untracked files (`remotion-composer/src/roadhome*`, `_stills.mjs`, Root.tsx/package.json edits, `projects/the-road-home`). Back up the workspace to the backup target. Clone owner fork; set `origin` = fork, `upstream` = calesthio/OpenMontage; commit the pilot code on a `studio/pilot-baseline` branch (no media, no credentials). Record the exact render command and dependency versions. Capture golden frames + short motion segments + final audio digests. | Fresh clone of the fork + restored workspace re-renders a pilot shot that matches golden frames; `git status` in the old checkout shows nothing unique left behind |
| **M2 Repo hygiene** | M1 | Resolve skill drift per doc 08 option C: `skillOverrides` off/name-only for `.claude/skills` Layer-3 copies in local settings (`.agents/skills` is the source), drift contract test; trim listing overflow (disable `engineering` plugin, `clangd-lsp`, duplicate Matt Pocock copies; disconnect Gmail connector for this project). Align the ad-hoc-script policy (AGENT_GUIDE vs capability-extension vs manifests). Archive pilot `decision_log.json`; produce a schema-valid copy; move `ending`/`transitions` decisions to `studio/editorial_decisions.json`. | Drift test runs; OpenMontage skill descriptions visible in `/skills` listing; pilot decision_log validates; original preserved |
| **M3 Three small core patches** (separate commits, each offered upstream) | M1 | (a) Atelier: fresh attempt-specific staging dir + lock across copy/bundle/render. (b) Per-project lock + atomic replace for decision_log writes; checkpoint predecessor-digest check. (c) Optional spend-guard seam in the BaseTool execute wrapper (no-op unless configured). | (a) deleted-import and older-mtime tests fail/pass as specified; two projects with `remotion/index.tsx` do not collide. (b) two concurrent writers: no lost update; stale writer rejected. (c) unset guard = identical behavior (existing tests); veto = zero provider requests |
| **M4 Studio skeleton** | M2, M3 | `studio/schemas/*`, `python -m studio` with `validate`, `media put/verify/materialize`, `lock resolve/verify`, `catalog build --check`, `report`. Fixture channel `zz-fixture` with a placeholder kit. `~/studio-data/` layout; `OPENMONTAGE_PROJECTS_DIR` set. | Offline test suite green without provider keys; fixture channel added with zero core edits; Backlot shows relocated projects |
| **M5 GoodSeed channel pack** | M4 | Split `style_pack.md` into `styles/custom/goodseed.yaml` (visual rules), `bible.md` (editorial), `director-notes.md` (integrity rules), `channel.yaml` QA checks. Extract reusable kit pieces from `src/roadhome2` into `remotion-composer/src/channels/goodseed/` (cast, world, toon, transitions; no story). Draft library candidates (narrator voice, recurring characters, estate environment, verse overlay element) with media in the store; owner approves. | Kit regression: pilot shots re-rendered through atelier + extracted kit match golden frames and motion (owner side-by-side); a new scene renders without importing pilot story; `studio validate --channel goodseed` green |
| **M6 Gate and Claude Code layer** | M5 | `pipeline_defs/studio-animation.yaml` (edit gated, preview required) + drift test. Skills: `studio-intake`, `studio-library`, `studio-release`, `studio-learn`. Read-only subagents: editorial, continuity, compliance reviewers. Ergonomic hooks (no media staging + git pre-commit twin, secret scan, schema lint); `CLAUDE.local.md` pointer and path-scoped `.claude/rules/studio.md`. | Dry run on the fixture channel: intake loads only one channel's context; a hand-written `checkpoint_edit.json` cannot satisfy the release package; reviewers' tool allowlist is Read/Grep/Glob(+WebFetch) with no `memory`, `Skill` or `Agent` |
| **M7 Spend governance** | M3 | Journal (`~/studio-data/ops/journal.sqlite`), guard implementation, route classification for GoodSeed routes (ElevenLabs TTS, music), envelopes from doc 09. | Spend-journal test list (spec) passes; report matches provider dashboards after a small owner-approved test spend |
| **M8 Episode 2 + derived Short** | M6, M7 | Produce a distinct GoodSeed long-form (aim >= 8 min for mid-roll/watch hours, per doc 03/09) with the pinned pack; derive one Short via lineage; originality statement; export bundle; owner uploads manually (private -> review -> schedule/public); record video ids; build catalog. | The milestone sentence: a second, recognizably GoodSeed episode made from a clean checkout and restored library, within an approved envelope, without copying the first episode, losing provenance, or giving the agent authority to spend beyond prepaid bounds or to publish |
| **M9 Manual learning loop** | M8 | Owner exports YouTube Studio metrics; `studio-learn` produces a dated brief; owner approves additions to `learnings.md`. | Learnings reference specific video ids and like-for-like cohorts |
| **M10 Owner-side publisher (gated)** | M8 and owner decision | Only if manual upload becomes the bottleneck: owner-controlled install outside `tools/`, one GCP project, Desktop OAuth, app in production status (Testing tokens expire after 7 days), per-channel credential handle, channel-id check, explicit `privacyStatus: private`, reconciliation on ambiguity, no delete. | Doc 10 test list: wrong-channel plan fails before mutation; lost response -> reconcile, no duplicate; agent session cannot read tokens |
| **M11 Channel N onboarding** | M9 + owner niche analysis | Create `studio/channels/<id>/` (data), playbook, optional kit; library candidates; pilot episode through the same gates. | No core edits; validator green; pilot passes the same acceptance as M8 |

## Explicitly deferred
Analytics collector, uploader automation, asset database, OpenTimelineIO interchange, LoRA training, additional pipelines beyond `studio-animation`, any channel other than GoodSeed until M11.

=================== FILE: _consult/agreement-ledger.md ===================
# Claude / ChatGPT agreement ledger

Reviewer: ChatGPT via OpenAI Responses API, model `gpt-6.2-astra` (default of research/_consult/consult.py; OPENAI_MODEL unset). Usage and estimated cost per call: research/_consult/usage.jsonl.
Process: round 1 independent (neither side saw the other's proposal: Claude's position in claude-position-r1.md was written before reading out/r1-gpt-independent.md); round 2 (round2.md -> out/r2-gpt-discussion.md); round 3 (round3.md -> out/r3-gpt-final-discussion.md). Max 3 rounds per topic respected.

A decision is AGREED only where both sides independently support it after discussion. Statuses: AGREED, AGREED (Claude moved), AGREED (ChatGPT moved), NEEDS_HUMAN_REVIEW (owner decision or owner risk acceptance; not a technical disagreement).

| ID | Decision | Status | Where settled |
|---|---|---|---|
| D1 | Hybrid "channel packs + shared workflow families" studio layer inside the owner's fork; no separate studio repo | AGREED (both independently in round 1) | r1 both; score C 4.55 (GPT), C preferred (Claude) |
| D2 | No separate channel release file; `channel.yaml` holds default pins; episode lock records resolved repo commit + digests | AGREED (ChatGPT moved) | T1 |
| D3 | Per-channel library + `studio/shared/` for items cleared studio-wide; namespaced ids `channel:kind:id@version`; no grant service, no global mutable registry | AGREED (Claude moved) | T2 |
| D4 | Package states candidate -> approved -> deprecated; rejected = review outcome; revoked = blocking event; approved contents immutable | AGREED (Claude moved from 5-state) | T2, R5 |
| D5 | Episode lock written at proposal approval; re-pin = new lock revision with previous digest; no forced decision_log category | AGREED | R5 |
| D6 | Committed per-episode catalog entries are GENERATED projections; project records are the authority | AGREED (Claude moved) | T7 |
| D7 | GoodSeed runs on the `animation` family + atelier composition + channel kit in `remotion-composer/src/channels/goodseed/`; not `character-animation` | AGREED (ChatGPT moved) | T6 |
| D8 | Rough-cut gate via `pipeline_defs/studio-animation.yaml` (copy of `animation` with `edit` gated, playable preview required); drift test against stock manifest | AGREED | T5 |
| D9 | Data outside the checkout: `~/studio-data/{projects,media,ops,analytics}`; `OPENMONTAGE_PROJECTS_DIR` = absolute `.../studio-data/projects` (keeps `projects` segment for atelier slug) | AGREED | T9, R3 |
| D10 | Atelier staging must be clean per attempt (fresh dir, no mtime reuse); lock staging across copy/bundle/render | AGREED (Claude moved from "PR later") | R3 |
| D11 | Spend: optional guard at BaseTool execute boundary (cache-miss path, before dispatch, not swallowed); SQLite journal outside repo; reserve per directly-billable invocation; outcome_unknown holds; quote_required blocks auto-dispatch unless bounded ceiling | AGREED (both moved) | T4, R1 |
| D12 | While provider keys are agent-readable, journal = ADVISORY; hard bound = prepaid balances / enforced provider limits, auto-recharge off | AGREED | T3, T4, R1 |
| D13 | Publishing phase 1 = export bundle + owner uploads in YouTube Studio; no publisher code; record video id afterwards | AGREED | T3, R4 |
| D14 | Any later publisher/analytics collector lives outside `tools/` (never registry-discoverable), runs from an owner-controlled install with credentials unavailable to the agent; explicit `privacyStatus: private`; reconcile ambiguous uploads, never blind retry | AGREED | T3, R4 |
| D15 | One hardened operating Google account + one Brand Account channel per show + separately hardened recovery owner; one GCP project; per-channel credential handle verified against expected channel id before any mutation | AGREED; channel-binding of OAuth tokens NEEDS VERIFICATION at enrollment | T8 |
| D16 | Hardware-key-signed approval commits OPTIONAL for package promotion / default pins; must contain explicit approval statement with subject + digest; verified against allowed_signers outside agent control | AGREED as option; adoption = NEEDS_HUMAN_REVIEW (owner hardware) | R2 |
| D17 | `python -m studio` = bounded persistence/validation commands only (lock, media, catalog, report); no `run`, no stage selection, no approval granting, no charge settling CLI | AGREED | R6 |
| D18 | Fix pilot records without rewriting history: archive original decision_log; validated working copy; non-enum editorial decisions into a studio sidecar | AGREED | T10 |
| D19 | Per-project write lock + atomic replace for decision_log; checkpoint writes check expected predecessor digest | AGREED (needs small upstream-style patch) | T10 |
| D20 | Resolve `.claude/skills` vs `.agents/skills` drift and the ad-hoc script policy before adding studio skills | AGREED | T10 |
| D21 | Sequence: rescue+restore-test pilot -> reproduce via atelier -> pin GoodSeed defaults + rough-cut gate -> second distinct episode with recorded spend and manual release -> automate only actions whose authority/recovery tests pass. No provisional channel built first | AGREED | r1 both, T10 |
| H1 | Owner accepts residual risk that the agent can read provider API keys (spend bounded only by prepaid balances) until an isolated dispatcher exists | NEEDS_HUMAN_REVIEW | T3/T4 |
| H2 | GoodSeed general-audience designation (owner decided "general audience"); per-release audience assessment still required | Owner decided; per-release check AGREED | B, T10 |
| H3 | Adopt hardware security key for signed approvals | NEEDS_HUMAN_REVIEW | R2 |

Total ChatGPT discussion cost so far: see usage.jsonl (approx. USD 1.05 for rounds 1-3 plus one timed-out attempt of unknown cost).
