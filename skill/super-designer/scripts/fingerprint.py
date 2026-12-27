#!/usr/bin/env python3
"""Has this page been made before? Compares the visual habits of a page with earlier projects.

  sd fingerprint claim --name <project> --type "A,B" --ground "#.." --accent "#.."
                                             before building: is this choice still free?
  sd fingerprint check <url> [more urls]     after building: compare with everything seen before
  sd fingerprint save <url> --name <project> remember an accepted project
  sd fingerprint list                        what earlier projects used
  sd fingerprint forget --name <project>

First of all it compares what the first screens are made of: how much picture, how many words, how small,
how much typewriter type, how many outlined boxes, how round, how bold the scale. Two pages made alike are
the same kind of page under any colour and font, and that alone exits 1. Screens people work in all day are
compared with each other (--workplace). Then seven habits: title position, first-screen layout, type, ground,
accent hue, order of blocks, phone navigation; three shared means "sibling". Sections that mostly open the
same way are a "template". [USUAL PAGE] compares with nobody in particular: it counts the moves that
generated pages everywhere have in common. [FADES] means the picture is gone after the first screen. check also writes critique/lineup.png: your last projects without colour.
Your last 24 projects count; they live in ~/.super-designer/fingerprints.json (or SD_FINGERPRINTS); the pages shipped
with this repo are always compared too."""

from __future__ import annotations

import argparse
import base64
import contextlib
import io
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

SIBLING_AT, RECENT = 3, 24
SAME_MAKE, SAME_WORKPLACE = 0.5, 0.25  # genre() below this looks like one kind of page to people
USUAL_AT = 4  # any of these alone is harmless; four together is the page nobody decided on
SHIPPED = HERE.parent / "references" / "seen-before.json"
PROBE_JS = r"""() => {
  const cs = getComputedStyle, W = innerWidth, H = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(), s = cs(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > .05; };
  // A word cut into one span per letter is still one word; a letter blown up with transform is as big as it looks
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) || (e.children.length > 1 && !e.closest('svg') && [...e.children].every((c) => !c.children.length && c.textContent.trim().length < 2) && e.textContent.trim().length > 1);
  const px = (e) => { const f = parseFloat(cs(e).fontSize), k = e.offsetWidth > 4 && !/rotate/.test(cs(e).rotate) ? e.getBoundingClientRect().width / e.offsetWidth : 1; return f * (k > 1.05 || k < .95 ? k : 1); };
  // Pictures that let the pointer through are still pictures
  const all = document.head.appendChild(document.createElement('style')); all.textContent = '*{pointer-events:auto!important}';
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return d[3] < 230 ? null : [d[0], d[1], d[2]]; };
  const fam = (e) => cs(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const texts = [...document.querySelectorAll('body *')].filter((e) => own(e) && vis(e) && !e.closest('svg,script,style'));
  const title = texts.filter((e) => e.getBoundingClientRect().top < H).sort((a, b) => px(b) - px(a))[0];
  const block = title && (title.closest('h1,h2') || title), tr = block && block.getBoundingClientRect();
  const use = {}; for (const e of texts) use[fam(e)] = (use[fam(e)] || 0) + e.textContent.trim().length;
  const total = Object.values(use).reduce((a, b) => a + b, 0) || 1;
  const fonts = Object.keys(use).filter((f) => use[f] / total > .03 || (title && f === fam(title))).sort();
  // The ground is what covers most of the first screen, whoever paints it: body, main, or a gradient on either
  const votes = {}; for (let r = 0; r < 9; r++) for (let c = 0; c < 14; c++) { let q = document.elementFromPoint((c + .5) * W / 14, (r + .5) * H / 9); if (!q || q.closest('img,video,canvas,picture,svg')) continue;
    for (; q; q = q.parentElement) { const s = cs(q), i = s.backgroundImage; if (/url\(/.test(i)) break; const g = rgb(s.backgroundColor) || (/gradient/.test(i) && (i.match(/(?:rgba?|oklch|oklab|lab|lch|color)\([^)]*\)/g) || []).map(rgb).find(Boolean)); if (g) { votes[g.join()] = (votes[g.join()] || 0) + 1; break; } } }
  const most = Object.entries(votes).sort((a, b) => b[1] - a[1])[0], ground = most ? most[0].split(',').map(Number) : null;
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
    for (const e of q) { const s = cs(e); if (e.closest('svg') || e.matches('img,video,canvas,picture') || /url\(/.test(s.backgroundImage)) { k = 'p'; break; } if (e.closest('button,input,select,textarea,a,[role=button],[role=tab]')) { k = 'a'; break; } if (own(e)) { k = px(e) >= 26 ? 'T' : 't'; break; } if (e === document.body || e === document.documentElement) break; if (parseFloat(s.borderTopWidth) && parseFloat(s.borderLeftWidth)) { k = 'b'; break; } }
    map.push(k); }
  // How every section opens: the first three things, and on which side they stand
  const bands = [...document.querySelectorAll('main > *, main section, body > section, [role=main] > *')].filter((e) => vis(e) && e.offsetHeight > 280 && e.offsetWidth > W * .6 && !e.matches('header,nav,footer') && !e.querySelector('section'));
  const opens = [...new Set(bands)].map((b) => { const top = b.getBoundingClientRect().top, o = []; for (const e of b.querySelectorAll('*')) { if (o.length > 2) break; if (!vis(e) || !own(e) || e.closest('button,a,label,svg')) continue; const r = e.getBoundingClientRect(); if (r.top - top > 420) continue; const f = px(e), n = e.closest('h1,h2,h3') || e;
      const k = n.matches('h1,h2') || f >= 26 ? 'big title' : f < 14.5 && e.textContent.trim().length < 70 ? 'small label' : 'paragraph'; const w = k + (r.left > W * .45 ? ' right' : ''); if (o[o.length - 1] !== w) o.push(w); } return o.join(' > '); }).filter((o) => o.split(' > ').length > 1);
  // What the first screen is made of, whatever its colours and font names are
  const ink = document.createElement('canvas').getContext('2d'), wide1 = {};
  const even = (e) => { const f = cs(e).fontFamily; if (!(f in wide1)) { ink.font = `400 40px ${f}`; wide1[f] = Math.abs(ink.measureText('iiii').width - ink.measureText('MMMM').width) < 1; } return wide1[f]; };
  let pic = 0; for (let r = 0; r < 15; r++) for (let c = 0; c < 24; c++) for (const e of document.elementsFromPoint((c + .5) * W / 24, (r + .5) * H / 15)) { const s = cs(e); if (own(e) && !e.closest('svg')) break;
    const g = e.closest('svg') || e, q = g.getBoundingClientRect(); if ((g.matches('img,video,canvas,svg') || /url\(/.test(s.backgroundImage)) && q.width * q.height > W * H * .04) { pic++; break; }
    if (e.matches('button,input,select,textarea') || (rgb(s.backgroundColor) && e !== document.body && e !== document.documentElement)) break; }
  const first = texts.filter((e) => { const r = e.getBoundingClientRect(); return r.top < H && r.bottom > 0 && r.left < W && r.right > 0; }), size = first.map(px).sort((a, b) => a - b);
  const says = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').split(/\s+/).filter(Boolean).length;
  const boxes = [...document.querySelectorAll('body *')].filter((e) => { const s = cs(e), r = e.getBoundingClientRect(); return !e.closest('svg') && vis(e) && r.top < H && r.bottom > 0 && ['Top', 'Right', 'Bottom', 'Left'].every((d) => parseFloat(s[`border${d}Width`]) && s[`border${d}Style`] !== 'none'); });
  const round = boxes.map((e) => parseFloat(cs(e).borderTopLeftRadius) || 0).sort((a, b) => a - b), chars = first.reduce((n, e) => n + e.textContent.trim().length, 0) || 1;
  const make = { pic: +(pic / 360).toFixed(2), words: first.reduce((n, e) => n + says(e), 0), small: +(size.filter((x) => x < 13.5).length / (size.length || 1)).toFixed(2), mono: +(first.filter(even).reduce((n, e) => n + e.textContent.trim().length, 0) / chars).toFixed(2), boxes: boxes.length, round: Math.min(24, round[round.length >> 1] || 0), scale: +((size[size.length - 1] || 16) / (size[size.length >> 1] || 16)).toFixed(1) };
  // What a page looks like when nobody decided: the moves generated landing pages have in common
  const usual = [], round1 = (e) => { const r = e.getBoundingClientRect(); return r.height > 24 && r.height < 76 && r.width > r.height * 1.35 && r.width < 420 && parseFloat(cs(e).borderTopLeftRadius) >= r.height / 2 - 2; };
  const here = [...document.querySelectorAll('body *')].filter((e) => { if (e.closest('svg') || !vis(e)) return false; const r = e.getBoundingClientRect(); return r.top < H && r.bottom > 0 && r.left < W && r.right > 0; });
  const filled = (e) => { const s = cs(e); return (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.backgroundImage !== 'none'; };
  if (tr) {
    const above = texts.filter((e) => { const r = e.getBoundingClientRect(); return e !== block && !block.contains(e) && r.bottom <= tr.top + 6 && r.bottom > tr.top - 90 && px(e) < 17 && e.textContent.trim().length < 48 && (Math.abs(r.left - tr.left) < 40 || Math.abs((r.left + r.right - tr.left - tr.right) / 2) < 30); });
    if (above.some((e) => !e.closest('header,nav'))) usual.push('a small label above the title');
    const all1 = block.textContent.trim().length, odd = [...block.querySelectorAll('*')].filter((e) => own(e) && vis(e) && e.textContent.trim().length < all1 * .75 && (cs(e).fontStyle === 'italic' || cs(e).color !== cs(block).color || cs(e).webkitBackgroundClip === 'text')); if (odd.length) usual.push('some words of the title in italics or another colour');
    if (cs(block).webkitBackgroundClip === 'text' && /gradient/.test(cs(block).backgroundImage)) usual.push('a title filled with a gradient');
    const acts = here.filter((e) => e.matches('a,button,[role=button]') && filled(e) && round1(e)); if (acts.length) usual.push('pill buttons');
    const mid = (r) => Math.abs((r.left + r.right) / 2 - W / 2) < W * .03; const under = texts.filter((e) => { const r = e.getBoundingClientRect(); return r.top >= tr.bottom - 6 && r.top < tr.bottom + 140 && mid(r) && !e.closest('a,button'); });
    if (mid(tr) && under.length && here.some((e) => e.matches('a,button') && filled(e) && mid(e.getBoundingClientRect()) && e.getBoundingClientRect().top > tr.bottom)) usual.push('title, one sentence and a button, all centred');
    if (tr.left < W * .3 && tr.right < W * .68 && here.some((e) => { const r = e.getBoundingClientRect(), s = cs(e); return r.left > W * .5 && r.width > 220 && r.width < W * .48 && r.height > 180 && r.height < H * .92 && parseFloat(s.borderTopLeftRadius) >= 14 && filled(e) && s.boxShadow !== 'none'; })) usual.push('a floating rounded card beside the title');
    if (/^(Inter|Inter Tight|Geist|Space Grotesk|Plus Jakarta Sans|DM Sans|Manrope|Outfit|Sora|Syne|Poppins|Montserrat|Bricolage Grotesque|Playfair Display|Cormorant( Garamond)?|Fraunces|DM Serif Display|Instrument Serif|Newsreader|Source Serif( 4| Pro)?|Libre Caslon.*|Be Vietnam Pro)( Variable)?$/i.test(fam(title))) usual.push(`title set in ${fam(title)}, one of the usual picks`);
  }
  const chips = here.filter((e) => round1(e) && e.getBoundingClientRect().height < 50 && e.textContent.trim().length < 34 && e.textContent.trim()), rows = {}; for (const e of chips) { const k = Math.round(e.getBoundingClientRect().top / 8); rows[k] = (rows[k] || 0) + 1; } if (Object.values(rows).some((n) => n >= 3)) usual.push('a row of pill-shaped chips');
  if ([...document.querySelectorAll('body, body *')].some((e) => { const s = cs(e), r = e.getBoundingClientRect(); return r.width * r.height > W * H * .12 && r.top < H && !e.closest('svg') && (/radial-gradient/.test(s.backgroundImage) || /blur\((\d{2,})/.test(s.filter)); }) || /radial-gradient/.test(cs(document.documentElement).backgroundImage)) usual.push('soft clouds of colour behind everything');
  if (ground && Math.min(...ground) > 224 && ground[0] - ground[2] > 5 && ground[0] >= ground[1]) usual.push('a cream ground');
  if ([...document.querySelectorAll('body *')].some((p) => { const k = [...p.children].filter(vis); if (k.length < 3 || k.length > 4) return false; const r = k.map((e) => e.getBoundingClientRect()); return r[0].width > 160 && r.every((q) => Math.abs(q.width - r[0].width) < 5 && Math.abs(q.top - r[0].top) < 5) && k.every((e) => { const g = e.querySelector('svg,img'); if (!g) return false; const q = g.getBoundingClientRect(); return q.width < 72 && q.width > 10 && q.top - e.getBoundingClientRect().top < 60 && e.querySelector('h2,h3,h4') && e.querySelector('p'); }); })) usual.push('equal cards, each with a small icon on top');
  if ([...document.querySelectorAll('body *')].some((p) => { const k = [...p.children].filter(vis); return k.length >= 3 && k.length <= 5 && k.every((e) => { const b = [...e.querySelectorAll('*'), e].filter((q) => own(q) && px(q) >= 26); return b.length === 1 && /^\W*\d[\d.,]*\s*\W?\w{0,4}\W?$/.test(b[0].textContent.trim()) && e.textContent.trim().length < 60; }); })) usual.push('a row of big numbers');
  all.remove();
  return { make, usual, map: map.join(''), opens, title: tr && { left: Math.round(tr.left), width: Math.round(tr.width) }, fonts, ground, accent: top ? top[0].split(',').map(Number) : null, order, bar, wide };
}"""


# How much of each further screen is picture: does the material last, or only greet?
DOWN_JS = r"""() => { const W = innerWidth, H = innerHeight, cs = getComputedStyle, st = document.head.appendChild(document.createElement('style')); st.textContent = '*{pointer-events:auto!important}'; let n = 0;
  const says = (e) => [...e.childNodes].some((q) => q.nodeType === 3 && q.textContent.trim().length > 1);
  for (let r = 0; r < 10; r++) for (let c = 0; c < 16; c++) for (const e of document.elementsFromPoint((c + .5) * W / 16, (r + .5) * H / 10)) { if (says(e) && !e.closest('svg')) break; const g = e.closest('svg') || e, q = g.getBoundingClientRect(); if ((g.matches('img,video,canvas,svg') || /url\(/.test(cs(e).backgroundImage)) && q.width * q.height > W * H * .03) { n++; break; } if (e === document.body) break; }
  st.remove(); return +(n / 160).toFixed(2); }"""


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


def genre(a: dict, b: dict) -> float:
    """How far apart two first screens are in what they are made of. Colour and font names play no part."""
    x, y = a.get("make"), b.get("make")
    if not x or not y:
        return 9.0

    def v(m: dict) -> list[float]:
        return [1.4 * m["pic"], 1.3 * math.log(1 + m["words"]) / math.log(400), 0.8 * m["small"], min(1.0, 1.6 * m["mono"]),
                1.2 * math.log(1 + min(m["boxes"], 80)) / math.log(81), 0.5 * m["round"] / 24, 0.35 * math.log2(max(1, m["scale"]))]

    return sum((p - q) ** 2 for p, q in zip(v(x), v(y))) ** 0.5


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


def measure(urls: dict[str, str], pictures: dict[str, bytes] | None = None) -> dict[str, dict]:
    from playwright.sync_api import sync_playwright

    out: dict[str, dict] = {}
    with sync_playwright() as p:
        kit, opts, _ = benchmark_core.engine_launch(p, "chrome")
        browser = kit.launch(**opts)
        for name, url in urls.items():
            got = {}
            for vp, w, h in (("desktop", 1440, 900), ("phone", 375, 812)):
                page = browser.new_page(viewport={"width": w, "height": h})
                page.goto(url, wait_until="load", timeout=30000)
                page.wait_for_timeout(1500)
                got[vp] = page.evaluate(PROBE_JS)
                if pictures is not None and vp == "desktop":
                    page.wait_for_timeout(1200)
                    pictures[name] = page.screenshot(type="jpeg", quality=62)
                if vp == "desktop":
                    tall = page.evaluate("document.documentElement.scrollHeight")
                    got["down"] = []
                    for n in range(min(10, max(1, round(tall / h)))):
                        page.evaluate("y => scrollTo({ top: y, behavior: 'instant' })", n * h)
                        page.wait_for_timeout(280)
                        got["down"].append(page.evaluate(DOWN_JS))
                page.close()
            out[name] = {**got["desktop"], "bar": got["phone"]["bar"], "down": got["down"]}
        browser.close()
    return out


def shelf() -> Path:
    return registry_path().parent / "lineup"


def lineup(new: dict[str, bytes], out: Path) -> Path | None:
    """Your last projects and this one, side by side with the colour taken away."""
    from playwright.sync_api import sync_playwright

    old = sorted(shelf().glob("*.jpg"), key=lambda p: p.stat().st_mtime)[-11:] if shelf().is_dir() else []
    row = {**{p.stem: p.read_bytes() for p in old if p.stem not in {slug(n) for n in new}}, **new}
    if len(row) < 2:
        return None
    img = lambda b: "data:image/jpeg;base64," + base64.b64encode(b).decode()  # noqa: E731
    cells = "".join(f"<div><img src='{img(b)}'><p>{chr(65 + i)}</p></div>" for i, b in enumerate(row.values()))
    doc = ("<style>body{margin:0;padding:14px;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:2000px;box-sizing:border-box}"
           "img{width:100%;display:block;filter:grayscale(1) contrast(1.08);outline:1px solid #999}p{margin:4px 0;font:600 20px sans-serif}</style>" + cells)
    out.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        exe = benchmark_core.find_browser_executable("chrome")
        browser = p.chromium.launch(executable_path=exe, headless=True) if exe else p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 2000, "height": 400})
        page.set_content(doc)
        page.wait_for_timeout(300)
        page.screenshot(path=str(out), full_page=True)
        browser.close()
    out.with_suffix(".txt").write_text("\n".join(f"{chr(65 + i)}  {n}" for i, n in enumerate(row)) + "\n", encoding="utf-8")
    return out


def slug(name: str) -> str:
    return re.sub(r"[^\w-]+", "-", name).strip("-")[:60] or "page"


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
        f"type {', '.join(f.get('fonts') or []) or '-'}; ground {hexa(f.get('ground'))}; accent {hexa(f.get('accent'))}; "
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
    office = {"make": {"pic": 0, "words": 440, "small": 0.8, "mono": 0.3, "boxes": 50, "round": 3, "scale": 3}}
    green = {"make": {"pic": 0, "words": 360, "small": 0.7, "mono": 0.3, "boxes": 60, "round": 4, "scale": 3.4}}
    scene = {"make": {"pic": 0.9, "words": 18, "small": 0.1, "mono": 0, "boxes": 0, "round": 0, "scale": 8}}
    assert genre(office, green) < SAME_MAKE < genre(office, scene), (genre(office, green), genre(office, scene))
    o = "small label > big title > paragraph right"
    assert repeats({"opens": [o, o, o, o, "big title > paragraph"]}).startswith("4 of 5") and not repeats({"opens": [o, "x > y", "z > y"]})
    said = io.StringIO()
    with contextlib.redirect_stdout(said):
        assert report({"x": {"usual": ["pill buttons", "a cream ground", "a small label above the title", "soft clouds"], "down": [0.9, 0.3, 0.0, 0.0]}}, {}) == 1
        assert report({"desk": {"usual": ["pill buttons", "a cream ground", "a small label above the title", "soft clouds"], "workplace": True, "down": [0.9, 0.8, 0.5, 0.6]}}, {}) == 0
    assert said.getvalue().count("[USUAL PAGE]") == 1 and said.getvalue().count("[FADES]") == 1, said.getvalue()
    print("SELF-TEST PASSED: fingerprint.py (siblings found under new colours and fonts, strangers left alone, generated-page habits and fading pictures noticed).")


def made(f: dict) -> str:
    m = f.get("make")
    return "" if not m else f"first screen: pictures {m['pic']:.0%}, {m['words']} words, {m['small']:.0%} of texts small, {m['mono']:.0%} typewriter type, {m['boxes']} outlined boxes, corners {m['round']}px, largest type {m['scale']}x the usual"


def hexrgb(t: str) -> list[int]:
    t = t.strip().lstrip("#")
    if not re.fullmatch(r"[0-9a-fA-F]{6}", t):
        raise SystemExit(f"[sd] '{t}' is not a colour like #1F3A2E")
    return [int(t[i:i + 2], 16) for i in (0, 2, 4)]


def report(new: dict[str, dict], known: dict[str, dict]) -> int:
    bad = 0
    pairs = [(n, f, o, g) for n, f in new.items() for o, g in known.items() if o != n] + [(n, f, o, g) for (n, f), (o, g) in itertools.combinations(new.items(), 2)]
    kin: dict[str, list] = {}
    for n, f, o, g in pairs:
        same = compare(f, g)
        if bool(f.get("workplace")) == bool(g.get("workplace")) and not f.get("claim"):
            d = genre(f, g)
            if d < (SAME_WORKPLACE if f.get("workplace") else SAME_MAKE):
                kin.setdefault(n, []).append((d, o))
        if f.get("lead") and g.get("claim") and f["lead"] == g.get("lead"):
            same += ["lead material: " + f["lead"], "at the same time"]
        # A claim is made before there is a page: two of its three choices are enough
        if len(same) >= (2 if f.get("claim") else SIBLING_AT):
            bad += 1
            print(f"[SIBLING] {n} ~ {o}: {', '.join(same)}")
        elif len(same) == 2:
            print(f"[close] {n} ~ {o}: {', '.join(same)}")
    for n, near in kin.items():
        near.sort()
        bad += 1
        print(f"[SAME KIND] {n} is made like {', '.join(f'{o} ({d:.2f})' for d, o in near[:3])}" + (f" and {len(near) - 3} more" if len(near) > 3 else "") + f"\n            {made(new[n])}\n            New colours and fonts will not change this. What the page is made of has to.")
    for n, f in new.items():
        u = f.get("usual") or []
        if len(u) >= USUAL_AT and not f.get("workplace"):
            bad += 1
            print(f"[USUAL PAGE] {n} looks like the page that comes out when nobody decides: {'; '.join(u)}.\n            Each is fine alone. Together they belong to no subject. Go back to what this page is made of.")
        elif len(u) == USUAL_AT - 1 and not f.get("workplace"):
            print(f"[close] {n} has {len(u)} habits of generated pages: {'; '.join(u)}")
        d = f.get("down") or []
        if len(d) >= 4 and d[0] >= 0.5 and sum(d[2:]) / len(d[2:]) < 0.12:
            print(f"[FADES] {n}: pictures screen by screen {' '.join(f'{x:.0%}' for x in d)}. The first screen shows it, the rest talks about it. If people come to choose something, show each one.")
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
    ap.add_argument("--lead", default="", help="claim: the one material the public side is made of, e.g. photographs")
    ap.add_argument("--workplace", action="store_true", help="check/save: a screen people work in all day; compared with other workplaces only")
    ap.add_argument("--out", default="", help="check: where to put the line-up picture (default critique/lineup.png, with --workplace critique/lineup-work.png)")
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
        mine = {"fonts": sorted(x.strip() for x in a.type.split(",")), "ground": hexrgb(a.ground), "accent": hexrgb(a.accent), "claim": True, "lead": " ".join(a.lead.lower().split()), "workplace": a.workplace}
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
        pics: dict[str, bytes] = {}
        got = {**measure({a.name: a.urls[0]}, pics)[a.name], "workplace": a.workplace}
        change(lambda reg: (reg.pop(a.name, None), reg.__setitem__(a.name, got)))
        shelf().mkdir(parents=True, exist_ok=True)
        (shelf() / f"{slug(a.name)}.jpg").write_bytes(pics[a.name])
        print("Saved " + show(a.name, got))
        return 0
    pics = {}
    new = measure({a.name or u: u for u in a.urls} if len(a.urls) == 1 else {u: u for u in a.urls}, pics)
    for n, f in new.items():
        f["workplace"] = a.workplace
        print(show(n, f) + "\n  " + made(f))
    sheet = lineup(pics, Path(a.out or ("critique/lineup-work.png" if a.workplace else "critique/lineup.png")))
    print(f"\nLine-up without colour: {sheet}. Could a stranger say which subject is which?\n" if sheet else "\nNo earlier project on this computer yet, so there is no line-up picture.\n")
    return 1 if report(new, everyone()) else 0


if __name__ == "__main__":
    raise SystemExit(main())
