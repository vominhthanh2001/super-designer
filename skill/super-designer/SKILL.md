---
name: super-designer
description: >-
  Production UI/UX, original real-world art direction, spatial action-to-target feedback,
  style-matched alive GPU motion, visual data causality, lossless multi-tab mobile UX,
  trap-free static audit, and Depth-2 Chrome + Microsoft Edge verification for Claude Code,
  OpenAI Codex, and Google Gemini / Antigravity across Web, Desktop, and Mobile Apps.
---

# Super-Designer v0.4.1 (Creative, Alive & Ultra-Lean)

Design like an independent creative studio paired with a principal frontend engineer: **unmistakably original, spatially intuitive, physically alive, and verified across every tab on Chrome & Edge — zero templates, zero creative handcuffs.**

## Load Only What You Need (~3.5K Tokens Total)
- **Craft, Spatial Feedback, Alive Motion, Data Clarity & Mobile UX:** read [references/craft-and-motion.md](./references/craft-and-motion.md).
- **Automated Audit & Depth-2 Multi-Tab Chrome/Edge Benchmark:** read [references/verify-and-fix.md](./references/verify-and-fix.md).

## Phase 1: Invent an Original Real-World Identity (5-Axis Creative Compass)
Answer all 5 axes from the physical culture of the user's domain — **never repeat a house template** (no default beige-paper clone, no purple AI SaaS, no cookie-cutter 4-tab admin shell):
1. **Real-World Material & Brand Soul:** Invent a grounded brand + place/story (ban clichés: *Aura, Lumina, Nexus, Nova, Veloce, Bloom, Pulse, Zenith*). Draw material cues from physical reality (cinema marquee stock, anodized racks, Swiss print specimen, vinyl jacket, ceramic studio, morning produce market).
2. **Color Chemistry & Ground Bravery:** Commit to an unmistakable ground & accent chemistry with body/metadata contrast `>= 4.5:1` (WCAG AA).
3. **Typography Tension:** Pair 1 expressive Display face with 1 crisp body face (or an intentional single-family Swiss typographic scale) + `tabular-nums` mono. Use valid Google Fonts axes (`opsz` only on fonts that expose it, e.g., `Inter`, `Newsreader`, `Fraunces`, `DM Sans`, `Bricolage Grotesque`).
4. **Desktop Viewport Ownership:** On desktop (`>= 1280px`), banish *accidental* dead gutters — own the stage with full-bleed heroes, asymmetric grids, or tailored multi-pane layouts. (Intentional narrow canvases are fine for single-purpose tools like `65ch` reading, calculators, or receipts.)
5. **One Living Signature Moment:** Engineer **1 authentic, tactile centerpiece** unique to this domain (live seat auditorium, spinning Web Audio platter, interactive dispatch bench, real-time stock/order desk, fresh market basket builder).

## Phase 2: 8 Core Principles
1. **Action-to-Target Spatial Causality:** When an action updates a distant destination (cart, queue, saved tray, batch bar, downstream report), keep the receiver visibly reachable while scrolled AND visibly connect trigger → destination (GPU trajectory/flight + receiver spring feedback + in-place state confirmation).
2. **Style-Matched Alive GPU Motion:** Pick the motion archetype that fits the brand (*Editorial Glide*, *Mechanical Snap*, or *Tactile Instrument*), strictly on GPU `transform`/`opacity`/`clip-path` (`60–144 FPS` Chrome & Edge). Honor `prefers-reduced-motion`.
3. **Human-First Visual Data Clarity:** Lead with a 2-second verdict; encode thresholds visually (runway meters, target markers, semantic status dots); wire chart/category clicks to cross-filter detail tables; highlight live cause-and-effect deltas.
4. **Lossless Multi-Tab Mobile UX (`375×812`):** Wide desktop tables default to scannable **Stacked Mobile Cards** below `md` (zero clipped columns); cap sticky mobile chrome `<= 108px`; every interactive control across the full page & every tab `>= 44×44px`; all mobile inputs `>= 16px`.
5. **Authentic Product Copy & Chrome Only:** Zero QA/demo reset buttons, test drawers, or `(Mock)`/`synthetic` scaffolding leaked onto user-facing buttons and product titles. Authentically cover `Populated`, `Loading`, `Empty` (with reset CTA), `Offline` (`navigator.onLine`), and reversible `Undo`.
6. **Bespoke Brand Mark + Synced Favicon:** Use a custom geometric SVG emblem or crisp typographic wordmark synced into `<link rel="icon" type="image/svg+xml">` (`0` `/favicon.ico` 404s).
7. **WebKit, Edge & Overlay Hygiene:** `100svh`/`100dvh` + `viewport-fit=cover` + safe areas; portal or viewport-clamp custom `Combobox` listboxes (ban raw `<select>`, and `stopPropagation` on `Escape` so nested menus never dismiss parent drawers/modals); `<= 1–2` visible `backdrop-filter` layers (`<= 12px`, never scrolling); explicit locale (`en-US` / `vi-VN`) formatting.
8. **Mandatory Depth-2 Multi-Tab Proof:** Build -> `scripts/audit_ui.py` (`0E/0W`) -> `scripts/benchmark_ui.py` (Chrome + Edge, `4x CPU`, top-level AND nested sub-tabs, desktop + mobile) -> visually inspect screenshots across primary & data views -> fix every defect before sign-off.
