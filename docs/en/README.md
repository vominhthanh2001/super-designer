# Super-Designer v3.0 (English)

> **Language / Ngôn ngữ / 语言:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([Review](../vi/review.md)) |
> **🇬🇧 English** · [Full 10-Project Review](./review.md) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [Repo Root](../../README.md)

UI/UX design and dual-engine verification skill for **Web**, **Desktop**, and **Mobile Apps** — built for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

[![Watch Super-Designer v3.0 Review Video (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

👉 **[Open the 10-Project Review & Chrome/Edge Benchmark Report (English)](./review.md)**

![Super-Designer v3.0 10 Live Showcases](../media/00-showcase-collage.png)

## Install

```powershell
# Windows (PowerShell) — installs skill for Claude, Codex, .agents, Gemini & `sd` CLI
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

## IDE / AI Chat Commands

Type directly in **Claude Code**, **OpenAI Codex**, **Gemini**, or **Antigravity** (using `/super-designer <command>` or short `sd <command>`):

| IDE / Chat Command | Mode | Action |
|---|---|---|
| `/super-designer build <idea>` | Create | Build full UI → `audit_ui.py` → live **Chrome + Edge** benchmark → auto-fix blockers |
| `/super-designer renew <dir>` | Redesign | Redesign existing app for human-first clarity & zero QA chrome → build & benchmark |
| `/super-designer verify <url/dir>` | Read-only | 48-rule audit + live **Chrome & Edge** benchmark → Pass/Fail, Root Cause & Fix |
| `/super-designer fix <dir> [url]` | Fix + Verify | Run verify → fix blockers, Edge FPS drops, overlap & clipping → rebuild & re-verify |
| `/super-designer bench <url...>` | Read-only | Side-by-side **Chrome vs Microsoft Edge** active-stress FPS & visual-effects report |
| `/super-designer humanize <dir>` | Copy & Data | Reframe technical UIs into 2-second human verdicts, 1-line chart takeaways & ≤ 3 cues |
| `/super-designer score <dir> [url]` | Read-only | 10-dimension `/100` scorecard + Top 3 highest-impact fixes |

## Terminal CLI Commands (`sd`)

Run from any project directory after installing:

```bash
sd audit <project-dir>                         # 48-rule static UI audit
sd bench http://127.0.0.1:4201/                # Live Google Chrome + Microsoft Edge benchmark (4x CPU)
sd verify <project-dir> http://127.0.0.1:4201/ # Combined static audit + Chrome & Edge benchmark
sd help                                        # Print CLI & IDE commands
python serve_all.py                            # Serve all 10 showcase apps locally (4191-4195 & 4201-4205)
```
