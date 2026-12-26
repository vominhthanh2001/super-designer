# Super-Designer v0.4.0 (Tiếng Việt)

> **Ngôn ngữ / Language / 语言:**
> **🇻🇳 Tiếng Việt** · [Review 10 dự án](./review.md) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [📊 Benchmark thật 25 app](../benchmarks/2026-12-26-real-benchmark.md) |
> [Trang gốc](../../README.md)

Skill thiết kế UI/UX siêu gọn (**~3.2K tokens**, nhẹ hơn **93%** so với `v0.3.0`) và kiểm chứng **Depth-2 Chrome + Microsoft Edge** cho **Web**, **Desktop** và **Mobile App** trên **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**.

## Điểm mới ở `v0.4.0`
- **Siêu nhẹ (~3.2K tokens):** Rút gọn còn đúng 3 file Markdown cốt lõi (`SKILL.md`, `craft-and-motion.md`, `verify-and-fix.md`), giải phóng hoàn toàn context cho dự án.
- **Mở khóa sáng tạo & bỏ bẫy kiểm tra:** Thay 48 luật cứng bằng nhóm luật kỹ thuật thật không bó sáng tạo (`audit_ui.py` an toàn với dấu nháy JSX, `100vh/100dvh` 2 dòng, `blur > 12px`, allowlist `opsz` Google Fonts) + 3 trường phái chuyển động GPU theo phong cách (*Editorial Glide*, *Mechanical Snap*, *Tactile Instrument*).
- **Trực quan tương tác không gian (Spatial Causality):** Đích nhận luôn trong tầm tay khi cuộn (1 neo desktop + Floating Cart Dock ngón cái trên mobile), hiệu ứng bay GPU vào giỏ + nảy badge + `Combobox` Portal không bị cắt mép và chặn `Escape` đóng nhầm Drawer.
- **Kiểm chứng Depth-2 UTF-8 đa tab trên cả Chrome & Edge (`4× CPU`):** Tự chui sâu vào tab con & drawer mobile (hỗ trợ mượt tiếng Việt/Unicode), bắt thẳng bảng mobile bị ẩn cột, nút `<44×44px` toàn trang và bẫy `backdrop-filter` khi cuộn.

![Super-Designer v0.4.0 — 3 dự án thực tế kiểm chứng đầy đủ](../media/v04-showcase-collage.png)

[![Xem Video Review (MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

👉 **[Review 10 dự án](./review.md)** · **[Báo cáo Benchmark thật 25 app](../benchmarks/2026-12-26-real-benchmark.md)**

## Kết quả đo thật (25 app) & Sơ đồ hoạt động từng lệnh

![Số liệu đo thật trên 25 ứng dụng](../media/sd-card-01-numbers.png)
![So sánh No-Skill và Super-Designer trên Mobile](../media/sd-card-02-before-after.png)
![So sánh No-Skill và Super-Designer trên Web và Desktop](../media/h2h-web-desktop-en.png)
![Sơ đồ luồng hoạt động build và fix](../media/sd-card-03-build-fix-flow.png)
![Kiểm chứng hai lõi Chrome và Edge](../media/sd-card-04-verify-bench.png)
![Bảng chấm điểm thực tế và danh sách lệnh IDE/CLI](../media/sd-card-05-score-audit.png)

## Cách sử dụng nhanh (2 bước)

**Bước 1 — Tải về và cài 1 lần duy nhất:**

```powershell
# Windows (PowerShell) — cài đủ 5 skill v0.4.0 cho Claude, Codex, .agents, Gemini & CLI `sd`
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
/super-designer-review ./my-app
/super-designer-fix ./my-app
```

```bash
# Trong Terminal (từ bất kỳ thư mục dự án nào):
sd audit ./my-app                                   # Quét tĩnh các lỗi kỹ thuật thật (không bó sáng tạo)
sd bench http://127.0.0.1:5173/                     # Đo FPS & quét Depth-2 đa tab Chrome + Edge (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/           # Gộp audit tĩnh + benchmark Chrome & Edge Depth-2
sd help                                             # Xem danh sách lệnh
```

> *Lưu ý:* Lệnh `sd bench` / `sd verify` cần Python đã cài `playwright` (`pip install playwright`). Nếu terminal chưa nhận lệnh `sd`, thêm `%USERPROFILE%\.local\bin` (Windows) hoặc `~/.local/bin` (macOS/Linux) vào `PATH`.

## Lệnh dùng trong IDE / Chat AI

| Lệnh trong IDE | Tiếng Việt | Tác vụ |
|---|---|---|
| `/super-designer-build <mô tả>` | `sd tạo <mô tả>` | La bàn sáng tạo 5 trục → chuyển động GPU không gian → audit → đo **Chrome & Edge Depth-2** → tự sửa lỗi chặn |
| `/super-designer-renew <thư mục>` | `sd làm mới <thư mục>` | Tái thiết kế & nâng tầm app cũ (giữ hồn thương hiệu, full-width, bay vào giỏ, thẻ mobile không mất cột) → đo lại |
| `/super-designer-review <thư mục> [url]` | `sd review <thư mục>` | *(Chỉ đọc)* Review toàn bộ mã nguồn FE + audit tĩnh + đo **Chrome & Edge Depth-2** → chấm `/100` & bảng **Lỗi · Nguyên nhân · Cách khắc phục · Kết quả kỳ vọng** |
| `/super-designer-fix <thư mục> [url]` | `sd sửa lỗi <thư mục>` | Chạy review → tự sửa tận gốc mọi lỗi/tụt FPS/cắt Combobox/ẩn cột mobile → đo lại đến khi đạt |

![Toàn cảnh 10 dự án Super-Designer](../media/00-showcase-collage.png)
