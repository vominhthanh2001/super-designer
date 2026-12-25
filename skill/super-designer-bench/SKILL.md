---
name: super-designer-bench
description: >-
  Read-only side-by-side Google Chrome vs Microsoft Edge active-stress FPS benchmark
  (4x CPU throttle, desktop 1440x900 & mobile 375x812) measuring FPS, p95/max frame
  time, >50ms jank frames, blur/canvas budget, and Edge delta diagnosis. Use for
  /super-designer-bench or "sd bench".
---

# /super-designer-bench `<url...>`

**Strictly read-only.** Never edit source files.

## Procedure
1. Run `python "../super-designer/scripts/benchmark_ui.py" --url <url> [--url <url2> ...] --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4`.
2. Compare Microsoft Edge against Google Chrome on identical viewports (`1440x900` & `375x812`) under active native wheel scroll and pointer sweeps.

## Output
Return a concise side-by-side **Chrome vs Microsoft Edge** table (`avgFps`, `p95`, `maxFrameMs`, `frames >50ms`, Edge delta, blur/canvas/overlap counts) plus exact **Root Cause & Fix** for any drop or warning.
