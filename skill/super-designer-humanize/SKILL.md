---
name: super-designer-humanize
description: >-
  Reframe technical, engineer-brain UIs into 2-second human clarity: verdict-first
  headlines, everyday language, story-first charts with 1 benchmark line, <= 3 cues per
  card, and zero developer/QA chrome. Use for /super-designer-humanize or "sd humanize".
---

# /super-designer-humanize `<dir>`

Rewrite data presentation and UI copy for effortless 2-second comprehension without breaking existing functionality.

## Procedure
1. Read `../super-designer/references/human-first-data-expression.md` and `../super-designer/references/anti-slop-laws.md`.
2. Scan `<dir>` for raw engineering telemetry shown without human meaning (`kW`, `HRV`, `LUFS`, `120kW`, raw error codes), multi-series chart soup without a clear takeaway, cards with `> 3` competing data cues, and leaked QA/demo switches.
3. Refactor into verdict-first headlines, 1-line chart takeaways with a single reference line/band, plain-language tooltips/drawers for deep specs, and clean consumer/specialist headers.
4. Run `npm run build` and `python "../super-designer/scripts/audit_ui.py" <dir>` until `0 ERROR / 0 WARN`.

## Output
Return: Before -> After list of humanized screens/components plus static audit status.
