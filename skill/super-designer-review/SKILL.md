---
name: super-designer-review
description: >-
  Strictly read-only full Frontend code & live UI review: reads the entire FE
  codebase, runs trap-free static audit (audit_ui.py), benchmarks live Google
  Chrome + Microsoft Edge Depth-2 multi-tab (4x CPU, 1440x900 & 375x812), inspects
  rendered screenshots, scores /100, and reports every finding with Issue, Root
  Cause, Fix, and Expected Result. Use for /super-designer-review or "sd review".
---

# /super-designer-review `<dir> [url]`

**Strictly read-only.** Never modify any project source file.

Review the entire Frontend codebase like a principal UI/UX & performance engineer so **nothing slips through** — combining trap-free static auditing, line-by-line source inspection, live Chrome + Microsoft Edge Depth-2 multi-tab stress telemetry, and visual screenshot inspection.

## Procedure
1. Read `../super-designer/SKILL.md`, `../super-designer/references/craft-and-motion.md`, and `../super-designer/references/verify-and-fix.md`.
2. **Automated Static Audit:**
   Run `python "../super-designer/scripts/audit_ui.py" <dir>` and record every `ERROR`, `WARN`, rule ID, and `file:line`.
3. **Full FE Source Code Review (Catch What Regex Cannot See):**
   Read entry layout (`index.html` or `app/layout.*`), CSS, root app shell, data/formatters, and components. Actively hunt for:
   - **Spatial Feedback & Overlays:** Off-screen cart/queue targets while scrolled, missing fly-to-target/receiver feedback, `transform` on page wrappers breaking `position: fixed`, non-portaled `Combobox`es clipped by `overflow-hidden` cards/modals, `Escape` inside a dropdown dismissing a parent `Drawer`/`Modal`, `Undo` bars buried behind drawers, or empty overlay exits.
   - **Visual Craft & Authentic Data:** Cloned stock photos across unrelated categories, dead desktop gutters, redundant badges, leaked `(Mock)`/QA controls, flat numbers missing visual meters/semantic dots, chart label collisions or missing secondary `%` axes, missing cross-filtering or silent downstream updates.
   - **Mobile & Performance Hygiene:** Flex/grid shells missing `min-w-0` that silently clip right-edge cards/actions under `overflow-x: clip`, narrow corner `position: fixed` widgets occluding mobile prices/totals/footers, wide tables silently clipping columns at `375px`, mobile sticky chrome `> 108px`, `<44×44px` controls anywhere on the page, `<16px` inputs, truncated controls/headings/diacritics, mid-token wrapped IDs, `grid-template-rows` inside dense grids, or SVG `r`/`left`/`right` scrub transitions.
4. **Live Dual-Engine Depth-2 Probe (Google Chrome + Microsoft Edge, `4x CPU`):**
   If `<url>` is not supplied, temporarily serve `dist/` (or start the local dev/preview server). For multi-route apps (Next.js / Router), pass `--routes` covering storefront + admin + detail routes:
   ```bash
   python "../super-designer/scripts/benchmark_ui.py" --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4
   ```
   Capture and visually inspect `1440×900` desktop and `375×812` mobile screenshots (primary + data/chart views) and stop any temporary server afterward.

## Required Report Format
Return one concise, zero-fluff structured report:
1. **Verdict & Score (`/100`):** Objective score + static counts (`X ERROR / Y WARN`) + **Chrome vs Microsoft Edge** & **Depth-2 Multi-Tab** table.
2. **All Findings (Grouped by `MUST FIX` → `SHOULD FIX` → `NICE TO HAVE`, numbered):**
   Every finding MUST include all 4 parts with exact `file:line` or live measurement evidence:
   - **Lỗi (Issue)** · **Nguyên nhân (Root Cause)** · **Cách khắc phục (Fix)** · **Kết quả kỳ vọng (Expected Result)**.
3. **Top 3 Fix Order:** Highest-impact fixes first, plus 1 line stating anything not checked.
