# Agent Tool Routing

Which helper tool to reach for, and when. Read after `AGENT_GUIDE.md`.
The goal is fewer wasted reads and fewer tokens per task.

## Quick table

| You need to... | Use | Not |
|---|---|---|
| Find where something lives, or how files connect | `graphify query "..."` | Grepping blind across 2,000+ files |
| Trace how A reaches B (call path, data flow) | `graphify path "A" "B"` | Opening files one by one |
| Get a summary of one symbol and its neighbors | `graphify explain "X"` | Reading the whole file |
| Read or edit one known function or class | Serena (`find_symbol`, `replace_symbol_body`) | Reading the full file |
| Find an exact string or filename | Grep / Glob | graphify (it is not a text index) |
| Run 3+ independent tasks in parallel (audits, multi-file refactors, test sweeps) | ruflo swarm (`swarm-orchestration` skill, `claude-flow` MCP) | One long serial session |
| Remember a lesson across sessions | Claude memory files (`MEMORY.md`) | ruflo memory (keep one source of truth) |
| Small, single-file change | Plain tools, no orchestration | ruflo (setup costs more than it saves) |

## Render engines and installing tools (owner, 2026-12-03)

- You are not limited to Remotion. Use HyperFrames (or Remotion and HyperFrames together, or threejs_world, Blender and so on) when it gives a better result.
- The owner has already chosen: use whatever engine you recommend. Still describe both engines at the proposal and log the choice as a `render_runtime_selection` decision, but you don't need to wait for the owner to pick one.
- You may install tools and packages you need (npm, pip, CLIs). Install into the project (`.venv`, `remotion-composer/node_modules`), not system-wide, and mention each install in your reply.

## graphify (code map)

- The graph lives in `graphify-out/` (gitignored). `graphify-out/GRAPH_REPORT.md` lists the main hubs and clusters; skim it once when you start a new area.
- Start any "where is / what calls / how does X work" question with `graphify query`, then open only the files it points to.
- Add `--budget 4000` if the answer says TRUNCATED.
- After big code changes, rebuild: `graphify update .` (no LLM, no API cost).
- `.graphifyignore` keeps out minified vendor files, renders, and research notes.
- graphify maps code. Pipeline rules, style packs and approval gates are in `AGENT_GUIDE.md` and `skills/`; read those directly.

## ruflo (multi-agent orchestration)

- MCP server `claude-flow` is in `.mcp.json`. Approve it once on the next `claude` start.
- Use it only when work splits into independent parts, for example:
  - review or test several tools in `tools/` at once
  - generate several scene variants for side-by-side review
  - audit many render outputs against the integrity rules
- Do not use it for creative decisions or anything that needs user approval. Approval gates in the pipeline still apply: every agent stops at the same gates.
- Keep swarms small (max 5 agents, set in `.mcp.json`).
- Health check: `npx ruflo@3.82.0 doctor`.

## Order of operations for a code task

1. `graphify query` to find the right files.
2. Serena or Read on just those symbols.
3. Edit.
4. If the change spans many independent files, hand the parts to a ruflo swarm.
5. `graphify update .` if the structure changed.
