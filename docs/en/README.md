# Super-Designer v3.0 (English)

> **Language / Ngôn ngữ / 语言:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([Review](../vi/review.md)) |
> **🇬🇧 English** · [Full 10-Project Review](./review.md) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [Repo Root](../../README.md)

A production UI/UX operating system built for **Claude Code**, **OpenAI Codex**, and **Google Gemini** across **Web**, **Desktop**, and **Mobile Apps** — powered by **Human-First Data Expression**, **Dual-Engine Chrome + Microsoft Edge Benchmarking**, and **7 One-Word Lazy Commands (`sd ...`)**.

[![Watch Super-Designer v3.0 Full Review Video (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

## What v3.0 Fixes at the Root

- **"Engineer-Brain" AI Interfaces:** Stops dumping raw telemetry (`120kW`, `HRV 68 ms`, `1.42 kW`, `REM`, `PNR`) onto everyday users before answering their 2-second human question.
- **"Map-in-a-Box" & Developer Chrome Leaks:** Replaces cramped `240px` boxed maps with full-bleed spatial canvases + 1 floating search pill + 3-detent GPU bottom sheets, and bans developer/QA simulator dropdowns (`Online / Live Data / Test Mode`) across all user-facing UIs.
- **Hidden Microsoft Edge FPS Drops:** Benchmarks live active scroll & hover under `4× CPU` stress on **both Google Chrome and Microsoft Edge**, exposing Windows DirectComposition blur readbacks, oversized canvas textures, and smooth-scroll clashes before release.
- **Prompt Fatigue:** Replaces repetitive multi-paragraph UI instructions with **7 short `sd` commands** that run the full build, audit, and dual-engine benchmark automatically.

## 7 Built-In Lazy Commands (`sd <command>`)

| Command | Mode | What the Agent Executes & Reports |
|---|---|---|
| `sd build <idea>` | Create | Audience/Surface/Style lock → full UI + primitives + bespoke SVG logo → build → 48-rule audit → **Chrome + Edge** benchmark → auto-fix blockers |
| `sd renew <dir>` | Redesign | Redesigns an existing app to Human-First & Anti-Slop standards, strips QA chrome → build → audit → Chrome + Edge report |
| `sd verify <url/dir>` | Read-only | Static audit + live **Chrome & Edge** benchmark (`1440×900` & `375×812`) → **Pass/Fail · Exact Metric · Root Cause · Concrete Fix** |
| `sd fix <dir> [url]` | Fix + Verify | Runs `sd verify` → fixes every blocker, Edge FPS drop, overlap, overflow & diacritic clip → rebuilds & re-verifies live |
| `sd bench <url...>` | Read-only | Side-by-side **Chrome vs Microsoft Edge** active-stress FPS, `p95`/`max` frame time, `>50ms` frames, and blur/canvas budgets |
| `sd humanize <dir>` | Copy & Data | Converts technical/engineer-brain copy into 2-second human verdicts, story-first charts (1 benchmark line) & ≤ 3 cues/card |
| `sd score <dir> [url]` | Read-only | 10-dimension `/100` scorecard + Top 3 highest-impact improvements |

## Full 10-Project Showcase & Chrome/Edge Benchmark

👉 **[Open the English 10-Project Review & Benchmark Report](./review.md)**

![Super-Designer v3.0 10 Live Showcases](../media/00-showcase-collage.png)

## Quick Install

```powershell
# Windows (PowerShell) — installs to Claude Code, Codex, .agents & Gemini
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

```bash
# Static 48-rule audit
python skill/super-designer/scripts/audit_ui.py <project-dir>

# Real Dual-Engine Chrome + Microsoft Edge benchmark (4x CPU laptop stress)
python skill/super-designer/scripts/benchmark_ui.py --url http://127.0.0.1:4201/ --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4
```
