#!/usr/bin/env python3
"""Proof before "done", and a memory that grows without a new release.

  sd gate <project-dir>                       What is still missing before this may be called finished
  sd archive <project-dir>                    Before a renew: move the old brief, log, tasks and critique to before/
  sd lesson add "<question for next time>" --from "<project: what went wrong>"
  sd lesson list | sd lesson drop <number>

gate reads files, it does not take anyone's word: the brief, every critic's verdict, the walked
tasks, the promises that someone tried to break, and the records that `sd probe`, `sd verify` and
`sd fingerprint` leave behind. A record counts only while the source is the one it was made from.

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
PAPERS = ("critique", "design-brief.md", "design-log.md", "tasks.md")
CODE = {".html", ".htm", ".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".vue", ".svelte", ".astro", ".php", ".json"}
MAX_LESSONS = 40
MAX_ROUNDS = 10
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
        if (p / "design-brief.md").is_file():
            return p
    return None


def record(root: Path, what: str, ok: bool, routes: str = "/") -> None:
    """One line per set of routes. A later run that covers the same routes or more replaces it."""
    f = root / "critique" / "record.json"
    with locked(f):
        d = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
        new = {r.strip() for r in routes.split(",") if r.strip()}
        d = {k: v for k, v in d.items() if not (v["what"] == what and set(v["routes"]) <= new)}
        d[f"{what} {routes}"] = {"what": what, "routes": sorted(new), "ok": ok, "source": source_hash(root), "when": time.strftime("%Y-%m-%d %H:%M")}
        f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


def rounds(root: Path) -> list[tuple[int, str, str]]:
    out = []
    for p in (root / "critique").glob("round-*/verdict.md"):
        m = re.search(r"round-(\d+)", p.parent.name)
        t = p.read_text(encoding="utf-8", errors="replace")
        v = re.search(r"VERDICT:\W*(PASS|REWORK)", t)
        if m:
            out.append((int(m.group(1)), v.group(1) if v else "?", t))
    return sorted(out)


def rows(text: str, heading: str) -> list[str]:
    m = re.search(rf"^#+\s*{heading}.*?$(.*?)(?=^#+\s|\Z)", text, re.S | re.M | re.I)
    body = m.group(1) if m else ""
    table = [r for r in re.findall(r"^\s*\|(.+)\|\s*$", body, re.M) if not re.fullmatch(r"[\s|:\-]+", r)]
    return table[1:] if table else re.findall(r"^\s*(?:[-*]|\d+[.)])\s+(.+)$", body, re.M)


def check(root: Path) -> list[tuple[bool, str, str]]:
    out: list[tuple[bool, str, str]] = []
    now = source_hash(root)
    brief = root / "design-brief.md"
    b = brief.read_text(encoding="utf-8", errors="replace") if brief.is_file() else ""
    seen = len(re.findall(r"\bseen\b\s*:", b, re.I))
    out.append((seen >= 10, "Subject studied", f"{seen} things with a source in design-brief.md" if b else "design-brief.md is missing"))
    roles = rows(b, "People")
    out.append((bool(roles), "People named", f"{len(roles)} kind(s) of people" if roles else 'add "## People" to the brief: who uses it, and the 3 tasks of each'))

    rs = rounds(root)
    last = [v for _, v, _ in rs][-2:]
    done = len(rs) >= 3 and last == ["PASS", "PASS"]
    say = ", ".join(f"{n}:{v}" for n, v, _ in rs) or "no critique/round-N/verdict.md"
    more = "" if done else f". {MAX_ROUNDS} rounds are used up: hand it over as NOT finished, with the critic's list" if len(rs) >= MAX_ROUNDS else ". Needs two fresh PASS in a row"
    out.append((done, "Independent critics", say + more))
    bare = [str(n) for n, _, t in rs if not re.search(r"^Take away:\s*\S", t, re.M)]
    if bare:
        out.append((False, "Critics who only add", f"round {', '.join(bare)} has no 'Take away:' line"))
    first = next((v for n, v, _ in rs if n == 1), None)
    if first == "PASS":
        out.append((False, "Round 1", "round 1 never passes: the critic was too kind, run it again"))
    same = {t.strip() for _, _, t in rs}
    if len(same) < len(rs):
        out.append((False, "Verdicts", "two verdicts are word for word the same"))

    t = root / "tasks.md"
    txt = t.read_text(encoding="utf-8", errors="replace") if t.is_file() else ""
    tasks, need = rows(txt, "Tasks"), max(3, 3 * len(roles))
    out.append((len(tasks) >= need, "Tasks walked", f"{len(tasks)} of {need} in tasks.md (3 for each kind of person)"))
    prom = rows(txt, "Promises")
    out.append((len(prom) >= 3, "Promises attacked", f"{len(prom)} in tasks.md: sentence, how you tried to break it, what happened"))
    bad = [r for r in tasks + prom if re.search(r"\b(FAIL|broken|TODO)\b", r)]
    if bad:
        out.append((False, "Open failures", bad[0].strip()[:90]))

    rec = root / "critique" / "record.json"
    d = json.loads(rec.read_text(encoding="utf-8")) if rec.is_file() else {}
    for key, name, cmd in (("probe", "Everything pressed", "sd probe <url> --routes ..."), ("verify", "Engineering", "sd verify <dir> <url> --routes ..."), ("fingerprint", "Not a repeat", "sd fingerprint check <url>")):
        rs2 = [r for r in d.values() if r["what"] == key]
        bad2 = [r for r in rs2 if not r["ok"] or r["source"] != now]
        if not rs2:
            out.append((False, name, f"never run: {cmd}"))
        elif bad2:
            r = bad2[0]
            out.append((False, name, f"{', '.join(r['routes'])}: " + (f"failed on {r['when']}" if not r["ok"] else f"the source changed since {r['when']}, run it again")))
        else:
            out.append((True, name, "clean for " + ", ".join(sorted({x for r in rs2 for x in r["routes"]}))))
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
        (root / "design-brief.md").write_text("## People\n- Buyer: a, b, c\n- Admin: a, b, c\n\n## Things\n" + "".join(f"- thing {i} seen: x\n" for i in range(12)), encoding="utf-8")
        table = lambda n: "| a | b |\n|---|---|\n" + "".join(f"| row {i} | ok |\n" for i in range(n))  # noqa: E731
        (root / "tasks.md").write_text(f"## Tasks\n{table(6)}\n## Promises\n{table(3)}", encoding="utf-8")
        for n, v in ((1, "REWORK"), (2, "PASS"), (3, "PASS")):
            (root / "critique" / f"round-{n}").mkdir(parents=True)
            (root / "critique" / f"round-{n}" / "verdict.md").write_text(f"VERDICT: {v}\nTake away: the chips\nround {n}", encoding="utf-8")
        for k in ("probe", "verify", "fingerprint"):
            record(root, k, True)
        assert all(ok for ok, *_ in check(root)), check(root)
        for n in range(3, 11):  # ten rounds without two passes in a row is not finished, however many rounds it took
            (root / "critique" / f"round-{n}").mkdir(parents=True, exist_ok=True)
            (root / "critique" / f"round-{n}" / "verdict.md").write_text(f"VERDICT: REWORK\nTake away: x\nround {n}", encoding="utf-8")
        assert [n for ok, n, _ in check(root) if not ok] == ["Independent critics"] and "NOT finished" in str(check(root))
        for n in range(4, 11):
            (root / "critique" / f"round-{n}" / "verdict.md").unlink()
        (root / "critique" / "round-3" / "verdict.md").write_text("VERDICT: PASS\nTake away: x\nround 3", encoding="utf-8")
        assert all(ok for ok, *_ in check(root)), check(root)
        record(root, "probe", False, "/admin")
        assert [n for ok, n, _ in check(root) if not ok] == ["Everything pressed"]
        record(root, "probe", True, "/,/admin")
        assert all(ok for ok, *_ in check(root)), check(root)
        (root / "src" / "a.css").write_text("a{color:red}", encoding="utf-8")
        assert [n for ok, n, _ in check(root) if not ok] == ["Everything pressed", "Engineering", "Not a repeat"]
        (root / "critique" / "round-1" / "verdict.md").write_text("VERDICT: PASS\nTake away: y", encoding="utf-8")
        assert any(n == "Round 1" for ok, n, _ in check(root) if not ok)
        assert len(archive(root)) == 3 and not rounds(root) and (root / "before" / "1" / "tasks.md").is_file()  # a renew starts from nothing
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
    print("SELF-TEST PASSED: evidence.py (gate needs proof made from this very source, lessons stay general and are not repeated).")


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="Proof before done, and lessons")
    ap.add_argument("what", nargs="?", choices=["gate", "lesson", "archive"])
    ap.add_argument("rest", nargs="*")
    ap.add_argument("--from", dest="source", default="")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        run_self_test()
        return 0
    if a.what in ("gate", "archive"):
        root = Path(a.rest[0] if a.rest else ".").resolve()
        if not root.is_dir():
            ap.error(f"No such folder: {root}")
    if a.what == "archive":
        put = archive(root)
        print("Put away: " + ", ".join(put) + ". Rounds start again at 1." if put else "Nothing to put away: no earlier brief, log, tasks or critique here.")
        return 0
    if a.what == "gate":
        res = check(root)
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
    ap.error("Use: gate <project-dir> | archive <project-dir> | lesson ...")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
