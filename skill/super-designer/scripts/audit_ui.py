#!/usr/bin/env python3
"""Super-Designer v0.1.1 static audit: engineering defects only.
ERROR and WARN fail the audit. NOTE is information: it names something to measure in the live
benchmark and never fails a build. A clean result says nothing about the quality of the design."""

from __future__ import annotations

import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

UI_EXTS = {".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte", ".css", ".scss", ".html"}
SKIP_DIRS = {"node_modules", "dist", "build", ".next", ".nuxt", "out", ".git", "coverage", "__pycache__", "critique", "before"}

# Allowlist of Google Fonts variable families that actually expose an `opsz` axis
VALID_OPSZ_FONTS = {
    "Inter", "Newsreader", "Fraunces", "DM+Sans", "Roboto+Flex", "Roboto+Serif",
    "Literata", "Bodoni+Moda", "Bricolage+Grotesque", "Piazzolla", "Source+Serif+4",
    "Recursive", "Playfair+Display+SC", "Instrument+Serif", "Lora+Optical",
    "Hedvig+Letters+Serif", "Big+Shoulders+Display", "Google+Sans+Flex",
}

REPAINT_PROP_RE = re.compile(
    r"(?<![a-zA-Z0-9_-])(width|height|top|left|right|bottom|margin|padding|box-shadow|background-position)\s*:"
)


# Test panels and mock switches shipped to users. Phrases seen in real projects, English and Vietnamese.
# This list can only catch wording it knows; Gate 3 (walking real tasks) is what finds the rest.
QA_CHROME_RE = re.compile(
    r"(Reset sample data|Reset mock|Simulate (?:offline|error|slow)|QA\s+simulator|Mock\s+(?:data\s+)?mode|data-qa-sim|"
    r"Force (?:API )?error|"
    r"Chế độ xem thử|Kiểm thử trạng thái|Bảng thử|Gây lỗi tải|Mạng chậm \(|Đưa dữ liệu về ban đầu|Công cụ dữ liệu nội bộ)",
    re.I,
)


@dataclass
class Finding:
    severity: str  # ERROR | WARN | NOTE
    rule_id: str
    file: str
    line: int
    message: str


def _line_of(text: str, idx: int) -> int:
    return text.count("\n", 0, idx) + 1


def _strip_comments_preserve_lines(text: str, ext: str) -> str:
    """Safe comment stripper preserving exact line numbers without breaking on JSX apostrophes
    (e.g. `Client's`) or regex literals containing quotes, while preserving `https://` URLs."""
    if ext == ".html":
        return re.sub(r"<!--[\s\S]*?-->", lambda m: "\n" * m.group(0).count("\n"), text)
    res = re.sub(r"/\*[\s\S]*?\*/", lambda m: "\n" * m.group(0).count("\n"), text)
    if ext == ".css":
        return res
    cleaned_lines: list[str] = []
    for line in res.splitlines():
        m = re.search(r"(^|[ \t;,{\(\[])//.*$", line)
        if m:
            cleaned_lines.append(line[: m.start() + len(m.group(1))])
        else:
            cleaned_lines.append(line)
    return "\n".join(cleaned_lines)


def _iter_keyframes(code: str):
    for m in re.finditer(r"@keyframes\s+[\w-]+\s*\{", code):
        depth = 1
        i = m.end()
        while i < len(code) and depth > 0:
            if code[i] == "{":
                depth += 1
            elif code[i] == "}":
                depth -= 1
            i += 1
        yield m.start(), code[m.start() : i]


def audit_project(target_dir: Path) -> dict:
    findings: list[Finding] = []
    files: list[Path] = []
    if target_dir.is_file():
        files = [target_dir]
    else:
        for p in sorted(target_dir.rglob("*")):
            if any(part in SKIP_DIRS for part in p.parts):
                continue
            if p.is_file() and p.suffix.lower() in UI_EXTS:
                files.append(p)

    again: dict[str, list[tuple[str, int]]] = {}
    has_reduced_motion = False
    has_svg_favicon = False
    has_html = False
    has_viewport_fit = False
    html_rel = "index.html"

    for fp in files:
        rel = str(fp.relative_to(target_dir)) if target_dir.is_dir() else fp.name
        text = fp.read_text(encoding="utf-8", errors="ignore")
        ext = fp.suffix.lower()
        code = _strip_comments_preserve_lines(text, ext)

        if "prefers-reduced-motion" in code:
            has_reduced_motion = True

        # 1. HTML + CSS Google Fonts opsz allowlist & root index.html viewport-fit=cover & synced SVG favicon
        is_root_html = ext == ".html" and fp.name.lower() == "index.html" and "public" not in fp.parts
        if is_root_html:
            has_html = True
            html_rel = rel
            if "viewport-fit=cover" in code:
                has_viewport_fit = True
            if re.search(r'rel=["\']icon["\'][^>]*image/svg\+xml|image/svg\+xml[^>]*rel=["\']icon["\']', code, re.I):
                has_svg_favicon = True
        if ext in {".html", ".css", ".scss"} or (fp.stem.lower() == "layout" and ext in {".tsx", ".jsx", ".ts", ".js"}):
            for m in re.finditer(r"family=([A-Za-z0-9+]+):[^\"'\s)>]*\bopsz\b", code):
                fam = m.group(1)
                if fam not in VALID_OPSZ_FONTS:
                    findings.append(Finding(
                        "ERROR", "google-fonts-invalid-opsz-axis", rel, _line_of(code, m.start()),
                        f"Google Font '{fam}' is not in the valid 'opsz' axis allowlist (risks HTTP 400 fallback).",
                    ))

        # 2. WebKit 100vh trap (allows same-line OR adjacent-line 100dvh/100svh progressive fallback)
        if ext in {".tsx", ".jsx", ".css", ".scss", ".html", ".vue", ".svelte"}:
            lines = code.splitlines()
            for idx, line in enumerate(lines):
                if re.search(r"\b(?:min-|max-)?h-screen\b|(?<![a-z-])100vh\b", line):
                    window = "\n".join(lines[max(0, idx - 1) : min(len(lines), idx + 2)])
                    if re.search(r"100[ds]vh", window):
                        continue
                    findings.append(Finding(
                        "ERROR", "webkit-100vh-trap", rel, idx + 1,
                        "Use 100svh / 100dvh instead of 100vh / h-screen to prevent iOS Safari bottom clipping.",
                    ))
                    break

        # 3. The same markup written again and again instead of one part used many times
        if ext in {".tsx", ".jsx", ".html", ".vue", ".svelte", ".js", ".ts"}:
            for m in re.finditer(r"<[a-zA-Z][\w.-]*\s[^<>]*?(?:class|className|style)=([\"'])([^\"'<>]{40,})\1", code):
                again.setdefault(" ".join(m.group(2).split()), []).append((rel, _line_of(code, m.start())))

        # 4. Layout-thrashing transition-all
        if ext in {".tsx", ".jsx", ".css", ".scss", ".vue", ".svelte"}:
            m = re.search(r"\btransition-all\b|(?<![a-z-])transition\s*:\s*all\b", code)
            if m:
                findings.append(Finding(
                    "ERROR", "layout-thrashing-property-animation", rel, _line_of(code, m.start()),
                    "Avoid transition-all; specify GPU properties (transition-transform, transition-opacity, transition-colors).",
                ))

        # 5. Repaint keyframe animation (safe against --custom-props, stroke-width, border-top, line-height)
        if ext in {".css", ".scss"}:
            for start_idx, body in _iter_keyframes(code):
                m_rep = REPAINT_PROP_RE.search(body)
                if m_rep:
                    findings.append(Finding(
                        "NOTE", "repaint-keyframe-animation", rel, _line_of(code, start_idx),
                        f"Keyframe animates '{m_rep.group(1)}', which repaints. Keep the effect if benchmark_ui.py holds its "
                        "frame rate; otherwise rebuild it with transform, opacity or clip-path.",
                    ))

        # 6. Excessive blur radius (>12px including TW blur-lg=16px, blur-xl+, and blur-[13px+])
        if ext in {".tsx", ".jsx", ".css", ".scss", ".vue", ".svelte"}:
            m = re.search(
                r"\b(?:backdrop-)?blur-(?:lg|xl|2xl|3xl)\b|\b(?:backdrop-)?blur-\[(?:1[3-9]|[2-9]\d|\d{3,})px\]|blur\(\s*(?:1[3-9]|[2-9]\d|\d{3,})px\s*\)",
                code,
            )
            if m:
                findings.append(Finding(
                    "ERROR", "excessive-blur-radius", rel, _line_of(code, m.start()),
                    "Blur radius > 12px (blur-lg is 16px) causes Microsoft Edge DirectComposition drops; cap <= 12px.",
                ))

        # 7. Scrolling blur trap (static quick catch; live computed check also runs in benchmark_ui.py)
        if ext in {".tsx", ".jsx", ".vue", ".svelte"}:
            for line_no, line in enumerate(code.splitlines(), 1):
                if "backdrop-blur" in line and re.search(r"overflow-(?:y-)?(?:auto|scroll)", line):
                    findings.append(Finding(
                        "ERROR", "scrolling-blur-trap", rel, line_no,
                        "backdrop-blur directly on a scrolling container forces per-frame GPU readbacks on Edge.",
                    ))
                    break

        # 8. Developer / QA chrome leaked into user UI
        if ext in {".tsx", ".jsx", ".vue", ".svelte"}:
            m_qa = QA_CHROME_RE.search(code)
            if m_qa:
                findings.append(Finding(
                    "ERROR", "developer-qa-chrome-in-header", rel, _line_of(code, m_qa.start()),
                    f"Leaked developer/QA control '{m_qa.group(0)}' found in user UI; trigger states authentically.",
                ))

        # 9. Uncanny fake placeholder fixtures
        if ext in {".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte"}:
            m_fake = re.search(r"\b(Lorem ipsum|John Doe|Jane Doe|Acme Corp|Sarah Chen|Elena Vance|Alex Rivera)\b", code)
            if m_fake:
                findings.append(Finding(
                    "ERROR", "uncanny-fake-placeholder-data", rel, _line_of(code, m_fake.start()),
                    f"Replace generic placeholder '{m_fake.group(0)}' with realistic domain data.",
                ))

    for text, where in again.items():
        if len(where) > 3:
            findings.append(Finding(
                "WARN", "same-markup-again", where[0][0], where[0][1],
                f"Written out {len(where)} times ('{text[:50]}...'). Make it one part (or one class) and use that.",
            ))
    if has_html and not has_viewport_fit:
        findings.append(Finding(
            "WARN", "ios-safe-area-viewport-fit", html_rel, 1,
            "Add viewport-fit=cover to <meta name='viewport'> for iOS safe-area support.",
        ))
    if files and not has_reduced_motion:
        findings.append(Finding(
            "ERROR", "ignored-reduced-motion", "<project>", 0,
            "Add @media (prefers-reduced-motion: reduce) handling in CSS.",
        ))
    if has_html and not has_svg_favicon:
        findings.append(Finding(
            "WARN", "missing-synced-svg-favicon", html_rel, 1,
            "Embed synced SVG favicon (<link rel='icon' type='image/svg+xml'>) to prevent /favicon.ico 404s.",
        ))

    errs = sum(1 for f in findings if f.severity == "ERROR")
    warns = sum(1 for f in findings if f.severity == "WARN")
    notes = sum(1 for f in findings if f.severity == "NOTE")
    return {
        "files_scanned": len(files),
        "error_count": errs,
        "warn_count": warns,
        "note_count": notes,
        "findings": [asdict(f) for f in findings],
    }


def run_self_test() -> None:
    import tempfile
    with tempfile.TemporaryDirectory() as tmp:
        bad = Path(tmp) / "bad"
        bad.mkdir()
        (bad / "index.html").write_text(
            '<meta name="viewport" content="width=device-width">'
            '<link href="https://fonts.googleapis.com/css2?family=Manrope:opsz,wght@14..32,400">',
            encoding="utf-8",
        )
        (bad / "App.tsx").write_text(
            'const url = "https://example.com";\n'
            'export function App(){ return <div className="min-h-screen transition-all backdrop-blur-lg blur-[20px] overflow-y-auto backdrop-blur-md">'
            + '<i className="rounded-lg border px-4 py-2 text-sm font-medium shadow"></i>' * 4 + '<button>Reset sample data</button><button>Gây lỗi tải API</button>'
            '<p>John Doe</p></div>; }',
            encoding="utf-8",
        )
        (bad / "index.css").write_text("@keyframes bad { from { width: 0; } to { width: 100%; } }", encoding="utf-8")
        rep_bad = audit_project(bad)
        hit_ids = {f["rule_id"] for f in rep_bad["findings"]}
        expected = {
            "webkit-100vh-trap", "ios-safe-area-viewport-fit", "same-markup-again",
            "layout-thrashing-property-animation", "repaint-keyframe-animation", "excessive-blur-radius",
            "scrolling-blur-trap", "ignored-reduced-motion", "google-fonts-invalid-opsz-axis",
            "developer-qa-chrome-in-header", "uncanny-fake-placeholder-data", "missing-synced-svg-favicon",
        }
        assert expected.issubset(hit_ids), f"Missed rules: {expected - hit_ids}"
        assert all(QA_CHROME_RE.search(t) for t in ("Bảng thử cục bộ", "Mạng chậm (900ms)", "Đưa dữ liệu về ban đầu"))
        # A repainting keyframe alone is a NOTE and must not fail the audit
        glow = Path(tmp) / "glow"
        glow.mkdir()
        (glow / "a.css").write_text(
            "@keyframes glow { 50% { box-shadow: 0 0 24px #3f8; } }\n@media (prefers-reduced-motion: reduce) { * { animation: none; } }",
            encoding="utf-8",
        )
        rep_glow = audit_project(glow)
        assert (rep_glow["error_count"], rep_glow["warn_count"], rep_glow["note_count"]) == (0, 0, 1), rep_glow

        clean = Path(tmp) / "clean"
        clean.mkdir()
        (clean / "index.html").write_text(
            '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">'
            '<link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700" rel="stylesheet">'
            '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg/>">',
            encoding="utf-8",
        )
        (clean / "index.css").write_text(
            ".hero {\n  min-height: 100vh;\n  min-height: 100dvh;\n}\n"
            "@keyframes ok { from { --bar-width: 0; stroke-width: 1; border-top: 1px solid #000; line-height: 1.4; transform: scaleX(0); } "
            "to { transform: scaleX(1); } }\n"
            "@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }",
            encoding="utf-8",
        )
        (clean / "App.tsx").write_text(
            'const api = "https://cdn.example.com/a";\n'
            'const re = /["\']/;\n'
            'export function BrandMark(){ return <main className="min-h-screen min-h-[100dvh] transition-transform">'
            '<p>Client\'s ready</p>\n'
            '// overflow-y-auto backdrop-blur-xl transition-all inside comment after JSX apostrophe\n'
            '</main>; }',
            encoding="utf-8",
        )
        rep_clean = audit_project(clean)
        assert rep_clean["error_count"] == 0 and rep_clean["warn_count"] == 0, f"False positive: {rep_clean['findings']}"
    print("SELF-TEST PASSED: audit_ui.py v0.1.1 (ERROR/WARN rules, NOTE does not fail, leaked test panels in English and Vietnamese).")


def main() -> int:
    args = sys.argv[1:]
    if "--self-test" in args:
        run_self_test()
        return 0
    as_json = "--json" in args
    allow_warn = "--allow-warn" in args
    paths = [a for a in args if not a.startswith("-")]
    if not paths:
        print("Usage: python audit_ui.py <project-dir> [--json] [--allow-warn] [--self-test]", file=sys.stderr)
        return 2
    rep = audit_project(Path(paths[0]))
    if as_json:
        print(json.dumps(rep, indent=2, ensure_ascii=False))
    else:
        print(f"Super-Designer v0.1.1 audit: {rep['files_scanned']} file(s) scanned | {rep['error_count']} ERROR(s), {rep['warn_count']} WARN(s), {rep['note_count']} NOTE(s)")
        for f in rep["findings"]:
            print(f"  [{f['severity']}] {f['rule_id']} ({f['file']}:{f['line']}): {f['message']}")
        if not rep["error_count"] and not rep["warn_count"]:
            print("  Engineering only. Whether the page belongs to its subject is the critic's call (/super-designer-critique).")
    if rep["error_count"] > 0 or (not allow_warn and rep["warn_count"] > 0):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
