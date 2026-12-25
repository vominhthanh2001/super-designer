# Super-Designer v3.0 (Tiếng Việt)

> **Ngôn ngữ / Language / 语言:**
> **🇻🇳 Tiếng Việt** · [Review 10 dự án](./review.md) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [Trang gốc](../../README.md)

Skill thiết kế và kiểm chứng giao diện **Web**, **Desktop** và **Mobile App** cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**.

[![Xem Video Review v3.0 (MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

👉 **[Mở trang Review 10 dự án & Benchmark Chrome/Edge (Tiếng Việt)](./review.md)**

![Toàn cảnh 10 dự án Super-Designer v3.0](../media/00-showcase-collage.png)

## Cài đặt

```powershell
# Windows (PowerShell)
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

## Lệnh dùng trong IDE / Chat AI

Gõ trong **Claude Code**, **OpenAI Codex**, **Gemini** hoặc **Antigravity** (dùng `/super-designer <lệnh>` hoặc `sd <lệnh>`):

| Lệnh trong IDE | Tiếng Việt | Tác vụ |
|---|---|---|
| `/super-designer build <mô tả>` | `sd tạo <mô tả>` | Dựng full UI → build → audit → đo Chrome & Edge → tự sửa lỗi chặn |
| `/super-designer renew <thư mục>` | `sd làm mới <thư mục>` | Tái thiết kế app cũ cho dễ hiểu, bỏ QA chrome → build & đo lại |
| `/super-designer verify <url / thư mục>` | `sd kiểm tra <url / thư mục>` | *(Chỉ đọc)* Audit 48 luật + benchmark **Chrome & Edge** → Đạt/Chưa đạt, nguyên nhân & cách sửa |
| `/super-designer fix <thư mục> [url]` | `sd sửa lỗi <thư mục>` | Chạy kiểm tra → tự sửa tận gốc mọi lỗi/tụt FPS/đè chữ → đo lại đến khi đạt |
| `/super-designer bench <url...>` | `sd đo fps <url...>` | *(Chỉ đọc)* Đo FPS thực tế **Chrome vs Microsoft Edge** (tải 4× CPU) |
| `/super-designer humanize <thư mục>` | `sd dễ hiểu <thư mục>` | Chuyển cách hiển thị dữ liệu sang ngôn ngữ đời thường, kết luận trước số liệu sau |
| `/super-designer score <thư mục> [url]` | `sd chấm điểm <thư mục>` | *(Chỉ đọc)* Chấm 10 tiêu chí `/100` + Top 3 ưu tiên cần sửa |

## Lệnh dùng trên CLI (Terminal)

```bash
sd audit <thu-muc-du-an>                     # Kiểm tra tĩnh 48 luật
sd bench http://127.0.0.1:4201/              # Benchmark Chrome + Microsoft Edge (4x CPU)
sd verify <thu-muc-du-an> http://127.0.0.1:4201/   # Gộp audit tĩnh + benchmark Chrome & Edge
sd help                                      # Xem danh sách lệnh
```
