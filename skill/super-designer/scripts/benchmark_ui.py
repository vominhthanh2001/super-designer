#!/usr/bin/env python3
"""Super-Designer Depth-2 UTF-8 Multi-Tab & Multi-Route Dual-Engine Benchmark (`benchmark_ui.py`).
Combines Google Chrome + Microsoft Edge (4x CPU) FPS & layout stress with trap-free live checks:
  1. Depth-2 BFS tab & same-origin multi-route <a href> crawl (top-level tabs, sidebar/drawer <Link>s,
     explicit --routes, nested sub-tabs, Unicode/Vietnamese labels) across Desktop (1440x900) & Mobile (390x844).
  2. Full-page mobile ergonomics scan (<44x44px touch targets, <16px inputs) + silent right-edge blowout
     detection under overflow-x:clip (mobile-right-edge-clipped, exempting bounded horizontal scrollers & maps).
  3. Narrow corner position:fixed FAB occlusion detection on 375px (mobile-fixed-fab-occlusion) +
     live clipped-table detection + computed scrolling-blur check.
  4. Text contrast on solid grounds (text over pictures or gradients is left to the eye) and words that
     look meant for developers (a warning only: an API product may use them on purpose)."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import audit_ui  # noqa: E402
import benchmark_core  # noqa: E402

TAB_FULL_PROBE_JS = r"""
(targetW) => {
  const isVis = (el) => {
    if (typeof el.checkVisibility === 'function') {
      try {
        if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      } catch (_) {}
    }
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false;
    if (el.classList.contains('sr-only')) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 1.5 && r.height <= 1.5 && s.overflow === 'hidden') return false;
    return r.width > 1 && r.height > 1;
  };

  const baseW = targetW || window.innerWidth;
  const vh = window.innerHeight;
  const overflowPx = Math.max(0, Math.round(Math.max(document.documentElement.scrollWidth, window.innerWidth) - baseW));

  const scrollingBlurs = [];
  for (const el of document.querySelectorAll('*')) {
    if (!isVis(el)) continue;
    const s = getComputedStyle(el);
    const bf = s.backdropFilter || s.webkitBackdropFilter || 'none';
    if (bf !== 'none' && /(auto|scroll)/.test(s.overflowY + ' ' + s.overflowX)) {
      scrollingBlurs.push(el.tagName.toLowerCase());
    }
  }

  const clippedTables = [];
  if (targetW <= 480) {
    for (const tbl of document.querySelectorAll('table')) {
      if (!isVis(tbl)) continue;
      let wrap = tbl.parentElement;
      while (wrap && wrap !== document.body) {
        const ws = getComputedStyle(wrap);
        if (/(auto|scroll|hidden)/.test(ws.overflowX) && wrap.clientWidth > 0) break;
        wrap = wrap.parentElement;
      }
      if (!wrap) continue;
      const tblW = tbl.scrollWidth;
      const wrapW = Math.min(wrap.clientWidth || baseW, baseW);
      const hasExplicitHint = Boolean(
        wrap.getAttribute('data-scroll-hint') === 'true' ||
        tbl.getAttribute('data-scroll-hint') === 'true' ||
        wrap.closest('[data-scroll-hint="true"]')
      ) || (/(auto|scroll)/.test(getComputedStyle(wrap).overflowX) && [...tbl.querySelectorAll('tr > :first-child')].slice(0, 2).some((c) => getComputedStyle(c).position === 'sticky'));
      if (tblW > wrapW * 1.25 && !hasExplicitHint) {
        let headers = Array.from(tbl.querySelectorAll('thead th'));
        if (!headers.length) headers = Array.from(tbl.querySelectorAll('tr:first-child > *'));
        const wrapRect = wrap.getBoundingClientRect();
        const inView = [];
        const offScreen = [];
        for (const th of headers) {
          if (!isVis(th)) continue;
          const label = (th.innerText || th.getAttribute('aria-label') || '(col)').trim().replace(/\s+/g, ' ');
          const r = th.getBoundingClientRect();
          if (r.right <= wrapRect.right + 16) inView.push(label);
          else offScreen.push(label);
        }
        if (offScreen.length > 0) {
          clippedTables.push({
            tableWidth: Math.round(tblW),
            containerWidth: Math.round(wrapW),
            visibleCols: inView,
            clippedOffRightCols: offScreen,
          });
        }
      }
    }
  }

  // Silent right-edge blowout masked by html/body overflow-x:clip (exempting bounded horizontal scrollers, maps, carousels, closed drawers)
  const rightEdgeClipped = [];
  let maxClippedRight = baseW;
  if (targetW <= 480) {
    const isExemptRightClip = (el, rect) => {
      if (el.closest('svg, canvas, [aria-hidden="true"], [inert], [data-allow-bleed="true"], [aria-roledescription="carousel"]')) {
        return true;
      }
      const es = getComputedStyle(el);
      if (es.pointerEvents === 'none') return true;
      let p = el.parentElement;
      const hasHorizTransform = (tr) => {
        if (!tr || tr === 'none') return false;
        try { return Math.abs(new DOMMatrixReadOnly(tr).m41) > 16; } catch (_) { return false; }
      };
      while (p && p !== document.body && p !== document.documentElement) {
        const ps = getComputedStyle(p);
        if (ps.touchAction === 'none') return true;
        if (/(auto|scroll)/.test(ps.overflowX) && p.tagName !== 'MAIN' && p.tagName !== 'BODY') {
          const pr = p.getBoundingClientRect();
          const isHorizStrip = p.scrollHeight <= p.clientHeight + 4 || pr.height < vh * 0.45;
          if (isHorizStrip && pr.right <= baseW + 4 && p.scrollWidth > p.clientWidth + 2) return true;
        }
        if ((ps.position === 'fixed' || ps.position === 'absolute') && rect.left >= baseW - 2 && hasHorizTransform(ps.transform)) {
          return true;
        }
        p = p.parentElement;
      }
      if ((es.position === 'fixed' || es.position === 'absolute') && rect.left >= baseW - 2 && hasHorizTransform(es.transform)) {
        return true;
      }
      return false;
    };

    const candidates = document.querySelectorAll(
      'main, button, a[href], input, select, textarea, [role="button"], [role="tab"], [role="combobox"], article, section, h1, h2, h3, p, td, th'
    );
    for (const el of candidates) {
      if (!isVis(el)) continue;
      if (el.closest('table')) continue; // tables handled by mobile-table-columns-clipped
      const r = el.getBoundingClientRect();
      if (r.width <= 4 || r.height <= 4) continue;
      if (r.right <= baseW + 6) continue;
      if (isExemptRightClip(el, r)) continue;
      const isInteractive = el.matches('button, a[href], input, select, textarea, [role="button"], [role="tab"], [role="combobox"]');
      const txt = (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().replace(/\s+/g, ' ');
      if (!isInteractive && !txt) continue;
      if (r.right > maxClippedRight) maxClippedRight = Math.round(r.right);
      rightEdgeClipped.push({
        interactive: isInteractive,
        tag: el.tagName.toLowerCase(),
        label: txt.slice(0, 28),
        left: Math.round(r.left),
        right: Math.round(r.right),
      });
    }
    // Sort interactive controls first so samples immediately show lost buttons/links
    rightEdgeClipped.sort((a, b) => (b.interactive - a.interactive) || (b.right - a.right));
  }

  // Narrow corner position:fixed FAB occlusion check (exempts full-width nav/cart docks >=65% viewport width)
  const probeFixedFabOcclusion = (scrollPhase) => {
    const hits = [];
    if (targetW > 480) return hits;
    const fabs = [];
    for (const el of document.querySelectorAll('*')) {
      if (!isVis(el)) continue;
      const s = getComputedStyle(el);
      if (s.position !== 'fixed') continue;
      if (s.pointerEvents === 'none') continue;
      if (el.closest('[role="dialog"], [role="alertdialog"], [role="listbox"], [aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) continue;
      if (r.width >= baseW * 0.65 || r.height >= vh * 0.25) continue;
      if (r.right <= 0 || r.left >= baseW || r.bottom <= 0 || r.top >= vh) continue;
      // Skip child fixed elements nested inside a full-width fixed header/bar
      let anc = el.parentElement;
      let insideWideFixed = false;
      while (anc && anc !== document.body) {
        const as = getComputedStyle(anc);
        if (as.position === 'fixed' && anc.getBoundingClientRect().width >= baseW * 0.65) {
          insideWideFixed = true;
          break;
        }
        anc = anc.parentElement;
      }
      if (!insideWideFixed) fabs.push({ el, r });
    }
    // Keep outermost FAB roots only
    const rootFabs = fabs.filter((f) => !fabs.some((o) => o.el !== f.el && o.el.contains(f.el)));
    for (const { el: fab, r } of rootFabs) {
      const pts = [
        [r.left + r.width * 0.5, r.top + r.height * 0.5],
        [r.left + r.width * 0.22, r.top + r.height * 0.22],
        [r.left + r.width * 0.78, r.top + r.height * 0.22],
        [r.left + r.width * 0.22, r.top + r.height * 0.78],
        [r.left + r.width * 0.78, r.top + r.height * 0.78],
      ];
      const coveredSet = new Set();
      for (const [px, py] of pts) {
        if (px < 1 || px > baseW - 1 || py < 1 || py > vh - 1) continue;
        const stack = document.elementsFromPoint(px, py);
        for (const under of stack) {
          if (fab === under || fab.contains(under) || under.contains(fab)) continue;
          const us = getComputedStyle(under);
          if (us.position === 'fixed') continue;
          if (under.matches('button, a[href], input, select, [role="tab"], [role="combobox"]')) {
            const lbl = (under.innerText || under.getAttribute('aria-label') || under.tagName).trim().slice(0, 26);
            coveredSet.add(`ctrl:${lbl}`);
            break;
          }
          // Direct text-node Range overlap check (catches covered prices, totals, footer copy)
          let hitText = null;
          for (const node of under.childNodes) {
            if (node.nodeType !== 3) continue;
            const raw = (node.textContent || '').trim();
            if (!raw) continue;
            const rng = document.createRange();
            rng.selectNodeContents(node);
            for (const tr of rng.getClientRects()) {
              const ow = Math.min(r.right, tr.right) - Math.max(r.left, tr.left);
              const oh = Math.min(r.bottom, tr.bottom) - Math.max(r.top, tr.top);
              if (ow >= 6 && oh >= 6) {
                hitText = raw.slice(0, 26);
                break;
              }
            }
            if (hitText) break;
          }
          if (hitText) {
            coveredSet.add(`text:${hitText}`);
            break;
          }
        }
      }
      if (coveredSet.size > 0) {
        hits.push({
          phase: scrollPhase,
          fab: (fab.innerText || fab.getAttribute('aria-label') || fab.tagName).trim().replace(/\s+/g, ' ').slice(0, 28),
          size: `${Math.round(r.width)}x${Math.round(r.height)}`,
          covers: Array.from(coveredSet).slice(0, 4),
        });
      }
    }
    return hits;
  };

  let fabOcclusionTop = [];
  let fabOcclusionBottom = [];
  let isScrollableY = false;
  if (targetW <= 480) {
    const prevY = window.scrollY;
    const maxY = Math.max(0, document.documentElement.scrollHeight - vh);
    isScrollableY = maxY > 40;
    window.scrollTo({ top: 0, behavior: 'instant' });
    fabOcclusionTop = probeFixedFabOcclusion('top');
    if (isScrollableY) {
      window.scrollTo({ top: maxY, behavior: 'instant' });
      fabOcclusionBottom = probeFixedFabOcclusion('bottom');
    } else {
      fabOcclusionBottom = fabOcclusionTop;
    }
    window.scrollTo({ top: prevY, behavior: 'instant' });
  }

  // Short atomic <code> wrap advisory (e.g. ORD-2612-001 wrapping across 2 lines; ignores long URLs/hashes/phrases)
  const wrappedAtomicCodes = [];
  if (targetW <= 480) {
    for (const c of document.querySelectorAll('code')) {
      if (!isVis(c)) continue;
      const txt = (c.innerText || '').trim();
      if (txt.length < 3 || txt.length > 24 || /[\s/]/.test(txt)) continue;
      const rng = document.createRange();
      rng.selectNodeContents(c);
      const rects = Array.from(rng.getClientRects()).filter((cr) => cr.width > 1 && cr.height > 1);
      if (rects.length > 1) {
        const distinctLines = new Set(rects.map((cr) => Math.round(cr.top / 4)));
        if (distinctLines.size > 1) wrappedAtomicCodes.push(txt);
      }
    }
  }

  const sub44 = [];
  const sub16 = [];
  if (targetW <= 480) {
    for (const el of document.querySelectorAll('button, a, [role="tab"], input, select, textarea')) {
      if (!isVis(el)) continue;
      if (el.hasAttribute('data-dense-control') || el.closest('[data-dense-control]')) continue;
      if (el.tagName === 'INPUT' && ['checkbox', 'radio', 'range'].includes(el.type)) continue;
      const r = el.getBoundingClientRect();
      if (r.right < 0 || r.left > baseW + 2) continue;
      const hit = ((b) => { const s = getComputedStyle(el, "::after"), on = s.content !== "none" && s.position === "absolute"; const h = Math.max(b.height, on ? parseFloat(s.height) || 0 : 0), w = Math.max(b.width, on ? parseFloat(s.width) || 0 : 0); return { h, w }; })(r); // a small button may have a larger reach
      if (hit.h < 43 || hit.w < 43) {
        if (el.tagName === 'A' && el.closest('p, li')) continue;
        if (el.tagName === 'INPUT' && el.parentElement && el.parentElement.getBoundingClientRect().height >= 43.5) continue;
        sub44.push({
          label: (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 26),
          size: `${Math.round(r.width)}x${Math.round(r.height)}`,
        });
      }
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
        const fs = parseFloat(getComputedStyle(el).fontSize || '16');
        if (fs < 15.5) sub16.push({ placeholder: (el.placeholder || el.tagName).slice(0, 24), fontSize: fs });
      }
    }
  }

  // Text contrast (WCAG AA) where the ground is a solid colour we can work out
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const memo = new Map();
  const rgba = (c) => {
    if (memo.has(c)) return memo.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
    memo.set(c, v); return v;
  };
  const over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3]));
  const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const lowContrast = [], devWords = [];
  const DEV = /\b(localhost|endpoint|mock data|lorem ipsum|TODO|undefined|NaN|null)\b|\[object Object\]|\b(?:GET|POST|PUT|PATCH)\b(?= )|dữ liệu giả|máy chủ thật|bản chạy trình duyệt/;
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const raw = texts.currentNode.textContent.trim(), el = texts.currentNode.parentElement;
    if (raw.length < 2 || !el || el.closest('script,style,noscript,svg,[aria-hidden="true"],[inert]') || !isVis(el)) continue;
    const m = raw.match(DEV);
    if (m && !el.closest('code,pre,kbd,samp') && devWords.length < 6) devWords.push(raw.slice(0, 60));
    if (el.closest(':disabled,[aria-disabled="true"]')) continue;
    const s = getComputedStyle(el);
    if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)' || s.backgroundClip === 'text' || s.mixBlendMode !== 'normal') continue;
    const layers = []; let q = el, ok = true, fade = 1, base = null;
    while (q) {
      const qs = getComputedStyle(q);
      if (qs.backgroundImage !== 'none' || qs.filter !== 'none') { ok = false; break; }
      fade *= parseFloat(qs.opacity);
      const b = rgba(qs.backgroundColor);
      if (b[3] >= 0.99) { base = b.slice(0, 3); break; }
      if (b[3] > 0) layers.push(b);
      if (/absolute|fixed/.test(qs.position)) { ok = false; break; }
      q = q.parentElement;
    }
    if (!ok || fade < 0.99) continue;
    let bg = base || [255, 255, 255];
    for (const l of layers.reverse()) bg = over(l, bg);
    const fg = over(rgba(s.color), bg), a = lum(fg), b2 = lum(bg);
    const ratio = (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05);
    const px = parseFloat(s.fontSize), large = px >= 24 || (px >= 18.66 && parseInt(s.fontWeight, 10) >= 700);
    if (ratio < (large ? 3 : 4.5) - 0.05) lowContrast.push({ text: raw.slice(0, 28), ratio: Math.round(ratio * 100) / 100 });
  }

  return {
    lowContrastCount: lowContrast.length,
    lowContrastSamples: lowContrast.sort((a, b) => a.ratio - b.ratio).slice(0, 4),
    devWords,
    overflowPx,
    scrollingBlurCount: scrollingBlurs.length,
    clippedTables,
    rightEdgeClippedCount: rightEdgeClipped.length,
    maxClippedRight,
    rightEdgeClippedSamples: rightEdgeClipped.slice(0, 4),
    fabOcclusionTop,
    fabOcclusionBottom,
    isScrollableY,
    wrappedAtomicCodes: wrappedAtomicCodes.slice(0, 4),
    sub44Count: sub44.length,
    sub44Samples: sub44.slice(0, 5),
    sub16Count: sub16.length,
    sub16Samples: sub16.slice(0, 4),
  };
}
"""

DISCOVER_VISIBLE_NAV_JS = r"""
() => {
  const seenKeys = new Set();
  const items = [];
  const curOrigin = window.location.origin;
  const UNSAFE_HREF = /\/(logout|sign-?out|dang-?xuat|delete|remove|api)\b/i;

  const scopes = document.querySelectorAll(
    'header nav button, header nav a[href], header [role="tab"], aside nav button, aside nav a[href], nav[aria-label] button, nav[aria-label] a[href], [role="tablist"] [role="tab"], [role="dialog"] nav button, [role="dialog"] nav a[href]'
  );
  for (const el of scopes) {
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 12 || r.height < 12) continue;

    const raw = (el.innerText || el.getAttribute('aria-label') || '').trim().split('\n')[0].trim();
    const txt = raw.replace(/\s+\d+$/, '').trim();

    if (el.tagName === 'A' && el.hasAttribute('href')) {
      const rawHref = (el.getAttribute('href') || '').trim();
      if (!rawHref || (rawHref.startsWith('#') && !rawHref.startsWith('#/')) || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) continue;
      if (el.target === '_blank' || el.hasAttribute('download')) continue;
      let parsed;
      try { parsed = new URL(el.href, curOrigin); } catch (_) { continue; }
      if (parsed.origin !== curOrigin) continue;
      const normPath = (parsed.pathname.replace(/\/+$/, '') || '/') + parsed.search;
      const routePath = rawHref.startsWith('#/') ? `${normPath}${parsed.hash}` : normPath;
      if (UNSAFE_HREF.test(routePath)) continue;
      // Ignore hash-only jumps on the same path (preserve #/... hash-router paths)
      const curNorm = (window.location.pathname.replace(/\/+$/, '') || '/') + window.location.search;
      if (!rawHref.startsWith('#/') && normPath === curNorm && parsed.hash) continue;
      const key = `link:${routePath}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        items.push({ kind: 'link', label: txt || routePath, href: parsed.href, key: routePath });
      }
      continue;
    }

    if (!txt || txt.length > 26 || /^\d+$/.test(txt)) continue;
    if (/^(jump|search|save|add|new|export|import|display|all\s|cart|manifest|box office|back to|open\s|play|pause|\+)/i.test(txt)) continue;
    const key = `tab:${txt}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      items.push({ kind: 'tab', label: txt, href: '', key: txt });
    }
  }
  return items.slice(0, 10);
}
"""


def _open_mobile_drawer_if_needed(page, tab_label: str | None = None, href_path: str | None = None) -> bool:
    if tab_label:
        q = json.dumps(tab_label, ensure_ascii=False)
        direct = page.locator(f"nav button:has-text({q}):visible, nav a:has-text({q}):visible, [role='tab']:has-text({q}):visible").first
        if direct.count() > 0:
            return False
    if href_path:
        q_href = json.dumps(href_path, ensure_ascii=False)
        direct_a = page.locator(f"nav a[href={q_href}]:visible").first
        if direct_a.count() > 0:
            return False
    for sel in (
        "header button[aria-label*='menu' i]:visible",
        "header button[aria-label*='nav' i]:visible",
        "header button[aria-expanded='false']:visible",
    ):
        btn = page.locator(sel).first
        if btn.count() > 0:
            btn.click()
            page.wait_for_timeout(260)
            return True
    return False


def _click_nav_item(page, item: dict[str, str], is_mobile: bool) -> bool:
    kind = item.get("kind", "tab")
    label = item.get("label", "")
    href = item.get("href", "")
    key = item.get("key", label)

    if is_mobile:
        _open_mobile_drawer_if_needed(page, tab_label=label, href_path=key if kind == "link" else None)

    if kind == "link" and href:
        q_key = json.dumps(key, ensure_ascii=False)
        q_lbl = json.dumps(label, ensure_ascii=False)
        for sel in (
            f"[role='dialog'] nav a[href={q_key}]:visible",
            f"aside nav a[href={q_key}]:visible",
            f"header nav a[href={q_key}]:visible",
            f"nav a[href={q_key}]:visible",
            f"[role='dialog'] nav a:has-text({q_lbl}):visible",
            f"aside nav a:has-text({q_lbl}):visible",
            f"nav a:has-text({q_lbl}):visible",
        ):
            loc = page.locator(sel).first
            if loc.count() > 0:
                try:
                    loc.click(timeout=3000)
                    try:
                        page.wait_for_load_state("networkidle", timeout=3500)
                    except Exception:
                        pass
                    page.wait_for_timeout(320)
                    return True
                except Exception:
                    continue
        # Fallback for route links hidden inside dynamic menus
        try:
            page.goto(href, wait_until="networkidle", timeout=15000)
            page.wait_for_timeout(320)
            return True
        except Exception:
            return False

    q = json.dumps(label, ensure_ascii=False)
    for sel in (
        f"[role='dialog'] nav button:has-text({q}):visible",
        f"[role='dialog'] button:has-text({q}):visible",
        f"aside nav button:has-text({q}):visible",
        f"header nav button:has-text({q}):visible",
        f"header button:has-text({q}):visible",
        f"nav button:has-text({q}):visible",
        f"nav a:has-text({q}):visible",
        f"[role='tab']:has-text({q}):visible",
    ):
        loc = page.locator(sel).first
        if loc.count() > 0:
            try:
                loc.click(timeout=3000)
                page.wait_for_timeout(340)
                return True
            except Exception:
                continue
    return False


def _record_probe(
    page,
    target_w: int,
    is_mobile: bool,
    engine_name: str,
    label: str,
    clicked: bool,
    tabs_out: list[dict[str, Any]],
    issues: list[dict[str, Any]],
) -> None:
    res = page.evaluate(TAB_FULL_PROBE_JS, target_w)
    res["tab"] = label
    res["engine"] = engine_name
    res["navClicked"] = clicked
    tabs_out.append(res)
    if not clicked:
        issues.append({"severity": "WARN", "rule_id": "tab-click-failed", "tab": f"{engine_name}:{label}", "metric": f"Could not navigate to '{label}' at {target_w}px"})
        return
    if res["overflowPx"] > 1:
        issues.append({"severity": "FAIL", "rule_id": f"{'mobile' if is_mobile else 'desktop'}-tab-horizontal-overflow", "tab": f"{engine_name}:{label}", "metric": f"overflow={res['overflowPx']}px at {target_w}px"})
    if res["scrollingBlurCount"] > 0:
        issues.append({"severity": "FAIL", "rule_id": "scrolling-blur-trap", "tab": f"{engine_name}:{label}", "metric": f"{res['scrollingBlurCount']} scrolling containers with backdrop-filter"})
    if res["lowContrastCount"] > 0:
        issues.append({"severity": "FAIL", "rule_id": "text-contrast", "tab": f"{engine_name}:{label}", "metric": f"{res['lowContrastCount']} texts under WCAG AA at {target_w}px (samples: {res['lowContrastSamples'][:3]})"})
    if res["devWords"]:
        issues.append({"severity": "WARN", "rule_id": "developer-words-on-screen", "tab": f"{engine_name}:{label}", "metric": f"visible text that looks meant for developers: {res['devWords'][:3]}"})
    if is_mobile:
        if res["rightEdgeClippedCount"] > 0:
            issues.append({
                "severity": "FAIL",
                "rule_id": "mobile-right-edge-clipped",
                "tab": f"{engine_name}:{label}",
                "metric": f"{res['rightEdgeClippedCount']} elements clipped past {target_w}px right edge (maxRight={res['maxClippedRight']}px, samples: {res['rightEdgeClippedSamples'][:3]})",
            })
        if res["fabOcclusionBottom"]:
            issues.append({
                "severity": "FAIL",
                "rule_id": "mobile-fixed-fab-occlusion",
                "tab": f"{engine_name}:{label}",
                "metric": f"corner fixed widget occludes content at scroll=bottom/unscrollable: {res['fabOcclusionBottom'][:2]}",
            })
        elif res["fabOcclusionTop"]:
            issues.append({
                "severity": "WARN",
                "rule_id": "mobile-fixed-fab-occlusion",
                "tab": f"{engine_name}:{label}",
                "metric": f"corner fixed widget occludes content at scroll=0: {res['fabOcclusionTop'][:2]}",
            })
        for ct in res["clippedTables"]:
            issues.append({
                "severity": "FAIL",
                "rule_id": "mobile-table-columns-clipped",
                "tab": f"{engine_name}:{label}",
                "metric": f"table {ct['tableWidth']}px in {ct['containerWidth']}px — visible={ct['visibleCols']} | clippedOffRight={ct['clippedOffRightCols']}",
            })
        if res["sub44Count"] > 0:
            issues.append({"severity": "FAIL", "rule_id": "mobile-fullpage-touch-target-small", "tab": f"{engine_name}:{label}", "metric": f"{res['sub44Count']} controls <44x44px (samples: {res['sub44Samples'][:3]})"})
        if res["sub16Count"] > 0:
            issues.append({"severity": "FAIL", "rule_id": "mobile-fullpage-input-zoom", "tab": f"{engine_name}:{label}", "metric": f"{res['sub16Count']} inputs <16px (samples: {res['sub16Samples'][:3]})"})
        if res["wrappedAtomicCodes"]:
            issues.append({"severity": "WARN", "rule_id": "mobile-atomic-code-wrap", "tab": f"{engine_name}:{label}", "metric": f"short atomic <code> wrapped mid-token: {res['wrappedAtomicCodes']}"})


def _norm_route(raw: str) -> str:
    parts = urlsplit(raw)
    path = parts.path.rstrip("/") or "/"
    q = f"?{parts.query}" if parts.query else ""
    h = f"#{parts.fragment}" if parts.fragment.startswith("/") else ""
    return f"{path}{q}{h}"


def _crawl_viewport(
    page,
    url: str,
    target_w: int,
    is_mobile: bool,
    engine_name: str,
    extra_routes: list[str] | None = None,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    tabs_out: list[dict[str, Any]] = []
    issues: list[dict[str, Any]] = []
    visited: set[str] = set()

    def discover_with_drawer() -> list[dict[str, str]]:
        found: list[dict[str, str]] = page.evaluate(DISCOVER_VISIBLE_NAV_JS)
        if is_mobile and len(found) <= 1:
            if _open_mobile_drawer_if_needed(page):
                drawer_items: list[dict[str, str]] = page.evaluate(DISCOVER_VISIBLE_NAV_JS)
                seen_k = {(x["kind"], x["key"]) for x in found}
                for di in drawer_items:
                    if (di["kind"], di["key"]) not in seen_k:
                        found.append(di)
                        seen_k.add((di["kind"], di["key"]))
                page.keyboard.press("Escape")
                page.wait_for_timeout(220)
        return found

    top_items = discover_with_drawer()
    cur_route = _norm_route(page.url or url)

    if not top_items:
        visited.add(f"link:{cur_route}")
        _record_probe(page, target_w, is_mobile, engine_name, cur_route if cur_route != "/" else "(landing)", True, tabs_out, issues)
    else:
        first_item = top_items[0]
        first_matches_cur = first_item["kind"] == "tab" or _norm_route(first_item["key"]) == cur_route
        first_id = f"{first_item['kind']}:{first_item['key']}"
        visited.add(f"link:{cur_route}")
        if first_matches_cur:
            visited.add(first_id)
            _record_probe(page, target_w, is_mobile, engine_name, first_item["label"], True, tabs_out, issues)
        else:
            _record_probe(page, target_w, is_mobile, engine_name, cur_route if cur_route != "/" else "(landing)", True, tabs_out, issues)

        for idx, item in enumerate(top_items):
            item_id = f"{item['kind']}:{item['key']}"
            if idx > 0 or not first_matches_cur:
                if item_id in visited:
                    continue
                visited.add(item_id)
                ok = _click_nav_item(page, item, is_mobile=is_mobile)
                if not ok:
                    if not _click_nav_item(page, first_item, is_mobile=is_mobile):
                        page.goto(url, wait_until="networkidle", timeout=15000)
                        page.wait_for_timeout(320)
                    ok = _click_nav_item(page, item, is_mobile=is_mobile)
                if ok and item["kind"] == "link":
                    visited.add(f"link:{_norm_route(page.url or item['href'])}")
                _record_probe(page, target_w, is_mobile, engine_name, item["label"], ok, tabs_out, issues)
                if not ok:
                    continue

            sub_items = discover_with_drawer()
            top_ids = {f"{x['kind']}:{x['key']}" for x in top_items}
            for sub in sub_items:
                sub_id = f"{sub['kind']}:{sub['key']}"
                if sub_id in visited or sub_id in top_ids:
                    continue
                visited.add(sub_id)
                ok_sub = _click_nav_item(page, sub, is_mobile=is_mobile)
                if ok_sub and sub["kind"] == "link":
                    visited.add(f"link:{_norm_route(page.url or sub['href'])}")
                _record_probe(page, target_w, is_mobile, engine_name, f"{item['label']} > {sub['label']}", ok_sub, tabs_out, issues)

    # Explicit multi-route crawl (--routes "/,/admin/orders,/track/ORD-001")
    origin = f"{urlsplit(url).scheme}://{urlsplit(url).netloc}"
    for rpath in extra_routes or []:
        raw_rel = rpath if rpath.startswith("/") else "/" + rpath
        norm = _norm_route(raw_rel)
        if f"link:{norm}" in visited:
            continue
        visited.add(f"link:{norm}")
        full_u = urljoin(origin + "/", raw_rel.lstrip("/"))
        ok_r = True
        try:
            page.goto(full_u, wait_until="networkidle", timeout=15000)
            page.wait_for_timeout(340)
            visited.add(f"link:{_norm_route(page.url or full_u)}")
        except Exception:
            ok_r = False
        _record_probe(page, target_w, is_mobile, engine_name, norm, ok_r, tabs_out, issues)
        if not ok_r:
            continue
        # Also discover route-local nav links/tabs inside newly entered layout shells (e.g. /admin/*)
        shell_items = discover_with_drawer()
        for si in shell_items:
            sid = f"{si['kind']}:{si['key']}"
            if sid in visited:
                continue
            visited.add(sid)
            ok_si = _click_nav_item(page, si, is_mobile=is_mobile)
            if ok_si and si["kind"] == "link":
                visited.add(f"link:{_norm_route(page.url or si['href'])}")
            _record_probe(page, target_w, is_mobile, engine_name, f"{norm} > {si['label']}", ok_si, tabs_out, issues)

    return tabs_out, issues


def audit_all_tabs(url: str, engines: list[str] | None = None, extra_routes: list[str] | None = None) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    crawl_engines = engines or ["chrome"]
    report: dict[str, Any] = {"desktop_tabs": [], "mobile_tabs": [], "tabs": [], "issues": []}
    with sync_playwright() as p:
        for eng in crawl_engines:
            kit, opts, why = benchmark_core.engine_launch(p, eng)
            if why or (eng == "msedge" and "executable_path" not in opts):
                continue
            browser = kit.launch(**opts)

            cd = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            pd = cd.new_page()
            pd.goto(url, wait_until="networkidle", timeout=20000)
            pd.wait_for_timeout(420)
            dtabs, dissues = _crawl_viewport(pd, url, 1440, is_mobile=False, engine_name=eng, extra_routes=extra_routes)
            cd.close()

            cm = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pm = cm.new_page()
            pm.goto(url, wait_until="networkidle", timeout=20000)
            pm.wait_for_timeout(420)
            mtabs, missues = _crawl_viewport(pm, url, 390, is_mobile=True, engine_name=eng, extra_routes=extra_routes)
            cm.close()
            browser.close()

            report["desktop_tabs"].extend(dtabs)
            report["mobile_tabs"].extend(mtabs)
            report["issues"].extend(dissues + missues)
        report["tabs"] = report["mobile_tabs"]
    return report


def run_self_test() -> None:
    benchmark_core.run_self_test()
    audit_ui.run_self_test()
    assert json.dumps("Đi chợ", ensure_ascii=False) == '"Đi chợ"'
    print("SELF-TEST PASSED: benchmark_ui.py v0.2.0 (Chrome + Edge, multi-route crawl, clipping, contrast, developer words).")


def main() -> int:
    parser = argparse.ArgumentParser(description="Super-Designer Depth-2 Multi-Tab & Multi-Route Dual-Engine Benchmark")
    parser.add_argument("--url", action="append", default=[])
    parser.add_argument("--routes", default="", help="Comma-separated extra relative routes to crawl against the first --url origin (e.g. /,/admin/orders,/track/ORD-001)")
    parser.add_argument("--project-dir", default="")
    parser.add_argument("--engines", default="chrome,msedge")
    parser.add_argument("--viewports", default="desktop,mobile")
    parser.add_argument("--duration-ms", type=int, default=1000)
    parser.add_argument("--cpu-throttle", type=int, default=4)
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return 0
    if not args.url:
        parser.error("Provide at least one --url (or --self-test)")

    engines = [e.strip().lower() for e in args.engines.split(",") if e.strip()]
    viewports = [v.strip().lower() for v in args.viewports.split(",") if v.strip()]
    extra_routes = [r.strip() for r in args.routes.split(",") if r.strip()]

    static_rep = audit_ui.audit_project(Path(args.project_dir)) if args.project_dir else None
    rt_urls = list(args.url)
    if extra_routes and args.url:
        origin = f"{urlsplit(args.url[0]).scheme}://{urlsplit(args.url[0]).netloc}"
        seen_norm = {_norm_route(u) for u in rt_urls}
        for rpath in extra_routes:
            raw_rel = rpath if rpath.startswith("/") else "/" + rpath
            n = _norm_route(raw_rel)
            if n not in seen_norm and len(rt_urls) < 6:
                seen_norm.add(n)
                rt_urls.append(urljoin(origin + "/", raw_rel.lstrip("/")))
    rt_rep = benchmark_core.run_engine_benchmark(rt_urls, engines, viewports, args.duration_ms, args.cpu_throttle, first_only=tuple(engines[1:]))

    multi_tab: dict[str, Any] = {}
    any_fail = any(rt_rep["targets"][u]["summary"]["fail_count"] > 0 for u in rt_urls)
    for idx, u in enumerate(args.url):
        mt = audit_all_tabs(u, engines=engines[:1], extra_routes=extra_routes if idx == 0 else None)
        multi_tab[u] = mt
        if any(i["severity"] == "FAIL" for i in mt["issues"]):
            any_fail = True
    if static_rep and (static_rep["error_count"] > 0 or static_rep["warn_count"] > 0):
        any_fail = True

    combined = {"static_audit": static_rep, "dual_engine": rt_rep, "depth2_all_tabs": multi_tab}
    if args.json:
        print(json.dumps(combined, indent=2, ensure_ascii=False))
    else:
        if static_rep:
            print(f"[STATIC] {static_rep['files_scanned']} files | {static_rep['error_count']}E / {static_rep['warn_count']}W")
        print(benchmark_core.format_markdown_report(rt_rep))
        print("\n## 4. Depth-2 Multi-Tab & Multi-Route Desktop & Mobile Parity (1440x900 & 390x844)")
        for u, mt in multi_tab.items():
            d_names = [f"{t['engine']}:{t['tab']}" for t in mt["desktop_tabs"]]
            m_names = [f"{t['engine']}:{t['tab']}" for t in mt["mobile_tabs"]]
            print(f"- **{u}** Desktop views ({len(d_names)}): {', '.join(d_names[:14])}{'...' if len(d_names) > 14 else ''}")
            print(f"- **{u}** Mobile views ({len(m_names)}): {', '.join(m_names[:14])}{'...' if len(m_names) > 14 else ''}")
            if not mt["issues"]:
                print("  - PASS: no clipping, occlusion, clipped tables, small targets, small inputs, scrolling blurs, low contrast or overflow in any view.")
            else:
                for iss in mt["issues"]:
                    print(f"  - [{iss['severity']}] `{iss['rule_id']}` (view `{iss['tab']}`): {iss['metric']}")
        print("\nThis measures engineering only. Design is judged by /super-designer-critique, usefulness by walking 3 real tasks.")
    return 1 if any_fail else 0


if __name__ == "__main__":
    raise SystemExit(main())
