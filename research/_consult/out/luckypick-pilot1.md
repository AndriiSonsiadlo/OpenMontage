## 1. Premise and beat: AGREE WITH CHANGES

Keep the last-digit board. Change the gag: **8 looks like the biggest wafer on the board. Slipkin points at it, an “ACTUAL SIZE” stamp lands, and the wafer snaps down to one crumb.**

“Air Wafer” gives away the joke in the label; “MOSTLY AIR” explains it a second time. The size gag works muted, reads against the seven unchanged foods, and needs only a scale transform. I’d also drop the continuous floating. During the scan, the viewer is looking for a number; when something finally moves, it should be worth looking at.

- **Given:** You have one pointing PNG, a center bonus cell, and Remotion transforms. That is enough for the entire gag.
- **Platform caveat:** “Like’s last digit” is ambiguous. Use **“LIKE COUNT’S LAST DIGIT = YOUR WAFER”**, broken before the equals sign. Counts can be hidden or abbreviated; give those viewers a pick-any-digit fallback in the description. No one needs to press Like to play.
- **Creative assumption to test:** A squint at a suddenly tiny prize will land harder than generic disappointment. **UNSURE** which reaction wins until you see retention through the reveal.

**Cut: 168 frames at 30 fps, 5.6 seconds.** Keep the rule at y=115–225. Use a 3-by-3 grid from x=54–918, y=240–1104: 280 px cells with 12 px gutters. This puts 8 directly beneath Slipkin and keeps the last column away from the right-hand controls.

| Frames | Action |
|---|---|
| 0–38 | Full board readable on frame 0. The wafer in 8 nearly fills its cell; the others occupy about two-thirds. Cell 5 has a slow gold halo. Bottom panel holds on the reaction subject’s neutral face, no caption yet. |
| 39–49 | Slipkin dips toward 8 with a short slide and tilt. A single gold outline flashes around 8. He does not leave or cover his own label. |
| 50–55 | Stamp **ACTUAL SIZE** into the newly empty space as the wafer snaps to roughly 40 px wide. Keep the cell, digit and label full size; **only the food shrinks**. Start the reaction and reveal its caption on the impact frame. |
| 56–137 | Hold the tiny wafer completely still. The person below leans in and squints. Give the viewer time to look back up and verify that, yes, the wafer is still there. |
| 138–167 | Slipkin settles into his opening pose. Keep the crumb tiny through the last frame; hard-cut to the oversized wafer on frame 0. Don’t run the shrink backward and undo the punchline. |

## 2. Final board

The header already says *wafer*, so don’t spend label space repeating it.

| Left | Center | Right |
|---|---|---|
| **0/1 — Chocolate** | **2 — Vanilla** | **3 — Strawberry** |
| **4 — Hazelnut** | **5 — PICK ANY** | **6 — Matcha** |
| **7 — Peanut Butter** | **8 — Lucky Lab** | **9 — Black Sesame** |

**PICK ANY** makes 5 an actual bonus: the viewer immediately knows what they won. Slipkin and his gold halo identify whose cell it is. **Lucky Lab** is the joke item’s sole label; its apparent size does the boasting. Black Sesame gives 9 a distinctive dark, speckled filling next to the pale Lucky Lab wafer.

## 3. Reaction and caption

**DISAGREE** with “PEOPLE WHO GOT 8:” on frame 0. It directs everyone to 8 before they’ve found their own result. Use **“ME WITH 8:”** and show it only when the wafer shrinks.

GIPHY searches, in order:

1. `leaning in squinting`
2. `squint looking closer`
3. `trying to read small print`
4. `peering through magnifying glass`
5. `confused double take`

**Ideal clip:** One face, initially neutral, leaning toward the camera and narrowing their eyes as if the prize has become too small to see. A slightly upward eyeline helps connect the two panels. Reject clips with burned-in text, a shot change before the squint, or a face that gets lost in the lower-panel crop. The laugh is recognition, not sadness.

**Rights / YPP:** The owner’s format approval and GIPHY API access do not establish rights to monetize a particular film or TV clip. Verify the selected asset’s rights or use an owned reaction. For channel review, the original contribution here is Slipkin *causing a specific visual joke*. Repeating the same shrink-and-squint cut with different food labels would weaken that contribution across the channel.

## 4. Item art

**Cartoon, not realistic.** Match Slipkin’s actual linework and shading. At phone size, the flavor should read from a colored filling stripe and a clear silhouette. A photoreal wafer shrunk to a crumb is more likely to look like a rendering error than a deliberate joke.

There are **nine cells but eight food assets**: cell 5 uses the supplied PNG. Use this exact prefix for each of the eight, with the Slipkin PNG attached as a style reference:

```text
Create one isolated illustrated wafer finger for a mobile game board. Use the attached Slipkin PNG as the style reference for outline color, relative line weight, edge treatment, and shading; draw food only, with no character features. Square transparent canvas. Center one rectangular wafer finger occupying 76% of the canvas width. Fixed three-quarter view from slightly above: long layered side facing the viewer, short end visible on the right, long axis rising 12 degrees toward the right. Use the same proportions every time: length three times the width, three crisp biscuit sheets, two thick readable filling stripes, simple waffle crosshatch on top. Soft light from upper left, one clean shadow tone on the lower-right faces. Clear silhouette at thumbnail size. No cast shadow outside the object, plate, wrapper, scattered ingredients, lettering, logo, face, hands, or background. Flavor treatment:
```

Append just the distinguishing treatment, such as `dark cocoa biscuits and chocolate filling` or `golden biscuits and pink strawberry filling`. For Lucky Lab use `pale golden biscuits and bright white filling, unusually neat and uniform`. **Make it jumbo in Remotion, not in the prompt**; that preserves the common camera angle and gives precise control over the before/after size. After the first wafer is approved, use it as the geometry reference for the remaining seven.

## 5. Second Slipkin pose

**No.** His existing point is the cue; the stamp is a graphic that answers it. That reads more cleanly than trying to make a pointing glove look like it is physically holding a stamp. Spend the next pose edit on a later joke that actually requires a different silhouette.

## 6. Publish copy

**Title:** Like Count’s Last Digit = Your Wafer

**Description:** Check the last digit of the like count. Hidden or rounded? Pick 0–9. Get 5 and Slipkin lets you choose any wafer.

**Hashtags:** #LuckyPick #Wafer #FoodGame