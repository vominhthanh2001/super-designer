# Full 10-Project Showcase Review & Chrome/Edge Benchmark — Super-Designer v0.3.0 (English)

> **Switch Review Language:**
> [🇻🇳 Tiếng Việt](../vi/review.md) |
> **🇬🇧 English** |
> [🇨🇳 中文评测](../zh/review.md) |
> [📊 25-App Benchmark](../benchmarks/2026-12-26-real-benchmark.md) |
> [English Overview](./README.md) |
> [Repo Root](../../README.md)

## Full v0.3.0 HD Review Video (Web · Desktop · Mobile · Chrome + Edge Benchmark)

[![Watch Super-Designer v0.3.0 Review Video (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

- **Watch / Download HD 1280×720 MP4:** [super-designer-review.mp4 (Release v0.3.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

![Super-Designer v0.3.0 10 Live Showcases](../media/00-showcase-collage.png)

---

## Live Dual-Engine Benchmark: Google Chrome vs Microsoft Edge (`4× CPU` Stress)

Measured with [benchmark_ui.py](../../skill/super-designer/scripts/benchmark_ui.py) on **Google Chrome `159.0.8154.113`** and **Microsoft Edge `159.0.4402.78`** using native mouse-wheel & pointer sweeps at `4× CPU` slowdown across `1440×900` & `375×812` ([full 25-app table](../benchmarks/2026-12-26-real-benchmark.md)):

- **48-Rule Static Audit (`audit_ui.py`):** **10/10 projects pass with `0 ERROR / 0 WARN`** (vs `0/5` clean and `22.2` avg issues/app without the skill).
- **Chrome vs Edge Runtime Parity:** **141.5 Chrome / 141.6 Edge avg FPS**, **`0` runtime FAILs**, `0px` horizontal overflow, `0` overlapping controls, `0` clipped badges, `0` buttons `<44px`, objective average score **`99.4 / 100`** (vs **`24.6 / 100`** without skill).

![No-Skill vs Super-Designer v0.3.0 Web & Desktop Head-to-Head](../media/h2h-web-desktop-en.png)

---

## 1. Web Experiences & Editorial (`test-projects/web/` — 3 Projects)

### 01 · Kiri Counter — Seasonal Omakase, Portland (`http://127.0.0.1:4191/`)
- Opens with a serene 2-second seating verdict (*"3 seats open — 2 together at 6:00 PM, 1 at 8:30 PM"*) anchored by a crisp 2px vertical accent rule and Newsreader display typography.
- Features an **interactive 8-seat walnut counter map**, a 6-course tasting intensity arc with a single reference balance line, `$165 / guest` clarity upfront, and zero QA chrome.

![Kiri Counter v0.3.0](../media/01-web-omakase.png)

### 02 · Kestrel Mastering — Class-A Analog Studio, Nashville & London (`http://127.0.0.1:4192/`)
- Keeps authentic analog mastering instrumentation while surfacing a **live sonic verdict** above the frequency curve (*"Warm vocals, silky top end — ready for Spotify & Apple Music"*), a `±1.5 dB` reference band, and interactive **Web Audio tone audition**.
- Pairs every EQ band and `-13.5 LUFS / +0.92 CORR / 0.28% THD` readout with crisp 1-line musical meanings.

![Kestrel Mastering v0.3.0](../media/02-web-analog-studio.png)

### 03 · Monolith — Issue 14 · Rammed Earth, Daylight & Thermal Calm (`http://127.0.0.1:4194/`)
- Opens with sensory architecture prose paired with lived comfort outcomes (`3–7°C cooler indoors without mechanical air`) and an architectural 2×2 hairline metadata grid.
- Includes a story-first thermal insulation comparison chart (`Standard Brick · 0.81` reference line), interactive sun-angle architectural section drawings, and distraction-free `65ch` reading flow.

![Monolith Journal v0.3.0](../media/03-web-architecture-journal.png)

---

## 2. Desktop Operational Workspaces (`test-projects/desktop/` — 2 Projects)

### 04 · Alder Clinical — Outpatient Queue & Lab Triage (`http://127.0.0.1:4193/`)
- Strips all developer/QA state dropdowns from the top bar, leaving only genuine shift (`Morning · 07:30–12:00`) and clinical role pickers.
- Anchors 4 urgency-ordered KPI cards, consolidates table tools into `Display` + `Export / Import ▾` + `+ Admit`, eliminates truncation in the `Immediate Attention` rail, and frames hourly arrivals around a clear **15-minute SLA Target** line.

![Alder Clinical v0.3.0](../media/04-desktop-clinical-os.png)

### 05 · Ledgerline — Personal Wealth & Cashflow Workspace (`http://127.0.0.1:4195/`)
- Simplifies the header to period picker + `View Only` lock + `Sync`; leads cleanly with **immediately spendable cash (`$184,200`)** separated from total net worth (`$2,486,500`) and a 1-click `2 pending items` shortcut.
- Story-first net-worth and cashflow chart with a single goal dashed line (`Year-end plan · $2.38M`), plain liquidity cues on asset allocation rows, hover-only copy buttons, and live **USD-to-words confirmation** with upfront `$0.00` fee clarity.

![Ledgerline v0.3.0](../media/05-desktop-wealth-os.png)

---

## 3. Everyday Consumer Mobile Apps (`test-projects/app/` — 5 Projects)

![5 Human-First Mobile Apps v0.3.0](../media/00-mobile-showcase-strip.png)

### 06 · VoltWay — Full-Bleed EV Charging Map, San Francisco (`http://127.0.0.1:4201/`)
- Replaces "Map-in-a-Box" with an **edge-to-edge vector city map**, 1 floating search pill + locate action + 3 unclipped 1-tap filter chips (`All`, `Open now`, `Fast ~20m`).
- Displays human-outcome pins (`3 open · 4m`, `5 open · 9m`, `Full`) instead of raw `120kW` telemetry, paired with a smooth GPU **3-detent bottom sheet** (`peek → half → full`).

![VoltWay v0.3.0](../media/06-app-ev-map.png)

### 07 · Alder Roasters — Specialty Coffee Ordering & Rewards (`http://127.0.0.1:4202/`)
- Clean 1-row mobile header with a pickup-bar pill (`SoHo · ~4 min ▾`), single-line roasted-today eyebrow, framed roastery cup art, 1-tap favorite reorder, 3-cue menu cards, and a **Rewards** tab with savings trend and pickup QR pass.

![Alder Roasters v0.3.0](../media/07-app-specialty-coffee.png)

### 08 · Duskline — Sleep, Heart & Recovery Companion (`http://127.0.0.1:4203/`)
- Clean 1-line header (`Duskline` + `Last Night ▾`); leads with a **2-second readiness verdict** anchored to a soft personal steady-range band (`86/100`), tucks raw `HRV / RHR / SpO2` one tap deeper with plain explanations, and renders smooth rounded nocturnal sleep-stage capsules (`Awake / REM / Light / Deep`).

![Duskline v0.3.0](../media/08-app-sleep-recovery.png)

### 09 · Hearth Home — Family Smart Home & Bill Guard (`http://127.0.0.1:4204/`)
- Warm family stone palette with a header **`Large Text` toggle** for older household members; leads with comfort & hourly USD spend verdict (`$1.85 / $3.00`, `About $0.28/hr`) instead of raw `kW` wattage, and clean single-line 48dp device tiles (`Living AC`, `Ceiling Light`, `Air Purifier`, `Water Heater`).

![Hearth Home v0.3.0](../media/09-app-smart-home.png)

### 10 · Waypass — Flight, Metro & Rail Ticket Wallet (`http://127.0.0.1:4205/`)
- Single-row header (`Waypass` + `+ Add Pass`) with 3 clean unclipped mode chips (`Flight`, `Metro Line 1`, `Rail`), temporal boarding verdict right at the top (**"Head to Gate 14B before 2:25 PM · About 33 min left"**), high-contrast gate QR sheet, complete unclipped timeline, and an edge-to-edge interactive **Metro Line 1 spatial map**.

![Waypass v0.3.0](../media/10-app-transit-wallet.png)
