**Verdict: NOT DONE.** The drift test, single-channel intake, continuity fixture, and real checkpoint-writer tests are convincing. Two acceptance claims remain unproven, and the hooks are named deliverables even though they are not a security boundary.

1. **Changed keyframes:** A changed preview and a reopened edit are not the stated negative case. On the fixture, approve the script and edit, then change a keyframe consumed by compose. Leave the script approval and approved preview bytes untouched. Invoke compose normally; it must refuse the changed input until the owner approves its new preview. If this already passes, add only the regression test. If it fails, bind **edit approval**, not script approval, to the keyframe inputs used to render the preview, and verify that binding before compose.
2. **Real compose path:** A `write_checkpoint` refusal proves a state transition is blocked, not that rendering is blocked. The separate worktree test proves kit selection, not gate integration. Run the negative cases through the production compose entry point and assert no render starts; run an unchanged approved case through that same entry point to a rendered fixture output. **NEEDS VERIFICATION:** where compose resolves its keyframe inputs and whether it checks approval before invoking `video_compose`.

**Other scope checks:** `studio-release` is named but not evidenced; verify it or implement it. On a literal `Read/Grep/Glob` allowlist, compliance `WebFetch` is outside scope. Remove it or obtain an explicit exception; test exact tool sets, not just absence of write tools.

**Build the hooks now; keep installation opt-in.** Optional enforcement is consistent with “ergonomics only”; omitting the deliverable is not. Proposed policy (not existing repository policy):

- Use one checker for both hooks. At commit, inspect staged destination paths and index blobs for additions, copies, renames, and modifications; skip deletions.
- Reject case-insensitive media suffixes `.png/.jpg/.jpeg/.webp/.gif/.exr/.mp4/.mov/.wav/.mp3` and blobs over 10 MiB. Allow only explicitly listed fixture paths for these two checks.
- Reject private-key PEM headers and known token patterns, e.g. `ghp_[A-Za-z0-9]{36}` and `AKIA[0-9A-Z]{16}`. Report path and rule, never matched content.
- Test both hooks against identical cases, including a staged secret removed only from the working tree.