# Spec: library packages (asset, character, environment, prop, voice, music, element registry)

Status: PROPOSAL. Supersedes the lifecycle and layout sections of `character-package-spec.md` where they differ (agreed decisions D3, D4 in `_consult/agreement-ledger.md`). Character-specific design fields remain as defined in `character-package-spec.md`.

## Identity and layout
- Reference: `<channel>:<kind>:<name>@<version>`; `channel` is a channel id or `shared`.
- `kind` in: `character`, `environment`, `prop`, `voice`, `music`, `sfx`, `element` (titles, lower thirds, verse overlay, transitions), `font`, `lut`.
- Path: `studio/channels/<channel>/library/<kind>/<name>/<version>/package.yaml` or `studio/shared/library/<kind>/<name>/<version>/package.yaml`, where `<kind>` is the singular kind value (e.g. `library/character/traveler/1/`).
- `version`: positive integer. A new version for any change to approved content. (Semver adds little for art; "major" identity changes are flagged by `identity_change: true`.)

## package.yaml fields

| Field | Required | Notes |
|---|---|---|
| `schema_version` | yes | |
| `ref` | yes | Must equal the path-derived reference |
| `state` | derived | NOT stored in package.yaml (F04). Derived from the owner-controlled event record: no event = candidate; `approved`, `deprecated`, `revoked` events |
| `identity_change` | yes | true if visibly different identity from previous version |
| `supersedes` | no | previous version ref |
| `summary` | yes | one paragraph |
| `design` | yes | kind-specific; for `character` it maps 1:1 to `character_design.characters[]` (id, display_name, role, body_type, style, silhouette_notes, required_emotions, required_actions, required_views, props, constraints) plus `palette` (hex), `proportions`, `wardrobe_variants`, `forbidden_changes` |
| `media` | yes | list of `{role, ref: "media://sha256:<hex>", mime, bytes, width, height}`; roles e.g. `turnaround`, `expression_sheet`, `golden_frame`, `audition`, `master` |
| `kit_binding` | no | for code-driven identities: kit path + exported symbol + kit commit at approval |
| `provider_bindings` | no | list, each with its own `binding_digest` (F07): `{binding_id, provider, account_alias, model, model_version_reported, tool, mode, reference_media: [refs], transforms, prompt_adapter: "<template>@<ver>", provider_subject_id, account_bound: bool, approved_domains: [portrait, full_body_static, full_body_motion, seated, prop_interaction], calibration_media: [refs]}` |
| `voice` | kind=voice | `provider, voice_id, model, settings, pronunciation_lexicon, consent_and_license` |
| `rights` | yes | `source` (generated/owned/licensed/CC0), `license`, `license_url_or_evidence`, `commercial_use: true`, `attribution`, `expires`, `restrictions` |
| `qa` | no | thresholds, e.g. embedding similarity floor vs golden frames |
| `provenance` | yes | creating project id, asset_manifest ids, tools/models used |
| (no `approval`/`events` fields) | - | Approval, deprecation, revocation and review rejections are events in a separate owner-controlled record keyed by `content_digest` (see Authority below) |

`content_digest` = `"sha256:" + sha256(json.dumps({"package": <parsed package.yaml>, "media": <sorted media refs>}, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))`. FROZEN 2026-12-03 (`studio/library.py`, pinned by a test). This is simpler than RFC 8785, which the first draft named; the two differ only for numbers such as `1.0`, and changing the method later would break every approval. package.yaml contains only immutable content, so lifecycle events never change the digest and existing pins stay valid (F04).

## Authority (F01, F04)
- Events live in `studio/events/<channel>.jsonl` (append-only): `{event: approved|deprecated|revoked|rejected_review, subject: <ref>, content_digest, at, by: owner, statement}`.
- Validation checks historical content against the episode pin AND current authorization against the latest event record (a later revocation blocks generation and release even for old pins).
- On a single OS identity these records are tamper-evident only by git history review, so they are ADVISORY. They become enforced only if events are written by an identity the agent cannot operate: owner-signed commits with a hardware key (H3) or a separate OS account/device (H4).

## Lifecycle
- `candidate`: drafted by agent or owner. Usable only in projects explicitly marked exploratory.
- `approved`: owner event only. package.yaml immutable thereafter (validator recomputes `content_digest`).
- `deprecated`: not selectable for new defaults; existing pins remain valid.
- `revoked` event: blocks new generation and release for every pin of this version, regardless of signatures.
- `rejected`: recorded as a review outcome; package may stay as a candidate record or be deleted before approval.

## Rules
1. Episode locks may only pin `approved` (or `deprecated` if already pinned) versions in their own channel or `shared`, or cleared cross-channel refs.
2. A provider binding is usable only for its `approved_domains`. A route without a binding for a required identity is ineligible; no silent fallback.
3. Account-bound subject ids (e.g. Kling elements) must be rebuildable from `reference_media`.
4. Shared items need `rights.commercial_use: true` and a studio-wide `scope`.

## Media store
- `~/studio-data/media/sha256/<first2>/<digest>.<ext>`, files read-only after write.
- `python -m studio media put <file>` -> digest; `verify` rehashes; `materialize <ref> <project>/assets/...` copies (never hard-links) into project paths for stock tools.
