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
    __init__.py, __main__.py, cli/         python package root: `python -m studio ...` from the repo root (F12)
    schemas/                               channel, package, episode_lock, takes, continuity, lineage, catalog_entry, approval, routes
    routes.yaml                            owner-owned billing classification of paid routes (F03)
    events/<channel>.jsonl                 owner approval/deprecation/revocation events (F04)
    tests/                                 offline contract + fixture tests (fixture channel "zz-fixture")
    shared/library/<kind>/<id>/<version>/package.yaml
    channels/
      goodseed/
        channel.yaml                       identity, formats, workflows, default pins, QA checks, target alias
        bible.md                           editorial promise, audience, tone, boundaries
        director-notes.md                  channel rules injected into stage work (from style_pack.md)
        learnings.md                       owner-approved analytics learnings
        library/<kind>/<name>/<version>/package.yaml   kind singular: character, environment, prop, voice, music, sfx, element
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
    studio/episode.lock.json               [NEW] pins + render_env; revisions archived (r0 = pre-lock provenance)
    studio/takes.jsonl                     [NEW] per-take generation provenance keyed by asset id (F07)
    studio/continuity.json                 [NEW] shot-to-shot continuity facts (F07)
    studio/lineage.json                    [NEW] derivative Shorts only
    studio/editorial_decisions.json        [NEW] decisions outside the decision_log enum
    studio/approvals/                      [NEW] receipts (preview digest, scope)
  media/sha256/<ab>/<digest>.<ext>         content-addressed, immutable
  ops/journal.sqlite                       paid-operation journal (stdlib sqlite3)
  analytics/<channel>/                     owner-exported or collected metrics (later)
```

Why a `projects` path segment: atelier staging names each attempt's staging folder after the segment that follows the last `projects` folder in the path (M3a patch, `_stage_atelier_project` in video_compose.py). So `~/studio-data/projects/<id>` gives the project id, even if the repo itself sits under a folder called `projects`. Each attempt also gets a random suffix, so two renders never share a staging folder.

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

Cell values are the reconciled final scores; "Draft" is the earlier weighted total for comparison. C leads D by 0.15. D's rejection rests on one verified constraint (atelier entries must resolve `node_modules` inside `remotion-composer/`, video_compose.py:995-1003) and on release-engineering overhead with no present benefit. Revisit D if a second operator or team joins. C's reproducibility score of 5 applies to the design; the pilot as it exists today would score 2 until M0's restore test passes.

---

## 6. Asset and character registry design (the "library")

Spec: `research/specs/library-package-spec.md` (generic, all kinds) and `research/specs/character-package-spec.md` (character details; its lifecycle section is superseded by D4 below).

- One package format for all kinds: `<channel>:<kind>:<id>@<version>`; directory `library/<kind>/<id>/<version>/package.yaml`.
- Contents: identity, kind-specific design (character: turnaround, expressions, palette hex, proportions, wardrobe variants, forbidden changes; environment: layout, scale, lighting states, cameras, landmarks; voice: provider, voice id, model, settings, pronunciation, audition sample, consent/license), canonical media by digest, rights, provider bindings, QA thresholds, approval record.
- Mapping to existing schema: a character package's `design` block maps 1:1 to `character_design.characters[]` fields (id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints). The per-project `character_design` artifact remains the project's selected/adapted cast; `asset_manifest` remains the project's takes. Neither is the library.
- Provider bindings: per model family, the exact reference files by digest, transforms, prompt adapter version, provider subject ids (e.g. Kling elements are account-bound), calibration shots, the shot domains they were approved for (portrait vs full-body motion), and model version as reported. The canonical art is the authority; bindings are replaceable. A new model must pass a canary against the golden set before paid sequence production; failing routes are ineligible, and the deterministic kit is the fallback. Silent selector fallback is forbidden for pinned identities.
- Lifecycle (D4): `candidate -> approved -> deprecated`; rejected = review outcome; revoked = blocking event that stops new generation and release even for old pins. State is NOT stored in package.yaml; it is derived from the owner event record `studio/events/<channel>.jsonl`, so `content_digest` never changes when a package is deprecated and old pins stay valid (F04). Approved contents immutable; a change is a new version. Only the owner promotes [OWNER]. Optional hardware-key-signed approval commits (D16, NEEDS_HUMAN_REVIEW H3).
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
- Release package: master digest, thumbnail, title, description, tags, audience designation, AI-disclosure choice, rights list, target channel alias, requested visibility/schedule. Owner uploads manually (phase 1) and the agent records the confirmed video id in `publish_log` [EXISTS schema]; the catalog projects it once the catalog builder exists (M9).
- `render_env` is finalized in the lock revision written at rough-cut approval (entry, props and assets exist then), not at proposal r1.
- Release verification reads current authorization (`studio/events/`) from the latest owner-reviewed `main` (or an owner-controlled copy under H3/H4), never from the episode's pinned worktree, so a revocation committed after the pin blocks the next release while the earlier authorized publication stays explainable (F04).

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

Recommended cleanup (D20; not a gate for any milestone): the five drifted `.claude/skills` copies are stale in every case (`.agents/skills` is newer, doc 08 s.2.2). Recommended (doc 08 option C, local settings only, zero upstream diff): set `skillOverrides` to off/name-only for the `.claude/skills` Layer-3 copies and rely on AGENT_GUIDE Rule Zero step 5 (read `.agents/skills/<x>/SKILL.md` by path); add a drift contract test; offer the INDEX.md/symlink correction upstream. Also reduce listing overflow (about 160 skills exceed the listing budget, so OpenMontage skill descriptions are being dropped): disable the `engineering` plugin and `clangd-lsp`, keep one copy of the Matt Pocock skills, disconnect the Gmail connector for this project. Align the ad-hoc-script policy when studio skills are added.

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
| Two projects in parallel | Independent workspaces and immutable pins. Each episode renders from its own git worktree at the pinned kit commit, so two pins never share live kit code (F05). GPU/render slots limited separately. |
| Mutating work inside one project | ONE project-wide exclusive writer lock held for any mutating stage work; read-only review allowed in parallel. Outputs written attempt-local, published under the lock, current revision checked, checkpoint written last (F08). decision_log writes use read-modify-write + atomic replace under the same lock [PATCH]. |
| Two sessions on one project (observed in audit) | Second writer waits or opens read-only; stale writer fails the predecessor check. |
| Stage crash | Outputs go to attempt-local paths, validated, then published; checkpoint written last; on resume verify referenced files/digests/approvals; quarantine partials. |
| Paid call: veto, timeout, crash | Guard claims a unique intent key `(project, lock_revision, shot, take, operation)` before dispatch, reuses a settled result or blocks on an unresolved one (F02); checks studio, channel, episode and batch envelopes in integer cents (F03); on exception or death after possible submit -> `outcome_unknown`, hold retained, no auto-retry; reconcile via provider job id/history or owner. Intentional reroll = new operation. |
| Unknown price (`quote_required`) | Auto-dispatch only within an owner-approved bounded ceiling (model, count, duration, retries); else veto and offer owner-executed (mode b) or per-call-approved (mode a) action. |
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
- Paid-call modes (terminology, F01): **mode (a) agent-dispatched with per-call owner OK**: the agent calls the provider after the owner approves that call; requires accepting agent-readable keys (H1); approval is advisory. **Mode (b) owner-executed**: billable keys are outside the agent's reach; the owner-side tool verifies the approved digest, action, target and ceiling and rejects any change before executing.
- Provider keys: in `.env` (gitignored), readable by the agent in mode (a) (risk H1, NEEDS_HUMAN_REVIEW); hard exposure bound = prepaid balances with auto-recharge OFF and enforced provider limits; journal advisory in mode (a). Until H1 is decided, paid calls run in mode (a) exactly as today (agent asks before each paid call), and this is documented as an accepted advisory control, not enforcement.
- Approvals and gates on a single OS identity are ADVISORY (F01): anything the agent can edit (approval receipts, event records, validators) can be forged by the agent. They become enforced only when written by an identity the agent cannot operate: owner-signed commits with a hardware key (H3) or a separate OS account or device (H4). WSL can run Windows programs and read `/mnt/c`, so a separate Chrome profile on the same Windows user prevents accidental CDP use but is NOT isolation; for real isolation the owner uses YouTube Studio from a separate Windows account or another device (H4). Acceptance test from the actual Claude Code session: it cannot read tokens, operate the owner's browser profile, or produce a valid approval for a changed cut.
- Any later publisher/analytics collector: outside `tools/`, owner-controlled install, credentials unavailable to the agent, minimal scopes, explicit `privacyStatus`, no delete implementation, wrong-channel plans fail closed.
- Untrusted input: downloaded research, provider responses, subtitles, analytics text are data, never instructions.
- Hooks and gitignore are ergonomics, not boundaries; documented as such.

---

## 14. Alternatives considered and rejected

| Alternative | Reason rejected |
|---|---|
| Pipeline per channel (B) | Copies stage governance; ten drifting workflows; score 3.10 |
| Config-only shared pipeline (A) | Cannot carry executable identity (GoodSeed kit); score 3.55 |
| Separate studio repo + pinned OpenMontage (D) | Release engineering burden; atelier entries must live in composer tree; no present benefit; score 4.30 (revisit if a second operator joins) |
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

## 17. Final critical review revisions

ChatGPT's final review (`_consult/out/final-critical-review.md`) returned SUPPORT WITH CHANGES with 13 findings; Claude's own consistency check against the repository added C1. All were verified and accepted; resolutions are applied in this document, the specs and the roadmap.

| ID | Sev. | Finding (short) | Resolution | Where |
|---|---|---|---|---|
| F01 | CRITICAL | Recorded approvals are not enforced authority on one OS identity; same-user Chrome profile is not isolation (WSL interop) | Gates labelled ADVISORY unless written by an identity the agent cannot operate (H3 signed commits or H4 separate account/device); uploads stay manual; acceptance test from the real session | s.13, library spec Authority, H4 |
| F02 | MAJOR | UUID per attempt cannot dedupe retried intents; one execute may be several chargeable requests | Unique intent key claimed before dispatch; route tracing to chargeable request incl. SDK retries; zero-resubmit test | spend spec, s.10 |
| F03 | MAJOR | Only channel envelopes; channel can self-classify billing; H1 open | Studio+channel+episode+batch envelopes in integer cents; owner-owned `routes.yaml`, channels narrow only; paid-call modes (a)/(b) made explicit | spend spec, channel spec, s.13 |
| F04 | MAJOR | `content_digest` included `state`, so deprecation broke pins; later revocation could be hidden | State removed from package.yaml; owner event record keyed by digest; validate pin content + current authorization | library spec, s.6 |
| F05 | MAJOR | Commit hash is not a render environment; live kit shared by different pins | Render from a git worktree at the pinned commit; `render_env` digests (entry, props, lockfile, Remotion/Node versions, fonts) archived; concurrent-pins + offline restore test (picture and audio) | episode spec, s.10, M2/M3 |
| F06 | MAJOR | Renamed manifest not shown to resolve directors; edit gate needs a playable preview; gate coverage incomplete; pre-lock spend | Verified: `animation.yaml` stages reference directors by explicit path (`skill: pipelines/animation/...`), so a renamed manifest resolves them; edit stage points to a thin studio wrapper that runs the stock edit director then renders the preview; gate ownership table; lock r0 for pre-lock provenance | episode spec, M5 |
| F07 | MAJOR | No scene continuity or complete per-take provenance; bindings ambiguous | `takes.jsonl` keyed by asset id; `continuity.json`; `binding_id` + `binding_digest` | episode + library specs |
| F08 | MAJOR | Log locks do not make "one writer per project" | Project-wide exclusive writer lock for mutating stage work | s.10, M3 |
| F09 | MAJOR | Manual phase does not deliver the requested Data/Analytics API capability; no collector milestone; reconcile-by-title is not idempotency | Phase scope stated explicitly for owner agreement; M10 (publisher) and M10b (read-only collector) with acceptance tests; unresolved upload = stop for owner reconciliation, never retry | 00, 13 |
| F10 | MAJOR | Owner-facing claims need dated primary sources; disclosure rule too narrow; 8-min target and cost figures framed as facts | Key-claims table with official sources added to 00; disclosure assessed per release incl. prominent AI music and voice; length chosen for story (mid-roll eligibility at >= 8 min is a YouTube fact, not a target); costs labelled scenarios until measured | 00, 13 M6 |
| F11 | MAJOR | Pilot rescue waited behind account hygiene; episode 2 gated on unrelated tooling | Roadmap reordered: rescue first (with owner permission), then a thin slice to episode 2 with one writer and per-call owner-approved paid calls; patches only when a reproducing test or enabled capability needs them | 13 |
| F12 | MINOR | Path and invocation inconsistencies; stale scores in s.14 | Singular kind paths; `studio/` is the python package root; s.14 uses final scores | s.4, s.14, specs |
| F13 | MINOR | Catalog/retirement/backup edge cases | `source_state` live/archived/missing, missing fails the check; retired channel blocks new work, keeps history; SQLite online backup | episode, channel, spend specs |
| C1 | MAJOR | Hidden dependency found by Claude: `lib/delivery_promise.py:212-224` maps pipeline NAME to a default promise; `studio-animation` would fall back to HYBRID instead of MOTION_LED, silently weakening the motion-required rule | Small generic patch: the classifier reads `metadata.delivery_promise_default` from the manifest (manifest `metadata` is a free-form object in the schema) when the name is not in its map; studio manifest sets MOTION_LED; contract test | M3 |

## Owner decisions still open (NEEDS_HUMAN_REVIEW)

- H1 Accept agent-readable provider keys with prepaid-balance bounding until an isolated dispatcher exists.
- H3 Adopt a hardware security key for signed approvals (optional; otherwise approvals are recorded, not cryptographically bound, and privileged actions stay manual).
- H4 Where to do owner-only actions (YouTube Studio, provider dashboards, approvals if enforced): a separate Windows user account or another device (enforced isolation), or the same Windows user (accepted advisory risk).
- Phase scope: confirm that phase 1 delivers manual publishing and owner-exported analytics, with Data API upload (M10) and the read-only Analytics collector (M10b) as later gated milestones (F09).
- Backup target for `~/studio-data`: recommended restic snapshots to a separate physical device plus `rclone copy --immutable` of the media store to an off-host bucket (doc 07); owner picks device and provider.
- Which niches become channels 2..N (owner's separate analysis; see 01/02 for inputs).

### Confirmation round (out/final-confirmation.md)
ChatGPT confirmed F06, F08, F12, F13 and C1 RESOLVED and F01-F05, F07, F09-F11 PARTIALLY RESOLVED. Follow-up fixes applied: paid-call modes made explicit in H1 (agent-dispatched after per-call OK requires accepting agent-readable keys; otherwise the owner executes); "hard gates" wording removed; seam returns a stored result reference for settled intents and routes declare `sdk_retries: 0` / guarded per chargeable request; operations carry `batch_id` and episode/batch envelopes are lifetime-scoped across month-end with an invoice reconciliation report; release reads current authorization from `main`; `render_env` finalized at rough-cut approval and M6 includes an offline restore comparison of the approved cut (picture and audio); continuity negative fixture added; phase scope required before plan approval; M10 keeps resumable-session state private and M10b rejects wrong-channel credentials; claims table carries applicability and points to dated excerpts; R18 no longer prescribes 8-minute episodes; roadmap patches attached to their consuming milestones; D20 cleanup is not a gate; static `routes.yaml` from M4; catalog projection deferred to M9.
