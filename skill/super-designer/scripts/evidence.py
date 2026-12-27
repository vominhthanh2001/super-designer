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
FRESH_ROUNDS = 2  # after that more critics only find more wishes: the user decides whether to go on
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


def record(root: Path, what: str, ok: bool, routes: str = "/", **more) -> None:
    """One line per set of routes. A later run that covers the same routes or more replaces it."""
    f = root / "critique" / "record.json"
    with locked(f):
        d = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
        new = {r.strip() for r in routes.split(",") if r.strip()}
        d = {k: v for k, v in d.items() if not (v["what"] == what and set(v["routes"]) <= new)}
        d[f"{what} {routes}"] = {"what": what, "routes": sorted(new), "ok": ok, "source": source_hash(root), "when": time.strftime("%Y-%m-%d %H:%M"), **more}
        f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


def rounds(root: Path) -> list[tuple[int, str, str]]:
    out = []
    for p in (root / "critique").glob("round-*/verdict*.md"):
        m = re.search(r"round-(\d+)", p.parent.name)
        t = p.read_text(encoding="utf-8", errors="replace")
        v = re.search(r"VERDICT:\W*(PASS|REWORK)", t)
        if m:
            out.append((int(m.group(1)), v.group(1) if v else "?", t))
    return sorted(out)


BLOCK = re.compile(r"\[(?:BLOCK|CHẶN|CHAN)\s*(\d)?", re.I)


def lists(root: Path) -> dict[int, dict]:
    """Every round is a list of blockers from fresh critics, and then that list gets closed. Nobody adds to it."""
    walked = root / "tasks.md"
    cleared = set(re.findall(r"^Cleared after round (\d+):\s*\S", walked.read_text(encoding="utf-8", errors="replace") if walked.is_file() else "", re.M | re.I))
    out: dict[int, dict] = {}
    for n, v, t in rounds(root):
        r = out.setdefault(n, {"fresh": [], "nums": set(), "checks": []})
        r["fresh"].append(v)
        if v != "PASS":
            r["nums"] |= set(BLOCK.findall(t))
    for n, r in out.items():
        found = []
        for p in (root / "critique" / f"round-{n}").glob("check*.md"):
            k = re.fullmatch(r"check(?:-(\d+))?\.md", p.name)
            v = re.search(r"CHECK:\W*(PASS|REWORK)", p.read_text(encoding="utf-8", errors="replace"))
            if k:
                found.append((int(k.group(1) or 1), v.group(1) if v else "?"))
        r["checks"] = [v for _, v in sorted(found)]
        facts = bool(r["nums"]) and r["nums"] <= {"4", "5"} and str(n) in cleared  # a contradiction or a dead end: the bug hunter can say it is gone
        r["closed"] = all(v == "PASS" for v in r["fresh"]) or r["checks"][-1:] == ["PASS"] or facts
    return out


def may_open(root: Path, n: int) -> str:
    """Why a new round of fresh critics should not be opened now, or nothing."""
    had = lists(root)
    before = had.get(n - 1)
    if n in had or n < 2 or not had:
        return ""
    if before and not before["closed"]:
        if len(before["checks"]) >= 2:
            return f"Round {n - 1} was checked twice and something on its list is still there. Trying again will not solve it: show the user the item and the picture, and ask."
        return f"The list of round {n - 1} is not closed. No new critics: fix it, take pictures of what you touched (--out critique/round-{n - 1}-check) and let a fresh session go through that list only (check.md)."
    if len(had) >= MAX_ROUNDS:
        return f"{MAX_ROUNDS} rounds are used up. Hand it over as not finished, with what is open."
    if n > FRESH_ROUNDS:
        return f"{len(had)} round(s) of fresh critics have been heard. Another one would find other wishes, not a better page. Run sd final, or show the user where it stands and ask."
    return ""


def minutes(root: Path, start: bool = False) -> int:
    """Since the first critics were called."""
    f = root / "critique" / "started.txt"
    if start and not f.is_file():
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(str(int(time.time())), encoding="utf-8")
    with contextlib.suppress(OSError, ValueError):
        return int((time.time() - int(f.read_text(encoding="utf-8"))) / 60)
    return 0


def rows(text: str, heading: str) -> list[str]:
    # a file may be called "# Tasks" and have "## Tasks" below it
    body = "\n".join(re.findall(rf"^#+\s*{heading}[^\n]*$(.*?)(?=^#+\s|\Z)", text, re.S | re.M | re.I))
    table = [r for r in re.findall(r"^\s*\|(.+)\|\s*$", body, re.M) if not re.fullmatch(r"[\s|:\-]+", r)]
    return table[1:] if table else re.findall(r"^\s*(?:[-*]|\d+[.)])\s+(.+)$", body, re.M)


def check(root: Path, without: tuple = ()) -> list[tuple[bool, str, str]]:
    out: list[tuple[bool, str, str]] = []
    now = source_hash(root)
    brief = root / "design-brief.md"
    b = brief.read_text(encoding="utf-8", errors="replace") if brief.is_file() else ""
    seen = len(re.findall(r"\bseen\b\s*:", b, re.I))
    out.append((seen >= 10, "Subject studied", f"{seen} things with a source in design-brief.md" if b else "design-brief.md is missing"))
    roles = rows(b, "People")
    out.append((bool(roles), "People named", f"{len(roles)} kind(s) of people" if roles else 'add "## People" to the brief: who uses it, and the 3 tasks of each'))

    rs = rounds(root)
    had = lists(root)
    last = max(had, default=0)
    fresh = sum(len(r["fresh"]) for r in had.values())
    say = "; ".join(f"round {n}: {'+'.join(r['fresh'])}" + (f", list checked: {'+'.join(r['checks'])}" if r["checks"] else "") for n, r in sorted(had.items())) or "no critique/round-N/verdict-a.md"
    if had and not had[last]["closed"]:
        say += ". " + ("Checked twice and still open: hand it over as NOT finished and let the user decide" if len(had[last]["checks"]) >= 2 else f"The list of round {last} is not closed: fix it, then a fresh session checks that list only (critique/round-{last}/check.md)")
    elif had and fresh < 2:
        say += ". One more fresh critic on the same pictures"
    out.append((bool(had) and had[last]["closed"] and fresh >= 2, "Independent critics", say))
    done = out[-1][0]
    if done and last == 1 and had[1]["nums"] & {"1", "2", "3"}:
        out.append((False, "Fresh eyes on what was rebuilt", "round 1 stopped the first screen itself (blocker 1, 2 or 3). One fresh critic has to see the new one: round 2, then nobody else"))
    bare = [str(n) for n, _, t in rs if not re.search(r"^Take away:\s*\S", t, re.M)]
    if bare:
        out.append((False, "Critics who only add", f"round {', '.join(bare)} has no 'Take away:' line"))
    stop = re.compile(r"\[(?:BLOCK|CHẶN|CHAN)\b", re.I)
    for n, v, t in rs:
        if v == "PASS" and stop.search(t):
            out.append((False, "Verdict against itself", f"round {n} says PASS and names a blocker"))
        elif v == "REWORK" and not stop.search(t):
            out.append((False, "Verdict without a reason", f"round {n} says REWORK but marks nothing as [BLOCK]: ask that critic which of the six it is, or it is a PASS with ideas"))
    same = {t.strip() for _, _, t in rs}
    if len(same) < len(rs):
        out.append((False, "Verdicts", "two verdicts are word for word the same"))

    rec = root / "critique" / "record.json"
    d = json.loads(rec.read_text(encoding="utf-8")) if rec.is_file() else {}
    if done:
        seen = next((r for r in d.values() if r["what"] == "shots" and {f"round-{last}", f"round-{last}-check"} & set(r["routes"]) and r["source"] == now), None)
        final = next((r for r in d.values() if r["what"] == "shots" and "final" in r["routes"]), None)
        note = root / "critique" / "final" / "same.json"
        if seen and seen["source"] == now:
            out.append((True, "What was judged is what is there", f"the source has not changed since round {last}"))
        elif final and final["source"] == now and note.is_file():
            diff = json.loads(note.read_text(encoding="utf-8"))
            ok = not diff["changed"] and diff["round"] == last
            out.append((ok, "What was judged is what is there", "code changed after the last critics, the pictures did not" if ok else "it looks different from what the last critics passed (" + ", ".join(diff["changed"][:3]) + "): photograph it as round-N-check and let a fresh session say whether the list is still closed"))
        else:
            out.append((False, "What was judged is what is there", f"the page changed after round {last}, or that round has no recorded shots: sd shots <url> --out critique/final, then gate again"))

    held = root / "critique" / "open.md"
    if any(re.search(r"\[(?:BLOCK|CHẶN|CHAN|IDEA)\b", t, re.I) for _, _, t in rs):
        if not held.is_file():
            out.append((False, "Items not followed", "critique/open.md is missing: what the critics said and you did not do, in which rounds, why. Write 'nothing' if there is none"))
        else:
            ask = []
            for line in held.read_text(encoding="utf-8", errors="replace").splitlines():
                c = [x.strip() for x in line.strip().strip("|").split("|")]
                if line.strip().startswith("|") and len(c) >= 4 and len(set(re.findall(r"\d+", c[1]))) >= 2 and not re.search(r"\w{2}", c[3]):
                    ask.append(c[0])
            out.append((not ask, "Items not followed", "two critics said it and it was not done. This is the user's decision, not yours: " + "; ".join(a[:70] for a in ask) if ask else "every repeated item was done or decided by the user"))

    t = root / "tasks.md"
    txt = t.read_text(encoding="utf-8", errors="replace") if t.is_file() else ""
    tasks, need = rows(txt, "Tasks"), max(3, 3 * len(roles))
    out.append((len(tasks) >= need, "Tasks walked", f"{len(tasks)} of {need} in tasks.md (3 for each kind of person)"))
    prom = rows(txt, "Promises")
    out.append((len(prom) >= 3, "Promises attacked", f"{len(prom)} in tasks.md: sentence, how you tried to break it, what happened"))
    meet = rows(txt, "Facts that meet")
    out.append((len(meet) >= 3, "Facts that meet", f"{len(meet)} in tasks.md: one fact (a price, a count, a date, a status, today), every place it appears, whether they agree"))
    if txt and not re.search(r"^Walked by:\s*\S", txt, re.M):
        out.append((False, "Walked by a stranger", "tasks.md has no 'Walked by:' line. Whoever built it does not walk it"))
    bad = [r for r in tasks + prom + meet if re.search(r"(?:^|\|)\W*(?:FAIL|TODO|[Bb]roken|BROKEN)\b", r)]  # what a cell says first is its status
    if bad:
        out.append((False, "Open failures", bad[0].strip()[:90]))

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


PICTURE = re.compile(r"-(first|full|masked|motion|safari|use(-\d+)?(-full)?)\.(png|jpg)$|^(lineup.*|others)\.(png|jpg)$")


def old_pictures(folder: Path) -> list[Path]:
    """Pictures sd made for critics, except those of the newest round. Never a verdict, never a file someone else made."""
    out: list[Path] = []
    crits = []
    for base, dirs, _ in os.walk(folder):  # never walks into installed packages: that alone would take minutes
        dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", "dist", ".next", ".vite")]
        if "critique" in dirs:
            crits.append(Path(base) / "critique")
            dirs.remove("critique")
    for crit in crits:
        old = [int(m.group(1)) for d in crit.iterdir() if (m := re.fullmatch(r"round-(\d+)", d.name))]
        keep = {crit / f"round-{max(old)}", crit / f"round-{max(old)}-check"} if old and "before" not in crit.relative_to(folder).parts else set()
        for f in crit.rglob("*"):
            if f.is_file() and PICTURE.search(f.name) and not keep & set(f.parents) and "final" not in f.relative_to(crit).parts and f.parent != crit:
                out.append(f)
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
        (root / "design-brief.md").write_text("## People\n- Buyer: a, b, c\n- Admin: a, b, c\n\n## Things\n" + "".join(f"- thing {i} seen: x\n" for i in range(12)), encoding="utf-8")
        table = lambda n: "| a | b |\n|---|---|\n" + "".join(f"| row {i} | ok |\n" for i in range(n))  # noqa: E731
        (root / "tasks.md").write_text(f"Walked by: a session that built nothing\n## Tasks\n{table(6)}\n## Promises\n{table(3)}\n## Facts that meet\n{table(3)}", encoding="utf-8")

        def says(n: int, who: str, text: str) -> None:
            (root / "critique" / f"round-{n}").mkdir(parents=True, exist_ok=True)
            (root / "critique" / f"round-{n}" / f"verdict-{who}.md").write_text(f"VERDICT: {text}\nTake away: the chips\nround {n}{who}", encoding="utf-8")

        def missing() -> list[str]:
            return [n for ok, n, _ in check(root) if not ok]

        def looked(n: int, name: str, text: str) -> None:
            (root / "critique" / f"round-{n}" / name).write_text(f"CHECK: {text}", encoding="utf-8")

        says(1, "a", "REWORK\n[BLOCK 6] the clothes are not shown")
        says(1, "b", "PASS\n[IDEA] calmer footer")
        (root / "critique" / "open.md").write_text("| Item | Rounds | Why it stays | The user says |\n|---|---|---|---|\n| calmer footer | 1 | taste | - |\n", encoding="utf-8")
        record(root, "shots", True, "round-1-check")
        record(root, "probe", True, "/", homes=["chrome", "safari", "app"])
        for k in ("verify", "fingerprint"):
            record(root, k, True)
        assert missing() == ["Independent critics"] and "not closed" in may_open(root, 2), check(root)
        looked(1, "check.md", "REWORK\n- [BLOCK 6] still there")
        assert "not closed" in may_open(root, 2)
        looked(1, "check-2.md", "REWORK\n- [BLOCK 6] still there")
        assert "twice" in may_open(root, 2) and "let the user decide" in str(check(root))
        looked(1, "check-2.md", "PASS\n- [BLOCK 6] gone")
        assert not missing() and not may_open(root, 2), check(root)  # two critics heard once, one list closed: finished
        says(1, "a", "REWORK\n[BLOCK 2] the same page again")
        assert missing() == ["Fresh eyes on what was rebuilt"], check(root)
        says(2, "a", "PASS")
        record(root, "shots", True, "round-2")
        assert not missing() and "have been heard" in may_open(root, 3), check(root)
        says(1, "a", "REWORK\n[BLOCK 6] the clothes are not shown")
        says(2, "a", "PASS\n[BLOCK 4] the date is wrong")
        assert missing() == ["Verdict against itself"], check(root)
        says(2, "a", "REWORK")
        assert missing() == ["Independent critics", "Verdict without a reason"], check(root)
        says(2, "a", "REWORK\n[BLOCK 4] the date is wrong")
        keep = (root / "tasks.md").read_text(encoding="utf-8")
        (root / "tasks.md").write_text(keep + "\nCleared after round 2: the date", encoding="utf-8")
        assert not missing(), check(root)
        (root / "tasks.md").write_text(keep, encoding="utf-8")
        says(2, "a", "PASS")
        assert minutes(root, True) == 0
        # the same wish from two critics is not the builder's to wave away
        (root / "critique" / "open.md").write_text("| Item | Rounds | Why it stays | The user says |\n|---|---|---|---|\n| show the clothes | 2, 4 | style | - |\n", encoding="utf-8")
        assert missing() == ["Items not followed"], check(root)
        (root / "critique" / "open.md").write_text("| Item | Rounds | Why it stays | The user says |\n|---|---|---|---|\n| show the clothes | 2, 4 | style | leave it |\n", encoding="utf-8")
        record(root, "probe", True, "/", homes=["chrome", "app"])
        assert missing() == ["Opened in Safari's engine"] and all(ok for ok, *_ in check(root, ("safari",))), check(root)
        record(root, "probe", True, "/", homes=["chrome", "safari", "app"])
        record(root, "probe", False, "/admin", homes=["chrome", "safari", "app"])
        assert missing() == ["Everything pressed"], check(root)
        record(root, "probe", True, "/,/admin", homes=["chrome", "safari", "app"])
        assert not missing(), check(root)
        (root / "src" / "a.css").write_text("a{color:red}", encoding="utf-8")
        assert missing() == ["What was judged is what is there", "Everything pressed", "Engineering", "Not a repeat"], missing()
        (root / "critique" / "final").mkdir()
        (root / "critique" / "final" / "same.json").write_text('{"round": 2, "changed": []}', encoding="utf-8")
        record(root, "shots", True, "final")
        assert "What was judged is what is there" not in missing(), check(root)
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
    print("SELF-TEST PASSED: evidence.py (gate needs proof made from this very source, two critics who agree, wishes heard twice go to the user, lessons stay general).")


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
        print(f"Critics' pictures from earlier rounds in {root}: {len(pics)} files, {a1:.0f} MB\nBrowser leftovers of stopped runs in the temp folder: {len(tmp)} folders, {a2:.0f} MB")
        if not a.yes:
            print("Nothing removed. Verdicts, logs and the newest round always stay. To remove them: add --yes")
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
        print("Put away: " + ", ".join(put) + ". Rounds start again at 1." if put else "Nothing to put away: no earlier brief, log, tasks or critique here.")
        return 0
    if a.what == "gate":
        spent = minutes(root)
        if spent > 60:
            print(f"[time] {spent} minutes since the first critics were called. Tell the user where it stands and ask before starting anything long.")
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
