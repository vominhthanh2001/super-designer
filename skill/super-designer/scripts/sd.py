#!/usr/bin/env python3
"""Super-Designer CLI (`sd`): one entry for the scripts next to this file.

  sd shots <url> [--out DIR] [--routes /,/admin] [--use "type #name Ana | press Enter"]
  sd probe <url> [--routes /,/admin] [--out critique/probe] [--homes chrome,safari,app]
  sd setup                                   (once per computer: Safari's engine)
  sd fingerprint claim|check|save|list|forget ...
  sd final <project-dir> <url> --name <project> [--routes /,/admin] [--workplace /admin] [--without safari]
  sd gate <project-dir> [--without safari]
  sd clean <dir> [--yes]
  sd archive <project-dir>
  sd lesson list|add|drop
  sd audit <project-dir> [--json]
  sd bench <url...> [--routes ...] [--engines chrome,msedge,webkit] [--viewports desktop,mobile]
  sd verify <project-dir> <url> [--routes ...]
  sd help | sd --self-test
"""

from __future__ import annotations

import contextlib
import json
import os
import runpy
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import urljoin, urlsplit

SCRIPTS_DIR = Path(__file__).resolve().parent
AUDIT = SCRIPTS_DIR / "audit_ui.py"
BENCH = SCRIPTS_DIR / "benchmark_ui.py"
SHOTS = SCRIPTS_DIR / "shots.py"
FINGERPRINT = SCRIPTS_DIR / "fingerprint.py"
PROBE = SCRIPTS_DIR / "probe.py"
EVIDENCE = SCRIPTS_DIR / "evidence.py"

VALUE_FLAGS = {"--url", "--routes", "--project-dir", "--engines", "--viewports", "--duration-ms", "--cpu-throttle", "--name", "--workplace", "--without", "--homes", "--out", "--max", "--budget"}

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
  sd probe <url> --routes /,/admin            Press everything on desktop and phone and write down what happens
  sd shots <url> --out critique/round-1       First screens, masked structure, motion strips, full pages
  sd shots <url> --out critique/round-1-check After the rework: only the pages you touched, to close the critics' list
           --use "type #name Ana | press Enter"   ...and a strip of someone using the main thing
  sd fingerprint check <url> --name <project> Same kind of page as an earlier one, or as generated pages everywhere?
                                              Writes critique/lineup.png: all of them without colour
           --workplace                        ...for an admin area or a tool

At the end, once
  sd final <dir> <url> --name shop --routes /,/admin --workplace /admin
                                              Whatever is still open: Safari's engine, an app window (WebView), speed, sameness, gate.
                                              Stops at the first fault; what was clean is not repeated
  sd clean <dir>                              Pictures of old rounds and leftovers of stopped runs: how much disk (--yes removes them)

One check runs at a time on this computer; the others wait. A clean result is not computed twice (--again forces it).

Single checks
  sd audit <dir>                              Static engineering audit
  sd bench <url...> [--routes ...]            Live run in Chrome and Edge at 4x CPU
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
    if cmd in ("gate", "lesson", "archive", "clean"):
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
        where = Path(rest[rest.index("--out") + 1]).parent if "--out" in rest[:-1] else Path.cwd()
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
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / "x.py"
        f.write_text("import sys\nprint('ran', sys.argv[1:])\nsys.exit(3)", encoding="utf-8")
        assert here([sys.executable, str(f), "a"]) == 3 and sys.argv[0] != str(f)
    assert build_command(["archive", "."])[1:] == [str(EVIDENCE), "archive", "."]
    v_dir_only = build_command(["verify", "./app"])
    assert v_dir_only[1] == str(AUDIT)
    print("SELF-TEST PASSED: sd CLI dispatcher (shots / probe / fingerprint / audit / bench / verify / gate / lesson) verified.")


def main() -> int:
    if "--self-test" in sys.argv[1:]:
        run_self_test()
        return 0
    for out in (sys.stdout, sys.stderr):  # Vietnamese survives a Windows pipe
        if hasattr(out, "reconfigure"):
            out.reconfigure(encoding="utf-8", errors="replace")
    if sys.argv[1:2] == ["final"]:
        return final(sys.argv[2:])
    try:
        cmd = build_command(sys.argv[1:])
    except ValueError as err:
        print(f"[sd] {err}", file=sys.stderr)
        return 2
    if not cmd:
        print(HELP_TEXT)
        return 0
    return go(sys.argv[1:], cmd)


HEAVY = ("probe", "shots", "fingerprint", "verify", "bench", "fps")


@contextlib.contextmanager
def turn(cmd: str):
    """One check at a time on this computer, however many projects are being built. The system itself lets go
    of the lock when a run is killed, so nothing can stay stuck."""
    import evidence

    evidence.HOME.mkdir(parents=True, exist_ok=True)
    told = False
    with open(evidence.HOME / "busy.lock", "a+b") as f:
        while True:
            try:
                if os.name == "nt":
                    import msvcrt

                    f.seek(0)
                    msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
                else:
                    import fcntl

                    fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError:
                if not told:
                    told = True
                    print(f"[waiting] another sd check is running on this computer; sd {cmd} starts right after it. Leave this command running, do not start a second one.", file=sys.stderr, flush=True)
                time.sleep(1)
        yield


def gently() -> None:
    """The person at this computer comes first: browsers opened from here only get what is left over."""
    with contextlib.suppress(Exception):
        if os.name == "nt":
            import ctypes

            k = ctypes.windll.kernel32
            k.GetCurrentProcess.restype = ctypes.c_void_p
            k.SetPriorityClass.argtypes = [ctypes.c_void_p, ctypes.c_uint32]
            k.SetPriorityClass(k.GetCurrentProcess(), 0x00004000)
        else:
            os.nice(8)


def nothing_new(argv: list[str]) -> str:
    """The same check on the same source gives the same answer: do not run it twice."""
    import evidence

    cmd, rest = argv[0].lower(), argv[1:]
    if cmd not in ("probe", "verify") or "--self-test" in rest:
        return ""
    urls, dirs, _ = _split_args(rest)
    root = evidence.find_project(Path(dirs[0]).resolve() if cmd == "verify" and dirs else Path.cwd())
    f = root and root / "critique" / "record.json"
    if not f or not f.is_file():
        return ""
    want = {r.strip() for r in (rest[rest.index("--routes") + 1] if "--routes" in rest[:-1] else (urlsplit(urls[0]).path if urls and cmd == "probe" else "") or "/").split(",")}
    homes = set((rest[rest.index("--homes") + 1] if "--homes" in rest[:-1] else "chrome").split(","))
    now = evidence.source_hash(root)
    for r in json.loads(f.read_text(encoding="utf-8")).values():
        if r["what"] == cmd and r["ok"] and r["source"] == now and want <= set(r["routes"]) and (cmd != "probe" or homes <= set(r.get("homes") or [])):
            return r["when"]
    return ""


def go(argv: list[str], cmd: list[str]) -> int:
    name = argv[0].lower()
    if "--again" in argv:
        argv, cmd = [a for a in argv if a != "--again"], [a for a in cmd if a != "--again"]
    else:
        when = nothing_new(argv)
        if when:
            print(f"[skipped] nothing in the source changed since sd {name} came out clean ({when}). To run it anyway: --again")
            return 0
    if cmd[1] == "-m":
        return subprocess.run(cmd).returncode
    heavy = name in HEAVY and not (name == "fingerprint" and argv[1:2] not in (["check"], ["save"]))
    with turn(name) if heavy else contextlib.nullcontext():
        if heavy and name not in ("verify", "bench", "fps"):  # a frame rate measured at low priority would be wrong
            gently()
        code = here(cmd)
    keep_proof(argv, code)
    return code


def here(cmd: list[str]) -> int:
    """Run the script inside this very process. As a separate process it would go on, browsers and all, after someone stops sd."""
    old, sys.argv = sys.argv, cmd[1:]
    try:
        runpy.run_path(cmd[1], run_name="__main__")
        return 0
    except SystemExit as e:
        if isinstance(e.code, str):
            print(e.code, file=sys.stderr)
        return e.code if isinstance(e.code, int) else 1 if e.code else 0
    finally:
        sys.argv = old


def final(rest: list[str]) -> int:
    """Everything the gate asks for, once, in the cheapest order. Stops at the first thing that has to be fixed."""
    import evidence

    urls, dirs, _ = _split_args(rest)
    if not urls or not dirs:
        print('[sd] Use: sd final <dir> <url> --name <project> [--routes "/,/admin"] [--workplace "/admin"] [--without safari]', file=sys.stderr)
        return 2
    val = lambda k, d="": rest[rest.index(k) + 1] if k in rest[:-1] else d  # noqa: E731
    url, root, name = urls[0], Path(dirs[0]).resolve(), val("--name", Path(dirs[0]).resolve().name)
    routes, desk, without = val("--routes", urlsplit(url).path or "/"), [r.strip() for r in val("--workplace").split(",") if r.strip()], val("--without")
    homes = ",".join(h for h in ("chrome", "safari", "app") if h not in without.split(","))
    os.chdir(root)
    front = next((r.strip() for r in routes.split(",") if r.strip() not in desk), "/")
    steps = [["probe", url, "--routes", routes, "--homes", homes], ["fingerprint", "check", urljoin(url, front), "--name", name],
             *[["fingerprint", "check", urljoin(url, r), "--name", f"{name} {r}", "--workplace", "--out", "critique/lineup-work.png"] for r in desk[:1]],
             ["verify", ".", url, "--routes", routes]]
    f = root / "critique" / "record.json"
    seen = [r for r in (json.loads(f.read_text(encoding="utf-8")).values() if f.is_file() else []) if r["what"] == "shots" and any(x.startswith("round-") for x in r["routes"])]
    if seen and all(r["source"] != evidence.source_hash(root) for r in seen):
        steps.append(["shots", url, "--routes", routes, "--out", "critique/final"])
    for n, s in enumerate(steps, 1):
        print(f"\n--- {n} of {len(steps)}: sd {s[0]} ---", flush=True)
        if go(s, build_command(s)):
            print(f"\n[stopped] sd {s[0]} found something. Fix it, then run sd final again: what was clean is not repeated.")
            return 1
    print("\n--- sd gate ---", flush=True)
    return go(["gate", str(root)], build_command(["gate", str(root), *(["--without", without] if without else [])]))


if __name__ == "__main__":
    raise SystemExit(main())
