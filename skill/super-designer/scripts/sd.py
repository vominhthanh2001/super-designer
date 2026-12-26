#!/usr/bin/env python3
"""Super-Designer CLI (`sd`) — thin wrapper over audit_ui.py and benchmark_ui.py.

Usage:
  sd audit <project-dir> [--json]
  sd bench <url...> [--routes /,/admin] [--engines chrome,msedge] [--viewports desktop,mobile] [--cpu-throttle 4]
  sd verify <project-dir> <url> [--routes /,/admin] [extra benchmark flags...]
  sd help
  sd --self-test
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
AUDIT = SCRIPTS_DIR / "audit_ui.py"
BENCH = SCRIPTS_DIR / "benchmark_ui.py"

VALUE_FLAGS = {"--url", "--routes", "--project-dir", "--engines", "--viewports", "--duration-ms", "--cpu-throttle"}

HELP_TEXT = """Super-Designer v0.4.1 CLI (sd)
------------------------------
Terminal CLI (PowerShell / Bash):
  sd audit <dir>                  Trap-free static engineering UI audit (audit_ui.py)
  sd bench <url...> [--routes …]  Live Chrome + Microsoft Edge Depth-2 benchmark (4x CPU)
  sd verify <dir> <url> [flags]   Combined static audit + Chrome & Edge Depth-2 benchmark
  sd help                         Show this help message

IDE / AI Chat (Claude Code · OpenAI Codex · Gemini · Antigravity):
  /super-designer-build <idea>        Build original UI + spatial motion + Chrome/Edge verify
  /super-designer-renew <dir>         Redesign & elevate existing UI + Depth-2 verify
  /super-designer-review <dir> [url]  Read-only FE code + static + Chrome/Edge Depth-2 review (/100)
  /super-designer-fix <dir> [url]     Review, fix every root cause & re-verify until PASS
"""


def _split_args(rest: list[str]) -> tuple[list[str], list[str], list[str]]:
    """Split CLI args into (urls, dirs, flags) while preserving space-separated `--flag value` pairs."""
    urls: list[str] = []
    dirs: list[str] = []
    flags: list[str] = []
    i = 0
    while i < len(rest):
        tok = rest[i]
        if tok.startswith("-"):
            flags.append(tok)
            if tok in VALUE_FLAGS and i + 1 < len(rest):
                flags.append(rest[i + 1])
                i += 2
                continue
        elif tok.startswith(("http://", "https://")):
            urls.append(tok)
        else:
            dirs.append(tok)
        i += 1
    return urls, dirs, flags


def _has_flag(flags: list[str], name: str) -> bool:
    return any(f == name or f.startswith(name + "=") for f in flags)


def build_command(argv: list[str]) -> list[str]:
    if not argv or argv[0] in ("help", "-h", "--help"):
        return []
    cmd, rest = argv[0].lower(), argv[1:]
    if cmd in ("audit", "check"):
        if not rest:
            raise ValueError("Missing directory path: sd audit <project-dir>")
        return [sys.executable, str(AUDIT), *rest]
    if cmd in ("bench", "fps"):
        urls, extra_pos, flags = _split_args(rest)
        if extra_pos:
            raise ValueError(f"Unexpected positional argument(s) for sd bench: {extra_pos}")
        if not urls and not _has_flag(flags, "--url"):
            raise ValueError("Missing URL: sd bench http://127.0.0.1:4201/")
        out = [sys.executable, str(BENCH)]
        for u in urls:
            out.extend(["--url", u])
        if not _has_flag(flags, "--cpu-throttle"):
            out.extend(["--cpu-throttle", "4"])
        out.extend(flags)
        return out
    if cmd == "verify":
        urls, dirs, flags = _split_args(rest)
        if dirs and not urls and not _has_flag(flags, "--url"):
            return [sys.executable, str(AUDIT), dirs[0], *flags]
        if not urls and not _has_flag(flags, "--url"):
            raise ValueError("Usage: sd verify <dir> <url> or sd verify <dir>")
        out = [sys.executable, str(BENCH)]
        if dirs and not _has_flag(flags, "--project-dir"):
            out.extend(["--project-dir", dirs[0]])
        for u in urls:
            out.extend(["--url", u])
        if not _has_flag(flags, "--cpu-throttle"):
            out.extend(["--cpu-throttle", "4"])
        out.extend(flags)
        return out
    raise ValueError(f"Unknown CLI command: '{cmd}'. Run `sd help` to see CLI & IDE commands.")


def run_self_test() -> None:
    assert build_command(["audit", "./app"])[1:] == [str(AUDIT), "./app"]
    b = build_command(["bench", "http://127.0.0.1:4201/", "--routes", "/,/admin"])
    assert b[1] == str(BENCH) and "--routes" in b and "/,/admin" in b and "--cpu-throttle" in b
    v = build_command(["verify", "./app", "http://127.0.0.1:4201/", "--routes", "/,/admin/orders", "--engines", "chrome"])
    assert "--project-dir" in v and "./app" in v
    assert v[v.index("--routes") + 1] == "/,/admin/orders"
    assert v[v.index("--engines") + 1] == "chrome"
    v_dir_only = build_command(["verify", "./app"])
    assert v_dir_only[1] == str(AUDIT)
    print("SELF-TEST PASSED: sd CLI dispatcher (audit / bench / verify + --routes option pairs) verified.")


def main() -> int:
    if "--self-test" in sys.argv[1:]:
        run_self_test()
        return 0
    try:
        cmd = build_command(sys.argv[1:])
    except ValueError as err:
        print(f"[sd] {err}", file=sys.stderr)
        return 2
    if not cmd:
        print(HELP_TEXT)
        return 0
    return subprocess.run(cmd).returncode


if __name__ == "__main__":
    raise SystemExit(main())
