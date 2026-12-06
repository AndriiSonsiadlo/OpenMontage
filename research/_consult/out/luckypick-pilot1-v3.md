**Cut LuckyPick to 6.00 seconds: 180 frames at 30 fps.** That gives every wafer exactly two 3-second revolutions. At 120 BPM it also gives the edit three bars of music: open on the win, cut to the squint at **f75 / 2.50 s**, and land `ACTUAL SIZE` on the downbeat at **f120 / 4.00 s**.

**AGREE** with the owner on the moving opening, alternating digit and centered grid. **AGREE WITH CHANGES** on the Kling workflow: matching the first and last images does not prove that the item made a revolution. A bag showing its edge is the supplied SpinMaze observation; whether Kling produces that motion is a render check. My production assumption is that **#5 remains a spinning product cell**, with Slipkin as its bonus host, and **#8 looks like a plausible pick until the stamp reveals its size**.

## A. Beat sheet

Frames are zero-based and inclusive. Keep the board visible throughout; only the reaction panel and its caption cut at f75.

| Frames | Reaction and caption | Board and Slipkin |
|---|---|---|
| **0–14** | `PEOPLE WHO PICKED 5:` is fully readable on f0. Open on a person **already moving**: an ecstatic grin, shoulders rising, fists coming up. No title card, freeze or fade. | All nine wafers are turning. #5 has a persistent `PICK ANY` label. Slipkin, beside the wafer in #5, springs up 12 px and lands as the fists come up. First tab reads `1`. |
| **15–59** | Play the celebration through its payoff: one emphatic double fist pump or little victory dance. Same caption. | Slipkin does one smaller, 6 px victory hop, then presents `PICK ANY`. A warm inner rim briefly calls attention to #5. Do not bounce the label. |
| **60–74** | Let the winner finish the gesture. Keep the caption through f74. | Slipkin settles and tips toward #8, directly below. The #5 rim subsides. #8 is still normal size. |
| **75–104** | **Hard cut** picture and caption together to `ME WITH #8:`. Enter the squint clip just as the person leans forward; the eyes should be visibly narrowing by f90. | Slipkin leans over the bottom of #5 as if trying to see what the person sees. No change to #8 yet. This delay lets the viewer find the cell before the gag. |
| **105–119** | Hold the same caption; the squint reaches maximum suspicion. | Slipkin holds the lean. The stamp enters **inside #8** over f116–119, still above its landing position. The wafer is turning toward broadside. |
| **120–131** | Keep the face on screen. Do not cut away on the hit. | **Stamp contact on f120.** The wafer contracts to 20% by f125 and settles at 24% by f129. The stamp reads `ACTUAL SIZE` above the tiny wafer, not across it. Slipkin recoils 5 px on contact. |
| **132–167** | Let the person continue peering at the result. `ME WITH #8:` stays fixed. | Hold the legible stamp and tiny **still-turning** wafer. Slipkin peers down again. This is the screenshot frame; nothing else needs to flash. |
| **168–179** | Keep the squint and caption through f179. On replay, cut straight back to the winner and first caption. | Lift the stamp over f168–175; restore #8 to its opening scale over f172–179. Slipkin returns to the opening pose by f179. All spin clocks run through the reset. |

**Loop seam:** the board and music loop continuously; the reaction is an intentional comic cut, not a dissolve between faces. Match the subjects’ eye positions across that cut. Keep caption baselines identical so the new words register immediately.

**Digit clock:** show `1` on f0. Swap the glyph on **f20, 50, 80, 110, 140 and 170**, giving `0, 1, 0, 1, 0, 1`. This yields one swap every second, including across replay, without putting one on the stamp hit.

## B. Celebration clip: five GIPHY searches, in order

| Order | Query | Select for |
|---|---|---|
| 1 | `yes double fist pump reaction` | One face, immediate grin, both fists rising. Best read at phone size. |
| 2 | `seated happy victory dance` | A compact shoulder dance that stays inside a vertical crop. |
| 3 | `quiet celebration fist pump` | A disproportionately proud little win; good contrast with the squint. |
| 4 | `excited winner hands up reaction` | Arms go up without covering the face or leaving the crop. |
| 5 | `happy heel bounce celebration reaction` | A short physical payoff if the face-led searches fail. |

**Ideal take:** one real person, plain background, movement visible from the first frame, peak gesture within the first second, and at least 2.5 s usable without repeating frames. No burned-in words, subtitles, logos, watermarks, TV graphics or identifiable music. Use it muted.

**Publish decision:** GIPHY is discovery, not clearance. **UNSURE** whether either reaction asset is cleared for commercial YouTube use from the information supplied. If rights cannot be documented, **do not wait for owner input or publish the GIF**: generate two original, non-celebrity reaction shots with commercial-use rights, ideally the same performer and framing—first the fist pump, then the skeptical lean. That also makes the two beats feel written for this joke. Licensed clips address copyright; they do not by themselves resolve YPP reused-content concerns. The strongest channel asset here is Slipkin delivering a different authored payoff in each episode, not a rotating supply of borrowed faces.

## C. Music

**ElevenLabs Music / Lyria prompt:**

> Exactly 8 seconds, four bars of 4/4 at a steady 120 BPM. Original instrumental comic funk for a deadpan prize reveal. Dry muted electric bass, clipped clavinet chords, tight kick, light rim clicks, closed hi-hat. Start directly on beat one, already in the groove. Bar 1 feels like a small victory; in bar 2 leave a little space between the bass notes for a suspicious reaction. Strongest musical punctuation is bar 3 beat 1, exactly 4.000 seconds: short low bass note and tight kick together, leave the upper frequencies clear for a rubber stamp. Immediately resume the small bouncing groove. One-chord vamp; both bar 3 and bar 4 must lead cleanly back to bar 1. Medium energy, playful rather than frantic. No vocals, cheering, stamp sounds, risers, fills across bar lines, reverb tail, or recognizable melody.

Use **bars 1–3**. In the waveform, align the opening transient to f0 and the bar-three transient to f120; do not assume the generator honored the timestamp. Trim on the next bar line at exactly 6.000 s. Check three consecutive loops for a late kick or click.

**Mix:** aim for **−15 LUFS-I ±1** on the full Short, true peak **≤ −1 dBTP**; these are mix targets, not YouTube requirements. Start the music bed around −18 LUFS, duck it **4 dB at the stamp** with a 15 ms attack and 140 ms release, and only 2 dB for the reaction switch. Check on a phone speaker: the bass can disappear, but the rhythm, stamp and tiny squeak should still read.

## D. Sound effects

Generate isolated one-shots. Trim generated lead-in and place the **audible event**, not the file boundary, at the specified frame.

| Placement | ElevenLabs SFX prompt |
|---|---|
| **f4**, 0.20 s; Slipkin’s first hop | `One short bright toy party-popper snap with a tiny paper flutter, cheerful and close-miked, dry mono, no crowd, no voice, no music, no explosion, under a quarter second.` |
| **f72–76**, ending just after the caption switch | `Single very short dry fabric zip sideways, brisk little whisk with an abrupt stop, playful scene-change punctuation, no pitch rise, no voice, no music, no echo, 0.16 seconds.` |
| **f120**, 0.25 s; loudest SFX | `One decisive office rubber stamp pressed hard onto paper on a wooden desk. Immediate compact midrange thock, slight rubber slap and paper contact, close dry recording. One impact only, no metallic ring, no reverb, no voice, no music.` |
| **f126**, 0.17 s; quieter than stamp | `One absurdly small high rubber squeak, a pinched descending two-note chirp that stops dead, cute but understated, dry mono, no animal, no voice, no music, under 0.2 seconds.` |

Leave the digit flips silent. A recurring click would give a decorative tab as much narrative weight as the reveal.

## E. Video effects: five only

1. **Digit flip:** centered on each swap frame listed in A. Over five frames, compress the glyph vertically `100 → 72 → 30 → 78 → 100%`; switch at minimum height. Use at most 2 px vertical blur. The tab backing stays still.
2. **#5 winner rim:** 4 px warm-gold inner keyline, rising from 35% to 85% opacity over f0–8, easing to 35% by f22 and out by f64. No bloom over white.
3. **Stamp impact:** over f116–119 move the stamp down 16 px. On f120 land at 105% width and 94% height; settle to 100/100 by f124. Keep the ink readable and the `8` tab uncovered.
4. **Wafer shrink:** animate **only the #8 product layer** around its center: `100% f120 → 20% f125 → 24% f129`. Keep the cell, stamp and digit full size. Reverse the scale only during the seam reset.
5. **Local recoil:** displace #8’s inner white plate downward 3 px on f120, upward 1 px on f122, neutral by f124. No full-screen shake, flash or blur; the viewer needs to track a suddenly tiny object.

## F. Centered, hand-arranged layout

Canvas **1080 × 1920**. Board zone **y0–1130**, centered on **(540, 565)**. Use white **292 × 304 px** cells on a pale neutral board so the white cell edges remain discernible. Nominal center coordinates: **x = 226, 540, 854**; **y = 233, 565, 897**.

Apply `dx, dy` to the **whole cell**. Apply scale and rotation to the **item only**, relative to a nominal 210 px broadside width; composite the digit and labels upright. This gives real spacing variation without making the typography look misregistered.

| Cell | dx px | dy px | Item scale | Item rotation | Spin phase at f0, source frames |
|---|---:|---:|---:|---:|---:|
| 1 / 0 | −3 | −2 | 100% | −1.6° | 4 |
| 2 | +2 | +3 | 97% | +1.1° | 32 |
| 3 | +3 | +1 | 102% | −0.7° | 12 |
| 4 | +1 | +2 | 102% | +0.7° | 71 |
| 5 | −1 | −1 | 100% | −1.1° | 8 |
| 6 | −2 | −3 | 98% | +1.8° | 43 |
| 7 | −1 | −1 | 97% | −1.7° | 26 |
| 8 | +1 | +2 | 101% | +1.3° | **60** |
| 9 | 0 | −1 | 100% | −0.4° | 79 |

Both offset columns sum to zero, and the outer extents stay centered. Source frame is `(timeline frame + phase) mod 90`. If source f0 is broadside, **#8 arrives broadside precisely at f120**. The others don’t all turn edge-on together.

Start the reaction zone at **y1130**. Set each caption on one line, centered at **x540**, baseline **y1230**, in roughly **62 px bold condensed type** on a solid dark band. Frame the reaction eyes near **(520, 1430)**. Keep the face and both punchline labels away from the lower-right UI; **do not shift the grid** to do that.

## G. Kling O3 turntable

Use a distinct reference still per wafer variation, consistently lit. Start with a broad face showing clear layered wafer texture and a narrow but visible side: the model needs a plausible thickness to reveal.

**Prompt:**

> Locked-off studio product photograph on a perfectly uniform pure white seamless background, RGB white. One intact, unbranded rectangular wafer bar, centered and suspended in place, long dimension horizontal, fine photoreal wafer layers and baked texture. The physical wafer itself makes exactly ONE full clockwise 360-degree turn about a vertical axis passing through its center in exactly 3.0 seconds, constant angular velocity. Begin broad face toward camera; at one quarter turn show the narrow end and real thickness; at one half turn show the reverse broad face; at three quarters turn show the opposite narrow end; complete the turn in the original pose. Rigid solid object, constant proportions, constant elevation, stable studio lighting, crisp silhouette. First and final pose match the supplied reference. No camera orbit, pan, tilt, zoom, lens change or reframing. No rocking back and forth, flat image flipping, in-plane spin, wobble, deformation, melting, biting or breaking. No hands, crumbs, packaging, text, logos, plate, stand, pedestal, props, extra objects, cast shadow, floor line, background texture or background color change.

**Acceptance test:** inspect the quarter-turns: **face → narrow end → back → opposite end → face**, with texture moving consistently in one direction. Reject a mirror flip or a 180° turn that reverses, even if its endpoints match. Normalize to **90 unique playback frames**; if the closing frame duplicates the opening frame, exclude that duplicate before retiming. Play it twice and check for a hitch. On composite, normalize the empty background to pure white before Multiply: Multiply removes white, **not** a drifting gray rectangle.

**#8 spins too.** Use an intact mini-wafer with the same visual finish, initially displayed at normal pick size. Keep its spin running under the scale animation and through the hold. At 24% it should still be about **50 px wide broadside**: small enough to earn the stamp, large enough that the viewer sees a ridiculous prize rather than an empty cell.