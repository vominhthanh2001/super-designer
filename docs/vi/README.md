# Super-Designer v3.0 (Tiếng Việt)

> **Ngôn ngữ / Language / 语言:**
> **🇻🇳 Tiếng Việt** · [Review 10 dự án](./review.md) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [📊 Benchmark thật 25 app](../benchmarks/2026-12-26-real-benchmark.md) |
> [Trang gốc](../../README.md)

Skill thiết kế và kiểm chứng giao diện **Web**, **Desktop** và **Mobile App** cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**.

[![Xem Video Review v3.0 (MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

👉 **[Review 10 dự án](./review.md)** · **[Báo cáo Benchmark thật 25 app](../benchmarks/2026-12-26-real-benchmark.md)**

## Kết quả đo thật (25 app) & Sơ đồ hoạt động từng lệnh

Đo thực tế trên **5 app không dùng skill** (dựng mù cùng prompt), **10 app `v2.1.0`** (`a783b7e`) và **10 app `v3.0.0`** (`HEAD`) bằng **Chrome 159 & Edge 159** (`4× CPU` throttle):

![Số liệu đo thật trên 25 ứng dụng](../media/sd-card-01-numbers.png)
![So sánh No-Skill và Super-Designer v3.0 trên Mobile](../media/sd-card-02-before-after.png)
![So sánh No-Skill và Super-Designer v3.0 trên Web và Desktop](../media/h2h-web-desktop-en.png)
![Sơ đồ luồng hoạt động build và fix](../media/sd-card-03-build-fix-flow.png)
![Kiểm chứng hai lõi Chrome và Edge](../media/sd-card-04-verify-bench.png)
![Bảng chấm điểm thực tế và danh sách lệnh IDE/CLI](../media/sd-card-05-score-audit.png)

## Cách sử dụng nhanh (2 bước)

**Bước 1 — Tải về và cài 1 lần duy nhất:**

```powershell
# Windows (PowerShell)
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
.\install.ps1 -Verify
```

```bash
# macOS / Linux
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
bash ./install.sh --verify
```

**Bước 2 — Gõ trực tiếp trong IDE hoặc Terminal:**

```text
# Trong khung chat IDE (Claude Code · Codex · Gemini · Antigravity):
/super-designer-build web đặt lịch cắt tóc nam hiện đại
/super-designer-renew ./my-app
/super-designer-fix ./my-app http://127.0.0.1:5173/
```

```bash
# Trong Terminal (từ bất kỳ thư mục dự án nào):
sd audit ./my-app                                   # Quét tĩnh 48 luật UI
sd bench http://127.0.0.1:5173/                     # Đo FPS thực tế Chrome & Edge (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/           # Gộp audit tĩnh + benchmark Chrome & Edge
sd help                                             # Xem danh sách lệnh
```

> *Lưu ý:* Lệnh `sd bench` / `sd verify` cần Python đã cài `playwright` (`pip install playwright`). Nếu terminal chưa nhận lệnh `sd`, thêm `%USERPROFILE%\.local\bin` (Windows) hoặc `~/.local/bin` (macOS/Linux) vào `PATH`.

## Lệnh dùng trong IDE / Chat AI

Gõ trong **Claude Code**, **OpenAI Codex**, **Gemini** hoặc **Antigravity** (gợi ý tự động `/super-designer-*` hoặc `sd <lệnh>`):

| Lệnh trong IDE | Tiếng Việt | Tác vụ |
|---|---|---|
| `/super-designer-build <mô tả>` | `sd tạo <mô tả>` | Dựng full UI → build → audit → đo Chrome & Edge → tự sửa lỗi chặn |
| `/super-designer-renew <thư mục>` | `sd làm mới <thư mục>` | Tái thiết kế app cũ cho dễ hiểu, bỏ QA chrome → build & đo lại |
| `/super-designer-verify <url / thư mục>` | `sd kiểm tra <url / thư mục>` | *(Chỉ đọc)* Audit 48 luật + benchmark **Chrome & Edge** → Đạt/Chưa đạt, nguyên nhân & cách sửa |
| `/super-designer-fix <thư mục> [url]` | `sd sửa lỗi <thư mục>` | Chạy kiểm tra → tự sửa tận gốc mọi lỗi/tụt FPS/đè chữ → đo lại đến khi đạt |
| `/super-designer-bench <url...>` | `sd đo fps <url...>` | *(Chỉ đọc)* Đo FPS thực tế **Chrome vs Microsoft Edge** (tải 4× CPU) |
| `/super-designer-humanize <thư mục>` | `sd dễ hiểu <thư mục>` | Chuyển cách hiển thị dữ liệu sang ngôn ngữ đời thường, kết luận trước số liệu sau |
| `/super-designer-score <thư mục> [url]` | `sd chấm điểm <thư mục>` | *(Chỉ đọc)* Chấm 10 tiêu chí `/100` + Top 3 ưu tiên cần sửa |

![Toàn cảnh 10 dự án Super-Designer v3.0](../media/00-showcase-collage.png)
