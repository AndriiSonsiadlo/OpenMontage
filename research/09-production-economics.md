# 09. Production economics: cost per Short, per episode, per budget cycle

Status: research draft, 2026-12-01. Author role: production economics researcher.
Companion model: `research/models/cost-model.yaml` (machine-readable unit prices, bills of materials, multipliers, scenarios).

Scope: three faceless animated channels. GoodSeed (Christian/biblical cartoon) is the only committed channel. Horror/mystery and science/history/"what if" are provisional. Formats: about 60 s Shorts (9:16) and 5- and 10-minute long-form (16:9). Budget: USD 100-300 per month.

## How to read this document

Evidence labels:
- **[VERIFIED]**: read on the official pricing or policy page on the access date.
- **[REPORTED]**: from a secondary source, a search snippet, or a teammate document that cites a source I did not re-open.
- **[ASSUMPTION]**: my modelling choice. Each one has a sensitivity range.
- **[HYPOTHESIS]**: a claim to test in a pilot.

Further conventions:
- `[Pn]` points to the Sources section at the end.
- All prices are USD list prices, before tax, accessed 2026-12-01. Most pricing pages show no "last updated" stamp, so "date seen" equals the access date unless stated.
- "Direct" means billed by the model vendor. "Aggregator" means fal, Runway Dev or Replicate.
- Owner rule: there are no wall-clock or calendar estimates in this document. Throughput is counted in units per budget cycle (the monthly budget). Effort is counted in logical steps, approval gates, generations and candidate reviews.
- Claude Code is a **fixed cost line outside the production budget**. The owner already pays for it. Its subscription price is not included in any total below. Its usage limits are a capacity constraint on code-driven work, but they are not a USD cost here.

---

## 1. Executive summary

1. **Cost per finished unit** (base case, all-in marginal cost at list price, with retries and waste included; details in section 5):

   | Approach | 60 s Short | 5-min episode | 10-min episode | Per finished minute |
   |---|---|---|---|---|
   | A1 Fully generated (MiniMax H3 768p, 3x waste) | about $18 | about $86 | about $171 | about $17 |
   | A1 range by model (H3-Lite to Seedance 2.5) | $11-58 | $50-285 | $99-567 | $10-57 |
   | A2 Hybrid (AI stills + 2.5D parallax + 10% hero clips) | about $5.0 | about $22 | about $41 | about $4.1-5.0 |
   | A3 Code-driven (Remotion/Three.js, GoodSeed) | about $1.1 | about $5.5 | about $11 | about $1.1 |
   | A4 Local open-weight video on the 4070 Ti SUPER | about $1.2 | about $6.2 | about $12 | about $1.2 (plus licence and quality limits) |

   - These rows use a conservative audio line of $1.00 per finished minute (ElevenLabs for everything, at Creator credit rates).
   - The recommended audio stack costs about $0.60 per minute: ElevenLabs narration, Lyria 3.5 music, and library SFX with a few generated hero SFX.
   - In A3 and A4, audio is most of the cash cost. Visuals cost nearly nothing in cash, but they cost operator review gates and GPU capacity.
2. **Generated video is the cost driver, and it scales linearly.** At H3 768p with 3x waste, every 10% of runtime that is AI video adds about $1.44 per finished minute. At Kling 4.0 1080p the same 10% adds $4.23 per minute. A 10-minute episode with 25% AI video costs about $59 with H3 and about $129 with Kling 4.0 (section 9). This agrees with teammate doc 04: generated video at 25% of runtime pushes long-form alone past $300 per month [P23].
3. **Recommended mix:**
   - GoodSeed stays **A3 code-driven**. AI clips are hero accents only, at most 2 per long-form episode.
   - The provisional horror and science/history channels use **A2-lite**: stills plus parallax plus code-drawn diagrams, with 5% hero clips on MiniMax H3 768p ($0.08/s) or Gemini Omni 1.2 Flash 720p ($0.07/s).
   - Shorts are repurposed from long-form assets wherever the story allows (about $0.80 each).
   - Kling 4.0 and Seedance 2.5 are reserved for single hero shots, never for coverage.
4. **Budget scenarios** (section 7):
   - **One channel (GoodSeed):** money does not bind. 12-28 Shorts plus 3-8 long-form episodes per budget cycle cost $35-96. The binding constraint is operator approval gates.
   - **Three channels:**
     - $100: 16 Shorts and 3 five-minute episodes.
     - $200: 28 Shorts, 4 five-minute and 3 ten-minute episodes.
     - $300: 34 Shorts, 4 five-minute and 6 ten-minute episodes.
     - Each scenario holds 19-27% back for experiments and contingency.
5. **Subscriptions:**
   - **ElevenLabs** (illustrative; the plan rate needs a live check, see item 6):
     - Starter plus pay-as-you-go is cheaper than Creator below about 110k credits per month.
     - Creator is cheapest from about 110k to 544k credits.
     - Pro ($99) only pays off above about 544k credits per month. None of the scenarios reaches that.
   - **Google:** enable paid billing for Lyria 3.5 ($0.08 per song; there is no free tier). No Google subscription is needed.
   - **No video subscription:** pay-as-you-go per second is cheaper at these volumes.
6. **The biggest open number is ElevenLabs' effective rate.** Two official pages give different figures [P1][P2], and the gap is a factor of about 2.3:
   - The ElevenAPI page prices v3/v4 at **$0.08 per 1k characters** and lists Creator at 275k characters.
   - The main pricing page lists Creator at **121k credits**, at 1 credit per character, which works out to about $0.18 per 1k.

   This model uses the expensive reading. The owner can settle it by reading the `character-cost` response header, or the usage dashboard, after one call.
7. **Repo pricing is stale in several places**, and CostTracker is not wired, so the real pilot spend is unknown (section 10). Reconstructed GoodSeed pilot marginal spend: **about $0.65-1.25**, plus the Creator plan fee. The repo logged only $0.43.
8. **Breakeven** (section 8): no revenue accrues before YPP. From 2027-02-01, new applicants need 1,000 subscribers plus 8,000 qualified watch hours in 365 days, or 20M qualified Shorts views in 90 days [P24]. After YPP, $100 per month breaks even at about 41k long-form views per month at a REPORTED entertainment median RPM of $2.43, or about 10k views at the education and science median of $10.22 [P15]. GoodSeed risks a kids-level RPM ($0.33 median) if it is set or treated as "made for kids".

---

## 2. What the repo already knows about cost

### 2.1 Pricing and tracking code

Repo audit by teammate doc 06 [P25], confirmed by reading the code:

- `tools/provider_pricing.py` contains only the exception `PriceQuoteRequired`. There is no central price table.
- Prices live as constants inside each tool's `estimate_cost()`. Several tools raise `PriceQuoteRequired` instead of returning a price: `gemini_tts`, `google_music` for Lyria 3.5, `bfl_image`, all fal generic media, and ElevenLabs v4.
- `tools/provider_contracts/*.json` holds request schemas (fal OpenAPI, verified 2026-10-25) and the Pika H3 Flex price tiers. No other prices live there.
- `tools/cost_tracker.py` implements estimate, reserve and reconcile, with observe, warn and cap modes, a 10% reserve, and a $0.50 single-action approval threshold. It writes `cost_log.json`, validated by `schemas/artifacts/cost_log.schema.json`.
- **CostTracker is not instantiated by any runtime code**, only by tests [P25]. Spend shows up only as `cost_usd` in each project's `events.jsonl`, and only for calls made through registry tools.

### 2.2 GoodSeed pilot ("The Road Home") reconstructed cost

`events.jsonl` logs $0.43: `openai_image` $0.106 and `elevenlabs_tts` $0.328. Most generation ran through ad-hoc scripts (`gen_vo.py`, `gen_music_el.py`, `gen_sfx2.py`), and those calls were not logged. The table below rebuilds the spend from the decision log, the scripts and the asset folders. Durations were measured with ffprobe on the files that exist. **All dollar values are estimates.**

| Asset class | What was generated (counted from disk) | Used in the final cut (59.9 s) | Generated-to-used ratio | Estimated cost (API rate / Creator credit rate) |
|---|---|---|---|---|
| Narration, eleven_v3 | 5 voices auditioned (14 candidate files, 135 s). 3 full narrations: Brian v1 38.7 s, Bunty 52.9 s, Jon 41.2 s. Total about 268 s. 21 logged calls plus about 36 script calls. | Jon, 41.2 s (12 lines, 767 characters including tags) | **about 6.5x** in seconds (this includes one-time voice casting) | about 2,800 characters: $0.22 / $0.51 |
| Music, ElevenLabs Music | 5 cues, 84.2 s total (journey 38 s, reunion 18 s, feast 13 s, club 6 s, homecoming 9 s). Earlier attempts failed: a 402 when the plan lacked Music, and a 429 on Lyria with zero free-tier quota. | about 55 s of music bed [ASSUMPTION] | **about 1.5x** | 1.4 min: $0.21 / $0.23 (900 credits per minute) |
| SFX, ElevenLabs | 15 files, 53.6 s | most of them [ASSUMPTION] | about 1.2x | duration-set billing at 40 credits per second, so about 2,144 credits: $0.11 (API $0.12/min) / $0.39 |
| Images, gpt-image-2 medium | 2 character sheets (logged) | 0 directly; references only | n/a | $0.106 (logged) |
| Visuals | Procedural Three.js world plus flat ink cards in Remotion (decision d5) | all | n/a | $0 cash |
| Thumbnail | 5 candidates picked from rendered frames (`deliverables/thumb_candidates/cand_<frame>.png`) | 1 | 5x, at zero cost | $0 |
| **Total marginal** | | | | **about $0.65 (API reading) to $1.25 (credit reading)**, plus the Creator plan fee of $22 per month |

Effort counters for the same pilot, in place of time:
- **7 stage checkpoints:** research, proposal, script, scene_plan, assets, edit, compose.
- **Revisions:** the assets checkpoint was rewritten 9 times, edit 5 times and compose 3 times (`history/`).
- **Renders:** at least 4 numbered fix renders (`renders/fix6`-`fix9`).
- **Choices:** 3 voice decisions (d4, d13 and the v1 rejection), 4 music-source decisions (d7, d9, d10, d14), and a style redesign (d8).

This is the effort profile of a **first episode**: casting, style finding and provider blockers. The steady-state multipliers in section 4 are lower.

---
## 3. Unit prices (verified on 2026-12-01 unless labelled)

### 3.1 Narration (TTS)

The working conversion is about **1,000 characters per finished minute** of narration. This is an ASSUMPTION, cross-checked against GoodSeed: 767 characters including tags produced 41.2 s, which is about 1,115 characters per minute with tags and about 950 without. The table prices **one finished minute before waste**. Section 4 applies the waste multiplier.

| Provider / tier | Unit price (as published) | Per finished minute | Access | Label / source |
|---|---|---|---|---|
| ElevenLabs API rate card: v3, v4, Multilingual v2 | $0.08 per 1k characters | $0.08 | direct | [VERIFIED P2] |
| ElevenLabs API rate card: Flash/Turbo, v4 Turbo, v3 Conversational | $0.04 per 1k characters | $0.04 | direct | [VERIFIED P2] |
| ElevenLabs Starter, credit reading | $6 per month for 30k credits; v3/v4/v2 cost 1 credit per character and Flash/Turbo 0.5 [P1]; about $0.20 per extra minute | v3 $0.20; Flash $0.10 | direct | [VERIFIED P1] |
| ElevenLabs Creator, credit reading | $22 per month for 121k credits (first month $11) | v3 $0.18; Flash $0.09 | direct | [VERIFIED P1] |
| ElevenLabs Pro, credit reading | $99 per month for 600k credits | v3 $0.165; Flash $0.083 | direct | [VERIFIED P1] |
| ElevenLabs Scale | $299 per month for 1.8M credits | v3 $0.166 | direct | [VERIFIED P1] |
| ElevenLabs Free | 10k credits; **Voice Library voices cannot be used through the API on Free** [P2]; no commercial Music licence | n/a for production | direct | [VERIFIED P1][P2] |
| ElevenLabs via Runway Dev | v3 and Multilingual v2: 1 credit per 50 characters ($0.20 per 1k). v4 Turbo: 3 credits per 1k ($0.03). v4: 5 credits per 1k ($0.05) from 2026-10-12. Runway credit = $0.01. | v3 $0.20; v4 $0.05 | aggregator | [VERIFIED P5] |
| OpenAI gpt-4o-mini-tts | $0.60 per 1M text tokens in; $12 per 1M audio tokens out | about $0.015 | direct | Token prices [VERIFIED P6]; per-minute figure [REPORTED P7] |
| OpenAI tts-1 / tts-1-hd | $15 / $30 per 1M characters | $0.015 / $0.03 | direct | [VERIFIED P6] |
| Gemini 3.8 Flash TTS | $0.50 per 1M text tokens in; $9 per 1M audio tokens out (25 tokens per second), until 2026-12-31. Then $1 in and $18 out. | $0.0135 now; $0.027 from 2027-01-01 | direct | [VERIFIED P3] |
| Gemini 3.8 Flash-Lite TTS | $6 per 1M audio tokens out ($12 from 2027) | $0.009; $0.018 from 2027 | direct | [VERIFIED P3] |
| Gemini TTS free tier | "Free of charge" for 3.8 Flash / Flash-Lite TTS. Free-tier data may be used to improve Google products [P3]. Rate limits not read. | $0 | direct | [VERIFIED P3] |
| Azure Neural TTS (S1) | $15 per 1M characters | $0.015 | direct | [VERIFIED P8, retail price API, effective 2024-02-01] |
| Azure Neural HD | $22 per 1M characters | $0.022 | direct | [VERIFIED P8, effective 2026-03-01] |
| Azure free tier F0 | 0.5M neural characters per month | about 500 free minutes per month | direct | [VERIFIED P8] |
| MiniMax speech-2.8-hd / turbo | $100 / $60 per 1M characters | $0.10 / $0.06 | direct | [VERIFIED P4] |
| Google Cloud TTS (Chirp 3 HD, Studio and others) | Repo claims $30 / $160 / $16 / $4 per 1M | not verified | direct | Page did not render [P26]; repo values unverified |
| Kokoro-82M (local) | Apache-2.0 weights, 82M parameters | electricity only, under $0.001 [ASSUMPTION] | local | [VERIFIED P20] |
| Piper (local, in repo) | Code is GPL-3.0 (piper1-gpl). Each voice model carries its own licence [P21]. | electricity only | local | [VERIFIED P21] |

Reading the table:
- Every non-ElevenLabs option costs under $0.03 per minute. The cheapest ElevenLabs v3 option costs $0.08-0.20.
- For a narrated channel, ElevenLabs is a **quality choice**, not a cost necessity. At 60 finished minutes per budget cycle, the gap between Creator and Gemini TTS is about $20.
- GoodSeed's narrator is a Voice Library voice (Jon), so it needs at least Starter for API access [P2].

### 3.2 Music

| Source | Unit price | Licence notes | Label / source |
|---|---|---|---|
| ElevenLabs Music (API rate card) | $0.15 per minute, plus $1.50 per finetune | "Commercial use licensing on Starter+ plans" [P2]. Uses about 900 credits per minute on subscription plans [P1]. | [VERIFIED P1][P2] |
| ElevenLabs Music via Runway | about 0.33 credits per second = $0.20 per minute | Runway terms | [VERIFIED P5] |
| Lyria 3.5 (Gemini API) | $0.08 per full song. **No free tier.** | Paid-tier data is not used to improve Google products [P3]. The owner's key is free tier, so billing must be enabled (this explains the 429 in GoodSeed). | [VERIFIED P3] |
| Lyria 3 Clip Preview (30 s) / Lyria 3 Pro Preview | $0.04 / $0.08 per song | Legacy preview | [VERIFIED P3] |
| MiniMax Music | $0.15 per track | **Closed to new users since 2026-08-20** | [VERIFIED P4] |
| Suno | No public self-serve API (partner programme only). Labels sued again on 2026-09-18. | Do not use `suno_music.py` for production | [REPORTED P23 S46] |
| ACE-Step 1.5 (local) | free (electricity) | MIT; authors claim commercial use is OK and training data was royalty-free | [REPORTED P23 S48] |
| YouTube Audio Library | free | Monetization allowed for YPP members. Downloaded tracks "won't be claimed". Some CC tracks need credit in the description. | [VERIFIED P12] |
| Pixabay Music (key configured) | free | Attribution optional; no standalone redistribution [P10]. **Some composers register tracks in Content ID, so claims happen.** The documented fix is to dispute with the Pixabay licence certificate. | [VERIFIED P10] / Content ID risk [REPORTED P14] |
| Stock subscription (for example Epidemic Sound) | Prices did not render [P22] | Cancelling ends access at the end of the period. Post-cancellation coverage not read. | Not verified; excluded from the model |

**Content ID matters most for Shorts.** YouTube blocks Shorts longer than one minute that carry an active Content ID claim [P13]. Prefer generated music (Lyria or ElevenLabs) or the YouTube Audio Library for Shorts. Use Pixabay music only with a stored licence certificate.

### 3.3 Sound effects

| Source | Unit price | Notes | Label |
|---|---|---|---|
| ElevenLabs SFX (subscription credits) | 200 credits per generation (auto length), or 40 credits per second with a set duration | On Creator about $0.036 per generation, or $0.0073 per second | [VERIFIED P1] |
| ElevenLabs SFX (API rate card) | $0.12 per minute | Royalty-free | [VERIFIED P2] |
| ElevenLabs Text to Sound v2 via Runway | 1 credit per second with a set duration ($0.01/s), or 2 credits without | | [VERIFIED P5] |
| Mirelo SFX 2.0 via Runway | 2 credits per second ($0.02/s) | | [VERIFIED P5] |
| Freesound | free | CC0 and CC BY are fine for monetized video (CC BY needs credit). **CC BY-NC is not allowed in monetized video.** Sampling+ is legacy. | [VERIFIED P11] |
| Pixabay SFX | free | Same licence as Pixabay music | [VERIFIED P10] |
| YouTube Audio Library SFX | free | Same as YouTube Audio Library music | [VERIFIED P12] |

### 3.4 Images (keyframes, stills, thumbnails)

| Model | Price per image | Access | Label |
|---|---|---|---|
| Nano Banana 2.1 (Gemini API) | about $0.0336 at 1K, $0.0504 at 2K, $0.113 at 4K (batch about half) | direct | [VERIFIED P3] |
| Nano Banana 2.1 via Runway | 4 / 6 / 12 credits ($0.04 / $0.06 / $0.12) | aggregator | [VERIFIED P5] |
| Seedream 5.5 via Runway | 2 credits ($0.02) at 1K-1.5K; 4 at 2K; plus 0.8 per reference image | aggregator | [VERIFIED P5] |
| gpt-image-2 (OpenAI) | $30 per 1M image output tokens. The repo's per-image map ($0.006 / $0.053 / $0.211 for low / medium / high at 1024²) matches the token rate [P23]. | direct | Token rate [VERIFIED P6]; per-image [REPORTED P23] |
| FLUX.2 klein 4B (local) | electricity only; about 13 GB VRAM; Apache-2.0 | local | [REPORTED P23 S31] |

### 3.5 Video (cost per generated second)

The teammate verified these on 2026-12-01 [P23]. I re-opened the MiniMax [P4], Runway [P5] and fal Wan 3.0 [P9] pages and found the same numbers.

| Model | Price per second | Access | Label |
|---|---|---|---|
| MiniMax H3 768p / 2K | $0.08 / $0.13 | direct | [VERIFIED P4] |
| MiniMax H3-Highspeed 768p / 480p | $0.06 / $0.04 | direct | [VERIFIED P4] |
| MiniMax H3-Lite 768p / 480p | $0.04 / $0.025 | direct | [VERIFIED P4] |
| H3 Max via Runway (768p) | 8 credits ($0.08) | aggregator | [VERIFIED P5] |
| Gemini Omni 1.2 Flash 720p / 1080p / 360p | about $0.07 / $0.104 / $0.023 | direct | [VERIFIED P3] |
| Gemini Omni 1.2 via Runway 720p | 7 credits ($0.07), plus 1 credit per reference image | aggregator | [VERIFIED P5] |
| Wan 3.0 on fal 480p / 720p / 1080p | $0.05 / $0.10 / $0.20. Input video is billed on top. 2-30 s. | aggregator | [VERIFIED P9] |
| Kling 4.0 via Runway 720p / 1080p | $0.157 / $0.235 list from 2026-12-01 (the 20% promotion ended 2026-11-30). Rounded up per generation. | aggregator | [VERIFIED P5] |
| Seedance 2.5 via Runway 480p / 720p / 1080p | $0.20 / $0.30 / $0.68, with an 80-credit minimum | aggregator | [VERIFIED P5] |
| Seedance 2.5 Flash via Runway 480p / 720p | $0.13 / $0.20 | aggregator | [VERIFIED P5] |
| Hailuo 2.3 (legacy) 768p 6 s | $0.28 per clip ($0.047/s) | direct | [VERIFIED P4] |
| Veo 3.1 / Fast / Lite (Vertex only; the Gemini API preview shut down 2026-10-22) | $0.40 / $0.10-0.12 / $0.05-0.08 | direct | [REPORTED P23 S11] |
| Sora | API shut down 2026-09-24 | n/a | [REPORTED P23 S36] |

### 3.6 Local GPU (RTX 4070 Ti SUPER 16 GB)

- Total graphics power is 285 W, and NVIDIA's required system power is 700 W [VERIFIED P19].
- I model the whole machine under generative load at **0.40 kW** [ASSUMPTION; range 0.33-0.50].
- Electricity is modelled at **$0.30 per kWh** [ASSUMPTION; the owner's tariff is unknown; range $0.15-0.45].
- Energy per generated video second = the compute ratio (GPU-seconds per output second) x 0.40 kW. The compute ratio is **unmeasured on this machine**. HunyuanVideo 1.5 reports about 75 s per video on an RTX 4090 [REPORTED P23 S28]. I assume **40 GPU-s per output second** for a 480-720p clip [ASSUMPTION; range 15-150; 14B models sit at the top].
- At the base case, electricity costs about **$0.24 per finished minute** with 3x waste. The range is $0.09-0.90. **This is a minor cost.** The real limits of local video are:
  - quality: the open-weight leaders sit far below the hosted H3 family [P23];
  - licence: MiniMax H3 and Pika H3 Flex weights exclude US, EU, UK and KR operators, and HunyuanVideo has reported territory exclusions [P23];
  - GPU capacity per budget cycle, which is shared with Remotion and Blender rendering.

### 3.7 Platform and fixed lines

| Line | Price | Included in production budget? | Label |
|---|---|---|---|
| Claude Code (owner's existing subscription) | owner's plan | **No.** Listed as a fixed line only. | n/a |
| Remotion licence | free for individuals and companies of up to 3 people | n/a ($0) | [REPORTED P23 S39] |
| ElevenLabs plan | $6 / $22 / $99 (section 6) | Yes | [VERIFIED P1] |
| Google Gemini API paid tier | pay-as-you-go, no fixed fee | Yes, usage only | [VERIFIED P3] |
| OpenAI API | pay-as-you-go | Yes, usage only | [VERIFIED P6] |
| Pixabay, Freesound, YouTube Audio Library | $0 | n/a | [VERIFIED P10-P12] |

---

## 4. Waste and retry multipliers

Multiplier = units generated and paid for, divided by units that appear in the final cut. It covers failed generations, rejected candidates, trimming (for example, a 5 s clip generated to use 3 s), and assets that are never used.

| Asset type | Base | Range (sensitivity) | Evidence and reasoning | Label |
|---|---|---|---|---|
| AI video clip seconds | **3.0x** | 2.0-5.0x | A vendor-documented animated episode kept 41 of 164 generations (25% keep rate, about 4x), and the vendor plans on about 3 generations per usable shot [P18]. Billing rounds up per clip, and clips are trimmed. Locked keyframes (image-to-video from approved stills) should beat text-to-video. | [REPORTED P18] + [ASSUMPTION] |
| Keyframe / still images | **3 candidates per used still** | 2-6 | Image candidates are cheap. Character consistency forces rejections. Reference-conditioned editing lowers the count. | [ASSUMPTION] |
| Narration (steady state) | **2.0x** | 1.3-3.0x | GoodSeed first episode: 6.5x including voice casting. After casting, only line retakes and script edits remain. Casting is a one-time channel cost of about 135 s of candidates. | GoodSeed measured, then [ASSUMPTION] |
| Music | **2.0x** | 1.5-4.0x | GoodSeed generated 84 s for about 55 s used (1.5x), with 2 spare cues. Mood misses are common [ASSUMPTION]. Lyria bills per song, so the multiplier counts songs. | GoodSeed measured, then [ASSUMPTION] |
| SFX | **2.0x** | 1.2-3.0x | GoodSeed was about 1.2x, but it used few SFX. Horror needs more variants. | GoodSeed measured, then [ASSUMPTION] |
| Thumbnail images | **6 candidates per used thumbnail** | 3-10 | Thumbnail A/B testing wants 2-3 finalists | [ASSUMPTION] |
| Code-driven renders | not a cash cost | n/a | Re-render loops cost GPU and review gates, not USD. GoodSeed needed at least 4 fix renders. | GoodSeed measured |

---
## 5. Bills of materials per format and approach

### 5.1 Shared audio line (per finished minute, waste included)

| Component | Quantity per finished minute | EL-only (conservative, Creator credit reading) | Recommended stack | API rate card reading |
|---|---|---|---|---|
| Narration | 1,000 characters x 2.0 waste | EL v3: 2,000 credits = $0.36 | EL v3: $0.36 | $0.16 |
| Music | 0.8 min of bed x 2.0 waste | EL Music: 1,440 credits = $0.26 | Lyria 3.5: 1 song per 2 finished minutes x 2.0 = $0.08 | EL Music: $0.24 |
| SFX | 8 effects of about 3 s x 2.0 waste | EL SFX, duration set: 1,920 credits = $0.35 | 3 generated hero effects ($0.13); the rest from Freesound CC0 / YouTube Audio Library ($0) | $0.10 |
| **Audio per finished minute** | | **about $1.00** | **about $0.60** | **about $0.50** |

The section 1 tables use the conservative **$1.00** line. The budget scenarios in section 7 use the **recommended $0.60** line. All quantities are [ASSUMPTION]. Unit prices are from section 3.

### 5.2 Shot assumptions

| Format | Runtime | Shots | Average shot | Label |
|---|---|---|---|---|
| Short | 60 s | 15 | 4 s | [ASSUMPTION]; GoodSeed had about 15 shots plus sub-shots |
| 5-min | 300 s | 60 | 5 s | [ASSUMPTION] |
| 10-min | 600 s | 110 | 5.5 s | [ASSUMPTION] |

### 5.3 Approaches

**A1, fully generated.** Every second of runtime is an AI clip.
- Each shot starts from an approved keyframe still: 3 candidates at Nano Banana 2.1 2K, $0.0504 each.
- The still is animated by image-to-video at 3.0x waste.
- Thumbnail: 6 Nano Banana candidates, $0.30.

**A2, hybrid.** Every shot is an AI still (3 candidates) animated with 2.5D parallax, camera moves and particles in Remotion.
- Depth maps come from a local model at $0 [ASSUMPTION].
- **10%** of runtime is hero AI clips on H3 768p at 3.0x. **A2-lite** uses 5%.
- Thumbnail $0.30.

**A3, code-driven** (GoodSeed). The world is procedural Three.js inside Remotion. Characters are flat ink cards or SVG rigs. Transitions are compositor effects.
- About $0.10 per minute covers occasional generated textures or props.
- **A3+accents** adds 2 hero AI clips per long-form episode: 12 s used in a 5-min episode, 20 s in a 10-min, on H3 768p at 3.0x.
- Thumbnail from a rendered frame plus Remotion text: $0.

**A4, local open-weight.** Keyframes come from local FLUX.2 klein ($0). Clips are generated locally (LTX-2.x, HunyuanVideo 1.5 or Wan 2.2) at 3.0x waste and the section 3.6 energy assumptions.
- Thumbnail from local images: $0.
- **Licence gate:** H3-family weights are not licensed for US, EU, UK and KR operators [P23].

### 5.4 Cost per format (base case, conservative audio of $1.00 per minute)

| Approach | 60 s Short | 5-min | 10-min | Per finished minute | Visual share of cost |
|---|---|---|---|---|---|
| A1, H3 768p ($0.08/s) | $17.97 | $86.37 | $170.93 | $17.1-18.0 | 93-95% |
| A1, H3-Lite 768p ($0.04/s) | $10.77 | about $50 | $98.93 | about $9.9-10.8 | about 90% |
| A1, Gemini Omni 1.2 720p ($0.07/s) | $16.17 | about $77 | $152.93 | about $15.3-16.2 | about 93% |
| A1, Wan 3.0 720p on fal ($0.10/s) | $21.57 | about $104 | $206.93 | about $20.7-21.6 | about 95% |
| A1, Kling 4.0 1080p via Runway ($0.235/s) | $45.87 | about $225 | $449.93 | about $45 | about 98% |
| A1, Seedance 2.5 720p via Runway ($0.30/s) | $57.57 | about $284 | $566.93 | about $57 | about 98% |
| **A2 hybrid, 10% hero on H3** | **$5.01** | **$21.57** | **$41.33** | **$4.1-5.0** | about 75% |
| A2-lite hybrid, 5% hero on H3 | $4.29 | $17.97 | $34.13 | $3.4-4.3 | about 70% |
| **A3 code-driven** | **$1.10** | **$5.50** | **$11.00** | **$1.10** | under 10% |
| A3+accents (2 hero clips per long-form) | $1.10 | $8.38 | $15.80 | $1.6-1.7 | about 35-40% |
| **A4 local open-weight** | **$1.24** | **$6.20** | **$12.40** | **$1.24** (range $1.09-1.90) | under 20% |

How the A2 10-minute row is built:
- 110 stills x 3 candidates x $0.0504 = $16.63.
- 60 s of hero clips x 3.0 x $0.08 = $14.40.
- Audio $10.00 plus thumbnail $0.30.
- Total $41.33.

With the recommended $0.60 audio line, subtract $0.40 per finished minute from every row. The A1 and A2 Short rows include a $0.30 cover-candidate set. Drop it if the Short uses a frame.

**One thumbnail on its own:**

| Method | Cost |
|---|---|
| Rendered frame plus code text | $0 |
| 6 Nano Banana 2.1 2K candidates | $0.30 |
| 3 gpt-image-2 high candidates | about $0.63 |
| Local FLUX.2 klein | about $0 |

Shorts: YouTube picks a frame for Shorts covers, so the model uses $0 for Short thumbnails [ASSUMPTION].

**One narrated minute on its own** (section 3.1 x 2.0 waste):

| Provider | Cost per narrated minute |
|---|---|
| ElevenLabs v3, API rate | $0.16 |
| ElevenLabs v3, Starter / Creator / Pro credit rate | $0.40 / $0.36 / $0.33 |
| ElevenLabs Flash, credit rate | $0.18 |
| OpenAI gpt-4o-mini-tts | $0.03 |
| Gemini 3.8 Flash TTS | $0.027 now; $0.054 from 2027 |
| Azure Neural | $0.03 (inside the free 0.5M characters: $0) |
| Kokoro or Piper (local) | about $0 |

### 5.5 Effort per unit (generations and review gates, no time estimates)

| Approach | Short: paid generations to review | 10-min: paid generations to review | Approval gates per episode | Notes |
|---|---|---|---|---|
| A1 | about 45 stills + 45 clips | about 330 stills + 330 clips | 7 stage gates plus per-shot clip approval | Highest review load; continuity breaks multiply retries |
| A2 | about 45 stills + about 6 hero clips | about 330 stills + about 36 hero clips | 7 stage gates plus still approval plus hero-clip approval | Stills are fast to judge side by side (the Backlot board) |
| A3 | near 0 visual generations; about 24 audio takes | about 0-10 images; about 200 audio takes and re-renders | 7 stage gates plus render-review loops (GoodSeed: 9 asset, 5 edit and 3 compose revisions, at least 4 fix renders on episode 1) | Authoring consumes Claude Code usage (outside the budget). New sets and rigs are reusable across a channel. |
| A4 | same counts as A1 | same counts as A1 | same as A1, plus a local benchmark gate | Costs GPU capacity per budget cycle rather than USD |

Audio takes per 10-min episode: about 110 narration lines, 10-16 music cues and 80-160 SFX at 2.0x.

---
## 6. Subscriptions vs pay-as-you-go

### 6.1 ElevenLabs (the only subscription that matters)

Facts [VERIFIED P1][P2]:
- Plans: Starter $6 for 30k credits, Creator $22 for 121k, Pro $99 for 600k, Scale $299 for 1.8M.
- Self-serve plans can buy pay-as-you-go credits "at your plan's rate". They expire 12 months after purchase.
- The main page's "extra minute" figures are about $0.20 (Starter), $0.18 (Creator) and $0.17 (Pro and above).
- On upgrade, unused credits roll into the new plan. On cancel, the account returns to Free and unused paid credits expire.
- Free cannot use Voice Library voices through the API, and Music is commercial only on Starter and above.

Credits needed per budget cycle are roughly 2,000 per finished narrated minute (v3, 2.0x waste). Add 1,440 per minute if music is ElevenLabs, and about 540-1,920 per minute for SFX.

| Monthly credit need | Cheapest option (credit reading) | Total cost |
|---|---|---|
| up to 30k | Starter | $6 |
| 30k-110k | Starter plus PAYG at about $0.20 per 1k | $6-22 |
| 110k-544k | Creator plus PAYG at about $0.18 per 1k | $22-99 |
| above 544k | Pro | $99 or more |

Crossovers [ASSUMPTION: PAYG top-ups convert at the "extra minute" rates on P1]:
- Starter plus PAYG equals Creator at 110k credits: $6 + 80k x $0.20 per 1k = $22.
- Creator plus PAYG equals Pro at about 544k credits.

Recommendation:
- **Keep Creator** (which the owner already has) whenever the credit need is above about 110k: three channels, or one channel with ElevenLabs Music.
- **Drop to Starter plus PAYG** when only GoodSeed narration runs on ElevenLabs. In the 1-channel $100 scenario this saves about $9 per cycle.
- **Do not buy Pro.** No scenario here reaches 544k credits.
- Under the API rate card reading ($0.08 per 1k), all crossovers move up by a factor of about 2.3, and Creator stays sufficient.

### 6.2 Other providers

| Provider | Subscription? | Recommendation |
|---|---|---|
| Google Gemini API | No (pay-as-you-go) | **Enable billing with a hard cap.** Needed for Lyria 3.5 ($0.08 per song) and Omni 1.2 clips. Gemini TTS stays free or cheap. |
| MiniMax direct | Pay-as-you-go | Cheapest good image-to-video at H3 768p $0.08/s. One extra account and key [ASSUMPTION: no minimum top-up checked]. |
| Runway Dev | Prepaid credits at $0.01 each | One wallet for Kling 4.0, Seedance 2.5, H3 Max and Omni. Use only for hero shots that need those models. |
| fal | Pay-as-you-go | Wan 3.0, H3 Max. Its OpenAPI schemas are already in the repo. |
| OpenAI | Pay-as-you-go (key configured) | gpt-image-2 for hero stills only; Nano Banana 2.1 is cheaper per image |
| Stock music subscription | Monthly | **Not recommended.** Lyria at $0.08 per song plus the YouTube Audio Library cover the need. Stock prices could not be verified [P22]. |
| Video-generator consumer plans (Kling, Runway web) | Monthly | Not modelled. The API pay-as-you-go prices above already beat paying a monthly fee for a few hero clips [HYPOTHESIS]. |

---

## 7. Budget scenarios (per budget cycle = one month)

### 7.1 Unit costs used

These use the recommended audio line of $0.60 per minute and $0.30 designed thumbnails on long-form.

| Unit | Approach | Cost |
|---|---|---|
| GoodSeed Short | A3 | $0.70 |
| GoodSeed 5-min | A3+accents (12 s hero) | $6.68 |
| GoodSeed 10-min | A3+accents (20 s hero) | $12.10 |
| Horror / science Short (original) | A2-lite (5% hero) | $3.59 |
| Horror / science 5-min | A2-lite | $15.97 |
| Horror / science 10-min | A2-lite | $30.13 |
| Repurposed Short (cut from long-form assets: new 60 s VO, reframe, about 3 new stills) | n/a | $0.80 [ASSUMPTION] |

The ElevenLabs plan fee absorbs narration credits up to its allowance (2,000 credits per finished minute). Overage is billed at the plan's PAYG rate. All other costs are pay-as-you-go.

### 7.2 One channel (GoodSeed only, the committed case)

| Budget | Slate per budget cycle | ElevenLabs | Production spend | Experiments reserve | Contingency / unallocated |
|---|---|---|---|---|---|
| $100 | 12 Shorts, 2 x 5-min, 1 x 10-min (32 finished minutes) | Starter + PAYG ($6 + $6.80) | **$35** | $25 (hybrid-look pilot for the provisional channels; local TTS/music benchmark) | $40 |
| $200 | 16 Shorts + 4 repurposed, 4 x 5-min, 2 x 10-min (60 min) | Creator $22 (120k of 121k credits) | **$66** | $60 (2 A2-lite 5-min pilots for channel 2 = $32; A/B thumbnail tests; golden-shot regression set) | $74 |
| $300 | 20 Shorts + 8 repurposed, 4 x 5-min, 4 x 10-min (88 min) | Creator + $10 PAYG | **$96** | $90 (pilot both provisional channels at 2 long-form each) | $114 |

Reading:
- For one code-driven channel, **money is not the binding constraint**.
- If spent fully on A3 output, the money alone would fund much more. After the plan fee and a 20% holdback, $200 buys about 11 ten-minute episodes or about 190 Shorts.
- The binding constraints are:
  - operator approval gates: 7 stage gates per episode, plus candidate reviews;
  - Claude Code usage for authoring, which sits outside the budget;
  - YouTube's "inauthentic content" risk from templated, mass-produced output [P24].
- Do not raise volume just because budget remains. Spend the surplus on hero accents (AI share 10% instead of about 3% raises a 10-min episode by about $10) and on channel-2 pilots.

### 7.3 Three channels (GoodSeed plus two provisional)

| Budget | GoodSeed (A3) | Horror (A2-lite) | Science / history (A2-lite) | Totals | ElevenLabs | Production | Holdback (experiments + contingency) |
|---|---|---|---|---|---|---|---|
| $100 | 8 Shorts, 1 x 5-min | 2 Shorts + 2 repurposed, 1 x 5-min | 2 Shorts + 2 repurposed, 1 x 5-min | 16 Shorts, 3 x 5-min (31 min) | Creator $22 | **$73** | $27 (27%): $15 experiments, $12 contingency |
| $200 | 12 Shorts, 2 x 5-min, 1 x 10-min | 4 Shorts + 4 repurposed, 1 x 5-min, 1 x 10-min | 4 Shorts + 4 repurposed, 1 x 5-min, 1 x 10-min | 28 Shorts, 4 x 5-min, 3 x 10-min (78 min) | Creator + $6 PAYG | **$161** | $39 (19%): $20 / $19 |
| $300 | 12 Shorts, 2 x 5-min, 2 x 10-min | 5 Shorts + 6 repurposed, 1 x 5-min, 2 x 10-min | 5 Shorts + 6 repurposed, 1 x 5-min, 2 x 10-min | 34 Shorts, 4 x 5-min, 6 x 10-min (114 min) | Creator + $19 PAYG | **$244** | $56 (19%): $30 / $26 |

Checks:
- The same $300 slate on ElevenLabs Pro costs **$302**: over budget, and $58 worse than Creator plus PAYG. This confirms Pro is not worth it here.
- Moving the provisional channels' narration to Gemini 3.8 Flash TTS saves about $0.33 per narrated minute. In the $300 scenario that is about $25.
- Every scenario meets YouTube's activity rule of 2 long-form or 5 Shorts per 90 days per channel [P24].
- **A1 (fully generated) fits nowhere at volume.** One A1 10-min episode on H3 costs about $171. That is 57% of the $300 budget.

---

## 8. Breakeven against YouTube RPM

**Precondition:** there is no ad revenue before YPP. From 2027-02-01, new applicants need **1,000 subscribers plus 8,000 qualified watch hours in 365 days, or 1,000 subscribers plus 20M qualified Shorts views in 90 days**. The Shorts Creator Pool pays only above 10M qualified Shorts views per 90 days [VERIFIED via P24, YouTube Help 72851 / 12843009]. Every budget cycle before YPP is an investment with $0 return.

To put the threshold in views: 8,000 hours is 480,000 minutes. At an assumed average view duration of 3.5 min [ASSUMPTION], that is about 137k long-form views in 365 days, per channel.

REPORTED RPM benchmarks:
- **AIR Media-Tech** [P15]: 300 channels, 3,595 monetized channel-months from 2025-05 to 2026-05, YouTube Studio data, medians with P25-P75, page updated 2026-07-01, geography not stated.

  | Niche | Median RPM | P25-P75 |
  |---|---|---|
  | Education & Science | $10.22 | $2.31-19.50 |
  | Entertainment | $2.43 | $0.88-5.02 |
  | Kids & Teens | $0.33 | $0.16-0.88 |
  | All niches | about $2.30 | n/a |
  | Shorts | $0.02-1.48 by niche | n/a |

- **vidIQ** [P16] (2026-04-20): Entertainment and Vlogs CPM $2-8; Education and Career CPM $8-20; RPM generally runs 30-50% below CPM.
- **OutlierKit** [P17] notes that no tool measures another channel's RPM.
- No source gave figures for horror storytelling, history, or religious content [REPORTED absence].

Monthly views needed to cover the budget (views = spend / RPM x 1,000):

| RPM [REPORTED] | Applies to [ASSUMPTION] | $100 | $200 | $300 |
|---|---|---|---|---|
| $0.33 (kids median) | GoodSeed, if "made for kids" | 303k | 606k | 909k |
| $0.88 (entertainment P25) | horror, pessimistic | 114k | 227k | 341k |
| $2.43 (entertainment median) | horror / GoodSeed general audience | 41k | 82k | 123k |
| $5.02 (entertainment P75) | horror, optimistic | 20k | 40k | 60k |
| $2.31 (education P25) | science / history, pessimistic | 43k | 87k | 130k |
| $10.22 (education median) | science / history | 9.8k | 19.6k | 29.4k |
| Shorts $0.02-1.48 | any channel | 68k-5.0M | 135k-10M | 203k-15M |

Implications [HYPOTHESIS]:
- Long-form carries revenue, and Shorts carry discovery.
- The science/history channel has the best RPM-to-cost ratio, because A2-lite long-form costs about $3 per minute against a REPORTED median RPM of $10.22.
- GoodSeed must decide its audience setting deliberately. A "made for kids" setting caps personalised ads, and the REPORTED kids median is $0.33 [P15].

---

## 9. Sensitivity

### 9.1 10-minute episode cost

Inputs:
- Hybrid base: 110 stills x 3 candidates, audio $1.00 per minute, thumbnail $0.30.
- Stills shrink in proportion to (1 - AI share). At 100% AI share they are kept as keyframes.
- Columns: clip price ($/s) x waste multiplier.

| AI share of runtime | $0.04 x1.5 | $0.04 x3 | $0.04 x5 | $0.08 x1.5 | $0.08 x3 | $0.08 x5 | $0.235 x1.5 | $0.235 x3 | $0.235 x5 | $0.30 x1.5 | $0.30 x3 | $0.30 x5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0% (stills only) | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 |
| 5% | 28 | 30 | 32 | 30 | 33 | 38 | 37 | 47 | 61 | 40 | 53 | 71 |
| 10% | 29 | 32 | 37 | 32 | 40 | 49 | 46 | 68 | 96 | 52 | 79 | 115 |
| 25% | 32 | 41 | 53 | 41 | 59 | 83 | 76 | 129 | 199 | 90 | 158 | 248 |
| 50% | 37 | 55 | 79 | 55 | 91 | 139 | 124 | 230 | 371 | 154 | 289 | 469 |
| 100% (A1) | 63 | 99 | 147 | 99 | 171 | 267 | 238 | 450 | 732 | 297 | 567 | 927 |

Price columns map to models: $0.04 = H3-Lite 768p, $0.08 = H3 768p, $0.235 = Kling 4.0 1080p, $0.30 = Seedance 2.5 720p. All values in USD.

### 9.2 Scenario-level sensitivity (three channels, $200)

| Change | Production spend | Verdict |
|---|---|---|
| Base | $161 | fits |
| Horror and science long-form raise AI share from 5% to 25% (H3, 3x) | about $235 | over budget |
| Same at 25%, on Kling 4.0 1080p | about $444 | far over |
| Waste 5x instead of 3x on hero clips (5% share) | about $187 | fits |
| ElevenLabs API rate card reading instead of credit reading | about $155 | fits |
| All audio ElevenLabs (the $1.00 line) instead of the recommended stack | about $192 | fits, with no reserve |
| Electricity $0.45 per kWh and compute ratio 150 (local A4 on 20% of runtime) | under $2 extra | negligible |

---

## 10. Repo pricing vs official prices (discrepancies)

Video and image discrepancies are documented in teammate doc 04, section 5 [P23]. The main ones:
- `minimax_video.py` uses the 2K rate ($0.13) for 768p, which is $0.08.
- Kling official is underestimated 2-3x.
- The Veo estimator is variant-blind, and the Veo preview on the Gemini API is retired.
- `sora_video.py` points to a dead API.
- The Gemini Omni 1.1 rate is about 46% high after 2026-12-03.
- Runway and Seedance estimates are resolution-blind.

Audio discrepancies verified in this document:

| Repo location | Repo value | Official (2026-12-01) | Verdict |
|---|---|---|---|
| `tools/audio/elevenlabs_tts.py` `estimate_cost` | $0.0003 per character ($0.30 per 1k), any model; v4 raises `PriceQuoteRequired` | API rate card: v3/v4/v2 $0.08 per 1k, Flash/Turbo/v4 Turbo $0.04 [P2]. Credit reading: Creator about $0.18 per 1k [P1]. | Overestimates 1.7-7.5x. v4 is priceable. Model-blind. |
| `tools/audio/azure_tts.py` `COST_PER_CHAR` | $16 per 1M | S1 Neural $15 per 1M; Neural HD $22 per 1M; F0 0.5M free per month [P8] | About 7% high for Neural. Ignores HD and the free tier. |
| `tools/audio/openai_tts.py` | $15 per 1M characters for every model | tts-1 $15 per 1M characters (matches). The default model `gpt-4o-mini-tts` is token-billed: $0.60 in, $12 out per 1M [P6], about $0.015 per minute [P7]. | Approximately right by coincidence. tts-1-hd ($30) not modelled. |
| `tools/audio/gemini_tts.py` | raises `PriceQuoteRequired` | 3.8 Flash TTS $9 per 1M audio tokens (25 per second) until 2026-12-31, then $18; Flash-Lite $6, then $12; free tier exists [P3] | Priceable now; add the 2027 step-up |
| `tools/audio/google_music.py` | Lyria 3.5 raises `PriceQuoteRequired`; others $0.08 | Lyria 3.5 $0.08 per song; Lyria 3 Clip $0.04; no free tier [P3] | Lyria 3.5 is priceable. Clip is overestimated 2x. |
| `tools/audio/music_gen.py` (ElevenLabs music) | about $0.10 per minute [P23] | $0.15 per minute [P2] | Underestimates by 33% |
| `tools/audio/fal_elevenlabs_music.py` | $0.80 per output minute, rounded up | Direct is $0.15 per minute [P2]; the fal page was not re-read | Unverified. If correct, fal costs 5x direct, so prefer direct. |
| `tools/audio/elevenlabs_soundtrack.py`, SFX scripts | `cost_usd=None` / not logged | SFX: 200 credits per generation or 40 credits per second; $0.12 per minute on the API rate card [P1][P2] | Priceable. Wire it. |
| `tools/audio/suno_music.py` | $0.05 per generation | No public API [P23] | Remove from production routing |
| `tools/audio/google_tts.py` | $30 / $160 / $16 / $4 per 1M | Page did not render [P26] | Unverified |
| `tools/cost_tracker.py` | "enforces spending controls" (docs) | Not instantiated at runtime [P25]; GoodSeed logged $0.43 against an estimated $0.65-1.25 marginal spend plus the plan fee | Wire before scaling to three channels |
| `elevenlabs_tts.py` / registry | ElevenLabs treated as pay-per-character | The subscription is the real cost unit. Credits per call can be read from the `character-cost` response header (already printed by `gen_sfx2.py`). | Record credits, not only USD |

---

## 11. Open questions

1. **ElevenLabs effective rate.** Does the API draw $0.08 per 1k characters from a dollar allowance (Creator = 275k v3 characters) or 1 credit per character from 121k credits? The two official pages disagree [P1][P2]. Fix: read `character-cost` and the usage page after one known-length call. This swings audio cost by a factor of about 2.3.
2. **Electricity tariff and measured local throughput.** Needed for A4: energy per accepted generated second for LTX-2.5, HunyuanVideo 1.5 and SeedVR2 on this GPU. Fix: one benchmark run at the pilot gate.
3. **Operating jurisdiction.** It decides whether H3-family or Hunyuan local weights are usable at all [P23].
4. **GoodSeed audience setting.** "Made for kids" or general audience changes the RPM by up to 7x [P15].
5. **Real keep rates per provider.** The 3x video waste rests on one vendor-published production [P18]. Log generations and keeps per shot (requires wiring CostTracker) for the first 3 episodes per channel.
6. **Content ID exposure of Pixabay music.** Confirm on Pixabay's own help pages, which were not read.
7. **Stock-library pricing** (Epidemic Sound and others). It did not render, so it is excluded from the model.
8. **Google Cloud TTS prices.** They did not render, so the repo values stay unverified.

---
## Sources

All sources were accessed 2026-12-01. "Date seen" equals the access date unless the page shows its own date. "n/s" means the page shows no date.

Pricing and licence pages:
- **P1.** ElevenLabs, Pricing. https://elevenlabs.io/pricing. n/s. Plans, credits, extra-minute prices, 1 credit per character (0.5 for Flash/Turbo), about 900 credits per Music minute, SFX at 200 credits per generation or 40 per second. Black Friday annual offers shown.
- **P2.** ElevenLabs, ElevenAPI pricing. https://elevenlabs.io/pricing/api. n/s. USD per 1k characters by model, Music $0.15 per minute, SFX $0.12 per minute, PAYG credit and Free-plan Voice Library notes.
- **P3.** Google AI Studio, Gemini API Pricing. https://aistudio.google.com/docs/pricing (redirect from https://ai.google.dev/gemini-api/docs/pricing; raw page also fetched with curl). n/s. Gemini TTS, Lyria, Nano Banana, Omni.
- **P4.** MiniMax, Pricing Overview. https://platform.minimax.io/docs/guides/pricing. n/s. H3, Hailuo 2.3, speech-2.8, Music (closed to new users 2026-08-20).
- **P5.** Runway Dev, API Pricing & Costs. https://docs.dev.runwayml.com/guides/pricing/. n/s. $0.01 per credit; Kling 4.0 promotion ended 2026-11-30.
- **P6.** OpenAI, API Pricing. https://developers.openai.com/api/docs/pricing (redirect from platform.openai.com/docs/pricing). n/s.
- **P7.** OpenAI Developer Community, "New TTS API pricing and gotchas". https://community.openai.com/t/new-tts-api-pricing-and-gotchas/1150616. REPORTED (search snippet): about $0.015 per minute for gpt-4o-mini-tts.
- **P8.** Microsoft, Azure Retail Prices API, Azure Speech, eastus. https://prices.azure.com/api/retail/prices. Effective dates are in the records. The F0 free tier is from https://azure.microsoft.com/en-us/pricing/details/speech/ (dollar amounts did not render there).
- **P9.** fal, Wan 3.0 reference-to-video (llms.txt). https://fal.ai/models/alibaba/wan-3.0/reference-to-video/llms.txt. n/s.
- **P10.** Pixabay, Content License Summary. https://pixabay.com/service/license-summary/. n/s.
- **P11.** Freesound, FAQ (licences). https://freesound.org/help/faq/. n/s.
- **P12.** YouTube Help, Audio Library use. https://support.google.com/youtube/answer/3376882. n/s.
- **P13.** YouTube Help, Learn about Content ID claims. https://support.google.com/youtube/answer/6013276. n/s (search snippet).
- **P14.** Foxi Music blog, "Need background music that won't trigger Content ID: 2026". https://www.foximusic.com/blog/need-background-music-that-wont-trigger-content-id/. 2026. REPORTED (search snippet; the publisher is a competitor of Pixabay).

RPM and generation-rate sources:
- **P15.** AIR Media-Tech, "Which YouTube niche makes the most money in 2026". https://air.io/en/air-data-findings/which-youtube-niche-makes-the-most-money-in-2026-ranked-by-real-rpm-and-cpm. Updated 2026-07-01. REPORTED.
- **P16.** vidIQ, "Highest-paying YouTube niches in 2026". https://www.vidiq.com/blog/post/most-profitable-youtube-niches. 2026-04-20, reviewed 2026-05-29. REPORTED.
- **P17.** OutlierKit, "YouTube RPM benchmarks by niche". https://outlierkit.com/resources/youtube-rpm-benchmarks/. 2026-08-19, re-checked 2026-09-28. REPORTED.
- **P18.** invideo, FAQ "How many AI video generations do you need per usable shot" and related FAQ pages. https://invideo.io/faq/how-many-ai-video-generations-do-you-need-per-usable/. n/s. REPORTED (search snippets; vendor source, single production: 41 of 164 clips kept).

Hardware and local model sources:
- **P19.** NVIDIA, GeForce RTX 4070 family specifications. https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-family/. n/s.
- **P20.** hexgrad, Kokoro-82M model card. https://huggingface.co/hexgrad/Kokoro-82M. n/s.
- **P21.** OHF-Voice, piper1-gpl repository. https://github.com/OHF-Voice/piper1-gpl. n/s.

Pages that did not render prices:
- **P22.** Epidemic Sound, Pricing. https://www.epidemicsound.com/pricing/. n/s. Prices did not render.
- **P26.** Google Cloud, Text-to-Speech pricing. https://cloud.google.com/text-to-speech/pricing. Did not render.

Internal sources:
- **P23.** Teammate doc `research/04-ai-animation-technology-review.md` (prices checked 2026-12-01). Its sources S1, S11, S13-S19, S23, S28, S31, S36, S39, S46 and S48 are cited through it.
- **P24.** Teammate doc `research/03-youtube-requirements-and-compliance.md`: YPP 2027-02-01 thresholds via YouTube Help https://support.google.com/youtube/answer/72851 and https://support.google.com/youtube/answer/12843009, plus the inauthentic-content policy and the activity rule.
- **P25.** Teammate doc `research/06-openmontage-capability-audit.md`: CostTracker not wired; GoodSeed events show $0.43.
- **Repo files read:**
  - `tools/provider_pricing.py`, `tools/cost_tracker.py`, `schemas/artifacts/cost_log.schema.json`, `tools/provider_contracts/*.json`;
  - `estimate_cost()` in `tools/audio/*`, `tools/video/*` and `tools/graphics/*`;
  - `projects/the-road-home/{decision_log.json, checkpoint_proposal.json, events.jsonl, gen_vo.py, gen_music_el.py, gen_sfx2.py}`;
  - asset durations measured with ffprobe.
