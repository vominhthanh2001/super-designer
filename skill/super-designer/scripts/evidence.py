#!/usr/bin/env python3
"""Proof before "done", and a memory that grows without a new release.

  sd gate <project-dir>                       What is still missing before this may be called finished
  sd archive <project-dir>                    Before a renew: move the old design.md and critique to before/
  sd lesson add "<question for next time>" --from "<project: what went wrong>"
  sd lesson list | sd lesson drop <number>

gate reads files, it does not take anyone's word: what the owner said (design.md), the one list of everything that
was found (critique/todo.md: by the computer and by hand), and what `sd final` left behind (critique/final.json).
It asks for one check, one repair and at most two final runs. What is open after that goes into the report: it never
sends anyone round in circles.

lesson keeps ~/.super-designer/lessons.md on this computer. A lesson is a question about a kind of
mistake, never the mistake itself, so that it still helps on a page about something else."""

from __future__ import annotations

import argparse
import contextlib
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile
import time
from pathlib import Path

HOME = Path(os.environ.get("SD_HOME", Path.home() / ".super-designer"))
SKIP = {"node_modules", "dist", "build", "out", "critique", ".git", ".next", ".vite", ".cache", "coverage", "__pycache__", "before"}
PAPERS = ("critique", "design.md", "design-brief.md", "design-log.md", "tasks.md")
CODE = {".html", ".htm", ".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".vue", ".svelte", ".astro", ".php", ".json"}
MAX_LESSONS = 40
SHIPPED = Path(__file__).resolve().parent.parent / "references" / "first-lessons.md"


@contextlib.contextmanager
def locked(path: Path):
    """Several agents may write the same file at the same moment."""
    path.parent.mkdir(parents=True, exist_ok=True)
    lock = path.with_suffix(path.suffix + ".lock")
    for _ in range(200):
        try:
            os.close(os.open(lock, os.O_CREAT | os.O_EXCL))
            break
        except FileExistsError:
            with contextlib.suppress(OSError):
                if time.time() - lock.stat().st_mtime > 20:
                    lock.unlink()
            time.sleep(0.05)
    try:
        yield
    finally:
        with contextlib.suppress(OSError):
            lock.unlink()


def source_hash(root: Path) -> str:
    h = hashlib.sha256()
    for base, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in SKIP and not d.startswith("."))
        for f in sorted(files):
            p = Path(base) / f
            if p.suffix.lower() in CODE and f not in ("package-lock.json",):
                h.update(p.relative_to(root).as_posix().encode())
                h.update(p.read_bytes().replace(b"\r\n", b"\n"))
    return h.hexdigest()[:16]


def find_project(start: Path) -> Path | None:
    for p in (start, *start.parents):
        if (p / "design.md").is_file() or (p / "design-brief.md").is_file():
            return p
    return None


def record(root: Path, what: str, ok: bool, routes: str = "/", **more) -> None:
    """One line per set of routes. A later run that covers the same routes or more replaces it."""
    f = root / "critique" / "record.json"
    with locked(f):
        d = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
        new = {r.strip() for r in routes.split(",") if r.strip()}
        d = {k: v for k, v in d.items() if not (v["what"] == what and set(v["routes"]) <= new)}
        d[f"{what} {routes}"] = {"what": what, "routes": sorted(new), "ok": ok, "source": source_hash(root), "when": time.strftime("%Y-%m-%d %H:%M"), **more}
        f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


def minutes(root: Path, start: bool = False) -> int:
    """Since the work began."""
    f = root / "critique" / "started.txt"
    if start and not f.is_file():
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(str(int(time.time())), encoding="utf-8")
    with contextlib.suppress(OSError, ValueError):
        return int((time.time() - int(f.read_text(encoding="utf-8"))) / 60)
    return 0


def own_code(root: Path) -> tuple[int, int]:
    """Lines and kilobytes someone had to write: not the kit, not packages, not long data files."""
    lines = size = 0
    for base, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in SKIP and d not in ("kit", "public") and not d.startswith(".")]
        for f in files:
            p = Path(base) / f
            if p.suffix.lower() in CODE - {".json"} and f != "package-lock.json":
                t = p.read_text(encoding="utf-8", errors="replace")
                lines, size = lines + t.count("\n") + 1, size + len(t.encode())
    return lines, round(size / 1024)


def rows(text: str, heading: str) -> list[str]:
    # a file may be called "# Tasks" and have "## Tasks" below it
    body = "\n".join(re.findall(rf"^#+\s*{heading}[^\n]*$(.*?)(?=^#+\s|\Z)", text, re.S | re.M | re.I))
    table = [r for r in re.findall(r"^\s*\|(.+)\|\s*$", body, re.M) if not re.fullmatch(r"[\s|:\-]+", r)]
    return table[1:] if table else re.findall(r"^\s*(?:[-*]|\d+[.)])\s+(.+)$", body, re.M)


def said(text: str, label: str) -> str:
    """What stands behind "Label:", unless it is still the empty form."""
    m = re.search(rf"^\W*{label}\W*:\**[ \t]*(\S.*)$", text, re.M | re.I) or re.search(rf"^\W*{label}\W*:\**[ \t]*\n+[ \t]*[-*][ \t]+(\S.*)$", text, re.M | re.I)  # on the line, or as points below it
    return "" if not m or m.group(1).lstrip().startswith("<") else m.group(1).strip()


HAND = """## By hand
By: <who walked through it; "myself" is fine>
Walk through every function on a desktop and a phone size, once right and once wrong, and look at the four pictures.
| Function | Desktop and phone | The wrong turn |
|---|---|---|
{rows}
Found on the way, one line each, `- [ ] what I did, what I saw, what I expected`:

## Left open
What stays, and why. It goes into the report.
"""


def part(text: str, heading: str) -> str:
    m = re.search(rf"^## {heading}\s*$(.*?)(?=^## |\Z)", text, re.S | re.M | re.I)
    return m.group(1) if m else ""


def todo_path(root: Path) -> Path:
    return root / "critique" / "todo.md"


def plan_text(root: Path) -> str:
    f = next((root / n for n in ("design.md", "design-brief.md") if (root / n).is_file()), None)
    return f.read_text(encoding="utf-8", errors="replace") if f else ""


def write_todo(root: Path, fails: list[dict], looks: list[dict]) -> int:
    """One list. The computer's part is written anew each time, the part by hand is never touched. Returns how many lines there are to fix."""
    def lines(items: list[dict], mark: str) -> list[str]:
        by: dict = {}
        for i in items:  # the same thing on five pages, or on thirteen rows, has one cause: one line
            what = " ".join(str(i["what"]).split())[:260]
            by.setdefault((i["rule"], re.sub(r"\d+", "#", what)), []).append((i["where"].strip(), what))
        out = []
        for (rule, _), l in by.items():
            alike = len({w for _, w in l}) - 1
            out.append(f"{mark}`{rule}` {', '.join(dict.fromkeys(w for w, _ in l if w))[:140]}: {l[0][1]}" + (f" (and {alike} more like it)" if alike else ""))
        return out

    f = todo_path(root)
    f.parent.mkdir(parents=True, exist_ok=True)
    old = f.read_text(encoding="utf-8", errors="replace") if f.is_file() else ""
    hand = old[old.index("## By hand"):] if "## By hand" in old else HAND.format(rows="\n".join(f"| {' / '.join(c.strip() for c in r.split('|')[:2] if c.strip())} | | |" for r in rows(plan_text(root), "Functions$")) or "| | | |")
    fix = lines(fails, "- [ ] ")
    head = ["# Everything that was found, in one list", "Fill in the part by hand first. Then group by cause, fix it all in one go, shared parts before single pages, and only then run `sd final`.", "",
            f"## Found by the computer ({time.strftime('%H:%M')})", *(fix or ["Nothing."]), "", "## Decide once, then go on", "Each needs one decision, not an investigation. Right as it is? Leave it.", *(lines(looks, "- ") or ["Nothing."]), ""]
    f.write_text("\n".join(head) + "\n" + hand, encoding="utf-8")
    return len(fix)


def unticked(root: Path) -> int:
    f = todo_path(root)
    return len(re.findall(r"^\s*[-*] \[ \] ", part(f.read_text(encoding="utf-8", errors="replace"), "By hand"), re.M)) if f.is_file() else 0


def walked(root: Path, functions: int) -> tuple[bool, str]:
    """Everyone may walk through it, also whoever built it. But somebody has to, and the list has to be worked off."""
    f = todo_path(root)
    if not f.is_file():
        return False, "no critique/todo.md: sd check <dir> <url> --routes ... writes it"
    t = f.read_text(encoding="utf-8", errors="replace")
    hand = part(t, "By hand")
    if not said(hand, "By"):
        return False, "critique/todo.md, By hand: nobody walked through it yet (By: ...)"
    done = [r for r in rows(t, "By hand") if len([c for c in r.split("|") if c.strip()]) >= 2] if "|" in hand else []
    if len(done) < functions:
        return False, f"By hand: {len(done)} of {functions} functions tried"
    if unticked(root):
        return False, f"By hand: {unticked(root)} item(s) not ticked. Fix them, or move them to Left open"
    fixed = len(re.findall(r"^\s*[-*] \[x\] ", hand, re.M | re.I))
    return True, f"{len(done)} functions tried by {said(hand, 'By')[:60]}, {fixed} thing(s) found and fixed"


def begin(root: Path) -> None:
    """A new check opens a new round of at most two final runs."""
    with contextlib.suppress(OSError):
        (root / "critique" / "final.json").unlink()


def last_final(root: Path) -> dict:
    f = root / "critique" / "final.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}


def save_final(root: Path, n: int, got: dict) -> None:
    keep = [{k: i.get(k) for k in ("step", "rule", "where", "what", "route")} for i in got["fails"]]
    d = {"n": n, "when": time.strftime("%Y-%m-%d %H:%M"), "source": source_hash(root), "open": keep, "homes": got["homes"], "away": got["away"]}
    (root / "critique" / "final.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


def looked_at(root: Path) -> str:
    """The source the newest pictures were made from."""
    f = root / "critique" / "record.json"
    got = [r["source"] for r in json.loads(f.read_text(encoding="utf-8")).values() if r["what"] == "look"] if f.is_file() else []
    return got[-1] if got else ""


def check(root: Path, without: tuple = ()) -> list[tuple[bool, str, str]]:
    out: list[tuple[bool, str, str]] = []
    b = plan_text(root)
    empty = [x for x in ("They come to", "Tone", "Colours", "Functions agreed") if not said(b, x)]
    out.append((bool(b) and not empty, "Decided and written down", "design.md is missing (sd new <dir> writes the form)" if not b else "not in design.md: " + ", ".join(empty) + ". From the owner's words, or asked at the start" if empty else f"tone: {said(b, 'Tone')[:70]}"))
    mine = [x for x in ("Tone", "Colours", "Functions agreed") if said(b, x) and not re.search(r"\((said|asked|from|advised)\b[^)]*\)", said(b, x), re.I)]
    if b and not empty:
        out.append((not mine, "Rests on the owner's wish", "each one says what it rests on" if not mine else ", ".join(mine) + ": add (said: ...), (asked: ...), (from: ...) or (advised: ...)"))
    wanted = rows(b, "Functions$")
    out.append((bool(wanted), "Every function named", f"{len(wanted)} in design.md, ## Functions" + ("" if wanted else ": who, does what, where, ends with, when it goes wrong")))
    out.append((*walked(root, len(wanted))[:1], "Walked through, list worked off", walked(root, len(wanted))[1]))
    d = last_final(root)
    if not d:
        return [*out, (False, "Final check", "never run: sd final <dir> <url> --routes ...")]
    left, changed = d["open"], d["source"] != source_hash(root)
    if d["n"] >= 2:
        out.append((True, "Final check", "clean the second time" if not left else f"CLOSED WITH {len(left)} LEFT OPEN, name them in the report: " + "; ".join(f"{i['rule']} {i['where']}" for i in left[:6])))
        if changed:
            out.append((True, "Changed after the last check", "say in the report that this change was not checked again"))
    else:
        out.append((not left and not changed, "Final check", f"{len(left)} thing(s) in critique/todo.md: fix them in one go, then sd final once more" if left else "the source changed since then: sd final once more" if changed else "clean"))
    for home, name in (("safari", "Opened in Safari's engine"), ("app", "Opened inside an app (WebView)")):
        if home in without:
            out.append((True, name, "NOT TESTED, left out on purpose. Say so in the report"))
        else:
            there = home in d["homes"]
            out.append((there, name, "yes" if there else d["away"].get(home, "not opened") + (". sd setup (once per computer), then sd final. If it cannot be installed here: --without safari" if home == "safari" else "")))
    return out


def archive(root: Path) -> list[str]:
    """Before a renew: old verdicts must not count for the new design, and the old brief must not steer it."""
    found = [root / n for n in PAPERS if (root / n).exists()]
    if not found:
        return []
    n = 1
    while (root / "before" / str(n)).exists():
        n += 1
    to = root / "before" / str(n)
    to.mkdir(parents=True)
    for f in found:
        shutil.move(str(f), str(to / f.name))
    return [f"before/{n}/{f.name}" for f in found]


PICTURE = re.compile(r"-(first|full|masked|motion|safari|use(-\d+)?(-full)?)\.(png|jpg)$|^(lineup.*|others|[1234]-(first|pages|moves|sizes))\.(png|jpg)$")


def old_pictures(folder: Path) -> list[Path]:
    """Pictures sd made, except the newest look and line-up of each project. Never a word anyone wrote."""
    out: list[Path] = []
    for base, dirs, files in os.walk(folder):  # never walks into installed packages: that alone would take minutes
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", "dist", ".next", ".vite")]
        parts = Path(base).relative_to(folder).parts
        if "critique" in parts and ("before" in parts or parts[-1] not in ("critique", "look")):
            out += [Path(base) / f for f in files if PICTURE.search(f)]
    return out


def left_behind() -> list[Path]:
    """Browser folders in the temp directory from runs that were stopped half-way, older than two hours."""
    t = Path(tempfile.gettempdir())
    old = time.time() - 7200
    out = []
    for p in [*t.glob("playwright_*dev_profile-*"), *t.glob("playwright-artifacts-*")]:
        with contextlib.suppress(OSError):
            if p.is_dir() and p.stat().st_mtime < old:
                out.append(p)
    return out


def weigh(ps: list[Path]) -> int:
    n = 0
    for p in ps:
        for f in p.rglob("*") if p.is_dir() else [p]:
            with contextlib.suppress(OSError):
                n += f.stat().st_size if f.is_file() else 0
    return n


def lessons_path() -> Path:
    return HOME / "lessons.md"


def lessons(p: Path | None = None) -> list[str]:
    p = p or lessons_path()
    return re.findall(r"^\d+\.\s+(.+)$", p.read_text(encoding="utf-8"), re.M) if p.is_file() else []


def save_lessons(ls: list[str]) -> None:
    head = "# Questions from earlier projects\n\nRead before building and before judging. Each one is a kind of mistake that got past every check once.\n\n"
    lessons_path().write_text(head + "\n".join(f"{i}. {x}" for i, x in enumerate(ls, 1)) + "\n", encoding="utf-8")


def add_lesson(text: str, source: str) -> str:
    text = " ".join(text.split())
    if not text.endswith("?"):
        raise ValueError('Write it as a question that fits any project, for example "Did the page choose anything before the visitor did?"')
    if re.search(r"#[0-9a-f]{6}\b|\d+px|\.(tsx?|css|html)\b", text, re.I):
        raise ValueError("That is the one mistake, not the kind of mistake. Leave out file names, colours and pixel counts.")
    with locked(lessons_path()):
        ls = lessons()
        words = lambda s: set(re.findall(r"\w{4,}", s.lower()))  # noqa: E731
        for old in lessons(SHIPPED) + ls:
            a, b = words(text), words(old.split(" (seen in")[0])
            if a and len(a & b) / len(a | b) > 0.6:
                return f"Already there: {old}"
        if len(ls) >= MAX_LESSONS:
            raise ValueError(f"{MAX_LESSONS} lessons is the limit. Merge two that ask the same thing first: sd lesson list, sd lesson drop <number>")
        ls.append(text + (f" (seen in {source})" if source else ""))
        save_lessons(ls)
    return f"Saved as number {len(ls)} in {lessons_path()}"


def run_self_test() -> None:
    global HOME
    keep = HOME
    with tempfile.TemporaryDirectory() as tmp:
        HOME = Path(tmp) / "home"
        root = Path(tmp) / "p"
        (root / "src").mkdir(parents=True)
        (root / "src" / "a.css").write_text("a{}", encoding="utf-8")
        assert sum(1 for ok, *_ in check(root) if ok) == 0
        table = lambda n: "| a | b |\n|---|---|\n" + "".join(f"| row {i} | ok |\n" for i in range(n))  # noqa: E731
        form = "They come to: want it\nTone: {}\nColours: blue (asked: the blue of our sign)\n**Functions agreed:** all four (said: do them)\n## Functions\n" + table(4)
        (root / "design.md").write_text(form.format("<in the owner's words>"), encoding="utf-8")

        def missing() -> list[str]:
            return [n for ok, n, _ in check(root) if not ok]

        def finish(n: int, left: list = (), homes: tuple = ("chrome", "safari", "app")) -> None:
            save_final(root, n, {"fails": [{"step": "probe", "rule": r, "where": "/", "what": "x", "route": "/"} for r in left], "homes": list(homes), "away": {}})

        assert write_todo(root, [{"rule": "too-wide", "where": w, "what": "9px"} for w in ("/ phone", "/admin phone")] + [{"rule": "cut-off", "where": "/", "what": "Anna"}], []) == 2  # one cause, one line
        t = todo_path(root).read_text(encoding="utf-8")
        assert "/ phone, /admin phone" in t and t.count("| row ") == 4 and unticked(root) == 0, t
        (root / "design.md").write_text(form.format("calm and white (said: calm, white)"), encoding="utf-8")
        finish(1)
        assert missing() == ["Walked through, list worked off"], check(root)
        t = t.replace('<who walked through it; "myself" is fine>', "myself")
        todo_path(root).write_text(t, encoding="utf-8")
        assert "0 of 4" in str(check(root))
        t = re.sub(r"(\| row \d[^|]*)\| \| \|", r"\1| fine | says why |", t)
        todo_path(root).write_text(t.replace("## Left open", "- [ ] total is wrong\n## Left open"), encoding="utf-8")
        assert unticked(root) == 1 and missing() == ["Walked through, list worked off"], check(root)
        todo_path(root).write_text(t.replace("## Left open", "- [x] total is wrong\n## Left open"), encoding="utf-8")
        assert not missing() and "1 thing(s) found and fixed" in str(check(root)), check(root)
        write_todo(root, [], [])  # the part by hand survives
        assert not missing() and "- [x] total is wrong" in todo_path(root).read_text(encoding="utf-8")
        for how, gone in (("<in the owner's words>", "Decided and written down"), ("something elegant", "Rests on the owner's wish")):
            (root / "design.md").write_text(form.format(how), encoding="utf-8")
            assert missing() == [gone], check(root)
        (root / "design.md").write_text(form.format("calm (advised: calm, no answer)").replace("They come to: want it", "They come to:\n- want it"), encoding="utf-8")
        assert not missing(), check(root)
        finish(1, ["too-wide"])
        assert missing() == ["Final check"], check(root)
        finish(2, ["too-wide"])  # the second time closes it, whatever is left
        assert not missing() and "1 LEFT OPEN" in str(check(root)), check(root)
        finish(1, homes=("chrome", "app"))
        assert missing() == ["Opened in Safari's engine"] and all(ok for ok, *_ in check(root, ("safari",))), check(root)
        finish(1)
        assert minutes(root, True) == 0 and own_code(root)[0] == 1
        (root / "src" / "a.css").write_text("a{color:red}", encoding="utf-8")
        assert missing() == ["Final check"], missing()
        finish(2)
        (root / "src" / "a.css").write_text("a{color:blue}", encoding="utf-8")
        assert not missing() and "not checked again" in str(check(root)), check(root)
        begin(root)
        assert not last_final(root)
        assert len(archive(root)) == 2 and (root / "before" / "1" / "design.md").is_file()  # a renew starts from nothing
        assert not any(ok for ok, *_ in check(root)) and archive(root) == [] and (root / "src" / "a.css").is_file()
        assert "Saved as number 1" in add_lesson("Can someone who lost the network still finish the order?", "market stall")
        assert "Already there" in add_lesson("Can someone who lost the network still finish an order?", "")
        assert "Already there" in add_lesson("Did the page choose, add or charge something before the visitor did?", "")
        for bad in ("Fix the pins", "Is the button 17px in Hero.tsx?"):
            try:
                add_lesson(bad, "")
                raise AssertionError(bad)
            except ValueError:
                pass
        assert len(lessons()) == 1
    HOME = keep
    print("SELF-TEST PASSED: evidence.py (gate needs the owner's word, one list worked off, and at most two final runs; lessons stay general).")


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="Proof before done, and lessons")
    ap.add_argument("what", nargs="?", choices=["gate", "lesson", "archive", "clean"])
    ap.add_argument("rest", nargs="*")
    ap.add_argument("--from", dest="source", default="")
    ap.add_argument("--without", default="", help="gate: safari and/or app, when they cannot be tested on this computer")
    ap.add_argument("--yes", action="store_true", help="clean: really remove them")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        run_self_test()
        return 0
    if a.what in ("gate", "archive", "clean"):
        root = Path(a.rest[0] if a.rest else ".").resolve()
        if not root.is_dir():
            ap.error(f"No such folder: {root}")
    if a.what == "clean":
        pics, tmp = old_pictures(root), left_behind()
        a1, a2 = weigh(pics) / 1e6, weigh(tmp) / 1e6
        print(f"Old pictures in {root}: {len(pics)} files, {a1:.0f} MB\nBrowser leftovers of stopped runs in the temp folder: {len(tmp)} folders, {a2:.0f} MB")
        if not a.yes:
            print("Nothing removed. Whatever was written, and the newest pictures, always stay. To remove the rest: add --yes")
            return 0
        for f in pics:
            with contextlib.suppress(OSError):
                f.unlink()
        for d in tmp:
            shutil.rmtree(d, ignore_errors=True)
        print("Removed.")
        return 0
    if a.what == "archive":
        put = archive(root)
        print("Put away: " + ", ".join(put) + "." if put else "Nothing to put away: no earlier design.md or critique here.")
        return 0
    if a.what == "gate":
        lines, kb = own_code(root)
        print(f"{minutes(root)} minutes since the start. Own code: {lines} lines, {kb} KB (kit and packages not counted).")
        res = check(root, tuple(x.strip() for x in a.without.split(",") if x.strip()))
        for ok, name, why in res:
            print(f"[{'ok' if ok else 'MISSING'}] {name}: {why}")
        left = sum(1 for ok, *_ in res if not ok)
        print(f"\n{'This may be called finished.' if not left else f'Not finished: {left} thing(s) missing. Do them, or tell the user exactly which ones are missing.'}")
        return 1 if left else 0
    if a.what == "lesson":
        act, *rest = a.rest or ["list"]
        try:
            if act == "add" and rest:
                print(add_lesson(" ".join(rest), a.source))
            elif act == "drop" and rest:
                with locked(lessons_path()):
                    ls = lessons()
                    print("Dropped: " + ls.pop(int(rest[0]) - 1))
                    save_lessons(ls)
            elif act == "list":
                print("Shipped with the skill:")
                print("\n".join(f"  - {x}" for x in lessons(SHIPPED)))
                print(f"Learned on this computer ({lessons_path()}):")
                print("\n".join(f"  {i}. {x}" for i, x in enumerate(lessons(), 1)) or "  none yet")
            else:
                ap.error("Use: lesson list | lesson add \"<question>\" --from \"<project>\" | lesson drop <number>")
        except (ValueError, IndexError) as exc:
            print(f"[sd] {exc}", file=sys.stderr)
            return 2
        return 0
    ap.error("Use: gate <project-dir> | archive <project-dir> | clean <dir> [--yes] | lesson ...")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
