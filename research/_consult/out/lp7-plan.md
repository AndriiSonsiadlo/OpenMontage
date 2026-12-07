## A. AGREE WITH CHANGES

Keep the unmoulding, the lime hand and the cut to Frankenstein. Change three things: **build the hand in actual 3D, keep the board locked, and give Slipkin the return wave.** A damped oscillation after a pop looks like jelly physics. A hand that comes to centre, waits for Slipkin to wave, then waves *bigger* looks alive.

**Premise:** The last digit of the like count picks your fruit jelly, and Slipkin is already struggling to unmould Lime in cell 5.

**Payoff:** The lime hand waves, Slipkin nervously waves back, and its much more enthusiastic reply makes him put the mould straight back on.

**Masthead, on frame 0:**

```text
LIKE COUNT: KEEP THE LAST DIGIT
THAT’S YOUR JELLY
```

| Left | Centre | Right |
|---|---|---|
| 0/1 · Strawberry | 2 · Mandarin | 3 · Blackcurrant |
| 4 · Mango | 5 · Lime | 6 · Peach |
| 7 · Raspberry | 8 · Pineapple | 9 · Sour Cherry |

Caption throughout: **ME WITH 5:**. No hash sign in the composition.

## B. Animation: frames 0–149 inclusive

**Build assumptions:** Coordinates below are output pixels, local to the centre of cell 5; positive y is down. Slipkin’s position means his pelvis anchor. Put the wrist at `(+42,+53)`, upright fingertips at about `(+42,-67)`, and the glass saucer centre at `(+42,+65)`. Make the palm about 72 px wide with a distinct side thumb and **visible gaps between the fingers**. Give it a pale transmitted rim against a darker, quiet background. The gaps and thumb matter more at phone size than detailed fruit texture on the fingers.

Use a skinned, thickness-bearing hand mesh, not a photo on a bending plane. Give the wrist, palm and distal fingers separate controls. Make the mould an **open-bottom silicone glove mould**: Slipkin rolls the cuff up, turning it inside out into his gloves. That solves the spatial problem of getting a hand-length rigid silhouette off the fingertips without entering the row above. A transparent sprite sequence is fine for the mould; use front and back layers while it surrounds the hand.

| Frames | Slipkin, mould and hand |
|---|---|
| **0–6** | Start loaded, not walking in. Pelvis `(-67,+23)`, both sneakers planted, eyes on the cuff. Gloves pinch its left lip at `(+8,+36)` and `(+15,+49)`. Mould fully seated; green and finger divisions already visible through the frost. No anticipation hold longer than these seven frames. |
| **7–17** | First tug. At f12 pelvis `(-74,+21)`; cuff stretches 9 px up-left, then slips back to 3 px above its seat at f17. Saucer stays put. |
| **18–29** | Second tug. At f24 pelvis `(-78,+20)`; cuff travels 15 px up-left. This time it catches: retain 8 px of exposed green wrist at f29. Eyes track the new green strip. |
| **30–53** | Begin the continuous peel. Lower edge of the frosted material climbs from local y `+45` to `-7`; wrist and lower palm emerge glossy, in that order. Pelvis travels to `(-74,+13)`. Gloves travel with the **rolled cuff**, not with the top of the mould. |
| **54–69** | Cuff reaches y `-49`. Palm and thumb are free; four fingertip caps are still frosted. Gather the peeled silicone into folds left of the fingertips. Slipkin’s arms extend, pelvis `(-79,+12)`. |
| **70–83** | Stuck. By f83 pelvis is `(-90,+18)`, heels braced, gaze up-right. Wrist is pinned; upper hand leans **14° left**, fingers stretched to **106%** length toward the gloves. Keep the mould’s highest pixel below local y `-121`. No camera move. |
| **84–89** | **Release on f84. Cut to Henry on this exact frame.** The bunched mould jumps 24 px left into the gloves. Slipkin lands on his bottom at `(-84,+45)` on f89. Finger length recovers by f87; the hand recoils through **9° right at f87**, back to upright at f89. This little recoil is physics, **not** the first wave. |
| **90–104** | First deliberate wave, using the keys below. Slipkin stays completely still after landing: wide eyes, no blink, no clover follow-through. Mould is gathered against his lap. Keep his face clear of the hand silhouette. |
| **105–115** | Slipkin keeps the mould in his lower glove. Raise the empty glove beside his cheek, centred about `(-54,-13)` by f109; tilt it 16° toward the hand on f111 and back on f115. One small, unmistakable answer. His head stays still. |
| **116–131** | The jelly answers with the larger wave below. Slipkin watches without moving until f127; on f128–131 his empty glove drops to join the mould. No extra facial gag. |
| **132–141** | Slipkin springs from seated to a forward crouch, pelvis to `(-61,+17)`. Swing the bunched mould **over the tips first** at f136, then unroll it down the fingers and palm. The hand yields a little inside it; it does not turn into a still image. |
| **142–149** | Cuff hits the saucer on **f142**. Return-cut the meme panel here. Mould compresses 4 px at f143, rebounds 2 px at f145, settles by f148. Gloves slide down to the original two cuff grips. At f149 the pelvis is within 1 px of the f0 pose, moving into it. No freeze, dissolve or duplicated end frame. |

**Wave keys.** Wrist pivot stays fixed. Angles below are screen-space tilts of the open palm; negative is toward Slipkin. Use eased arcs with zero velocity at the peaks, passing through centre without braking mid-swing.

| Gesture | Frame : angle |
|---|---|
| First wave — one full left/right swing | `89:0°, 94:-22°, 99:0°, 104:+22°, 109:0°` |
| Listening beat | `109–115:0°` on the gesture control; the surface still moves |
| Reply — one full, bigger left/right swing | `115:0°, 119:-30°, 123:0°, 127:+30°, 131:0°` |

Give the distal fingers **two frames of lag**, with at most 5° extra bend. Don’t flap individual fingers. With a 120 px wrist-to-tip distance, the first wave travels roughly **45 px peak to peak even at half-size**; the reply travels about 60 px. Keep the palm facing the viewer. The sideways travel, still wrist and pause for the glove are what distinguish the gesture from a wobble.

**Turn, jiggle and loop implementation:**

- Eight fluted jellies: actual rotating meshes, fruit inclusions under the glossy surface, fixed lighting and stationary saucers. Use 150-frame revolutions for Strawberry, Blackcurrant, Mango and Raspberry; 75 for Mandarin, Peach, Pineapple and Sour Cherry. Evaluate rotation as `phase + 2πf/period`, not as a tween ending on f149.
- Lime: use a real, slow **yaw turn of ±8° over 150 frames**, rather than a full revolution that would make the palm edge-on during the exchange. The seated mould shares that yaw. Add a continuous idle shear of about 1 px at the fingertips, period 75 frames, underneath the gesture. Keep it running under the frost at the seam.
- On f84 add one shared impulse to the eight other jellies: vertical compression 2.5% at f86, extension 1.3% at f89, compression 0.6% at f93, back to idle at f99. Offset the outermost cells by one frame. **No second board-wide bounce** for the reply; that movement belongs to Lime.
- **0/1 tab:** swap faces at f15, 40, 65, 90, 115 and 140, alternating `0/1` and `1/0`. Use a four-frame flap per swap. That is once every 0.83 s, close to the requested cadence, and six swaps leave the correct face showing across the seam. Five permanent swaps at exact one-second intervals would not.
- Test a **300-frame double render**. At `149 → 0`, look specifically at the cuff grip, the green highlight under the frost, the tab face, the meme footage and the audio waveform. The pose resets; the turning, light movement and source shot continue.

## C. Push-in: DISAGREE

**No push-in. Board scale `1.000`, translation `(0,0)` throughout.** A 1.35× zoom compromises the other eight picks precisely when someone may still be finding theirs. Don’t let fingers cross the cell edge either. Spend the available pixels on the palm itself, and test at **540 × 960, muted**: the viewer should be able to see who waves first, who answers, and why Slipkin reaches for the mould again.

## D. Frankenstein edit

Use **two source shots in a circular edit**, not Henry right up to f149. Henry-to-hand at the loop boundary would advertise the restart.

| Output | Length | Source cue and edit |
|---|---:|---|
| **f142–149, continuing through f0–83** | **92 frames / 3.07 s** | Use the creation-table insert where the creature’s previously still hand starts to move. Select one continuous excerpt with the first discernible finger motion landing around output f55–65, during the peel. Put its **first eight frames at the tail** of the Short and its next 84 at the head. Carry the same original soundtrack across that split. |
| **f84–141** | **58 frames / 1.93 s** | Hard cut on the suction pop to Henry’s face at the first usable **“It’s alive!”** onset. Use **“It’s alive! It’s alive!”** if two complete cries fit naturally in that source window. Otherwise use **one complete cry** and his intake/reaction; don’t speed up the recording or chop a word. Cut back to the table insert on the mould slap. |

**UNSURE:** I don’t have your film transfer, so I would not give you a YouTube timestamp or guarantee two cries in 58 frames. Log by **first finger motion** and **first complete cry**, then conform to 30 fps before setting the output edit points.

**Fallbacks, in order:** If the close hand insert lacks a clean three-second handle, use the wider creation-table shot immediately before Henry’s exclamation. If the motion is illegible there, use a continuous shot of the observers looking down at the table, then Henry on the pop. The original top-panel hand supplies the movement; poor film footage of a second hand is worse than a clean look of anticipation. Use a clean, textless, logo-free source where possible rather than framing your edit around somebody’s upload graphics.

**Rights/YPP:** Accepting the rights risk is not clearance. Original film sound can be claimed along with picture; cropping a logo changes neither rights nor reused-content risk. The strongest original contribution here is the authored, readable **peel → exchange of waves → urgent remoulding**. A different grid treatment by itself would not meaningfully distinguish a batch of template Shorts.

## E. Music, SFX and mix

**Pixabay searches:** `pizzicato toy piano clock`, `quirky ticking music box`, `sparse playful toy piano`. Select an instrumental with isolated notes, confirm the individual listing meets the no-attribution requirement, and save its license record. Don’t use a CC BY or generated track.

Put the **last distinct piano tick at f84**, behind the pop, then leave space for Henry. Bring the quiet bed back under the return table shot using a music segment continuous through `149 → 0`. During speech, start with the music **16–18 dB below Henry’s voice**; before speech, about **10–12 dB below that same reference**. Retain the film ambience, but don’t add separate thunder. Master the completed five seconds to **−15 LUFS integrated**, ceiling **−1 dBTP**.

| Frames | ElevenLabs prompt | Placement |
|---|---|---|
| **7–83** | `Close-miked soft food-grade silicone glove mould being peeled from a wet glassy dessert. Two tiny reluctant rubber creaks, then one quiet rising tacky stretch that holds under tension. Dry studio foley, no voices, no music, no release pop.` | Cut the two creaks to f12 and f24. Run the sustained section from f30; cut dead at f84. |
| **84–87** | `One short, bright suction release as a small silicone mould comes free of wet jelly. Rounded plup with a crisp front edge and almost no tail. Dry close-up foley, no impact boom, no voice, no music.` | Transient at f84. Keep it short and slightly below the vocal peak; the first word must survive. |
| **87–99** | `A small firm gelatin dessert settling on a glass saucer, two soft wet tremors, delicate and tactile, very short decay, no cartoon boing, no glass clink, no voice, no music.` | Low under Henry, about 18 dB below voice. Don’t repeat this on the intentional waves. |
| **142–146** | `Single soft slap of an inverted silicone cup seating over wet jelly on a saucer, a little rubber tuck at the end, close dry kitchen foley, no shattering glass, no voices, no music.` | Seat on f142; clear the tail before the seam. |

## F. Layout

| Element | Short 7 value |
|---|---|
| Canvas | 1080 × 1920 |
| Masthead | Two centred lines, baselines y76 and y146; fit first line within 960 px |
| Column centres | x189 / 511 / 833 |
| Row centres | **y325 / 623 / 921** |
| Cell size | **308 × 282 px** |
| Board bottom | **y1062** |
| Digit / flavour | Digit top-left inset 14 px; flavour centred on baseline `row centre + 117`. Keep both independent of item animation. |
| Caption bar | **top y1076, height 80 px** |
| Meme panel | y1168–1919; keep Henry’s eyes and mouth out of the right-side UI lane |
| Own watermark | **x56, y1200**, top-left anchor; small, in panel negative space, not on the actor |

**Static art offsets** below apply to each saucer/item assembly, not the cell, text or tab. Rotation is screen-plane art tilt, separate from mesh yaw. Cell 5 stays neutral.

| Cell | dx px | dy px | Scale | Rotation |
|---|---:|---:|---:|---:|
| 0/1 | −4 | +2 | 0.98 | −2.0° |
| 2 | +3 | −3 | 1.02 | +1.5° |
| 3 | +1 | +1 | 1.00 | +0.5° |
| 4 | +4 | +2 | 1.01 | +2.0° |
| 5 | 0 | 0 | 1.00 | 0.0° |
| 6 | −4 | −2 | 0.99 | −2.0° |
| 7 | +2 | −3 | 0.99 | −1.5° |
| 8 | −3 | +1 | 1.02 | +2.5° |
| 9 | +1 | +2 | 0.99 | −1.0° |

## G. Packaging

**Title:** `Why Did My Lime Jelly Wave Back? #shortsfunny`  
For the upload version, insert the waving-hand character (`U+1F44B`) between the question mark and the hashtag.

**Description:**

Check the last digit of the like count to find your jelly: strawberry, mandarin, blackcurrant, mango, lime, peach, raspberry, pineapple or sour cherry. Slipkin should have left the lime in its mould. Which flavour did you get? Tell me in the comments or tag someone who’d wave back.

#luckypickmemes #FoodComedy #VisualComedy #PuppetComedy #MemeShorts