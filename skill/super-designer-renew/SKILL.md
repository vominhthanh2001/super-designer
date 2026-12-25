---
name: super-designer-renew
description: >-
  Redesign an existing Web, Desktop, or Mobile app using Super-Designer Human-First
  Data Expression & Anti-Slop laws, strip developer/QA chrome, rebuild, audit (48 rules),
  and verify on Google Chrome + Microsoft Edge (4x CPU). Use for /super-designer-renew
  or "sd renew".
---

# /super-designer-renew `<dir>`

Transform an existing UI into a calm, human-first production interface without losing real product functionality.

## Procedure
1. Read `../super-designer/SKILL.md` and `../super-designer/references/human-first-data-expression.md`.
2. Audit the existing app first (`../super-designer/scripts/audit_ui.py <dir>`) and inspect every screen for engineer-brain jargon, "Map-in-a-Box" layouts, multi-row cluttered headers, QA state-simulator dropdowns/drawers, and visual slop.
3. Redesign with verdict-first headlines, full-bleed spatial maps + 3-detent sheets (where applicable), story-first charts (1 reference line/band), `<= 3` cues per browse card, clean 1-line mobile headers, and zero QA chrome.
4. Run `npm run build` and `../super-designer/scripts/audit_ui.py <dir>` until `0 ERROR / 0 WARN`.
5. Serve `dist/` briefly and verify live with `../super-designer/scripts/benchmark_ui.py --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4`, fixing any regressions before stopping the temp server.

## Output
Return: Before -> After summary of changes, static audit count, and Chrome vs Edge benchmark table.
