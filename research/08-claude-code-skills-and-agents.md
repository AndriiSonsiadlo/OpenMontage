# 08 - Claude Code skills, subagents, hooks and MCP for the studio

Status: research and design only. Nothing was installed, removed, created or reconfigured. All drafts below live in this document only.
Date of research: 2026-12-01. Doc pages fetched on that date from code.claude.com (no page carried a visible "last updated" date, so every doc citation is dated by fetch date).
Related: `research/11-recommended-architecture.md` section 8 (agreed design), `research/_consult/agreement-ledger.md` (D11-D14, D17, D20).

Labels: [VERIFIED] = read in an official doc page or observed directly on this machine; [REPORTED] = third-party listing or search result not independently checked; [ASSUMPTION] = reasoned but not tested; [HYPOTHESIS] = proposal to be tested.

Note on tooling: the "Claude Docs" MCP connector available in this session is a claude.ai document editor, not a Claude Code documentation search, so it was not used. All doc facts come from WebFetch of code.claude.com.

---

## 1. How the Claude Code mechanisms work today (official docs, fetched 2026-12-01)

### 1.1 Skills

Source: https://code.claude.com/docs/en/skills

- Location and scope [VERIFIED]: enterprise (managed settings dir `.claude/skills/`), personal `~/.claude/skills/<name>/SKILL.md`, project `.claude/skills/<name>/SKILL.md` (committable), nested `<subdir>/.claude/skills/` (loads when Claude first reads or edits a file in that subdirectory), `--add-dir` directories, plugin `<plugin>/skills/<name>/SKILL.md` (invoked as `/plugin:skill`), and claude.ai-synced skills in `~/.claude/skills/synced/`.
- Precedence on name conflict [VERIFIED]: enterprise > personal > project. A skill beats a `.claude/commands/` file of the same name. Plugin skills are namespaced and do not conflict. A symlinked skill folder is read from its target and "loaded once even if several locations point at the same target".
- Frontmatter [VERIFIED]: `name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `agent`, `background`, `hooks`, `paths`, `shell`, plus pass-through `metadata`, `license`, `compatibility`. Unknown fields are ignored silently.
  - `allowed-tools` only pre-approves tools for the invoking turn and "does not restrict other tools"; it clears on the next user message. `disallowed-tools` removes tools while the skill is active.
  - `disable-model-invocation: true`: only the user can invoke; the description is NOT in context; it cannot be preloaded into subagents or used by scheduled tasks.
  - `user-invocable: false`: hidden from `/` menu, Claude can still invoke.
  - `context: fork` + `agent: <type>` runs the skill as a subagent prompt; the subagent does not see conversation history; forked skills run in the background by default (`background: false` to wait).
  - `paths`: glob patterns that activate the skill only when Claude touches matching files.
- Progressive disclosure [VERIFIED]: at startup only names + descriptions are in context; the rendered SKILL.md enters the conversation when invoked and is never re-read. After compaction, the latest invocation of each skill is re-attached, first 5,000 tokens each, 25,000 tokens combined, most recent first.
- Description budget [VERIFIED]: each entry (`description` + `when_to_use`) is capped at 1,536 characters (`skillListingMaxDescChars`). The whole listing budget "scales at 1% of the model's context window"; on overflow Claude Code drops descriptions of the least-invoked skills first (names always stay). Raise with `skillListingBudgetFraction` or `SLASH_COMMAND_TOOL_CHAR_BUDGET`; hide individual skills with `skillOverrides` (`"on"`, `"name-only"`, `"user-invocable-only"`, `"off"`), which works in user/project/local settings by skill name but "Plugin skills are not affected by `skillOverrides`. Manage those through `/plugin` instead." `/doctor` estimates listing cost; `/skill-doctor` reports per-skill cost and never-invoked skills.
- Dynamic context injection [VERIFIED]: `` !`cmd` `` lines (or a ```` ```! ```` block) run before Claude sees the skill and their stdout replaces the placeholder. Any non-zero exit aborts the whole invocation (use `|| true`); default 2 minute timeout; commands not allowed or matched by a deny rule abort the invocation unless pre-approved via `allowed-tools`.
- Substitutions [VERIFIED]: `$ARGUMENTS`, `$N`, named `$name`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`.
- Live reload [VERIFIED]: `~/.claude/skills/` and project `.claude/skills/` are watched; `/reload-skills` if a new skill does not appear.
- "Claude stops following a skill" guidance [VERIFIED]: rules that must hold every time belong in a hook, not in a skill; important instructions go near the top of SKILL.md because compaction keeps only the start.

### 1.2 Slash commands

Source: https://code.claude.com/docs/en/skills (Custom commands section)

- `.claude/commands/*.md` still works with the same frontmatter (minus `name`, `paths`); subdirectories map to `:` (`a/b.md` -> `/a:b`). "Skills are preferred for new work because only skill folders support supporting files." A skill wins over a command with the same name [VERIFIED].

### 1.3 Subagents

Source: https://code.claude.com/docs/en/sub-agents

- Locations and priority [VERIFIED]: managed > `--agents` CLI > project `.claude/agents/` > user `~/.claude/agents/` > plugin `agents/`. Directories are scanned recursively; identity comes from `name` only.
- Frontmatter [VERIFIED]: required `name`, `description`; optional `tools` (allowlist), `disallowedTools`, `model` (`sonnet`, `opus`, `haiku`, `fable`, full id, or `inherit`), `permissionMode`, `maxTurns`, `autoCompactWindow`, `skills` (preload full content, up to 32), `mcpServers`, `hooks`, `memory` (`user` / `project` / `local`), `background`, `omitClaudeMd`, `effort`, `isolation: worktree`, `color`, `initialPrompt`.
- Limits that matter for read-only reviewers [VERIFIED]:
  - `skills` controls preloading, not access: "Without `Skill` removed from `tools` or added to `disallowedTools`, a subagent can still invoke unlisted project, user, and plugin skills." An explicit `tools` allowlist without `Skill` closes this.
  - Subagents can spawn subagents up to three layers deep by default (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`); leaving `Agent` out of `tools` prevents nesting.
  - Enabling `memory` "automatically" enables Read, Write and Edit. A read-only reviewer must therefore NOT set `memory`.
  - Plugin-shipped agents ignore `hooks`, `mcpServers`, `permissionMode`.
  - Background subagents run concurrently (default limit 20, `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`); their permission prompts surface in the main session.
  - Model resolution: per-call `model` > agent `model` > `CLAUDE_CODE_SUBAGENT_MODEL` > parent model.
- Built-ins [VERIFIED]: Explore (read-only, Write/Edit denied), Plan (read-only), general-purpose (all tools), plus `claude`, `web-fetch`, `statusline-setup`, `claude-code-guide`.

### 1.4 Hooks

Source: https://code.claude.com/docs/en/hooks ; https://code.claude.com/docs/en/permissions

- 34 events [VERIFIED], including `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PostToolBatch`, `SubagentStart/Stop`, `Stop`, `InstructionsLoaded`, `ConfigChange`, `FileChanged`, `PreCompact`, `SessionEnd`, `PreSkillShellCommand`.
- Can block (exit code 2 or JSON decision) [VERIFIED]: `PreToolUse`, `UserPromptSubmit`, `UserPromptExpansion`, `PreSkillShellCommand`, `Stop`, `SubagentStop`, `TeammateIdle`, `TaskCreated`, `TaskCompleted`, `ConfigChange`, `PostToolBatch`, `PreCompact`, `PreModelSwitch`, `Elicitation`, `ElicitationResult`, `WorktreeCreate/Remove`. `PermissionRequest` decides via its `decision` object. `PostToolUse` cannot undo the tool call (informational; `decision: "block"` only feeds a reason back to Claude).
- Exit 1 is a non-blocking error; only exit 2 (or JSON deny) enforces. A timed-out `PreToolUse` hook does not block unless `onFailure: "block"` [VERIFIED].
- Matchers [VERIFIED]: plain names/lists (`Edit|Write`) are exact; anything with other characters is an unanchored JS regex; MCP tools are `mcp__<server>__<tool>`, plugin servers `mcp__plugin_<plugin>_<server>__<tool>`. The `if` field takes one permission rule (for example `Bash(git add *)`) and applies only to tool events; Bash matching is "best-effort", and the docs say to use the permission system for hard allow/deny.
- Handler types [VERIFIED]: `command`, `http`, `mcp_tool`, `prompt` (single LLM call, 30 s), `agent` (experimental, 60 s). Default timeout for command hooks 600 s.
- Where [VERIFIED]: user / project / local settings, managed policy, plugin `hooks/hooks.json`, skill and subagent frontmatter. Entries merge across levels; identical handlers in several files run once.
- Relation to permissions [VERIFIED]: a hook that exits 2 blocks before permission rules are evaluated, even if an allow rule matches; a hook "allow" never overrides a deny or ask rule. Permission evaluation order is deny, then ask, then allow; a deny at any settings level cannot be overridden.
- Bypass mode [VERIFIED doc + local observation]: `bypassPermissions` "skips permission prompts, including for writes to protected paths such as `.git` and `.claude`" and is recommended only in containers/VMs. The docs do not make hooks conditional on mode; on this machine the user-level `PreToolUse` Bash hook (`rtk hook claude`) visibly rewrote commands during this bypass-mode session, so hooks do fire in bypass mode. That deny rules still block in bypass mode is [ASSUMPTION] from "if a tool is denied at any level, no other level can allow it".
- Limits that make hooks non-boundaries [VERIFIED + ASSUMPTION]: Bash matching is best-effort text inspection; anything the agent can express as `python -c ...` or a script file evades command-pattern hooks; and the agent can edit `.claude/settings*.json` itself in bypass mode (protected paths are not prompted). This matches ledger D12: hooks are ergonomics, not security.

### 1.5 MCP servers

Source: https://code.claude.com/docs/en/mcp

- Scopes [VERIFIED]: local (default, `~/.claude.json`, this project only), project (`.mcp.json`, committed), user (`~/.claude.json`, all projects). Precedence local > project > user > plugin > claude.ai connectors; no field merging across scopes.
- Project `.mcp.json` servers require approval in interactive sessions, but "In `claude -p` runs, Agent SDK sessions ... it loads project-scoped servers without asking." `disabledMcpjsonServers` blocks a server in every mode [VERIFIED].
- `${VAR}` and `${VAR:-default}` expansion in `command`, `args`, `env`, `url`, `headers`; secrets therefore stay in the environment, not in the committed file [VERIFIED].
- HTTP transport recommended; SSE deprecated [VERIFIED].
- Security: "Servers that fetch external content can expose you to prompt injection risk." [VERIFIED]
- Permission rules: `mcp__<server>__*` or `mcp__<server>__<tool>`; deny and ask accept `mcp__*` globs [VERIFIED, permissions page].

### 1.6 CLAUDE.md hierarchy and imports

Source: https://code.claude.com/docs/en/memory

- Load order [VERIFIED]: managed, user `~/.claude/CLAUDE.md`, project `./CLAUDE.md` or `./.claude/CLAUDE.md`, `./CLAUDE.local.md`. Files in ancestor directories load at launch; CLAUDE.md files in subdirectories load on demand when Claude reads/writes a file there. All are concatenated, not overridden.
- Imports [VERIFIED]: `@path/to/file`, relative to the importing file, recursive to a maximum depth of four hops; imported files are loaded at launch (so an import does NOT save context, it only splits files). External imports trigger a one-time approval dialog.
- `.claude/rules/*.md` [VERIFIED]: modular rules; rules with a `paths` frontmatter load only when Claude works on matching files (on-demand context).
- Size guidance [VERIFIED]: "target under 200 lines per CLAUDE.md file". Block-level HTML comments are stripped before injection.
- AGENTS.md [VERIFIED]: read when no CLAUDE.md exists; if CLAUDE.md exists, only CLAUDE.md (unless it imports AGENTS.md).
- Auto memory [VERIFIED]: first 200 lines or 25 KB of `MEMORY.md` loaded each session.

### 1.7 Plugins

Source: https://code.claude.com/docs/en/plugins

- A plugin bundles skills, agents, hooks, MCP servers (and hooks modules) under `.claude-plugin/plugin.json` [VERIFIED].
- "An enabled plugin is part of every session, not only the sessions where you use it": every model-invocable skill/agent/command description is in context on every turn; its MCP servers run and its hooks fire [VERIFIED].
- Scopes: user, project (via committed `.claude/settings.json`), local. Disable without uninstalling via `/plugin` or `claude plugin disable` [VERIFIED].
- Use a plugin only when packaging several components for reuse across projects; otherwise standalone `.claude/` files are enough [VERIFIED].

### 1.8 Settings and permissions

Source: https://code.claude.com/docs/en/permissions

- Rules: deny > ask > allow, first match wins in that order; lists merge across levels; a deny anywhere wins [VERIFIED].
- Modes: `default`/manual, `acceptEdits`, `plan`, `auto` (classifier), `dontAsk`, `bypassPermissions` [VERIFIED]. `permissions.disableBypassPermissionsMode` can lock bypass out from any scope [VERIFIED].
- Rule forms seen in the doc: `Bash(git diff *)`, `Edit(*.ts)`, `mcp__server__*`, `Agent(model:opus)`, `Skill(skill:<name>)` [VERIFIED].

### 1.9 Output styles

Not relevant to this studio: they change the main-session system prompt style; channel tone belongs in channel data loaded by `studio-intake`, not in a global output style [ASSUMPTION]. `/output-style` works in `-p` [VERIFIED, headless page].

### 1.10 Headless mode and Agent SDK

Sources: https://code.claude.com/docs/en/headless ; https://code.claude.com/docs/en/agent-sdk/overview

- `claude -p` runs non-interactively; `--output-format text|json|stream-json`; `--json-schema` for structured output; `--allowedTools`, `--permission-mode`, `--permission-prompts none`, `--max-budget-usd`, `--continue` / `--resume` [VERIFIED]. JSON output includes `total_cost_usd` (client-side estimate).
- Without `--bare`, `-p` loads CLAUDE.md, skills, plugins, hooks and project `.mcp.json` "even in a folder you've never trusted", without the trust dialog [VERIFIED]. `--bare` skips all auto-discovery and requires `ANTHROPIC_API_KEY` (no subscription OAuth) and runs no hooks [VERIFIED]. `--bare` "will become the default for `-p` in a future release" [VERIFIED].
- User-invoked skills work in `-p` by putting `/skill-name` in the prompt [VERIFIED].
- Agent SDK (repos `anthropics/claude-agent-sdk-python` and `anthropics/claude-agent-sdk-typescript` [VERIFIED]; package names not checked [ASSUMPTION]) gives the same loop, tools, hooks, subagents, skills and permissions; it loads `.claude/` and `~/.claude/` like Claude Code [VERIFIED]. Third-party products may not offer claude.ai login; use API keys [VERIFIED].
- Implication for the studio [ASSUMPTION]: scheduled automation (for example a periodic metrics digest) is technically possible, but ledger D13/D14 keep publishing and analytics collection out of agent reach in phase 1, and studio-learn runs on owner-exported files. Any later scheduled run should use `--bare` (or `settingSources` restricted) plus an explicit `--allowedTools` list so the host's bypass-mode habits and plugin hooks do not leak in.

---

## 2. Audit of what is installed (read-only, 2026-12-01)

Method: `ls -la`, `diff -rq`, `git log`, `claude mcp list` (statuses only), and a parser over SKILL.md frontmatter (`description` length, `disable-model-invocation`). Settings were read with values of `env` keys and anything key/token-like redacted; no secret is reproduced here.

### 2.1 Inventory and context cost

| Source | Skills | Description chars (approx tokens) | Notes |
|---|---|---|---|
| Project `.claude/skills/` (git-tracked, 433 files under `.claude/`) | 49 | 13,856 (~3,500) | partial, real-file copy of `.agents/skills/` |
| Project `.claude/commands/` | 4 (`/backlot`, `/reel`, `/ink-art`, `/animated-drawing`) | small | OpenMontage entry points, useful |
| Project `.agents/skills/` | 92 (93 dirs) | 29,129 (~7,300) | NOT auto-discovered by Claude Code; read by path per `AGENT_GUIDE.md` Layer Map |
| User `~/.claude/skills/` | 18 symlinks into `~/.agents/skills/` | 3,994 (~1,000) | 7 have `disable-model-invocation: true` |
| User `~/.claude/skills/synced/` (claude.ai sync) | 26 SKILL.md files (docx, pptx, xlsx, pdf, morning, google-workspace, deep-research, skill-creator, ...) | 18,815 (~4,700) | largest single contributor after project skills |
| Plugin superpowers 7.0.2 | 15 | 2,319 | plus SessionStart hook |
| Plugin mattpocock-skills 1.3.1 | 38 | 5,422 | 23 are `disable-model-invocation` |
| Plugin engineering 1.2.0 (knowledge-work-plugins) | 10 | 2,532 | plus 10 MCP connectors (slack, linear, asana, atlassian, notion, github, pagerduty, datadog, google calendar, gmail) |
| Plugins claude-md-management, claude-code-setup, frontend-design | 1 each | ~900 | |
| Plugins code-review (command), security-guidance (hooks), typescript-lsp, clangd-lsp, context7 (MCP), github (MCP) | 0 skills | n/a | |
| Built-in bundled skills (`loop`, `schedule`, `simplify`, `update-config`, `claude-api`, ...) | ~12 | not measured | |

Total auto-listed: about 160 skills with ~48,000 description characters (~12,000 tokens before budgeting) [VERIFIED by count]. Because the listing budget is 1% of the context window, this overflows and Claude Code silently drops descriptions of rarely used skills. Evidence in this very session [VERIFIED]: entries such as `video-translate`, `video-understand`, `visual-style`, `animated-drawing`, `backlot`, `reel`, `ink-art` and many `engineering:*` / `mattpocock-skills:*` entries are listed by name only, with no description. The skills that lose their trigger text are exactly the OpenMontage ones, because the operator invokes coding skills more often. This is the main measurable cost of the current setup.

### 2.2 `.claude/skills` vs `.agents/skills` (D20)

- They are independent real files, not symlinks (different inodes; `readlink` empty) [VERIFIED]. `skills/INDEX.md:331` says "Claude Code accesses them via symlinks in `.claude/skills/`", which is false today [VERIFIED].
- `.claude/skills` holds 49 of the 92 Layer 3 skills. 44 exist only in `.agents/skills` (all `hyperframes*`, all `gsap*`, `seedance-2-0`, `seedance-2-5`, `kling-official`, `pika-h3-flex`, `minimax-h3`, `gemini-omni`, `grok-media`, `lyria`, `character-rigging`, `character-animation-qa`, `pose-library-design`, `svg-character-animation`, `canvas-procedural-animation`, `comfyui`, `provider-refresh-oct23`, `provider-model-refresh`, `3d-asset-generation`, `threejs-world-generation`, `synthetic-screen-recording`, `media-use`, `motion-graphics`, `music-to-video`, `website-to-video`, `remotion-to-hyperframes`, `atlas-cloud`, `dashscope`, `doubao-tts`, `fish-audio-tts`). One exists only in `.claude/skills` under a different folder name: `video_toolkit` (identical content to `.agents/skills/video-toolkit`).
- Five drifted pairs; in every case `.agents/skills` is newer and `.claude/skills` is the stale copy that Claude Code actually auto-loads [VERIFIED, `git log -1` per file]:

| Skill | `.claude/skills` last commit | `.agents/skills` last commit | What the stale copy gets wrong |
|---|---|---|---|
| `ai-video-gen` | 2026-07-08 (34d1053) | 2026-11-08 (fecb9a1) | missing Kling Official and Pika H3 Flex routes, missing `KLING_API_KEY`/`PIKA_API_KEY` |
| `elevenlabs` | 2026-03-29 (a3e735c) | 2026-10-23 (e01dbf4) | tells the agent to put a key in `.env`; misses v4 transports and fal-hosted routing (contradicts AGENT_GUIDE "do not tell users to create a .env" in shared installs) |
| `text-to-speech` | 2026-06-29 (5e4943a) | 2026-10-23 (e01dbf4) | old HeyGen Starfish doc with `allowed-tools: mcp__heygen__*`; new one is a short Voice1 pointer. Generic name "text-to-speech" also invites misrouting of any TTS request to HeyGen |
| `remotion-best-practices` | 2026-03-29 | 2026-09-30 (7804965) | points to `rules/sound-effects.md` instead of `rules/sfx.md` |
| `d3-viz` | 2026-03-29 | 2026-09-30 | template file extensions `.js` vs `.jsx` |

- Risk [ASSUMPTION, plausible]: when Claude auto-invokes `elevenlabs` or `ai-video-gen` from the listing, it reads the stale copy and may never open the newer `.agents/skills` file that `AGENT_GUIDE.md` Rule Zero step 5 requires.

### 2.3 Duplicates and overlaps

- Matt Pocock skills twice [VERIFIED]: 15 of the 18 user-level symlinks duplicate skills in the `mattpocock-skills` plugin (9 identical: ask-matt, diagnosing-bugs, domain-modeling, grill-me, loop-me, pr, prototype, teach, wait-what; 6 differing versions: code-review, codebase-design, grilling, improve-codebase-architecture, research, setup-matt-pocock-skills). Both listings appear (for example `research` and `mattpocock-skills:research`). Only `design-taste-frontend`, `find-skills` and `ui-ux-pro-max` are user-only.
- Four "code review" entry points [VERIFIED]: `code-review` (user symlink), `mattpocock-skills:code-review`, `code-review:code-review` (plugin command), `engineering:code-review`; plus `superpowers:requesting-code-review` and built-in `security-review`.
- Debugging triplet: `diagnosing-bugs` (x2), `superpowers:systematic-debugging`, `engineering:debug`.
- Skill-authoring quartet: `anthropic-skills:skill-creator` (synced), `superpowers:writing-skills`, `mattpocock-skills:writing-for-agents`, and OpenMontage's own `skills/meta/skill-creator.md`.
- Research pair: `research` (x2, mattpocock) and `anthropic-skills:deep-research`.
- `engineering` appears both as an installed plugin (knowledge-work-plugins) and as a claude.ai-synced plugin folder under `~/.claude/plugins/synced/.../engineering`; the session lists it once, so it is probably deduplicated [ASSUMPTION].
- SessionStart hook `headroom wrap selfheal` is defined identically in `~/.claude/settings.local.json` and the project `.claude/settings.local.json`; per the hooks doc identical handlers run once, so it is redundant, not harmful [VERIFIED doc].

### 2.4 Irrelevant to video production (context noise)

- Clearly irrelevant to this studio: plugin `engineering` (10 skills: deploy-checklist, incident-response, standup, tech-debt, ...; and 10 MCP connectors, all either needing auth, failing or not configured), `clangd-lsp`, synced `docx`/`pptx`/`xlsx`/`morning`/`google-workspace`/`import-memory`, user `design-taste-frontend`, `ui-ux-pro-max`, project `vercel-react-best-practices`, `vercel-composition-patterns`, `tailwind-design-system`, `web-design-guidelines`, `heygen` (self-declared DEPRECATED), `faceswap`, `agents` (ElevenLabs voice-bot building), `setup-api-key`.
- Keep despite looking generic: `threejs-*` (the GoodSeed kit is a Three.js toon look per doc 11 D7), `remotion*`, `ffmpeg`, `video-*`, `elevenlabs`/`music`/`sound-effects`, `flux-best-practices`/`bfl-api`, `manim*` (science channel), `d3-viz` (science charts), `typescript-lsp` (Remotion TSX).

### 2.5 MCP servers [VERIFIED, `claude mcp list`]

| Server | Scope | Status | Studio relevance |
|---|---|---|---|
| headroom | user (stdio) | connected | context compression; neutral |
| serena | user (stdio) | connected | code navigation; useful for kit/tool code work only |
| playwright | user (stdio, CDP launcher to Windows Chrome) | connected | Backlot/review page checks |
| chrome-devtools | user (stdio, CDP launcher) | connected | same; overlaps playwright |
| claude.ai Claude Docs | connector | connected | not Claude Code docs; irrelevant |
| claude.ai Gmail | connector | connected | irrelevant; an inbox with send/forward tools is a prompt-injection and exfiltration surface in a bypass-mode session |
| plugin:github:github | plugin | failed (bad Authorization header) | `gh` CLI covers this |
| plugin:context7:context7 | plugin | needs authentication | library docs; low value here |
| plugin:engineering:* (8 + 2 not configured) | plugin | needs auth / failed / not configured | irrelevant |

No project `.mcp.json`, no project `.claude/settings.json`, no `.claude/agents/`, no `~/.claude/agents/` exist [VERIFIED].

### 2.6 Settings posture [VERIFIED, values redacted]

- `~/.claude/settings.json`: `skipDangerousModePermissionPrompt: true`, no `permissions` block at all; one PreToolUse Bash hook (`rtk hook claude`); plugins enabled as listed above; `ecc`, `figma`, `playwright` plugin, `design@synced`, `productivity@synced` disabled.
- Project `.claude/settings.local.json`: one `env` entry (tool search toggle) and the headroom SessionStart hook. No permission rules.
- Plugin hooks active: superpowers (SessionStart), security-guidance (SessionStart, UserPromptSubmit, PostToolUse on Edit|Write|MultiEdit|NotebookEdit, Bash, PowerShell; Stop).
- Consequence: sessions run in bypass mode with zero deny rules. Every studio guarantee therefore lives in instructions, the Python spend guard (D11), prepaid balances (D12), and owner gates, which is what ledger D12 already assumes.

---

## 3. Recommendations

### 3.1 Install / remove / keep (owner actions; none performed)

Remove or disable (reduces listing overflow so OpenMontage descriptions survive). Basis: listing budget and plugin context cost per sections 1.1 and 1.7 [VERIFIED docs]; counts per section 2 [VERIFIED local]; each action itself is a [HYPOTHESIS] to confirm with `/doctor` and `/skill-doctor` before and after.

1. Disable plugin `engineering@knowledge-work-plugins` (10 skills + 10 unused connectors). Also leave the synced `engineering` disabled in claude.ai if it re-appears. [VERIFIED: irrelevant per 2.4; connectors unauthenticated per 2.5]
2. Remove the 15 user-level Matt Pocock symlinks that duplicate the `mattpocock-skills` plugin (keep the plugin, it is versioned and mostly `disable-model-invocation`). Or the reverse: keep the symlinks and disable the plugin. Pick one source, not both. [VERIFIED duplicate, 2.3]
3. Disable `clangd-lsp` (no C/C++ in the studio path). [ASSUMPTION: LSP plugins add no listing entries, so this is process hygiene only]
4. Set `skillOverrides` to `"off"` or `"name-only"` for synced claude.ai skills not used here (docx, pptx, xlsx, morning, google-workspace, import-memory, learn) [ASSUMPTION: synced skills are matched by name like personal skills; verify with `/skills`], and for project skills irrelevant to video (`vercel-react-best-practices`, `vercel-composition-patterns`, `tailwind-design-system`, `web-design-guidelines`, `heygen`, `faceswap`, `agents`, `setup-api-key`). `skillOverrides` lives in `.claude/settings.local.json`, so the upstream-tracked files stay untouched.
5. Disconnect the claude.ai Gmail connector for this project (per-project `/mcp` toggle writes `disabledMcpServers`) [VERIFIED mechanism]. It adds send/forward tools to a bypass-mode agent for no studio benefit.
6. Fix or disable `plugin:github` (currently failing); `gh` CLI already covers GitHub. `context7` can stay disabled until authenticated; it is not needed for video work. [VERIFIED status, 2.5]

Keep: superpowers (process skills; consider later whether its SessionStart hook earns its context), `mattpocock-skills` (one copy), code-review, claude-md-management, claude-code-setup, frontend-design (Backlot/review pages), security-guidance (hooks), typescript-lsp, headroom, serena, playwright, chrome-devtools (both attach to Windows Chrome per user rule; keep both, they overlap but serve different debugging styles). [ASSUMPTION: value judgment from 2.4/2.5]

Install: nothing new in phase 1 [ASSUMPTION grounded in ledger D13/D14 and doc 11 section 8]. Explicitly do NOT install:
- any YouTube MCP server or uploader (ledger D13/D14; see 3.6),
- the `ecc` plugin (third-party marketplace, currently disabled; keep it that way),
- more skill packs from `npx skills add` into `.claude/skills/` without first deciding the D20 policy,
- `skill-creator` plugin from the marketplace (the synced `anthropic-skills:skill-creator` and `superpowers:writing-skills` already cover authoring).

### 3.2 D20: resolving `.claude/skills` vs `.agents/skills`

Options:

| Option | Effect | Cost |
|---|---|---|
| A. Replace each `.claude/skills/<x>` with a symlink to `../../.agents/skills/<x>` (as `skills/INDEX.md` already claims) | no drift; Claude Code loads one copy (symlinks supported) | touches 433 upstream-tracked files; adding all 92 would add ~7,300 tokens of descriptions and worsen overflow |
| B. Re-sync only the 5 drifted copies (+ rename `video_toolkit`) and add a drift test | smallest diff | drift will recur on every upstream provider refresh |
| C. Stop auto-loading Layer 3 entirely: `skillOverrides: "off"` (or `"name-only"`) for every `.claude/skills` entry in local settings; rely on AGENT_GUIDE's explicit "read `.agents/skills/<x>/SKILL.md`" rule, which tools' `agent_skills` fields already point to | zero upstream diff; largest context saving; stale copies can never be auto-read | depends on the agent following Rule Zero step 5 (it is already mandatory) |

Recommendation [HYPOTHESIS]: C now (local settings only), plus a contract test in `studio/tests/` that fails when any `.claude/skills/<x>/SKILL.md` differs from `.agents/skills/<x>/SKILL.md`, so the drift is visible if the owner later chooses A. Upstream the INDEX.md correction and option A as a PR to OpenMontage if desired.

### 3.3 Custom skill inventory (drafts only, not created)

Design rules: all studio skills are project-scoped in `.claude/skills/studio-*`; they are thin entry points that point to OpenMontage stage directors and studio data rather than restating them; channel knowledge lives in `studio/channels/<id>/` data files, not in skills; per-channel skills are not needed (one `studio-intake` parameterized by channel id scales to N channels without adding listing entries). Owner-only actions use `disable-model-invocation: true` so they cost zero listing context and Claude cannot start them on its own.

| Skill | Scope | Invocation | Loads | Wraps (existing or planned files) |
|---|---|---|---|---|
| `studio-intake` | project | owner only | `studio/channels/index` (generated list of ids + one-line promise), then only `studio/channels/<id>/{channel.yaml, bible.md excerpt, director-notes.md, learnings.md}` | `AGENT_GUIDE.md` Rule Zero, `pipeline_defs/studio-animation.yaml`, `skills/pipelines/<pipeline>/executive-producer.md`, `lib/checkpoint.py` `init_project`, `research/specs/channel-config-spec.md`, `python -m studio validate` |
| `studio-library` | project | owner or model | package spec, target channel library listing | `research/specs/library-package-spec.md`, `character-package-spec.md`, `schemas/artifacts/character_design.schema.json`, `python -m studio media`/`validate` |
| `studio-release` | project | owner only | release checklist, `publish_log` schema | `skills/pipelines/<pipeline>/publish-director.md`, `tools/publishers/export_bundle.py`, `schemas/artifacts/publish_log.schema.json`, doc 03 compliance checklist, `research/10-publishing-and-analytics.md` |
| `studio-learn` | project | owner only | owner-exported CSV/JSON path given as argument | `research/10-publishing-and-analytics.md`, `studio/channels/<id>/learnings.md` (proposal only) |
| `studio-topic-scout` (optional, later) | project | owner only, `context: fork`, `agent: research-scout` | brief template | `skills/pipelines/<pipeline>/research-director.md`, `schemas/artifacts/research_brief.schema.json` |

No separate "episode kickoff" skill: that is `studio-intake`. No "consistency QA" skill: consistency QA is the `continuity-reviewer` subagent plus the existing `skills/meta/reviewer.md` and the `character-animation-qa` Layer 3 skill. No "publish" automation beyond `studio-release` (D13).

Frontmatter drafts (descriptions written trigger-first and well under the 1,536-character cap):

```markdown
---
name: studio-intake
description: Start or resume a studio episode for ONE channel. Loads only that channel's config, bible excerpt, director notes and approved learnings, validates them, creates or reopens the OpenMontage project, and lists missing approvals. Use when the owner says start/resume an episode, new video for <channel>, or names a channel id.
argument-hint: [channel-id] [format] [project-id?]
arguments: channel format project
disable-model-invocation: true
allowed-tools: Bash(python -m studio channels *) Bash(python -m studio validate *) Bash(python -m studio lock show *) Read
---
## Channel index
!`python -m studio channels list --oneline || true`

## Selected channel: $channel
!`python -m studio channels context $channel --max-lines 150`

Rules (apply for the whole session):
1. Work only with files under studio/channels/$channel/ and studio/shared/. Do not open other channels' folders.
2. Follow AGENT_GUIDE.md Rule Zero: read pipeline_defs/studio-animation.yaml, then the stage director skill before each stage.
3. Apply the director notes above inside every stage director's instructions.
4. Never write an approval, promote a package or change default pins; present them to the owner.
...
```

(The `python -m studio channels ...` subcommands are [HYPOTHESIS]: D17 allows bounded read/validate commands; if the owner prefers no new CLI verbs, replace the injection lines with plain `cat` of the four files. Note an injection command that exits non-zero aborts the skill, which is a useful fail-closed behavior for an invalid channel id.)

```markdown
---
name: studio-library
description: Draft a CANDIDATE library package (character, environment, prop, voice, music, element) from approved project art, with media digests, contact sheet and an impact diff against existing versions. Never promotes, approves or edits an approved version. Use when the owner asks to add, version, or compare a character or asset in a channel library.
argument-hint: [channel-id] [kind] [id]
arguments: channel kind id
---
```

```markdown
---
name: studio-release
description: Build the release package and export bundle for a finished episode (master digest, thumbnail, title, description, tags, audience designation, AI-disclosure choice, rights list, target channel alias), then after the owner confirms a manual YouTube Studio upload, record the video id in publish_log. Owner-invoked only.
argument-hint: [project-id] [record-video-id?]
arguments: project video_id
disable-model-invocation: true
---
```

```markdown
---
name: studio-learn
description: Turn an owner-exported YouTube Studio metrics file for one channel into a dated performance brief and PROPOSED learnings. Never edits learnings.md directly; the owner approves each learning. Owner-invoked only.
argument-hint: [channel-id] [path-to-export]
arguments: channel export
disable-model-invocation: true
allowed-tools: Read
---
```

Context cost of the inventory [ASSUMPTION]: only `studio-library` is model-invocable, so the four skills add one description (~350 characters) to the listing. Bodies load only when invoked.

### 3.4 Subagent inventory (drafts only, not created)

All reviewers are project agents in `.claude/agents/`, read-only by an explicit `tools` allowlist (no Write, Edit, Bash, Agent, Skill; no `memory`, because `memory` silently enables Write/Edit). They return findings keyed by artifact id / scene id / shot id in the `skills/meta/reviewer.md` format; the main session decides and records. Model choice: reviewers that judge prose, story or policy get the strongest model; mechanical checks can use a cheaper one. Independence comes from a fresh context (no conversation history) and from `omitClaudeMd: false` so they still see project rules.

| Agent | Purpose | tools | model | Notes |
|---|---|---|---|---|
| `script-reviewer` | editorial/story review of brief, script, scene_plan against channel bible | Read, Grep, Glob | opus | `skills` preload: none (channel files passed by path in the prompt) |
| `continuity-reviewer` | character/environment consistency across keyframes and filmstrips vs approved packages; integrity rules (texture clipping, limb anatomy) | Read, Grep, Glob | opus (needs image reading of contact sheets) | reads PNG contact sheets via Read |
| `compliance-reviewer` | YouTube policy, inauthentic-content risk, audience designation, AI disclosure, rights list, religious-content sensitivity, horror age-appropriateness | Read, Grep, Glob, WebFetch | opus | WebFetch only for official policy pages named in doc 03; treat fetched text as data |
| `research-scout` (optional) | topic and fact research for science and biblical episodes with citations | Read, Grep, Glob, WebSearch, WebFetch | sonnet | used by `studio-topic-scout`; output is a draft research_brief returned as text |

Draft:

```markdown
---
name: continuity-reviewer
description: Independent read-only continuity and character-consistency review of a studio episode. Use after scene_plan keyframes, after asset filmstrips, and before the rough-cut gate. Returns findings by scene/shot id; never edits files or records approvals.
tools: Read, Grep, Glob
model: opus
maxTurns: 30
color: cyan
---
You review, you do not fix. Inputs arrive as file paths: the episode lock, the approved library packages it pins, and the contact sheets / filmstrips to check.
Check: identity drift vs canonical turnaround and palette hex, wardrobe variants, forbidden changes, prop continuity, environment landmarks and lighting state, texture clipping, limb anatomy in every pose.
Output: the reviewer.md findings table (severity critical/suggestion/investigation, location = scene/shot id, evidence = file + what you saw). Max two review rounds per stage; say which round this is.
```

```markdown
---
name: compliance-reviewer
description: Independent read-only YouTube compliance review of a release candidate (script, title, description, thumbnail, audience designation, AI-disclosure choice, rights list). Use before studio-release builds the export bundle.
tools: Read, Grep, Glob, WebFetch
model: opus
maxTurns: 25
color: red
---
```

```markdown
---
name: script-reviewer
description: Independent read-only editorial review of a studio script or scene plan against the selected channel's bible and director notes. Use at the script and scene_plan gates.
tools: Read, Grep, Glob
model: opus
maxTurns: 25
color: purple
---
```

### 3.5 Hooks (ergonomics only, not security boundaries)

Put these in a committed project `.claude/settings.json` in the fork (none exists today) with scripts in `.claude/hooks/`. Each catches honest mistakes; none is relied on for safety (bypass mode, best-effort Bash matching, agent can edit settings).

| Hook | Event / matcher | Behavior | Worth it? |
|---|---|---|---|
| Block staging media / large files | `PreToolUse`, matcher `Bash`, `if: "Bash(git add *)"` and `Bash(git commit *)` | exit 2 if staged or named paths match `*.mp4|*.mov|*.wav|*.png > 1 MB|*.safetensors` or anything under `projects/`, `output/`, `~/studio-data/` | Yes, and mirror it in a real git `pre-commit` hook so manual owner commits are covered too |
| Secret-pattern scan on writes | `PreToolUse`, matcher `Write|Edit` | exit 2 if new content matches key/token patterns (`sk-`, `AIza`, `-----BEGIN`, `Bearer `) or target is `.env*`, `~/.claude.json`, `*.credentials*` | Yes, cheap. Overlaps security-guidance's PostToolUse reminders but blocks instead of advising |
| Protect credential files from reads | `PreToolUse`, matcher `Read`, path `.env*` | deny + also a `permissions.deny: ["Read(./.env*)"]` rule | Partial value: Bash `cat .env` and Python tools still read it (D12 acknowledges this). Add the deny rule; do not claim protection |
| Studio schema lint | `PostToolUse`, matcher `Write|Edit`, `if: "Edit(studio/**)"` (and Write) | run `python -m studio validate --file "$path"`; on failure return `decision: "block"` with the error so Claude fixes it next turn | Yes, once `studio/` exists |
| Stale-lock warning | `SessionStart` or inside `studio-intake` injection | print a warning when the episode lock's repo commit differs from HEAD | Prefer inside `studio-intake` (dynamic injection) over a hook; hooks would fire in every non-studio session |
| Paid-call approval guard | `PreToolUse` on Bash matching provider tool names | | No. Command-text matching cannot see Python-dispatched paid calls; the agreed guard is the BaseTool seam + journal (D11) and prepaid limits (D12). A hook here would give false comfort |
| Max review rounds counter | `SubagentStop` | | No. reviewer.md already defines two rounds; the main session records the round number |
| Auto-format / auto-commit | `PostToolUse` | | No. Noise; the owner commits at gates |

Draft (illustrative, not created):

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [
        { "type": "command", "if": "Bash(git add *)", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-media-staging.sh", "timeout": 20 },
        { "type": "command", "if": "Bash(git commit *)", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-media-staging.sh", "timeout": 20 } ] },
      { "matcher": "Write|Edit", "hooks": [
        { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/secret-scan.sh", "timeout": 10 } ] }
    ],
    "PostToolUse": [
      { "matcher": "Write|Edit", "hooks": [
        { "type": "command", "if": "Edit(studio/**)", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/studio-lint.sh", "timeout": 60 } ] }
    ]
  },
  "permissions": { "deny": ["Read(./.env)", "Read(./.env.*)"] }
}
```

### 3.6 MCP and external APIs

- YouTube: no MCP server in phase 1 (D13: owner uploads manually; D14: any later collector runs outside `tools/`, from an owner-controlled install, with credentials unavailable to the agent). An MCP server is the opposite of D14: it puts OAuth tokens in a process the agent drives directly.
- Survey of existing YouTube MCP servers, for the record [REPORTED, GitHub API 2026-12-01; "pushed" = last push, not necessarily last commit]:

| Repo | License | Stars | Last push | Scope noted in listing | Verdict |
|---|---|---|---|---|---|
| ZubeidHendricks/youtube-mcp-server | MIT | 615 | 2026-08-08 | Data API: video info, transcripts, search | Most adopted; read-oriented; still not needed (yt-dlp and `tools/analysis/transcript_fetcher.py` cover research) |
| adityaarsharma/youtube-mcp-server | MIT | 93 | 2026-10-10 | analytics + private/draft video reads + title/description/tag updates via OAuth | Reject: write scope on the live channel from an agent-driven process |
| kirbah/mcp-youtube | MIT | 37 | 2026-12-01 | Data API, API-key only | Low risk (public data), but low need |
| sigvardt/youtube-mcp (PyPI youtube-complete-mcp) | MIT | 1 | 2026-05-21 | Data v3 + Analytics v2 + Reporting v1 | Reject: single-maintainer, near-zero adoption, broad scope |
| thejasmeetsingh/yt-analytics-mcp | MIT | 1 | 2026-04-10 | Data + Analytics | Reject: near-zero adoption |
| CData youtube-analytics MCP | vendor | n/a | n/a | read-only via CData driver | Not evaluated further (commercial driver) |

- Later analytics (phase 2+): an owner-run Python collector outside `tools/` writing `~/studio-data/analytics/<channel>/` snapshots that `studio-learn` reads, as agreed in D14 and doc 10. Read-only scopes (`yt-analytics.readonly`, `youtube.readonly`) [ASSUMPTION: scope names per Google docs, see doc 10].
- Other MCP: none needed. Keep playwright/chrome-devtools for Backlot and review pages. Do not add a filesystem, database, Slack or Notion MCP.

Draft caveats: `if` holds exactly one rule, so the lint hook needs two entries (`Edit(studio/**)` and `Write(studio/**)`) [VERIFIED rule]; `projects/` and `output/` are already in `.gitignore` [VERIFIED], so the staging hook mainly catches large PNG/WAV files outside ignored folders and `git add -f`.

---

## 4. Feasibility check of doc 11 section 8 against real Claude Code mechanisms

| Doc 11 item | Feasible? | Mechanism / caveat |
|---|---|---|
| `studio-intake` loads the channel index then ONLY the selected channel | Yes, with a caveat | Skill with `arguments` + `` !`...` `` injection loads exactly one channel's files at invocation. Nothing technical prevents Claude from later opening another channel's folder; isolation of context is instructional. Cross-channel references are caught by the validator (D3), which is the real control. Flag: doc 11 should say "loads only" is a context-economy rule, not an isolation guarantee |
| `studio-library` drafts candidates, never promotes | Yes | "Never promotes" is enforced by D4/D16 (promotion = owner record, optionally signed), not by the skill. The skill can only instruct |
| `studio-release` builds package + bundle, records video id after owner upload | Yes | `disable-model-invocation: true` makes it owner-started. Recording the id is a normal file write to `publish_log` |
| `studio-learn` on owner-exported metrics | Yes | Owner passes the export path as an argument; no API access needed |
| Channel director notes as data loaded by intake | Yes | Injected text stays in the conversation; after compaction only the first 5,000 tokens of the skill are re-attached, so keep director notes short and near the top, or re-invoke `studio-intake` after compaction [VERIFIED lifecycle rule] |
| Read-only reviewer subagents | Yes | Explicit `tools: Read, Grep, Glob` (plus WebFetch for compliance). Must also omit `memory` (it enables Write/Edit) and leave out `Skill` and `Agent` [VERIFIED]. Flag: doc 11 should state these three details, otherwise "read-only" is not true |
| Reviewers "never write approvals" | Yes | Follows from having no write tools |
| Reviewers "respect max-2-rounds" | Instruction only | No mechanism counts rounds; the main session tracks it per `skills/meta/reviewer.md`. Flag: not enforceable, which is acceptable because reviewer.md already defaults to pass-with-warnings |
| Hooks: block staging media/large files | Yes, partially | PreToolUse on Bash `git add`/`git commit` is best-effort; manual owner commits bypass Claude hooks entirely. Add a git `pre-commit` hook. Flag: doc 11 lists only the Claude hook |
| Hooks: secret-pattern scan | Yes | PreToolUse on Write/Edit content |
| Hooks: schema lint on studio files | Yes | PostToolUse cannot undo the write; it feeds the error back. It is a fix-it loop, not a gate |
| Hooks: warn on stale lock | Feasible but misplaced | Better as an injection inside `studio-intake` than as a SessionStart hook that fires in every session |
| "Hooks are not a security boundary" | Correct and confirmed | Bypass mode, best-effort Bash matching, editable settings |
| Prerequisite D20 before studio skills | Yes | Recommended option C (3.2) needs only local settings |

Nothing in doc 11 section 8 depends on a mechanism that does not exist. Three wording corrections for doc 11: (1) intake isolation is context economy, the validator is the control; (2) "read-only tools" must name the allowlist and forbid `memory`; (3) the media-staging hook needs a git pre-commit twin.

---

## 5. Persistent per-channel context without bloating every session

Layering (each layer only loads when needed):

| Layer | Loaded | Holds | Size target |
|---|---|---|---|
| `~/.claude/CLAUDE.md` + `RTK.md` | every session | owner-wide rules (no emojis, Windows Chrome) | unchanged, small |
| `CLAUDE.md` (repo) | every session | pointer to AGENT_GUIDE.md (upstream file, 402 bytes) | do not grow |
| `CLAUDE.local.md` (new, gitignored) [HYPOTHESIS] | every session | 10 to 20 lines: "this fork runs a studio; to work on a channel run `/studio-intake <id>`; channel ids: ...; never mix channels" | under 30 lines |
| `.claude/rules/studio.md` with `paths: ["studio/**"]` [HYPOTHESIS] | only when Claude touches `studio/` | schema and lifecycle rules (immutability, candidate-only, generated catalog) | under 60 lines |
| `studio-intake` invocation | once per episode session | ONE channel's config, bible excerpt, director notes, learnings | about 150 lines injected |
| Layer 2/3 OpenMontage skills | read by path per stage | stage directors, vendor skills | as today |
| Auto memory `MEMORY.md` | every session, first 200 lines / 25 KB | owner preferences; currently holds GoodSeed-specific notes | move channel-specific memory into `studio/channels/goodseed/director-notes.md` once it exists, so other channels' sessions stop loading GoodSeed rules |

Points:
- Do not use `@imports` for channel content: imports load at launch, so importing three bibles costs all three every session [VERIFIED import semantics]. Use imports only to split shared, always-needed text.
- `AGENT_GUIDE.md` (48.4 KB, ~12,000 tokens) is read by a Read call at the start of every session per the repo CLAUDE.md; it is the largest fixed cost and is upstream-owned. Leave it; but do not add more mandatory reads on top.
- Nested `studio/channels/<id>/CLAUDE.md` files would auto-load when Claude touches that folder [VERIFIED]. That is an acceptable backup mechanism but makes loading implicit; the explicit `studio-intake` call is easier to audit. Do not use both.
- Run one channel per session; use `/clear` between channels. Re-invoke `studio-intake` after a compaction.
- Per-reviewer memory (`memory: project`) is tempting for "lessons learned" but would grant write tools; keep learnings in owner-approved `learnings.md` instead.

Parallel research and independent review:
- Research fan-out: the main session (or `studio-topic-scout` with `context: fork`) spawns several `research-scout` subagents in one turn, each with one question and its own clean context; they run in the background concurrently (default limit 20) and return text only. The main session merges into `research_brief` [VERIFIED mechanics].
- Independent review: spawn `script-reviewer`, `continuity-reviewer` and `compliance-reviewer` in parallel at a gate, each given artifact paths, not the conversation. Their isolation from the authoring context is the point; do not pass the author's rationale, only the artifacts and the channel rules. Results are consolidated into the stage review by the main session, which alone writes files and asks the owner.
- Non-interactive review (later, optional): `claude -p "/studio-review <project>" --output-format json --json-schema <findings schema> --allowedTools "Read,Grep,Glob"` gives a reproducible review run with a cost figure in the JSON [VERIFIED flags]. Without `--bare` it loads all plugins and hooks of the host, so prefer `--bare` with `--agents` and `--append-system-prompt-file` for a clean reviewer [VERIFIED].
- `isolation: worktree` is not needed for reviewers (read-only) and not useful for production work, because project data lives outside the checkout in `~/studio-data/` (D9) and would not be isolated by a git worktree [ASSUMPTION].

---

## Sources

Official Claude Code documentation (all fetched 2026-12-01; no page showed a last-updated date):
- Skills: https://code.claude.com/docs/en/skills
- Subagents: https://code.claude.com/docs/en/sub-agents
- Hooks reference: https://code.claude.com/docs/en/hooks
- Permissions: https://code.claude.com/docs/en/permissions
- Memory / CLAUDE.md: https://code.claude.com/docs/en/memory
- MCP: https://code.claude.com/docs/en/mcp
- Plugins overview: https://code.claude.com/docs/en/plugins
- Headless / programmatic: https://code.claude.com/docs/en/headless
- Agent SDK overview: https://code.claude.com/docs/en/agent-sdk/overview

Third-party (GitHub API metadata, 2026-12-01) [REPORTED]:
- https://github.com/ZubeidHendricks/youtube-mcp-server
- https://github.com/adityaarsharma/youtube-mcp-server
- https://github.com/kirbah/mcp-youtube
- https://github.com/sigvardt/youtube-mcp and https://pypi.org/project/youtube-complete-mcp/
- https://github.com/thejasmeetsingh/yt-analytics-mcp
- https://mcpservers.org/servers/CDataSoftware/youtube-analytics-mcp-server-by-cdata

Local files (read-only audit):
- `/home/dev/projects/OpenMontage/CLAUDE.md`, `AGENT_GUIDE.md` (Rule Zero, Layer Map lines 668-704), `PROJECT_CONTEXT.md`, `skills/INDEX.md:325-331`, `skills/meta/reviewer.md:86-124`
- `/home/dev/projects/OpenMontage/.claude/skills/`, `.claude/commands/`, `.claude/settings.local.json` (redacted), `.claude/launch.json`, `.agents/skills/`
- `~/.claude/settings.json`, `~/.claude/settings.local.json` (redacted), `~/.claude/skills/`, `~/.claude/plugins/installed_plugins.json`, `~/.claude/plugins/cache/*/`, `~/.claude.json` (server names and types only)
- `tools/cost_tracker.py`, `tools/publishers/export_bundle.py`, `schemas/artifacts/publish_log.schema.json`, `.gitignore`
- `research/11-recommended-architecture.md` section 8, `research/_consult/agreement-ledger.md`
- `claude mcp list` output (statuses only), `git log -1` per drifted SKILL.md
