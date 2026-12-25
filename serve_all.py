#!/usr/bin/env python3
"""Serve all 5 Super-Designer showcase apps on dedicated local ports (4191-4195)."""

from __future__ import annotations

import functools
import mimetypes
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECTS_DIR = ROOT / "test-projects"
SITES = [
    (4191, "01 · Sương Bếp — Ẩm thực Fine Dining / Omakase (Experience · Warm Paper Ma)", PROJECTS_DIR / "01-omakase-dining" / "dist"),
    (4192, "02 · Vang Âm Lab — Phòng thu Mastering & Đèn Analog (Experience · Dark Specular)", PROJECTS_DIR / "02-analog-audio-studio" / "dist"),
    (4193, "03 · AnTâm Clinic OS — Quản trị Phòng khám & Bệnh án (Operate · Mineral Light)", PROJECTS_DIR / "03-clinical-health-os" / "dist"),
    (4194, "04 · Tạp Chí Dáng Việt — Kiến trúc & Vật liệu (Read · Archival Editorial)", PROJECTS_DIR / "04-architecture-journal" / "dist"),
    (4195, "05 · Vốn Lõi — Quản trị Tài sản & Dòng tiền (Operate · Dark Precision)", PROJECTS_DIR / "05-wealth-portfolio-os" / "dist"),
]

# Guard against broken Windows registry MIME types for ES modules/CSS/SVG
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("application/wasm", ".wasm")


class SpaHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self) -> None:
        req_path = self.path.split("?", 1)[0].lstrip("/")
        full = Path(self.directory) / req_path
        if req_path and not full.exists():
            self.path = "/index.html"
        super().do_GET()

    def log_message(self, format: str, *args) -> None:
        pass


class ReusableServer(ThreadingHTTPServer):
    allow_reuse_address = True


def run_self_test() -> None:
    assert mimetypes.guess_type("app.js")[0] == "application/javascript"
    assert mimetypes.guess_type("app.css")[0] == "text/css"
    assert mimetypes.guess_type("icon.svg")[0] == "image/svg+xml"
    missing = [str(d) for _, _, d in SITES if not (d / "index.html").is_file()]
    assert not missing, f"Missing built dist/index.html: {missing}"
    print(f"SELF-TEST PASSED: all {len(SITES)} dist builds and MIME mappings verified.")


def main() -> int:
    if "--self-test" in sys.argv:
        run_self_test()
        return 0

    servers = []
    for port, label, dist_dir in SITES:
        if not (dist_dir / "index.html").is_file():
            print(f"[SKIP] Missing {dist_dir / 'index.html'}", flush=True)
            continue
        handler = functools.partial(SpaHandler, directory=str(dist_dir))
        srv = ReusableServer(("127.0.0.1", port), handler)
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        servers.append(srv)
        print(f"[LIVE] http://127.0.0.1:{port}/  ->  {label} ({dist_dir})", flush=True)

    if not servers:
        return 1

    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        for s in servers:
            s.shutdown()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
