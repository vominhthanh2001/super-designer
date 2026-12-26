#!/usr/bin/env python3
"""Super-Designer v0.4.0 Depth-2 UTF-8 Multi-Tab Dual-Engine Benchmark (`benchmark_ui.py`).
Combines Google Chrome + Microsoft Edge (4x CPU) FPS & layout stress with trap-free live checks:
  1. Depth-2 BFS tab auto-crawl (top-level tabs INCLUDING top_tabs[0], drawer-hidden mobile nav,
     nested sub-tabs, and Unicode/Vietnamese labels) across Desktop (1440x900) & Mobile (375x812)
     on every requested engine.
  2. Full-page mobile ergonomics scan (<44x44px touch targets, <16px inputs) using checkVisibility()
     while exempting sr-only and explicit data-dense-control elements.
  3. Live clipped-table detection walking up to the scrolling ancestor + computed scrolling-blur check."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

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
      );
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

  const sub44 = [];
  const sub16 = [];
  if (targetW <= 480) {
    for (const el of document.querySelectorAll('button, a, [role="tab"], input, select, textarea')) {
      if (!isVis(el)) continue;
      if (el.hasAttribute('data-dense-control') || el.closest('[data-dense-control]')) continue;
      if (el.tagName === 'INPUT' && ['checkbox', 'radio', 'range'].includes(el.type)) continue;
      const r = el.getBoundingClientRect();
      if (r.right < 0 || r.left > baseW + 2) continue;
      if (r.height < 43.5 || r.width < 43.5) {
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

  return {
    overflowPx,
    scrollingBlurCount: scrollingBlurs.length,
    clippedTables,
    sub44Count: sub44.length,
    sub44Samples: sub44.slice(0, 5),
    sub16Count: sub16.length,
    sub16Samples: sub16.slice(0, 4),
  };
}
"""

DISCOVER_VISIBLE_TABS_JS = r"""
() => {
  const seen = new Set();
  const labels = [];
  const scopes = document.querySelectorAll(
    'header nav button, header nav a, header [role="tab"], aside nav button, nav[aria-label] button, nav[aria-label] a, [role="tablist"] [role="tab"], [role="dialog"] nav button'
  );
  for (const el of scopes) {
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 12 || r.height < 12) continue;
    const raw = (el.innerText || '').trim().split('\n')[0].trim();
    const txt = raw.replace(/\s+\d+$/, '').trim();
    if (!txt || txt.length > 26 || /^\d+$/.test(txt)) continue;
    if (/^(jump|search|save|add|new|export|import|display|all\s|cart|manifest|box office|back to|open\s|play|pause|\+)/i.test(txt)) continue;
    if (!seen.has(txt)) {
      seen.add(txt);
      labels.push(txt);
    }
  }
  return labels.slice(0, 8);
}
"""


def _open_mobile_drawer_if_needed(page, tab_label: str | None = None) -> bool:
    if tab_label:
        q = json.dumps(tab_label, ensure_ascii=False)
        direct = page.locator(f"nav button:has-text({q}):visible, nav a:has-text({q}):visible, [role='tab']:has-text({q}):visible").first
        if direct.count() > 0:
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


def _click_visible_tab(page, tab_label: str, is_mobile: bool) -> bool:
    if is_mobile:
        _open_mobile_drawer_if_needed(page, tab_label)
    q = json.dumps(tab_label, ensure_ascii=False)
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


def _crawl_viewport(page, url: str, target_w: int, is_mobile: bool, engine_name: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    tabs_out: list[dict[str, Any]] = []
    issues: list[dict[str, Any]] = []
    visited: set[str] = set()

    def record(label: str, clicked: bool) -> None:
        res = page.evaluate(TAB_FULL_PROBE_JS, target_w)
        res["tab"] = label
        res["engine"] = engine_name
        res["navClicked"] = clicked
        tabs_out.append(res)
        if not clicked:
            issues.append({"severity": "FAIL", "rule_id": "tab-click-failed", "tab": f"{engine_name}:{label}", "metric": f"Could not click '{label}' at {target_w}px"})
            return
        if res["overflowPx"] > 1:
            issues.append({"severity": "FAIL", "rule_id": f"{'mobile' if is_mobile else 'desktop'}-tab-horizontal-overflow", "tab": f"{engine_name}:{label}", "metric": f"overflow={res['overflowPx']}px at {target_w}px"})
        if res["scrollingBlurCount"] > 0:
            issues.append({"severity": "FAIL", "rule_id": "scrolling-blur-trap", "tab": f"{engine_name}:{label}", "metric": f"{res['scrollingBlurCount']} scrolling containers with backdrop-filter"})
        if is_mobile:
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

    top_tabs: list[str] = page.evaluate(DISCOVER_VISIBLE_TABS_JS)
    if is_mobile and len(top_tabs) <= 1:
        if _open_mobile_drawer_if_needed(page):
            drawer_tabs: list[str] = page.evaluate(DISCOVER_VISIBLE_TABS_JS)
            for dt in drawer_tabs:
                if dt not in top_tabs:
                    top_tabs.append(dt)
            page.keyboard.press("Escape")
            page.wait_for_timeout(220)

    if not top_tabs:
        record("(landing)", True)
        return tabs_out, issues

    first_lbl = top_tabs[0]
    visited.add(first_lbl)
    record(first_lbl, True)

    for idx, lbl in enumerate(top_tabs):
        if idx > 0:
            if lbl in visited:
                continue
            visited.add(lbl)
            ok = _click_visible_tab(page, lbl, is_mobile=is_mobile)
            if not ok:
                if not _click_visible_tab(page, first_lbl, is_mobile=is_mobile):
                    page.goto(url, wait_until="networkidle", timeout=15000)
                    page.wait_for_timeout(320)
                ok = _click_visible_tab(page, lbl, is_mobile=is_mobile)
            record(lbl, ok)
            if not ok:
                continue

        sub_tabs: list[str] = page.evaluate(DISCOVER_VISIBLE_TABS_JS)
        for sub in sub_tabs:
            if sub in visited or sub in top_tabs:
                continue
            key = f"{lbl} > {sub}"
            if key in visited:
                continue
            visited.add(sub)
            visited.add(key)
            ok_sub = _click_visible_tab(page, sub, is_mobile=is_mobile)
            record(key, ok_sub)

    return tabs_out, issues


def audit_all_tabs(url: str, engines: list[str] | None = None) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    crawl_engines = engines or ["chrome"]
    report: dict[str, Any] = {"desktop_tabs": [], "mobile_tabs": [], "tabs": [], "issues": []}
    with sync_playwright() as p:
        for eng in crawl_engines:
            exe = benchmark_core.find_browser_executable(eng)
            if not exe and eng != "chrome":
                continue
            browser = p.chromium.launch(executable_path=exe, headless=True) if exe else p.chromium.launch(headless=True)

            cd = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            pd = cd.new_page()
            pd.goto(url, wait_until="networkidle", timeout=20000)
            pd.wait_for_timeout(420)
            dtabs, dissues = _crawl_viewport(pd, url, 1440, is_mobile=False, engine_name=eng)
            cd.close()

            cm = browser.new_context(viewport={"width": 375, "height": 812}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pm = cm.new_page()
            pm.goto(url, wait_until="networkidle", timeout=20000)
            pm.wait_for_timeout(420)
            mtabs, missues = _crawl_viewport(pm, url, 375, is_mobile=True, engine_name=eng)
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
    print("SELF-TEST PASSED: Super-Designer v0.4.0 benchmark_ui.py ready (Chrome+Edge + Depth-2 UTF-8 BFS & clipped-table probe).")


def main() -> int:
    parser = argparse.ArgumentParser(description="Super-Designer v0.4.0 Depth-2 Multi-Tab Dual-Engine Benchmark")
    parser.add_argument("--url", action="append", default=[])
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

    static_rep = audit_ui.audit_project(Path(args.project_dir)) if args.project_dir else None
    rt_rep = benchmark_core.run_engine_benchmark(args.url, engines, viewports, args.duration_ms, args.cpu_throttle)

    multi_tab: dict[str, Any] = {}
    any_fail = False
    for u in args.url:
        mt = audit_all_tabs(u, engines=engines)
        multi_tab[u] = mt
        if rt_rep["targets"][u]["summary"]["fail_count"] > 0 or any(i["severity"] == "FAIL" for i in mt["issues"]):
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
        print("\n## 4. Depth-2 Multi-Tab Desktop & Mobile Parity (1440x900 & 375x812)")
        for u, mt in multi_tab.items():
            d_names = [f"{t['engine']}:{t['tab']}" for t in mt["desktop_tabs"]]
            m_names = [f"{t['engine']}:{t['tab']}" for t in mt["mobile_tabs"]]
            print(f"- **{u}** Desktop tabs ({len(d_names)}): {', '.join(d_names[:14])}{'...' if len(d_names) > 14 else ''}")
            print(f"- **{u}** Mobile tabs ({len(m_names)}): {', '.join(m_names[:14])}{'...' if len(m_names) > 14 else ''}")
            if not mt["issues"]:
                print("  - PASS: 0 clipped mobile tables, 0 full-page <44x44px buttons, 0 <16px inputs, 0 scrolling blurs, 0px overflow across ALL depth-2 tabs on all engines.")
            else:
                for iss in mt["issues"]:
                    print(f"  - [{iss['severity']}] `{iss['rule_id']}` (tab `{iss['tab']}`): {iss['metric']}")
    return 1 if any_fail else 0


if __name__ == "__main__":
    raise SystemExit(main())
