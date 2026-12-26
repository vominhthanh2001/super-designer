# Super-Designer Real Head-to-Head Benchmark (25 Apps)

Controlled benchmark comparing **5 blind `no-skill` control apps (100% English)**, **10 `v0.2.1` apps** (extracted verbatim from git commit `a783b7e`), and **10 `v0.3.0` apps (100% English, `HEAD`)**, evaluated sequentially with the canonical `audit_ui.py` (48 static rules) and `benchmark_ui.py` (real Chromium engines).

## Environment & Methodology

- **Google Chrome:** `159.0.8154.113`
- **Microsoft Edge:** `159.0.4402.78`
- **GPU / Driver:** `ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)`
- **Stress Profile:** Native wheel scroll + pointer sweep under `4x CPU` throttle across Desktop (`1440×900`) and Mobile (`375×812`) viewports, run sequentially on an uncontended GPU.
- **Control Cohort (`no-skill`, 5 apps):** Built blind from the same Vite + React + TypeScript + Tailwind starter and the same domain prompts (EV Map, Smart Home, Clinic OS, Wealth OS, Omakase Web) with zero Super-Designer rules loaded, 1 run per app.
- **Deterministic Objective Score (`/100`):** Starts at `100`; deducts `10` per static ERROR (cap `-40`), `4` per static WARN (cap `-24`), `8` per unique `(rule_id, viewport)` runtime FAIL (cap `-30`), and `3` per unique runtime WARN (cap `-12`), floor `0`.

## Visual Head-to-Head (5 Matched Pairs · 100% English)

![No-Skill vs Super-Designer v0.3.0 — Web & Desktop Head-to-Head](../media/h2h-web-desktop-en.png)

![No-Skill vs Super-Designer v0.3.0 — Mobile Head-to-Head](../media/sd-card-02-before-after.png)

## Cohort Summary (100% Measured)

| Cohort | Apps | Static 48-Rule Clean (`0E/0W`) | Avg Static Issues (`E/W`) | QA Chrome Leaks | Layout & Clip Clean | Mobile `>=44px` & `>=16px` Clean | Chrome / Edge Avg FPS | Objective Score `/100` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **no-skill (EN)** | 5 | `0/5` (`0.0%`) | `22.2` (`11.2E / 11.0W`) | `0/5` | `2/5` (`40.0%`) | `0/5` (`0.0%`) | `142.1 / 141.9` | **24.6** |
| **v0.2.1** (`a783b7e`) | 10 | `5/10` (`50.0%`) | `0.5` (`0.0E / 0.5W`) | `5/10` | `10/10` (`100.0%`) | `9/10` (`90.0%`) | `142.5 / 142.7` | **97.4** |
| **v0.3.0 (EN)** | 10 | `10/10` (`100.0%`) | `0.0` (`0.0E / 0.0W`) | `0/10` | `10/10` (`100.0%`) | `10/10` (`100.0%`) | `141.5 / 141.6` | **99.4** |

> **Note on FPS:** On a desktop RTX 3060, all three cohorts averaged `141–143 FPS` under GPU compositing (`0` runtime FAILs across all `10/10` `v0.3.0` apps; 2 single-frame jitter WARNs at `132.7–138.2 FPS`). The measured gap is driven by static UI quality rules (`22.2 → 0.0` issues/app), QA chrome leaks (`5/10 → 0/10`), layout overlaps & tight badge text clipping (`40% → 100%` clean), and mobile touch/input safety (`0% → 100%` clean; `33` buttons `<44px` + `1` input `<16px` vs `0`).

## Per-App Measured Results (All 25 Apps)

| Cohort | App | Platform | Static (`E/W`) | QA Leak | Chrome D/M FPS | Edge D/M FPS | Sub-44px | Sub-16px | Overflow / Overlap / Clip | Score |
|---|---|---|---:|---|---:|---:|---:|---:|---|---:|
| no-skill | `01-ev-map` | mobile | `13E/10W` | No | `144 / 144` | `144 / 144` | `8` | `1` | `0 / Y / 0` | **3** |
| no-skill | `02-smart-home` | mobile | `8E/4W` | No | `137.3 / 138.8` | `137.2 / 137.1` | `7` | `0` | `0 / 0 / 0` | **41** |
| no-skill | `03-clinic-os` | desktop | `17E/15W` | No | `141.4 / 144` | `142.3 / 144` | `9` | `0` | `0 / 0 / Y` | **19** |
| no-skill | `04-wealth-os` | desktop | `14E/18W` | No | `142.3 / 141.3` | `140.6 / 141.4` | `7` | `0` | `0 / 0 / Y` | **27** |
| no-skill | `05-omakase-web` | web | `4E/8W` | No | `144 / 144` | `144 / 144` | `2` | `0` | `0 / 0 / 0` | **33** |
| v0.2.1 | `01-omakase-dining` | web | `0E/0W` | No | `144 / 144` | `144.1 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.2.1 | `02-analog-audio-studio` | web | `0E/0W` | No | `144 / 140.8` | `144 / 140.7` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.2.1 | `04-architecture-journal` | web | `0E/0W` | No | `144 / 140` | `144 / 139.2` | `2` | `0` | `0 / 0 / 0` | **97** |
| v0.2.1 | `03-clinical-health-os` | desktop | `0E/1W` | YES | `144 / 141.6` | `144 / 143.2` | `0` | `0` | `0 / 0 / 0` | **96** |
| v0.2.1 | `05-wealth-portfolio-os` | desktop | `0E/1W` | YES | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **96** |
| v0.2.1 | `01-ev-charging-map` | mobile | `0E/0W` | No | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.2.1 | `02-specialty-coffee-order` | mobile | `0E/0W` | No | `138.4 / 142.4` | `138.5 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.2.1 | `03-sleep-recovery-health` | mobile | `0E/1W` | YES | `144 / 144.1` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **96** |
| v0.2.1 | `04-smart-home-hub` | mobile | `0E/1W` | YES | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **96** |
| v0.2.1 | `05-transit-ticket-wallet` | mobile | `0E/1W` | YES | `138.4 / 137.2` | `138.5 / 137` | `0` | `0` | `0 / 0 / 0` | **93** |
| v0.3.0 | `01-omakase-dining` (`Kiri Counter`) | web | `0E/0W` | No | `143.3 / 138.2` | `144 / 132.7` | `0` | `0` | `0 / 0 / 0` | **97** |
| v0.3.0 | `02-analog-audio-studio` (`Kestrel Mastering`) | web | `0E/0W` | No | `144 / 143.2` | `144 / 143.2` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `04-architecture-journal` (`Monolith`) | web | `0E/0W` | No | `144 / 139` | `144 / 139` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `03-clinical-health-os` (`Alder Clinical`) | desktop | `0E/0W` | No | `144 / 135.2` | `144 / 136.9` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `05-wealth-portfolio-os` (`Ledgerline`) | desktop | `0E/0W` | No | `144 / 133.9` | `144 / 133.8` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `01-ev-charging-map` (`VoltWay`) | mobile | `0E/0W` | No | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `02-specialty-coffee-order` (`Alder Roasters`) | mobile | `0E/0W` | No | `138.6 / 140.8` | `138.5 / 143.2` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `03-sleep-recovery-health` (`Duskline`) | mobile | `0E/0W` | No | `137.3 / 142.2` | `138.2 / 142.3` | `0` | `0` | `0 / 0 / 0` | **97** |
| v0.3.0 | `04-smart-home-hub` (`Hearth Home`) | mobile | `0E/0W` | No | `144 / 144` | `144 / 143.1` | `0` | `0` | `0 / 0 / 0` | **100** |
| v0.3.0 | `05-transit-ticket-wallet` (`Waypass`) | mobile | `0E/0W` | No | `143.2 / 144` | `144.1 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |

## Reproduce Locally

```bash
python serve_all.py
sd audit ./test-projects/app/01-ev-charging-map
sd bench http://127.0.0.1:4201/
```
