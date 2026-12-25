---
name: super-designer-score
description: >-
  Read-only 10-dimension UI scorecard (/100) backed by 48-rule audit_ui.py and live
  Chrome + Microsoft Edge probes, ranked with the Top 3 highest-impact fixes to tackle
  first. Use for /super-designer-score or "sd score".
---

# /super-designer-score `<dir> [url]`

**Strictly read-only.** Never edit source files.

## Procedure
1. Read `../super-designer/references/evaluation-and-remediation.md`.
2. Run `python "../super-designer/scripts/audit_ui.py" <dir>`.
3. Run `python "../super-designer/scripts/benchmark_ui.py" --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4` (if no `<url>` is given and `dist/` exists, serve `dist/` temporarily and stop it after probing).
4. Compute the 10-dimension scorecard (`/100`) strictly from observed static + live evidence (zero fabricated scores).

## Output
Return:
- Overall score **`X / 100`**
- 10-row dimension breakdown
- **Top 3 highest-impact fixes** ranked `1 · MUST FIX` -> `3 · SHOULD FIX` with exact files and fixes.
