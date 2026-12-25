# Anti-Slop Laws: Complete 37 AI Agent UI/UX Failure Modes

Quick reference distilled from empirical teardowns of Claude, Codex/GPT, Gemini, v0, Bolt, and Lovable UI output. Use this checklist when reviewing or repairing generated interfaces.

## 1. Tables & Data Overload (7 Flaws)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `table-column-dump` | Dumping 10–16 raw schema columns into one grid | Cap default columns at **5–7**; merge sub-attributes into 2-line primary cells; move extra fields to column picker or drawer. |
| `unaligned-proportional-numbers` | Left-aligned proportional digits zig-zagging vertically | `font-variant-numeric: tabular-nums` + `text-right` on both `<th>` and `<td>` + fixed decimal precision (`Intl.NumberFormat`). |
| `table-badge-soup` | Every categorical column wrapped in colored rounded pills | Max **1 semantic status pill/dot per row**; render roles/departments/tiers as plain text or subtle neutral mono codes. |
| `missing-sticky-table-anchors` | Headers disappear on vertical scroll; ID slides off on horizontal scroll | Opaque `position: sticky; top: 0; z-index: 20` on `<thead>` and `position: sticky; left: 0; z-index: 10` on primary ID column. |
| `missing-table-progressive-disclosure` | Multi-line prose crammed in cells or full-page reload to inspect | Keep rows scannable; click opens **420–560px right slide-over drawer** (`Esc` closes, preserves scroll & filters) or inline accordion. |
| `cramped-cell-truncation-collapse` | Tight padding, truncated numbers (`$12,4...`), tiny 20px icon buttons | Min padding `12px 16px` (`8px 12px` compact, row height `≥ 44px`); never truncate primary numbers/statuses; action hit target `≥ 24px` desktop / `44px` touch. |
| `fake-or-naive-pagination` | Dead `< 1 2 3 >` buttons or slicing 5,000 rows in memory without virtualization | Wire real query/state pagination with `Showing X–Y of N` + page-size selector (`25/50/100`), or virtualize rows > 100. |

## 2. Verbose Copy & Robotic Microcopy (5 Flaws)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `verbose-ui-self-explanation` | 2–3 sentence paragraphs narrating obvious widgets/buttons | Helper copy `≤ 6 words`; tooltips `≤ 4 words`; zero paragraphs explaining what a button/table does; use inline format hints (`YYYY-MM-DD`). |
| `redundant-subtitle-and-eyebrow-echo` | Eyebrow + Title + Subtitle repeating the same noun 3 times | Max **2 text tiers** per header: Eyebrow + Metric OR Title + Non-Redundant Context (`Last 30 days · VND`). |
| `robotic-microcopy-and-anxious-disclaimers` | `"An error has occurred..."` and repeated legalistic AI disclaimers | Errors follow **Cause + Next Step (`≤ 15 words`)**. Replace AI warning walls with compact inline state tags (`Draft`, `Unverified`) + `Revert`. |
| `enterprise-marketing-fluff` | `"Supercharge"`, `"Seamlessly unlock"`, `"Next-gen matrix"` inside work apps | Neutral utilitarian domain verbs (`Approve 3 requests`, `Export CSV`, `Sync terminal`). |
| `uncanny-fake-placeholder-data` | `John Doe`, `Sarah Chen`, `Elena Vance`, `Acme Corp`, sanitized `+12.4%` | Use domain-authentic fixtures with stress cases: 45-char names, diacritics, `0`, negative deltas, missing avatars, overdue/late items. |

## 3. Loading, Wait, Transition & Failure States (7 Flaws)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `missing-skeleton-geometry` | Mismatched gray boxes or `animate-pulse` causing CLS jump | Match exact row height, line-height, and aspect-ratio (`CLS < 0.05`); subtle left-to-right shimmer; enforce timeout/error exit so skeletons never hang. |
| `blank-flash-and-blocking-spinner` | White flash or full-viewport `fixed inset-0` spinner blocking app | Delay loader `250–300ms` (no flash on fast responses); localize busy state to the changing section/button only. |
| `missing-optimistic-ui-and-silent-rollback` | 1s freeze on simple toggles, or optimistic flips that never roll back on failure | Optimistic UI for reversible low-risk toggles + mandatory `onError` rollback & `Retry` toast; keep financial/security writes pessimistic with submit lock. |
| `missing-async-hardware-biometric-progress` | Static spinner for face/fingerprint scan, upload, or AI streaming | Show discrete live stage labels (`Aligning` → `Liveness` → `Matching` → `Verified`), lock duplicate triggers, surface fallback CTA (`Use PIN / Badge`) within `1.5–2s` on stall/denial. |
| `dead-instant-state-swap` | 0ms DOM snap on Save/Filter/Delete with zero confirmation | Pair mutations with `100–200ms` visual acknowledgement (subtle row flash, inline `Saved` state, or non-blocking undo toast). |
| `helpless-empty-and-zero-result-states` | Blank white box or bare `"No items"` | Every empty state needs 3 elements: (1) brief cause, (2) starter preview/hint, (3) 1 primary recovery CTA (`Clear filters` / `Add first record`). |
| `missing-error-offline-permission-states` | Crash/hang on network drop, HTTP 403, or 500 wiping drafts | Non-blocking offline banner + local draft persistence; explicit RBAC locked state/tooltip; error boundary with `Retry` + preserved form inputs. |

## 4. AI Color Slop & Contrast Failures (5 Flaws)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `ai-purple-gradient-slop` | `from-indigo-500 via-purple-500 to-cyan-500` on headlines/CTAs | 60–30–10 hierarchy with 1 solid domain-grounded accent (`≤ 10%` viewport area). |
| `dark-mode-glowing-orbs` | Huge `blur-3xl` purple/cyan radial blobs behind workspaces | Remove decorative orbs; build dark depth with luminance steps (`#0B0D10` → `#12161C` → `#1A2029`) + crisp `1px` borders. |
| `low-contrast-muted-grays` | `text-slate-400` on white or `text-zinc-500` on dark | WCAG AA minimum `4.5:1` for all readable text/metadata (`#A1A1AA` / `zinc-400` or lighter on dark `#09090B–#18181B`); `≥ 3:1` for UI borders/icons. |
| `excessive-glassmorphism-legibility` | `bg-white/5 backdrop-blur-md` on scrollable cards/tables | Solid opaque backgrounds on all tables, forms, and reading cards; reserve `backdrop-filter` (`≥ 0.80` alpha) strictly for ephemeral overlays. |
| `semantic-color-misuse` | Red/Amber/Green used decoratively on neutral tags/charts | Lock Red/Amber/Green exclusively to status/alerts; pair color with text label or distinct icon shape (WCAG 1.4.1). |

## 5. Robotic / Template-Looking Layouts (7 Flaws)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `cookie-cutter-kpi-dashboard-skeleton` | Always 4 uniform KPI cards + 2 charts + 1 generic table | Lead with actionable queue/workspace + compact inline summary strip (`≤ 72px`) tailored to the domain workflow. |
| `fake-hardcoded-sparklines` | Static SVG `<path d="M0 28...">` + hardcoded `+12.4%` | Bind charts strictly to real series data or omit sparkline entirely (show exact scalar + comparison window). |
| `card-inside-card-nesting` | 3–4 concentric `rounded-xl border` boxes eating 30% width | Max card nesting depth = **1**; group internal sections with `16–24px` whitespace or `1px` hairline dividers. |
| `uniform-radii-shadows-hover-bounce` | Same `rounded-2xl shadow-md` everywhere + `hover:scale-105` on static cards | Stepped radius scale (`6px` inputs → `10px` cards → `14px` dialogs; `r_inner = r_outer - pad`); flat bordered cards vs shadowed popovers; hover motion only on clickable elements. |
| `lucide-icon-tinted-box-spam` | 24px Lucide icon inside `bg-indigo-50 rounded-xl p-2.5` on every card | Remove decorative icon tiles; render `16–18px` icons inline only where they speed navigation/status scanning. |
| `inter-font-monotony-and-emoji-pollution` | Uniform Inter everywhere + `🚀✨🔒📊` emojis in enterprise chrome | Pair distinct display/body + true monospace face (`JetBrains Mono`/`IBM Plex Mono`) with deliberate weight/tracking contrast; use one consistent vector icon set—zero decorative emojis. |
| `symmetric-bento-grid-spam` | Unrelated blocks stretched into a 3×2 bento with empty voids | Match container proportions to content density (e.g., 8/4 primary-work + context rail, or clean bordered list rows). |

## 6. Motion & Cross-Platform Blindness (6 Flaws)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `sluggish-bouncy-distracting-motion` | `600–1000ms` trampoline springs, tap-blocking entrances, infinite pulses | Micro `50–150ms`, Enter `150–250ms ease-out`, Exit `120–200ms ease-in`, View `≤ 350ms`; critically damped springs; never block taps; no infinite decorative animations. |
| `ignored-reduced-motion` | Parallax/zooms ignore OS Reduce Motion setting | Global `@media (prefers-reduced-motion: reduce)` + `useReducedMotion()` collapsing transforms to instant or gentle opacity fade. |
| `layout-thrashing-property-animation` | Animating `height`, `width`, `top`, `left`, `margin`, `box-shadow` | Animate ONLY `transform`, `opacity`, and `clip-path`. |
| `webkit-viewport-and-backdrop-jank` | `100vh` (`h-screen`) clipped by Safari URL bar; `backdrop-filter` scroll jank | Use `100svh` / `100dvh`; pair `-webkit-backdrop-filter` + `transform: translateZ(0)` + solid-alpha `@supports` fallback. |
| `ios-safe-area-clipping` | Fixed headers/footers hidden under Dynamic Island or home bar | `viewport-fit=cover` + `padding-top: env(safe-area-inset-top)` and `padding-bottom: max(16px, env(safe-area-inset-bottom))`. |
| `mobile-micro-targets-and-squished-tables` | Desktop tables crushed onto 375px; 24px clustered icon buttons | Touch targets `≥ 44×44pt` (iOS) / `48×48dp` (Android); convert mobile tables to stacked summary cards or sticky-ID horizontal grids with drawer inspect. |

## 7. Component Interaction, Transitions & Data Ergonomics Flaws (5 Flaws — Total 42 Cataloged)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `native-select-snap-and-webview-break` | Using raw native `<select>` dropdowns that snap open with zero animation and render broken/unreadable option text inside IDE webviews (VS Code, Antigravity, Electron) | Replace styled `<select>` filters/switchers with a custom animated `ui/Combobox` primitive (`150–180ms` smooth unfold + exit transition, solid high-contrast opaque menu, keyboard nav `↑`/`↓`/`Enter`/`Esc`, `44px` mobile items). |
| `instant-snap-page-and-disclosure` | Page switches, tab changes, dropdowns, accordions, grouped rows, and modals appear/disappear instantaneously in 0ms, feeling stiff and robotic | Wrap page/tab views in `ui/PageTransition` (`180–220ms` GPU fade + `6px` lift), animate accordions/groups via `ui/Collapsible` (`grid-template-rows: 0fr→1fr` + opacity), and keep overlays/dropdowns mounted during `150–200ms` exit transitions. |
| `right-drawer-monotony` | Reflexively placing every detail view across completely different apps into a right-hand slide-over drawer | Match detail surface to domain via `ui/OverlaySurface`: `modal-center` for rich visual/property/pre-order showcases, `bottom-sheet`/dock for 3D/spatial canvases, inline `Collapsible` for quick peeks, `drawer-right` reserved for vertical triage queues. |
| `manual-highlight-only-copy` | Forcing users to drag-select text to copy high-value fields (IDs, codes, phones, emails, PINs, SKUs, prices, addresses, tokens) | Wrap ONLY genuinely paste-worthy values in `ui/CopyableValue`: one-click copy (`navigator.clipboard` + webview-safe fallback), `e.stopPropagation()`, zero hover background behind the copy icon, and **in-place `Copy → Check` icon morph (`1.2s`) only** (zero text pill, zero toast). |
| `bare-bones-table-without-data-toolkit` | Display-only tables lacking component-level bulk selection, granular copy, export, and import tools | Build into `ui/DataTable`: multi-select + `Shift+Click` range, Copy Cell, Copy Row(s), **Copy Column** (from header with in-place icon morph), **Copy All** (TSV Excel-ready / JSON), Export CSV (UTF-8 BOM) & JSON, and **Import Modal** (CSV/JSON upload or Excel paste + live validation preview). |

## 8. Feedback Noise, Style Identity, Directional Motion, Pixel Clearance, Alignment & Overlap Flaws (10 Flaws — Total 52 Cataloged)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `generic-stock-icon-or-missing-brand-logo` | Rendering plain navbar text or pasting a generic Lucide UI icon inside a box instead of a style-authentic brand mark, leaving the default Vite/generic favicon | Craft a custom geometric inline SVG `<BrandLogo />` (`src/components/ui/BrandLogo.tsx`, 3–8 clean primitives matching the project's visual style) and embed the matching SVG mark as `<link rel="icon" type="image/svg+xml">` in `index.html`. |
| `style-mismatched-or-one-size-fits-all-motion` | Making every website share one generic fade/slide entrance regardless of domain—or mixing incompatible motion flavors (e.g., soft bouncy spring beside harsh mechanical snap) inside the same project | Lock ONE Style Motion Archetype (`--motion-style`, `--ease-style`) per project (`industrial-mechanical`, `coding-terminal`, `architectural-editorial`, `optical-spatial`, `operational-instrument`, `kinetic-expressive`) so ALL regions & components move with one cohesive domain physics (`references/brand-logo-and-style-motion.md`). |
| `copy-spam-and-noisy-copy-chrome` | Scattering copy triggers onto casual labels/headings, painting a background fill/circle behind the hovered copy icon, and popping up `"Đã sao chép"` pills + corner toasts on every copy | Apply `CopyableValue` selectively ONLY to machine/contact strings (IDs, phones, emails, PINs, SKUs, addresses, tokens). Zero hover background behind the copy icon (opacity/ink shift only). Click triggers **ONLY an in-place `Copy → Check` icon morph (`1.2s`)**—zero `"Đã sao chép"` badge, zero corner toast. |
| `toast-spam-over-inline-icon-state` | Firing corner toast notifications for every routine action (copy, sync, save, ping, export, toggle) | Move feedback directly into the triggering button's icon slot (`Icon → Spinner → Check / Alert → Icon`, width locked). Reserve toasts strictly for **Undo/Rollback** mutations or critical out-of-focus system errors. |
| `monotonous-bottom-up-entrance` | Applying one blanket bottom-up (`translateY(+)`) entrance animation to the entire page and every component—making headers, left columns, and right product heroes all rise mechanically from the bottom | Replace whole-page bottom-up wrappers with per-region **`ui/RevealRegion`**: top bars `from-top`/`fade`, left copy/rails `from-left`, right hero products/3D/inspectors **`from-right`** (or optical scale), vertical streams `from-bottom`. |
| `missing-smooth-scroll-inertia` | Desktop mouse-wheel scrolling jumps in jagged discrete notches with zero inertial glide | Attach lightweight desktop inertial wheel smoother (`ui/useSmoothScroll.ts`, auto-stopping rAF loop with 0 idle CPU, auto-bypassing touch/trackpad, inner scroll containers, and `prefers-reduced-motion`). |
| `diacritic-pixel-clipping` | Tall stacked diacritics (Vietnamese `Ổn định`, `Hệ thống`, `Quỹ`, Thai, Arabic) clip or overflow out of tight buttons, badges, pills, and tabs (`py-0.5 leading-tight` + `overflow-hidden`) | Enforce `line-height >= 1.38` (`1.45` on badges/pills) and vertical padding `>= 4px` (`py-1+`) on all badges/buttons/tabs, and verify zero pixel overflow via runtime **`verifyGlyphPixelClearance()`** probe in Phase 5. |
| `flat-group-missing-indentation` | Grouped sub-items, metadata rows, and collapsible child blocks align flush-left on the exact same vertical axis as their parent group heading | Indent grouped child content cleanly (`pl-3`–`pl-4` or `ml-2 pl-3.5 border-l border-line`) so hierarchy scans immediately without nested card boxes. |
| `toolbar-height-and-alignment-drift` | Sibling controls in the same toolbar/header strip (`SegmentedTabs`, `Combobox`, `Input`, `Button`) have uneven heights (e.g., 32px combobox next to 40px tab bar) or misaligned centers | Enforce exact same-row height tokens (`h-9` desktop / `h-11` mobile, `±1px` max delta) inside `flex items-center` rows, verified by Phase 5 **`verifyRowAlignment()`** probe. |
| `component-overlap-and-zindex-collision` | Sibling buttons, badges, floating bars, sticky headers, open comboboxes, canvas HUDs, minimaps, or workflow nodes unintentionally overlap each other or block pointer clicks on desktop or mobile | Assign deterministic z-index tiers (base `0`, sticky `10–20`, floating HUD/dock `30`, open combobox/popover `40`, modal/drawer portal `50`), reserve bottom/safe-area padding so fixed bars never cover content, auto-space canvas nodes, and verify zero collisions live via Phase 5 **`verifyComponentOverlap()`** probe! |

## 9. Interaction Refinement, Modal Continuity & Object Presence Flaws (5 Flaws — Total 57 Cataloged)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `empty-overlay-exit-shell` | Closing a data-driven modal/drawer via `setSelectedItem(null)` wipes `children`/`footer` to `<div />` on frame 0 while the dialog stays mounted for `180ms`, causing a jarring 2-stage collapse / empty-box double flash | Freeze the last non-null payload via `useRetainedValue(item)` (or `lastRef`) throughout the entire exit transition so the full intact modal exits in ONE rigid motion; never render `if (!item) return <Overlay open={false}><div /></Overlay>`. |
| `instant-anchor-teleport` | Removing CSS `html { scroll-behavior: smooth; }` (to avoid fighting rAF wheel scroll) leaves `<a href="#section">` nav/CTA jumps teleporting instantaneously in 0ms | Intercept same-page `a[href^="#"]` clicks (and export `smoothScrollTo()`) inside `ui/useSmoothScroll.ts` so in-page jumps glide smoothly over `480–650ms` via eased rAF (`behavior: 'instant'` per frame), honoring sticky header offset and yielding immediately on user wheel/key/pointer input. |
| `vanishing-header-on-nav-click` | Auto-hiding a desktop top navbar on small scroll deltas (`18px`) or downward anchor jumps causes the entire top navigation bar to disappear the instant the user clicks a nav link | Keep desktop primary nav bars (`≥ 768px`, `≤ 68px`) stably pinned (`sticky top-0`) with stuck shadow + active-section scroll-spy; reserve auto-hide for narrow mobile reading (`≥ 100px` deliberate drag) and ALWAYS lock visible (`≥ 1000ms`) during/after anchor clicks. |
| `static-objects-only-headings-animate` | Animating only section titles while product cards, workshop items, and gallery objects sit lifeless with 0 viewport entrance and 0ms snap on filter changes | Add viewport-triggered staggered `RevealItem` entrances (`index * 45ms`, cap `240ms`) on individual objects/cards AND smooth style-matched filter/category re-entry transitions obeying `--motion-style`. |
| `dead-media-thumbnails-no-hover-peek` | Removing sloppy full-card bounce (`hover:scale-105`) leaves product cards and visual items either completely lifeless on hover OR cluttered by jumping floating hover-preview cards that follow the cursor across the grid and obscure neighbor cards | Keep hover craft **calmly inside each card's own frame** (`InteractiveMediaCard`): subtle in-frame optical zoom (`scale(1.04–1.05)` inside `overflow-hidden`) + a clear in-card click-to-inspect visual cue (e.g., quiet sliding `"Xem chi tiết ↗"` / corner arrow reveal + border/title elevation). **BAN detached floating hover popups on card grids!** |
| `portal-transform-keyframe-conflict` | Positioning a `fixed top-0 left-0` popover/portal with inline `style={{ transform: 'translate3d(x,y,0)' }}` while also applying a CSS `@keyframes` transform animation class (e.g., `.item-enter`) on the same element—causing `@keyframes` to override inline `transform` and snap the popover to `(0, 0)` over the top-left header | Position fixed portals using `style={{ left: `${x}px`, top: `${y}px` }}` (clamped `top >= headerHeight + 12`) on an outer wrapper, and animate `scale`/`opacity` strictly on an inner child element. |
| `tailwind-duplicate-transition-override` | Writing two Tailwind transition-property utilities together (e.g., `transition-transform transition-opacity`) so the second silently overwrites `transition-property`, snapping `transform` in 0ms while only `opacity` transitions | Use a single combined `transition-[transform,opacity]` utility or a dedicated CSS class in `index.css` specifying both `transform` and `opacity` with `var(--ease-style)`. |
| `admin-chrome-leak-into-brand-site` | Bolting enterprise admin `DataTable` controls (row checkboxes, bulk-select bar, Copy-Column icons, Copy buttons on every service row, CSV/Excel Import modal) onto a customer-facing brand website's price list, menu, or schedule | Respect `data-surface-mode="experience"` vs. `"operate"`: customer-facing price lists and menus render as clean editorial ledgers with ZERO admin checkboxes, ZERO CSV import/export bars, and strictly `3–5` genuine contact/booking `CopyableValue` targets across the whole site. |
| `off-theme-traffic-light-badges` | Stamping default corporate green/yellow/red rounded-full pills and admin progress bars onto availability, seat counts, stock, or schedules inside a warm, editorial, luxury, or craft brand site—shattering color harmony and making the site feel like an admin panel | Reserve stark Green/Amber/Red strictly for `Operate` system/monitoring alerts and form/network errors. On `Experience`/brand sites, express availability/stock/schedules using calm tonal variants of the brand's own neutral + domain accent palette and clean editorial typography. |
| `passive-sticky-passenger-scroll` | Pinning a flat 2D photo with `position: sticky` and a bare 2% opacity blink so the image merely rides passively along while scrolling with zero depth, visual payoff, or genuine scroll-coupled choreography | Couple sticky storytelling stages continuously to scroll progress (`--scroll-p` / `--ch-p` via scroll-only rAF, 0 React re-renders per pixel): progressive `clip-path` shutter/curtain unveil, multi-plane depth parallax, continuous progress rail, or real scroll-scrubbed 3D camera/frame sequence (`Scroll #8`/`#9`). |

## 10. Rejected Awwwards / Godly Aesthetics-Over-Usability Traps (5 Flaws — Total 65 Cataloged)

| ID | Flaw | Hard Fix & Threshold |
|---|---|---|
| `awwwards-ghost-whisper-typography` | Ultra-low-contrast gray captions (`< 3:1`), hairline `100/200` font weights, sub-`11px` unreadable labels, or invalid Google Fonts `opsz` axis URLs (e.g., `Lora:ital,opsz,wght`) causing HTTP 400 fallback that splits Vietnamese diacritics | Enforce WCAG AA `≥ 4.5:1` ink contrast, minimum `400` weight for body text (never `100/200`), minimum `11px` metadata, and valid Google Fonts axes (`opsz` ONLY for optical-size families like `Newsreader`/`Fraunces`, never `Lora`). |
| `awwwards-scroll-hijack-and-custom-cursor` | Remapping vertical mouse wheel into horizontal scroll-jacking, locking users in scroll traps, or hiding the native OS cursor (`cursor: none`) behind a lagging JS follower | Keep natural vertical scrolling (smooth inertial rAF only, zero wheel remapping) and always keep the native OS pointer intact. |
| `awwwards-gpu-shader-and-noise-bloat` | Full-viewport live `<feTurbulence>` noise filters, WebGL text distortion shaders, or sluggish fake 3D virtual rooms that tank Safari/mobile FPS | Use calibrated OKLCH tinted neutrals, `1px` hairlines, static `<= 3%` pre-baked grain at most, and GPU-composited `transform`/`opacity`/`clip-path` motion only. |
| `awwwards-scroll-font-morph-reflow` | Continuously animating `font-variation-settings` (`wght`/`wdth`) tied to scroll progress, triggering expensive layout reflow on every frame | Keep font weight/width fixed during scroll; drive scroll choreography strictly through GPU compositor properties (`transform`, `opacity`, `clip-path`). |
| `awwwards-broken-grid-overlap-and-vertical-prose` | Deliberately colliding display/body text across busy high-contrast imagery without scrims, or rotating multi-sentence copy into vertical columns (`writing-mode: vertical-rl`) | Protect any text over media with a directional contrast scrim (`≥ 4.5:1`), align asymmetric grids cleanly on an explicit 12-col rhythm, and keep readable prose horizontal. |
