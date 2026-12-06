# LuckyPick Memes: reference-channel analysis (2026-12-06)

Data: yt-dlp, last ~300 Shorts per channel (raw table: `channel-data-2026-12-06.txt`), plus 32 top Shorts downloaded and studied frame by frame (contact sheets in this folder). Second opinion: ChatGPT gpt-6.2-astra, `research/_consult/out/luckypick-r1.md` (cost $0.31).

## Numbers

| Channel | Subs | Median views | Max | Shorts >=100k (of ~300) |
|---|---|---|---|---|
| SpinMaze | 117k | 103,500 | 35.8M | 155 |
| MemeFortune | 44.6k | 98,000 | 20.4M | 108 (of 216) |
| englishlion7 | 34.9k | 76,500 | 7.1M | 126 |
| QuickPickMemes | 43.7k | 51,000 | 7.6M | 82 |
| MISTERWHOOPS | n/a | 49,500 | 2.8M | 75 |
| CravingMemess | 4.1k | 43,000 | 1.3M | 55 |
| FortuneMemes | 185k | 41,000 | 2.3M | 60 |
| CerealMemess | n/a | 21,500 | 1.5M | 23 |
| TASTYQUESTIONS_V1 | n/a | 28,500 | 2.6M | 8 (of 142) |

- Length: every top Short studied is 4-6 s (most are 5 s). 30 fps (SpinMaze uses 24).
- Top hooks: "Like's Last Digit = Your X" (20.4M, 18.8M, 7.1M), "Pick X Flavor" (35.8M), "Make A S'more For $6" (9.5M), "Your Comments Pick Your Pocky" (7.6M), "Birthday Month = Your X" (2.3M), "Bro is praying for number 2" (2.8M).
- Several channels' newest uploads only reach 1k-30k views: the plain format is saturating.

## What the hits look like

- Top ~60%: a fake social-post header (avatar, name, @handle), the rule as the title, and a 3x3 grid of brand product photos numbered `0-1, 2 ... 9`, each with a tiny label.
- Bottom ~40%: one looping meme clip, almost always film or TV footage (The Office, Bruce Almighty, King of the Hill, Nicolas Cage, a man screaming in a car), with a caption such as `PEOPLE WHO GOT 8:`, `BRO TRYNA GET 2:`, `ME COMMENTING TO AVOID 8:` or `PPL BORN IN NOV:`. Some swap to a second reaction halfway through (a bad number, then a good one).
- Troll items mixed in with real ones: "Dirty Cotton Swabs", "Fried Bugs", "Empty Nutella Jar". QuickPick fills every even number with cotton swabs.
- SpinMaze's signature: the items actually rotate in place, and some swap or flicker.
- Watermark: semi-transparent channel name over the meme.

## Why it works
1. You understand the game on the first frame and have a reason to look at one cell.
2. The 5 s loop gets rewatched.
3. The reaction gives one number an emotion.
4. "Like's last digit" pulls viewers into likes and comments. (ChatGPT's caveat: the comment rate on hits is 0.5-1.7 per 1,000 views; with no control group it is not proven to be what drives reach.)

## The risk the competitors carry
- **Reused content:** the funniest part of each Short is someone else's film or TV performance. That is the most likely reason for a YPP rejection, and a source of copyright claims and strikes.
- **Inauthentic content** (the 2025 rename of "repetitious"): if ten uploads differ only in nine pictures and a borrowed face, they read as mass-produced.
- Brand packshots taken from retailers are photos that someone else owns.
- High views do not prove these channels are monetized.

## Owner ideas, checked

| Idea | Verdict | Why |
|---|---|---|
| Food board on top, meme below, captions like "people who got..." | Keep | This is the core of the format. |
| 9 items, `0/1` in the first cell | Keep | Write `0/1`, not `01`. |
| Same branded background every video | Keep | A fixed layout helps returning viewers. |
| Spinning or floating items | Keep, with a change | Use one motion family per video. Spinning all nine at once makes the board hard to read. |
| #5 is a hero with its own effect | Keep, and make it bigger | Cell 5 becomes Lucky's workshop. Lucky reaches the other cells too, so the top and bottom tell one joke. This is the channel's signature. |
| Watermark | Change | A small maker's mark on the board, not a big logo over the punchline. |
| Real products, sometimes fake | Keep, with a change | Show real items accurately: your own photo or an illustration of the food, with the name in plain text. Fake items are LuckyPick joke products, never a real brand. |
| AI only for item art and animation | Keep | It also helps with originality. |
| Popular memes, not in consecutive uploads | Risky | Ripped film or TV clips are the main YPP and strike risk. See README, decision 1. |
| Different split heights, text positions, 4-6 s with random ms "to pass human verification" | Drop | No such test is published. Reviewers judge the creative substance, and a 5.133 s copy has the same substance as a 5.000 s one. Random layout makes viewers relearn the board. Let the length follow the content (5.0 or 6.5 s). |
| Automate story creation | Keep, with a change | Automate the assembly. You approve each Short before it publishes: the rule works, the products are accurate, the rights are logged, and the payoff reads on a phone. |

## Signatures that would set LuckyPick apart (ChatGPT, adapted)
1. **Prize chute:** the item from cell 8 drops across the split into Lucky's bowl. He snaps it open and it is hollow.
2. **The Five Press:** Lucky pulls a lever in cell 5 and the cell becomes an X-ray or cross-section machine: "the giant cookie is MOSTLY AIR".
3. **Trade window:** Lucky offers 7's single chip for 3's big bag. 3 accepts, and the bag holds one tiny chip.
4. (Claude) **Meme-pose parody:** Lucky recreates a famous meme pose or reaction in his own body (praying, typing furiously, screaming in a car). Viewers recognise the meme, but the footage is ours.

The repeatable premise: "Lucky opens the prize, and the inside changes what you thought you won."
