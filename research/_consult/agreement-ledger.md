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

## Final critical review (out/final-critical-review.md)

ChatGPT verdict: SUPPORT WITH CHANGES; conditions F01-F11 (1 CRITICAL, 10 MAJOR), plus F12-F13 MINOR. Claude verified each finding against the repository and accepted all; Claude's own consistency check added C1 (pipeline-name-keyed default in lib/delivery_promise.py:212-224). Resolutions: doc 11 s.17, specs, doc 13 (reordered), doc 12 (R21-R23), doc 00 (claims table, phase scope, H4).

Changes to earlier AGREED decisions caused by the review:
- D4/D16: package state removed from package.yaml; owner event record keyed by content digest; approvals advisory on one OS identity (F01, F04).
- D11/D12: intent keys, studio/channel/episode/batch envelopes, owner-owned route table; owner-dispatched paid calls by default until H1 + enforced limits (F02, F03).
- D19: project-wide writer lock replaces per-log locks only (F08).
- D21: sequence reordered: rescue first, thin slice to episode 2, patches on demand (F11).
- New: render from a worktree at the pinned kit commit + render_env digests (F05); takes.jsonl and continuity.json (F07); delivery-promise manifest default (C1).
- New owner decision H4 (where owner-only actions happen) and phase-scope confirmation (F09).

## Confirmation rounds 2 and 3 (out/final-confirmation.md, out/final-confirmation-2.md)

Three rounds on the final-review findings were used (the maximum).
- RESOLVED and confirmed by ChatGPT: F05, F06, F07, F08, F12, F13, C1, routes.yaml handoff, catalog handoff.
- Fixed by Claude after round 3, NOT re-confirmed by ChatGPT (round limit reached; the owner should spot-check):
  - F01: mode (a)/(b) terminology replaces "owner-dispatched"; mode (b) verifier must reject changed digest, action, target or ceiling.
  - F02: `result_ref` stored at settlement; `sdk_retries` must be 0 or guarded per request.
  - F03: batch rollover test.
  - F04: `authorization_revision` in release receipts plus a revocation-after-pin test.
  - F09: phase scope required before plan approval in doc 13.
  - F11: doc 00 order now matches doc 13.
- NEEDS_HUMAN_REVIEW, F10 (evidence packaging): ChatGPT asks for dated official excerpts with claim-specific applicability. Those excerpts exist in docs 03, 04 and 09 with access dates, but they were not included in the bundles sent for review, so the reviewer could not verify them. Owner action: before relying on a policy, quota or price claim, check the excerpt in the cited section. Re-verify on the triggers in doc 04.
- Not a disagreement: ChatGPT's final verdict is SUPPORT WITH CHANGES on the items above. Claude believes the post-round-3 fixes satisfy F01-F04, F09 and F11. That belief is Claude's alone, and these items are not counted as jointly approved.

## Owner-delegated decisions (2026-12-02, out/decisions-delegated.md)

The owner approved the architecture and phase scope (manual publishing + owner-exported analytics first) and delegated the open items to Claude + ChatGPT.

| ID | Decision | Status |
|---|---|---|
| H1 | Mode (a): agent calls providers after per-call owner OK; approval binds request, target and max charge. Before enabling dispatch per provider: small prepaid balance, no auto-recharge, no unguarded SDK retry; a provider that cannot meet this uses mode (b) | AGREED |
| H3 | Hardware signing key: later (when signatures authorize spend or publication) | AGREED |
| H4 | Owner-only actions in a separate Windows account on the same PC; agent runs without Windows admin; verify from Windows and WSL that it cannot read owner secrets. Another device if elevation is possible | AGREED |
| Backup | M0: checksum-verified tar copy on D: (Claude deviation: restic is not installed, and installing tools was out of M0 scope; ChatGPT preferred an encrypted restic snapshot). Later (M9): restic on D: + independently credentialed off-host encrypted copy | AGREED for later; M0 deviation documented |
| Licensing | Country treated as Poland/EU, provisional (timezone is not proof; owner to confirm). Do not download or run MiniMax H3, Pika H3 Flex or HunyuanVideo weights locally until the exact license clause is checked. Hosted API use is a separate check | AGREED, NEEDS owner confirmation of country |
| M0 test | One shot (sh01a, frames 72-160, first non-intro shot with narration, music and local assets) rendered from the original tree and from the offline restored copy with the same pinned headless browser; pass = same frame count/size, every frame SSIM >= 0.995, identical decoded audio | AGREED |

## M3b stage lease (2026-12-03, out/m3b-lease.md, 1 round, USD 0.03)

Problem: the first lease counted as live only while the process that took it was running. Each agent tool call is a new short process, so the lease looked dead right away.
ChatGPT: AGREE WITH CHANGES. Built as agreed:
- The lease expires (30 minutes) and every write by the holder renews it. Long renders call `renew`.
- Every acquisition gets a new `lease_id`. An old id cannot write or release.
- Takeover only after expiry, or forced with a reason. Both are recorded.
- Writes without ids only when no live lease exists.
- Session id is passed explicitly on every call (the M5 skills will supply it).
- The revision goes up only after a successful write.
Not built yet (M5): ChatGPT's "one authoritative manifest" for publishing a stage's outputs. Today outputs are written to fixed paths before the checkpoint.

## GoodSeed library v1 (2026-12-03, 2 rounds, about USD 0.10)

The owner looked at the review page and said "for me it looks good", and asked ChatGPT to review before approval was recorded.
- Round 1 (`out/library-v1-review.md`): approve the four visual packages with changes; HOLD the voice. Main point: the owner's OK is a creative approval, not proof of rights.
- Changes made:
  - A new `commercial_clearance: cleared|pending` field, with `clearance_needed`.
  - `lock release-check`: publishing is blocked until every pinned package is cleared. A missing field counts as pending.
  - Kit symbols pinned to commit 7aff63f; rights split into owner design vs MIT code.
  - Verse rights split into code, fonts and KJV text. Voice provenance now points to a pilot audio clip.
- Round 2 (`out/library-v1-round2.md`): AGREE for daniel, father, estate. AGREE WITH CHANGES for verse-overlay and voice (clearer wording of what evidence is needed); both applied.
- Recorded: owner approval (creative baseline) of daniel, father, estate, verse-overlay. The voice stays a candidate.
- Open, from ChatGPT: every publishing path must run `release-check` and fail on pending rights. That belongs to M6 (the manual release checklist) and M10 (the publisher).

## M5 review (2026-12-03, 1 request)
- ChatGPT verdict: NOT DONE, with two gaps: (1) an approval must also cover changed keyframes; (2) the real render path must refuse, not only the checkpoint writer. It also asked for the hooks to be built (opt-in) and for exact reviewer tool lists.
- Done: preview_inputs_digest binds the approval to the edit decisions and asset bytes; video_compose render checks the gate before any render starts; commit check for git and Claude Code; exact tool-list test.
- Kept: WebFetch for the compliance reviewer. Doc 11 allows it there, and ChatGPT accepted "explicit exception" as an option.

## M6 story choice (2026-12-03, 1 request)
- Chosen: The Lost Sheep (Luke 15:3-7), long form about 4:20, no padding to reach 8 minutes. Short = the turn beat (2:25-3:15).
- New packages needed: shepherd, sheep, hillside. The estate may be reused only if it does not read as Daniel's home.

## M6 retention and packaging (2026-12-03, 1 request)
- Agreed: cold open on the lone sheep at dusk, then flashback; search held by new information and silence, not thunder; three voices (Jon, shepherd, one onlooker); the Short shows the rescue and links to the long video; titles and thumbnail in the episode proposal.

## M6 Short shot plan (2026-12-03, 1 request)
- Owner rejected draft 1 (empty hillside, lamb too small, not like The Road Home). Short first; long video later, reusing the Short's work.
- ChatGPT does not reliably know the "Rick's clips" channel and said so; general lessons used instead (show the problem in the first seconds, hold the payoff).
- Agreed plan: 16 shots, 58.5 s, a unique transition at each cut; four search places (olive grove, stream, thorn bushes, gorge) plus a fenced fold, a ledge, a night trail home and a courtyard with neighbours; silence before the bleat; Luke 15:5-6 (KJV). Full table: out/m6-short.md.

## M6 Short shot plan, round 2 (2026-12-03, 1 request, text only)
- Owner rejected draft 2: lamb walked backward, places empty, wants forest/desert/lake, weather, wolves, more shots.
- ChatGPT: AGREE WITH CHANGES. Storm hook with wolf eyes kept; wanted only 3 dense places (valley, wood, canyon), 23 shots, wolves never touch the lamb and flee from lantern and staff, silence before the bleat, swell on the lift. Full reply: out/m6-short-v2.md.
- Not adopted as-is: carousel and split-screen transitions (channel rule); merging away the owner's desert and lake. Both versions go to the owner as concepts A (8 places) and B (3 places).

## M6 Short script (2026-12-04, 1 request, text only)
- Owner approved the 15 s motion sample (v4); it goes into the film uncut.
- ChatGPT: AGREE WITH CHANGES. Keep the storm hook and the full sample; "That morning" instead of "Earlier that day"; "Ninety-eight" over the lamb in the forest so the count starts before the barn; the search walk gets about 9 s with one big shape per place (pines, dune, lake) and the storm breaks the moon's reflection; two spooked goats as the "other animals" instead of an owl and bats; end on Luke 15:6, not 15:7. Full reply: out/m6-script.md.
- Adopted all of it. Script: 10 sections, 59.5 s, 59 words.

## M6 Short script, round 2 (2026-12-04, 1 request, text only)
- Owner approved the script with: a little more narration; goats OK, add other animals.
- ChatGPT: AGREE WITH CHANGES. Cut my search lines to fit 8.8 s; dropped "knew every one by name" (that is John 10:3, not Luke 15); replaced "not the only one listening" with "There was his lamb." (relief, not a scare). Extra animals: a camel on the dune crest and a heron lifting off the lake, one second each. 100 words. Full reply: out/m6-script2.md. Adopted as written.

## m6-dark-forest (2026-12-04)
- Agreed: fear peaks on the wolf's spring, in profile, with open ground between it and the lamb; relief when the shepherd stands in the gap; silence just before the peak; one owl in the forest; wolf drawing (hackles, pinned ears, low brow, lifted lip).
- Not followed: "cut the goats". The owner approved the goats earlier and asked for more animals, so they now bolt past him in the canyon.

## 2026-12-05 m6-publish (Lost Sheep packaging)
- Asked: clickbait title, emojis, description, 20 hashtags + 3 in title.
- ChatGPT: "Why Leave 99 Sheep for One Lost Lamb? #TheLostSheep #BibleStory #Luke15"; emojis optional, skip; new description with comment question; 20 hashtags.
- Agreed: adopted as-is, emoji-free (owner rule). Saved in deliverables/youtube_metadata.md.

## 2026-12-05 m6-v2 (Lost Sheep V2 remake plan)
- Asked: challenge my 50 s V2 plan built from the owner notes.
- ChatGPT: agree with changes; open on the count at the gate ("Ninety-nine... One short."), cut dunes/canyon, four search beats (look, hear, movement, recognition), close-ups throughout, one new line in the shepherd voice, zero new narrator lines, verse over moving celebration. 52 s.
- Open: ChatGPT drops the storm hook and the butterfly meadow; owner to choose (owner earlier kept the hook).

## LuckyPick r1 (2026-12-06): new channel strategy
- Request: research/_consult/luckypick-r1-request.md; answer: out/luckypick-r1.md ($0.31).
- Agreed: no ms jitter or random layout to "pass verification"; content-led length (5.0 / 6.5 s); fixed board; cell 5 = Lucky's workshop; no fake social-post header; no brand packshots or AI wrapper copies; own sound bed with trend tracks added in the app; 1 Short per day for the first 30.
- ChatGPT stricter than Claude: 0 s of uncleared film/TV clips (Claude had proposed short, transformed clips). Claude accepted this and added the meme-pose parody by Lucky as the middle path. The owner decides (README decision 1).

## LuckyPick mascot (2026-12-06)
- Sent: three gpt-image-2 concepts (gumball machine, fortune cookie, sugar die) as one image. Answer: out/luckypick-mascot.md ($0.18).
- ChatGPT picked B, the fortune cookie, and named it "Slipkin". It flagged that A looks like Benson from Regular Show and that B's slip read as a tongue. Claude agreed and fixed the master (the slip now comes out of the lower crease).
- Profile image: ChatGPT's prompt, 2 high-quality versions; v2 chosen. Both clipped in the round crop, so Claude shrank v2 to 860 px on a matching background with no new generation. Checked at 98 px.
- Image spend: $0.159 concepts + $0.053 master fix + $0.422 profiles = $0.63.

## LuckyPick profile round 3 (2026-12-06)
- Owner: the slip goes back in the mouth (owner beats ChatGPT's crease fix); film and TV clips are allowed; emojis are allowed in YouTube text.
- ChatGPT ($0.11): mouth slip in the avatar, test a plum badge against a teal badge, teal expected to win; About draft (no emojis). Claude agreed on teal after the 98 px check on light and dark UI. Claude added emojis to the About text and named the real mechanics.
- Images: gpt-image-2.5-sunburst edit x2, high, about $0.13 by token usage.

## LuckyPick banner + About round 4 (2026-12-06)
- ChatGPT ($0.09): banner prompt with Slipkin's head and the title in the safe area. It agreed with Claude: name only tools that are really used (CapCut only once the owner does a final pass in it), leaving AI out of the About is fine, and the About alone does not decide YPP.
- The banner model ignored the coordinates (the group was 1.8x too big). Fix: one edit for a clean background and one edit for the transparent logo group, composed in code into the safe area. 4 banner images, about $0.27.
- Owner override (2026-12-06): keep Adobe and CapCut in the About text, don't name Remotion or AI. To keep it true, the owner does an Adobe touch-up and a CapCut final pass per Short (README "Your hands-on steps").
- Banner round 2: the background was edited to put snacks in the desktop strip (2 variants, about $0.13); v2 chosen.

## LuckyPick pilot 1 (2026-12-06)
- r5 plan ($0.15): ACTUAL SIZE gag on #8, cartoon wafers, "ME WITH 8:" shown only at impact, 168 frames. Claude agreed.
- r6 review of the v1 render ($0.12): 5 fixes (a reaction that starts neutral, a visible crumb, the grid clear of the rail, Slipkin clear of his label, the caption at (466,1195)). All applied in v2; the reaction is swapped to a GIPHY State Farm "Zoom In" clip that leans in after the stamp. The maker's mark on the reaction was dropped (the masthead logo stays on every frame).

## LuckyPick pilot 1 v3 (2026-12-06)
- r7 ($0.23): 6.0 s / 180 frames, two memes (5 celebrates, then a cut to #8 at f75), the stamp on the f120 downbeat, music and SFX prompts, the jitter table. Applied, except Kling: the fal balance is 0 and Sora isn't on this key, so the spin is real Three.js 3D with photo textures. ChatGPT accepted this in r8.
- r8 ($0.07): ready; the only blocker is the reaction clips' rights, a risk the owner accepted. Its "hold 0/1 static" suggestion was declined because the owner asked for the flip.
- r9 ($0.07, v4: original meme audio, Kevin MacLeod music, Slipkin poses, no "#"): ready. Its "hold 0/1 static" suggestion was declined again because the owner asked for the flip. The rights note covers a risk the owner already accepted.
- r10 ($0.07, v5: Slipkin as a photoreal puppet rig, Dwight extended, SpinMaze-style copy): ready. The static-0/1 blocker was declined a third time on the owner's request. Used its title option 1 and its description, restyled into SpinMaze's structure.

## LuckyPick workflow (2026-12-07)
- Request: research/_consult/luckypick-workflow-request.md; answer: out/luckypick-workflow.md ($0.05).
- Question: keep `animation`, switch to `studio-animation`, or a dedicated pipeline. ChatGPT: AGREE WITH CHANGES on a dedicated `luckypick-short` (four thin directors around the kit, not a fork of animation); a generic `template-short` only once a second channel shares the same contracts.
- Stages agreed: brief, assets, compose, publish; only "go public" needs the owner; a private upload is not release approval. Novelty check against the previous Short (every variable) and the last three plus the closest older match (substance), with a "returning viewers get a different experience because ___" sentence. Performance reviews are a channel routine, not a stage.
- Claude's changes: the brief stage is named `idea` so the existing `brief` artifact schema and checkpoint code apply; the rights log lives in `asset_manifest` (`license`, `original_url`) and is copied into upload.md instead of a new rights.csv.
