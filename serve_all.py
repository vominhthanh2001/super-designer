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
    (4191, "[WEB] 01 · Sương Bếp — Ẩm thực Fine Dining / Omakase", PROJECTS_DIR / "web" / "01-omakase-dining" / "dist"),
    (4192, "[WEB] 02 · Vang Âm Lab — Phòng thu Mastering & Đèn Analog", PROJECTS_DIR / "web" / "02-analog-audio-studio" / "dist"),
    (4194, "[WEB] 04 · Tạp Chí Dáng Việt — Kiến trúc & Vật liệu", PROJECTS_DIR / "web" / "04-architecture-journal" / "dist"),
    # DESKTOP (High-Density Operational Workspaces)
    (4193, "[DESKTOP] 03 · AnTâm Clinic OS — Quản trị Phòng khám & Bệnh án", PROJECTS_DIR / "desktop" / "03-clinical-health-os" / "dist"),
    (4195, "[DESKTOP] 05 · Vốn Lõi — Quản trị Tài sản & Dòng tiền", PROJECTS_DIR / "desktop" / "05-wealth-portfolio-os" / "dist"),
    # APP (Mobile-First iOS HIG / Android M3 / PWA Apps)
    (4201, "[APP] 01 · Trạm Xanh — Bản đồ Trạm Sạc Xe Điện (iOS HIG)", PROJECTS_DIR / "app" / "01-ev-charging-map" / "dist"),
    (4202, "[APP] 02 · Hạt Mộc — Đặt Cà Phê Đặc Sản & Tích Điểm (Mobile Experience)", PROJECTS_DIR / "app" / "02-specialty-coffee-order" / "dist"),
    (4203, "[APP] 03 · Nhịp Sâu — Giấc Ngủ, Nhịp Tim & Phục Hồi (Dark Biometric)", PROJECTS_DIR / "app" / "03-sleep-recovery-health" / "dist"),
    (4204, "[APP] 04 · Tổ Ấm OS — Nhà Thông Minh & Điện Năng (Android Material 3)", PROJECTS_DIR / "app" / "04-smart-home-hub" / "dist"),
    (4205, "[APP] 05 · Lộ Trình — Ví Vé Metro, Bay & Tàu Hỏa (Mobile Wallet)", PROJECTS_DIR / "app" / "05-transit-ticket-wallet" / "dist"),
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
