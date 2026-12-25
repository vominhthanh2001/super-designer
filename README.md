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

## Cài đặt

```powershell
# Windows (PowerShell) — cài skill cho Claude, Codex, .agents, Gemini & lệnh CLI `sd`
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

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

## Lệnh dùng trên CLI (Terminal)

Chạy trực tiếp trong PowerShell / Bash từ bất kỳ thư mục dự án nào sau khi cài đặt:

```bash
# Kiểm tra tĩnh 48 luật trên dự án
sd audit <thu-muc-du-an>

# Đo FPS & hiệu ứng thực tế trên Google Chrome + Microsoft Edge (mặc định tải 4x CPU)
sd bench http://127.0.0.1:4201/

# Chạy gộp cả kiểm tra tĩnh + benchmark Chrome & Edge
sd verify <thu-muc-du-an> http://127.0.0.1:4201/

# Xem danh sách lệnh CLI & IDE
sd help

# Mở xem toàn bộ 10 dự án mẫu trong repo (4191-4195 & 4201-4205)
python serve_all.py
```
