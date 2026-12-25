# Cross-Platform Craft: Desktop, Mobile, WebKit/Safari, iOS, Android & Vietnamese UI

Distilled from Apple HIG, Material Design 3, Rauno, Emil Kowalski, Zalo, MoMo, Grab, Deputy, Apple Store Online, and 103 WebKit-verified sites.

## 1. Platform Engineering Matrix

| Dimension | Desktop Web | Mobile Web & WebKit/Safari | iOS Native (HIG) | Android Native (Material 3) |
|---|---|---|---|---|
| **Viewport Height** | `100vh` acceptable on fixed workspace shells | **NEVER `100vh`** → use `min-h-[100svh]` / `100dvh` (avoid pairing `100dvh` with heavy `backdrop-filter` scroll layers) | Safe-area native container insets | Edge-to-edge `WindowInsets` (`statusBars`, `navigationBars`, `ime`) |
| **Safe Areas** | Standard window chrome | `viewport-fit=cover` + `padding-top: env(safe-area-inset-top)` & `padding-bottom: max(16px, env(safe-area-inset-bottom))` | Automatic + custom notch/Dynamic Island clearance | System bar scrims + gesture navigation clearance |
| **Minimum Hit Target** | `≥ 28–32px` controls (`24px` min dense row icons) | `≥ 44×44px` on touch breakpoints (`pointer: coarse`), `≥ 8px` gap between adjacent actions (apply `min-h-[44px]` directly on mobile `<button role="tab">` inside `SegmentedTabs` so outer container padding never shrinks tabs to `34–38px`) | `≥ 44×44pt` strictly | `≥ 48×48dp` strictly |
| **Navigation Chrome** | Collapsible left rail (`220–248px` / `64px` icon rail) + `Cmd/Ctrl+K` palette | Sticky compact top bar + safe-area bottom nav (`≤ 5` tabs) or slide-over menu | Bottom tab bar (or iPad sidebar) + swipe-back edge gesture | Bottom nav (`< 600dp`) → Navigation Rail (`600–840dp`) → Permanent Drawer (`> 840dp`) + Predictive Back |
| **Detail Inspection** | Right slide-over drawer (`420–560px`) or master-detail split | Full-height or multi-detent bottom sheet (`vaul`-style drag-to-dismiss) | Native detent sheet (`medium` / `large`) with grabber + velocity spring | Modal bottom sheet on phone → `ListDetailPaneScaffold` side pane on `≥ 600dp` tablets/foldables |
| **Data Tables** | Sticky `<thead>` + sticky left ID col + 5–7 default cols + inline filters | Transform to vertical stacked cards (2–3 key fields + tap for sheet) OR sticky-ID horizontal scroll with visual edge fade | Inset grouped list rows with trailing tabular value + disclosure chevron | Adaptive list-detail cards on compact, full data table on expanded screens |
| **Biometric Auth** | WebAuthn / external USB scanner + camera kiosk viewfinder | `navigator.mediaDevices` camera stream + clear permission guide + fallback PIN | Native Face ID / Touch ID sheet unobstructed + Dynamic Island active shift timer | Native `BiometricPrompt` with `DEVICE_CREDENTIAL` / inline PIN fallback |
| **Blur / Glass** | Ephemeral overlays only (`backdrop-filter` + `≥ 0.80` alpha) | MUST pair `-webkit-backdrop-filter` + `backdrop-filter` + `transform: translateZ(0)`; solid fallback if scrolling janks | Native `.ultraThinMaterial` / `.regularMaterial` vibrancy | Tonal elevation surface tints (avoid heavy runtime blur on mid-range GPUs) |

## 2. WebKit / Safari Survival Checklist

1. **Dynamic Toolbar Clipping:** Replace Tailwind `h-screen` / `min-h-screen` on fixed app shells, modals, and drawers with `h-[100dvh]` or `min-h-[100svh]`.
2. **Input Auto-Zoom Prevention:** Never set `<input>`, `<select>`, or `<textarea>` font-size below `16px` on mobile iOS WebKit (sub-16px triggers jarring auto-zoom on focus).
3. **Overscroll & Rubber-Band Containment:** Apply `overscroll-behavior: contain` on drawers, sidebars, and modal bodies so scrolling inside a sheet never drags the background page.
4. **Sticky + Overflow Trap:** Never place `overflow: hidden` on an ancestor of a `position: sticky` table header or column; use `overflow-x: clip` if clipping is needed.
5. **Tap Highlight & Touch Action:** Set `-webkit-tap-highlight-color: transparent` paired with an explicit `:active` visual press feedback (`scale-[0.98]` or background tint) and `touch-action: manipulation` to remove 300ms double-tap delay.

## 3. Typography & Vietnamese / Multilingual Craft

Distilled from Zalo, MoMo, Wise Design System, and Stripe:
- **Font Selection for Vietnamese:** Always pick typefaces with native, balanced Vietnamese diacritics (stacked accents like `ệ`, `ữ`, `ắ`, `ồ`):
  - **UI / Body / Headings:** `Be Vietnam Pro`, `Plus Jakarta Sans`, `IBM Plex Sans`, `Manrope`, or system SF Pro / Roboto (never pair a display font missing Vietnamese glyphs, which causes ugly fallback font mixing mid-word!). For Vietnamese editorial serifs (`Newsreader`, `Fraunces`, `Lora`), verify Google Fonts CSS2 axes: ONLY pass `opsz` for families that expose an optical-size axis (`Newsreader`, `Fraunces`), NEVER `Lora` (invalid `opsz` returns HTTP 400 and drops all Google Fonts back to broken Georgia diacritics!).
  - **Numeric / IDs / Timestamps / Logs:** `JetBrains Mono` or `IBM Plex Mono` paired with `font-variant-numeric: tabular-nums`.
- **Line-Height & Diacritic Pixel Clearance (Vietnamese & Global Multilingual):** Stacked diacritics (`Ổn định`, `Hệ thống`, `Quỹ`, `Ắ`, `Ệ`, Thai tone marks, Arabic vowel marks) extend significantly above standard Latin cap-height and below baseline:
  - Headings: `line-height: 1.28–1.38` (never `leading-none` with `overflow-hidden`).
  - Body & Table Cells: `line-height: 1.45–1.55`.
  - **Buttons, Status Badges, Pills & Tabs:** Mandatory `line-height >= 1.38` (`leading-[1.4]`–`leading-[1.45]`) AND minimum vertical padding `py-1` (`>= 4px` top/bottom on pills/badges, `>= 6px` on buttons). **NEVER** pair `py-0.5` + `leading-[1.2]` + `overflow-hidden` on badges containing Vietnamese text—the upper hook of `Ổ`/`Ấ`/`Ệ` will visibly poke out or slice off! Always verify live via `verifyGlyphPixelClearance()` in Phase 5.
- **String Expansion Resilience:** Vietnamese/German labels run 15–35% longer than English equivalents—never lock narrow fixed pixel widths on buttons, tabs, or table headers without graceful wrap or min-width breathing room.
