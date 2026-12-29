#!/usr/bin/env python3
"""See the product: everything worth looking at, on four sheets.

  sd look <url> [--routes "/,/admin/"] [--out critique/look]
          [--use "type #name Ana | press Enter"]   someone using the first page, step by step; repeat it for another path
          [--use "/admin/ | click text=Orders"]    the same on another page: begin with its address
          [--first "type #user admin | press Enter" --door /admin/]   get past a sign-in once, before any picture

  1-first.jpg   the first page as a stranger meets it, on a desktop and on a phone
  2-pages.jpg   how that page goes on to its end, then every other page on both
  4-sizes.jpg   every page on every phone people still use, on its side, tablet, laptop and wide screen;
                then in Safari's engine and in an app window (sizes: references/devices.json)
  3-moves.jpg   the steps of --use on both, then loading, at rest and scrolling on the desktop

Steps are click, hover, type, press, wait and drag, separated by " | ". Four sheets is what a reviewer can hold in
mind at once; twenty separate pictures cost ten times as much and showed the same. When earlier sheets are in
the folder, the new ones are laid over them: small changes do not need a second pair of eyes."""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import tempfile
import time
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import benchmark_core  # noqa: E402

DEVICES = json.loads((HERE.parent / "references" / "devices.json").read_text(encoding="utf-8"))
VIEWS = {"desktop": tuple(DEVICES["main_desktop"]), "phone": tuple(DEVICES["main_phone"])}
TALL = 430  # px that every picture on the sheet of sizes is high
DOWN = 7  # screens of the first page after the first one
SAME = 0.025  # of the picture; a living scene never gives the same one twice, so it gets as much more as it moves by itself
STILL = 0.004


def _sheet(browser, rows: list[tuple[str, list[tuple[bytes, int]]]], out: Path, width: int) -> None:
    """Lay pictures out as labelled rows, each as wide as asked, and photograph the sheet (no image library needed)."""
    html = ["<meta charset=utf-8><style>body{margin:0;background:#fff;color:#111;padding:14px;font:600 15px system-ui,sans-serif;"
            f"width:{width}px}}h3{{font-size:16px;margin:12px 0 6px}}.r{{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}}img{{display:block;outline:1px solid #bbb}}</style>"]
    for title, pics in rows:
        if pics:
            html.append(f"<h3>{escape(title)}</h3><div class=r>" + "".join(f"<img width={w} src='data:image/jpeg;base64,{base64.b64encode(raw).decode()}'>" for raw, w in pics) + "</div>")
    page = browser.new_page(viewport={"width": width + 28, "height": 800})
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as fh:
        fh.write("".join(html))
    page.goto(Path(fh.name).as_uri())
    page.locator("body").screenshot(path=str(out), type="jpeg", quality=78)
    page.close()
    Path(fh.name).unlink(missing_ok=True)


def _step(page, step: str) -> None:
    verb, _, rest = step.strip().partition(" ")
    if verb == "click":
        page.click(rest)
    elif verb == "hover":
        page.hover(rest)
    elif verb == "type":
        sel, _, text = rest.partition(" ")
        page.click(sel)
        page.keyboard.press("End")  # a click lands in the middle of what is already there
        page.keyboard.type(text, delay=35)
    elif verb == "press":
        page.keyboard.press(rest)
    elif verb == "wait":
        page.wait_for_timeout(int(rest))
    elif verb == "drag":
        sel, _, dx = rest.rpartition(" ")
        page.locator(sel).scroll_into_view_if_needed()
        b = page.locator(sel).bounding_box()
        page.mouse.move(b["x"] + 6, b["y"] + b["height"] / 2)
        page.mouse.down()
        page.mouse.move(b["x"] + 6 + float(dx), b["y"] + b["height"] / 2, steps=12)
        page.mouse.up()
    else:
        raise ValueError(f"Unknown step '{verb}'")


def use_on(use: str, first: str) -> tuple[str, list[str]]:
    """Which page a path belongs to: the first one, unless it begins with an address."""
    steps = [s.strip() for s in use.split(" | ") if s.strip()]
    return (urljoin(first, steps[0]), steps[1:]) if steps and steps[0].startswith("/") else (first, steps)


def _frame(page) -> bytes:
    return page.screenshot(type="jpeg", quality=72, animations="allow", scale="css")


DIFF_JS = r"""async ([a, b]) => { const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/jpeg;base64,' + u; }); const [x, y] = [await load(a), await load(b)];
  if (Math.abs(x.height - y.height) > x.height * .04 || x.width !== y.width) return 1; const w = 320, h = Math.max(1, Math.round(x.height * w / x.width)); const px = (i) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const p = px(x), q = px(y); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 60) n++; return n / (p.length / 4); }"""


def _differ(browser, a: bytes, b: bytes) -> float:
    page = browser.new_page()
    try:
        return page.evaluate(DIFF_JS, [base64.b64encode(x).decode() for x in (a, b)])
    finally:
        page.close()


def _sizes(urls: list[str], state) -> tuple[list, str]:
    """One row for each page and home. In one window per home, so that the page has to rearrange itself as it does for people.
    Several rows at a time, each hand with its own browser: this sheet used to take longer than all the others together."""
    from concurrent.futures import ThreadPoolExecutor

    from playwright.sync_api import sync_playwright
    small = [tuple(d["size"]) for d in DEVICES["phones"]]
    big = [tuple(DEVICES[k]) for k in ("phone_on_its_side", "tablet", "laptop", "wide")]
    few = [small[1], tuple(DEVICES["main_phone"]), tuple(DEVICES["laptop"])]
    from probe import APP_JS

    def row(br, url: str, sizes, title: str, before: str = "") -> tuple:
        pics = []
        for touch in (True, False):
            mine = [z for z in sizes if (min(z) < 600) == touch]
            if not mine:
                continue
            ctx = br.new_context(viewport={"width": mine[0][0], "height": mine[0][1]}, is_mobile=touch, has_touch=touch, storage_state=state)
            if before:
                ctx.add_init_script(before)
            page = ctx.new_page()
            page.goto(url, wait_until="load", timeout=30000)
            page.wait_for_timeout(900)
            for w, h in mine:
                page.set_viewport_size({"width": w, "height": h})
                page.wait_for_timeout(260)
                pics.append((_frame(page), round(TALL * w / h) if h > w else round(TALL * .62 * w / h)))
            ctx.close()
        return (f"{urlsplit(url).path or '/'} {title}: " + ", ".join(f"{w}x{h}" for t in (True, False) for w, h in sizes if (min(w, h) < 600) == t), pics)

    jobs = [("chrome", u, small + big, "in Chrome", "") for u in urls] + [("chrome", u, few[:2], "inside an app (WebView, imitated)", APP_JS) for u in urls] + [("webkit", u, few, "in Safari's engine (WebKit)", "") for u in urls]
    hands = min(3, os.cpu_count() or 2, len(jobs))
    rows: list = [None] * len(jobs)
    notes: list[str] = []

    def work(mine: list[int]) -> None:
        with sync_playwright() as p:
            open_now: dict = {}
            for n in mine:
                engine, url, sizes, title, before = jobs[n]
                if engine not in open_now:
                    kit, opts, why = benchmark_core.engine_launch(p, engine)
                    open_now[engine] = None if why else kit.launch(**opts)
                    if why:
                        notes.append(why)
                if open_now[engine]:
                    rows[n] = row(open_now[engine], url, sizes, title, before)
            for br in open_now.values():
                if br:
                    br.close()

    with ThreadPoolExecutor(hands) as ex:
        for f in [ex.submit(work, list(range(k, len(jobs), hands))) for k in range(hands)]:
            f.result()
    return [r for r in rows if r], notes[0] if notes else ""


def capture(urls: list[str], out: Path, uses: list[str] | None = None, first: str = "", door: str = "") -> dict:
    from playwright.sync_api import sync_playwright

    out.mkdir(parents=True, exist_ok=True)
    names = ("1-first.jpg", "2-pages.jpg", "3-moves.jpg", "4-sizes.jpg")
    before = {n: (out / n).read_bytes() for n in names[:2] if (out / n).is_file()}
    with sync_playwright() as p:
        kit, opts, why = benchmark_core.engine_launch(p, "chrome")
        if why:
            raise SystemExit(why)
        browser = kit.launch(**opts)
        state = None

        def visit(url: str, view: str):
            w, h = VIEWS[view]
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=view == "phone", has_touch=view == "phone", storage_state=state)
            page = ctx.new_page()
            page.set_default_timeout(8000)
            page.goto(url, wait_until="commit", timeout=30000)
            page.wait_for_selector("body", state="attached", timeout=15000)
            return ctx, page

        def settle(page) -> None:
            try:
                page.wait_for_load_state("networkidle", timeout=3000)
            except Exception:
                pass
            page.wait_for_timeout(900)

        if first:  # get past a sign-in once, then keep what the site stored
            ctx, page = visit(door or urls[-1], "desktop")
            page.wait_for_timeout(700)
            for s in first.split(" | "):
                _step(page, s)
            page.wait_for_timeout(600)
            state = ctx.storage_state()
            ctx.close()
        moves: list[tuple[str, list[tuple[bytes, int]]]] = []
        for use in uses or []:  # first of all: a wrong step stops here, not after a minute of pictures
            where, steps = use_on(use, urls[0])
            for view, wide in (("desktop", 460), ("phone", 180)):
                ctx, page = visit(where, view)
                settle(page)
                seen = [_frame(page)]
                for s in steps:
                    try:
                        _step(page, s)
                    except Exception as exc:
                        raise SystemExit(f"Step failed on {view}, {urlsplit(where).path}: '{s}' ({str(exc).splitlines()[0]}). Steps are separated by ' | '; for another page begin with its address: --use \"/admin/ | click text=Orders\"") from exc
                    page.wait_for_timeout(160)
                    if not re.match(r"wait|press Tab", s):  # getting there is not worth a picture
                        seen.append(_frame(page))
                for ms in (400, 1200):
                    page.wait_for_timeout(ms)
                    seen.append(_frame(page))
                moves.append((f"{view}: {use} (before, after each step, half a second and two seconds later)", [(f, wide) for f in seen]))
                ctx.close()
        tops, rows, rest = [], [], []
        for view, wide in (("desktop", 460), ("phone", 180)):
            ctx, page = visit(urls[0], view)
            loading, t0 = [], page.evaluate("performance.now()")
            for ms in (0, 250, 700, 1600):
                page.wait_for_timeout(max(1, ms - (page.evaluate("performance.now()") - t0)))
                loading.append(_frame(page))
            settle(page)
            tops.append((_frame(page), VIEWS[view][0]))
            still = []
            for _ in range(4):
                still.append(_frame(page))
                page.wait_for_timeout(450)
            if view == "desktop":
                rest = still
                slow = ctx.new_cdp_session(page)  # what the living part costs, found now and not after the review
                slow.send("Emulation.setCPUThrottlingRate", {"rate": 4})
                speed = page.evaluate("() => new Promise((ok) => { let n = 0, t0; const f = (t) => { t0 ??= t; if (t - t0 > 1200) return ok(Math.round(n / (t - t0) * 1000)); n++; requestAnimationFrame(f); }; requestAnimationFrame(f); })")
                slow.send("Emulation.setCPUThrottlingRate", {"rate": 1})
            w, h = VIEWS[view]
            page.mouse.move(w // 2, h // 2)
            tall = page.evaluate("document.documentElement.scrollHeight")
            down, rolling = [], []
            for n in range(1, min(DOWN, -(-tall // h) - 1) + 1):
                benchmark_core.wheel(page, h)
                page.wait_for_timeout(120)
                rolling.append(_frame(page))
                page.wait_for_timeout(700)
                down.append(_frame(page))
            rows.append((f"{urlsplit(urls[0]).path or '/'} on a {view}, going down" + (f" ({tall // h} screens in all)" if tall // h > DOWN + 1 else ""), [(f, 470 if view == "desktop" else 230) for f in down]))
            if view == "desktop":
                moves += [("Loading (0, 0.25, 0.7, 1.6 s)", [(f, wide) for f in loading]), ("At rest, nobody touching it (every half second)", [(f, wide) for f in still]), ("While it scrolls", [(f, wide) for f in rolling[:4]])]
            ctx.close()
        pair: list[tuple[bytes, int]] = []
        for url in urls[1:]:
            for view, wide in (("desktop", 716), ("phone", 187)):
                ctx, page = visit(url, view)
                settle(page)
                pair.append((_frame(page), wide))
                ctx.close()
        rows += [("Other pages: " + "  ".join(urlsplit(u).path for u in urls[1:]), pair)]
        _sheet(browser, [("What a stranger sees first", tops)], out / names[0], VIEWS["desktop"][0] + VIEWS["phone"][0] + 8)
        _sheet(browser, rows, out / names[1], 1904)
        _sheet(browser, moves, out / names[2], 1904)
        sizes, unseen = _sizes(urls, state)
        _sheet(browser, sizes, out / names[3], 1904)
        alive = max(_differ(browser, rest[0], f) for f in rest[1:])
        got = {"moves": alive, "speed": speed, "unseen": unseen, "changed": [f"{n} {d:.0%}" for n, was in before.items() if (d := _differ(browser, was, (out / n).read_bytes())) > SAME + alive] if before else ["new"]}
        browser.close()
    note = out / "look.json"
    since = json.loads(note.read_text(encoding="utf-8")).get("since", 0) if note.is_file() else 0
    note.write_text(json.dumps({"since": time.time() if got["changed"] or not since else since, "routes": [urlsplit(u).path or "/" for u in urls]}), encoding="utf-8")
    return {**got, "sheets": [out / n for n in names]}


def run_self_test() -> None:
    html = ("<!doctype html><meta name=viewport content='width=device-width'><style>@keyframes s{to{transform:translateX(600px)}}"
            "b{display:block;width:240px;height:240px;background:red;animation:s 2s linear infinite}</style><h1>Tide</h1><p>Row for now</p><b></b><div style='height:2000px'></div>")
    with tempfile.TemporaryDirectory() as tmp:
        src, out = Path(tmp) / "index.html", Path(tmp) / "look"
        src.write_text(html, encoding="utf-8")
        got = capture([src.as_uri(), src.as_uri()], out, ["click h1 | wait 50"])
        assert got["moves"] > STILL and got["speed"] > 5 and got["changed"] == ["new"] and all(f.stat().st_size > 3000 for f in got["sheets"]), got
        since = json.loads((out / "look.json").read_text())["since"]
        src.write_text(html.replace("Row for now", "Row for today"), encoding="utf-8")
        assert not capture([src.as_uri(), src.as_uri()], out)["changed"] and json.loads((out / "look.json").read_text())["since"] == since
        src.write_text("<!doctype html><body style='background:#123'>", encoding="utf-8")
        got = capture([src.as_uri(), src.as_uri()], out)
        assert got["changed"] and got["moves"] <= STILL and json.loads((out / "look.json").read_text())["since"] > since, got
        try:
            capture([src.as_uri()], out, ["click #nowhere"])
            raise AssertionError("a wrong step must stop")
        except SystemExit as exc:
            assert "Step failed" in str(exc)
    assert use_on("/admin/ | click text=A", "http://h/x") == ("http://h/admin/", ["click text=A"])
    print("SELF-TEST PASSED: shots.py (four sheets, use, rest, compared with the last look).")


def main() -> int:
    ap = argparse.ArgumentParser(description="Everything worth looking at, on three sheets")
    ap.add_argument("url", nargs="?")
    ap.add_argument("--out", default="critique/look")
    ap.add_argument("--routes", default="")
    ap.add_argument("--use", action="append", default=[], help='e.g. "type #name Ana | press Enter"; for another page begin with its address: "/admin/ | click text=Orders"')
    ap.add_argument("--first", default="", help="Steps to get past a sign-in, done once at --door before any picture")
    ap.add_argument("--door", default="", help="Route where --first happens (default: the last of --routes)")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):  # Vietnamese names survive a Windows pipe
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if a.self_test:
        run_self_test()
        return 0
    if not a.url:
        ap.error("Give a URL (or --self-test)")
    urls = [urljoin(a.url, r.strip()) for r in a.routes.split(",") if r.strip()] or [a.url]
    got = capture(urls, Path(a.out), a.use, a.first, urljoin(a.url, a.door) if a.door else "")
    print("\n".join(str(s) for s in got["sheets"]))
    print(f"At rest {got['moves']:.1%} of the first screen changes" + (": it stands still." if got["moves"] <= STILL else ".") + f" {got['speed']} frames a second on a computer four times slower.")
    if got["unseen"]:
        print("[not opened] Safari's engine: " + got["unseen"])
    if got["speed"] < 48:
        print("[look] heavy: paint once what does not change, and move what moves as one piece as its own layer (transform). See references/craft-and-motion.md, Motion.")
    if got["changed"] != ["new"]:
        print("Compared with the last look: " + ("the same picture." if not got["changed"] else "DIFFERENT (" + ", ".join(got["changed"]) + ")."))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
