# Motion, FPS Budgets, Blur & Visual Effects Engineering

Distilled from Linear, Superhuman, Apple HIG, Emil Kowalski (Sonner/Vaul), Rauno Freiberg, IBM Carbon, Plaid, Grab, MoMo, Flighty, and WebKit/Chromium compositor engineering.

## 1. Latency-Budgeted Loading System

Match visual feedback strictly to elapsed duration:

| Elapsed Window | Pattern | Implementation Rules |
|---|---|---|
| **0 – 300ms** | **Silent / Optimistic** | Do NOT flash a spinner (flicker increases perceived latency). Reversible low-risk toggles/approvals update immediately with subtle pending state and mandatory `onError` rollback + undo/retry toast. |
| **300ms – 1s** | **Localized Inline Busy** | Keep navigation & sibling controls interactive. Lock the triggering button (`disabled`, preserve width with `min-w`), render subtle 14px spinner + concise present-participle verb (`Saving…`, `Syncing…`). |
| **1s – 10s** | **Geometry-Matched Skeleton** | Mirror exact container heights, row heights (`48px`), avatars (`32px`), and line heights (`CLS < 0.05`). Use GPU `transform: translateX` linear shimmer (`1.4–1.8s`, low contrast delta)—ban `animate-pulse` and ban `background-position` shimmer. Always provide timeout/error exit. |
| **> 10s or Hardware/Biometric Ops** | **Discrete Multi-Stage Progress** | Never use fake `%` bars stuck at `99%`. Show named stages (`Capture` → `Liveness` → `Match` → `Logged`), immediate duplicate-trigger lock, and fallback CTA (`PIN / Badge / Retry`) within `1.5–2s` on stall/denial. |

## 2. Biometric & Hardware Flow Choreography (Face Scan & Fingerprint)

1. **`idle`:** Hardware readiness badge (`Camera Ready · 30fps`, `Optical Sensor Connected`), active shift context, single trigger.
2. **`positioning` / `touch_detected`:** Face viewfinder with centered reticle + 3-word spatial guidance (`Center your face`, `Hold still`); Fingerprint tactile pad with radial ripple + progress ring (`0% → 100%`).
3. **`verifying`:** Discrete in-place stage progression (`1. Capture` → `2. Liveness` → `3. Match` → `4. Log`), re-trigger locked.
4. **`verified`:** Crisp `200ms` morph into confirmed state with avatar, name, tier, `tabular-nums` confidence score, exact timestamp, and kiosk auto-reset countdown + `Done now`.
5. **`failed` / `low_confidence` / `hardware_unavailable`:** Cause + recovery in `≤ 15 words` + secondary fallback (`Fingerprint` / `Face` / `6-Digit PIN`) surfaced within `1.5–2s`.

## 3. Purposeful Motion Tokens, Regional Choreography, Smooth Scroll & FPS Budget

| Motion Category | Duration | Easing | Usage |
|---|---:|---|---|
| **Micro-feedback** (toggle, icon morph `Copy→Check`, press `scale-[0.98]`) | `80–150ms` | `cubic-bezier(0.2, 0, 0, 1)` | Immediate tactile & in-place icon state response |
| **Enter** (popover, dropdown, combobox unfold, filter chip) | `150–220ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Fast start, smooth settle |
| **Exit** (dismiss modal, close combobox, remove row) | `120–180ms` | `cubic-bezier(0.4, 0, 1, 1)` | Snappier out than in (always mounted until finished) |
| **Regional Entrance (`ui/RevealRegion`)** | `240–340ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Directional per-zone reveal (stagger `30–50ms`) |
| **Drawer / Sheet / View Swap** | `220–320ms` | `cubic-bezier(0.32, 0.72, 0, 1)` | Overdamped deceleration (zero trampoline bounce) |
| **Active Scan / Waveform / Progress** | `1200–1600ms` | `ease-in-out` | Active ONLY during live scan/stream—stops completely when paused/idle |

### Zone-Purpose Motion Budget (Analyze Before Animating Any Region!)
Before choosing entrance animations for ANY user's project, classify every screen and section by **user intent**, NOT just screen geometry:

| Zone Purpose | Examples (Universal — Classify Each Project's Own Zones) | Entrance Choreography Rule | Where Smooth Motion Belongs |
|---|---|---|---|
| **Tier 1: Showcase / Brand Presentation Zone** | Hero banners, brand story chapters, product/artwork/portfolio exhibitions, editorial cover spreads, scroll-coupled storytelling stages | **Expressive & Style-Matched:** Directional `ui/RevealRegion` (`from-left`, `from-right`, shutter/curtain `clip-path`), viewport-staggered `RevealItem` (`index * 45ms`, cap `240ms`), and scroll-coupled `--scroll-p`. Never blanket bottom-up across the whole page! | Both viewport/scroll reveals AND interactive details (`InteractiveMediaCard`, modals, smooth anchor glide). |
| **Tier 2: Core Functional / Task / Reading Zone** | Dashboards, data tables, search/filter toolbars, forms, checkouts, wallets, device controllers, maps/trackers, daily mobile utility tabs, long-form reading sections | **Quiet & Immediate (BAN Theatrical Slides):** **NO** `from-left`/`from-right` flying panels and **NO** staggered `RevealItem` card waterfalls! Mount immediately (`0ms`) or use a whisper-light `100–140ms` opacity fade (`<= 4px` max). | Strictly **task-driven state & disclosure feedback**: quiet `PageTransition` route/tab crossfade (`120–160ms`), loading skeletons & inline `Icon → Spinner → Check/Alert` button morphs, offline/error/empty/role-locked transitions, and user-triggered `Combobox`, `Collapsible`, `OverlaySurface` (modal/drawer/bottom-sheet), and optimistic toggles. |

### Region-Specific Directional Choreography (Apply ONLY to Tier 1 Showcase Zones!)
Inside **Showcase / Brand Presentation Zones**, never drag an entire page upward as a single bottom-up block. Pick GPU-safe entrance recipes from the **Top 50 Trending Entrance Playbook** ([entrance-choreography-50.md](./entrance-choreography-50.md)) matching each showcase region's physical intent:
- **Showcase Header / Eyebrow:** `from-top` (`translateY(-6px) → 0`) or pure `fade` (`opacity 0 → 1`).
- **Showcase Left Editorial Copy:** `from-left` (`translateX(-14px) → 0`).
- **Showcase Right Hero Visual / 3D Stage / Architectural Plate:** `from-right` (`translateX(18px) → 0`), shutter/curtain `clip-path`, or subtle optical scale (`scale(0.975) → 1`).
- **Showcase Product / Exhibition Galleries:** Viewport-staggered `RevealItem` (`index * 45ms`, capped `240ms`) — **never** on operational lists, control grids, or search/filter toolbars!
- Always use `animation-fill-mode: backwards` so settled elements carry `transform: none` (never trapping `position: fixed` descendants).

### Desktop Inertial Smooth Scroll & Top 10 Scroll Choreography
Pick scroll mechanics matching your surface from [scroll-choreography-10.md](./scroll-choreography-10.md) (Lenis/rAF inertial wheel glide, CSS `view()`, windowed virtualization, nested bottom-sheet handoff, horizontal peek snap rail, smart sticky navbar, stacking deck overtake, split sticky scrollytelling, canvas sequence scrub, clip-path curtain). For desktop inertial smoothing (`ui/useSmoothScroll.ts`):
  - Intercept non-ctrl `wheel` events only when not inside a scrollable inner container (`overflow-y: auto|scroll` with remaining scroll room) and not when an overlay modal locks body scroll.
  - Interpolate via `requestAnimationFrame` (`current += (target - current) * 0.13`) and **cancel the rAF loop immediately once `Math.abs(target - current) < 0.5`** so idle CPU/animations remain strictly **0**.
  - Automatically bypass when `matchMedia('(prefers-reduced-motion: reduce)').matches` or `matchMedia('(pointer: coarse)').matches`.

### Runtime FPS Targets (Hard Gates)
- **Desktop (60Hz):** `≥ 58 FPS` average during scroll, drawer open/close, filter/view switch, and active biometric scan; `p95 frame time ≤ 16.7ms`; **0 long frames `> 50ms`**.
- **Mobile / WebKit:** `≥ 55 FPS` (60Hz) with **0 jank spikes `> 33ms`** on touch scroll or sheet transitions.
- **Idle Animation Hygiene:** `document.getAnimations()` MUST return **0 infinite running animations** when the app is idle (no background pulses, floating glows, or invisible spinners eating battery/GPU).

## 4. Detailed Visual Effects & GPU Compositing Budget

Every visual effect carries real GPU/WebKit rendering cost. Follow these strict engineering limits:

### A. Blur & Glassmorphism (`backdrop-filter`, `filter: blur()`)
- **Layer Cap:** At most **1–2 visible `backdrop-filter` surfaces simultaneously** on screen. **NEVER stack blur-on-blur** (e.g., blurred toast on top of blurred modal scrim on top of blurred sticky bar causes multi-pass framebuffer sampling jank and WebKit flicker).
- **Blur Radius Cap:** `≤ 12px` for ephemeral overlays/toasts (`blur(8px–12px)`), `≤ 4px` for modal scrims (`blur(2px–4px)`). **Ban `blur-2xl` / `blur-3xl` / `blur(>= 20px)`** on live DOM elements.
- **Required WebKit Safeguards:** Always pair `-webkit-backdrop-filter` + `backdrop-filter` + `transform: translateZ(0)` + solid-enough surface opacity (`≥ 0.82`) + `@supports not (backdrop-filter: blur(1px))` opaque fallback.
- **Banned Blur Placements:** NEVER apply `backdrop-filter` to scrolling containers (`overflow-y-auto`), table headers/rows (`<thead>`/`<tr>`), forms, or repeated grid cards.

### B. Shadows & Elevation (`box-shadow`, `filter: drop-shadow`)
- **3-Tier Elevation Cap:** Tier 0 = flat `1px` hairline border (cards, tables); Tier 1 = crisp popover shadow (`shadow-popover`); Tier 2 = modal/drawer/floating-bar shadow (`shadow-drawer` / `shadow-floatbar`).
- **Never Animate `box-shadow` Directly:** Changing `box-shadow` repaints the full bounding box every frame. If hover elevation is needed on clickable controls, animate `opacity` on a pre-painted pseudo-element or swap crisp border color (`transition-colors`).
- **Ban `filter: drop-shadow()` on Repeated Cards/List Items:** Runs per-pixel alpha convolution on GPU; reserve strictly for isolated single hero SVGs if ever needed.

### C. Gradients, Shimmers & Blending (`linear-gradient`, `mix-blend-mode`, `background-attachment`)
- **GPU Shimmer Only:** Animate skeleton shimmer with `::after { transform: translateX(-100%) → translateX(100%) }`. **NEVER animate `background-position`** (forces main-thread paint every frame).
- **Ban `mix-blend-mode` / `background-blend-mode` on Scrolling or Large Surfaces:** Breaks compositor fast paths and causes severe Safari/mobile frame drops.
- **Ban `background-attachment: fixed`:** Causes full-viewport repaint on every scroll tick and breaks on iOS Safari.

### D. Masking, Clip-Path & SVG Filters (`clip-path`, `mask-image`, `<feGaussianBlur>`, `<feTurbulence>`)
- **SVG Filter Ban on Large/Scrolling Regions:** Live `<feGaussianBlur>`, `<feDropShadow>`, and `<feTurbulence>` noise filters tax mobile CPUs heavily—never apply to full-viewport backgrounds or cards.
- **Active SVG Stroke Animations (`stroke-dashoffset`):** Keep bounded (`≤ 200×200px`), animate strictly during active progress/scan, and use GPU `transform` for spinning indicators.

### E. Compositor Layer Promotion & `will-change` VRAM Discipline
- **Compositor-Only Transitions:** Animate ONLY `transform`, `opacity`, and `clip-path`. Ban `transition-all`, `transition-[width]`, `transition-[height]`, `margin`, `padding`, `top`, `left`.
- **`will-change` Budget:** NEVER attach `will-change: transform` to list rows, table cells, or grid cards (explodes GPU VRAM tiles and crashes mobile WebKit tabs). Limit to ≤ 3 actively animating shell elements (e.g., active drawer/sheet) or remove once settled.

### F. Scroll Physics, Overscroll & Hardware Media Cleanup
- **Zero Layout-Thrashing Scroll Listeners:** Never call `setState` or interleave DOM reads (`getBoundingClientRect`) and writes inside `scroll` handlers; use `position: sticky`, CSS `scroll-snap`, or `IntersectionObserver`.
- **Overscroll Containment:** Apply `overscroll-behavior: contain` on every scrollable drawer, modal, and popover so mobile rubber-band scrolling never drags the background document.
- **Subpixel Crispness:** Avoid scaling text containers `> 1.02` (`hover:scale-105` blurs text on WebKit/Windows); keep button press scale subtle (`active:scale-[0.98]`, `80–120ms`).
- **Webcam / Canvas / WebGL Cleanup:** Always stop media tracks (`stream.getTracks().forEach(t => t.stop())`) and cancel `requestAnimationFrame` loops on unmount or tab switch.

### G. Mandatory Reduced Motion Contract
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
