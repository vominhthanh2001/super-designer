#!/usr/bin/env python3
"""Serve all 9 Super-Designer built showcase apps on dedicated local ports (4175-4183)."""

from __future__ import annotations

import functools
import mimetypes
import os
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECTS_DIR = ROOT / "test-projects"
SITES = [
    (4175, "HR & Biometric Attendance", PROJECTS_DIR / "hr-attendance-system" / "dist"),
    (4176, "Product Showcase (KINETA A1)", PROJECTS_DIR / "product-showcase-app" / "dist"),
    (4177, "3D WebGL Configurator (VORTEX M-04)", PROJECTS_DIR / "interactive-3d-app" / "dist"),
    (4178, "Blur & Glass OS (LUMA OS)", PROJECTS_DIR / "blur-glass-app" / "dist"),
    (4179, "Real Estate Platform (An Gia Estate)", PROJECTS_DIR / "real-estate-app" / "dist"),
    (4180, "Telemetry Waveforms, Mini-Map & Mini-Apps Board (PULSE GRID)", PROJECTS_DIR / "analytics-board-app" / "dist"),
    (4181, "N8N Node Workflow Automation Studio (FLOWFORGE)", PROJECTS_DIR / "n8n-workflow-studio" / "dist"),
    (4182, "Dalat Ceramic & Pottery Studio (Blind Experience Test)", PROJECTS_DIR / "pottery-studio-app" / "dist"),
    (4183, "Domestic Logistics & Shipment Dispatch (Blind Data Operate Test)", PROJECTS_DIR / "logistics-dispatch-app" / "dist"),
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
