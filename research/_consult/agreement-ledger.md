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
## LuckyPick Short 2: scoop thief (2026-12-06)
- r1 plan ($0.11): AGREE WITH CHANGES. The rule became "pick three flavours" rather than numbers (so 0/1 can't mean chocolate twice), the Lucky Lab joke flavour was dropped, and 8 is Salted Caramel with a caramel curl as the culprit's clue. 195 frames with one cone turn. Holt "Vindication!" then Vizzini "Inconceivable!". Authored layout: board bottom 1104, caption 1112-1204, watermark y=1508 at x=36, plus a new offset table. Applied. Claude's changes: Slipkin stands instead of sitting, and is scaled up so the cheek reads. The cones are real 3D lathe cones (Kling and Veo are blocked). The Holt clip is cropped to follow his head so the burned-in credits stay out.
- Owner (2026-12-06): small authored layout differences per Short, to look hand-made. Recorded in director-notes. ChatGPT noted again that it does not change YPP review.
- r2 frame review ($0.06, contact sheet v2): theft readable with the sound off. Applied: an outlined, thicker slip; contact held 99-103; a bigger cheek bulge from 110; the scoop return halfway at 185 and seated on 190. Partly declined: "remove the gold cell 5". The bonus cell is a channel signature, so it stays gold, but the rotating rays are gone so they no longer pull the eye. Noted but not changed: the Blueberry label right edge (~x 935) next to the Shorts rail. It sits at the same place as Short 1's labels, above the rail. Copy: its title plus 2 emojis, its description, and the cover at 3.25 s.
- Owner (2026-12-07): back to the last-like-digit rule. One gag meme needs each viewer to own exactly one outcome. Vary every aspect per Short. r3 ($0.01): agreed. Its caption "EVERYONE EXCEPT 8:" and its title were used. Its masthead "LIKES: FINAL DIGIT" was declined in favour of Claude's clearer "LAST DIGIT OF THE LIKES / = YOUR SCOOP".

## LuckyPick batch 5 slate (2026-12-07)
- Request: research/_consult/luckypick-batch5-request.md; reply: out/luckypick-batch5.md (gpt-6.2-astra, $0.20).
- Agreed: one meme on four of five; doughnut hole-in-one, pizza fights back, pickle soda, one-fry portion, waving lime jelly.
- Owner overrides: Short 7 keeps the like count's last digit (not battery); every board readable on frame 0 (soda label not turned away).

## LuckyPick Short 3: doughnut hole in one (2026-12-07)
- lp3-plan ($0.25): AGREE WITH CHANGES. Applied: its layout values and jitter table, the 0/1 flips at f8/46/83/121, the four SFX prompts, a curved putt up the 4/5 gutter (the straight 8 to 0/1 line hit cells, as it said), a short rim ride instead of an orbit, the seat on Carl's stressed "hole", and the bakery-tissue wipe that resets the board under cover (f137-149) with the Caddyshack preroll revealed above the tissue edge. Its title, description and hashtags were used, restyled with emojis (channel rule). Claude's changes: clip window 69.85 s so Carl's swing lands on Slipkin's contact (f8) and "hole" on the seat (f127); its suggestion to fold the meme watermark into the header was declined (owner rule: faint handle over the meme panel), moved to the panel's top-left instead.
- lp3-review ($0.12, v1 contact sheet): AGREE WITH CHANGES. Applied all three: a dark socket behind the seated hole so it reads as "in", air between stirrer tip and ball at address closing on contact, and the 0/1 glyph never squashed below 75 % so a flipping 0 can't read as 8. Frame 0 passed; loop timing kept.
- Images: gpt-image-2.5-sunburst x4 (doughnut sheet high, box, stirrer, tissue medium). SFX: ElevenLabs x5 (subscription).
## LuckyPick Short 4: the pizza pulled back (2026-12-07, lp4)
- r1 plan (lp4-plan, $0.22): AGREE WITH CHANGES to Claude's hat-first loop (hat already on the 7 Four Cheese slice at frame 0, Slipkin hatless in cell 3 fishes it back with a telescoping pizza server, loses the tug, hat snaps back; frame 149 leads into frame 0). Accepted: the snap is the server blade slipping out from under the brim with the cheese strand intact; a pizzeria shutter over the meme panel at the seam; labels (Hot Honey for hot honey soppressata); authored layout (rows 356/650/944, cell height 272, board bottom 1088, caption 1100 h80, watermark x48 y1496, offset table); phone-size sizes (strand 12-16 px, hat about 100x75 px); SFX prompts.
- Declined on owner rules: the two-sided printed 0/1 tab (owner wants the 1/0 flip: six flips 25 frames apart keep 1 on both sides of the seam); the emoji-free title; its hashtags (#PuppetComedy, #VisualComedy) in favour of the channel style; its masthead "LAST DIGIT OF LIKES / = YOUR SLICE" (too close to Short 2's wording) in favour of the slate line "READ THE LIKES." / "LAST DIGIT = YOUR SLICE".
- Claude's correction: the plan request claimed a Nemo chorus at f102; transcription showed no speech there. The meme is spliced instead: rope gulls "Mine?" (src 82.73-85.33, line on f53), hard cut at f78 to the gulls smashing into the sail with "Mine!" (src 145.5-147.4, first "Mine!" on f102 = hat lands). Music stays out after the snap so the seam carries only the meme audio under the shutter.
- r2 key-frame review (lp4-review, $0.14, board frames f0/60/90/104/112 of v2): AGREE WITH CHANGES. Applied: the release now reads (hat 45% of the way back over cell 5 by f104, empty blade pointing up, strand on the 7-facing brim edge); slack-to-taut strand (30 px sag over his head, taut by f72); a bigger lean-back for the tug (tilt 20-24, feet wider); a seated, hips-dropped reaction with a flinch on the f110 landing; a dark keyline on the server blade; the hat rides 60 px back on the blade so the steel shows. Cover = f0 (its pick). Noted: 0/1 flip reads as a dash for one frame (kept, owner flip). Claude added: meme volume ramps under the shutter at the seam.
## LuckyPick Short 5: soda, pickle light (2026-12-07, lp5)
- r1 plan (out/lp5-plan.md, $0.20): AGREE WITH CHANGES. Applied: click before the cut so the pickle is seen before Michael reacts, keep the "Mm-hmm" in the Burns shot, momentary pull switch (light on only while held, off by 188), deadpan to camera in the stare, its layout table (board bottom 1096, rows 370/654/938, cellH 272, caption 1106-1196, watermark x44 y1496, stepped shelf depths), its four SFX prompts. Changed by Claude: the clean Burns shot is only 40 frames, so the whole beat moved 12 frames earlier (click 32, pickle 34, cut 40); its jump-cut math was off, recomputed from the transcript (one cut in the silent stare). Declined: its long masthead (too long for one line; used "YOUR SODA IS THE DIGIT / THE LIKES END IN") and a permanent 0/1 (owner keeps the flip). Owner override: DILL PICKLE label readable from frame 0.
- r2 key-frame review (out/lp5-review.md, $0.07, frames 0/36/140 of v2): AGREE WITH CHANGES. Applied: neutral background on 5 (gold read as "selected"), a crooked tapered pickle, a spark that runs down the cord on the yank plus a pilot light that snaps on with the click (causality with sound off), deeper ginger beer, cell 2 phased so the pickle turns broadside after the reveal. Declined: masthead rewording (kept distinct from Short 1's wording). Rights note: owner already accepted the clip risk.
## LuckyPick Short 6: one fry (2026-12-07)
- r1 plan (lp6-plan, $0.08): AGREE WITH CHANGES. Taken: the machine's belt feeds the loaded boat out and an empty one in on "MORE?!" (Claude's retraction read as taking the prize away; hands stay off), a fixed "PORTION CAM: 9" inset instead of a board push-in, landing at f42 with a hold to f59, keep Bumble and 195 frames, no count or price on 9, feed SFX instead of a vacuum. Declined (owner rule): stationary boats; every item moves, so each boat swings on its spot.
- r2 frame review (lp6-review, contact sheet v1): AGREE WITH CHANGES. Applied: cam push stops at the landing, quote subtitles under "ME WITH 9:" ("Please, sir..." / "...I want some more." / "MORE?!"), setup louder (now -18.5 LUFS) with the waltz ducked around the tik, gold highlight on 9 from f16, neighbour cell masked in the cam, fry kept left of x=900. Declined: moving the gold off cell 5 (channel signature; we added the 9 outline instead). Used its description structure and a variant of its title; cover at 1.73 s.
## LuckyPick Short 7: jelly waves back (2026-12-07, lp7)
- Plan lp7-plan ($0.27): AGREE WITH CHANGES. Taken: Slipkin waves back and the hand answers bigger, then he jams the mould back on (loop); open-bottom glove mould rolled up from the cuff; exact wave keys (89-109 at 22 deg, 115-131 at 30 deg, fingertips lag 2 frames); shared jiggle impulse at f84; 0/1 swaps at 15/40/65/90/115/140; no push-in; circular meme edit (creature-hand insert across the seam, hard cut to Henry on the pop, back on the slap at f142); masthead "LIKE COUNT: KEEP THE LAST DIGIT / THAT'S YOUR JELLY"; its four SFX prompts; offset table. Declined: a skinned 3D hand (Claude: a photoreal sprite on a bending mesh gives the same screen motion); its row centres y325 (would hit the channel header), Claude used 381/664/947.
- Review lp7-review ($0.12, v2 key frames): hand big enough at half size. Applied: waving glove at 130%, flatter lap mould, a stretched silicone strip at f66-83, a 6 px cuff lip with a shaded underside, lime saucer at 85%, smaller watermark. Its title "My Lime Jelly Just Waved" was declined for Claude's "Why Did My Lime Jelly Wave Back?" (the slate hook, as a question); its description was adapted. Its NOT READY verdict asked for one silhouette-and-cuff pass; all three fixes were applied in v3 and no re-review was run. v4 only fades the mould slap out before the loop seam. Rights note (source is not clearance) logged; owner accepted the risk.
## LuckyPick rules v2 (2026-12-07)
- Request: research/_consult/luckypick-rules-v2-request.md (+ donut frame); answer: out/luckypick-rules-v2.md ($0.12).
- Owner's eleven notes on Shorts 3-7: symmetric grid, a safe top for the phone UI, real branded packages, a pinned comment in upload.md, short "=" rule text, Slipkin modes, no non-meme bottom panels, real 3D turns, no overlaps, labels inside their cells, varied caption wording.
- ChatGPT AGREE: drop JITTER, use equal gutters, put the pinned comment in upload.md, no rotateY on flat PNGs, check moving bounds on every frame. AGREE WITH CHANGES: header y=96-196, grid from y=312, seam caption about 64 px.
- Owner beats ChatGPT on two points: (1) it advised photographing real packages and never AI-generating wrappers; the owner asked for recognisable real packages, so they are generated with gpt-image (tested on Jell-O Lime, legible at 200 px, $0.06). (2) It preferred "LIKES: LAST DIGIT = ..." and repeating one rule; the owner endorsed "LIKE'S LAST DIGIT = ..." and per-Short variety, so all forms rotate.
- Claude's changes: cells are 300x270 instead of 300x260, so items stay big; the grid runs y=306-1164, the seam is at 1190 and the meme is 730 px tall. Lester's Fixins Pickle Soda verified as a real product (Rocket Fizz).
- Noted, no action (risk already accepted by the owner): ChatGPT's reused-content warning about film-clip reactions, and its idea of original reaction performances.
- Review round (research/_consult/luckypick-rules-v2-review-request.md, one composite frame of the five re-renders; out/luckypick-rules-v2-review.md, $0.09). Applied: the doughnut caption becomes "WHEN THE LIKES END IN 0/1:" ("SAY 0/1" could mean zero or one likes); pizza gets a "Mine? / MINE!" subtitle for the muted read and a darker header band; fries' cell 9 is highlighted from frame 0. Declined (owner rule): its BLOCKER to replace the flipping 0/1 tab with a static "0/1" pill; the owner asked for the flip and it has been kept three times before. Upload order doughnut, pizza, soda, fries, jelly (AGREE WITH CHANGES): soda's second caption changed from "MY FRIEND WITH 2:" to "WHEN THE LIKES END IN 2:" so it does not repeat pizza's "[who] WITH [digit]" form back to back. Soda cover moved to frame 66, clear of the 0/1 flip.

## LuckyPick engagement, captions, gold cell, cadence (2026-12-07)
- Round luckypick-engagement (request research/_consult/luckypick-engagement-request.md, answer out/luckypick-engagement.md, $0.07). Agreed and written to director-notes.md: seam caption and quote subtitles only when the reaction-to-digit link is otherwise unclear (owner: "keep sometimes"); no solid gold cells, one 0.5 s gold outline on the gag's payoff cell; one Short per day, trial two per day after two series beat the channel median on stayed-to-watch and average percentage viewed over 72 h, with 14 approved Shorts banked.
- Owner corrections the same day: text sits on a back layer and Slipkin and props pass over it (props may overlap other items); the jelly Short with simulated jellies was published (https://www.youtube.com/shorts/CyHe_xMmrC4) and stays as it was; real packages for packaged categories (soda), simulated dishes for served food; the Jell-O box board becomes its own new Short. The static 0/1 pill (ChatGPT's earlier blocker, repeated here) is shown to the owner as a mockup and not applied.
- Round luckypick-jello-plan ($0.08): new Short "Jell-O Jackpot" (mode B, Slipkin owns 9 with a LUCKY/UNLUCKY slip, Jell-O boxes spin as slot reels, Grail Knight "He chose poorly."). Applied; the Indy reaction shot was dropped (too foggy at phone size) and the Knight shot is slowed to 0.88x to fill the loop; rule line "LIKE'S LAST DIGIT = YOUR JELL-O" (not "YOUR CELL"); the 0/1 tab keeps the channel's flip.
- Round luckypick-v21-review ($0.08) on pizza, fries and Jell-O key frames. Declined: both BLOCKERs, which read the intentional 0/1 flip as an error (the owner's open decision, mockup at ~/studio-data/channels/luckypick/mockups/zero-one-tab-mockup.png; ChatGPT has now misread the flip in three rounds, which is itself evidence for the static pill); the pizza FIX for the server crossing the BBQ label (owner rule: props pass over text). Checked and OK: the fry visibly rises out of the boat into the nozzle (f93-98); the hat leaves on the strand before the snap-back.

## LuckyPick text lines, captions, Slipkin's slip (2026-12-07, owner round 3)
- Round luckypick-textlines ($0.08). Owner: "digit line" (text above the meme naming the digit) is required on every Short; "caption" means a transcription of the meme. Agreed: captions default off, only when the muted viewer would lose the setup or punchline, never on a face. Digit lines: pizza "3'S HAT. 7 SAYS MINE!", fries "CAN 9 HAVE SECONDS?", Jell-O Jackpot "9: SHOULD'VE CASHED OUT". Owner keeps the flipping 0/1 tab (decided). Mode B is no longer a fortune mode: the slip may show a joke message in any mode, never a fortune for a digit. Jell-O Jackpot reworked: Cherry back in 9, Slipkin a visitor who wins 9 a x3 bonus, pulls AGAIN!, and loses it on "He chose poorly."
- Owner round 4 (2026-12-07), no ChatGPT round: the custom digit lines from luckypick-textlines are rejected. Default forms only (PEOPLE WHO GOT ... (OR ...), PEOPLE WHO DIDN'T GET ..., ME WITH ..., EVERYONE EXCEPT ...), no jokes, questions or meme descriptions. Applied: donut "PEOPLE WHO GOT 0 OR 1:", pizza "ME WITH 3:" (caption "Mine!") then "PEOPLE WHO GOT 7:", soda "ME WITH 8:" then "PEOPLE WHO GOT 2:", fries "ME WITH 9:" / "EVERYONE EXCEPT 9:", Jell-O Jackpot "PEOPLE WHO DIDN'T GET 9:". Digit line look varies per Short (font, size, digit colour, nudge). Reference study of the top SpinMaze and MemeFortune Shorts recorded in director-notes (Proven reactions).
