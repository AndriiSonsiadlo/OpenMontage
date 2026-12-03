#!/usr/bin/env python3
"""Send a prompt to the OpenAI Responses API and log usage and estimated cost.

Research helper for the studio architecture review. Stdlib only.

Usage:
    python research/_consult/consult.py --name round1 --system sys.md prompt1.md [prompt2.md ...]

- Reads OPENAI_API_KEY and OPENAI_MODEL from the environment, then from the repo .env.
  The key is never printed or written anywhere.
- Writes the reply to research/_consult/out/<name>.md
- Appends one JSON line per call to research/_consult/usage.jsonl
- Exits non-zero on API errors or incomplete responses (never treat those as a review).
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
OUT = HERE / "out"
USAGE = HERE / "usage.jsonl"
DEFAULT_MODEL = "gpt-6.2-astra"

# USD per 1M tokens, standard tier, short context.
# Source: https://developers.openai.com/api/docs/pricing.md (fetched 2026-12-01)
PRICES = {
    "gpt-6.2-astra": (8.00, 40.00, 0.40),
    "gpt-6.2-sol": (2.00, 10.00, 0.10),
    "gpt-6.1-sol": (2.00, 10.00, 0.10),
    "gpt-6.1-terra": (1.00, 5.00, 0.05),
}


def _dotenv(name: str) -> str | None:
    env = REPO / ".env"
    if not env.exists():
        return None
    for line in env.read_text(encoding="utf-8").splitlines():
        if line.startswith(name + "="):
            val = line.split("=", 1)[1].strip().strip('"').strip("'")
            return val or None
    return None


def setting(name: str) -> str | None:
    return os.environ.get(name) or _dotenv(name)


def call(model: str, system: str, user: str, effort: str) -> dict:
    key = setting("OPENAI_API_KEY")
    if not key:
        sys.exit("OPENAI_API_KEY is not set")
    body = {
        "model": model,
        "instructions": system,
        "input": user,
        "reasoning": {"effort": effort},
        "store": False,
        "max_output_tokens": 32000,
    }
    body["stream"] = True
    req = urllib.request.Request(
        "https://api.openai.com/v1/responses",
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json",
                 "Accept": "text/event-stream"},
    )
    delay = 10
    for attempt in range(5):
        try:
            final = None
            with urllib.request.urlopen(req, timeout=1800) as r:
                for raw in r:
                    line = raw.decode("utf-8", errors="replace").strip()
                    if not line.startswith("data:"):
                        continue
                    data = line[5:].strip()
                    if data == "[DONE]":
                        break
                    ev = json.loads(data)
                    t = ev.get("type", "")
                    if t in ("response.completed", "response.incomplete", "response.failed"):
                        final = ev.get("response")
                    elif t == "error":
                        sys.exit(f"stream error: {json.dumps(ev)[:800]}")
            if final is None:
                raise TimeoutError("stream ended without a final response event")
            return final
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")[:800]
            if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                print(f"HTTP {e.code}, retrying in {delay}s", file=sys.stderr)
                time.sleep(delay)
                delay *= 2
                continue
            sys.exit(f"HTTP {e.code}: {detail}")
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if attempt < 2:
                print(f"network error {e}, retrying in {delay}s", file=sys.stderr)
                time.sleep(delay)
                delay *= 2
                continue
            raise
    sys.exit("exhausted retries")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--name", required=True)
    ap.add_argument("--system", required=True)
    ap.add_argument("--effort", default="high")
    ap.add_argument("--image", help="one PNG/JPG to attach (one image per request)")
    ap.add_argument("prompts", nargs="+")
    a = ap.parse_args()

    model = setting("OPENAI_MODEL") or DEFAULT_MODEL
    system = Path(a.system).read_text(encoding="utf-8")
    user = "\n\n".join(Path(p).read_text(encoding="utf-8") for p in a.prompts)

    if a.image:
        import base64
        mime = "image/png" if a.image.lower().endswith(".png") else "image/jpeg"
        b64 = base64.b64encode(Path(a.image).read_bytes()).decode()
        user = [{"role": "user", "content": [
            {"type": "input_text", "text": user},
            {"type": "input_image", "image_url": f"data:{mime};base64,{b64}"},
        ]}]

    t0 = time.time()
    resp = call(model, system, user, a.effort)
    secs = round(time.time() - t0, 1)

    text = "".join(
        c.get("text", "")
        for item in resp.get("output", [])
        if item.get("type") == "message"
        for c in item.get("content", [])
        if c.get("type") == "output_text"
    )
    u = resp.get("usage", {}) or {}
    tin = u.get("input_tokens", 0)
    tout = u.get("output_tokens", 0)
    cached = (u.get("input_tokens_details") or {}).get("cached_tokens", 0)
    reasoning = (u.get("output_tokens_details") or {}).get("reasoning_tokens", 0)
    p = PRICES.get(model)
    cost = None
    if p:
        cost = round(((tin - cached) * p[0] + cached * p[2] + tout * p[1]) / 1e6, 4)

    rec = {
        "ts": datetime.now(timezone.utc).isoformat(),
        "name": a.name,
        "model": resp.get("model", model),
        "status": resp.get("status"),
        "input_tokens": tin,
        "cached_tokens": cached,
        "output_tokens": tout,
        "reasoning_tokens": reasoning,
        "est_cost_usd": cost,
        "seconds": secs,
    }
    with open(USAGE, "a", encoding="utf-8") as f:
        f.write(json.dumps(rec) + "\n")

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{a.name}.md").write_text(text, encoding="utf-8")
    print(json.dumps(rec))
    if resp.get("status") != "completed" or not text.strip():
        sys.exit(f"INCOMPLETE response: status={resp.get('status')} "
                 f"reason={resp.get('incomplete_details')}")


if __name__ == "__main__":
    main()
