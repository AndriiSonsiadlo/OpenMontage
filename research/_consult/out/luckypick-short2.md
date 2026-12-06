AGREE WITH CHANGES

Keep the scoop theft. Change the rule from picking *numbers* to picking *flavours*: otherwise someone can pick both 0 and 1 and wonder whether they just ordered Chocolate twice. Drop Lucky Lab this time. A suspicious flavour and a scoop thief set up competing punchlines; Salted Caramel should look like an excellent choice right up until it disappears.

## A. Premise and payoff

**Premise:** Pick three flavours from the board to build your triple cone while Slipkin sits quietly beside Mango.

**Payoff:** If you picked Salted Caramel, your order is short a scoop, and the puppet trying to look innocent has one suspiciously round cheek.

**Masthead, visible from frame 0:**
```text
PICK THREE FLAVOURS
BUILD YOUR TRIPLE CONE
```

| Left | Centre | Right |
|---|---|---|
| 0/1 Chocolate | 2 Strawberry | 3 Mint Chip |
| 4 Vanilla | 5 Cookie Dough | 6 Pistachio |
| 7 Mango | 8 Salted Caramel | 9 Blueberry |

**Catch:** 8. **Joke flavour:** none. Give Salted Caramel an off-centre amber caramel curl; the same curl sticking out of Slipkin’s mouth identifies the culprit without another caption.

## B. Frame plan

**195 frames, 30 fps, 6.5 s.** Ranges below are inclusive. Use one real waffle-cone mesh and one textured scoop per cell, with an asymmetric topping attached to each scoop. Rotate each cone assembly about its local vertical axis at `360 × frame / 195` degrees plus its authored starting phase. One revolution per Short is enough; fast spinning would make the flavours harder to inspect.

| Frames | Board and Slipkin | Lower panel and single caption bar |
|---|---|---|
| 0–63 | Full board on frame 0. Slipkin sits at the right edge of 7, sneakers dangling, eyes forward. Keep the entire selection still apart from the turntables, tab and a subtle foot swing. | Celebration clip, **PEOPLE WHO SKIPPED 8:**. Use its anticipatory footage first; don’t open on the tail of the spoken line. |
| 64–89 | His eyes move first. One glove grips the divider between 7 and 8; he leans over it without crossing either label. His feet stay planted in 7. | Same clip and caption. Land the celebration line here if the source handle allows. |
| 90–105 | His paper-slip tongue unrolls sideways. Contact with the scoop on 103; a two-frame stretch on 104–105. The cone does **not** lift. | Hold the winner’s reaction. No teaser caption. |
| **106–119** | On **106**, detach the actual rotating scoop mesh, curl included, and pull it toward his mouth. By 119 the scoop is in his cheek. Leave the empty waffle cone spinning in 8. | **Hard picture, dialogue and caption cut on 106:** **ME WITH 8:**. Start on the second character seeing the damage. |
| 120–160 | Slipkin sits back in 7. One cheek bulges toward 8; the caramel curl pokes out. He uses a white glove to push the curl in. It springs back. | Let the disbelief line play at natural speed. Stay on the face after it. |
| 161–179 | His cheek starts to wobble. He clamps both gloves over his mouth; the curl slips between them. Keep the empty cone visible through 179. | Same clip and caption. Finish dialogue before the reset sound. |
| 180–194 | A suppressed hiccup pops the scoop back into 8. It seats on 188 at the turntable’s **current** phase. Slipkin settles into his opening sit by 194, foot swing one frame shy of frame 0. | Hold the silent aftermath over loopable music. Cut back to the winner at frame 0; the lower panel gets a deliberate reaction cut, not a dissolve. |

Keep the tab at **0/1** on frames 0–32, 65–97 and 130–162; use **1/0** on 33–64, 98–129 and 163–194. Centre a short card flip on each boundary, including the wrap to 0. The reset is part of the joke, not a last-frame freeze.

## C. Meme shortlist, in preference order

**Recommended pair: Holt → Vizzini.** “Vindication!” sounds like someone defending a very serious dessert decision; “Inconceivable!” gives the missing scoop an equally disproportionate response. The lines are short enough to leave room for the visual gag.

Use clean scene masters with subtitle tracks off, not meme compilations. These are identifiable original-audio moments, **not verified clean assets or cleared uses**. UNSURE which masters you have; verify no embedded text, adequate lead-in/reaction handles and intelligible dialogue before locking the edit.

| Rank | Celebration: moment and original line | Disbelief: moment and original line |
|---|---|---|
| 1 | *Brooklyn Nine-Nine* — Holt throws his head back in triumph: “Vindication!” | *The Princess Bride* — Vizzini sees that the man in black survived the cut rope: “Inconceivable!” |
| 2 | *Napoleon Dynamite* — Kip’s little fist pump after his van crushes the plastic bowl: “Yes!” Cut before he drives away. | *The Office* — Michael sees Toby back at work: “No! God!” Use the first outburst, not the entire sequence. |
| 3 | *The Incredibles* — the kid on the tricycle finally sees something worth waiting for: “That was totally wicked!” | *Home Alone* — Kevin presses both hands to his aftershaved cheeks: the original sustained “Aah!” |
| 4 | *Ace Ventura: Pet Detective* — Ace lands the battered car in a parking space: “Like a glove!” | *The Simpsons* — Homer discovers the grill picture is just the box illustration: “D’oh!” Start on the discovery, not the assembly montage. |
| 5 | *The Emperor’s New Groove* — Kuzco bursts into his entrance pose: “Boom, baby!” | *Star Wars: Episode III* — newly armoured Vader looks up after learning Padmé is dead: “No!” Use only if the onset, not the whole sustained cry, works in the slot. |

Original soundtrack use can still draw claims or blocks. For YPP, the authored setup, theft and recovery are the original contribution here; changing panel heights does not resolve reused-content risk.

## D. Sound

**Pixabay searches:** `pizzicato tiptoe loop`, `playful muted marimba`, `quirky plucked bass instrumental`. Choose a non-vocal, no-attribution-required track after checking the asset terms. Cut a phrase that loops across 195 frames; avoid a musical sting on 106, where the new voice needs the downbeat.

**Mix starting points:** dialogue around −16 LUFS short-term; music around −31 LUFS under speech, rising no higher than −27 LUFS in gaps. Keep effects below the voices. Master at **−15 LUFS integrated**, ceiling **−1 dBTP**.

| Frames | ElevenLabs prompt |
|---|---|
| 90–102 | “One thin strip of fortune-cookie paper rapidly unrolling, delicate dry flutter, close mic, no voice, no music, very short.” |
| 103–109 | “Single small sticky ice cream scoop peeling free with a soft suction plip, tactile and quick, no chewing, no voice, no music.” |
| 180–185 | “One tiny muffled puppet hiccup popping through closed lips, soft comic air puff, no words, no music.” |
| 188–191 | “Single soft scoop landing neatly on a crisp waffle cone, tiny cushioned tick, no breaking, no voice, no music.” |

## E. Authored layout

**1080 × 1920.** Board bottom **y=1104** (26 px higher than Short 1). Caption top **y=1112**, height **92 px**; use the intervening 8 px as a solid panel lip. Reaction picture starts at **y=1204**. Watermark top **y=1508**, left **x=36**. Keep the masthead, grid order, tabs and label baselines fixed. Apply the offsets below to the **item rig only**; rotation is a small static screen-plane tilt on the turntable parent, not a substitute for the 3D spin.

| Cell | dx px | dy px | Scale | Tilt ° |
|---|---:|---:|---:|---:|
| 0/1 | −5 | +2 | 1.01 | −1.0 |
| 2 | +4 | −3 | 0.99 | +0.8 |
| 3 | +2 | +1 | 1.00 | −0.4 |
| 4 | −3 | −2 | 0.99 | +0.6 |
| 5 | +1 | +3 | 1.01 | −0.5 |
| 6 | +3 | −1 | 1.00 | +0.3 |
| 7 | −8 | +1 | 0.98 | −0.8 |
| 8 | +5 | −2 | 1.02 | +0.7 |
| 9 | +1 | +1 | 1.00 | +0.3 |

Offsets and tilts each sum to zero; mean scale is 1.00. The largest left shift is intentional: Mango moves away from the divider to leave Slipkin a seat.

## F. Metadata

**Title:** Who Stole a Scoop From Your Cone? #shortsfunny

**Description:** Chocolate, Strawberry, Mint Chip, Vanilla, Cookie Dough, Pistachio, Mango, Salted Caramel and Blueberry are on the board. Slipkin says he was just looking. Which flavours did you get? Leave your combo in the comments and tag the friend who’d ask him to open his mouth.