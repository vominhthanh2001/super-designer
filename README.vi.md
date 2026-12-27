# Super-Designer

[English](./README.md) · **Tiếng Việt** · [中文](./README.zh.md)

Skill thiết kế cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**. Bạn đưa một câu, nó trả lại một trang web hoàn chỉnh mang đúng chất của đề tài, ít code, và một chuyển động đáng nhớ thay cho cả đống hiệu ứng.

![Cách skill hoạt động: một câu, quyết một lần, dựng một lượt, một lần xem với một danh sách, chốt bằng chứng](./docs/media/flow.png)

## Ba ý tưởng đằng sau

- **Không bao giờ dùng phong cách có sẵn.** Không có bảng màu, bảng chữ hay bố cục mẫu. Trang nào cũng làm từ một thứ của chính đề tài, và trang mới được so với các dự án trước của bạn sau khi bỏ hết màu.
- **Thứ gì lúc nào cũng giống nhau thì chép.** Biểu mẫu, hoàn tác, hộp thoại, ngày, tiền và phần nối trang khách với trang quản trị nằm trong bộ lõi 21 KB, không mang kiểu dáng. Không framework, không cài gói, không build. AI chỉ viết phần khác biệt của nghề bạn.
- **Luôn có điểm dừng.** Một người xem lại, một danh sách, kiểm tối đa hai lần. Sau đó bạn là người quyết, không phải một vòng lặp.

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
| `/super-designer-build web cho tiệm sửa xe máy` | Dựng từ một câu |
| `/super-designer-renew ./my-app` | Làm một trang khác từ cùng sản phẩm, giữ đủ chức năng |
| `/super-designer-fix ./my-app` | Sửa lỗi, không đổi thiết kế |
| `/super-designer-review ./my-app` | Xem và báo cáo, không sửa gì |

Các lệnh kiểm tra nằm trong `sd help`.

## Một ví dụ

*"Web bán diều sáo của một xưởng làng, có trang khách và trang xưởng, dữ liệu mock."* Giữ nút: diều bốc lên, dây căng ra và bộ sáo tre bắt đầu kêu. Ở xưởng, chính những con diều đó nằm trên bàn, làm tới đâu hiện tới đó.

![Con diều lúc chạng vạng trên máy tính và điện thoại, các cỡ diều cạnh người thật, và bàn thợ](./docs/media/trial-dieu.jpg)

Bốn trang, chín chức năng, 465 dòng code. Người xem lại tìm ra 14 lỗi ở bản đầu; sau hai lần kiểm thì hết cả 14. Bấm đúp [`examples/dieu-sao/index.html`](./examples/dieu-sao/) để mở.

## Nên biết

- Một ví dụ cho thấy cách làm việc, không hứa trang nào cũng đẹp như vậy.
- WebKit trên Windows và Linux gần giống Safari nhưng không phải iPhone, còn cửa sổ ứng dụng là mô phỏng. Hãy thử thật cả hai trước khi ra mắt.
- Câu hỏi "cái này có cần viết không?" học từ [ponytail](https://github.com/DietrichGebert/ponytail); bốn phép kiểm lấy ý từ [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).

## Giấy phép

[MIT](./LICENSE): ai cũng dùng miễn phí được, kể cả làm việc kiếm tiền. Phông chữ trong ví dụ có [giấy phép miễn phí riêng](./examples/dieu-sao/fonts/OFL.txt).
