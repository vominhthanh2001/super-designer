# Super-Designer v3.0 (Tiếng Việt)

> **Ngôn ngữ / Language / 语言:**
> **🇻🇳 Tiếng Việt** · [Review 10 dự án](./review.md) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> [🇨🇳 中文 (简体)](../zh/README.md) ([评测](../zh/review.md)) |
> [Trang gốc](../../README.md)

Bộ quy chuẩn thiết kế giao diện **Human-First** dành cho **Claude Code**, **OpenAI Codex** và **Google Gemini**, áp dụng cho **Web**, **Desktop** và **Mobile App**.

[![Xem Video Review v3.0 (MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

## Những vấn đề v3.0 giải quyết triệt để

- **Giao diện mang "tư duy kỹ sư / AI" khó hiểu với người thường:** Đập thẳng `120kW`, `HRV 68 ms`, `1.42 kW`, `REM`, `PNR` vào màn đầu thay vì trả lời câu hỏi thực tế trong 2 giây.
- **"Bản đồ nhốt trong hộp" (`Map-in-a-Box`) & Header quá tải:** Ép bản đồ mobile vào ô vuông `240px` dưới 2 tầng dropdown, hoặc nhét `[Trực tuyến ▾]` / `[Dữ liệu thực ▾]` / mục `"Chế độ kiểm thử"` của lập trình viên vào giao diện người dùng cuối.
- **Lạm dụng hiệu ứng xuất hiện sai vùng & tụt FPS trên Microsoft Edge:** Đưa hiệu ứng trượt vào màn làm việc hằng ngày; blur chồng lớp, canvas quá khổ hoặc smooth-scroll xung đột làm Edge trên Windows rớt khung hình dù Chrome vẫn mượt.
- **Thao tác lặp rườm rà khi dùng skill:** Phải viết prompt dài mỗi lần muốn dựng mới, làm gọn dữ liệu hay đo kiểm tra tốc độ.

## 7 lệnh nhanh ("lười") tích hợp sẵn

Chỉ cần gõ 1 dòng lệnh (tiếng Anh hoặc tiếng Việt), AI tự chạy đủ quy trình và báo cáo gọn:

| Lệnh gọn | Tiếng Việt | Việc AI tự thực hiện |
|---|---|---|
| `sd build <mô tả>` | `sd tạo <mô tả>` | Dựng full UI theo Audience/Style → build → kiểm tra tĩnh → đo Chrome & Edge → tự sửa lỗi chặn |
| `sd renew <thư mục>` | `sd làm mới <thư mục>` | Tái thiết kế app cũ theo chuẩn Human-First, bỏ QA chrome → build → audit → đo Chrome & Edge |
| `sd verify <url/thư mục>` | `sd kiểm tra <url/thư mục>` | *(Chỉ đọc)* Kiểm tra tĩnh + đo thực tế Chrome & Edge → báo **Đạt / Chưa đạt · Lỗi gì · Nguyên nhân · Cách khắc phục** |
| `sd fix <thư mục> [url]` | `sd sửa lỗi <thư mục>` | Chạy verify → tự sửa tận gốc mọi lỗi/tụt FPS/đè chữ → build & đo lại đến khi đạt |
| `sd bench <url...>` | `sd đo fps <url...>` | *(Chỉ đọc)* So sánh FPS thực tế **Chrome vs Microsoft Edge**, p95/max frame time, blur/canvas budget |
| `sd humanize <thư mục>` | `sd dễ hiểu <thư mục>` | Đổi cách diễn đạt dữ liệu sang ngôn ngữ đời thường, kết luận trước số liệu sau |
| `sd score <thư mục> [url]` | `sd chấm điểm <thư mục>` | *(Chỉ đọc)* Chấm điểm 10 hạng mục `/100` + liệt kê Top 3 việc sửa đáng giá nhất |

## Xem Review 10 dự án thực tế & Benchmark Chrome/Edge

👉 **[Mở trang Review chi tiết Tiếng Việt (10 dự án + bảng đo Chrome & Edge)](./review.md)**

![Toàn cảnh 10 dự án Super-Designer v3.0](../media/00-showcase-collage.png)

## Cài đặt nhanh

```powershell
# Windows (PowerShell)
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```
