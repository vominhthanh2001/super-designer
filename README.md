# Super-Designer v3.0

> **Ngôn ngữ / Language / 语言:**
> **🇻🇳 [Tiếng Việt](./docs/vi/README.md)** ([Review 10 dự án](./docs/vi/review.md)) ·
> **🇬🇧 [English](./docs/en/README.md)** ([Full Review](./docs/en/review.md)) ·
> **🇨🇳 [中文 (简体)](./docs/zh/README.md)** ([完整评测](./docs/zh/review.md))

Skill thiết kế và kiểm chứng giao diện **Web**, **Desktop** và **Mobile App** cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**.

[![Xem Video Review Super-Designer v3.0 (HD MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **Video Review HD (1280×720 · MP4):** [super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

![Toàn cảnh 10 dự án Super-Designer v3.0](docs/media/00-showcase-collage.png)

## Review 10 dự án theo từng ngôn ngữ

| Ngôn ngữ | Hướng dẫn | Trang Review 10 dự án + Benchmark Chrome & Edge |
|---|---|---|
| **🇻🇳 Tiếng Việt** | [docs/vi/README.md](./docs/vi/README.md) | [docs/vi/review.md](./docs/vi/review.md) |
| **🇬🇧 English** | [docs/en/README.md](./docs/en/README.md) | [docs/en/review.md](./docs/en/review.md) |
| **🇨🇳 中文 (简体)** | [docs/zh/README.md](./docs/zh/README.md) | [docs/zh/review.md](./docs/zh/review.md) |

## Cách sử dụng nhanh (2 bước)

**Bước 1 — Tải về và cài 1 lần duy nhất:**

```powershell
# Windows (PowerShell) — cài skill cho Claude, Codex, .agents, Gemini & lệnh CLI `sd`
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
/super-designer build web đặt lịch cắt tóc nam hiện đại
/super-designer renew ./my-app
/super-designer fix ./my-app http://127.0.0.1:5173/
```

```bash
# Trong Terminal (từ bất kỳ thư mục dự án nào):
sd audit ./my-app                                   # Quét tĩnh 48 luật UI
sd bench http://127.0.0.1:5173/                     # Đo FPS thực tế Chrome & Edge (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/           # Chạy gộp audit tĩnh + đo Chrome & Edge
```

> *Lưu ý:* Lệnh `sd bench` / `sd verify` cần Python có sẵn `playwright` (`pip install playwright`). Nếu terminal chưa nhận lệnh `sd`, hãy thêm `%USERPROFILE%\.local\bin` (Windows) hoặc `~/.local/bin` (macOS/Linux) vào `PATH`.

## Lệnh dùng trong IDE / Chat AI

Gõ trực tiếp trong khung chat của **Claude Code**, **OpenAI Codex**, **Gemini** hoặc **Antigravity** (hỗ trợ `/super-designer <lệnh>` hoặc gọi tắt `sd <lệnh>`):

| Lệnh trong IDE | Tiếng Việt | Tác vụ |
|---|---|---|
| `/super-designer build <mô tả>` | `sd tạo <mô tả>` | Dựng full UI → build → kiểm tra tĩnh → đo Chrome & Edge → tự sửa lỗi |
| `/super-designer renew <thư mục>` | `sd làm mới <thư mục>` | Thiết kế lại app cũ cho dễ hiểu, gọn header, bỏ QA chrome → build & đo lại |
| `/super-designer verify <url / thư mục>` | `sd kiểm tra <url / thư mục>` | *(Chỉ đọc)* Audit 48 luật + benchmark **Chrome & Edge** → báo Đạt/Chưa đạt, nguyên nhân & cách sửa |
| `/super-designer fix <thư mục> [url]` | `sd sửa lỗi <thư mục>` | Tự kiểm tra, sửa tận gốc mọi lỗi/tụt FPS/đè chữ rồi đo lại đến khi đạt |
| `/super-designer bench <url...>` | `sd đo fps <url...>` | *(Chỉ đọc)* Đo FPS thực tế **Chrome vs Microsoft Edge** (tải 4× CPU) |
| `/super-designer humanize <thư mục>` | `sd dễ hiểu <thư mục>` | Chuyển cách diễn đạt dữ liệu từ giọng kỹ sư sang ngôn ngữ người dùng phổ thông |
| `/super-designer score <thư mục> [url]` | `sd chấm điểm <thư mục>` | *(Chỉ đọc)* Chấm điểm 10 tiêu chí `/100` và liệt kê Top 3 điểm cần sửa |

## Lệnh khác trên CLI

```bash
sd help                 # Xem lại danh sách lệnh CLI & IDE
python serve_all.py     # Mở xem toàn bộ 10 dự án mẫu trong repo (4191-4195 & 4201-4205)
```
