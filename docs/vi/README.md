# Super-Designer v0.4.1 (Tiếng Việt)

> **Ngôn ngữ:** **🇻🇳 Tiếng Việt** ([Review](./review.md)) · [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) · [🇨🇳 中文](../zh/README.md) ([评测](../zh/review.md)) · [📊 Benchmark](../benchmarks/v0.3.0-vs-v0.4.0.md) · [Trang gốc](../../README.md)

Skill thiết kế UI/UX siêu gọn (**3.5K tokens**, nhẹ hơn **93%** so với `v0.3.0`) cùng bộ kiểm chứng **Depth-2 đa trang Chrome + Microsoft Edge** cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**.

![So sánh Benchmark thực tế Super-Designer v0.3.0 và v0.4.0](../media/benchmark-v03-vs-v04.png)

*Xem bảng chi tiết từng app tại [Benchmark v0.3.0 vs v0.4.0](../benchmarks/v0.3.0-vs-v0.4.0.md) · [Video Review HD](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)*

## Cài đặt & Sử dụng nhanh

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

```text
# Trong khung chat IDE (Claude Code · Codex · Gemini · Antigravity)
/super-designer-build web đặt lịch cắt tóc nam hiện đại
/super-designer-renew ./my-app
/super-designer-review ./my-app
/super-designer-fix ./my-app
```

```bash
# Trong Terminal (cần `pip install playwright` khi chạy đo Chrome + Edge)
sd verify ./my-app http://127.0.0.1:5173/
sd verify ./my-app http://127.0.0.1:3000/ --routes /,/admin
sd help
```

## Lệnh sử dụng

| Lệnh IDE | Tác vụ |
|---|---|
| `/super-designer-build <mô tả>` | Tạo app mới theo La bàn 5 trục → chuyển động GPU không gian → audit tĩnh → đo Chrome + Edge Depth-2 |
| `/super-designer-renew <thư mục>` | Làm mới app cũ: giữ hồn thương hiệu, nâng cấp bố cục full-width, tương tác bay/nảy, Portal `Combobox` & thẻ mobile đủ cột |
| `/super-designer-review <thư mục> [url]` | *(Chỉ đọc)* Review mã nguồn FE + audit tĩnh + đo Chrome/Edge Depth-2 → chấm `/100` & chỉ rõ lỗi/nguyên nhân/cách sửa |
| `/super-designer-fix <thư mục> [url]` | Tự vá tận gốc tụt FPS Edge, bảng/Combobox bị cắt, rò `Escape` & nút `<44px` rồi đo lại tới khi đạt |

## 10 Dự án Mẫu Đã Làm Mới (`v0.4.0`)

![10 dự án Super-Designer v0.4.0](../media/00-showcase-collage.png)

👉 **[Xem Review 10 dự án](./review.md)** · Chạy cục bộ bằng `python serve_all.py`.
