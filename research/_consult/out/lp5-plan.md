## A. AGREE WITH CHANGES

Keep the readable **DILL PICKLE** label. It sets up a better joke than a hidden label: the viewer knows the flavour and still isn’t prepared for the ingredient. My main change is to **move the click to frame 44, make the pickle readable on frame 46, and keep the cut to Michael on frame 52**. Let the viewer see what he’s reacting to.

**Premise:** Your last like digit assigns you a soda, and vanilla cream looks like a win until Slipkin gets curious about the green bottle.

**Payoff:** Slipkin pulls the chain expecting a better look at the soda and lights up a whole pickle suspended inside it.

**Masthead:**
```text
WHICH SODA DID YOU GET?
THE LAST DIGIT OF THE LIKE COUNT PICKS YOUR SODA
```

Use a permanent `0/1` on the shared shelf edge and let the moving tab alternate emphasis between the two digits. A viewer arriving mid-flip should never think one digit is missing or that they get a second pick.

## B. Beat sheet

Frames are **inclusive**, `0–194`. Keep the board and camera locked; only the lower panel hard-cuts.

| Frames | Slipkin, chain and bottle | Lower panel and caption |
|---|---|---|
| 0–13 | Complete board on the first frame. All bottles already turning. Slipkin rests in cell 6, hand down. Chain, cord route and unlit lamp box visible. Cell 2 reads **DILL PICKLE**; its contents read only as murky soda. | Burns starts immediately. **ME WITH 8:** |
| 14–19 | Eyes go to cell 2, then up to the knob. Keep his feet planted so the eye-line reads. | Burns uninterrupted. |
| 20–32 | Slipkin reaches up; fingers contact the knob on 29 and close by 32. | Same. |
| 33–41 | He lowers his body against the pull. Take the slack out of the links; don’t stretch the brass chain like rubber. | Same. |
| 42–45 | Short downward yank on 42–43. Switch **clicks on 44**. One weak ignition on 44–45, not a flash sequence. | Stay on Burns. No caption change yet. |
| 46–51 | Full warm backlight. The whole pickle reads **on 46**, not at the end of a lighting ramp. Slipkin’s eyes widen; hold the pose and give the pickle these six frames. | Finish the intact Burns shot. |
| 52–108 | Slipkin holds the knob down, looking at the pickle. Continuous spin, steady light, no extra gag. | Hard cut to Michael and **PEOPLE WHO GOT 2:** on 52. First “No, God!” |
| 109–131 | During the stare, Slipkin turns just his eyes, then his head, to camera. Land the deadpan by 131. | Silent stare. Keep 11 frames before the jump cut and 12 after it; first post-cut frame is 120. **Do not jump the board.** |
| 132–179 | Hold the deadpan and the illuminated evidence through the second outburst. | “No, God, please no!” Caption stays. |
| 180–189 | Fingers open on 180. Knob recoils, switch releases on 183, lamp decays to dark by 188. Use a **momentary pull switch**: it stays on because he’s holding it, not because he needs to yank it again. | Let Michael finish; no closing caption or sting. |
| 190–194 | Hand and gaze back at their opening marks, knob settled, pickle hidden again. Bottle rotation continues through the seam. | Michael and his caption stay through 194; Burns and his caption return on 0. |

**Edit math:** Using your measured durations at 30 fps, Michael is approximately `57 + 42 + 63 = 162` frames. For a 143-frame slot, remove **19 frames of stare**, not 27. Removing 0.9 seconds would leave eight frames to fill. **UNSURE** where the exact phoneme boundaries fall in your conformed file; mark the start of the second “No” from the waveform and take any rounding correction out of the stare, not the words.

**Reveal test:** Render frame 46 at phone size with the lower panel covered. The pickle should have a crooked long axis, bumpy edge and a little light visible around **both** ends; a smooth dark oval won’t sell it. Phase the bottle’s turn for that broadside view. Keep the shelf label outside the bloom. If the silhouette fails, change its angle or the backlight before adding rays.

**Loop limit:** Give each bottle one real 3D revolution per 195 frames; don’t duplicate frame 0 on 194. Flip the tab on 30, 60, 90, 120, 150 and 180. It ends on its opening digit, though a baked 6.5-second loop necessarily has a longer interval across the seam. The **board** can loop cleanly; the Michael-to-Burns cut is an intentional editorial reset, not an invisible seam.

## C. Burns: AGREE — keep the 52-frame shot, rights permitting

The useful part is the **“Mm-hmm” before “Excellent.”** It gives Burns time to appraise his vanilla cream. A shorter “Excellent” alone buys frames you don’t need and loses that little performance. Give cell 8 a clean cream-coloured fill and an attractive glass highlight; don’t animate a winner border that implies everyone got 8.

If you drop Burns, use **one authored macro shot of the actual cell 8 bottle** for 0–51 under **ME WITH 8:**. Frame the vanilla-cream meniscus and rising bubbles; let the neck tag turn into profile. That still reads as someone admiring their pick. No freeze-frame or substitute TV reaction needed.

**Rights and YPP are separate calls.** An official upload establishes the source, not permission to reuse its picture or dialogue. Neither shot’s brevity makes it claim-proof. The original board, causal pull-chain animation and pickle performance are the authored value here; moving rows or swapping reaction clips isn’t meaningful differentiation by itself. If clearance is the deciding issue, the macro solves it for Burns only, not for Michael.

## D. Sound and mix

ElevenLabs prompts below are for isolated assets. Trim to the listed frames rather than letting generated tails dictate the edit.

| Frames | ElevenLabs prompt | Target SFX peak |
|---|---|---|
| 29–32 | `Close-miked fingertips catching a small brass ball-chain knob, one delicate metallic tick and a tiny link shuffle, dry studio recording, no switch click, no room ambience, no music.` | −26 dBFS |
| 44–46 | `A single compact mechanical pull-switch click, crisp spring snap inside a small metal lamp housing, dry, short, tactile, no second click, no reverb, no electrical sound.` | −15 dBFS |
| 45–51 | `Very short vintage display-lamp ignition, one soft electrical brrt settling immediately, warm low-mid texture, no sparks, no repeating flicker, no sustained hum, no music.` | −27 dBFS |
| 181–185 | `A small brass bead chain sliding back into a spring-loaded fixture, three very light ticks ending in a muted felt stop, close and dry, no sharp final snap.` | −30 dBFS |

Keep the **original meme audio** in front. Start “Synth Pop” around **−32 LUFS short-term beneath speech**, rising only to about **−28** in the stare; use automation rather than pumping it up between syllables. The click should be distinct on a phone but quieter than “Excellent.” Choose a music edit with no drum fill at the loop. Measure the **finished 195-frame master** at **−15 LUFS integrated**, with a true-peak ceiling of **−1 dBTP**.

## E. Layout

Values in pixels on **1080 × 1920**; row positions are cell centres.

| Element | Short 5 value |
|---|---|
| Board bottom | **1096** |
| Row centres | **370 / 654 / 938** |
| Cell height | **272** |
| Chrome shelf front depth | **6 / 8 / 10**, top to bottom |
| Caption bar | **top 1106, height 90** |
| Watermark | **x 44, y 1496**, top-left anchor |

Keep the subway tile low-contrast. Route the cord out of cell 6 **along the gutter**, with its last short segment visibly entering the cell 2 lamp box. That last connection matters more than making the whole wire bright. Keep all flavour names and digits fixed; the one-sided neck tags are spin cues, not the only readable labels.

Bottle offsets are relative to each cell’s bottle anchor; rotation here is a small **screen-plane rest angle**, independent of the continuous Three.js yaw.

| Cell | dx | dy | Scale | Rotation |
|---|---:|---:|---:|---:|
| 0/1 | +3 | −2 | 1.01 | −1.0° |
| 2 | 0 | −1 | 1.04 | +0.5° |
| 3 | +4 | +2 | 0.99 | +1.0° |
| 4 | +2 | +1 | 0.98 | −0.6° |
| 5 | −2 | +1 | 1.00 | +0.7° |
| 6 | −18 | +1 | 0.95 | −0.4° |
| 7 | +5 | −2 | 0.99 | +0.8° |
| 8 | +4 | 0 | 1.04 | −0.5° |
| 9 | +2 | −1 | 1.00 | −0.5° |

Both translation sums and the rotation sum are zero; mean scale is 1.00. Cell 6 gets the real compositional change: leave a visible gap between the lemon-lime bottle and Slipkin’s raised forearm, so the gesture reads as **pulling a switch**, not handling the soda.

## F. Upload copy

**Title:** What’s Hiding in the Green Soda? #shortsfunny

**Description:** Black cherry, dill pickle and orange sit on the top shelf. Grape, ginger beer and lemon-lime fizz beneath them, with strawberry, vanilla cream and root beer down below. Slipkin could’ve left the light alone. Which flavour did you get? Comment yours or tag the friend who’d actually drink dill pickle soda.

**Hashtags:** #luckypickmemes #sodapop #craftsoda #picklesoda #sodafountain #weirdsoda