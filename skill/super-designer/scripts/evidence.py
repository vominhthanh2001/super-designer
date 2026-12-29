#!/usr/bin/env python3
"""Proof before "done", and a memory that grows without a new release.

  sd gate <project-dir>                       What is still missing before this may be called finished
  sd archive <project-dir>                    Before a renew: move the old design.md and critique to before/
  sd lesson add "<question for next time>" --from "<project: what went wrong>"
  sd lesson list | sd lesson drop <number>

gate reads files, it does not take anyone's word: what the customer said (design.md), what someone who built
none of it found (critique/review.md), and the records that `sd probe` and `sd verify` leave
behind. A record counts only while the source is the one it was made from.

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
    m = re.search(rf"^\W*{label}\W*:\**[ \t]*(\S.*)$", text, re.M | re.I)
    return "" if not m or m.group(1).lstrip().startswith("<") else m.group(1).strip()


STOP = re.compile(r"\[(?:BLOCK|BUG)\b", re.I)


def review(root: Path, functions: int) -> tuple[bool, str]:
    """One pair of fresh eyes, one list, and that list gets closed. Nobody adds to it."""
    f = root / "critique" / "review.md"
    if not f.is_file():
        return False, "critique/review.md is missing: a fresh session that built none of it follows super-designer-critique"
    t = f.read_text(encoding="utf-8", errors="replace")
    verdict = re.findall(r"^\W*VERDICT:\W*(PASS|REWORK)", t, re.M)
    checks = re.findall(r"^\W*CHECK:\W*(PASS|REWORK)", t, re.M)
    items = len(STOP.findall(re.split(r"^#+\s*Check\b", t, flags=re.M | re.I)[0]))
    walked = rows(t, "Functions")
    if not said(t, "By"):
        return False, "no 'By:' line. Whoever built it does not review it"
    if not verdict:
        return False, "no VERDICT line"
    if len(walked) < functions:
        return False, f"{len(walked)} of {functions} functions tried"
    if said(t, "User says"):
        return True, f"{items} item(s); the user decided about the rest: {said(t, 'User says')[:80]}"
    if verdict[-1] == "PASS" and items:
        return False, "says PASS and lists something that stops the page"
    if verdict[-1] == "REWORK" and not items:
        return False, "says REWORK and marks nothing as [BLOCK n] or [BUG]: then it is a PASS with ideas"
    if verdict[-1] == "PASS":
        return True, f"{len(walked)} functions tried, nothing in the way"
    if not checks:
        return False, f"{items} item(s) on the list. Fix them all, sd look again, then the reviewer marks each one gone or still there (## Check)"
    last = re.split(r"^#+\s*Check\b.*$", t, flags=re.M | re.I)[-1]
    if checks[-1] == "REWORK" or re.search(r"->\W*still there", last, re.I):
        return False, "checked twice and still open. Show the user the item and the picture, and ask ('User says: ...' closes it)" if len(checks) > 1 else "something on the list is still there: fix it, one more check"
    return True, f"{items} item(s) found, all gone"


def check(root: Path, without: tuple = ()) -> list[tuple[bool, str, str]]:
    out: list[tuple[bool, str, str]] = []
    now = source_hash(root)
    plan = next((root / n for n in ("design.md", "design-brief.md") if (root / n).is_file()), None)
    b = plan.read_text(encoding="utf-8", errors="replace") if plan else ""
    empty = [x for x in ("They come to", "Style", "Colours", "Functions agreed") if not said(b, x)]
    out.append((bool(b) and not empty, "Said by the customer", "design.md is missing (sd new <dir> writes the form)" if not b else "not in design.md: " + ", ".join(empty) + ". Ask the customer, do not fill it in yourself" if empty else f"style: {said(b, 'Style')[:70]}"))
    mine = [x for x in ("Style", "Colours", "Functions agreed") if said(b, x) and not re.search(r"\((said|asked)\b[^)]*\)", said(b, x), re.I)]
    if b and not empty:
        out.append((not mine, "Nothing chosen for them", "each one is the customer's own word" if not mine else ", ".join(mine) + ": add (said: ...) or (asked: ...), with the customer's words"))
    wanted = rows(b, "Functions$")
    out.append((len(wanted) >= 3, "Every function named", f"{len(wanted)} in design.md, ## Functions" + ("" if len(wanted) >= 3 else ": who, does what, where, ends with, when it goes wrong")))
    ok, why = review(root, len(wanted))
    out.append((ok, "Seen by someone else", why))
    look = root / "critique" / "look" / "look.json"
    since = json.loads(look.read_text(encoding="utf-8")).get("since", 0) if look.is_file() else 0
    if ok:
        judged = (root / "critique" / "review.md").stat().st_mtime
        out.append((0 < since <= judged + 1, "What was seen is what is there", "no pictures: sd look <url> --routes ..." if not since else "the page looks as it did" if since <= judged + 1 else "it looks different now: let the same reviewer see critique/look and write it down under ## Check"))

    rec = root / "critique" / "record.json"
    d = json.loads(rec.read_text(encoding="utf-8")) if rec.is_file() else {}
    for key, name, cmd in (("probe", "Everything pressed", "sd probe <url> --routes ..."), ("verify", "Engineering", "sd verify <dir> <url> --routes ...")):
        rs2 = [r for r in d.values() if r["what"] == key]
        bad2 = [r for r in rs2 if not r["ok"] or r["source"] != now]
        if not rs2:
            out.append((False, name, f"never run: {cmd}"))
        elif bad2:
            r = bad2[0]
            out.append((False, name, f"{', '.join(r['routes'])}: " + (f"failed on {r['when']}" if not r["ok"] else f"the source changed since {r['when']}, run it again")))
        else:
            out.append((True, name, "clean for " + ", ".join(sorted({x for r in rs2 for x in r["routes"]}))))
    probes = [r for r in d.values() if r["what"] == "probe"]
    for home, name in (("safari", "Opened in Safari's engine"), ("app", "Opened inside an app (WebView)")):
        if home in without:
            out.append((True, name, "NOT TESTED, left out on purpose. Say so in the report"))
        elif probes:
            miss = [", ".join(r["routes"]) for r in probes if home not in (r.get("homes") or [])]
            out.append((not miss, name, "yes" if not miss else f"not for {'; '.join(miss)}: " + ("sd setup (once per computer), then sd final. If it cannot be installed here: --without safari" if home == "safari" else "sd final does that")))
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
        form = "They come to: want it\nStyle: {}\nColours: blue (asked: the blue of our sign)\n**Functions agreed:** all four (said: do them)\n## Functions\n" + table(4)
        (root / "design.md").write_text(form.format("<in the customer's words>"), encoding="utf-8")

        def missing() -> list[str]:
            return [n for ok, n, _ in check(root) if not ok]

        def write(text: str, n: int = 4, by: str = "a session that built nothing") -> None:
            (root / "critique").mkdir(exist_ok=True)
            (root / "critique" / "review.md").write_text(f"By: {by}\n## Functions\n{table(n)}\n{text}", encoding="utf-8")

        def looked(since: float) -> None:
            (root / "critique" / "look").mkdir(parents=True, exist_ok=True)
            (root / "critique" / "look" / "look.json").write_text(json.dumps({"since": since}), encoding="utf-8")

        looked(time.time() - 60)
        write("VERDICT: PASS\n- [IDEA] calmer footer")
        for k in ("probe", "verify"):
            record(root, k, True, "/", homes=["chrome", "safari", "app"])
        assert missing() == ["Said by the customer"], check(root)
        (root / "design.md").write_text(form.format("calm and white (said: calm, white)"), encoding="utf-8")
        assert not missing(), check(root)
        (root / "design.md").write_text(form.format("something elegant"), encoding="utf-8")
        assert missing() == ["Nothing chosen for them"], check(root)
        (root / "design.md").write_text(form.format("calm and white (said: calm, white)"), encoding="utf-8")
        for bad in (("VERDICT: PASS", 3), ("VERDICT: PASS\n- [BLOCK 6] not shown", 4), ("VERDICT: REWORK\n- [IDEA] x", 4), ("VERDICT: REWORK\n- [BUG] total is wrong", 4),
                    ("VERDICT: REWORK\n- [BUG] total is wrong\n## Check\n- total -> still there\nCHECK: PASS", 4)):
            write(*bad)
            assert missing() == ["Seen by someone else"], (bad, check(root))
        write("VERDICT: PASS", 4, "")
        assert missing() == ["Seen by someone else"], check(root)
        twice = "VERDICT: REWORK\n- [BUG] total is wrong\n## Check\n- total -> still there\nCHECK: REWORK\n## Check 2\n- total -> still there\nCHECK: REWORK\n"
        write(twice)
        assert "ask" in str(check(root))
        write(twice + "User says: leave it")
        assert not missing(), check(root)
        write("VERDICT: REWORK\n- [BUG] total is wrong\n- [BLOCK 3] small\n## Check\n- total -> gone\n- small -> gone\nCHECK: PASS")
        assert not missing() and "2 item(s) found, all gone" in str(check(root)), check(root)
        looked(time.time() + 60)
        assert missing() == ["What was seen is what is there"], check(root)
        looked(time.time() - 60)
        record(root, "probe", True, "/", homes=["chrome", "app"])
        assert missing() == ["Opened in Safari's engine"] and all(ok for ok, *_ in check(root, ("safari",))), check(root)
        record(root, "probe", True, "/", homes=["chrome", "safari", "app"])
        record(root, "probe", False, "/admin", homes=["chrome", "safari", "app"])
        assert missing() == ["Everything pressed"], check(root)
        record(root, "probe", True, "/,/admin", homes=["chrome", "safari", "app"])
        assert not missing() and minutes(root, True) == 0 and own_code(root)[0] == 1, check(root)
        (root / "src" / "a.css").write_text("a{color:red}", encoding="utf-8")
        assert missing() == ["Everything pressed", "Engineering"], missing()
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
    print("SELF-TEST PASSED: evidence.py (gate needs the customer's word, one review, a closed list and proof made from this very source; lessons stay general).")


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
