# Visual Aesthetics & Art Direction

High-craft visual rules distilled from editorial, craft, architectural, studio, and precision-tool benchmarks. Elevates visual refinement **without** sacrificing WCAG AA contrast, legibility, 60fps performance, or usability. **Awwwards/Godly usability-hostile gimmicks are strictly banned.**

---

## 1. Hue-Tinted Neutrals (OKLCH) & Dark-Mode Overhead Specular Light

Pure `#FFFFFF` page canvases, pure `#000000` backgrounds, and flat dead `#808080` grays look sterile and uncalibrated.

- **Light Surfaces (Paper / Mineral / Studio Warmth):** Tint every neutral step slightly toward the domain hue (`OKLCH chroma 0.005–0.025`):
  - Warm editorial / hospitality / craft: canvas `#F7F5F0`, secondary `#EFECE4`, elevated card `#FCFBF8`, hairline border `rgba(28, 25, 22, 0.10)`, primary ink `#1A1816`.
  - Cool clinical / architectural / institutional: canvas `#F4F6F5`, secondary `#E9EEEC`, elevated card `#FAFBFB`, hairline border `rgba(17, 24, 22, 0.10)`, primary ink `#131A18`.
- **Dark Surfaces (Luminance Elevation Ladder + Overhead Specular Edge):**
  - Never use flat `#000000` or glowing `blur-3xl` orbs. Build 3–4% luminance steps tinted subtly with domain hue (`#090A0C` canvas → `#101216` primary surface → `#171A20` elevated card → `#1E222A` interactive hover).
  - Add a **static 1px overhead specular highlight** on elevated dark cards/bars (`box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08)` to `0.12`, static only—never animate `box-shadow`!) paired with `1px solid rgba(255, 255, 255, 0.08)` borders so surfaces feel machined under subtle top light.

## 2. Optical Typography Curve & Display-vs-Body Voice Separation

- **Voice Separation:** Pair **1 expressive Display face** (editorial serif or geometric display, strictly for headings `>= 24px`) with a neutral grotesque body face + true monospace (`JetBrains Mono` / `IBM Plex Mono`) for numeric telemetry, codes, and timestamps (`tabular-nums`).
- **Fluid Optical Scaling & Inverse Tracking:**
  - Use `clamp()` for hero/section display headings, enable `font-optical-sizing: auto`, and apply `text-wrap: balance` on multi-line display headings.
  - Tighten tracking gently as type scales up (`-0.02em` to `-0.03em` on large display headings; `0` on body prose; `+0.04em` to `+0.08em` on uppercase micro-labels `>= 11px`).
- **Vietnamese & Stacked-Diacritic Safety Guardrail (Mandatory):**
  - Never crush display `line-height` below `1.16` on Vietnamese/diacritic scripts (`Ổ`, `Ệ`, `Ữ`, `Ấ`) and never pull negative tracking past `-0.025em` on accented serifs so diacritics never collide vertically or horizontally.
  - **Google Fonts Axis Validity Check:** Only include `opsz` in Google Fonts CSS2 URLs for families that actually expose an optical-size axis (`Newsreader`, `Fraunces`, `DM Sans`, `Roboto Flex`). Families like `Lora`, `Be Vietnam Pro`, `IBM Plex Mono`, `Space Grotesk`, `JetBrains Mono`, `Playfair Display`, and `Plus Jakarta Sans` use `wght` only—requesting a nonexistent `opsz` axis causes HTTP 400 and breaks the entire stylesheet, dropping Vietnamese serif headings back to broken system Georgia!
  - Keep body copy `14–16px` (`line-height: 1.55–1.65`, `60–72ch` measure in `Read` mode) and every button/badge/tab `line-height >= 1.38` with `py-1+`.

## 3. Active Negative Space (*Ma* 間) & Asymmetric 12-Column Grids

- **Experience & Read Modes:** Reserve **30–45% deliberate breathing space** per viewport fold. Use mathematical asymmetric splits on desktop (`lg:grid-cols-12` with `7:5`, `8:4`, `5:7`, or intentional empty offset tracks like `lg:col-start-2 lg:col-span-5`) and generous section cadence (`padding-block: clamp(3.5rem, 7vw, 6.5rem)`). Never pack every fold wall-to-wall with identical symmetrical card grids.
- **Operate Mode:** Preserve fast, high-throughput density, using asymmetric work-queue + context/inspector splits (`8:4` or `9:3`) where default table columns and a single-row toolbar fit cleanly inside the primary column at `1440px`, plus crisp structural left indentation (`pl-3` / `border-l`) instead of nested boxes.

## 4. Photography & Visual Art Direction (Aspect-Ratio & Lighting Lock)

- **Ratio Discipline:** Lock media across an entire page to **2–3 deliberate aspect ratios** (`3:4` / `4:5` portrait, `3:2` editorial landscape, `1:1` object/detail)—never mix erratic uncropped boxes. Every visual container MUST carry explicit `aspect-[...]` + `object-cover` (`CLS = 0`).
- **Unified Light & Color Temperature:** Harmonize all photography/artwork/illustrations with the page surface undertone (soft diffused natural light for warm paper; calibrated low-key directional lighting for dark studios). Never mix harsh-flash white-box cutout stock photos with warm atmospheric scenes.
- **Legible Media Overlays:** Whenever text sits over imagery, protect contrast (`>= 4.5:1`) with a smooth directional gradient scrim—never place naked text across busy highlights.

## 5. Line-Art / Icon Stroke Harmony & GPU-Free Tactile Detail

- **Optical Stroke Weight Matching:** Match custom SVG `<BrandLogo />`, diagrams, and UI icons to the typography's stem weight (`strokeWidth={1.35}`–`1.6`). Unify stroke caps/joins across the entire project (`square`/`miter` for technical, audio, coding, financial instruments; `round`/`round` for culinary, editorial, hospitality, craft).
- **Open Placement:** Render icons cleanly inline next to text or dividers—never box every icon inside repeated colored square tiles.
- **Zero-Filter Tactile Craft:** Achieve material richness via calibrated color temperature, `1px` architectural hairlines, subtle graph rules, or pre-baked static grain at `<= 3%` opacity—**never** live `<feTurbulence>` SVG filters or heavy runtime blur overlays.

---

## Explicitly Rejected Awwwards / Godly Gimmicks (NEVER Apply)

1. **No Ghost / Whisper Typography:** Never drop readable text/labels below WCAG AA `4.5:1`, never use `font-weight: 100/200` hairline weights, and never set UI copy below `11px`.
2. **No Scroll-Hijacking or Custom JS Cursors:** Never override native vertical mouse-wheel scrolling into forced horizontal scroll-jacking, never trap scroll progress inside locked sections, and never hide the OS cursor (`cursor: none`) behind a lagging JS dot/ring follower.
3. **No Heavy Shader / Noise / Fake-3D Bloat:** Never attach full-viewport live `<feTurbulence>` noise layers, WebGL text-distortion shaders, or sluggish fake 3D virtual rooms.
4. **No Scroll-Driven Variable-Font Morphing:** Never animate `font-variation-settings` (`wght`/`wdth`) continuously on scroll (triggers per-frame layout reflow).
5. **No Broken-Grid Collisions or Vertical Body Prose:** Never intentionally collide readable typography across high-contrast imagery without scrim protection, and never set multi-sentence prose in vertical writing mode (`writing-mode: vertical-rl`).
