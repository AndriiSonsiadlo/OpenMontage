# 05 - Character and Visual Consistency

> **Note:** package layout and lifecycle in this document were superseded by doc 11 and `specs/library-package-spec.md` (agreed decisions D3, D4). The consistency techniques, per-channel recommendations and QA procedure remain the reference.


Date: 2026-12-01. Author role: character and visual consistency researcher.
Formal spec: `research/specs/character-package-spec.md` (character, location, prop, recurring element, channel style packages; asset identity; approval states; pinning; per-provider reference sets; binary storage).

Evidence labels:
- [VERIFIED] read directly in an official doc, paper, model card, or in repo code (cited as `path:line`).
- [REPORTED] stated by a vendor or third party; not independently tested here.
- [ASSUMPTION] premise taken without proof.
- [HYPOTHESIS] my design judgment, to be tested.

All web sources accessed 2026-12-01. No paid APIs were called; no benchmarks were run. Numbers below are quoted, not measured.

---

## 0. Summary

- Consistency is easiest where identity is code, not pixels. The owner already proved this: GoodSeed characters are deterministic data (`Look` hex colours, `BUILD` proportions, `FACE` expression table) rendered by code (`remotion-composer/src/roadhome2/cast.ts:15-26`, `toon.ts:232-252`, `toon.ts:432-436`). A code-driven rig cannot drift between shots, episodes, or Shorts by construction. [VERIFIED code; HYPOTHESIS that this generalises]
- Generative video with references (Kling 3.0 Omni elements, Seedance 2.x multi-ref, Gemini Omni Flash subject refs, Runway References, Vidu) is improving but every vendor describes consistency qualitatively; none publishes a reproducible identity metric for its feature. Plan for drift and verify every shot. [VERIFIED that vendor pages give no metrics; see section 2]
- Recommendation:
  - Christian/biblical channel: stay code-driven (extend roadhome2 into a shared channel kit). Generative only for backgrounds/plates if ever, never for recurring characters.
  - Horror/mystery channel: hybrid. Recurring host and recurring locations as packages; one-off characters generated per episode with image-first "keyframe-then-animate" (approved still, then image-to-video or reference-to-video), with low lighting and short shots that hide drift.
  - Science/history/what-if channel: mostly environments; code-driven 3D/2D (threejs_world, Blender, Remotion) plus generated plates; optional recurring guide as a simple code rig.
- Existing OpenMontage code gives a good skeleton (`character_design`, `rig_plan`, `pose_library`, `action_timeline`, `character_qa_report`, reference-capable provider tools, CLIP embedder) but nothing ties a recurring character to versioned references, and no QA tool measures identity. Gaps listed in section 7.

---

## 1. What exists in OpenMontage today (baseline)

Only items with a `path:line` citation exist. Everything else in this document is a proposal.

### 1.1 Character animation pipeline (beta)

- Pipeline `pipeline_defs/character-animation.yaml:1-11` "designed for deterministic local motion, not remote video-gen replacement" (line 7-8); stages research, proposal (+ sample sub-stage 97-111), script, character_design (134-152), rig_plan (154-173), scene_plan, assets, edit, compose (251-281), publish. [VERIFIED]
- Character design stage review focus: "Style anchors are reusable across scenes" (`pipeline_defs/character-animation.yaml:149`), but there is no artifact that persists characters beyond one project. [VERIFIED]
- Director skill: recommends 1-2 characters, 1-2 views for MVP (`skills/pipelines/character-animation/character-design-director.md:15-23`); points ink doodle characters to Ink Puppet (line 8). [VERIFIED]
- Tools in `tools/character/character_animation.py`:
  - `CharacterSpecGenerator` (110-183) normalizes characters into `character_design`; defaults a "simple rounded cartoon character" (142-145). [VERIFIED]
  - `SvgRigBuilder` (186-281) emits a fixed 11-part humanoid template with hard-coded pivots (217-229) and adds tail/wings heuristically (230-238); flags "Generated pivots are first-pass estimates" (270). [VERIFIED]
  - `PoseLibraryBuilder` (284-368) emits 5 generic poses plus placeholder poses for each action (`"parts": {}`, 335-344). [VERIFIED]
  - `CharacterAnimationReviewer` (789-897): checks schema validity, preview existence, presence of joints/poses/actions; `motion_detected` is set equal to `actions_timed` (880), so motion is not actually measured; no identity, palette, or anatomy check. [VERIFIED]
  - A hard-coded fallback palette cycles 4 colour pairs by index (`_character_color`, 45-52), which would change a character's colour if cast order changes. [VERIFIED; drift risk is HYPOTHESIS]
- Schemas (all `version` const "1.0"): `character_design` (`schemas/artifacts/character_design.schema.json:9-44`), `rig_plan` (rig_type enum svg_rig/canvas_procedural/lottie/hybrid, line 18), `pose_library`, `action_timeline`, `character_qa_report` (checks 14-23). [VERIFIED]
- Layer-3 skills: `character-rigging` ("Keep runtime code generic; make each character a data package", `.agents/skills/character-rigging/SKILL.md:14`), `svg-character-animation`, `pose-library-design` ("Poses name only changed parts; defaults come from the rig", line 49), `character-animation-qa` (review layers 13-19), `canvas-procedural-animation`. Note: the QA skill's Playwright example launches a local Chromium (`.agents/skills/character-animation-qa/SKILL.md:24`), which conflicts with this machine's rule to attach to Windows Chrome over CDP. [VERIFIED]

### 1.2 The owner's GoodSeed production (approved approach)

- `remotion-composer/src/roadhome2/` (untracked in git per the session's git status): flat ink bean-head character cards in a toon-shaded three.js world inside Remotion (`engine.ts:1-4`). [VERIFIED]
- Identity data:
  - `Look` type and locked looks with hex colours: DANIEL, DANIEL_WORN, FATHER, DANIEL_ROBE, FRIEND_A, FRIEND_B (`cast.ts:15-26`). Wardrobe variants are expressed as spreads over a base look (`DANIEL_WORN = {...DANIEL, top, dirty}`, line 21; `DANIEL_ROBE`, line 24). [VERIFIED]
  - Expression table `FACE` (eye kinds, brow offsets, mouth kind) in `toon.ts:237-252`, extended per production in `cast.ts:31-49`. [VERIFIED]
  - Proportions `BUILD` adult/stout/kid (`toon.ts:432-436`); design space 600 x 1000, soles at y = 975 (`cast.ts:2-3`). [VERIFIED]
  - Ink colour `INK = "#241726"` (`toon.ts:9`); default light angle `DEF_LIGHT` (`toon.ts:229`); head shape is a seeded blob (`headBlob`, `toon.ts:219`). [VERIFIED]
  - Lighting presets `LIGHTS` with hex sky/sun/tint/fog for home, club, cold, night, dusk, golden, sunset, twilight, feast (`engine.ts:64-82`). [VERIFIED]
  - Transitions table `TR` keyed by shot with a no-repeat rule (`story.ts:445-473`); screen direction rule "home is always screen-left" (`story.ts:3`). [VERIFIED]
  - Seated-character helper `seated()` (`story.ts:45-46`). [VERIFIED]
- Style pack `projects/the-road-home/deliverables/style_pack.md:1-56`: look, palette (`#FFB84D` amber), text styles, narrator voice id and settings (line 39), loudness target (42), and "Integrity rules (checked on every frame before a final render)" (44-52): texture separation, arm and leg integrity, sitting/lying poses, frame-to-frame consistency of design/silhouette/colours/outlines, "Anatomy fixes never redesign characters" (51), half-size preview + 2 fps contact sheet audit before final (52). [VERIFIED]
- `projects/` is gitignored (`.gitignore:29`), so the style pack, renders and approved stills are not version-controlled today. [VERIFIED]
- `remotion-composer/_stills.mjs` renders per-shot stills at half scale via `renderStill` (lines 1-20) - the basis of the contact-sheet audit. [VERIFIED; file is untracked]

### 1.3 Ink Theater (mocap ink puppet)

- Mocap clips are chosen by name from `ink-theater/mocap/catalog.json` with per-clip `source` (e.g. "CMU 01_02"); motion is never hand-tuned (`skills/creative/ink-theater.md:42-48`). Licences documented in `ink-theater/THIRD_PARTY_NOTICES.md` (CMU mocap free for commercial use; Patrick Hand under OFL). Determinism rules: seeded PRNG, no infinite repeats (`skills/creative/ink-theater.md:54`). [VERIFIED] This is the best existing precedent for per-file provenance.

### 1.4 Generative reference plumbing

- Kling official: `reference_image_urls/paths`, `image_list`, `element_list` inputs (`tools/video/kling_official_video.py:104-116`); helper normalizes element ids and writes `{"provider": "kling_official", "elements": [...]}` (`tools/_kling/elements.py:16-86`); creating elements is deliberately out of scope (`.agents/skills/kling-official/SKILL.md:155-156`); image prompts use `<<<image_1>>>` placeholders mapped to image order (same file, "Image Omni" paragraph). [VERIFIED]
- Veo: `reference_to_video` builds `VideoGenerationReferenceImage(reference_type=ASSET)` (`tools/video/veo_video.py:436-467`). [VERIFIED] Note: Google says Veo 3.1 Preview in the Gemini API was shut down 2026-10-22 and points to Gemini Omni Flash (aistudio.google.com/docs/video). [VERIFIED web] The repo tool may therefore target a retired endpoint; not tested here.
- Seedance: reference_to_video max 9 images for 2.0 and 30 for 2.5 (`tools/video/seedance_video.py:290-302`, `tools/video/seedance_ark.py:768-774`); the repo skill advises "one reference per element that must stay consistent" (`.agents/skills/seedance-2-5/SKILL.md`, "Reference limits"). [VERIFIED]
- Runway `reference_image_urls` (`tools/video/runway_video.py:185`); BFL `image_urls` multi-reference (`tools/graphics/bfl_image.py:39,51`); Gemini via fal multi-reference (`tools/graphics/gemini_fal_image.py:10`). [VERIFIED]
- ComfyUI: LoRAs only via a workflow that already contains the loader chain; record LoRA names/strengths as `workflow_model_stack` (`.agents/skills/comfyui/SKILL.md:55-65`). [VERIFIED]
- Prompt builder: 5 layers camera/movement/subject/lighting/style (`lib/shot_prompt_builder.py:1-12, 82-143`); there is no character layer, no reference-image binding, no negative/forbidden traits. [VERIFIED]
- Variation checker: structural shot-variety lints (`lib/variation_checker.py:26-160`); nothing about identity. [VERIFIED]
- Product continuity precedent: `skills/creative/commercial-product-video.md` separates invariants from creative variables (line 24), keeps reference roles explicit (22, 143), treats identity failure as blocking (129), and warns that frame sampling cannot prove absence of defects between samples (108). [VERIFIED] This is the right mental model for characters too.

### 1.5 Style and 3D

- Playbook schema: required identity, visual_language, typography, motion, audio, asset_generation, quality_rules; `asset_generation.consistency_anchors` required (`schemas/styles/playbook.schema.json`, asset_generation block); custom playbooks in `styles/custom/` (`styles/playbook_loader.py:20-23,81-83`); example anchors with hex values in `styles/anime-ghibli.yaml:72-78`. Playbooks have no version field and no character concept. [VERIFIED]
- `threejs_world` normalizes a seeded `world_spec` (`tools/graphics/threejs_world.py:428-430`) and explicitly is not for "Articulated characters" (line 113). [VERIFIED]
- `threejs_asset_catalog` stores license, license_url and `archive_sha256` per catalog (`tools/graphics/threejs_asset_catalog.py:29-51,153-167`). [VERIFIED] Good precedent for hashes.
- `blender_world` deterministic Blender assembly (`tools/graphics/blender_world.py:1`), portable Blender 4.5 path (28-29). [VERIFIED]

### 1.6 QA building blocks

- `visual_qa` operations are only review (frame extraction), probe, audio_levels (`tools/analysis/visual_qa.py:53-60`). Its docstring mentions caption occlusion and transition similarity checks (lines 6-7) but no such operation exists in the enum. [VERIFIED]
- `lib/clip_embedder.py` wraps `openai/clip-vit-base-patch32`, 512-d L2-normalised, GPU if available (lines 1-60). Used for corpus retrieval (`lib/corpus.py:41`), not for QA. [VERIFIED]
- `tools/analysis/video_understand.py` offers CLIP/BLIP-2/LLaVA describe/QA/classify (lines 1-5). [VERIFIED]
- `tools/analysis/face_tracker.py` uses MediaPipe face detection (line 34) - detection only, no identity embedding. [VERIFIED]
- `tools/analysis/frame_sampler.py`, `scene_detect.py` exist for sampling. [VERIFIED by listing]

---

## 2. Techniques and honest failure modes

### 2.1 Code-driven rigs (identity as data)

| Option | What it is | Consistency strength | Failure modes | Cost | Fit |
|---|---|---|---|---|---|
| Procedural canvas/SVG card rigs in Remotion (GoodSeed) | Characters drawn by code from data | Perfect palette/proportion repeatability; same frame renders identically | Anatomy and occlusion bugs (owner's integrity rules exist because of arms in tables, legs through chairs - `style_pack.md:44-52`); limited acting range; every new pose/prop is code; one-view cards limit camera angles | Free; agent time | Christian channel now; guide characters |
| OpenMontage SVG rig pipeline | `rig_plan` + `pose_library` + GSAP/Remotion | Deterministic | Current generator emits a template rig with estimated pivots and empty poses (section 1.1) - needs real art and pivots | Free | Simple guides, explainer mascots |
| Ink Puppet + CMU mocap | Proportion-agnostic ink figure driven by mocap | Deterministic; motion from real capture | Only the ink-doodle look; 12 clips (catalog) | Free; CMU free for commercial use [VERIFIED THIRD_PARTY_NOTICES] | Science/what-if explainer variant |
| Spine | Bone/mesh 2D rigging | Deterministic | Meshes and IK need Professional; runtime integration into Remotion is extra work [HYPOTHESIS] | Essential $69, Professional $379 one-time; Enterprise required above $500k revenue [VERIFIED esotericsoftware.com/spine-purchase] | If the owner wants hand-drawn rigs |
| Live2D Cubism | Deformer-based 2D puppets, VTuber standard | Deterministic | Front/three-quarter range only; video export from the editor needs no SDK contract [REPORTED live2d.com help] | Free for small-scale (under 10M JPY revenue) for SDK; editor licence separate [REPORTED] | Talking-head host for horror channel |
| Rive | Vector state-machine animation | Deterministic | Exports carry a splash screen on Free; paid seats for clean export [REPORTED rive.app pricing snippets]; not a film tool | about $9/seat/month (Cadet, annual) [REPORTED] | Lower thirds, UI-like elements |
| Moho Pro 14 | Smart Bones 2D rigs | Deterministic | Desktop app, not scriptable from the agent pipeline easily [HYPOTHESIS] | $399.99 one-time [REPORTED, multiple sources] | Not recommended (no automation path) |
| 3D: Blender, glTF in Three.js, VRM, Mixamo | Rigged meshes rendered by code | Deterministic geometry, any angle, relightable | Asset creation effort; owner rejected "rounded-primitive 3D look"; uncanny/cheap look risk with stock avatars; toon shading needed to match style | Blender free; Mixamo characters and animations royalty-free for commercial projects [REPORTED helpx.adobe.com Mixamo FAQ via search snippet; page returned 403 on fetch]; VRM metadata carries per-avatar commercial-use permission flags [REPORTED vrm.dev] | Recurring guide character in science channel; horror host |

Key point [HYPOTHESIS, consistent with the owner's experience]: code rigs move the consistency problem from "does it look like the same character" to "is the anatomy and occlusion correct in this pose", which is checkable with deterministic tests and contact sheets.

### 2.2 Reference-image conditioning in hosted generators

| System | Documented reference capacity | Consistency claim (source wording) | Failure modes / caveats |
|---|---|---|---|
| Kling VIDEO 3.0 Omni elements | Elements from multi-angle images (FAQ: up to 4 AI-generated multi-perspective images per subject) or a 3-8 s video; up to 7 images/elements per generation, 4 when a video is provided; images at least 300 px, max 10 MB; optional bound voice (5-30 s recording) [VERIFIED kling.ai Omni user guide, 2026-02-06] | "Regardless of how the camera moves, the element's features remain consistent"; "significant improvement in element consistency" vs O1 [REPORTED vendor] | No metric; element ids live in the vendor account (lock-in); voice binding inconsistent minimum (3 s vs 5 s) on the same page; repo deliberately does not create elements |
| Seedance 2.0 / 2.5 | 2.0: up to 9 images, 3 videos, 3 audio [VERIFIED seed.bytedance.com launch post 2026-02-12, via search summary]; 2.5: 30 images, 10 videos, 10 audio (repo skill) | "stable subject consistency, even in complex multi-character stories" [REPORTED vendor] | Repo skill warns large reference sets reduce coherence; 480p/720p on API routes (repo skill) |
| Gemini Omni Flash (`gemini-omni-1.2-flash`) | up to 6 reference images, up to 3 per character for up to 2 characters; 3-15 s; 9:16 supported; negative prompts not supported; SynthID on all output [VERIFIED aistudio.google.com/docs/omni] | keeps "character likeness, attire, and objects" consistent [REPORTED vendor] | Only 2 characters; no negative prompt so forbidden traits cannot be expressed negatively; Veo 3.1 Preview in Gemini API shut down 2026-10-22 [VERIFIED aistudio.google.com/docs/video] - provider churn is real |
| Runway References (Gen-4 image) | up to 3 reference images [REPORTED Runway Academy / Replicate page]; help article returned 403 | "consistent characters across lighting conditions, locations, and treatments" [REPORTED vendor, via search snippet] | Unverified current availability; image model, needs I2V step |
| Vidu reference-to-video | 1-3 to 1-7 images depending on version and gateway [REPORTED third-party gateways; official docs not found] | "Multi-Entity Consistency" [REPORTED] | Conflicting limits; official API page not reachable |

Shared failure modes [HYPOTHESIS, from vendor caveats and the product skill's checklist]: identity holds on the first frame but drifts mid-shot (hands, accessories, hair, clothing details); secondary characters inherit features of the primary; text, logos and small symbols are invented; style references leak into identity and vice versa when roles are not stated; colours shift under strong grading; profile and back views degrade when references are mostly frontal; very short or very long clips behave differently; outputs vary per call even with identical inputs; vendors deprecate models (Veo example), so references must be rebuildable.

### 2.3 Image models with multi-reference editing (keyframe stage)

| Model | Capacity | Licence / where | Notes |
|---|---|---|---|
| Gemini image ("Nano Banana") | up to 14 reference images total; characters up to 4 (Nano Banana 2.1) or 5 (Nano Banana Pro); objects up to 10/6; style refs up to 3 (Pro only); SynthID on all output [VERIFIED aistudio.google.com/docs/image-generation] | hosted | Nano Banana 2 Lite "Not optimized for multiple reference inputs" [VERIFIED] |
| FLUX.2 [pro]/[flex]/[max] | up to 8 refs via API, 10 in playground; [pro] API 9 MP total input+output; hex colour prompting [VERIFIED docs.bfl.ai/flux_2/flux2_overview] | hosted | Repo has `bfl_image` with `image_urls` |
| FLUX.2 [klein] 4B | up to 4 refs; Apache 2.0; ~13 GB VRAM, "RTX 3090/4070 and above" [VERIFIED docs.bfl.ai and huggingface.co/black-forest-labs/FLUX.2-klein-4B] | local on 16 GB card [ASSUMPTION: fits with the stated ~13 GB] | Only commercially licensed local FLUX.2 option; klein 9B is non-commercial [VERIFIED] |
| FLUX.1 Kontext | in-context editing; paper reports rivals "exhibit degradation in character consistency and stability across multiple turns" and introduces KontextBench (1026 pairs) [VERIFIED arXiv 2506.15742] | dev weights under FLUX [dev] Non-Commercial License | Iterative edit drift is a named failure mode |
| GPT Image (gpt-image-2.x) | multiple input images (example uses 4); masks apply to first image; no max stated [VERIFIED developers.openai.com image-generation guide] | hosted | Docs: "may occasionally struggle to maintain visual consistency for recurring characters or brand elements" [VERIFIED] |
| Qwen-Image-Edit-2509 | multi-image; "Optimal performance is currently achieved with 1 to 3 input images"; better facial/product identity preservation; native ControlNet (depth/edge/keypoint) [VERIFIED huggingface.co/Qwen/Qwen-Image-Edit-2509] | Apache 2.0 | Large model; local VRAM on 16 GB needs quantization [ASSUMPTION] |

### 2.4 Open adapters (ComfyUI): IP-Adapter, InstantID, PuLID

- IP-Adapter: ~22M-parameter decoupled cross-attention adapter; transfers to models fine-tuned from the same base [VERIFIED arXiv 2308.06721]. Failure modes [HYPOTHESIS/community]: copies composition and style along with identity; weak for exact costume details; base-model specific.
- InstantID: single face image, IdentityNet [VERIFIED arXiv 2401.07519]; but its face encoder is insightface `antelopev2`, which with the released checkpoints is "for non-commercial research purposes only" [VERIFIED github.com/instantX-research/InstantID; insightface README]. Not usable for monetized channels without a licence. Also face-only: useless for cartoon bean-heads and non-human characters [HYPOTHESIS].
- PuLID: tuning-free ID customization claiming better ID fidelity and editability [VERIFIED arXiv 2404.16022]; also face-ID based (insightface dependency is common in implementations [ASSUMPTION - verify per implementation]). Same licence and cartoon limitations.
- Conclusion: face-ID adapters target photoreal humans. Our channels are animated and faceless; they add licence risk for little benefit.

### 2.5 LoRA training

- When worth it [HYPOTHESIS]: a recurring generated character that appears in many episodes (horror host, a biblical figure in a generative style) where reference-only conditioning drifts; not worth it for one-off characters or for code-rigged characters.
- Cost (hosted, quoted): fal FLUX.2 trainer `0.0064 * steps` (1000 steps = $6.40), base FLUX.2 [dev] [VERIFIED fal.ai/models/fal-ai/flux-2-trainer]; fal FLUX.1 fast trainer about $2 per default run [REPORTED via search]. Data: typically a few dozen images [REPORTED].
- Local: ostris ai-toolkit states 24 GB minimum for FLUX.1 training [REPORTED via search of the official README]; Wan 2.2 14B video LoRA commonly reported at 24 GB+ [REPORTED]. A 16 GB 4070 Ti SUPER is therefore borderline for FLUX.1/Wan 14B; FLUX.2 [klein] 4B LoRA is the plausible local option (HF blog "Fine-tune FLUX.2 [klein] with a LoRA under 60 minutes" linked from the model card) [REPORTED; VRAM for training not verified].
- Licensing (critical): FLUX [dev] Non-Commercial License v2.0 (2025-11-25): outputs may be used commercially ("You may use Output for any purpose (including for commercial purposes)"), but use of the model "for revenue-generating activity" is not a Non-Commercial Purpose and restrictions apply to any Derivative (LoRA) [VERIFIED bfl.ai/legal/non-commercial-license-terms]. A monetized channel running FLUX dev locally is therefore likely outside the free licence [ASSUMPTION: legal reading, not legal advice]. Apache 2.0 bases (FLUX.2 klein 4B, Qwen-Image, Wan 2.2 [REPORTED]) avoid this.
- Failure modes: overfitting (same pose/expression every time), style bleeding, trigger-word leakage into other characters, base-model upgrade invalidates the LoRA (must retrain), dataset contamination by drifted images.

### 2.6 Pose libraries

- Existing: `pose_library` schema with poses, mouth shapes, action cycles; GoodSeed uses an expression table and procedural pose functions; Ink Theater uses named mocap clips. [VERIFIED]
- For generative paths a "pose library" is a set of approved keyframe stills per character and pose (or OpenPose/keypoint maps for ControlNet-capable models like Qwen-Image-Edit) [HYPOTHESIS].
- Failure modes: missing poses lead to improvised ones that break anatomy (the owner's sitting/lying issues, `style_pack.md:49`).

### 2.7 AI-based visual QA

- CLIP image embeddings (exists in repo) are weak at distinguishing different subjects of the same class; DreamBooth's authors prefer DINO for subject fidelity because "DINO is not trained to ignore differences between subjects of the same class" [VERIFIED arxiv.org/html/2208.12242].
- DINOv2: general-purpose self-supervised features; code and weights Apache 2.0 [VERIFIED arXiv 2304.07193; github.com/facebookresearch/dinov2].
- DreamSim: trained on human similarity judgments; "focuses heavily on foreground objects and semantic content" and is sensitive to colour and layout [VERIFIED arXiv 2306.09344]. Layout sensitivity means pose/camera changes lower the score even when identity is right [HYPOTHESIS].
- Face embeddings (ArcFace/insightface): useless for bean-heads and non-human characters; pretrained models non-commercial [VERIFIED insightface README].
- VLM judges: MLLM-as-a-Judge (ICML 2024) found human-like discernment in pairwise comparison but "significant divergence from human preferences in Scoring Evaluation and Batch Ranking", plus biases and hallucinations [VERIFIED arXiv 2402.04788]. Use VLMs for pairwise "same character? list differences" and checklist questions, not absolute scores.
- No metric proves absence of defects between sampled frames (`skills/creative/commercial-product-video.md:108`). Human review remains the final gate.

---

## 3. Fit per channel (budget USD 100-300/month, RTX 4070 Ti SUPER 16 GB)

### 3.1 Christian/biblical cartoon storytelling

- Recommended: code-driven rigs (extend roadhome2). Recurring biblical figures (e.g. a Jesus figure, apostles, a narrator child) become character packages with `rig.kind: code_card`. [HYPOTHESIS, aligned with owner's approved approach]
- Why: owner rejected image generation and a rounded-primitive 3D look (memory note); approved look is deterministic; many episodes reuse the same figures, so identity must be exact; cost ~0.
- Work needed: extract `Look`, `FACE`, `BUILD`, props and sets from the episode folder into a shared channel module + versioned packages; add a per-character turnaround and expression sheet rendered from code; integrate integrity checks.
- Sensitive-content note: recurring depictions of Jesus and other figures should have fixed design rules (no caricature, forbidden traits list) owner-approved once [HYPOTHESIS].
- Budget: near zero for visuals; spend goes to voice/music.

### 3.2 Horror/mystery cinematic stories

- Recommended: hybrid "keyframe-then-animate".
  1. Recurring host/narrator: either a code rig (Live2D-like or 3D toon host) or a generated character with a package + LoRA on an Apache base + provider reference sets. Faceless/silhouetted host is the cheapest consistent option (hood, shadowed face, distinct silhouette and prop) [HYPOTHESIS].
  2. One-off characters per episode: generate canonical stills with a multi-ref image model (Nano Banana / FLUX.2 / klein local), approve, then animate shots via image-to-video or reference-to-video (Kling Omni elements or Seedance multi-ref). Their package is episode-scoped (`scope: episode`) but still versioned so Shorts match.
  3. Recurring locations as location packages with plates and reference sets.
- Genre helps: darkness, fog, short cuts and partial framing hide drift; but horror needs faces for fear, so close-ups are the riskiest shots - keep them on stills with subtle motion or code-driven parallax [HYPOTHESIS].
- Budget: [ASSUMPTION] generated video at a few dollars per finished minute only if most shots are stills with motion; full generative video for every shot will exceed USD 300/month at regular long-form cadence. Cost model belongs to the budget research doc.

### 3.3 Science/history/what-if documentaries

- Recommended: environment-first and code-first: `threejs_world`, `blender_world`, Remotion diagrams, Manim; generated plates for historical scenes with location packages; optional recurring guide character as a simple code rig (SVG rig via the character-animation pipeline, or Ink Puppet for an explainer look).
- Consistency risks are mostly environment and object accuracy (same planet, same artefact, same map style) - handled by location/prop packages and the channel style package.

### 3.4 Shorts cut from long-form

- Shorts inherit the parent episode's `packages.lock.yaml` (spec section 6). Vertical reframing (`tools/video/auto_reframe.py` exists) changes framing, not identity; code-driven shots should be re-rendered at 1080x1920 rather than cropped where composition matters (GoodSeed format is vertical, `style_pack.md:10`) [HYPOTHESIS].

---

## 4. Package design (summary; full spec in `research/specs/character-package-spec.md`)

- Location: `studio/packages/<kind>/<id>/versions/<semver>/package.yaml` + `files.lock.json` in git; binaries in a gitignored content-addressed store `.studio-store/sha256/...`, referenced by sha256 (spec sections 2-3).
- Identity: stable ids `char.<channel>.<slug>`, file ids `<pkg>@<ver>/<role>/<name>`, sha256 is the true identity (spec 3).
- States: draft, candidate, approved, deprecated, retired; only the owner approves or retires (spec 4).
- Versioning: MAJOR = visible identity change, MINOR = additive, PATCH = no visual change (spec 5).
- Pinning: per-episode `packages.lock.yaml` written at proposal, logged in `decision_log`; mid-production MAJOR updates are never auto-adopted; Shorts inherit the parent lock (spec 6).
- Character fields: `design` is a verbatim `character_design.characters[]` item (id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints - exact 1:1 mapping to `schemas/artifacts/character_design.schema.json:27-37`), plus new identity/invariants/forbidden traits, palette with hex and delta-E tolerances, proportions (GoodSeed `BUILD`), sheets, wardrobe (GoodSeed `Look` spreads), voice binding, rig (references `rig_plan`/`pose_library` items), reference_sets per provider, LoRAs with base-model licence, gallery/anti-gallery, QA thresholds, per-file provenance and licence (spec 7).
- Provider independence: canonical sheets are the identity; Kling element ids, FLUX/Gemini reference orders, LoRAs are derived `reference_sets` with rebuild recipes and approval test clips (spec 8).

## 5. Other packages (summary)

- Location: identity, screen-direction rules, build kind (code set / world_spec with seed / Blender / plates), lighting presets (GoodSeed `LIGHTS`), canonical camera positions, scale, states, reference sets (spec 9).
- Props: invariants as in the product skill, palette, scale, draw module or GLB, holding rules, states (spec 10).
- Recurring visual elements: captions, titles, scripture cards, lower thirds, transition sets with no-repeat rule, fonts with licences, render test frames (spec 11).
- Channel style: `channel.yaml` points to a schema-valid playbook in `styles/custom/`, the human style pack (moved out of gitignored `projects/`), default pins, and a machine integrity checklist; explicit mapping from GoodSeed style_pack sections to playbook fields, with voice id and loudness kept in `channel.yaml` because the playbook `audio` block has no provider/voice-id field (spec 12).

---

## 6. Consistency QA procedure

Principle: deterministic checks first, embeddings second, VLM pairwise third, human last and always. Thresholds are calibrated per character from its own approved gallery, not set globally [HYPOTHESIS: cross-style absolute thresholds are not meaningful; no published threshold applies to cartoon characters].

### 6.1 Package approval (character/location/prop version -> approved)

1. Schema validation of `package.yaml` and the embedded `character_design` item (existing `validate_artifact` used in `tools/character/character_animation.py:861`). [EXISTS for artifacts]
2. Every file in `files.lock.json` exists in the store and hash matches; every file has provenance kind and licence; generated files have model, provider, terms URL. [PROPOSED]
3. Licence gate: reject bases/adapters flagged non-commercial (FLUX [dev], klein 9B, insightface models) for monetized channels. [PROPOSED]
4. Turnaround/expression sheets rendered and placed on a single contact sheet; owner approves (human gate). [PROPOSED]
5. For each reference set: one test generation per provider, scored by 6.2, owner approves. [PROPOSED]

### 6.2 Per-shot checks (generated shots)

| Check | Tool | Threshold (initial) | Action |
|---|---|---|---|
| Frames exist, resolution, duration | `visual_qa` probe/review (`tools/analysis/visual_qa.py:53-60`) [EXISTS] | exact | fail |
| Sample frames | `visual_qa` review / `frame_sampler` [EXISTS]: first, last, every 0.5 s, plus scene-detect boundaries | n/a | input to below |
| Character crop | [PROPOSED] detector or VLM bounding box; for code rigs the renderer can emit exact boxes | n/a | |
| Identity similarity | [PROPOSED] DINOv2 (Apache 2.0) cosine of crop vs. gallery centroid per view; CLIP ViT-B/32 (`lib/clip_embedder.py`) as fallback [EXISTS] | calibrate: threshold = 5th percentile of approved gallery self-similarity minus margin; flag below; also flag max-min spread within a shot (mid-shot drift) | revise if below, human if borderline |
| Palette | [PROPOSED] k-means dominant colours in the crop vs package palette, CIEDE2000 delta-E, after removing the scene grade where known | per-swatch tolerance in package (e.g. 6-10) | revise |
| Invariants and forbidden traits | [PROPOSED] VLM checklist per frame: "Is there a grey beard? navy cardigan? any glasses? any hat?" using `video_understand` (exists, local LLaVA/BLIP-2) or a hosted VLM | any forbidden trait = fail | revise |
| Pairwise identity | [PROPOSED] VLM pairwise "same character as reference A? list differences" (pairwise is the reliable mode per arXiv 2402.04788) | any listed difference in an invariant = human review | |
| Limb/anatomy integrity | VLM checklist from `style_pack.md:44-52` + human contact sheet | any defect = fail | fix without redesign (`style_pack.md:51`) |
| Text/logo hallucination | VLM "is there any text?" on frames where none is planned | any = fail | |

### 6.3 Per-shot checks (code-rigged shots)

- Deterministic unit tests on the rig [PROPOSED]: for each pose in the pose library and each seated/low/standing mode, render a still and assert geometric invariants (hand within wrist distance, feet y within floor tolerance, no limb polygon intersecting furniture volumes - the renderer knows both). This turns integrity rules into tests instead of visual hunting.
- Golden-image regression: render each package's canonical sheet; pixel or perceptual-hash diff against the approved sheet on every rig code change; any change requires a version bump (MAJOR if visible).
- Contact sheet: half-size preview + 2 fps contact sheet before final (existing owner rule `style_pack.md:52`, `_stills.mjs`).

### 6.4 Episode and cross-episode checks

- Lock file check at compose: every asset's package ref matches the lock; no deprecated/retired versions; Shorts lock equals parent lock. [PROPOSED]
- Cross-episode drift: embed 1 crop per character per episode into a gallery index; alert if the episode centroid moves away from the package centroid more than the calibrated threshold [PROPOSED].
- Record results in `character_qa_report` (needs new check fields; today only the 8 booleans in `schemas/artifacts/character_qa_report.schema.json:14-23`). [PROPOSED schema change]

### 6.5 Human review points

1. Package version approval (sheets + provider test clips).
2. First appearance of each character in each episode (keyframe gate - GoodSeed already gates "characters, voice, keyframes, rough cut and final", `style_pack.md:56`).
3. Every generated shot flagged borderline by automation.
4. Rough cut contact sheet.
5. Final render, half-size audit before full-resolution.

---

## 7. Gaps found in existing OpenMontage code

1. No persistent, versioned character store; characters live per project; `character_design.version` is const "1.0" with `additionalProperties: false` (`schemas/artifacts/character_design.schema.json:9,39,44`).
2. No per-character palette, proportions, voice, references or provenance fields in `character_design` (27-37).
3. `SvgRigBuilder` emits one fixed humanoid template with estimated pivots (`tools/character/character_animation.py:217-229,270`); `PoseLibraryBuilder` emits empty placeholder poses (335-344).
4. `CharacterAnimationReviewer.motion_detected` equals `actions_timed` (880): no real motion, identity, palette or anatomy check.
5. Index-based fallback colours (`_character_color`, 45-52) can change a character's colours when cast order changes.
6. `rig_plan.rig_type` has no 3D/Spine/Live2D/code-card values (`schemas/artifacts/rig_plan.schema.json:18`).
7. `shot_prompt_builder` has no character layer, reference binding, or negative traits (`lib/shot_prompt_builder.py:82-143`).
8. Reference-capable tools take raw URL/path lists; nothing maps "character X" to "these refs, in this order, for this provider".
9. Kling element creation intentionally absent (`.agents/skills/kling-official/SKILL.md:155-156`); element ids not tied to any character record.
10. `veo_video` reference path may target the Gemini API Veo 3.1 Preview that Google says was shut down 2026-10-22 [VERIFIED web; repo behaviour untested].
11. `visual_qa` docstring promises caption-occlusion and transition checks that are not implemented (`tools/analysis/visual_qa.py:6-7` vs 53-60).
12. CLIP embedder exists but is unused for QA and is the weaker choice for same-class identity (DreamBooth finding).
13. `asset_manifest` has no content hash or package reference.
14. Playbooks have no version field; GoodSeed style pack sits in gitignored `projects/` (`.gitignore:29`); roadhome2 is untracked and episode-specific (identity data mixed with one story's shot code).
15. Character QA skill's Playwright example launches a local browser (`.agents/skills/character-animation-qa/SKILL.md:24`), conflicting with the machine rule to attach to Windows Chrome over CDP.

---

## 8. Open questions for the owner

1. Approve moving GoodSeed identity data out of `roadhome2` into a shared channel module and versioned packages (git-tracked) - and making the style pack git-tracked?
2. Binary store: gitignored `.studio-store/` + off-machine backup, or Git LFS (quota cost)?
3. Horror host: code rig (Live2D/3D toon/silhouette) or generated character with a LoRA? Face shown or hidden?
4. Are hosted multi-ref video models (Kling Omni, Seedance) acceptable for the horror channel given the GoodSeed rejection of image generation was channel-specific?
5. Depiction rules for recurring biblical figures (especially Jesus): who approves the canonical design, and should it be MAJOR-locked for the life of the channel?
6. Is commercial licensing risk acceptable only for Apache/MIT/owned assets (my recommendation), excluding FLUX [dev]-family LoRAs and insightface-based adapters?
7. Who besides the owner (if anyone) may move packages to `approved`?
8. Should Shorts ever use newer package versions than their parent long-form (I recommend no)?

---

## Sources

Web (all accessed 2026-12-01):

1. Kling AI, "VIDEO 3.0 Omni model user guide", published 2026-02-06. https://kling.ai/quickstart/klingai-video-3-omni-model-user-guide [VERIFIED]
2. Kling API reference (Omni Video) page did not render content to the fetcher. https://kling.ai/document-api/apiReference/model/OmniVideo
3. WaveSpeedAI, Kling Elements / Elements Advanced API docs (third party). https://wavespeed.ai/docs/docs-api/kwaivgi/kwaivgi-kling-elements [REPORTED]
4. Google AI Studio docs, Video (Veo 3.1 Preview shutdown 2026-10-22). https://aistudio.google.com/docs/video (redirect from ai.google.dev/gemini-api/docs/video) [VERIFIED]
5. Google AI Studio docs, Gemini Omni Flash. https://aistudio.google.com/docs/omni [VERIFIED]
6. Google AI Studio docs, Image generation (Nano Banana reference limits). https://aistudio.google.com/docs/image-generation [VERIFIED]
7. Google Developers Blog, "Introducing Veo 3.1 and new creative capabilities in the Gemini API" (2025). https://developers.googleblog.com/en/introducing-veo-3-1-and-new-creative-capabilities-in-the-gemini-api/ [REPORTED via search]
8. Black Forest Labs, FLUX.2 overview. https://docs.bfl.ai/flux_2/flux2_overview [VERIFIED]
9. Black Forest Labs, FLUX.2 [klein] 4B model card. https://huggingface.co/black-forest-labs/FLUX.2-klein-4B [VERIFIED]
10. Black Forest Labs, FLUX [dev] Non-Commercial License v2.0, last updated 2025-11-25. https://bfl.ai/legal/non-commercial-license-terms [VERIFIED]
11. Labs et al., "FLUX.1 Kontext", arXiv 2506.15742, 2025-06-17. https://arxiv.org/abs/2506.15742 [VERIFIED]
12. OpenAI, Image generation guide. https://developers.openai.com/api/docs/guides/image-generation [VERIFIED]
13. Qwen, Qwen-Image-Edit-2509 model card (Apache 2.0). https://huggingface.co/Qwen/Qwen-Image-Edit-2509 [VERIFIED]
14. ByteDance Seed, "Seedance 2.0 Official Launch", 2026-02-12. https://seed.bytedance.com/en/blog/seedance-2-0-official-launch [REPORTED via search summary]
15. Runway, Gen-4 Image References Guide (403 on fetch). https://help.runwayml.com/hc/en-us/articles/40042718905875-Gen-4-Image-References-Guide ; Runway Academy https://academy.runwayml.com/tutorial/gen-4-references [REPORTED]
16. Vidu reference-to-video gateway docs (third party). https://fal.ai/models/fal-ai/vidu/q2/reference-to-video ; https://wavespeed.ai/docs/docs-api/vidu/q3/reference-to-video [REPORTED]
17. Ye et al., "IP-Adapter", arXiv 2308.06721, 2023-08-13. https://arxiv.org/abs/2308.06721 [VERIFIED]
18. Wang et al., "InstantID", arXiv 2401.07519, 2024-01-15. https://arxiv.org/abs/2401.07519 [VERIFIED]; repo licence note https://github.com/instantX-research/InstantID [VERIFIED]
19. Guo et al., "PuLID", arXiv 2404.16022, 2024-04-24. https://arxiv.org/abs/2404.16022 [VERIFIED]
20. InsightFace README (model licence). https://github.com/deepinsight/insightface [VERIFIED]
21. Ruiz et al., "DreamBooth", arXiv 2208.12242 (metrics section, DINO vs CLIP-I). https://arxiv.org/html/2208.12242 [VERIFIED]
22. Oquab et al., "DINOv2", arXiv 2304.07193, 2023-04-14. https://arxiv.org/abs/2304.07193 ; licence https://github.com/facebookresearch/dinov2 [VERIFIED]
23. Fu et al., "DreamSim", arXiv 2306.09344, 2023-06-15. https://arxiv.org/abs/2306.09344 [VERIFIED]
24. Radford et al., "CLIP", arXiv 2103.00020, 2021-02-26. https://arxiv.org/abs/2103.00020 [VERIFIED]
25. Chen et al., "MLLM-as-a-Judge", arXiv 2402.04788, 2024-02-07 (ICML 2024). https://arxiv.org/abs/2402.04788 [VERIFIED]
26. fal.ai, FLUX 2 Trainer pricing. https://fal.ai/models/fal-ai/flux-2-trainer/llms.txt [VERIFIED]; FLUX LoRA fast training https://fal.ai/models/fal-ai/flux-lora-fast-training [REPORTED via search]
27. ostris ai-toolkit README (24 GB for FLUX.1 training). https://github.com/ostris/ai-toolkit [REPORTED via search]
28. Wan 2.2 licensing/LoRA VRAM reports (third party). https://www.mindstudio.ai/blog/what-is-wan-2-2-video-open-source ; https://github.com/kohya-ss/musubi-tuner/discussions/455 [REPORTED]
29. Esoteric Software, Purchase Spine. https://esotericsoftware.com/spine-purchase [VERIFIED]
30. Live2D SDK licence help. https://www.live2d.com/en/sdk/license/ ; https://help.live2d.com/en/?p=2172 [REPORTED via search]
31. Rive pricing. https://rive.app/pricing [REPORTED via search]
32. Lost Marble, Moho. https://moho.lostmarble.com/upgrade [REPORTED via search]
33. Adobe, Mixamo FAQ (403 on fetch). https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html [REPORTED via search snippet]
34. VRM Consortium, VRM 1.0. https://vrm.dev/vrm1/ [REPORTED via search]
35. YouTube Help, Disclosing altered or synthetic content. https://support.google.com/youtube/answer/14328491 [REPORTED via search; animated content generally does not require disclosure]

Repo files (read 2026-12-01): `AGENT_GUIDE.md`, `pipeline_defs/character-animation.yaml`, `skills/pipelines/character-animation/character-design-director.md`, `tools/character/character_animation.py`, `schemas/artifacts/{character_design,rig_plan,pose_library,action_timeline,character_qa_report,asset_manifest}.schema.json`, `.agents/skills/{character-rigging,svg-character-animation,pose-library-design,character-animation-qa,canvas-procedural-animation,kling-official,seedance-2-5,comfyui}/SKILL.md`, `skills/creative/ink-theater.md`, `ink-theater/THIRD_PARTY_NOTICES.md`, `ink-theater/mocap/catalog.json`, `remotion-composer/src/roadhome2/{cast,toon,engine,story}.ts`, `remotion-composer/_stills.mjs`, `projects/the-road-home/deliverables/style_pack.md`, `tools/_kling/elements.py`, `tools/video/{kling_official_video,veo_video,seedance_video,seedance_ark,runway_video}.py`, `tools/graphics/{bfl_image,gemini_fal_image,threejs_world,threejs_asset_catalog,blender_world}.py`, `lib/{shot_prompt_builder,variation_checker,clip_embedder}.py`, `tools/analysis/{visual_qa,video_understand,face_tracker}.py`, `styles/*.yaml`, `styles/custom/sky-spectrum.yaml`, `styles/playbook_loader.py`, `schemas/styles/playbook.schema.json`, `skills/creative/commercial-product-video.md`, `.gitignore`.
