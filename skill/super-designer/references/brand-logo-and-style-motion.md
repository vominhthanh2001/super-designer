# Style-Matched Brand Logo & Unified Style Motion Language

Two foundational art-direction laws that eliminate the "all AI apps look and move the same" syndrome:
1. **Every project ships a bespoke SVG `<BrandLogo />` + matching SVG favicon crafted in its own visual style** (NEVER a plain text title alone or a generic Lucide UI icon pasted into a square).
2. **Every project locks ONE cohesive Style Motion Archetype** governing **the entire site** (Logo → Hero → Left/Right/Bottom regions → Cards → Tabs → Comboboxes → Collapsibles → Modals → Scroll) so the motion feels born from that domain's physical world—never one generic fade across all projects, and never a mismatched collage of conflicting motion styles on the same page.

---

## Part 1: Bespoke Project Logo Architecture (`src/components/ui/BrandLogo.tsx`)

### Hard Logo Rules
1. **Bespoke Inline SVG Mark (`viewBox="0 0 28 28"` or `32 32`):** Construct the emblem from **3–8 crisp geometric primitives** (`<path>`, `<rect>`, `<circle>`, `<line>`, `<polygon>`) aligned cleanly to the pixel grid so it stays razor-sharp at `16px` (browser favicon), `24–28px` (navbar), and `40px` (splash/empty state).
2. **Ban Generic UI Icons as Logos:** NEVER pass `<Home>`, `<Cpu>`, `<Building2>`, `<ScanFace>`, `<Activity>`, or emojis as the brand mark.
3. **Sync Browser Favicon (`index.html`):** Embed the EXACT same minimalist SVG mark as `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,..." />` so the browser tab matches the navbar lockup.
4. **Optical Lockup Geometry:** Pair `[SVG Mark]` + `[Wordmark]` with intentional weight/tracking contrast (optional subtle mono model/edition code like `A1`, `M-04`, `OS`) optically centered inside the exact navbar height (`h-9` control alignment).
5. **Style-Matched Mark Grammar:**
   - **Industrial / Mechanical CNC:** Chamfered octagon/enclosure frame, rotary acoustic/lens aperture, `1.5–2px` precision strokes + 1 signal-accent registration dot/notch.
   - **Coding / Developer / Systems / Node-Workflow:** Strict grid-snapped brackets `[●─●]`, terminal prompt chevron + pulse line, or modular node-graph glyph with sharp `90°/45°` vertices.
   - **Architectural / Editorial / Real Estate:** Cantilevered structural roof/pillar frame or refined geometric proportion monogram with generous negative space and crisp hairlines.
   - **Optical / Spatial Glass:** Concentric calibrated aperture rings or layered prism geometry using subtle opacity steps (zero neon blur glow).
   - **Operational Precision (HR / Fintech / Biometric):** Structured reticle/shield/column grid emblem signaling institutional trust and exactness.

---

## Part 2: The 6 Unified Style Motion Archetypes (Ban "1-Color Motion" & Ban Mixed Styles!)

In Step 0, declare ONE CSS token set (`data-motion-style="<archetype>"` + custom `--ease-style` / `--dur-style-*` tokens in `src/index.css`) and derive **EVERY** entrance (`RevealRegion`), tab switch, combobox unfold, collapsible, modal, and scroll choreography from that ONE archetype:

| Archetype (`--motion-style`) | Domains | Unified Physical Metaphor | Easing & Timing Tokens | Signature Regional Entrances (Cohesive Across All Zones!) | Component Behavior (Tabs, Combobox, Modal, Scroll) |
|---|---|---|---|---|---|
| **`industrial-mechanical`** | CNC Hardware, Audio, Robotics, Automotive (`KINETA A1`, `VORTEX M-04`) | **Machined Carriage, Detent & Shutter** | `--ease-mechanical: cubic-bezier(0.22, 1, 0.36, 1)` · Micro `90–130ms`, Region `340–480ms` · **Zero soft bounce** | Opposing machined lateral carriage slides (`left`/`right`), horizontal **shutter/scan `clip-path` wipes** on product/cutaway stages, calibrated odometer rolls, sharp hairline border-tick locks | Crisp zero-overshoot mechanical detent snaps on tabs/toggles; combobox unfolds like a precision latch; modal locks in with tight `scale(0.98→1)` shutter feel; weighted overdamped inertial scroll |
| **`coding-terminal`** | DevTools, n8n/Workflows, Telemetry Boards, Cloud/CLI (`FLOWFORGE`, `PULSE GRID`) | **Terminal Scan, Signal Bus & Grid Snap** | `--ease-terminal: cubic-bezier(0.16, 1, 0.3, 1)` · Micro `80–120ms`, Region `160–240ms` · **Ultra-snappy, zero float** | Left-to-right **horizontal scan/clip unveil** (`clip-path: inset(0 100% 0 0)→inset(0)`) for headers/waveforms/code panels, rapid bracket/cursor focus lock-on, top-insert log push, discrete signal packets along edges | Instant-feeling `120–160ms` command-palette top-drop, snappy sliding tab pill, crisp 1px border illumination on hover/focus, tight zero-lag combobox unfold; fast responsive scroll (auto-bypass on node canvas) |
| **`architectural-editorial`** | Real Estate, Architecture, Luxury Retail, Publishing (`An Gia Estate`) | **Architectural Curtain & Print Spread** | `--ease-editorial: cubic-bezier(0.25, 1, 0.5, 1)` · Micro `140–200ms`, Region `380–540ms` · **Dignified, unhurried, zero twitch** | Full-bleed **architectural `clip-path` curtain unveils** on imagery, measured horizontal spread glide between map & listings, refined masked typography rise (`padding-bottom: 0.14em`), calm opacity cross-dissolves | Measured `240–320ms` wide architectural modal scale (`0.985→1`), dignified combobox unfold, smooth scroll-snap galleries with soft edge fade, silky unhurried inertial scroll |
| **`optical-spatial`** | Spatial OS, Smart Home, Weather, VisionOS (`LUMA OS`) | **Optical Aperture & Calibrated Buoyancy** | `--ease-optical: cubic-bezier(0.32, 0.72, 0, 1)` · Micro `120–180ms`, Region `260–380ms` · **Fluid, weightless, zero harsh corners** | Concentric **aperture scale-bloom (`0.96→1` + opacity)**, Dynamic Island capsule split-and-expand morph, hero-first bento depth settle, calibrated frosted material crossfades (`visibleBlurs <= 2`) | Buoyant optical scale on centered modals, floating detached action sheets on mobile, smooth fluid combobox & slider responses, soft damped inertial scroll |
| **`operational-instrument`** | HRIS, Biometric Attendance, Fintech, ERP, Compliance (`Minh Long HR`) | **Surgical Precision Instrument** | `--ease-instrument: cubic-bezier(0.2, 0, 0, 1)` · Micro `80–140ms`, Region `180–260ms` · **Calm, high-throughput, zero ornament** | Biometric **corner-reticle contraction lock-on**, clean persistent-shell outlet crossfade, directional table/drawer separation (left queue fixed, right inspector overdamped slide), top-insert live punch feed, tabular odometer roll | Width-locked inline button state morphs, silent copy-icon morphs, crisp sticky-header stuck shadow, zero-bounce overdamped drawers & comboboxes, utilitarian scroll containment |
| **`kinetic-expressive`** | Consumer Launches, Creative Studios, Events | **Choreographed Spring Momentum** | `--ease-expressive: cubic-bezier(0.34, 1.32, 0.64, 1)` (≤1 subtle micro-settle) · Region `320–480ms` | Matched-geometry card-to-hero zoom, kinetic staggered display typography, opposing split stages, expressive M3 FAB container transforms | Lively tactile micro-pops on favorites/reactions, velocity-coupled detent sheets, scroll-driven `view()` depth cards |

## Mandatory Style-Cohesion & Object-Level Craft Check (Before Shipping)
Ask these 4 questions in Phase 5:
1. **Logo Test:** Does this project have its own custom geometric SVG `<BrandLogo />` + matching SVG favicon in `index.html` that unmistakably belongs to its visual style?
2. **Silhouette Motion Test:** If you stripped all colors and text and watched ONLY the animations (load, scrolling down into items, filter switch, hover preview, tab switch, combobox open, collapsible expand, modal open/close, anchor glide), could you immediately tell whether this is an *Industrial CNC*, *Coding/Terminal*, *Architectural Luxury*, *Optical Glass*, or *Operational Instrument* product?
3. **Internal Uniformity & Object-Level Presence Test:** Do EVERY region, **individual object/product card** (`RevealItem` viewport-triggered stagger + filter transition), **hover quick-peek preview** (`HoverInspectCard`), and **single-stage content-retaining modal exit** (`useRetainedValue`) share the SAME `--motion-style` physics family—with zero static dead grids and zero random style mixing?
4. **Navigation Continuity Test:** When clicking any top navigation link or CTA jump button, does the page glide smoothly (`480–650ms`) to the target section while keeping the top navigation bar reliably visible with active section state?
