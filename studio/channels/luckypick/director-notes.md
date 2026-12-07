# LuckyPick: notes for every production stage

Rules v2 (owner notes 2026-12-07, ChatGPT round `research/_consult/out/luckypick-rules-v2.md`) replace older lines wherever they conflict. Owner notes beat ChatGPT.

## How every Short is made (owner, 2026-12-06)
- Deliver a publish-ready Short with no owner input: music, SFX, captions, effects and the upload copy are all ours. CapCut and Adobe appear only in the channel About text; never leave work "for CapCut".
- Consult ChatGPT (research/_consult/consult.py, gpt-6.2-astra, system file luckypick-system.md) WITHOUT being asked: once for the plan (beat sheet, board, memes, music and SFX prompts) and once to review key frames of the render (consult.py --image). Owner notes override ChatGPT. Log each round in research/_consult/agreement-ledger.md.
- Items are photoreal, never cartoon, and turn around themselves in real 3D (see Items). Generated image-to-video (Kling via fal) is the upgrade path when the fal balance is topped up.
- The 0/1 tab alternates 1 and 0 with a quick squash flip once a second (owner asked for it, kept over ChatGPT's "hold it static").
- One outcome per viewer (owner, 2026-12-07): the rule must give each viewer exactly one cell (last like digit, birthday month), because the Short's gag meme lands on one cell. Pick-several rules split the joke; don't use them.
- Vary every aspect from Short to Short (owner, 2026-12-07): rule wording, food family, gag cell, Slipkin's mode, cell, action and props, memes, caption wording, music, gutter size. Choose them deliberately for quality and views; never the same choice twice in a row.
- One or two memes per Short. One meme when it lands harder (owner, 2026-12-07). Change the digit line exactly when the featured digit changes.
- Audio (owner, 2026-12-06): keep the memes' ORIGINAL audio (dialogue, reactions); find meme clips that have it (YouTube uploads, the official studio clip channels) rather than silent GIFs. Add music under them only if needed, quiet under dialogue. No generated music. Licence credits never go in the description (owner, 2026-12-06), so use only music that needs no attribution: Pixabay Music (pixabay_music tool) or YouTube Audio Library tracks marked "no attribution required". Never use CC BY tracks such as Kevin MacLeod's. Log the track in the rights log. Classic meme tracks are welcome. Generated SFX (ElevenLabs) are fine. Master -15 LUFS +/-1, exact length.
- No "#" sign in on-screen text: write "ME WITH 8:", not "ME WITH #8:" (owner, 2026-12-06).
- Hashtags (owner, 2026-12-06), as SpinMaze does: one at the end of the title (#shortsfunny), and a hashtag line at the very end of the description: #luckypickmemes plus 4-5 genre tags (#pickone #thisorthat #wouldyourather #foodmemes #relatablememes, swapping in tags for the product family).
- Slipkin is a photoreal 3D-style character (a real-looking fortune cookie with cartoon eyes, tube limbs, white gloves, red sneakers, clover, and the paper slip out of his mouth), animated continuously, never by swapping still images (owner, 2026-12-06). Default method: the puppet rig `remotion-composer/src/channels/luckypick/kit/SlipkinRig.tsx` (photoreal parts in `public/luckypick/rig/`, SVG face and limbs, poses blended by `poseAt`). Upgrade path: AI image-to-video clips of the photoreal still (`~/studio-data/channels/luckypick/photoreal/`) once fal is topped up or Google video has a paid quota; Veo on the Gemini API is retired.
- Watermark (owner, 2026-12-06): profile-style header at the top of the board (avatar, "LuckyPick Memes", the drawn red YouTube mark and @LuckyPickMemes; kit ChannelBadge), plus a faint @LuckyPickMemes over the meme panel (kit MemeWatermark). The "@" is required; this is not the banned "#".
- Titles and descriptions follow SpinMaze's structure, written for each Short (owner, 2026-12-06):
  - Title: a curiosity hook or challenge question in Title Case, plus 1-2 emojis. Examples: "How Big Is Too Big For An Oreo?", "Will You Get Green Apple Lay's Or Booger Doritos?"
  - Like and subscribe ask (owner, 2026-12-06): the description ends with the same signature line every time, word for word, from `brand/youtube-cta.md`; the hashtag line comes after it.
  - Description (owner, 2026-12-06): our own wording, never copied phrases from SpinMaze or others. Name the actual flavours and products and the Short's twist, ask viewers which one they got, and invite a comment or tag. Use emojis. Mention no numbers or digits; the music credit is the only exception.
- Deliverables go in <project>/deliverables/: final mp4, cover.png, upload.md (title, description, hashtags, pinned comment, rights log). Template: see Publish below.

Sources: research/luckypick/analysis.md (data from 9 reference channels), research/_consult/out/luckypick-r1.md and luckypick-rules-v2.md (ChatGPT reviews).

## Board (top part)
- 1080x1920, 30 fps. The board is complete and readable on frame 0: no intro animation.
- Safe top (owner, 2026-12-07): the Shorts app covers the top of the video on phones, so nothing important sits above y=90. Layout, as SpinMaze does it (measured: their header at y=90-200):
  - Channel header (kit ChannelBadge): y=96-196.
  - Rule line: one line at y=214-284, type auto-fitted to the width (kit Masthead). Two lines only when the rule cannot fit at 44 px; then the grid moves down to match.
  - Grid: y=306-1164 by default (three 270 px rows, 24 px gaps; kit `gridLayout()`).
  - Seam between board and meme: y=1190 (`BOARD_BOTTOM`). The meme panel is y=1190-1920 (730 px), or 658 px under a caption bar.
- Symmetric grid (owner, 2026-12-07): every gap between cells is the same, and the left and right margins are equal. No per-cell offsets, sizes or angles (the old JITTER table is zero and must stay zero). Default cells 300x270 with 24 px gutters (66 px margins). Per-Short variety is allowed only as a uniform change to the whole grid: gutter 14-30 px, cell size, corner radius. Use the kit's `gridLayout({ gutter, cellW, cellH, top })`, never hand-placed cell centres.
- Rule line (owner, 2026-12-07): short, with an equals sign, readable at a glance. Templates (rotate, never the same one twice in a row):
  - `LIKE'S LAST DIGIT = YOUR SODA` (as SpinMaze writes it; owner's preferred form)
  - `LAST LIKE DIGIT = YOUR WAFER`
  - `READ THE LIKES. LAST DIGIT = YOUR SLICE`
  - `LIKES: LAST DIGIT = YOUR JELLY`
  - Never a plain sentence such as "YOUR SODA IS THE DIGIT THE LIKES END IN".
- Cell 1 serves 0 and 1: its tab flips between `0` and `1` about once a second, with a short squash on each flip (owner decision 2026-12-07: keep the flip, no static `0/1` pill). Never write `01`. Digits about 44 px on a fixed high-contrast tab.
- Labels (owner, 2026-12-07): text never leaves its cell. Each label fits inside the cell with 12 px clearance on both sides, stroke included. Kit `CellFrame` fits it automatically: 34 px on one line, down to 28 px, then two balanced lines, then 24 px. Reserve the label area before placing the item.
- Overlaps and cut-offs (owner, 2026-12-07, corrected the same day):
  - Text is never covered. Labels, digit tabs and the rule line sit on a back layer (kit label z-index 3); Slipkin and every moving prop (his hand, a server, a cheese strand, a rope) are drawn above it (layer 4 or higher), so a prop may pass over a label, but a label is never drawn over his hand or a prop.
  - Props and Slipkin may overlap other cells' items while they act (the pizza cheese strand from cell 7 to cell 3 is fine). Items standing in their cells never overlap each other or another cell's label.
  - Nothing is cut off: no item, prop or limb is clipped by the frame, a panel edge or a cell mask on any frame. Check the moving bounds on every frame (prop tips, rotated corners), not just key frames.
- Gold highlight (ChatGPT round luckypick-engagement, 2026-12-07): no solid gold cell backgrounds and no outline that travels around the board. Gold means "look here now", never "this is your pick". One gold outline only on the cell where Slipkin's gag resolves, for 0.5 s (15 frames) starting at the impact or reveal (the putt lands, the fry lands, the light clicks on, the hat snaps back). The 0/1 tab is not highlighted. Exception: light that is part of the gag itself (the soda display cell switching on and staying lit) is allowed, because it is an object in the scene, not a highlight.
- Keep the grid order, header, digit tabs and digit-line position fixed so returning viewers know where to look.

## Slipkin modes (owner, 2026-12-07)
Pick the mode for the joke, never by quota, and don't use the same mode three Shorts in a row. Modes A and C; the slip message (B below) is an optional joke in either. In every mode his action causes the payoff.
- **A. Own cell.** Slipkin takes a cell (the centre or any other) instead of an item. That digit gets a message on his slip or a sign, such as `CHOOSE ANY` or `PICK FOR A FRIEND`. The meme for that digit must pay it off.
- **B. Slip message (a joke, not a fortune).** The paper slip in his mouth may occasionally show a short message as a prop joke (`AGAIN!`, `MINE`, `LUCKY?`, `OOPS`). It says what Slipkin wants, thinks or claims in that beat; it never assigns luck or a fortune to a cell or to the viewers of a digit. Leave it blank when the gag reads without it. He can use it in mode A or C; it is not a mode of its own. (Owner 2026-12-07; ChatGPT round luckypick-textlines.)
- **C. Visitor.** No cell of his own: he sits inside the board and acts on items (inflate, bite, inspect, stamp, swap, steal, measure, fish, hide). Stage the action in the target cell.
- His placement, action and props change every Short, chosen by us, never asked of the owner. New props are transparent photoreal sprites in the rig's style.

## Reaction (bottom part)
- Always a meme clip (owner, 2026-12-07): no board close-ups, "cams" or other non-meme panels down here, from frame 0 to the last frame. A close-up happens inside the board: the item grows inside its own cell for at most 0.7 s, or Slipkin holds it up, never over neighbouring cells.
- On-screen text terms (owner, 2026-12-07; ChatGPT round luckypick-textlines):
  - **Digit line**: the text above the meme that names the cell number(s) and ties their result to the meme (`PEOPLE WHO GOT 9:`, `3'S HAT. 7 SAYS MINE!`). **Required on every Short**, on every frame, in one of two styles:
    - **Seam style** (default): no bar; the line sits on the seam between board and meme (centred on y=1190), 64-72 px white with black stroke (kit `SeamCaption`). Check on a still that the stroke clears the bottom-row labels.
    - **Bar style**: a slim dark bar (kit `CaptionBar`, 72 px tall at y=1190) when the meme top is too busy for white text.
  - Digit line wording (owner, 2026-12-07, round 4): **default forms only**, as SpinMaze and MemeFortune write them. No custom sentences, no jokes, no questions, never a description of the meme. Pick the form whose viewpoint fits the clip (a winner celebrating, a loser crying, others watching):
    - `PEOPLE WHO GOT 8:` / `PEOPLE WHO GOT 0 OR 1:` / `PEOPLE WHO GOT 4 OR 6:` (the most used form on both reference channels)
    - `PEOPLE WHO DIDN'T GET 5:` (others reacting to a digit's luck)
    - `ME WITH 3:` (a solo reaction)
    - `EVERYONE EXCEPT 9:` (everyone else reacting to 9)
    - `MY FRIEND WITH 2:`, `8 GANG:`, `PEOPLE WHO GET 3:` (rarer variants)
    - Two meme shots may have two digit lines, switching exactly on the cut (pizza: `ME WITH 3:` then `PEOPLE WHO GOT 7:`).
  - Digit line look varies per Short, the way a human editor's would: font (kit `SeamCaption` `font` lilita or nunito), size 62-74 px, digits optionally coloured (`digitColor`, SpinMaze-style yellow), a small nudge (`dy`, within +-14 px). Never the same combination two Shorts in a row. This is for freshness only; it does not change how YouTube judges originality (see Originality below).
  - **Caption**: a timed, verbatim transcription of what the meme says ("Please, sir... I want some more."). It never replaces the digit line. **Default off**: add it only when a muted viewer would lose the setup or the punchline (a spoken line the face alone does not carry). One line at a time, never repeated words, our own text in quotes, 56-64 px. **Never on a face**: place it in clear space below the face (or above the head when the face is low), and below the digit line, never touching it.
- Keep the caption out of the right-side button rail and the bottom title area.
- The top and the bottom tell one joke (the prize falls from the board into Slipkin's hands, and so on).
- Reaction source: GIPHY, imgflip or 9gag clips (owner decision 2026-12-06). Film and TV clips are allowed, raw or cropped and styled (owner 2026-12-06). Moving clips only, no text burned in, stills only when one really looks great.
- Never use the same reaction twice in a row. Log each one (URL, site, original source if known) in the episode's asset log.
- Slipkin appears in every Short, even when a GIF carries the reaction.

- Proven reactions (top Shorts of SpinMaze 35M and MemeFortune 20M/18M/8.6M views, checked 2026-12-07; frames in ~/studio-data/channels/luckypick/refs/): short, loud, wordless or one-word emotional reactions that read without sound and fit a winner or a loser:
  - winners: someone laughing hysterically at a desk (MemeFortune's most-used clip, on its 20M and 8.6M Shorts), Michael Scott laughing or cheering (The Office);
  - losers: a woman sobbing over a box while security guards wait (two MemeFortune Shorts), a man screaming or sinking to the floor;
  - absurd: the Globglogabgalab dancing in his library (`PEOPLE WHO DIDN'T GET 5:`), Arnold running in Jingle All the Way.
  - A meme should land in about one second: a face and an emotion first, a famous line second. Prefer a clear reaction to a long film scene. Two reactions (a bad digit, then a good one) work too.
  - The reference channels also put joke items on the board (a live cockroach, a dirty sock, prison food, an empty jar, a `TAKE 3 ANY` envelope); our equivalent is Slipkin's gag cell.

## Originality (owner question, 2026-12-07)
- YouTube judges "inauthentic" or "reused" content by whether each Short is meaningfully original and not a template with swapped parts. Cosmetic changes (font, size, position, colour, timing jitter) do not change that judgement and are not a way around it. What does count, and what every LuckyPick Short must have: a new Slipkin gag built for that board, a different meme chosen for the joke, new board items, and our own sound design.
- Vary the look anyway (digit line style, gutter, rule wording, mode), because viewers get bored of identical Shorts.

## Timing
- 150 frames (5.0 s) by default; 195 frames (6.5 s) when a second reaction earns the time; 12-cell boards may need more.
- Duration follows the content. No random millisecond jitter and no layout shifts inside a Short.
- The loop seam has to be invisible: the last frame leads into frame 0's pose. Put the sound sting on the reveal, not on the seam.

## Items (owner, 2026-12-07)
- **Packaged products are real, world-known products in their original packages**, with their real logos and labels, so a viewer knows each one at a glance (for example a board of Jell-O boxes in nine flavours, nine Kit Kat flavours in their wrappers, nine sodas in their real cans or bottles). One product family per board, popular and well known. Never fake a product by recolouring one generic bottle or box and adding a plain label.
- **Packaged product or prepared dish: pick per board** (owner, 2026-12-07). When the joke is about the thing people buy in a package (sodas, chocolate bars, crisps, cereal, jelly powder boxes), use real packages as above (the soda board). When the joke is about the food itself, served (jellies on saucers, doughnuts, pizza slices, fries), simulate the dish in 3D or as photos, no packages (the published jelly Short, https://www.youtube.com/shorts/CyHe_xMmrC4). Never mix the two on one board.
- Package art source, in order: (1) generated with gpt-image (cans: "the complete printed artwork of a real <product> can, unrolled flat into one seamless rectangle", 1536x1024; boxes: "the front panel ... flat front-on print artwork filling the whole image"; worked first time for nine sodas and nine Jell-O boxes on 2026-12-07) (`openai_image`, gpt-image-2.5-sunburst) from the product name, as a front-on flat face for 3D textures or a three-quarter view for 2D float; tested on Jell-O Lime (2026-12-07), the logo and flavour read at 200 px; (2) a real product photo. Check the result at cell size (about 200 px) before generating a set; regenerate any package with garbled lettering. Owner accepted the trademark-appearance risk, as SpinMaze does.
- Odd or gag flavours: use a real oddball product first (for example Lester's Fixins Pickle Soda by Rocket Fizz) before inventing one. An invented joke item is a LuckyPick joke product ("Lucky Lab: ..."), never shown as a real brand's product; at most one or two per board.
- Prepared food (pizza slices, doughnuts, fries) stays photoreal food with the real flavour name; use a known chain only when the whole board is that chain.
- Motion: items turn around themselves as real 3D objects with the right silhouette: boxes and bars on kit `SpinBoard` (per-item `dims`, front/back/side textures, `pitch` about 0.15, `hold` 0.75: rest front-on, then one smooth full turn, phases staggered within the rest so frame 0 shows every front), cans on kit `CanBoard` (the product's full printed wrap, logo forward at frame 0), glass bottles on `BottleBoard` with `labelImg`. Top-down food photos (pizza slices) may turn flat on a tilted plate (kit `FlatSpin`); that is a real turntable, not a fake turn. The front label faces the camera for at least 0.6 s of each turn, and each cell has a different phase so they never all turn edge-on at once. A flat 2D image never fakes a turn (no rotateY on a PNG): a 2D item floats (+/-8 px over 2-3 s) or wobbles (+/-4 deg).

## Sound
- Own sound bed and stings (crunch, foil rip) on a separate stem, so the episode works without a trend sound.
- Trending tracks are added by hand in the Shorts app before publishing, only when the account has them available.

## Publish: upload.md template
Sections, in this order: `## Title`, `## Description` (ends with the CTA line, then the hashtag line), `## Pinned comment`, `## Asset rights log`.
- Pinned comment (owner, 2026-12-07): one line the owner posts and pins right after publishing. A board-specific question that makes people reply with their digit and outcome ("What did your likes give you? Anyone brave enough to drink the pickle soda?"). Emojis allowed; no links, no "#", never a request to like.

## Every episode
- Write a one-sentence premise and payoff before choosing any assets.
- Keep the asset-rights log: where every item image, reaction and sound came from, and its licence.
- Mute check: watch it with no sound on a phone. If you cannot say what the ending was, rewrite it.
- Layout check before delivery: every label inside its cell, no overlap or cut-off on any frame, header below y=90, grid gaps equal.
