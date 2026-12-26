# Craft, Spatial Feedback, Alive Motion & Mobile Ergonomics

## 1. Full-Width Craft & Visual Integrity
- **Tailored Architecture (Not One Admin/Store Mold):** Invent navigation, panes, and section structure directly from the product's workflow — never copy a fixed 4-tab console or uniform card grid from app to app. On desktop (`1280–1440px`), fill the canvas intentionally with asymmetric splits, full-bleed stages, or sticky multi-pane desks.
- **Differentiate Catalog Media:** Use bespoke domain photography (`object-cover`) or distinct geometric/technical emblems per category — **never clone one identical photo across unrelated categories**. For dense SKU catalogs, prefer compact scannable rows/cards rather than tall repeated banners.
- **Chart & Numeric Precision:** Format numbers with explicit locales (`'en-US'` for English UIs, `'vi-VN'` for Vietnamese UIs) and `whitespace-nowrap` on unit prices so `₫/kg` never breaks mid-unit. Use clean round Y-axis ticks, include a right-side `%` axis whenever plotting a dual-unit line over bars, guarantee `>= 6px` SVG label clearance off reference lines, and prevent X-axis tick collisions on `375px` mobile.

## 2. Action-to-Target Spatial Causality & Alive Motion (60–144 FPS)
Choose the **Motion Archetype** that belongs to the brand — never force one uniform animation template:
- **Editorial Glide:** Soft `clip-path` reveals, masked headline entrances, gentle `IntersectionObserver` (`once: true`) staging on architectural bands.
- **Mechanical Snap:** Crisp detents, precision sliding rail/tab indicators, taut tactile press feedback, sharp ledger pulses — zero floaty parallax.
- **Tactile Instrument:** Physical inertia on dials/platters/sliders, live curve scrubbing, acoustic/meter ripples, rolling numeric readouts.

**Universal Spatial & GPU Choreography Principles (Outcome-Driven — Design Your Own Timing & Feel):**
- **Reachable Receivers While Scrolled:** Keep active destinations (cart/tray, batch bar, saved queue) visible without duplicating competing buttons — e.g. one sticky desktop receiver and a compact thumb-zone bottom bar on mobile (rendered outside transformed page wrappers, with page-enter keyframes ending at `transform: none` so `position: fixed` never breaks). Always offset `Undo` banners cleanly above bottom docks and above open drawer z-indices when triggered inside a drawer.
- **Visible Trigger-to-Receiver Flight:** When an add/save/transfer action updates a distant destination, visually link the clicked trigger to the visible receiver via a brief GPU-only (`transform`/`opacity`) flying token (or spatial pulse) that lands with a tactile receiver bounce and rolling count/subtotal update. Never show redundant duplicate "in cart" badges on the same card — one clear inline state or stepper is enough.
- **Local-to-Global Causality (Zero Toast Spam):** Confirm actions in-place (stepper/state morph), briefly highlight newly arrived rows via an opacity-only overlay pulse, and place subtle live-sync dots/`+delta` cues on affected downstream tabs, KPIs, and chart buckets. Reserve floating bars strictly for reversible `Undo`.
- **Smooth Overlays, Charts & Edge Guard:** Enter overlays cleanly (double-`rAF`), retain payload across exit (`useRetainedValue`), and collapse JS unmount timers under `prefers-reduced-motion`. Guard WAAPI and smooth scrolling with `prefers-reduced-motion`. Never transition `grid-template-rows` inside dense card grids or SVG `r`/`left`/`right` on pointer scrub (use GPU `scale`/`translate3d` + `transform-box: fill-box`). Cap `backdrop-filter <= 12px` (`<= 1–2` visible layers, never scrolling) and `<canvas>` DPR `<= 1.5`.

## 3. Visual Data Clarity & Cause-Effect Affordances
- **Encode Thresholds Visually:** Pair stock levels, SLA times, and margin-vs-target metrics with inline runway meters, target-referenced delta bars, and semantic color dots inside status controls so anomalies scan in `< 1s`.
- **Interactive Discovery & Cross-Filtering:** Pin a default active chart datum (or visible scrub hint), add hover/chevron cues on clickable/expandable rows, and wire chart bar or category clicks to cross-filter detail tables below (never leaving empty vertical voids inside stretched chart cards).

## 4. Lossless Multi-Tab Mobile & High-Density UX (`375×812`)
- **Zero Hidden Columns:** Default multi-column desktop `<table>` views to **Stacked Mobile Cards** below `md` surfacing all essential fields and direct `>= 44×44px` actions (or add `data-scroll-hint="true"` with a visible swipe cue + sticky first column if the user toggles table mode).
- **Compact Sticky Budget (`<= 108px`):** Pin one slim top bar on mobile; never stack tall headers + 2-row sticky filter bars eating 20%+ of the viewport. Keep mobile filter pills & tabs discoverable (visible right-edge fade cue or clean wrap — never silently clip the 4th tab or filter pill off-screen).
- **Portal/Clamp Dropdowns & Ergonomics:** Portal `Combobox` menus to `document.body` (or clamp to viewport bounds outside `overflow-hidden` cards/modals) so mobile options never clip off-screen, and stop `Escape` propagation inside open menus so parent Drawers/Modals stay open. Keep every visible control `>= 44×44px` full-page, inputs `>= 16px`, zero truncated placeholders/titles, generous `leading-[1.35]` on accented/Vietnamese badges, mirrored mobile admin badges, and one `<footer>` per mode.
