# Super-Designer

**Tiếng Việt** · [English](./README.en.md) · [中文](./README.zh.md)

Skill thiết kế cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**. Bạn nói mình muốn gì, nó hỏi gọn một lần rồi dựng tới cuối một trang web dễ hiểu với người phổ thông, thu hút và tinh tế. Nó làm theo luật, không theo mẫu có sẵn.

![Trang mẫu Mây Về trên máy tính, điện thoại và trang quản trị](./docs/media/may-ve.jpg)

*“Mây Về”, thương hiệu hư cấu, ảnh do AI tạo. Dựng bằng skill này, làm mới bằng `/super-designer-renew` trong khoảng 28 phút, rồi chỉnh tay thêm cho màn hình lớn.*

## Cách hoạt động

![Bạn nói mình muốn gì, AI hỏi gọn một lần, làm màn hình đầu tiên, dựng hết các trang, kiểm tra một lượt, gom một danh sách lỗi, sửa một lần, chốt tối đa hai lần](./docs/media/flow.vi.png)

- **Bạn chọn, không phải AI chọn.** Không có bảng màu, bảng chữ hay bố cục mẫu. Không khí của trang đi theo điều bạn muốn đạt được. Chỗ nào chưa rõ thì nó hỏi, chỉ một lần, ngay từ đầu. Thấy thiếu chức năng thì nó đề xuất, bạn đồng ý mới làm.
- **Nhìn vào là tin.** Nó tìm điều người xem cần thấy để tin và muốn, rồi làm ra đúng điều đó, chỉ bằng cái thật. Trang nào cũng có chiều sâu.
- **Luật thay cho thông số.** Mọi thứ ngay ngắn, không tràn, không đè. Màn hình lớn thì dùng hết chỗ. Dữ liệu dài thì ba chấm, rê chuột hoặc chạm thì hiện đủ. Nút nhiều quá thì gom vào combo box.
- **Viết một lần, dùng mọi nơi.** Ô tick, combo box, lịch, thanh cuộn, hộp thoại, ngày và tiền nằm trong bộ lõi 43 KB, theo đúng style của bạn. Dự án mới không cần framework hay build; dự án có sẵn thì giữ nguyên công nghệ.
- **Nhẹ quota.** Một AI làm hết, không mở sub agent. Kiểm tra một lượt, sửa một lần, chốt tối đa hai lần.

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
| `/super-designer-build web cho tiệm sửa xe máy` | Hỏi một lần, rồi dựng tới cuối |
| `/super-designer-renew ./my-app` | Đổi giao diện và bố cục cho cùng sản phẩm, giữ đủ chức năng |
| `/super-designer-fix ./my-app` | Sửa lỗi, không đổi style |
| `/super-designer-review ./my-app` | Xem và báo cáo, không sửa gì |
| `/super-designer-critique http://127.0.0.1:4300` | Thêm một AI khác soát lại, khi bạn muốn |

Các lệnh kiểm tra nằm trong `sd help`.

## Prompt chi tiết và prompt nghiệp dư

Hai trang bán quà Tết dưới đây cùng làm bằng skill này (bản 0.1.1), dữ liệu mẫu. Một trang có yêu cầu viết kỹ, một trang chỉ có vài câu nói thường ngày.

![So sánh hai trang quà Tết: phía trên là prompt chi tiết và prompt nghiệp dư, phía dưới là trang trên máy tính, điện thoại và trang quản trị](./docs/media/compare.vi.jpg)

| | Prompt chi tiết | Prompt nghiệp dư |
|---|---|---|
| Bạn đã nói | Style, màu, chuyển động, từng chức năng | Muốn bán gì, dễ xài, người lớn tuổi bấm được |
| AI hỏi thêm | Chỉ hỏi về chức năng còn thiếu | Tên, logo, style, màu, nút chính, chức năng còn thiếu |
| Chức năng đề xuất | 6, làm 3 cái được đồng ý | 7, làm 4 cái được đồng ý |
| Trang quản trị | Có thêm tồn kho, nhân viên phụ trách, xử lý nhiều đơn một lúc | Một bảng gọn cho cả đơn lẻ và đơn công ty |

Chưa biết viết prompt thì cứ nói như bình thường, phần thiếu AI sẽ hỏi. Dán xong rồi đi làm việc khác cũng được: không ai trả lời thì nó làm theo phương án nó đề xuất và ghi vào báo cáo.

## Giấy phép

[MIT](./LICENSE): ai cũng dùng miễn phí được, kể cả làm việc kiếm tiền. Phông chữ trong thư mục `examples` có [giấy phép miễn phí riêng](./examples/dieu-sao/fonts/OFL.txt).
