# Super-Designer v0.4.1

> **Docs:** [🇬🇧 English](./docs/en/README.md) ([Review](./docs/en/review.md)) · [🇻🇳 Tiếng Việt](./docs/vi/README.md) ([Review](./docs/vi/review.md)) · [🇨🇳 中文](./docs/zh/README.md) ([评测](./docs/zh/review.md)) · [📊 Benchmark](./docs/benchmarks/v0.3.0-vs-v0.4.0.md) · [🎬 HD Video](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

Ultra-lean UI/UX design skill (**3.5K tokens**, `-93%` vs `v0.3.0`) and **Depth-2 Multi-Route Chrome + Microsoft Edge** verification harness for **Claude Code**, **OpenAI Codex**, and **Google Gemini / Antigravity**.

![Super-Designer v0.3.0 vs v0.4.0 Real Benchmark](docs/media/benchmark-v03-vs-v04.png)

*Same 10 Web, Desktop & Mobile apps measured before (`v0.3.0`) and after (`v0.4.0`) renewal across 292 Chrome + Edge tabs (`4× CPU`). See full per-app numbers in [docs/benchmarks/v0.3.0-vs-v0.4.0.md](./docs/benchmarks/v0.3.0-vs-v0.4.0.md).*

## Quick Start

**1. Install once:**

```powershell
# Windows (PowerShell)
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

**2. Run in IDE chat or Terminal:**

```text
# IDE / AI Chat (Claude Code · Codex · Gemini · Antigravity)
/super-designer-build modern barbershop booking web app
/super-designer-renew ./my-app
/super-designer-review ./my-app
/super-designer-fix ./my-app
```

```bash
# Terminal CLI (requires `pip install playwright` for live browser benchmarks)
sd verify ./my-app http://127.0.0.1:5173/                   # Static audit + Chrome & Edge Depth-2 crawl
sd verify ./my-app http://127.0.0.1:3000/ --routes /,/admin # Multi-route Next.js / Router verification
sd help                                                     # List all CLI & IDE commands
```

## Commands

| Command | Mode | What it does |
|---|---|---|
| `/super-designer-build <idea>` | Create | 5-Axis identity → spatial GPU motion → static audit → Chrome + Edge Depth-2 verification |
| `/super-designer-renew <dir>` | Redesign | Preserves brand soul while upgrading full-width layout, spatial causality, Portal `Combobox`, lossless mobile cards |
| `/super-designer-review <dir> [url]` | Read-only | Full FE source review + static audit + Chrome/Edge Depth-2 benchmark → `/100` score & root-cause report |
| `/super-designer-fix <dir> [url]` | Fix + Verify | Patches Edge FPS drops, clipped mobile tables/Comboboxes, Escape leaks & `<44px` targets until PASS |

## 10 Renewed Showcases (`v0.4.0`)

![Super-Designer v0.4.0 — 10 Renewed Showcases](docs/media/00-showcase-collage.png)

```bash
python serve_all.py   # Launch all 10 live showcases locally (ports 4191-4195 & 4201-4205)
```

Read per-app breakdowns in [English](./docs/en/review.md) · [Tiếng Việt](./docs/vi/review.md) · [中文](./docs/zh/review.md).
