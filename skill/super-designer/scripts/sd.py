#!/usr/bin/env python3
"""Super-Designer CLI (`sd`): one entry for the scripts next to this file.

  sd shots <url> [--out DIR] [--routes /,/admin] [--use "type #name Ana | press Enter"]
  sd probe <url> [--routes /,/admin] [--out critique/probe] [--homes chrome,safari,app]
  sd setup                                   (once per computer: Safari's engine)
  sd fingerprint claim|check|save|list|forget ...
  sd gate <project-dir> [--without safari]
  sd archive <project-dir>
  sd lesson list|add|drop
  sd audit <project-dir> [--json]
  sd bench <url...> [--routes ...] [--engines chrome,msedge,webkit] [--viewports desktop,mobile]
  sd verify <project-dir> <url> [--routes ...]
  sd help | sd --self-test
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
AUDIT = SCRIPTS_DIR / "audit_ui.py"
BENCH = SCRIPTS_DIR / "benchmark_ui.py"
SHOTS = SCRIPTS_DIR / "shots.py"
FINGERPRINT = SCRIPTS_DIR / "fingerprint.py"
PROBE = SCRIPTS_DIR / "probe.py"
EVIDENCE = SCRIPTS_DIR / "evidence.py"

VALUE_FLAGS = {"--url", "--routes", "--project-dir", "--engines", "--viewports", "--duration-ms", "--cpu-throttle"}

HELP_TEXT = """Super-Designer v0.4.5 CLI (sd)
------------------------------
Once per computer
  sd setup                                    Get WebKit, the engine of Safari and iPhones, for probe, shots and verify

Before building
  sd lesson list                              Questions that earlier projects taught this computer
  sd fingerprint claim --name shop --lead "living cloth" --type "A,B" --ground "#.." --accent "#.."
                                              Is this material and look still free?
Before a renew
  sd fingerprint save <url> --name "shop before"   Remember the old look, so the new one has to differ (admin: --workplace)
  sd archive <dir>                            Put the old brief, log, tasks and critique away; rounds start again at 1

See (before judging)
  sd probe <url> --routes /,/admin            Press everything on desktop and phone, in Chrome, in Safari's engine and
                                              inside an app window (WebView), and write down what happens
           --homes chrome                     ...only Chrome, quicker while you are still building
  sd shots <url> --out critique/round-1       First screens, masked structure, motion strips, full pages
           --use "type #name Ana | press Enter"   ...and a strip of someone using the main thing
  sd fingerprint check <url> --name <project> Same kind of page as an earlier one, or as generated pages everywhere?
                                              Writes critique/lineup.png: all of them without colour
           --workplace                        ...for an admin area or a tool

Check
  sd audit <dir>                              Static engineering audit
  sd bench <url...> [--routes ...]            Live run in Chrome, Edge (4x CPU) and WebKit
  sd verify <dir> <url> [--routes ...]        Both
  sd shots <url> --out critique/final         Changed code after the last critics? Compares the pictures with what they saw
  sd gate <dir>                               What is still missing before this may be called finished
  sd fingerprint save <url> --name <project>  Remember an accepted project (also: list, forget)
  sd lesson add "<question?>" --from "<project>"   Teach this computer a kind of mistake

In your AI chat (Claude Code, Codex, Gemini / Antigravity)
  /super-designer-build <idea>                Study, three directions, build, critic loop, verify
  /super-designer-renew <dir>                 New structure for an existing product
  /super-designer-critique <url>              Independent critic, images only (use a fresh session)
  /super-designer-review <dir> [url]          Read-only: design, tasks, engineering
  /super-designer-fix <dir> [url]             Repair without changing the direction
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
    if cmd == "shots":
        return [sys.executable, str(SHOTS), *rest]
    if cmd == "fingerprint":
        return [sys.executable, str(FINGERPRINT), *rest]
    if cmd == "probe":
        return [sys.executable, str(PROBE), *rest]
    if cmd == "setup":
        return [sys.executable, "-m", "playwright", "install", *(rest or ["webkit"])]
    if cmd in ("gate", "lesson", "archive"):
        return [sys.executable, str(EVIDENCE), cmd, *rest]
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


def keep_proof(argv: list[str], code: int) -> None:
    """Leave a record for `sd gate`: which source this result belongs to."""
    import evidence

    cmd, rest = argv[0].lower(), argv[1:]
    where = None
    if cmd == "verify":
        urls, dirs, _ = _split_args(rest)
        where = Path(dirs[0]) if dirs and urls else None
    elif cmd == "probe" and "--self-test" not in rest:
        where = Path(rest[rest.index("--out") + 1]) if "--out" in rest[:-1] else Path.cwd()
    elif cmd == "fingerprint" and rest[:1] == ["check"]:
        where = Path.cwd()
    elif cmd == "shots" and "--self-test" not in rest:
        where = Path(rest[rest.index("--out") + 1]) if "--out" in rest[:-1] else Path("critique/round-1")
    root = where and evidence.find_project(where.resolve())
    if root and cmd == "shots":
        if code == 0:
            evidence.record(root, cmd, True, where.name)
    elif root and cmd == "probe":
        f = where / "critique" / "probe" / "probe.json" if where == Path.cwd() else where / "probe.json"
        got = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
        evidence.record(root, cmd, code == 0, ",".join(got.get("routes") or ["/"]), homes=got.get("homes") or [])
    elif root:
        i = rest.index("--routes") + 1 if "--routes" in rest[:-1] else 0
        # the workplace is checked on its own: passing there must not hide a public page that failed
        evidence.record(root, cmd, code == 0, rest[i] if i else "/ (workplace)" if "--workplace" in rest else "/")


def run_self_test() -> None:
    assert build_command(["audit", "./app"])[1:] == [str(AUDIT), "./app"]
    b = build_command(["bench", "http://127.0.0.1:4201/", "--routes", "/,/admin"])
    assert b[1] == str(BENCH) and "--routes" in b and "/,/admin" in b and "--cpu-throttle" in b
    v = build_command(["verify", "./app", "http://127.0.0.1:4201/", "--routes", "/,/admin/orders", "--engines", "chrome"])
    assert "--project-dir" in v and "./app" in v
    assert v[v.index("--routes") + 1] == "/,/admin/orders"
    assert v[v.index("--engines") + 1] == "chrome"
    assert build_command(["shots", "http://x/", "--out", "o"]) == [sys.executable, str(SHOTS), "http://x/", "--out", "o"]
    assert build_command(["fingerprint", "list"])[1:] == [str(FINGERPRINT), "list"]
    assert build_command(["probe", "http://x/"])[1:] == [str(PROBE), "http://x/"]
    assert build_command(["gate", "."])[1:] == [str(EVIDENCE), "gate", "."]
    assert build_command(["setup"])[1:] == ["-m", "playwright", "install", "webkit"]
    assert build_command(["archive", "."])[1:] == [str(EVIDENCE), "archive", "."]
    v_dir_only = build_command(["verify", "./app"])
    assert v_dir_only[1] == str(AUDIT)
    print("SELF-TEST PASSED: sd CLI dispatcher (shots / probe / fingerprint / audit / bench / verify / gate / lesson) verified.")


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
    code = subprocess.run(cmd, env={"PYTHONIOENCODING": "utf-8", **os.environ}).returncode  # Vietnamese survives a Windows pipe
    keep_proof(sys.argv[1:], code)
    return code


if __name__ == "__main__":
    raise SystemExit(main())
