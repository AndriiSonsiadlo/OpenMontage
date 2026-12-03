# Commit check (opt-in)

Stops media files, files over 10 MiB and secrets (private keys, GitHub, AWS, OpenAI, ElevenLabs keys) from being committed. It checks what is staged, so it also catches a secret that was removed from the file but is still staged.

Install the git hook (once per clone):

    printf '#!/bin/sh\nexec .venv/bin/python -m studio.hooks.check_commit\n' > .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit

Claude Code twin: in `.claude/settings.local.json` add a PreToolUse hook with matcher `Bash` and command
`.venv/bin/python -m studio.hooks.check_commit --claude-hook`.

Allowed test fixtures go in `allowed_media.txt`. This is a convenience, not a security boundary.
