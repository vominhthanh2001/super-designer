---
name: super-designer-verify
description: >-
  Read-only UI verification: runs the 48-rule static audit (audit_ui.py) plus live
  Google Chrome and Microsoft Edge 4x CPU benchmark (1440x900 & 375x812) and reports
  Passed/Failed gates, exact bugs, root causes, and code fixes. Use for
  /super-designer-verify or "sd verify".
---

# /super-designer-verify `<url | dir>`

**Strictly read-only.** Never edit source files.

## Procedure
1. Read `../super-designer/references/evaluation-and-remediation.md` and `../super-designer/references/lazy-commands.md`.
2. If `<dir>` is provided, run `python "../super-designer/scripts/audit_ui.py" <dir>`.
3. If only `<dir>` is provided without `<url>`, build if `dist/` is missing, serve `dist/` on a temporary local port, run the live dual-engine probe, and shut down the server immediately afterward.
4. Run `python "../super-designer/scripts/benchmark_ui.py" --url <url> [--project-dir <dir>] --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4`.

## Output
Return a structured report with:
- **Passed gates** (1-line summary)
- **Failed / Warning gates** with exact Chrome & Edge numbers (`FPS`, `p95`, `max`, `>50ms` frames, overflow, overlaps, clipped text, `<44px` buttons, `<16px` inputs), **Root Cause**, and **Code Fix**.
