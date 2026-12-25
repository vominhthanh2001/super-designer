---
name: super-designer-build
description: >-
  Build a production-grade UI from an idea with Super-Designer (Audience/Surface/Style
  lock, SVG logo, reusable ui/ primitives, 48-rule audit_ui.py, live Google Chrome +
  Microsoft Edge 4x CPU benchmark, and auto-fix loop). Use for /super-designer-build
  or "sd build".
---

# /super-designer-build `<idea>`

Build a complete, verified UI from scratch using the full Super-Designer standard.

## Procedure
1. Read `../super-designer/SKILL.md` and `../super-designer/references/lazy-commands.md` before writing code.
2. Lock Step 0 (Audience Mode, Surface Mode, Style Archetype, Domain Palette, Target Platforms, Reference Anchors, Zone-Purpose Motion Map).
3. Scaffold & build the complete UI with reusable `src/components/ui/` primitives, bespoke geometric `<BrandLogo />` + synced favicon, authentic 5-state coverage, and zero developer/QA chrome.
4. Run `npm run build`, then run `../super-designer/scripts/audit_ui.py <dir>` until `0 ERROR / 0 WARN`.
5. Serve `dist/` locally and run `../super-designer/scripts/benchmark_ui.py --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4`.
6. Auto-fix any Chrome/Edge blocker (FPS drop, overlap, overflow, diacritic/text clipping, `<44px` mobile buttons, `<16px` inputs), rebuild, and re-verify until PASS.

## Output
Return: live local URL (if kept running), 3-line summary of design decisions, and a concise Passed / Failed table with real Chrome & Edge FPS numbers.
