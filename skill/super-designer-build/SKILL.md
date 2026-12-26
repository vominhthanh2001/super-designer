---
name: super-designer-build
description: >-
  Build a production-grade UI from an idea with Super-Designer v0.4.0 (5-Axis
  Creative Compass, spatial action-to-target feedback, style-matched alive GPU
  motion, Portal Combobox, trap-free audit_ui.py, and live Chrome + Edge Depth-2
  4x CPU verification). Use for /super-designer-build or "sd build".
---

# /super-designer-build `<idea>`

Build a complete, original, verified UI from scratch using Super-Designer v0.4.0.

## Procedure
1. Read `../super-designer/SKILL.md`, `../super-designer/references/craft-and-motion.md`, and `../super-designer/references/verify-and-fix.md`.
2. Answer the **5-Axis Creative Compass** (Material & Brand Soul, Color Chemistry, Typography Tension, Desktop Viewport Ownership, One Living Signature Moment) and choose a style-matched motion archetype (*Editorial Glide*, *Mechanical Snap*, or *Tactile Instrument*).
3. Build the complete UI with bespoke brand mark + synced SVG favicon, Action-to-Target spatial feedback (persistent destination receivers + GPU trajectory/spring bounce), viewport-clamped Portal `Combobox`es (zero `<select>`), lossless stacked mobile cards below `md`, authentic product copy (zero QA chrome or `(Mock)` leaks), and full `prefers-reduced-motion` support.
4. Run `npm run build`, then `python ../super-designer/scripts/audit_ui.py <dir>` until `0 ERROR / 0 WARN`.
5. Serve `dist/` locally (avoid occupied ports like `4173`) and run `python ../super-designer/scripts/benchmark_ui.py --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4`.
6. Visually inspect `1440×900` desktop and `375×812` mobile screenshots (primary + data/report views) and auto-fix every defect until `0 FAIL`.

## Output
Return: live local URL (if kept running), concise 5-Axis design summary, and Chrome vs Edge Depth-2 verification results.
