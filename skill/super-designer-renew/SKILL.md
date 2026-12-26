---
name: super-designer-renew
description: >-
  Redesign and elevate an existing Web, Desktop, or Mobile app using
  Super-Designer v0.4.1 (preserving authentic brand soul while upgrading full-width
  layout, spatial action-to-target motion, visual data clarity, lossless mobile
  data parity, and Chrome + Edge Depth-2 verification). Use for /super-designer-renew
  or "sd renew".
---

# /super-designer-renew `<dir>`

Redesign or elevate an existing UI into an original, spatially intuitive, verified production interface without losing the client's brand soul or breaking real product functionality.

## Procedure
1. Read `../super-designer/SKILL.md`, `../super-designer/references/craft-and-motion.md`, and `../super-designer/references/verify-and-fix.md`.
2. Audit the existing app first (`python ../super-designer/scripts/audit_ui.py <dir>`) and inspect every screen on desktop (`1440×900`) and mobile (`375×812`) for dead centered margins, hidden/clipped mobile columns, missing action-to-target feedback, raw `<select>` or clipped dropdowns, cloned media, chart label collisions, text wrapping/diacritic clipping, and leaked QA/demo chrome.
3. Refactor cleanly: own desktop width purposefully, wire visible trigger-to-receiver feedback + reachable mobile docks, upgrade data clarity (2-second verdicts, visual meters, cross-filtering charts), convert wide mobile tables to lossless stacked cards, and portal/clamp `Combobox`es with `Escape` guards.
4. Run `npm run build` and `python ../super-designer/scripts/audit_ui.py <dir>` until `0 ERROR / 0 WARN`.
5. Serve `dist/` briefly and verify live with `python ../super-designer/scripts/benchmark_ui.py --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4`, visually inspect desktop + mobile screenshots, and fix every defect before stopping the temp server.

## Output
Return: Before -> After summary of changes, static audit count, and Chrome vs Edge Depth-2 benchmark table.
