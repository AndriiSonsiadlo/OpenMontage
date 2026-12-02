# 04 - AI Animation Technology Review

Research date: 2026-12-01. Every "accessed" date is 2026-12-01 unless a row says otherwise.
Scope: technology for three faceless animated channels (horror/mystery cinematic stories, Christian/biblical cartoon storytelling, science/history/"what if" documentaries). Shorts plus 5-10 minute long-form. Total budget USD 100-300/month. Production system: OpenMontage. Local GPU: RTX 4070 Ti SUPER 16 GB under WSL2.

Labels:
- [VERIFIED]: read on an official or primary page (vendor pricing or docs page, model card, or the leaderboard itself) on the access date.
- [REPORTED]: a secondary or third-party source that I could not confirm on a primary page.
- [ASSUMPTION]: a planning assumption.
- [HYPOTHESIS]: an untested expectation that a pilot should check.

[Sn] refers to the numbered Sources section at the end. Prices are USD list prices on the access date and exclude tax. Promotional prices are marked.

Method note: Some primary pages (Kling developer pricing, BytePlus ModelArk pricing, Vidu platform pricing) render only through JavaScript and returned no readable content. For those vendors I used an aggregator that resells the model, or I mark the figure [REPORTED]. Wherever possible, Runway Dev's per-credit table [S13] and fal's per-endpoint pages [S14-S18] are used as primary evidence of what a given access path costs. They are primary for that path, not for the model maker's own direct API.

---

## 1. What changed since the repo's assumptions (read this first)

1. **Sora is gone.** OpenAI discontinued the Sora app on 2026-04-26 and the Sora API on 2026-09-24 [S36, REPORTED via OpenAI help page snippet]. `tools/video/sora_video.py` is dead code for production.
2. **Veo on the Gemini API is gone.** Google's AI Studio video docs say the Veo 3.1 preview models "shut down" on 2026-10-22, and they point to Gemini Omni Flash, or to Veo GA on the Gemini Enterprise Agent Platform (formerly Vertex AI) [S10, VERIFIED]. Veo 3.1, Fast, and Lite remain priced on Vertex [S11, VERIFIED].
   - `tools/video/veo_video.py` already refuses non-Vertex calls with an explicit retirement error, so it does **not** call the retired endpoint. The unreachable `veo-3.1-generate-preview` mapping is still in the file.
   - `estimate_cost()` still returns $0.40/s for the "google" backend regardless of variant or audio.
3. **Gemini Omni Flash replaces Veo in Google's developer API.**
   - Gemini Omni 1.2 Flash costs about $0.07/s at 720p, about $0.104/s at 1080p (upsampled), and about $0.023/s at 360p.
   - Omni 1.1 requests are auto-routed to 1.2 rates from 2026-12-03 [S9, VERIFIED].
   - There is **no free tier** for Omni, Nano Banana image models, or Lyria [S9, VERIFIED]. That explains the "Lyria had zero quota" observation: a paid billing account is required.
4. **New open-weight video tier.** Three open-weight models rank in the top 17 of the Artificial Analysis text-to-video board [S1][S3]: MiniMax H3 (33B, July 2026), Hyperflow H3, and Pika H3 Flex.
   - Their licence (MiniMax H3 Community License) **excludes the EU, UK, South Korea and USA from the territorial grant**. It requires separate authorization above US$20M revenue [S21 REPORTED; S20 VERIFIED that an application form is required for USA/EU/UK/KR users].
   - HunyuanVideo's Tencent licence has historically excluded the EU, UK and South Korea [S29, REPORTED for v1.5].
   - **Where the studio legally operates is therefore a gating question for local use of these weights (open question Q1).**
5. **New price floor for good video.** MiniMax H3 768p direct costs $0.08/s, H3-Highspeed $0.06/s and H3-Lite $0.04/s [S19, VERIFIED]. fal's H3 Max costs $0.05/s at 480p and $0.08/s at 768p [S17, VERIFIED]. Wan 3.0 on fal costs $0.05-0.20/s [S16]. Vidu Q4 reference-to-video costs $0.045-0.12/s after its promotion [S18].
6. **Wan 3.0 is not open weights.** The newest open Wan checkpoints on Hugging Face are Wan2.2 (2025) plus Wan2.2-Animate-2-14B (2026-08) [S27, VERIFIED].
7. **Licensing traps for monetized channels:**
   - FLUX.2 klein 9B and FLUX.1 [dev] are non-commercial [S33 REPORTED for 9B].
   - FLUX.2 klein 4B is Apache 2.0 [S31, VERIFIED], Qwen-Image-Edit-2509 is Apache 2.0 [S34, VERIFIED], and Wan2.2 is Apache 2.0 [S26, VERIFIED].
   - LTX-2.x is free for commercial use under US$10M revenue [S24, VERIFIED].
   - FLUX 3 Image Klein: VentureBeat reports free commercial use under US$5M revenue, while BFL's page says a commercial licence is needed for products [S33, conflicting].
   - The teammate note that InstantID/insightface are research-only is consistent with the general rule: do not build the character pipeline on face-ID adapters with research-only weights [ASSUMPTION; licence files not re-read here].

---

## 2. Public quality evaluations

### 2.1 Artificial Analysis Video Arena v2.1, text-to-video (with audio) [S1]

Fetched 2026-12-01. No "last updated" stamp appears on the page. Artificial Analysis recomputes ratings from blind pairwise votes [S4]. Elo is anchored at 1000 = Kling 3.0 1080p (Pro). Rows within about 12-15 Elo overlap in 95% CI and are effectively ties. "Price/min" is AA's figure for 1 minute on the creator's API at benchmark settings (1080p where offered).

| Rank | Model | Creator | Elo (95% CI) | Released | AA price/min | Open weights |
|---|---|---|---|---|---|---|
| 1 | Wan 3.0 | Alibaba | 1175 (1163-1187) | 2026-08 | $12.00 | No |
| 2 | Utopai X | Utopai | 1174 | 2026-09 | no API | No |
| 3 | MiniMax H3 (768p) | MiniMax | 1165 | 2026-07 | $4.80 | Yes (H3 licence) |
| 4 | Hyperflow H3 | Video Rebirth | 1158 | 2026-09 | coming soon | Yes (H3 licence) |
| 5 | Seedance 2.5 | ByteDance | 1155 | 2026-07 | $34.12 | No |
| 6 | Gemini Omni Flash 1.2 | Google | 1152 | 2026-11 | $6.26 | No |
| 7 | FLUX 3 Max | fal | 1151 | 2026-10 | $8.70 | No |
| 8 | MAGI-2 | Sand.ai | 1151 | 2026-11 | $4.80 | not stated |
| 9 | HeyGen Video 1 | HeyGen | 1150 | 2026-10 | $2.40 | No |
| 10 | MiniMax H3 Max | fal | 1147 | 2026-08 | $9.60 | No (hosted fine-tune) |
| 11 | Kling 4.0 | Kuaishou | 1145 | 2026-10 | $12.60 | No |
| 12 | FLUX 3 | BFL | 1139 | 2026-07 | $14.40 | No |
| 14 | Seedance 2.0 | ByteDance | 1136 | 2026-03 | $22.45 | No |
| 17 | Pika H3 Flex | Pika | 1124 | 2026-10 | $2.10 | Yes (H3 licence) |
| 20 | Grok Imagine Video 1.5 | xAI | 1052 | 2026-05 | $15.00 | No |
| 25 | HappyHorse-1.0 | Alibaba-ATH | 1031 | 2026-04 | $14.40 | No |

Open-weights-only board [S3]:

| Model | Elo | AA price/min |
|---|---|---|
| MiniMax H3 768p | 1165 | $4.80 |
| Hyperflow H3 | 1158 | coming soon |
| Pika H3 Flex | 1124 | $2.10 |
| LTX-2.5 Fast | 938 | $7.80 |
| LTX-2.5 Pro | 933 | $10.20 |
| LTX-2.3 Pro | 886 | $4.80 |
| LTX-2.3 Fast | 832 | $3.60 |

Wan2.2 and HunyuanVideo 1.5 are not on the current open-weights board, which implies they rank below LTX-2.3 or are no longer benchmarked [HYPOTHESIS].

### 2.2 Artificial Analysis image-to-video (with audio) [S2]

| Rank | Model | Elo | AA price/min |
|---|---|---|---|
| 1 | MAGI-2 | 1163 | $4.80 |
| 2 | Seedance 2.5 | 1158 | $34.12 |
| 3 | Utopai X | 1147 | no API |
| 4 | Boreal-H3 (Creatify) | 1142 | $2.42 |
| 5 | Seedance 2.0 | 1141 | $22.45 |
| 6 | Kling 4.0 | 1136 | $12.60 |
| 7 | MiniMax H3 768p | 1134 | $4.80 |
| 8 | Seedance 2.5 Flash 720p | 1132 | $9.00 |
| 13 | Pika H3 Flex | 1116 | $2.10 |
| 14 | H3 Max (fal) | 1116 | $9.60 |
| 15 | Wan 3.0 | 1110 | $12.00 |
| 18 | Gemini Omni Flash 1.2 | 1085 | $6.26 |
| 25 | Vidu Q4 Preview | 1027 | $7.20 |

Reading: for animating a **prepared key frame**, which is our main use, the H3 family gives near-top quality at the lowest price. Seedance 2.5 is the quality leader but costs about 4-7x as much.

### 2.3 Image generation and editing boards (relevant to character sheets) [S6][S7][S8]

**Text-to-image, overall:**
- GPT Image 2.6 Sunburst: 1266, about $0.21/img.
- MAI-Image-2.7: 1215, $0.035.
- Kling Image 4.0: 1179, $0.063.
- Nano Banana 2.1: 1172, $0.034.
- Seedream 5.5: 1133, $0.020.

**Image editing:**
- MAI-Image-2.7: 1218.
- GPT Image 2.6 Sunburst: 1211.
- Kling Image 4.0: 1185.
- Seedream 5.5: 1158.
- Nano Banana 2.1: 1152, $0.034.
- H3-Image: 1135.

**Open-weights text-to-image** (anchor FLUX.2 [dev] = 1000):
- Ming-Image-0.2-Design: 1093.
- H3-Image: 1065.
- Qwen-Image-2.1: 1047.
- FLUX 3 Image Klein: 1039.

### 2.4 Text-to-speech arena [S5]

| Model | Elo | Price per 1M characters |
|---|---|---|
| Qwen-Audio-3.1-TTS-Plus | 1349 | $27.59 |
| Eleven v4 Turbo | 1345 | $40 |
| Eleven v4 | 1340 | $80 |
| Gemini 3.8 Flash TTS | 1286 | $16.49 |
| Fish Audio Drama 3 | 1280 | $15 |

The top three are statistically tied.

No music leaderboard URL resolved on Artificial Analysis (404s). Music quality claims below are therefore vendor claims [REPORTED].

---

## 3. Capability-by-capability review

### 3.1 Character consistency

The core problem for all three channels. Consistency is best built **upstream in stills**, then carried into motion with reference-to-video or plain image-to-video from an approved key frame.

**Image tier: model sheet, then shot key frames**

- **Nano Banana 2.1 (Google).**
  - Direct: about $0.0336 per 1K image, $0.0504 at 2K, $0.0168 per 1K in batch [S9, VERIFIED].
  - Works with the already-configured Google key **once billing is enabled**. There is no free tier.
  - Multi-reference editing. Editing Elo 1152.
- **GPT Image 2.6 / 2.5 (OpenAI).** Top Elo, but about $0.21 per max-quality image [S6]. Token pricing: $30 per 1M image output tokens standard, $15 batch [S35, VERIFIED]. The OpenAI key is configured. Use for hero frames only.
- **Seedream 5.5 / 5.0 Pro (ByteDance).** $0.02 per 1K-1.5K image via Runway (2 credits) [S13]. fal lists Seedream 4.5 at $0.04 and 5.0 Pro at $0.0675 [S14]. Strong editor (1158).
- **FLUX family (BFL).**
  - FLUX 3 Image: $0.048 per 1K.
  - FLUX 3 Image Klein: $0.009 per 1K.
  - FLUX.2 [pro]: $0.03 for the first MP.
  - FLUX.2 klein 4B: $0.014 [S32, VERIFIED].
- **Local, commercial-safe.**
  - FLUX.2 klein 4B: Apache 2.0, about 13 GB VRAM, multi-reference editing [S31, VERIFIED]. This is the cleanest base for a **studio-owned character LoRA**.
  - Qwen-Image-Edit-2509: Apache 2.0 [S34, VERIFIED]. It is a 20B-class model and needs a quantized (GGUF/FP8) ComfyUI build on 16 GB [ASSUMPTION].

**Video tier: reference-to-video**

| Model | Max references | Notes |
|---|---|---|
| Wan 3.0 (fal) | 10 images + 5 videos (15 s total) + 5 audio | Seed returned; 2-30 s; 9:16 [S16, VERIFIED] |
| MiniMax H3 / H3 Max | up to 12 files total (images, video, audio); model card says up to 9 images | 9:16 and 21:9 [S17][S20, VERIFIED] |
| Vidu Q4 | 12 images + 3 audio clips for voice consistency | 3-16 s [S18, VERIFIED] |
| Kling O3 (fal) | images + elements, capped at 4 combined when a video is used | `@Element1` syntax; `multi_prompt` multi-shot; 3-15 s; no seed exposed [S15, VERIFIED] |
| Kling 4.0 | reportedly up to 10 images, 5 video clips, 7 subjects | 3-30 s [S40, REPORTED from vendor pre-launch material] |
| Gemini Omni Flash 1.2 | accepts reference images; count not stated on Google's page | third parties report 1-5 [S10 VERIFIED that refs are accepted; count REPORTED S44] |
| Seedance 2.5 (Runway) | image and audio references are free; video references billed | [S13, VERIFIED] |

**Portability of reference artifacts** (important when models change):
- **Kling Elements** create a server-side `element_id` that later requests reuse [S42, REPORTED]. Whether an element is bound to the creating account or key is **unverified**. Treat it as account-bound and non-portable [ASSUMPTION].
- **Vidu** exposes a "Subjects" API section (seen in the docs navigation), likely account-bound [HYPOTHESIS].
- **Wan 3.0, H3, Seedance, Omni and Veo** take references as plain image/audio/video URLs per request. These are fully portable.
- **ElevenLabs** voice IDs are account-bound [ASSUMPTION].
- **Rule:** the canonical character asset is the studio-owned reference pack: turnaround sheet, expression sheet, palette, LoRA trained on an Apache base, and voice source recordings. Provider-side IDs are a disposable cache.

### 3.2 Image-to-video and text-to-video (cost per second, by access path)

| Model | Path | 480p | 720p / 768p | 1080p | Audio | Source |
|---|---|---|---|---|---|---|
| MiniMax H3 | MiniMax direct | Lite $0.025, Highspeed $0.04 | H3 $0.08; Highspeed $0.06; Lite $0.04 | 2K $0.13 | native | [S19] VERIFIED |
| H3 Max | fal | $0.05 | $0.08 | $0.16 (refined from 768p) | native, `target_audio_url` | [S17] VERIFIED |
| H3 Max | Runway Dev | $0.05 | $0.08 | - | native | [S13] VERIFIED |
| Wan 3.0 | fal | $0.05 | $0.10 | $0.20 | native | [S16] VERIFIED |
| Wan 3.0 | Runway Dev | $0.05 | $0.10 | $0.20 | native | [S13] VERIFIED |
| Gemini Omni 1.2 Flash | Google direct | 360p $0.023 | $0.07 | $0.104 | native | [S9] VERIFIED |
| Gemini Omni 1.2 Flash | fal (reference) | 360p $0.0273 | $0.0819 | $0.1229 | native | [S44] REPORTED (search snippet) |
| Vidu Q4 reference | fal | 540p $0.045 | $0.095 | $0.12 | optional, same price | [S18] VERIFIED; promo rates were 30% lower until 2026-11-30 |
| Kling O3 Standard reference | fal | - | $0.084 (no audio) / $0.112 (audio) | - | optional | [S15] VERIFIED |
| Kling 3.0 Std / Pro | Runway Dev | - | Std $0.09 (no audio) / $0.13 (audio) | Pro $0.12 / $0.17 | optional | [S13] VERIFIED |
| Kling 4.0 | Runway Dev | - | $0.157 list | $0.235 list | always on | [S13] VERIFIED; was 20% off until 2026-11-30 |
| Kling 4.0 | Kling direct | - | about $0.154 | about $0.231 | - | [S41] REPORTED; official page did not render [S52] |
| Seedance 2.5 | Runway Dev | $0.20 | $0.30 | $0.68 | native | [S13] VERIFIED; plus input-video charges |
| Seedance 2.5 Flash | Runway Dev | $0.13 | $0.20 | - | native | [S13] VERIFIED |
| Seedance 2.0 / Fast / Mini | Runway Dev | $0.14 / $0.11 / $0.07 | $0.30 / $0.24 / $0.15 | $0.40 (2.0) | native | [S13] VERIFIED |
| Seedance 2.5 | BytePlus direct | about $10.70 per 1M tokens (no video input) | | | | [S43] REPORTED |
| LTX-2.5 Fast / Pro | LTX direct | - | $0.09 / $0.12 | $0.13 / $0.17 | audio-to-video available | [S23] VERIFIED |
| LTX-2.3 Fast / Pro | LTX direct | - | $0.03 / $0.04 | $0.06 / $0.08 | | [S23] VERIFIED |
| Veo 3.1 / Fast / Lite | Vertex AI | - | $0.40 / $0.10 / $0.05 with audio | $0.40 / $0.12 / $0.08 with audio | | [S11] VERIFIED (listed "per 1 count"; per-second unit per Vertex convention, see S51) |
| Veo 3.1 Fast | fal | - | $0.15 | | | [S14] VERIFIED |
| FLUX 3 Video | BFL direct | - | HD $0.15 (Draft $0.06) | FHD $0.24 | | [S32] VERIFIED |
| FLUX 3 Max | fal | - | $0.085 | | | [S14] VERIFIED |
| Gen-4.5 / Gen-4 Turbo | Runway Dev | - | $0.12 / $0.05 | | | [S13] VERIFIED |
| Grok Imagine 1.5 | Runway Dev | $0.10 | $0.16 | $0.29 | | [S13] VERIFIED (Lite: $0.02 / $0.03 / $0.14) |
| Hailuo 2.3 / 2.3 Fast | MiniMax direct | - | $0.28 / $0.19 per 6 s clip at 768p | $0.49 / $0.33 per 6 s | | [S19] VERIFIED |
| Hailuo 3 | Runway Dev | - | 768p $0.10 | 2K $0.15 | | [S13] VERIFIED |

**Max duration and aspect ratio** (all of these support 9:16):
- Wan 3.0: 2-30 s.
- H3: about 1-15 s.
- Vidu Q4: 3-16 s.
- Kling O3: 3-15 s.
- Kling 4.0: 3-30 s (reported).
- Omni Flash: 3-15 s [S10].
- Veo 3.1 on Vertex: 4/6/8 s [S12, REPORTED snippet].
- LTX-2.x: 720x1280 and 1080x1920 listed [S23].

**Reproducibility:**
- A **seed** is exposed and echoed back by Wan 3.0, H3/H3 Max and Vidu Q4 on fal [S16-S18].
- Kling O3 on fal exposes no seed [S15].
- Seeds are not a determinism guarantee on hosted models: providers can silently update weights behind an unversioned alias [ASSUMPTION].
- **Version pinning** is explicit for:
  - dated model IDs (Seedance `dreamina-seedance-2-5-260628` [S43]; Wan2.7-260612 [S1]);
  - Gemini `gemini-omni-1.2-flash`;
  - local open weights pinned by file hash (Pika H3 Flex manifests record a pinned base revision and adapter checksum [S22, VERIFIED]).
- Fully deterministic output is realistic only for **code-driven rendering** (Remotion, Three.js, Blender) and for local models run with a fixed seed, fixed weights and fixed software stack [ASSUMPTION; GPU nondeterminism can still cause small drift].

**Rate limits and concurrency:**
- Not published on the pages read for fal, Runway or MiniMax. Runway documents "usage tiers" [S13 nav].
- sync.so publishes concurrency per plan: 3, 10, 20 or 50 jobs [S38, VERIFIED].
- Plan for 2-5 concurrent jobs per provider at hobby tier [ASSUMPTION].

**Generation speed:**
- Vendor runtime claims were rarely published on the pages read.
- Wan 3.0 prompt expansion adds about 20-60 s [S16].
- OpenAI image and the repo's own estimates (`estimate_runtime` 60-180 s per clip) are unverified [ASSUMPTION].
- Measure in a pilot.

### 3.3 Multi-shot generation and scene transitions

- **Kling O3:** `multi_prompt` with `shot_type` customize/intelligent in one call, up to 15 s [S15, VERIFIED].
- **Kling 4.0:** up to 10 keyframes for camera and multi-shot sequencing [S40, REPORTED].
- **Runway:** `multi_shot_video` recipe at $0.13/s (720p) or $0.17/s (1080p), 5-15 s [S13, VERIFIED].
- **First/last-frame conditioning** produces generative "morph" transitions between two approved stills:
  - H3 `fl2v` [S19][S20];
  - Veo 3.1 first-last via fal [S14];
  - Kling start/end frame [S15].
- **Recommended transition path:** cut-level transitions in Remotion, which are deterministic and free (the GoodSeed "unique transition per cut" rule already does this). Generative first/last-frame transitions only for hero moments [ASSUMPTION].

### 3.4 Camera movement control

- **Exact control:** Three.js or Blender cameras in the existing toon world (GoodSeed). Free, deterministic, re-renderable.
- **Generative control:** prompt-level camera language on all models.
  - Keyframes on Kling 4.0 [S40, REPORTED].
  - LTX "retake" and "extend" ($0.10/s, LTX-2.3 Pro 1080p) [S23, VERIFIED].
  - Veo "Advanced Controls" (camera controls, extend) on legacy Veo 2 at $0.50/count [S11].
- **2.5D parallax:** depth-map parallax of stills in Remotion or Three.js is the cheapest believable "camera move" for documentary and horror stills [ASSUMPTION; standard technique].

### 3.5 Character animation (body motion)

- **Wan-Animate-2 (Alibaba, 2026-08-07).**
  - Open weights; takes a driving video directly with no skeleton step [S30, REPORTED].
  - Apache 2.0 [REPORTED by OpenSourceForU; not confirmed on the card].
  - 14B with a distilled 10-step checkpoint, so it needs FP8/GGUF plus offload on 16 GB [HYPOTHESIS].
  - Useful for "act it out on webcam, render as the character".
- **Kling motion control / Elements, and Seedance references:** hosted equivalents.
- **Rigged 2D characters** give the cheapest, most consistent motion: SVG/Remotion, Spine, Live2D or Rive (section 3.7).

### 3.6 Lip sync

The channels are mostly narrated, so lip sync is needed only for occasional on-screen dialogue (biblical characters, horror victims).

| Option | Price | Notes |
|---|---|---|
| Native-audio video models (H3, Wan 3.0, Seedance 2.5, Omni, Kling 4.0) | included | H3 `target_audio_url` pins a supplied clip (2-15 s, at most 15 MB) as the soundtrack. You can drive mouth motion from an ElevenLabs line and keep the channel voice [S17, VERIFIED]. Vidu Q4 takes up to 3 reference audio clips for voice consistency [S18, VERIFIED]. |
| sync.so lipsync-2 | $0.05/s (25 fps) | Creator plan $19/mo removes watermark; concurrency 3-50 by plan [S38, VERIFIED] |
| sync.so lipsync-2-pro | $0.083/s | [S38, VERIFIED] |
| sync.so sync-3 | $0.133/s | [S38, VERIFIED] |
| Kling lip sync | about $0.32-0.34 (repo estimate) | unverified [S52] |
| LatentSync (local) | free | Apache 2.0 [S50, REPORTED]; VRAM 8-18 GB, sources disagree |
| InfiniteTalk (local) | free | licence unclear [S50, REPORTED] |
| Code-driven | free | Mouth-shape (viseme) swaps on flat ink characters in Remotion, driven by TTS timestamps (ElevenLabs returns alignment). Deterministic and cheapest for 2D cartoon [ASSUMPTION]. |

### 3.7 2D animation (non-generative and hybrid)

- **Remotion.** Free for individuals and companies of up to 3 people with unlimited commercial use. Otherwise $25/seat/mo, or $0.01/render with a $100 minimum on the Automators plan [S39, VERIFIED]. This is the studio's compositor already.
- **SVG and code rigs in Remotion.** The GoodSeed flat ink cards. Zero marginal cost and perfect consistency.
- **Spine.**
  - Essential $69 and Professional $379, one-time.
  - Enterprise is required at US$500K or more revenue [S47, REPORTED secondary source dated 2026-10].
  - Skeletal 2D with mesh deformation. Exports image sequences that Remotion can ingest.
- **Live2D Cubism.** Free and PRO tiers; small-business price not verified [S47].
- **Rive.**
  - Free tier exists, but free exports show a Rive splash [S47, REPORTED].
  - Paid from about $9/seat/mo [REPORTED].
  - State-machine rigs that can be rendered headless in a browser, which is compatible with Remotion via canvas [HYPOTHESIS].
- **Generative 2D motion.** Image-to-video from flat-shaded key frames works, but flat cel styles drift (line boil, colour shifts). Wan 3.0, H3 and Kling all need a style reference image every shot [HYPOTHESIS; validate in pilot].

### 3.8 3D animation

- **Three.js.** MIT licence. Toon-shaded world already built.
- **Blender.** GPL. Free and deterministic, and renders on the 4070 Ti SUPER. The repo has `blender_world` and `threejs_world`.
- **Generative 3D assets (GLB) via Runway Dev** [S13, VERIFIED]:
  - Trellis 2: $0.25-0.35 per mesh.
  - Tripo H3.1: $0.20-0.60.
  - Hunyuan 3D 3.1 Pro: $0.38-0.83.
- **Licensing:** generated meshes inherit the provider's terms. Hunyuan 3D's local licence excludes the EU, UK and South Korea [S29, REPORTED].

### 3.9 Environment consistency

- **Best path:** build recurring locations once, as a 3D set in Three.js or Blender, or as a matte-painting master plate, then re-shoot it. This beats any generative method for consistency [ASSUMPTION].
- **Generative path:** pass the location master plate as a reference image (Wan 3.0 up to 10 references; Vidu 12 "locations" [S18]) or as the first frame.
- **Google Genie 4** (interactive real-time worlds from a 16:9 image, 24 fps) is listed in the Gemini API [S10, VERIFIED]. Pricing was not read. It is an experimental option for explorable sets [HYPOTHESIS].

### 3.10 Video upscaling and frame interpolation

| Option | Price | Notes |
|---|---|---|
| SeedVR2 (local) | free | Apache 2.0 weights [S49, VERIFIED on ComfyUI docs]. 3B/7B FP8 plus BlockSwap offload is the likely 16 GB route; one community note says the 3B needs at least 18 GB without offload [REPORTED] |
| SeedVR2 image upscale on fal | $0.001/MP | [S14] |
| LTX API video upscale | $0.08/s (to 1080p), $0.30/s (to 4K) | [S23, VERIFIED] |
| Runway Magnific video upscaler | $0.007/frame at 720p-1k ($2.10 per 10 s at 30 fps) | [S13, VERIFIED] |
| Runway enhance_frame_rate | $0.005/s | [S13] |
| FILM interpolation on fal | $0.0013/s | [S14, VERIFIED] |
| RIFE (local) | free | Not re-verified this session [ASSUMPTION: still the standard local interpolator] |
| Native 1080p "refine" passes | $0.16/s | H3 Max 1080p is refined from 768p [S17]. MiniMax-H3 Regeneration 768p to 2K costs $0.05/s [S19]. |

**Strategy:** generate at 480p/768p, approve, then upscale only approved shots [ASSUMPTION].

### 3.11 Rendering

- Remotion renders locally (free, up to 3 people) [S39].
- Blender Cycles/EEVEE renders locally on the GPU.
- Cloud rendering is not needed at this volume [ASSUMPTION].
- WSL2 GPU passthrough works for CUDA. Use a native Windows Blender if WSL OpenGL is a problem [ASSUMPTION].

### 3.12 Audio: TTS and voice consistency

- **ElevenLabs** (key configured), API pay-as-you-go [S37, VERIFIED]:
  - v4: $0.08 per 1K characters.
  - v4 Turbo: $0.04.
  - v3: $0.08.
  - Flash/Turbo: $0.04.
  - Plans: Starter $6/mo, Creator $22/mo (275k v4 characters included), Pro $99/mo.
  - Arena Elo 1340-1345, tied for first [S5].
  - Voice consistency comes from a fixed `voice_id` and fixed settings per channel narrator.
- **Gemini 3.8 Flash TTS** [S9, VERIFIED]:
  - Free tier listed as "free of charge".
  - Paid audio output $9 per 1M tokens (about $0.00225 per 10 s) through 2026-12-31, then $18 per 1M.
  - Arena 1286. A strong cheap second voice or a fallback.
- **Qwen-Audio-3.1-TTS-Plus:** arena #1 (1349) at $27.59 per 1M characters [S5]. Access path not checked.
- **Cost reality:** an 8-minute narration is about 7,500 characters, so about $0.60 on ElevenLabs v4 [ASSUMPTION: 1,000 characters is about 1 minute; the pricing page itself equates $0.08/1K characters to about $0.08/minute [S37]].

### 3.13 Audio: music

- **Lyria 3.5 (Google):** $0.08 per full song. Lyria 3 Clip (30 s): $0.04. **No free tier** [S9, VERIFIED].
- **ElevenLabs Music:** $0.15/min, up to 5 minutes. "Commercial use licensing on Starter+ plans" [S37, VERIFIED].
- **ACE-Step 1.5 (local):** MIT licence; the authors claim generated music is commercially usable and the training data was royalty-free. Under 4 GB VRAM for the base model; XL needs at least 12 GB with offload [S48, REPORTED by the project and AMD]. A repo skill exists.
- **Suno:** no public self-serve API, only a curated partner program (2026-07). Labels sued again on 2026-09-18 [S46, REPORTED]. `tools/audio/suno_music.py` should not be a production default.
- **Pixabay music:** configured; a royalty-free library.

### 3.14 Audio: sound effects

- **ElevenLabs Sound Effects:** $0.12/min, royalty-free [S37, VERIFIED]. The ElevenLabs key is configured, but preflight reports 0/1 SFX providers configured. **That is a wiring gap to check, not a missing key** [HYPOTHESIS].
- **Mirelo SFX 2.0 via Runway:** $0.02/s [S13].
- **Sonilo SFX on fal:** $0.0018/s [S14].
- **Native audio from video models:** H3, Wan 3.0, Seedance and Omni produce ambience and SFX for free inside the clip, but those are hard to mix. Prefer silent generation plus designed SFX for horror [ASSUMPTION].

---

## 4. Local (RTX 4070 Ti SUPER 16 GB, WSL2): honest limits

| Model | Licence | VRAM evidence | Realistic use on 16 GB |
|---|---|---|---|
| Wan2.2 TI2V-5B | Apache 2.0 [S26] | Official: 720p needs 24 GB (4090) with offload [S26, VERIFIED] | Only with community FP8/GGUF quantization in ComfyUI, short 480p-720p clips; throughput on this GPU unmeasured [HYPOTHESIS]. Quality now well below hosted leaders (not on the AA open board). |
| Wan2.2 A14B T2V/I2V | Apache 2.0 | 14B MoE | GGUF Q4-Q5 plus offload; expected to be much slower than the 5B model; unmeasured [HYPOTHESIS] |
| Wan-Animate-2 14B | Apache 2.0 (reported) [S30] | not stated | Distilled 10-step plus FP8; pilot needed |
| HunyuanVideo 1.5 | Tencent community licence (territory exclusions reported) [S28][S29] | Official minimum 14 GB with offload. The step-distilled model makes a video in about 75 s on an RTX 4090. Wan2GP claims 6 GB [S28, VERIFIED] | Feasible. The 4070 Ti SUPER is a smaller GPU than the 4090, so the vendor figure is an upper bound on speed; measure in a pilot [ASSUMPTION]. Check the licence territory first. |
| LTX-2.3 / LTX-2.5 | LTX-2.x Community: free under $10M revenue [S24] | Official low-VRAM tips: fp8-cast plus CPU offload [S24, VERIFIED]; no official 16 GB number | Feasible for drafts. Open-board Elo 832-938, far below the H3 family [S3]. |
| MiniMax H3 / Pika H3 Flex | MiniMax H3 Community (excludes US/EU/UK/KR) [S21] | 42.5 GB at smallest variants; ComfyUI claims 12 GB with dynamic offload [S21, REPORTED]. Pika H3 Flex base components about 210 GB on disk [S22]. | Technically possible but very slow, and **probably not licensed for an EU or US operator**. Use the hosted H3 instead ($0.04-0.08/s). |
| FLUX.2 klein 4B | Apache 2.0 [S31] | about 13 GB [S31, VERIFIED] | **Yes.** Character LoRA training (with a low-VRAM trainer) and inference. Best local image base. |
| Qwen-Image-Edit-2509 | Apache 2.0 [S34] | 20B-class | Quantized GGUF/FP8 only [HYPOTHESIS] |
| SeedVR2 3B/7B | Apache 2.0 [S49] | 16 GB with BlockSwap likely [REPORTED] | Upscale approved shots only (batch, unattended) |
| ACE-Step 1.5 | MIT [S48] | under 4 GB base | **Yes**, music beds |
| LatentSync | Apache 2.0 (reported) | 8-18 GB | Yes, short dialogue shots |

**Bottom line:** locally, the 4070 Ti SUPER is excellent for code-driven rendering (Remotion, Three.js, Blender), image work (FLUX.2 klein 4B and its LoRAs), upscaling, music and lip sync. It is a slow, lower-quality option for generative video compared with hosted H3 at $0.04-0.08/s. Hosted H3 at 768p costs about $4.80 per finished minute [S1][S19], which is likely cheaper than the electricity-plus-time cost of local 14B video once retries are counted [HYPOTHESIS].

---

## 5. Repo pricing data vs official pricing (discrepancies)

Repo files read:
- `tools/provider_pricing.py` (only a `PriceQuoteRequired` exception);
- `tools/provider_contracts/*.json` (fal OpenAPI input schemas verified 2026-10-03 to 2026-10-25, plus Pika price tiers verified 2026-11-05);
- the `estimate_cost()` constants in each tool.

| Repo location | Repo claim | Official / primary (2026-12-01) | Verdict |
|---|---|---|---|
| `video/sora_video.py` | $0.50 per 4 s | Sora API discontinued 2026-09-24 [S36] | Dead provider; remove from selection |
| `video/veo_video.py` estimate, google backend | flat $0.40/s | Gemini API Veo retired 2026-10-22 [S10]. Vertex: Veo 3.1 $0.40 with audio / $0.20 without; Fast $0.10-0.12; Lite $0.05-0.08 [S11] | Estimator ignores variant and audio; preview model mapping unreachable |
| `veo_video.py` fal Veo Fast | $0.10 no audio / $0.20 audio | fal pricing page: Veo 3.1 Fast $0.15/s [S14] | Mismatch |
| `video/gemini_omni_video.py` | output video $17.50 per 1M tokens (Omni 1.1) | Omni 1.2: $12.00 per 1M; 1.1 auto-routed to 1.2 rates from 2026-12-03 [S9] | Overestimates by about 46% after 2026-12-03 |
| `video/minimax_video.py` MiniMax-H3 | $0.13/s always; +$0.03 per image beyond 5 | $0.13/s is the **2K** rate; 768p $0.08/s; extra images $0.04 (H3) [S19] | Overestimates 768p by about 60%; image surcharge low |
| `minimax_video.py` Hailuo | $0.15 per clip (Fast $0.08) | Hailuo 2.3: $0.28 per 6 s at 768p; Fast $0.19 per 6 s [S19] | Underestimates about 2x |
| `video/kling_official_video.py` | std 5 s = $0.18 ($0.036/s); omni 5 s = $0.30 | Kling 3.0 Std via Runway $0.09-0.13/s; O3 Std via fal $0.084-0.112/s [S13][S15]; official reported about $0.14 per unit [S41] | Underestimates 2-3x (the file itself labels confidence "low") |
| `video/runway_video.py` | gen4.5 $0.12, gen4_turbo $0.05, seedance2_5 $0.30, gemini_omni_flash $0.10, hailuo3 $0.15, seedance2 $0.36, seedance2_fast $0.29 | Matches Runway at 720p for most rows. seedance2_5 1080p is $0.68; seedance2 is $0.30 at 720p / $0.40 at 1080p; Fast $0.24 at 720p; hailuo3 $0.10 at 768p / $0.15 at 2K; Omni 1.2 720p $0.07 [S13] | Resolution-blind; fine at 720p only |
| `video/seedance_video.py` 2.5 | $0.30/s flat | Runway: $0.20 / $0.30 / $0.68 / $1.10 per second at 480p / 720p / 1080p / 4K [S13]; AA $34.12/min at 1080p [S1] | Resolution-blind |
| `video/grok_video.py` | $0.05/s at 480p, $0.07/s at 720p | Grok Imagine 1.5 via Runway: $0.10 / $0.16 / $0.29 [S13]; AA $15/min [S1]; fal lists "Grok Imagine Video 1.5" at $0.01/s [S14] | Probably priced for the older v1 model; sources conflict |
| `video/higgsfield_video.py` | kling_3.0 = $0.10 per clip | No primary source found; Kling 3.0 is $0.09-0.17/s elsewhere | Implausibly low |
| `video/atlas_video.py` / `atlas_models.py` | Seedance 2.5 $0.134/s; Omni Flash $0.125-0.14/s | Not verified on the Atlas primary page this session | Unverified |
| `graphics/google_imagen.py` | Nano Banana 2.1 $0.039 per image | about $0.0336 per 1K, $0.0504 per 2K; batch half [S9] | Small overestimate |
| `graphics/openai_image.py` | gpt-image-2 $0.006 / $0.053 / $0.211; 2.5 requires a quote | Token rates verified [S35]; AA $0.211 per max image [S6] | Consistent |
| `graphics/flux_image.py` | flux-pro 1.1 $0.05, dev $0.03 | BFL: FLUX 1.1 [pro] $0.04, FLUX.1 [dev] $0.025 [S32]; fal FLUX.1 dev $0.025/MP [S14] | Slight overestimate; FLUX.1 dev is non-commercial for local weights |
| `graphics/seedream_image.py` | $0.0675-0.135 per image | fal Seedream 5.0 Pro $0.0675; Seedream 4.5 $0.04; Runway Seedream 5.5 $0.02-0.04 [S13][S14] | OK for 5.0 Pro; newer models cheaper |
| `audio/elevenlabs_tts.py` | $0.0003 per character ($0.30 per 1K) | v4 $0.08 per 1K; v4 Turbo / Flash $0.04 per 1K [S37] | Overestimates 3.75-7.5x |
| `audio/music_gen.py` (ElevenLabs music) | about $0.10/min | $0.15/min [S37] | Underestimates by 33% |
| `audio/google_music.py` | Lyria 3.5 "quote required"; Lyria 3 Pro $0.08 | Lyria 3.5 $0.08 per song; no free tier [S9] | Lyria 3.5 can be priced |
| `audio/suno_music.py` | $0.05 per generation | No public API [S46] | Path relies on unofficial access; licensing risk |
| `provider_contracts/pika_h3_flex.json` | T2V/I2V $0.01-0.08/s by resolution (verified 2026-11-05) | AA lists Pika H3 Flex at $2.10/min = $0.035/s at 1080p [S1] | Consistent with the 1080p tier |
| `provider_contracts/fal_models.json` | schemas only, no prices | fal model pages carry prices [S15-S18] | Gap: `FalMedia.estimate_cost` raises `PriceQuoteRequired` for every fal tool. Correct, but budget preflight cannot plan. |

---

## 6. Deprecation history and the consistency risk

| Date | Event | Source |
|---|---|---|
| 2026-03-24 | OpenAI announced the Sora shutdown | [S36] REPORTED |
| 2026-04-26 | Sora app shut down | [S36] REPORTED |
| 2026-09-24 | Sora API shut down | [S36] REPORTED |
| 2026-10-22 | Veo 3.1 preview (and Omni Flash preview) shut down on the Gemini API | [S10] VERIFIED; [S51] REPORTED |
| 2026-11-30 | Vidu Q4 promotion ended; rates rose about 43% | [S18] VERIFIED |
| 2026-11-30 | Kling 4.0 20% promotion on Runway ended | [S13] VERIFIED |
| 2026-12-03 | Gemini Omni 1.1 force-routed to 1.2 | [S9] VERIFIED |
| 2027-03-15 | Gemini 2.5 Flash Image shutdown | [S9] VERIFIED |
| (ongoing) | Kling keeps older versions callable (repo schema lists kling-v1 to v3 and O1) | repo `tools/_kling/schemas.py` |

Rule of thumb from this year:
- In the sources read, 2026 saw new major hosted versions from most vendors (Kling 3.0 to 4.0, Seedance 2.0 to 2.5, Wan 2.7 to 3.0, Omni 1.1 to 1.2) [S1].
- Preview endpoints were retired (Veo 3.1 preview, Omni Flash preview) and older versions force-routed (Omni 1.1) [S9][S10].
- At least one major vendor exited video entirely (OpenAI).

**Design consequence:** never let a channel's look depend on one hosted model. Keep the character and style bible as images and LoRAs on an Apache base. Keep the camera and set in code (Three.js/Blender). Treat generated clips as replaceable inserts. Re-run a fixed "golden shot" test set (the same 5 key frames and prompts) whenever a provider changes version.

---

## 7. Provider comparison table per capability

| Capability | Best quality (public eval) | Best value | Local / open option | Code-driven option |
|---|---|---|---|---|
| Character consistency (stills) | GPT Image 2.6 (1266 T2I, 1211 edit) | Nano Banana 2.1 ($0.034), Seedream 5.5 ($0.02) | FLUX.2 klein 4B plus LoRA (Apache) | Flat ink cards / SVG rigs |
| Image-to-video | MAGI-2 1163, Seedance 2.5 1158 | MiniMax H3 768p 1134 at $0.08/s; H3-Lite $0.04/s | HunyuanVideo 1.5 (licence check); LTX-2.3/2.5 | Parallax and Remotion motion |
| Text-to-video | Wan 3.0 1175, H3 1165 | H3 768p $0.08/s; Omni 1.2 $0.07/s | LTX-2.5 (938) | n/a |
| Multi-reference | Wan 3.0 (10 images + video + audio), Vidu Q4 (12 images + 3 audio), H3 (12 files) | H3 Max $0.05-0.08/s | H3 Ref2VA (licence-restricted) | n/a |
| Multi-shot | Kling O3 `multi_prompt`, Kling 4.0 keyframes | Runway multi_shot $0.13/s | n/a | Remotion sequences |
| Character animation | Kling motion, Seedance refs | Wan-Animate-2 hosted | Wan-Animate-2 14B | Spine / Live2D / Rive / SVG |
| 2D animation | (generative 2D unbenchmarked) | n/a | n/a | Remotion + SVG, Spine $69-379 |
| 3D animation | n/a | Runway Trellis 2 $0.25/mesh | Blender | Three.js world (existing) |
| Lip sync | sync-3 $0.133/s | lipsync-2 $0.05/s; H3 `target_audio_url` | LatentSync | Viseme swaps on TTS timestamps |
| Voice consistency | Eleven v4 / v4 Turbo (1340-1345) | Gemini 3.8 Flash TTS (1286) | (not evaluated) | n/a |
| Environment consistency | Reference images (Wan 3.0, Vidu) | first-frame i2v | n/a | Three.js / Blender sets |
| Camera control | Kling 4.0 keyframes (reported) | LTX retake/extend $0.10/s | n/a | Three.js / Blender cameras |
| Transitions | first/last frame (H3 fl2v, Kling, Veo) | n/a | n/a | Remotion transitions (free) |
| Upscale / interpolation | Runway Magnific $0.007/frame | LTX upscale $0.08/s; FILM $0.0013/s | SeedVR2, RIFE | n/a |
| Rendering | n/a | n/a | Blender | Remotion (free up to 3 people) |
| TTS | Qwen-Audio-3.1 / Eleven v4 | Eleven v4 Turbo $0.04/1K characters | Piper (existing, lower quality) | n/a |
| Music | (no public board) | Lyria 3.5 $0.08/song | ACE-Step 1.5 (MIT) | Pixabay library |
| SFX | (no public board) | ElevenLabs $0.12/min | n/a | Library SFX |

---

## 8. Recommended stacks

**Budget model** [ASSUMPTION; per-month numbers are estimates from the verified unit prices above]:
- Assumed output: about 4 long-form videos and 12 Shorts per channel per month.
- Assumed spend split: about 20-30% of runtime as generative video, 3x retry factor, and everything else code-driven or still-based.

**Example calculation.** An 8-minute video with 25% generative shots is 120 s of video. At 3x retries that is 360 s generated:
- H3 768p at $0.08/s costs about $29 per video.
- H3-Lite or 480p drafts at $0.04/s with only finals at 768p costs about $15-18.

Across 3 channels at 4 videos each, the long-form budget alone would exceed $300 at 25% generative video. **Conclusion: generative video must be the accent, not the base layer.** Target 5-15% of runtime for long-form, more for Shorts.

### 8.1 Horror / mystery cinematic

**Default stack:**
- **Stills:** Nano Banana 2.1 key frames (multi-reference) from a FLUX.2 klein 4B LoRA character sheet.
- **Motion:**
  - Most shots: Remotion parallax, fog and grain on stills.
  - Hero shots: MiniMax H3 768p image-to-video ($0.08/s) or H3 Max on fal, with no native audio.
- **Upscale:** SeedVR2 locally.
- **Audio:**
  - Narration: ElevenLabs v4, one fixed `voice_id`.
  - SFX: ElevenLabs.
  - Music: ACE-Step 1.5 locally or Lyria 3.5 ($0.08).

**Fallback:** Gemini Omni 1.2 Flash at 720p ($0.07/s) on the existing Google key, or Wan 3.0 480p on fal ($0.05/s). If you need the best quality for a trailer or Short: Seedance 2.5 Flash 720p via Runway ($0.20/s).

### 8.2 Christian / biblical cartoon

**Default stack:**
- Keep the GoodSeed path: Remotion + toon Three.js world + flat ink character cards, with viseme lip sync from ElevenLabs alignment for any dialogue.
- Generative video is used rarely: Vidu Q4 or Wan 3.0 reference-to-video, only for crowd or epic establishing shots, with style reference images.
- New characters come from FLUX.2 klein 4B LoRA / Nano Banana model sheets, then get vectorized or traced into the ink style.
- Music: ACE-Step 1.5 or Lyria 3.5. Narration: ElevenLabs.

**Fallback:**
- Spine Essential ($69 one-time, reported) for richer limb animation if the card-based rigs limit acting.
- Gemini Omni 1.2 for occasional generative inserts.
- Consistency rule: depictions of sacred figures should be fixed in the character bible. Never let a video model reinterpret them per shot.

### 8.3 Science / history / "what if"

**Default stack:**
- Remotion + Three.js / Manim-style diagrams (repo skills exist) + Blender for 3D explainers + 2.5D parallax archival-style stills (Nano Banana 2.1 / Seedream 5.5).
- Generative video for "what if" spectacle shots: Gemini Omni 1.2 720p or MiniMax H3-Highspeed ($0.06/s).
- ElevenLabs narration; Pixabay or Lyria music.

**Fallback:**
- Wan 3.0 480p on fal.
- LTX-2.3 Fast API ($0.03/s at 720p) for cheap b-roll.
- Local HunyuanVideo 1.5, only if the licence territory permits.

---

## 9. Which provider keys to configure first (budget USD 100-300/month)

1. **Enable billing on the existing Google key** (cost: no setup).
   - Unlocks Gemini Omni 1.2 Flash ($0.07/s at 720p), Nano Banana 2.1 ($0.034 per image), Lyria 3.5 ($0.08 per song), and Gemini 3.8 Flash TTS.
   - None of these have free-tier quota [S9].
   - Set a hard budget cap in Cloud Billing.
2. **fal** (one key). Covers:
   - H3 Max ($0.05-0.08/s);
   - Wan 3.0 ($0.05-0.20/s);
   - Vidu Q4;
   - Kling O3 (elements, `multi_prompt`);
   - Veo 3.1 Fast;
   - FLUX, Seedream, SeedVR2, FILM;
   - audio models.

   The repo already has many fal wrappers. Caveat: `FalMedia.estimate_cost` raises `PriceQuoteRequired`, so populate prices from fal llms.txt pages first.
3. **MiniMax direct** (optional; cheapest high-ranked video). H3-Lite $0.04/s, Highspeed $0.06/s, H3 768p $0.08/s [S19]. Use only if fal's H3 Max proves worse value, or if you want the 768p-to-2K regeneration at $0.05/s.
4. **Runway Dev** (alternative to fal, not in addition). One credit balance at $0.01/credit covers:
   - Kling 4.0 and 3.0;
   - Seedance 2.5 / 2.0;
   - Wan 3.0, H3 Max, Omni, Veo;
   - Gen-4.5;
   - upscaling and 3D [S13].

   Pick fal or Runway Dev by which is easier to budget-cap.
5. **sync.so** only if dialogue-heavy episodes appear ($19/mo Creator plan plus $0.05/s).

**Not worth configuring now:**
- Sora: dead.
- Suno: no API.
- Kling direct: prepaid packs, pricing page unreadable, and element IDs likely account-bound. Use Kling through fal or Runway until volume justifies it.
- Higgsfield: no verifiable pricing.

---

## 10. Tech that changes fast: re-verification triggers

| Item | Re-verify when | Why |
|---|---|---|
| Video model prices and promotions (fal, Runway, MiniMax, Vidu, Kling) | At each budget-period start, and before any batch over $20 | Promotions end at month boundaries (two ended 2026-11-30) |
| AA video/image/TTS leaderboards | Before choosing a default model for a new series or format | 9 video models were added in the last 30 days [S1] |
| Google model routing (Omni versions, Veo availability) | Before each batch on Google; on any deprecation email | Two forced migrations (2026-10-22, 2026-12-03) |
| Open-weight licences (H3, Hunyuan, FLUX klein, LTX) | On every new model adoption | Territory and revenue clauses differ per release |
| YouTube monetization policy ("inauthentic content") | Before launching each channel and when YouTube posts a policy change | July 2025 rename; July 2026 clarification into three non-monetizable categories (generic/template, distressing, synthetic personas on sensitive topics) [S45] |
| Golden-shot regression set | On every provider version change | Character drift |
| Repo `estimate_cost()` constants | At each budget-period start; add a `verified_on` date to each constant | Section 5 discrepancies |

---

## 11. Open questions

1. **Q1: Jurisdiction of the operating entity.** EU, UK, US and South Korea are excluded from the MiniMax H3 open-weight licence grant, and from Tencent Hunyuan's licence as reported. This decides whether local H3, Pika H3 Flex or HunyuanVideo weights are usable at all.
2. **Q2: Kling element_id portability** across accounts or keys. No primary documentation was readable.
3. **Q3: Official Kling 4.0 and Seedance 2.5 direct API rates.** The vendor pages are JavaScript-only. The figures here are via Runway or fal, or are [REPORTED].
4. **Q4: Gemini Omni 1.2 limits** (reference image count, 9:16 support, seed) are not on Google's docs page that was read.
5. **Q5: Measured local throughput on the 4070 Ti SUPER** for HunyuanVideo 1.5, LTX-2.5 and SeedVR2. Pilot benchmarks are needed. Nothing in this document is a measured speed on this machine.
6. **Q6: Why preflight shows 0/1 SFX** while the ElevenLabs key is configured.
7. **Q7: InfiniteTalk and Wan-Animate-2 licence files.** Read the official LICENSE before adoption.

---

## Sources

All accessed 2026-12-01 unless stated. "n/s" = publication date not shown.

1. Text to Video Leaderboard (AA-Video-T2V v2.1). Artificial Analysis. https://artificialanalysis.ai/video/leaderboard/text-to-video. Updated n/s (live; hourly per methodology).
2. Image to Video Leaderboard (AA-Video-I2V v2.1). Artificial Analysis. https://artificialanalysis.ai/video/leaderboard/image-to-video. n/s.
3. Text to Video Leaderboard, Open Weights. Artificial Analysis. https://artificialanalysis.ai/video/leaderboard/text-to-video/open-weights. n/s.
4. Video Generation Benchmarking Methodology. Artificial Analysis. https://artificialanalysis.ai/methodology/video. n/s (search snippet only).
5. Text to Speech Leaderboard. Artificial Analysis. https://artificialanalysis.ai/text-to-speech/leaderboard. n/s.
6. Text to Image Leaderboard. Artificial Analysis. https://artificialanalysis.ai/image/leaderboard/text-to-image. n/s.
7. Image Editing Leaderboard. Artificial Analysis. https://artificialanalysis.ai/image/leaderboard/editing. n/s.
8. Text to Image Leaderboard, Open Weights. Artificial Analysis. https://artificialanalysis.ai/image/leaderboard/text-to-image/open-weights. n/s.
9. Gemini API Pricing. Google AI Studio. https://aistudio.google.com/docs/pricing (redirect from ai.google.dev/gemini-api/docs/pricing). n/s.
10. Video generation docs. Google AI Studio. https://aistudio.google.com/docs/video. n/s.
11. Vertex AI Generative AI pricing (Veo, Lyria). Google Cloud. https://cloud.google.com/vertex-ai/generative-ai/pricing. n/s.
12. Veo 3.1 generate model page. Google Cloud. https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/veo/3-1-generate. GA 2025-11-17 per snippet (search snippet only).
13. API Pricing & Costs. Runway Dev. https://docs.dev.runwayml.com/guides/pricing/. n/s (contains promotions ending 2026-11-30).
14. Pricing. fal. https://fal.ai/pricing. n/s.
15. Kling O3 Standard reference-to-video (llms.txt). fal. https://fal.ai/models/fal-ai/kling-video/o3/standard/reference-to-video/llms.txt. n/s.
16. Wan 3.0 reference-to-video (llms.txt). fal. https://fal.ai/models/alibaba/wan-3.0/reference-to-video/llms.txt. n/s.
17. MiniMax H3 Max reference-to-video (llms.txt). fal. https://fal.ai/models/minimax/h3-max/reference-to-video/llms.txt. n/s.
18. Vidu Q4 reference-to-video (llms.txt). fal. https://fal.ai/models/fal-ai/vidu/q4/reference-to-video/llms.txt. n/s (promotion to 2026-11-30).
19. Pricing Overview. MiniMax API Docs. https://platform.minimax.io/docs/guides/pricing. n/s.
20. MiniMax-H3 model card. Hugging Face / MiniMaxAI. https://huggingface.co/MiniMaxAI/MiniMax-H3. Collection updated "Aug 9" (2026).
21. "MiniMax ships H3 weights with the US and EU excluded". RITS, NYU Shanghai. https://rits.shanghai.nyu.edu/ai/minimax-ships-h3-weights-with-the-us-and-eu-excluded/. 2026-08 (refers to 2026-08-03 release).
22. Pika H3 Flex model card. Hugging Face / Pika-Labs. https://huggingface.co/Pika-Labs/Pika-H3-Flex. n/s.
23. LTX API Pricing. Lightricks. https://docs.ltx.video/pricing. n/s.
24. LTX-2.5 model card. Hugging Face / Lightricks. https://huggingface.co/Lightricks/LTX-2.5. n/s (release 2026-08 per S3).
25. LTX-2.3 model card. Hugging Face / Lightricks. https://huggingface.co/Lightricks/LTX-2.3. n/s.
26. Wan2.2-TI2V-5B model card. Hugging Face / Wan-AI. https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B. Updated 2025-08-07.
27. Wan-AI organization page. Hugging Face. https://huggingface.co/Wan-AI. n/s.
28. HunyuanVideo-1.5 model card. Hugging Face / Tencent. https://huggingface.co/tencent/HunyuanVideo-1.5. n/s (arXiv 2511.18870).
29. HunyuanVideo license and legal. DeepWiki. https://deepwiki.com/Tencent/HunyuanVideo/5-license-and-legal. n/s (search snippet; covers the 2024 release).
30. Wan-Animate-2 model card. Hugging Face / Wan-AI. https://huggingface.co/Wan-AI/Wan2.2-Animate-2-14B. Release 2026-08-07. Also: "Alibaba open sources Wan Animate 2", OpenSourceForU. https://www.opensourceforu.com/2026/08/alibaba-open-sources-wan-animate-2/. 2026-08 (search snippets).
31. FLUX.2 [klein] 4B model card. Hugging Face / Black Forest Labs. https://huggingface.co/black-forest-labs/FLUX.2-klein-4B. n/s.
32. Pricing. Black Forest Labs. https://bfl.ai/pricing. n/s.
33. "Black Forest Labs opens FLUX 3 Image Klein weights with free commercial use limited to smaller businesses". VentureBeat. https://venturebeat.com/technology/black-forest-labs-opens-flux-3-image-klein-weights-with-free-commercial-use-limited-to-smaller-businesses. 2026-10 (search snippet). Also: BFL model page https://bfl.ai/models/flux-3-image-klein (snippet).
34. Qwen-Image-Edit-2509 model card. Hugging Face / Qwen. https://huggingface.co/Qwen/Qwen-Image-Edit-2509. n/s.
35. API Pricing. OpenAI. https://platform.openai.com/docs/pricing. n/s.
36. Sora discontinuation help article. OpenAI. https://help.openai.com/en/articles/20001152. Announced 2026-03-24 (search snippet). Corroborated by The Decoder, https://the-decoder.com/openai-sets-two-stage-sora-shutdown-with-app-closing-april-2026-and-api-following-in-september/.
37. ElevenAPI Pricing. ElevenLabs. https://elevenlabs.io/pricing/api. n/s.
38. Pricing. sync. https://sync.so/pricing. n/s.
39. Licensing. Remotion. https://www.remotion.dev/license. Copyright 2026.
40. Kling 4.0 announcement and coverage. Kling AI blog https://kling.ai/blog/kling-4-ai-video-model; Magica https://magica.com/news/kuaishou-kling-4-global-launch-professional-video. 2026-09/10 (search snippets).
41. Kling 4.0 specifications and pricing. Convly. https://convly.ai/model/kling-4-0/; Segmind https://blog.segmind.com/kling-4-0-api-on-segmind-text-image-reference-and-edit-with-real-costs/. 2026-10/11 (search snippets).
42. Kling custom element API reference. Evolink https://docs.evolink.ai/en/api-manual/video-series/kling/kling-custom-element.md; WaveSpeed https://wavespeed.ai/docs/docs-api/kwaivgi/kwaivgi-kling-elements. n/s (search snippets).
43. Seedance 2.5 API pricing. CometAPI. https://www.cometapi.com/seedance-2-5-api-pricing/. 2026 (search snippet).
44. Gemini Omni Flash v1.2 reference-to-video. fal. https://fal.ai/models/google/gemini-omni-flash/v1.2/reference-to-video. n/s (search snippet).
45. YouTube channel monetization policies. Google Support. https://support.google.com/youtube/answer/1311392. Change log 2025-07-15. Also: TechCrunch, https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/, 2026-07-20 (search snippets).
46. "Suno is opening an API partner program". Digital Music News. https://www.digitalmusicnews.com/2026/07/03/suno-is-opening-an-api-partner-program/. 2026-07-03 (search snippet).
47. Rive pricing https://rive.app/pricing; Spine pricing (secondary) https://www.issoh.co.jp/md/tech/4936, updated 2026-10; Live2D store https://store.live2d.com/en/ (search snippets).
48. ACE-Step 1.5 paper. arXiv 2602.00744. https://arxiv.org/abs/2602.00744. 2026-02. Also: AMD blog, https://www.amd.com/en/blogs/2026/commercial-grade-ai-music-generation-on-amd-ryzen-ai-and-radeon-ace-step-1-5.html (search snippets).
49. SeedVR2 tutorial. ComfyUI Docs. https://docs.comfy.org/tutorials/utility/seedvr2. n/s (search snippet).
50. "Open source lip sync licenses, commercial use 2026". Creative AI News. https://www.creativeainews.com/articles/open-source-lip-sync-licenses-commercial-use-2026/. 2026 (search snippet).
51. Veo 3.1 API pricing. BenchLM. https://benchlm.ai/media-pricing/veo. Read by source 2026-09-11 (search snippet).
52. Kling AI Open Platform prepaid resource package. Kuaishou. https://kling.ai/document-api/productBilling/prePaidResourcePackage. Page rendered no content via fetch on 2026-12-01.
