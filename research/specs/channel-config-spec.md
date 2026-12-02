# Spec: channel configuration (`studio/channels/<id>/channel.yaml`)

Status: PROPOSAL. Schema file to be created: `studio/schemas/channel.schema.json` (JSON Schema 2020-12, `additionalProperties: false`).
Principle: permanent channel identity lives here; episode artifacts never do. No secrets in this file.

## Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| `schema_version` | string | yes | e.g. "1" |
| `id` | string `^[a-z][a-z0-9-]{1,31}$` | yes | Stable, never reused. Used in library ids `<id>:<kind>:<name>@<ver>` and as Backlot `series` |
| `display_name` | string | yes | Public channel name |
| `status` | enum `active`, `pilot`, `paused`, `retired` | yes | `retired`: validator blocks new dispatch, new projects and publication; pins, lineage and catalog retained (F13) |
| `language` | BCP-47 | yes | |
| `audience` | object | yes | `designation: general\|made_for_kids` [OWNER]; `description`; `per_release_check: true` (always true; validator enforces) |
| `ai_disclosure_default` | enum `none_stylized`, `required_realistic`, `per_release` | yes | See doc 03 |
| `playbook` | string | yes | Name resolvable by `styles/playbook_loader.load_playbook` (existing) |
| `kit` | object | no | `path` (under `remotion-composer/src/channels/<id>/`), `entry_template` |
| `docs` | object | yes | `bible: bible.md`, `director_notes: director-notes.md`, `learnings: learnings.md` |
| `formats` | map | yes | per format key (`short`, `long`): `aspect`, `max_seconds`, `workflows` (allowed pipeline names, e.g. `studio-animation`), `budget_envelope_usd`, `derivable_from` |
| `defaults` | object | yes | Pins for NEW episodes only: list of library refs (`goodseed:character:traveler@1`), `voices`, `music`, `elements` |
| `generation_routes` | list | yes | Routes this channel may use: `route_id` from the owner-owned `studio/routes.yaml` (which holds the billing classification), plus optional narrower `ceiling_usd_per_call` and `requires_binding`. A channel may narrow, never expand, a route's authority (F03). Routes not listed are ineligible |
| `qa` | object | yes | Named checks to run (`integrity_limbs`, `no_texture_clipping`, `caption_safe_area`, `loudness_-14lufs`, ...) and thresholds |
| `publish` | object | yes | `target_alias` (e.g. `yt-goodseed`), `expected_channel_id` (UC..., filled at enrollment), `default_category`, `playlists`, `default_visibility_on_upload: private` (constant) |
| `shared_clearances` | list | no | Cross-channel references the owner cleared: `ref`, `scope`, `approved_in` |

## Example (GoodSeed, values from the pilot's decision_log and style pack; illustrative, not yet approved)

```yaml
schema_version: "1"
id: goodseed
display_name: GoodSeed Stories
status: pilot
language: en
audience:
  designation: general          # owner decision 2026-12-01
  description: All-ages family storytelling; not child-directed packaging
  per_release_check: true
ai_disclosure_default: none_stylized
playbook: goodseed
kit:
  path: remotion-composer/src/channels/goodseed
  entry_template: remotion-composer/src/channels/goodseed/templates/episode-entry.tsx
docs:
  bible: bible.md
  director_notes: director-notes.md
  learnings: learnings.md
formats:
  short:
    aspect: "9:16"
    max_seconds: 60
    workflows: [studio-animation]
    budget_envelope_usd: 6.00
    derivable_from: [long]
  long:
    aspect: "16:9"
    max_seconds: 600
    workflows: [studio-animation]
    budget_envelope_usd: 25.00
defaults:
  library:
    - goodseed:character:traveler@1
    - goodseed:environment:estate@1
    - goodseed:element:verse-overlay@1
  voices: [goodseed:voice:narrator-jon@1]
generation_routes:
  - {route_id: elevenlabs_tts.eleven_v3, ceiling_usd_per_call: 1.00, requires_binding: true}
  - {route_id: music_gen.elevenlabs, ceiling_usd_per_call: 1.00, requires_binding: false}
qa:
  checks: [integrity_no_texture_clipping, integrity_limb_anatomy, caption_safe_area, loudness, black_frozen_frames, duration]
  preview: {scale: 0.5, contact_sheet_fps: 2}
publish:
  target_alias: yt-goodseed
  expected_channel_id: null      # filled during manual enrollment
  default_category: "Film & Animation"
  playlists: []
  default_visibility_on_upload: private
```

Budget and ceiling numbers above are placeholders until doc 09 is approved.

## Validation rules
1. `id` unique across `studio/channels/`; directory name equals `id`.
2. Every `defaults` ref resolves to an `approved` package in this channel or `studio/shared`, or to a cleared cross-channel ref.
3. Every workflow exists in `pipeline_defs/`.
4. `playbook` loads and validates with the existing playbook loader.
5. `publish.default_visibility_on_upload` must be `private`.
6. No key matching secret patterns (`key`, `token`, `secret`, `password`) anywhere.
