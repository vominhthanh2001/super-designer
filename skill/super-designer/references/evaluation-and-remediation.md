# Phase 5: Product Evaluation, Rule-Violation Audit, FPS/Effects Telemetry & Remediation Loop

Every UI deliverable built with Super-Designer MUST complete this closed-loop phase before sign-off. Passing `npm run build` is **never** proof of design, architectural, or rendering quality.

```text
[Build UI] ──► [1. Static Audit (audit_ui.py)] ──► [2. Live Browser, FPS & Effects Telemetry]
                     │                                            │
                     ▼                                            ▼
          [3. Score Product (10 Dimensions / 100) + Violation Ledger]
                                       │
              Any ERROR / FPS < 55 / Score < 85 / Broken Flow / Slop?
               ├── YES ──► [4. Remediate Root Causes] ──► (Loop back to 1)
               └── NO  ──► [5. Sign Off with Measured Evidence]
```

## Step 1: Static Code & Component Reusability Audit

Run the bundled static auditor across the entire UI project (`index.html`, `src/`, CSS):

```bash
python "<skill-dir>/scripts/audit_ui.py" <ui-project-dir>
```

Verify BOTH automated rules (`0 ERROR`, resolve/justify `WARN`) AND manual engineering checks:
- **Brand Identity & Style-Unified Motion ([brand-logo-and-style-motion.md](./brand-logo-and-style-motion.md)):**
  - Does the project ship a bespoke style-matched inline SVG `<BrandLogo />` (`src/components/ui/BrandLogo.tsx`) AND synced SVG favicon in `index.html` (never a stock Lucide icon or default Vite icon)?
  - Does ONE coherent Style Motion Archetype (`--motion-style` / `--ease-style`) govern interactive controls (tabs, comboboxes, collapsibles, modals/sheets) AND is entrance motion **properly scoped by Zone Purpose** (expressive directional/curtain reveals strictly in Showcase / Brand Presentation zones; Core Functional / Task / Reading zones quiet & immediate with smooth page transitions, loading/offline/error states, and user-triggered disclosures—ZERO gratuitous `from-left`/`from-right` slides or `RevealItem` waterfalls on working screens)?
- **Reusable Component Architecture ([reusable-components.md](./reusable-components.md)):** Are repeated UI primitives extracted into `src/components/ui/` with:
  - Custom animated **`Combobox`** (zero raw styled `<select>` that snaps or breaks inside IDE webviews like VS Code / Antigravity)?
  - Smooth **`PageTransition`** on route/tab switches, **`Collapsible`** animations on accordions/groups/trees, and mounted exit transitions on overlays/menus (zero 0ms instant pop-in/pop-out)?
  - **Detail Surface Diversity** matching the product domain (`modal-center`, `bottom-sheet`/dock, inline `Collapsible`, `popover`, or `drawer-right`—never blindly cloning a right drawer onto every app)?
  - One-click **`CopyableValue`** on important data fields (IDs, phones, emails, codes, prices, SKUs, tokens) with `Copy→Check` confirmation & webview-safe fallback?
  - Full **`DataTable` Toolkit** built into the table component (multi-select + `Shift+Click`, Copy Cell / Copy Row / Copy Column / Copy All TSV+JSON, Export CSV/JSON, Import CSV/JSON/Excel-paste with validation preview)?
- **Dynamic Data Integrity:** Zero hardcoded fake KPI counts, zero static SVG sparklines, zero dead pagination/filter controls.
- **State & Hardware Resilience:** Optimistic mutations have rollback/Undo; forms validate edge cases (e.g., `checkOut > checkIn`); biometric/async flows lock duplicate triggers and expose fallback within `1.5–2s`.

## Step 2: Dual-Engine Live Benchmark — Google Chrome + Microsoft Edge (`1440×900` & `375×812`)

**Why benchmark BOTH Chrome AND Microsoft Edge?**
On Windows, Microsoft Edge pairs Blink with **Windows DirectComposition + Impulse Smooth Scrolling + GPU texture atlas policies** that are noticeably stricter than stock Chrome. Pages that hold 60 FPS in Chrome frequently drop to 35–48 FPS or spike `> 50ms` frames in Edge due to:
1. **`backdrop-filter: blur()` over active scrolling containers or `<canvas>` layers** (forces per-frame DirectComposition GPU readback),
2. **Large high-DPR `<canvas>` backing stores repainted on scroll/mouse move** (`width * height > 2.2M px` without offscreen static-layer caching),
3. **JS inertial smooth scroll (`useSmoothScroll`) fighting Edge's native Impulse Smooth Scroll** when rAF loops fail to stop cleanly or call smooth scroll without `behavior: 'instant'`,
4. **Excessive `will-change` layer promotion (`> 4` layers)** or unpaused idle animations.

Run the bundled dual-engine benchmark script directly against any live URL (optionally combining `audit_ui.py`):

```bash
python "<skill-dir>/scripts/benchmark_ui.py" --url http://127.0.0.1:PORT/ --project-dir <ui-project-dir> --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4
```

*(Pass `--cpu-throttle 4` on fast desktop GPUs to expose mid-range Windows laptop & Edge DirectComposition jank; omit or pass `1` for raw host hardware numbers.)*

Every verification report MUST include all 4 diagnostic parts:
- **Đạt (Passed gates)** vs **Chưa đạt (Failed/Warning gates)** on BOTH Chrome & Edge (`1440×900` & `375×812`),
- **Lỗi gì:** Exact measured numbers (`avgFps`, `p95FrameMs`, `maxFrameMs`, `longOver50ms`, Edge-vs-Chrome FPS delta, overflow px, overlap count, clipped diacritics, small touch targets),
- **Nguyên nhân:** Root technical cause (e.g., Edge DirectComposition blur readback, oversized canvas DPR, missing `flex-wrap`, tight badge line-height),
- **Cách khắc phục:** Concrete code fix to apply and re-verify.

Open the live running app and verify ALL four suites (automated by `benchmark_ui.py` + interactive manual/browser spot checks):

### 2A. Visual Hierarchy, Layout, Tables & 5-State Functional Check
- Primary workspace/queue sits above the fold; palette adheres to 60–30–10 with zero AI gradients, zero glowing orbs, max 1 semantic status pill per table row.
- Default visible table columns `≤ 7`; numeric/time cells use `tabular-nums` + right-align; sticky `<thead>` + sticky left ID column remain opaque on scroll; Column Picker works in ALL table view modes (including Grouped) without column misalignment and closes on `Esc` / outside click.
- Exercise all 5 states (`Populated`, `Loading` skeleton matching real geometry, `Empty/Zero-Result` with reset CTA, `Error/Offline` with draft retention + Retry, `Role-Locked`) plus live biometric success + failure fallback flows.
- Mobile (`375×812`): zero horizontal page overflow (`scrollWidth <= innerWidth`), all interactive controls `≥ 44×44px`, all mobile `<input>`/`<select>`/`<textarea>` computed `fontSize >= 16px` (prevents iOS Safari auto-zoom), Vietnamese diacritics never vertically clipped, zero console/network errors.

### 2B. Runtime Animation FPS, Frame-Time & Idle-Leak Probe (Mandatory)
Do NOT eyeball smoothness—measure actual frame timing via DevTools / `requestAnimationFrame` while actively interacting (scrolling tables, opening/closing drawer, switching view modes, running active biometric scan):

```js
// Run in browser during active scroll + drawer toggle + biometric scan (~2.5s window)
async function measureFpsAndEffects(durationMs = 2500) {
  const frames = [];
  let last = performance.now();
  const start = last;
  await new Promise((resolve) => {
    function tick(now) {
      frames.push(now - last);
      last = now;
      if (now - start < durationMs) requestAnimationFrame(tick);
      else resolve();
    }
    requestAnimationFrame(tick);
  });
  const sorted = [...frames].sort((a, b) => a - b);
  const avgMs = frames.reduce((a, b) => a + b, 0) / frames.length;
  const p95Ms = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const maxMs = sorted[sorted.length - 1] || 0;
  const droppedOver20ms = frames.filter((d) => d > 20).length;
  const longOver50ms = frames.filter((d) => d > 50).length;

  // Audit active blur layers, will-change layers, mix-blend-mode, shadow/filter traps, idle animations
  const els = Array.from(document.querySelectorAll('*'));
  let visibleBlurs = 0, heavyBlurs = 0, scrollingBlurs = 0, willChangeCount = 0, blendCount = 0, fixedBgCount = 0, dropShadowFilterCount = 0;
  for (const el of els) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
    const bf = s.backdropFilter || s.webkitBackdropFilter || 'none';
    const f = s.filter || 'none';
    if (bf !== 'none' && bf !== '') {
      visibleBlurs++;
      const px = parseFloat((bf.match(/blur\(([0-9.]+)px\)/) || [])[1] || '0');
      if (px > 12) heavyBlurs++;
      if (/auto|scroll/.test(s.overflowY + ' ' + s.overflowX) || el.tagName === 'TR' || el.tagName === 'THEAD') scrollingBlurs++;
    }
    if (/blur\(([0-9.]+)px\)/.test(f)) {
      const px = parseFloat((f.match(/blur\(([0-9.]+)px\)/) || [])[1] || '0');
      if (px >= 20) heavyBlurs++;
    }
    if (/drop-shadow/.test(f)) dropShadowFilterCount++;
    if (s.willChange && s.willChange !== 'auto') willChangeCount++;
    if (s.mixBlendMode && s.mixBlendMode !== 'normal') blendCount++;
    if (s.backgroundAttachment === 'fixed') fixedBgCount++;
  }
  const activeAnims = document.getAnimations ? document.getAnimations().filter(a => a.playState === 'running') : [];
  const infiniteAnims = activeAnims.filter(a => a.effect?.getComputedTiming?.().iterations === Infinity);

  return {
    avgFps: Number((1000 / avgMs).toFixed(1)),
    p95FrameMs: Number(p95Ms.toFixed(1)),
    maxFrameMs: Number(maxMs.toFixed(1)),
    droppedOver20ms,
    longOver50ms,
    visibleBlurs,
    heavyBlurs,
    scrollingBlurs,
    willChangeCount,
    blendCount,
    fixedBgCount,
    dropShadowFilterCount,
    runningAnimations: activeAnims.length,
    infiniteAnimations: infiniteAnims.length,
  };
}
```

### 2C. Mandatory Diacritic Pixel-Clearance, Toolbar Alignment & Component Overlap Probes

In addition to `measureFpsAndEffects()`, run ALL THREE deterministic DOM/pixel probes at BOTH Desktop (`1440×900`) and Mobile (`375×812`) to catch:
1. Clipped Vietnamese/multilingual diacritics (e.g., `"Ổn định"`, `"Hệ thống"`),
2. Uneven sibling toolbar controls (e.g., a shorter Combobox next to a taller SegmentedTabs bar),
3. **Unintended component overlaps, clipped popovers, or z-index collisions** (floating bars covering pagination/buttons, HUDs colliding with minimaps, workflow nodes overlapping each other, or sticky headers blocking clicks).

```js
// 1. Glyph / Diacritic Pixel-Clearance Probe (buttons, badges, pills, tabs, chips)
function verifyGlyphPixelClearance() {
  const ctx = document.createElement('canvas').getContext('2d');
  const violations = [];
  const targets = document.querySelectorAll('button, [role="tab"], [class*="rounded-full"], [data-badge]');
  for (const el of targets) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || el.offsetWidth === 0 || el.offsetHeight === 0) continue;
    const text = (el.innerText || '').trim();
    if (!text || text.length > 48) continue;
    const box = el.getBoundingClientRect();
    ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = ctx.measureText(text);
    const inkHeight = (m.actualBoundingBoxAscent || 0) + (m.actualBoundingBoxDescent || 0);
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    const topGap = r.top - box.top;
    const bottomGap = box.bottom - r.bottom;
    const hasTallDiacritic = /[À-ỹỔỖỘỚỜỞỠỢẮẰẲẴẶẤẦẨẪẬẾỀỂỄỆỨỪỬỮỰ]/i.test(text);
    const minNeededHeight = inkHeight + (hasTallDiacritic ? 6 : 4);
    if (box.height + 0.5 < minNeededHeight || topGap < 1.5 || bottomGap < 1.5) {
      violations.push({
        text: text.slice(0, 32),
        boxHeight: Number(box.height.toFixed(1)),
        inkHeight: Number(inkHeight.toFixed(1)),
        topGap: Number(topGap.toFixed(1)),
        bottomGap: Number(bottomGap.toFixed(1)),
      });
    }
  }
  return { count: violations.length, sample: violations.slice(0, 10) };
}

// 2. Same-Row Sibling Control Height & Alignment Parity Probe
function verifyRowAlignment() {
  const violations = [];
  const containers = document.querySelectorAll('header, nav, [role="toolbar"], div, section');
  for (const c of containers) {
    const cs = getComputedStyle(c);
    if (cs.display !== 'flex' && cs.display !== 'inline-flex') continue;
    if (cs.flexDirection.startsWith('column')) continue;
    const kids = Array.from(c.children).filter((k) => {
      const r = k.getBoundingClientRect();
      return r.width > 24 && r.height > 20 && (k.matches('button, input, [role="combobox"], [role="tablist"]') || k.querySelector('button, input, [role="combobox"], [role="tablist"]'));
    });
    if (kids.length < 2) continue;
    for (let i = 0; i < kids.length - 1; i++) {
      const a = kids[i].getBoundingClientRect();
      const b = kids[i + 1].getBoundingClientRect();
      const sameRow = Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)) < 24 && Math.abs(a.left - b.left) > 10;
      if (!sameRow) continue;
      const heightDiff = Math.abs(a.height - b.height);
      const centerDiff = Math.abs((a.top + a.height / 2) - (b.top + b.height / 2));
      if (heightDiff > 2.5 || centerDiff > 3) {
        violations.push({
          a: (kids[i].innerText || kids[i].tagName).trim().slice(0, 24),
          aH: Number(a.height.toFixed(1)),
          b: (kids[i + 1].innerText || kids[i + 1].tagName).trim().slice(0, 24),
          bH: Number(b.height.toFixed(1)),
          heightDiff: Number(heightDiff.toFixed(1)),
          centerDiff: Number(centerDiff.toFixed(1)),
        });
      }
    }
  }
  return { count: violations.length, sample: violations.slice(0, 10) };
}

// 3. Component Overlap, Viewport Clipping & Pointer Occlusion Probe
function verifyComponentOverlap() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const activeDialog = document.querySelector('[role="dialog"]');
  const root = activeDialog || document.body;

  const isVisible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return false;
    // Skip elements clipped outside an overflow scroll ancestor
    let p = el.parentElement;
    while (p && p !== document.body) {
      const ps = getComputedStyle(p);
      if (/auto|scroll|hidden|clip/.test(ps.overflowY + ' ' + ps.overflowX)) {
        const pr = p.getBoundingClientRect();
        if (r.bottom <= pr.top + 1 || r.top >= pr.bottom - 1 || r.right <= pr.left + 1 || r.left >= pr.right - 1) return false;
      }
      p = p.parentElement;
    }
    return true;
  };

  // A. Pairwise overlap among interactive controls, badges, floating HUDs, minimaps & workflow nodes
  const targets = Array.from(
    root.querySelectorAll('button, a[href], input, [role="combobox"], [role="tab"], [data-node], [data-hud], [data-minimap], [data-floating]')
  ).filter(isVisible);

  const overlaps = [];
  for (let i = 0; i < targets.length; i++) {
    const aEl = targets[i];
    const a = aEl.getBoundingClientRect();
    for (let j = i + 1; j < targets.length; j++) {
      const bEl = targets[j];
      if (aEl.contains(bEl) || bEl.contains(aEl)) continue;
      // Ignore intentional open listbox/popover layered above background controls
      if (aEl.closest('[role="listbox"], [data-popover]') !== bEl.closest('[role="listbox"], [data-popover]')) continue;
      const b = bEl.getBoundingClientRect();
      const ow = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ow > 2 && oh > 2) {
        overlaps.push({
          a: (aEl.innerText || aEl.getAttribute('aria-label') || aEl.tagName).trim().slice(0, 26),
          b: (bEl.innerText || bEl.getAttribute('aria-label') || bEl.tagName).trim().slice(0, 26),
          overlapPx: `${Math.round(ow)}x${Math.round(oh)}`,
        });
      }
    }
  }

  // B. Pointer occlusion check: verify fixed/sticky/floating bars do NOT block center of visible interactive controls
  const occluded = [];
  const openMenu = document.querySelector('[role="listbox"], [data-popover]');
  for (const el of targets) {
    if (openMenu && !openMenu.contains(el)) continue;
    const r = el.getBoundingClientRect();
    const cx = Math.min(vw - 2, Math.max(2, r.left + r.width / 2));
    const cy = Math.min(vh - 2, Math.max(2, r.top + r.height / 2));
    const topEl = document.elementFromPoint(cx, cy);
    if (topEl && !el.contains(topEl) && !topEl.contains(el)) {
      const blocker = topEl.closest('header, nav, aside, [data-floating], [data-hud], [data-minimap], [role="region"]') || topEl;
      occluded.push({
        target: (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 26),
        blockedBy: (blocker.getAttribute('aria-label') || blocker.className?.toString().slice(0, 32) || blocker.tagName),
      });
    }
  }

  return {
    overlapCount: overlaps.length,
    occludedCount: occluded.length,
    overlaps: overlaps.slice(0, 10),
    occluded: occluded.slice(0, 10),
  };
}
```

### 2D. Visual Effects, Pixel, Alignment & Overlap Pass/Fail Gates
Every metric measured in Steps 2B & 2C MUST pass:

| Effect / Metric | Pass Threshold | Immediate Fail / Violation |
|---|---|---|
| **Component Overlap & Occlusion** | `verifyComponentOverlap()` → **`overlapCount === 0` AND `occludedCount === 0`** on Desktop (`1440×900`) & Mobile (`375×812`), including with Combobox/Menus open | Buttons/badges/nodes colliding, floating bar blocking pagination, HUD colliding with minimap, sticky header burying open dropdown |
| **Animation FPS (Active Interaction)** | Desktop `≥ 58 FPS` (`p95 ≤ 16.7ms`), Mobile `≥ 55 FPS`, `0` long frames `> 50ms` | Jank spikes `> 50ms`, stutter on drawer/scroll/scan |
| **Directional Motion Diversity** | Distinct per-region directions (`from-top`, `from-left`, `from-right`, `from-bottom`) + inertial smooth scroll on desktop | Blanket bottom-up entrance dragging entire page & hero products from bottom; choppy discrete wheel scrolling |
| **Wheel & Anchor Scroll Integrity** | Real mouse `wheel` down/up progresses smoothly (`0` `scroll-behavior: smooth` conflict), AND clicking any `#anchor` nav/CTA glides smoothly (`480–650ms`) while keeping the desktop top header stably visible (zero vanishing navbar!) | Frozen/stuttering wheel scroll, 0ms instant anchor teleport, scrollbar snap-back, desktop navbar disappearing when clicking a nav link, or `view()` clipping inside `position: sticky` |
| **Object-Level Reveals & In-Card Click Affordance** | Individual cards/objects animate cleanly when scrolling into view & switching filters; hovering a card on desktop delivers calm in-frame optical photo zoom + clear in-card click-to-inspect cue (zero jumping floating hover popups covering neighbor cards!) | Static lifeless grids where only titles animate; floating hover popups jumping across cards and covering neighbors; dead thumbnails with no click affordance; sloppy full-card `hover:scale-105` bounce |
| **Surface-Mode Purity & Theme-Harmonized Status** | `Experience`/brand sites stay 100% immersed in their domain palette & typography: zero admin checkboxes/CSV import/copy-column spam on price lists, `≤ 5` genuine contact/code `CopyableValue` targets, zero off-theme green/yellow/red admin pills on everyday availability | Admin table checkboxes/CSV import/row copy spam leaking onto customer-facing menus/price lists; jarring default green/yellow/red admin pills & corporate progress gauges clashing with a warm/editorial brand palette |
| **Scroll-Coupled Storytelling Depth** | Sticky storytelling stages continuously respond to scroll progress (`--scroll-p` progressive `clip-path` unveil, multi-plane parallax, continuous rail, or real 3D/frame scrub) with 60fps & 0 idle CPU | Flat passive sticky 2D photo riding along the scrollbar with only a bare opacity blink |
| **Single-Stage Intact Overlay Exit** | Closing any data-driven modal/drawer retains 100% of its text, image, and footer throughout the entire exit transition (`useRetainedValue`) with `0` empty-shell collapse and `0` double-flash | Wiping modal content to `<div />` on frame 0 while the empty dialog box shrinks/fades out in 2 jarring stages |
| **Idle Infinite Animations** | `0` infinite running animations when idle (scan/waveform paused) | Invisible spinners, pulsing glows, or active rAF loops burning GPU while idle |
| **Copy & Inline Icon Feedback** | Selective copy ONLY on useful tokens; **0 hover background behind copy icon**; **0 copy toasts / `"Đã sao chép"` text pills**; action buttons morph their own icon (`loading → success/error`) | Copy button spam, tinted circle behind hovered copy icon, corner toast spam on copy/save/sync |
| **Diacritic Pixel Clearance** | `verifyGlyphPixelClearance().count === 0` (`topGap >= 1.5px`, `bottomGap >= 1.5px`, `boxHeight >= inkHeight + 6px`) | Vietnamese/multilingual accents (`Ổn định`, `Hệ thống`) touching or overflowing badge/button bounds |
| **Toolbar Height & Alignment Parity** | `verifyRowAlignment().count === 0` (`heightDiff <= 2.5px`, `centerDiff <= 3px`) | Combobox smaller than adjacent SegmentedTabs or misaligned sibling controls in the same bar |
| **Group Indentation** | Grouped child items visibly indented (`pl-3+` / hairline guide) below parent headings | Flat flush-left group lists with unclear parent-child hierarchy |
| **Blur (`backdrop-filter` / `filter: blur`)** | `visibleBlurs ≤ 2`, `heavyBlurs === 0` (`≤ 12px` overlay / `≤ 4px` scrim), `scrollingBlurs === 0`, zero blur-on-blur stacking, `-webkit-backdrop-filter` + `translateZ(0)` + `@supports` fallback | Stacked blur layers, `blur-3xl` orbs, blur on scrolling containers/tables/cards |
| **Shadows (`box-shadow` / `drop-shadow`)** | `≤ 3` elevation tiers; `0` animated `box-shadow` transitions; `dropShadowFilterCount ≤ 1` | Animating `box-shadow` on hover; `filter: drop-shadow()` on repeated list cards |
| **Shimmer & Gradients** | GPU `transform: translateX` shimmer; `0` `background-position` shimmer; `fixedBgCount === 0` | Main-thread `background-position` shimmer; `background-attachment: fixed` |
| **Blending & SVG Filters** | `blendCount === 0` on scrollable/large surfaces; `0` `<feGaussianBlur>`/`<feTurbulence>` on cards/backgrounds | `mix-blend-mode` breaking compositing; live SVG blur/noise filters on scroll |
| **Layer Promotion (`will-change`)** | `willChangeCount ≤ 4` visible elements | `will-change` attached to list rows/table cells/cards (mobile VRAM blowup) |
| **Compositor-Only Transitions** | `0` `transition-all`, `transition-[width]`, `height`/`margin`/`top`/`left` transitions | Layout-thrashing property animations |
| **Overscroll & Media Cleanup** | `overscroll-behavior: contain` on drawers/modals; camera/rAF stops cleanly on exit | Background page drags under open sheet; active webcam LED stays on after leaving tab |

## Step 3: 10-Dimension Product Evaluation Scorecard (Pass ≥ 85/100 & 0 Blockers)

| # | Dimension | Max | Pass Bar | What Drops Points |
|---|---|---:|---:|---|
| 1 | **Visual Restraint & Color Craft** | 10 | ≥ 8 | AI gradients, low-contrast grays (`< 4.5:1`), decorative semantic colors, glowing orbs |
| 2 | **Layout & Information Architecture** | 10 | ≥ 8 | 4-KPI wall pushing work below fold, card-in-card nesting, symmetric bento voids |
| 3 | **Data Table & Hierarchy Precision** | 12 | ≥ 10 | `> 7` default cols, broken grouped cols, missing `tabular-nums`/right-align, badge soup, missing sticky/drawer |
| 4 | **Reusable Component Architecture** | 10 | ≥ 8 | Copy-pasted Tailwind button/input/modal/tab strings across files instead of shared `ui/` primitives, inconsistent radii/focus/touch floors |
| 5 | **Copy & Signal-to-Noise Ratio** | 8 | ≥ 7 | Self-explanatory subtitles, redundant eyebrow+title+subtitle, hype fluff, cliché fake names |
| 6 | **Loading, Wait & 5-State Completeness** | 12 | ≥ 10 | Mismatched skeleton geometry, flash spinners, missing Undo/rollback, missing empty/offline/403, missing biometric fallback or form validation |
| 7 | **Animation FPS, Blur & Visual Effects** | 12 | ≥ 10 | `< 55–58 FPS`, long frames `> 50ms`, layout-thrashing `width`/`height`/`box-shadow`, stacked or scrolling blur, `blur-3xl`, `will-change` spam, `mix-blend-mode`, idle infinite animations, missing `prefers-reduced-motion` |
| 8 | **Cross-Platform & Mobile/WebKit Craft** | 10 | ≥ 8 | `100vh` clipping, missing safe-area, `< 44px` touch targets, `< 16px` mobile inputs/selects, mobile horizontal overflow |
| 9 | **Accessibility & Keyboard Ergonomics** | 8 | ≥ 7 | Missing dialog focus trap / body scroll lock, Escape not closing popovers/drawers, missing `aria-label` on icon buttons |
| 10 | **Typography & Real-Data Resilience** | 8 | ≥ 7 | Uniform Inter monotony, clipped Vietnamese diacritics, broken long names (40+ chars), missing avatars, decorative emojis |

## Step 4: Violation Ledger & Mandatory Remediation Loop

Log every failed check before fixing:

| ID | Rule Violated | Severity | Location (`file:line` or viewport) | Observed Defect (with measurement) | Remediation Applied | Re-Check |
|---|---|---|---|---|---|---|

**Remediation Protocol:**
1. Fix all **Blocker / `ERROR`** items first (broken functionality, `audit_ui.py` errors, FPS `< 55`, stacked/scrolling blur, contrast `< 4.5:1`, mobile overflow, sub-`44px` touch targets, sub-`16px` mobile inputs, duplicated primitive drift).
2. Fix all actionable **`WARN`** items.
3. **Re-run Step 1 (`audit_ui.py`) + Build + Step 2 (Live Browser + FPS/Effects Telemetry Probe)** after editing. Never claim a fix works until measured live post-fix.
4. Repeat until **0 `ERROR`**, **FPS ≥ 58 desktop / ≥ 55 mobile**, **0 visual-effect violations**, and **Score ≥ 85/100**. Report Before vs. After scores, FPS/effects telemetry, and the closed Violation Ledger.
