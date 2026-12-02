M0 can proceed with owner permission alone; it does not need plan approval. These ratings assess the design and its stated acceptance tests, not whether the tests have passed.

| Item | Status | Why |
|---|---|---|
| F01 | STILL OPEN | H1 distinguishes the two modes, but §13, the spend spec and M6 still equate “owner-dispatched” with asking first. Reserve that term for owner execution without an agent-readable billable key; require the owner-side verifier to reject a changed digest, action, target or applicable ceiling. |
| F02 | STILL OPEN | The seam can return a settled result, but the journal specifies no durable result reference written with settlement. Reserving an SDK retry multiple also does not prevent a second submission: disable implicit retries or guard each chargeable request. |
| F03 | STILL OPEN | `batch_id`, lifetime envelopes and invoice reconciliation are specified, but only the episode ceiling has a rollover test. Add a batch spanning two months that is refused on its **batch** ceiling while every other envelope has funds. |
| F04 | STILL OPEN | Release now reads authorization outside the pinned worktree, but the release receipt does not require the event-record revision it checked. Test that a later revocation blocks the same pin while the earlier publication remains auditable against its recorded authorization revision. |
| F05 | RESOLVED | M2 owns verification of import, asset and dependency resolution; rough-cut approval finalizes `render_env`; M6 requires the approved pinned cut to restore offline at a new path and match in both picture and audio. |
| F07 | RESOLVED | M5 requires the adjacent-shot fixture to report **both** the changed prop ownership and the model switch. |
| F09 | STILL OPEN | M10 covers private resumable state and M10b rejects wrong-channel credentials before attribution, but roadmap §“Owner decisions and hygiene” still says phase scope gates *only* M7/M10. Align it with 00: scope agreement precedes plan approval. |
| F10 | STILL OPEN | R18 now leaves length to the story. **NEEDS VERIFICATION:** the dated official excerpts and claim-specific applicability for policy, quota, availability and pricing are referenced but not supplied here; provide them for decision-driving claims or remove the dependency. |
| F11 | STILL OPEN | Roadmap 13 correctly assigns M3a → M2, M3b → M4 and M3c → M5, and makes cleanup optional; 00’s explicitly dependency-ordered list still puts M2 before M3a and omits M5 as a patch consumer. |
| `routes.yaml` handoff | RESOLVED | M4 supplies the static table for reference validation without enabling dispatch; M7 adds runtime spend governance. |
| Catalog handoff | RESOLVED | M6 records confirmed video IDs in `publish_log`; M9 projects those records into the catalog, so release does not depend on a builder that does not yet exist. |

FINAL VERDICT: SUPPORT WITH CHANGES (F01, F02, F03, F04, F09, F10, F11)