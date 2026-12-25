---
name: super-designer-fix
description: >-
  Run Super-Designer verify (48-rule static audit + live Google Chrome & Microsoft Edge
  4x CPU benchmark), fix every root cause (Edge FPS drops, blur/canvas cost, overlap,
  overflow, clipping, mobile touch targets, QA chrome), rebuild, and re-verify until
  PASS. Use for /super-designer-fix or "sd fix".
---

# /super-designer-fix `<dir> [url]`

Closed-loop root-cause repair and dual-engine re-verification.

## Procedure
1. Read `../super-designer/SKILL.md` and `../super-designer/references/evaluation-and-remediation.md`.
2. Run static `audit_ui.py <dir>` and live `benchmark_ui.py` (Chrome + Microsoft Edge, `1440x900` & `375x812`, `4x CPU` — auto-serving `dist/` briefly if no URL was provided).
3. Fix every reported `ERROR`, `FAIL`, and actionable `WARN` at the root cause (shared `src/components/ui/` primitives first; never slap surface workarounds): Edge DirectComposition blur/canvas/rAF jank, overlaps, horizontal overflow, text/diacritic clipping, `<44px` touch targets, `<16px` inputs, and leaked QA chrome.
4. Rebuild (`npm run build`), re-run `audit_ui.py` and `benchmark_ui.py` on Chrome + Edge, and repeat until `0 ERROR / 0 WARN` and `0 FAIL`.

## Output
Return: Before -> After issue ledger (root cause + fix per item) and verified post-fix Chrome vs Edge metrics.
