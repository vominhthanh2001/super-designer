#!/usr/bin/env python3
"""Super-Designer CLI (`sd`) — thin wrapper over audit_ui.py and benchmark_ui.py.

Usage:
  sd audit <project-dir> [--json]
  sd bench <url...> [--engines chrome,msedge] [--viewports desktop,mobile] [--cpu-throttle 4]
  sd verify <project-dir> <url> [extra benchmark flags...]
  sd help
  sd --self-test
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
AUDIT = SCRIPTS_DIR / "audit_ui.py"
BENCH = SCRIPTS_DIR / "benchmark_ui.py"

HELP_TEXT = """Super-Designer CLI (sd)
-----------------------
Terminal CLI (chạy trực tiếp trong PowerShell / Bash):
  sd audit <dir>                  Kiểm tra tĩnh 48 luật (audit_ui.py)
  sd bench <url...>               Đo FPS thực tế Google Chrome + Microsoft Edge (4x CPU)
  sd verify <dir> <url>           Chạy trọn bộ kiểm tra tĩnh + benchmark Chrome & Edge
  sd help                         Hiển thị hướng dẫn này

IDE / AI Chat (Claude Code · OpenAI Codex · Gemini · Antigravity):
  /super-designer build <mô tả>       (hoặc: sd build <mô tả>)
  /super-designer renew <thư mục>     (hoặc: sd renew <thư mục>)
  /super-designer verify <url/dir>    (hoặc: sd verify <url/dir>)
  /super-designer fix <dir> [url]     (hoặc: sd fix <dir> [url])
  /super-designer bench <url...>      (hoặc: sd bench <url...>)
  /super-designer humanize <dir>      (hoặc: sd humanize <dir>)
  /super-designer score <dir> [url]   (hoặc: sd score <dir> [url])
"""


def build_command(argv: list[str]) -> list[str]:
    if not argv or argv[0] in ("help", "-h", "--help"):
        return []
    cmd, rest = argv[0].lower(), argv[1:]
    if cmd in ("audit", "check"):
        if not rest:
            raise ValueError("Thiếu đường dẫn thư mục: sd audit <project-dir>")
        return [sys.executable, str(AUDIT), *rest]
    if cmd in ("bench", "fps"):
        urls = [a for a in rest if a.startswith(("http://", "https://"))]
        flags = [a for a in rest if not a.startswith(("http://", "https://"))]
        if not urls and "--url" not in flags:
            raise ValueError("Thiếu URL: sd bench http://127.0.0.1:4201/")
        out = [sys.executable, str(BENCH)]
        for u in urls:
            out.extend(["--url", u])
        if "--cpu-throttle" not in flags:
            out.extend(["--cpu-throttle", "4"])
        out.extend(flags)
        return out
    if cmd == "verify":
        urls = [a for a in rest if a.startswith(("http://", "https://"))]
        others = [a for a in rest if not a.startswith(("http://", "https://"))]
        flags = [a for a in others if a.startswith("-")]
        dirs = [a for a in others if not a.startswith("-")]
        if dirs and not urls:
            return [sys.executable, str(AUDIT), dirs[0], *flags]
        if not urls:
            raise ValueError("Dùng: sd verify <dir> <url> hoặc sd verify <dir>")
        out = [sys.executable, str(BENCH)]
        if dirs:
            out.extend(["--project-dir", dirs[0]])
        for u in urls:
            out.extend(["--url", u])
        if "--cpu-throttle" not in flags:
            out.extend(["--cpu-throttle", "4"])
        out.extend(flags)
        return out
    raise ValueError(f"Lệnh CLI không hợp lệ: '{cmd}'. Gõ `sd help` để xem lệnh CLI & IDE.")


def run_self_test() -> None:
    assert build_command(["audit", "./app"])[1:] == [str(AUDIT), "./app"]
    b = build_command(["bench", "http://127.0.0.1:4201/"])
    assert b[1] == str(BENCH) and "--url" in b and "--cpu-throttle" in b
    v = build_command(["verify", "./app", "http://127.0.0.1:4201/"])
    assert "--project-dir" in v and "./app" in v and "http://127.0.0.1:4201/" in v
    v_dir_only = build_command(["verify", "./app"])
    assert v_dir_only[1] == str(AUDIT)
    print("SELF-TEST PASSED: sd CLI dispatcher (audit / bench / verify) verified.")


def main() -> int:
    if "--self-test" in sys.argv[1:]:
        run_self_test()
        return 0
    try:
        cmd = build_command(sys.argv[1:])
    except ValueError as err:
        print(f"[sd] {err}", file=sys.stderr)
        return 2
    if not cmd:
        print(HELP_TEXT)
        return 0
    return subprocess.run(cmd).returncode


if __name__ == "__main__":
    raise SystemExit(main())
