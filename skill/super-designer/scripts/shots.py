#!/usr/bin/env python3
"""Evidence for the critic: what the page looks like and how it moves, without a word of explanation.

  sd shots <url> --out critique/round-1 [--routes "/,/admin"] [--engine chrome|msedge|webkit]
           [--use "type #name Ana | press Enter"] [--use "<another path>"]

For every route it writes, on desktop (1440x900) and phone (375x812); strips and the masked picture only for the
first route, so put the page people will remember first.
Three routes get the full set, the rest one picture each on others.jpg.
Fresh critics look at critique/round-N; critique/round-N-check is for closing that round's list:
  *-first.png   first screen after it has settled
  *-full.jpg    the whole page, scrolled through first so late content has appeared
  *-masked.jpg  first screen with pictures blurred and words greyed out (the structure alone)
  *-motion.jpg  three strips of frames: loading, at rest, scrolling
  *-use.jpg     with --use: a frame after every step, then eight frames of what follows
  *-use-full.jpg the whole page after those steps, to see how far the action reaches
  *-safari.jpg  first screen in WebKit, when it is installed (sd setup)
Steps for --use are separated by " | ": click <css>, type <css> <text>, press <key>, hover <css>,
drag <css> <pixels right>, wait <ms>. Needs only Playwright.
--out critique/final also compares the result with the last round the critics saw."""

from __future__ import annotations

import argparse
import base64
import json
import re
import sys
import tempfile
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import benchmark_core  # noqa: E402

VIEWPORTS = {"desktop": (1440, 900), "phone": (375, 812)}
ROUTES = 3  # what a critic can really look at; the others go on one sheet
LOAD_MS = [0, 200, 500, 1000, 1800]
REST_STEP_MS, REST_FRAMES, SCROLL_FRAMES = 500, 5, 5
JPG = {"type": "jpeg", "quality": 74}  # a tenth of the disk, and critics see the same

MASK_JS = r"""() => {
  const st = document.createElement('style');
  st.textContent = `img,video,picture,canvas,iframe{filter:blur(26px) grayscale(1) contrast(.6)!important}
    svg text,svg image{opacity:0!important} .__sdw{background:currentColor;opacity:.32;border-radius:.18em;color:inherit}
    .__sdw>i{visibility:hidden;font-style:inherit}`;
  document.head.append(st);
  for (const el of document.querySelectorAll('*'))
    if (/url\(/.test(getComputedStyle(el).backgroundImage)) el.style.setProperty('filter', 'blur(20px) grayscale(1)', 'important');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    if (!n.textContent.trim() || !n.parentElement || n.parentElement.closest('script,style,svg,noscript,option')) continue;
    const s = document.createElement('span'), i = document.createElement('i');
    s.className = '__sdw'; i.textContent = n.textContent; n.replaceWith(s); s.append(i);
  }
  for (const i of document.querySelectorAll('input,textarea')) { i.value = ''; i.placeholder = ''; }
}"""


def _strip(browser, rows: list[tuple[str, list[bytes]]], out: Path, frame_w: int, per_row: int = 8) -> None:
    """Lay frames out as labelled rows and photograph the sheet (no image library needed)."""
    html = ["<meta charset=utf-8><style>body{margin:0;background:#fff;font:600 15px system-ui,sans-serif;color:#111;padding:14px;width:max-content}"
            "h3{font-size:15px;margin:10px 0 6px}.r{display:flex;flex-wrap:wrap;gap:6px;width:"
            f"{(frame_w + 8) * per_row}px}}"
            "figure{margin:0}img{display:block;border:1px solid #bbb;width:"
            f"{frame_w}px}}figcaption{{font:12px system-ui;color:#555}}</style>"]
    for title, frames in rows:
        html.append(f"<h3>{escape(title)}</h3><div class=r>")
        for i, raw in enumerate(frames):
            html.append(f"<figure><img src='data:image/jpeg;base64,{base64.b64encode(raw).decode()}'><figcaption>{i + 1}</figcaption></figure>")
        html.append("</div>")
    page = browser.new_page(viewport={"width": 1200, "height": 800})
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as fh:
        fh.write("".join(html))
    page.goto(Path(fh.name).as_uri())
    page.locator("body").screenshot(path=str(out), **JPG)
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
        raise ValueError(f"Unknown step '{verb}' in --use")


def use_on(use: str, first: str) -> tuple[str, list[str]]:
    """Which page a path belongs to: the first one, unless it begins with an address."""
    steps = [s.strip() for s in use.split(" | ") if s.strip()]
    return (urljoin(first, steps[0]), steps[1:]) if steps and steps[0].startswith("/") else (first, steps)


def _frame(page) -> bytes:
    return page.screenshot(type="jpeg", quality=62, animations="allow", scale="css")


def _full_page(page, h: int, path: Path) -> None:
    """The whole page in one picture, after a slow pass down so that late content has appeared."""
    height = page.evaluate("document.documentElement.scrollHeight")
    for y in range(0, min(height, 30000), h):
        page.evaluate("y => window.scrollTo({top: y, behavior: 'instant'})", y)
        page.wait_for_timeout(140)
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    page.wait_for_timeout(500)
    # A bar fixed to the bottom would be painted across the middle of the long picture
    page.evaluate("""() => { for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e), r = e.getBoundingClientRect();
        if (s.position === 'fixed' && r.top > innerHeight / 2) { e.dataset.sdHidden = e.style.visibility || ' '; e.style.visibility = 'hidden'; } } }""")
    page.screenshot(path=str(path), full_page=True, **JPG)
    page.evaluate("() => document.querySelectorAll('[data-sd-hidden]').forEach((e) => { e.style.visibility = e.dataset.sdHidden.trim(); delete e.dataset.sdHidden; })")


def capture(urls: list[str], out: Path, engine: str, uses: list[str] | None = None, first: str = "", door: str = "") -> list[Path]:
    from playwright.sync_api import sync_playwright

    out.mkdir(parents=True, exist_ok=True)
    made: list[Path] = []
    urls, others = urls[:ROUTES], urls[ROUTES:]
    with sync_playwright() as p:
        kit, opts, why = benchmark_core.engine_launch(p, engine)
        if why:
            raise SystemExit(why)
        browser = kit.launch(**opts)
        state = None
        if first:  # get past a sign-in once, then keep what the site stored
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            page.goto(door or urls[-1], wait_until="load", timeout=30000)
            page.wait_for_timeout(700)
            for s in first.split(" | "):
                _step(page, s)
            page.wait_for_timeout(600)
            state = ctx.storage_state()
            ctx.close()
        for n, use in enumerate(uses or [], 1):  # first of all: a wrong step stops here, not after a minute of pictures
            where, steps_of = use_on(use, urls[0])
            slug = re.sub(r"[^a-z0-9]+", "-", urlsplit(where).path.lower()).strip("-") or "home"
            tag = "use" if n == 1 else f"use-{n}"
            for vp, (w, h) in VIEWPORTS.items():
                ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=vp == "phone", has_touch=vp == "phone", storage_state=state)
                page = ctx.new_page()
                page.set_default_timeout(8000)
                page.goto(where, wait_until="load", timeout=30000)
                page.wait_for_timeout(2200)
                steps, after = [_frame(page)], []
                for s in steps_of:
                    try:
                        _step(page, s)
                    except Exception as exc:
                        raise SystemExit(f"Step failed on {vp}, {urlsplit(where).path}: '{s}' ({str(exc).splitlines()[0]}). Steps are separated by ' | '; for another page begin with its address: --use \"/admin | click text=Orders\"") from exc
                    steps.append(_frame(page))
                for ms in (120, 300, 500, 900, 1600):
                    page.wait_for_timeout(ms)
                    after.append(_frame(page))
                name = out / f"{slug}-{vp}-{tag}"
                _strip(browser, [(f"Before, then after each step: {use}", steps), ("What follows, nobody touching it", after)],
                       Path(f"{name}.jpg"), *((640, 3) if vp == "desktop" else (260, 6)))
                _full_page(page, h, Path(f"{name}-full.jpg"))
                made += [Path(f"{name}.jpg"), Path(f"{name}-full.jpg")]
                ctx.close()
        for url in urls:
            slug = re.sub(r"[^a-z0-9]+", "-", urlsplit(url).path.lower()).strip("-") or "home"
            for vp, (w, h) in VIEWPORTS.items():
                ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=vp == "phone", has_touch=vp == "phone", storage_state=state)
                page = ctx.new_page()
                name = out / f"{slug}-{vp}"

                page.goto(url, wait_until="commit", timeout=30000)
                page.wait_for_selector("body", state="attached", timeout=15000)
                loading, t0 = [], page.evaluate("performance.now()")
                for ms in LOAD_MS if url == urls[0] else LOAD_MS[-1:]:
                    wait = ms - (page.evaluate("performance.now()") - t0)
                    if wait > 0:
                        page.wait_for_timeout(wait)
                    loading.append(_frame(page))
                try:
                    page.wait_for_load_state("networkidle", timeout=3500)
                except Exception:
                    pass
                page.wait_for_timeout(700)
                page.screenshot(path=f"{name}-first.png")
                peak = url == urls[0]  # the strips are about how the thing moves; one page shows that
                rest, scrolling = [], []
                for _ in range(REST_FRAMES if peak else 0):
                    rest.append(_frame(page))
                    page.wait_for_timeout(REST_STEP_MS)
                page.mouse.move(w // 2, h // 2)
                height = page.evaluate("document.documentElement.scrollHeight")
                step = max(120, min(h * 0.8, (height - h) / max(1, SCROLL_FRAMES - 1)))
                for _ in range(SCROLL_FRAMES if peak else 0):
                    scrolling.append(_frame(page))
                    benchmark_core.wheel(page, step)
                    page.wait_for_timeout(260)
                _full_page(page, h, Path(f"{name}-full.jpg"))
                made += [Path(f"{name}-first.png"), Path(f"{name}-full.jpg")]
                if peak:
                    _strip(browser, [
                        (f"Loading (ms: {', '.join(map(str, LOAD_MS))})", loading),
                        (f"At rest, nobody touching it (every {REST_STEP_MS} ms or a little more)", rest),
                        ("Scrolling down", scrolling),
                    ], Path(f"{name}-motion.jpg"), 420 if vp == "desktop" else 210, 5)
                    made.append(Path(f"{name}-motion.jpg"))
                if peak and vp == "desktop":
                    page.evaluate(MASK_JS)
                    page.wait_for_timeout(150)
                    page.screenshot(path=f"{name}-masked.jpg", **JPG)
                    made.append(Path(f"{name}-masked.jpg"))
                ctx.close()
        if others:  # one look each, all on one sheet: enough to see where the idea ends
            ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1, storage_state=state)
            page, seen = ctx.new_page(), []
            for url in others:
                page.goto(url, wait_until="load", timeout=30000)
                page.wait_for_timeout(900)
                seen.append((urlsplit(url).path, [_frame(page)]))
            _strip(browser, seen, out / "others.jpg", 900, 1)
            made.append(out / "others.jpg")
            ctx.close()
        browser.close()
        # The same first screens in Safari's engine, for the critic to lay beside the others
        kit, opts, why = benchmark_core.engine_launch(p, "webkit") if engine != "webkit" else (None, {}, "same")
        if not why:
            try:
                safari = kit.launch(**opts)
                for url in urls:
                    slug = re.sub(r"[^a-z0-9]+", "-", urlsplit(url).path.lower()).strip("-") or "home"
                    w, h = VIEWPORTS["phone"]
                    ctx = safari.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, is_mobile=True, has_touch=True, storage_state=state)
                    page = ctx.new_page()
                    page.goto(url, wait_until="load", timeout=30000)
                    page.wait_for_timeout(2000)
                    made.append(out / f"{slug}-phone-safari.jpg")
                    page.screenshot(path=str(made[-1]), **JPG)
                    ctx.close()
                safari.close()
            except Exception as exc:  # the other pictures are still good
                made = [m for m in made if m.is_file()]
                print(f"[not made] *-safari.jpg: {str(exc).splitlines()[0][:160]}", file=sys.stderr)
        elif engine != "webkit":
            print(f"[not made] *-safari.jpg: {why}", file=sys.stderr)
    return made


DIFF_JS = r"""async ([a, b]) => { const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); const [x, y] = [await load(a), await load(b)];
  if (Math.abs(x.height - y.height) > x.height * .02 || x.width !== y.width) return 1; const w = 160, h = Math.max(1, Math.round(x.height * w / x.width)); const px = (i) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const p = px(x), q = px(y); let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 60) n++; return n / (p.length / 4); }"""


def tidy(out: Path) -> int:
    """A round's pictures are for its critics. Two rounds later nobody opens them; the verdicts stay."""
    import evidence

    m = re.fullmatch(r"round-(\d+)", out.name)
    gone = 0
    for d in out.parent.glob("round-*") if m else []:
        k = re.fullmatch(r"round-(\d+)(-check)?", d.name)
        if k and int(k.group(1)) <= int(m.group(1)) - 2:
            for f in d.iterdir():
                if f.is_file() and evidence.PICTURE.search(f.name):
                    f.unlink(missing_ok=True)
                    gone += 1
    return gone


def compare_with_last_round(out: Path) -> dict | None:
    """After the last critics only the code should have changed. Lay the new pictures over the ones they saw."""
    from playwright.sync_api import sync_playwright

    rounds = [int(m.group(1)) for d in out.parent.glob("round-*") if (m := re.fullmatch(r"round-(\d+)(-check)?", d.name)) and list(d.glob("*-first.png"))]
    if not rounds:
        return None
    n = max(rounds)
    seen = [out.parent / f"round-{n}-check", out.parent / f"round-{n}"]  # the newest pictures anyone judged
    met = 0
    changed, uri = [], lambda f: f"data:image/{'png' if f.suffix == '.png' else 'jpeg'};base64," + base64.b64encode(f.read_bytes()).decode()  # noqa: E731
    with sync_playwright() as p:
        kit, opts, _ = benchmark_core.engine_launch(p, "chrome")
        browser = kit.launch(**opts)
        page = browser.new_page()
        for f in sorted([*out.glob("*-first.png"), *out.glob("*-full.jpg")]):
            was = next((d / f.name for d in seen if (d / f.name).is_file()), None)
            if "-use" in f.name or was is None:
                continue
            met += 1
            share = page.evaluate(DIFF_JS, [uri(was), uri(f)]) 
            if share > 0.04:
                changed.append(f"{f.stem}: {share:.0%} of the picture")
        browser.close()
    got = {"round": n, "changed": changed if met else ["no picture of the same page to compare with"]}
    (out / "same.json").write_text(json.dumps(got, indent=1), encoding="utf-8")
    return got


def run_self_test() -> None:
    html = ("<!doctype html><meta name=viewport content='width=device-width'><style>@keyframes s{to{transform:translateX(200px)}}"
            "b{display:block;width:40px;height:40px;background:red;animation:s 2s linear infinite}</style><h1>Tide</h1><p>Row for now</p><b></b>")
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "index.html"
        src.write_text(html, encoding="utf-8")
        made = capture([src.as_uri()], Path(tmp) / "out", "chrome", ["click h1 | wait 50", "press End"])
        rd, one = Path(tmp) / "critique", next(m for m in made if m.name.endswith("desktop-first.png"))
        for d in ("round-2", "final"):
            (rd / d).mkdir(parents=True)
            (rd / d / one.name).write_bytes(one.read_bytes())
        assert compare_with_last_round(rd / "final") == {"round": 2, "changed": []}
        (rd / "final" / one.name).write_bytes(next(m for m in made if m.name.endswith("phone-first.png")).read_bytes())
        assert compare_with_last_round(rd / "final")["changed"]
        (rd / "round-2" / "verdict-a.md").write_text("x", encoding="utf-8")
        (rd / "round-4").mkdir()
        (rd / "round-3-check").mkdir()
        assert tidy(rd / "round-4") == 1 and (rd / "round-2" / "verdict-a.md").is_file()
        assert len([m for m in made if "safari" not in m.name]) == 15 and all(m.stat().st_size > 800 for m in made), made
    print("SELF-TEST PASSED: shots.py (first, masked, motion, full, use on desktop and phone).")


def main() -> int:
    ap = argparse.ArgumentParser(description="Screenshots and motion strips for an independent critic")
    ap.add_argument("url", nargs="?")
    ap.add_argument("--out", default="critique/round-1")
    ap.add_argument("--routes", default="")
    ap.add_argument("--engine", default="chrome")
    ap.add_argument("--use", action="append", default=[], help='Steps that use the first page, e.g. "type #name Ana | press Enter"; begin with an address for another one: "/admin | click text=Orders". Repeat it for another path (writes *-use-2.jpg)')
    ap.add_argument("--first", default="", help="Steps to get past a sign-in, done once at --door before any picture")
    ap.add_argument("--door", default="", help="Route where --first happens (default: the last of --routes)")
    ap.add_argument("--go-on", action="store_true", help="open another round although sd says stop; only after the user said so")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):  # Vietnamese names survive a Windows pipe
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if a.self_test:
        run_self_test()
        return 0
    if not a.url:
        ap.error("Give a URL (or --self-test)")
    import evidence

    out = Path(a.out).resolve()
    root = evidence.find_project(out)
    m = re.fullmatch(r"round-(\d+)", out.name)
    if root and m:
        why = "" if a.go_on else evidence.may_open(root, int(m.group(1)))
        if why:
            print(f"[stop] {why}\n       Only when the user has said to go on: --go-on", file=sys.stderr)
            return 3
        spent = evidence.minutes(root, start=True)
        if spent > 60:
            print(f"[time] {spent} minutes since the first critics were called. Show the user where it stands.", file=sys.stderr)
    urls = [urljoin(a.url, r.strip()) for r in a.routes.split(",") if r.strip()] or [a.url]
    for m in capture(urls, Path(a.out), a.engine, a.use, a.first, urljoin(a.url, a.door) if a.door else ""):
        print(m)
    n = tidy(Path(a.out))
    if n:
        print(f"Removed {n} pictures of rounds that are over (verdicts stay).")
    if Path(a.out).name == "final":
        got = compare_with_last_round(Path(a.out))
        if got:
            print(f"Compared with round {got['round']}: " + ("looks the same" if not got["changed"] else "DIFFERENT from what was judged, so a fresh session has to check that nothing on the list came back: " + "; ".join(got["changed"])))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
