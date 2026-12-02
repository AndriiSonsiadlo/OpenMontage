# Owner delegated the open decisions to us

The owner approved the architecture (docs 00/11/13 you reviewed) and said: decide the remaining open items yourselves (Claude + you), do not wait for the owner; implement only M0 (pilot backup + restore test) and stop.

Facts: one person; Windows 11 + WSL2; drives C: (146 GB free) and D: (329 GB free, separate partition, unknown whether separate physical disk); no off-host backup provider chosen; no hardware security key known; owner lives in Poland (EU) per the account's timezone (Europe/Warsaw) - treat country as EU/Poland, NEEDS VERIFICATION by owner; budget USD 100-300/month; current practice is the agent calling paid providers after per-call owner OK; GoodSeed is the only channel; phase scope (manual publishing + owner-exported analytics first) was approved with the architecture.

Decide, each with: decision, one-line reason, what would make us revisit:
1. H1 paid-call mode (a agent-dispatched after per-call OK with agent-readable keys + small prepaid balances, auto-recharge off; or b owner-executed).
2. H3 hardware security key for signed approvals: adopt now / later / no.
3. H4 where owner-only actions happen (separate Windows account, other device, or same user accepted as advisory).
4. Backup target for M0 and later (local D: vs off-host; tool restic vs plain copy for M0).
5. Licensing consequence of EU residence for model choice (doc 04: MiniMax H3 / Pika H3 Flex open weights exclude EU, UK, US, KR; HunyuanVideo reportedly excludes EU). Which local open-weight models are off-limits and does hosted API use differ?
6. M0 acceptance: what exactly counts as a passed restore test for a code-driven Remotion pilot (offline render of which shot, compared how), given renders are deterministic-ish but GPU/Chrome differences exist.
Be concise.
