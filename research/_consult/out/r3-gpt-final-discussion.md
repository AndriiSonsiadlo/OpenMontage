**Accept the studio architecture, with three conditions: veto spend at the actual billing boundary, verify approvals against the exact inputs being used, and start every atelier render from clean staged inputs.** F1 makes a small upstream edit more attractive than a studio-only wrapper. F3 also identifies a correctness bug that a better directory name and a lock, by themselves, do not fix.

I take F1–F5 as verified. The mechanisms below are proposals, not claims that those protections already exist.

### R1. Spend seam — AGREE WITH CHANGES

**Decision:** Add one optional guard at the common `execute` boundary, **inside the cache-miss path, before any billable dispatch, and outside the instrumentation exception suppression**. This is better than asking every director to remember a wrapper. It is a justified upstream edit: the framework supplies the interception point; the studio supplies the spending policy and SQLite implementation. No guard configured should preserve stock behavior. A studio run configured to require a guard must stop if the guard cannot load or reserve.

Four changes to Claude’s proposal matter:

1. **Guard billing boundaries, not all `API`/`HYBRID` calls or only depth zero.** A selector might call a provider twice, while a provider might make several SDK requests inside one `execute`. Reserving at both selector and leaf double-counts; reserving only at the selector can miss a paid fallback. Start with an explicit classification for the few enabled routes: non-billable, delegating, or directly billable. Reserve once for each directly billable invocation, covering its bounded batch and retry behavior. Block unclassified potentially paid routes in guarded mode. The depth-zero convention is for reporting `events.jsonl`, not for authorization.
2. **Use a durable operation ID and distinct outcomes.** Persist the reservation and dispatch intent before calling the implementation. On return, distinguish settled cost, pending job, and actual cost unknown. On an exception or process death after possible submission, retain the hold as unresolved; do not automatically retry. A journal failure after a successful provider response is a reconciliation problem, not grounds to buy the result again. Link `call_id` and provider job ID when available. Neither the telemetry ID nor `BaseTool.idempotency_key(inputs)` proves provider-side deduplication.
3. **A configured ceiling is authorization, not a price guarantee.** For `quote_required`, allow automatic dispatch only if the approved ceiling covers a bounded request: model, count, duration, retries and any other charge multiplier. A stale estimate or arbitrary default dollar amount is not such a bound. Otherwise veto automatic dispatch and offer an owner-dispatched action. `events.jsonl` remains useful evidence, but swallowed instrumentation failures and result-reported costs make it unsuitable as the financial authority.
4. **Do not import arbitrary environment-selected Python into a credential-holding process.** An optional guard factory selected by trusted startup configuration is reasonable. In a future protected dispatcher, the implementation and import path must be owner-controlled. While the agent can unset the variable, edit the code, or call an SDK with readable keys, the journal is **advisory against bypass**, even though it prevents ordinary mistakes. The external exposure bound is the verified provider balance or enforced provider limit, not the journal.

**Failure/test:** Exercise a cache hit (no new reservation), a selector with two paid attempts (two reservations, no selector charge), an unknown quote, and two projects competing for the last available funds. Make `before` raise and assert **zero provider requests**. Kill the process after provider acceptance and before settlement; restart must show a hold, not a fresh dispatch. Disable telemetry and verify the veto still works.

**NEEDS VERIFICATION:** cache behavior on veto/error, which enabled tools delegate versus bill directly, SDK retries and internal fan-out, project attribution when inputs do not identify a project, and whether reported costs are estimates or actuals. An unattributed billable call should not silently spend against a default project.

### R2. Owner approvals on one OS user — AGREE WITH CHANGES

**Decision:** Use hardware-backed signed commits as an **optional durable approval mechanism** for package promotion and channel default pins. Do not require them for every scene review or for phase-one manual publication. For a later publisher CLI, direct confirmation in a trusted owner interface is simpler when review and dispatch happen together. A signed publish plan is useful when they happen separately.

“Introduced by an owner-signed commit” is not sufficient. A signed merge can contain an agent-drafted candidate the owner never intended to approve. Verify an **explicit approval statement** in the signed commit: purpose, channel, subject ID, and exact content digest or target commit. For publication, bind the destination channel ID, master, thumbnail, metadata, visibility/schedule and action ID. The approval commit can name an earlier content commit; it need not attempt to contain its own SHA.

Verify using the expected owner signer and an `allowed_signers` file outside agent control. Act on the verified snapshot, not on files reread from mutable `main`. A security-key touch establishes use of a key; it does not show the owner what they approved. The owner still needs a trustworthy display of the diff or release package. A valid old signature does not override a later rights revocation or authorize replay of a completed upload.

**Failure/test:** Substitute the signer list, sign an unrelated merge, change a thumbnail after approval, and replay a consumed publish plan. All must fail. Test key loss/revocation before making signing mandatory. Without the key, record ordinary owner decisions but do not present them as cryptographic authority; leave privileged actions manual. Even **with** the key, do not expose tokens or an agent-modifiable publisher to the creative shell.

**NEEDS VERIFICATION:** installed Git/OpenSSH and hardware-key support, trusted signer configuration, and the actual owner-side review/signing path on Windows/WSL.

### R3. Data root and atelier staging — AGREE WITH CHANGES

**Decision:** Adopt `~/studio-data/{projects,media,ops,analytics}` and export the **expanded absolute path** to `studio-data/projects` as `OPENMONTAGE_PROJECTS_DIR`. F3 gives a concrete reason to keep the literal `projects` component; F5 confirms Backlot follows the override. Use stable, globally unique, path-safe project IDs across channels and archives.

**Do not defer clean staging.** With F3’s mtime comparison, even two *serial* renders can differ from a clean build: a deleted TS module can remain importable, or restored source can have an older mtime than stale staged code. An ownership marker proves whose stale file it is; it does not make the file correct.

My preferred fix is a small atelier patch: copy project-local sources into a **new empty, attempt-specific directory** under the composer dependency tree, retain it until the render finishes, then clean it up. This removes reliance on mtimes and avoids shared intermediate files. If retaining the existing slug directory initially, lock the actual staging destination across **clean, copy, bundle and render**; verify ownership and safe path containment before removing anything. If ownership is ambiguous, fail rather than deleting. Do not wait for upstream acceptance to protect production renders. Keep a project write lock for shared output paths regardless of staging strategy.

**Failure/test:** Render two projects both containing `remotion/index.tsx`; delete an imported module and render again; restore a changed file with an older mtime; interrupt a render and restart. The deleted import must fail, the restored file must be used, and neither project may consume the other’s files. Open Backlot against the relocated root as an integration check.

**NEEDS VERIFICATION:** other shared writable composer paths, public assets, output paths and caches used during atelier renders. Unique source staging alone does not establish that all concurrent renders are isolated.

### R4. Publisher and analytics placement — AGREE

**Decision:** F2 settles placement: put privileged owner programs outside `tools/`. In phase one, **no publisher implementation**: export, owner uploads in YouTube Studio, then record the confirmed channel/video ID. An analytics collector, when needed, can live under `studio/owner/` with read-only scopes. It need not exist for the first release; owner-reviewed Studio results suffice.

Outside the registry means “not discoverable as an OpenMontage tool,” **not** “inaccessible to a shell.” A later privileged CLI must execute from an owner-controlled installation with credentials unavailable to the agent. Do not run the agent-editable working copy with owner tokens. Explicitly set `privacyStatus: private` on API upload; lack of visibility in a plan is an error. Require express owner authorization for upload and for any requested visibility change.

**Failure/test:** Registry discovery exposes neither program. From the creative session, invoking the source directly cannot obtain tokens or cause an upload. From the owner context, a wrong-channel plan fails before mutation. A lost upload response leads to reconciliation, not another upload. Before collecting API analytics automatically, verify permitted metric use and retention; read-only scopes limit account mutations, not policy obligations.

### R5. Package states and re-pinning — AGREE WITH CHANGES

**Decision:** Use `candidate → approved → deprecated`; rejection is a review outcome, and revocation is a blocking event. A deprecated version can remain valid for an existing pin; a revoked one must block affected new generation or release. Do not edit approved package contents to express those events.

Write the first approved `studio/episode.lock.json` at proposal approval. Record the actual pins used for any earlier research or paid tests in their provenance; the later lock must not imply they used inputs selected afterward. It is legitimate for casting or design to finish after proposal approval. Mark those selections unresolved and block dependent production until they are explicitly pinned—never resolve them silently from the latest channel defaults.

**Use a studio lock revision for generic re-pinning, not a forced `decision_log` category.** Preserve prior revisions by digest. The new revision records `previous_lock_digest`, changed bindings, reason, approval reference and affected stages. Use `playbook_override` only for an actual playbook override, and `approval_policy` only for an actual approval-policy decision. A narrator change can merit a stock `voice_selection` entry explaining the creative choice; the lock remains authoritative for the exact voice version.

**Failure/test:** Advance the channel defaults during production: the episode must not move. Explicitly change the narrator: the old lock remains recoverable, and reviews depending on the old VO, timing or mix cannot authorize the new cut. Revoke a pinned asset: even a correctly signed historical lock must not authorize a new release using it. Validate the stock decision log without extending its enum.

### R6. Python studio package — AGREE

**Decision:** Implement `python -m studio` for bounded file and persistence operations, for example `lock resolve`, `lock verify`, `media put`, `media materialize`, `catalog build --check` and `spend report`. One package is easier to test than another set of episode-local scripts. This respects “no Python orchestrator”: **the agent selects and directs the stage; the command performs one requested operation and returns evidence or an error.**

Do not add a `studio run` command that selects the next stage, invokes providers, retries production, advances checkpoints or grants approvals. Sharing journal library code also need not expose a general CLI command to settle charges or clear holds; those mutations belong to the dispatcher or owner reconciliation path.

**Failure/test:** Run the ordinary validation suite offline, without provider keys, on a fixture project. Resolving a lock must not generate media, update a checkpoint, or select the next stage. Rebuilding the catalog twice from the same inputs must produce the same result.

### R7. Other issues — AGREE

**NO REMAINING DISAGREEMENTS** beyond the implementation qualifications above. The most useful acceptance evidence is three concrete demonstrations: **a veto results in zero billable requests; a stale staged file cannot affect a render; and an approval for one package cannot authorize a different one.** None requires launching a second channel or building an uploader.