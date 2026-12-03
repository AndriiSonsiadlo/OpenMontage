# Studio edit director (studio-animation pipeline)

This is a thin wrapper. It adds one step to the stock edit stage: a preview the owner can watch before the full render.

## Steps

1. Read and follow `skills/pipelines/animation/edit-director.md` completely. It produces `edit_decisions`.
2. Render a half-size preview of the episode:
   - Use the channel's preview settings from `studio/channels/<channel>/channel.yaml` (`qa.preview.scale`, usually 0.5).
   - Render from the episode's git worktree at its pinned kit commit, not from the main checkout (see the episode lock).
   - Save it as `renders/preview_edit.mp4` in the project folder.
3. Make a contact sheet at `qa.preview.contact_sheet_fps` (usually 2 frames per second). Check it against the channel's integrity rules in `director-notes.md`: no clipping, clean limbs, feet on surfaces.
4. Write the edit checkpoint as `awaiting_human` with `metadata.preview_path` (`renders/preview_edit.mp4`) and `metadata.preview_digest` (the preview's sha256). Then add `metadata.preview_inputs_digest` = `lib.checkpoint.preview_inputs_digest(pipeline_dir, project_id)` and write it again. This fingerprint covers the edit decisions and every asset file the preview used.
5. Show the owner the preview and the contact sheet, then stop. This stage needs the owner's approval.

## Rules

- Compose and the final render refuse to run unless the edit is approved, the preview file is unchanged, and no keyframe, asset or edit decision changed since approval. If anything changed, render a new preview and ask the owner again.
- If anything changes after approval (edit decisions, assets, kit commit), make a new preview and ask again.
- Take the project's stage lease before writing, and pass `session_id` and `lease_id` on every checkpoint write (see `lib/project_lock.py`).
