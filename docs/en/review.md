# Full 10-Project Showcase Review & Chrome/Edge Benchmark — Super-Designer v3.0 (English)

> **Switch Review Language:**
> [🇻🇳 Tiếng Việt](../vi/review.md) |
> **🇬🇧 English** |
> [🇨🇳 中文评测](../zh/review.md) |
> [English Overview](./README.md) |
> [Repo Root](../../README.md)

## Full v3.0 HD Review Video (Web · Desktop · Mobile · Chrome + Edge Benchmark)

[![Watch Super-Designer v3.0 Review Video (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **Watch / Download HD 1280×720 MP4:** [super-designer-review.mp4 (Release v3.0.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

![Super-Designer v3.0 10 Live Showcases](../media/00-showcase-collage.png)

---

## Live Dual-Engine Benchmark: Google Chrome vs Microsoft Edge (`4× CPU` Stress)

Measured with [benchmark_ui.py](../../skill/super-designer/scripts/benchmark_ui.py) on **Google Chrome `159`** and **Microsoft Edge `159`** using real native mouse-wheel & pointer sweeps at `4× CPU` slowdown across `1440×900` & `375×812`:

- **48-Rule Static Audit (`audit_ui.py`):** **10/10 projects pass with `0 ERROR / 0 WARN`** (zero header QA dropdowns, zero hidden QA simulator drawers, full accessibility & typography compliance).
- **Chrome vs Edge Runtime Parity:** **131–144 FPS** (`p95 ~7.1ms`), **Edge delta within `±2 FPS` of Chrome** (zero Windows DirectComposition blur/canvas collapse), `0px` horizontal overflow, `0` clipped multilingual diacritics, `0` console/network failures.

---

## 1. Web Experiences & Editorial (`test-projects/web/` — 3 Projects)

### 01 · Sương Bếp — Seasonal Omakase Dining, Huế (`http://127.0.0.1:4191/`)
- Opens with a serene 2-second seating verdict answering *"Are seats open tonight?"* without breaking warm paper *Ma* aesthetics.
- Features an **interactive 8-seat walnut counter map**, a 6-course tasting intensity arc with a single reference balance line, and zero QA offline-checkbox chrome.

![Sương Bếp v3.0](../media/01-web-suong-bep.png)

### 02 · Vang Âm Lab — Class-A Analog Mastering Studio (`http://127.0.0.1:4192/`)
- Keeps authentic mastering instrumentation while surfacing a **live sonic verdict** above the frequency curve (*"Warm vocals, silky highs — streaming-ready for Spotify & Apple Music"*), a `±1.5 dB` reference band, and interactive **Web Audio tone audition**.
- Pairs every EQ band and `LUFS / CORR / THD` readout with 1-line musical meaning so both artists and engineers understand the sonic impact immediately.

![Vang Âm Lab v3.0](../media/02-web-vang-am.png)

### 03 · Dáng Việt Journal — Vernacular Architecture & Materials (`http://127.0.0.1:4194/`)
- Opens with vivid sensory architecture prose and pairs every thermal/material specification with lived comfort meaning (`3–7°C cooler indoors`).
- Includes a story-first thermal insulation comparison chart (single reference line for standard brick), interactive sun-angle architectural section drawings, and distraction-free `65ch` reading flow.

![Dáng Việt Journal v3.0](../media/03-web-dang-viet.png)

---

## 2. Desktop Operational Workspaces (`test-projects/desktop/` — 2 Projects)

### 04 · AnTâm Clinic OS — Clinical Queue & Lab Triage (`http://127.0.0.1:4193/`)
- Strips all developer/QA state dropdowns from the top bar, leaving only genuine shift (`Morning / Afternoon`) and clinical role pickers.
- Reorders the telemetry strip by clinical urgency, consolidates 5 scattered table icons into a clean `Display` + `Export / Import ▾` + `+ Admit` toolbar with hover-quiet copy controls, and frames the hourly flow chart around an unobstructed **15-minute SLA reference line**.

![AnTâm Clinic OS v3.0](../media/04-desktop-antam-clinic.png)

### 05 · Vốn Lõi — Personal Wealth & Cashflow Workspace (`http://127.0.0.1:4195/`)
- Simplifies the header to 1 period picker + read-only toggle + live refresh; leads the top strip with **immediately spendable cash** separated from net worth plus a 1-click pending reconciliation shortcut.
- Story-first net-worth and cashflow chart with a single goal/budget dashed line, plain liquidity cues on asset allocation rows, hover-only copy buttons, and live **VND-to-words confirmation** with upfront `0 ₫` fee transparency.

![Vốn Lõi v3.0](../media/05-desktop-von-loi.png)

---

## 3. Everyday Consumer Mobile Apps (`test-projects/app/` — 5 Projects)

![5 Human-First Mobile Apps v3.0](../media/00-mobile-showcase-strip.png)

### 06 · Trạm Xanh — Full-Bleed EV Charging Map (`http://127.0.0.1:4201/`)
- Replaces "Map-in-a-Box" with an **edge-to-edge full-screen city map**, 1 floating search pill + locate action + 1-tap filter chips.
- Displays human-outcome pins (`4 open · 7m`, `1 left · 14m`, `Full`) instead of raw `120kW` telemetry, paired with a smooth GPU **3-detent bottom sheet** (`peek → half → full`).

![Trạm Xanh v3.0](../media/06-app-tram-xanh.png)

### 07 · Hạt Mộc — Specialty Coffee Ordering & Rewards (`http://127.0.0.1:4202/`)
- Clean 1-row mobile header with a pickup-counter pill (`Thảo Điền · ~4 min ▾`), flavor-first hero, 1-tap favorite reorder, 3-cue menu cards, and a consumer **Rewards** tab with a story-first savings chart and high-contrast pickup QR.

![Hạt Mộc v3.0](../media/07-app-hat-moc.png)

### 08 · Nhịp Sâu — Sleep, Heart & Recovery Companion (`http://127.0.0.1:4203/`)
- Clean 1-line header (`Nhịp Sâu` + `Last Night ▾`); leads with a **2-second readiness verdict** anchored to a soft personal stability range band, tucks raw `HRV / RHR / SpO2` one tap deeper with plain explanations, and uses everyday sleep-stage labels.

![Nhịp Sâu v3.0](../media/08-app-nhip-sau.png)

### 09 · Tổ Ấm OS — Family Smart Home & Bill Guard (`http://127.0.0.1:4204/`)
- Warm family palette with a header **`Large Text` (`Chữ lớn`) toggle** for older household members; leads with comfort & hourly VND cost verdict instead of raw `kW` wattage, and strips engineering metrics off 48dp room tiles.

![Tổ Ấm OS v3.0](../media/09-app-to-am.png)

### 10 · Lộ Trình — Metro, Flight & Rail Ticket Wallet (`http://127.0.0.1:4205/`)
- Single-row header (`Lộ Trình` + `+ Add Pass`), temporal boarding verdict right at the top of the pass (**"Head to Gate 14B before 14:25 · ~33 min left"**), high-contrast gate QR sheet, and an edge-to-edge interactive **Metro Line 1 spatial map** with 3-detent sheet.

![Lộ Trình v3.0](../media/10-app-lo-trinh.png)
