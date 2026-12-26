# Review 10 Dự án Mẫu — Super-Designer v0.4.0 (Tiếng Việt)

> **Ngôn ngữ:** **🇻🇳 Tiếng Việt** · [🇬🇧 English](../en/review.md) · [🇨🇳 中文评测](../zh/review.md) · [📊 Benchmark](../benchmarks/v0.3.0-vs-v0.4.0.md) · [Tổng quan Tiếng Việt](./README.md) · [Trang gốc](../../README.md)

Toàn bộ 10 dự án mẫu (`3 Web`, `2 Desktop`, `5 Mobile`) đã được làm mới bằng **`Super-Designer v0.4.0`** và kiểm chứng tuần tự trên **Chrome `159.0.8154.113`** & **Microsoft Edge `159.0.4402.78`** (`4× CPU`, `1440×900` & `375×812`, **292 tab Depth-2**).

- **Tỷ lệ đạt toàn bộ cổng kiểm chứng:** **10/10 (`100%`)** so với `5/10` ở `v0.3.0` (giảm **`34 → 0`** lỗi tĩnh + Depth-2).
- **Hiệu năng:** TB **141.6 FPS** trên cả Chrome & Edge (độ lệch Edge lớn nhất chỉ còn **`1.0 FPS`** thay vì `8.3 FPS`), **`0` khung `>50ms`**, `0px` tràn ngang, `0` nút `<44×44px`, `100%` Portal `Combobox` & phản hồi không gian.
- **Video Review HD (MP4):** [Xem / Tải về](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

![So sánh Benchmark thực tế Super-Designer v0.3.0 và v0.4.0](../media/benchmark-v03-vs-v04.png)

![10 dự án mẫu Super-Designer v0.4.0](../media/00-showcase-collage.png)

---

## 1. Web (`test-projects/web/` — 3 dự án)

### 01 · Kiri Counter — Ẩm thực Omakase, Portland (`http://127.0.0.1:4191/`)
- Sửa lỗi trục `opsz` Google Fonts (`1E → 0E`) và độ lệch Edge mobile (`-8.3 → -0.1 FPS`); bổ sung chọn ghế quầy óc chó kèm token bay GPU tới nút đặt bàn & nảy badge.

![Kiri Counter v0.4.0](../media/01-web-omakase.png)

### 02 · Kestrel Mastering — Phòng thu Analog Class-A (`http://127.0.0.1:4192/`)
- Xóa sạch `14` lỗi nút `<44×44px` trên Depth-2 mobile; nâng cấp đường cong tần số chuyển preset mượt GPU, nút nghe thử Web Audio và `Combobox` Portal chặn rò `Escape`.

![Kestrel Mastering v0.4.0](../media/02-web-analog-studio.png)

### 03 · Monolith — Tạp chí Kiến trúc & Khí hậu (`http://127.0.0.1:4194/`)
- Sửa lỗi font `opsz` và `6` lỗi chạm footnote `[1]/[2]/[3]` `<44×44px` trên mobile; thêm hiệu ứng góc nắng GPU, token bay khi lưu bài vào Folio và `Combobox` Portal không bị cắt mép.

![Monolith v0.4.0](../media/03-web-architecture-journal.png)

---

## 2. Desktop Workspaces (`test-projects/desktop/` — 2 dự án)

### 04 · Alder Clinical — Hàng đợi & Xét nghiệm Phòng khám (`http://127.0.0.1:4193/`)
- Xử lý trọn `10` nút `<44×44px` ở tab `Lab Results` mobile; nâng cấp thẻ mobile đủ cột không ẩn dữ liệu, lọc chéo theo biểu đồ giờ đến, `Combobox` Portal cô lập `Escape` và sáng nhẹ dòng mới nhập/duyệt.

![Alder Clinical v0.4.0](../media/04-desktop-clinical-os.png)

### 05 · Ledgerline — Tài sản & Dòng tiền Cá nhân (`http://127.0.0.1:4195/`)
- Xóa toàn bộ `10` lỗi Depth-2 mobile `<44×44px`, nén header dính mobile còn `103px`; thêm thanh trượt tab GPU `clip-path`, hiện chênh lệch `±delta` khi chuyển tiền và hỗ trợ `Undo` hoàn tác.

![Ledgerline v0.4.0](../media/05-desktop-wealth-os.png)

---

## 3. Mobile App (`test-projects/app/` — 5 dự án)

![5 Ứng dụng Mobile Super-Designer v0.4.0](../media/00-mobile-showcase-strip.png)

### 06 · VoltWay — Bản đồ Trạm Sạc Xe Điện (`http://127.0.0.1:4201/`)
- Bản đồ vector tràn viền kèm bottom sheet 3 nấc mượt GPU, ghim nảy khi chọn, xung báo sạc 2 nhịp hữu hạn (`0` animation vô hạn lúc nghỉ) và bộ lọc Portal `Combobox` (`144.0 / 144.0 FPS`).

![VoltWay v0.4.0](../media/06-app-ev-map.png)

### 07 · Alder Roasters — Đặt Cà Phê Đặc Sản (`http://127.0.0.1:4202/`)
- Hiệu ứng bay parabol GPU vào giỏ, Floating Cart Dock vùng ngón cái, cụm tăng giảm `− qty +` `>=44×44px` ngay trên thẻ món và chọn chi nhánh bằng Portal (`144.0 FPS` desktop trên 44 tab).

![Alder Roasters v0.4.0](../media/07-app-specialty-coffee.png)

### 08 · Duskline — Giấc Ngủ & Phục Hồi (`http://127.0.0.1:4203/`)
- Biểu đồ giấc ngủ trượt mượt GPU, số liệu lăn mượt, xung beacon khi đổi khung ngày và bộ chọn `Last Night` dạng Portal (`0E/0W`, sạch cả `40` tab Depth-2).

![Duskline v0.4.0](../media/08-app-sleep-recovery.png)

### 09 · Hearth Home — Nhà Thông Minh & Tiền Điện (`http://127.0.0.1:4204/`)
- Giao diện tông ấm dễ đọc cho gia đình kèm nút `Large Text`, phản hồi bay WAAPI khi bật/tắt thiết bị hoặc cảnh nhà và bộ chọn phòng Portal (`0E/0W`, sạch `32` tab Depth-2).

![Hearth Home v0.4.0](../media/09-app-smart-home.png)

### 10 · Waypass — Ví Vé Bay, Metro & Tàu (`http://127.0.0.1:4205/`)
- Token vé bay mượt vào Wallet khi thêm vé/đổi phương tiện kèm sáng nhẹ khi hạ cánh & nút `Undo`, thanh thống kê tuần `>=48px` lọc chéo lịch sử và tìm ga dạng Portal (`144.0 / 144.0 FPS`).

![Waypass v0.4.0](../media/10-app-transit-wallet.png)
