#!/usr/bin/env python3
"""Super-Designer CLI (`sd`): one entry for the scripts next to this file.

  sd new <project-dir>
  sd look <url> [--routes /,/admin/] [--use "type #name Ana | press Enter"]
  sd probe <url> [--routes /,/admin/] [--homes chrome,safari,app]
  sd setup                                   (once per computer: Safari's engine)
  sd final <project-dir> <url> [--routes /,/admin/] [--without safari]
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
import io
import json
import os
import runpy
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import urlsplit

SCRIPTS_DIR = Path(__file__).resolve().parent
AUDIT = SCRIPTS_DIR / "audit_ui.py"
BENCH = SCRIPTS_DIR / "benchmark_ui.py"
SHOTS = SCRIPTS_DIR / "shots.py"
PROBE = SCRIPTS_DIR / "probe.py"
EVIDENCE = SCRIPTS_DIR / "evidence.py"

VALUE_FLAGS = {"--url", "--routes", "--project-dir", "--engines", "--viewports", "--duration-ms", "--cpu-throttle", "--name", "--workplace", "--without", "--homes", "--out", "--max", "--budget"}

HELP_TEXT = """Super-Designer v0.1.1 CLI (sd)
------------------------------
Once per computer
  sd setup                                    Get WebKit, the engine of Safari and iPhones

Start
  sd new <dir>                                The kit (store, forms, dialogs, undo, dates, motion that pauses), empty pages,
                                              the form for design.md, and the questions earlier projects taught this computer
Before a renew
  sd archive <dir>                            Put the old design.md and critique away

While building
  sd look <url> --routes /,/admin/            Four sheets: first sight, all pages to the end, how it moves,
                                              and every phone size, tablet, wide screen, Safari and app window
         --use "type #name Ana | press Enter"     ...and someone using it
  sd probe <url> --routes /,/admin/           Press everything, draw the window from wide to narrow, put long data in,
                                              and say what is wrong

At the end, once
  sd final <dir> <url> --routes /,/admin/
                                              Whatever is still open: Safari's engine, an app window (WebView), speed, gate.
                                              Stops at the first fault; what was clean is not repeated
  sd clean <dir>                              Old pictures and leftovers of stopped runs: how much disk (--yes removes them)

One check runs at a time on this computer; the others wait. A clean result is not computed twice (--again forces it).

Single checks
  sd audit <dir>                              Reads the source only
  sd bench <url...> [--routes ...]            Live run in Chrome and Edge at 4x CPU
  sd verify <dir> <url> [--routes ...]        Both
  sd gate <dir>                               What is still missing before this may be called finished
  sd lesson add "<question?>" --from "<project>"   Teach this computer a kind of mistake

In your AI chat (Claude Code, Codex, Gemini / Antigravity)
  /super-designer-build <idea>                Ask, agree, build, look, fix, look again
  /super-designer-renew <dir>                 A new look for the same product
  /super-designer-fix <dir> [url]             Repair without changing the direction
  /super-designer-critique <url>              The one reviewer (a fresh session)
  /super-designer-review <dir> [url]          Read-only report: design, functions, engineering
"""

PAGE = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title></title>
<meta name="description" content="">
<meta name="theme-color" content="">
<link rel="icon" href="{up}icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{up}kit/kit.css">
<link rel="stylesheet" href="style.css">
</head>
<body>
<main></main>
<script src="{up}kit/kit.js"></script>
<script src="{up}data.js"></script>
<script src="page.js"></script>
</body>
</html>
"""

DESIGN = """# {name}
Asked for: <the customer's own sentence>
They come to: <each kind of person, and what they have when they leave happy>

What the customer decides. Behind each one stands (said: their words) or (asked: your question -> their answer). Never your own idea.
Style: <...>
Colours: <...>
Functions agreed: <which of the proposed functions they took, which they left out>
Main buttons: <which stay in sight on every screen; everything else may go into one list>

What follows from the rules, so nobody has to be asked:
Parts: <the parts this product is made of, each written once: name, what it shows, where it is used>
Groups: <only with many functions: which small ones belong inside which large one, and what ties them together>
Narrow screen: <what moves, what becomes one column, what goes into the list>

## Functions
| Who | Does | Where | Ends with | When it goes wrong |
|---|---|---|---|---|

## Proposed
| Missing | Why someone would miss it | Customer's answer |
|---|---|---|

## Facts that appear twice
| Fact | Worked out from | Shown in |
|---|---|---|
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
    if cmd in ("look", "shots"):
        return [sys.executable, str(SHOTS), *rest]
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
    elif cmd in ("look", "shots") and "--self-test" not in rest:
        where = Path(rest[rest.index("--out") + 1]) if "--out" in rest[:-1] else Path("critique/look")
    root = where and evidence.find_project(where.resolve())
    if root:
        evidence.minutes(root, start=True)
    if root and cmd in ("look", "shots"):
        if code == 0:
            evidence.record(root, "look", True, where.name)
    elif root and cmd == "probe":
        f = where / "critique" / "probe" / "probe.json" if where == Path.cwd() else where / "probe.json"
        got = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
        evidence.record(root, cmd, code == 0, ",".join(got.get("routes") or ["/"]), homes=got.get("homes") or [])
    elif root:
        i = rest.index("--routes") + 1 if "--routes" in rest[:-1] else 0
        evidence.record(root, cmd, code == 0, rest[i] if i else "/")


def run_self_test() -> None:
    assert build_command(["audit", "./app"])[1:] == [str(AUDIT), "./app"]
    b = build_command(["bench", "http://127.0.0.1:4201/", "--routes", "/,/admin"])
    assert b[1] == str(BENCH) and "--routes" in b and "/,/admin" in b and "--cpu-throttle" in b
    v = build_command(["verify", "./app", "http://127.0.0.1:4201/", "--routes", "/,/admin/orders", "--engines", "chrome"])
    assert "--project-dir" in v and "./app" in v
    assert v[v.index("--routes") + 1] == "/,/admin/orders"
    assert v[v.index("--engines") + 1] == "chrome"
    assert build_command(["look", "http://x/", "--out", "o"]) == [sys.executable, str(SHOTS), "http://x/", "--out", "o"]
    with tempfile.TemporaryDirectory() as tmp, contextlib.redirect_stdout(io.StringIO()):
        assert new([tmp + "/shop"]) == 0 and new([tmp + "/shop"]) == 0
        made = {p.relative_to(tmp + "/shop").as_posix() for p in Path(tmp, "shop").rglob("*") if p.is_file()}
        assert made == {"kit/kit.js", "kit/kit.css", "index.html", "admin/index.html", "design.md", "critique/started.txt"}, made
        Path(tmp, "old").mkdir()
        Path(tmp, "old", "package.json").write_text("{}", encoding="utf-8")
        assert new([tmp + "/old"]) == 0 and not Path(tmp, "old", "index.html").exists() and Path(tmp, "old", "design.md").is_file()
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
    print("SELF-TEST PASSED: sd CLI dispatcher (new / look / probe / audit / bench / verify / gate / lesson) verified.")


def main() -> int:
    if "--self-test" in sys.argv[1:]:
        run_self_test()
        return 0
    for out in (sys.stdout, sys.stderr):  # Vietnamese survives a Windows pipe
        if hasattr(out, "reconfigure"):
            out.reconfigure(encoding="utf-8", errors="replace")
    if sys.argv[1:2] == ["new"]:
        return new(sys.argv[2:])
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


HEAVY = ("probe", "look", "shots", "verify", "bench", "fps")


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
    heavy = name in HEAVY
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


def new(rest: list[str]) -> int:
    """What every product needs, copied instead of written. Never writes over a file that is there."""
    import evidence

    dirs = [a for a in rest if not a.startswith("-")]
    if len(dirs) != 1:
        print("[sd] Use: sd new <project-dir>", file=sys.stderr)
        return 2
    root = Path(dirs[0]).resolve()
    (root / "kit").mkdir(parents=True, exist_ok=True)
    had = (root / "kit" / "kit.js").is_file() and "--kit" not in rest
    for f in ("kit.js", "kit.css"):
        if not had:  # a newer kit can change how a finished page looks: only when asked for
            shutil.copyfile(SCRIPTS_DIR.parent / "kit" / f, root / "kit" / f)
    own = (root / "package.json").is_file() or (root / "index.html").is_file() or (root / "src").is_dir()
    pages = {"design.md": DESIGN.format(name=root.name)} if own else {"design.md": DESIGN.format(name=root.name), "index.html": PAGE.format(up=""), "admin/index.html": PAGE.format(up="../")}
    made = []
    for name, text in pages.items():
        p = root / name
        if not p.exists():
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text, encoding="utf-8")
            made.append(name)
    evidence.minutes(root, start=True)
    print(f"{root}: kit/ " + ("was there and stays (--kit puts the newest one in; then look at every page again)" if had else "copied") + (", " + ", ".join(made) + " written" if made else "") + (". This project has its own stack: keep it, take from the kit what is missing (references/kit.md)." if own else ". No packages, no build."))
    print(f"Ask the customer first, then fill in design.md. To see it: python -m http.server 4300 --directory \"{root}\"")
    ls = evidence.lessons()
    if ls:
        print("Learned on this computer:\n" + "\n".join(f"- {x}" for x in ls[-12:]))
    return 0


def final(rest: list[str]) -> int:
    """Everything the gate asks for, once, in the cheapest order. Stops at the first thing that has to be fixed."""
    import evidence

    urls, dirs, _ = _split_args(rest)
    if not urls or not dirs:
        print('[sd] Use: sd final <dir> <url> [--routes "/,/admin"] [--without safari]', file=sys.stderr)
        return 2
    val = lambda k, d="": rest[rest.index(k) + 1] if k in rest[:-1] else d  # noqa: E731
    url, root = urls[0], Path(dirs[0]).resolve()
    routes, without = val("--routes", urlsplit(url).path or "/"), val("--without")
    homes = ",".join(h for h in ("chrome", "safari", "app") if h not in without.split(","))
    os.chdir(root)
    steps = [["probe", url, "--routes", routes, "--homes", homes], ["verify", ".", url, "--routes", routes]]
    f = root / "critique" / "record.json"
    done = json.loads(f.read_text(encoding="utf-8")).values() if f.is_file() else []
    if not any(r["what"] == "look" and r["source"] == evidence.source_hash(root) for r in done):
        steps.insert(1, ["look", url, "--routes", routes])
    for n, s in enumerate(steps, 1):
        print(f"\n--- {n} of {len(steps)}: sd {s[0]} ---", flush=True)
        if go(s, build_command(s)):
            print(f"\n[stopped] sd {s[0]} found something. Fix it, then run sd final again: what was clean is not repeated.")
            return 1
    print("\n--- sd gate ---", flush=True)
    return go(["gate", str(root)], build_command(["gate", str(root), *(["--without", without] if without else [])]))


if __name__ == "__main__":
    raise SystemExit(main())
