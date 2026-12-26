#!/usr/bin/env python3
"""Has this page been made before? Compares the visual habits of a page with earlier projects.

  sd fingerprint check <url> [more urls]     compare with the registry (and with each other)
  sd fingerprint save <url> --name <project> remember an accepted project
  sd fingerprint list                        what earlier projects used
  sd fingerprint forget --name <project>

Six habits: title position, type, ground colour, accent colour, order of blocks on the first screen,
phone navigation. Three or more shared (of those both pages have) means "sibling" and exits 1.
The registry is ~/.super-designer/fingerprints.json; set SD_FINGERPRINTS to use another file."""

from __future__ import annotations

import argparse
import itertools
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import benchmark_core  # noqa: E402

SIBLING_AT = 3
PROBE_JS = r"""() => {
  const cs = getComputedStyle, W = innerWidth, H = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(), s = cs(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > .05; };
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return d[3] < 230 ? null : [d[0], d[1], d[2]]; };
  const fam = (e) => cs(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const texts = [...document.querySelectorAll('body *')].filter((e) => own(e) && vis(e) && !e.closest('svg,script,style'));
  const title = texts.filter((e) => e.getBoundingClientRect().top < H).sort((a, b) => parseFloat(cs(b).fontSize) - parseFloat(cs(a).fontSize))[0];
  const block = title && (title.closest('h1,h2') || title), tr = block && block.getBoundingClientRect();
  const use = {}; for (const e of texts) use[fam(e)] = (use[fam(e)] || 0) + e.textContent.trim().length;
  const total = Object.values(use).reduce((a, b) => a + b, 0) || 1;
  const fonts = Object.keys(use).filter((f) => use[f] / total > .03 || (title && f === fam(title))).sort();
  let ground = null; for (let q = document.elementFromPoint(6, H / 2); q && !ground; q = q.parentElement) ground = rgb(cs(q).backgroundColor);
  const paint = {}; for (const e of document.querySelectorAll('body *')) { if (!vis(e)) continue; const s = cs(e);
    for (const [c, w] of [[s.backgroundColor, 3], [own(e) ? s.color : '', 1]]) { const v = c && rgb(c); if (!v) continue;
      const mx = Math.max(...v), mn = Math.min(...v); if (mx - mn < 60 || (mx - mn) / (mx || 1) < .35) continue; const k = v.join(); paint[k] = (paint[k] || 0) + w; } }
  const top = Object.entries(paint).sort((a, b) => b[1] - a[1])[0];
  const order = []; if (tr) for (const e of document.querySelectorAll('body *')) { if (!vis(e) || e.closest('header,nav')) continue; const r = e.getBoundingClientRect(), s = cs(e);
    if (r.top > H || r.bottom < 0 || r.left > tr.right || r.right < tr.left) continue; let k = null;
    if (e === block) k = 'title'; else if (e.matches('button,a[href],[role=button]') && r.height > 24) k = 'action';
    else if (parseFloat(s.borderLeftWidth) >= 2 && r.height < 130 && r.height > 20) k = 'side-rule note';
    else if (own(e) && r.bottom <= tr.top + 4 && parseFloat(s.fontSize) < 15) k = 'small label'; else if (e.matches('dl,table')) k = 'facts';
    else if (own(e) && r.top >= tr.bottom - 4 && e.textContent.trim().length > 60) k = 'paragraph';
    if (k && !order.includes(k)) order.push(k); }
  let bar = 0; for (const e of document.querySelectorAll('nav,[role=tablist],div,footer')) { const r = e.getBoundingClientRect(); if (Math.abs(r.bottom - H) > 6 || r.height > 110 || r.width < W * .8 || !/fixed|sticky|absolute/.test(cs(e).position) && e.tagName !== 'NAV') continue;
    const n = [...e.querySelectorAll('a,button,[role=tab]')].filter(vis).length; if (n >= 3 && n <= 6) bar = Math.max(bar, n); }
  const wide = Math.max(0, ...[...document.querySelectorAll('main,section,article,header')].filter(vis).map((e) => e.getBoundingClientRect().width));
  return { title: tr && { left: Math.round(tr.left), width: Math.round(tr.width) }, fonts, ground, accent: top ? top[0].split(',').map(Number) : null, order, bar, wide };
}"""


def lab(rgb: list[int]) -> tuple[float, float, float]:
    r, g, b = (((v / 255 + 0.055) / 1.055) ** 2.4 if v / 255 > 0.04045 else v / 255 / 12.92 for v in rgb)
    x, y, z = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = [t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116 for t in (x, y, z)]
    return 116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])


def distance(a: list[int], b: list[int]) -> float:
    return sum((x - y) ** 2 for x, y in zip(lab(a), lab(b))) ** 0.5


def compare(a: dict, b: dict) -> list[str]:
    same: list[str] = []
    # Pages drawn as a phone frame in the middle of a desktop all share a title column; skip those.
    if a.get("title") and b.get("title") and min(a.get("wide", 0), b.get("wide", 0)) > 700:
        if abs(a["title"]["left"] - b["title"]["left"]) <= 16 and abs(a["title"]["width"] - b["title"]["width"]) <= 24:
            same.append("title position")
    if a.get("fonts") and a["fonts"] == b.get("fonts"):
        same.append("type")
    if a.get("ground") and b.get("ground") and distance(a["ground"], b["ground"]) < 3:
        same.append("ground colour")
    if a.get("accent") and b.get("accent") and distance(a["accent"], b["accent"]) < 8:
        same.append("accent colour")
    if len(a.get("order", [])) >= 4 and a["order"] == b.get("order"):
        same.append("block order")
    if a.get("bar") and a["bar"] == b.get("bar"):
        same.append(f"{a['bar']}-item bottom bar")
    return same


def measure(urls: dict[str, str]) -> dict[str, dict]:
    from playwright.sync_api import sync_playwright

    out: dict[str, dict] = {}
    with sync_playwright() as p:
        exe = benchmark_core.find_browser_executable("chrome")
        browser = p.chromium.launch(executable_path=exe, headless=True) if exe else p.chromium.launch(headless=True)
        for name, url in urls.items():
            got = {}
            for vp, w, h in (("desktop", 1440, 900), ("phone", 375, 812)):
                page = browser.new_page(viewport={"width": w, "height": h})
                page.goto(url, wait_until="load", timeout=30000)
                page.wait_for_timeout(1500)
                got[vp] = page.evaluate(PROBE_JS)
                page.close()
            out[name] = {**got["desktop"], "bar": got["phone"]["bar"]}
        browser.close()
    return out


def registry_path() -> Path:
    return Path(os.environ.get("SD_FINGERPRINTS", Path.home() / ".super-designer" / "fingerprints.json"))


def load() -> dict[str, dict]:
    p = registry_path()
    return json.loads(p.read_text(encoding="utf-8")) if p.is_file() else {}


def store(reg: dict[str, dict]) -> None:
    p = registry_path()
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(reg, ensure_ascii=False, indent=2), encoding="utf-8")


def show(name: str, f: dict) -> str:
    hexa = lambda c: "#" + "".join(f"{v:02X}" for v in c) if c else "-"  # noqa: E731
    t = f.get("title")
    return (f"{name}: title {t['left']}/{t['width']}px, " if t else f"{name}: ") + (
        f"type {', '.join(f['fonts'])}; ground {hexa(f['ground'])}; accent {hexa(f['accent'])}; "
        f"order {' > '.join(f['order']) or '-'}; bottom bar {f['bar'] or '-'}")


def run_self_test() -> None:
    a = {"title": {"left": 112, "width": 479}, "fonts": ["A", "B"], "ground": [247, 245, 240], "accent": [140, 61, 40], "order": ["small label", "title", "paragraph", "action"], "bar": 0, "wide": 1440}
    b = {**a, "title": {"left": 100, "width": 489}, "ground": [246, 244, 239], "accent": [140, 58, 35]}
    assert len(compare(a, b)) == 5, compare(a, b)
    c = {"title": {"left": 0, "width": 1440}, "fonts": ["C"], "ground": [20, 60, 120], "accent": [255, 210, 0], "order": ["title"], "bar": 0, "wide": 1440}
    assert compare(a, c) == []
    assert "title position" not in compare({**a, "wide": 420}, b)
    print("SELF-TEST PASSED: fingerprint.py (siblings found, strangers left alone, phone frames skipped).")


def main() -> int:
    ap = argparse.ArgumentParser(description="Compare a page with earlier projects")
    ap.add_argument("action", nargs="?", choices=["check", "save", "list", "forget"])
    ap.add_argument("urls", nargs="*")
    ap.add_argument("--name", default="")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        run_self_test()
        return 0
    reg = load()
    if a.action == "list":
        print("\n".join(show(n, f) for n, f in reg.items()) or f"No projects saved yet ({registry_path()}).")
        return 0
    if a.action == "forget":
        if reg.pop(a.name, None) is None:
            print(f"No project called '{a.name}'.", file=sys.stderr)
            return 2
        store(reg)
        return 0
    if not a.action or not a.urls:
        ap.error("Use: check <url...> | save <url> --name <project> | list | forget --name <project>")
    if a.action == "save":
        if not a.name or len(a.urls) != 1:
            ap.error("save needs one URL and --name")
        reg[a.name] = measure({a.name: a.urls[0]})[a.name]
        store(reg)
        print("Saved " + show(a.name, reg[a.name]))
        return 0
    new = measure({u: u for u in a.urls})
    for n, f in new.items():
        print(show(n, f))
    siblings = 0
    pairs = [(n, f, o, g) for n, f in new.items() for o, g in reg.items()] + [(n, f, o, g) for (n, f), (o, g) in itertools.combinations(new.items(), 2)]
    print()
    for n, f, o, g in pairs:
        same = compare(f, g)
        if len(same) >= SIBLING_AT:
            siblings += 1
            print(f"[SIBLING {len(same)}/6] {n} ~ {o}: {', '.join(same)}")
        elif len(same) == 2:
            print(f"[close 2/6] {n} ~ {o}: {', '.join(same)}")
    if not pairs:
        print("Nothing to compare with yet. Save accepted projects with: sd fingerprint save <url> --name <project>")
    elif not siblings:
        print("No siblings.")
    return 1 if siblings else 0


if __name__ == "__main__":
    raise SystemExit(main())
