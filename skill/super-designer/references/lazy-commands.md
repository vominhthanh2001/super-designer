# Quick Commands — IDE / AI Chat & Terminal CLI

## 1. IDE / AI Chat Commands (Claude Code · OpenAI Codex · Gemini · Antigravity)

Type `/super-designer <command>` or short `sd <command>` (or Vietnamese alias) directly in the IDE/chat box. The agent executes the full workflow autonomously and returns a concise structured report.

| IDE / Chat Command | Vietnamese Alias | Scope | Autonomous Pipeline | Report Returned |
|---|---|---|---|---|
| `/super-designer build <idea>` *(or `sd build`)* | `sd tạo <mô tả>` | Creates project | Audience/Surface/Style lock → build UI + primitives + SVG logo → `npm run build` → `audit_ui.py` → live **Chrome + Edge** benchmark → auto-fix blockers | Live URL, 3-line summary, **Đạt / Chưa đạt** table |
| `/super-designer renew <dir>` *(or `sd renew`)* | `sd làm mới <thư mục>` | Edits project | Redesign existing app (Human-First, verdict-first, full-bleed maps, clean headers, ZERO QA chrome) → build → audit → **Chrome + Edge** benchmark | Before → After summary, live URL, Chrome vs Edge table |
| `/super-designer verify <url/dir>` *(or `sd verify`)* | `sd kiểm tra <url/thư mục>` | **Read-only** | Static `audit_ui.py` + live **Chrome & Edge** benchmark (`1440×900` + `375×812`, `4× CPU`) | **Đạt / Chưa đạt · Lỗi gì · Nguyên nhân · Cách khắc phục** |
| `/super-designer fix <dir> [url]` *(or `sd fix`)* | `sd sửa lỗi <thư mục>` | Edits & re-verifies | Run verify → fix root causes (Edge/Chrome FPS, blur/canvas, overflow, overlap, diacritics, QA chrome) → rebuild & re-measure until PASS | Before → After ledger + post-fix Chrome & Edge numbers |
| `/super-designer bench <url...>` *(or `sd bench`)* | `sd đo fps <url...>` | **Read-only** | Live **Chrome vs Microsoft Edge** active-stress FPS, `p95`/`max` frame time, `>50ms` frames, Edge delta, blur/canvas/idle budget | Side-by-side Chrome vs Edge FPS table + cause & fix |
| `/super-designer humanize <dir>` *(or `sd humanize`)* | `sd dễ hiểu <thư mục>` | Edits copy & data UX | Apply `references/human-first-data-expression.md` (verdict-first, plain verbs, story charts with 1 benchmark line, ≤ 3 cues/card, remove QA chrome) → build + audit | Before → After data-expression list + audit status |
| `/super-designer score <dir> [url]` *(or `sd score`)* | `sd chấm điểm <thư mục>` | **Read-only** | `audit_ui.py` + Chrome/Edge benchmark + 10-dimension `/100` scorecard | Score `/100`, 10-row breakdown, Top 3 fixes |

## 2. Terminal CLI Commands (`sd`)

Installed automatically into `~/.local/bin` by `install.ps1` (Windows) and `install.sh` (macOS/Linux):

```bash
sd audit <dir>                  # 48-rule static UI audit
sd bench <url...>               # Live Google Chrome + Microsoft Edge benchmark (4x CPU)
sd verify <dir> <url>           # Combined static audit + Chrome & Edge benchmark
sd help                         # Print CLI & IDE command summary
```

## Execution Rules
1. **Auto-infer missing defaults:** If only `<dir>` is passed to `verify` or `fix` in IDE chat, auto-serve `dist/` briefly (building if missing), benchmark on Chrome + Edge, and stop the temporary server afterward.
2. **Concise reporting:** Summarize clean gates on one line; focus detail on failures/warnings with exact Chrome & Edge numbers, root cause, and code fix.
3. **Read-only guarantees:** `verify`, `bench`, and `score` never modify source files.
