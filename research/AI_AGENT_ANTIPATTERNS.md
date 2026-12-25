# Complete Taxonomy of AI Agent UI/UX Design Anti-Patterns (37 Cataloged Flaws)

Synthesized from real UX critiques, frontend engineering teardowns, and systematic audits of AI-generated interfaces across Claude, Codex/GPT, Gemini, v0, Bolt, and Lovable.

## 1. Data Tables & Information Overload (7 flaws)

### `table-column-dump` — Kitchen-Sink Table Column Dump
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Every field from the database schema or JSON payload (UUID, created_at, updated_at, IP, internal flags, first/last name, email, role, tier) is mapped 1:1 into 10-16 narrow columns, forcing immediate horizontal scrolling and wrapping headers onto 2-3 lines.
- **Why AI Does It:** LLMs optimize for schema completeness rather than task utility, iterating over `Object.keys()` or database model fields and rendering every property equally because they lack domain priority cues.
- **User Impact:** High visual scanning friction and split-attention fatigue: users cannot fit key decision attributes in a single eye fixation and must horizontally pan back and forth to compare records.
- **Pro Fix:** Cap default visible columns at 5-7 high-signal fields tied to the primary task; auto-merge secondary attributes into multi-line primary cells (e.g., subtitle under name) and move raw IDs, audit timestamps, and metadata behind a column-picker toggle persisted per user or an expandable detail view.
- **Detection Heuristic:** AST/DOM audit checking `<table> thead th` count > 7 by default, or rendered `scrollWidth > clientWidth` at 1280px/1440px viewport without a column-visibility control or responsive collapse.

### `unaligned-proportional-numbers` — Unaligned Numbers Without Tabular Digits
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Financial totals, counts, percentages, and timestamps are left-aligned in proportional Inter glyphs where narrow `1`s and wide `8`s cause decimal points and column digits to zig-zag vertically down the column.
- **Why AI Does It:** Default Tailwind/HTML table cells inherit `text-left` and proportional font metrics; agents generate `<td>{row.amount}</td>` uniformly across text and numeric fields without typography rules.
- **User Impact:** Severely degrades vertical magnitude comparison and anomaly detection; users misread order-of-magnitude differences (e.g., `$1,200.00` vs `$12,000.00`) during rapid triage.
- **Pro Fix:** Apply `font-variant-numeric: tabular-nums` (Tailwind `tabular-nums`), right-align all numeric, currency, percentage, and fixed-format timestamp columns along with their `<th>` headers, and enforce consistent decimal precision (e.g., `Intl.NumberFormat` with fixed `minimumFractionDigits` and `maximumFractionDigits`).
- **Detection Heuristic:** Computed-style audit on numeric/currency/date `<td>` cells verifying `font-variant-numeric` includes `tabular-nums`, `text-align === 'right'`, and matching `<th>` alignment equals the column's `<td>` alignment.

### `table-badge-soup` — Table Pill & Badge Soup
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Nearly every categorical cell—status, role, tier, region, category, tag—is wrapped in a saturated rounded pill with a colored border, tinted fill, bold uppercase text, and a leading icon, turning the table into a noisy rainbow grid.
- **Why AI Does It:** Training data from Dribbble admin templates and shadcn examples heavily associates categorical fields with `<Badge variant="...">`, so agents reflexively wrap every enum or string tag in colored pills.
- **User Impact:** Creates a 'Christmas-tree effect' where decorative stoplight colors compete with genuine alerts, slowing visual search and causing users to miss real errors or SLA breaches.
- **Pro Fix:** Limit high-contrast colored pill badges to at most 1 actionable status column per row; render routine metadata (roles, categories, environments, plans) as plain text, muted monospace tags, or a subtle 6px status dot + text label (`gap-1.5`).
- **Detection Heuristic:** DOM heuristic counting elements matching pill/badge styling (`rounded-full`, tinted bg + border) per table row; flag if > 1-2 colored pills appear per row or > 3 distinct hue families appear in non-alert columns.

### `missing-sticky-table-anchors` — Missing Sticky Headers & Pinned Columns
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Scrolling vertically through more than a screen of rows hides column headers completely, and scrolling horizontally on wide tables slides the row name/ID off-screen, leaving anonymous numbers and action buttons.
- **Why AI Does It:** Agents wrap plain `<table>` inside a single `<div className="overflow-x-auto">` boilerplate and leave `<thead>` unstyled, while sticky column/header z-index layering and opaque backgrounds require extra CSS coordination.
- **User Impact:** Users lose spatial anchor and column meaning mid-scan, leading to misread metrics and accidental edits or deletions on the wrong row.
- **Pro Fix:** Set `position: sticky; top: 0; z-index: 20` with an opaque surface background and conditional bottom border/shadow on `<thead>` inside a bounded scroll container (`max-h-[70vh]`), and pin the primary identifier column (`left: 0`, `z-index: 10`, opaque cell fill) whenever horizontal scroll is possible.
- **Detection Heuristic:** DOM/CSS check on scrollable table containers (`overflow-auto` or `overflow-x-auto`) verifying `thead th` has `position: sticky; top: 0` with an opaque background, and when `scrollWidth > clientWidth`, the first identifier column has `position: sticky; left: 0`.

### `missing-table-progressive-disclosure` — Missing Table Progressive Disclosure & Detail Drawer
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Tables either cram multi-sentence descriptions, JSON blobs, and secondary metadata directly into cells, or force full-page route transitions for simple record inspection, losing the user's scroll position and active filters.
- **Why AI Does It:** LLMs model CRUD tables from minimal single-component prompts and rarely architect coordinated master-detail state (row click -> drawer state -> optimistic update) unless explicitly specified.
- **User Impact:** Context switching destroys triage flow; users repeatedly lose their place in long lists or struggle with unreadable multi-line cell blocks.
- **Pro Fix:** Keep the table strictly for scan-and-compare fields (5-7 columns) and open a 400-560px right-hand slide-over drawer (`Esc` to close, focus-trapped, preserving scroll/filter state) or inline expandable accordion row for full record inspection, nested line items, and editing.
- **Detection Heuristic:** Component/interaction audit checking wide tables (> 6 attributes per record) for absence of an expandable row trigger, column-visibility menu, or slide-over drawer/sheet component bound to row selection.

### `cramped-cell-truncation-collapse` — Cramped Table Cells & Blind Truncation
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Rigid fixed-width columns compress cell padding to a few pixels, truncate primary numbers and labels with `...` without tooltips, wrap real-world multi-word names awkwardly, and shrink inline row action buttons below comfortable hit targets.
- **Why AI Does It:** Agents test visually (or assume) idealized 2-word mock strings (`Jane Doe`, `$100`) and force rigid `table-fixed` / `truncate` classes to squeeze 10+ columns into a fixed container width.
- **User Impact:** Critical figures and labels get silently clipped (`$12,4...`), multi-word real-world names collide across cells, and users suffer misclicks on tiny icon action menus—especially on mobile/touchscreens.
- **Pro Fix:** Enforce minimum cell padding of `12px 16px` (compact mode min `8px 12px`, row height >= 44px), forbid ellipsis truncation on primary numeric values and status labels, attach accessible hover/focus popovers for truncated long text, and guarantee >= 24x24px desktop / 44x44px touch hit targets for row action buttons.
- **Detection Heuristic:** DOM bounding-box audit checking `td` vertical padding (`< 10px`), clipped critical numeric/status nodes (`scrollWidth > clientWidth` with `text-overflow: ellipsis` and no tooltip/title), and interactive controls inside cells smaller than 24x24px (or 44x44px on touch viewports).

### `fake-or-naive-pagination` — Fake or Naive Client-Side Pagination
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** A decorative `< 1 2 3 ... 10 >` pagination bar sits below the table doing nothing or cycling through 8 hardcoded rows, or else the client fetches thousands of records at once and slices `rows.slice(start, end)` in memory.
- **Why AI Does It:** Agents generate a visual `<Pagination>` shell around 5-10 hardcoded mock items to look 'complete' without writing backend cursor/offset wiring, or slice an entire `fetchAll()` array in React state.
- **User Impact:** Fake pagination buttons deceive users and break trust when clicked; naive full-payload client slicing spikes memory, bloats network transfer, and causes frame drops or mobile tab crashes above ~500 rows.
- **Pro Fix:** Bind pagination to server-side offset/cursor queries synced with URL search params (`?page=2&pageSize=25`), display exact range and total count (`Showing 26-50 of 1,420`), provide a page-size selector (`25/50/100`), or use windowed virtualization (rendering only visible viewport rows + 5-10 overscan) for continuous datasets.
- **Detection Heuristic:** Static/runtime check flagging pagination bars whose click handlers mutate no query/API state, lack total count/page-size controls, or render > 100 DOM `<tr>` nodes simultaneously from an unsliced or fully preloaded client array without virtualization.

## 2. Verbose UI Self-Explanation & Robotic Microcopy (5 flaws)

### `verbose-ui-self-explanation` — Verbose On-Screen Widget Self-Explanation
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Every card header, form input, and button carries a 2-3 sentence explanatory subtitle or giant hover tooltip narrating what the widget does (e.g., 'Use this intelligent search bar below to filter and explore your customer records seamlessly').
- **Why AI Does It:** LLM RLHF training heavily rewards 'helpful, thorough explanations' and zero-cost token generation, causing agents to fill UI surfaces with conversational narration instead of concise microcopy.
- **User Impact:** Bloats vertical space, triggers reader fatigue so users skip all text—including critical warnings or destructive confirmations—and makes power-user interfaces feel condescending and cluttered.
- **Pro Fix:** Apply a strict UI copy budget: <= 6 words for helper text, <= 4 words for action tooltips, zero introductory paragraphs explaining obvious widgets; use clear labels + inline format examples (`e.g., 2026-Q3`), and move genuine domain documentation behind an optional `?` popover or external docs link.
- **Detection Heuristic:** Copy/DOM linter flagging helper `<p>` or tooltip blocks > 12 words attached to standard widgets/buttons/inputs, or marketing/AI-self-referential phrasing (`leverage`, `seamlessly`, `powered by`, `allows you to`, `below you can`).

### `redundant-subtitle-and-eyebrow-echo` — Redundant Subtitle and Eyebrow Echo
- **Platforms:** `desktop, mobile`
- **Symptom:** Every card and section header renders an uppercase eyebrow ("ANALYTICS"), a heading ("Revenue Overview"), and a subtitle ("View a breakdown of your total revenue over time") that restate the same concept three times.
- **Why AI Does It:** Component generators copy-paste symmetrical Tailwind/shadcn card templates containing slots for eyebrow, title, and description, then invent filler copy to avoid leaving template slots empty.
- **User Impact:** Dilutes visual hierarchy so every element carries identical typographic noise, slowing scannability on dense dashboards and pushing primary data below the fold on mobile.
- **Pro Fix:** Enforce a strict 2-tier text limit per card/header: either Eyebrow + Metric OR Heading + Non-Redundant Context (e.g., time window or unit like "Last 30 days · USD"). Delete any subtitle whose core noun/verb already appears in the parent heading.
- **Detection Heuristic:** Compute token/lemmatized overlap between each heading/label and its adjacent eyebrow or subtitle; flag pairs with >50% lexical overlap or views where >60% of cards carry an uppercase eyebrow + title + explanatory subtitle stack.

### `robotic-microcopy-and-anxious-disclaimers` — Robotic Microcopy and Anxious AI Disclaimers
- **Platforms:** `desktop, mobile`
- **Symptom:** Errors and confirmations read like raw stack wrappers ("An error has occurred while processing your request") while every AI-assisted panel repeats a dense legalistic warning banner ("AI-generated outputs may contain inaccuracies; verify before committing").
- **Why AI Does It:** Default LLM completions mirror boilerplate backend error strings and defensive safety disclaimers present in training corpora when models are prompted to build "production-ready AI features."
- **User Impact:** Erodes user trust by blaming the user or offering zero recovery guidance, while repetitive warning blocks desensitize operators to real high-risk confirmations.
- **Pro Fix:** Write errors using the Cause + Next Step formula in <=15 words (e.g., "Upload timed out after 30s. Retry or split files under 10 MB."). Replace repeated AI-uncertainty paragraphs with compact inline state indicators (`Draft`, `Unverified`, diff highlights) and a single one-click `Revert` control.
- **Detection Heuristic:** Regex/lint scan of UI strings for robotic phrases ("An error has occurred", "processing your request", "invalid input", "successfully executed") and repeated substring matches of disclaimer text (>15 words) rendered >=2 times per route.

### `enterprise-marketing-fluff` — Marketing Fluff Inside Enterprise Workflows
- **Platforms:** `desktop, mobile`
- **Symptom:** Utilitarian enterprise tools (ledgers, admin consoles, triage queues) feature landing-page hype copy such as "Supercharge your workflow matrix" or "Success! Your insights were seamlessly unlocked!" in tooltips, toasts, and empty states.
- **Why AI Does It:** LLMs blend SaaS marketing landing-page copy from their training distribution with internal tool prompts whenever asked to make an interface "engaging" or "modern."
- **User Impact:** Signals unvetted prototype quality to domain experts who prioritize speed, precision, and auditability over promotional enthusiasm.
- **Pro Fix:** Enforce a neutral utilitarian voice for operational UI: replace abstract hype verbs with concrete domain verbs and measurable nouns (e.g., "Import CSV", "3 invoices pending approval", "Export audit log"). Restrict brand voice copy strictly to onboarding or empty-state headlines <=8 words.
- **Detection Heuristic:** Lint UI copy inside authenticated app routes (excluding marketing/pricing pages) against a banned-hype wordlist (`supercharge`, `synergy`, `next-gen`, `seamlessly`, `empower`, `unlock`, `magic`, `revolutionize`, `matrix`).

### `uncanny-fake-placeholder-data` — Uncanny Fake Placeholder Data Masking Real Constraints
- **Platforms:** `desktop, mobile`
- **Symptom:** Populated prototypes display recognizable AI filler personas ("Elena Vance", "Sarah Chen", "John Doe @ Acme Corp"), sanitized metrics ("$128,430.00", "+12.4%"), and "All systems operational" badges that never wrap, overflow, or show zero/error states.
- **Why AI Does It:** Autoregressive generation converges on high-probability synthetic personas and rounded positive numbers from UI template datasets rather than modeling messy production schemas.
- **User Impact:** Conceals layout-breaking real-world data (long legal names, zero counts, negative deltas, missing avatars) until production, while making demos immediately recognizable as ungrounded AI output.
- **Pro Fix:** Replace cliché names and sanitized 2-word labels with domain-authentic fixtures that stress-test layout bounds: 0-value states, 45+ character titles, multi-line descriptions, missing optional fields, and non-English characters, plus explicit `No data` / truncation rules (`text-overflow: ellipsis` + hover/tap reveal).
- **Detection Heuristic:** Run static string checks for cliché mock entities (`John Doe`, `Jane Doe`, `Sarah Chen`, `Elena Vance`, `Alex Rivera`, `Acme`, `Globex`, `Lorem ipsum`, `123 Innovation`) and verify fixtures include boundary cases (0, negative, 60-char unbroken strings, null values).

## 3. Missing Loading, Wait, Transition & Failure States (7 flaws)

### `missing-skeleton-geometry` — Missing Skeleton Geometry & Latency-Budgeted Wait Feedback
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Async fetches either freeze the UI silently, flash jarring full-screen spinners on sub-second requests, or render generic `animate-pulse` 3-card rectangular skeletons that snap violently (high CLS) into a dense table or hang forever on API failure. Pages omit skeletons entirely or render generic gray bars of arbitrary height (e.g., one 40px box for a 220px card grid), causing text, images, and buttons to jump violently down the screen once data resolves.
- **Why AI Does It:** Agents code for the happy path with synchronous mock arrays or copy-paste a generic 3-box `Skeleton` snippet without measuring real container dimensions, latency thresholds, or error/timeout state transitions.
- **User Impact:** Users experience perceived latency spikes, accidental double-submissions when buttons lack immediate busy feedback, disorienting layout jumps when real content arrives, and dead-end ghost screens on network errors.
- **Pro Fix:** Enforce latency-budgeted loading UX: 0-300ms show nothing (no flash spinners; use subtle optimistic UI on mutations); 300ms-1s show inline button/control busy state without layout shift; 1-10s render geometry-matched skeletons mirroring exact row heights/column widths (CLS < 0.05) or token streaming for text; > 10s show deterministic stage progress + cancel/retry and an explicit timeout/error fallback so skeletons never hang indefinitely. Build skeletons with exact dimensional parity to resolved content (matching `line-height`, font size metrics, explicit `aspect-ratio` on media, and realistic 3-5 item cardinality). Prefer low-contrast linear left-to-right shimmers over heavy opacity pulses and reserve fixed `min-height` containers to keep CLS < 0.05.
- **Detection Heuristic:** State/CLS audit checking loading states: flag generic mismatched rectangular skeletons (CLS > 0.1 on resolve), missing `aria-busy`/error-timeout exit paths, spinners shown immediately on < 300ms fetches, or async actions > 1s lacking structural skeletons, streaming, or deterministic step progress. | Measure CLS (`> 0.1` threshold) during simulated 3G network throttling in Lighthouse/Playwright, and diff bounding-box heights of `[data-skeleton]` placeholders against resolved content nodes.

### `blank-flash-and-blocking-spinner` — Blank Flashes and Blocking Full-Page Spinners
- **Platforms:** `desktop, mobile`
- **Symptom:** Fetching data triggers either a blank white flash before content pops in or a full-screen blocking spinner overlay that freezes the entire application even when only one widget is refreshing.
- **Why AI Does It:** Agents wrap top-level page components in a single `if (isLoading) return <Spinner />` guard because coarse conditional rendering is simpler than per-region async boundaries.
- **User Impact:** Makes sub-second loads feel janky due to flash-of-loader flicker and makes partial updates feel like full application hangs, prompting users to abandon or double-click.
- **Pro Fix:** Apply a 250-300ms delay threshold before displaying loaders to prevent flicker on fast (<300ms) responses; localize loading indicators to the changing region (inline button spinner or section skeleton) so navigation and unrelated controls remain interactive.
- **Detection Heuristic:** Audit async route/data boundaries for early returns rendering `null`, empty containers, or full-viewport `fixed inset-0` spinners without a minimum delay threshold (>=250-300ms) or localized loading scope.

### `missing-optimistic-ui-and-silent-rollback` — Missing Optimistic UI or Unbacked Optimistic Rollbacks
- **Platforms:** `desktop, mobile`
- **Symptom:** Low-risk interactions (toggling a flag, bookmarking, marking read) freeze for 500-1500ms waiting on the network, or conversely mutate client state immediately and silently fail when the API returns an error.
- **Why AI Does It:** Agents either generate naive `await api(); refetch()` handlers or flip local `useState` optimistically while omitting failure-recovery rollback paths.
- **User Impact:** Pessimistic waits make simple toggles feel broken; unrolled-back optimistic mutations actively deceive users into believing unsaved changes persisted.
- **Pro Fix:** Use immediate optimistic updates exclusively for low-risk, reversible actions (likes, bookmarks, archiving, toggles) paired with a subtle pending indicator and mandatory error rollback + actionable toast ("Couldn't save. Retry"). Keep high-stakes financial, security, or destructive mutations explicitly pessimistic with disabled-submit locks.
- **Detection Heuristic:** Inspect mutation handlers (toggles, likes, bookmarks, status switches): flag handlers that block UI state on `await fetch(...)` without immediate feedback, or optimistic handlers lacking `catch`/`onError` state rollback and user notification.

### `missing-async-hardware-biometric-progress` — Missing Multi-Step Progress and Fallback for Async/Biometric Ops
- **Platforms:** `android, desktop, ios, mobile`
- **Symptom:** Long-running AI generations, file uploads, and FaceID/Passkey/hardware handoffs show a static spinning circle or frozen button with no stage progression, duplicate-tap protection, or fallback when OS biometric prompts fail or time out.
- **Why AI Does It:** AI agents lack runtime awareness of physical hardware bridges (Secure Enclave, WebAuthn timeouts, streaming chunk delays) and model every async call as a uniform instant promise.
- **User Impact:** Triggers anxious double-submissions (causing race conditions or duplicate charges) and traps users in dead-ends when camera, biometric, or LLM latency stalls.
- **Pro Fix:** Stream LLM text token-by-token; for multi-step >1s pipelines show discrete stage labels ("Analyzing input" -> "Generating" -> "Verifying") instead of fake percentages stuck at 99%. Lock triggers immediately to block duplicate secure-enclave requests, keep native OS biometric sheets unobstructed, and surface a fallback ("Use passcode") within 1.5-2s if hardware stalls.
- **Detection Heuristic:** Audit LLM streaming, upload, payment, and WebAuthn/biometric triggers for: missing button disable/re-entry lock, absent stage status updates on >1.5s operations, and missing fallback CTA on biometric/hardware timeout or rejection.

### `dead-instant-state-swap` — Dead Instant State Swaps Without Confirmation Feedback
- **Platforms:** `desktop, mobile`
- **Symptom:** Clicking "Save", switching filters, or deleting a row snaps the DOM to a new state in 0ms with zero visual transition, saving indicator, or confirmation—making it impossible to tell if the action actually happened or merely reset.
- **Why AI Does It:** React/state-driven code generated by AI mutates state arrays synchronously in-memory during prototyping, omitting transitional animation and async confirmation micro-feedback.
- **User Impact:** Leaves users uncertain whether changes registered or silently dropped, eroding perceived reliability and causing repeated clicks.
- **Pro Fix:** Pair every user-triggered state mutation with a crisp 100-200ms visual acknowledgement (subtle opacity/transform transition, inline "Saved" badge decaying after 2s, or row highlight) and maintain transient `pending` styling until server confirmation returns.
- **Detection Heuristic:** Inspect state transitions on tabs, filter chips, inline edits, delete/archive actions, and form saves for absence of transitional CSS states (`transition`), disabled/saving states, or confirmation feedback (toast/badge/row highlight).

### `helpless-empty-and-zero-result-states` — Helpless Empty and Zero-Result States
- **Platforms:** `desktop, mobile`
- **Symptom:** New accounts, cleared queues, and zero-match search queries render an empty white box, a lifeless "Nothing here" string, or an AI chat box simply reading "Ask me anything" with zero starter guidance.
- **Why AI Does It:** AI generators focus 100% on populated happy-path mock arrays and tack on `data.length === 0 && <p>No items</p>` as a one-line afterthought.
- **User Impact:** Causes "blank-page paralysis" on first-run onboarding and forces users to manually undo multiple filters because zero-result states offer no reset path.
- **Pro Fix:** Design every empty state with three elements: (1) brief cause ("No invoices match 'Q4'"), (2) value preview or starter suggestions (e.g., 3 clickable example prompts in AI apps), and (3) a single primary recovery CTA ("Clear filters" or "Create first project").
- **Detection Heuristic:** Render every list, table, search, and dashboard view with `items = []` and `searchQuery = "nonexistent"`; flag views showing blank whitespace, bare `"No data"` text, or prompt-less AI inputs without a recovery CTA.

### `missing-error-offline-permission-states` — Missing Offline, Permission-Denied, and Error Recovery States
- **Platforms:** `android, desktop, ios, mobile`
- **Symptom:** Dropping network connectivity, hitting a 403 permission boundary, or encountering a 500 timeout causes infinite spinners, blank crash boundaries, silent button no-ops, or dead-end "Error" alerts that wipe unsaved form input.
- **Why AI Does It:** Prompt-to-UI workflows execute against local in-memory mocks or privileged dev credentials, never exercising network drops, token expiry, or RBAC denials.
- **User Impact:** Destroys unsaved user work during transient network drops and leaves non-admin users gaslighting themselves over silently failing controls.
- **Pro Fix:** Add non-blocking offline status banners ("Offline — changes queued locally") backed by local draft persistence; proactively disable or lock unauthorized actions with clear role tooltips and render a guided 403 view with a "Back to Dashboard" CTA; include `Retry` + draft preservation on all API error boundaries.
- **Detection Heuristic:** Run automated Playwright tests mocking `navigator.onLine = false` / `offline`, HTTP `403` / `500` responses, and restricted role tokens; flag unhandled white screens, silent no-ops, or error banners lacking a `Retry` or navigation escape action.

## 4. AI Color Slop & Contrast Failures (5 flaws)

### `ai-purple-gradient-slop` — AI Purple-Indigo-Cyan Gradient Slop
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Hero headlines (`bg-clip-text text-transparent`), primary CTA buttons, feature borders, and SaaS badges all sport the same diagonal indigo-purple-cyan gradient (`from-indigo-500 via-purple-500 to-cyan-500`).
- **Why AI Does It:** Gradient-heavy 2021-2024 SaaS landing pages and Tailwind showcase templates dominate LLM pretraining weights for 'modern/sleek UI', causing statistical collapse onto purple/indigo-cyan ramps.
- **User Impact:** Instant brand dilution and credibility erosion: users immediately recognize the product as an uncustomized AI prototype, lowering perceived trust and professionalism.
- **Pro Fix:** Establish a domain-grounded 60-30-10 color hierarchy: 1 neutral surface scale, 1 high-contrast text scale, and 1 restrained primary accent color (<= 10% of viewport area); replace multi-stop neon text/button gradients with solid high-contrast fills.
- **Detection Heuristic:** CSS/class linter scanning for linear/radial gradients combining purple/violet/indigo (`#6366f1`, `#8b5cf6`, `#a855f7`) with blue/cyan (`#3b82f6`, `#06b6d4`) on text (`bg-clip-text`), hero sections, or primary CTAs when no brand palette specifies them.

### `dark-mode-glowing-orbs` — Dark-Mode Blurred Glowing Orbs
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Dark-mode pages feature massive absolute-positioned `blur-3xl` purple, blue, or emerald circles glowing behind cards, navbars, and hero headlines to simulate atmosphere.
- **Why AI Does It:** When prompted for 'sleek dark mode', agents imitate dark developer-marketing hero shots that rely on blurred radial CSS spotlights as cheap visual filler.
- **User Impact:** Reduces local text contrast unpredictably over the glow radius, introduces visual glare for astigmatic/light-sensitive users, and triggers expensive full-layer GPU blur repaints on mobile WebKit/Android.
- **Pro Fix:** Remove blurred ambient orbs behind functional workspaces; establish dark-mode depth using disciplined tonal surface elevation (e.g., `#09090b` canvas -> `#111114` card -> `#18181b` elevated popover) with crisp 1px structural borders (`rgba(255,255,255,0.08)`).
- **Detection Heuristic:** DOM/CSS audit flagging decorative `aria-hidden` or `pointer-events-none` elements using `position: absolute`, large `border-radius: 9999px`, `filter: blur(>= 40px)`, and purple/cyan/emerald background opacities behind content containers.

### `low-contrast-muted-grays` — Low-Contrast Muted Gray Text Slop
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Descriptions, table captions, timestamps, and dark-mode form placeholders are rendered in `text-slate-400` on white or `text-zinc-500`/`text-slate-500` on `bg-slate-900`, barely visible against the canvas.
- **Why AI Does It:** LLMs overuse Tailwind's `text-muted-foreground` / `text-slate-400` / `text-zinc-500` tokens interchangeably across light and dark backgrounds to manufacture 'visual subtlety' without computing luminance contrast ratios.
- **User Impact:** Fails WCAG AA/AAA accessibility, forces eye strain under ambient glare or dim mobile brightness, and renders secondary operational data unreadable.
- **Pro Fix:** Enforce WCAG AA minimum 4.5:1 contrast for all readable body/label/metadata text (and >= 3:1 for borders/icons); in dark mode (`#09090b` to `#18181b`), keep primary text at `#f4f4f5` (`zinc-100`) and secondary/muted metadata at `#a1a1aa` (`zinc-400`) or lighter—never `zinc-500`/`slate-500` for body copy.
- **Detection Heuristic:** Automated WCAG contrast audit (e.g., axe-core) checking all rendered text nodes (`font-size < 18px` normal or `< 14px` bold) against computed background luminance; flag any pair below 4.5:1 (or 3:1 for large text/UI controls).

### `excessive-glassmorphism-legibility` — Excessive Glassmorphism Over Busy Surfaces
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Cards, sidebars, and modals use `bg-white/5` or `bg-slate-900/40` with `backdrop-blur-md` and `border-white/10` layered over busy gradients, images, or scrolling content underneath.
- **Why AI Does It:** 'Glassmorphism' is heavily tagged in LLM design-prompt completions for 'modern UI', so agents apply `backdrop-blur` globally to card primitives instead of scoping it to overlays.
- **User Impact:** Text legibility fluctuates wildly as underlying elements scroll beneath the glass surface, and stacked `backdrop-filter` layers degrade scroll frame rates on Safari/WebKit and mid-range mobile GPUs.
- **Pro Fix:** Reserve translucent `backdrop-blur` strictly for ephemeral overlays (command palettes, sticky navbars, toasts with >= 0.80 surface opacity); enforce solid, deterministic opaque backgrounds on all tables, forms, and primary reading cards.
- **Detection Heuristic:** CSS audit flagging `backdrop-filter: blur(...)` combined with low-alpha backgrounds (`alpha < 0.7`) on data containers, forms, tables, or scrollable cards.

### `semantic-color-misuse` — Decorative Semantic Color Misuse
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Neutral category tags, feature highlights, and arbitrary chart series are colored emerald green, amber, and rose red purely for visual variety, while actual warning/error banners blend into the same palette.
- **Why AI Does It:** Agents cycle through Tailwind's default semantic palette (`emerald`, `amber`, `rose`, `blue`) to color-code arbitrary lists and cards when asked to make a UI look 'rich' or 'colorful'.
- **User Impact:** Erodes alarm salience (alert fatigue), confuses users into thinking neutral categories indicate health or danger, and fails WCAG 1.4.1 (Use of Color) for color-blind users.
- **Pro Fix:** Lock red (`error/destructive`), amber (`warning`), and green (`success`) strictly to system states and threshold breaches; use neutral grays or a single categorical palette for non-status tags, and never rely on color alone (always pair with label text or distinct icon shapes for color-vision deficiency).
- **Detection Heuristic:** Color-token and DOM audit verifying red/amber/emerald hues are absent from non-status marketing tags, neutral charts, and decorative borders, and ensuring status indicators pair color with text or distinct iconography.

## 5. Robotic / Template-Looking Layouts & Visual Clichés (7 flaws)

### `cookie-cutter-kpi-dashboard-skeleton` — Cookie-Cutter 4-KPI + 2-Chart + Table Dashboard
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Every generated operational screen—whether a clinic portal, CI runner, or inventory app—opens with 4 identical KPI cards (title, bold number, green `+12%` badge), 2 symmetrical placeholder charts below them, and a generic table at the bottom.
- **Why AI Does It:** This exact 4-KPI + 2-chart + 1-table blueprint is the single most common React/Tailwind admin dashboard template in public GitHub repos and UI benchmarks.
- **User Impact:** Pushes actionable work below the fold on laptops and mobile screens, forces repetitive scrolling past vanity numbers, and fails to support real decision-making workflows.
- **Pro Fix:** Anchor the primary viewport to the user's highest-frequency action or triage queue first; vary information density intentionally (e.g., compact inline summary strip `<= 64px` tall instead of 4 bloated KPI cards, paired directly with an actionable queue or split master-detail workspace).
- **Detection Heuristic:** Layout structure audit detecting top-level dashboard templates composed of a 4-column uniform KPI card row immediately above 2 equal-width charts and 1 full-width table regardless of route domain or user workflow.

### `fake-hardcoded-sparklines` — Fake Hardcoded SVG Sparklines & Trend Pills
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** KPI cards display an inline SVG upward-sloping wave with a gradient fill and a pulsing endpoint dot (`M0 28 L 20 22 ...`) paired with a static `+14.2%` pill that never changes when filters or dates change.
- **Why AI Does It:** Agents avoid wiring real time-series transformations or chart libraries for small KPI cards and instead hallucinate a visually pleasing upward SVG `<path>` to match 'analytics dashboard' aesthetics.
- **User Impact:** Actively misleads users with fabricated upward trends, destroys trust in analytics accuracy as soon as a user spots identical curves across metrics, and wastes card height.
- **Pro Fix:** Bind every chart and sparkline strictly to real time-series arrays via a charting/scale helper with explicit axes/timeframes and tooltips, or omit the sparkline completely when historical series data does not exist (displaying only the true scalar value and comparison window).
- **Detection Heuristic:** AST/SVG audit flagging inline `<svg>` sparkline `<path d="...">` strings with hardcoded static coordinate literals inside KPI cards, or trend badges (`+12.4%`) not derived from actual dataset deltas.

### `card-inside-card-nesting` — Recursive Card-Inside-Card Nesting
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Outer `rounded-2xl` section cards contain inner `rounded-xl` feature/KPI cards, which themselves contain `rounded-lg` tinted wells for icons, metrics, or buttons—creating 3-4 concentric bordered rectangles.
- **Why AI Does It:** When composing modular React components, agents give every component its own self-contained card wrapper (`bg-white border rounded-xl p-4 shadow-sm`), resulting in accidental recursive boxing when composed together.
- **User Impact:** Wastes 20-35% of horizontal/vertical viewport real estate on cumulative padding and borders, fragments visual grouping, and forces awkward multi-column wrapping on smaller screens.
- **Pro Fix:** Restrict bordered/elevated cards to a maximum nesting depth of 1; separate internal sections inside a card using whitespace (`16-24px` gaps), subtle 1px hairline dividers (`border-t`), or typographic scale rather than nested boxes.
- **Detection Heuristic:** DOM nesting audit flagging `.card` or bordered rounded containers (`border` + `border-radius >= 8px` + distinct background) nested >= 2 levels deep inside another card container.

### `uniform-radii-shadows-hover-bounce` — Uniform Radii, Shadows & Gratuitous Hover-Scale Bounce
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Every button, card, input, and badge shares `rounded-2xl` and `shadow-md`, while static non-interactive feature cards and stat panels scale up (`hover:scale-105 hover:shadow-2xl transition-all duration-300`) on mouseover.
- **Why AI Does It:** Prompts asking for 'polished, interactive UI' trigger agents to sprinkle `transition-all duration-300 hover:scale-105` across every card template and copy one radius class across all primitives.
- **User Impact:** False affordance confusion—users click static cards expecting navigation because they bounce on hover—while uniform shadows flatten visual hierarchy between page surfaces and floating modals.
- **Pro Fix:** Define a stepped radius scale (e.g., `4-6px` for inputs/badges, `8-10px` for cards, `12-16px` for outer dialogs; inner radius = outer radius - padding), separate elevation tiers (flat bordered cards vs shadowed floating popovers), and restrict hover elevation/motion strictly to clickable elements using `transform`/`opacity` (`150-200ms cubic-bezier(0.2, 0, 0, 1)`), never `scale-105` on static info cards.
- **Detection Heuristic:** CSS audit checking for identical `border-radius` and `box-shadow` tokens across distinct elevation tiers (cards, inputs, buttons, modals), or `hover:scale-*` / `transition-all` applied to non-clickable container cards.

### `lucide-icon-tinted-box-spam` — Lucide-Icon-in-Tinted-Box Stampede
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Every single feature card, KPI block, and settings section starts with a 24px thin-stroke Lucide icon centered inside a tinted rounded square (`bg-indigo-50 text-indigo-600 rounded-xl p-2.5`) above a bold heading.
- **Why AI Does It:** Lucide is shadcn/ui's default icon library and the 'icon-in-tinted-box' pattern is the canonical SaaS feature-card snippet in LLM training corpora.
- **User Impact:** Visual monotony slows scanning because every block shares the exact same silhouette, stripping distinctive visual cues from different sections.
- **Pro Fix:** Eliminate decorative icon tiles on standard headers and metric cards; reserve icons for genuine scannable anchors (navigation, status, action buttons) rendered cleanly inline (`16-20px`) without artificial tinted square wrappers, and vary card structure by content type.
- **Detection Heuristic:** DOM audit counting identical `20-24px` SVG stroke icons wrapped in tinted rounded-square `div` containers (`w-10 h-10 rounded-lg bg-*/10`) repeated across >= 3 sibling cards or sections.

### `inter-font-monotony-and-emoji-pollution` — Inter Font Monotony & Decorative Emoji Pollution
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Every heading, paragraph, and table uses uniform Inter with default tracking, while navigation tabs, empty states, section titles, and buttons are peppered with `🚀`, `✨`, `🔒`, and `📊` emojis.
- **Why AI Does It:** Inter is the default font in Next.js/Tailwind templates, and LLMs inject Unicode emojis directly into JSX strings because they require zero imports or asset files.
- **User Impact:** Makes enterprise or technical software look amateurish and toy-like, creates inconsistent cross-OS glyph rendering (Windows vs macOS/iOS emoji styles), and introduces screen-reader verbosity when emojis aren't hidden from assistive tech.
- **Pro Fix:** Pair intentional typography suited to the domain (e.g., an editorial serif or geometric display face for headings, crisp humanist sans for body, and true monospace for IDs/code/logs) with deliberate tracking/weight contrast, and replace all decorative UI emojis with a single consistent vector icon set.
- **Detection Heuristic:** Font-stack audit flagging `Inter` / `Geist` as the sole font family across display, body, and numeric/code layers, paired with regex scanning UI text/JSX for Unicode emoji characters (`\p{Emoji_Presentation}`) inside headings, nav links, and buttons.

### `symmetric-bento-grid-spam` — Forced Symmetric Bento Grid Spam
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Unrelated settings, summaries, and actions are forced into an Apple-style bento grid or rigid 3x2 uniform card matrix where sparse items have vast empty bottom space or padded filler copy to match neighbor heights.
- **Why AI Does It:** Agents default to `grid grid-cols-1 md:grid-cols-3 gap-6` or bento grids because symmetrical boxes reliably look 'balanced' in a desktop screenshot regardless of semantic fit.
- **User Impact:** Artificially inflates page height, scatters related controls across arbitrary grid cells, and makes layout responsiveness brittle across tablet/mobile breakpoints.
- **Pro Fix:** Let information hierarchy and natural content density dictate layout: use asymmetric 12-column proportions (e.g., 8/4 primary-workspace + context rail) or clean bordered list rows for homogeneous items, reserving multi-box grids strictly for genuinely comparable peer items.
- **Detection Heuristic:** CSS Grid audit flagging multi-column `grid-cols-3` or bento layouts where unrelated content blocks are stretched with `col-span-2`/`row-span-2` or padded with placeholder copy solely to fill rectangular grid voids.

## 6. Motion Mistakes & Cross-Platform (WebKit / iOS / Android) Blindness (6 flaws)

### `sluggish-bouncy-distracting-motion` — Sluggish, Over-Bouncy, and Distracting Motion
- **Platforms:** `desktop, mobile`
- **Symptom:** Dropdowns, modals, and cards take 600-1000ms to animate in with cartoonish multi-bounce spring physics, block taps until settled, or pulse/float infinitely in the user's peripheral vision.
- **Why AI Does It:** AI agents reach for dramatic Framer Motion springs (`bounce: 0.6`, `duration: 0.8`) and infinite keyframes because exaggerated motion looks eye-catching in isolated single-shot previews.
- **User Impact:** Creates severe motion fatigue on repeated daily workflows, slows expert task throughput, and draws peripheral attention away from primary content.
- **Pro Fix:** Enforce strict timing tokens: 50-150ms for micro-interactions (toggles, hovers), 150-300ms `ease-out` for entrances, 150-250ms `ease-in` for exits, and <=400ms for full-view transitions. Use critically damped springs (at most 1 subtle settle, zero trampoline oscillation), never block tap input during transitions, and ban infinite decorative loops.
- **Detection Heuristic:** Inspect CSS/Framer Motion configs for `duration > 350ms` on micro-interactions/menus, spring configs with low damping (causing >1 visible overshoot bounce), `pointer-events` blocked during entrance delays, or infinite `animation: ... infinite` on non-loader decorative elements.

### `ignored-reduced-motion` — Ignoring prefers-reduced-motion Accessibility Preferences
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Scroll-linked parallax, zooming hero cards, and sliding drawers animate aggressively even when the OS accessibility setting "Reduce Motion" is enabled.
- **Why AI Does It:** Motion code generated from snippet libraries focuses on visual flair and omits accessibility media queries unless explicitly instructed.
- **User Impact:** Can trigger nausea, vertigo, migraines, and disorientation in users with vestibular disorders and causes automatic WCAG accessibility compliance failures.
- **Pro Fix:** Include a global `@media (prefers-reduced-motion: reduce)` rule (and `useReducedMotion()` hook in JS animation libraries) that strips spatial translations, scaling, and parallax, replacing them with instant transitions (`<= 0.01ms`) or gentle opacity crossfades.
- **Detection Heuristic:** Check stylesheets for `@media (prefers-reduced-motion: reduce)` rules; fail audit if parallax, scale, slide, or keyframe animations exist without an active reduced-motion override reducing transforms to instant opacity fades or `0.01ms`.

### `layout-thrashing-property-animation` — Animating Layout-Thrashing Properties Instead of Transform/Opacity
- **Platforms:** `android, desktop, ios, mobile, webkit`
- **Symptom:** Accordions, sidebars, and hover cards animate `height`, `width`, `top`/`left`, `margin`, or `box-shadow` directly, causing visible 15-30fps stutter during scroll and interaction on mobile devices.
- **Why AI Does It:** Animating `width`, `height`, or `top` is conceptually literal and matches CSS beginner tutorials, whereas compositor-only transforms require extra spatial setup.
- **User Impact:** Stalls the browser main thread on every animation frame, draining battery and freezing touch/scroll responsiveness on mid- and low-tier Android phones.
- **Pro Fix:** Animate exclusively GPU compositor properties (`transform: translate/scale/rotate` and `opacity`). For expanding accordions or drawers, animate `transform` / `clip-path` or pseudo-element opacity rather than `height`, `margin`, or `box-shadow` directly.
- **Detection Heuristic:** Grep `@keyframes` and CSS `transition` rules for layout/paint-triggering properties (`width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `box-shadow`, `filter`) instead of compositor-only `transform` and `opacity`.

### `webkit-viewport-and-backdrop-jank` — WebKit 100vh Viewport Clipping and Backdrop-Filter Jank
- **Platforms:** `ios, mobile, webkit`
- **Symptom:** On iOS Safari, `100vh` drawers/modals clip bottom actions behind the collapsible URL bar, or `100dvh` combined with `backdrop-filter: blur()` flickers and stutters violently on every scroll frame.
- **Why AI Does It:** Agents test mentally against desktop Chrome viewports using Tailwind `h-screen` (`100vh`) and `backdrop-blur-md` utilities without accounting for WebKit dynamic toolbars or backdrop-sampling repaint costs.
- **User Impact:** Hides primary mobile CTAs off-screen below the browser chrome and makes scrolling glassmorphic headers/modals noticeably choppy or flashing on iOS WebKit.
- **Pro Fix:** Use `min-height: 100svh` (or `min-height: 100dvh` only when dynamic resizing won't trigger expensive blur repaints) instead of `height: 100vh`. Pair `backdrop-filter` + `-webkit-backdrop-filter` with `transform: translateZ(0)` / `will-change: transform` layer isolation and a solid-alpha fallback via `@supports` if scroll jank persists.
- **Detection Heuristic:** Scan CSS/Tailwind classes for `h-screen` / `100vh` on full-height shells, `backdrop-blur` without `-webkit-backdrop-filter` or layer promotion (`translateZ(0)`), and `100dvh` paired directly with heavy `backdrop-filter` containers.

### `ios-safe-area-clipping` — iOS Safe-Area Clipping on Fixed Headers and Bottom Bars
- **Platforms:** `ios, mobile, webkit`
- **Symptom:** Full-bleed mobile web apps and PWAs render fixed top navigation icons underneath the iPhone status bar/Dynamic Island or trap bottom sticky checkout/save bars directly under the home indicator swipe pill.
- **Why AI Does It:** AI-generated responsive CSS targets rectangular 375x812 desktop dev-tools viewports that lack simulated hardware notches, rounded screen corners, and OS home-indicator overlays.
- **User Impact:** Renders edge buttons partially obscured or untappable because OS gesture regions intercept touches meant for bottom/top controls.
- **Pro Fix:** Whenever using full-bleed layouts or `viewport-fit=cover`, pad fixed headers with `padding-top: env(safe-area-inset-top)` and bottom bars/drawers with `padding-bottom: max(16px, env(safe-area-inset-bottom))` (using padding, not margin, so backgrounds extend cleanly underneath without clipping controls).
- **Detection Heuristic:** Check `<meta name="viewport">` for `viewport-fit=cover` and verify fixed/sticky top/bottom bars (`position: fixed`, bottom sheets, FABs) apply `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` padding rather than margin.

### `mobile-micro-targets-and-squished-tables` — Squished Desktop Tables and Sub-44px Mobile Touch Targets
- **Platforms:** `android, ios, mobile`
- **Symptom:** Multi-column desktop tables shrink onto 375px phone screens into unreadable microscopic text or unanchored horizontal scroll traps, while clustered icon buttons (edit/delete/close/checkbox) measure 20-28px with 4px gaps.
- **Why AI Does It:** AI layouts treat mobile responsiveness as shrinking desktop flex/grid containers rather than redesigning table density and expanding touch hit-boxes for finger ergonomics.
- **User Impact:** Triggers constant fat-finger mis-taps (e.g., hitting Delete instead of Edit), horizontal scroll disorientation, and WCAG 2.2 Target Size (2.5.8) failures.
- **Pro Fix:** Enforce minimum `44×44pt` (iOS) / `48×48dp` (Material) hit boxes on all interactive elements (padding transparent hit area around small 20-24px icons, never clustering inline row actions). Convert mobile tables to vertical `data-label` stacked cards or 2-field summary rows with tap-to-expand disclosure; if horizontal scroll is mandatory (financial matrices), pin the primary column via `position: sticky; left: 0;`.
- **Detection Heuristic:** Run mobile viewport (375px width) DOM audit checking: (1) any `<table>` causing `scrollWidth > clientWidth` on the viewport without a sticky anchor column or card-stack fallback, and (2) any interactive `<button>`/`<a>`/`[role=button]` with bounding box `< 44x44px` on touch breakpoints.
