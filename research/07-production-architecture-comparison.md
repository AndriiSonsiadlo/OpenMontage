# 07. Production architecture comparison: OSS survey, studio practice, A/B/C/D audit

Status: research input to `research/11-recommended-architecture.md`. Date: 2026-12-01.
Scope: reduced per coordinator after the lead and the external reviewer converged on architecture C (channel packs + shared workflow families in the owner's fork; files + JSON Schema, no asset DB; content-addressed media store outside git; SQLite paid-operation journal; manual YouTube upload first). See `research/_consult/agreement-ledger.md` D1-D21.
This document: (1) surveys OSS projects and standards, (2) maps professional studio practice to C, (3) independently audits the doc 11 scores, (4) lists patterns to borrow with their exact place in C.
No time or calendar effort estimates are used; effort is expressed as dependency-ordered steps.

Labels: **[VERIFIED]** checked by me against the cited source on 2026-12-01 (GitHub API via authenticated `gh api`, PyPI JSON API, project READMEs, official docs); **[REPORTED]** stated by a secondary source or search summary I could not fully open; **[ASSUMPTION]** my working assumption; **[HYPOTHESIS]** a testable claim not yet tested.
"Last push" = GitHub `pushed_at` (any branch). "Last release" = GitHub latest release or PyPI upload when the project does not use GitHub releases.

Repository facts used (all [VERIFIED] by reading the checkout):
- `init_project(..., style_playbook=None, series=None)`; `series` only groups projects in Backlot (`lib/checkpoint.py:211-266`, `backlot/state.py:673-683`).
- `asset_manifest.assets[]` already has `prompt, seed, model, provider, cost_usd, license, original_url, generation_summary, voice_performance` (`schemas/artifacts/asset_manifest.schema.json`).
- `character_design.characters[]` has `id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints`.
- Pipeline manifest and playbook schemas use `additionalProperties: false` (cannot add channel fields without an upstream edit).
- OpenMontage makes no runtime LLM API calls; the coding agent is the LLM (`docs/ARCHITECTURE.md`, principle 2).
- The pilot workspace `projects/the-road-home` is 1.1 GB and contains ad-hoc scripts (`gen_vo.py`, `gen_music_el.py`, `build_timeline.py`, ...) and about twenty render attempt folders (`renders/v2..v6, fix6..fix9, ...`).

---

## 1. Survey of OSS projects, standards and services

### 1.1 Summary table

| Project | License [VERIFIED] | Last release / activity [VERIFIED] | Fit for solo WSL2 operator | Verdict |
|---|---|---|---|---|
| Kitsu (cgwire/kitsu) + Zou API | AGPL-3.0 | Kitsu v1.0.82, 2026-11-23; Zou tag v1.1.7, last commit 2026-11-28 | Poor: a server (web app + API + database) for teams; useful vocabulary | Borrow pattern (breakdown/casting, playlists) |
| AYON (ynput/ayon-core, ayon-backend, ayon-docker) | core Apache-2.0; backend FSL-1.1-ALv2 (source-available, converts to Apache later) | core 1.10.10, 2026-11-26; backend 1.17.8, 2026-11-25 | Poor: Docker server deployment, DCC-centric (Maya/Houdini/Nuke style hosts) | Borrow pattern (publish = immutable version + representations) |
| OpenPype (ynput/OpenPype) | MIT | Archived; last release 3.18.11, 2024-06-12 | None (superseded by AYON) | Skip |
| Prism Pipeline (PrismPipeline/Prism) | LGPL-3.0 | v2.1.4.3, 2026-11-10 | Medium-poor: Windows installer, file-based, oriented to DCC plugins we do not use | Skip (note: file-based, no-server pattern confirms C's direction) |
| Autodesk Flow Production Tracking (ex-ShotGrid), ftrack | Commercial SaaS | n/a | Poor: per-seat SaaS for teams | Reference only |
| OpenRV (AcademySoftwareFoundation/OpenRV) | Apache-2.0 with listed exceptions | v4.1.0, 2026-11-20 | Medium: desktop review player; heavy to build | Skip for now (browser review via Backlot suffices) |
| OpenUSD (PixarAnimationStudios/OpenUSD) | Tomorrow Open Source Technology License 1.0 (modified Apache 2.0) | v26.11.1, 2026-10-21 | Poor for 2D/Remotion; relevant only if a 3D-heavy channel adopts Blender scene assembly | Borrow pattern (layered overrides, variant sets); skip the library |
| OpenAssetIO | Apache-2.0 | v1.0.1, 2026-04-13; last push 2026-11-25 | Poor: integration API between DCCs and an asset manager we will not run | Borrow pattern (stable entity references instead of file paths) |
| OpenTimelineIO (ASWF) | Apache-2.0 | 0.18.1 on PyPI, 2025-11-09; last commit 2026-11-27 | Good as an optional export; poor as canonical edit format (see 1.3) | Borrow pattern now; optional exporter later |
| Git LFS | MIT | v3.8.1, 2026-10-22 | Medium: simple, but puts media into the git host's quota and history | Skip (violates N4 intent) |
| git-annex | AGPL-3.0 as a whole (parts GPL/BSD) | 10.20261113 (PyPI upload 2026-11-26) | Medium-poor: powerful but complex; symlink model awkward from Windows tools | Borrow pattern (pointer + location tracking + fsck) |
| DVC (now treeverse/dvc, lakeFS) | Apache-2.0 | 3.67.1, 2026-03-31; last push 2026-11-30 | Medium: ML-pipeline oriented; ownership changed Nov 2025 | Borrow pattern (pointer files with hash); skip tool |
| restic | BSD-2-Clause | v0.20.0, 2026-11-19 | Good: single binary, encrypted, deduplicating, S3/B2/REST/rclone backends | Adopt (primary backup) |
| BorgBackup | BSD-3-Clause | 1.4.5, 2026-07-18 (2.0 still beta: 2.0.0b25, 2026-09-27) | Medium: remote needs borg over ssh; cloud backends only in 2.x beta | Skip |
| rclone | MIT | v1.76.0, 2026-11-06 | Good: plain 1:1 copy of immutable files to almost any cloud | Adopt (secondary off-host mirror of `media/sha256`, and restic transport) |
| Kopia (for completeness) | Apache-2.0 | v0.23.1, 2026-06-16 | Good alternative to restic | Not needed |
| C2PA (contentauth/c2pa-rs, c2pa-python) | c2pa-rs MIT or Apache-2.0; c2pa-python Apache-2.0 | c2pa-rs (c-ffi) v0.92.3, 2026-11-25; c2pa-python v0.39.0, 2026-11-12 | Technically easy; little benefit on YouTube for animation (see 1.4) | Skip signing masters; record decision |
| W3C PROV | W3C Recommendation family | PROV published 2013-04-30 | Vocabulary only | Borrow pattern (Entity/Activity/Agent naming) |
| ComfyUI (Comfy-Org/ComfyUI) | GPL-3.0 | v0.46.0, 2026-11-18 | Good if a local GPU route is used; WSL2 GPU passthrough works for many setups [ASSUMPTION] | Borrow pattern (embedded workflow JSON + seed); adopt only behind a BaseTool if a local route is approved |
| MoneyPrinterTurbo | MIT | v1.3.11, 2026-11-23 (~147k stars) | Runs, but produces templated stock-montage Shorts | Borrow narrow pieces; anti-pattern overall |
| MoneyPrinterV2 | AGPL-3.0 | no releases; last commit 2026-09-15 | Cron-driven auto-upload bot | Skip (anti-pattern) |
| ShortGPT | MIT | v0.3.0, 2025-02-10 (no commits since) | Dormant | Skip |
| NarratoAI | MIT | v0.8.7, 2026-07-17; last push 2026-10-24 | Film-commentary recutting; rights-heavy use case | Skip |
| RedditVideoMakerBot | GPL-3.0 | 3.4.0, 2025-10-28; last push 2026-11-30 | Text-to-speech over Reddit screenshots; horror-story adjacent | Skip tool; note its deliberate no-upload stance |
| StoryDiffusion | Apache-2.0 | no releases; last commit 2024-09-26 | SD1.5/SDXL only; research code | Skip |
| Langfuse | MIT core + separately licensed `ee/` dirs; copyright ClickHouse, Inc. | v4.90.0, 2026-11-30 | Poor: a multi-service platform to trace LLM calls OpenMontage does not make | Skip |
| promptfoo | MIT | 0.126.0, 2026-11-18 | Medium: CLI eval runner; acquired by OpenAI (announced 2026-03-09) | Skip now; borrow assertion idea |
| SQLite (stdlib `sqlite3`) | Public domain | ships with Python | Excellent | Adopt (journal only) |
| DuckDB | MIT | v2.0.1, 2026-11-20 | Good for read-only analytics over exported CSV/JSON | Adopt later (analytics phase) |
| sqlite-utils / Datasette | Apache-2.0 | 4.2.2, 2026-11-29 / 0.65.6, 2026-11-15 | Convenient journal browsing | Optional, not needed |

### 1.2 Production tracking (Kitsu, AYON, Prism, OpenPype, Flow PT/ftrack)

- **Kitsu** documents "Breakdown & Casting - Learn how to break down your scripts or storyboards and cast assets into shots" and "Playlist - Quickly gather video versions and stay focused during internal and client review" [VERIFIED, kitsu.cg-wire.com docs index]. Third-party mirrors describe casting into shots, episodes or other assets, CSV import/export, and playlists that hold either shots or assets with specific preview versions and annotations [REPORTED]. Blender Studio uses Kitsu casting to drive its shot builder [REPORTED; studio.blender.org returned HTTP 403 to my fetch].
  - Fit: Kitsu is a multi-user server (Zou API + database + web UI). For one operator plus an agent, its value is the data model, not the service. Its AGPL license is irrelevant unless modified and served.
  - What C borrows: the **casting** relation (episode/shot -> asset versions) is exactly C's `episode.lock.json` pins plus scene-level character ids in `scene_plan`; the **playlist** (a named set of specific preview versions under review) is exactly an approval receipt with preview digests.
- **AYON** (successor of OpenPype; OpenPype archived 2024) is deployed as a Docker server ("official Docker-based deployment for the Ayon Server") [VERIFIED, ayon-docker README]. Its backend is under FSL-1.1-ALv2 [VERIFIED, LICENSE header], a source-available license that becomes Apache-2.0 later, not an OSI license today. Ecosystem pattern [REPORTED, general OpenPype/AYON practice]: "publish" creates an immutable numbered version with one or more representations; work files are separate from published versions.
  - What C borrows: work vs publish separation = project workspace (work) vs library package `approved` version (publish), with representations = media digests by role (turnaround PNG, expression sheet, thumbnail).
- **Prism** is installed via a Windows installer/`setup.bat` and extended by DCC plugins [VERIFIED README]. File-based without a mandatory server; this confirms that small studios can run on folder conventions, but its value is in DCC integrations (Maya, Houdini, Blender, Nuke) we do not need.
- **Flow Production Tracking (formerly ShotGrid) and ftrack** are commercial per-seat SaaS [REPORTED]. They are the reference for entity models (Project > Sequence > Shot > Task > Version > Note) and review workflow; C maps Project = channel, Episode = project, Scene = shot, Version = attempt/preview digest, Note = review finding.

Verdict: none should be deployed. All four describe the same core model that C implements as files: entities with stable ids, immutable published versions, casting, review sets, and notes. The decisive mismatch is operational: a database server, user accounts and sync for a team of one with an agent that already reads files.

### 1.3 Scene, asset and editorial standards (OpenUSD, OpenAssetIO, OpenTimelineIO)

- **OpenUSD**: TOST 1.0 (a modified Apache 2.0) [VERIFIED, LICENSE.txt]. Valuable ideas: layered composition (stronger layers override weaker ones) and variant sets. In C, channel defaults (weaker) < episode lock (stronger) < per-scene override is the same idea expressed in YAML/JSON. Adopting USD itself only makes sense if a 3D-heavy science channel assembles scenes in Blender (`tools/graphics/blender_world.py` exists); even then USD would be an interchange file inside a project, not a registry. Skip.
- **OpenAssetIO**: "An open-source interoperability standard for tools and content management systems used in media production"; its problem statement is that tools reference managed data "by its present location in a file system", which "strips semantically meaningful information about the identity, purpose or heritage of the data" [VERIFIED, README]. That is precisely why C uses `<channel>:<kind>:<id>@<version>` and `media://sha256:<digest>` references with a resolver (`python -m studio media materialize`) instead of paths. Borrow the idea; the library (C++ with Python bindings, manager plugins) is overkill.
- **OpenTimelineIO (OTIO)**: "a mature framework widely deployed across the film and television industries ... natively supported in most non-linear editing applications" [VERIFIED, README]. Since v0.16 most adapters (FCP XML, AAF, CMX 3600 EDL, ...) live in separate repos; the core package ships only `.otio/.otioz/.otiod` [VERIFIED, README]. The OpenTimelineIO GitHub org hosts adapters including `otio-fcp-adapter`, `otio-fcpx-xml-adapter`, `otio-aaf-adapter`, `otio-cmx3600-adapter`, `otio-burnins-adapter`, `otio-xges-adapter`, `otio-svg-adapter` [VERIFIED, `gh api orgs/OpenTimelineIO/repos`]. Kdenlive 25.04 shipped a rewritten OTIO import/export [VERIFIED, kdenlive.org 25.04.0 release notes]; DaVinci Resolve OTIO support is [REPORTED].
  - **Is OTIO worth adopting for edit interchange? Not as the canonical edit format; yes as a later, optional export.** Reasons:
    1. In C the authoritative edit of an atelier episode is code (a Remotion composition with procedural animation, camera moves, shaders and transitions) plus `edit_decisions`. OTIO models clips, gaps, transitions and effects by name on tracks; it cannot carry procedural Remotion animation. A round-trip back into Remotion is not possible [ASSUMPTION based on the OTIO data model].
    2. The owner does not currently finish in an NLE; nothing consumes OTIO today [ASSUMPTION from the pilot workspace, which has no NLE project files].
    3. Where it would help: (a) handing a rough cut of pre-rendered shots + VO + music to Kdenlive/Resolve for a manual fix; (b) describing Short derivation as source time ranges. For (b) borrow OTIO's time model (rational time = value + rate, time range = start + duration) in `lineage.json` so source ranges are frame-exact and could be exported later.
  - Dependency-ordered adoption if ever needed: lineage uses rational-time fields -> a `python -m studio export otio <project>` that writes `.otio` from `edit_decisions` + rendered shot files -> validate by opening in Kdenlive. No tool or schema change in OpenMontage core is required.

### 1.4 Provenance: C2PA and W3C PROV

- **What YouTube surfaces** [VERIFIED, YouTube Help 15447836 and 14328491, fetched 2026-12-01; pages show "(c)2026 Google", no update date]:
  - "Captured with a camera": for content captured with a camera or recording device supporting C2PA (reported as v2.1+), with no edits to sound or visuals per the help page; launched October 2024 [REPORTED, Tubefilter/PetaPixel 2024-10-16]. Not attainable for animation.
  - "Made with AI": YouTube carries forward disclosures from "secure Content Credentials (C2PA) 2.1 or higher" when they indicate "the entire video is made with AI".
  - Creators "don't need to disclose non-realistic content that's made with AI", e.g. "an AI-generated or altered animation of a missile in a fully animated video". YouTube "may automatically apply" labels for content containing C2PA metadata, and such labels "can not be adjusted" by the creator.
- **Is C2PA signing of masters useful on YouTube today? No.** For fully animated, non-realistic videos, the only C2PA-driven viewer-facing outcome is a non-adjustable AI label that the disclosure rules do not require for this content type; the camera label is unattainable. Signing would also require a key and certificate (c2pa-rs/c2patool support signing; a trusted signer cert for display is [REPORTED] to need a CA-issued certificate). Value off YouTube (licensing deals, press, other platforms) is speculative [HYPOTHESIS].
  - Recommended policy: do not sign masters. Do not intentionally strip C2PA from provider outputs to evade labelling; record in the release package whether any input asset carried C2PA and the owner's disclosure choice (doc 03 covers disclosure). Re-encoding by Remotion/ffmpeg likely drops embedded manifests from inputs [ASSUMPTION, testable with `c2patool` on a master: HYPOTHESIS H-07a].
  - Re-evaluate when YouTube shows C2PA-based labels other than camera/AI, or when a distribution partner requests credentials.
- **W3C PROV** (Recommendation family, 2013-04-30) [VERIFIED]: Entity / Activity / Agent with `used`, `wasGeneratedBy`, `wasDerivedFrom`, `wasAssociatedWith`. Borrow the vocabulary for field names in `lineage.json` and journal rows (e.g. an asset `wasGeneratedBy` operation `op_id`, which `used` package versions and was `associatedWith` provider/model). Do not adopt RDF/PROV-O tooling.

### 1.5 Media versioning and storage

- **Git LFS** (MIT; v3.8.1) stores pointers in git and content on the git host's LFS server. Large-media history accumulates on the remote and counts against host storage/bandwidth quotas [REPORTED]. It also couples the media store to the code remote. Skip.
- **git-annex** (AGPL-3.0; 10.20261113): content-addressed keys, symlink or unlocked pointers, `whereis` location tracking across remotes, `fsck` verification [general project documentation; REPORTED]. Excellent ideas, heavy tool for a single operator who also opens files from Windows.
- **DVC** (Apache-2.0; 3.67.1, 2026-03-31; repo now `treeverse/dvc`) [VERIFIED redirect]: lakeFS acquired the DVC project from Iterative in November 2025 [REPORTED, lakeFS/DVC announcements]. `.dvc` pointer files with hashes in git, content in a cache/remote; pipeline features target ML. Skip the tool; the pointer-file pattern is what library packages already do with digests.
- **Plain content-addressed store + manifest (C's choice, D9)**: `~/studio-data/media/sha256/<ab>/<digest>.<ext>`, immutable files, referenced by digest from package/lock/manifest JSON. It is the minimal common core of git-annex, DVC and LFS without their tooling. Missing pieces we must supply ourselves: verify (fsck), location tracking (which backups hold which digests), and garbage collection reachable-from-retained-locks (doc 11 section 12).

### 1.6 Backups for `~/studio-data` on WSL2: restic vs borg vs rclone

| Criterion | restic v0.20.0 | Borg 1.4.5 (2.0 beta) | rclone v1.76.0 |
|---|---|---|---|
| Model | Snapshots, dedup, encryption | Snapshots, dedup (content-defined chunking), encryption | File sync/copy, no snapshots by default |
| Backends | Local, SFTP, REST server, S3-compatible, B2, Azure/GCS, any rclone remote [VERIFIED README] | Local or remote host via ssh with borg installed there [VERIFIED README]; cloud stores only in 2.x beta [ASSUMPTION from beta notes] | ~70 providers [REPORTED] |
| Fit for immutable `media/sha256` | Good (dedup is mostly moot because files never change; cheap incremental) | Good locally, awkward off-host without a borg server | Very good: `rclone copy --immutable` refuses to overwrite modified files [VERIFIED flag exists in rclone docs] and leaves a browsable 1:1 mirror |
| Fit for mutable parts (projects/, ops/journal.sqlite, git-ignored text) | Good (point-in-time snapshots) | Good | Weak (no history unless `--backup-dir`) |
| Windows interplay | Native Windows build exists; in WSL2 run the Linux binary against ext4 paths | Linux only (fine inside WSL2) | Native both sides |

Recommendation: **restic as the primary backup** of the whole `~/studio-data` (exclude caches and rejected attempts after acceptance), with the SQLite journal captured via `sqlite3 journal.sqlite ".backup ..."` (or the Python `Connection.backup` API) before the snapshot so the copy is consistent [ASSUMPTION: standard SQLite practice]. **rclone `copy --immutable` as a secondary off-host mirror of `media/sha256` only**, because a plain digest-named mirror stays readable without any backup tool. Borg: skip (remote requirement, 2.0 not stable). Dependency order: choose targets (owner, doc 11 open item) -> restic repo init with a password the agent cannot read -> first snapshot -> restore test of one published episode to a different path (D21 restore test) -> add rclone mirror -> `python -m studio report` lists digests missing from the mirror (location tracking borrowed from git-annex `whereis`).

### 1.7 Reproducible generation: ComfyUI workflow embedding and seeds

- ComfyUI's `SaveImage` writes the executed `prompt` graph and `extra_pnginfo` (the UI `workflow`) as PNG text chunks: `metadata.add_text("prompt", json.dumps(prompt))` and `metadata.add_text(x, json.dumps(extra_pnginfo[x]))` [VERIFIED, `nodes.py` lines 1711-1716 on master, 2026-12-01]; docs have a page "ComfyUI Workflow Metadata in Output Files" [VERIFIED, docs.comfy.org navigation]. Dropping such a PNG into ComfyUI restores the graph.
- Borrow: for any local generation route, store the exact workflow JSON as its own media digest and reference it from `asset_manifest.assets[].generation_summary`/prompt reference; record `seed` and `model` in the existing fields. Keep embedded metadata in archived originals (do not strip on ingest).
- Limits: a seed plus workflow reproduces output only with identical model weights, node versions and often the same GPU/driver stack [ASSUMPTION]. Hosted APIs generally do not guarantee seed determinism [ASSUMPTION]. Therefore C's reproducibility rule (N2: re-assemble from stored media, never by re-generation) is correct; seeds are diagnostics, not the reproduction mechanism.

### 1.8 AI video automation projects

| Project | What it does [VERIFIED README unless marked] | What it gets wrong for this studio | Reusable idea |
|---|---|---|---|
| MoneyPrinterTurbo | Topic -> LLM script -> stock clips from Pexels/Pixabay/Coverr or local/OpenAI-compatible images "still or slow zoom" -> many TTS options -> subtitles from TTS timestamps or Whisper with word-level styling -> "one-click cross-platform publish" to TikTok, Instagram, YouTube Shorts with LLM-written titles and hashtags | No approval gates; template look ("mass-produced", "made with a template with little to no variation" is YouTube's own inauthentic-content wording [REPORTED via search summary of YouTube Help 1311392; July 2025 rename, July 2026 clarification]); no character/world continuity; auto-upload | Word-timestamp caption styling (OpenMontage already has it); LLM metadata only as a draft for the owner |
| MoneyPrinterV2 | "YouTube Shorts Automator (with CRON Jobs => scheduler)", upload scripts | Unattended scheduled publishing contradicts N6 and D13 | None |
| ShortGPT | "LLM oriented video editing language", stock sourcing, voiceover, captions | Dormant since 2025-02-10 | An editing DSL; OpenMontage's `edit_decisions` already covers it |
| NarratoAI | LLM "film commentary" tool: script, auto-cut of existing film footage, dubbing, subtitles | Built around third-party footage: rights risk; not animation | None |
| RedditVideoMakerBot | Reddit thread -> TTS + screenshots over background video | Low originality by design: "The only original thing being done is the editing and gathering of all materials"; deliberately "won't attempt to upload ... for the sake of avoiding any sort of community guideline issues" | Its no-upload stance mirrors D13 |
| StoryDiffusion | "Consistent self-attention" for character-consistent images (SD1.5/SDXL) and a motion predictor | Research code, inactive since 2024-09, older base models | The principle "consistency is a cross-shot constraint, not a prompt" (doc 05) |

Common failure pattern [ASSUMPTION drawn from the READMEs]: they optimize throughput per topic and treat each video as independent. None has a persistent cast, world or style package, episode pinning, review gates, spend journaling or rights records. Those are exactly the parts C adds. Their strong parts (captions, TTS breadth, stock retrieval) OpenMontage already has.

### 1.9 Prompt versioning and LLM ops (Langfuse, promptfoo)

- Langfuse (v4.90.0, 2026-11-30; MIT core with separately licensed `ee/` directories; copyright ClickHouse, Inc. [VERIFIED LICENSE]; ClickHouse announced the acquisition 2026-01-16 [REPORTED]). It traces and versions prompts for applications that call LLM APIs. OpenMontage does not call LLM APIs at runtime; the prompts that matter are image/video/TTS generation prompts and director skills, which are files. Self-hosting needs several services [REPORTED]. Skip.
- promptfoo (MIT; 0.126.0, 2026-11-18; OpenAI announced acquisition 2026-03-09 [REPORTED]). A CLI to run prompt test matrices with assertions. Overkill now; the useful idea is "assertions over outputs", which in C is the advisory QA checks list in `channel.yaml` (caption safe areas, loudness, golden-frame similarity).
- C's prompt versioning: `studio/channels/<id>/prompts/<template-id>/<version>.md`, referenced by version from the lock and from `asset_manifest`; git history is the version store. No service.

### 1.10 Lightweight state stores

- **SQLite (stdlib)**: adopt for `ops/journal.sqlite` only (D11), because reservations across concurrent projects need atomic transactions; JSON files cannot do that safely (the audit found `cost_log.json`/`decision_log.json` writes non-atomic, doc 06).
- **JSON/YAML on disk + JSON Schema**: everything else (channel, packages, locks, lineage, approvals, catalog). Diffable and agent-readable; matches OpenMontage artifacts.
- **DuckDB** (MIT; v2.0.1): adopt later for the analytics phase as a query engine over exported YouTube Studio CSV and the catalog JSON (no server, no persistent second source of truth: the DuckDB file, if any, is a disposable cache).
- Rule: one authority per fact. Files are the authority for identity, pins and approvals; the journal for paid operations; YouTube exports for metrics. Anything else is a generated index.

---
## 2. How studios and YouTube animation teams organize, mapped to architecture C

Evidence quality note: official process pages exist for Kurzgesagt; BibleProject and series-bible/model-sheet sources reached me only as search summaries [REPORTED]; Blender Studio's pipeline pages returned HTTP 403.

| Practice | What professionals do | Evidence | Where it lives in C |
|---|---|---|---|
| Show / series bible | World, setting, key locations, characters, tone, audience age, music; the show's "creative north star" | [REPORTED] series-bible guides (Pixune, AnimationXpress) | `studio/channels/<id>/bible.md` (editorial promise, audience, tone, boundaries) + `director-notes.md` (rules injected into stage directors) |
| Style guide | Model sheets bound together with color guides, background guides, logo/font specs | [REPORTED] model-sheet and style-guide sources | Tokens in `styles/custom/<id>.yaml` (existing playbook schema); executable look in `remotion-composer/src/channels/<id>/` kit; prose rules in `director-notes.md` |
| Style chosen per series, not per studio | BibleProject varies style by content and budget (painterly for poetry, comics for narrative, doodle styles when cheaper) | [REPORTED] BibleProject interviews/blog | A channel may declare several formats/series with their own playbook pin in `channel.yaml.formats[]`; the lock pins the one used. Relevant for the Christian-stories channel |
| Character model sheets / turnarounds | Standard angles, expressions, proportions; solve design before animation; keep characters on-model across artists | [REPORTED] model-sheet sources; Kurzgesagt "Our trademark are quirky and relatable characters" [VERIFIED] | `library/characters/<id>/<version>/package.yaml`: turnaround and expression sheet by digest, palette hex, proportions, forbidden changes; maps 1:1 to `character_design.characters[]` |
| Asset library | Typed assets (characters, props, sets/environments, FX) managed separately from shots | Kitsu "Manage Asset Types / Manage Assets" [VERIFIED docs index] | `library/{characters,environments,props,voices,music,elements}/` per channel + `studio/shared/library/` |
| Episode breakdown and casting | Break script/storyboard into shots; cast asset versions into each shot | Kitsu "Breakdown & Casting" [VERIFIED docs index] | `scene_plan` (stock artifact) lists scenes and character ids; `episode.lock.json` pins exact package versions; casting report generated by `python -m studio report` |
| Work files vs published versions | Artists iterate in work files; "publish" creates an immutable version others consume | [REPORTED] OpenPype/AYON practice | Project workspace = work; library package `approved` version = publish (immutable, D4); promotion only by owner |
| Versioning of large files | Studio asset store separate from code; versions immutable | [REPORTED]; Git LFS/annex/DVC docs | Content-addressed `~/studio-data/media/sha256/`; git holds text + digests only (N4) |
| Dailies / review | Collect specific versions into a playlist; review with notes; client-facing playlists separate | Kitsu playlists [VERIFIED docs index]; OpenRV exists as player | Backlot board + `review/index.html` side-by-side (owner memory rule); stage gates in manifest; approval receipt records the preview digest reviewed; rough-cut gate (D8) is the "animation dailies" equivalent |
| Voice and timing first | Kurzgesagt: "his voiceover sets the timing for the animators" | [VERIFIED kurzgesagt.org/youtube] | Script approval -> VO with word timestamps (`elevenlabs_tts`) -> timing drives scene_plan and edit; voice packages pin voice id/model/settings |
| Research and sourcesheet | Kurzgesagt reads primary sources, consults experts, publishes a sourcesheet per video | [VERIFIED kurzgesagt.org/youtube] | `research_brief` artifact; for the science channel the release package carries a sources list for the description; script gate includes fact check |
| Parallel production | Kurzgesagt works on two to four videos at various stages [REPORTED secondary]; BibleProject 10-12 artists in teams with several videos in production [REPORTED] | as cited | Independent project workspaces, immutable pins, per-project write lock (D19); owner review capacity is the real limit |
| Continuity | Model sheets and shared references keep multiple artists consistent; continuity checked against references | [REPORTED] | Golden frames / approved references per package; `continuity reviewer` read-only subagent; `lineage.json` for Shorts derived from long-form; consistency QA via `lib/clip_embedder.py` (advisory) |
| Per-video custom music and sound | Kurzgesagt: "Each Kurzgesagt gets its own specifically composed soundtrack" | [VERIFIED] | Channel `library/music` holds recurring motifs/stingers; per-episode music remains an episode asset with rights recorded |

Takeaway: every practice above already has a slot in C; none requires a database. The one adjustment suggested by evidence is the BibleProject pattern: allow more than one visual format per channel (pinned per series/format), rather than assuming one playbook per channel.

---

## 3. Architecture comparison and independent audit of doc 11 scores

### 3.1 The four options, compactly

```mermaid
flowchart TB
  subgraph A[A config-only shared pipeline]
    A1[one pipeline + stock directors] --> A2[channel.yaml values only]
  end
  subgraph B[B pipeline per channel]
    B1[pipeline_defs/horror-*.yaml + own directors] --- B2[pipeline_defs/bible-*.yaml + own directors]
  end
  subgraph C[C hybrid - chosen]
    C1[shared workflow families + gates] --> C2[channel pack: yaml, bible, notes, library, kit]
    C2 --> C3[episode lock pins]
  end
  subgraph D[D separate studio repo]
    D1[studio repo] -->|pins| D2[OpenMontage as dependency]
  end
```

| Dimension | A config-only | B per-channel pipelines | C hybrid | D separate repo |
|---|---|---|---|---|
| Channel identity lives in | YAML values | Pipeline manifests + forked director skills | `studio/channels/<id>/` + playbook + kit | Studio repo |
| Executable identity (kit) | Not expressible | Per pipeline | Channel kit dir | In studio repo, but atelier entries must sit in composer tree |
| Registries | Shared, keyed by channel | Duplicated per channel (risk of drift) | Per-channel library + shared; one format | As C |
| Prompt versioning / provenance / journal / approvals | Shared | Copied per pipeline | Shared studio layer | Shared studio layer |
| Upstream-merge risk | Low | High (many new manifests diverge from stock) | Low-medium (few small patches + new files) | Lowest in core, highest in integration |
| Channel #4-#10 | Cheap to add, but the look converges to template; matches YouTube's "little to no variation" risk | Linear growth of pipelines; fixes must be ported N times | Add a pack; workflow family reused; new family only when process genuinely differs | As C plus version-skew management |
| Typical failure | `if channel == ...` branches in shared skills; generic look | Drift, inconsistent gates, unported fixes | Core edits creep in per channel; library curation load | Release engineering and path breakage |

External evidence for these judgments: the faceless-video tools in 1.8 are effectively A (one template, many topics) and show its quality ceiling; professional trackers (1.2) are effectively C (shared stages/task types with per-show assets and casting); B resembles studios without shared pipeline tooling, which is the situation AYON/OpenPype and Prism exist to remove [ASSUMPTION about vendor motivation].

### 3.2 Score audit

Doc 11 section 5 table (weights: Consistency 20, Quality 15, Maintainability 15, Automation 15, Cost 15, Scalability 10, Reproducibility 10), with my audit. "=" means I agree.

| | Consistency | Quality | Maintain. | Automation | Cost | Scale | Reprod. | Weighted |
|---|---|---|---|---|---|---|---|---|
| A doc 11 | 3 | 3 | 5 | 4 | 4 | 4 | 3 | 3.70 |
| A audit | = | = | **4** | = | = | = | = (see note) | 3.55 |
| B doc 11 | 4 | 5 | 2 | 3 | 3 | 2 | 3 | 3.25 |
| B audit | = | **4** | = | = | = | = | = | 3.10 |
| C doc 11 | 5 | 5 | 4 | 4 | 4 | 5 | 5 | 4.55 |
| C audit | = (as ceiling) | = | = | = | = | **4** | = (as designed; as built 2) | 4.45 |
| D doc 11 | 5 | 4 | 3 | 4 | 3 | 5 | 5 | 4.10 |
| D audit | = | **5** | = | = | **4** | **4** | = | 4.30 |

Weighted values recomputed with the same weights: A 0.6+0.45+0.6+0.6+0.6+0.4+0.3 = 3.55; B 0.8+0.6+0.3+0.45+0.45+0.2+0.3 = 3.10; C 1.0+0.75+0.6+0.6+0.6+0.4+0.5 = 4.45; D 1.0+0.75+0.45+0.6+0.6+0.4+0.5 = 4.30.

Justification per disagreement (the lead reconciles):
1. **A maintainability 5 -> 4.** Config-only stays simple only while channels differ in values. Horror (atmosphere, reveal pacing), biblical stories (scripture fidelity, recurring cast) and science (research sourcesheet, diagrams, 3D) differ in process, so differences leak into shared director skills as conditionals. Evidence: OpenMontage already needed specialized pipelines (`character-animation` adds `character_design` and `rig_plan` stages) rather than config on `animation`; strict `additionalProperties: false` schemas mean channel-specific fields force upstream schema edits.
2. **A reproducibility 3: agree only conditionally.** Reproducibility comes from episode locks + media store + journal, which are orthogonal to A/B/C. If A got the same lock/store it would be 4 (it still cannot pin a kit commit, because it has no kit). Keep 3 only if "A" means config without the lock layer; the lead should state which.
3. **B quality 5 -> 4.** A dedicated pipeline gives the best fit per channel, but quality in this system also depends on governance (gates, reviewer, QA) and fixes to it. In B those are copied and drift (doc 11 section 14 itself cites "ten drifting workflows"). Pros at studios keep shared review/QA even when shows differ (Kitsu task types and playlists are studio-wide). Max fit with decaying governance averages below C.
4. **C scalability 5 -> 4.** Doc 11 section 12 states that scaling limits are owner review capacity, storage growth (~1.1 GB per pilot Short, [VERIFIED] `du` of `projects/the-road-home`), API quotas and GPU render slots, and N8 says revisit on a second writer host. Architecture C removes the manifest bottleneck but not these; a 5 overstates channel #4-#10 on one host with one reviewer. The same applies to D.
5. **C consistency 5: agree as a ceiling.** For code-driven channels (GoodSeed kit) consistency is structurally guaranteed. For generated routes it is bounded by model capability (doc 05); C enables acceptance against references but cannot guarantee it. Relative to A/B the gap is real, so keep 5 but label it a design ceiling.
6. **C reproducibility 5: agree as designed; as built today it is 2.** The pilot did not go through `video_compose`, used ad-hoc scripts, and has unknown spend (doc 06). The score should be confirmed only after the D21 restore test passes.
7. **D quality 4 -> 5.** Packaging the studio layer in a separate repo does not change any frame, stage or gate. The cost of D is release engineering, which belongs under maintainability (already 3).
8. **D cost 3 -> 4.** No extra paid service or generation in D; the overhead is operator effort, already counted in maintainability. Cost efficiency (money per finished minute) is the same as C.

Net effect: ranking unchanged (C > D > A > B), but the C-D gap narrows from 0.45 to 0.15. The rejection of D therefore rests on one argument: atelier entries must live inside `remotion-composer/` and manifests use repo-relative paths (doc 11 DR-1). That argument is sound [VERIFIED: `video_compose.py` stages atelier entries into `remotion-composer/projects/<slug>/`, doc 11 fact table], so C remains the right choice; the lead should present the gap honestly as small and dependent on that constraint.

---
## 4. Patterns to borrow, with their exact place in C

Ordered by dependency (earlier items are prerequisites or cheaper foundations for later ones). None requires installing a service.

| # | Pattern | Source | Exact place in C | Depends on |
|---|---|---|---|---|
| P1 | Stable entity references instead of paths | OpenAssetIO problem statement | `<channel>:<kind>:<id>@<version>` in `studio/schemas/library_package` and `episode_lock`; `media://sha256:<digest>` resolved by `python -m studio media materialize` | - |
| P2 | Pointer file + content-addressed store | git-annex keys, DVC `.dvc` files, Git LFS pointers | `package.yaml` media entries (digest, size, role); store at `~/studio-data/media/sha256/<ab>/<digest>.<ext>` | P1 |
| P3 | Verify (fsck) and location tracking (whereis) | git-annex | `python -m studio media verify` (rehash) and `report` section "digests not present in backup mirror" | P2, P10 |
| P4 | Work vs publish; immutable versions with representations | OpenPype/AYON | Project workspace = work; owner promotion creates `library/<kind>/<id>/<version>/` (immutable, D4); representations = media entries keyed by role (`turnaround`, `expressions`, `thumbnail`, `voice_sample`) | P2 |
| P5 | Breakdown and casting | Kitsu | Casting = `episode.lock.json` package pins + `scene_plan` character ids; generated casting table in `python -m studio report --project <id>`; unresolved casting blocks dependent stages (D5) | P4 |
| P6 | Layered overrides and variant sets | OpenUSD | Resolution order: `studio/shared` defaults < `channel.yaml` defaults < episode lock < per-scene override recorded in `scene_plan`; wardrobe/lighting variants as named variants inside a package, not new packages | P5 |
| P7 | Playlist review with version-exact notes (dailies) | Kitsu playlists, OpenRV | Approval receipt in `projects/<id>/studio/approvals/` records the exact preview digests shown; Backlot + `review/index.html` show the set side by side; the rough-cut gate in `pipeline_defs/studio-animation.yaml` is the dailies checkpoint | P2 |
| P8 | PROV vocabulary for lineage | W3C PROV | Field names in `lineage.json` (`wasDerivedFrom` parent master digest, `used` source ranges) and journal rows (`wasGeneratedBy` op id, `wasAssociatedWith` provider/model) | - |
| P9 | Rational time ranges | OpenTimelineIO | `lineage.json` source ranges as `{start: {value, rate}, duration: {value, rate}}`, enabling a later optional `python -m studio export otio` for Kdenlive/Resolve hand-off | P8 |
| P10 | Snapshot + immutable mirror backups | restic, rclone | restic snapshots of `~/studio-data` (journal via SQLite `.backup` first); `rclone copy --immutable` mirror of `media/sha256`; restore test of one episode at a new path (D21) | P2 |
| P11 | Embedded generation recipe | ComfyUI PNG `prompt`/`workflow` chunks | For local routes: workflow JSON stored as its own digest and referenced from `asset_manifest.assets[].generation_summary`; `seed` and `model` in existing fields; originals keep embedded metadata | P2 |
| P12 | Versioned prompt templates as files | Langfuse/promptfoo idea, without the service | `studio/channels/<id>/prompts/<template-id>/<version>.md`, pinned in the lock and referenced from `asset_manifest.prompt` | P1 |
| P13 | Output assertions | promptfoo | QA check names in `channel.yaml` (loudness, caption safe area for 9:16 and 16:9, black/frozen frames, golden-frame similarity) run as advisory reviewer inputs | - |
| P14 | No unattended upload | RedditVideoMakerBot's stated stance; contrast MoneyPrinterTurbo/V2 auto-publish | Release package + export bundle; owner uploads in YouTube Studio (D13); agent records video id in `publish_log` | - |
| P15 | Per-series visual format | BibleProject | `channel.yaml.formats[]` may carry its own playbook/kit pin; lock records which | - |
| P16 | Sourcesheet per video | Kurzgesagt | Science channel: `research_brief` sources become a release-package sources list for the description; script gate includes source check | - |
| P17 | Analytics as disposable query layer | DuckDB | Later phase: DuckDB queries over owner-exported CSV in `~/studio-data/analytics/<channel>/`; outputs feed `learnings.md` proposals only after owner approval | catalog |

Explicitly not borrowed: a production-tracking server (Kitsu/AYON/Flow PT), an asset database, Git LFS/git-annex/DVC tooling, USD as a scene format, C2PA signing of masters, LLM-ops platforms, scheduled auto-publishing.

### Open questions for the lead
- Q1 Does "A" in the scoring include the lock/media layer? That determines A reproducibility (3 vs 4).
- Q2 Accept C scalability 4 (human review bound) or keep 5 as a structural score with a footnote?
- Q3 Add `formats[]` with per-format playbook/kit pins to `research/specs/channel-config-spec.md` (P15)?
- Q4 Backup targets (owner): which second physical device and which off-host provider for restic and the rclone mirror.
- Q5 Run HYPOTHESIS H-07a: check a rendered master with `c2patool` to confirm embedded credentials from provider images do not survive Remotion/ffmpeg encoding, and record the result in doc 03.

---

## Sources

Repository metadata: retrieved 2026-12-01 with `gh api repos/<owner>/<repo>`, `/releases/latest`, `/tags`, `/license`, `/readme`.
- Kitsu: https://github.com/cgwire/kitsu ; Zou: https://github.com/cgwire/zou ; docs index https://kitsu.cg-wire.com/ (fetched 2026-12-01)
- Kitsu mirrors [REPORTED]: https://www.mintlify.com/cgwire/kitsu/assets/breakdown , https://www.mintlify.com/cgwire/kitsu/features/playlists , https://www.cg-wire.com/casting-management
- Blender Studio pipeline (HTTP 403 to fetch): https://studio.blender.org/tools/user-guide/kitsu
- AYON: https://github.com/ynput/ayon-core , https://github.com/ynput/ayon-backend (LICENSE: FSL-1.1-ALv2), https://github.com/ynput/ayon-docker
- OpenPype (archived): https://github.com/ynput/OpenPype
- Prism: https://github.com/PrismPipeline/Prism
- OpenRV: https://github.com/AcademySoftwareFoundation/OpenRV
- OpenUSD: https://github.com/PixarAnimationStudios/OpenUSD (LICENSE.txt, TOST 1.0)
- OpenAssetIO: https://github.com/OpenAssetIO/OpenAssetIO
- OpenTimelineIO: https://github.com/AcademySoftwareFoundation/OpenTimelineIO ; PyPI https://pypi.org/project/OpenTimelineIO/ (0.18.1, 2025-11-09); adapters org https://github.com/OpenTimelineIO
- Kdenlive 25.04.0 release notes (OTIO import/export): https://kdenlive.org/news/releases/25.04.0/
- Git LFS: https://github.com/git-lfs/git-lfs
- git-annex: https://git-annex.branchable.com/news/ , license https://git-annex.branchable.com/license/ , PyPI https://pypi.org/project/git-annex/
- DVC: https://github.com/treeverse/dvc ; acquisition [REPORTED]: https://lakefs.io/blog/lakefs-acquires-dvc/ , https://dvc.org/blog/dvc-joins-lakefs-your-questions-answered/
- restic: https://github.com/restic/restic ; Borg: https://github.com/borgbackup/borg ; rclone: https://github.com/rclone/rclone , flags https://rclone.org/docs/ ; Kopia: https://github.com/kopia/kopia
- C2PA: https://github.com/contentauth/c2pa-rs , https://github.com/contentauth/c2pa-python
- YouTube Help, "How this content was made" disclosures: https://support.google.com/youtube/answer/15447836 (fetched 2026-12-01)
- YouTube Help, altered or synthetic content disclosure: https://support.google.com/youtube/answer/14328491 (fetched 2026-12-01)
- YouTube Help, "Captured with a camera": https://support.google.com/youtube/answer/15446725 ; launch coverage [REPORTED]: https://www.tubefilter.com/2024/10/16/youtube-transparency-disclosure-c2pa-cai-generative-ai/ , https://petapixel.com/2024/10/16/youtubes-new-content-credentials-point-toward-a-more-transparent-future-for-video-content
- YouTube monetization, inauthentic content [REPORTED via search summaries]: https://support.google.com/youtube/answer/1311392 , https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows , https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/
- W3C PROV overview (2013-04-30): https://www.w3.org/TR/prov-overview/
- ComfyUI: https://github.com/Comfy-Org/ComfyUI (`nodes.py` SaveImage PngInfo), docs https://docs.comfy.org/development/api-development/workflow-metadata
- MoneyPrinterTurbo: https://github.com/harry0703/MoneyPrinterTurbo ; MoneyPrinterV2: https://github.com/FujiwaraChoki/MoneyPrinterV2 ; ShortGPT: https://github.com/RayVentura/ShortGPT ; NarratoAI: https://github.com/linyqh/NarratoAI ; RedditVideoMakerBot: https://github.com/elebumm/RedditVideoMakerBot ; StoryDiffusion: https://github.com/HVision-NKU/StoryDiffusion
- Langfuse: https://github.com/langfuse/langfuse ; acquisition [REPORTED]: https://clickhouse.com/blog/clickhouse-acquires-langfuse-open-source-llm-observability
- promptfoo: https://github.com/promptfoo/promptfoo ; acquisition [REPORTED]: https://openai.com/blog/openai-to-acquire-promptfoo , https://promptfoo.dev/blog/promptfoo-joining-openai
- DuckDB: https://github.com/duckdb/duckdb ; sqlite-utils: https://github.com/simonw/sqlite-utils ; Datasette: https://github.com/simonw/datasette
- Kurzgesagt process: https://kurzgesagt.org/youtube/ (fetched 2026-12-01); secondary [REPORTED]: https://www.gigazine.net/gsc_news/en/20200217-science-animation-making/
- BibleProject [REPORTED]: https://bibleproject.com/podcasts/how-we-made-the-10-commandments-video-series/ , https://aiandfaith.org/animating-the-stories-and-themes-of-the-bible-an-interview-with-jon-collins-and-tim-mackie/ , https://bibleproject.com/blog/bam-pow-biblical-narrative-how-to-read-the-bible
- Series bible / model sheets [REPORTED]: https://pixune.com/?p=81625 , https://animationxpress.com/?p=1625960 , https://Www.wikipedia.org/wiki/Model_sheet , https://maddogmovies.com/2025/01/17/animation-style-guides/
- Internal: `research/11-recommended-architecture.md`, `research/_consult/agreement-ledger.md`, `research/06-openmontage-capability-audit.md`, `research/05-character-and-visual-consistency.md`, `docs/ARCHITECTURE.md`, `lib/checkpoint.py`, `schemas/artifacts/*.schema.json`.
