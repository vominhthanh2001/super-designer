# Review 10 Dự án Thực tế & Benchmark Chrome/Edge — Super-Designer v3.0 (Tiếng Việt)

> **Chuyển ngôn ngữ Review:**
> **🇻🇳 Tiếng Việt** |
> [🇬🇧 English Review](../en/review.md) |
> [🇨🇳 中文评测](../zh/review.md) |
> [Về trang Tiếng Việt](./README.md) |
> [Trang gốc](../../README.md)

## Video Review v3.0 (Web · Desktop · Mobile App · Chrome & Edge Benchmark)

[![Xem Video Review v3.0 đầy đủ (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **Tải / xem video HD 1280×720:** [super-designer-review.mp4 (Release v3.0.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

![Toàn cảnh 10 dự án Super-Designer v3.0](../media/00-showcase-collage.png)

---

## Kết quả Benchmark thực tế: Google Chrome vs Microsoft Edge (Tải 4× CPU)

Đo bằng [benchmark_ui.py](../../skill/super-designer/scripts/benchmark_ui.py) trên **Chrome `159`** và **Microsoft Edge `159`** (cuộn chuột thật, giả lập tải laptop `4× CPU`, `1440×900` & `375×812`):

- **Kiểm tra tĩnh (`audit_ui.py`, 48 luật):** **10/10 dự án đạt `0 ERROR / 0 WARN`** (0 QA dropdown, 0 QA test drawer, 0 lỗi tương phản/ngôn ngữ).
- **Hiệu năng khung hình Chrome vs Edge:** **131–144 FPS** (`p95 ~7.1ms`), **độ chênh Edge so với Chrome ≤ ±2 FPS** (không tụt FPS trên DirectComposition của Edge), `0px` tràn ngang, `0` cắt dấu tiếng Việt, `0` lỗi mạng/console.

---

## 1. Web (`test-projects/web/` — 3 dự án)

### 01 · Sương Bếp — Ẩm thực Omakase theo mùa tại Huế (`http://127.0.0.1:4191/`)
- Trả lời thẳng *"Tối nay còn bàn không?"* ngay màn đầu bằng câu kết luận dịu mắt đồng bộ bảng màu giấy ấm.
- Sơ đồ **quầy gỗ óc chó 8 ghế tương tác** chọn trực tiếp vị trí ngồi đối diện bếp than hoa, đồ thị nhịp vị giác 6 món có 1 đường chuẩn cân bằng, xóa bỏ hoàn toàn checkbox giả lập QA.

![Sương Bếp v3.0](../media/01-web-suong-bep.png)

### 02 · Vang Âm Lab — Phòng thu Mastering & Đèn Analog (`http://127.0.0.1:4192/`)
- Giữ trọn máy đo analog lớp A nhưng đặt **kết luận âm sắc sống** ngay trên đồ thị (*"Giọng hát ấm dày, mượt dải cao — đạt chuẩn phát hành Spotify & Apple Music"*), vùng chuẩn `±1.5 dB` và nút **Nghe thử âm sắc** chạy Web Audio thật.
- Gắn 1 dòng cảm nhận đời thường ngay cạnh từng cần EQ và dưới `LUFS / CORR / THD` để ca sĩ lẫn kỹ sư đều hiểu ngay.

![Vang Âm Lab v3.0](../media/02-web-vang-am.png)

### 03 · Tạp Chí Dáng Việt — Kiến trúc & Vật liệu Bản địa (`http://127.0.0.1:4194/`)
- Mở bài bằng cảm giác không gian thật (*"Bước qua bức tường đá ong dày bốn tấc giữa trưa hè Sơn Tây, cái nóng dịu xuống ngay ba bốn độ"*), gắn cảm nhận nhiệt ẩm ngay cạnh thông số tường dày.
- Bổ sung biểu đồ cản nhiệt kết luận trực diện (1 đường mốc tường gạch ống `0,81 W/m·K`), bản vẽ mặt cắt đổi góc nắng tương tác và nhịp đọc tĩnh lặng `65ch`.

![Tạp Chí Dáng Việt v3.0](../media/03-web-dang-viet.png)

---

## 2. Desktop Workspaces (`test-projects/desktop/` — 2 dự án)

### 04 · AnTâm Clinic OS — Quản trị Phòng khám & Bệnh án (`http://127.0.0.1:4193/`)
- Gỡ bỏ hoàn toàn dropdown giả lập `[Dữ liệu thực ▾]` khỏi header, chỉ giữ 2 bộ chọn ca trực & vai trò thực tế.
- Dải KPI ưu tiên theo độ khẩn lâm sàng (`Cần xử trí ngay` đứng đầu), thanh bảng gom gọn thành `Hiển thị` + `Xuất / Nhập ▾` + `+ Tiếp nhận` (ẩn icon copy khi nghỉ), và biểu đồ lưu lượng kết luận thẳng điểm nghẽn cùng **1 đường mốc SLA 15 phút**.

![AnTâm Clinic OS v3.0](../media/04-desktop-antam-clinic.png)

### 05 · Vốn Lõi — Quản trị Tài sản & Dòng tiền Cá nhân (`http://127.0.0.1:4195/`)
- Header thu gọn còn 1 bộ chọn kỳ `30 ngày ▾` + `Chỉ xem` + `Cập nhật`; dải đầu tách rõ **Tiền sẵn dùng ngay (`348,5 triệu`)** khỏi tổng tài sản ròng và mở lối tắt `2 khoản chờ đối soát`.
- Biểu đồ kể chuyện kèm 1 đường nét đứt `Mục tiêu cuối năm · 4,80 tỷ`, bảng phân bổ ghi rõ tính thanh khoản đời thường, và modal `+ Ghi giao dịch` tự đọc số tiền VND bằng chữ tiếng Việt + ghi rõ `Phí: 0 ₫`.

![Vốn Lõi v3.0](../media/05-desktop-von-loi.png)

---

## 3. Mobile App (`test-projects/app/` — 5 dự án)

![5 Ứng dụng Mobile Human-First v3.0](../media/00-mobile-showcase-strip.png)

### 06 · Trạm Xanh — Bản đồ Trạm Sạc Xe Điện (`http://127.0.0.1:4201/`)
- Thay hoàn toàn kiểu "bản đồ nhốt hộp `240px`" bằng **bản đồ TP.HCM tràn viền toàn màn hình**, 1 thanh tìm nổi + nút định vị + chip lọc 1 chạm (`Còn chỗ ngay`, `Sạc nhanh ~20p`).
- Ghim bản đồ nói thẳng kết quả cho người lái (`Trống 4 chỗ · 7p`, `Còn 1 · 14p`, `Hết chỗ`) kèm **Bottom Sheet 3 nấc** (`peek → half → full`) mượt trên GPU.

![Trạm Xanh v3.0](../media/06-app-tram-xanh.png)

### 07 · Hạt Mộc — Đặt Cà Phê Đặc Sản & Tích Điểm (`http://127.0.0.1:4202/`)
- Header 1 dòng gọn (`Hạt Mộc` + `Thảo Điền · ~4 phút ▾`), hero nói thẳng hương vị & thời gian lấy đồ, thêm đặt lại món hay uống 1 chạm, thẻ món 3 thông tin và tab **Tích điểm** có biểu đồ tiền tiết kiệm.

![Hạt Mộc v3.0](../media/07-app-hat-moc.png)

### 08 · Nhịp Sâu — Giấc Ngủ, Nhịp Tim & Phục Hồi (`http://127.0.0.1:4203/`)
- Header 1 dòng sạch (`Nhịp Sâu` + `Đêm qua ▾`), màn đầu kết luận trong 2 giây (*"Sáng nay cơ thể đủ sức"*) gắn **thanh vùng ổn định cá nhân**, đẩy `HRV / RHR / SpO2` vào bảng giải thích dễ hiểu 1 chạm và Việt hóa hoàn toàn biểu đồ giấc ngủ (`Tỉnh giấc / Ngủ mơ / Ngủ nhẹ / Ngủ sâu`).

![Nhịp Sâu v3.0](../media/08-app-nhip-sau.png)

### 09 · Tổ Ấm OS — Nhà Thông Minh & Tiền Điện Gia Đình (`http://127.0.0.1:4204/`)
- Bảng màu ấm gia đình, nút **`Chữ lớn`** ngay trên header cho người lớn tuổi, màn đầu nói thẳng cảm giác & tiền điện (`"Nhà đang mát mẻ, tiền điện ở mức nhẹ"`, `24.900 ₫ / 40.000 ₫`, `Khoảng 3.600 ₫/giờ`), bỏ toàn bộ số Watt kỹ thuật trên thẻ thiết bị.

![Tổ Ấm OS v3.0](../media/09-app-to-am.png)

### 10 · Lộ Trình — Ví Vé Metro, Chuyến Bay & Tàu Hỏa (`http://127.0.0.1:4205/`)
- Header 1 dòng (`Lộ Trình` + `+ Thêm vé`), đẩy hành động cần làm ngay lên đầu vé (**"Ra Cửa 14B trước 14:25 · Còn khoảng 33 phút"**), nút mở mã QR độ tương phản cao và tab **Bản đồ M1** tràn viền 14 ga kèm bottom sheet 3 nấc.

![Lộ Trình v3.0](../media/10-app-lo-trinh.png)
