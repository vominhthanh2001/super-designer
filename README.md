# Super-Designer

Bộ kỹ năng thiết kế giao diện web & ứng dụng cho **Claude Code**, **OpenAI Codex** và **Google Gemini**. Chỉ cần mô tả bằng ngôn ngữ tự nhiên, AI tự dựng giao diện đúng phong cách, mượt 60 FPS và tự kiểm lỗi trước khi bàn giao.

## Video Review

[![Xem video review HD (MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v1.0.0/super-designer-review.mp4)

- **Video HD đầy đủ (1280×720 · MP4):** [Xem / tải super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v1.0.0/super-designer-review.mp4)

## Skill này làm được gì?

- **Nền tảng thực tế:** Tổng hợp từ 230 sản phẩm chuẩn mực, Top 50 kiểu xuất hiện, Top 10 kiểu cuộn và 60 lỗi giao diện AI thường gặp.
- **Đúng chất từng lĩnh vực:** Tự vẽ logo SVG riêng (đồng bộ favicon), khóa 1 ngôn ngữ chuyển động đồng nhất và chọn bảng màu 60–30–10 (bỏ màu tím–xanh kiểu AI).
- **Tách rõ 2 loại trang:**
  - **Trang thương hiệu / khách hàng (`Experience`):** giữ trọn màu sắc chủ đề, bảng giá thanh lịch, không gắn rác quản trị hay nhãn xanh–vàng–đỏ lạc tông.
  - **Trang vận hành nhiều dữ liệu (`Operate`):** ưu tiên việc gấp, bảng gọn 5–7 cột, số căn phải, đủ lọc, chọn nhiều dòng, sao chép và xuất/nhập Excel.
- **Tương tác mượt & gọn:** Cuộn chuột và nhảy mục lục đều lướt êm, giữ cố định menu trên desktop, thẻ sản phẩm phản hồi gọn ngay trong khung, hộp thoại đóng 1 nhịp nguyên vẹn nội dung, không tràn dấu tiếng Việt và không vỡ trên điện thoại.
- **Tự kiểm tra & tự sửa:** Quét tự động **46 luật** (`audit_ui.py`) kèm kiểm đo FPS, dấu chữ, căn hàng và chống đè trên trình duyệt thật.

## 9 Dự án kiểm chứng thực tế

![Toàn cảnh 9 dự án kiểm chứng](docs/media/00-showcase-collage.png)

### 1. Mộc Sương — Tiệm Gốm Đà Lạt *(Nghiệm thu mù · Thương hiệu)*
Cuộn kể chuyện kéo màn liên tục, hover gọn trong khung ảnh kèm nút xem chi tiết, màu trạng thái hòa hợp gốm mộc, bảng giá nung gửi sạch đẹp.

![Mộc Sương — Kệ gốm thủ công](docs/media/01-moc-suong-catalog.png)

![Mộc Sương — Bảng giá nung gửi](docs/media/02-moc-suong-ledger.png)

### 2. Trục Việt — Điều phối Vận đơn *(Nghiệm thu mù · Vận hành nhiều dữ liệu)*
Hàng chờ sự cố gấp lên đầu trang, bảng 24 vận đơn gọn 7 cột kèm chọn cột, sao chép TSV, xuất/nhập Excel, xem chi tiết hành trình và quản lý đội xe/kho.

![Trục Việt — Điều phối vận đơn](docs/media/03-truc-viet-logistics.png)

### 3. KINETA A1 — Sản phẩm Âm thanh CNC
Phong cách công nghiệp cơ khí, bản vẽ mặt cắt tương tác, cuộn đồng bộ và cập nhật giá kiểu đồng hồ số.

![KINETA A1](docs/media/04-kineta-a1-product.png)

### 4. VORTEX M-04 — Cấu hình 3D Thời gian thực
Mô hình 3D WebGL xoay trực tiếp 60 FPS kết hợp chọn góc máy và vật liệu.

![VORTEX M-04](docs/media/05-vortex-m04-3d.png)

### 5. LUMA OS — Giao diện Kính Quang học
Hiệu ứng kính mờ kiểm soát chặt hiệu năng, chuyển mượt bối cảnh ánh sáng và không gian.

![LUMA OS](docs/media/06-luma-os-glass.png)

### 6. An Gia Estate — Nền tảng Bất động sản
Phong cách kiến trúc trang nhã, lọc căn hộ mượt và đối chiếu mặt bằng trực quan.

![An Gia Estate](docs/media/07-an-gia-estate.png)

### 7. PULSE GRID — Giám sát Sóng & Mini-Map
Biểu đồ sóng trực tiếp, bản đồ cụm máy chủ mini-map và dừng hoàn toàn vòng lặp khi tạm dừng.

![PULSE GRID](docs/media/08-pulse-grid-telemetry.png)

### 8. FLOWFORGE — Workflow Node kiểu n8n
Kéo thả nối dây các node, chỉnh tham số và chạy mô phỏng từng bước theo dòng dữ liệu.

![FLOWFORGE](docs/media/09-flowforge-n8n.png)

### 9. Minh Long HR — Nhân sự & Chấm công Sinh trắc
Chấm công khuôn mặt/vân tay có bước dự phòng, xem nhân sự theo bảng / cấp bậc / cây báo cáo.

![Minh Long HR](docs/media/10-minh-long-hr.png)

## Cài đặt nhanh (Claude · Codex · Gemini)

```powershell
# Windows (PowerShell)
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

**Quét kiểm tra một dự án UI bất kỳ:**
```bash
python skill/super-designer/scripts/audit_ui.py <thu-muc-du-an>
```

**Chạy 9 dự án mẫu trên máy** (chạy `npm install && npm run build` trong thư mục con thuộc `test-projects/`, rồi mở):
```bash
python serve_all.py
```
