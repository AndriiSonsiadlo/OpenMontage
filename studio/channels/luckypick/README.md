# LuckyPick Memes: owner guide

5-second snack "pick your number" Shorts with a mascot payoff. Not for kids. Goal: views, then YouTube Partner Program (YPP).

Full study: `research/luckypick/analysis.md`. ChatGPT review: `research/_consult/out/luckypick-r1.md`.

## Files in this folder

| File | What |
|---|---|
| `channel.yaml` | formats, pipeline (`luckypick-short`), QA checks, publish settings |
| `bible.md` | promise, audience, tone, boundaries |
| `director-notes.md` | production rules for every Short (layout, timing, items, sound) |
| `learnings.md` | lessons from published Shorts (added only with your approval) |
| `styles/custom/luckypick.yaml` | the look (colours, fonts, motion) |

## Rules to follow

1. **Board readable on frame 0.** No intro. Rule line + 3x3 grid `0/1, 2, 3 | 4, 5, 6 | 7, 8, 9`.
2. **Slipkin owns a payoff in every Short.** He is photoreal and fully animated. Two modes (owner, 2026-12-07): his own cell with a message such as CHOOSE ANY, or a visitor acting on the items inside the board. The paper slip in his mouth may show a short joke message (AGAIN!, MINE, OOPS) in either mode; it is never a fortune for a digit. His mode, cell, action and props change from Short to Short. I choose all of this, so you never have to specify it.
3. **The top and the bottom tell one joke.** The bottom reaction follows from what happens on the board.
4. **5.0 s by default, 6.5 s when a second reaction earns it.** The length follows the content. No random jitter.
5. **Fixed, symmetric layout with a safe top** (owner, 2026-12-07). The header sits at y=96-196 like SpinMaze's, so it stays visible under the phone's Shorts UI. All gaps between cells are equal; a Short may only change the whole grid (gutter, cell size). Rule text is short with an equals sign (`LIKE'S LAST DIGIT = YOUR SODA`). Labels and props never leave their cell or cover another item.
6. **Real products in their real packages** (owner, 2026-12-07). Packaged items are world-known products with their real logos and labels, one product family per board, turning in 3D (boxes, bars, cans, bottles). Never a recoloured generic bottle with a plain label. Package art is generated with gpt-image from the product name and checked at cell size; prepared food (pizza, doughnuts, fries) stays photoreal food.
7. **Odd flavours:** use a real oddball product first (Lester's Fixins Pickle Soda). Invented items are LuckyPick joke products ("Lucky Lab: One-Crumb Cookie"), never pinned on a real brand. One or two per board at most.
8. **No fake social-post headers, no "subscribe for +$3".** A viewer who never likes or comments still gets the whole joke.
9. **Never the same reaction in two uploads in a row.** Every asset goes into the episode's rights log (source and licence).
10. **Sound and text:** the memes keep their original audio, with music that needs no credit (Pixabay, or YouTube Audio Library tracks with no attribution required) playing quietly underneath. No generated music. No "#" in on-screen text. Hashtags go only in the title (#shortsfunny) and at the end of the description.
11. **You approve every Short before it goes public.** Check: the rule works, the products are accurate, the rights are logged, and the ending reads on a phone with the sound off.
12. **Emojis are allowed** in titles, descriptions and on-screen text for this channel (owner, 2026-12-06). Project docs and code stay emoji-free.

## About "passing human verification"

YPP review looks at the channel as a whole: its theme, its top and newest videos, and its About page. There are two rejection reasons to design against:
- **Reused content:** the best part of the video is someone else's footage (film, TV or streamer clips).
- **Inauthentic content:** uploads that differ only in the pictures swapped in.

Random milliseconds, shifted captions or a different split height do not change either one. What does work is an original payoff in every Short (Slipkin's action), your own art, and a rights log. Write one honest sentence on the About page about how the Shorts are made.

To apply for YPP on Shorts you need 1,000 subscribers and 10M valid public Shorts views in 90 days. Check the Earn tab for your real progress.

## Decisions waiting for you

1. **Meme source: DECIDED (owner, 2026-12-06).** Reaction clips found on public GIF and meme sites (GIPHY, imgflip, 9gag and similar). Use only moving clips (GIF or video), never clips with text burned in, and stills only when one really looks great. Accepted risk: these sites do not clear the rights to the clips they host. Many are from film or TV, which is the main YPP-rejection and copyright risk (see "About passing human verification"). Film and TV clips are allowed, raw or cropped and styled (owner, 2026-12-06). To reduce the risk: log the source of every clip, never use the same clip in two uploads in a row, and have Slipkin appear in every Short so each one still has an original part.
2. **Mascot: DECIDED (2026-12-06, picked by ChatGPT as you asked).** Slipkin the fortune cookie (`brand/slipkin-master.png`). The paper slip sticks out of his mouth like a tongue (your call). His signature move is the Slip Snap: he pulls the slip and your number appears. Twelve reusable poses are listed in `research/_consult/out/luckypick-mascot.md`. Profile image: `brand/profile-image.png` (teal; alternative `profile-image-alt-plum.png`). Channel description: `brand/youtube-about.md`.
3. **Item art: DECIDED (owner, 2026-12-07).** Real, world-known products in their original packages, package art generated with gpt-image (about $0.06 per high image) and checked at cell size; prepared food stays photoreal. Rules in director-notes "Items".
4. **Starting series:** last like digit / pick three / build for $6, rotated across four food families (ChatGPT's plan for the first 30 Shorts is in the review file).

## How to start, Short by Short

1. **Template (once):** build the board kit in Remotion (`remotion-composer/src/channels/luckypick/`): masthead, grid, digit tabs, item-motion presets (spin, float, wobble), the cell-5 effect, the caption style and the loop seam. Every Short is a small data file (rule, 9 items, caption, Slipkin action) rendered by the same kit.
2. **Slipkin (once):** pick a design, then build a small set of reusable actions (opens a bag, X-ray lever, meme poses).
3. **Pilot Short 1:** `/studio-intake`, then "new luckypick short: last like digit = your wafer". Shorts run on the `luckypick-short` pipeline (idea, assets, compose, publish; `pipeline_defs/luckypick-short.yaml`). I run every stage without stopping; you only give the go-public check on the private upload.
4. **Shorts 2-12:** one per day, rotating three series across four food families. Log runtime, series, reaction type and hook for each.
5. **Review at 24 h, 72 h, 7 days and 28 days.** Retire or change a series only after 3 comparable Shorts. Add each lesson to `learnings.md` once you approve it.
6. **Grow:** one Short per day while the channel is new (ChatGPT round luckypick-engagement, 2026-12-07). Trial 2 per day only when two series each beat the channel median on both "stayed to watch" and average percentage viewed over 72 hours, and 14 approved Shorts are banked. Never schedule two Shorts on the same food back to back.

## What you get for every Short

A folder `~/studio-data/projects/<id>/deliverables/` with the final video (music and sound included), a cover frame and `upload.md` (title, description, hashtags, the comment to post and pin after publishing, rights log). Upload it as is.

## Sending me ideas

Any of these is enough: "board: 9 Oreo flavours, joke item = Lucky Lab Air Oreo, digit line: PEOPLE WHO GOT 0 OR 1:, Slipkin X-rays #6". I'll turn it into a premise and payoff, draft the board and show it to you before rendering.
