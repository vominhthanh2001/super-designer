# Super-Designer v0.4.0

> **Language:**
> **🇬🇧 [English](./docs/en/README.md)** ([Review](./docs/en/review.md)) ·
> **🇻🇳 [Tiếng Việt](./docs/vi/README.md)** ([Review](./docs/vi/review.md)) ·
> **🇨🇳 [中文 (简体)](./docs/zh/README.md)** ([完整评测](./docs/zh/review.md)) ·
> **📊 [25-App Real Benchmark](./docs/benchmarks/2026-12-26-real-benchmark.md)**

Ultra-lean UI/UX design skill (**~3.2K tokens**, `-93%` smaller than `v0.3.0`) and **Depth-2 Chrome + Microsoft Edge** verification harness for **Web**, **Desktop**, and **Mobile Apps** — built for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

## What's New in `v0.4.0`

- **93% Smaller Context Footprint (`~48.4K → ~3.2K tokens`):** Streamlined into 3 high-signal Markdown files (`SKILL.md`, `craft-and-motion.md`, `verify-and-fix.md`) with zero repetitive rules.
- **Zero Creative Handcuffs (Trap-Free Engineering Invariants):** Replaced 48 rigid taste rules with real engineering invariants (`audit_ui.py`: JSX-safe comment parser, 2-line `100vh/100dvh` tolerance, `blur > 12px` detection, Google Fonts `opsz` allowlist) and 3 style-matched GPU motion archetypes (*Editorial Glide*, *Mechanical Snap*, *Tactile Instrument*).
- **Action-to-Target Spatial Causality:** Keeps receivers reachable while scrolled (single sticky desktop anchor + mobile thumb-zone Floating Cart Dock), links triggers to destinations via GPU trajectory/flight + spring bounce, and mandates viewport-clamped Portal `Combobox`es with `Escape` propagation guards.
- **Depth-2 UTF-8 Multi-Tab Chrome + Edge Verification (`benchmark_ui.py`):** Auto-crawls top-level AND nested workspace tabs (including mobile drawers and non-ASCII/Vietnamese labels) across both **Google Chrome** and **Microsoft Edge** (`4× CPU`), catching silently clipped mobile tables, full-page `<44×44px` touch targets, `<16px` inputs, and scrolling `backdrop-filter` traps.

![Super-Designer v0.4.0 — 3 Original Verified Builds (Desktop & Mobile)](docs/media/v04-showcase-collage.png)

---

## Video Walkthrough & 25-App Benchmark (`v0.3.0` Baseline)

[![Watch Super-Designer Review Video (HD MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

- **Full HD Review Video (1280×720 · MP4):** [super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

Measured sequentially across **5 blind `no-skill` control apps**, **10 `v0.2.1` apps** (`a783b7e`), and **10 `v0.3.0` apps** on **Google Chrome `159.0.8154.113`** & **Microsoft Edge `159.0.4402.78`** (`4x CPU` throttle, `1440×900` & `375×812`). Full per-app table & scoring formula in [docs/benchmarks/2026-12-26-real-benchmark.md](./docs/benchmarks/2026-12-26-real-benchmark.md).

![Super-Designer Real 25-App Benchmark Numbers](docs/media/sd-card-01-numbers.png)

![No-Skill vs Super-Designer Mobile Head-to-Head](docs/media/sd-card-02-before-after.png)

![No-Skill vs Super-Designer Web and Desktop Head-to-Head](docs/media/h2h-web-desktop-en.png)

## How It Works — `/super-designer-build`, `/super-designer-review` & `/super-designer-fix`

![Super-Designer Build and Fix Verification Loop](docs/media/sd-card-03-build-fix-flow.png)

![Super-Designer Dual-Engine Verify and Bench Diagnosis](docs/media/sd-card-04-verify-bench.png)

![Super-Designer Score Breakdown and IDE/CLI Command Grid](docs/media/sd-card-05-score-audit.png)

---

## Quick Start (2 Steps)

**Step 1 — Clone and install once:**

```powershell
# Windows (PowerShell) — installs all 5 v0.4.0 skills for Claude, Codex, .agents, Gemini & `sd` CLI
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
/super-designer-review ./my-app
/super-designer-fix ./my-app
```

```bash
# In Terminal (from any project directory):
sd audit ./my-app                              # Trap-free static engineering UI audit
sd bench http://127.0.0.1:5173/                # Live Chrome + Edge Depth-2 multi-tab benchmark (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/      # Combined static audit + Chrome & Edge Depth-2 benchmark
```

> *Note:* `sd bench` and `sd verify` require `playwright` in Python (`pip install playwright`). If your terminal does not recognize `sd`, add `%USERPROFILE%\.local\bin` (Windows) or `~/.local/bin` (macOS/Linux) to `PATH`.

## IDE / AI Chat Commands

Type directly in **Claude Code**, **OpenAI Codex**, **Gemini**, or **Antigravity** (autocompletes `/super-designer-*` or short `sd <command>`):

| IDE / Chat Command | Mode | Action |
|---|---|---|
| `/super-designer-build <idea>` | Create | 5-Axis original identity → spatial GPU motion → `audit_ui.py` → live **Chrome + Edge Depth-2** benchmark → auto-fix blockers |
| `/super-designer-renew <dir>` | Redesign | Elevate existing app (preserve brand soul, full-width craft, fly-to-target feedback, lossless mobile cards, Portal `Combobox`) → verify live |
| `/super-designer-review <dir> [url]` | Read-only | Full FE source review + static audit + live **Chrome & Edge Depth-2** benchmark → `/100` score + **Issue · Root Cause · Fix · Expected Result** |
| `/super-designer-fix <dir> [url]` | Fix + Verify | Run full review → patch root causes (Edge FPS, clipped tables/Comboboxes, Escape leaks, overlap) → rebuild & re-verify until PASS |

## 10 Live Showcases & Localized Docs

![Super-Designer — 10 Live Showcases](docs/media/00-showcase-collage.png)

| Language | Guide & Commands | 10-Project Showcase Review |
|---|---|---|
| **🇬🇧 English** | [docs/en/README.md](./docs/en/README.md) | [docs/en/review.md](./docs/en/review.md) |
| **🇻🇳 Tiếng Việt** | [docs/vi/README.md](./docs/vi/README.md) | [docs/vi/review.md](./docs/vi/review.md) |
| **🇨🇳 中文 (简体)** | [docs/zh/README.md](./docs/zh/README.md) | [docs/zh/review.md](./docs/zh/review.md) |

```bash
sd help                 # Print CLI & IDE command summary
python serve_all.py     # Serve all 10 showcase projects locally (4191-4195 & 4201-4205)
```
