# Super-Designer v3.0 (English)

> **Language / Ngôn ngữ / 语言:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([Review](../vi/review.md)) |
> **🇬🇧 English** · [Full 10-Project Review](./review.md) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [📊 25-App Benchmark](../benchmarks/2026-12-26-real-benchmark.md) |
> [Repo Root](../../README.md)

UI/UX design and dual-engine verification skill for **Web**, **Desktop**, and **Mobile Apps** — built for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

[![Watch Super-Designer v3.0 Review Video (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

👉 **[Open the 10-Project Review](./review.md)** · **[25-App Real Benchmark](../benchmarks/2026-12-26-real-benchmark.md)**

## Visual Proof & Command Flow (25-App Real Benchmark)

![Super-Designer v3.0 Real 25-App Benchmark Numbers](../media/sd-card-01-numbers.png)
![No-Skill vs Super-Designer v3.0 Mobile Head-to-Head](../media/sd-card-02-before-after.png)
![No-Skill vs Super-Designer v3.0 Web and Desktop Head-to-Head](../media/h2h-web-desktop-en.png)
![Super-Designer Build and Fix Verification Loop](../media/sd-card-03-build-fix-flow.png)
![Super-Designer Dual-Engine Verify and Bench Diagnosis](../media/sd-card-04-verify-bench.png)
![Super-Designer Score Breakdown and IDE/CLI Command Grid](../media/sd-card-05-score-audit.png)

## Quick Start (2 Steps)

**Step 1 — Clone & install once:**

```powershell
# Windows (PowerShell) — installs skill for Claude, Codex, .agents, Gemini & `sd` CLI
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
.\install.ps1 -Verify
```

```bash
# macOS / Linux
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
bash ./install.sh --verify
```

**Step 2 — Use directly in IDE chat or Terminal:**

```text
# In IDE / AI Chat (Claude Code · Codex · Gemini · Antigravity):
/super-designer build modern barbershop booking web app
/super-designer renew ./my-app
/super-designer fix ./my-app http://127.0.0.1:5173/
```

```bash
# In Terminal (from any project directory):
sd audit ./my-app                              # 48-rule static UI audit
sd bench http://127.0.0.1:5173/                # Live Google Chrome + Microsoft Edge benchmark (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/      # Combined static audit + Chrome & Edge benchmark
sd help                                        # Print CLI & IDE commands
python serve_all.py                            # Serve all 10 showcase apps locally (4191-4195 & 4201-4205)
```

> *Note:* `sd bench` and `sd verify` require `playwright` in Python (`pip install playwright`). If your shell does not recognize `sd`, add `%USERPROFILE%\.local\bin` (Windows) or `~/.local/bin` (macOS/Linux) to `PATH`.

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

![Super-Designer v3.0 10 Live Showcases](../media/00-showcase-collage.png)
