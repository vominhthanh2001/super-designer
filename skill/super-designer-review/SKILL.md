---
name: super-designer-review
description: >-
  Strictly read-only full Frontend code & live UI review: reads the entire FE
  codebase, runs the 48-rule static audit (audit_ui.py), benchmarks live Google
  Chrome + Microsoft Edge (4x CPU, 1440x900 & 375x812), inspects rendered
  screenshots, scores /100, and reports every finding with Issue, Root Cause,
  Fix, and Expected Result. Use for /super-designer-review or "sd review".
---

# /super-designer-review `<dir> [url]`

**Strictly read-only.** Never modify any project source file.

Review the entire Frontend codebase like a principal UI/UX & performance engineer so **nothing slips through** — combining static 48-rule analysis, line-by-line source inspection, live Chrome + Microsoft Edge stress telemetry, and visual screenshot inspection.

## Procedure
1. Read `../super-designer/SKILL.md`, `../super-designer/references/anti-slop-laws.md`, `../super-designer/references/human-first-data-expression.md`, and `../super-designer/references/evaluation-and-remediation.md`.
2. **Automated 48-Rule Static Audit:**
   Run `python "../super-designer/scripts/audit_ui.py" <dir>` and record every `ERROR`, `WARN`, rule ID, and file/line.
3. **Full FE Source Code Review (Catch What Regex Cannot See):**
   Read `index.html`, `tailwind.config.*`, `src/index.css`, `src/App.*`, data/formatter files, and every component under `src/components/`. Actively hunt for:
   - **Architecture & Primitives:** Missing shared `src/components/ui/` layer, raw native `<select>` / unstyled checkboxes, duplicated buttons/modals, broken exit transitions (content wiped before overlay closes).
   - **Human-First Data & Copy:** Engineer-brain metrics without 2-second verdicts, generic AI SaaS templates, rainbow KPI icon boxes / neon donut charts, leaked developer/QA buttons (`Reset sample data`, `Demo mode`, header state dropdowns), missing 5-state coverage (`Loading`, `Empty`, `Offline/Error`, `Permission`), copy-icon overuse or routine toast spam.
   - **Layout, Responsive & Accessibility:** Fixed `100vh` traps, cramped sidebars/truncated navigation labels (`...`), overflowing pills/badges, missing `tabular-nums` / right-aligned numeric columns, missing `aria-label` / keyboard Escape handling, `<16px` mobile inputs, `<44px` touch targets.
   - **Performance & Motion:** Layout-thrashing animations (`transition-all`, animating `width/height/top/left/box-shadow`), stacked `backdrop-filter`, continuous `rAF`/canvas repaints, scroll hijacking.
4. **Live Dual-Engine Probe (Google Chrome + Microsoft Edge, `4x CPU`):**
   If `<url>` is not supplied, temporarily serve `dist/` (or report clearly if `dist/` is missing without modifying source files) and run:
   ```bash
   python "../super-designer/scripts/benchmark_ui.py" --url <url> --project-dir <dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4
   ```
   Also capture and visually inspect both `1440x900` (desktop) and `375x812` (mobile) screenshots to catch visual truncation, misalignment, overlap, clipped text, or off-theme colors. Shut down any temporary server afterward.

## Required Report Format
Return one concise, zero-fluff structured report:
1. **Verdict & Score (`/100`):** Objective score + static counts (`X ERROR / Y WARN`) + side-by-side **Chrome vs Microsoft Edge** table (`avgFps`, `p95`, `maxFrameMs`, `>50ms`, overflow, overlaps, clipped text, `<44px` buttons, `<16px` inputs, console errors).
2. **All Findings (Grouped by `MUST FIX` → `SHOULD FIX` → `NICE TO HAVE`, numbered):**
   Every single finding MUST include all 4 parts with exact `file:line` or live measurement evidence:
   - **Lỗi (Issue):** Exact bug or UX/design violation observed (include count & file/line).
   - **Nguyên nhân (Root Cause):** Why the current code or CSS causes it.
   - **Cách khắc phục (Fix):** Concrete, minimal code-level fix (prefer fixing once in shared `ui/` primitives).
   - **Kết quả kỳ vọng (Expected Result):** Measurable outcome after applying the fix (e.g., `0E/0W`, `0` clipped pills, `>=44px` touch targets, `0` leaked QA buttons).
3. **Top 3 Fix Order:** Which 3 items unlock the biggest jump first, plus 1 line stating anything not checked (e.g., unbuilt app or untested interactive modal flow).
