---
name: studio-library
description: Draft new library packages (characters, places, props, voices, music, overlays) for a studio channel, with golden frames in the media store. Never approves anything; approval is the owner's. Use when an episode needs a new recurring character or place, or when updating a package version.
---

# Studio library

Packages are the channel's reusable pieces. You draft them; only the owner approves them.

## Where
`studio/channels/<channel>/library/<kind>/<name>/<version>/package.yaml`
- `kind`: character, environment, prop, voice, music, sfx, element, font, lut.
- `version`: 1, 2, 3, ... An approved package never changes. Any change means a new version, with `supersedes` set and `identity_change` set honestly.
- Format: `studio/schemas/library_package.schema.json`. Spec: `research/specs/library-package-spec.md`.

## Steps
1. Build the asset in the channel kit (`remotion-composer/src/channels/<channel>/kit/`) or generate it (paid calls need the owner's OK).
2. Render golden frames (front, three-quarter, side, seated, key expressions) and store them:
   `python -m studio media put <file>` prints `media://sha256:...`
3. Write package.yaml:
   - `kit_binding` with path, symbol and the commit where the symbol exists.
   - `rights`: what is owned, what is licensed, and evidence. Set `commercial_clearance: pending` and list `clearance_needed` unless the evidence is already recorded. Never claim rights you have not checked.
   - `provenance`: project id, tools and models used.
4. Run `python -m studio validate`.
5. Build a review page (summary next to the golden frames) and open it with `win-chrome open`.
6. Give the owner the approval command; do not run it yourself:
   `python -m studio event approved <ref> --statement "<why>"`

## Rules
- Never write `studio/events/*.jsonl` yourself. Those are owner records.
- A new protagonist is a new character id, not a new version of an existing one.
- Keep the channel's integrity rules (director-notes.md) in every golden frame.
