# LuckyPick: notes for every production stage

## How every Short is made (owner, 2026-12-06)
- Deliver a publish-ready Short with no owner input: music, SFX, captions, effects and the upload copy are all ours. CapCut and Adobe appear only in the channel About text; never leave work "for CapCut".
- Consult ChatGPT (research/_consult/consult.py, gpt-6.2-astra, system file luckypick-system.md) WITHOUT being asked: once for the plan (beat sheet, board, memes, music and SFX prompts) and once to review key frames of the render (consult.py --image). Owner notes override ChatGPT. Log each round in research/_consult/agreement-ledger.md.
- Items are photoreal, never cartoon. They spin: real 3D turntable (kit/SpinItems.tsx, photo textures on lit 3D bars, 90-frame turn, a different phase per cell). Generated image-to-video (Kling via fal) is the upgrade path when the fal balance is topped up.
- The 0/1 tab alternates 1 and 0 with a quick squash flip once a second (owner asked for it, kept over ChatGPT's "hold it static").
- One outcome per viewer (owner, 2026-12-07): the rule must give each viewer exactly one cell (last like digit, birthday month), because the Short's gag meme lands on one cell. Pick-several rules split the joke; don't use them.
- Vary every aspect from Short to Short (owner, 2026-12-07): rule wording, food family, gag cell, Slipkin's cell, action and props, memes, music, layout values. Choose them deliberately for quality and views; never the same choice twice in a row.
- Two memes per Short: first "PEOPLE WHO PICKED 5:" (celebration), hard cut to "ME WITH #N:" for the gag cell.
- Grid centred, with small per-cell offsets in spacing, size and angle (JITTER in kit/Board.tsx) so it doesn't look machine-made.
- Audio (owner, 2026-12-06): keep the memes' ORIGINAL audio (dialogue, reactions); find meme clips that have it (YouTube uploads, the official studio clip channels) rather than silent GIFs. Add music under them only if needed, quiet under dialogue. No generated music. Licence credits never go in the description (owner, 2026-12-06), so use only music that needs no attribution: Pixabay Music (pixabay_music tool) or YouTube Audio Library tracks marked "no attribution required". Never use CC BY tracks such as Kevin MacLeod's. Log the track in the rights log. Classic meme tracks are welcome. Generated SFX (ElevenLabs) are fine. Master -15 LUFS +/-1, exact length.
- No "#" sign in on-screen text: write "ME WITH 8:", not "ME WITH #8:" (owner, 2026-12-06).
- Hashtags (owner, 2026-12-06), as SpinMaze does: one at the end of the title (#shortsfunny), and a hashtag line at the very end of the description: #luckypickmemes plus 4-5 genre tags (#pickone #thisorthat #wouldyourather #foodmemes #relatablememes, swapping in tags for the product family).
- Slipkin is a photoreal 3D-style character (a real-looking fortune cookie with cartoon eyes, tube limbs, white gloves, red sneakers, clover, and the paper slip out of his mouth), animated continuously, never by swapping still images (owner, 2026-12-06). Default method: the puppet rig `remotion-composer/src/channels/luckypick/kit/SlipkinRig.tsx` (photoreal parts in `public/luckypick/rig/`, SVG face and limbs, poses blended by `poseAt`). Upgrade path: AI image-to-video clips of the photoreal still (`~/studio-data/channels/luckypick/photoreal/`) once fal is topped up or Google video has a paid quota; Veo on the Gemini API is retired.
- Mascot placement and action change every Short, chosen by us, never asked of the owner (owner, 2026-12-06): he is not always in cell 5 or the bonus cell. He can sit in any cell, enter or cross cells, and interact with the items, the way SpinMaze's mascot pumps an Oreo bigger or fishes in its own cell: inflate, bite, inspect, stamp, swap, steal, measure, fish or hide in an item. New props and parts are generated as transparent photoreal sprites in the rig's style. Don't repeat the same action in two uploads in a row.
- Watermark (owner, 2026-12-06): profile-style header at the top of the board (avatar, "LuckyPick Memes", the drawn red YouTube mark and @LuckyPickMemes; kit ChannelBadge), plus a faint @LuckyPickMemes over the meme panel (kit MemeWatermark). The "@" is required; this is not the banned "#".
- Titles and descriptions follow SpinMaze's structure, written for each Short (owner, 2026-12-06):
  - Title: a curiosity hook or challenge question in Title Case, plus 1-2 emojis. Examples: "How Big Is Too Big For An Oreo?", "Will You Get Green Apple Lay's Or Booger Doritos?"
  - Like and subscribe ask (owner, 2026-12-06): the description ends with the same signature line every time, word for word, from `brand/youtube-cta.md`; the hashtag line comes after it.
  - Description (owner, 2026-12-06): our own wording, never copied phrases from SpinMaze or others. Name the actual flavours and products and the Short's twist, ask viewers which one they got, and invite a comment or tag. Use emojis. Mention no numbers or digits; the music credit is the only exception.

- Items may also be generated as animated clips (image-to-video turntables, then cropped into the cells) when that looks better than the 3D bars; Veo is available now, and Kling once fal is topped up. Test one item before generating a set.
- Deliverables go in <project>/deliverables/: final mp4, cover.png, upload.md (title, description, hashtags, rights log).

Sources: research/luckypick/analysis.md (data from 9 reference channels) and research/_consult/out/luckypick-r1.md (ChatGPT review).

## Board (top part)
- 1080x1920, 30 fps. The board is complete and readable on frame 0: no intro animation.
- Masthead with the LuckyPick logo, then the rule in plain words, e.g. `LAST LIKE DIGIT = YOUR WAFER`.
- 3x3 grid in x=72-900, y=265-1105 (starting values; tune on a real phone with the Shorts UI on top). Digits about 56 px on a fixed high-contrast tab; labels about 42 px, two words at most.
- Write `0/1`, never `01`.
- The bonus cell (often 5) has its own effect. Slipkin's cell and action change per Short (see above).
- Item motion: every item spins (owner, 2026-12-06), each at a different phase so they never all turn edge-on at once.
- Keep the grid order, masthead, digit tabs and caption style fixed so returning viewers know where to look.
- Small per-Short layout differences (owner, 2026-12-06): every Short authors its own small changes against the last one: board/meme split height (a few dozen px), row spacing and cell height, caption bar height, watermark position, and a fresh per-cell offset table (kit `Layout` in Board.tsx). Values are written into the episode file, never random per frame or per render. Keep them small; this keeps boards from looking pixel-identical, and it does not change YPP review (see README).

## Reaction (bottom part)
- Board ends at about y=1130; the reaction fills the rest.
- One caption for one visible action, bold white with black outline, e.g. `PEOPLE WHO GOT 8:`. Keep it out of the right-side button rail and the bottom title area.
- The top and the bottom tell one joke (the prize falls from the board into Slipkin's hands, and so on).
- Reaction source: GIPHY, imgflip or 9gag clips (owner decision 2026-12-06). Film and TV clips are allowed, raw or cropped and styled (owner 2026-12-06). Moving clips only, no text burned in, stills only when one really looks great.
- Never use the same reaction twice in a row. Log each one (URL, site, original source if known) in the episode's asset log.
- Slipkin appears in every Short, even when a GIF carries the reaction.

## Timing
- 150 frames (5.0 s) by default; 195 frames (6.5 s) when a second reaction earns the time; 12-cell boards may need more.
- Duration follows the content. No random millisecond jitter, and no layout shifts inside a Short: layout changes are authored once per Short (see Board).
- The loop seam has to be invisible: the last frame leads into frame 0's pose. Put the sound sting on the reveal, not on the seam.

## Items
- Photoreal items (owner, 2026-12-06), unbranded unless the owner says otherwise, with the real flavour name in plain text.
- Do not use brand or retailer packshots, and do not let AI make near-copies of wrappers.
- One or two joke items per board at most, branded as LuckyPick joke products.

## Sound
- Own sound bed and stings (crunch, foil rip) on a separate stem, so the episode works without a trend sound.
- Trending tracks are added by hand in the Shorts app before publishing, only when the account has them available.

## Every episode
- Write a one-sentence premise and payoff before choosing any assets.
- Keep the asset-rights log: where every item image, reaction and sound came from, and its licence.
- Mute check: watch it with no sound on a phone. If you cannot say what the ending was, rewrite it.
