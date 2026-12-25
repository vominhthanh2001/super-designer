# Quick Lazy Commands (`sd <command>`)

Built for fast, zero-prompt-engineering workflows. Whenever the user invokes any `sd <command>` (or its Vietnamese alias), **execute the full workflow autonomously** without asking unnecessary follow-up questions, run the real verification scripts, and return a concise structured report.

## Command Router

| Command | Vietnamese Alias | Scope (Read vs. Edit) | Autonomous Execution Pipeline | Structured Report Returned |
|---|---|---|---|---|
| **`sd build <idea>`** | `sd tạo <mô tả>` | Creates project | Step 0 Contract (`data-audience`, `data-surface-mode`, `--motion-style`, Zone-Purpose Motion Map) → build full UI + `src/components/ui/` primitives + bespoke `<BrandLogo />`/favicon → `npm run build` → `audit_ui.py` → serve & run `benchmark_ui.py` (**Chrome + Edge**, `1440×900` + `375×812`) → fix any `FAIL`/`ERROR` & re-measure | Live URL, 3-line summary, **Đạt / Chưa đạt** table (Chrome & Edge FPS + audit) |
| **`sd renew <dir>`** | `sd làm mới <thư mục>` | Edits project | Read existing app → redesign layout, data expression (Human-First, verdict-first, full-bleed maps, clean headers, ZERO QA simulator chrome), motion scoping & primitives → `npm run build` → `audit_ui.py` → `benchmark_ui.py` (**Chrome + Edge**) → fix blockers | Before → After highlights, live URL, Chrome vs Edge benchmark table |
| **`sd verify <url/dir>`** | `sd kiểm tra <url/thư mục>` | **Read-only** (never edits code) | Run `audit_ui.py` (if dir given) + run `benchmark_ui.py --engines chrome,msedge --viewports desktop,mobile` on live URL (start local static server briefly if only `dist/` given) | Mandatory 4-part report: **Đạt / Chưa đạt · Lỗi gì (số liệu Chrome & Edge) · Nguyên nhân · Cách khắc phục** |
| **`sd fix <dir> [url]`** | `sd sửa lỗi <thư mục>` | Edits & re-verifies | Run `sd verify` → fix all root causes (`ERROR`, Edge/Chrome FPS drops, blur/canvas leaks, overflow, overlap, diacritic clipping, alignment, QA chrome) → rebuild → re-run `audit_ui.py` + `benchmark_ui.py` until PASS | Before → After violation ledger with post-fix Chrome & Edge numbers |
| **`sd bench <url...>`** | `sd đo fps <url...>` | **Read-only** (performance focus) | Run `benchmark_ui.py --engines chrome,msedge --viewports desktop,mobile` across 1 or more URLs focusing on active-scroll FPS, p95/max frame time, long frames `> 50ms`, **Edge vs Chrome FPS delta**, blur/canvas/will-change budget, and idle animation leaks | Side-by-side **Chrome vs Edge FPS** table + root cause & fix for every drop |
| **`sd humanize <dir>`** | `sd dễ hiểu <thư mục>` | Edits copy & data UX | Apply `references/human-first-data-expression.md` across views (verdict before numbers, plain language, story-first charts with 1 benchmark line, ≤ 3 cues/card, remove QA simulators & clutter) → `npm run build` + `audit_ui.py` | Concise Before → After data-expression list + audit status |
| **`sd score <dir> [url]`** | `sd chấm điểm <thư mục>` | **Read-only** | Run `audit_ui.py` + `benchmark_ui.py` (Chrome + Edge) + score all 10 dimensions (`/100`, pass `≥ 85`) | Total score `/100`, 10-row compact breakdown, Top 3 highest-impact fixes |

## Default Execution Rules (Keep It Lazy for the User)
1. **Auto-infer missing defaults:** If the user passes only a directory to `sd verify` or `sd fix`, auto-serve its `dist/` (building first only if `dist/` is missing) on an ephemeral local port, run Chrome + Edge verification, and tear down the temporary server cleanly after measuring.
2. **Never dump walls of raw logs:** Collapse clean gates into a compact **Đạt** line and spend attention only on **Chưa đạt / Cảnh báo** with exact measured numbers (`Chrome vs Edge`), root cause, and actionable fix.
3. **Never touch files outside the target project:** `sd verify`, `sd bench`, and `sd score` are strictly read-only.
