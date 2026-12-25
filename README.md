# Super-Designer v3.0

> **Ngôn ngữ / Language / 语言:**
> **🇻🇳 [Tiếng Việt](./docs/vi/README.md)** ([Review 10 dự án](./docs/vi/review.md)) ·
> **🇬🇧 [English](./docs/en/README.md)** ([Full Review](./docs/en/review.md)) ·
> **🇨🇳 [中文 (简体)](./docs/zh/README.md)** ([完整评测](./docs/zh/review.md))

Bộ quy chuẩn thiết kế giao diện **Human-First** thế hệ mới cho **Claude Code**, **OpenAI Codex** và **Google Gemini** — áp dụng thống nhất cho **Web**, **Desktop** và **Mobile App**, đi kèm **Benchmark thực tế Google Chrome + Microsoft Edge** và **7 lệnh gõ siêu gọn (`sd ...`)**.

[![Xem Video Review Super-Designer v3.0 (HD MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **Video Review v3.0 đầy đủ (1280×720 · MP4):** [Xem / tải super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

---

## Điểm bứt phá của phiên bản v3.0

1. **Diễn đạt dữ liệu cho người thật (Human-First Data Expression):**
   - Phân tách rõ **Người dùng phổ thông (`consumer`)** với **Chuyên gia vận hành (`specialist`)** trước khi dựng bố cục.
   - Chấm dứt lỗi "bản đồ nhốt trong hộp" (`Map-in-a-Box`): bản đồ chạy **tràn viền toàn màn hình** sau 1 thanh tìm nổi + **Bottom Sheet 3 nấc** (`peek → half → full`), ghim hiện kết quả đời thường (`Trống 4 chỗ · 7p`) thay vì thông số kỹ sư (`120kW`).
   - **Kết luận trong 2 giây trước, số liệu chuyên sâu 1 chạm sau:** biểu đồ dẫn bằng câu kết luận + đúng 1 đường mốc tham chiếu không đè chữ; xóa sạch mọi dropdown/menu giả lập QA (`Trực tuyến / Dữ liệu thực / Kiểm thử trạng thái`) khỏi giao diện người dùng.
2. **Verify & Benchmark 2 lõi thực tế: Google Chrome + Microsoft Edge:**
   - Đo FPS thật dưới cuộn chuột & tải laptop `4× CPU` trên cả **Chrome** lẫn **Microsoft Edge** (bắt sớm lỗi tụt khung của DirectComposition, blur, canvas và smooth-scroll trên Windows Edge).
   - Tự xuất báo cáo rõ ràng: **Đạt / Chưa đạt · Lỗi gì · Nguyên nhân gốc · Cách khắc phục**.
3. **7 lệnh "lười" gõ 1 dòng (`sd ...`):**
   - Chỉ cần gọi lệnh, AI tự dựng, tự kiểm tra tĩnh + đo Chrome/Edge, tự sửa lỗi chặn và trả báo cáo gọn:
     - `sd build <mô tả>` (`sd tạo`) · `sd renew <thư mục>` (`sd làm mới`) · `sd humanize <thư mục>` (`sd dễ hiểu`)
     - `sd verify <url/thư mục>` (`sd kiểm tra`) · `sd bench <url>` (`sd đo fps`) · `sd fix <thư mục>` (`sd sửa lỗi`) · `sd score <thư mục>` (`sd chấm điểm`)

---

## Toàn cảnh 10 dự án thực tế v3.0 (Web · Desktop · Mobile App)

![Toàn cảnh 10 dự án Super-Designer v3.0](docs/media/00-showcase-collage.png)

### Đường dẫn Review chi tiết theo từng ngôn ngữ

| Ngôn ngữ | Giới thiệu & hướng dẫn | Trang Review 10 dự án + Benchmark Chrome & Edge |
|---|---|---|
| **🇻🇳 Tiếng Việt** | [docs/vi/README.md](./docs/vi/README.md) | [docs/vi/review.md](./docs/vi/review.md) |
| **🇬🇧 English** | [docs/en/README.md](./docs/en/README.md) | [docs/en/review.md](./docs/en/review.md) |
| **🇨🇳 中文 (简体)** | [docs/zh/README.md](./docs/zh/README.md) | [docs/zh/review.md](./docs/zh/review.md) |

---

## Cài đặt & Chạy nhanh

```powershell
# Windows (PowerShell) — tự cài đồng bộ cho Claude, Codex, .agents & Gemini
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

```bash
# 1. Kiểm tra tĩnh 48 luật trên dự án bất kỳ
python skill/super-designer/scripts/audit_ui.py <thu-muc-du-an>

# 2. Benchmark trực tiếp trên Google Chrome + Microsoft Edge (tải 4x CPU)
python skill/super-designer/scripts/benchmark_ui.py --url http://127.0.0.1:4201/ --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4

# 3. Chạy xem trực tiếp toàn bộ 10 dự án mẫu (Web 4191-4194 · Desktop 4193/4195 · Mobile 4201-4205)
python serve_all.py
```
