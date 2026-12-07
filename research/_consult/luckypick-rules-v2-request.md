# LuckyPick rules v2: owner notes after reviewing Shorts 3-7

Context: LuckyPick Memes Shorts, 1080x1920, 30 fps, 5-6.5 s. Top part = board (channel header, rule line, 3x3 grid of items with digit tabs 0/1..9, Slipkin the fortune-cookie mascot). Bottom part = one or two meme clips with a caption ("ME WITH 8:"). Shorts 1-2 are public. Shorts 3-7 (donut, pizza, soda, fries, jelly) are rendered but not uploaded and will be re-rendered under these rules.

The attached image is the top 1150 px of the donut Short, frame 15 (scaled to 720 wide).

Measured facts:
- Our header (avatar, "LuckyPick Memes", @handle) sits at y=14-100, rule at y=116-232, grid y=242-1118, board ends y=1130, a dark caption bar about y=1130-1200, meme y=1200-1920.
- SpinMaze (the reference channel) frames measured at 1080x1920: header y=90-200, rule y=230-290, grid y=330-1110, caption written straight on the seam between board and meme at about y=1150-1200 (no separate bar), meme from about y=1190.
- The grid uses a per-cell JITTER table (dx/dy up to 3 px, scale 0.97-1.02, rotation up to 1.8 deg), so the gutters are uneven.
- In the image, labels "Toasted Coconut" and "Cinnamon Sugar" spill past their cell edges (34 px Nunito 900, cell 290 px wide).
- Pizza Short: Slipkin in cell 3 pulls a long lifter line diagonally across cells 5 and 7, over other slices and labels.
- Fries Short: the bottom panel shows a "PORTION CAM: 9" close-up of the board cell (not a meme) for the first 2 s and at the loop. Items are flat photo PNGs of fry boats swung with rotateY +/-24 deg, which reads as a card twisting.
- Soda Short: items are one generic glass bottle recoloured per flavour, with a plain label. Rule text: "YOUR SODA IS THE DIGIT / THE LIKES END IN".

Owner notes (binding; owner beats ChatGPT, but improve the details):
1. Keep the grid symmetric. Gaps between cells must be equal everywhere on a board. Per-Short variety is allowed only as a uniform change (all gaps wider or narrower, cell size, corner radius).
2. Leave space at the top: on the phone the channel header is hidden or hard to see under the Shorts UI. Check how SpinMaze does it. Re-render all unpublished Shorts. Shrinking the meme height to free space is acceptable. The caption bar ("ME WITH ...") may sometimes be removed, with the caption written on the seam between board and meme.
3. Products: stop simulating products by recolouring one bottle and adding a label. Use real, world-known products in their original packages with labels, recognisable at a glance (example: chocolate bars of one brand in different flavours, each in its real wrapper). Items turn around themselves in 3D like now. Pick popular, world-known products of one kind per board.
4. upload.md gets a section with a comment the owner posts and pins after publishing.
5. Rule text: short, with an equals sign, e.g. "LIKE'S LAST DIGIT = YOUR SODA", "READ THE LIKES. LAST DIGIT = YOUR SLICE". No long plain sentences.
6. Slipkin modes, all allowed: (a) he takes a cell himself (centre or any) with a message like "CHOOSE ANY"; (b) his cell shows the paper slip from his mouth with a message (LUCKY / UNLUCKY, chosen at random); (c) as now: no own cell, he sits inside the board and does an action with the items.
7. No non-meme bottom panels like the portion cam. Use memes there, or solve the situation in a more interesting way.
8. Items: no flat PNG twisting on rotateY. Prefer 3D items turning around themselves; a 2D image may float or wobble.
9. No cut-off or overlapping items, props, lines or text (pizza lifter crossing slices and labels).
10. Text must never leave its cell.
11. Caption wording: not always "ME WITH ...", sometimes "PEOPLE WHO GOT ...", or other forms.

Claude's proposal (answer AGREE / AGREE WITH CHANGES / DISAGREE per point, with concrete numbers):
P1 Grid: drop the JITTER table entirely (no per-cell offsets, scale or rotation). One uniform gutter per board, chosen per Short from 14-30 px; outer margin equal left and right. Cells stay one size.
P2 Safe top: header at y=96-196 (same as SpinMaze), rule line one row at y=214-284 (size auto-fits to width), grid from y=300 to about y=1150 with cells about 300x262. Board ends about y=1170. Meme panel y=1170-1920 (750 px, down from about 720 visible now because the bar disappears). Caption modes: (a) on the seam, no bar, centred on y=1170, 64-72 px white with black stroke; (b) a slim dark bar 1170-1236 when the meme top is busy. Mode chosen per Short.
P3 Products: series boards use real branded packaged products from one family, rendered as 3D objects with a label texture: cans and bottles = cylinders turning, bars and boxes = boxes turning, bags = 2D float/wobble (a bag in 3D looks fake). Label textures: generate with gpt-image from text ("front of a Coca-Cola Cherry can, flat label art") or use a product photo. Prepared food (pizza, doughnuts, fries) stays photoreal food; a known chain is used only when the whole board is that chain. The joke item stays a LuckyPick joke product, made to look like the same family (e.g. "Lucky Lab Dill Pickle Soda" can next to real sodas). Main question: which source for label art gives the most recognisable result with the least risk (AI generation of real wrappers, photos from Open Food Facts, own photos)? Owner accepts the trademark-appearance risk, as SpinMaze does.
P4 upload.md: new section "Pinned comment" with one line: a question that makes people reply with their digit and outcome, e.g. "Drop your last like digit and what you got. Who got the pickle?" No links, no "#".
P5 Rule text templates (pick one per Short, never repeat two Shorts in a row): "LIKE'S LAST DIGIT = YOUR X", "LAST LIKE DIGIT = YOUR X", "READ THE LIKES. LAST DIGIT = YOUR X", "LIKES END IN ? = YOUR X". Question: is "LIKE'S" (as SpinMaze writes it) fine, or should we write "LIKES'" or "LIKE COUNT'S"?
P6 Slipkin modes: rotate (a), (b), (c) across Shorts, never the same mode three Shorts in a row. In (a) the digit in his cell gets "CHOOSE ANY" or "PICK FOR A FRIEND". In (b) the slip in his mouth flips between LUCKY and UNLUCKY quickly; the viewer's digit lands on whatever the slip shows at the freeze moment (one fixed outcome in the video, the "random" is our choice per Short), and the meme matches it.
P7 Bottom panel is always a meme clip (or two). Close-ups of the board happen inside the board (the cell zooms over its neighbours for at most 1 s, or Slipkin holds the item to camera).
P8 Item motion: real 3D turntable for 3D-capable items; 2D sprites only float (+/-8 px, 2-3 s period) or wobble (+/-4 deg); no rotateY on flat images.
P9/P10 QA: a layout check per Short: every label fits inside its cell with 12 px padding (auto-shrink type from 34 to 24 px, then allow two lines); props and Slipkin may cross a cell edge only into the gutter, never over another item or label; a contact sheet at 4 fps is checked for this before delivery.
P11 Caption formulas, rotate, never the same two Shorts in a row: "ME WITH 8:", "PEOPLE WHO GOT 8:", "EVERYONE WITH 8:", "8 GANG RIGHT NOW:", "WHEN THE LIKES SAY 8:", "MY FRIEND WITH 8:". The caption still names the digit so the joke reads muted.

Also tell me:
- For each of the five unpublished Shorts, what to change beyond the global rules. Short facts: donut (one meme, Caddyshack "it's in the hole", Slipkin putts a doughnut hole into cell 0/1); pizza (Finding Nemo seagulls "mine", Slipkin's chef-hat lifter pulls the slice from cell 7); soda (Dill Pickle soda in cell 2 lights up, Mr. Burns "excellent" for 8, Michael Scott "no God no" for 2); fries (portion machine gives cell 9 one fry, Oliver "please sir I want some more"); jelly (lime jelly waves back, Frankenstein "it's alive"). Which of these need real branded products under rule 3, and with which real products? Soda and jelly are the obvious ones (sodas; Jell-O).
- Anything in these rules that hurts views or YPP review.
Keep the answer under 1200 words.
