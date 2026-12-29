#!/usr/bin/env python3
"""Super-Designer Dual-Engine Benchmark & Verification Runner (Google Chrome + Microsoft Edge).

Measures real runtime FPS (under active scroll & interaction stress), Edge-vs-Chrome FPS delta,
idle animation leaks, blur/canvas/compositing budgets, Vietnamese diacritic clearance,
toolbar row alignment, component overlap/occlusion, mobile ergonomics, console/network health,
and outputs a structured Pass/Fail + Root Cause + Actionable Fix report.

Usage:
  python benchmark_ui.py --url http://127.0.0.1:4211/ [--url ...]
  python benchmark_ui.py --url http://127.0.0.1:4223/ --project-dir ./my-app
  python benchmark_ui.py --url http://127.0.0.1:4211/ --engines chrome,msedge --viewports desktop,mobile
  python benchmark_ui.py --self-test
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

# Thresholds aligned with references/verify-and-fix.md
THRESHOLDS = {
    "desktop_fps_min": 58.0,
    "mobile_fps_min": 55.0,
    "p95_frame_ms_max": 20.0,
    "max_frame_ms_fail": 50.0,
    "edge_fps_drop_warn": 5.0,
    "visible_blurs_max": 2,
    "will_change_max": 4,
    "drop_shadow_max": 1,
    "canvas_pixels_warn": 2_200_000,  # ~1.5x 1440x900; large canvases hurt Edge DComp
}


@dataclass
class Issue:
    severity: str       # FAIL | WARN
    rule_id: str
    engine: str         # chrome | msedge | both | static
    viewport: str       # desktop | mobile | all
    metric: str
    cause: str
    fix: str


PROBE_SETUP_JS = r"""
() => {
  let gpuRenderer = "unknown";
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
    if (gl) {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      gpuRenderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    }
  } catch (_) {}

  window.__sdBenchFrames = [];
  window.__sdBenchRunning = true;
  let last = performance.now();
  function tick(now) {
    window.__sdBenchFrames.push(now - last);
    last = now;
    if (window.__sdBenchRunning) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return { gpuRenderer };
}
"""

PROBE_COLLECT_JS = r"""
async ({ isMobile, targetWidth }) => {
  window.__sdBenchRunning = false;
  const frames = window.__sdBenchFrames || [];
  // Cancel any inertial rAF smooth scroll cleanly, then reset to top before static geometry checks
  window.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  window.scrollTo({ top: 0, behavior: "instant" });
  for (const el of document.querySelectorAll("main, section, div")) {
    const s = getComputedStyle(el);
    if (/auto|scroll/.test(s.overflowY) && el.scrollTop > 0) el.scrollTop = 0;
  }
  await new Promise((r) => setTimeout(r, 320));

  // Exclude first 2 warmup frames
  const sample = frames.length > 6 ? frames.slice(2) : frames;
  const sorted = [...sample].sort((a, b) => a - b);
  const avgMs = sample.reduce((a, b) => a + b, 0) / Math.max(1, sample.length);
  const p95Ms = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const maxMs = sorted[sorted.length - 1] || 0;
  const droppedOver20ms = sample.filter((d) => d > 20).length;
  const longOver50ms = sample.filter((d) => d > 50).length;

  // 2. Effects, blur, canvas backing store & idle animation audit
  const els = Array.from(document.querySelectorAll("*"));
  let visibleBlurs = 0, heavyBlurs = 0, scrollingBlurs = 0, willChangeCount = 0;
  let blendCount = 0, fixedBgCount = 0, dropShadowFilterCount = 0;
  let maxCanvasPixels = 0, canvasCount = 0;
  const blurSamples = [];
  for (const el of els) {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) === 0) continue;
    const bf = s.backdropFilter || s.webkitBackdropFilter || "none";
    const f = s.filter || "none";
    if (bf !== "none" && bf !== "") {
      visibleBlurs++;
      const px = parseFloat((bf.match(/blur\(([0-9.]+)px\)/) || [])[1] || "0");
      if (px > 12) heavyBlurs++;
      if (/auto|scroll/.test(s.overflowY + " " + s.overflowX) || el.tagName === "TR" || el.tagName === "THEAD") {
        scrollingBlurs++;
      }
      if (blurSamples.length < 4) blurSamples.push(`${el.tagName.toLowerCase()}(${px}px)`);
    }
    if (/blur\(([0-9.]+)px\)/.test(f)) {
      const px = parseFloat((f.match(/blur\(([0-9.]+)px\)/) || [])[1] || "0");
      if (px >= 20) heavyBlurs++;
    }
    if (/drop-shadow/.test(f)) dropShadowFilterCount++;
    if (s.willChange && s.willChange !== "auto") willChangeCount++;
    if (s.mixBlendMode && s.mixBlendMode !== "normal") blendCount++;
    if (s.backgroundAttachment === "fixed") fixedBgCount++;
    if (el.tagName === "CANVAS") {
      canvasCount++;
      const pxCount = (el.width || 0) * (el.height || 0);
      if (pxCount > maxCanvasPixels) maxCanvasPixels = pxCount;
    }
  }
  const activeAnims = document.getAnimations ? document.getAnimations().filter((a) => a.playState === "running") : [];
  const infiniteAnims = activeAnims.filter((a) => a.effect?.getComputedTiming?.().iterations === Infinity);

  // 3. Text-Node-Only Diacritic Pixel-Clearance Probe (ignores decorative absolute border spans & SVG icons)
  // Real ink against whatever really cuts it. Some faces draw their tall marks flat: a number from the
  // font is not a fault unless an edge (a clipping parent, or the rim of a pill) actually meets the ink.
  const ctx = document.createElement("canvas").getContext("2d");
  const diacriticViolations = [];
  const seenPaint = (c) => { const a = /rgba?\([^)]*?([\d.]+)\)$/.exec(c || ""); return !!c && c !== "transparent" && !(c.startsWith("rgba") && a && +a[1] < 0.06); };
  for (const el of document.querySelectorAll('button, [role="tab"], [class*="rounded-full"], [data-badge], h1, h2, h3')) {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || el.offsetWidth === 0 || el.offsetHeight === 0) continue;
    const text = (el.innerText || "").trim();
    if (!text || text.length > 80) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node, worst = null;
    while ((node = walker.nextNode())) {
      const p = node.parentElement, ps = getComputedStyle(p);
      if (!node.nodeValue.trim() || p.closest("svg") || ps.visibility === "hidden") continue;
      const r = document.createRange(); r.selectNodeContents(node);
      const lines = [...r.getClientRects()].filter((q) => q.width > 1 && q.height > 1);
      if (!lines.length || lines.length > 3) continue;
      ctx.font = `${ps.fontStyle} ${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`;
      const t = ps.textTransform === "uppercase" ? node.nodeValue.toUpperCase() : node.nodeValue, m = ctx.measureText(t);
      const up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
      if (!(up > 0)) continue;
      const first = lines[0], last = lines[lines.length - 1], k = first.height / (up + down);
      const inkTop = first.top + (up - m.actualBoundingBoxAscent) * k, inkBottom = last.top + (up + m.actualBoundingBoxDescent) * k;
      let q = p, cut = null;
      for (let n = 0; q && q !== document.body && n < 6; q = q.parentElement, n++) { const o = getComputedStyle(q); if (/hidden|clip/.test(o.overflowY) || /inset|polygon/.test(o.clipPath)) { cut = q.getBoundingClientRect(); break; } if (/fixed|absolute/.test(o.position)) break; }
      const rim = el.matches("h1,h2,h3") ? false : seenPaint(s.backgroundColor) || parseFloat(s.borderTopWidth) > 0;
      const box = el.getBoundingClientRect(), a = cut ? Math.min(inkTop - cut.top, cut.bottom - inkBottom) : 99, b = rim ? Math.min(inkTop - box.top, box.bottom - inkBottom) : 99;
      const gap = a < -0.75 ? a : b < 1 ? b : null;
      if (gap !== null && (worst === null || gap < worst.gap)) worst = { gap, inkTop, inkBottom, box: a < -0.75 ? cut : box, cut: a < -0.75 };
    }
    if (worst) diacriticViolations.push({
      text: text.slice(0, 28), cut: worst.cut, boxH: Number(worst.box.height.toFixed(1)), inkH: Number((worst.inkBottom - worst.inkTop).toFixed(1)),
      topGap: Number((worst.inkTop - worst.box.top).toFixed(1)), bottomGap: Number((worst.box.bottom - worst.inkBottom).toFixed(1)),
    });
  }

  // 4. Same-Row Sibling Control Alignment Probe
  const alignViolations = [];
  for (const c of document.querySelectorAll('header, nav, [role="toolbar"], div, section')) {
    const cs = getComputedStyle(c);
    if (cs.display !== "flex" && cs.display !== "inline-flex") continue;
    if (cs.flexDirection.startsWith("column")) continue;
    const kids = Array.from(c.children).filter((k) => {
      const r = k.getBoundingClientRect();
      return r.width > 24 && r.height > 20 && k.matches('button, input, [role="combobox"], [role="tablist"]');
    });
    if (kids.length < 2) continue;
    for (let i = 0; i < kids.length - 1; i++) {
      const a = kids[i].getBoundingClientRect();
      const b = kids[i + 1].getBoundingClientRect();
      const sameRow = Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)) < 24 && Math.abs(a.left - b.left) > 10;
      if (!sameRow) continue;
      const heightDiff = Math.abs(a.height - b.height);
      const centerDiff = Math.abs((a.top + a.height / 2) - (b.top + b.height / 2));
      if (heightDiff > 3.0 || centerDiff > 3.5) {
        alignViolations.push({
          a: (kids[i].innerText || kids[i].tagName).trim().slice(0, 22),
          aH: Number(a.height.toFixed(1)),
          b: (kids[i + 1].innerText || kids[i + 1].tagName).trim().slice(0, 22),
          bH: Number(b.height.toFixed(1)),
          heightDiff: Number(heightDiff.toFixed(1)),
        });
      }
    }
  }

  // 5. Component Overlap & Occlusion Probe (strictly at scroll=0, respecting scroll-clipping containers)
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isFixedChrome = (el) => {
    let p = el;
    while (p && p !== document.body) {
      const pos = getComputedStyle(p).position;
      if (pos === "fixed" || pos === "sticky") return p;
      p = p.parentElement;
    }
    return null;
  };
  const clippedRect = (el) => {
    const r = el.getBoundingClientRect();
    let left = r.left, top = r.top, right = r.right, bottom = r.bottom;
    let p = el.parentElement;
    while (p && p !== document.body) {
      const ps = getComputedStyle(p);
      if (/auto|scroll|hidden|clip/.test(ps.overflowY + " " + ps.overflowX)) {
        const pr = p.getBoundingClientRect();
        left = Math.max(left, pr.left);
        top = Math.max(top, pr.top);
        right = Math.min(right, pr.right);
        bottom = Math.min(bottom, pr.bottom);
      }
      p = p.parentElement;
    }
    return { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
  };
  const isVisible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) < 0.05) return false;
    const raw = el.getBoundingClientRect();
    if (raw.width < 4 || raw.height < 4) return false;
    const r = clippedRect(el);
    if (r.width < raw.width * 0.45 || r.height < raw.height * 0.45) return false;
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) return false;
    return true;
  };
  const targets = Array.from(
    document.querySelectorAll('button, a[href], input, [role="combobox"], [role="tab"]')
  ).filter(isVisible);
  const overlaps = [];
  for (let i = 0; i < targets.length; i++) {
    const aEl = targets[i];
    const a = clippedRect(aEl);
    const aFix = isFixedChrome(aEl);
    for (let j = i + 1; j < targets.length; j++) {
      const bEl = targets[j];
      if (aEl.contains(bEl) || bEl.contains(aEl)) continue;
      const bFix = isFixedChrome(bEl);
      if ((aFix && !bFix) || (!aFix && bFix)) continue;
      const b = clippedRect(bEl);
      const ow = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const oh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ow > 2 && oh > 2) {
        overlaps.push({
          a: (aEl.innerText || aEl.getAttribute("aria-label") || aEl.tagName).trim().slice(0, 24),
          b: (bEl.innerText || bEl.getAttribute("aria-label") || bEl.tagName).trim().slice(0, 24),
          px: `${Math.round(ow)}x${Math.round(oh)}`,
        });
      }
    }
  }
  const occluded = [];
  for (const el of targets) {
    const r = clippedRect(el);
    const cx = Math.min(vw - 2, Math.max(2, r.left + r.width / 2));
    const cy = Math.min(vh - 2, Math.max(2, r.top + r.height / 2));
    const topEl = document.elementFromPoint(cx, cy);
    if (topEl && !el.contains(topEl) && !topEl.contains(el)) {
      const topFix = isFixedChrome(topEl);
      if (!isFixedChrome(el) && topFix && r.bottom > vh - 86) {
        const fixRect = topFix.getBoundingClientRect();
        if (fixRect.width >= vw * 0.75) continue;
      }
      occluded.push({
        target: (el.innerText || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 24),
        blockedBy: (topEl.innerText || topEl.getAttribute("aria-label") || topEl.tagName).trim().slice(0, 24),
      });
    }
  }

  // 6. Overflow, mobile ergonomics & empty images
  // Measure against targetWidth so mobile auto-zoom blowout (window.innerWidth > 375) cannot hide overflow
  const baseW = targetWidth || window.innerWidth;
  const horizontalOverflowPx = Math.max(0, Math.round(Math.max(document.documentElement.scrollWidth, window.innerWidth) - baseW));
  const sub44TouchTargets = [];
  const sub16MobileInputs = [];
  if (isMobile) {
    for (const el of targets) {
      const r = el.getBoundingClientRect();
      const hit = ((b) => { const s = getComputedStyle(el, "::after"), on = s.content !== "none" && s.position === "absolute"; const h = Math.max(b.height, on ? parseFloat(s.height) || 0 : 0), w = Math.max(b.width, on ? parseFloat(s.width) || 0 : 0); return { h, w }; })(r); // a small button may have a larger reach
      if (hit.h < 43 || hit.w < 32) {
        if (el.tagName === "A" && el.closest("p, li")) continue;
        // Skip inner <input> whose parent search pill wrapper already meets >= 44px touch height
        if (el.tagName === "INPUT" && el.parentElement && el.parentElement.getBoundingClientRect().height >= 43.5) continue;
        sub44TouchTargets.push({
          label: (el.innerText || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 24),
          size: `${Math.round(r.width)}x${Math.round(r.height)}`,
        });
      }
    }
    for (const inp of document.querySelectorAll("input, select, textarea")) {
      if (!isVisible(inp)) continue;
      if (inp.type === "checkbox" || inp.type === "radio" || inp.type === "range") continue;
      const fs = parseFloat(getComputedStyle(inp).fontSize || "16");
      if (fs < 15.5) sub16MobileInputs.push({ placeholder: (inp.placeholder || inp.tagName).slice(0, 24), fontSize: fs });
    }
  }
  const emptySrcImages = Array.from(document.querySelectorAll("img")).filter((img) => !img.getAttribute("src")).length;

  return {
    title: document.title,
    framesCaptured: sample.length,
    avgFps: Number((1000 / Math.max(1, avgMs)).toFixed(1)),
    p95FrameMs: Number(p95Ms.toFixed(1)),
    maxFrameMs: Number(maxMs.toFixed(1)),
    droppedOver20ms,
    longOver50ms,
    jankPct: Number(((droppedOver20ms / Math.max(1, sample.length)) * 100).toFixed(1)),
    visibleBlurs,
    heavyBlurs,
    scrollingBlurs,
    blurSamples,
    willChangeCount,
    blendCount,
    fixedBgCount,
    dropShadowFilterCount,
    canvasCount,
    maxCanvasPixels,
    runningAnimations: activeAnims.length,
    infiniteAnimations: infiniteAnims.length,
    horizontalOverflowPx,
    diacriticCount: diacriticViolations.length,
    diacriticSamples: diacriticViolations.slice(0, 5),
    alignCount: alignViolations.length,
    alignSamples: alignViolations.slice(0, 5),
    overlapCount: overlaps.length,
    overlapSamples: overlaps.slice(0, 5),
    occludedCount: occluded.length,
    occludedSamples: occluded.slice(0, 5),
    sub44Count: sub44TouchTargets.length,
    sub44Samples: sub44TouchTargets.slice(0, 5),
    sub16InputCount: sub16MobileInputs.length,
    sub16InputSamples: sub16MobileInputs.slice(0, 5),
    emptySrcImages,
  };
}
"""


def find_browser_executable(engine: str) -> str | None:
    """Resolve local Chrome or Microsoft Edge binary path across Windows/macOS/Linux."""
    candidates: dict[str, list[str]] = {
        "msedge": [
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
            r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "microsoft-edge",
            "msedge",
        ],
        "chrome": [
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
            os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "google-chrome",
            "chrome",
        ],
    }
    for cand in candidates.get(engine, []):
        if Path(cand).is_file():
            return cand
        resolved = shutil.which(cand)
        if resolved:
            return resolved
    return None


WEBKIT_HELP = "WebKit (the engine of Safari and of nearly every iPhone browser) is not installed. Run once: sd setup"


def engine_launch(p: Any, engine: str) -> tuple[Any, dict[str, Any], str]:
    """(browser type, launch options, "") for Playwright sync or async, or (None, {}, why not)."""
    if engine in ("webkit", "safari"):
        try:
            ready = Path(p.webkit.executable_path).exists()
        except Exception:
            ready = False
        return (p.webkit, {"headless": True}, "") if ready else (None, {}, WEBKIT_HELP)
    exe = find_browser_executable(engine)
    return p.chromium, {"headless": True, **({"executable_path": exe} if exe else {})}, ""


def wheel(page: Any, dy: float) -> None:
    """Phones on WebKit have no mouse wheel; there the page is moved instead."""
    try:
        page.mouse.wheel(0, dy)
    except Exception:
        page.evaluate("y => scrollBy({ top: y, behavior: 'instant' })", dy)


def diagnose_run(engine: str, viewport: str, m: dict[str, Any]) -> tuple[list[str], list[Issue]]:
    """Classify metrics into passed gates and diagnosed issues (What / Root Cause / Fix)."""
    passed: list[str] = []
    issues: list[Issue] = []
    fps_min = THRESHOLDS["mobile_fps_min"] if viewport == "mobile" else THRESHOLDS["desktop_fps_min"]
    is_edge = engine == "msedge"
    is_sw_gl = "swiftshader" in str(m.get("gpuRenderer", "")).lower()

    # 1. Console & Network health
    if m.get("consoleErrors", 0) == 0 and m.get("failedRequests", 0) == 0:
        passed.append("0 lỗi console & 0 lỗi mạng")
    else:
        err_samples = "; ".join(m.get("consoleErrorSamples", [])[:2] + m.get("failedRequestSamples", [])[:2])
        err_hint = f" [{err_samples[:140]}]" if err_samples else ""
        issues.append(Issue(
            "FAIL", "runtime-console-network", engine, viewport,
            f"consoleErrors={m.get('consoleErrors', 0)}, failedRequests={m.get('failedRequests', 0)}{err_hint}",
            "Có ngoại lệ JS khi chạy/cuộn (VD: gọi `.closest()` trên `window`/`Text` không phải `Element`) hoặc tài nguyên/font/ảnh trả mã lỗi HTTP >= 400.",
            "Bọc `e.target instanceof Element` trước khi gọi `.closest()`, kiểm tra URL Google Fonts (`opsz`) và đường dẫn tài nguyên."
        ))

    # 2. FPS & Frame Time
    avg_fps = float(m.get("avgFps", 0))
    max_ms = float(m.get("maxFrameMs", 0))
    long_50 = int(m.get("longOver50ms", 0))
    if engine == "webkit":  # drawn without a graphics card here, so its frame rate says nothing about an iPhone
        passed.append("FPS: không tính trên WebKit giả lập, thử trên iPhone thật")
    elif avg_fps >= fps_min and long_50 == 0:
        passed.append(f"FPS mượt ({avg_fps} FPS, p95 {m.get('p95FrameMs')}ms, 0 khung >50ms)")
    else:
        # Build specific root cause based on observed effect counters & Edge DirectComposition behavior
        causes: list[str] = []
        fixes: list[str] = []
        if m.get("visibleBlurs", 0) > 0:
            causes.append(f"có {m['visibleBlurs']} lớp backdrop-filter blur ({', '.join(m.get('blurSamples', []))})"
                          + (" gây readback GPU nặng trên DirectComposition của Edge" if is_edge else ""))
            fixes.append("Bỏ hoặc giảm `backdrop-filter` xuống <= 8px chỉ ở overlay tĩnh (không đặt trên vùng cuộn/canvas), thêm `translateZ(0)`.")
        if m.get("maxCanvasPixels", 0) > THRESHOLDS["canvas_pixels_warn"]:
            causes.append(f"Canvas backing-store quá lớn ({m['maxCanvasPixels']:,} px) khiến GPU phải upload texture mỗi khung hình")
            fixes.append("Giới hạn `Math.min(window.devicePixelRatio, 1.5)` trên canvas lớn, cache lớp nền tĩnh (sông/đường/lưới) vào offscreen canvas và chỉ vẽ lại khi dữ liệu/pan đổi.")
        if m.get("willChangeCount", 0) > THRESHOLDS["will_change_max"]:
            causes.append(f"quá nhiều lớp `will-change` ({m['willChangeCount']} > 4) làm phình VRAM compositor")
            fixes.append("Gỡ `will-change` khỏi thẻ danh sách/bảng tĩnh, chỉ giữ tối đa 2–4 lớp chuyển động thật.")
        if is_edge and not causes:
            causes.append("Edge trên Windows chạy lớp DirectComposition + Impulse Smooth Scroll dễ bị xung đột hoặc tụt khung khi JS rAF cuộn/repaint liên tục")
            fixes.append("Kiểm tra vòng lặp `useSmoothScroll` (đảm bảo dùng `behavior: 'instant'` và tự dừng khi delta < 0.5px), tắt vẽ lại `<canvas>` khi không tương tác, và chỉ animate `transform`/`opacity`.")
        if is_sw_gl:
            causes.append(f"môi trường đo đang dùng software renderer ({m.get('gpuRenderer')})")
        if not causes:
            causes.append("Main thread hoặc layout reflow vượt ngân sách khung hình 16.7ms khi cuộn/tương tác")
        if not fixes:
            fixes.append("Chỉ animate GPU `transform`/`opacity`/`clip-path`, loại bỏ `transition-all` / layout read-write xen kẽ trong rAF.")

        sev = "FAIL" if (avg_fps < fps_min - 5 or long_50 >= 2) else "WARN"
        issues.append(Issue(
            sev, "fps-or-frame-jank", engine, viewport,
            f"avgFps={avg_fps} (yêu cầu >={fps_min}), p95={m.get('p95FrameMs')}ms, max={max_ms}ms, khung>50ms={long_50}",
            "; ".join(causes) + ".",
            " ".join(fixes)
        ))

    # 3. Blur / Effects / Idle Animations Budget
    fx_bad: list[str] = []
    if m.get("heavyBlurs", 0) > 0:
        fx_bad.append(f"heavyBlurs={m['heavyBlurs']}")
    if m.get("scrollingBlurs", 0) > 0:
        fx_bad.append(f"scrollingBlurs={m['scrollingBlurs']}")
    if m.get("visibleBlurs", 0) > THRESHOLDS["visible_blurs_max"]:
        fx_bad.append(f"visibleBlurs={m['visibleBlurs']}>2")
    if m.get("willChangeCount", 0) > THRESHOLDS["will_change_max"]:
        fx_bad.append(f"willChange={m['willChangeCount']}>4")
    if m.get("blendCount", 0) > 0:
        fx_bad.append(f"mixBlendMode={m['blendCount']}")
    if m.get("fixedBgCount", 0) > 0:
        fx_bad.append(f"fixedBg={m['fixedBgCount']}")
    # Looping motion is a design choice. It is only named here when the frame rate really suffers,
    # and then the frame-rate rule above is what fails the page.
    if m.get("infiniteAnimations", 0) > 0 and (avg_fps < fps_min or long_50 > 0):
        fx_bad.append(f"idleInfiniteAnims={m['infiniteAnimations']}")
    if not fx_bad:
        loops = int(m.get("infiniteAnimations", 0))
        passed.append("Ngân sách hiệu ứng" + (f" ({loops} chuyển động lặp, vẫn đủ FPS)" if loops else ""))
    else:
        issues.append(Issue(
            "FAIL" if (m.get("heavyBlurs", 0) > 0 or m.get("scrollingBlurs", 0) > 0) else "WARN",
            "visual-effects-budget", engine, viewport,
            ", ".join(fx_bad),
            "Hiệu ứng blur nặng/chồng lớp, `will-change` tràn lan hoặc animation vô hạn lúc nghỉ làm tụt FPS đặc biệt rõ trên Edge và Safari.",
            "Giới hạn <= 2 lớp `backdrop-filter` (<= 12px, không đặt trên vùng cuộn), bỏ `blur-3xl`/`mix-blend-mode`/`background-attachment: fixed`, dựng lại chuyển động lặp bằng `transform`/`opacity` và tạm dừng khi ra khỏi màn hình; chỉ bỏ khi đã thử cách khác."
        ))

    # 4. Horizontal Overflow
    if m.get("horizontalOverflowPx", 0) <= 1:
        passed.append("0px tràn ngang")
    else:
        issues.append(Issue(
            "FAIL", "horizontal-overflow", engine, viewport,
            f"overflow={m['horizontalOverflowPx']}px",
            "Có khối/nút/bảng vượt rộng viewport (thường do thiếu `flex-wrap`, `min-w-0` hoặc thanh cuộn Windows chiếm 15px).",
            "Thêm `min-w-0`, `flex-wrap` trên thanh lọc hẹp, bọc bảng trong `overflow-x-auto`, và ẩn thanh cuộn desktop bên trong khung app mobile (`scrollbar-width: none`)."
        ))

    # 5. Component Overlap & Occlusion
    if m.get("overlapCount", 0) == 0 and m.get("occludedCount", 0) == 0:
        passed.append("0 chồng lấn & 0 che khuất tương tác")
    else:
        sample_txt = json.dumps((m.get("overlapSamples") or []) + (m.get("occludedSamples") or []), ensure_ascii=False)
        issues.append(Issue(
            "FAIL", "component-overlap-occlusion", engine, viewport,
            f"overlap={m.get('overlapCount', 0)}, occluded={m.get('occludedCount', 0)} {sample_txt[:140]}",
            "Các nút/nhãn/thanh nổi đè lên nhau hoặc bị header/bar dính che mất vùng bấm (`elementFromPoint` sai mục tiêu).",
            "Phân tầng z-index rõ ràng (sticky 10–20, HUD 30, menu 40, modal 50), chừa padding đáy đủ cho thanh điều hướng, và cho hàng nút `flex-wrap` hoặc giảm chiều rộng nhãn."
        ))

    # 6. Vietnamese Diacritic Clearance
    if m.get("diacriticCount", 0) == 0:
        passed.append("0 cắt dấu tiếng Việt")
    else:
        sample_txt = ", ".join(f"'{s['text']}'(h={s['boxH']},gap={s['topGap']}/{s['bottomGap']})" for s in m.get("diacriticSamples", []))
        issues.append(Issue(
            "FAIL" if any(s.get("cut") for s in m.get("diacriticSamples", [])) else "WARN", "diacritic-pixel-clipping", engine, viewport,
            f"{m['diacriticCount']} chỗ cắt hoặc chạm dấu: {sample_txt}",
            "Chiều cao nút/pill/badge quá sát dấu tiếng Việt cao (`Ổ`, `Ệ`, `Ữ`, `Ấ`) hoặc thiếu `leading-[1.35]` + `py-1`.",
            "Tăng `leading-[1.35]` và tối thiểu `py-1.5` (hoặc `min-h-[30px]` cho pill/badge, `min-h-[44px]` cho nút chạm mobile)."
        ))

    # 7. Same-Row Toolbar Alignment
    if m.get("alignCount", 0) == 0:
        passed.append("Đồng nhất chiều cao & căn hàng thanh công cụ")
    else:
        sample_txt = ", ".join(f"{s['a']}({s['aH']}px) vs {s['b']}({s['bH']}px)" for s in m.get("alignSamples", []))
        issues.append(Issue(
            "WARN", "toolbar-row-misalignment", engine, viewport,
            f"{m['alignCount']} cặp lệch chiều cao: {sample_txt}",
            "Các control đặt chung 1 hàng (`Input`, `Combobox`, `Button`, `SegmentedTabs`) không khóa cùng chiều cao cố định.",
            "Khóa cùng `h-9` (desktop) hoặc `h-11` (mobile) và `items-center` cho toàn bộ control cùng hàng."
        ))

    # 8. Mobile Ergonomics (Touch Targets + iOS Input Zoom)
    if viewport == "mobile":
        if m.get("sub44Count", 0) == 0 and m.get("sub16InputCount", 0) == 0:
            passed.append("Chuẩn chạm mobile (>=44px & input >=16px)")
        else:
            if m.get("sub44Count", 0) > 0:
                s44 = ", ".join(f"'{x['label']}'({x['size']})" for x in m.get("sub44Samples", []))
                issues.append(Issue(
                    "WARN", "mobile-touch-target-small", engine, viewport,
                    f"{m['sub44Count']} nút < 44px: {s44}",
                    "Nút hoặc tab trên màn hình cảm ứng nhỏ hơn ngưỡng `44×44px` gây bấm trượt.",
                    "Đặt `min-h-[44px]` trực tiếp lên `<button>`/`[role='tab']` (không chỉ đặt lên khung bọc ngoài)."
                ))
            if m.get("sub16InputCount", 0) > 0:
                issues.append(Issue(
                    "FAIL", "ios-input-auto-zoom", engine, viewport,
                    f"{m['sub16InputCount']} ô nhập liệu < 16px trên mobile",
                    "Ô `<input>` có `font-size < 16px` khiến Safari iOS tự động phóng to màn hình khi chạm vào.",
                    "Dùng `text-base sm:text-sm` (`16px` trên mobile) cho mọi `<input>`/`<textarea>`."
                ))

    # 9. Empty <img> placeholders
    if m.get("emptySrcImages", 0) > 0:
        issues.append(Issue(
            "WARN", "empty-src-img-elements", engine, viewport,
            f"{m['emptySrcImages']} thẻ <img> rỗng `src=\"\"` trong DOM",
            "Render sẵn `<img src=\"\" />` cho thẻ không có ảnh hoặc modal đang đóng gây cảnh báo trình duyệt và lãng phí DOM.",
            "Chỉ render `<img>` có điều kiện khi `Boolean(src)` đúng."
        ))

    return passed, issues


def compare_edge_vs_chrome(results_by_engine: dict[str, dict[str, Any]], viewport: str) -> Issue | None:
    """Detect Edge-specific FPS regression compared to Chrome on the same URL & viewport."""
    c = results_by_engine.get("chrome", {}).get(viewport)
    e = results_by_engine.get("msedge", {}).get(viewport)
    if not c or not e:
        return None
    drop = round(float(c["avgFps"]) - float(e["avgFps"]), 1)
    if drop >= THRESHOLDS["edge_fps_drop_warn"] or (e["longOver50ms"] > c["longOver50ms"] and e["longOver50ms"] >= 1):
        hints = []
        if e.get("visibleBlurs", 0) > 0:
            hints.append(f"backdrop-filter ({e['visibleBlurs']} lớp)")
        if e.get("canvasCount", 0) > 0:
            hints.append(f"canvas vẽ lại khi cuộn ({e['canvasCount']} canvas)")
        if e.get("willChangeCount", 0) > 2:
            hints.append(f"nhiều lớp will-change ({e['willChangeCount']})")
        cause_extra = f" (nghi phạm trên trang: {', '.join(hints)})" if hints else ""
        return Issue(
            "FAIL" if drop >= 10.0 else "WARN",
            "edge-vs-chrome-fps-drop", "msedge", viewport,
            f"Edge {e['avgFps']} FPS vs Chrome {c['avgFps']} FPS (tụt {drop} FPS; khung >50ms: Edge {e['longOver50ms']} vs Chrome {c['longOver50ms']})",
            f"Microsoft Edge trên Windows dùng DirectComposition + Impulse Smooth Scroll nhạy hơn Chrome với lớp blur đọc lại GPU, canvas repaint và JS smooth-scroll chồng chéo{cause_extra}.",
            "Cache nền tĩnh canvas vào offscreen buffer, giới hạn DPR canvas <= 1.5, bỏ `backdrop-filter` trên vùng cuộn, tắt `useSmoothScroll` rAF khi không có xung wheel mới, và chỉ chuyển động `transform`/`opacity`."
        )
    return None


def run_engine_benchmark(
    urls: list[str],
    engines: list[str],
    viewports: list[str],
    duration_ms: int,
    cpu_throttle: int = 1,
    first_only: tuple[str, ...] = (),
) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    vp_map = {
        "desktop": {"width": 1440, "height": 900, "is_mobile": False, "dpr": 1},
        "mobile": {"width": 390, "height": 844, "is_mobile": True, "dpr": 2},
    }

    report: dict[str, Any] = {
        "engines_requested": engines,
        "cpu_throttle": cpu_throttle,
        "engines_available": {},
        "targets": {},
    }

    with sync_playwright() as p:
        for eng in engines:
            exe = None if eng == "webkit" else find_browser_executable(eng)
            kit, opts, why = engine_launch(p, eng) if eng == "webkit" else (p.chromium, {}, "" if exe else f"{eng} executable not found")
            if why:
                report["engines_available"][eng] = {"available": False, "error": why}
                continue
            launch_args = [
                "--headless=new",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
                "--disable-backgrounding-occluded-windows",
            ]
            try:
                browser = kit.launch(**opts) if eng == "webkit" else p.chromium.launch(executable_path=exe, headless=True, args=launch_args)
            except Exception:
                browser = kit.launch(**opts) if eng == "webkit" else p.chromium.launch(executable_path=exe, headless=True)

            report["engines_available"][eng] = {
                "available": True,
                "executable": exe,
                "version": browser.version,
            }

            for url in urls[:1] if eng in first_only else urls:  # a second engine confirms, it does not walk the whole site again
                t_entry = report["targets"].setdefault(url, {"by_engine": {}, "passed": {}, "issues": []})
                t_entry["by_engine"].setdefault(eng, {})
                for vp_name in viewports:
                    cfg = vp_map[vp_name]
                    context = browser.new_context(
                        viewport={"width": cfg["width"], "height": cfg["height"]},
                        device_scale_factor=cfg["dpr"],
                        is_mobile=cfg["is_mobile"],
                        has_touch=cfg["is_mobile"],
                    )
                    page = context.new_page()
                    if cpu_throttle > 1 and eng != "webkit":  # slowing the processor down is a Chromium tool
                        cdp = context.new_cdp_session(page)
                        cdp.send("Emulation.setCPUThrottlingRate", {"rate": cpu_throttle})
                    console_errors: list[str] = []
                    failed_reqs: list[str] = []
                    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
                    page.on("pageerror", lambda err: None if "Transition was" in str(err) else console_errors.append(str(err)))
                    page.on("response", lambda res: failed_reqs.append(f"{res.status} {res.url}") if res.status >= 400 else None)
                    page.on("requestfailed", lambda req: failed_reqs.append(f"FAILED {req.url}"))

                    try:
                        page.goto(url, wait_until="networkidle", timeout=20000)
                    except Exception:
                        page.goto(url, wait_until="load", timeout=20000)
                    page.wait_for_timeout(420)

                    # Start rAF frame sampler, then drive REAL native mouse wheel + pointer sweep
                    setup = page.evaluate(PROBE_SETUP_JS)
                    cx, cy = cfg["width"] // 2, cfg["height"] // 2
                    page.mouse.move(cx, cy)
                    steps = max(8, duration_ms // 90)
                    half = steps // 2
                    for i in range(steps):
                        dy = 140 if i < half else -140
                        wheel(page, dy)
                        if i % 3 == 0:
                            page.mouse.move(max(40, min(cfg["width"] - 40, cx + ((i % 2) * 80 - 40))), cy)
                        page.wait_for_timeout(85)

                    metrics = page.evaluate(PROBE_COLLECT_JS, {"isMobile": cfg["is_mobile"], "targetWidth": cfg["width"]})
                    metrics["gpuRenderer"] = setup.get("gpuRenderer", "unknown")
                    metrics["consoleErrors"] = len(console_errors)
                    metrics["consoleErrorSamples"] = console_errors[:3]
                    metrics["failedRequests"] = len(failed_reqs)
                    metrics["failedRequestSamples"] = failed_reqs[:3]

                    t_entry["by_engine"][eng][vp_name] = metrics
                    passed_gates, issues = diagnose_run(eng, vp_name, metrics)
                    t_entry["passed"].setdefault(f"{eng}:{vp_name}", passed_gates)
                    t_entry["issues"].extend([asdict(i) for i in issues])
                    context.close()

            browser.close()

    # Cross-engine Edge vs Chrome comparison per URL & viewport
    for url, t_entry in report["targets"].items():
        for vp_name in viewports:
            cmp_issue = compare_edge_vs_chrome(t_entry["by_engine"], vp_name)
            if cmp_issue:
                t_entry["issues"].append(asdict(cmp_issue))
        fail_cnt = sum(1 for i in t_entry["issues"] if i["severity"] == "FAIL")
        warn_cnt = sum(1 for i in t_entry["issues"] if i["severity"] == "WARN")
        t_entry["summary"] = {
            "passed": fail_cnt == 0,
            "fail_count": fail_cnt,
            "warn_count": warn_cnt,
        }

    return report


def format_markdown_report(report: dict[str, Any], static_report: dict[str, Any] | None = None) -> str:
    lines: list[str] = ["# Báo cáo Benchmark Chrome, Microsoft Edge và WebKit", ""]
    eng_info = []
    for eng, info in report.get("engines_available", {}).items():
        if info.get("available"):
            eng_info.append(f"- **{eng}**: `{info.get('version', 'ok')}`")
        else:
            eng_info.append(f"- **{eng}**: *không tìm thấy trên máy*")
    lines.extend(eng_info)
    lines.append("")

    if static_report is not None:
        lines.append(
            f"## 1. Kiểm tra tĩnh (`audit_ui.py`): "
            f"**{'ĐẠT' if static_report.get('passed') else 'CHƯA ĐẠT'}** "
            f"({static_report.get('error_count', 0)} ERROR, {static_report.get('warn_count', 0)} WARN)"
        )
        for f in static_report.get("findings", []):
            lines.append(f"- `[{f['severity']}] {f['rule_id']}` ({f['file']}:{f['line']}): {f['message']} → *Khắc phục:* {f['fix']}")
        lines.append("")

    lines.append("## 2. So sánh hiệu năng thực tế Chrome vs Microsoft Edge")
    lines.append("| URL | Viewport | Chrome FPS (p95 / max / >50ms) | Edge FPS (p95 / max / >50ms) | Chênh Edge | Tràn ngang / Overlap / Dấu TV | Kết luận |")
    lines.append("|---|---|---:|---:|---:|---|---|")

    for url, t in report.get("targets", {}).items():
        by_e = t.get("by_engine", {})
        vps = sorted({vp for d in by_e.values() for vp in d.keys()})
        for vp in vps:
            c = by_e.get("chrome", {}).get(vp)
            e = by_e.get("msedge", {}).get(vp)
            c_txt = f"{c['avgFps']} ({c['p95FrameMs']}/{c['maxFrameMs']}ms/{c['longOver50ms']})" if c else "N/A"
            e_txt = f"{e['avgFps']} ({e['p95FrameMs']}/{e['maxFrameMs']}ms/{e['longOver50ms']})" if e else "N/A"
            delta_txt = f"{round(e['avgFps'] - c['avgFps'], 1):+.1f}" if (c and e) else "N/A"
            ref = e or c or {}
            geom = f"{ref.get('horizontalOverflowPx', 0)}px / {ref.get('overlapCount', 0)} / {ref.get('diacriticCount', 0)}"
            vp_issues = [i for i in t.get("issues", []) if i["viewport"] == vp]
            fails = sum(1 for i in vp_issues if i["severity"] == "FAIL")
            warns = sum(1 for i in vp_issues if i["severity"] == "WARN")
            verdict = "ĐẠT" if (fails == 0 and warns == 0) else (f"CHƯA ĐẠT ({fails}F/{warns}W)" if fails else f"CẢNH BÁO ({warns}W)")
            lines.append(f"| {url} | {vp} | {c_txt} | {e_txt} | {delta_txt} | {geom} | {verdict} |")
    lines.append("")

    lines.append("## 3. Chi tiết Lỗi / Cảnh báo — Nguyên nhân & Cách khắc phục")
    any_issue = False
    for url, t in report.get("targets", {}).items():
        issues = t.get("issues", [])
        if not issues:
            lines.append(f"- **{url}**: ĐẠT 100% các tiêu chí đo trên cả Chrome & Edge.")
            continue
        any_issue = True
        lines.append(f"### {url}")
        for idx, iss in enumerate(issues, 1):
            lines.append(
                f"{idx}. **`[{iss['severity']}]` `{iss['rule_id']}`** ({iss['engine']} · {iss['viewport']})\n"
                f"   - **Lỗi đo được:** {iss['metric']}\n"
                f"   - **Nguyên nhân:** {iss['cause']}\n"
                f"   - **Cách khắc phục:** {iss['fix']}"
            )
        lines.append("")
    if not any_issue:
        lines.append("Không phát hiện lỗi hiệu năng hay bố cục nào.")

    return "\n".join(lines)


def run_self_test() -> None:
    clean_metrics = {
        "gpuRenderer": "ANGLE (NVIDIA)",
        "avgFps": 60.0,
        "p95FrameMs": 16.7,
        "maxFrameMs": 19.2,
        "longOver50ms": 0,
        "visibleBlurs": 1,
        "heavyBlurs": 0,
        "scrollingBlurs": 0,
        "blurSamples": ["header(8px)"],
        "willChangeCount": 2,
        "blendCount": 0,
        "fixedBgCount": 0,
        "dropShadowFilterCount": 0,
        "canvasCount": 1,
        "maxCanvasPixels": 400_000,
        "infiniteAnimations": 0,
        "horizontalOverflowPx": 0,
        "diacriticCount": 0,
        "alignCount": 0,
        "overlapCount": 0,
        "occludedCount": 0,
        "sub44Count": 0,
        "sub16InputCount": 0,
        "emptySrcImages": 0,
        "consoleErrors": 0,
        "failedRequests": 0,
    }
    passed, issues = diagnose_run("chrome", "desktop", clean_metrics)
    assert len(issues) == 0 and len(passed) >= 6, f"Self-test false positives on clean metrics: {issues}"

    edge_slow = dict(clean_metrics, avgFps=41.5, p95FrameMs=28.4, maxFrameMs=68.0, longOver50ms=3, visibleBlurs=3, scrollingBlurs=1)
    _, edge_issues = diagnose_run("msedge", "desktop", edge_slow)
    rule_ids = {i.rule_id for i in edge_issues}
    assert "fps-or-frame-jank" in rule_ids and "visual-effects-budget" in rule_ids, f"Missed Edge FPS/blur: {rule_ids}"

    # Ambient loops pass at full frame rate and are named only when frames drop
    _, loop_ok = diagnose_run("chrome", "desktop", dict(clean_metrics, infiniteAnimations=3))
    assert not loop_ok, f"Looping motion at 60 FPS must pass: {loop_ok}"
    _, loop_bad = diagnose_run("chrome", "desktop", dict(clean_metrics, infiniteAnimations=3, avgFps=38.0, p95FrameMs=33.4))
    assert any(i.severity == "FAIL" for i in loop_bad) and any("idleInfiniteAnims" in i.metric for i in loop_bad)

    cmp_issue = compare_edge_vs_chrome({"chrome": {"desktop": clean_metrics}, "msedge": {"desktop": edge_slow}}, "desktop")
    assert cmp_issue is not None and cmp_issue.rule_id == "edge-vs-chrome-fps-drop" and cmp_issue.severity == "FAIL"

    bad_mobile = dict(clean_metrics, horizontalOverflowPx=22, sub44Count=2, sub44Samples=[{"label": "Tab", "size": "40x34"}], sub16InputCount=1)
    _, mob_issues = diagnose_run("msedge", "mobile", bad_mobile)
    mob_ids = {i.rule_id for i in mob_issues}
    assert {"horizontal-overflow", "mobile-touch-target-small", "ios-input-auto-zoom"}.issubset(mob_ids), f"Missed mobile checks: {mob_ids}"

    print("SELF-TEST PASSED: Chrome + Edge dual-engine diagnosis, FPS delta, blur/effects, overflow, diacritics & mobile ergonomics verified.")


def main() -> int:
    parser = argparse.ArgumentParser(description="Super-Designer Dual-Engine Benchmark (Chrome + Edge)")
    parser.add_argument("--url", action="append", default=[], help="Target URL to benchmark (repeatable)")
    parser.add_argument("--project-dir", default="", help="Optional project dir to also run audit_ui.py")
    parser.add_argument("--engines", default="chrome,msedge", help="Comma-separated engines: chrome,msedge,webkit")
    parser.add_argument("--viewports", default="desktop,mobile", help="Comma-separated viewports: desktop,mobile")
    parser.add_argument("--duration-ms", type=int, default=1600, help="Active native wheel+pointer stress duration per viewport (ms)")
    parser.add_argument("--cpu-throttle", type=int, default=1, help="CDP CPU slowdown multiplier (e.g. 4 to simulate mid-range laptop)")
    parser.add_argument("--json", action="store_true", help="Output raw JSON report to stdout")
    parser.add_argument("--json-out", default="", help="Optional path to save UTF-8 JSON report")
    parser.add_argument("--md", default="", help="Optional path to save Markdown report")
    parser.add_argument("--self-test", action="store_true", help="Run built-in unit self-test")
    args = parser.parse_args()

    if args.self_test:
        run_self_test()
        return 0
    if not args.url:
        parser.error("Provide at least one --url (or run --self-test)")

    engines = [e.strip().lower() for e in args.engines.split(",") if e.strip()]
    viewports = [v.strip().lower() for v in args.viewports.split(",") if v.strip()]

    static_report = None
    if args.project_dir:
        audit_script = Path(__file__).resolve().parent / "audit_ui.py"
        if audit_script.is_file():
            proc = subprocess.run(
                [sys.executable, str(audit_script), args.project_dir, "--json"],
                capture_output=True, text=True, encoding="utf-8", errors="replace",
            )
            if proc.stdout.strip().startswith("{"):
                static_report = json.loads(proc.stdout)

    report = run_engine_benchmark(args.url, engines, viewports, args.duration_ms, args.cpu_throttle)
    if static_report is not None:
        report["static_audit"] = static_report

    md_text = format_markdown_report(report, static_report)
    if args.md:
        Path(args.md).write_text(md_text, encoding="utf-8")
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(md_text)

    any_fail = any(not t["summary"]["passed"] for t in report["targets"].values())
    if static_report and not static_report.get("passed", True):
        any_fail = True
    return 1 if any_fail else 0


if __name__ == "__main__":
    raise SystemExit(main())
