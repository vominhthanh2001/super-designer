# Super-Designer v3.0

> **Language:**
> **🇬🇧 [English](./docs/en/README.md)** ([Review](./docs/en/review.md)) ·
> **🇻🇳 [Tiếng Việt](./docs/vi/README.md)** ([Review](./docs/vi/review.md)) ·
> **🇨🇳 [中文 (简体)](./docs/zh/README.md)** ([完整评测](./docs/zh/review.md)) ·
> **📊 [25-App Real Benchmark](./docs/benchmarks/2026-12-26-real-benchmark.md)**

Design skill and dual-engine verification harness for **Web**, **Desktop**, and **Mobile Apps** — built for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

[![Watch Super-Designer v3.0 Review Video (HD MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **Full HD Review Video (1280×720 · MP4):** [super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

---

## The Numbers (25 Apps, Measured on Real Chrome & Edge)

Measured sequentially across **5 blind `no-skill` control apps**, **10 `v2.1.0` apps** (`a783b7e`), and **10 `v3.0.0` apps** (`HEAD`) using `audit_ui.py` (48 rules) and `benchmark_ui.py` on **Google Chrome `159.0.8154.113`** & **Microsoft Edge `159.0.4402.78`** (`4x CPU` throttle, `1440×900` & `375×812`). Full per-app table & scoring formula in [docs/benchmarks/2026-12-26-real-benchmark.md](./docs/benchmarks/2026-12-26-real-benchmark.md).

![Super-Designer v3.0 Real 25-App Benchmark Numbers](docs/media/sd-card-01-numbers.png)

## Before & After — `/super-designer-renew` & `/super-designer-humanize`

Same prompts, same React + Vite + Tailwind starter, 100% English — blind `no-skill` output vs `Super-Designer v3.0`:

![No-Skill vs Super-Designer v3.0 Mobile Head-to-Head](docs/media/sd-card-02-before-after.png)

![No-Skill vs Super-Designer v3.0 Web and Desktop Head-to-Head](docs/media/h2h-web-desktop-en.png)

## How It Works — `/super-designer-build` & `/super-designer-fix`

Every build runs through static 48-rule inspection and live dual-engine Chrome + Edge verification, looping until blockers hit zero:

![Super-Designer Build and Fix Verification Loop](docs/media/sd-card-03-build-fix-flow.png)

## Real Dual-Engine Diagnosis — `/super-designer-verify` & `sd bench`

Passes in Chrome alone miss Edge frame jank, overlapping mobile controls, and clipped diacritics. Every run reports exact engine metrics, root causes, and fixes:

![Super-Designer Dual-Engine Verify and Bench Diagnosis](docs/media/sd-card-04-verify-bench.png)

## Ranked Audit & 7 Lazy Commands — `/super-designer-score`

![Super-Designer Score Breakdown and IDE/CLI Command Grid](docs/media/sd-card-05-score-audit.png)

---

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
/super-designer-build modern barbershop booking web app
/super-designer-renew ./my-app
/super-designer-fix ./my-app http://127.0.0.1:5173/
```

```bash
# In Terminal (from any project directory):
sd audit ./my-app                              # 48-rule static UI audit
sd bench http://127.0.0.1:5173/                # Live Google Chrome + Microsoft Edge benchmark (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/      # Combined static audit + Chrome & Edge benchmark
```

> *Note:* `sd bench` and `sd verify` require `playwright` in Python (`pip install playwright`). If your terminal does not recognize `sd`, add `%USERPROFILE%\.local\bin` (Windows) or `~/.local/bin` (macOS/Linux) to `PATH`.

## IDE / AI Chat Commands

Type directly in **Claude Code**, **OpenAI Codex**, **Gemini**, or **Antigravity** (autocompletes `/super-designer-*` or short `sd <command>`):

| IDE / Chat Command | Mode | Action |
|---|---|---|
| `/super-designer-build <idea>` | Create | Build full UI → `audit_ui.py` → live **Chrome + Edge** benchmark → auto-fix blockers |
| `/super-designer-renew <dir>` | Redesign | Redesign existing app for human-first clarity & zero QA chrome → build & benchmark |
| `/super-designer-verify <url/dir>` | Read-only | 48-rule audit + live **Chrome & Edge** benchmark → Pass/Fail, Root Cause & Fix |
| `/super-designer-fix <dir> [url]` | Fix + Verify | Run verify → fix blockers, Edge FPS drops, overlap & clipping → rebuild & re-verify |
| `/super-designer-bench <url...>` | Read-only | Side-by-side **Chrome vs Microsoft Edge** active-stress FPS & visual-effects report |
| `/super-designer-humanize <dir>` | Copy & Data | Reframe technical UIs into 2-second human verdicts, 1-line chart takeaways & ≤ 3 cues |
| `/super-designer-score <dir> [url]` | Read-only | 10-dimension `/100` scorecard + Top 3 highest-impact fixes |

## 10 Live Showcases & Localized Docs

![Super-Designer v3.0 — 10 Live Showcases](docs/media/00-showcase-collage.png)

| Language | Guide & Commands | 10-Project Showcase Review |
|---|---|---|
| **🇬🇧 English** | [docs/en/README.md](./docs/en/README.md) | [docs/en/review.md](./docs/en/review.md) |
| **🇻🇳 Tiếng Việt** | [docs/vi/README.md](./docs/vi/README.md) | [docs/vi/review.md](./docs/vi/review.md) |
| **🇨🇳 中文 (简体)** | [docs/zh/README.md](./docs/zh/README.md) | [docs/zh/review.md](./docs/zh/review.md) |

```bash
sd help                 # Print CLI & IDE command summary
python serve_all.py     # Serve all 10 showcase projects locally (4191-4195 & 4201-4205)
```
