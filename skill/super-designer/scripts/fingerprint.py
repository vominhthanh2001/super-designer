#!/usr/bin/env python3
"""Has this page been made before? Compares the visual habits of a page with earlier projects.

  sd fingerprint claim --name <project> --type "A,B" --ground "#.." --accent "#.."
                                             before building: is this choice still free?
  sd fingerprint check <url> [more urls]     after building: compare with everything seen before
  sd fingerprint save <url> --name <project> remember an accepted project
  sd fingerprint list                        what earlier projects used
  sd fingerprint forget --name <project>

Seven habits: title position, first-screen layout, type, ground colour, accent hue, order of blocks,
phone navigation. Close counts. Three shared means "sibling". A page whose sections mostly open the
same way is a "template" even if no other page looks like it. Both exit 1.
Your last 15 projects count; they live in ~/.super-designer/fingerprints.json (or SD_FINGERPRINTS); the pages shipped
with this repo are always compared too."""

from __future__ import annotations

import argparse
import itertools
import json
import math
import os
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import benchmark_core  # noqa: E402
import evidence  # noqa: E402

SIBLING_AT, RECENT = 3, 15
SHIPPED = HERE.parent / "references" / "seen-before.json"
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
  // The first screen as a coarse map: what kind of thing sits in each of 12 x 8 cells
  const map = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) { const q = document.elementsFromPoint((c + .5) * W / 12, (r + .5) * H / 8); let k = '.';
    for (const e of q) { const s = cs(e); if (e.closest('svg') || e.matches('img,video,canvas,picture') || /url\(/.test(s.backgroundImage)) { k = 'p'; break; } if (e.closest('button,input,select,textarea,a,[role=button],[role=tab]')) { k = 'a'; break; } if (own(e)) { k = parseFloat(s.fontSize) >= 26 ? 'T' : 't'; break; } if (e === document.body || e === document.documentElement) break; if (parseFloat(s.borderTopWidth) && parseFloat(s.borderLeftWidth)) { k = 'b'; break; } }
    map.push(k); }
  // How every section opens: the first three things, and on which side they stand
  const bands = [...document.querySelectorAll('main > *, main section, body > section, [role=main] > *')].filter((e) => vis(e) && e.offsetHeight > 280 && e.offsetWidth > W * .6 && !e.matches('header,nav,footer') && !e.querySelector('section'));
  const opens = [...new Set(bands)].map((b) => { const top = b.getBoundingClientRect().top, o = []; for (const e of b.querySelectorAll('*')) { if (o.length > 2) break; if (!vis(e) || !own(e) || e.closest('button,a,label,svg')) continue; const r = e.getBoundingClientRect(); if (r.top - top > 420) continue; const f = parseFloat(cs(e).fontSize), n = e.closest('h1,h2,h3') || e;
      const k = n.matches('h1,h2') || f >= 26 ? 'big title' : f < 14.5 && e.textContent.trim().length < 70 ? 'small label' : 'paragraph'; const w = k + (r.left > W * .45 ? ' right' : ''); if (o[o.length - 1] !== w) o.push(w); } return o.join(' > '); }).filter((o) => o.split(' > ').length > 1);
  return { map: map.join(''), opens, title: tr && { left: Math.round(tr.left), width: Math.round(tr.width) }, fonts, ground, accent: top ? top[0].split(',').map(Number) : null, order, bar, wide };
}"""


def lab(rgb: list[int]) -> tuple[float, float, float]:
    r, g, b = (((v / 255 + 0.055) / 1.055) ** 2.4 if v / 255 > 0.04045 else v / 255 / 12.92 for v in rgb)
    x, y, z = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = [t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116 for t in (x, y, z)]
    return 116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])


def distance(a: list[int], b: list[int]) -> float:
    return sum((x - y) ** 2 for x, y in zip(lab(a), lab(b))) ** 0.5


def hue(rgb: list[int]) -> tuple[float, float]:
    _, a, b = lab(rgb)
    return math.degrees(math.atan2(b, a)) % 360, math.hypot(a, b)


def same_ground(a: dict, b: dict) -> bool:
    return bool(a.get("ground") and b.get("ground") and distance(a["ground"], b["ground"]) < 8)


def same_accent(a: dict, b: dict) -> bool:
    if not a.get("accent") or not b.get("accent"):
        return False
    (h1, c1), (h2, c2) = hue(a["accent"]), hue(b["accent"])
    return c1 > 25 and c2 > 25 and min(abs(h1 - h2), 360 - abs(h1 - h2)) < 14


def same_type(a: dict, b: dict) -> bool:
    x, y = set(a.get("fonts") or []), set(b.get("fonts") or [])
    return bool(x and y) and len(x & y) >= max(1, min(len(x), len(y), 3) - 1) and (len(x & y) >= 2 or x == y)


def same_map(a: dict, b: dict) -> bool:
    x, y = a.get("map") or "", b.get("map") or ""
    if len(x) != 96 or len(y) != 96:
        return False
    used = [(p, q) for p, q in zip(x, y) if p != "." or q != "."]
    return len(used) >= 30 and sum(p == q for p, q in used) / len(used) >= 0.62


def compare(a: dict, b: dict) -> list[str]:
    """Close counts: a cream two shades away or the same pair of fonts plus one is still the same habit."""
    same: list[str] = []
    # Pages drawn as a phone frame in the middle of a desktop all share a title column; skip those.
    if a.get("title") and b.get("title") and min(a.get("wide", 0), b.get("wide", 0)) > 700:
        if abs(a["title"]["left"] - b["title"]["left"]) <= 16 and abs(a["title"]["width"] - b["title"]["width"]) <= 24:
            same.append("title position")
        if same_map(a, b):
            same.append("first-screen layout")
    if same_type(a, b):
        same.append("type (" + " + ".join(sorted(set(a["fonts"]) & set(b["fonts"]))) + ")")
    if same_ground(a, b):
        same.append("ground colour")
    if same_accent(a, b):
        same.append("accent hue")
    if len(a.get("order", [])) >= 3 and a["order"][:4] == (b.get("order") or [])[:4]:
        same.append("block order")
    if a.get("bar") and a["bar"] == b.get("bar"):
        same.append(f"{a['bar']}-item bottom bar")
    return same


def repeats(f: dict) -> str:
    """The same opening again and again inside one page is a template too."""
    opens = f.get("opens") or []
    if len(opens) < 3:
        return ""
    top, n = Counter(opens).most_common(1)[0]
    return f"{n} of {len(opens)} sections open the same way: {top}" if n >= 3 and n / len(opens) > 0.5 else ""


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


def everyone() -> dict[str, dict]:
    """Your own projects plus the pages that ship with this repo, so the first project has something to differ from."""
    own = load()
    recent = dict(list(own.items())[-RECENT:])  # after a hundred projects everything resembles something
    return {**(json.loads(SHIPPED.read_text(encoding="utf-8")) if SHIPPED.is_file() else {}), **recent}


def change(fn) -> None:
    """Several agents may save at the same moment."""
    p = registry_path()
    with evidence.locked(p):
        reg = load()
        fn(reg)
        p.write_text(json.dumps(reg, ensure_ascii=False, indent=2), encoding="utf-8")


def show(name: str, f: dict) -> str:
    hexa = lambda c: "#" + "".join(f"{v:02X}" for v in c) if c else "-"  # noqa: E731
    t = f.get("title")
    return (f"{name}: title {t['left']}/{t['width']}px, " if t else f"{name}: ") + (
        f"type {', '.join(f['fonts'])}; ground {hexa(f['ground'])}; accent {hexa(f['accent'])}; "
        f"order {' > '.join(f.get('order') or []) or '-'}; bottom bar {f.get('bar') or '-'}")


def run_self_test() -> None:
    a = {"title": {"left": 112, "width": 479}, "fonts": ["A", "B"], "ground": [247, 245, 240], "accent": [140, 61, 40], "order": ["small label", "title", "paragraph", "action"], "bar": 0, "wide": 1440, "map": "." * 40 + "T" * 56}
    b = {**a, "title": {"left": 100, "width": 489}, "ground": [246, 244, 239], "accent": [140, 58, 35]}
    assert len(compare(a, b)) == 6, compare(a, b)
    c = {"title": {"left": 0, "width": 1440}, "fonts": ["C"], "ground": [20, 60, 120], "accent": [255, 210, 0], "order": ["title"], "bar": 0, "wide": 1440, "map": "p" * 96}
    assert compare(a, c) == []
    assert "title position" not in compare({**a, "wide": 420}, b)
    # Same habit in a new coat: one more font, a cream two shades off, a red a little brighter
    d = {"title": {"left": 73, "width": 777}, "fonts": ["Barlow Condensed", "IBM Plex Mono", "IBM Plex Sans"], "ground": [239, 232, 218], "accent": [179, 38, 30], "order": ["small label", "title"], "bar": 0, "wide": 1440}
    e = {"title": {"left": 112, "width": 479}, "fonts": ["IBM Plex Mono", "IBM Plex Sans", "Newsreader"], "ground": [247, 245, 240], "accent": [140, 61, 40], "order": ["small label", "title", "paragraph"], "bar": 0, "wide": 1440}
    assert len(compare(d, e)) == 3, compare(d, e)
    o = "small label > big title > paragraph right"
    assert repeats({"opens": [o, o, o, o, "big title > paragraph"]}).startswith("4 of 5") and not repeats({"opens": [o, "x > y", "z > y"]})
    print("SELF-TEST PASSED: fingerprint.py (siblings and near siblings found, strangers left alone, repeated sections counted).")


def hexrgb(t: str) -> list[int]:
    t = t.strip().lstrip("#")
    if not re.fullmatch(r"[0-9a-fA-F]{6}", t):
        raise SystemExit(f"[sd] '{t}' is not a colour like #1F3A2E")
    return [int(t[i:i + 2], 16) for i in (0, 2, 4)]


def report(new: dict[str, dict], known: dict[str, dict]) -> int:
    bad = 0
    pairs = [(n, f, o, g) for n, f in new.items() for o, g in known.items() if o != n] + [(n, f, o, g) for (n, f), (o, g) in itertools.combinations(new.items(), 2)]
    for n, f, o, g in pairs:
        same = compare(f, g)
        # A claim is made before there is a page: two of its three choices are enough
        if len(same) >= (2 if f.get("claim") else SIBLING_AT):
            bad += 1
            print(f"[SIBLING] {n} ~ {o}: {', '.join(same)}")
        elif len(same) == 2:
            print(f"[close] {n} ~ {o}: {', '.join(same)}")
    for n, f in new.items():
        r = repeats(f)
        if r:
            bad += 1
            print(f"[TEMPLATE] {n}: {r}")
    print("\nChange what is shared for a reason that comes from the subject, not at random." if bad else "\nNo siblings, no repeated openings.")
    return bad


def main() -> int:
    ap = argparse.ArgumentParser(description="Compare a page with earlier projects, and with itself")
    ap.add_argument("action", nargs="?", choices=["claim", "check", "save", "list", "forget"])
    ap.add_argument("urls", nargs="*")
    ap.add_argument("--name", default="")
    ap.add_argument("--type", default="", help="claim: font families, comma separated")
    ap.add_argument("--ground", default="", help="claim: #RRGGBB")
    ap.add_argument("--accent", default="", help="claim: #RRGGBB")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):  # Vietnamese names survive a Windows pipe
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if a.self_test:
        run_self_test()
        return 0
    if a.action == "list":
        print("\n".join(show(n, f) for n, f in everyone().items()))
        return 0
    if a.action == "forget":
        if a.name not in load():
            print(f"No project called '{a.name}'.", file=sys.stderr)
            return 2
        change(lambda reg: reg.pop(a.name, None))
        return 0
    if a.action == "claim":
        if not (a.name and a.type and a.ground and a.accent):
            ap.error('Use: claim --name shop --type "Font A,Font B" --ground "#RRGGBB" --accent "#RRGGBB"')
        mine = {"fonts": sorted(x.strip() for x in a.type.split(",")), "ground": hexrgb(a.ground), "accent": hexrgb(a.accent), "claim": True}
        taken: list[int] = []

        def put(reg: dict) -> None:
            known = {**everyone(), **reg}
            known.pop(a.name, None)
            taken.append(report({a.name: mine}, known))
            if not taken[0]:
                reg[a.name] = mine

        change(put)
        print(f"Claimed by {a.name}." if not taken[0] else "Not claimed. Choose again from the subject.")
        return 1 if taken[0] else 0
    if not a.action or not a.urls:
        ap.error("Use: claim ... | check <url...> | save <url> --name <project> | list | forget --name <project>")
    if a.action == "save":
        if not a.name or len(a.urls) != 1:
            ap.error("save needs one URL and --name")
        got = measure({a.name: a.urls[0]})[a.name]
        change(lambda reg: reg.__setitem__(a.name, got))
        print("Saved " + show(a.name, got))
        return 0
    new = measure({a.name or u: u for u in a.urls} if len(a.urls) == 1 else {u: u for u in a.urls})
    for n, f in new.items():
        print(show(n, f))
    print()
    return 1 if report(new, everyone()) else 0


if __name__ == "__main__":
    raise SystemExit(main())
