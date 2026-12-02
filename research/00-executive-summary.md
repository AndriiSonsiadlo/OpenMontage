# 00. Executive summary: AI-assisted multi-channel YouTube animation studio on OpenMontage

Status (2026-12-02): architecture and phase scope APPROVED by the owner. Open decisions were delegated and settled with ChatGPT (see `_consult/agreement-ledger.md`, section "Owner-delegated decisions"). Implementation is limited to M0; see `STATUS.md`.
Method: 8 research workstreams (docs 01-10), consolidated by Claude as lead architect. ChatGPT (`gpt-6.2-astra`) co-designed and challenged the design as independent reviewer over three discussion rounds and a final critical review. The final review returned SUPPORT WITH CHANGES with 13 findings. All were accepted, and after two confirmation rounds (the three-round limit):
- Jointly confirmed: 7 findings (F05-F08, F12, F13) plus Claude's C1.
- Fixed by Claude after the last round, not re-confirmed: F01-F04, F09, F11.
- NEEDS_HUMAN_REVIEW: F10, evidence packaging. You should spot-check the dated excerpts in docs 03, 04 and 09.

Details: doc 11 s.17 and `_consult/agreement-ledger.md`. Reviewer cost: 9 calls, about USD 2.09 estimated, plus one timed-out attempt of unknown cost (`_consult/usage.jsonl`). Agreed decisions and open owner decisions: `_consult/agreement-ledger.md`. All plans are ordered by dependency; no calendar or wall-clock estimates are used.

## The answer in one paragraph
Build a thin **studio layer inside your fork** of OpenMontage: each channel is a versioned **channel pack** (config, bible, style playbook, executable animation kit, and a channel-local library of approved characters, environments, voices and elements). Episodes stay ordinary OpenMontage projects that **pin exact versions** of everything they use. Large media lives outside Git in a content-addressed store. Paid generation is handled in one of two ways, and H1 decides which. In the first, the agent calls the provider after your explicit OK for each call; this is today's practice and requires accepting that the agent can read the provider keys. In the second, the keys live outside the agent's reach and you run the paid calls yourself. Either way, prepaid balances with auto-recharge off cap the exposure, and a spend guard with a journal is added later. Publishing starts as a **manual upload** in YouTube Studio, and the agent never gets YouTube credentials. Prove it on **GoodSeed episode 2** before adding any other channel.

## Answers to the 12 questions

1. **Best architecture.** Hybrid "channel packs + shared workflow families" (option C), weighted score 4.45/5 vs separate studio repo 4.30, config-only 3.55, pipeline-per-channel 3.10 (doc 11 s.5, doc 07). It reuses all OpenMontage stages and governance while allowing each channel its own executable visual identity.

2. **Reuse from OpenMontage.** Pipelines and stage directors, gated atomic checkpoints, decision_log, asset_manifest provenance fields, Backlot (with `series` grouping and relocatable projects root), style playbooks in `styles/custom/`, the tool registry and selectors, the **atelier** Remotion render path (no shared Root.tsx edits), ElevenLabs TTS with word timestamps, audio_mixer, subtitle_gen, export_bundle, character_design schema, Kling elements client, clip_embedder, visual_qa (doc 06).

3. **Add or modify.**
   - Add (new files): `studio/` (channel packs, libraries, owner event records, route table, schemas, and `python -m studio` validation/lock/media/catalog/report commands), `pipeline_defs/studio-animation.yaml` (rough-cut gate), channel kits under `remotion-composer/src/channels/<id>/`, `styles/custom/<id>.yaml`, studio skills and read-only reviewer subagents.
   - Modify (small, generic, upstreamable patches, each introduced only when needed):
     - Clean per-attempt atelier staging. This fixes a verified stale-file and slug-collision bug.
     - A project-wide writer lock with atomic decision_log writes. Two sessions already collided on the pilot.
     - A manifest-metadata default for the delivery promise. Without it, a renamed pipeline silently weakens the motion-required rule (`lib/delivery_promise.py:212-224`).
     - Later, only after you accept the key risk (H1), an optional spend-guard seam at the `BaseTool.execute` boundary.
   - Fix first: back up and restore-test the GoodSeed pilot, commit its untracked kit and style pack to your fork, make its decision_log schema-valid.

4. **Claude Code skills to install.** None in phase 1. Instead remove noise: about 160 skills overflow the listing budget, so OpenMontage skill descriptions are being silently dropped. Disable the `engineering` plugin and `clangd-lsp`, keep one copy of the Matt Pocock skills, switch off the stale `.claude/skills` Layer-3 copies via `skillOverrides`, disconnect Gmail for this project. Do not install any YouTube MCP server (doc 08).

5. **Custom skills to create.** `studio-intake` (owner-invoked; loads one channel's context and opens the episode), `studio-library` (drafts candidate packages, never promotes), `studio-release` (release package, export bundle, record video id), `studio-learn` (owner-exported metrics to a dated brief). Subagents: script/editorial, continuity, compliance reviewers with Read/Grep/Glob only (doc 08 s.3, doc 11 s.8).

6. **MCP and APIs worth connecting.** Keep playwright and chrome-devtools (Windows Chrome) for review pages. APIs, in priority order: enable billing on the existing Google key (Gemini Omni video, Nano Banana images, Lyria music have no free tier); add fal (or Runway Dev) for hero video clips; ElevenLabs stays for narration. YouTube Data/Analytics APIs only later, through an owner-run program outside the agent's reach (docs 04, 10).

7. **Organizing channels, characters, assets, episodes.** `studio/channels/<id>/` holds permanent identity; `library/<kind>/<name>/<version>/package.yaml` holds approved, immutable versions (`candidate -> approved -> deprecated`, revocation blocks use); episodes are projects in `~/studio-data/projects/<channel>-<slug>` with `studio/episode.lock.json`; derived Shorts are their own projects with `lineage.json`; a generated catalog per channel lists episodes and video ids (specs in `research/specs/`).

8. **Consistent cinematic animation.** Consistency is an acceptance test, not a prompt. GoodSeed keeps its code-driven kit (characters cannot drift). Generative routes use per-model reference bindings approved per shot type (portrait vs full-body motion), canaried against a golden set before batches, with the deterministic kit as fallback and silent provider fallback forbidden. Visual regression on golden frames guards the kit (docs 05, 11).

9. **Automation without generic mass-produced content.** Automate the plumbing (locks, provenance, validation, QA checks, exports), not the creative decisions. Owner gates at concept, script, keyframes + cost, assets, rough cut and release (recorded and checked, but advisory while the agent and the owner share one OS identity; see H4); an originality statement per release; fewer, differentiated options; cadence follows quality. YouTube's inauthentic-content policy explicitly targets templated mass-produced AI content and "readings of other materials" (docs 01, 03).

10. **Safe publishing and compliance.**
   - **Manual upload first.** Always private first, then your review, then schedule or public.
   - **Do owner actions away from the agent.** Use a browser session the agent cannot drive. WSL can run Windows programs, so a separate Chrome profile on the same Windows user only prevents accidents. Real isolation means a separate Windows account or another device (H4).
   - **Per-release checks:**
     - Audience: GoodSeed is general audience by your decision, packaged as all-ages family storytelling.
     - AI disclosure: judged against YouTube's examples, which include realistic synthetic scenes and AI-generated music and voices.
     - Rights: a record for every asset, including the Bible translation used.
   - **Later API automation** must:
     - always set `privacyStatus` explicitly. Since 2026-11-02, unaudited API uploads are no longer forced private.
     - get your consent before every upload and every visibility change, as Google's developer policy requires.
     - stop for your reconciliation, never retry, when an upload outcome is unclear.
   - Docs 03 and 10 have the details; the compliance checklist is in 03.

11. **What each video costs.** These are scenarios from doc 09, with assumed retry rates and prices checked 2026-12-01. They become measurements only after episode 2 (M6) records real spend, rerolls and review gates.

| Approach | 60 s Short | 5-min | 10-min |
|---|---|---|---|
| Code-driven (GoodSeed style) | ~$1.1 | ~$5.5 | ~$11 |
| Hybrid (stills + parallax + ~10% AI clips) | ~$5 | ~$22 | ~$41 |
| Fully generated (MiniMax H3 768p) | ~$18 | ~$86 | ~$171 |

Thumbnail: cents (composed frame + title treatment). With one channel, money is not the constraint; owner review capacity is. With three channels, $200/month supports roughly 28 Shorts + 7 long-form episodes on the code-driven/hybrid mix. No ad revenue before YPP, which from 2027-02-01 needs 1,000 subscribers + 8,000 watch hours (or 20M Shorts views in 90 days).

12. **What first** (doc 13, ordered by dependency):
   1. M0: with your permission, back up and restore-test the GoodSeed pilot right away. It is the only approved implementation and is currently untracked.
   2. M1: move it to your fork on a baseline branch, with golden frames.
   3. M3a: the atelier clean-staging patch, then M2: extract the GoodSeed kit and render from a pinned worktree.
   4. M3b: the project-wide writer lock, then M4: a minimal studio for GoodSeed.
   5. M3c: the delivery-promise manifest default, then M5: the rough-cut gate, studio skills and reviewers.
   6. M6: GoodSeed episode 2 plus a derived Short, released manually. Paid calls run in mode (a), the agent calling after your per-call OK as now, or in mode (b) if you choose it under H1.
   - After M6, in parallel: spend automation (M7, only after H1), the manual learning loop (M8), and catalog, reports and backup drills (M9).
   - After M8: the API publisher (M10) and analytics collector (M10b), both gated by your decisions, and new channels (M11) after your niche analysis. Doc 01 gives a scored framework: space/astronomy, science "what if" and mythology/folklore rank above horror.

## Key external claims and their primary sources (final review F10)

| Claim used in decisions | Primary source (official), evidence | Doc |
|---|---|---|
| From 2027-02-01 new YPP applicants need 1,000 subs + 8,000 watch hours/365 days or 20M Shorts views/90 days; existing members unaffected | YouTube Help 12843009 and 72851 (read 2026-12-01) | 03 s.1.2, 01 |
| Since 2026-11-02 unaudited API uploads are not forced private; omitted `privacyStatus` defaults to public | YouTube Data API revision history, videos.insert (read 2026-12-01) | 03 s.0 |
| `videos.insert` has its own bucket since 2026-06-01; other methods share 10,000 units/day | Data API determine_quota_cost + revision history | 03, 10 |
| Owner's prior express consent required for uploads and visibility changes | YouTube API Services Developer Policies | 03, 10 |
| Disclosure required for realistic altered/synthetic content; examples include AI music; disclosure does not affect monetization | YouTube Help 14328491 | 03 s.3 |
| Mid-roll ads available on videos 8 minutes or longer. This is a fact about ads, not a length target: episode length follows the story | YouTube Help 6175006 | 03 |
| Inauthentic-content policy targets templated mass-produced content and readings of other materials | YouTube Help 1311392 (2025-07-15 update) | 01, 03 |
| OAuth "Testing" refresh tokens expire after 7 days | Google Identity OAuth 2.0 docs | 10 |
| Per-second/per-call provider prices | Official pricing pages, each dated in docs 04 and 09; repo estimates differ 2-7x in places | 04, 09 |

Applicability: all YouTube items apply worldwide to the channels as described. Provider terms differ by residence; for example, ElevenLabs has a separate EEA/UK ToS, and some open-weight video licenses exclude the EU, UK, US and KR (doc 04). The country of operation is an owner input. The dated wording of each claim is quoted in the cited section of doc 03, 04 or 09, together with its access date; where an official page could not be opened, that document labels the claim REPORTED or UNVERIFIED. Re-verify every claim (event-triggered, doc 04) before acting on it. No decision in the roadmap depends on an unverified claim: M6 measures cost, and the API milestones re-check policy at enrollment.

## Decisions only the owner can make
- H1: choose the paid-call mode. (a) The agent calls providers after your per-call OK. This is today's practice: the agent can read the keys, and prepaid balances with auto-recharge off cap the exposure. (b) The keys move outside the agent's reach, and you run each paid call. Recommended: (a) for GoodSeed, with small prepaid balances.
- H3: whether to use a hardware security key for signed approvals (optional).
- H4: where owner-only actions happen (YouTube Studio, provider dashboards): a separate Windows account or another device (enforced isolation), or the same Windows user (accepted advisory risk). On one OS identity, all approval gates are advisory records, not enforced authority (final review F01).
- Phase scope, needed BEFORE plan approval: phase 1 delivers manual publishing and analytics exported from YouTube Studio by you. The Data API uploader (M10) and the read-only Analytics collector (M10b) are later, gated milestones (F09).
- Backup device and off-host provider (recommended: restic snapshots + `rclone copy --immutable`).
- Which niches become channels 2..N, and their names (name/handle availability was deliberately not searched).
- The country the studio legally operates from: some open-weight video model licenses exclude the EU, UK, US and South Korea (doc 04).

## Document map
01 market, 02 competitors, 03 compliance + checklist, 04 AI tech + provider comparison, 05 consistency, 06 OpenMontage audit, 07 architecture comparison + OSS survey, 08 Claude Code layer, 09 economics + `models/cost-model.yaml`, 10 publishing/analytics design, 11 recommended architecture (decision records), 12 risk register, 13 roadmap, `specs/` (channel config, library package, character package, episode lock/lineage/catalog, spend journal), `sources.md`, `_consult/` (ChatGPT exchange, usage and cost log, agreement ledger).
