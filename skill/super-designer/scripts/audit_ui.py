#!/usr/bin/env python3
"""
Super-Designer Static Anti-Slop UI Auditor
Zero-dependency Python linter verifying UI code against 51 static rules covering
66 cataloged AI Agent & Awwwards-over-usability failure modes (including
Zone-Purpose Motion Restraint) across Desktop, Mobile, WebKit/Safari, iOS, and Android.

Usage:
    python audit_ui.py <target_dir_or_file> [--json]
    python audit_ui.py --self-test
"""

from __future__ import annotations

import json
import os
import re
import sys
import tempfile
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import List

UI_EXTENSIONS = {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".css", ".scss"}
IGNORE_DIRS = {"node_modules", ".git", "dist", "build", ".next", ".nuxt", "coverage", "__pycache__"}


@dataclass
class Finding:
    severity: str  # ERROR | WARN
    rule_id: str
    file: str
    line: int
    message: str
    fix: str


def _line_of(text: str, pos: int) -> int:
    return text.count("\n", 0, pos) + 1


def audit_content(rel_path: str, text: str) -> List[Finding]:
    findings: List[Finding] = []
    ext = Path(rel_path).suffix.lower()
    is_markup = ext in {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}
    is_css = ext in {".css", ".scss"}

    # 1. AI Purple-Indigo-Cyan Gradient Slop
    grad_pat = re.compile(
        r"(from-(?:indigo|purple|violet)-[456]00[^\n\"'`]{0,60}to-(?:cyan|blue|sky|pink|fuchsia)-[456]00)"
        r"|(linear-gradient\([^\)]{0,120}(?:#6366f1|#8b5cf6|#a855f7)[^\)]{0,120}(?:#06b6d4|#3b82f6|#ec4899))",
        re.IGNORECASE,
    )
    for m in grad_pat.finditer(text):
        findings.append(Finding(
            "ERROR", "ai-purple-gradient-slop", rel_path, _line_of(text, m.start()),
            f"AI cliché purple/indigo-to-cyan gradient detected: {m.group(0)[:70]}",
            "Replace with a 60-30-10 neutral surface scale + 1 solid domain-grounded primary accent."
        ))

    # 2. Dark-mode blurred glowing orbs
    orb_pat = re.compile(r"blur-3xl[^\n\"'`]{0,80}rounded-full|rounded-full[^\n\"'`]{0,80}blur-3xl", re.IGNORECASE)
    for m in orb_pat.finditer(text):
        findings.append(Finding(
            "ERROR", "dark-mode-glowing-orbs", rel_path, _line_of(text, m.start()),
            "Decorative blur-3xl glowing orb detected.",
            "Build depth using luminance surface steps and crisp 1px borders instead of ambient blur blobs."
        ))

    # 3. Table column dump (> 7 <th> inside a single <thead>)
    if is_markup:
        for thead in re.finditer(r"<thead\b[^>]*>([\s\S]*?)</thead>", text, re.IGNORECASE):
            th_count = len(re.findall(r"<th\b", thead.group(1), re.IGNORECASE))
            if th_count > 7:
                has_toggle = bool(re.search(r"visibleCols|columnVisibility|toggleColumn|showColumns", text, re.IGNORECASE))
                sev = "WARN" if has_toggle else "ERROR"
                findings.append(Finding(
                    sev, "table-column-dump", rel_path, _line_of(text, thead.start()),
                    f"Table renders {th_count} <th> columns by default (cap is 5-7).",
                    "Merge secondary attributes into 2-line primary cells and move extra fields to a column picker or slide-over drawer."
                ))

        # 4. Tables missing tabular-nums
        if re.search(r"<table\b", text, re.IGNORECASE) and not re.search(r"tabular-nums|font-variant-numeric\s*:\s*tabular-nums", text, re.IGNORECASE):
            findings.append(Finding(
                "WARN", "unaligned-proportional-numbers", rel_path, 1,
                "Table present without `tabular-nums` / `font-variant-numeric: tabular-nums`.",
                "Apply `tabular-nums` and right alignment on numeric, timestamp, duration, and currency cells."
            ))

    # 5. Cliché AI placeholder data
    cliche_pat = re.compile(
        r"\b(John Doe|Jane Doe|Sarah Chen|Elena Vance|Alex Rivera|Acme Corp|Globex|Lorem ipsum)\b",
        re.IGNORECASE,
    )
    for m in cliche_pat.finditer(text):
        findings.append(Finding(
            "ERROR", "uncanny-fake-placeholder-data", rel_path, _line_of(text, m.start()),
            f"Cliché AI placeholder entity detected: '{m.group(0)}'.",
            "Use realistic domain fixtures including edge cases (long names, diacritics, zero/negative values)."
        ))

    # 6. Enterprise marketing fluff & verbose self-explanation copy
    if is_markup:
        fluff_pat = re.compile(
            r"\b(supercharge|seamlessly|revolutionize|next-gen|effortlessly manage|allows you to easily|use this table below|sử dụng bảng bên dưới để|cho phép bạn dễ dàng quản lý)\b",
            re.IGNORECASE,
        )
        for m in fluff_pat.finditer(text):
            findings.append(Finding(
                "WARN", "verbose-or-hype-copy", rel_path, _line_of(text, m.start()),
                f"Hype or self-explanatory UI filler copy detected: '{m.group(0)}'.",
                "Delete filler narration; keep helper text <= 6 words and use concise domain action verbs."
            ))

        # 7. Decorative AI cliché emojis in enterprise UI
        emoji_pat = re.compile(r"[🚀✨🔥💡🎉⚡📊🔒🎯🤖]")
        for m in emoji_pat.finditer(text):
            findings.append(Finding(
                "WARN", "decorative-emoji-pollution", rel_path, _line_of(text, m.start()),
                f"Decorative emoji '{m.group(0)}' found in UI markup.",
                "Replace decorative emojis with a consistent vector icon set."
            ))

        # 8. Gratuitous hover:scale-105 / 110 bounce
        bounce_pat = re.compile(r"hover:scale-(?:105|110|125)")
        for m in bounce_pat.finditer(text):
            findings.append(Finding(
                "WARN", "uniform-radii-shadows-hover-bounce", rel_path, _line_of(text, m.start()),
                f"Exaggerated hover scale '{m.group(0)}' creates false affordances on cards.",
                "Use subtle border/surface highlight on interactive rows/cards and tactile active:scale-[0.98] on buttons."
            ))

        # 9. WebKit 100vh trap (h-screen without svh/dvh)
        vh_pat = re.compile(r"\b(?:min-)?h-screen\b|(?<![a-z])100vh\b")
        if vh_pat.search(text) and not re.search(r"100[sd]vh|\bh-dvh\b|\bmin-h-dvh\b|\bh-svh\b|\bmin-h-svh\b", text):
            m = vh_pat.search(text)
            assert m is not None
            findings.append(Finding(
                "ERROR", "webkit-100vh-trap", rel_path, _line_of(text, m.start()),
                f"Raw viewport height '{m.group(0)}' clips mobile Safari/WebKit bottom bars.",
                "Replace `h-screen` / `100vh` with `h-[100dvh]` or `min-h-[100svh]`."
            ))

        # 10. Lucide icon-in-tinted-box stampede
        icon_tile_hits = list(re.finditer(r"w-(?:9|10|11|12)\s+h-(?:9|10|11|12)[^\n\"'`]{0,40}rounded-(?:lg|xl|2xl)[^\n\"'`]{0,40}bg-[a-z]+-(?:50|100|500/10)", text))
        if len(icon_tile_hits) >= 3:
            findings.append(Finding(
                "WARN", "lucide-icon-tinted-box-spam", rel_path, _line_of(text, icon_tile_hits[0].start()),
                f"Repeated icon-in-tinted-box pattern ({len(icon_tile_hits)} times in one file).",
                "Remove decorative tinted square wrappers; place 16-18px icons cleanly inline only where scannability improves."
            ))

        # 11. Low-contrast muted gray text on light/dark surfaces
        low_contrast = re.compile(r"\btext-(?:slate|gray|zinc|neutral|stone)-400\b(?![^\n\"'`]{0,40}dark:text-)")
        lc_hits = list(low_contrast.finditer(text))
        if len(lc_hits) >= 2:
            findings.append(Finding(
                "WARN", "low-contrast-muted-grays", rel_path, _line_of(text, lc_hits[0].start()),
                f"Found {len(lc_hits)} occurrences of `text-*-400` which fails WCAG AA 4.5:1 on white/light surfaces.",
                "Use `text-stone-600` / `text-slate-600` (or `>= -500` only for icons/borders, never body/metadata copy on light)."
            ))

        # 12. iOS WebKit input auto-zoom trap (< 16px on mobile inputs/selects)
        for m in re.finditer(r"<(?:input|select|textarea)\b[^>]*className=[\"'][^\"']*\btext-(?:xs|sm|\[1[0-5]px\])\b[^\"']*[\"']", text):
            if "text-base" not in m.group(0) and "sm:text-" not in m.group(0) and "md:text-" not in m.group(0):
                findings.append(Finding(
                    "WARN", "webkit-input-auto-zoom", rel_path, _line_of(text, m.start()),
                    "Mobile form control uses sub-16px font (`text-xs`/`text-sm`) without `text-base sm:text-sm`, causing iOS Safari auto-zoom on focus.",
                    "Use `text-base sm:text-sm` (16px on mobile, compact on desktop) on inputs, selects, and textareas."
                ))

        # 13. Hardcoded static SVG sparklines inside KPI cards
        if re.search(r"<svg\b[^>]*>[\s\S]{0,400}<path\b[^>]*d=[\"']M\s*0[\s,]\d+[\s\S]{0,120}(?:L|C|Q)\s*\d+", text, re.IGNORECASE) and re.search(r"sparkline|trend|\+\d+\.\d+%", text, re.IGNORECASE):
            m = re.search(r"<svg\b", text, re.IGNORECASE)
            assert m is not None
            findings.append(Finding(
                "WARN", "fake-hardcoded-sparklines", rel_path, _line_of(text, m.start()),
                "Potential hardcoded static SVG sparkline detected.",
                "Bind chart points strictly to real time-series data or omit the sparkline."
            ))

        # 14. Generic animate-pulse skeleton instead of calm shimmer
        pulse_hits = list(re.finditer(r"\banimate-pulse\b", text))
        if len(pulse_hits) >= 3 and re.search(r"skeleton|loading", text, re.IGNORECASE):
            findings.append(Finding(
                "WARN", "generic-pulse-skeleton", rel_path, _line_of(text, pulse_hits[0].start()),
                f"Skeleton relies on heavy `animate-pulse` ({len(pulse_hits)}x) instead of subtle geometry-matched shimmer.",
                "Use a calm low-contrast linear left-to-right shimmer (`@keyframes shimmer`) matching exact resolved geometry."
            ))

        # 15. Missing viewport-fit=cover in index.html
        if Path(rel_path).name.lower() == "index.html" and "viewport" in text.lower() and "viewport-fit=cover" not in text.lower():
            findings.append(Finding(
                "WARN", "ios-safe-area-viewport-fit", rel_path, 1,
                "`index.html` viewport meta omits `viewport-fit=cover` needed for full-bleed iOS safe-area insets.",
                "Add `viewport-fit=cover` to `<meta name=\"viewport\">`."
            ))

        # 16. Excessive blur radius & scrolling blur traps
        for m in re.finditer(r"\b(?:backdrop-)?blur-(?:2xl|3xl)\b", text):
            findings.append(Finding(
                "ERROR", "excessive-blur-radius", rel_path, _line_of(text, m.start()),
                f"Excessive blur utility `{m.group(0)}` (> 12px) tanks WebKit/mobile GPU FPS.",
                "Cap overlay backdrop blur at `<= 12px` (`blur-md` / `blur(12px)`), scrim at `<= 4px`, and ban `blur-2xl`/`blur-3xl`."
            ))
        for m in re.finditer(r"className=[\"'][^\"']*\bbackdrop-blur[^\"']*\boverflow-(?:y-)?(?:auto|scroll)\b|className=[\"'][^\"']*\boverflow-(?:y-)?(?:auto|scroll)\b[^\"']*\bbackdrop-blur", text):
            findings.append(Finding(
                "ERROR", "scrolling-blur-trap", rel_path, _line_of(text, m.start()),
                "`backdrop-blur` applied on a scrolling container causes severe WebKit/mobile jank.",
                "Remove `backdrop-filter` from scrollable containers/tables/cards; reserve strictly for ephemeral overlays."
            ))

        # 17. Expensive visual effects (mix-blend, bg-fixed, live SVG blur/noise filters, repeated drop-shadow)
        for m in re.finditer(r"\bmix-blend-(?!normal\b)[a-z-]+\b|\bbg-fixed\b", text):
            findings.append(Finding(
                "WARN", "expensive-visual-effect", rel_path, _line_of(text, m.start()),
                f"Expensive compositing utility `{m.group(0)}` breaks GPU fast paths on Safari/mobile.",
                "Remove `mix-blend-*` on scrolling/large surfaces and replace `bg-fixed` with standard scroll or sticky layers."
            ))
        for m in re.finditer(r"<(?:feGaussianBlur|feTurbulence)\b", text):
            findings.append(Finding(
                "WARN", "expensive-svg-filter", rel_path, _line_of(text, m.start()),
                f"Live SVG filter `{m.group(0)}>` causes heavy CPU/GPU frame drops on mobile.",
                "Avoid live SVG blur/noise filters on cards/backgrounds; use static lightweight textures or clean surfaces."
            ))
        ds_hits = list(re.finditer(r"\bdrop-shadow(?:-[a-z0-9]+)?\b", text))
        if len(ds_hits) >= 2:
            findings.append(Finding(
                "WARN", "expensive-drop-shadow-filter", rel_path, _line_of(text, ds_hits[0].start()),
                f"Repeated CSS filter `drop-shadow` ({len(ds_hits)}x) is slower than `box-shadow`.",
                "Use crisp 1px borders or stepped `box-shadow` tokens (`shadow-popover`/`shadow-drawer`) instead of repeated filter drop-shadows."
            ))

        # 18. Sub-44px mobile touch targets explicitly styled below 44px on mobile
        for m in re.finditer(r"<(?:button|select|a)\b[^>]*className=[\"`'][^\"`']*\bmin-h-\[(?:2[4-9]|3[0-9]|4[0-3])px\][^\n\"`']*sm:min-h-", text):
            findings.append(Finding(
                "WARN", "sub-44px-mobile-touch-target", rel_path, _line_of(text, m.start()),
                "Interactive control sets mobile base height < 44px (`min-h-[30..43px] sm:min-h-*`).",
                "Use `min-h-[44px] sm:min-h-[32px]` (or shared `ui/Button` / `ui/SegmentedTabs`) so mobile touch targets meet 44x44pt."
            ))

        # 19. Raw native <select> snaps abruptly & breaks text rendering in IDE webviews
        for m in re.finditer(r"<select\b", text):
            findings.append(Finding(
                "ERROR", "native-select-webview-snap", rel_path, _line_of(text, m.start()),
                "Raw native `<select>` snaps with 0ms animation and mis-renders option text in VS Code / Antigravity / Electron webviews.",
                "Replace with custom animated `ui/Combobox` primitive (`references/reusable-components.md`) with smooth GPU unfold/exit transition and high-contrast opaque menu."
            ))

        # 20. CopyableValue hover background & noisy "Đã sao chép" pill / copy toast spam
        if re.search(r"copyable", Path(rel_path).name, re.IGNORECASE):
            if re.search(r"\bhover:bg-", text):
                m = re.search(r"\bhover:bg-[^\s\"'`]+", text)
                assert m is not None
                findings.append(Finding(
                    "ERROR", "copy-icon-hover-background", rel_path, _line_of(text, m.start()),
                    f"`CopyableValue` paints a hover background (`{m.group(0)}`) behind the copy icon.",
                    "Keep copy trigger background transparent on hover; use subtle ink opacity/color shift only (`opacity-55 hover:opacity-100`)."
                ))
            if re.search(r">\s*(?:Đã sao chép|Đã copy|Copied!?)\s*<", text, re.IGNORECASE):
                m = re.search(r">\s*(?:Đã sao chép|Đã copy|Copied!?)\s*<", text, re.IGNORECASE)
                assert m is not None
                findings.append(Finding(
                    "ERROR", "copy-toast-or-badge-spam", rel_path, _line_of(text, m.start()),
                    "`CopyableValue` renders a visible `'Đã sao chép'`/`'Copied'` text badge instead of a clean in-place icon morph.",
                    "Remove visible copied text pill; animate ONLY the copy icon itself (`Copy -> Check` for 1.2s)."
                ))

        # 21. Tight vertical padding + tight leading on badges/pills clipping Vietnamese/i18n diacritics
        for m in re.finditer(r"className=[\"`'][^\"`']*\brounded-full\b[^\"`']*\bpy-(?:0|0\.5)\b[^\"`']*\bleading-(?:none|tight|\[1\.[0-2]\d?\])", text):
            findings.append(Finding(
                "WARN", "diacritic-tight-badge-clipping", rel_path, _line_of(text, m.start()),
                "Badge/pill combines `py-0`/`py-0.5` with tight line-height, clipping tall diacritics (e.g., `'Ổn định'`).",
                "Use `py-1 leading-[1.4]` (or `leading-[1.45]`) on badges/pills and verify live via `verifyGlyphPixelClearance()`."
            ))

        # 22. Two-stage empty-shell modal/drawer exit (wiping content to <div /> while exit transition runs)
        empty_exit_pat = re.compile(
            r"if\s*\(\s*![a-zA-Z0-9_.]+\s*\)\s*\{?\s*return\s*\(?\s*<Overlay[A-Za-z]*\b[^>]*\bopen=\{false\}[^>]*>\s*(?:<div\s*/>|<>\s*</>|\{\s*null\s*\})?\s*</Overlay[A-Za-z]*>",
            re.DOTALL,
        )
        for m in empty_exit_pat.finditer(text):
            findings.append(Finding(
                "ERROR", "empty-overlay-exit-shell", rel_path, _line_of(text, m.start()),
                "Modal/drawer wipes children to an empty `<Overlay open={false}><div /></Overlay>` shell during exit transition, causing a jarring 2-stage collapse / double flash.",
                "Freeze the last non-null payload via `useRetainedValue(item)` (or `lastRef`) so the full intact content exits smoothly in one rigid motion."
            ))
        if not re.search(r"useRetainedValue|retained|lastItem|lastProduct|lastSession|cachedItem|displayItem", text, re.IGNORECASE):
            for m in re.finditer(r"<Overlay[A-Za-z]*\b[^>]*\bopen=\{Boolean\(([a-zA-Z0-9_]+)\)\}[^>]*>[\s\S]{0,140}\{\s*\1\s*&&", text):
                findings.append(Finding(
                    "ERROR", "empty-overlay-exit-shell", rel_path, _line_of(text, m.start()),
                    f"Overlay conditionally unmounts `{{{m.group(1)} && ...}}` on frame 0 of closing without retaining the last non-null payload.",
                    "Retain the last non-null payload via `useRetainedValue()` so content remains intact until the exit animation completes."
                ))

        # 23. Hair-trigger header auto-hide (vanishes immediately on nav-anchor click or tiny scroll)
        if re.search(r"header|navbar|topbar", Path(rel_path).name, re.IGNORECASE):
            if re.search(r"setHidden\(\s*true\s*\)", text) and (
                re.search(r"lastY\s*\+\s*(?:[1-9]|[1-4]\d)\b", text)
                or not re.search(r"navLock|nav-scroll|suppressHide|lockUntil|lockedOpen|matchMedia\(['\"]\(max-width", text)
            ):
                m = re.search(r"setHidden\(\s*true\s*\)", text)
                assert m is not None
                findings.append(Finding(
                    "WARN", "hair-trigger-header-hide", rel_path, _line_of(text, m.start()),
                    "Top header auto-hides on small scroll delta or without a programmatic nav-click lock, causing navigation links to vanish right when clicked.",
                    "Keep desktop top headers (>= 768px) stably pinned visible with stuck shadow + active scroll-spy; if hiding on mobile, require >= 100px deliberate drag AND lock open >= 1000ms on nav clicks."
                ))

        # 24. Duplicate Tailwind transition-property utilities (second silently overwrites first)
        for m in re.finditer(r"\btransition-(?:transform|opacity|colors|shadow)\s+transition-(?:transform|opacity|colors|shadow)\b", text):
            findings.append(Finding(
                "ERROR", "tailwind-duplicate-transition-override", rel_path, _line_of(text, m.start()),
                f"Duplicate Tailwind transition utilities `{m.group(0)}`: the second class overwrites `transition-property`, causing the first property to snap in 0ms.",
                "Combine into a single `transition-[transform,opacity]` utility or a dedicated CSS class in `src/index.css`."
            ))

        # 25. Floating portal positioning via inline transform + CSS keyframe animation class on same node
        portal_conflict_pat = re.compile(
            r"style=\{\{[\s\S]{0,160}transform\s*:[\s\S]{0,120}translate3d\([\s\S]{0,120}\}\}\s*className=[\"`'][^\"`']*\b(?:item-enter|reveal-active|animate-[a-z-]+)\b",
            re.DOTALL,
        )
        for m in portal_conflict_pat.finditer(text):
            findings.append(Finding(
                "ERROR", "portal-transform-keyframe-conflict", rel_path, _line_of(text, m.start()),
                "Floating portal combines inline `style.transform: translate3d(x,y,0)` with a CSS `@keyframes` animation class on the same element, ripping the popover to `(0, 0)` during entrance.",
                "Position the outer fixed portal with `style={{ left, top }}` (clamped below sticky header) and animate `scale`/`opacity` strictly on an inner child wrapper."
            ))

        # 26. Floating hover-preview portal cards on card grids (chases cursor & covers neighbors)
        for m in re.finditer(r'data-popover=["\']hover-preview["\']|<HoverInspectCard\b', text):
            findings.append(Finding(
                "WARN", "floating-hover-card-on-grid", rel_path, _line_of(text, m.start()),
                "Detached floating hover-preview card detected; floating cards jump across grids and obscure neighbor items.",
                "Replace with clean in-frame hover affordance (`InteractiveMediaCard`: subtle photo scale inside `overflow-hidden` + clear in-card click-to-inspect cue)."
            ))

    # 19. CSS layout-thrashing animations, blur radius, background-position shimmer, will-change & missing -webkit-backdrop-filter
    if is_css or "<style" in text.lower():
        for m in re.finditer(r"transition\s*:\s*[^;]*(?:\ball\b|\bheight\b|\bwidth\b|\bmargin\b|\bpadding\b|\btop\b|\bleft\b|\bbox-shadow\b)", text, re.IGNORECASE):
            findings.append(Finding(
                "ERROR", "layout-thrashing-property-animation", rel_path, _line_of(text, m.start()),
                f"Transition animates layout/paint-thrashing property: '{m.group(0)[:65]}'.",
                "Animate ONLY GPU compositor properties (`transform`, `opacity`, `clip-path`) or lightweight color/border swaps."
            ))
        for kf in re.finditer(r"@keyframes\s+[a-z0-9_-]+\s*\{([\s\S]*?)\}\s*\}", text, re.IGNORECASE):
            body = kf.group(1)
            bad_prop = re.search(r"\b(background-position|box-shadow|width|height|top|left|margin|padding)\s*:", body, re.IGNORECASE)
            if bad_prop:
                findings.append(Finding(
                    "ERROR", "repaint-keyframe-animation", rel_path, _line_of(text, kf.start()),
                    f"@keyframes animates paint/layout-thrashing property `{bad_prop.group(1)}`.",
                    "Replace with GPU-only `transform` / `opacity` (e.g., shimmer via `::after { transform: translateX(...) }`)."
                ))
        if re.search(r"(?<![a-z-])backdrop-filter\s*:", text, re.IGNORECASE) and "-webkit-backdrop-filter" not in text.lower():
            m = re.search(r"(?<![a-z-])backdrop-filter\s*:", text, re.IGNORECASE)
            assert m is not None
            findings.append(Finding(
                "WARN", "webkit-backdrop-prefix-missing", rel_path, _line_of(text, m.start()),
                "`backdrop-filter` used without `-webkit-backdrop-filter` prefix.",
                "Add `-webkit-backdrop-filter` alongside `backdrop-filter` and promote layer with `transform: translateZ(0)`."
            ))
        for m in re.finditer(r"backdrop-filter\s*:\s*blur\(([0-9.]+)px\)", text, re.IGNORECASE):
            if float(m.group(1)) > 14:
                findings.append(Finding(
                    "ERROR", "excessive-blur-radius", rel_path, _line_of(text, m.start()),
                    f"Backdrop blur radius {m.group(1)}px exceeds 12px WebKit/mobile budget.",
                    "Cap `backdrop-filter: blur(...)` at `<= 12px` (or `<= 4px` on modal scrims)."
                ))
        for m in re.finditer(r"will-change\s*:\s*all\b|background-attachment\s*:\s*fixed\b|mix-blend-mode\s*:\s*(?!normal\b)[a-z-]+", text, re.IGNORECASE):
            findings.append(Finding(
                "WARN", "expensive-visual-effect", rel_path, _line_of(text, m.start()),
                f"Expensive CSS compositing directive `{m.group(0)}`.",
                "Avoid `will-change: all`, `background-attachment: fixed`, and non-normal `mix-blend-mode` on scrolling containers."
            ))

    if is_markup:
        for m in re.finditer(r"\btransition-(?:all|\[(?:width|height|max-height|margin|padding|box-shadow|top|left)\])\b", text):
            findings.append(Finding(
                "ERROR", "layout-thrashing-property-animation", rel_path, _line_of(text, m.start()),
                f"Tailwind `{m.group(0)}` animates layout/paint-thrashing properties and drops FPS.",
                "Use `transition-colors`, `transition-transform`, or `transition-opacity` instead."
            ))
        wc_hits = list(re.finditer(r"\bwill-change-(?:transform|scroll|contents|auto)\b|willChange", text))
        if len(wc_hits) >= 4:
            findings.append(Finding(
                "WARN", "will-change-abuse", rel_path, _line_of(text, wc_hits[0].start()),
                f"Excessive `will-change` declarations ({len(wc_hits)}x) inflate mobile GPU VRAM tiles.",
                "Limit `will-change` to <= 3 actively animating shell elements; never apply across list/table items."
            ))

    # 47-49 (Experimental Awwwards-ban static checks: custom cursor hijack, hairline weights, scroll-linked font morphing)
    for m in re.finditer(r"cursor\s*:\s*none\b|\bcursor-none\b", text, re.IGNORECASE):
        findings.append(Finding(
            "ERROR", "awwwards-custom-cursor-hijack", rel_path, _line_of(text, m.start()),
            f"Native OS cursor hidden (`{m.group(0)}`)—Awwwards custom JS cursor hijack is banned.",
            "Keep the native OS pointer intact; never replace the system cursor with a lagging JS follower."
        ))
    for m in re.finditer(r"\bfont-(?:thin|extralight)\b|font-weight\s*:\s*(?:100|200)\b", text, re.IGNORECASE):
        findings.append(Finding(
            "ERROR", "awwwards-hairline-font-weight", rel_path, _line_of(text, m.start()),
            f"Unreadable hairline typography weight (`{m.group(0)}`) detected.",
            "Use weight >= 400 for body/UI copy (and never 100/200 hairline weights)."
        ))
    if re.search(r"font-variation-settings|fontVariationSettings", text) and re.search(r"scroll|scrollY|scrollTop|--scroll", text, re.IGNORECASE):
        m = re.search(r"font-variation-settings|fontVariationSettings", text)
        assert m is not None
        findings.append(Finding(
            "ERROR", "awwwards-scroll-font-morph-reflow", rel_path, _line_of(text, m.start()),
            "Scroll-linked `font-variation-settings` morphing detected (triggers per-frame layout reflow).",
            "Keep variable font axes fixed during scroll; drive scroll motion strictly via `transform`, `opacity`, and `clip-path`."
        ))

    # 50. Google Fonts invalid `opsz` axis on non-optical-size families (causes HTTP 400 and drops Vietnamese diacritics to system Georgia)
    non_opsz_fonts = r"(?:Lora|Be\+Vietnam\+Pro|IBM\+Plex\+Mono|IBM\+Plex\+Sans|Space\+Grotesk|JetBrains\+Mono|Playfair\+Display|Plus\+Jakarta\+Sans|Merriweather|Manrope)"
    for m in re.finditer(rf"family={non_opsz_fonts}:[^\"'&\s>]*\bopsz\b", text, re.IGNORECASE):
        findings.append(Finding(
            "ERROR", "google-fonts-invalid-opsz-axis", rel_path, _line_of(text, m.start()),
            f"Google Fonts URL requests unsupported `opsz` axis on non-optical-size family: `{m.group(0)[:70]}`.",
            "Remove `opsz` for families without an optical-size axis (e.g., use `Lora:ital,wght@0,400..600;1,400..500`); reserve `opsz` only for `Newsreader`/`Fraunces`."
        ))

    return findings


def audit_project(target: Path) -> dict:
    files: List[Path] = []
    if target.is_file():
        files = [target]
    else:
        for root, dirs, filenames in os.walk(target):
            dirs[:] = [d for d in dirs if d not in IGNORE_DIRS]
            for fn in filenames:
                p = Path(root) / fn
                if p.suffix.lower() in UI_EXTENSIONS or (p.suffix.lower() == ".ts" and "smoothscroll" in fn.lower()):
                    files.append(p)

    all_findings: List[Finding] = []
    has_motion = False
    has_reduced_motion = False
    has_fixed_mobile_bar = False
    has_safe_area = False
    has_ui_primitives_dir = False
    has_copyable = False
    has_transition_primitive = False
    has_directional_reveal = False
    has_smooth_scroll = False
    has_inpage_anchor_links = False
    smooth_scroll_handles_anchors = False
    has_brand_logo = False
    has_svg_favicon = False
    has_style_motion_token = False
    surface_mode: str | None = None
    audience_mode: str | None = None
    inferred_experience = False
    css_smooth_scroll_loc: tuple[str, int] | None = None
    has_table = False
    has_table_toolkit = False
    copyable_sites = 0
    lateral_reveal_sites = 0
    reveal_item_sites = 0
    is_mobile_shell = False
    header_qa_locs: list[tuple[str, int]] = []
    header_combo_locs: list[tuple[str, int, int]] = []
    qa_drawer_locs: list[tuple[str, int]] = []
    class_usage: dict[str, set[str]] = {}
    class_counts: dict[str, int] = {}

    for fp in sorted(files):
        try:
            text = fp.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        rel = str(fp.relative_to(target)) if target.is_dir() else fp.name
        norm_rel = rel.replace("\\", "/")
        if "/components/ui/" in norm_rel or norm_rel.startswith("components/ui/") or "/ui/" in norm_rel:
            has_ui_primitives_dir = True

        all_findings.extend(audit_content(rel, text))
        if re.search(r"@keyframes|animate-|transition-|framer-motion|motion\.", text):
            has_motion = True
        if re.search(r"prefers-reduced-motion|motion-reduce:|useReducedMotion", text):
            has_reduced_motion = True
        if re.search(r"fixed\s+bottom-0|bottom:\s*0[^;]*position:\s*fixed|position:\s*fixed[^;]*bottom:\s*0", text, re.IGNORECASE):
            has_fixed_mobile_bar = True
        if "safe-area-inset" in text:
            has_safe_area = True
        if re.search(r"CopyableValue|navigator\.clipboard|execCommand\(['\"]copy['\"]\)", text):
            has_copyable = True
        if re.search(r"PageTransition|ViewStage|Collapsible|grid-template-rows|grid-rows-\[0fr\]", text):
            has_transition_primitive = True
        if re.search(r"RevealRegion|from-right|from-left|translateX\(", text):
            has_directional_reveal = True
        if re.search(r"useSmoothScroll|SmoothScroll|lenis", text, re.IGNORECASE):
            has_smooth_scroll = True
        if fp.suffix.lower() in {".html", ".jsx", ".tsx", ".vue", ".svelte"} and re.search(r"href=[\"']#[a-zA-Z0-9_-]+[\"']", text):
            has_inpage_anchor_links = True
        if "smoothscroll" in fp.name.lower() and re.search(r"href\^=|a\[href|smoothScrollTo|nav-scroll|getAttribute\(['\"]href['\"]\)", text):
            smooth_scroll_handles_anchors = True
        if fp.suffix.lower() in {".css", ".scss"}:
            sm = re.search(r"scroll-behavior\s*:\s*smooth\b", text, re.IGNORECASE)
            if sm and css_smooth_scroll_loc is None:
                css_smooth_scroll_loc = (rel, _line_of(text, sm.start()))
        if "smoothscroll" in fp.name.lower() and re.search(r"window\.scrollTo\s*\(\s*0\s*,", text):
            wm = re.search(r"window\.scrollTo\s*\(\s*0\s*,", text)
            assert wm is not None
            all_findings.append(Finding(
                "ERROR", "smooth-scroll-missing-instant-behavior", rel, _line_of(text, wm.start()),
                "Inertial rAF `useSmoothScroll` calls `window.scrollTo(0, y)` without `{ top: y, behavior: 'instant' }`.",
                "Use `window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior })` inside rAF and cancel the loop on `pointerdown`/`keydown`/`touchstart`."
            ))
        if re.search(r"BrandLogo", norm_rel) or re.search(r"<BrandLogo\b|export\s+(?:const|function)\s+BrandLogo\b", text):
            has_brand_logo = True
        if Path(rel).name.lower() == "index.html" and re.search(r"rel=[\"']icon[\"'][^>]*image/svg\+xml|image/svg\+xml[^>]*rel=[\"']icon[\"']", text, re.IGNORECASE):
            has_svg_favicon = True
        if re.search(r"--motion-style|--ease-(?:mechanical|terminal|editorial|optical|instrument|expressive|style)|data-motion-style", text):
            has_style_motion_token = True
        sm_attr = re.search(r'data-surface-mode=["\'](operate|experience|read)["\']', text, re.IGNORECASE)
        if sm_attr:
            surface_mode = sm_attr.group(1).lower()
        am_attr = re.search(r'data-audience=["\'](consumer|specialist)["\']', text, re.IGNORECASE)
        if am_attr:
            audience_mode = am_attr.group(1).lower()
        if re.search(r"architectural-editorial|kinetic-expressive", text):
            inferred_experience = True
        if re.search(r"<table\b", text, re.IGNORECASE):
            has_table = True
        if re.search(r"copyColumn|copyAll|TableImport|importCsv|parseCsv|importRows|handleImport", text, re.IGNORECASE):
            has_table_toolkit = True
        if "/ui/" not in norm_rel and fp.suffix.lower() in {".tsx", ".jsx"}:
            copyable_sites += len(re.findall(r"<CopyableValue\b", text))
            lateral_reveal_sites += len(re.findall(r"direction\s*=\s*[\"'`{]?\s*(?:from-left|from-right)", text))
            reveal_item_sites += len(re.findall(r"<RevealItem\b", text))
            qa_state_pat = re.compile(
                r"Trực tuyến|Mất mạng|Mất kết nối|Dữ liệu thực|Đang đồng bộ|Chế độ máy bay|Không có thiết bị|Simulate\s+offline|Simulated\s+state|Giả lập\s+(?:mất mạng|trạng thái|lỗi)",
                re.IGNORECASE,
            )
            qa_drawer_pat = re.compile(
                r"Chế độ xem thử\s+(?:trạng thái|giao diện)|Kiểm thử trạng thái ứng dụng|Xem thử tình huống|Giả lập trạng thái|Giả lập mất mạng|Test state simulator",
                re.IGNORECASE,
            )
            qdm = qa_drawer_pat.search(text)
            if qdm:
                qa_drawer_locs.append((rel, _line_of(text, qdm.start())))
            fname_low = fp.name.lower()
            is_header_component = any(tok in fname_low for tok in ("topbar", "header"))
            header_blocks = list(re.finditer(r"<header\b[^>]*>[\s\S]*?</header>", text, re.IGNORECASE))
            checked_file_as_header = False
            for hb in header_blocks:
                h_txt = hb.group(0)
                h_line = _line_of(text, hb.start())
                h_combos = re.findall(r"<Combobox\b", h_txt)
                if len(h_combos) >= 2:
                    header_combo_locs.append((rel, h_line, len(h_combos)))
                if h_combos:
                    qa_hits = set(m.group(0).lower() for m in qa_state_pat.finditer(h_txt))
                    if len(qa_hits) >= 1:
                        header_qa_locs.append((rel, h_line))
                    else:
                        # Also check options={VAR_NAME} referenced by a header Combobox in the same file
                        for opt_ref in re.findall(r"options\s*=\s*\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}", h_txt):
                            arr_m = re.search(rf"\b{re.escape(opt_ref)}\b\s*(?::[^=]+)?=\s*\[[\s\S]{{0,1200}}?\]", text)
                            if arr_m and len(set(m.group(0).lower() for m in qa_state_pat.finditer(arr_m.group(0)))) >= 2:
                                header_qa_locs.append((rel, h_line))
                                break
            if is_header_component and not header_blocks:
                checked_file_as_header = True
                f_combos = re.findall(r"<Combobox\b", text)
                if len(f_combos) >= 2:
                    header_combo_locs.append((rel, 1, len(f_combos)))
                if f_combos and len(set(m.group(0).lower() for m in qa_state_pat.finditer(text))) >= 2:
                    header_qa_locs.append((rel, 1))
            elif is_header_component and not checked_file_as_header and re.search(r"<Combobox\b", text):
                if len(set(m.group(0).lower() for m in qa_state_pat.finditer(text))) >= 2 and not any(r == rel for r, _ in header_qa_locs):
                    header_qa_locs.append((rel, 1))
        if re.search(r"h-\[100dvh\]|sm:max-w-\[4[0-4]\dpx\]", text):
            is_mobile_shell = True

        # Track duplicated long interactive primitive class strings outside ui/
        if fp.suffix.lower() in {".tsx", ".jsx", ".vue", ".svelte"} and "/ui/" not in norm_rel:
            for cm in re.finditer(r"<(?:button|select|input)\b[^>]*className=[\"']([^\"']{65,})[\"']", text):
                cls = " ".join(cm.group(1).split())
                class_counts[cls] = class_counts.get(cls, 0) + 1
                class_usage.setdefault(cls, set()).add(norm_rel)

    if has_motion and not has_reduced_motion and files:
        all_findings.append(Finding(
            "ERROR", "ignored-reduced-motion", "<project>", 0,
            "Project uses animations/transitions without `prefers-reduced-motion` support.",
            "Add `@media (prefers-reduced-motion: reduce)` in global CSS or `useReducedMotion()`."
        ))

    if has_fixed_mobile_bar and not has_safe_area and files:
        all_findings.append(Finding(
            "WARN", "ios-safe-area-clipping", "<project>", 0,
            "Fixed bottom bar detected without `env(safe-area-inset-bottom)` padding.",
            "Add `padding-bottom: max(16px, env(safe-area-inset-bottom))` to fixed bottom navigation/sheets."
        ))

    # Reusable component primitive check (Rule of 2 / anti copy-paste drift)
    dup_clusters = [
        (cls, cnt, sorted(fset))
        for cls, cnt in class_counts.items()
        for fset in [class_usage[cls]]
        if cnt >= 4 and len(fset) >= 2
    ]
    if dup_clusters:
        top_cls, top_cnt, top_files = sorted(dup_clusters, key=lambda x: -x[1])[0]
        all_findings.append(Finding(
            "WARN", "duplicated-ui-primitive-classes", ", ".join(top_files[:3]), 0,
            f"Found {len(dup_clusters)} duplicated interactive class string(s) (e.g., repeated {top_cnt}x across {len(top_files)} files: '{top_cls[:55]}...').",
            "Extract shared typed primitives (`Button`, `Select`, `Input`, `SegmentedTabs`, `OverlaySheet`) into `src/components/ui/` per `references/reusable-components.md`."
        ))
    elif len([f for f in files if f.suffix.lower() in {".tsx", ".jsx"}]) >= 6 and not has_ui_primitives_dir:
        all_findings.append(Finding(
            "WARN", "missing-ui-primitives-layer", "<project>", 0,
            "Multi-component React app has no shared `components/ui/` primitive layer.",
            "Extract reusable primitives (`Button`, `Combobox`, `Input`, `SegmentedTabs`, `OverlaySurface`, `CopyableValue`, `Collapsible`, `PageTransition`) into `src/components/ui/`."
        ))

    tsx_count = len([f for f in files if f.suffix.lower() in {".tsx", ".jsx", ".vue", ".svelte"}])
    if tsx_count >= 6 and not has_copyable:
        all_findings.append(Finding(
            "WARN", "manual-highlight-only-copy", "<project>", 0,
            "No one-click `CopyableValue` / clipboard copy primitive detected for key data tokens.",
            "Add `ui/CopyableValue` with `Copy->Check` morph and webview-safe fallback for IDs, phones, emails, codes, prices, SKUs, and configs."
        ))
    if tsx_count >= 6 and not has_transition_primitive:
        all_findings.append(Finding(
            "WARN", "instant-snap-page-and-disclosure", "<project>", 0,
            "No `PageTransition` / `Collapsible` smooth disclosure transition primitive detected.",
            "Wrap route/tab switches in `ui/PageTransition` and accordions/groups in `ui/Collapsible` (`grid-template-rows: 0fr->1fr` + opacity)."
        ))
    is_non_operate_mode = surface_mode in ("experience", "read") or (surface_mode is None and inferred_experience)
    if has_table and tsx_count >= 6 and not has_table_toolkit and not is_non_operate_mode:
        all_findings.append(Finding(
            "WARN", "bare-bones-table-without-data-toolkit", "<project>", 0,
            "Operational data table present without component-level Copy Column/All + Export/Import toolkit.",
            "Embed multi-select, Copy Cell/Row/Column/All (TSV/JSON), Export CSV/JSON, and Import CSV/Excel-paste inside reusable `ui/DataTable`."
        ))
    if is_non_operate_mode and has_table_toolkit:
        all_findings.append(Finding(
            "WARN", "admin-chrome-leak-in-experience-mode", "<project>", 0,
            "Enterprise admin `DataTable` toolkit (Copy Column / CSV Import / bulk selection) leaked into a non-Operate (Experience/Read) site.",
            "Replace admin table chrome on customer-facing/editorial tables with a calm, domain-authentic ledger (zero checkboxes, zero CSV import, zero copy-column icons)."
        ))
    is_experience_only = surface_mode == "experience" or (surface_mode is None and inferred_experience)
    if tsx_count >= 6 and has_transition_primitive and is_experience_only and not has_directional_reveal:
        all_findings.append(Finding(
            "WARN", "monotonous-bottom-up-entrance", "<project>", 0,
            "Showcase/Experience page lacks region-specific horizontal/directional choreography (`RevealRegion` `from-left`/`from-right`).",
            "Use `ui/RevealRegion` in Showcase/Brand Presentation zones (top: `from-top`/`fade`, left copy: `from-left`, right hero/media: `from-right`/curtain)."
        ))
    if surface_mode in ("operate", "read") and (lateral_reveal_sites >= 3 or reveal_item_sites >= 3):
        all_findings.append(Finding(
            "WARN", "over-animated-functional-zone", "<project>", 0,
            f"Core Functional/Reading project (`data-surface-mode='{surface_mode}'`) overuses theatrical entrance reveals ({lateral_reveal_sites} lateral slides, {reveal_item_sites} staggered RevealItem cards).",
            "Remove theatrical `from-left`/`from-right` slides and staggered `RevealItem` waterfalls from Core Functional/Reading zones; keep mount immediate or whisper-light (`<= 140ms` fade) and focus smooth motion strictly on page transitions, loading/offline/error states, and user-triggered overlays/controls."
        ))
    if tsx_count >= 6 and not has_smooth_scroll and not is_mobile_shell:
        all_findings.append(Finding(
            "WARN", "missing-smooth-scroll-inertia", "<project>", 0,
            "No desktop inertial smooth-scroll helper (`useSmoothScroll`) detected.",
            "Add lightweight auto-stopping rAF wheel smoothing (`ui/useSmoothScroll.ts`) respecting touch, inner scroll containers, and `prefers-reduced-motion`."
        ))
    copy_cap = 6 if is_non_operate_mode else 18
    if copyable_sites > copy_cap:
        all_findings.append(Finding(
            "WARN", "copy-spam-excessive-usage", "<project>", 0,
            f"`<CopyableValue>` is stamped {copyable_sites} times across views (exceeds {'Experience/Read cap of 6' if is_non_operate_mode else 'Operate cap of 18'}).",
            "Restrict `CopyableValue` strictly to genuine paste targets (Experience/Read: phone, email, address, booking/citation code only; never on service/catalog rows)."
        ))
    if has_smooth_scroll and css_smooth_scroll_loc is not None:
        all_findings.append(Finding(
            "ERROR", "scroll-behavior-smooth-conflict", css_smooth_scroll_loc[0], css_smooth_scroll_loc[1],
            "CSS `scroll-behavior: smooth` conflicts with JS rAF `useSmoothScroll()`/`window.scrollTo()`, freezing or stuttering mouse-wheel scroll.",
            "Remove `scroll-behavior: smooth` from `html`/CSS whenever JS smooth scroll is active, and pass `behavior: 'instant'` to `window.scrollTo` inside rAF."
        ))
    if has_smooth_scroll and has_inpage_anchor_links and not smooth_scroll_handles_anchors:
        all_findings.append(Finding(
            "WARN", "smooth-scroll-missing-anchor-glide", "<project>", 0,
            "Project has `#anchor` navigation links and `useSmoothScroll`, but `useSmoothScroll` does not intercept anchor clicks or provide `smoothScrollTo()`, causing 0ms instant teleports.",
            "Intercept same-page `a[href^='#']` clicks in `useSmoothScroll.ts` to glide smoothly over 480-650ms via eased rAF and emit `super-designer:nav-scroll`."
        ))
    if tsx_count >= 6 and not has_brand_logo:
        all_findings.append(Finding(
            "WARN", "missing-bespoke-brand-logo", "<project>", 0,
            "No custom SVG `<BrandLogo />` component detected in `src/components/ui/BrandLogo.tsx`.",
            "Create a style-matched geometric inline SVG `<BrandLogo />` (3–8 primitives) and sync it as an SVG favicon in `index.html` (`references/brand-logo-and-style-motion.md`)."
        ))
    if tsx_count >= 6 and not has_svg_favicon and any(f.name.lower() == "index.html" for f in files):
        all_findings.append(Finding(
            "WARN", "missing-synced-svg-favicon", "index.html", 1,
            "`index.html` is missing a custom `<link rel=\"icon\" type=\"image/svg+xml\">` matching `<BrandLogo />`.",
            "Embed the project's bespoke SVG brand mark as an inline SVG data-URI favicon in `index.html`."
        ))
    if tsx_count >= 6 and not has_style_motion_token:
        all_findings.append(Finding(
            "WARN", "missing-style-motion-language", "<project>", 0,
            "No unified project Style Motion Archetype token (`--motion-style` / `--ease-mechanical|terminal|editorial|optical|instrument|expressive`) detected.",
            "Lock ONE Style Motion Archetype in `src/index.css` (`references/brand-logo-and-style-motion.md`) so ALL regions & components share one cohesive domain physics."
        ))
    if header_qa_locs:
        qa_rel, qa_line = header_qa_locs[0]
        all_findings.append(Finding(
            "WARN", "developer-qa-chrome-in-header", qa_rel, qa_line,
            "App header exposes a developer/QA state-simulator dropdown (`Trực tuyến / Dữ liệu thực / Mất mạng / Đang đồng bộ...`).",
            "Remove simulated state dropdowns from user headers across ALL platforms; detect real `navigator.onLine` and trigger loading/empty states through genuine user actions (`references/human-first-data-expression.md`)."
        ))
    if qa_drawer_locs:
        qd_rel, qd_line = qa_drawer_locs[0]
        all_findings.append(Finding(
            "WARN", "qa-simulator-drawer-in-user-ui", qd_rel, qd_line,
            "User-facing UI exposes a visible developer/QA test drawer (`Chế độ xem thử / Kiểm thử trạng thái`).",
            "Remove visible QA simulator accordions/drawers from user-facing views; satisfy 5-state coverage through authentic search/filter empty states, real refresh loading, and `navigator.onLine` (`references/human-first-data-expression.md`)."
        ))
    if audience_mode == "consumer" and is_mobile_shell and header_combo_locs:
        c_rel, c_line, c_cnt = header_combo_locs[0]
        all_findings.append(Finding(
            "WARN", "mobile-header-combobox-bloat", c_rel, c_line,
            f"Consumer mobile header stacks {c_cnt} `<Combobox>` controls, crowding the top bar.",
            "Keep consumer mobile headers to One Title + at most One Primary Action (or 1 floating search pill on full-bleed maps); move filters into horizontal chips or a bottom sheet (`references/human-first-data-expression.md`)."
        ))
    elif not is_mobile_shell and any(cnt >= 3 for _, _, cnt in header_combo_locs):
        c_rel, c_line, c_cnt = next((r, l, c) for r, l, c in header_combo_locs if c >= 3)
        all_findings.append(Finding(
            "WARN", "desktop-header-combobox-bloat", c_rel, c_line,
            f"Desktop header stacks {c_cnt} `<Combobox>` dropdowns in the top bar.",
            "Keep desktop headers calm with at most 1–2 genuine user context pickers; move extra filters into the workspace toolbar (`references/human-first-data-expression.md`)."
        ))

    errors = [f for f in all_findings if f.severity == "ERROR"]
    warns = [f for f in all_findings if f.severity == "WARN"]
    return {
        "files_scanned": len(files),
        "error_count": len(errors),
        "warn_count": len(warns),
        "passed": len(errors) == 0,
        "findings": [asdict(f) for f in all_findings],
    }


def run_self_test() -> None:
    bad_tsx = """
    <div className="min-h-screen bg-slate-950 bg-fixed mix-blend-screen">
      <div className="absolute blur-3xl rounded-full bg-purple-500/20" />
      <div className="backdrop-blur-md overflow-y-auto drop-shadow-md drop-shadow-lg" />
      <svg><filter><feGaussianBlur stdDeviation="4" /></filter></svg>
      <h1 className="bg-gradient-to-r from-indigo-500 to-cyan-500">🚀 Supercharge HR</h1>
      <p className="text-slate-400">Use this table below to effortlessly manage John Doe at Acme Corp.</p>
      <span className="text-gray-400">Muted low contrast</span>
      <input className="text-sm border" placeholder="Search" />
      <select className="border"><option>Native</option></select>
      <button className="min-h-[36px] sm:min-h-[30px] transition-[width]">Tab</button>
      <div className="skeleton will-change-transform will-change-transform will-change-transform will-change-transform">
        <div className="animate-pulse h-4" />
        <div className="animate-pulse h-4" />
        <div className="animate-pulse h-4" />
      </div>
      <div className="hover:scale-105 transition-all">
        <div className="w-10 h-10 rounded-xl bg-indigo-50" />
        <div className="w-10 h-10 rounded-xl bg-indigo-50" />
        <div className="w-10 h-10 rounded-xl bg-indigo-50" />
      </div>
      <table>
        <thead><tr>
          <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th>
        </tr></thead>
      </table>
    </div>
    """
    bad_findings = audit_content("Bad.tsx", bad_tsx)
    bad_ids = {f.rule_id for f in bad_findings}
    expected = {
        "ai-purple-gradient-slop",
        "dark-mode-glowing-orbs",
        "table-column-dump",
        "unaligned-proportional-numbers",
        "uncanny-fake-placeholder-data",
        "verbose-or-hype-copy",
        "decorative-emoji-pollution",
        "uniform-radii-shadows-hover-bounce",
        "webkit-100vh-trap",
        "lucide-icon-tinted-box-spam",
        "layout-thrashing-property-animation",
        "low-contrast-muted-grays",
        "webkit-input-auto-zoom",
        "generic-pulse-skeleton",
        "excessive-blur-radius",
        "scrolling-blur-trap",
        "expensive-visual-effect",
        "expensive-svg-filter",
        "expensive-drop-shadow-filter",
        "sub-44px-mobile-touch-target",
        "native-select-webview-snap",
        "will-change-abuse",
    }
    missing = expected - bad_ids
    assert not missing, f"Self-test missed expected rules: {missing}"

    bad_css = """
    .card { transition: box-shadow 200ms ease; backdrop-filter: blur(24px); will-change: all; }
    @keyframes badShim { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
    """
    css_ids = {f.rule_id for f in audit_content("bad.css", bad_css)}
    for req in ("layout-thrashing-property-animation", "repaint-keyframe-animation", "webkit-backdrop-prefix-missing", "excessive-blur-radius", "expensive-visual-effect"):
        assert req in css_ids, f"Self-test missed CSS rule {req}: {css_ids}"

    bad_copyable = '<button className="hover:bg-subtle"><span>Đã sao chép</span></button>'
    copy_ids = {f.rule_id for f in audit_content("CopyableValue.tsx", bad_copyable)}
    assert "copy-icon-hover-background" in copy_ids and "copy-toast-or-badge-spam" in copy_ids, f"Self-test missed copyable checks: {copy_ids}"

    bad_badge = '<span className="rounded-full py-0.5 leading-tight">Ổn định</span>'
    badge_ids = {f.rule_id for f in audit_content("StatusBadge.tsx", bad_badge)}
    assert "diacritic-tight-badge-clipping" in badge_ids, f"Self-test missed diacritic badge check: {badge_ids}"

    bad_html = '<meta name="viewport" content="width=device-width, initial-scale=1.0">'
    html_ids = {f.rule_id for f in audit_content("index.html", bad_html)}
    assert "ios-safe-area-viewport-fit" in html_ids, f"Self-test missed viewport-fit check: {html_ids}"

    bad_modal = 'if (!product) { return (<OverlaySheet open={false} onClose={onClose} title="Detail"><div /></OverlaySheet>); }'
    modal_ids = {f.rule_id for f in audit_content("ProductModal.tsx", bad_modal)}
    assert "empty-overlay-exit-shell" in modal_ids, f"Self-test missed empty-overlay-exit-shell: {modal_ids}"

    bad_header = 'export function TopHeader(){ if (y > lastY + 18) setHidden(true); return <header />; }'
    hdr_ids = {f.rule_id for f in audit_content("TopHeader.tsx", bad_header)}
    assert "hair-trigger-header-hide" in hdr_ids, f"Self-test missed hair-trigger-header-hide: {hdr_ids}"

    bad_tw = '<div className="transition-transform transition-opacity duration-200" />'
    tw_ids = {f.rule_id for f in audit_content("OverlaySurface.tsx", bad_tw)}
    assert "tailwind-duplicate-transition-override" in tw_ids, f"Self-test missed duplicate transition check: {tw_ids}"

    bad_portal = '<div style={{ transform: `translate3d(${x}px, ${y}px, 0)` }} className="fixed top-0 left-0 item-enter" />'
    pt_ids = {f.rule_id for f in audit_content("HoverInspectCard.tsx", bad_portal)}
    assert "portal-transform-keyframe-conflict" in pt_ids, f"Self-test missed portal transform conflict: {pt_ids}"

    bad_hover = '<div data-popover="hover-preview" />'
    hv_ids = {f.rule_id for f in audit_content("Card.tsx", bad_hover)}
    assert "floating-hover-card-on-grid" in hv_ids, f"Self-test missed floating-hover-card-on-grid: {hv_ids}"

    bad_aww = '<div className="cursor-none font-thin" style={{ fontVariationSettings: `\'wght\' ${window.scrollY}` }} />'
    aww_ids = {f.rule_id for f in audit_content("Aww.tsx", bad_aww)}
    for req in ("awwwards-custom-cursor-hijack", "awwwards-hairline-font-weight", "awwwards-scroll-font-morph-reflow"):
        assert req in aww_ids, f"Self-test missed Awwwards ban {req}: {aww_ids}"

    bad_gf = '<link href="https://fonts.googleapis.com/css2?family=Lora:ital,opsz,wght@0,6..72,400..600&display=swap" rel="stylesheet" />'
    gf_ids = {f.rule_id for f in audit_content("index.html", bad_gf)}
    assert "google-fonts-invalid-opsz-axis" in gf_ids, f"Self-test missed google-fonts-invalid-opsz-axis: {gf_ids}"

    good_gf = '<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..600&family=Lora:wght@400..600&display=swap" rel="stylesheet" />'
    assert "google-fonts-invalid-opsz-axis" not in {f.rule_id for f in audit_content("index.html", good_gf)}, "False positive on valid Newsreader opsz + Lora wght"

    good_tsx = """
    <main className="min-h-[100svh] bg-stone-50 text-stone-900">
      <input className="text-base sm:text-sm border" placeholder="Tìm nhân viên" />
      <table className="tabular-nums">
        <thead className="sticky top-0 bg-white">
          <tr><th>Nhân viên</th><th>Cấp bậc</th><th>Ca làm</th><th className="text-right">Giờ công</th><th>Trạng thái</th></tr>
        </thead>
        <tbody>
          <tr><td>Nguyễn Minh Khôi</td><td>L4 · Manager</td><td>08:00–17:30</td><td className="text-right">8h 15m</td><td>Đúng giờ</td></tr>
        </tbody>
      </table>
    </main>
    """
    good_findings = audit_content("Good.tsx", good_tsx)
    assert len(good_findings) == 0, f"Self-test false positives on clean file: {good_findings}"

    # Project-level checks: scroll-behavior conflict, instant behavior, brand logo, favicon & style motion
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "src" / "components" / "ui").mkdir(parents=True)
        (root / "index.html").write_text('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">', encoding="utf-8")
        (root / "src" / "index.css").write_text("html { scroll-behavior: smooth; }\n@media (prefers-reduced-motion: reduce) {}", encoding="utf-8")
        (root / "src" / "components" / "ui" / "useSmoothScroll.ts").write_text(
            "export function useSmoothScroll() { window.scrollTo(0, 100); }", encoding="utf-8"
        )
        for i in range(6):
            (root / "src" / f"View{i}.tsx").write_text(
                "import { useSmoothScroll } from './components/ui/useSmoothScroll';\nexport const V = () => <a href=\"#story\">Go</a>;", encoding="utf-8"
            )
        proj_ids = {f["rule_id"] for f in audit_project(root)["findings"]}
        for req in (
            "scroll-behavior-smooth-conflict",
            "smooth-scroll-missing-instant-behavior",
            "smooth-scroll-missing-anchor-glide",
            "missing-bespoke-brand-logo",
            "missing-synced-svg-favicon",
            "missing-style-motion-language",
        ):
            assert req in proj_ids, f"Self-test missed project rule {req}: {proj_ids}"

    # Verify Experience mode catches admin table leak and allows clean editorial tables without toolkit
    with tempfile.TemporaryDirectory() as tmp2:
        root2 = Path(tmp2)
        (root2 / "src" / "components" / "ui").mkdir(parents=True)
        (root2 / "index.html").write_text(
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
            '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg/>">', encoding="utf-8"
        )
        (root2 / "src" / "index.css").write_text(":root { --motion-style: architectural-editorial; }\n@media (prefers-reduced-motion: reduce) {}", encoding="utf-8")
        (root2 / "src" / "components" / "ui" / "BrandLogo.tsx").write_text("export const BrandLogo = () => <svg />;", encoding="utf-8")
        (root2 / "src" / "components" / "ui" / "useSmoothScroll.ts").write_text("export function useSmoothScroll() { document.querySelectorAll('a[href^=\"#\"]'); }", encoding="utf-8")
        for i in range(6):
            (root2 / "src" / f"View{i}.tsx").write_text(
                "export const V = () => <div data-surface-mode='experience'><table className='tabular-nums'><tbody><tr><td>A</td></tr></tbody></table></div>;",
                encoding="utf-8",
            )
        clean_exp_ids = {f["rule_id"] for f in audit_project(root2)["findings"]}
        assert "bare-bones-table-without-data-toolkit" not in clean_exp_ids, f"False positive admin table prompt in Experience mode: {clean_exp_ids}"
        (root2 / "src" / "Leak.tsx").write_text("export const L = () => <button onClick={() => copyColumn()}>Import CSV TableImport</button>;", encoding="utf-8")
        leak_ids = {f["rule_id"] for f in audit_project(root2)["findings"]}
        assert "admin-chrome-leak-in-experience-mode" in leak_ids, f"Self-test missed admin-chrome-leak-in-experience-mode: {leak_ids}"

    # Verify Zone-Purpose Motion: quiet Operate/Read passes without lateral reveals; over-animated Operate/Read is flagged
    with tempfile.TemporaryDirectory() as tmp3:
        root3 = Path(tmp3)
        (root3 / "src" / "components" / "ui").mkdir(parents=True)
        (root3 / "index.html").write_text(
            '<html data-surface-mode="operate"><head>'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
            '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg/>"></head></html>', encoding="utf-8"
        )
        (root3 / "src" / "index.css").write_text(":root { --motion-style: operational-instrument; }\n@media (prefers-reduced-motion: reduce) {}", encoding="utf-8")
        (root3 / "src" / "components" / "ui" / "BrandLogo.tsx").write_text("export const BrandLogo = () => <svg />;", encoding="utf-8")
        (root3 / "src" / "components" / "ui" / "PageTransition.tsx").write_text("export const PageTransition = () => <div className='h-[100dvh]' />;", encoding="utf-8")
        (root3 / "src" / "components" / "ui" / "CopyableValue.tsx").write_text("export const CopyableValue = () => <span />;", encoding="utf-8")
        for i in range(6):
            (root3 / "src" / f"Screen{i}.tsx").write_text("export const S = () => <PageTransition />;", encoding="utf-8")
        quiet_op_ids = {f["rule_id"] for f in audit_project(root3)["findings"]}
        assert "monotonous-bottom-up-entrance" not in quiet_op_ids, f"False positive lateral reveal forced on Operate app: {quiet_op_ids}"
        assert "over-animated-functional-zone" not in quiet_op_ids, f"False positive over-animated warning on quiet Operate app: {quiet_op_ids}"
        assert "missing-smooth-scroll-inertia" not in quiet_op_ids, f"False positive desktop smooth-scroll forced on mobile shell: {quiet_op_ids}"
        (root3 / "src" / "Noisy.tsx").write_text(
            "export const N = () => <><RevealRegion direction='from-left' /><RevealRegion direction='from-right' /><RevealRegion direction='from-left' /></>;",
            encoding="utf-8",
        )
        noisy_ids = {f["rule_id"] for f in audit_project(root3)["findings"]}
        assert "over-animated-functional-zone" in noisy_ids, f"Self-test missed over-animated-functional-zone: {noisy_ids}"

    # Verify Human-First Universal Checks (Mobile, Web, Desktop): QA header, QA drawer, mobile >=2 & desktop >=3 comboboxes
    with tempfile.TemporaryDirectory() as tmp4:
        root4 = Path(tmp4)
        (root4 / "src" / "components" / "ui").mkdir(parents=True)
        (root4 / "index.html").write_text(
            '<html data-surface-mode="operate" data-audience="consumer"><head>'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
            '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg/>"></head></html>', encoding="utf-8"
        )
        (root4 / "src" / "index.css").write_text(":root { --motion-style: operational-instrument; }\n@media (prefers-reduced-motion: reduce) {}", encoding="utf-8")
        (root4 / "src" / "components" / "ui" / "BrandLogo.tsx").write_text("export const BrandLogo = () => <svg />;", encoding="utf-8")
        (root4 / "src" / "components" / "ui" / "PageTransition.tsx").write_text("export const PageTransition = () => <div className='h-[100dvh]' />;", encoding="utf-8")
        (root4 / "src" / "components" / "ui" / "CopyableValue.tsx").write_text("export const CopyableValue = () => <span />;", encoding="utf-8")
        (root4 / "src" / "CleanHeader.tsx").write_text(
            "export const CleanHeader = () => <header><h1>Trạm Xanh</h1><button>Vị trí</button></header>;",
            encoding="utf-8",
        )
        clean_consumer_ids = {f["rule_id"] for f in audit_project(root4)["findings"]}
        assert "developer-qa-chrome-in-header" not in clean_consumer_ids, f"False positive QA header on clean header: {clean_consumer_ids}"
        assert "qa-simulator-drawer-in-user-ui" not in clean_consumer_ids, f"False positive QA drawer on clean UI: {clean_consumer_ids}"
        assert "mobile-header-combobox-bloat" not in clean_consumer_ids, f"False positive combobox bloat on clean header: {clean_consumer_ids}"
        (root4 / "src" / "TopBar.tsx").write_text(
            "const NET_OPTS = [{ label: 'Dữ liệu thực' }, { label: 'Mất kết nối' }];\n"
            "export const TopBar = () => <header><Combobox options={NET_OPTS} /><Combobox options={[]} /></header>;",
            encoding="utf-8",
        )
        (root4 / "src" / "Settings.tsx").write_text(
            "export const Settings = () => <section><details><summary>Chế độ xem thử trạng thái</summary></details></section>;",
            encoding="utf-8",
        )
        bad_consumer_ids = {f["rule_id"] for f in audit_project(root4)["findings"]}
        assert "developer-qa-chrome-in-header" in bad_consumer_ids, f"Self-test missed developer-qa-chrome-in-header: {bad_consumer_ids}"
        assert "qa-simulator-drawer-in-user-ui" in bad_consumer_ids, f"Self-test missed qa-simulator-drawer-in-user-ui: {bad_consumer_ids}"
        assert "mobile-header-combobox-bloat" in bad_consumer_ids, f"Self-test missed mobile-header-combobox-bloat: {bad_consumer_ids}"

    with tempfile.TemporaryDirectory() as tmp5:
        root5 = Path(tmp5)
        (root5 / "src" / "components" / "ui").mkdir(parents=True)
        (root5 / "index.html").write_text(
            '<html data-surface-mode="operate" data-audience="specialist"><head>'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
            '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg/>"></head></html>', encoding="utf-8"
        )
        (root5 / "src" / "index.css").write_text(":root { --motion-style: operational-instrument; }\n@media (prefers-reduced-motion: reduce) {}", encoding="utf-8")
        (root5 / "src" / "components" / "ui" / "BrandLogo.tsx").write_text("export const BrandLogo = () => <svg />;", encoding="utf-8")
        (root5 / "src" / "TopBar.tsx").write_text(
            "export const TopBar = () => <header><Combobox options={[]} /><Combobox options={[]} /></header>;",
            encoding="utf-8",
        )
        clean_desk_ids = {f["rule_id"] for f in audit_project(root5)["findings"]}
        assert "desktop-header-combobox-bloat" not in clean_desk_ids, f"False positive desktop combobox bloat on 2 pickers: {clean_desk_ids}"
        (root5 / "src" / "TopBar.tsx").write_text(
            "export const TopBar = () => <header><Combobox options={[]} /><Combobox options={[]} /><Combobox options={[]} /></header>;",
            encoding="utf-8",
        )
        bad_desk_ids = {f["rule_id"] for f in audit_project(root5)["findings"]}
        assert "desktop-header-combobox-bloat" in bad_desk_ids, f"Self-test missed desktop-header-combobox-bloat: {bad_desk_ids}"

    print(f"SELF-TEST PASSED: caught all {len(expected) + 26} static, universal human-first, zone-motion, scroll, surface-mode, overlay, header & brand-logo rules with 0 false positives on clean UI.")


def main() -> int:
    if "--self-test" in sys.argv:
        run_self_test()
        return 0
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    as_json = "--json" in sys.argv
    if not args:
        print("Usage: python audit_ui.py <target_dir_or_file> [--json] | --self-test", file=sys.stderr)
        return 2
    target = Path(args[0]).resolve()
    if not target.exists():
        print(f"Target not found: {target}", file=sys.stderr)
        return 2

    report = audit_project(target)
    if as_json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(f"Super-Designer UI Audit: {report['files_scanned']} file(s) scanned | "
              f"{report['error_count']} ERROR(s), {report['warn_count']} WARN(s)")
        for f in report["findings"]:
            loc = f"{f['file']}:{f['line']}" if f["line"] else f["file"]
            print(f"  [{f['severity']}] {f['rule_id']} ({loc}): {f['message']}")
            print(f"          Fix: {f['fix']}")
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
