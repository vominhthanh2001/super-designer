#!/usr/bin/env python3
"""Serve all Super-Designer showcase projects organized by platform: web / desktop / app."""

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
    # WEB (Brand / Editorial Web Experiences)
    (4191, "[WEB] 01 · Kiri Counter — Seasonal Omakase Dining", PROJECTS_DIR / "web" / "01-omakase-dining" / "dist"),
    (4192, "[WEB] 02 · Kestrel Mastering — Class-A Analog Audio Studio", PROJECTS_DIR / "web" / "02-analog-audio-studio" / "dist"),
    (4194, "[WEB] 04 · Monolith — Architecture & Climate Monograph", PROJECTS_DIR / "web" / "04-architecture-journal" / "dist"),
    # DESKTOP (Operational Workspaces)
    (4193, "[DESKTOP] 03 · Alder Clinical — Outpatient Queue & Lab Triage", PROJECTS_DIR / "desktop" / "03-clinical-health-os" / "dist"),
    (4195, "[DESKTOP] 05 · Ledgerline — Personal Wealth & Cashflow", PROJECTS_DIR / "desktop" / "05-wealth-portfolio-os" / "dist"),
    # APP (Mobile-First iOS HIG / Android M3 / PWA Apps)
    (4201, "[APP] 01 · VoltWay — Full-Bleed EV Charging Map", PROJECTS_DIR / "app" / "01-ev-charging-map" / "dist"),
    (4202, "[APP] 02 · Alder Roasters — Specialty Coffee Order & Rewards", PROJECTS_DIR / "app" / "02-specialty-coffee-order" / "dist"),
    (4203, "[APP] 03 · Duskline — Sleep, HRV & Recovery", PROJECTS_DIR / "app" / "03-sleep-recovery-health" / "dist"),
    (4204, "[APP] 04 · Hearth Home — Smart Home & Energy", PROJECTS_DIR / "app" / "04-smart-home-hub" / "dist"),
    (4205, "[APP] 05 · Waypass — Transit & Flight Pass Wallet", PROJECTS_DIR / "app" / "05-transit-ticket-wallet" / "dist"),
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
    print(f"SELF-TEST PASSED: all {len(SITES)} dist builds (web/desktop/app) and MIME mappings verified.")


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
        print(f"[LIVE] http://127.0.0.1:{port}/  ->  {label}", flush=True)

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
