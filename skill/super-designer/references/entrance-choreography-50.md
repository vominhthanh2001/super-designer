# Top 50 Trending UI Entrance Patterns (Compressed Production Playbook)

Distilled from **268 hot-trending entrance patterns** researched by 20 specialized web-research agents across Awwwards, Codrops, Motion.dev, GSAP, Apple HIG, Material Design 3 Expressive, Linear, Stripe, Vercel, Rauno Freiberg, Emil Kowalski, Radix, Base UI, and modern CSS (`@starting-style`, View Transitions API, `animation-timeline: view()`). All 50 are **100% GPU compositor-safe** and include `prefers-reduced-motion` fallbacks.

## Instant Region-to-Entrance Selector (Ban Monotonous Bottom-Up!)

Never wrap a whole page in one bottom-up slide. Pick 1 pattern per layout zone matching your Surface Mode:

| Layout Zone | Best `Operate` Picks (Fast `120–280ms`) | Best `Persuade / Experience` Picks (`280–900ms`) |
|---|---|---|
| **Top Header / Tabs / Nav** | `#11` Sliding `layoutId` Tab Pill · `#13` Persistent-Shell Crossfade · `#25` Tabular Odometer | `#12` View Transitions Morph · `#15` Stripe Mega-Menu Morph · `#49` Dynamic Island Morph |
| **Hero Left Copy / Headline** | `#13` Persistent-Shell Crossfade · `#16` Subtle Depth-Scale | `#1` Stacked Eyebrow–Headline Stagger · `#2` Masked Line Slide-Up · `#3` Split-Word Stagger · `#4` Clip-Path Curtain · `#5` Serif Opacity Bloom |
| **Hero Right Product / 3D Stage** | `#6` Colorway Crossfade Slide · `#46` Damped Camera Dolly-In | `#7` Lateral Stage Glide (`from-right`) · `#8` Wireframe-to-Render Wipe · `#9` Studio Spotlight Settle · `#10` Opposing Split-Stage Slide · `#43` Cursor-Tilt Wake-Up |
| **Grids / Bento / Scroll** | `#16` Subtle Depth-Scale Pop (`0.97→1`) · `#19` Filter FLIP Reorder | `#17` CSS `view()` Scale-Fade · `#18` Scroll-Snap Carousel · `#20` Split Sticky Narrative · `#21` Bento Hero-First Stagger |
| **Tables / Feeds / Charts** | `#22` Floating Bulk-Bar Rise · `#23` Hover-Reveal Row Cluster · `#24` Grid `0fr→1fr` Accordion · `#26` Live-Feed Top-Insert · `#27` Crosshair Magnetic Glide | `#28` Clip-Path Area Wave Unveil · `#25` Tabular Odometer Roll |
| **Modals / Drawers / Menus** | `#29` Command Palette Top-Drop · `#30` macOS Optical Scale · `#32` Origin-Aware Combobox Unfold · `#34` Native `<dialog>` `@starting-style` · `#35` Overdamped Right Slide | `#31` Multi-Detent Velocity Bottom Sheet · `#33` Floating Detached Action Sheet · `#44` Matched-Geometry Hero Zoom · `#47` M3 FAB Container Transform |
| **Buttons / Copy / Loading** | `#38` GPU `translateX` Shimmer Dissolve · `#39` Sonner Stacked Toast (Undo only) · `#40` Copy-Icon Silent Morph · `#41` Width-Locked Button State Morph | `#36` AI Token Opacity Stream · `#37` Favorite Heart Pop · `#42` BlurHash Blur-to-Crisp Reveal |
| **Biometric / Node / Mobile OS** | `#45` Selection Floating Toolbar Pop · `#50` Face ID Reticle Contraction | `#14` iOS Push/Pop Parallax · `#48` Android Predictive-Back 90% Scale |

---

## Pack 1: Hero & Kinetic Typography (5 Patterns)

1. **Stacked Eyebrow–Headline–Subtitle Stagger** (`hero-headline-stack`, Persuade, `850–1200ms` total, `cubic-bezier(0.16,1,0.3,1)`): Sequence eyebrow (`y:12→0, opacity:0→1`) → masked headline (`y:105%→0%`, `-0.2s` overlap) → subtitle → CTAs. *Reduced:* instant `opacity:1`. *Refs:* Stripe, Linear.
2. **Masked Line Slide-Up** (`hero-left-headline`, Persuade, `650–900ms`, `0.16,1,0.3,1`): Line mask wrapper with `overflow:hidden; padding-bottom:0.14em; margin-bottom:-0.14em` (preserves Vietnamese/descenders!); slide inner `translateY(110%→0%)`, `80–110ms` stagger after `document.fonts.ready`. *Refs:* GSAP SplitText, Stripe.
3. **Split-Word Stagger** (`hero-left-headline`, Persuade, `500–750ms`, `0.16,1,0.3,1`): `sr-only` full text + `aria-hidden` word spans translating `translateY(100%→0%)`, `45–75ms` stagger. *Refs:* Motion.dev, Vercel, Raycast.
4. **Clip-Path Text Curtain** (`hero-center-headline`, Experience, `700–1000ms`, `0.77,0,0.175,1`): `clip-path: inset(100% 0 0 0) → inset(0)` paired with gentle inner counter-translate `translateY(35%→0%)`. *Refs:* Codrops, GSAP.
5. **Serif-to-Canvas Opacity Bloom** (`hero-center-headline`, Read, `700–950ms`, `0.215,0.61,0.355,1`): Display serif `opacity:0; translateY(10px) scale(0.97)` → settled, `55ms` stagger. *Refs:* Resend, Arc.

## Pack 2: Product & Hardware Lateral Stage (5 Patterns)

6. **Colorway Crossfade Slide** (`colorway-stage-viewport`, Operate+Exp, `280–340ms`, `0.16,1,0.3,1`): `view-transition-name: active-chassis`; old slides left (`280ms`), new glides from right (`320ms`). *Refs:* Apple iPhone, Polestar, Rimowa.
7. **Lateral Stage Glide Enter** (`hero-right-product`, Persuade, `520–680ms`, `0.16,1,0.3,1`): `@starting-style { opacity:0; transform:translate3d(64px,0,0); }` → settled `(0,0,0)` (product glides horizontally from right—never rises from floor!). *Refs:* Apple MacBook Air, Polestar, Sonos.
8. **Schematic Wireframe-to-Render Mask Wipe** (`feature-stage-center`, Experience, `800–1050ms`, `0.16,1,0.3,1`): Render layer reveals via `clip-path: inset(0 100% 0 0) → inset(0)` synced with a `translate3d` scan beam. *Refs:* Teenage Engineering, Nothing.tech, Polestar.
9. **Studio Spotlight Scale-Settle** (`hero-right-product`, Experience, `750–950ms`, `0.16,1,0.3,1`): Subtle rim backdrop `scale(0.72→1)` + product asset `scale(1.07→1)` with `opacity:0→1` (`transform`/`opacity` transitions only, never `transition:all`). *Refs:* Apple MacBook Pro, Leica, Polestar.
10. **Opposing Split-Stage Slide** (`split-hero-stage`, Persuade, `560–680ms`, `0.22,1,0.36,1`): Left copy glides `translate3d(-40px,0,0)→0` while right hardware glides `translate3d(48px,0,0)→0` simultaneously. *Refs:* Nothing Phone, Framework, Rimowa.

## Pack 3: Navigation, Tabs & View Choreography (5 Patterns)

11. **Sliding `layoutId` Active Tab Pill** (`top-header`, Operate, `200–260ms`, `spring(450,34)`): Active pill interpolates smoothly across tabs via FLIP `translate3d` + `scaleX`. *Refs:* Vercel, Linear, Motion.dev.
12. **View Transitions Shared-Element Morph** (`full-viewport`, Operate+Exp, `260–350ms`, `0.22,1,0.36,1`): `document.startViewTransition()` / `@view-transition { navigation: auto }` matching `view-transition-name` across routes. *Refs:* Astro, Chrome VT API, Airbnb.
13. **Persistent-Shell Route Crossfade** (`main-content-stage`, Operate, `140–180ms`, `0.25,0.1,0.25,1`): Keep header & rail statically mounted; crossfade only outlet `opacity:0→1` (`translateY(4px→0)` max, `animation-fill-mode: backwards`). *Refs:* Linear, GitHub.
14. **iOS Push/Pop Parallax Navigation** (`mobile-navigation-stack`, Operate+Exp, `300–350ms`, `spring(0.35,1.0)`): Incoming view `translateX(100%→0%)`, outgoing view parallax `0%→-30%` + `0.12` scrim, scrubbable via edge pan. *Refs:* Apple SwiftUI, Instagram iOS.
15. **Stripe Mega-Menu Width & Content Morph** (`top-header-dropdown`, Persuade, `220–280ms`, `spring(500,35)`): Single persistent floating container scaling via FLIP while inner panes crossfade `translateX(±24px→0)` with `150ms` hover-intent. *Refs:* Stripe, Clerk, Resend.

## Pack 4: Cards, Bento, Grids & Scroll-Driven Reveals (6 Patterns)

16. **Subtle Depth-Scale Pop (`0.97→1`)** (`dashboard-widget-grid`, Operate, `160–220ms`, `spring(420,34)`): Crisp `opacity:0; scale(0.97); y:6px` → settled. *Refs:* Linear, Raycast, Vercel.
17. **Native CSS `view()` Scale & Fade** (`feature-card-grid`, Persuade, scroll-scrubbed `entry 0% cover 40%`, `linear`): Zero-JS `@supports (animation-timeline: view())` animating `opacity:0; translateY(48px) scale(0.92)` → settled. *Refs:* Chrome Scroll-Driven, Framer.
18. **Scroll-Snap Carousel Swipe Reveal** (`card-media-slot`, Operate+Exp, `220–320ms`, `0.22,1,0.36,1`): `scroll-snap-type: x mandatory` with active card gentle `opacity:0.7→1; scale(0.97→1)`. *Refs:* Airbnb, Booking.com.
19. **Filter-Change FLIP Grid Reorder** (`filterable-card-grid`, Operate+Exp, `300–420ms`, `0.25,1,0.5,1`): `startViewTransition` / Motion `layout` morphing surviving cards to new coordinates on filter/sort. *Refs:* View Transitions, Motion.dev, Vercel.
20. **Split Sticky Narrative Reveal** (`split-narrative-two-col`, Operate+Exp, `220–320ms`, `0.16,1,0.3,1`): Right media `position: sticky; top: 15svh`; left narrative chapters cross-highlight `opacity:0.25→1` on scroll. *Refs:* Stripe, Linear, Vercel.
21. **Bento Asymmetric Hero-First Stagger** (`hero-bento-grid`, Persuade, `280–420ms`, `spring(340,28)`): Dominant hero tile resolves first (`scale:0.98→1`), then satellite tiles stagger `60ms` apart. *Refs:* Stripe, Vercel.

## Pack 5: Tables, Lists, Collapsibles & Charts (7 Patterns)

22. **Floating Bulk-Action Bar Bottom-Edge Rise** (`floating-bottom-dock`, Operate, `180–240ms`, `spring(360,28)`): Fixed bottom pill enters `opacity:0; y:32px; scale(0.96)` → settled when `selectedCount > 0`. *Refs:* Linear, Ramp, TanStack Table.
23. **Hover-Reveal Row Action Cluster** (`data-table-row`, Operate, `120–160ms`, `0.16,1,0.3,1`): Width-reserved right cluster transitions `opacity:0; visibility:hidden` → `1; visible` on `:is(:hover,:focus-within)` gated by `@media (hover:hover)`. *Refs:* Linear, Vercel, Gmail.
24. **CSS Grid `0fr→1fr` Smooth Accordion/Collapsible** (`reasoning-accordion`, Operate+Exp, `240–320ms`, `0.25,1,0.5,1`): `display:grid; grid-template-rows:0fr→1fr` + inner `overflow:hidden` + opacity fade (zero raw `height` pixels!). *Refs:* Claude, ChatGPT, Perplexity.
25. **Tabular-Nums Odometer Digit Roll** (`top-header`, Operate+Exp, `450–750ms`, `0.16,1,0.3,1`): `tabular-nums` masked digit slots translating `translateY(calc(var(--d) * -10%))`. *Refs:* NumberFlow, Robinhood, Stripe.
26. **Live-Feed Top-Insert Slide & FLIP Push** (`activity-feed-top`, Operate, `220–280ms`, `spring(500,35)`): New event enters `opacity:0; y:-16px→0` while siblings shift down cleanly via FLIP transform. *Refs:* Linear, Vercel Logs, Datadog.
27. **Synchronized Crosshair Tooltip Magnetic Glide** (`chart-canvas`, Operate, `120–180ms`, `0.2,0,0,1`): Crosshair rule & tooltip glide via `translate3d(var(--snap-x), var(--snap-y), 0)` snapped to nearest data point. *Refs:* Robinhood, Stripe Analytics, Vercel.
28. **Left-to-Right Clip-Path Area Wave Unveil** (`chart-canvas`, Operate+Exp, `550–850ms`, `0.22,1,0.36,1`): `clip-path: inset(0 100% 0 0) → inset(0)` unveiling stroke + gradient area cleanly left-to-right. *Refs:* Stripe, Vercel Analytics, Tremor.

## Pack 6: Modals, Drawers, Sheets & Combobox/Popovers (7 Patterns)

29. **Command Palette Top-Drop Summon** (`modal-center`, Operate, `140–180ms`, `0.16,1,0.3,1`): `opacity:0; scale(0.98); y:-8px` → settled, faster `100ms` exit. *Refs:* Linear, Raycast, Vercel.
30. **macOS/iOS Optical Scale + Backdrop Dissolve** (`modal-center`, Operate, `180–240ms`, `0.16,1,0.3,1`): Dialog `scale(0.95→1); opacity:0→1` over smooth scrim fade (`<=4px` blur or solid alpha). *Refs:* Apple macOS HIG, Radix UI, Linear.
31. **Multi-Detent Velocity-Snap Bottom Sheet** (`bottom-sheet`, Operate+Exp, `400–500ms`, `0.32,0.72,0,1`): 1:1 drag tracking via `--y`, velocity projection to nearest detent (`0.4 / 0.85 / 0`), rubber-band past max. *Refs:* Vaul, Apple iOS, Reka UI.
32. **Origin-Aware Directional Combobox Unfold** (`combobox`, Operate, `150–180ms`, `0.16,1,0.3,1`): `transform-origin` anchored to trigger edge (`top` or flipped `bottom`), `opacity:0; scaleY(0.95) translateY(-4px)` → settled + mounted exit. *Refs:* Radix UI, Vercel, Linear.
33. **Floating Detached Bottom Action Sheet** (`floating-bottom-sheet`, Operate+Exp, `320–420ms`, `0.22,1,0.36,1`): Safe-area inset floating sheet (`margin: 0 12px env(safe-area-inset-bottom)`) rising `translate3d(0,100%,0) scale(0.96)` → settled. *Refs:* Apple Maps, Telegram iOS, Arc Search.
34. **Native HTML `<dialog>` `@starting-style` Enter/Exit** (`modal-center`, Operate, `200–250ms`, `0.16,1,0.3,1`): Pure CSS `transition: opacity, transform, overlay allow-discrete, display allow-discrete` + `@starting-style` zero-JS top-layer exit. *Refs:* MDN Top Layer, Tailwind v4, Base UI.
35. **Overdamped Right-Side Inspector Slide** (`right-inspector`, Operate, `260–400ms`, `overdamped spring(300,35)`): `translate3d(100%,0,0) → 0` with zero bounce + `180ms` scrim fade. Reserve for vertical triage queues. *Refs:* Linear, Vercel, Motion.dev.

## Pack 7: Inline Icon Morphs, Feedback, Skeletons & Hydration (7 Patterns)

36. **AI Token-by-Token Opacity Stream** (`ai-chat-canvas`, Read, `140–220ms`, `0.16,1,0.3,1`): Newly streamed chunks fade `opacity:0→1` cleanly without shifting line wraps, stripping wrappers on stream end. *Refs:* Vercel AI SDK, ChatGPT, Claude.
37. **Saved-Favorite Micro-Scale Pop** (`card-top-right-badge`, Operate, `260–320ms`, `0.34,1.56,0.64,1`): Keyframe `scale(1 → 1.32 → 0.94 → 1)` on bookmark/heart icon toggle only. *Refs:* Airbnb, Zillow, SSENSE.
38. **GPU `translateX` Linear Shimmer Dissolve** (`data-table-row`, Operate, `1600ms` loop / `220ms` dissolve): `::after` sweep `translateX(-100%→100%)` dissolving into geometry-matched rows (`CLS < 0.05`). *Refs:* Vercel, Linear, shadcn/ui.
39. **Sonner Stacked Toast Slide-Up & Swipe Dismiss** (`bottom-right-viewport`, Operate, `320–400ms`, `0.21,1.02,0.73,1`): Stacked depth scale `1 - idx*0.05` expanding on hover. **Use strictly for Undo/Rollback or critical errors—never routine copy/save!** *Refs:* Sonner, Vercel.
40. **Copy-Icon Silent In-Place Morph** (`inline-button`, Operate, `200–260ms`, `0.34,1.56,0.64,1`): Overlapping `Copy` and `Check` SVGs inside a transparent `16×16` slot (`Copy` shrinks/rotates out, `Check` pops in for `1.2s`) — **ZERO hover background, ZERO `"Đã sao chép"` pill, ZERO toast!** *Refs:* GitHub, shadcn Docs.
41. **Width-Locked In-Place Button State Morph** (`inline-button`, Operate, `160–240ms`, `0.16,1,0.3,1`): Lock button `min-width`; crossfade `Icon → Spinner → Check/Alert → Icon` inside button without horizontal jitter — **eliminates routine success toasts!** *Refs:* Emil Kowalski, Stripe Checkout, Vercel.
42. **BlurHash LQIP Blur-to-Crisp Reveal** (`feed-card-media`, Experience, `350–500ms`, `0.4,0,0.2,1`): Aspect-ratio locked container; BlurHash canvas fades `1→0` as decoded `<img>` fades `0→1`. *Refs:* Wolt, Unsplash, Mastodon.

## Pack 8: 3D/WebGL, Biometric, Node-Graph & Native iOS/Android (8 Patterns)

43. **Cursor-Tilt Bounded Parallax Wake-Up** (`hero-right-product`, Experience, `350–600ms`, exponential damp `λ=4`): Clamp pointer tilt (`±0.12rad` Y, `±0.07rad` X) via frame-rate independent `THREE.MathUtils.damp` after `0.94→1` scale settle. *Refs:* Spline, Apple, Stripe Globe.
44. **Matched-Geometry Card-to-Article Hero Zoom** (`hero-card`, Operate+Exp, `450–550ms`, `spring(0.5,0.15)`): Native SwiftUI `.navigationTransition(.zoom)` or CSS View Transitions morphing card bounds & `border-radius` into hero. *Refs:* Apple App Store, Apple Music.
45. **Selection Floating Toolbar Fade-Pop** (`floating-toolbar`, Operate, `140–180ms`, `0.16,1,0.3,1`): `@starting-style { opacity:0; transform:translateY(6px) scale(0.96); }` anchored above selected canvas node with `transform-origin: bottom center`. *Refs:* Figma, tldraw, Miro.
46. **Damped Camera Dolly-In Arrival** (`hero-full-canvas`, Operate+Exp, `1400–2000ms`, `0.22,1,0.36,1`): Interpolate `camera.position` + `controls.target` smoothly on load while disabling orbit until settled (`translateZ(0)`). *Refs:* Porsche Configurator, Rivian, Lusion.
47. **M3 Container Transform FAB-to-Compose Expand** (`bottom-right-fab`, Operate+Exp, `450–550ms`, `spring(damping=0.8)`): Compose `SharedBounds` or CSS `clip-path: inset(... round 16px) → inset(0)` morphing FAB directly into full compose surface. *Refs:* Gmail Android, Google Keep.
48. **Android Predictive-Back 90% Scale & Home Peek** (`viewport-edge-window`, Operate+Exp, gesture-scrubbed + `250–350ms` spring): Scale outgoing screen `1→0.90` + rounded corners `28dp` synced 1:1 with edge-back progress. *Refs:* Android 15/16, Google Calendar.
49. **Dynamic Island Split-and-Expand Morph** (`top-header`, Operate+Exp, `380–480ms`, `spring(0.42,0.18)`): Capsule expands smoothly via `transform: scaleX/scaleY` + staggered inner `opacity`/`scale(0.96→1)` (no animated text blur on web). *Refs:* iOS Dynamic Island, Uber, Flighty.
50. **Face ID Corner-Reticle Contraction Lock-On** (`modal-center`, Operate+Exp, `240–320ms`, `0.22,1,0.36,1`): 4 SVG corner brackets enter at `scale(1.18); opacity:0`, contract to `scale(1)` on detection and settle to `scale(0.96)` on lock-on. *Refs:* Apple Face ID, Persona, Stripe Identity.

---

### Universal Reduced-Motion Rule for All 50 Patterns
Every pattern above MUST collapse spatial displacement (`translateX`, `translateY`, `scale`, `clip-path`, camera dolly) under `@media (prefers-reduced-motion: reduce)` into a clean `80–150ms` opacity dissolve or instant swap (`0.01ms`). Full 268-pattern research archive lives in `research/CATALOG_200_TRENDING_ENTRANCES.md`.
