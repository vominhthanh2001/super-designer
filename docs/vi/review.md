# Review 10 Dự án Thực tế & Benchmark Chrome/Edge — Super-Designer v0.3.0 (Tiếng Việt)

> **Chuyển ngôn ngữ Review:**
> **🇻🇳 Tiếng Việt** |
> [🇬🇧 English Review](../en/review.md) |
> [🇨🇳 中文评测](../zh/review.md) |
> [📊 Benchmark thật 25 app](../benchmarks/2026-12-26-real-benchmark.md) |
> [Về trang Tiếng Việt](./README.md) |
> [Trang gốc](../../README.md)

## Video Review v0.3.0 (Web · Desktop · Mobile App · Chrome & Edge Benchmark)

[![Xem Video Review v0.3.0 đầy đủ (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

- **Tải / xem video HD 1280×720:** [super-designer-review.mp4 (Release v0.3.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

![Toàn cảnh 10 dự án Super-Designer v0.3.0](../media/00-showcase-collage.png)

---

## Kết quả Benchmark thực tế: Google Chrome vs Microsoft Edge (Tải 4× CPU)

Đo bằng [benchmark_ui.py](../../skill/super-designer/scripts/benchmark_ui.py) trên **Chrome `159.0.8154.113`** và **Microsoft Edge `159.0.4402.78`** (cuộn chuột thật, giả lập tải laptop `4× CPU`, `1440×900` & `375×812` — [xem bảng đủ 25 app](../benchmarks/2026-12-26-real-benchmark.md)):

- **Kiểm tra tĩnh (`audit_ui.py`, 48 luật):** **10/10 dự án đạt `0 ERROR / 0 WARN`** (so với `0/5` sạch và TB `22.2` lỗi/app khi không dùng skill).
- **Hiệu năng khung hình Chrome vs Edge:** TB **141.5 FPS Chrome / 141.6 FPS Edge**, **`0` lỗi FAIL runtime**, `0px` tràn ngang, `0` đè phần tử, `0` cắt chữ, `0` nút `<44px`, điểm khách quan TB **`99.4 / 100`** (so với **`24.6 / 100`** không dùng skill).

![So sánh No-Skill và Super-Designer v0.3.0 trên Web & Desktop](../media/h2h-web-desktop-en.png)

---

## 1. Web (`test-projects/web/` — 3 dự án)

### 01 · Kiri Counter — Ẩm thực Omakase theo mùa tại Portland (`http://127.0.0.1:4191/`)
- Trả lời thẳng *"Tối nay còn ghế không?"* ngay màn đầu bằng câu kết luận dịu mắt (`3 seats open — 2 together at 6:00 PM, 1 at 8:30 PM`), tiêu đề 2 dòng cân đối và giá `$165 / guest` rõ ràng.
- Sơ đồ **quầy gỗ óc chó 8 ghế tương tác**, đồ thị nhịp vị giác 6 món có 1 đường chuẩn cân bằng, xóa bỏ hoàn toàn checkbox giả lập QA.

![Kiri Counter v0.3.0](../media/01-web-omakase.png)

### 02 · Kestrel Mastering — Phòng thu Mastering & Đèn Analog (`http://127.0.0.1:4192/`)
- Giữ trọn máy đo analog lớp A nhưng đặt **kết luận âm sắc sống** ngay trên đồ thị (*"Warm vocals, silky top end — ready for Spotify & Apple Music"*), vùng chuẩn `±1.5 dB` và nút **Audition Tone** chạy Web Audio thật.
- Gắn 1 dòng cảm nhận âm nhạc đời thường dưới từng chỉ số `-13.5 LUFS / +0.92 CORR / 0.28% THD` thoáng và dễ đọc.

![Kestrel Mastering v0.3.0](../media/02-web-analog-studio.png)

### 03 · Monolith — Tạp chí Kiến trúc & Vật liệu Tự nhiên (`http://127.0.0.1:4194/`)
- Mở bài bằng cảm giác không gian thật (`3–7°C cooler indoors without mechanical air`), lưới metadata 2×2 sắc nét và nhịp đọc tạp chí tĩnh lặng `65ch`.
- Biểu đồ cản nhiệt có 1 đường mốc `Standard Brick · 0.81`, bản vẽ mặt cắt đổi góc nắng tương tác.

![Monolith Journal v0.3.0](../media/03-web-architecture-journal.png)

---

## 2. Desktop Workspaces (`test-projects/desktop/` — 2 dự án)

### 04 · Alder Clinical — Quản trị Hàng đợi & Xét nghiệm Phòng khám (`http://127.0.0.1:4193/`)
- Gỡ bỏ hoàn toàn dropdown giả lập QA khỏi header, chỉ giữ bộ chọn ca trực & vai trò thật.
- 4 thẻ KPI khẩn cấp có khung viền neo chắc chắn, thanh bảng gom gọn thành `Display` + `Export / Import ▾` + `+ Admit`, cột cảnh báo `Immediate Attention` hiển thị trọn vẹn không bị cắt `...`, kèm biểu đồ **mốc SLA 15 phút**.

![Alder Clinical v0.3.0](../media/04-desktop-clinical-os.png)

### 05 · Ledgerline — Quản trị Tài sản & Dòng tiền Cá nhân (`http://127.0.0.1:4195/`)
- Header tối giản (`Last 30 days` + `View Only` + `Sync`); tách rõ **tiền sẵn dùng ngay (`$184,200`)** khỏi tổng tài sản ròng (`$2,486,500`) kèm lối tắt `2 pending items`.
- Biểu đồ kể chuyện có 1 đường mục tiêu `Year-end plan · $2.38M`, bảng phân bổ thoáng và modal `+ Record Entry` tự đọc số tiền USD bằng chữ + ghi rõ phí `$0.00`.

![Ledgerline v0.3.0](../media/05-desktop-wealth-os.png)

---

## 3. Mobile App (`test-projects/app/` — 5 dự án)

![5 Ứng dụng Mobile Human-First v0.3.0](../media/00-mobile-showcase-strip.png)

### 06 · VoltWay — Bản đồ Trạm Sạc Xe Điện Tràn Viền (`http://127.0.0.1:4201/`)
- Bản đồ vector San Francisco tràn viền toàn màn hình, 1 thanh tìm nổi + 3 chip lọc 1 chạm gọn gàng (`All`, `Open now`, `Fast ~20m`) không bị cắt mép.
- Ghim bản đồ nói thẳng kết quả (`3 open · 4m`, `5 open · 9m`, `Full`) kèm **Bottom Sheet 3 nấc** (`peek → half → full`) mượt trên GPU.

![VoltWay v0.3.0](../media/06-app-ev-map.png)

### 07 · Alder Roasters — Đặt Cà Phê Đặc Sản & Tích Điểm (`http://127.0.0.1:4202/`)
- Header 1 dòng (`Alder Roasters` + `SoHo · ~4 min ▾`), hero 1 dòng eyebrow gọn gàng với khung ly cà phê kiểu mái vòm, đặt lại món quen 1 chạm và tab **Rewards** kèm mã QR lấy đồ.

![Alder Roasters v0.3.0](../media/07-app-specialty-coffee.png)

### 08 · Duskline — Giấc Ngủ, Nhịp Tim & Phục Hồi (`http://127.0.0.1:4203/`)
- Header 1 dòng sạch (`Duskline` + `Last Night ▾`), kết luận thể trạng trong 2 giây gắn **vùng ổn định cá nhân (`86/100`)**, đẩy `HRV / RHR / SpO2` vào bảng giải thích 1 chạm và biểu đồ giấc ngủ dạng viên thuốc mềm mại (`Awake / REM / Light / Deep`).

![Duskline v0.3.0](../media/08-app-sleep-recovery.png)

### 09 · Hearth Home — Nhà Thông Minh & Tiền Điện Gia Đình (`http://127.0.0.1:4204/`)
- Tông giấy ấm gia đình, nút **`Large Text`** trên header cho người lớn tuổi, báo thẳng tiền điện (`$1.85 / $3.00`, `About $0.28/hr`) thay vì thông số `kW` thô, thẻ thiết bị 48dp tên 1 dòng rõ ràng.

![Hearth Home v0.3.0](../media/09-app-smart-home.png)

### 10 · Waypass — Ví Vé Bay, Metro & Tàu Hỏa (`http://127.0.0.1:4205/`)
- Header 1 dòng (`Waypass` + `+ Add Pass`) cùng 3 chip chế độ vừa vặn (`Flight`, `Metro Line 1`, `Rail`), đẩy hành động cần làm lên đầu vé (**"Head to Gate 14B before 2:25 PM"**), nút QR tương phản cao, lịch trình đầy đủ không bị cắt và tab **Metro Map** tràn viền.

![Waypass v0.3.0](../media/10-app-transit-wallet.png)
