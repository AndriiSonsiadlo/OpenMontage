# Character Package Specification (proposal, v0.1 draft)

> **Superseded in part by `library-package-spec.md` and doc 11 (agreed decisions D3, D4).** Character design fields, reference sets and QA guidance here remain valid. Superseded: lifecycle is `candidate -> approved -> deprecated` with `rejected` as a review outcome and `revoked` as a blocking event (no `draft`/`retired` states); versions are positive integers with `identity_change`; layout is `studio/channels/<channel>/library/character/<name>/<version>/package.yaml` (not `studio/packages/...`).


Status: PROPOSAL. Nothing in this file exists in OpenMontage today unless it is cited as `path:line`.
Date: 2026-12-01. Companion to `research/05-character-and-visual-consistency.md`.

Labels: [EXISTS] = present in the repo (cited). [PROPOSED] = design in this spec. [ASSUMPTION] = unverified premise.

---

## 0. Design goals

1. One source of truth per recurring character, location, prop, recurring visual element and channel style.
2. Episodes pin exact package versions; a package change never silently alters an in-flight or published episode.
3. Identity survives provider changes: every provider-specific reference (Kling element id, FLUX/Gemini reference set, LoRA) is a derived, regenerable view of a provider-neutral canonical identity.
4. Every file has provenance and license; every binary has a content hash.
5. Reuse existing OpenMontage artifact schemas (`character_design`, `rig_plan`, `pose_library`, `asset_manifest`, playbook) instead of duplicating them.

---

## 1. What exists today (baseline, do not duplicate)

| Existing thing | Where | What it already holds | Limits relevant here |
|---|---|---|---|
| `character_design` artifact | `schemas/artifacts/character_design.schema.json:1-45` | `version` (const "1.0", line 9), optional `style` {visual_style, palette[], line_style, texture} (10-19), `characters[]` with id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints (27-37); `additionalProperties: false` on characters (39) and root (44) | No per-character palette, proportions, references, voice, wardrobe, versioning, provenance. Strict `additionalProperties:false` means new fields cannot be added without a schema change. |
| `rig_plan` | `schemas/artifacts/rig_plan.schema.json:15-51` | parts (id, kind, layer, asset_path, parent), joints (pivot, rotation range, scale range), layers, views, required_poses, required_actions, risks; rig_type enum svg_rig/canvas_procedural/lottie/hybrid (18) | No 3D (glTF/VRM) or Spine/Live2D/Rive rig types. |
| `pose_library` | `schemas/artifacts/pose_library.schema.json:15-33` | poses{} (description, parts, expression, hold_frames, transition; open props), mouth_shapes, action_cycles | Fine as-is for 2D. |
| `action_timeline` | `schemas/artifacts/action_timeline.schema.json:24-41` | per-scene timed actions with character_id, pose, emotion | No package version pin. |
| `character_qa_report` | `schemas/artifacts/character_qa_report.schema.json:12-30` | checks (schema_valid, assets_exist, pivots_defined, poses_defined, actions_timed, motion_detected, browser_preview_checked, frame_samples_checked), status pass/revise/fail | No identity-similarity, palette or integrity checks. |
| `asset_manifest` | `schemas/artifacts/asset_manifest.schema.json` (assets[] with id, type, path, source_tool, scene_id, prompt, seed, model, cost_usd, provider, license, original_url, quality_score) | Per-episode asset inventory with provenance | No content hash, no package back-reference. |
| Style playbook | `schemas/styles/playbook.schema.json` (required: identity, visual_language, typography, motion, audio, asset_generation, quality_rules); `asset_generation.consistency_anchors` required; loader reads `styles/custom/` (`styles/playbook_loader.py:23,81-83`) | Channel-level look | No character or location concept; no version field. |
| GoodSeed cast as code | `remotion-composer/src/roadhome2/cast.ts:15-26` (`Look` type and DANIEL / DANIEL_WORN / DANIEL_ROBE / FATHER / FRIEND_A / FRIEND_B hex colours), `toon.ts:232-252` (FACE expression table), `toon.ts:432-436` (BUILD proportions), `cast.ts:31-49` (extra expressions) | The approved identity data for the Christian channel | Lives inside one episode's source folder; no version, no provenance file. |
| GoodSeed style pack | `projects/the-road-home/deliverables/style_pack.md:1-56` | Look, palette, text, sound (voice id), integrity rules (44-52) | Inside gitignored `projects/` (`.gitignore:29`), so not version-controlled. |
| Kling element helper | `tools/_kling/elements.py:16-86` | normalizes `element_list`, read-only get/list, writes `{"provider":"kling_official","elements":[...]}` | Creation of elements intentionally not done (`.agents/skills/kling-official/SKILL.md:155-156`). |
| Reference-capable tools | `tools/video/kling_official_video.py:104-116`, `tools/video/veo_video.py:436-467`, `tools/video/seedance_video.py:290-302` (max 9 images for 2.0, 30 for 2.5), `tools/video/runway_video.py:185`, `tools/graphics/bfl_image.py:39,51` | Accept reference images per call | No shared notion of "which references belong to which character". |
| CLIP embedder | `lib/clip_embedder.py:1-60` (openai/clip-vit-base-patch32, 512-d, L2-normalised) | Usable for similarity scoring | Not wired into any QA tool. |
| Mocap catalog provenance | `ink-theater/mocap/catalog.json` (per-clip `source` e.g. "CMU 01_02"), `ink-theater/THIRD_PARTY_NOTICES.md` | Good provenance precedent | Ink Theater only. |
| Licensed asset catalog provenance | `tools/graphics/threejs_asset_catalog.py:29-51,153-167` (license, license_url, archive_sha256) | Good provenance/hash precedent | 3D catalogs only. |

---

## 2. Where packages live (binaries vs git)

[PROPOSED]

```
studio/                                   # git-tracked (small text only)
  registry.yaml                           # index of all packages + latest approved versions
  channels/<channel_id>/
    channel.yaml                          # channel style package (section 9)
  packages/
    characters/<char_id>/
      CHANGELOG.md
      versions/<semver>/package.yaml      # immutable once approved
      versions/<semver>/files.lock.json   # content-hash manifest of every file
    locations/<loc_id>/versions/<semver>/package.yaml
    props/<prop_id>/versions/<semver>/package.yaml
    elements/<element_id>/versions/<semver>/package.yaml   # titles, lower thirds, transitions
remotion-composer/src/channels/<channel_id>/   # git-tracked rig CODE (e.g. extracted roadhome2 cast/toon)
.studio-store/                            # gitignored content-addressed blob store
  sha256/ab/cd/<full-sha256>.<ext>        # every binary (png, webp, glb, wav, safetensors, mp4)
```

Rules:
- Text (YAML/JSON/TS/SVG under ~1 MB) lives in git. Binaries (PNG/WEBP turnarounds, GLB, LoRA `.safetensors`, voice samples, approved-shot MP4s) live in the content-addressed store and are referenced only by `sha256`.
- `.studio-store/` must be added to `.gitignore` and backed up off-machine (e.g. rclone to object storage) because it is not in git. [ASSUMPTION: owner accepts an external backup step; alternative is Git LFS, which costs storage/bandwidth quota on GitHub.]
- SVG rig parts are text and may live in git directly; they still get a hash entry.
- `projects/` remains gitignored and holds per-episode work only; it never holds the master copy of a recurring asset. This fixes the current situation where the GoodSeed style pack exists only under `projects/` (`.gitignore:29`).

---

## 3. Asset identity

[PROPOSED]

- Package id: `<kind>.<channel>.<slug>` e.g. `char.goodseed.father`, `loc.horror.lighthouse`, `prop.goodseed.robe`, `elem.goodseed.caption_style`. Lowercase, `[a-z0-9_]`, never reused after retirement.
- Package version: semver `MAJOR.MINOR.PATCH`.
- File id inside a package: `<package_id>@<version>/<role>/<name>` e.g. `char.goodseed.father@1.2.0/turnaround/front`.
- Every file entry: `{file_id, path_or_blob, sha256, bytes, mime, role, provenance, license}`. The `sha256` is the true identity; paths are conveniences.
- Derived files (renders of the rig, provider reference sheets) record `derived_from: [sha256...]` and `generator: {tool, tool_version, model, seed, params_hash}`.
- Naming: `<role>__<view|expr|variant>__v<pkgver>.<ext>`, e.g. `turnaround__front__v1.2.0.png`.

---

## 4. Approval states

[PROPOSED] Applies to package versions and to individual reference files.

| State | Meaning | Who may enter it | Allowed use |
|---|---|---|---|
| `draft` | Being authored | agent or owner | Sandbox and sample renders only |
| `candidate` | Complete, automated QA passed, awaiting human | agent (only if the automated checks in 05 doc section 6.1 pass) | Sample sub-stage, never publish |
| `approved` | Owner signed off; files frozen | owner only (human gate) | Any episode may pin |
| `deprecated` | Superseded; still valid for already-pinned episodes | owner, or agent proposing with owner confirm | New episodes must not pin; existing pins keep working; tooling warns |
| `retired` | Must not be used (license problem, rejected design) | owner only | Blocks render; episodes pinned to it fail preflight |

Transitions: draft -> candidate -> approved -> deprecated -> retired; candidate -> draft (QA fail or human revise); approved -> retired directly only for license/legal reasons. An approved version is immutable: any change creates a new version. State history is appended to `CHANGELOG.md` with date, actor, reason (mirrors the append-only rule for `decision_log` in `AGENT_GUIDE.md:117-121`).

---

## 5. Semantic versioning rules for a character

[PROPOSED]

- MAJOR: identity changes a viewer would notice across episodes: silhouette, proportions (`BUILD` values), base palette hex, face construction, species, voice id change. Old and new must not appear in the same episode.
- MINOR: additive and backward compatible: new expression, new pose, new wardrobe variant, new view, new provider reference set, new LoRA, extra approved shots.
- PATCH: no visual change: metadata, provenance fix, re-encoded file with identical pixels (hash changes are allowed only for derived files), typo in prompt fragment that does not alter generations materially.
- Provider reference sets have their own `ref_set_version` inside the package so a re-created Kling element (new id) is a MINOR bump, not MAJOR, as long as it was approved against the same canonical sheet.

---

## 6. Episode pinning and mid-production updates

[PROPOSED]

Each episode project gets `projects/<episode>/packages.lock.yaml`:

```yaml
lock_version: 1
channel: goodseed
style_package: style.goodseed@1.0.0
characters:
  char.goodseed.father: 1.2.0
  char.goodseed.son_daniel: 1.1.0
locations:
  loc.goodseed.farmhouse: 1.0.0
props:
  prop.goodseed.robe: 1.0.0
elements:
  elem.goodseed.captions: 1.0.0
resolved_at: 2026-12-01T10:00:00Z
resolved_by: proposal-stage
file_hashes_sha256: "<hash of the concatenated files.lock.json hashes>"
```

- Written at the proposal stage (after concept approval) and recorded as a `decision_log` entry (`category: "package_pin"`, one subject per package) so the Backlot board shows it.
- Every downstream generation call records the package id@version and reference set id it used in the `asset_manifest` entry (today the manifest has `model`, `seed`, `prompt`, `provider`, `license` but no package field; until the schema is extended, put it in `generation_summary` text). [EXISTS: fields listed in `schemas/artifacts/asset_manifest.schema.json`]
- Mid-production update policy:
  - PATCH released: episode may auto-adopt at any stage; agent notes it in decision_log.
  - MINOR released: adopt only if the episode needs the new item (e.g. new expression); requires appending a new `package_pin` decision; previously generated assets remain valid.
  - MAJOR released: never adopt mid-episode. Finish on the pinned version. Exception requires owner approval and re-generation of every shot containing that character (the lock file lists them via asset_manifest back-references).
  - Package deprecated mid-production: keep using it; warn. Package retired: block publish; escalate per `AGENT_GUIDE.md:148-158`.
- Shorts cut from a long-form episode inherit the parent episode's lock file unchanged (`parent_episode` field). A Short that adds new shots must still use the parent's pinned versions so the cut matches.
- Migration: a MAJOR version includes `MIGRATION.md` describing mapping (e.g. renamed expressions `relief_open -> grin_open`), and an optional machine map `migrate.yaml` (`expressions`, `poses`, `wardrobe` renames) that the agent applies to action timelines when an owner-approved re-pin happens.

---

## 7. Character package fields (`package.yaml`)

[PROPOSED]. Section `design` is a verbatim, schema-valid `character_design.characters[]` item so the existing pipeline consumes it unchanged.

```yaml
package_spec: "character/0.1"
id: char.goodseed.father
version: 1.2.0
state: approved                 # draft|candidate|approved|deprecated|retired
channel: goodseed
supersedes: 1.1.0
created: 2026-11-20
approved: {by: owner, at: 2026-11-30, gate: character_design}

# ---- 7.1 Mapped 1:1 to existing character_design.characters[] (schemas/artifacts/character_design.schema.json:27-37)
design:
  id: father                    # -> characters[].id
  display_name: The Father      # -> characters[].display_name
  role: "waiting father"        # -> characters[].role
  body_type: "stout adult bean-head card"   # -> characters[].body_type
  style: "flat ink bean-head card"          # -> characters[].style
  silhouette_notes: "round head, beard, cardigan widens torso"  # -> silhouette_notes
  required_emotions: [neutral, warm, sad, cry, joy, hope]       # -> required_emotions
  required_actions: [stand, walk, run, sit, hug, toast]         # -> required_actions
  required_views: [front, three_quarter_left, side_left, back]  # -> required_views
  props: [prop.goodseed.robe, prop.goodseed.ring]               # -> props (ids)
  constraints:                                                  # -> constraints
    - "hands never enter table volume when seated"

# ---- 7.2 Identity (new)
identity:
  species: human
  age_band: "60s"
  one_line: "grey-bearded farmer in navy cardigan over cream shirt"
  invariants:                    # must hold in every frame (from commercial-product-video invariants idea)
    - "grey beard #e3dfd7"
    - "navy cardigan #2f4a82 over cream shirt #f3e7cf"
    - "stout build"
  creative_variables: [lighting grade, pose, camera, background]
  forbidden_traits:              # negative traits; also feed negative prompts where supported
    - "glasses"
    - "hat"
    - "visible teeth when neutral"
    - "realistic skin texture"
    - "fifth finger"            # 4-finger cartoon hands (if that is the design)

# ---- 7.3 Palette (hex, named, role)
palette:
  skin:   {hex: "#f7d0ad", tolerance_delta_e: 6}
  top:    {hex: "#2f4a82", tolerance_delta_e: 8}
  shirt:  {hex: "#f3e7cf", tolerance_delta_e: 8}
  pants:  {hex: "#6e4a2c", tolerance_delta_e: 8}
  shoes:  {hex: "#4a2e1c", tolerance_delta_e: 10}
  hair:   {hex: "#bdb9b1", tolerance_delta_e: 8}
  beard:  {hex: "#e3dfd7", tolerance_delta_e: 8}
  outline:{hex: "#241726", tolerance_delta_e: 4}   # INK in toon.ts:9
  note: "Tolerances are measured on unlit reference renders, not graded frames."

# ---- 7.4 Proportions
proportions:
  unit: head_height
  build_ref: "toon.ts BUILD.stout"          # a: 118, torso: 1.15, legs: 1.32, tw: 0.92 (toon.ts:434)
  head_to_body: 3.47                        # 1 + torso + legs
  design_space: {w: 600, h: 1000, sole_y: 975}   # cast.ts header comment
  measured_on: "turnaround__front"

# ---- 7.5 Canonical sheets (blob refs)
sheets:
  turnaround: [front, three_quarter_left, side_left, back, three_quarter_right]   # file ids
  expression_sheet: [neutral, warm, sad, cry, joy, hope, plead, ashamed]
  hands_sheet: [open, fist, point, hold_prop]
  lineup: "lineup__cast__v1.2.0.png"       # height comparison with other cast
  generated_by: "rig render (Remotion stills) at scale 1.0, neutral light"

# ---- 7.6 Wardrobe variants
wardrobe:
  default: {palette_overrides: {}}
  robe_feast: {palette_overrides: {top: "#7d2436"}, add_props: [prop.goodseed.ring], allowed_scenes: [feast]}
  # mirrors cast.ts DANIEL / DANIEL_WORN / DANIEL_ROBE pattern (cast.ts:20-24)

# ---- 7.7 Voice binding
voice:
  role: dialogue                 # narrator|dialogue|none
  provider: elevenlabs
  voice_id: "<id>"
  model: eleven_v3
  settings: {stability: 0.5, similarity_boost: 0.8, style: 0.25}
  allowed_tags: ["[quietly]", "[warmly]", "[softly]"]
  reference_line_audio: {sha256: "...", text: "My son was lost, and is found."}
  fallback: {provider: azure_tts, voice: "<name>", note: "only with owner approval; MAJOR change"}
  pronunciation: {}             # name -> IPA or alias

# ---- 7.8 Rig assets (reuse rig_plan / pose_library)
rig:
  kind: code_card                # code_card | svg_rig | spine | live2d | rive | gltf | vrm | none
  code_module: "remotion-composer/src/channels/goodseed/cast.ts#FATHER"   # for GoodSeed
  rig_plan: "rig_plan.json"      # schema-valid rig_plan.characters[] item, when kind == svg_rig
  pose_library: "pose_library.json"   # schema-valid pose_library.characters[] item
  expression_table: "expressions.json" # export of FACE entries used (toon.ts:237, cast.ts:31)
  mocap_clips: []                # ink-theater catalog names when applicable
  render_preset: {light: DEF_LIGHT, seed: 3}

# ---- 7.9 Per-provider reference sets (derived views; section 8)
reference_sets: [...]

# ---- 7.10 LoRA (optional)
loras:
  - id: lora.goodseed.father.flux2klein4b.v1
    base_model: "FLUX.2 [klein] 4B"
    base_model_license: "Apache-2.0"
    trigger: "gsfather"
    file: {sha256: "...", bytes: 0}
    train: {tool: "<trainer>", steps: 0, dataset_file_ids: [...], cost_usd: 0}
    strength_range: [0.6, 0.9]
    state: candidate

# ---- 7.11 Approved-shot gallery (positives for QA)
gallery:
  - {file: "...", sha256: "...", episode: the-road-home, shot: sh13a, view: front, expr: joy, light: golden}
anti_gallery:                    # known-bad examples (drift, clipping) used as negatives for QA calibration
  - {file: "...", defect: "arm inside table"}

# ---- 7.12 QA thresholds (procedure: 05 doc section 6)
qa:
  embedding_model: "dinov2 (proposed) | clip-vit-b32 (exists: lib/clip_embedder.py)"
  min_sim_to_gallery_centroid: null   # calibrated per character, see 05 doc section 6
  palette_max_delta_e: 8
  vlm_checklist: [invariants, forbidden_traits, limb_integrity]
  human_review: [first_use_in_episode, any_generated_shot, final]

# ---- 7.13 Provenance & license (every file)
files: files.lock.json
```

`files.lock.json` entries:

```json
{"file_id": "char.goodseed.father@1.2.0/turnaround/front",
 "sha256": "…", "bytes": 182334, "mime": "image/png", "store": "blob",
 "role": "turnaround", "view": "front",
 "provenance": {"kind": "rig_render", "tool": "remotion renderStill", "source": "remotion-composer/src/channels/goodseed/cast.ts@<git sha>",
                "model": null, "seed": 3, "created": "2026-11-30", "author": "owner+agent"},
 "license": {"spdx": "LicenseRef-Owner-Original", "third_party": [{"name": "toon.ts helpers", "spdx": "MIT", "source": "mromidev/claude-animated-shorts"}]},
 "state": "approved"}
```

Provenance `kind` enum: `hand_authored | rig_render | generated | edited_generated | stock | mocap | voice_recording | trained_model`. For `generated`, `model`, `provider`, `prompt`, `seed`, and the provider's terms URL with access date are mandatory.

---

## 8. Per-provider reference sets (provider-neutral identity)

[PROPOSED] Canonical identity = the approved turnaround + expression sheet + palette + invariants. Everything provider-specific is a derived `reference_set` that can be rebuilt from the canonical sheets when a provider changes or deprecates a model.

```yaml
reference_sets:
  - id: rs.kling_v3_omni.1
    provider: kling_official
    model: "kling video 3.0 omni"
    kind: provider_element           # provider_element | image_refs | lora | ip_adapter | none
    ref_set_version: 1
    provider_handles: {element_id: 123456, created: 2026-12-01, account: "<alias>"}
    built_from: [turnaround/front, turnaround/three_quarter_left, turnaround/side_left, turnaround/back]
    limits_snapshot: {max_images_or_elements_per_gen: 7, source: "kling.ai Omni user guide, 2026-02-06"}
    prompt_fragment: "<<<element_1>>> the father, grey beard, navy cardigan"
    negative_fragment: "glasses, hat"
    approved_test_clip: {sha256: "..."}
    state: approved
    expires_or_review_by: 2027-03-01
  - id: rs.flux2.1
    provider: bfl
    model: "flux-2-pro"
    kind: image_refs
    order: [turnaround/front, expression/neutral, turnaround/side_left]   # order matters for index-addressed prompts
    max_refs_snapshot: {api: 8, source: "docs.bfl.ai/flux_2/flux2_overview, accessed 2026-12-01"}
    prompt_fragment: "the character from image 1 ..."
    state: candidate
  - id: rs.nanobanana21.1
    provider: gemini
    model: gemini-nano-banana-2.1
    kind: image_refs
    max_character_refs_snapshot: 4
  - id: rs.seedance25.1
    provider: seedance
    model: "2.5"
    kind: image_refs
```

Rules:
- Provider handles (Kling element ids, uploaded file ids, URLs) are recorded but treated as caches: they can disappear. The rebuild recipe (`built_from` + prompt fragment) is the durable part.
- A reference set is approved only after a test generation passes the 05 doc section 6.2 checks; the test output goes into `approved_test_clip`.
- When a provider model is shut down (example: Veo 3.1 Preview in the Gemini API shut down 2026-10-22 per aistudio.google.com/docs/video, accessed 2026-12-01), the set moves to `retired` and a new set is built from the canonical sheets; the character version gets a MINOR bump.
- The existing Kling helper already writes `{"provider": "kling_official", "elements": [...]}` (`tools/_kling/elements.py:76-86`); that file becomes the `provider_handles` source for `kind: provider_element`.

---

## 9. Environment / location package (brief)

[PROPOSED] `studio/packages/locations/<id>/versions/<semver>/package.yaml`

- identity: name, one_line, era/geography, `screen_direction` rule (e.g. GoodSeed "home is always screen-left", `story.ts:3`), invariants, forbidden_traits.
- build: `kind: threejs_set | blender_world | threejs_world_spec | painted_plate | generated_plate`; for code sets the module + function (e.g. a set inside `engine.ts`'s `this.sets` map, `engine.ts:127`); for `threejs_world` the full `world_spec` with `seed` (`tools/graphics/threejs_world.py:428-430`); asset catalog ids with license and archive hash (`tools/graphics/threejs_asset_catalog.py:153-167`).
- lighting presets: named, by reference to a channel lighting table (GoodSeed `LIGHTS` in `engine.ts:64-82`) plus allowed presets for this location.
- canonical views: establishing, reverse, 2-3 standard camera positions with pos/look/fov (matches story.ts camera objects), plates rendered from them.
- reference_sets per provider (as section 8) for generated plates.
- scale: metres per unit, standard character height (engine.ts comment: a standing card is about 1.75 m, `engine.ts:182`).
- states: e.g. `farmhouse.day`, `farmhouse.feast_night` as variants.

## 10. Prop package (brief)

- identity, invariants (from `skills/creative/commercial-product-video.md:24` list: silhouette, proportions, colourway, parts), palette, scale relative to character hands, draw module (e.g. `drawProp` kinds in `cast.ts:54-55`) or GLB, holding rules (which hand, `over: true` cases), states (open/closed), reference_sets.

## 11. Recurring visual element package (titles, lower thirds, captions, transitions)

- `kind: caption_style | title_card | lower_third | scripture_card | transition_set | end_card`.
- Fonts (family, weight, files with license; e.g. Nunito 900, Lora italic from style_pack.md:32-33), colours, stroke, timing (e.g. scripture ~6 s), motion spec, component path (Remotion/HyperFrames), render test frame hashes.
- `transition_set` holds the catalogue of allowed effects and a no-repeat rule (GoodSeed `TR` table, `story.ts:445-473`, rule at `style_pack.md:24`).

## 12. Channel visual style package

- `studio/channels/<id>/channel.yaml` points to: a schema-valid playbook in `styles/custom/<id>.yaml` (validated by `schemas/styles/playbook.schema.json`; loader `styles/playbook_loader.py:37-41`), plus `style_pack.md` (the human-readable bible, moved from `projects/the-road-home/deliverables/style_pack.md`), plus the list of default package pins (cast, locations, elements), plus integrity rules as a machine checklist.
- Mapping GoodSeed style_pack sections -> playbook fields: Look/Palette -> `visual_language.color_palette` and `asset_generation.consistency_anchors`; Text -> `typography`; Motion and transitions -> `motion.transitions`, `motion.pacing_rules.max_scene_hold_seconds` (3 s rule); Sound -> `audio`; Integrity rules -> `quality_rules`. Voice id, LUFS targets and engine path have no playbook field (playbook `audio` has voice_style but no provider/voice_id) and stay in `channel.yaml`.
- Version the channel style package like characters; MAJOR = look change that would make old and new episodes look like different shows.

## 13. Required schema changes (to implement later; not done)

1. `character_design.schema.json`: add optional `package_ref` {id, version} per character (needs schema edit because of `additionalProperties:false` at line 39). Alternative without schema change: keep package data outside and put `package_ref` in root `metadata` (line 42, open object).
2. `asset_manifest.schema.json`: add `package_refs[]`, `reference_set_id`, `sha256`.
3. `rig_plan.schema.json:18`: extend `rig_type` enum with `code_card`, `spine`, `live2d`, `rive`, `gltf`, `vrm`.
4. `character_qa_report.schema.json`: add `identity_similarity`, `palette_delta_e`, `integrity_checklist`, `vlm_judgement` checks.
5. New schemas: `character_package.schema.json`, `location_package.schema.json`, `prop_package.schema.json`, `visual_element_package.schema.json`, `packages_lock.schema.json`.
