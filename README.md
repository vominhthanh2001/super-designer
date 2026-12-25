# Super-Designer v3.0

> **Language:**
> **🇬🇧 [English](./docs/en/README.md)** ([Full Review](./docs/en/review.md)) ·
> **🇻🇳 [Tiếng Việt](./docs/vi/README.md)** ([Review](./docs/vi/review.md)) ·
> **🇨🇳 [中文 (简体)](./docs/zh/README.md)** ([完整评测](./docs/zh/review.md))

UI/UX design and dual-engine verification skill for **Web**, **Desktop**, and **Mobile Apps** — built for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

[![Watch Super-Designer v3.0 Review Video (HD MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **Full HD Review Video (1280×720 · MP4):** [super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

![Super-Designer v3.0 — 10 Live Showcases](docs/media/00-showcase-collage.png)

## Documentation & 10-Project Reviews by Language

| Language | Guide & Commands | 10-Project Showcase Review & Chrome/Edge Benchmark |
|---|---|---|
| **🇬🇧 English** | [docs/en/README.md](./docs/en/README.md) | [docs/en/review.md](./docs/en/review.md) |
| **🇻🇳 Tiếng Việt** | [docs/vi/README.md](./docs/vi/README.md) | [docs/vi/review.md](./docs/vi/review.md) |
| **🇨🇳 中文 (简体)** | [docs/zh/README.md](./docs/zh/README.md) | [docs/zh/review.md](./docs/zh/review.md) |

## Quick Start (2 Steps)

**Step 1 — Clone and install once:**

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
```

> *Note:* `sd bench` and `sd verify` require `playwright` in Python (`pip install playwright`). If your terminal does not recognize `sd`, add `%USERPROFILE%\.local\bin` (Windows) or `~/.local/bin` (macOS/Linux) to `PATH`.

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

## Other CLI Commands

```bash
sd help                 # Print CLI & IDE command summary
python serve_all.py     # Serve all 10 showcase projects locally (4191-4195 & 4201-4205)
```
