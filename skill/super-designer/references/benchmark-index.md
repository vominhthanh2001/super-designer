# 230-Product Benchmark Lookup Index

Curated anchors distilled from the verified 230-product corpus (`research/CATALOG_230_BENCHMARKS.md`). Pick 2–3 anchors that fit your exact domain before designing.

## By Domain & Use Case

| Domain / Problem | Best Reference Anchors | Core Pattern to Borrow |
|---|---|---|
| **HRIS, Employee Directory & Multi-Tier Org Hierarchy** | **Rippling, Lattice, Personio, HiBob, BambooHR, Factorial, Deel, Remote** | Frozen employee identity column (`sticky left`), saved multi-parameter filter views, right slide-over employee inspector preserving scroll, org-tree collapsible reporting lines, bulk-action floating toolbar on multi-select. |
| **Attendance, Shifts, Time-Tracking & Biometric Kiosk** | **Deputy, Homebase, 7shifts, Connecteam, Keka, Clockify, Toggl Track, Harvest** | Exception-first attendance feed (missed punch / late / OT alerts upfront), visual daily shift timeline bar, live overtime/coverage header strip, kiosk-grade `≥ 48px` touch targets, inline cell adjustment + approval queue. |
| **Biometric Auth & High-Trust Verification** | **Apple Face ID/HIG, Cash App, MoMo, Grab, Gojek, Signal, Plaid, Google Wallet** | Non-dismissible confirmation sheet, unobstructed biometric prompt, multi-stage verification feedback (`Capture → Liveness → Match → Logged`), seamless `1.5–2s` fallback to PIN/badge, haptic/tactile completion morph. |
| **High-Density Data Tables & Financial Ledgers** | **Stripe Dashboard, Adyen, Ramp, Brex, Carta, Pulley, Vanta, Drata, Airtable** | 5–7 default columns + column picker, right-aligned `tabular-nums`, max 1 semantic status pill per row, sticky headers + pinned ID column, segmented horizontal bars over pie charts, slide-over audit drawers. |
| **Keyboard-First Power Workspaces & Command UX** | **Linear, Raycast, Superhuman, Vercel, GitHub, Plane, Notion, Attio, Sentry** | Sub-100ms optimistic mutations, `Cmd/Ctrl+K` command palette, `1px` hairline structural borders, calibrated dark/light neutral steps, contextual hover actions without layout shift. |
| **Observability, Real-Time Logs & Telemetry** | **Datadog, Grafana, Honeycomb, Modal, Neon, Turso, Railway, Oxide Computer** | Global filter/environment bar at top, synchronized timeline scrubbing, monospace live-streaming event logs, muted neutral canvas so only threshold breaches stand out. |
| **Micro-Interactions, Springs & Drawer Physics** | **Emil Kowalski (Sonner/Vaul), Rauno Freiberg, Motion.dev, Family, Things 3, Amie** | Interruptible transitions, velocity-coupled bottom sheets & drawers, critically damped springs (zero trampoline bounce), shared-element `layoutId` continuity, GPU-only `transform`/`opacity`. |
| **iOS Native Craft & Live Activities** | **Flighty, Things 3, Gentler Streak, Copilot Money, Halide, Structured, Tiimo, Slopes** | Single highest-urgency delta surfaced upfront, multi-detent sheets, CoreHaptics-coupled scrubbers, proportional vertical timelines showing free gaps, glare-proof high-contrast telemetry. |
| **Android Material 3 & Adaptive Large Screens** | **Google Maps, Google Photos, WhatsApp, Telegram, Samsung Health, Nothing OS, Wolt** | Adaptive bottom nav → rail (`600dp+`), `ListDetailPaneScaffold` split panes on tablets/foldables, predictive back transitions, One UI lower-two-thirds reachability, monochrome + sparse live accent (Nothing OS). |
| **Mobile Web, PWA & WebKit/Safari Polish** | **Squoosh, Excalidraw, Apple Store Online, SSENSE, Aesop, Linear Mobile Web, Mobbin** | `100svh`/`100dvh` layouts, safe-area-padded bottom bars, scroll-snap carousels, preserved scroll position on back nav, aspect-ratio reserved media (`CLS < 0.05`), Web Worker offloading. |
| **Editorial Data Storytelling & Accessibility** | **The Pudding, NYT Interactive, FT Visual Journalism, GOV.UK, IBM Carbon, Shopify Polaris** | Sticky chart stages, clean small multiples, mobile inline callouts instead of hover-only tooltips, `4.5:1+` contrast, plain utilitarian error-recovery microcopy, productive vs expressive motion separation. |
| **Headless Accessible Primitives & Design Systems** | **Radix UI, Base UI, React Aria, shadcn/ui, GitHub Primer, Atlassian, Vercel Geist, Wise** | WAI-ARIA focus trapping & roving tabindex, `data-state` / `@starting-style` GPU transitions, dark elevation via surface lightness steps (Atlassian), string-length i18n resilience (Wise). |

## Pattern Selection Quick Rules
- **Building an Enterprise / HR / Attendance App?** Anchor to **Linear + Stripe Dashboard + Rippling/Lattice + Deputy + MoMo/Apple HIG biometric UX**. Mode = **Operate**.
- **Building a Consumer Mobile Web / E-Commerce Flow?** Anchor to **Apple Store Online + Airbnb Mobile Web + Aesop/Glossier + Vaul/Sonner**. Mode = **Persuade + Operate**.
- **Building a Creative Showcase / Product Launch?** Anchor to **Apple Vision Pro + Studio Freight + Polestar + Motion.dev**. Mode = **Experience**.
