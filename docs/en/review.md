# 10-Project Showcase Review — Super-Designer v0.4.0 (English)

> **Language:** **🇬🇧 English** · [🇻🇳 Tiếng Việt](../vi/review.md) · [🇨🇳 中文评测](../zh/review.md) · [📊 Benchmark](../benchmarks/v0.3.0-vs-v0.4.0.md) · [English Overview](./README.md) · [Repo Root](../../README.md)

All 10 showcase applications (`3 Web`, `2 Desktop`, `5 Mobile`) were renewed with **`Super-Designer v0.4.0`** and verified sequentially on **Google Chrome `159.0.8154.113`** and **Microsoft Edge `159.0.4402.78`** (`4× CPU`, `1440×900` & `375×812`, **292 Depth-2 tabs crawled**).

- **Full-Suite Pass:** **10/10 (`100%`)** vs `5/10` on `v0.3.0` (`34 → 0` static + Depth-2 defects).
- **Performance:** **141.6 FPS** mean across Chrome & Edge (`1.0 FPS` worst Edge delta vs `8.3 FPS` on `v0.3.0`), **`0` frames `>50ms`**, `0px` horizontal overflow, `0` `<44×44px` controls, `100%` Portal `Combobox` & spatial feedback coverage.
- **HD Review Video (MP4):** [Watch / Download](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

![Super-Designer v0.3.0 vs v0.4.0 Real Benchmark](../media/benchmark-v03-vs-v04.png)

![Super-Designer v0.4.0 — 10 Renewed Showcases](../media/00-showcase-collage.png)

---

## 1. Web Experiences (`test-projects/web/` — 3 Projects)

### 01 · Kiri Counter — Seasonal Omakase, Portland (`http://127.0.0.1:4191/`)
- Fixed invalid Google Fonts `opsz` axis (`1E → 0E`) and mobile Edge blur parity (`-8.3 → -0.1 FPS`); added interactive 8-seat walnut counter selection with GPU trajectory tokens flying to the sticky Reserve anchor + spring badge bounce.

![Kiri Counter v0.4.0](../media/01-web-omakase.png)

### 02 · Kestrel Mastering — Class-A Analog Studio (`http://127.0.0.1:4192/`)
- Eliminated all `14` Depth-2 mobile `<44×44px` failures; upgraded frequency curve with GPU-smooth analog preset morphing, interactive Web Audio tone audition, and portaled `Combobox` pickers with `Escape` guards.

![Kestrel Mastering v0.4.0](../media/02-web-analog-studio.png)

### 03 · Monolith — Architecture & Climate Monograph (`http://127.0.0.1:4194/`)
- Fixed invalid `opsz` font axis and all `6` mobile footnote `[1]/[2]/[3]` `<44×44px` touch failures; added GPU sundial beam sweep, plate-to-Folio flying bookmark tokens, and a viewport-clamped Portal `Combobox`.

![Monolith v0.4.0](../media/03-web-architecture-journal.png)

---

## 2. Desktop Workspaces (`test-projects/desktop/` — 2 Projects)

### 04 · Alder Clinical — Outpatient Queue & Lab Triage (`http://127.0.0.1:4193/`)
- Cleared all `10` mobile `Lab Results` `<44×44px` touch failures; upgraded to lossless stacked mobile cards, click-to-cross-filter arrival chart, portaled `Combobox`es with `Escape` isolation, and spring arrival flashes on patient admission & lab sign-off.

![Alder Clinical v0.4.0](../media/04-desktop-clinical-os.png)

### 05 · Ledgerline — Personal Wealth & Cashflow (`http://127.0.0.1:4195/`)
- Cleared all `10` Depth-2 mobile `<44×44px` tab failures and tightened mobile sticky header to `103px`; added GPU `clip-path` mechanical tab rail, live transfer delta cues, arrival row highlights, and reversible `Undo` rollback.

![Ledgerline v0.4.0](../media/05-desktop-wealth-os.png)

---

## 3. Consumer Mobile Apps (`test-projects/app/` — 5 Projects)

![5 Consumer Mobile Apps — Super-Designer v0.4.0](../media/00-mobile-showcase-strip.png)

### 06 · VoltWay — Full-Bleed EV Charging Map (`http://127.0.0.1:4201/`)
- Full-bleed vector San Francisco map with 3-detent GPU sheet, spring pin capsules, session-to-History arrival causality, finite 2-beat live beacons (`0` idle infinite animations), and portaled `Combobox` filters (`144.0 / 144.0 FPS`).

![VoltWay v0.4.0](../media/06-app-ev-map.png)

### 07 · Alder Roasters — Specialty Coffee Ordering (`http://127.0.0.1:4202/`)
- Parabolic GPU fly-to-bag tokens, thumb-zone Floating Cart Dock, `>=44×44px` inline `− qty +` menu steppers, and viewport-clamped Portal store picker (`144.0 FPS` desktop Chrome & Edge across 44 crawled tabs).

![Alder Roasters v0.4.0](../media/07-app-specialty-coffee.png)

### 08 · Duskline — Sleep, Heart & Recovery (`http://127.0.0.1:4203/`)
- Tactile GPU hypnogram scrubbing, rolling readiness metrics, beacon pulses on period switches, and portaled `Last Night` period selector (`0E/0W`, `40` Depth-2 tabs clean).

![Duskline v0.4.0](../media/08-app-sleep-recovery.png)

### 09 · Hearth Home — Family Smart Home & Energy (`http://127.0.0.1:4204/`)
- Warm family stone UI with `Large Text` toggle, WAAPI energy-arc flight feedback when toggling devices/scenes, and portaled room/home selectors (`0E/0W`, `32` Depth-2 tabs clean).

![Hearth Home v0.4.0](../media/09-app-smart-home.png)

### 10 · Waypass — Flight, Metro & Rail Wallet (`http://127.0.0.1:4205/`)
- Anodized ticket token flights into Wallet on pass creation/mode switch, arrival detent sheen + reversible `Undo`, `>=48px` cross-filtering commute bars, and portaled station search (`144.0 / 144.0 FPS`).

![Waypass v0.4.0](../media/10-app-transit-wallet.png)
