# Super-Designer Real Head-to-Head Benchmark (25 Apps)

Controlled benchmark comparing **5 blind `no-skill` control apps**, **10 `v2.1.0` apps** (extracted verbatim from git commit `a783b7e`), and **10 `v3.0.0` apps** (`HEAD`), evaluated sequentially with the exact canonical `audit_ui.py` (48 static rules) and `benchmark_ui.py` (real Chromium engines).

## Environment & Methodology

- **Google Chrome:** `159.0.8154.113`
- **Microsoft Edge:** `159.0.4402.78`
- **GPU / Driver:** `ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)`
- **Stress Profile:** Native wheel scroll + pointer sweep under `4x CPU` throttle across Desktop (`1440×900`) and Mobile (`375×812`) viewports, run sequentially on an uncontended GPU.
- **Control Cohort (`no-skill`, 5 apps):** Built blind from the same Vite + React + TypeScript + Tailwind starter and the same domain prompts (EV Map, Smart Home, Clinic OS, Wealth OS, Omakase Web) with zero Super-Designer rules loaded, 1 run per app.
- **Deterministic Objective Score (`/100`):** Starts at `100`; deducts `10` per static ERROR (cap `-40`), `4` per static WARN (cap `-24`), `8` per unique `(rule_id, viewport)` runtime FAIL (cap `-30`), and `3` per unique runtime WARN (cap `-12`), floor `0`.

## Cohort Summary (100% Measured)

| Cohort | Apps | Static 48-Rule Clean (`0E/0W`) | Avg Static Issues (`E/W`) | QA Chrome Leaks | Layout & Diacritic Clean | Mobile `>=44px` & `>=16px` Clean | Chrome / Edge Avg FPS | Objective Score `/100` |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **no-skill** | 5 | `0/5` (`0.0%`) | `22.2` (`11.2E / 11.0W`) | `0/5` | `2/5` (`40.0%`) | `0/5` (`0.0%`) | `139.3 / 140.2` | **24.6** |
| **v2.1.0** (`a783b7e`) | 10 | `5/10` (`50.0%`) | `0.5` (`0.0E / 0.5W`) | `5/10` | `10/10` (`100.0%`) | `9/10` (`90.0%`) | `142.5 / 142.7` | **97.4** |
| **v3.0.0** (`HEAD`) | 10 | `10/10` (`100.0%`) | `0.0` (`0.0E / 0.0W`) | `0/10` | `10/10` (`100.0%`) | `10/10` (`100.0%`) | `141.8 / 142.5` | **100.0** |

> **Note on FPS:** On a desktop RTX 3060, all three cohorts averaged `139–144 FPS` under GPU compositing (`0` Edge frames `>50ms` in `no-skill` and `v3.0.0`; `1` in `v2.1.0`). The measured gap is driven by static UI quality rules (`22.2 → 0.0` issues/app), QA chrome leaks (`5/10 → 0/10`), layout overlaps & Vietnamese diacritic clipping (`40% → 100%` clean), and mobile touch/input safety (`0% → 100%` clean).

## Per-App Measured Results (All 25 Apps)

| Cohort | App | Platform | Static (`E/W`) | QA Leak | Chrome D/M FPS | Edge D/M FPS | Sub-44px | Sub-16px | Overflow / Overlap / Clip | Score |
|---|---|---|---:|---|---:|---:|---:|---:|---|---:|
| no-skill | `01-ev-map` | mobile | `13E/10W` | No | `144 / 144` | `144 / 144` | `8` | `1` | `0 / Y / 0` | **3** |
| no-skill | `02-smart-home` | mobile | `8E/4W` | No | `137.1 / 122.5` | `137.2 / 131.1` | `6` | `0` | `0 / 0 / 0` | **41** |
| no-skill | `03-clinic-os` | desktop | `17E/15W` | No | `138.9 / 144` | `139.8 / 144` | `9` | `0` | `0 / 0 / Y` | **19** |
| no-skill | `04-wealth-os` | desktop | `14E/18W` | No | `144 / 130.4` | `144 / 130.3` | `5` | `0` | `0 / 0 / Y` | **27** |
| no-skill | `05-omakase-web` | web | `4E/8W` | No | `144 / 144` | `144 / 144` | `2` | `0` | `0 / 0 / 0` | **33** |
| v2.1.0 | `01-omakase-dining` | web | `0E/0W` | No | `144 / 144` | `144.1 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v2.1.0 | `02-analog-audio-studio` | web | `0E/0W` | No | `144 / 140.8` | `144 / 140.7` | `0` | `0` | `0 / 0 / 0` | **100** |
| v2.1.0 | `04-architecture-journal` | web | `0E/0W` | No | `144 / 140` | `144 / 139.2` | `2` | `0` | `0 / 0 / 0` | **97** |
| v2.1.0 | `03-clinical-health-os` | desktop | `0E/1W` | YES | `144 / 141.6` | `144 / 143.2` | `0` | `0` | `0 / 0 / 0` | **96** |
| v2.1.0 | `05-wealth-portfolio-os` | desktop | `0E/1W` | YES | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **96** |
| v2.1.0 | `01-ev-charging-map` | mobile | `0E/0W` | No | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v2.1.0 | `02-specialty-coffee-order` | mobile | `0E/0W` | No | `138.4 / 142.4` | `138.5 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v2.1.0 | `03-sleep-recovery-health` | mobile | `0E/1W` | YES | `144 / 144.1` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **96** |
| v2.1.0 | `04-smart-home-hub` | mobile | `0E/1W` | YES | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **96** |
| v2.1.0 | `05-transit-ticket-wallet` | mobile | `0E/1W` | YES | `138.4 / 137.2` | `138.5 / 137` | `0` | `0` | `0 / 0 / 0` | **93** |
| v3.0.0 | `01-omakase-dining` | web | `0E/0W` | No | `144 / 122.8` | `144 / 130.2` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `02-analog-audio-studio` | web | `0E/0W` | No | `144 / 132.8` | `144 / 136.7` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `04-architecture-journal` | web | `0E/0W` | No | `144 / 142.3` | `144 / 140.7` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `03-clinical-health-os` | desktop | `0E/0W` | No | `144 / 141.5` | `144 / 143.2` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `05-wealth-portfolio-os` | desktop | `0E/0W` | No | `144 / 140.7` | `144 / 140.8` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `01-ev-charging-map` | mobile | `0E/0W` | No | `144 / 143.1` | `144 / 142.2` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `02-specialty-coffee-order` | mobile | `0E/0W` | No | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `03-sleep-recovery-health` | mobile | `0E/0W` | No | `144 / 144.1` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `04-smart-home-hub` | mobile | `0E/0W` | No | `144 / 144` | `144 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |
| v3.0.0 | `05-transit-ticket-wallet` | mobile | `0E/0W` | No | `143.2 / 140.5` | `144.1 / 144` | `0` | `0` | `0 / 0 / 0` | **100** |

## Reproduce Locally

```bash
python serve_all.py
sd audit ./test-projects/app/01-ev-charging-map
sd bench http://127.0.0.1:4201/
```
