# Super-Designer v0.5.0 (Tiếng Việt)

> **Ngôn ngữ:** **🇻🇳 Tiếng Việt** · [🇬🇧 English](../en/README.md) · [🇨🇳 中文](../zh/README.md) · [Trang gốc](../../README.md)

Skill thiết kế cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**. Nó buộc AI quyết hết trên một trang giấy trước dòng code đầu tiên, chép sẵn những thứ sản phẩm nào cũng cần thay vì viết lại, dồn sức cho đúng một điều người ta sẽ nhớ, rồi đưa cho một người không tham gia dựng xem một lần.

Các bản trước đã học được điều gì làm nên một trang đáng nhớ, nhưng trả giá bằng thời gian: có dự án mất 100 phút và bảy vòng chấm, số lỗi mỗi vòng là 11, 11, 8, 9, 4, 6, 11. Trang nào cũng luôn còn một lỗi nữa. Bản 0.5.0 giữ lại những gì làm trang đẹp và bỏ phần lặp. Hai skill khác được mổ ra để học: từ [ponytail](https://github.com/DietrichGebert/ponytail) là câu hỏi "cái này có cần viết không?", từ [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) là bốn phép kiểm rẻ nhất trong `sd probe`. Các bảng phong cách có sẵn của nó thì cố ý không lấy: hỏi cho tiệm sửa xe máy và tiệm may áo dài, nó đưa ra cùng một bộ màu và cùng một bố cục.

## Cách hoạt động

1. **Bắt đầu.** `sd new` chép bộ lõi: một tệp script và một tệp CSS, 21 KB, không cài gói, không build. Có kho dữ liệu chung cho hai phía, biểu mẫu tự nói chỗ sai, hộp thoại, hoàn tác, ngày và tiền Việt, cảnh động tự dừng khi không ai nhìn. Bộ lõi không có màu hay kiểu dáng, nên không làm các trang giống nhau.
2. **Quyết một lần.** Một trang `design.md`: khách đến để làm gì, trang làm từ chất liệu nào, người ta sẽ nhớ gì, cái gì chuyển động, và mọi chức năng của từng loại người dùng kèm chỗ có thể trục trặc. Danh sách đó là định nghĩa của "xong".
3. **Dựng điểm nhấn trước**, cả máy tính lẫn điện thoại. Nhìn một lần, sửa một lần, lúc còn rẻ.
4. **Phần còn lại viết một lượt**, mỗi tệp một lần.
5. **Để máy tìm lỗi.** `sd probe` bấm hết mọi thứ, `sd look` gom cả sản phẩm vào ba tấm ảnh.
6. **Một lần xem lại** bởi một phiên AI mới: thử từng chức năng, ra một danh sách rồi khóa lại. Sửa hết một lượt, chính người đó kiểm lại.
7. **`sd final`**: nhân của Safari, cửa sổ ứng dụng, tốc độ, độ giống các dự án trước, và một cổng chỉ tin bằng chứng.

## Một lần chạy thử

Đầu vào chỉ một câu: *"web bán diều sáo của một xưởng làng Bá Dương Nội, có trang khách và trang xưởng, dữ liệu mock"*. Giữ nút thì diều bốc lên, dây căng ra và ba ống sáo bắt đầu kêu. Ở xưởng, chính những con diều đó nằm trên bàn, làm tới đâu hiện tới đó.

![Trang thử: con diều lúc chạng vạng trên máy tính và điện thoại, và bàn thợ](../media/trial-dieu.jpg)

Một phiên AI quyết và dựng một lượt: bốn trang, chín chức năng, 465 dòng code riêng (41 KB). Một phiên khác xem lại một lần và tìm ra 14 điều: món hàng vừa ngừng bán bị lặng lẽ đổi thành món khác, bấm đúp ra hai đơn, hoàn tác lại quay về một ngày đang gõ dở. Sau hai lần kiểm, cả 14 đều hết, và `sd final` kết thúc bằng "This may be called finished". Từ `sd new` tới đó mất 34 phút, tính cả lúc sửa chính bộ skill. Năm trong 14 lỗi là loại sản phẩm nào cũng có thể mắc, nên được sửa trong bộ lõi và sẽ không quay lại. Đây là một đề tài, thử một lần. Tốc độ: 53 khung hình mỗi giây trên màn hình máy tính khi làm chậm bộ xử lý bốn lần, trong môi trường không có card đồ họa.

## Bắt đầu nhanh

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
# Trong khung chat AI
/super-designer-build web cho tiệm sửa xe máy
/super-designer-renew ./my-app
/super-designer-fix ./my-app http://127.0.0.1:5173/
```

```bash
# Terminal (cần: pip install playwright)
sd setup                      # một lần cho mỗi máy: WebKit, nhân của Safari và iPhone
sd new ./my-shop              # bộ lõi, trang trống, mẫu design.md
sd look http://127.0.0.1:4300/ --routes /,/admin/ --use "type #name Ana | press Enter"   # ba tấm ảnh
sd probe http://127.0.0.1:4300/ --routes /,/admin/      # bấm hết mọi thứ
sd final ./my-shop http://127.0.0.1:4300/ --name my-shop --routes /,/admin/ --workplace /admin/   # lúc cuối, một lần
sd clean ./my-shop            # ảnh cũ để lại gì trên ổ đĩa
```

## Lệnh

| Lệnh | Tác dụng |
|---|---|
| `/super-designer-build <ý tưởng>` | Quyết một lần, dựng một lần, một người xem lại, xong |
| `/super-designer-renew <thư mục>` | Làm một trang khác từ cùng sản phẩm: giữ chức năng, cất kiểu cũ đi và bản mới buộc phải khác nó |
| `/super-designer-fix <thư mục> [url]` | Sửa chức năng và lỗi, không đổi hướng thiết kế |
| `/super-designer-critique <url>` | Người xem lại duy nhất. Chạy trong phiên mới |
| `/super-designer-review <thư mục> [url]` | Chỉ đọc và báo cáo: thiết kế, chức năng, kỹ thuật |

## Nên biết

Bộ lõi đã thử trên Chrome và WebKit. WebKit trên Windows và Linux gần giống Safari nhưng không phải iPhone, còn cửa sổ ứng dụng là mô phỏng: hãy thử thật cả hai trước khi ra mắt. 10 trang mẫu được dựng bằng bản 0.4.0 trở về trước, cho thấy đúng sự giống nhau mà các bản sau muốn chấm dứt. [Review bản 0.4](./review.md) · [Benchmark 0.3 đến 0.4](../benchmarks/v0.3.0-vs-v0.4.0.md) · chạy bằng `python serve_all.py`.
