---
name: super-designer-fix
description: >-
  Run a full Super-Designer v0.4.0 review (FE code + trap-free audit_ui.py + live
  Chrome & Microsoft Edge Depth-2 4x CPU benchmark), fix every root cause (Edge
  FPS drops, clipped mobile tables/Comboboxes, Escape leaks, overlap, overflow,
  touch targets, QA chrome), rebuild, and re-verify until PASS. Use for
  /super-designer-fix or "sd fix".
---

# /super-designer-fix `<dir> [url]`

Closed-loop root-cause repair and dual-engine Depth-2 re-verification.

## Procedure
1. Read `../super-designer/SKILL.md`, `../super-designer/references/craft-and-motion.md`, and `../super-designer/references/verify-and-fix.md`.
2. Run static `python ../super-designer/scripts/audit_ui.py <dir>`, inspect affected FE code, and run live `python ../super-designer/scripts/benchmark_ui.py` (Chrome + Microsoft Edge, `1440×900` & `375×812`, `4x CPU`, Depth-2 all tabs — auto-serving `dist/` briefly if no URL was provided).
3. Fix every reported `ERROR`, `FAIL`, and visual defect at the root cause (shared primitives first): clipped/non-portaled `Combobox`es, nested `Escape` dismissal, Edge DirectComposition blur/reflow jank, clipped mobile tables, `<44×44px` controls, `<16px` inputs, chart collisions, overlaps, and leaked QA/`(Mock)` chrome.
4. Rebuild (`npm run build`), re-run `audit_ui.py` and `benchmark_ui.py` on Chrome + Edge, visually confirm fixed screenshots, and repeat until `0 ERROR / 0 WARN` and `0 FAIL`.

## Output
Return a structured ledger with **Issue · Root Cause · Applied Fix · Verified Measured Result** plus post-fix Chrome vs Edge Depth-2 metrics.
