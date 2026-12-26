# Super-Designer v0.4.0 (English)

> **Language / Ngôn ngữ / 语言:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([Review](../vi/review.md)) |
> **🇬🇧 English** · [Full 10-Project Review](./review.md) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [📊 25-App Benchmark](../benchmarks/2026-12-26-real-benchmark.md) |
> [Repo Root](../../README.md)

Ultra-lean UI/UX design skill (**~3.2K tokens**, `-93%` context reduction) and **Depth-2 Chrome + Microsoft Edge** verification harness for **Web**, **Desktop**, and **Mobile Apps** — built for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

## What's New in `v0.4.0`
- **Ultra-Lean (`~3.2K tokens`):** 3 crisp Markdown files with zero repetitive taste bureaucracy.
- **Action-to-Target Spatial Causality:** Reachable scrolled receivers (single sticky desktop anchor + mobile thumb-zone dock), GPU trajectory/flight feedback, and viewport-clamped Portal `Combobox`es with `Escape` guards.
- **3 Style-Matched Motion Archetypes:** *Editorial Glide*, *Mechanical Snap*, and *Tactile Instrument* (strictly GPU `transform`/`opacity`/`clip-path`).
- **Depth-2 UTF-8 Chrome + Edge Verification:** Auto-crawls nested tabs & mobile drawers across both engines (`4× CPU`), catching clipped mobile tables, `<44×44px` controls, `<16px` inputs, and scrolling blur traps.

![Super-Designer v0.4.0 — 3 Original Verified Builds](../media/v04-showcase-collage.png)

[![Watch Super-Designer Review Video (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

👉 **[Open the 10-Project Review](./review.md)** · **[25-App Real Benchmark](../benchmarks/2026-12-26-real-benchmark.md)**

## Visual Proof & Command Flow (25-App Real Benchmark)

![Super-Designer Real 25-App Benchmark Numbers](../media/sd-card-01-numbers.png)
![No-Skill vs Super-Designer Mobile Head-to-Head](../media/sd-card-02-before-after.png)
![No-Skill vs Super-Designer Web and Desktop Head-to-Head](../media/h2h-web-desktop-en.png)
![Super-Designer Build and Fix Verification Loop](../media/sd-card-03-build-fix-flow.png)
![Super-Designer Dual-Engine Verify and Bench Diagnosis](../media/sd-card-04-verify-bench.png)
![Super-Designer Score Breakdown and IDE/CLI Command Grid](../media/sd-card-05-score-audit.png)

## Quick Start (2 Steps)

**Step 1 — Clone & install once:**

```powershell
# Windows (PowerShell) — installs v0.4.0 skills for Claude, Codex, .agents, Gemini & `sd` CLI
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
sd bench http://127.0.0.1:5173/                # Live Chrome + Edge Depth-2 benchmark (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/      # Combined static audit + Chrome & Edge Depth-2 benchmark
sd help                                        # Print CLI & IDE commands
python serve_all.py                            # Serve all 10 showcase apps locally (4191-4195 & 4201-4205)
```

> *Note:* `sd bench` and `sd verify` require `playwright` in Python (`pip install playwright`). If your shell does not recognize `sd`, add `%USERPROFILE%\.local\bin` (Windows) or `~/.local/bin` (macOS/Linux) to `PATH`.

## IDE / AI Chat Commands

| IDE / Chat Command | Mode | Action |
|---|---|---|
| `/super-designer-build <idea>` | Create | 5-Axis identity → spatial GPU motion → `audit_ui.py` → live **Chrome + Edge Depth-2** benchmark → auto-fix blockers |
| `/super-designer-renew <dir>` | Redesign | Elevate existing app (preserve brand soul, full-width craft, fly-to-target feedback, lossless mobile cards) → verify live |
| `/super-designer-review <dir> [url]` | Read-only | Full FE source review + static audit + live **Chrome & Edge Depth-2** benchmark → `/100` score + **Issue · Root Cause · Fix · Expected Result** |
| `/super-designer-fix <dir> [url]` | Fix + Verify | Run full review → fix root causes (Edge FPS, clipped tables/Comboboxes, overlap) → rebuild & re-verify until PASS |

![Super-Designer 10 Live Showcases](../media/00-showcase-collage.png)
