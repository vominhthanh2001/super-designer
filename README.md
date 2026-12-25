# Super-Designer

Bộ quy chuẩn thiết kế giao diện dành cho **Claude Code**, **OpenAI Codex** và **Google Gemini**, áp dụng cho cả **Web**, **Desktop** và **Mobile App**.

## Những vấn đề dự án hướng tới giải quyết

Khi dùng AI để thiết kế và dựng giao diện thực tế, sản phẩm thường vấp phải một số lỗi lặp đi lặp lại khiến giao diện khó dùng hoặc mang cảm giác công nghiệp:

- **Lạm dụng hiệu ứng xuất hiện sai chỗ:** Đưa chuyển động trượt, phóng hoặc đổ tầng vào thẳng khu vực chức năng chính, bảng dữ liệu hay màn hình thao tác hằng ngày, thay vì chỉ dành cho vùng giới thiệu và trưng bày thương hiệu.
- **Lẫn lộn mục đích giữa các loại giao diện:** Trang giới thiệu sản phẩm bị gắn các chi tiết kiểu phần mềm quản trị (nhãn trạng thái xanh–vàng–đỏ lạc tông, bảng nặng nề, nút sao chép rải khắp nơi); ngược lại, màn hình vận hành nhiều dữ liệu lại thiếu bố cục gọn và công cụ xử lý hàng loạt.
- **Thẩm mỹ rập khuôn kiểu mẫu AI hoặc chạy theo hiệu ứng gây khó đọc:** Dễ rơi vào màu tím–xanh công nghiệp, nền trắng/đen gắt, chữ quá mờ, con trỏ chuột tự chế, cướp cuộn trang hoặc bố cục phô diễn làm giảm tốc độ đọc và thao tác.
- **Thiếu sự chỉn chu trong tương tác và hiển thị thực tế:** Chuyển trang, mở hộp thoại hay đóng danh sách bị giật cục; thông báo xuất hiện dày đặc thay vì phản hồi gọn ngay trên nút; dấu tiếng Việt bị cắt sát mép, lệch chiều cao giữa các nút cùng hàng, đè thành phần hoặc khó bấm trên điện thoại và Safari.

Super-Designer hướng tới việc giúp AI biết tự phân tích ngữ cảnh từng dự án trước khi viết mã: tách rõ khu vực trưng bày với khu vực làm việc, chọn ngôn ngữ thị giác phù hợp từng nền tảng (**Web**, **Desktop**, **Mobile App**) và ưu tiên cảm giác sử dụng mượt mà, tự nhiên cho người dùng cuối.

## Video Review (Web · Desktop · Mobile App)

[![Xem video review đầy đủ (MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v2.1.0/super-designer-review.mp4)

- **Video đầy đủ (1280×720 · MP4):** [Xem / tải super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v2.1.0/super-designer-review.mp4)

## Review các dự án áp dụng thực tế

![Toàn cảnh 10 dự án Web, Desktop và Mobile App](docs/media/00-showcase-collage.png)

### Web (`test-projects/web/`)

1. **Sương Bếp** — Trang giới thiệu ẩm thực theo mùa tại Huế, tách riêng khu vực trưng bày thực đơn với khu đặt bàn và bảng lịch phục vụ.
2. **Vang Âm Lab** — Trang giới thiệu phòng thu âm thanh analog và thiết bị đèn, kết hợp bảng điều chỉnh âm sắc trực quan và lịch đặt phòng thu.
3. **Tạp Chí Dáng Việt** — Trang tạp chí kiến trúc và vật liệu ưu tiên nhịp đọc dài tĩnh lặng, giữ chuyển động nhẹ khi đổi số và xem bản ảnh.

![Sương Bếp](docs/media/01-web-suong-bep.png)

![Vang Âm Lab](docs/media/02-web-vang-am.png)

![Tạp Chí Dáng Việt](docs/media/03-web-dang-viet.png)

### Desktop (`test-projects/desktop/`)

4. **AnTâm Clinic OS** — Phần mềm điều phối hàng đợi khám và xét nghiệm phòng khám, ưu tiên khả năng quét nhanh dữ liệu, xử lý theo lô và mở hồ sơ bệnh án gọn gàng.
5. **Vốn Lõi** — Công cụ theo dõi danh mục tài sản và dòng tiền cá nhân trên nền tối dịu mắt, kèm biểu đồ thu chi và sổ lệnh chi tiết.

![AnTâm Clinic OS](docs/media/04-desktop-antam-clinic.png)

![Vốn Lõi](docs/media/05-desktop-von-loi.png)

### Mobile App (`test-projects/app/`)

![5 ứng dụng Mobile áp dụng thực tế](docs/media/00-mobile-showcase-strip.png)

6. **Trạm Xanh** — Ứng dụng tìm trạm sạc xe điện, xem cổng trống trên bản đồ, kết nối trụ và theo dõi phiên sạc trên điện thoại.
7. **Hạt Mộc** — Ứng dụng đặt cà phê đặc sản nhận tại quầy, tách vùng giới thiệu mùa vụ với thao tác tìm món, tùy chỉnh ly và theo dõi đơn hàng.
8. **Nhịp Sâu** — Ứng dụng theo dõi giấc ngủ, nhịp tim và mức độ phục hồi trên giao diện tối, chú trọng độ rõ chữ và biểu đồ sinh học trên màn hình nhỏ.
9. **Tổ Ấm OS** — Ứng dụng điều khiển thiết bị nhà thông minh và giám sát điện năng theo hướng chạm nhanh, phản hồi tức thì ở các khu vực điều khiển.
10. **Lộ Trình** — Ứng dụng ví vé Metro, chuyến bay và tàu hỏa, tập trung vào thẻ lên tàu dễ đọc, mã QR qua cổng và sơ đồ tuyến ga trực quan.

## Cài đặt nhanh

```powershell
# Windows (PowerShell)
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

Chạy kiểm tra một thư mục giao diện bất kỳ:

```bash
python skill/super-designer/scripts/audit_ui.py <thu-muc-du-an>
```

Mở xem toàn bộ 10 dự án mẫu (`test-projects/web`, `desktop`, `app` sau khi build từng dự án):

```bash
python serve_all.py
```
