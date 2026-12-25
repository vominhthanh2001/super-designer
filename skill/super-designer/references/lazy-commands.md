# Quick Commands — IDE / AI Chat & Terminal CLI

## 1. IDE / AI Chat Commands (Claude Code · OpenAI Codex · Gemini · Antigravity)

Type `/super-designer-<command>` (autocompletes directly) or short `sd <command>` in the IDE chat box.

| IDE / Chat Command | Vietnamese Alias | Scope | Autonomous Pipeline | Report Returned |
|---|---|---|---|---|
| `/super-designer-build <idea>` | `sd tạo <mô tả>` | Creates project | Audience/Surface/Style lock → build UI + `ui/` primitives + SVG logo → build → `audit_ui.py` → live **Chrome + Edge** benchmark → auto-fix blockers | Live URL, 3-line summary, Chrome vs Edge Pass/Fail table |
| `/super-designer-renew <dir>` | `sd làm mới <thư mục>` | Edits project | Redesign & humanize existing app (verdict-first copy, full-bleed maps, story charts, `<= 3` cues, clean headers, ZERO QA chrome) → build → audit → **Chrome + Edge** benchmark | Before → After summary, audit count, Chrome vs Edge table |
| `/super-designer-review <dir> [url]` | `sd review <thư mục>` | **Read-only** | Full FE source code review + 48-rule `audit_ui.py` + live **Chrome & Edge** benchmark (`1440×900` & `375×812`, `4× CPU`) + screenshot check | Score `/100`, Chrome vs Edge metrics, and ranked **Issue · Root Cause · Fix · Expected Result** |
| `/super-designer-fix <dir> [url]` | `sd sửa lỗi <thư mục>` | Edits & re-verifies | Run full review → fix every root cause (Edge/Chrome FPS, blur/canvas, overflow, overlap, clipping, `<44px` buttons, QA chrome) → rebuild & re-measure until PASS | **Issue · Root Cause · Applied Fix · Verified Measured Result** + post-fix metrics |

## 2. Terminal CLI Commands (`sd`)

Installed automatically into `~/.local/bin` by `install.ps1` (Windows) and `install.sh` (macOS/Linux):

```bash
sd audit <dir>                  # 48-rule static UI audit
sd bench <url...>               # Live Google Chrome + Microsoft Edge benchmark (4x CPU)
sd verify <dir> <url>           # Combined static audit + Chrome & Edge benchmark
sd help                         # Print CLI & IDE command summary
```

## Execution Rules
1. **Auto-infer missing defaults:** If only `<dir>` is passed to `review` or `fix`, auto-serve `dist/` briefly, benchmark on Chrome + Edge, inspect screenshots, and stop the temporary server afterward.
2. **Concise, actionable reporting:** Summarize clean gates on one line; give every finding exact `file:line` or live measurement evidence plus **Issue · Root Cause · Fix · Expected Result**.
3. **Read-only guarantee:** `/super-designer-review` never modifies project source files.
