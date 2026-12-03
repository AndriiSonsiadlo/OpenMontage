# Studio edit director (studio-animation pipeline)

This is a thin wrapper. It adds one step to the stock edit stage: a preview the owner can watch before the full render.

## Steps

1. Read and follow `skills/pipelines/animation/edit-director.md` completely. It produces `edit_decisions`.
2. Render a half-size preview of the episode:
   - Use the channel's preview settings from `studio/channels/<channel>/channel.yaml` (`qa.preview.scale`, usually 0.5).
   - Render from the episode's git worktree at its pinned kit commit, not from the main checkout (see the episode lock).
   - Save it as `renders/preview_edit.mp4` in the project folder.
3. Make a contact sheet at `qa.preview.contact_sheet_fps` (usually 2 frames per second). Check it against the channel's integrity rules in `director-notes.md`: no clipping, clean limbs, feet on surfaces.
4. Record the preview's sha256 in the edit checkpoint's `metadata.preview_digest`. Write the checkpoint as `awaiting_human`.
5. Show the owner the preview and the contact sheet, then stop. This stage needs the owner's approval.

## Rules

- The compose stage must not start unless the approved edit checkpoint has a `preview_digest`, and that digest matches the preview file on disk.
- If anything changes after approval (edit decisions, assets, kit commit), make a new preview and ask again.
- Take the project's stage lease before writing, and pass `session_id` and `lease_id` on every checkpoint write (see `lib/project_lock.py`).
