# Top 10 Trending Scroll Styles (Compressed Production Playbook)

Curated from **62 verified scroll styles** researched by 10 specialized subagents (mean score `94.7/100`, **10/10 GPU compositor-safe**, WebKit/Safari-hardened, and `prefers-reduced-motion` compliant). Full 62-pattern archive lives in `research/trending_scroll_styles.json`.

## Instant Scroll Style Selector

| Surface / Need | Recommended Scroll Pattern(s) |
|---|---|
| **Desktop Marketing / Showcase / Dashboard Wheel Glide** | `#1` Inertial Scroll Normalization (Lenis / auto-stopping rAF) |
| **Feature Cards, Editorial Grids & Reading Progress** | `#2` Native CSS `view()` Progress Reveal (+ zero-JS `scaleX` reading rail) |
| **1,000–50,000 Row Enterprise Tables / Live Logs** | `#3` Fixed-Row Windowed Virtualization + Scroll Restoration |
| **Mobile Drawers, Filter Sheets & Map Overlays** | `#4` Nested Multi-Detent Bottom Sheet Scroll Handoff (`overscroll-behavior: contain`) |
| **Photo Carousels, Property Cards & Filter Rails** | `#5` Asymmetric Peek Card Scroll-Snap Rail (+ subtle static `mask-image` edge fade) |
| **Content-Heavy Apps & Reading Chrome** | `#6` Direction-Aware Smart Navbar + Sticky Stuck Shadow |
| **Product Feature Chapters & Pricing/Case Decks** | `#7` Sticky Stacking Card Deck Overtake · `#8` Split Sticky Scrollytelling Crossfade |
| **Flagship Hardware / 3D Product Launches** | `#9` Pre-Decoded Canvas Image Sequence Scrub (`100svh`) · `#10` Clip-Path Curtain Unveil |

---

## The Top 10 Production Scroll Recipes

### 1. Inertial Smooth Scroll Normalization + Smooth Anchor Glide (`lenis-native-scroll-normalization`)
- **Use:** Silky desktop mouse-wheel inertia AND smooth in-page anchor/CTA glide (`#section` links and jump buttons) without hijacking `position: sticky` or causing 0ms anchor teleports.
- **Spec:** Lightweight zero-dep rAF wheel & anchor scroller (`ui/useSmoothScroll.ts`, auto-cancels rAF at `< 0.5px` delta → **0 idle animations**). Intercept clicks on same-page `a[href^="#"]` links (including `#top` / logo return-to-top clicks!) and export `smoothScrollTo(targetOrIdOrY)`, compute exact `targetY` subtracting sticky header height / `scroll-margin-top`, animate smoothly over `480–650ms` via eased rAF curve calling `window.scrollTo({ top, behavior: 'instant' })`, emit a `super-designer:nav-scroll` event to lock the header visible, and cancel immediately if user scrolls/clicks/presses scroll keys mid-glide. Mark inner scrollable modals/tables/canvases with `data-lenis-prevent` / overflow bailout.
- **WebKit / Mobile:** Never apply `transform: translate3d` on the document scroll root (breaks Safari `sticky` & `100svh`); keep wheel inertia disabled on touch (`pointer: coarse`), while anchor glides use clean eased scroll or instant jump under `prefers-reduced-motion`.
- **Reduced Motion:** Skip wheel inertia and use instant jump scrolling. *Refs:* Studio Freight, Lenis.

### 2. Native CSS `view()` Progress Card & Media Reveal (`view-progress-card-reveal`)
- **Use:** Zero-JS compositor-thread reveals tied directly to viewport entry progress (plus optional `animation-timeline: scroll()` `scaleX(0→1)` top reading bar).
- **Spec:** Keep base state visible (`opacity: 1; transform: none;`) outside `@supports (animation-timeline: view())`. Inside `@supports`, bind `animation: reveal linear both; animation-timeline: view(block); animation-range: entry 0% cover 35%;` animating `opacity: 0; translateY(28px) scale(0.97)` → settled.
- **WebKit / Mobile:** Never put `overflow: hidden` on ancestor wrappers (breaks `view()` and `sticky`)—always use `overflow-x: clip`.
- **Reduced Motion:** `animation: none; opacity: 1; transform: none;`. *Refs:* scroll-driven-animations.style, WebKit Blog.

### 3. Fixed-Row Windowed Table Virtualization (`fixed-row-windowed-table-virtualization`)
- **Use:** 60fps scrolling for dense HR directories, ledgers, telemetry logs, and catalogs (`> 100` rows).
- **Spec:** `@tanstack/react-virtual` (`estimateSize`, `overscan: 15`) inside fixed-height `contain: strict` scroller + opaque `sticky top-0` `<thead>`; position visible rows with `transform: translateY(${row.start}px)`. Save/restore `scrollTop` + filter query in URL/`history.state` on back navigation.
- **WebKit / Mobile:** Add `overscroll-behavior-y: contain`, promote sticky `<thead>` via `transform: translateZ(0)`, avoid mixing CSS `content-visibility: auto` inside JS-virtualized rows (breaks iOS fling height math).
- **Reduced Motion:** `scroll-behavior: auto` and `transition: none` on rows. *Refs:* Linear, Supabase, TanStack Virtual.

### 4. Nested Multi-Detent Bottom Sheet Scroll Handoff (`nested-bottom-sheet-scroll-handoff`)
- **Use:** Mobile drawers, filter sheets, and map overlays where scrolling inner content transitions seamlessly into dragging the sheet down.
- **Spec:** Inner list uses `overflow-y: auto; overscroll-behavior-y: contain`. Gate sheet drag handoff strictly when `inner.scrollTop <= 0 && deltaY > 0` (`touchmove` `{ passive: false }`), driving `transform: translate3d(0, var(--y), 0)` across detents (`25% / 55% / 90%`) with `cubic-bezier(0.32, 0.72, 0, 1)`.
- **WebKit / Mobile:** Size outer container in `100dvh` with `padding-bottom: max(16px, env(safe-area-inset-bottom))`; lock background `body` scroll only while open.
- **Reduced Motion:** Snap cleanly between detents with `≤ 120ms` opacity fade and no spring overshoot. *Refs:* Vaul, Apple Maps, Radix/Base UI.

### 5. Asymmetric Peek Card Scroll-Snap Rail (`peek-card-scroll-snap-rail`)
- **Use:** Horizontal photo carousels, property cards, category chips, and showcase rails that clearly show the next card peeking in.
- **Spec:** `display: flex; gap: 1rem; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 1.5rem; overscroll-behavior-x: contain; scrollbar-width: none;`. Children: `flex: 0 0 82%; max-width: 340px; scroll-snap-align: start;`. Add static edge fade via subtle `mask-image` gradient when scrollable.
- **WebKit / Mobile:** Use `touch-action: pan-x` + `overscroll-behavior-x: contain` so horizontal swipes never trigger Safari edge-back navigation or hijack vertical scroll.
- **Reduced Motion:** Keep native snap intact; set `scroll-behavior: auto`. *Refs:* Airbnb, Spotify, Apple Store.

### 6. Persistent Desktop Navigation + Safe Mobile Smart Navbar (`direction-aware-smart-navbar`)
- **Use:** Keeping primary navigation effortlessly reachable on desktop while gently reclaiming viewport space on long mobile reading views.
- **Spec:**
  - **Desktop (`≥ 768px`):** Keep primary navigation headers (`≤ 68px`) **stably pinned visible (`sticky top-0`)** with a pre-painted `::after` hairline shadow (`opacity 0→1` when stuck) and **active-section scroll-spy highlighting**—**NEVER hide a desktop header when the user clicks a nav anchor (e.g., `"Câu chuyện"`, `"Sản phẩm"`) or casually browses down the page!**
  - **Mobile (`< 768px`) / Dedicated Long-Form Reading Auto-Hide:** Hide via `transform: translateY(-100%)` (`240ms var(--ease-style)`) ONLY after `≥ 100px` cumulative deliberate downward drag past `y > 160px` (NEVER on tiny `18px` jitter!). Immediately reveal on upward scroll, at `scrollY <= 80`, on `:hover` / `:focus-within`, while any dropdown/drawer is open, AND **lock visible (`navLockUntil >= 1000ms`) whenever any header nav link or `super-designer:nav-scroll` anchor glide fires**!
- **WebKit / Mobile:** Clamp negative `scrollY` and bottom rubber-band bounce on iOS Safari so elastic overscroll never causes hide/show flicker; pad with `env(safe-area-inset-top)`.
- **Reduced Motion:** Keep navbar statically pinned (`translateY(0)`) with no slide teleport. *Refs:* Medium, Substack, Apple Docs.

### 7. Sticky Stacking Card Deck Overtake (`sticky-stacking-card-overtake`)
- **Use:** Layered feature/product storytelling decks where each incoming card neatly stacks atop the previous card.
- **Spec:** Each card uses `position: sticky; top: calc(2rem + var(--index) * 1.25rem); z-index: var(--index)`. As the next card enters (`view-timeline` or `IntersectionObserver`/rAF), scale previous card gently (`transform: scale(calc(1 - 0.04 * var(--depth)))`) and dim via an inner dark overlay (`opacity: 0 → 0.14`) — strictly GPU `transform`/`opacity`, never animating `filter` or `box-shadow`.
- **WebKit / Mobile:** Bound card stages with `min-height: 100svh`; zero `overflow: hidden` ancestors (`overflow-x: clip` only).
- **Reduced Motion:** Disable scaling/dimming; render flat stacked cards with uniform vertical gap. *Refs:* CodyHouse, Bramus Demos.

### 8. Continuous Scroll-Coupled Split Storytelling Stage (`split-sticky-timeline-scope-crossfade`)
- **Use:** Explaining craft processes, hardware architecture, or multi-chapter stories where a sticky visual stage responds **continuously and tangibly** to every pixel of scroll—**NEVER a passive flat image just riding alongside the scrollbar with a bare opacity blink!**
- **Spec:** Desktop `≥ 1024px` 2-column Grid (`1fr 1.15fr`); right visual stage `position: sticky; top: calc(var(--header-h) + 24px); align-self: start`. Drive a continuous normalized progress CSS variable (`--scroll-p: 0..1` and per-chapter local progress `--ch-p: 0..1`) via a scroll-only rAF listener writing directly to `stageEl.style.setProperty(...)` (**zero React `setState` per scroll pixel**, **0 idle CPU when scroll stops**):
  1. **Progressive Spatial Reveal:** Transition between chapters with a **continuous scroll-scrubbed `clip-path: inset(calc((1 - var(--ch-p)) * 100%) 0 0 0)` curtain wipe** (or radial/horizontal shutter wipe matching `--motion-style`) paired with subtle continuous depth scale (`scale(calc(1.07 - 0.07 * var(--ch-p)))`), NOT an abrupt binary opacity flash!
  2. **Multi-Plane Depth & Synchronized Telemetry:** Layer a crisp foreground metadata/caption plate or step datum that glides subtly at a secondary parallax offset (`translate3d(0, calc((0.5 - var(--ch-p)) * 18px), 0)`) alongside a continuous GPU progress hairline (`transform: scaleX(var(--scroll-p))`).
  3. **True 3D / Spatial Alternative:** When presenting 3D objects or hardware showcases, couple `--scroll-p` directly to real interactive Three.js/WebGL camera azimuth/elevation interpolation or a pre-decoded frame sequence (`Scroll #9`)—never label a static sticky 2D photo as a "3D scroll effect"!
- **WebKit / Mobile:** Collapse to clean single-column stacked pairs (`visual` + `step`) below `1024px`; use `svh` units and `overflow-x: clip`. Never place `animation-timeline: view()` inside a `position: sticky` wrapper.
- **Reduced Motion:** Unstick stage (`position: relative; height: auto`), disable continuous scrub transforms, and pair each static visual directly with its step. *Refs:* Stripe, Apple Product Stories, The Pudding, NYT Interactive.

### 9. Pre-Decoded Canvas Image Sequence Scrub (`canvas-image-sequence-scrub`)
- **Use:** Flagship hardware/3D reveals (Experience mode) holding 60fps on Safari/mobile without heavy live WebGL meshes.
- **Spec:** Tall track (`height: 400svh–550svh`) wrapping a `position: sticky; top: 0; height: 100svh` `<canvas>`. Preload 60–120 compact WebP frames; draw via `ctx.drawImage()` ONLY when frame index changes; cap backing DPR at `Math.min(devicePixelRatio, 2)`.
- **WebKit / Mobile:** Serve smaller widths (`≤ 800px`) on mobile and stage-load first 24 frames first so iOS Safari never hits tab VRAM crash limits.
- **Reduced Motion:** Render 1 crisp keyframe poster with normal static callout sections. *Refs:* Apple Vision Pro, AirPods Pro.

### 10. Clip-Path Curtain Scroll Unveil (`clip-path-curtain-scroll-unveil`)
- **Use:** High-craft editorial photography, architecture/real-estate galleries, and case-study media reveals.
- **Spec:** Start at `clip-path: inset(100% 0 0 0 round 12px)` and unveil to `clip-path: inset(0 0 0 0 round 0px)` (`cubic-bezier(0.22, 1, 0.36, 1)`) via `@supports (animation-timeline: view())` (`entry 10% cover 45%`) with `IntersectionObserver` `.is-revealed` fallback for Safari `< 26`.
- **WebKit / Mobile:** Add `transform: translateZ(0)` on clipped media to prevent Safari rounded-corner bleed; match vertex counts when using `polygon()`.
- **Reduced Motion:** `animation: none; clip-path: none;` showing full media immediately. *Refs:* Locomotive, Studio Freight, Framer.

---

### Universal Scroll Guardrails (Never Break)
1. **Never `overflow: hidden` on page wrappers** (`html`/`body`/`main`) — use `overflow-x: clip` so `position: sticky` and CSS `view()` never silently break!
2. **Never `background-attachment: fixed`** and **never call `setState` on raw `scroll` events** without rAF/threshold gating.
3. **Zero Idle Loops:** Inertial smooth scroll rAF loops MUST stop completely once settled (`< 0.5px` delta) so `document.getAnimations()` / CPU stays `0` at rest.
4. **Never Combine `html { scroll-behavior: smooth; }` with JS rAF `useSmoothScroll()` / Lenis:** Calling `window.scrollTo(0, y)` on every 16ms rAF tick while CSS `scroll-behavior: smooth` is active restarts Chromium's native ease-in animation every frame, causing severe scroll stutter or complete freeze. Always omit `scroll-behavior: smooth` from `html` when JS smooth scroll is enabled, ALWAYS pass `window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })` inside the rAF tick, and immediately cancel the rAF loop on `pointerdown`, `keydown`, `touchstart`, and `hashchange` so scrollbar drags, keyboard scrolling, and anchor jumps are never hijacked.
5. **Never Apply `animation-timeline: view()` Inside `position: sticky` Wrappers:** Sticky pinning alters the element's viewport box progression and can clip or freeze `curtain-unveil` / `view()` reveals mid-scroll. Apply `view()` reveals strictly to non-sticky flow elements (or use `IntersectionObserver` on sticky stages).
