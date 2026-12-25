# Style-Matched Brand Logo & Unified Style Motion Language

Two foundational art-direction laws that eliminate the "all AI apps look and move the same" syndrome without turning functional tools into sluggish slide-shows:
1. **Every project ships a bespoke SVG `<BrandLogo />` + matching SVG favicon crafted in its own visual style** (NEVER a plain text title alone or a generic stock UI icon pasted into a square).
2. **Every project locks ONE cohesive Style Motion Archetype AND scopes entrance animation strictly by Zone Purpose**:
   - The archetype (`--motion-style`, `--ease-style`) governs the **physical feel** of interactive controls (tabs, comboboxes, collapsibles, modals/bottom sheets, loading/offline transitions) across the whole product.
   - **Expressive entrance choreography** (`RevealRegion` lateral slides, shutter/curtain `clip-path`, staggered `RevealItem`) is applied **ONLY in Showcase / Brand Presentation Zones** (Hero, brand storytelling, product/portfolio exhibition, editorial cover plates)—**NEVER** on core functional work screens, daily utility app tabs, search/filter bars, data tables, forms, or long-form reading bodies!

---

## Part 1: Bespoke Project Logo Architecture (`src/components/ui/BrandLogo.tsx`)

### Hard Logo Rules
1. **Bespoke Inline SVG Mark (`viewBox="0 0 28 28"` or `32 32`):** Construct the emblem from **3–8 crisp geometric primitives** (`<path>`, `<rect>`, `<circle>`, `<line>`, `<polygon>`) aligned cleanly to the pixel grid so it stays razor-sharp at `16px` (browser favicon), `24–28px` (navbar), and `40px` (splash/empty state).
2. **Ban Generic UI Icons as Logos:** NEVER pass `<Home>`, `<Cpu>`, `<Building2>`, `<ScanFace>`, `<Activity>`, or emojis as the brand mark.
3. **Sync Browser Favicon (`index.html`):** Embed the EXACT same minimalist SVG mark as `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,..." />` so the browser tab matches the navbar lockup.
4. **Optical Lockup Geometry:** Pair `[SVG Mark]` + `[Wordmark]` with intentional weight/tracking contrast (optional subtle mono model/edition code) optically centered inside the exact navbar height (`h-9` desktop / `h-11` mobile alignment).
5. **Style-Matched Mark Grammar:**
   - **Industrial / Mechanical Hardware:** Chamfered octagon/enclosure frame, rotary acoustic/lens aperture, `1.5–2px` precision strokes + 1 signal-accent registration dot/notch.
   - **Coding / Developer / Systems / Workflow:** Strict grid-snapped brackets `[●─●]`, terminal prompt chevron + pulse line, or modular node-graph glyph with sharp `90°/45°` vertices.
   - **Architectural / Editorial / Craft / Hospitality:** Cantilevered structural roof/pillar frame, organic vessel silhouette, or refined geometric proportion monogram with generous negative space and crisp hairlines.
   - **Optical / Spatial / Health / Mobility:** Concentric calibrated aperture rings or layered prism geometry using subtle opacity steps (zero neon blur glow).
   - **Operational Precision (Enterprise / Clinical / Fintech):** Structured reticle/shield/column grid emblem signaling institutional trust and exactness.

---

## Part 2: The 6 Unified Style Motion Archetypes (Scoped Strictly by Zone Purpose!)

In Step 0, declare ONE CSS token set (`data-motion-style="<archetype>"` + custom `--ease-style` / `--dur-style-*` tokens in `src/index.css`). Apply the **Showcase Entrance** column strictly to **Showcase / Brand Presentation Zones** you identified in your project's Zone-Purpose Map; in **Core Functional Zones**, use the **Interactive Controls & Quiet Functional Mount** column only!

| Archetype (`--motion-style`) | Typical Domains | Unified Physical Metaphor | Easing & Timing Tokens | Showcase-Zone Entrances ONLY *(Hero, Brand Story, Product Gallery — skip in Functional Zones!)* | Interactive Controls & Functional Behavior *(Tabs, Combobox, Sheet/Modal, Loading/Offline)* |
|---|---|---|---|---|---|
| **`industrial-mechanical`** | Hardware, Audio, Robotics, Automotive, Transit | **Machined Carriage, Detent & Shutter** | `--ease-mechanical: cubic-bezier(0.22, 1, 0.36, 1)` · Micro `90–130ms`, Showcase `320–440ms` · **Zero soft bounce** | Opposing machined lateral glides (`left`/`right`), horizontal **shutter `clip-path` wipes** on hardware/hero stages, calibrated odometer rolls | Crisp zero-overshoot mechanical detent snaps on tabs/toggles; combobox unfolds like a precision latch; modal/sheet locks in with tight `scale(0.98→1)`; quiet `120–160ms` functional page swap |
| **`coding-terminal`** | DevTools, Workflows, Telemetry, Wealth/Trading, Cloud/CLI | **Terminal Scan, Signal Bus & Grid Snap** | `--ease-terminal: cubic-bezier(0.16, 1, 0.3, 1)` · Micro `80–120ms`, Showcase `160–240ms` · **Ultra-snappy, zero float** | Left-to-right **horizontal scan/clip unveil** on marketing/hero visuals, rapid cursor focus lock-on | Instant-feeling `110–150ms` command-palette/combobox drop, snappy sliding tab indicator, crisp `1px` border illumination, `0ms`–`120ms` functional view mount (zero sliding work panels) |
| **`architectural-editorial`** | Architecture, Real Estate, Fine Dining, Craft Retail, Publishing | **Architectural Curtain & Print Spread** | `--ease-editorial: cubic-bezier(0.25, 1, 0.5, 1)` · Micro `140–200ms`, Showcase `360–500ms` · **Dignified, unhurried, zero twitch** | Full-bleed **architectural `clip-path` curtain unveils** on hero/gallery plates, measured editorial spread glide, calm opacity dissolves | Measured `220–280ms` centered lightbox/modal scale (`0.985→1`), dignified combobox unfold, quiet `Read`-mode prose without sliding paragraphs |
| **`optical-spatial`** | Spatial OS, Mobile Mobility/Maps, Biometric Health, Weather | **Optical Aperture & Calibrated Buoyancy** | `--ease-optical: cubic-bezier(0.32, 0.72, 0, 1)` · Micro `120–180ms`, Showcase `240–340ms` · **Fluid, weightless, zero harsh corners** | Concentric **aperture scale-bloom (`0.97→1` + opacity)** on showcase highlights, calibrated frosted material crossfades (`visibleBlurs <= 2`) | Buoyant optical scale on centered modals, overdamped detent bottom sheets on mobile, fluid combobox & slider responses, quiet `120–150ms` tab crossfade in utility apps |
| **`operational-instrument`** | Clinical/Health OS, HRIS, Smart Home, ERP, Compliance | **Surgical Precision Instrument** | `--ease-instrument: cubic-bezier(0.2, 0, 0, 1)` · Micro `80–140ms`, Functional Swap `120–160ms` · **Calm, high-throughput, zero ornament** | Minimal—only subtle reticle/header lock-on if an onboarding/overview showcase exists | Width-locked inline button state morphs, silent copy-icon morphs, zero-bounce overdamped drawers/sheets & comboboxes, immediate work-queue rendering with zero flying cards |
| **`kinetic-expressive`** | Consumer Launches, Creative Studios, Events | **Choreographed Spring Momentum** | `--ease-expressive: cubic-bezier(0.34, 1.32, 0.64, 1)` (≤1 subtle micro-settle) · Showcase `300–440ms` | Matched-geometry card-to-hero zoom, kinetic staggered showcase typography, opposing split launch stages | Lively tactile micro-pops on favorites/reactions, velocity-coupled bottom sheets, quiet forms/checkouts |

## Mandatory Style-Cohesion & Zone-Restraint Check (Before Shipping)
Ask these 4 questions in Phase 5:
1. **Logo Test:** Does this project ship its own custom geometric SVG `<BrandLogo />` + matching SVG favicon in `index.html` crafted in its visual style?
2. **Zone-Purpose Restraint Test:** Did you clearly separate **Showcase / Brand Presentation Zones** (where expressive style-matched entrances add magic) from **Core Functional / Working / Reading Zones** (where screens load immediately or with a whisper-light `<= 140ms` fade, reserving smooth motion for tab/page switches, loading/offline states, and user-triggered overlays/controls)?
3. **Interactive Cohesion Test:** Do tabs, comboboxes, collapsibles, modals/bottom sheets (`useRetainedValue` 1-stage intact exit), inline button morphs, and showcase reveals all obey the SAME `--motion-style` physics family with zero random mixing?
4. **Navigation Continuity Test:** On multi-section pages with anchor navigation, do clicks glide smoothly (`480–650ms`) while keeping the desktop top navigation bar stably pinned visible with active section state?
