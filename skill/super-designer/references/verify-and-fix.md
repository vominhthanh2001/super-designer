# Automated Audit & Depth-2 Multi-Tab Verification

Run both canonical Super-Designer v0.4.1 verification scripts (or via the `sd` CLI) — engineered for **zero creative handcuffs and zero false-positive traps**:

```bash
# 1. Fast Static Engineering Audit (exits non-zero on ANY ERROR or WARN)
python scripts/audit_ui.py <project-dir>
# or: sd audit <project-dir>

# 2. Live Chrome + Microsoft Edge Benchmark (4x CPU, Desktop + Mobile, Depth-2 ALL Tabs / Routes)
python scripts/benchmark_ui.py --url <live-url> --project-dir <project-dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4
# For multi-route apps (Next.js / Remix / Router), also pass explicit routes:
# python scripts/benchmark_ui.py --url http://127.0.0.1:3000/ --routes "/,/admin/orders,/track/ORD-001" --project-dir <project-dir>
# or: sd verify <project-dir> <live-url>
```

## What Is Checked Automatically
- **Static (`audit_ui.py`):** WebKit `100vh` (allowing same-line or adjacent-line `100dvh`/`100svh` progressive fallbacks), `viewport-fit=cover`, raw `<select>`, `transition-all`, CSS repaint keyframes (`width`/`height`/`top`/`left`/`margin`/`padding`/`box-shadow`/`background-position` — safe on `--custom-props`, `stroke-width`, `border-top`, `line-height`), blur `> 12px` (including `blur-lg`/`blur-xl`/`blur-[13px+]`), `prefers-reduced-motion`, invalid Google Fonts `opsz` axes (allowlist of real `opsz` fonts), leaked QA/demo chrome, fake placeholder slop, and synced SVG favicon.
- **Live Dual-Engine (`benchmark_ui.py`):**
  1. **Chrome vs Microsoft Edge (`4x CPU`):** Active scroll + pointer stress (`>= 58 FPS` desktop / `>= 55 FPS` mobile; `0` frames `> 50ms` clean / `>= 2` FAIL; Edge-vs-Chrome delta `< 5 FPS` clean / `>= 10 FPS` FAIL; `0` console/network errors; `0px` horizontal overflow).
  2. **Depth-2 UTF-8 Multi-Tab & Multi-Route Auto-Crawl (Desktop `1440×900` + Mobile `375×812`):** Crawls top-level tabs, same-origin sidebar/drawer `<a href>` routes, explicit `--routes`, and nested sub-tabs across tested engines, failing if any discovered tab/route fails to navigate or overflows horizontally.
  3. **Full-Page Mobile Ergonomics & Computed Checks:** Scans the **entire page height** of every tab/route for silent right-edge clipping masked by `overflow-x: clip` (`mobile-right-edge-clipped`, exempting bounded horizontal scrollers & pannable maps), narrow corner `position: fixed` FABs occluding prices/text/buttons (`mobile-fixed-fab-occlusion`), `< 44×44px` visible controls (exempting `sr-only` & `data-dense-control`), `< 16px` inputs, live computed scrolling `backdrop-filter` traps, and silently clipped mobile `<table>` columns (`mobile-table-columns-clipped`).

## Sign-Off Gate
1. `npm run build` exits `0`.
2. `audit_ui.py` exits `0` (**`0 ERROR / 0 WARN`**).
3. `benchmark_ui.py` exits `0` (**`0 FAIL`** across Chrome, Edge, desktop, mobile, and ALL depth-2 tabs).
4. Visually inspect `1440×900` desktop + `375×812` mobile screenshots of primary, catalog/data, and chart/report views (plus open mobile `Combobox` menus & drawers) to confirm crisp visual balance, unclipped dropdowns, zero overlapping SVG labels, and zero awkward truncation.
