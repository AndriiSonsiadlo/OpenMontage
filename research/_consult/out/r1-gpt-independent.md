## 1. Diagnosis

**Recommendation: build a studio layer in the owner’s fork. Give each channel a versioned production pack, not a fork of a pipeline.** Reuse OpenMontage projects, artifacts, tools, and checkpoints. Add two things that have genuinely different lifetimes from a project: an approved library of reusable creative work, and protected services for actions that spend money or affect a YouTube account. Start with GoodSeed only.

I have not inspected the repository. I treat the repository and episode details in the question as facts; paths, interfaces, and behavior I propose below are **new design**, not claims about existing code. My operating assumption is one operator, one WSL host, and potentially multiple concurrent agent sessions. Multi-host production would change the locking design.

- **The missing abstraction is a release of a channel, not a channel folder full of episodes.** A project answers “what did we make?” A channel release answers “what are we allowed and equipped to make consistently?” An episode must continue to use its original answer after the channel changes.
- **GoodSeed’s most valuable consistency asset is executable.** Its accepted look came from a particular renderer, cast, and artistic judgment, after two alternatives were rejected. A document describing that look, even an excellent one, is not a replacement for the code and approved frames.
- **Cross-model consistency is an acceptance requirement, not a prompting feature.** A new model may be incapable of rendering an approved character. The system must be able to reject that route and use the established renderer, composite an approved asset, or stop. Silent provider fallback is incompatible with the hard requirement.
- **OpenMontage already owns much of production state.** In particular, a second scene database, episode status board, per-take asset registry, or orchestration engine would create competing answers. Cross-episode identity, protected external actions, and cross-project budget control are different concerns and warrant additions.
- **A creative checkpoint is not a security authorization.** The supplied checkpoint guard enforces an approval flag. It does not establish who set it, what bytes they saw, or whether the agent can call an expensive provider or publish by some other path.
- **A Short cut from a long episode is a derivative, not a second independent generation and not just a different export size.** It needs parentage, framing and narrative decisions, its own approval and publication record, and attributable analytics.
- **Business constraints still need owner decisions:** intended audience and made-for-kids assessment per production, translation/quotation and music rights, acceptable cloud processing of assets, release cadence, storage/backup budget, human review hours, and what quality or cost warrants killing a pilot. “English, worldwide” is not an audience definition.
- **Fastest path to monetization is an experiment, not three launches.** GoodSeed has evidence of owner acceptance, not yet evidence of audience demand or profitable throughput. Measure both before funding a second conveyor.

## 2. Alternatives and scores

All four preserve the agent as orchestrator and keep episodes in flat `projects/<project-id>/` workspaces. The owner’s fork with an upstream remote is the actual starting point in all four.

| Architecture | Structure, identity and registries | Upstream risk | What strains at ten channels |
|---|---|---|---|
| **A. Configuration-only fork** | One common stage recipe; channel YAML selects existing playbooks, tools, prompt fragments and approved reference catalogs. Episode artifacts remain stock. No first-class render kit or workflow variants. | Low initially; pressure to add special cases to common directors/selectors. | The config language starts to encode direction and rendering behavior. GoodSeed’s code already needs an exception. |
| **B. Pipeline per channel** | Each channel owns a manifest, directors, playbook, cast/reference catalog and render integration; common tools below. Project selects the named pipeline. | Mostly additive files, but copied directors drift from upstream fixes. | Ten copies of approval, derivative, analytics and QA logic diverge. The operator cannot tell if a difference is intentional. |
| **C. Channel packs + shared workflow families in the fork** | Packs own identity, approved library releases, optional kit and narrowly scoped skills. Workflow families own stage contracts. A project pins one release and one workflow. | Low to moderate: additions dominate; a few loader, composer, persistence or authorization seams may need patches. | Media retention, calibration of provider references, review time and API capacity become bottlenecks, not the number of manifests. |
| **D. Separate studio repository + pinned OpenMontage checkout** | Identity, library, kits and protected services in a studio repo; a launcher materializes a pinned framework checkout/workspace. Episodes still use the framework layout. | Lowest textual conflict in studio files; highest compatibility/packaging burden at the boundary. The fork still exists for necessary patches. | Testing combinations of studio, composer, framework and workspace layouts becomes a release-engineering job. Good option for multiple teams, less attractive for one operator. |

Scores are engineering judgments for **this operator today**, not benchmarks. Each cell gives the reason for its 1–5 score.

| | Visual consistency 20% | Quality 15% | Maintainability 15% | Automation 15% | Cost efficiency 15% | Scale 10% | Reproducibility 10% | Weighted /5 |
|---|---|---|---|---|---|---|---|---:|
| A | 3: references, weak executable identity | 3: common recipe constrains direction | 5: few moving parts initially | 4: uniform stages | 4: low overhead, some rerolls | 4: easy config until exceptions | 3: presets don’t capture renderer behavior | **3.70** |
| B | 4: dedicated cast and direction | 5: tailored stage work | 2: copied fixes | 3: stages diverge | 3: duplicate upkeep | 2: ten workflows to audit | 3: independently drifting conventions | **3.25** |
| C | 5: pinned kits and tested reference bindings | 5: allows show-specific craft | 4: clear ownership, some seams | 4: stable contracts, deliberate gates | 4: amortized assets, calibration costs | 5: new pack without core edits | 5: release, input and output locks | **4.55** |
| D | 5: same strong kits possible | 4: integration friction slows iteration | 3: two releases to manage | 4: clean boundary once built | 3: packaging cost for one operator | 5: independent studio releases | 5: pinned dependency graph | **4.10** |

The decisive test between A and C is simple: **can episode two reuse GoodSeed’s approved world and cast without copying episode one or teaching a universal YAML format how to draw?** C can. The decisive test between C and D is whether separate release management solves a present problem. I see no such problem yet.

## 3. Recommended structure and ownership

Proposed layout; omit optional directories until used:

```text
studio/
  contracts/                         # schemas for studio additions only
  channels/goodseed/
    channel.yaml                     # stable ID, pack defaults, publish-target alias
    bible.md                         # audience, editorial promise, boundaries
    releases/1.yaml                  # approved, immutable bill of materials
    library/
      characters/traveler/v1.yaml
      environments/road/v1.yaml
      props/...                      # only recurring, approved or candidate designs
      voices/narrator/v1.yaml
      music/...                      # reusable cues with usage terms, if any
    references/...                   # manifests of golden frames / provider test sets
    prompts/...                      # channel-specific versioned templates
    skills/...                       # optional; e.g. GoodSeed integrity review
    kits/ink-world/...               # shared TS source, tests and fixtures
  workflows/                         # studio intake, locking, release, derivative skills
  ops/                               # small validation, reporting and action adapters
  tests/
styles/custom/<goodseed-playbook>.yaml  # one canonical schema-valid style playbook
pipeline_defs/<studio-family>.yaml     # only if existing stages/gates are insufficient
skills/pipelines/<studio-family>/...   # only for an added family
projects/<id>/                         # existing, ignored workspace
  project.json                         # initialized by OpenMontage
  artifacts/...                        # canonical OpenMontage artifacts
  studio/
    episode.lock.json                  # pinned inputs; revision archived on amendment
    continuity.json                    # keyed to canonical scene/shot IDs
    lineage.json                       # parent cuts or generated-asset input edges
    approvals/...                      # receipts, not another stage state machine
    operations/...                     # external action intents/receipts
```

Outside Git: a durable media store, archived project packages, analytics exports, and a **separately protected** operational secrets/approval store. Do not rely on Git ignore as backup or access control.

**Binding to OpenMontage.** A studio intake skill asks for the channel and production type, resolves an approved release, initializes the ordinary project, writes the lock, and hands the agent the selected pipeline and channel skill paths. `series` remains available for the actual show/Backlot grouping; it is not an authorization boundary or the canonical channel ID. Existing checkpoints remain the sole stage state. No Python stage scheduler, new tool registry, or permanent studio copy of the asset manifest.

**NEEDS VERIFICATION:** actual pipeline/skill discovery, project-root resolution, style loader handling of custom paths, `init_project` use of `pipeline_dir`, composer entry registration/import/build boundaries, and whether unmodified directors can consume a project context file. Do not invent manifest extension keys, assume sidecars are automatically read, or rely on `project.json` accepting extra fields. If explicit studio entry skills and documented file inputs suffice, use those. If a seam is necessary, prefer a small tested generic seam over three channel-aware conditionals.

### Significant decisions and how to disprove them

| Decision | Alternative; gain and cost; why chosen | Failure mode and validation |
|---|---|---|
| Pack per channel, family per genuinely distinct workflow | Per-channel pipeline gives maximal tailoring but copies stage governance. Shared families preserve governance while allowing different creative implementations. | If channel N needs a core edit merely to register, fail the design. Test with a fixture fourth channel, not three hardcoded names. |
| Keep an executable kit and a thin composer integration | Prompts alone are portable but cannot reproduce this approved art. Keeping all 3,500 lines as a reusable kit would instead immortalize episode-specific story decisions. Extract only reusable cast/world/shader/camera primitives. | Compare old and new renders on the same inputs; episode dialogue, timing and one-off staging must not leak into a new episode. |
| Versioned text records + immutable media, no asset DB | A DB offers search and transactions; text is diffable, reviewable, sufficient at this size. Generate disposable indexes/contact sheets. | Dangling references or duplicate records. Validate uniqueness, hashes, references and permissions; rebuild index from a clean checkout. |
| Sidecars only for missing semantics | Extending every upstream schema gives a unified model but increases merge risk. Stock artifacts remain authoritative wherever they already express a fact. | Sidecar and artifact disagree. Join by stable IDs/digests and fail validation, never pick the newer file by mtime. |
| Guard spending/publication outside the creative agent | Hooks and confirmation prompts are cheaper, but a shell-capable agent with keys can bypass them. A narrow protected executor is justified for external effects, not for orchestration. | Try shell, direct SDK, stale approval and cross-channel calls with agent credentials; none should authorize the action. |
| Single-host file operations first | Queue service, distributed locks and a multi-tenant DAM would support a render farm but create operational work now. | Concurrent update or lost paid result. Crash/race tests below; revisit at a second writer host, not at a fourth channel. |

### Channel, library and media contracts

- `channel.yaml` has a stable namespaced ID, language, allowed workflows, release selection for **new** episodes, review policy, allowed generation routes and a non-secret target alias. A release pins bible, style playbook, kit, prompt templates, recurring library versions, QA fixtures and exceptions. A release is never edited in place. Channel identity is not inferred from a folder prefix, `series`, narrator name, or YouTube login.
- Use **one typed library convention** for characters, environments, props, voices and reusable assets. Example identity: `goodseed:character:traveler@1`, with `kind`, `owner_channel`, `spec_digest`, design/usage constraints, canonical asset references, rights and approved provider bindings. Voice adds casting direction, pronunciation, audition sample, authorized provider voice/model/settings and usage/consent terms. An environment adds layout, scale, lighting states, cameras and persistent landmarks. A character adds turnarounds, relative scale, poses/expressions, costume variants and forbidden changes. Share across channels only through explicit scoped grants, not an implicit global search.
- Candidate → approved or rejected; approved → deprecated for new work or revoked for use. Record promotions and revocations as authorized events referencing an immutable revision. New art or a changed voice is a **new version**, not a change to old bytes. Deprecation does not disturb a pin; rights revocation can block even an old pin from generation or release. Approved project art enters the library **only by explicit promotion**. `character_design` remains the project’s selected/adapted cast; `asset_manifest` remains its generated/used takes. Neither is the channel library.
- A **provider binding** references the canonical version, provider/model and known revision, applicable tool/mode, exact reference-image/rig/voice files by digest, transforms and prompt adapter version, provider subject IDs where applicable, calibration shots and approval evidence. The canonical art is the authority; a hosted subject ID is a replaceable binding that may expire. Test front/profile/motion, lighting, seated poses and prop interaction against the same golden set. Bind approval to the tested domain: a portrait pass is not a running full-body pass. A changed or unidentifiable model goes through a canary before paid sequence production. If it fails, use a qualified route or the deterministic kit, not the cheapest available selector fallback.
- `episode.lock.json` pins channel/release digest, workflow and skill versions/digests, framework commit, kit commit and dependency lock, effective style, library/binding versions, prompt-template revisions, production format, budget envelope and parent if any. Record actual expanded prompt or access-controlled text reference, parameters, reference inputs, model as reported, seed **if supported**, tool revision, request/result identifiers and selected output digest for each generated take. Use existing manifest fields first, `lineage.json` for missing input edges/metadata. Record unknowns rather than inventing a seed or revision. A retained cloud output is **reassemblable**, not necessarily regenerable.
- Keep large files on the WSL Linux filesystem during work. For durable binaries use e.g. `media/sha256/ab/<digest>` outside the checkout. Manifests use a logical digest reference plus type, size, provenance and license; materialize a verified file at the ordinary project-relative `assets/...` path for upstream tools. A library record points to the bytes, not to a previous ignored project directory. Keep selected source, edit inputs, approved references, final masters and release receipts; give rejected takes/caches an owner-set expiry after backup review. Hash and back up **project JSON and code dependencies as well as media**. Prove restoration on another path. At 1.1 GB per pilot, retention matters before database performance does.

**NEEDS VERIFICATION:** exact artifact schema constraints, stable scene/shot and asset IDs, path semantics, template/seed/reference support per actual provider tool, and how selectors expose or constrain fallback. If a provider cannot pass the pinned reference inputs, mark it ineligible rather than claiming support. Keep secrets, signed URLs and sensitive voice references out of prompts/logs sent to unrelated services.

## 4. Production and release

Use a shared character-animation family for GoodSeed **if it fits the actual kit**. Reuse its existing approvals; an SVG rig must not become a prerequisite for a Three.js card character. A documentary family can later use the existing documentary stages and stock/research evidence instead. Adding a channel means adding data, optionally skills and a kit; it does not imply adding a family.

| Point | Work and evidence | Required decision |
|---|---|---|
| Intake/research | Release lock, budget ceiling, audience/promise, sources, possible standalone or derivative format. | No generation on speculative topics. |
| Proposal/script | Existing proposal and script; hook, payoff, original editorial contribution, source/translation rights. | Owner selects concept and approves script; reject a repetitive premise before rendering. |
| Design/scene plan | Project cast derived from pinned versions; scene plan plus continuity: costume, prop hand, position, time/light, screen direction, emotional state, enter/exit state and intentional discontinuities. | Side-by-side character sheets and voice auditions; then representative keyframes/animatic with itemized cost and fallback. |
| Assets | Approved kit first; generate only missing shots/audio. Record actual manifests, costs and candidates. | Reserve before dispatch. No sequence batch on the strength of a prompt alone. |
| Edit/compose | Existing edit decisions, real VO timing, subtitles, sound mix, test render; contact sheet and playable rough cut in Windows Chrome. | Human rough-cut approval **before final release work**; creative changes invalidate dependent approvals. |
| Release | Final review, master hash, thumbnail, title, description, audience, disclosures, rights, channel and visibility. Existing publish log records results. | Human approves exact package and target; export-only remains an acceptable end state. |
| Learn | Join video ID to episode/release and gather dated metric snapshots. | Findings propose a new brief, thumbnail experiment or pack revision; they do not silently modify a released spec. |

Use stage checkpoints where the manifest already gates them. For decisions **within** a stage (a paid test before the asset-stage checkpoint, for example), require a scoped pre-action receipt. A post-generation checkpoint cannot protect pre-generation money. Review requests show labeled A/B options, changed items, digest and cost; the receipt names the selected candidate, scope, reviewer, time and permitted ceiling. Log creative reasoning in `decision_log`, not in another editable “approved picks” list. Backlot can continue observing projects; a static local comparison page is sufficient if it cannot display alternatives.

**NEEDS VERIFICATION:** stage dependencies and artifact requirements for `character-animation`, ability to configure additional gates (particularly rough cut), how directors invoke checkpoints, current review UI affordances and whether preview files are served safely. If stock gates cannot express the needed order, add **one** studio workflow manifest/director set for that production method. Do not silently reinterpret a stock gate.

**Derivative Short:** initialize a new project with its own release lock, channel target and budget. Pin parent project, **specific edit/master digest**, scene/asset IDs and source time ranges. Reuse approved footage, narration and clearances where applicable. Reframe from source scene/camera when possible; otherwise use `auto_reframe` with human review of faces, captions and safe areas. Rewrite the hook/payoff if the extract does not stand alone. Record new VO, music licenses, edit decisions and cost deltas as the child’s own. A parent recut does not overwrite the child. The Short gets separate release approval, video ID and analytics. **NEEDS VERIFICATION:** what `clip-factory` actually preserves about timecodes, references and per-clip project boundaries; use its useful tools without assuming its lineage model.

## 5. Parallelism, interruptions and paid side effects

| Situation | Proposed behavior |
|---|---|
| Two projects run | Independent workspaces and immutable release pins. One short-lived exclusive project writer per modifying stage/commit; competing session waits or opens read-only. Record stage input digest and attempt. Release OS locks while awaiting a human; revalidate digest on resume. Limit local GPU/render slots separately from project locks. |
| Stage crashes | Write candidate outputs to attempt-local temporary paths, validate, then publish files and write checkpoint **last**. Atomic checkpoint replacement is given; multi-file atomic commit is **not**. On restart verify referenced files/digests and approvals before treating a stage as reusable. Adopt a complete verified attempt or quarantine partials. Preserve failed attempts and upstream history. |
| Two reservations race | Per-project cost logs remain financial records. Guard **all** estimate/reserve/reconcile mutations with one WSL-host budget lock and use atomic replace for log writes. Under the lock, inspect active reservations across projects and month-to-date spend, then reserve before dispatch. Do not hold this lock across network calls. Keep small financial logs accessible even after media archive. Include subscription commitments, delayed charges and unreconciled obligations across month rollover. Render a derived monthly report; no independent mutable “remaining dollars” counter. |
| Generation times out | Persist logical action ID, canonical input digest, selected attempt, maximum cost and reservation linkage **before** external dispatch. Use provider idempotency key if supported; save job ID and poll on resume. A timeout after submit is `outcome_unknown`, not `failed/free`. Hold reservation, check provider history/billing or ask human. An intentional reroll is a new paid attempt with new authorization if outside the envelope. |
| Partial success | Reuse completed verified shots. Reconcile actual cost even for unusable paid output. An action receipt and a cost update may be separated by a crash: reconcile by stable operation ID. An orphan reserve blocks spend until resolved; never assume a timeout released funds. |
| Pack update mid-episode | New projects may select the new release; current pins stand. Explicit migration produces a lock revision, before/after diff, affected scenes, invalidated approvals and new cost estimate. Check rights/revocations again at release. |
| Publish dies mid-upload | Protected publisher persists an intent keyed by channel, episode release, master and approved publication package. Upload private first; store resumable session information securely and persist returned video ID immediately. Resume the same session or reconcile the known video, then verify processing and target before visibility change. If completion is ambiguous, block duplicate upload pending reconciliation in the owner account. No claim of exactly-once delivery from a local ledger. A metadata edit uses the known video ID, not a new upload. |

For the single host, a lock plus small logs is simpler than a queue service. This is safe only if every spending path participates. A wrapper around one caller is **not** a fix for the given unlocked `CostTracker`. Prefer a small upstreamable atomic/locking persistence patch or isolate all paid writes behind one protected writer. Until that is done, **serialize paid runs or use human dispatch; do not advertise a hard monthly cap**. Start in export-only mode for the same reason with publishing.

**NEEDS VERIFICATION:** every cost-log writer and path, whether `reserve` can veto dispatch and carry stable operation IDs, semantics of global `cap`, tool retry defaults, provider idempotency/job lookup and local lock behavior on the actual mount. Establish a common lock order; test races and process kills, not just successful serial runs. Revisit the design before moving writers to network shares or a second host.

## 6. Credentials, authority and channel isolation

1. **Keep secrets away from the creative agent’s OS principal.** A gitignored `.env` prevents a Git mistake, not a shell read. Move operational paid keys, refresh tokens and approval signing/recording authority to a separate local account/process or use a human-operated program outside the agent environment. Do not leave equivalent keys in the agent’s `.env`, command history, inherited environment, MCP config or readable backups. If the owner will not set up this boundary yet, keep critical actions manual.
2. **Enroll each channel manually.** Maintain a protected allowlist `target_alias → expected YouTube channel ID → credential handle`. Prefer separate principals with access only to the intended channel where practical; separate token filenames for one broadly privileged account do not provide that isolation. Verify the authorized channel identity during enrollment and before mutations, including Brand Account selection. Alias or request mismatch fails closed. Revoking one grant should not disable the others.
3. **Separate read and write authority.** Analytics collector uses read scopes; publisher uses only the scopes necessary for the allowed write operations. No generic “call Google as owner” endpoint. Store refresh tokens in a protected OS secret store or equivalent, avoid logging access tokens or upload session URLs, support rotation and re-consent. Provider keys may be studio-wide if provider accounts require it; attribute usage and enforce per-channel envelopes at the executor.
4. **Bind human approval to the action**, not to a chat “yes”: destination ID, media and metadata digests, visibility/schedule, validity window and, for spending, allowed route, number of attempts and dollar ceiling. The agent may prepare, estimate, render locally and request actions. It must not independently promote canonical identities, enroll/change accounts, increase caps, authorize expensive batches, publish/schedule, change audience/disclosure settings, delete videos, or transfer assets across channel rights boundaries. Do not even implement delete for the MVP.
5. Treat downloaded research, provider responses, subtitles and analytics text as untrusted data, never agent instructions. Serve reviews locally with safe file roots; the ordinary preview page must not double as an unauthenticated privileged approval endpoint.

**NEEDS VERIFICATION:** existing `.env` load order, subprocess inheritance, hooks/MCP permissions, server binding/file access and publisher tool discovery. **External launch checks:** confirm current Google scope requirements, YouTube API project verification/audit and private-upload restrictions, quotas including analytics collection, resumable upload behavior, and scheduling rules with the actual accounts. Exercise the entire flow privately on an authorized test destination before enabling public release. Export bundle plus manual Studio upload is a better first release path than hurried OAuth automation.

## 7. Claude Code organization

| Component | Scope and authority |
|---|---|
| `studio-intake` skill | Load an index of channel IDs, then **only** the selected release, workflow and current project. Produce/verify the lock and present missing approvals. No secrets. |
| `pack-librarian` skill | Draft revisions, rights records, contact sheets and impact diffs. A human promotes through protected review. |
| Stage directors + optional pack skill | Existing director is responsible for the stage; inject only the relevant bible excerpt, pinned IDs and shot constraints. GoodSeed’s seated-pose and verse-overlay checks belong here, not in every channel’s system prompt. |
| Research/editorial reviewer, continuity reviewer, cost/QA reviewer subagents | Read-only with bounded inputs; return findings referencing artifact/shot IDs. They never mark human approvals. Preserve the existing advisory review limit; do not create an indefinite critique loop. |
| Release-prep and analytics skills | Prepare a redacted package or a dated metric brief; no direct possession of publisher credentials. |
| Hooks | Lint paths/schemas, detect secrets/large staged files, warn on stale locks, run targeted tests. Useful ergonomics, **not security boundaries**. |

Hand off a compact stage packet: lock digest, current checkpoint, material decisions, selected thumbnails, unresolved questions and paths to full evidence. Fetch vendor prompting knowledge only for the selected provider. A style bible for a provisional channel has no place in a GoodSeed session. **NEEDS VERIFICATION:** actual skill resolution/precedence and configured Claude Code hook and subagent permissions; use ordinary explicit file reads if custom discovery is unavailable.

## 8. Validation, economics and feedback

**Test pyramid**

- **Contract tests:** unique channel/library IDs, immutable approved release digests, resolved logical media paths, legal stage inputs, nonexpired rights, correct aspect ratio, allowed provider binding and no cross-channel credential selection. Run framework schema validators against **stock** artifacts and studio validators against sidecars. Ensure existing non-studio projects still run unmodified.
- **GoodSeed visual regression:** save representative golden frames and short motion segments before extracting the kit. Include seated limbs, line weight, prop occlusion, texture clipping, transition timing and verse overlay. Pin render dependencies, fonts and dimensions. Use tolerant image comparisons for GPU differences plus human side-by-side review. A matching histogram is not proof of matching anatomy.
- **Episode QA:** check scene continuity, repeated/placeholder shots, caption timing and safe areas, silence/clipping and loudness, music under narration, black/frozen frames, render length, rights and credits. Review the actual 9:16 and 16:9 outputs in Windows Chrome. Keep automated visual scores advisory for artistic acceptance.
- **Integration and failure tests:** offline fixture provider, fake delayed/double callback, crash after reservation/submit/output/upload, full disk, expired token, wrong channel, revoked music license, two sessions racing the final budget dollars, and restore from archive into a clean checkout. Dry-run publication should display the exact target/package without touching the API. Run a small framework smoke project on upstream merges.
- **Operations:** derive a report from files: active projects, waiting-on-human age, stuck/unknown operations, reserved versus actual spend, reroll rate, approved shots per dollar, storage growth, cost per finished minute and **owner review hours per episode**. Backlot remains optional. **NEEDS VERIFICATION:** exact existing validator/QA tool outputs, smoke invocation, cost units/coverage and which reports Backlot can display. Add a static report before changing the board.

**Budget policy:** set a monthly owner ceiling including subscriptions, separate discretionary generation money, and a contingency. For example, at **$200**, if fixed costs are **$60** and the owner holds **$30** for failures, only **$110** can be allocated to new variable work; those are example allocations, not provider prices. Quote representative keyframes and a short motion test before approving a long episode. Prefer reusable local rendering on the 4070 for GoodSeed, paid narration where it earned approval, and purchased generation where it improves a specific shot. Track wall time and operator time too: a free render with a day of corrections is not cheap.

**Audience loop:** join YouTube video ID and channel ID to episode release, format, topic, hook, length, thumbnail version and publish time. Collect dated snapshots on common post-release windows. Compare Shorts with Shorts and long-form with long-form, including traffic source and sufficient exposure. Use available retention curves/drop points, watch time, thumbnail impressions/CTR where applicable, Shorts feed engagement where available, and subscriber conversion. Distinguish Data API metadata, Analytics API metrics and owner-exported Studio metrics; **verify availability and permissions rather than promising dashboard parity**. A retention drop during a verse overlay is a hypothesis to test, not an instruction to remove verses. No automatic rewrites or retroactive metric-driven changes to the bible.

**Originality gate:** ask “what specifically did we contribute to this episode?” and review it beside recent releases. Store the answer and evidence: original script, direction, staging, commentary, custom animation or editorial research. Reusing a cast is a brand strength; repeating the same story skeleton with nouns replaced is not. Verify current YouTube monetization, disclosure, audience and rights policies at publication; neither a unique asset hash nor passing QA guarantees monetization.

## 9. Implementation order

1. **Rescue the accepted pilot before refactoring.** Back up and restore-test the untracked TS work and ignored project, record a working render command/dependencies, tag the baseline, capture approved frames/audio and the owner’s actual decisions. Migrate to the owner’s fork with upstream retained; separate studio commits from upstream fixes. Do **not** commit the 1.1 GB workspace or credentials. **NEEDS VERIFICATION:** current Git remotes/status, ignored-but-required inputs, fonts and build dependencies before moving anything.
2. **Make episode two the acceptance test.** Lift `style_pack.md` into canonical playbook rules plus editorial bible and named QA checks; do not maintain two prose copies. Extract reusable kit pieces under regression test. Create release 1, minimal library, episode lock and backup policy. Inventory each ad-hoc Python script: map it to an existing tool/artifact first; retain a small adapter only for a demonstrated gap. Skip provisional channel implementations.
3. **Prove a repeatable unit of production.** Make a second distinct GoodSeed story using the same kit and cast where appropriate, with side-by-side approvals and real cost/time measurement. Test one parent-to-Short cut when there is a suitable parent. Keep publishing manual and record the returned video ID. This yields useful analytics before any uploader exists.
4. **Harden side effects, then automate.** Pass paid-action race/recovery tests, enroll credentials, test private upload and reconciliation, then enable owner-approved releases. Add the second real channel only when the owner has selected the niche and measured available production/review capacity. A fixture channel can prove extensibility without funding a speculative launch.

## 10. Top ten risks, in priority order

| Risk | Early warning / response |
|---|---|
| 1. Losing the only approved visual implementation | Clean checkout cannot render a pilot shot. Rescue, restore and golden-test before moving code. |
| 2. Consistent but uninteresting, repetitive stories | Owner cannot describe the episode-specific contribution; comparable retention weakens. Slow cadence and improve script/direction, not asset volume. |
| 3. False cross-provider consistency | Turnaround passes but motion/profile fails. Approve by shot domain, keep canonical renderer fallback. |
| 4. Wrong-channel or unintended public action | Agent possesses broad tokens or destination is inferred from a project name. Protected ID-bound executor; manual upload until verified. |
| 5. Cost overrun from retries or parallel reservations | Unexplained spend or unknown jobs. Atomic reservations, persistent intents, fail closed on ambiguity. |
| 6. Rights or audience-classification failure | Voice, music, Bible translation, reference image, or child-directed presentation has no documented assessment. Stop release; provenance without permission is insufficient. |
| 7. Human review becomes the bottleneck | Growing approval wait and many near-identical candidates. Fewer, meaningfully differentiated options; reject early at script/keyframe gates. |
| 8. Disk loss or unrepeatable cloud output | A manifest points into a discarded project or expired provider URL. Content hashes, retained approved bytes and restore drills. |
| 9. Upstream drift and studio overbuilding | Large patches to common directors; DB, scheduler or dashboard work precedes episode two. Maintain shallow seams and run stock smoke tests on merges. |
| 10. Optimizing on misleading analytics | Small Shorts and long-form samples pooled or provisional niches launched on one hit. Compare like cohorts, include costs and review hours, run bounded editorial experiments. |

The milestone I would use is **not “three channels configured.”** It is: **a second, recognizably GoodSeed episode can be made from a clean checkout and restored library, within an approved envelope, without copying the first episode, losing its provenance, or giving the agent authority to spend or publish on its own.**