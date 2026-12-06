## 1. Pick B: the fortune cookie

**AGREE WITH CHANGES — choose B, but make the paper slip its game mechanic, not its tongue.** A has the best single animation: turn the crank, get a number. B has the better *mascot*: it can draw a number, react to the snack, or deliver a punchline, all with the same prop. Its recurring move should be **the Slip Snap**: the cookie tugs a short paper tab, it snaps open to reveal the board number, and the cookie reacts to what it picked.

| Criterion | Judgment |
|---|---|
| **Reads at 98 px** | C has the simplest outline, but the sugar crystals disappear and it becomes a white die with a damaged corner. B retains three large shapes: gold fold, green clover, ivory slip. A’s eyes compete with a dome full of bright balls; the little numerals aren’t what will identify it at avatar size. |
| **Number/luck connection** | A wins on numbers without explanation. B wins on luck: fortune cookie plus clover. One Slip Snap establishes the number rule. C suggests a six-sided roll, which isn’t a natural match for this board. |
| **Five-second animation range** | A’s crank is excellent, but many variations will end with the same ball coming out. B’s slip can be pulled, stamped, folded, misread or used as a pointer. The crease and clover can act even when there’s no reveal. |
| **Distinctiveness** | **UNSURE against the nine specific competitors**; I don’t have their mascots or thumbnails here. My assumption is that repeat viewers will learn a gesture faster than a fine detail. I’d compare a silent, half-second Slip Snap against those nine channels, not just compare the finished illustrations. |
| **Merch and brand** | B offers more than a printed face: a plush with a pull-out fortune, a sticker with a different message on each slip, or a pin recognizable from the fold and clover alone. |

**What I’d fix in the image:** B’s slip currently hangs out of its mouth like a tongue or a single long tooth. Keep the smile, but have a **square-ended strip exit sideways from the lower cookie crease**, with one visible fold line. Keep the clover short-stemmed so its four leaves read inside the crop. The gloves and sneakers are generic cartoon shorthand; keep them for acting, but don’t rely on them for identity. On A, the hand appears to grip the crank shaft rather than the red grip. More importantly, a red, glass-headed gumball-machine character invites comparison with **Benson from *Regular Show***. That’s a recognition risk, not a claim that the designs are identical.

## 2. Name

**DISAGREE with keeping “Lucky” as the character name.** Keep **LuckyPick Memes** as the channel and call the cookie **Slipkin**. Two syllables, easy to say, and the name points to the prop the audience should remember. “Slipkin picked 5” also reads naturally as a caption. It’s a naming recommendation, not a clearance result; check handles and relevant trademarks before ordering merch. Don’t add “Slipkin” as a third line in the avatar.

## 3. Profile image

Crop the supplied image to **B alone** and use that crop as the edit reference. Exact prompt:

```text
Create one finished 1024 × 1024 px YouTube profile image, square and fully opaque. Use the attached middle-character crop as the identity reference: a warm golden folded fortune-cookie mascot with a deep central crease, expressive dark oval eyes, arched brows, a small smile, and one bright green four-leaf clover sprouting from the top.

Design for the final viewing size of 98 px in a circular crop. Fill the entire square with solid deep plum #30213D. Keep all essential art and lettering inside an imaginary centered circle 890 px in diameter. Do not draw the circle.

Upper half: one large, front-facing cookie portrait, cropped to the cookie body; no arms, legs or shoes in this icon. Give it the reference character’s mischievous raised eyebrow. Make the two folded halves unmistakable. Keep the clover on a short stem, with four clearly separated leaves. One broad ivory fortune strip projects to viewer-right from the LOWER COOKIE CREASE, separate from the smiling mouth. Square paper end, one fold line, no writing. Use clean dark outlines, broad flat colors and one simple shadow shape. No crumbs, speckles or glossy highlights.

Lower half: set the following exact title on two centered lines:
LuckyPick
Memes

Preserve that capitalization and spelling. Use bold, slightly condensed, rounded sans-serif lettering in warm ivory, directly on the plum field. No banner. Give both lines approximately equal letter height; the second line is naturally narrower. Aim for 100 px capital height on the source canvas. Place the first line around y=650–750 and the second around y=765–865. Leave clear air between face and type. No script, curved text, extra words, numbers, border, watermark or other objects. The face and the title must both read at a glance.
```

**Acceptance test:** Apply the actual round mask, export at **98 × 98**, and look at it without zooming. Can someone read *both* words and distinguish paper from tongue? If the portrait works but the lettering fails, keep the art and typeset the two lines manually. Don’t shrink a good face to rescue bad generated type.

**Pose-generation rule:** Use a clean **full-body B master**, not the avatar, as the edit reference. First correct the slip exit on that master and lock it. Then prepend this to each pose request:

```text
Edit the supplied full-body Slipkin master; do not redesign the character. Preserve cookie proportions, central crease, eye and brow shapes, four-leaf clover and stem, gold body color, ivory gloves, red low-top sneakers, hand anatomy, outline weight and single-shadow style. The ivory fortune strip originates at the lower cookie crease, never the mouth. Preserve its width and square tip; only its length and fold may change. Match the master’s orientation; do not mirror its features. Change only the specified pose, expression and paper action. No lettering, digits, new costume or extra props unless requested.
```

Add the **actual selected board label in the edit**, rather than generating it into the pose. That keeps the paper legible and prevents the mascot from revealing a different pick than the board.

## 4. Twelve reusable five-second beats

For reveal beats, start with the tab **already pinched**. Aim for anticipation by **0.3 s**, reveal by **1.0 s**, hold the readable result through **2.0 s**, then spend the remaining time on the snack-specific reaction and return to the opening pose. Keep the action in the lower panel; a pointing glove can lead the eye to the board without covering the food.

| # | Pose / animation | Role |
|---|---|---|
| 1 | **Slip Snap:** Pinch the tab, tug, snap the strip flat toward camera, hold the selected number, fold it shut. | **Signature — default pick** |
| 2 | **Clover Lock:** The clover rocks left-right like a metronome, stops with a flick, and Slipkin’s eyes lock onto the selected cell as it lights. | **Signature — selection cue** |
| 3 | **Workshop 5:** Only on a 5 result, Slipkin folds the slip into a little work order, stamps it with a palm, and presents that episode’s workshop creation. | **Signature — exclusive to cell 5** |
| 4 | **Fortune Flip:** Show the number on the front; flip the slip to a single episode-specific reaction symbol on the back; deadpan to camera. | **Signature — punchline variant** |
| 5 | **Double take:** Eyes go board → camera → board. One eyebrow rises on the second look. | Reaction |
| 6 | **Paper binoculars:** Curl the slip into a tube, inspect the snack through it, lower it slowly. | Suspicion |
| 7 | **Brace for crunch:** Cover both ears, squeeze eyes shut, then peek when the crunch lands. | Impact reaction |
| 8 | **Too sour:** Pucker, pull elbows inward, let the clover droop, then spring upright. | Taste reaction |
| 9 | **Snack appraisal:** Lean toward the pick, sniff twice, pause, give one solemn nod. | Approval |
| 10 | **Missed grab:** Reach toward the snack, close the glove on empty air, inspect the empty palm. | Disappointment |
| 11 | **Buddy entrance:** Lift the strip like a theater curtain, glance at the revealed snack buddy, bow them in. | Guest introduction |
| 12 | **Paper fan:** Fan the face faster as the spicy reaction builds; freeze when the clover blows sideways. | Heat reaction |

**Monetization distinction:** Reuse the *gesture*, not the whole joke. The Slip Snap can be the recognizable opening; what Slipkin predicts, makes in cell 5, or does about the selected snack should supply the episode’s original payoff. A recurring mascot pasted over largely interchangeable third-party GIFs is not, by itself, a strong answer to reused- or mass-produced-content risk. GIF availability on GIPHY is also not proof of commercial reuse rights.