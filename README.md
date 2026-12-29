# Super-Designer

**Tiếng Việt** · [English](./README.en.md) · [中文](./README.zh.md)

Skill thiết kế cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**. Bạn nói mình muốn gì; phần chưa nói thì nó hỏi lại, rồi dựng một trang web dễ hiểu với người phổ thông, thu hút và tinh tế. Nó làm theo luật, không theo mẫu có sẵn.

![Cách skill hoạt động: đọc và tìm chỗ thiếu, hỏi bạn, làm một màn hình trước, dựng phần còn lại, nhìn và bấm thử, sửa từ gốc cho đến khi hết lỗi, một AI mới dùng thử](./docs/media/flow.vi.png)

## Ba ý tưởng đằng sau

- **Bạn chọn, không phải AI chọn.** Không có bảng màu, bảng chữ hay bố cục mẫu. Chưa nói style thì nó hỏi. Thấy thiếu chức năng thì nó đề xuất, bạn đồng ý mới làm.
- **Luật thay cho thông số.** Mọi thứ ngay ngắn, không tràn, không đè lên nhau. Dữ liệu dài thì ba chấm, rê chuột hoặc chạm thì hiện đủ. Nút nhỏ gọn; nhiều nút quá thì nút chính ở ngoài, phần còn lại gom vào combo box. Chức năng nhỏ nằm trong chức năng lớn khi chúng liên quan với nhau.
- **Viết một lần, dùng mọi nơi.** Ô tick, combo box, lịch, thanh cuộn, hộp thoại, hoàn tác, ngày và tiền nằm trong bộ lõi 40 KB, theo đúng style đã chốt, không dùng kiểu mặc định của Windows. Dự án mới không cần framework hay build; dự án có sẵn thì giữ nguyên công nghệ.

Dựng xong, nó tự kiểm tra: xem trên các cỡ điện thoại còn nhiều người dùng, máy tính bảng và màn hình rộng, trong Chrome, nhân Safari và cửa sổ ứng dụng giả lập. Nó bấm từng nút, kéo cửa sổ từ rộng xuống hẹp, cho dữ liệu dài vào, sửa rồi kiểm tra lại.

## Cài đặt

```powershell
# Windows
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
.\install.ps1
pip install playwright
python -m playwright install webkit
```

```bash
# macOS / Linux
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
bash ./install.sh
pip3 install playwright
python3 -m playwright install webkit
```

Hai dòng cuối dành cho phần kiểm tra: cần có Python, và tải nhân của Safari một lần cho mỗi máy.

## Sử dụng

Gõ trong khung chat AI:

| Lệnh | Tác dụng |
|---|---|
| `/super-designer-build web cho tiệm sửa xe máy` | Hỏi, cho xem một màn hình, rồi dựng |
| `/super-designer-renew ./my-app` | Đổi giao diện cho cùng sản phẩm, giữ đủ chức năng |
| `/super-designer-fix ./my-app` | Sửa lỗi, không đổi style |
| `/super-designer-review ./my-app` | Xem và báo cáo, không sửa gì |

Các lệnh kiểm tra nằm trong `sd help`.

## Prompt chi tiết và prompt nghiệp dư

Hai trang bán quà Tết dưới đây cùng làm bằng skill này, dữ liệu mẫu. Một trang có yêu cầu viết kỹ, một trang chỉ có vài câu nói thường ngày.

![So sánh hai trang quà Tết: phía trên là prompt chi tiết và prompt nghiệp dư, phía dưới là trang trên máy tính, điện thoại và trang quản trị](./docs/media/compare.vi.jpg)

| | Prompt chi tiết | Prompt nghiệp dư |
|---|---|---|
| Bạn đã nói | Style, màu, chuyển động, từng chức năng | Muốn bán gì, dễ xài, người lớn tuổi bấm được |
| AI hỏi thêm | Chỉ hỏi về chức năng còn thiếu | Tên, logo, style, màu, nút chính, chức năng còn thiếu |
| Chức năng đề xuất | 6, làm 3 cái được đồng ý | 7, làm 4 cái được đồng ý |
| Trang quản trị | Có thêm tồn kho, nhân viên phụ trách, xử lý nhiều đơn một lúc | Một bảng gọn cho cả đơn lẻ và đơn công ty |

Chưa biết viết prompt thì cứ nói như bình thường, phần thiếu AI sẽ hỏi.

## Giấy phép

[MIT](./LICENSE): ai cũng dùng miễn phí được, kể cả làm việc kiếm tiền. Phông chữ trong thư mục `examples` có [giấy phép miễn phí riêng](./examples/dieu-sao/fonts/OFL.txt).
