# Spec: episode lock, lineage, editorial decisions, catalog entry

Status: PROPOSAL. An "episode" is an ordinary OpenMontage project (`~/studio-data/projects/<project-id>/`) plus studio sidecars in `<project>/studio/`. There is no second editable episode manifest (decision D6): the committed catalog is generated.

## Project id
`<channel>-<slug>[-s<n>]` (e.g. `goodseed-prodigal-son`, `goodseed-prodigal-son-s1`). Path-safe, globally unique across channels and archives (validator). The prefix is a convenience; authority is `episode.lock.json.channel_id`.

## `studio/episode.lock.json` (written at proposal approval; revisions archived as `studio/locks/r<N>.json`)

| Field | Notes |
|---|---|
| `schema_version` | |
| `project_id`, `channel_id`, `format` (`short`/`long`) | |
| `revision`, `previous_lock_digest` | r0 = pre-lock provenance record (research, auditions, paid tests before proposal approval; F06); r1 written at proposal approval |
| `workflow` | `{pipeline: "studio-animation", manifest_digest}` |
| `repo` | `{commit, dirty: false}`; approval gates refuse a dirty baseline |
| `channel_yaml_digest` | |
| `playbook` | `{name, digest}` |
| `kit` | `{path, commit}`; renders run from an isolated git worktree at this commit, never from mutable `main` (F05) |
| `render_env` | finalized in the lock revision written at rough-cut approval: `{entry_digest, props_digest, public_dir_digest, package_lock_digest, remotion_version, node_version, fonts: [digests]}`; the episode entry and props are archived to the media store (F05) |
| `pins` | list of `{ref, content_digest}` from the library |
| `bindings` | `{binding_id, binding_digest}` per provider binding used (F07) |
| `unresolved` | list of pins still to decide; dependent stages blocked |
| `budget_envelope_usd` | |
| `parent` | for derivatives: `{project_id, master_digest}` |
| `reason`, `approval_ref`, `affected_stages` | required for revisions > 1 |
| `created_at` | |

## `studio/takes.jsonl` (F07)
One line per generated take, keyed by stock `asset_manifest.id` (including unpromoted takes): `{asset_id, intent_key, op_id, binding_id, binding_digest, account_alias, input_digests, prompt_digest or prompt_text_ref, settings, seed (if supported), model_reported, output_digest, outcome}`. This is the complete generation provenance; `asset_manifest` keeps its stock fields.

## `studio/continuity.json` (F07)
Per scene/shot id, only facts that matter to the cut: wardrobe/state, prop ownership and hand, location, time/light, screen direction, intended changes. The continuity reviewer checks adjacent shots against it; a model switch between adjacent shots is flagged.

## `studio/lineage.json` (derivatives only)
`{parent_project_id, parent_master_digest, segments: [{source_start_s, source_end_s, scene_ids, asset_ids}], reframe: authored_camera|crop_reviewed, new_elements: [vo, hook, music]}`. Parent recuts never overwrite children.

## `studio/editorial_decisions.json`
For decisions outside the stock `decision_log.category` enum (e.g. ending, transitions). Same shape as decision_log items plus `category` free text; stock decision_log stays schema-valid.

## `studio/approvals/<gate>-<n>.json`
`{gate: voice_audition|design_sheet|keyframes_cost|paid_batch|rough_cut|release, authorization_revision (release: git commit of the event record checked, F04), subject_digests: {...}, preview_digest, scope, ceiling_usd, approved_by: owner, at, statement}`. Material input changes invalidate it (validator recomputes digests).

Gate ownership (F06): concept = stock `proposal` checkpoint; script = stock `script` checkpoint; scene plan = stock `scene_plan` checkpoint; per-scene assets = stock `assets` checkpoint; voice audition, design sheet, keyframes+cost, paid batches, rough cut, release = studio receipts above. Library promotion = owner event record (library spec). On one OS identity all of these are ADVISORY (F01).

## Catalog entry (GENERATED) `studio/channels/<channel>/catalog/<project-id>.json`
`{project_id, channel_id, format, title, lock_digest, parent_project_id, milestone, milestone_as_of, published: [{platform, video_id, channel_id, recorded_at}]}`. `source_state: live|archived|missing`. Built by `python -m studio catalog build`; `--check` regenerates and diffs; a missing source FAILS the check and never removes published history (F13). Mismatch with source records is an error to reconcile, never "latest wins". If the workspace archive is lost the entry still identifies the episode but cannot restore it.

## Relationship to stock artifacts
- `project.json` unchanged (`series` = channel id).
- `asset_manifest` unchanged: generated takes and provenance; complete generation provenance (input digests, binding, prompt, settings) goes to `studio/takes.jsonl` keyed by asset id.
- `publish_log` unchanged: one entry per confirmed upload (status, video_id, url, visibility, metadata_used).
- `decision_log` unchanged and schema-valid.

Release audit (F04): a release receipt records `authorization_revision`. Test: a revocation committed after the pin blocks the next release of that pin, while the earlier publication remains auditable against the authorization revision recorded in its own receipt.
