# Claude's independent position, round 1 (written before reading ChatGPT's round-1 answer)

## Preferred architecture: C, hybrid ("studio layer" on a private fork)
Shared OpenMontage pipelines and tools stay as they are. A thin studio layer is added in NEW directories only:

```
studio/                                   # committed (private fork); text only
  channels/<channel_id>/
    channel.yaml                          # identity, formats, cadence, default pipeline per format,
                                          # playbook ref, voice refs, compliance flags (MFK, AI disclosure default)
    bible.md                              # human-written channel bible (tone, audience, do/don't)
    learnings.md                          # analytics-derived learnings, human-approved
    publish.yaml                          # YouTube channel id, default category, playlists (NO secrets)
  registry/
    characters/<char_id>/<semver>/package.yaml (+ small refs <= ~2 MB, else media:// refs)
    environments/<env_id>/<semver>/package.yaml
    props/<prop_id>/<semver>/package.yaml
    voices/<voice_id>.yaml                # provider, voice id, model, settings, license
  episodes/<channel_id>/<episode_id>.yaml # episode manifest: long-form + derived shorts -> project ids,
                                          # pinned registry versions, status, publish refs
  schemas/*.schema.json                   # JSON Schemas for all of the above
styles/custom/<channel_id>.yaml           # channel playbook, reuses existing playbook schema
remotion-composer/src/channels/<channel_id>/   # channel animation kit (engine, cast, toon); episodes are data
tools/publishers/youtube_publish.py      # new BaseTool
tools/analysis/youtube_analytics.py      # new BaseTool
skills/studio/*.md                        # Layer-2 studio skills
.claude/skills/studio-*/SKILL.md          # thin Claude Code entry points that point to skills/studio
```
Large binaries: gitignored content-addressed store `studio_media/sha256/<ab>/<hash>.<ext>` (path from env STUDIO_MEDIA_ROOT, default inside repo but ignored); registries reference `media://sha256:<hash>`; optional off-site backup (rclone to B2/R2) later.
Episodes: still ordinary OpenMontage projects (`projects/<channel>-<episode>-<variant>/`), created with `init_project(series=<channel_id>)`. At kickoff the agent writes `artifacts/studio_lock.json` into the project: channel.yaml hash, playbook name+hash, character/env/prop/voice package versions, remotion kit git commit. This is the reproducibility pin.

## Key decisions
1. Private fork + new dirs, not a separate studio repo consuming OpenMontage. Reason: OpenMontage is not packaged as a library; manifests/skills use repo-relative paths; Remotion compositions must be inside the remotion-composer bundle (symlinked kits broke the bundler in practice). Risk: upstream merge conflicts in Root.tsx and docs; mitigation: keep upstream-file edits to a short allowlist.
2. Files + JSON Schema + a validator CLI, no database. Derived SQLite only later for analytics if needed.
3. No new pipelines at first. Channels choose among existing pipelines per format (GoodSeed: animation with a code-driven Remotion kit; DarkFrame: cinematic/hybrid; Beyond Reality: animated-explainer/documentary-montage). Channel differences live in channel.yaml + channel bible + playbook + kit, loaded by a studio skill. Add a dedicated pipeline only if a channel's stage sequence genuinely differs.
4. Package lifecycle: draft -> candidate -> approved -> deprecated -> retired. Only a human approval (recorded with date in package.yaml and in git history) moves to approved. Approved versions are immutable; changes create a new version. Episodes pin exact versions; a new version never affects an in-flight episode unless the operator re-pins (logged as a decision).
5. Per-provider reference sets inside the package (refs/<provider_family>/...), with model version and account binding (e.g. Kling element ids are account-bound and not portable). The canonical identity is the turnaround/expression sheet + text spec, not any provider artifact.
6. Publishing: one Google Cloud project, Desktop OAuth client, one refresh token per channel stored outside the repo (~/.config/openmontage-studio/youtube/<channel_id>.json, 0600), minimal scopes. Upload always as private, then schedule via publishAt after human approval. Idempotency key = episode_id + variant stored in publish_log and as a marker in the description/tag-free private field; before retry, list the channel's recent uploads to detect a completed upload. Per-channel lock file during upload.
7. Analytics: scheduled pull into gitignored `studio_data/analytics/<channel>/<yyyy-mm-dd>.json`; weekly review skill proposes learnings; the human approves what goes into learnings.md.
8. Concurrency: one writer per project directory; registries edited only between episodes (git commits); cost_log stays per project; monthly cross-project cost roll-up is a read-only report. Publishing serialized per channel.
9. Claude Code: project skills studio-channel (load one channel's context on demand), studio-episode, studio-package, studio-qa, studio-publish, studio-analytics; subagents: script-reviewer, compliance-reviewer, continuity-qa (read-only tools); hooks: block reads/writes of .env and token dirs, block git add of media and >5 MB files, require an approval marker before the publish tool runs.

## Concerns I want challenged
- Is a studio/ dir inside the fork the right boundary vs a separate repo with OpenMontage as a submodule?
- Is studio_lock.json in the project enough for reproducibility, or should the episode manifest be the single source of truth?
- Is a content-addressed store over-engineering for one operator vs plain folders + manifest hashes?
- Should Shorts derived from long-form be separate projects or variants inside one project?
