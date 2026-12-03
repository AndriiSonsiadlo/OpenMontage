# Review request: is milestone M5 done? (1 request)

M5 in the roadmap: "studio-animation pipeline (edit gated; edit points to a thin studio wrapper that runs the stock edit director then renders a half-scale preview); drift test vs stock animation.yaml. Skills studio-intake, studio-library, studio-release; read-only reviewers (Read/Grep/Glob, no memory/Skill/Agent); ergonomic hooks + git pre-commit twin."
Acceptance: "Dry run on the fixture channel: an approved script cannot authorize changed keyframes; compose refuses without an approved preview digest; intake loads one channel; continuity negative fixture (prop changes hands + model switch between adjacent shots) produces both findings; run through the real checkpoint writer and compose path."

What was built (facts, all tested):
1. pipeline_defs/studio-animation.yaml = stock animation.yaml with: edit human_approval_default true, edit skill = a wrapper (runs the stock edit director, renders a half-size preview + 2 fps contact sheet, records preview sha256 in edit checkpoint metadata, stops for the owner), metadata.delivery_promise_default motion_led, metadata.preview_gate {stage: compose, approved_in: edit}. A drift test fails on any other difference from the stock file.
2. lib/checkpoint.py preview gate (generic, switched on by manifest metadata): compose cannot reach awaiting_human/completed unless the edit checkpoint is human_approved AND has preview_digest + preview_path AND the file's sha256 still matches. Stock pipelines unaffected.
3. Dry run on the fixture channel through the real write_checkpoint (stage prerequisites + approval gates + lease all active): compose refused without digest; refused when preview changed after approval; a redone edit awaiting approval blocks compose even though the old edit was approved; another session cannot write while the lease is held.
4. `python -m studio new-episode --channel X` creates the project with that channel's pipeline/playbook/series and writes studio/intake.json with only that channel's data. studio-intake skill (owner-invoked) loads only one channel's files.
5. Continuity check (python, plus a read-only reviewer agent): negative fixture (prop changes hands + model switch) gives both findings.
6. Three read-only reviewer agents (tools Read, Grep, Glob; +WebFetch for compliance); test checks no write tools and no memory field. studio-library skill never writes owner events.
7. Rendering through the Python atelier tool from a git worktree uses the worktree's own kit (proved with a marker file).
8. Episode lock: records pipeline + manifest digest, schema file, refuses a dirty repo.

NOT built (my judgement):
- Hooks and the git pre-commit twin (block media/large files and secret patterns on commit). Doc 11 calls them "ergonomics only, not a security boundary".
- "Approved script cannot authorize changed keyframes": I covered it as "a new edit awaiting approval blocks compose" and "preview changed after approval is refused". There is no digest binding script approval to later keyframe content in general; the stock pipeline already requires each gated stage's own approval.
- The compose path is exercised through write_checkpoint, not by actually rendering via video_compose in the dry run (that render path was proven separately in item 7).

Questions:
1. Is M5 DONE, DONE WITH SMALL GAPS (list), or NOT DONE (what must be built)? Be strict about the acceptance text.
2. Should the pre-commit hook be built now (cheap) or left optional? If now: exact checks.
Under 400 words.
