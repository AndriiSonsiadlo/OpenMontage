## 1. Avatar: keep the mouth slip

**AGREE with restoring the mouth slip.** At 98 px, a blank rectangle sticking out of a crease looks like a stray label. Coming out of a grin, it reads as both a fortune and a tongue. That joke is worth keeping: it makes Slipkin recognizable even when the channel name is too small to read.

Use the head and clover only. Give the slip a straight-cut end, a dark outline and about **8 × 7 px of visible paper at 98 px**. Its top edge should disappear behind the lip, with a little dark mouth visible beside it. No writing on the paper.

## 2. Background: generate plum and teal; my pick is teal

**AGREE WITH CHANGES on the plain plum.** It already does the most important job: separating the gold face and ivory type from the field. I would test a different hue, not add more decoration.

| Variant | Exact treatment | Why generate it |
|---|---|---|
| **A. Plum badge** | Flat `#341C3A` field; muted orchid `#A67BA5` circular rim. No glow, rays or pattern. | Strongest light-dark separation: the target mid-gold cookie `#F5AE35` has about **8:1** contrast against the plum. The rim keeps the badge boundary visible on dark UI. |
| **B. Deep teal badge — expected winner** | Broad, soft teal glow: `#13545B` behind the face fading to `#07383E` at the perimeter; sea-glass `#64BDB9` rim. No rays or pattern. | Gold against cool teal gives the cookie a distinct silhouette without relying on brightness alone. Even at the brightest part of the glow, the target gold has about **4.5:1** contrast. |

Use the same **20 px rim** in both, roughly 2 px at avatar size. On white UI the dark field already defines the circle; on dark UI the rim does that job. Slipkin's sprout should be the **only clover**. After generating, compare the actual round crops at **98 px and 40 px**, on both white and near-black. If teal wins at full size but plum makes the grin and slip easier to recognize at 40 px, use plum.

## 3. Exact edit prompts

Use a crop of **(a), the leftmost character**, as the reference for both edits. That avoids giving the model two competing examples of where the slip attaches.

**A. Plum badge**

```text
Edit the supplied original Slipkin character reference into a finished 1024 × 1024 square YouTube avatar designed for a circular crop and viewed at 98 px. Keep Slipkin's recognizable golden fortune-cookie shape, asymmetric top split, arched brows, expressive eyes, mischievous open grin and single green four-leaf clover sprout. Head only, facing the viewer. Remove the body, gloves, pointing hand and shoes. Simplify the cookie texture into broad warm shading, mid-gold #F5AE35, with a bold dark brown contour.

The fortune slip comes FROM INSIDE THE OPEN MOUTH like a tongue. Hide its upper edge behind the smiling lip; leave dark mouth visible on either side. Show one short blank ivory paper tab, approximately 84 px wide and 72 px long, tilted slightly downward, with a straight-cut end and dark outline. It must not emerge from the cookie's lower split or touch the lettering.

Center the face over a two-line wordmark. Aim for a head about 510 px wide, with head, sprout and paper together occupying y=125–560. Below it set exactly:
LuckyPick
Memes
Use heavy, slightly condensed ivory #FFF1D6 lettering, open counters, tight but clearly separated letters, centered on both lines. First line approximately 620 px wide at y=580–690; second line at y=702–805. No slash or other text. Keep the entire character, sprout, slip and every letter inside a centered 860 px diameter safe circle on the 1024 px canvas. Do not draw the safe circle.

Background: solid dark plum #341C3A, full bleed. Add one decorative circular rim centered at (512,512), diameter 980 px measured at the stroke center, 20 px stroke in muted orchid #A67BA5. No gradient, rays, repeated clovers, sparkles, texture or shadow behind the badge.
```

**B. Deep teal badge**

```text
Edit the supplied original Slipkin character reference into a finished 1024 × 1024 square YouTube avatar designed for a circular crop and viewed at 98 px. Keep Slipkin's recognizable golden fortune-cookie shape, asymmetric top split, arched brows, expressive eyes, mischievous open grin and single green four-leaf clover sprout. Head only, facing the viewer. Remove the body, gloves, pointing hand and shoes. Simplify the cookie texture into broad warm shading, mid-gold #F5AE35, with a bold dark brown contour.

The fortune slip comes FROM INSIDE THE OPEN MOUTH like a tongue. Hide its upper edge behind the smiling lip; leave dark mouth visible on either side. Show one short blank ivory paper tab, approximately 84 px wide and 72 px long, tilted slightly downward, with a straight-cut end and dark outline. It must not emerge from the cookie's lower split or touch the lettering.

Center the face over a two-line wordmark. Aim for a head about 510 px wide, with head, sprout and paper together occupying y=125–560. Below it set exactly:
LuckyPick
Memes
Use heavy, slightly condensed ivory #FFF1D6 lettering, open counters, tight but clearly separated letters, centered on both lines. First line approximately 620 px wide at y=580–690; second line at y=702–805. No slash or other text. Keep the entire character, sprout, slip and every letter inside a centered 860 px diameter safe circle on the 1024 px canvas. Do not draw the safe circle.

Background: full-bleed deep teal. Use one broad soft radial gradient centered behind the face at (512,365), #13545B at its brightest, fading smoothly to #07383E at the perimeter. Add one decorative circular rim centered at (512,512), diameter 980 px measured at the stroke center, 20 px stroke in sea-glass #64BDB9. No luminous outline on the cookie, rays, repeated clovers, sparkles, texture or shadow behind the badge.
```

## 4. YouTube channel copy

**Copy assumption:** The viewer picks from a food board before a reveal. The exact board rules weren't supplied, so the copy doesn't promise a specific number of choices, a timer or a scoring system.

**About — ready to paste**

> Pick a food. Trust your gut. How bad could it be?
>
> Welcome to LuckyPick Memes, where Slipkin, the grinning fortune cookie, has a food board for you. Lock in your pick before the reveal, then see what you got. No changing your answer just because Slipkin looks smug.
>
> We make the original game board and animate Slipkin. We use reaction clips from movies, TV and GIFs for commentary-style jokes about the picks and reveals.
>
> New Shorts daily. Comment your pick before the reveal, then tell us: would you choose it again?

**Tagline:** Pick a food. Slipkin knows what's coming.

**5 channel keywords:** LuckyPick Memes, Slipkin, pick your food, food memes, interactive Shorts

**Production note:** The About line describes the format; it doesn't confer rights or settle YPP eligibility. A raw or cropped movie reaction can still draw a Content ID claim, and styling alone doesn't establish original commentary. A useful edit test: remove the clip. If Slipkin and the board still deliver a specific joke about *that pick*, the reaction can add a beat rather than having to supply the entire payoff.