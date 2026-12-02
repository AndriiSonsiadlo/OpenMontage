I would keep Claude’s channel packs and ordinary OpenMontage projects, but change three decisions: **pin a repo-wide revision rather than create release files; make the rough-cut gate real in the pipeline manifest; and put enforcement at the point of spending or publishing, not in an agent skill.** A1 and A10 are decisive: an unused cost tracker controls no spend, and an atomically written checkpoint is not evidence of who approved it.

I take A, A2 and B as supplied facts. The paths and interfaces below are proposals unless identified as existing.

### T1. Channel release — AGREE WITH CHANGES

**Decision:** Use `studio/channels/<id>/channel.yaml` with exact `defaults:` pins. Drop my separate `releases/1.yaml`. The owner approves a particular **repository commit for use by that channel**. A per-channel tag can make it easy to find, but the episode lock records the resolved commit SHA, channel path, selected package versions, overrides and external media digests. The tag is a pointer, not the authority.

Git commits are repo-wide; a channel directory’s tree hash alone misses `styles/custom/`, the renderer kit, workflow and dependency locks. Conversely, a repo commit does not pin an external model or retain a voice sample. Resolve those separately. Build from the pinned committed inputs, not whatever happens to be in a dirty working tree. Draft work can remain dirty; an approved production baseline cannot depend on it.

**Trade-off:** This gets the useful property of a release—one coherent approved combination—without maintaining a second bill of materials. Approval of individual packages does not imply approval of their combination. Advancing `main` does not automatically promote a channel.

**Failure/test:** Change a shared shader, move the convenience tag and advance the narrator default. The existing episode must still resolve its old shader, voice binding and approved sample from a clean checkout plus media backup. A rights revocation must still block *new use* of an otherwise reproducible pin.

### T2. Library scope — AGREE WITH CHANGES

**Decision:** Use one package format under `studio/channels/<id>/library/<kind>/<id>/<version>/` and `studio/shared/library/...`. Use namespaced IDs such as `goodseed:character:traveler@1`. Do not build a global mutable registry or a grant service. Generate a searchable index if needed.

`shared` means **cleared for the specified studio-wide uses**, not “accessible on disk.” A font licensed for local rendering is not necessarily licensed for redistribution in a downloadable kit. Record source, rights, usage constraints and content digest once. Keep distinctive cast, settings and voices channel-local by default. For exceptional cross-channel use, reference the original package and record the owner’s clearance; do not copy it into a second registry.

Keep the approval model small: candidate, approved, deprecated; record rejection as a review outcome and rights revocation as a blocking event. Approved contents are immutable. Provider bindings include the tested references, model/settings as known, approved shot types and comparison examples. No need to prepare bindings for providers the channel does not use.

**Failure/test:** Try to resolve another channel’s narrator, a shared cue not cleared for YouTube, and a portrait-only binding for a full-body action shot. All three should fail selection with a specific reason. A shared, cleared SFX file should resolve from both channels to the same bytes.

### T3. Solo authority and secrets — AGREE WITH CHANGES

**Decision:** Phase the automation, **not the trust boundary**.

- **Manual phase:** Export a bundle. The owner uploads through YouTube Studio in a browser/profile the agent cannot operate. No uploader or YouTube write token is needed. Paid calls can likewise be owner-dispatched using an approved input package; the creative agent does **not** inherently need raw provider keys.
- **Publisher CLI phase:** An owner-only CLI displays the actual channel ID, master, title, thumbnail, audience/disclosure choices and requested visibility or schedule. Direct owner confirmation in that trusted CLI is simpler than signing receipts for a solo operator. Use an owner-signed, digest-bound receipt if approval and dispatch are separated. In either case, execute the exact reviewed bytes with trusted code—not an agent-editable script run with the owner’s credentials.
- **Minimum boundary:** The creative shell must not be able to read or use the effective credentials, invoke the signer, control the logged-in browser, or modify the privileged executable. A separate terminal, `0600` file owned by the **same** user, unregistered tool or Claude hook does not accomplish this. A separate OS principal is one implementation, not a day-one deliverable. A genuinely isolated agent sandbox with an owner-side executor is another. If isolation cannot be demonstrated, keep the action manual outside that environment.

With API publishing, explicitly set `privacyStatus: private` on upload; reject a plan with missing visibility rather than trusting an API default. Obtain prior express owner consent for upload **and** any subsequent visibility/scheduling action. Persist upload intent before dispatch and the video ID on return. A local idempotency key prevents a second *local* dispatch; it does not prove YouTube rejected a duplicate after a lost response. Reconcile ambiguous completion before retrying.

**Failure/test:** From the actual Claude session, verify that the owner’s keyring helper, browser automation, provider credentials and privileged program are inaccessible or cannot authorize a request. Change one byte of an approved package and confirm dispatch stops. **NEEDS VERIFICATION:** WSL-to-Windows credential and browser access, mounted profile paths, inherited environment/MCP permissions, and actual resumable-upload reconciliation with the enrolled client.

### T4. Cost governance — AGREE WITH CHANGES

**Decision:** Use provider limits plus a paid-action journal, but **do not call an agent-optional wrapper a hard cap**. Do not invest first in atomic writes to `CostTracker`: A1 means that would fix persistence in a path production never calls. Record the pilot’s true cost as **unknown**, not $0.43.

I recommend one small **host-wide operational journal**, keyed by `project_id`, rather than summing live JSONL files in movable episode folders to decide whether the next call is affordable. A local SQLite file using Python’s standard library is justified here: one transaction can deduplicate an `operation_id`, check remaining studio funds and reserve a bounded amount across channels. It is a spending journal, **not an asset database**. A per-project cost report, including a schema-valid `cost_log.json` if useful, is a projection, not a second balance.

1. Record provider, model/operation, input digest, authorized maximum, project and billing period. Count subscriptions and outstanding holds against the owner’s envelope.
2. Reserve and record dispatch intent before the external call. Do not hold a database transaction over the network.
3. Record returned job ID, result and actual charge when known. On ambiguous dispatch, mark `outcome_unknown`, retain the hold and reconcile. An intentional reroll is a new operation; restarting a process is not.
4. Permit automated paid calls only through the credential-holding dispatcher. Until then, the owner dispatches and records them. Prepaid balances and verified **enforced** provider limits bound exposure; a billing alert does not. If raw keys remain agent-readable, label local governance **advisory**.

**Trade-off:** JSONL is fine for observation, but “one line per call” cannot durably represent both pre-dispatch authorization and a later unknown outcome without multiple events, recovery rules and a cross-project reservation lock. Invoice-only accounting arrives too late to authorize anything.

**Failure/test:** Race two reservations for the last available funds; only one succeeds. Kill the dispatcher after submission but before saving the job ID; restart must not resubmit. Archive the project; its spend must still count. **NEEDS VERIFICATION:** prepaid/auto-recharge behavior, hard versus soft limits, maximum charge per request, SDK retries, job lookup and billing granularity for each enabled paid route. Where a charge cannot be bounded, do not promise a hard per-action ceiling.

### T5. Rough-cut gate — AGREE WITH CHANGES

**Decision:** Choose **(a)**: `pipeline_defs/studio-animation.yaml`, based on `animation`, with `edit` gated. Reuse stock directors where possible. The edit-stage deliverable must include a **playable rough cut**, not just edit decisions. If necessary, add a thin studio edit director that renders a preview and presents it for comparison. Record the preview digest and the edit, audio and composition input digests it represents. Final composition proceeds on that approved input set; material changes reopen review.

A skill-only receipt is too easy to skip. A configurable-gates upstream PR could eliminate the manifest delta later but is not a prerequisite. Record the stock manifest revision and test the intended differences to catch upstream drift.

**Failure/test:** Reject a rough cut, change VO after approval, and supply a hand-written `checkpoint_edit.json` marked completed. None should qualify a package for owner-authorized release. The manifest governs normal production flow; the checkpoint is **not** proof of owner identity. Protect external release under T3 rather than claiming to prevent every local preview render. **NEEDS VERIFICATION:** how a differently named manifest resolves stock director paths, what `edit` actually emits, and how to invoke a preview composition before the `compose` stage.

### T6. GoodSeed pipeline and kit — AGREE

**Decision:** Use the **`animation` family**, with the T5 gate variant, atelier composition and pinned character/environment packages. I withdraw my suggestion to start from `character-animation`. GoodSeed needs character continuity, not an SVG rig plan.

`remotion-composer/src/channels/goodseed/` is a reasonable home for the reusable TS kit within the composer dependency tree. Use atelier’s own entry file, props and public directory; do not register each production in shared `Root.tsx`. Keep episode dialogue, timing and staging outside the reusable kit. Preserve the working pilot before extracting or removing its local integration.

**Failure/test:** Render the same representative pilot shots through atelier: seated anatomy, occlusion, line weight, verse overlay and a transition. Compare frames **and motion** side by side. Then render a different scene using the same cast without importing “The Road Home” story. **NEEDS VERIFICATION:** exact atelier entry/export and bundling conventions, asset resolution and writable composer caches during simultaneous renders. The atelier path itself is verified.

### T7. Episode index — AGREE WITH CHANGES

**Decision:** Commit a **generated catalog**, not a second editable episode manifest. Use one small file per episode under `studio/channels/<id>/catalog/<project-id>.json`. Per-project records, retained in the live workspace or its verified archive, win:

| Fact | Authority | Catalog representation |
|---|---|---|
| Episode inputs and versions | `studio/episode.lock.json` | Lock digest |
| Derivation | Child’s `studio/lineage.json` with parent project, edit/master digest and source ranges | Parent ID; derive children by reverse lookup |
| Production progress | Validated checkpoints | At most `milestone_as_of`, not live status |
| Publication | Reconciled `publish_log.json` entry for the intended channel, including owner-confirmed manual uploads | Channel/video IDs and recorded publication milestone, not a promise of current visibility |

Generate the catalog entry at meaningful milestones. Do not hand-edit it, store approval authority in it, or interpret a missing mounted project as a deletion. Keep detailed analytics out of Git.

**Trade-off:** This preserves a useful inventory when large workspaces are offline. It costs a projection and validation command, not bidirectional synchronization.

**Failure/test:** Regenerate from an archived parent and child and diff against Git. A changed lock digest or mismatched video ID is an error to reconcile against source records, not “latest timestamp wins.” If the source archive is lost, the catalog still identifies the episode but **cannot restore it**.

### T8. Google accounts — AGREE WITH CHANGES

**Decision:** For one operator, start with **one hardened operating Google account, one distinct channel/Brand Account per show, and a separately hardened recovery owner account** where supported. Keep the recovery account out of routine browser and agent sessions. Use distinct channel target aliases and credential handles; one GCP project for this studio API client, not one project per channel to multiply quota. Account count need not grow with show count.

The trade-off is explicit: compromise of either broadly privileged owner can affect multiple channels. Separate operator identities per channel are preferable if there are different owners, contractual isolation requirements, or the shared-login setup cannot reliably bind an API credential to a single target. Separate identities need not imply a different physical security key for every account.

**Failure/test:** Never assume the consent screen selection is sufficient. Enroll manually, query the authenticated channel identity, require the expected unique ID before mutation, and fail closed on ambiguity. After enrolling a second channel, retest **both** credentials, including after refresh; use a wrong-target plan as a negative test. If isolation fails, stay manual or use channel-limited operating identities. **NEEDS VERIFICATION:** Brand Account roles/recovery for the actual channels, OAuth channel selection, simultaneous grants and identity returned after refresh. Account for A2’s seven-day refresh-token expiry in Testing; do not build unattended release on a test grant.

### T9. Media and projects — AGREE

**Decision:** Put both outside the checkout on the WSL Linux filesystem: e.g. `OPENMONTAGE_PROJECTS_DIR=~/studio-projects` and a proposed `STUDIO_MEDIA_DIR=~/studio-media` (configure expanded absolute paths). Keep ordinary project-relative asset paths for framework tools; studio references such as `media://sha256:<digest>` resolve to verified bytes. Do not let a tool overwrite a writable hard link to a canonical object.

- **Retain:** approved masters, references, selected source takes, dependency inputs, locked project records, rights evidence, approvals, costs, publish records and any licensed originals needed for reassembly.
- **Reclaim:** rebuildable caches, proxies and rejected candidates after owner acceptance, reconciliation and verified backup. Do not purge an input reachable from a retained lock, derivative or unresolved paid operation.
- **Back up:** encrypted snapshots on a different physical device plus an off-host or offline copy of irreplaceable material. Another directory inside the same WSL virtual disk is not a backup. Back up project metadata and kit dependencies as well as the media store; keep credentials under a separate recovery policy.

**Failure/test:** Restore one episode at a different absolute path and assemble or render it without a cloud reroll. Verify hashes and play the result. **NEEDS VERIFICATION:** which tools, Backlot paths and pilot scripts actually honor `OPENMONTAGE_PROJECTS_DIR`, and which depend on shared `~/.openmontage` or composer state. A6 verifies the path constant, not every consumer.

### T10. Remaining corrections and scope cuts — AGREE WITH CHANGES

| Decision | Failure avoided / validation |
|---|---|
| **Fix the pilot record without rewriting history.** Archive the exact original decision log. Produce a validated working record with a migration note; use a stock category only when it means the same thing. Put unmatched editorial decisions such as ending and transitions in a studio sidecar. | Validate against the strict schemas. Do not add fields to stock items or relabel an ending as a budget decision merely to pass validation. |
| **Protect project mutations, not session count.** For writable decision logs use a per-project lock around read/modify/write plus atomic replace. For checkpoint changes, check the expected predecessor digest under the write lock. Route normal writes through the sanctioned writer. | Atomic replace alone permits stale writers to overwrite each other. Race two edits and test stale-review rejection. A hand edit can still bypass advisory locking; it must not manufacture protected release authority. **NEEDS VERIFICATION:** actual writer call sites for the smallest patch. |
| **Resolve skill drift and script policy before adding skills.** Select one reviewed source for each mirrored skill; generate or check the Claude-facing copy. Adopt one explicit rule: reusable custom code is reviewed, tracked kit/tool code; episode folders are not a back door for paid scripts. Align guide, manifests and capability-extension instructions. | Compare the five divergent pairs semantically before syncing; CI checks parity thereafter. Check that the instructions Claude actually loads agree with the chosen policy. |
| **Fill production gaps with pilot outputs, not tool counts.** Produce a curated thumbnail from a composed frame plus title treatment. For derivative Shorts, use authored cameras/layouts or reviewed crops, not face tracking as an animation continuity strategy. Prove a long-form edit with actual VO timing and scene reuse before claiming a long-form pipeline. | Review the thumbnail at display size, play the actual vertical cut, and measure approved output cost and owner review effort. Installed tools do not establish usable routes or production quality. |
| **Treat audience, originality and analytics as release decisions.** Record GoodSeed’s intended general audience, but “maximize reach” does not establish that a particular video is not child-directed. Assess actual content and packaging per release, plus quotation/music rights, original editorial contribution and any realistic synthetic material. Start the feedback loop with owner-reviewed Studio results and editorial hypotheses. | Do not equate cartoon style with an automatic audience determination, or a reading with original storytelling. **NEEDS VERIFICATION:** applicability of the API derived-data restriction, storage/deletion terms and available metrics before implementing automated analytics scoring. Do not treat monetization eligibility as a production guarantee. |

**My round-1 cuts:** drop the separate channel-release BOM, `character-animation` as GoodSeed’s starting point, a general cross-channel grant mechanism, and any requirement to deploy a publisher service or analytics collector before episode two. Also drop the implication that hardening `CostTracker` hardens spending. Keep the security boundary, but satisfy it with manual owner actions until automation earns its complexity.

**Dependency order:** rescue and restore-test the pilot → reproduce its look through atelier → pin the GoodSeed defaults and prove the rough-cut gate → make a distinct second episode with recorded spend and manual release → automate only the actions whose authority and recovery tests pass. No provisional channel needs to exist for any of those decisions.