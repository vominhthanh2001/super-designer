#!/usr/bin/env python3
"""Use the whole page the way a stranger would, and write down what it really does.

  sd probe <url> [--routes "/,/admin"] [--out critique/probe] [--max 40] [--homes chrome,safari,app] [--budget 240]
           [--first "type #user admin | press Enter | wait 500"]   steps to get past a sign-in

It does not look for a list of known mistakes. It finds everything that can be pressed by how it
behaves (listeners, cursor, role, framework props), including shapes inside drawings, presses each
one on a clean page on desktop and phone, and records what changed. From that it reports:
  FAIL  dead control, result nobody can see, script error, broken page, sideways overflow at any
        width, target too small for a thumb, text too small to read, label off its own scale, words that
        stick out of their box or lie on other words, a date called "today" that is not today
  LOOK  things only a person can judge: what was chosen before anyone touched the page, what the
        phone lost, controls that react without words
probe.md also has a table "pressed -> what the page answered". Read it next to the page's promises.

People do not only open pages in Chrome. After the full pass the same page is opened in two more homes:
  safari  WebKit, desktop and phone (needs `sd setup` once)
  app     a phone app that shows the page inside itself (WebView: links opened in Zalo or Facebook, or your own
          app). No new windows, no browser question boxes, no printing, no address bar and no back button.
Those two belong to the end: `sd final` asks for them, everyday runs open Chrome only. One window is opened per
screen size and used again; a run stops pressing after --budget seconds and names what it did not reach.

Only local and private addresses are pressed. For a site you own elsewhere add --mine."""

from __future__ import annotations

import argparse
import asyncio
import ipaddress
import json
import os
import re
import shutil
import sys
import tempfile
import time
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urljoin, urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import benchmark_core  # noqa: E402

DEVICES = json.loads((HERE.parent / "references" / "devices.json").read_text(encoding="utf-8"))  # what people hold today is data, not code
VIEWS = {"desktop": tuple(DEVICES["main_desktop"]), "phone": tuple(DEVICES["main_phone"])}
NARROW, WIDE = min(d["size"][0] for d in DEVICES["phones"]), DEVICES["wide"][0]
STEP = 40  # px between two stops while the window is drawn from wide to narrow
HOMES = ("chrome", "safari", "app")
FOCUS_STEPS = 14
OUTSIDE = re.compile(r"(?!https?:|javascript:|file:|blob:|data:)[a-z][a-z0-9+.-]*:", re.I)
AT_ONCE = min(3, os.cpu_count() or 2)  # pages looked at side by side
BUDGET_S = 240  # one run never keeps a computer busy for longer; what was not pressed is named
FILLED = 72  # % of a full screen that the content has to use
LATER_DAYS = 3  # a date typed in by hand is right only on the day it was typed
THUMB, READABLE = 44, 9.0  # what a finger can hit and an eye can read: limits of people, not of taste
LONG_NAME = "Nguyễn Thị Ánh Tuyết Đặng-Hoàng 0123456789 không có chỗ ngắt"
LONG_DATA = "Công ty Trách nhiệm hữu hạn Thương mại Dịch vụ Nguyễn Thị Ánh Tuyết nguyenthianhtuyet.congtythuongmai0123456789@gmail.com"  # many words, then one that has no place to break

INIT_JS = r"""(() => {
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, ...r) {
    if (/^(click|mousedown|mouseup|pointerdown|pointerup|touchstart|touchend)$/.test(t) && this instanceof Element) this.__sdTap = true;
    return add.call(this, t, ...r);
  };
  const w = (o, k, n) => { try { const f = o[k]; o[k] = function (...a) { window.__sdOut.push(n + (a[0] && typeof a[0] === 'string' ? ' ' + a[0].slice(0, 40) : '')); return f && n !== 'print' && n !== 'opens' ? f.apply(this, a) : null; }; } catch {} };
  window.__sdOut = []; w(window, 'print', 'print'); w(window, 'open', 'opens');
  try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__sdOut.push('copies text'); }, write: async () => { window.__sdOut.push('copies'); }, readText: async () => '' } }); } catch {}
  try { navigator.share = async () => { window.__sdOut.push('shares'); }; } catch {}
})()"""

# What a page loses inside an app window: the app has to provide these, and most do not
APP_JS = r"""(() => { const out = window.__sdOut = window.__sdOut || [];
  const set = (o, k, v) => { try { Object.defineProperty(o, k, { configurable: true, writable: true, value: v }); } catch {} };
  const no = (k, need, ret) => set(window, k, function () { out.push('needs ' + need); return ret; });
  no('open', 'a new window', null); no('alert', 'a browser message box', undefined); no('confirm', 'a browser question box', false); no('prompt', 'a browser question box', null); no('print', 'printing', undefined);
  set(navigator, 'share', undefined); set(navigator, 'canShare', undefined); set(window, 'Notification', undefined); set(window, 'PaymentRequest', undefined);
})()"""
EMPTY_STORE_JS = "(() => { for (const k of ['localStorage', 'sessionStorage']) try { Object.defineProperty(window, k, { configurable: true, get: () => null }); } catch {} })()"

LIB_JS = r"""(() => { if (window.__sd) return; const S = window.__sd = {};
  const cs = getComputedStyle, W = () => innerWidth, H = () => innerHeight;
  S.seen = (e) => { if (!e.isConnected || e.closest('[inert]')) return false; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const s = cs(p); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) return false;
      const c = s.clipPath; if (c && /inset\((50|100)%/.test(c)) return false; if (p !== e && /hidden|clip/.test(s.overflow)) { const q = p.getBoundingClientRect(); if (q.width < 2 || q.height < 2) return false; } } return true; };
  const words = (t) => t.replace(/\s+/g, ' ').trim();
  S.name = (e) => { const l = e.labels && e.labels[0]; return words(e.getAttribute('aria-label') || (l && l.textContent) || e.innerText || e.textContent || e.getAttribute('title') || e.getAttribute('placeholder') || (e.querySelector && (e.querySelector('img[alt]') || {}).alt) || (e.id && '#' + e.id) || `(unnamed ${e.tagName.toLowerCase()})`).slice(0, 60); };
  const react = (e) => { for (const k in e) if (k.startsWith('__reactProps$') || k.startsWith('__reactEventHandlers$')) { const p = e[k] || {}; return !!(p.onClick || p.onPointerDown || p.onMouseDown || p.onTouchStart || p.onPointerUp); } return false; };
  const NATIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=link],[role=option],[role=checkbox],[role=radio],[role=switch],[role=menuitem],[role=combobox]';
  S.tappable = () => { const out = []; for (const e of document.querySelectorAll('body *')) { if (e.closest('script,style,template') || e.disabled || e.getAttribute('aria-disabled') === 'true') continue;
      const nat = e.matches(NATIVE), s = cs(e), up = e.parentElement, hand = s.cursor === 'pointer' && !(up && cs(up).cursor === 'pointer');
      if (!(nat || e.__sdTap || e.onclick || react(e) || (hand && !e.matches('label,html,body')))) continue; if (s.pointerEvents === 'none' || !S.seen(e)) continue;
      const r = e.getBoundingClientRect(); if (!nat && (r.width * r.height > W() * H() * .35 || e.querySelector(NATIVE))) continue; out.push(e); }
    return out.filter((e) => !out.some((o) => o !== e && o.contains(e) && !e.matches(NATIVE))); };
  S.kind = (e) => e.matches('input,textarea') ? (e.type || 'text') : e.matches('select') ? 'select' : e.matches('a[href]') ? 'link' : 'press';
  S.sig = (e) => { const p = []; for (let q = e, i = 0; q && i < 4; q = q.parentElement, i++) p.push(q.tagName + '.' + [...(q.classList || [])].filter((c) => !/active|select|open|current|\bis-/.test(c)).slice(0, 3).join('.')); return p.join('<'); };
  // What a thumb can really hit: walk out from the centre until something else answers
  S.reach = (e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const lab = e.labels && e.labels[0];
    const mine = (px, py) => { const q = document.elementFromPoint(px, py); return !!q && (q === e || e.contains(q) || (lab && lab.contains(q)) || (q.closest('label') && q.closest('label').control === e)); };
    if (!mine(x, y)) return { w: Math.round(r.width), h: Math.round(r.height), covered: true }; const go = (dx, dy) => { let n = 0; while (n < 40 && mine(x + dx * (n + 1), y + dy * (n + 1))) n++; return n; };
    return { w: go(-1, 0) + go(1, 0) + 1, h: go(0, -1) + go(0, 1) + 1 }; };
  S.inline = (e) => { if (!e.matches('a')) return false; const p = e.parentElement; return !!p && cs(e).display.startsWith('inline') && words(p.textContent).length > words(e.textContent).length + 12; };
  S.scale = (e) => { const g = e.closest('svg'); if (g && e.getScreenCTM) { const m = e.getScreenCTM(); return m ? Math.hypot(m.a, m.b) : 1; } let k = 1; for (let q = e; q && q.offsetWidth; q = q.parentElement) { const t = cs(q).transform; if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); if (m.is2D) k *= Math.hypot(m.a, m.b); } } return k; };
  S.texts = () => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = words(n.textContent), e = n.parentElement; if (!t || !e || e.closest('script,style,noscript,template,option') || !S.seen(e)) continue;
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 1) continue; out.push({ t, e, r, n, px: parseFloat(cs(e).fontSize) * S.scale(e) }); } return out; };
  S.small = (min) => { const o = {}; for (const x of S.texts()) if (x.px < min - .05 && x.t.length) { const k = x.px.toFixed(1); (o[k] = o[k] || []).push(x.t.slice(0, 24)); } return o; };
  S.vocab = () => [...new Set([...S.texts().map((x) => x.t), ...[...document.querySelectorAll('[data-in-list]')].map((e) => words(e.textContent))].filter((t) => /\p{L}{2}/u.test(t) && t.length < 60))];
  S.chosen = () => { const o = []; for (const e of document.querySelectorAll('input:checked,[aria-pressed=true],[aria-checked=true]')) { const q = e.matches('input') && !S.seen(e) ? (e.labels && e.labels[0]) || e : e; if (S.seen(q)) o.push(S.name(e)); }
    for (const e of document.querySelectorAll('input,textarea')) if (S.seen(e) && !/checkbox|radio|range|hidden|submit|button/.test(e.type) && e.value) o.push(S.name(e) + ' = ' + e.value.slice(0, 24)); return [...new Set(o)].slice(0, 14); };
  // Numbers written beside a slider must stand where that value is
  S.scales = () => { const bad = []; for (const i of document.querySelectorAll('input[type=range]')) { if (!S.seen(i)) continue; const b = i.getBoundingClientRect(), lo = +(i.min || 0), hi = +(i.max || 100); if (hi <= lo || b.width < 60) continue;
      const near = S.texts().filter((x) => !i.contains(x.e) && x.r.top > b.top - 34 && x.r.top < b.bottom + 34 && x.r.left > b.left - 40 && x.r.right < b.right + 130 && x.t.length < 26 && /^\W*\d/.test(x.t));
      if (near.length < 3) continue; const cur = +i.value; const val = (t) => { const m = t.match(/\d[\d.,]*/)[0].replace(/[.,]$/, ''); return [m.replace(/\./g, '').replace(',', '.'), m.replace(/,/g, '')].map(Number).filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9); };
      const row = {}; for (const x of near) { const k = Math.round(x.r.top / 6); (row[k] = row[k] || []).push(x); } for (const xs of Object.values(row)) { if (xs.length < 3) continue;
        for (const x of xs) { const v = val(x.t); if (!v.length) continue; const at = (q) => b.left + (q - lo) / (hi - lo) * b.width; const best = v.map((q) => ({ q, d: q === lo ? x.r.left - at(q) : q === hi ? x.r.right - at(q) : (x.r.left + x.r.right) / 2 - at(q) })).sort((p, q) => Math.abs(p.d) - Math.abs(q.d))[0];
          if (Math.abs(best.d) > Math.max(10, b.width * .05)) { const stands = lo + ((best.q === lo ? x.r.left : best.q === hi ? x.r.right : (x.r.left + x.r.right) / 2) - b.left) / b.width * (hi - lo); bad.push(`"${x.t}" stands where ${Math.round(stands * 100) / 100} is (${S.name(i)})`); } } } } return bad; };
  // Words that leave the box they were put in (a card, a chip, a panel), seen by its paint or its rim
  const alpha = (c) => { const m = /^rgba?\(([^)]+)\)/.exec(c); if (!m) { const q = /\/\s*([\d.]+)(%?)\s*\)$/.exec(c || ''); return q ? q[1] / (q[2] ? 100 : 1) : c && c !== 'transparent' ? 1 : 0; } const p = m[1].split(/[ ,/]+/); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const painted = (e) => { const s = cs(e); return alpha(s.backgroundColor) > .06 || s.backgroundImage !== 'none' || (parseFloat(s.borderLeftWidth) && parseFloat(s.borderRightWidth) && alpha(s.borderLeftColor) > .06) || s.boxShadow !== 'none'; };
  S.spill = () => { const bad = {}; for (const x of S.texts()) { if (x.e.closest('svg')) continue; let r = x.r, free = false; for (let p = x.e, n = 0; p && p !== document.body && p !== document.documentElement && n < 9; p = p.parentElement, n++) { const s = cs(p), q = p.getBoundingClientRect();
        if (p !== x.e && /auto|scroll/.test(s.overflowX)) break; if (/hidden|clip/.test(s.overflowX) && (r.right > q.right + 2 || r.left < q.left - 2)) break; if (q.width < 24 || s.display === 'contents') continue; if (/matrix/.test(s.transform) && !/^matrix\(1, 0, 0, 1/.test(s.transform)) break;
        if (painted(p) && q.width < W() * .985) { const by = Math.round(Math.max(r.right - q.right, q.left - r.left)); if (by > 3 && !free && r.width < W() * 1.6 && r.left < W()) { bad[x.t.slice(0, 44)] = Math.max(bad[x.t.slice(0, 44)] || 0, by); break; } r = q; free = false; }
        if (/absolute|fixed/.test(s.position) || parseFloat(s.marginLeft) < 0 || parseFloat(s.marginRight) < 0) free = true; } } return bad; };
  // Words lying on other words, both readable at the same time
  const turned = (e) => { if (e.closest('svg') && e.getScreenCTM) { const m = e.getScreenCTM(); return !!m && Math.abs(m.b) > .02; } for (let q = e; q && q !== document.body; q = q.parentElement) { const t = cs(q).transform; if (t !== 'none') { const m = new DOMMatrixReadOnly(t); if (Math.abs(m.b) > .02) return true; } } return false; };
  const stuck = (e) => { for (let q = e; q && q !== document.body; q = q.parentElement) if (/fixed|sticky/.test(cs(q).position)) return true; return false; };
  const rolls = (e) => { for (let q = e; q && q !== document.body; q = q.parentElement) if (/auto|scroll/.test(cs(q).overflowY) && q.scrollHeight > q.clientHeight + 4) return q; return null; };
  S.piled = () => { const out = new Set(), still = document.documentElement.scrollHeight <= H() + 4; let xs = S.texts().filter((x) => /[\p{L}\d]/u.test(x.t)).flatMap((x) => { const g = document.createRange(); g.selectNodeContents(x.n); const l = [...g.getClientRects()].filter((r) => r.width > 3 && r.height > 3); return l.length > 1 ? l.slice(0, 12).map((r) => ({ ...x, r })) : [x]; }).filter((x) => x.r.top < H() && x.r.bottom > 0 && x.r.left < W() && x.r.right > 0); if (xs.length > 700) xs = xs.slice(0, 700);
    const cut = (x) => { const o = { top: x.r.top + x.r.height * .24, bot: x.r.bottom - x.r.height * .24, l: x.r.left, rr: x.r.right }; for (let q = x.e; q && q !== document.body; q = q.parentElement) { const s = cs(q); if (/visible/.test(s.overflowX + s.overflowY)) continue; const c = q.getBoundingClientRect(); o.l = Math.max(o.l, c.left); o.rr = Math.min(o.rr, c.right); o.top = Math.max(o.top, c.top); o.bot = Math.min(o.bot, c.bottom); } return o; };
    xs = xs.map((x) => ({ ...x, ...cut(x) })).filter((x) => x.rr - x.l > 4 && x.bot - x.top > 2).sort((a, b) => a.top - b.top); const st = document.head.appendChild(document.createElement('style')); st.textContent = '*{pointer-events:auto!important}';
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length && xs[j].top < xs[i].bot; j++) { const a = xs[i], b = xs[j], w = Math.min(a.rr, b.rr) - Math.max(a.l, b.l), h = Math.min(a.bot, b.bot) - Math.max(a.top, b.top); if (w < 5 || h < 3 || a.t === b.t || a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      if (Math.max(a.px, b.px) / Math.min(a.px, b.px) > 3) continue; if (w * h < .16 * Math.min((a.rr - a.l) * (a.bot - a.top), (b.rr - b.l) * (b.bot - b.top))) continue; const bl = (e) => e.closest('p,h1,h2,h3,h4,h5,h6,button,label,td,text'); if (bl(a.e) && bl(a.e) === bl(b.e)) continue; if ((!still && stuck(a.e) !== stuck(b.e)) || rolls(a.e) !== rolls(b.e)) continue; if (turned(a.e) || turned(b.e)) continue;
      const list = document.elementsFromPoint(Math.max(a.l, b.l) + w / 2, Math.max(a.top, b.top) + h / 2); let sa = false, sb = false, hid = false; for (const e of list) { if (e === a.e || a.e.contains(e)) sa = true; if (e === b.e || b.e.contains(e)) sb = true; if (sa && sb) break; const s = cs(e); if (e !== document.body && e !== document.documentElement && (alpha(s.backgroundColor) * +s.opacity > .8 || e.matches('img,video,canvas')) && ((!sa && !e.contains(a.e)) || (!sb && !e.contains(b.e)))) { hid = true; break; } }
      if (!hid) out.add(`"${a.t.slice(0, 30)}" and "${b.t.slice(0, 30)}"`); } st.remove(); return [...out].slice(0, 8); };
  // Things side by side that no longer have room: what is inside one of them reaches over its neighbour
  S.squeezed = () => { const own = new Map(), put = (e, r) => { let l = Math.max(r.left, 0), rr = r.right; const up = []; for (let q = e; q && q !== document.body; q = q.parentElement) { const s = cs(q); if (q !== e || !/visible/.test(s.overflowX)) if (!/visible/.test(s.overflowX)) { const c = q.getBoundingClientRect(); l = Math.max(l, c.left); rr = Math.min(rr, c.right); } if (rr - l < 3) return; up.push(q); if (/absolute|fixed/.test(s.position)) break; }
      for (const q of up) { const o = own.get(q); if (!o) own.set(q, { l, r: rr, t: r.top, b: r.bottom }); else { o.l = Math.min(o.l, l); o.r = Math.max(o.r, rr); o.t = Math.min(o.t, r.top); o.b = Math.max(o.b, r.bottom); } } };
    for (const x of S.texts()) if (!x.e.closest('svg') && !turned(x.e)) put(x.e, x.r); for (const e of document.querySelectorAll('button,a,input,select,img')) if ((e.matches('input,select,img') || painted(e)) && S.seen(e)) put(e, e.getBoundingClientRect());
    const out = new Set(), done = new Set(); for (const e of own.keys()) { const p = e.parentElement; if (!p || done.has(p)) continue; done.add(p); const s = cs(p); if (!/flex|grid/.test(s.display) || p.closest('.kit-pop')) continue; const k = [...p.children].filter((c) => own.has(c) && !/absolute|fixed/.test(cs(c).position) && !(parseFloat(cs(c).marginLeft) < 0 || parseFloat(cs(c).marginRight) < 0)).slice(0, 40);
      for (let i = 0; i < k.length; i++) for (let j = 0; j < k.length; j++) { if (i === j) continue; const a = own.get(k[i]), b = own.get(k[j]), A = k[i].getBoundingClientRect(), B = k[j].getBoundingClientRect(); if (A.left >= B.left || A.right > B.left + 2 || Math.min(a.b, b.b) - Math.max(a.t, b.t) < 3) continue; const by = Math.round(a.r - b.l); if (by > 1) out.add(`"${S.name(k[i]).slice(0, 28)}" and "${S.name(k[j]).slice(0, 28)}" by ${by}px`); } } return [...out].slice(0, 5); };
  // Words that stand at the very edge of the window although the rest of the page keeps a distance
  S.edge = () => { const l = S.texts().filter((x) => { if (x.r.width < 30 || x.e.closest('svg') || turned(x.e)) return false; for (let q = x.e; q && q !== document.body; q = q.parentElement) { const s = cs(q); if (/fixed/.test(s.position) || (!/visible/.test(s.overflowX) && q.scrollWidth > q.clientWidth + 2) || s.animationName !== 'none') return false; } return true; });
    const kept = l.filter((x) => x.r.left >= 10).length; if (l.length < 4 || kept < l.length * .5) return []; const w = document.documentElement.clientWidth; return [...new Set(l.filter((x) => (x.r.left > -2 && x.r.left < 6) || (x.r.right > w - 4 && x.r.right < w + 2)).map((x) => x.t.slice(0, 40)))].slice(0, 5); };
  // On a page that does not scroll (a map, a board) nobody can move a label out from under a panel
  S.under = () => { if (document.documentElement.scrollHeight > H() + 4) return []; const out = new Set(), st = document.head.appendChild(document.createElement('style')); st.textContent = '*{pointer-events:auto!important}';
    for (const x of S.texts()) { const { r, e } = x; if (!/\p{L}{2}|\d/u.test(x.t) || r.top < 0 || r.left < 0 || r.right > W() || r.bottom > H() || r.width < 14 || rolls(e)) continue; const g = e.closest('svg'); let n = 0, by = null;
      for (const f of [.12, .5, .88]) { for (const q of document.elementsFromPoint(r.left + r.width * f, r.top + r.height / 2)) { if (q === e || q.contains(e) || e.contains(q) || (g && g.contains(q))) break; const s = cs(q), b = q.getBoundingClientRect(); if (b.width * b.height > W() * H() * .55 || q.closest('dialog,[aria-modal=true]')) break; if (alpha(s.backgroundColor) * +s.opacity > .25 || q.matches('img,video,canvas')) { n++; by = q; break; } } }
      if (n >= 2) out.add(`"${x.t.slice(0, 30)}" under "${S.name(by).slice(0, 26)}"`); } st.remove(); return [...out].slice(0, 8); };
  // "Today" has to be today, also on the day after tomorrow
  S.today = () => { const now = new Date(), D = now.getDate(), M = now.getMonth() + 1, Y = now.getFullYear(), bad = []; const EN = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
    for (const line of document.body.innerText.split('\n')) { const t = line.trim(); if (t.length > 150 || !/hôm nay|\btoday\b|今天|今日/i.test(t)) continue; const f = []; let m; const at = (re, fn) => { while ((m = re.exec(t))) f.push(fn(m)); };
      at(/(\d{4})-(\d{1,2})-(\d{1,2})/g, (q) => [+q[3], +q[2], +q[1]]); at(/(?<![\d/.])(\d{1,2})[/.](\d{1,2})[/.](\d{4})(?!\d)/g, (q) => [+q[1], +q[2], +q[3]]); at(/(\d{1,2}) tháng (\d{1,2})/gi, (q) => [+q[1], +q[2], Y]); at(/(\d{1,2})月(\d{1,2})日/g, (q) => [+q[2], +q[1], Y]);
      at(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})\b/gi, (q) => [+q[2], EN.indexOf(q[1].toLowerCase()) + 1, Y]); if (/thứ (hai|ba|tư|năm|sáu|bảy)|chủ nhật|\b(t[2-7]|cn)\b|\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/i.test(t)) at(/(?<![\d/.])(\d{1,2})\/(\d{1,2})(?![\d/])/g, (q) => [+q[1], +q[2], Y]);
      if (f.length && !f.some(([d, mo, y]) => y === Y && ((d === D && mo === M) || (d === M && mo === D)))) bad.push(t.slice(0, 90)); } return [...new Set(bad)].slice(0, 4); };
  S.asks = () => { const o = new Set(); for (const e of document.querySelectorAll('a[href],input[type=file],input[capture]')) { if (!S.seen(e) && e.type !== 'file') continue; if (e.type === 'file') o.add('choosing a file'); else { const h = e.getAttribute('href'); if (/^(tel|sms|mailto|zalo|viber|geo|intent):/i.test(h)) o.add(h.split(':')[0] + ': links'); if (e.hasAttribute('download') || /^blob:/.test(h)) o.add('downloads'); if (e.target === '_blank') o.add('links that open a new window'); } } return [...o]; };
  S.leads = () => [...document.querySelectorAll('a[href]')].some((a) => S.seen(a) && a.origin === location.origin && a.pathname + a.search + (/^#\//.test(a.hash) ? a.hash : '') !== location.pathname + location.search + (/^#\//.test(location.hash) ? location.hash : ''));
  S.mute = () => [...document.images].filter((i) => S.seen(i) && !i.hasAttribute('alt') && !i.closest('[aria-hidden=true]')).map((i) => decodeURIComponent((i.currentSrc || i.src).split('/').pop()).slice(-40));
  S.jumps = () => new Promise((ok) => { let s = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) s += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch {} setTimeout(() => ok(s), 80); });
  S.focused = () => { const e = document.activeElement; if (!e || e === document.body || !S.seen(e) || +getComputedStyle(e).opacity < .1 || e.getBoundingClientRect().width < 4) return null; const all = [e, e.parentElement, e.nextElementSibling].filter(Boolean);
    const look = () => all.map((x) => { const c = getComputedStyle(x); return [c.outlineStyle === 'none' ? '' : c.outlineWidth + c.outlineColor, c.boxShadow, c.backgroundColor, c.borderColor, c.borderWidth, c.color, c.textDecorationLine].join(); }).join('|');
    const still = document.head.appendChild(document.createElement('style')); still.textContent = '*{transition:none!important}'; const on = look(); e.blur(); const off = look(); still.remove(); e.focus(); return { name: S.name(e), shows: on !== off }; };
  S.over = () => { const d = document.documentElement; return Math.max(0, d.scrollWidth - d.clientWidth); };
  // ---- Order: rows of buttons, dots, what is cut off, what the browser drew by itself, parts that do not match
  const label = (e) => S.name(e).slice(0, 30), btn = (e) => e.matches('button,[role=button],input[type=submit],a') && !S.inline(e) && painted(e) || e.matches('button,[role=button]');
  const rowsOf = (l) => { const o = []; for (const e of l) { const r = e.getBoundingClientRect(), m = r.top + r.height / 2, q = o.find((x) => Math.abs(x.m - m) < Math.max(6, r.height * .4)); q ? q.l.push(e) : o.push({ m, l: [e] }); } return o; };
  S.fallen = () => { const out = new Set(); for (const p of document.querySelectorAll('body *')) { if (p.closest('.kit-pop,[role=listbox],[role=menu],[role=grid],[data-many]')) continue; const l = [...p.children].filter((e) => btn(e) && S.seen(e)); if (l.length < 3 || !/flex|block|inline/.test(cs(p).display) || cs(p).flexDirection === 'column') continue;
      const rows = rowsOf(l); if (rows.length > 1 && rows.some((r) => r.l.length > 1) && l[1].getBoundingClientRect().left > l[0].getBoundingClientRect().left + 8) out.add(`${l.length} buttons on ${rows.length} lines: ` + l.slice(0, 4).map(label).join(', ')); } return [...out].slice(0, 6); };
  S.broken = () => { const out = new Set(); for (const e of document.querySelectorAll('button,[role=button],[role=tab],input[type=submit]')) { if (!S.seen(e) || e.closest('.kit-pop,[role=menu],[role=listbox]') || e.children.length > 2) continue; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (words(n.textContent).length < 3) continue; const g = document.createRange(); g.selectNodeContents(n); const ys = new Set([...g.getClientRects()].filter((r) => r.width > 2).map((r) => Math.round(r.top / 4))); if (ys.size > 1 && !e.textContent.includes('\n\n') && words(e.textContent).length < 40) out.add(label(e)); } } return [...out].slice(0, 8); };
  S.torn = () => { const out = new Set(); for (const e of document.querySelectorAll('td,th,td *,[data-whole]')) { const t = words(e.textContent); if (e.children.length || !t || t.length > (e.closest('[data-whole]') ? 60 : /\d/.test(t) ? 18 : 12) || !/\s/.test(t) || !S.seen(e) || e.closest('.kit-pop')) continue; const g = document.createRange(); g.selectNodeContents(e); if (new Set([...g.getClientRects()].filter((r) => r.width > 2).map((r) => Math.round(r.top / 4))).size > 1) out.add(t.slice(0, 30)); }
    for (const x of S.texts()) for (const m of x.n.data.matchAll(/(?:\+84|0)\d{2,3}[ .]\d{3}[ .]\d{3,4}|\d[\d.,]*\s?(?:₫|đ|VND)(?![\p{L}])/gu)) { const g = document.createRange(); g.setStart(x.n, m.index); g.setEnd(x.n, m.index + m[0].length); if (new Set([...g.getClientRects()].filter((r) => r.width > 2).map((r) => Math.round(r.top / 4))).size > 1) out.add(m[0]); }
    return [...out].slice(0, 6); };
  S.dots = () => { const out = new Set(); for (const x of S.texts()) { const e = x.e; let c = null; for (let q = e, n = 0; q && n < 4; q = q.parentElement, n++) { const s = cs(q); if (/hidden|clip/.test(s.overflowX) && (q.scrollWidth > q.clientWidth + 2 || (s.webkitLineClamp !== 'none' && q.scrollHeight > q.clientHeight + 3)) && q.clientWidth > 8 && x.r.right > q.getBoundingClientRect().right - 1 - (s.webkitLineClamp !== 'none' ? 1e4 : 0)) { c = q; break; } if (/auto|scroll/.test(s.overflowX)) break; } if (!c || (c.children.length > 6 && c.clientWidth > W() * .8)) continue;
      const s = cs(c), dotted = (s.textOverflow === 'ellipsis' && !/flex|grid/.test(s.display)) || s.webkitLineClamp !== 'none'; const whole = window.kit && kit.tools && c.closest('[data-cut]') || c.closest('[title],[aria-describedby],[data-tooltip],[data-full]'); if (!dotted) out.add('cut|' + x.t.slice(0, 40)); else if (!whole) out.add('dots|' + x.t.slice(0, 40)); } return [...out].slice(0, 12); };
  S.native = () => { const o = {}; const add = (k) => { o[k] = (o[k] || 0) + 1; }; for (const e of document.querySelectorAll('input,select')) { if (!S.seen(e) || e.dataset.system !== undefined) continue; const a = cs(e).appearance || cs(e).webkitAppearance; if (a === 'none' || +cs(e).opacity < .1) continue; if (/^(checkbox|radio|range)$/.test(e.type)) add(e.type); else if (e.matches('select')) add('drop-down list'); }
    if (cs(document.documentElement).scrollbarColor === 'auto') { let own = false; for (const t of document.styleSheets) try { own = own || [...t.cssRules].some((r) => /::-webkit-scrollbar/.test(r.cssText)); } catch {} if (!own && (document.documentElement.scrollHeight > H() + 4 || [...document.querySelectorAll('body *')].slice(0, 1500).some((e) => /auto|scroll/.test(cs(e).overflowY) && e.scrollHeight > e.clientHeight + 4))) add('scrollbar'); } return Object.entries(o).map(([k, n]) => n > 1 ? `${k} x${n}` : k); };
  S.uneven = () => { const out = new Set(); for (const p of document.querySelectorAll('body *')) { if (p.children.length < 2 || p.closest('svg,.kit-pop,tr')) continue; const l = [...p.children].filter((e) => S.seen(e) && !/absolute|fixed/.test(cs(e).position)); if (l.length < 2) continue;
      const ctl = l.filter((e) => e.matches('button,select,input:not([type=checkbox],[type=radio],[type=range])') || (e.matches('a') && painted(e))); for (const r of rowsOf(ctl)) { if (r.l.length < 2) continue; const b = r.l.map((e) => e.getBoundingClientRect()), h = b.map((x) => x.height), t = b.map((x) => x.top + x.height / 2); if (Math.max(...h) - Math.min(...h) > 2 || Math.max(...t) - Math.min(...t) > 2) out.add(`controls in one row, ${h.map(Math.round).join('/')}px high: ` + r.l.slice(0, 4).map(label).join(', ')); }
      const kin = l.filter((e) => e.tagName === l[0].tagName && e.className === l[0].className && painted(e) && e.getBoundingClientRect().height > 60); if (kin.length < 3) continue; const by = {}; for (const e of kin) { const r = e.getBoundingClientRect(); (by[Math.round(r.top / 4)] = by[Math.round(r.top / 4)] || []).push(r); } for (const r of Object.values(by)) if (r.length > 1) { const h = r.map((x) => x.height), w = r.map((x) => x.width); if (Math.max(...h) - Math.min(...h) > 3) out.add(`boxes side by side with different heights (${h.map(Math.round).join('/')}px): ${label(kin[0])}`); else if (Math.max(...w) - Math.min(...w) > 3 && cs(p).display === 'grid') out.add(`boxes side by side with different widths (${w.map(Math.round).join('/')}px): ${label(kin[0])}`); } } return [...out].slice(0, 6); };
  // Real life brings longer words than the samples: put them in, look, take them out again
  S.long = (text) => { const was = { over: S.over(), spill: new Set(Object.keys(S.spill())), piled: new Set(S.piled()) }, done = [], per = {}; const leaf = (e) => !e.children.length && words(e.textContent).length > 1 && /\p{L}/u.test(e.textContent) && !(/\d/.test(e.textContent) && words(e.textContent).length < 16) && !(e.closest('a') && painted(e.closest('a'))) && !e.closest('button,a[role=button],nav,th,label,svg,.kit-pop,[data-whole],[data-tools],[role=status]');
    for (const e of document.querySelectorAll('td,td *,[data-key] *,li *,article *,li,dd')) { if (done.length > 60 || !leaf(e) || !S.seen(e) || e.closest('nav,footer')) continue; const k = S.sig(e); if ((per[k] = (per[k] || 0) + 1) > 1) continue; done.push([e.firstChild, e.firstChild.data]); }
    const bad = new Set(); for (const [n, old] of done) { const say = words(old).slice(0, 26); n.data = text; const c = n.parentElement; const o = S.over(); if (o > was.over + 2) bad.add(`"${say}" longer: the page gets ${o}px too wide`); else { const r = document.createRange(); r.selectNodeContents(c); for (const [t, by] of Object.entries(S.spill())) if (text.startsWith(t.slice(0, 20))) bad.add(`"${say}" longer: sticks out of its box by ${by}px`); } n.data = old; } return { tried: done.length, bad: [...bad].slice(0, 8) }; };
  // A full screen: how much of its width does the content use? Header and footer do not count, nor what runs edge to edge
  S.strip = () => { const m = document.querySelector('main') || document.body, w = document.documentElement.clientWidth; if (document.querySelector('[data-frame=narrow]') && !document.querySelector('main [data-frame]:not([data-frame=narrow])')) return null; let l = 1e5, r = 0, n = 0; const put = (b) => { if (b.width < 8 || b.width > w * .97 || b.right < 0 || b.left > w) return; l = Math.min(l, b.left); r = Math.max(r, b.right); n++; };
    for (const x of S.texts()) if (m.contains(x.e) && !x.e.closest('header,footer,dialog')) put(x.r); for (const e of m.querySelectorAll('img,input,select,button,table,article')) if (S.seen(e) && !e.closest('footer,dialog')) put(e.getBoundingClientRect()); return n > 12 ? Math.round((r - l) / w * 100) : null; };
  // Buttons of a table row that its own box hides at the side
  S.hidden = () => { const o = new Set(); for (const t of document.querySelectorAll('table')) { let p = t.parentElement; while (p && p !== document.body && !/auto|scroll|hidden|clip/.test(cs(p).overflowX)) p = p.parentElement; if (!p || p === document.body || !t.offsetWidth) continue; const q = p.getBoundingClientRect(); for (const b of t.querySelectorAll('tbody button, tbody a')) { if (b.closest('[data-in-list]') || !b.offsetWidth || cs(b).visibility === 'hidden') continue; const r = b.getBoundingClientRect(); if (r.right > q.right + 1.5) { o.add(S.name(b).slice(0, 24)); if (o.size > 3) return [...o]; } } } return [...o]; };
  // In an open dialog the words keep a distance to its rim
  S.tight = () => { const out = new Set(); for (const d of document.querySelectorAll('dialog[open],[role=dialog][aria-modal=true]')) { if (!S.seen(d)) continue; const b = d.getBoundingClientRect(); if (b.width > W() * .97 && b.height > H() * .97) continue; for (const x of S.texts()) if (d.contains(x.e) && x.r.height > 6 && x.r.width > 20) { const by = Math.min(x.r.left - b.left, x.r.top - b.top); if (by >= -2 && by < 6) { out.add(x.t.slice(0, 40)); break; } } } return [...out]; };
  // Where this page itself says that it changes its form
  S.breaks = () => { const o = new Set(), rem = parseFloat(cs(document.documentElement).fontSize) || 16, read = (l) => { for (const r of l) { const t = r.media ? r.media.mediaText : r.conditionText || ''; for (const m of t.matchAll(/([\d.]+)(px|r?em)/g)) if (/width/.test(t)) o.add(Math.round(m[1] * (m[2] === 'px' ? 1 : rem))); if (r.cssRules) try { read(r.cssRules); } catch {} } }; for (const s of document.styleSheets) try { read(s.cssRules); } catch {} return [...o].filter((w) => w > 280 && w < 2400).sort((a, b) => a - b); };
  S.order = () => ({ fallen: S.fallen(), broken: S.broken(), torn: S.torn(), dots: S.dots(), uneven: S.uneven() });
  S.watch = (i) => { S.me = document.querySelector(`[data-sd="${i}"]`); S.wide = S.over(); S.hits = new Set(); S.count = 0; S.txt = new Set(S.texts().map((x) => x.t)); S.y = scrollY; S.foc = document.activeElement; window.__sdOut.length = 0; S.vals = [...document.querySelectorAll('input,select,textarea')].map((e) => e.value + e.checked).join('|');
    S.mo = S.mo || new MutationObserver((l) => { for (const m of l) { if (m.type === 'attributes' && (/^data-sd/.test(m.attributeName) || m.oldValue === m.target.getAttribute(m.attributeName))) continue; S.count++; if (m.type === 'childList') { m.addedNodes.forEach((n) => S.hits.add(n.nodeType === 1 ? n : n.parentElement)); if (m.removedNodes.length) S.hits.add(m.target); } else S.hits.add(m.target.nodeType === 1 ? m.target : m.target.parentElement); } });
    S.mo.disconnect(); S.mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeOldValue: true, characterData: true }); };
  S.told = () => { const vis = [...S.hits].filter((e) => e && e.isConnected && S.seen(e)); const inV = (r) => r.bottom > 0 && r.top < H() && r.right > 0 && r.left < W();
    const fresh = S.texts().filter((x) => !S.txt.has(x.t)); const shown = fresh.filter((x) => inV(x.r));
    return { count: S.count, vis: vis.length, near: vis.some((e) => inV(e.getBoundingClientRect())), said: shown.slice(0, 7).map((x) => x.t.slice(0, 70)), hidden: shown.length ? [] : fresh.slice(0, 4).map((x) => x.t.slice(0, 70)), moved: Math.abs(scrollY - S.y) > 8, foc: document.activeElement !== S.foc && document.activeElement !== document.body && !(S.me && (document.activeElement.contains(S.me) || S.me.contains(document.activeElement))), out: window.__sdOut.slice(0, 3), over: Math.max(0, S.over() - S.wide), vals: S.vals !== [...document.querySelectorAll('input,select,textarea')].map((e) => e.value + e.checked).join('|'), blank: S.texts().length < 2 }; };
})()"""

LIST_JS = r"""(view) => { const S = window.__sd, n = {}, out = []; S.tappable().forEach((e, i) => { e.setAttribute('data-sd', i); const sig = S.sig(e); n[sig] = (n[sig] || 0) + 1;
    const on = e.matches('[aria-selected=true],[aria-current=page],[aria-current=step],[aria-current=location],[aria-current=date],[aria-current=time],[aria-current=true],[aria-pressed=true],:checked,[aria-checked=true]') || /(^|[\s_-])(active|selected|current)([\s_-]|$)/i.test(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || '');
    out.push({ i, name: S.name(e), kind: S.kind(e), nth: n[sig], sig, on, href: e.getAttribute('href') || '', tag: e.tagName.toLowerCase(), sure: e.matches('a[href],button,input,select,summary,[role=button],[role=tab],[role=link],[role=switch],[role=checkbox],[role=radio],[role=menuitem]') || getComputedStyle(e).cursor === 'pointer', same: e.tagName === 'A' && e.origin === location.origin && !e.getAttribute('href').startsWith('#') && e.pathname + e.search + e.hash === location.pathname + location.search + location.hash, here: !!e.matches('a[href^="#"]') && (() => { const t = e.getAttribute('href').slice(1), q = t && document.getElementById(t); return !t || t === 'top' || (q && q.getBoundingClientRect().top < innerHeight && q.getBoundingClientRect().bottom > 0); })(), svg: !!e.closest('svg') && e.tagName.toLowerCase() !== 'svg', inline: S.inline(e), dense: !!e.closest('[data-dense-control]') }); }); return out; }"""


def allowed(url: str) -> bool:
    host = urlsplit(url).hostname or ""
    if urlsplit(url).scheme == "file" or host == "localhost" or host.endswith((".localhost", ".test", ".local")):
        return True
    try:
        return ipaddress.ip_address(host).is_private
    except ValueError:
        return False


async def _enter(browser, url: str, steps: str) -> dict:
    """Do the sign-in once and hand its storage to every later visit."""
    ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
    page = await ctx.new_page()
    await page.goto(url, wait_until="load", timeout=30000)
    await page.wait_for_timeout(700)
    for s in steps.split(" | "):
        verb, _, rest = s.strip().partition(" ")
        try:
            if verb == "click":
                await page.click(rest, timeout=6000)
            elif verb == "type":
                sel, _, text = rest.partition(" ")
                await page.click(sel, timeout=6000)
                await page.keyboard.press("End")
                await page.keyboard.type(text, delay=20)
            elif verb == "press":
                await page.keyboard.press(rest)
            elif verb == "wait":
                await page.wait_for_timeout(int(rest))
            else:
                raise ValueError("unknown step")
        except Exception as exc:
            raise SystemExit(f"--first failed at '{s}' ({str(exc).splitlines()[0]})") from exc
    await page.wait_for_timeout(600)
    got = {"state": await ctx.storage_state(), "session": await page.evaluate("() => JSON.stringify({ ...sessionStorage })")}
    await ctx.close()
    return got


ENTRY: dict = {}


async def _open(browser, url: str, view: str, log: list[str], gone: list[str], home: str = "chrome", days: int = 0, bare: bool = False):
    w, h = (DEVICES["phones"][1]["size"][0], DEVICES["phones"][1]["size"][1] - 60) if home == "app" and view == "phone" else VIEWS[view]
    ctx = await browser.new_context(viewport={"width": w, "height": h}, is_mobile=view == "phone", has_touch=view == "phone", accept_downloads=False, storage_state=ENTRY.get("state"))
    await ctx.add_init_script(INIT_JS)
    if home == "app":
        await ctx.add_init_script(APP_JS)
    if bare:
        await ctx.add_init_script(EMPTY_STORE_JS)
    if ENTRY.get("session", "{}") != "{}":
        await ctx.add_init_script("(() => { try { if (!sessionStorage.length) for (const [k, v] of Object.entries(" + ENTRY["session"] + ")) sessionStorage.setItem(k, v); } catch {} })()")
    page = await ctx.new_page()
    if days and hasattr(page, "clock"):
        await page.clock.set_system_time(datetime.now() + timedelta(days=days))
    here = urlsplit(url).netloc
    page.on("pageerror", lambda e: None if "Transition was" in str(e) else log.append(str(e).splitlines()[0][:160]))  # a page change that overtook its own animation
    page.on("dialog", lambda d: asyncio.ensure_future(_dialog(d, gone)))
    page.on("download", lambda d: gone.append("downloads a file"))

    async def route(r):
        q = r.request
        far = urlsplit(q.url).scheme.startswith("http") and urlsplit(q.url).netloc != here
        if far and (q.is_navigation_request() and q.frame == page.main_frame or q.method != "GET"):
            gone.append(f"goes to {urlsplit(q.url).netloc}")
            await r.abort()
        else:
            await r.continue_()

    await ctx.route("**/*", route)
    await page.goto(url, wait_until="load", timeout=30000)
    await page.wait_for_timeout(700)
    await page.evaluate(LIB_JS)
    return ctx, page


async def _dialog(d, gone: list[str]) -> None:
    gone.append(f"browser {d.type}: {d.message[:50]}")
    await d.dismiss()


SETTLE_JS = """async ([min, max]) => { const t0 = performance.now(); let n = -1, same = 0; while (performance.now() - t0 < max) { const m = document.querySelectorAll('*').length * 1000 + (document.body ? document.body.textContent.length : 0);
  same = m === n ? same + 1 : 0; n = m; if (same > 1 && performance.now() - t0 >= min) break; await new Promise((r) => setTimeout(r, 60)); } }"""
ANSWER_JS = """async () => { const S = window.__sd, t0 = performance.now(); let n = S.count, still = 0; while (performance.now() - t0 < 650) { await new Promise((r) => setTimeout(r, 60)); still = S.count === n ? still + 1 : 0; n = S.count; const t = performance.now() - t0; if (n && still > 1 && t > 200) break; if (!n && t > 420) break; } return true; }"""


async def _settle(page, least: int = 130, most: int = 800) -> None:
    try:
        await page.evaluate(SETTLE_JS, [least, most])
    except Exception:
        await page.wait_for_timeout(300)


async def _fresh(page, url: str, log: list[str], gone: list[str], view: str) -> None:
    """Back to how a stranger finds the page, in the same window: far cheaper than a new browser context."""
    try:
        await page.evaluate("() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} }")
    except Exception:
        pass
    if not ENTRY.get("state"):
        await page.context.clear_cookies()
    await page.goto("about:blank")
    log.clear()
    gone.clear()
    await page.goto(url, wait_until="load", timeout=30000)
    if ENTRY.get("state"):
        for o in ENTRY["state"].get("origins", []):
            if o["origin"] == f"{urlsplit(url).scheme}://{urlsplit(url).netloc}":
                await page.evaluate("(l) => { for (const x of l) localStorage.setItem(x.name, x.value); }", o["localStorage"])
        await page.goto(url, wait_until="load", timeout=30000)
    await _settle(page)
    await page.evaluate(LIB_JS)
    await page.evaluate(LIST_JS, view)


async def _walk(page, url: str, view: str, todo: list[dict], log: list[str], gone: list[str], end: float) -> list[dict]:
    """Press one thing after another. The page is opened again only after something really changed."""
    out, clean = [], True
    for c in todo:
        if time.monotonic() > end:
            out.append({**c, "view": view, "said": [], "verdict": "skip", "why": "no time left"})
            continue
        try:
            if not clean:
                await _fresh(page, url, log, gone, view)
            clean = False
            r = await _press_at(page, view, c, "center", log, gone)
            if r["why"] == "nothing happens":  # "jump to" looks dead when its target is already on screen
                for where in ("end", "start"):
                    again = await _press_at(page, view, c, where, log, gone)
                    if again["verdict"] != "skip" and again["why"] != "nothing happens":
                        r = again
                        break
            clean = r["why"] == "nothing happens"
            out.append(r)
        except Exception as exc:
            out.append({**c, "view": view, "said": [], "verdict": "skip", "why": str(exc).splitlines()[0][:120]})
    return out


async def _press_at(page, view: str, c: dict, where: str, log: list[str], gone: list[str]) -> dict:
    out = {**c, "view": view, "said": [], "verdict": "ok", "why": ""}
    el = page.locator(f'[data-sd="{c["i"]}"]').first
    if await el.count() == 0:
        return {**out, "verdict": "skip", "why": "not there on a second visit"}
    await el.evaluate("(e, w) => e.scrollIntoView({ block: w, inline: 'center', behavior: 'instant' })", where)
    await page.wait_for_timeout(60)
    out["reach"] = await el.evaluate("e => window.__sd.reach(e)")
    if OUTSIDE.match(c["href"]):  # pressing it opens a question of the system that no later press gets past
        return {**out, "said": [f"hands over to the {c['href'].split(':')[0]} app"]}
    before = page.url
    await page.evaluate("i => window.__sd.watch(i)", c["i"])
    try:
        if c["kind"] == "select":
            vals = await el.evaluate("e => [...e.options].filter(o => !o.disabled && o.value !== e.value).map(o => o.value)")
            if vals:
                await el.select_option(vals[0], timeout=1500)
        elif c["kind"] == "range":
            await el.focus()
            for _ in range(4):
                await page.keyboard.press("ArrowRight")
        elif c["kind"] in ("text", "search", "tel", "email", "number", "password", "url", "textarea"):
            await el.click(timeout=1500)
            await page.keyboard.type("0912345678" if c["kind"] in ("tel", "number") else LONG_NAME, delay=2)
        else:
            box = await el.bounding_box()
            if box:
                await page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    except Exception as exc:  # covered, moved away or refused input
        out["why"] = str(exc).splitlines()[0][:120]
    try:
        await page.evaluate(ANSWER_JS)
    except Exception:  # the press left this document
        pass
    nav = page.url != before
    if c["kind"] in ("press", "link") and not nav:
        try:
            out["tight"] = await page.evaluate("() => window.__sd ? window.__sd.tight() : []")
        except Exception:
            pass
    try:
        told = await page.evaluate("() => window.__sd ? window.__sd.told() : null")
    except Exception:
        told = None
    if told is None:  # a new document
        await _settle(page, 200, 700)
        await page.evaluate(LIB_JS)
        t = await page.evaluate("() => ({ said: window.__sd.texts().filter(x => x.r.top < innerHeight).slice(0, 5).map(x => x.t.slice(0, 70)), blank: window.__sd.texts().length < 2, over: window.__sd.over() })")
        told = {"count": 1, "vis": 1, "near": True, "said": t["said"], "hidden": [], "moved": False, "foc": False, "out": [], "over": t["over"], "vals": False, "blank": t["blank"]}
        nav = True
    out["said"] = told["said"] or [*gone, *told["out"]]
    if nav:
        out["went"] = page.url.replace(before.split("#")[0].rstrip("/"), "") or "/"
    typed = c["kind"] not in ("press", "link", "checkbox", "radio")
    needs = [o for o in told["out"] if o.startswith("needs ")]
    if log:
        out.update(verdict="FAIL", why=f"script error: {log[0]}")
    elif told["blank"]:
        out.update(verdict="FAIL", why="the page is empty afterwards")
    elif told["over"] > 2:
        out.update(verdict="FAIL", why=f"the page becomes {told['over']}px too wide")
    elif needs and not told["said"] and not nav:
        out.update(verdict="FAIL", why=f"{needs[0]}, which an app window does not give")
    elif typed or nav or gone or told["out"] or c["same"]:  # a link to where you are has nothing to say
        pass
    elif not (told["count"] or told["moved"] or told["foc"] or told["vals"]):
        if not c["on"] and not c["here"]:
            out.update(verdict="FAIL" if c["sure"] else "look", why="nothing happens")
    elif told["hidden"] and not told["near"] and not told["moved"]:
        out.update(verdict="FAIL", why="the answer is outside the screen: " + told["hidden"][0][:60])
        out["said"] = ["(out of sight) " + told["hidden"][0]]
    elif not told["near"] and not told["moved"] and told["vis"]:
        out.update(verdict="FAIL", why="something changes, but outside the screen")
    elif not told["said"] and not c["on"] and not told["moved"] and c["kind"] not in ("checkbox", "radio"):  # a tick shows itself
        out.update(verdict="look", why="reacts without words")
    return out


async def _survey(browser, url: str, view: str, home: str = "chrome", choose=None, end: float = 0) -> dict:
    """Look at everything first, then press what `choose` picks, all in one window."""
    log: list[str] = []
    gone: list[str] = []
    ctx, page = await _open(browser, url, view, log, gone, home)
    piled: dict[str, None] = {}
    plain = view == "desktop" and home == "chrome"
    try:
        jumps = await page.evaluate("() => window.__sd.jumps()") if plain else 0
        h = await page.evaluate("document.documentElement.scrollHeight")
        for y in range(0, min(h, 24000), 700):
            await page.evaluate("y => scrollTo({ top: y, behavior: 'instant' })", y)
            await page.wait_for_timeout(40)
            piled.update(dict.fromkeys(await page.evaluate("() => window.__sd.piled()")))
        await page.evaluate("scrollTo({ top: 0, behavior: 'instant' })")
        await page.wait_for_timeout(120)
        got = await page.evaluate("() => { const S = window.__sd; return { small: S.small(" + str(READABLE) + "), vocab: S.vocab(), chosen: S.chosen(), scales: S.scales(), over: S.over(), spill: S.spill(), under: S.under(), today: S.today(), asks: S.asks(), leads: S.leads(), blank: S.texts().length < 2, order: S.order(), native: S.native(), saysToday: /hôm nay|\\btoday\\b|今天|今日/i.test(document.body.innerText) }; }")
        got["piled"] = list(piled)
        got["controls"] = await page.evaluate(LIST_JS, view)
        if view == "phone" and home == "chrome":  # how much a thumb can hit needs no pressing
            got["reach"] = await page.evaluate("() => [...document.querySelectorAll('[data-sd]')].slice(0, 140).map((e) => { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); return { i: +e.dataset.sd, ...window.__sd.reach(e) }; })")
            await page.evaluate("scrollTo({ top: 0, behavior: 'instant' })")
        got["errors"] = list(log)
        got["mute"] = await page.evaluate("() => window.__sd.mute()") if plain else []
        got["jumps"], got["dark"] = jumps, []
        if plain:
            for _ in range(FOCUS_STEPS):
                await page.keyboard.press("Tab")
                f = await page.evaluate("() => window.__sd.focused()")
                if f and not f["shows"] and f["name"] not in got["dark"]:
                    got["dark"].append(f["name"])
            await page.evaluate("() => { document.activeElement && document.activeElement.blur(); scrollTo({ top: 0, behavior: 'instant' }); }")
            wide = {}
            got["spills"], got["piles"], got["unders"] = {}, {}, {}
            got["orders"], got["long"] = {}, {}
            got["squeezed"], got["edge"], got["hidden"], got["strip"] = {}, {}, {}, {}
            own = [x for b in await page.evaluate("() => window.__sd.breaks()") for x in (b - 1, b, b + 1)]  # a form changes at its own borders, so that is where it breaks
            near = sorted({NARROW, DEVICES["phones"][1]["size"][0], DEVICES["tablet"][0], DEVICES["laptop"][0], WIDE, *(x for x in own if NARROW <= x <= WIDE)}, reverse=True)
            if len(near) > 18:
                near = sorted({near[0], near[-1], *near[:: -(-len(near) // 16)]}, reverse=True)
            for w in sorted({*near, *(x for x in own if NARROW <= x <= WIDE), *(d["size"][0] for d in DEVICES["phones"]), *range(NARROW, WIDE, STEP)}, reverse=True):  # like a hand on the edge of the window, from wide to narrow
                await page.set_viewport_size({"width": w, "height": 800})
                await page.wait_for_timeout(120 if w in near else 45)
                o = await page.evaluate("() => window.__sd.over()")
                if o > 2:
                    wide[w] = o
                if w >= WIDE - 2:
                    got["strip"][w] = await page.evaluate("() => window.__sd.strip()")
                for k in ("squeezed", "edge", *(("hidden",) if w >= DEVICES["tablet"][0] else ())):  # between two forms is where a row runs out of room first
                    if hit := await page.evaluate(f"() => window.__sd.{k}()"):
                        got[k][w] = hit
                if w in near:
                    got["orders"][w] = await page.evaluate("() => window.__sd.order()")
                    if w in (NARROW, DEVICES["phones"][1]["size"][0], DEVICES["tablet"][0], DEVICES["laptop"][0]):
                        got["long"][w] = await page.evaluate("t => window.__sd.long(t)", LONG_DATA)
                    got["spills"][w] = await page.evaluate("() => window.__sd.spill()")
                    got["piles"][w] = await page.evaluate("() => window.__sd.piled()")
                    got["unders"][w] = await page.evaluate("() => window.__sd.under()")
            got["wide"] = wide
            await page.set_viewport_size({"width": VIEWS[view][0], "height": VIEWS[view][1]})
        todo = choose(got["controls"]) if choose else []
        got["presses"] = await _walk(page, url, view, todo, log, gone, end) if todo else []
        got["pressed"] = f"{sum(r['verdict'] != 'skip' for r in got['presses'])} of {len(got['controls'])}"
        return got
    finally:
        await ctx.close()


async def _visit(browser, url: str, days: int = 0, bare: bool = False) -> dict:
    """One look on another day, or with storage switched off."""
    log: list[str] = []
    try:
        ctx, page = await _open(browser, url, "phone", log, [], "chrome", days, bare)
    except Exception as exc:
        return {"today": [], "blank": True, "errors": [str(exc).splitlines()[0][:140]]}
    try:
        got = await page.evaluate("() => ({ today: window.__sd.today(), blank: window.__sd.texts().length < 2 })")
        return {**got, "errors": log}
    finally:
        await ctx.close()


def pick(controls: list[dict], cap: int) -> list[dict]:
    """Everything that is one of a kind, 3 of each long row of the same thing, different kinds first."""
    row: dict = {}
    for c in controls:
        row[c["sig"]] = max(row.get(c["sig"], 0), c["nth"])
    few = [c for c in controls if c["nth"] <= 3 or row[c["sig"]] <= 8]
    few.sort(key=lambda c: (c["nth"], c["i"]))
    return few[:cap]


async def run(urls: list[str], cap: int, engine: str, first: str = "", door: str = "", homes: tuple = ("chrome",), budget: float = BUDGET_S) -> dict:
    from playwright.async_api import async_playwright

    res: dict = {"pages": {}, "homes": ["chrome"], "away": {}}
    async with async_playwright() as p:
        kit, opts, why = benchmark_core.engine_launch(p, engine)
        if why:
            raise SystemExit(why)
        browser = await kit.launch(**opts)
        ENTRY.clear()
        if first:
            ENTRY.update(await _enter(browser, door or urls[-1], first))
        free = asyncio.Semaphore(AT_ONCE)

        async def one(url: str) -> dict:
            share = time.monotonic() + max(20, budget * min(AT_ONCE, len(urls)) / len(urls))  # every page gets its turn
            page: dict = {"homes": {}}
            page["desktop"] = await _survey(browser, url, "desktop", "chrome", lambda cs: pick(cs, cap), share)
            known = {(c["name"], c["kind"]) for c in page["desktop"]["presses"] if c["verdict"] != "skip"}

            def rest(cs: list[dict]) -> list[dict]:
                """On the phone: whatever the desktop did not have, and the first few of the rest."""
                few = pick(cs, cap)
                new = [c for c in few if (c["name"], c["kind"]) not in known]
                return new + [c for c in few if c not in new][:6]

            page["phone"] = await _survey(browser, url, "phone", "chrome", rest, share + 15)
            page["presses"] = page["desktop"]["presses"] + page["phone"]["presses"]
            if page["phone"]["saysToday"] or page["desktop"]["saysToday"]:
                page["later"] = await _visit(browser, url, days=LATER_DAYS)
            if "app" in homes:
                page["bare"] = await _visit(browser, url, bare=True)
                page["homes"]["app"] = {"phone": await _survey(browser, url, "phone", "app"), "presses": []}
            return page

        async def turn(job, *args):
            async with free:
                return await job(*args)

        for url, page in zip(urls, await asyncio.gather(*(turn(one, u) for u in urls))):
            res["pages"][urlsplit(url).path or "/"] = page
        if "app" in homes:
            res["homes"].append("app")
        await browser.close()
        if "safari" in homes:
            kit, opts, why = benchmark_core.engine_launch(p, "webkit")
            if why:
                res["away"]["safari"] = why
            else:
                try:
                    br = await kit.launch(**opts)

                    async def there_too(url: str) -> dict:
                        there: dict = {"phone": await _survey(br, url, "phone", "safari", lambda cs: pick(cs, 5), time.monotonic() + 25), "desktop": await _survey(br, url, "desktop", "safari")}
                        there["presses"] = there["phone"]["presses"]
                        return there

                    for url, there in zip(urls, await asyncio.gather(*(turn(there_too, u) for u in urls))):
                        res["pages"][urlsplit(url).path or "/"]["homes"]["safari"] = there
                    await br.close()
                    res["homes"].append("safari")
                except Exception as exc:  # keep what Chrome found, and say plainly what was not opened
                    res["away"]["safari"] = "it could not open the page: " + str(exc).splitlines()[0][:160]
    return res


WHERE = {"safari": "in Safari's engine", "app": "inside an app"}


def judge(res: dict) -> tuple[list[dict], list[dict]]:
    fails: list[dict] = []
    looks: list[dict] = []
    for route, pg in res["pages"].items():
        def fail(rule, view, what):
            fails.append({"rule": rule, "route": route, "view": view, "what": what})

        def look(rule, view, what):
            looks.append({"rule": rule, "route": route, "view": view, "what": what})

        for view in VIEWS:
            s = pg[view]
            for e in dict.fromkeys(s["errors"]):
                fail("script-error", view, e)
            if s["over"] > 2:
                fail("too-wide", view, f"{s['over']}px of sideways scroll")
            for px, t in sorted(s["small"].items(), key=lambda q: float(q[0])):
                fail("text-unreadable", view, f"{px}px on screen: {len(t)} text(s), such as " + ", ".join(f'"{x}"' for x in t[:4]))
            for t in s["scales"]:
                fail("label-off-its-scale", view, t)
            for t, by in s["spill"].items():
                fail("words-leave-their-box", view, f'"{t}" sticks out by {by}px')
            for t in s["piled"]:
                fail("words-on-words", view, t)
        d = pg["desktop"]
        if d.get("mute"):
            fail("picture-without-words", "desktop", f"{len(d['mute'])} picture(s) without alt, such as {', '.join(d['mute'][:3])}. A picture that only decorates gets alt=\"\"")
        if d.get("dark"):
            fail("focus-not-visible", "desktop", "moving with the Tab key shows nothing on: " + " | ".join(d["dark"][:6]))
        blank = [c["tag"] for v in VIEWS for c in pg[v]["controls"] if c["sure"] and (c["name"].startswith("(unnamed") or c["name"].startswith("#"))]
        if blank:
            fail("control-without-name", "desktop", f"{len(blank)} control(s) that say nothing to someone who cannot see them ({', '.join(dict.fromkeys(blank))}): text or aria-label")
        if d.get("jumps", 0) > 0.1:
            look("page-jumps-while-loading", "desktop", f"layout shift {d['jumps']:.2f} (0.1 is the limit): give pictures and late parts their size beforehand")
        told = {(r["what"]) for r in fails if r["route"] == route}
        for w, bad in pg["desktop"].get("spills", {}).items():
            for t, by in bad.items():
                if not any(t in q for q in told):
                    told.add(t)
                    fail("words-leave-their-box", f"{w}px", f'"{t}" sticks out by {by}px')
        for w, bad in pg["desktop"].get("piles", {}).items():
            for t in bad:
                if t not in told:
                    told.add(t)
                    fail("words-on-words", f"{w}px", t)
        for view in VIEWS:
            if pg[view]["under"]:
                look("words-under-a-panel", view, "readable only if the panel moves: " + " | ".join(pg[view]["under"]))
        more = [t for bad in pg["desktop"].get("unders", {}).values() for t in bad if t not in pg["desktop"]["under"] + pg["phone"]["under"]]
        if more:
            look("words-under-a-panel", "other widths", " | ".join(dict.fromkeys(more)))
        for t in dict.fromkeys(pg["phone"]["today"] + pg["desktop"]["today"]):
            fail("today-is-another-day", "phone", f'the page says "{t}"')
        if not pg["phone"]["today"] and not pg["desktop"]["today"]:
            for t in (pg.get("later") or {}).get("today", []):
                fail("today-is-another-day", f"in {LATER_DAYS} days", f'the page will still say "{t}": the date is typed in by hand')
        wide = sorted(pg["desktop"].get("wide", {}))
        if wide:  # one cause usually covers a whole stretch
            fail("too-wide", f"{wide[0]}px" if len(wide) == 1 else f"{wide[0]} to {wide[-1]}px", f"up to {max(pg['desktop']['wide'].values())}px of sideways scroll, at {len(wide)} width(s)")
        for key, rule, why in (("squeezed", "no-room-side-by-side", "one lies over the other. Let the row change its form earlier, at the width where its content stops fitting"),
                               ("hidden", "button-out-of-sight", "a button of a table row that has to be scrolled to sideways. Names give way first, then the table becomes cards earlier"),
                               ("edge", "touches-the-edge", "no distance to the side of the window, the rest of the page has one. Something overrides the shared page frame")):
            where: dict = {}
            for w, bad in pg["desktop"].get(key, {}).items():
                for t in bad:
                    where.setdefault(re.sub(r" by \d+px$", "", t), []).append(w)
            for t, ws in list(where.items())[:4]:
                fail(rule, f"{min(ws)}px" if len(ws) == 1 else f"{min(ws)} to {max(ws)}px", f"{t}: {why}")
        for w, share in pg["desktop"].get("strip", {}).items():
            if share is not None and share < FILLED:
                fail("empty-sides", f"{w}px", f"on a full screen the content uses only {share}% of the width and the rest stays bare. Let the frame grow with the window, make pictures larger, use more columns")
        seen_order: dict = {}
        for spot, o in [(v, pg[v]["order"]) for v in VIEWS] + [(f"{w}px", o) for w, o in pg["desktop"].get("orders", {}).items()]:
            for t in o["fallen"]:
                seen_order.setdefault(("buttons-fall-to-another-line", t), []).append(spot)
            for t in o["broken"]:
                seen_order.setdefault(("button-words-break", f'"{t}"'), []).append(spot)
            for t in o["torn"]:
                seen_order.setdefault(("short-value-breaks", f'"{t}"'), []).append(spot)
            for t in o["dots"]:
                kind, _, words = t.partition("|")
                seen_order.setdefault(("cut-off" if kind == "cut" else "dots-without-the-whole", f'"{words}"'), []).append(spot)
            for t in o["uneven"]:
                seen_order.setdefault(("uneven", t), []).append(spot)
        tell = {"buttons-fall-to-another-line": "keep the main ones out, the rest in one list (data-tools)", "button-words-break": "words of a button stay on one line", "short-value-breaks": "a price, date, name or status stays on one line; other columns give way (data-whole)", "cut-off": "cut without three dots", "dots-without-the-whole": "nothing shows the whole text on hover or tap (data-cut)", "uneven": "same row, same size"}
        for (rule, t), spots in seen_order.items():
            (look if rule == "uneven" else fail)(rule, spots[0], t + ": " + tell[rule] + (f" (also at {', '.join(spots[1:4])})" if len(spots) > 1 else ""))
        far: dict = {}
        for w, l in pg["desktop"].get("long", {}).items():
            for t in l["bad"]:
                far.setdefault(t.split(" longer:")[0], []).append((w, t))
        for l in far.values():
            fail("long-data-breaks-it", f"{l[0][0]}px", l[0][1] + (f" (also at {', '.join(str(w) + 'px' for w, _ in l[1:])})" if len(l) > 1 else ""))
        if pg["desktop"]["native"] or pg["phone"]["native"]:
            fail("drawn-by-the-system", "desktop", "the look of Windows or the browser, not of this product: " + ", ".join(dict.fromkeys(pg["desktop"]["native"] + pg["phone"]["native"])))
        for t in dict.fromkeys(t for r in pg["presses"] for t in r.get("tight") or []):
            fail("words-touch-the-rim", "in a dialog", f'"{t}": no distance to the edge of the box it stands in')
        seen = set()
        silent: dict = {}
        for r in pg["presses"]:
            tag = f'"{r["name"]}"' + (" (in a drawing)" if r["svg"] else "")
            if r["verdict"] == "FAIL":
                key = (r["name"], r["why"])
                if key not in seen:
                    seen.add(key)
                    fail("dead-control" if r["why"] == "nothing happens" else "bad-answer", r["view"], f"{tag}: {r['why']}")
            elif r["verdict"] == "look":
                silent.setdefault((r["view"], r["why"]), []).append(tag)
        by = {c["i"]: c for c in pg["phone"]["controls"]}
        for q in pg["phone"].get("reach", []):
            r = by.get(q["i"])
            tag = r and f'"{r["name"]}"' + (" (in a drawing)" if r["svg"] else "")
            if r and not r["inline"] and not r["dense"]:
                if q.get("covered"):
                    if r["kind"] not in ("checkbox", "radio"):
                        look("covered-control", "phone", f"{tag}: something lies on top of its centre")
                elif r["kind"] in ("checkbox", "radio") and min(q["w"], q["h"]) < 30:
                    fail("too-small-for-a-thumb", "phone", f"{tag}: a tick that can be hit only on {min(q['w'], 80)}x{min(q['h'], 80)}px. Put it into a label, or give it reach")
                elif min(q["w"], q["h"]) < THUMB - 1 and r["kind"] not in ("checkbox", "radio", "range"):
                    typed = r["kind"] not in ("press", "link", "select")  # a field often sits in a taller frame that takes the tap
                    (look if typed and q["w"] >= THUMB else fail)("too-small-for-a-thumb", "phone", f"{tag}: {min(q['w'], 80)}x{min(q['h'], 80)}px")
        for (view, why), who in silent.items():
            look("silent-control", view, f"{why}: " + " | ".join(dict.fromkeys(who)))
        lost = [t for t in pg["desktop"]["vocab"] if t not in set(pg["phone"]["vocab"])]
        if lost:
            look("missing-on-phone", "phone", f"{len(lost)} text(s) exist on desktop only: " + " | ".join(lost[:12]))
        for home, there in pg.get("homes", {}).items():
            here, known = WHERE[home], {(f["rule"], f["what"]) for f in fails if f["route"] == route}
            both = {r["name"]: r for r in pg["presses"] if r["view"] == "phone"}
            for view in [v for v in ("phone", "desktop") if v in there]:
                s, usual = there[view], pg[view]
                spot = f"{view} {here}"
                for e in dict.fromkeys(s["errors"]):
                    if e not in usual["errors"]:
                        fail("script-error", spot, e)
                if s["blank"]:
                    fail("empty-page", spot, "nothing can be read")
                if s["over"] > 2 and usual["over"] <= 2:
                    fail("too-wide", spot, f"{s['over']}px of sideways scroll, only here")
                for t, by in s["spill"].items():
                    if not any(t in w for _, w in known):
                        fail("words-leave-their-box", spot, f'"{t}" sticks out by {by}px, only here')
                for t in s["piled"]:
                    if ("words-on-words", t) not in known:
                        fail("words-on-words", spot, t + ", only here")
            for r in there["presses"]:
                usual = both.get(r["name"])
                if r["verdict"] == "FAIL" and not (usual and usual["verdict"] == "FAIL"):
                    fail("needs-a-browser" if r["why"].startswith("needs ") else "dead-control" if r["why"] == "nothing happens" else "bad-answer", f"phone {here}", f'"{r["name"]}": {r["why"]}')
            if home == "app":
                for r in {x["name"]: x for x in pg["presses"]}.values():  # whatever only works through the browser itself
                    if r["verdict"] == "ok" and r["said"] and not r.get("went") and all(re.match(r"opens|print|browser (alert|confirm|prompt)", x) for x in r["said"]):
                        fail("needs-a-browser", f"phone {here}", f'"{r["name"]}" only works through the browser ({r["said"][0][:60]}), which an app window does not give')
                if len(res["pages"]) > 1 and route != "/" and not there["phone"]["leads"] and not any(r.get("went") for r in pg["presses"] + there["presses"]):
                    fail("no-way-back", f"phone {here}", "no control on this page leads to another one, and an app window has no back button")
                asks = [a for a in there["phone"]["asks"]]
                if asks:
                    look("ask-the-app", f"phone {here}", "works only if the app allows it, so try it in the real app: " + " | ".join(asks))
        bare = pg.get("bare")
        if bare and (bare["blank"] or bare["errors"]):
            (fail if bare["blank"] else look)("needs-storage", "phone inside an app", "with storage switched off the page " + ("stays empty" if bare["blank"] else f"reports: {bare['errors'][0]}"))
        late = [r["name"] for r in pg["presses"] if r["verdict"] == "skip" and r["why"] == "no time left"]
        if late:
            look("not-pressed", "desktop and phone", f"time ran out before {len(late)} control(s): " + " | ".join(late[:10]) + ". Run this route alone")
        if pg["desktop"]["chosen"]:
            look("chosen-before-you", "desktop", "already set when the page opens: " + " | ".join(pg["desktop"]["chosen"]))
    return fails, looks


def report(url: str, res: dict, fails: list[dict], looks: list[dict]) -> str:
    o = [f"# What {url} really does", "", f"FAIL {len(fails)} · LOOK {len(looks)}", "", "Opened in: " + ", ".join({"chrome": "Chrome", "safari": "Safari's engine (WebKit)", "app": "an app window (WebView, imitated)"}[h] for h in res["homes"]) + ".", *(f"**Not opened in {'Safari' if h == 'safari' else h}:** {w}" for h, w in res["away"].items()), "Not covered by any of this: a real iPhone (its keyboard, its moving address bar, its speed) and the real app.", ""]
    for title, rows in (("## FAIL: fix the cause, then every place like it", fails), ("## LOOK: a person decides", looks)):
        if rows:
            o += [title, "| Where | What | Finding |", "|---|---|---|"]
            by: dict = {}
            for r in rows:
                by.setdefault((r["route"], r["view"], r["rule"]), []).append(r["what"].replace("|", "/") if r["rule"] not in ("not-pressed", "words-under-a-panel", "ask-the-app", "missing-on-phone", "chosen-before-you", "silent-control") else r["what"].replace("|", "·"))
            for (route, view, rule), w in by.items():
                more = f" (+{len(w) - 8} more)" if len(w) > 8 else ""
                o.append(f"| {route} {view} | `{rule}` x{len(w)} | {'<br>'.join(w[:8])}{more} |")
            o.append("")
    o += ["## Pressed, and what the page answered",
          "Read this next to every promise on the page. Does the page do what it says, and did it decide anything for the visitor?", ""]
    for route, pg in res["pages"].items():
        o += [f"### {route} (desktop {pg['desktop']['pressed']} controls, phone {pg['phone']['pressed']})", "| Pressed | Answer |", "|---|---|"]
        for r in pg["presses"]:
            if r["view"] == "desktop" and r["verdict"] != "skip":
                a = (f"goes to {r['went']}. " if r.get("went") else "") + " · ".join(r["said"][:6])
                o.append(f"| {r['name']} | {(a or r['why'] or 'reacts').replace('|', '/')} |")
        o.append("")
    return "\n".join(o)


FIXTURE = """<!doctype html><html lang=vi><meta name=viewport content='width=device-width,initial-scale=1'><style>body{margin:0;font:16px sans-serif}button{min-height:48px;min-width:48px}
svg{width:100%;max-width:640px;display:block}.r{position:relative;width:300px;margin:20px}.r input{width:300px;margin:0}.l{display:flex;justify-content:space-between;width:390px}.far{margin-top:2400px}</style>
<h1>Thu</h1><button id=bare style='outline:none'></button><img width=20 height=20 src='data:image/gif;base64,R0lGODlhAQABAAAAACw='><svg viewBox='0 0 1500 600'><g role=button tabindex=0 aria-label='Chon 3' id=pin><circle cx=300 cy=300 r=32 fill=red /><text x=290 y=306 font-size=18 fill=#fff>3</text></g><text x=100 y=100 font-size=20>De tach tach</text></svg>
<a href='tel:0912345678' style='display:inline-block;min-height:48px;min-width:48px'>Goi xuong</a><button id=dead>Khong lam gi</button><button id=far>Xa</button><button id=ok>Tot</button><button id=err>Loi</button><button id=win>Mo cua so</button><p id=o></p>
<div style='width:220px;padding:8px;border:1px solid #999;border-radius:12px'><span style='white-space:nowrap'>Mang: IP Dan cu TP.HCM so 01, nguon MT-046</span> <b>Trong the</b></div>
<div style='position:relative;height:70px'><b style='position:absolute;left:4px;top:10px'>Thuy Chi</b><i style='position:absolute;left:44px;top:12px'>+2,5 m</i><em style='position:absolute;left:160px;top:12px'>Kenh Te</em></div>
<p>Hôm nay, Thứ Bảy, 26/12/2020</p><p id=now></p>
<div class=r><input type=range min=0 max=5 step=.5 value=2.5 aria-label='Bo thang'><div class=l><span>0 mm</span><span>2 mm</span><span>5 mm</span></div></div><p class=far id=f></p>
<script>pin.addEventListener('click',()=>o.textContent='Ghi binh moi 290.000d');far.onclick=()=>f.textContent='Ket qua o duoi';ok.onclick=()=>o.textContent='Da xong';err.onclick=()=>{throw Error('hong')};win.onclick=()=>window.open('about:blank');const n=new Date();now.textContent=`Hôm nay, ${n.getDate()}/${n.getMonth()+1}/${n.getFullYear()}`</script>"""

ROW = "".join(f"<button{m}>{t}</button>" for t, m in (("Chạy", " data-main"), ("Dừng", " data-main"), ("Nhân bản", ""), ("Đổi proxy hàng loạt", ""), ("Xuất ra Excel", ""), ("Gán nhãn", ""), ("Xóa", " data-danger")))
ORDER_BAD = """<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content='width=device-width'><style>body{margin:12px;font:16px sans-serif}.t{display:flex;flex-wrap:wrap;gap:6px}button{min-height:44px}.n{width:120px;overflow:hidden;white-space:nowrap}.e{text-overflow:ellipsis}.c{display:flex;gap:9px}.c div{border:1px solid;width:150px;flex:none;height:80px}.c div+div{height:120px}@media(max-width:700px){.t{gap:9px}}</style>
<div class=t>""" + ROW + """</div><button style='width:80px'>Xem chi tiết đơn hàng</button><p class='n e'>Khách quen từ năm ngoái, hay mua buổi tối</p><p class=n>Giao trước chín giờ sáng ở cổng sau</p><input type=checkbox aria-label=a><table><tr data-key=1><td style='white-space:nowrap'>Lan Anh</td><td style='width:40px;max-width:40px'>Đang chạy</td></tr></table>
<div class=c><div class=x>Một hai</div><div class=x>Ba bốn</div><div class=x>Năm sáu</div></div>"""
ORDER_GOOD = """<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content='width=device-width'><link rel=stylesheet href=kit.css><style>body{padding:12px}button{border:1px solid}</style>
<div data-tools>""" + ROW + """</div><p id=o role=status></p><p data-cut>Khách quen từ năm ngoái, hay mua buổi tối và luôn hỏi giá sỉ trước khi đặt hàng, thỉnh thoảng còn giới thiệu thêm bạn bè đến mua cùng cho vui cửa vui nhà</p><label><input type=checkbox>Nhớ</label> <select aria-label=nhom><option>Một<option>Hai</select>
<table data-cut><tr><th>Tên<th>Tiền</tr><tr data-key=1><td>Lan Anh<td data-whole>1.250.000 ₫</tr></table><script src=kit.js></script><script>let n=0;document.querySelectorAll('[data-tools] button').forEach(b=>b.onclick=()=>o.textContent='Đã bấm '+b.textContent+' '+ ++n)</script>"""

HEADLINKS = "".join(f"<a href='#{i}'>{t}</a>" for i, t in enumerate(("Gói tập", "Lịch lớp học", "Huấn luyện viên", "Phòng tập", "Hỏi đáp")))
BODY = "".join(f"<section><div {{}}><h2 id={i}>{t}</h2><p>Ba gói rõ giá, đổi lúc nào cũng được.</p></div></section>" for i, t in enumerate(("Gói", "Lịch", "Người", "Phòng", "Hỏi")))
FRAME_BAD = """<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content='width=device-width'><style>*{box-sizing:border-box}body{margin:0;font:16px sans-serif}.w{width:min(1200px,100% - 48px);margin:auto}.bar{display:flex;gap:20px;height:68px;align-items:center}.b{flex:1 1 0;min-width:0;white-space:nowrap;font-size:22px}nav{display:flex;gap:26px;flex:none}@media(max-width:640px){nav{display:none}}.in{width:100%}</style>
<header><div class='w bar'><div class=b>LỬA THÉP GYM</div><nav>""" + HEADLINKS + """</nav></div></header><section><div class='w in'><h1>Mạnh hơn mỗi ngày</h1></div></section><p style='width:72px;margin:24px'>0908 412 889</p>""" + BODY.replace("{}", "class=w")
FRAME_GOOD = """<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content='width=device-width'><link rel=stylesheet href=kit.css><style>.in{width:100%;margin:0}header{padding:10px 0}nav a{white-space:nowrap;padding:12px 4px}</style>
<header><div data-frame><div data-row><b style='font-size:22px'>LỬA THÉP GYM</b><nav data-tools data-more=Menu>""" + HEADLINKS + """</nav></div></div></header><section><div data-frame class=in><h1>Mạnh hơn mỗi ngày</h1></div></section>""" + BODY.replace("{}", "data-frame") + """<script src=kit.js></script>"""


def run_self_test() -> None:
    assert allowed("http://127.0.0.1:4173/") and allowed("http://192.168.0.10/") and not allowed("https://example.com/")
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "index.html"
        src.write_text(FIXTURE, encoding="utf-8")
        res = asyncio.run(run([src.as_uri()], 20, "chrome", homes=("chrome", "app")))
    fails, _ = judge(res)
    got = {(f["rule"], f["view"]) for f in fails}
    text = " ".join(f["what"] for f in fails)
    for want in (("too-small-for-a-thumb", "phone"), ("text-unreadable", "phone"), ("dead-control", "desktop"), ("bad-answer", "desktop"), ("label-off-its-scale", "desktop"),
                 ("picture-without-words", "desktop"), ("focus-not-visible", "desktop"), ("control-without-name", "desktop"), ("drawn-by-the-system", "desktop")):
        assert want in got, (want, fails)
    assert '"Mo cua so" only works through the browser' in text and ("needs-a-browser", "phone inside an app") in got, fails
    assert "nguon MT-046" in text and "Trong the" not in text and '"Thuy Chi" and "+2,5 m"' in text and "Kenh Te" not in text, fails
    assert [f["what"] for f in fails if f["rule"] == "today-is-another-day"] == ['the page says "Hôm nay, Thứ Bảy, 26/12/2020"'], fails
    assert "Chon 3" in text and "2 mm" in text and "hong" in text and '"Tot"' not in text, fails
    with tempfile.TemporaryDirectory() as tmp:  # order: the same page once done badly and once with the kit
        got = {}
        for name, page in (("bad", ORDER_BAD), ("good", ORDER_GOOD), ("frame-bad", FRAME_BAD), ("frame-good", FRAME_GOOD)):
            for f in ("kit.js", "kit.css"):
                shutil.copy(HERE.parent / "kit" / f, tmp)
            src = Path(tmp) / f"{name}.html"
            src.write_text(page, encoding="utf-8")
            f2, l2 = judge(asyncio.run(run([src.as_uri()], 4, "chrome")))
            got[name] = {x["rule"] for x in f2 + l2}, f2
        rules = {"buttons-fall-to-another-line", "button-words-break", "dots-without-the-whole", "cut-off", "long-data-breaks-it", "drawn-by-the-system", "uneven", "too-wide", "short-value-breaks"}
        assert rules <= got["bad"][0], (rules - got["bad"][0], got["bad"][1])
        assert not [f for f in got["good"][1] if f["rule"] != "empty-sides"] and "uneven" not in got["good"][0], got["good"]
        rules = {"no-room-side-by-side", "touches-the-edge", "short-value-breaks"}  # logo under the menu between desktop and phone; a first screen without the page frame
        assert rules <= got["frame-bad"][0], (rules - got["frame-bad"][0], got["frame-bad"][1])
        assert not [f for f in got["frame-good"][1] if f["rule"] != "empty-sides"], got["frame-good"]
    slips = ("<!doctype html><html lang=vi><link rel=icon href='data:,'><meta name=viewport content='width=device-width'><style>dialog{padding:0;margin:auto}nav button{padding:14px}"
             ".n{display:inline-flex;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;width:120px}</style><h1>Ruong</h1><nav><button aria-current='data-do=go'>Lich ruong</button> <button aria-current=page>Dang o day</button>"
             "<button onclick='d.showModal()'>Hoi lai</button></nav><p><span class=n>Nguyen Hoang Cong Tang Ton Nu Ngoc Khanh</span></p><table><tr><td><input type=checkbox aria-label=chon style='width:18px;height:18px'></td></tr></table><dialog id=d>Huy don nay that khong<button onclick='d.close()'>Thoi</button></dialog>")
    with tempfile.TemporaryDirectory() as tmp:  # what once got past: a dead entry that looks like "you are here", dots that never come, a question without a rim, a tick nobody can hit
        src = Path(tmp) / "index.html"
        src.write_text(slips, encoding="utf-8")
        f3 = judge(asyncio.run(run([src.as_uri()], 12, "chrome")))[0]
        got3 = {(f["rule"], f["what"][:12]) for f in f3}
        assert ("dead-control", '"Lich ruong"') in got3 and not any("Dang o day" in f["what"] and f["rule"] == "dead-control" for f in f3), f3
        assert {"cut-off", "words-touch-the-rim", "too-small-for-a-thumb"} <= {f["rule"] for f in f3}, f3
    room = ("<!doctype html><html lang=vi><link rel=icon href='data:,'><meta name=viewport content='width=device-width'><style>{kit}</style><style>:root{{--page:{page}}}.b{{overflow-x:auto}}table{{min-width:{table}px}}</style>"
            "<main><div data-frame><h1>Ruong bac thang</h1><div data-cols>" + "".join(f"<article>Ruong so {i}<br>Lua chin vang</article>" for i in range(8)) + "</div><div class=b><table><tbody>" + "".join(f"<tr><td>Don {i}<td>Cho duyet<td style='text-align:right'><button onclick='this.textContent=1'>Duyet {i}</button>" for i in range(4)) + "</table></div></div></main>")
    css = (HERE.parent / "kit" / "kit.css").read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory() as tmp:  # a strip in the middle of a full screen; buttons pushed out of a table on a laptop
        for name, page_w, table_w, want in (("strip", "1140px", 300, {"empty-sides"}), ("pushed", "clamp(72rem, 88vw, 112rem)", 1300, {"button-out-of-sight"}), ("right", "clamp(72rem, 88vw, 112rem)", 300, set())):
            src = Path(tmp) / f"{name}.html"
            src.write_text(room.format(kit=css, page=page_w, table=table_w), encoding="utf-8")
            f4 = judge(asyncio.run(run([src.as_uri()], 0, "chrome")))[0]
            assert {f["rule"] for f in f4} & {"empty-sides", "button-out-of-sight"} == want, (name, f4)
    said = [p["said"] for p in next(iter(res["pages"].values()))["presses"] if p["name"] == "Chon 3"]
    assert any("290.000" in " ".join(s) for s in said), said
    with tempfile.TemporaryDirectory() as tmp:  # never fails the install: says whether Safari's engine works here
        src = Path(tmp) / "index.html"
        src.write_text(FIXTURE, encoding="utf-8")
        got2 = asyncio.run(run([src.as_uri()], 2, "chrome", homes=("chrome", "safari")))
    print("[OK] WebKit opens pages on this computer." if "safari" in got2["homes"] else f"[NOTE] {got2['away']['safari']}")
    print("SELF-TEST PASSED: probe.py (taps in drawings, dead and hidden answers, unreadable text, words out of their box or on other words, a wrong today, app windows).")


def main() -> int:
    ap = argparse.ArgumentParser(description="Press everything on a page and record what it does")
    ap.add_argument("url", nargs="?")
    ap.add_argument("--routes", default="")
    ap.add_argument("--out", default="critique/probe")
    ap.add_argument("--max", type=int, default=24, help="controls pressed per page and screen size")
    ap.add_argument("--engine", default="chrome")
    ap.add_argument("--homes", default="chrome", help="where to open it: chrome, or chrome,safari,app (sd final uses all three)")
    ap.add_argument("--budget", type=int, default=BUDGET_S, help="seconds to spend on pressing, shared by all routes")
    ap.add_argument("--first", default="", help='steps to get past a sign-in, done once at --door, e.g. "type #user admin | press Enter"')
    ap.add_argument("--door", default="", help="route where --first happens (default: the last of --routes)")
    ap.add_argument("--mine", action="store_true", help="press a public address that you own")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if a.self_test:
        run_self_test()
        return 0
    if not a.url:
        ap.error("Give a URL (or --self-test)")
    if not allowed(a.url) and not a.mine:
        ap.error("This presses every button, so it only runs on local addresses. Add --mine if the site is yours and not live for customers.")
    urls = [urljoin(a.url, r.strip()) for r in re.split(r",(?=/|#|http)", a.routes) if r.strip()] or [a.url]
    res = asyncio.run(run(urls, a.max, a.engine, a.first, urljoin(a.url, a.door) if a.door else "", tuple(h for h in HOMES if h in a.homes), a.budget))
    fails, looks = judge(res)
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "probe.md").write_text(report(a.url, res, fails, looks), encoding="utf-8")
    slim = {"url": a.url, "routes": [urlsplit(u).path or "/" for u in urls], "homes": res["homes"], "away": res["away"], "fails": fails, "looks": looks}
    (out / "probe.json").write_text(json.dumps(slim, ensure_ascii=False, indent=1), encoding="utf-8")
    for f in fails[:30]:
        print(f"[FAIL] {f['route']} {f['view']} {f['rule']}: {f['what']}")
    if len(fails) > 30:
        print(f"... and {len(fails) - 30} more")
    for f in looks[:12]:
        print(f"[look] {f['route']} {f['view']} {f['rule']}: {f['what'][:200]}")
    for h, w in res["away"].items():
        print(f"[not opened] {h}: {w}")
    print(f"\n{len(fails)} FAIL, {len(looks)} to look at. Read {out / 'probe.md'}")
    return 1 if fails else 0


if __name__ == "__main__":
    raise SystemExit(main())
