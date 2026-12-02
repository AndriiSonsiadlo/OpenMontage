# Spec: spend guard seam and paid-operation journal

Status: PROPOSAL (decisions D11, D12). The journal is ADVISORY while provider keys are agent-readable; the hard exposure bound is prepaid provider balances with auto-recharge off.

## Seam [PATCH to tools/base_tool.py]
- Optional guard factory selected by trusted startup configuration (owner-controlled config file, not an arbitrary env-imported module). Unset = stock behavior.
- Call site: inside the cache-miss path of the wrapped `execute`, before the implementation runs, outside the instrumentation's exception suppression. `before(tool, inputs, estimate)` returns either an `op_id` for a new attempt, or a stored result reference (output digest + ToolResult snapshot) when the intent is already settled, in which case the implementation is NOT executed; it may raise `SpendVetoed` or `IntentUnresolved`. `after(op_id, result | exception)`.
- Each route in `studio/routes.yaml` declares `chargeable_requests_per_execute` and `sdk_retries`, which MUST be 0 (implicit retries disabled); a route whose SDK cannot disable implicit retries is guarded per chargeable request (the guard wraps each request) or is not enabled for automatic dispatch (F02).
- Billing classification is owned by the studio route table `studio/routes.yaml` (owner-maintained), traced to the actual chargeable request including SDK retries and polling (F02, F03). Channel `generation_routes` may only NARROW it. Reserve only for routes classified `direct`; `delegating` (selectors) and `none` are not reserved; unclassified tools with runtime API/HYBRID are vetoed in guarded mode.
- Estimate: `BaseTool.estimate_cost` / `dry_run` [EXISTS]. If `quote_required` or stale, allowed only when an owner-approved bounded ceiling exists for that route (model, count, duration, retries); otherwise veto with an "owner dispatch" message.

## Journal (`~/studio-data/ops/journal.sqlite`, stdlib sqlite3, WAL mode)

```sql
CREATE TABLE operations (
  op_id TEXT PRIMARY KEY,            -- uuid of this attempt
  intent_key TEXT NOT NULL UNIQUE,   -- (project, lock_revision, shot, take, operation); rerolls get a new take id (F02)
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  project_id TEXT NOT NULL, channel_id TEXT NOT NULL, batch_id TEXT, period TEXT NOT NULL,  -- period = billing month of dispatch
  tool TEXT NOT NULL, provider TEXT, model TEXT,
  input_digest TEXT NOT NULL, call_id TEXT,  -- events.jsonl correlation
  ceiling_cents INTEGER NOT NULL, estimate_cents INTEGER,   -- integer money (F03)
  state TEXT NOT NULL CHECK (state IN ('reserved','dispatched','settled','failed_no_charge','outcome_unknown','released')),
  provider_job_id TEXT, actual_cents INTEGER,
  result_ref TEXT,                   -- written in the same transaction as settlement: output digest + ToolResult snapshot path in the media store (F02)
  note TEXT
);
CREATE TABLE envelopes (scope TEXT, scope_id TEXT, period TEXT, envelope_cents INTEGER, PRIMARY KEY (scope, scope_id, period));
-- scope: studio|channel (period = month) ; episode|batch (period = 'lifetime', spans month-end)
CREATE TABLE fixed_costs (period TEXT, item TEXT, cents INTEGER, PRIMARY KEY (period, item));        -- subscriptions counted once, studio level
```

- Before dispatch, atomically claim `intent_key` (`BEGIN IMMEDIATE`): if a settled result exists, reuse it; if an attempt is unresolved, block. Then check ALL applicable envelopes (studio total incl. fixed costs, channel, episode from the lock, approved batch): open holds (`reserved+dispatched+outcome_unknown` ceilings) + settled actuals must fit each; else veto. Unresolved holds carry into the next period until reconciled. Persist dispatch intent before network I/O and the provider job id as soon as received. No transaction held across network calls.
- Until H1 is decided: mode (a) as today (agent-dispatched with per-call owner OK), guard in record-only mode; the journal is advisory. Mode (b) (owner-executed, keys outside the agent's reach) is the enforced alternative. See doc 11 s.13 for the terminology.
- Backups use SQLite's online backup API (`.backup`), not a file copy of a WAL database (F13).
- `outcome_unknown` keeps its hold until reconciled by the owner path (no CLI for agents to clear holds).
- Project archive does not remove journal rows.
- Reports: `python -m studio report spend --period 2026-12` (per channel, per episode, per batch, per route, unknown outcomes, reroll rate) and `report reconcile` comparing journal totals to provider invoices/dashboards.

## Tests
Veto -> zero provider requests; kill after remote acceptance but before local save -> resume makes zero new submissions (F02); two channels race for the last studio funds -> one wins (F03); cache hit -> no reservation; selector with two paid attempts -> two reservations at leaves only; kill after dispatch -> `outcome_unknown`, no resubmit on restart; two projects race last funds -> exactly one succeeds; an episode envelope spanning month-end is enforced across the rollover; a batch spanning two months is refused on its BATCH ceiling while studio, channel and episode envelopes still have funds; a settled intent returns its stored result without executing; telemetry disabled -> veto still works.
