# Super-Designer v0.4.5 (Tiếng Việt)

> **Ngôn ngữ:** **🇻🇳 Tiếng Việt** · [🇬🇧 English](../en/README.md) · [🇨🇳 中文](../zh/README.md) · [Trang gốc](../../README.md)

Skill thiết kế cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**. Nó buộc AI hỏi khách đến để làm gì, chọn trang được làm từ chất liệu nào rồi mới xếp bố cục, sau đó để một phiên AI khác chỉ nhìn màn hình mà chấm. Kiểm tra kỹ thuật đứng cuối cùng.

Một trang có thể không có lỗi nào mà vẫn chẳng ai nhớ. Đến bản 0.4.1, repo đo lỗi rất kỹ nhưng chỉ đo lỗi; hai trang mẫu của chính nó, một nhà hàng và một tạp chí kiến trúc, giống nhau 5 trên 6 thói quen thị giác. Bản 0.4.2 đổi thứ được chấm. Bản 0.4.3 đòi bằng chứng trước khi báo xong và để máy của bạn tự nhớ những gì từng lọt lưới.

Rồi năm dự án dựng bằng bản 0.4.3 ra cùng một kiểu: chợ sỉ, tiệm may, công ty du lịch, sàn mua bán tài khoản đều thành những tờ thông tin chữ nhỏ trong ô viền mảnh, số liệu bằng chữ máy đánh. Khác màu, cùng một trang. Lỗi nằm ở chính skill: nó hỏi về biểu mẫu, nhãn, số liệu chính xác mà không hỏi có gì để ngắm. Bản 0.4.4 đổi các câu hỏi đó và so các trang sau khi bỏ hết màu. Cũng năm dự án ấy, làm lại bằng bản này, ra năm kiểu trang khác hẳn nhau.

Lần chạy đó lộ ra lỗi tiếp theo. Người chấm không có điểm dừng: 22 lượt chấm liền đều bắt làm lại, phần lớn vì cộng sai và nút bị cắt; đến khi được dặn tách lỗi khỏi góp ý thì lại cho đạt một tiệm thời trang mà sáu mẫu áo chỉ là hình vẽ nét nhỏ. Bản 0.4.5 bắt lỗi trước rồi mới hỏi thẩm mỹ, chỉ cho người chấm sáu lý do để chặn một trang, còn lại là góp ý, và mở mọi trang cả trong nhân của Safari lẫn trong cửa sổ ứng dụng.

## Cách hoạt động

1. **Đào đề tài.** Khách đến để làm gì, chọn phiên bản nào của đề tài, 20 thứ chỉ có ở thế giới đó kèm nguồn. Giấy tờ sổ sách chiếm tối đa 3 trong 20.
2. **Chọn chất liệu.** Ba hướng làm từ ba thứ khác nhau (ảnh chụp, một cảnh sống, con chữ, tranh vẽ, dữ liệu...), mỗi hướng có hạn mức số chữ. Hướng nào thay tên ngành khác vào vẫn hợp thì là khuôn mẫu, bỏ.
3. **Dựng** phần người ta sẽ nhớ trước tiên.
4. **Bấm hết.** `sd probe` tìm mọi thứ bấm được, kể cả trong hình vẽ, bấm từng cái rồi ghi lại trang trả lời gì. Nó cũng bắt chữ tràn khỏi khung, chữ đè lên nhau và chữ "hôm nay" ghi sai ngày.
5. **Săn lỗi.** Một phiên AI mới làm trọn 3 việc thật của từng loại người dùng, thử bẻ các lời hứa và đối chiếu mọi con số xuất hiện ở hai nơi.
6. **Chấm.** Một phiên AI mới xem bộ ảnh, đặt cạnh ảnh các dự án của bạn đã bỏ màu, và nói thứ cần bỏ trước. Khi nó cho đạt thì phiên thứ hai phải đồng ý. Chỉ sáu điều được phép chặn một trang, mọi thứ khác là góp ý.
7. **Sửa** đến khi hai người chấm cùng cho đạt trong một vòng. Tối đa 10 vòng; quá 10 vòng thì bàn giao là chưa xong. Điều hai người chấm cùng nói mà bên dựng không làm thì bạn là người quyết.
8. **Chứng minh và ghi nhớ.** `sd gate` liệt kê những gì còn thiếu trước khi được nói "xong". `sd lesson` giữ các loại lỗi ngay trên máy bạn, mọi dự án sau đều đọc, không cần chờ bản mới.

## Một lần chạy thử

Đầu vào chỉ một câu: *"Làm trang web dạng hacker cho một giải thi CTF 24 giờ ở Hà Nội"*. Ô đăng ký trên trang này mô phỏng một vùng nhớ 16 byte: tên đội dài quá thì đè lên địa chỉ trả về, trang sập, và cú sập đó trao luôn lá cờ đầu tiên.

![Trang thử: lúc nghỉ, sau khi tên đội tràn bộ đệm, và trên điện thoại](../media/trial-ctf.jpg)

Năm phiên AI khác nhau chấm trang này, chỉ qua ảnh chụp. Ba phiên đầu đòi làm lại; hai phiên cuối liên tiếp không thấy thiếu gì quan trọng. Những thứ bên dựng bỏ sót và người chấm bắt được: không có chỗ nộp cờ, không có bảng đề, không có lịch, ngày thi rơi vào chủ nhật và thứ hai, bảng xếp hạng mâu thuẫn với số đội đã giải. Kết quả cuối: 60 FPS trên máy tính và điện thoại (Chrome, CPU làm chậm 4 lần), 0 lỗi, 0 cảnh báo. Đây mới là một đề tài, thử một lần; nó cho thấy vòng lặp hoạt động ra sao, chưa chứng minh lần nào cũng tốt hơn.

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
/super-designer-critique http://127.0.0.1:5173/
```

```bash
# Terminal (cần: pip install playwright)
sd setup    # một lần cho mỗi máy: WebKit, nhân của Safari và iPhone
sd shots http://127.0.0.1:5173/ --out critique/round-1 --use "type #name Ana | press Enter" --use "press Enter"
sd probe http://127.0.0.1:5173/ --routes /,/admin
sd fingerprint check http://127.0.0.1:5173/ --name my-app
sd verify ./my-app http://127.0.0.1:5173/ --routes /,/admin
sd final ./my-app http://127.0.0.1:5173/ --name my-app --routes /,/admin --workplace /admin   # lúc cuối: WebKit, cửa sổ ứng dụng (WebView), tốc độ, cổng gate
sd clean ./my-app     # xem các vòng cũ để lại gì trên ổ đĩa
```

## Lệnh

| Lệnh | Tác dụng |
|---|---|
| `/super-designer-build <ý tưởng>` | Đào đề tài, ba hướng, dựng, vòng chấm, kiểm tra |
| `/super-designer-renew <thư mục>` | Làm một trang khác từ cùng sản phẩm: giữ chức năng, cất kiểu cũ đi trước và bản mới buộc phải khác nó |
| `/super-designer-critique <url>` | Người chấm độc lập, chỉ xem ảnh. Chạy trong phiên mới |
| `/super-designer-review <thư mục> [url]` | Chỉ đọc: thiết kế, việc thật, rồi kỹ thuật |
| `/super-designer-fix <thư mục> [url]` | Sửa việc bị kẹt và lỗi, không đổi hướng thiết kế |

## Trang mẫu

10 trang mẫu được dựng bằng bản 0.4.0 trở về trước và chưa dựng lại. Chúng cho thấy phần kỹ thuật sạch, và cả sự giống nhau mà các bản sau muốn chấm dứt. Chưa có trang nào được dựng trọn vẹn bằng bản 0.4.5. WebKit trên Windows và Linux gần giống Safari nhưng không phải iPhone, còn cửa sổ ứng dụng là mô phỏng: hãy thử thật cả hai trước khi ra mắt. [Review bản 0.4](./review.md) · [Benchmark 0.3 đến 0.4](../benchmarks/v0.3.0-vs-v0.4.0.md) · chạy bằng `python serve_all.py`.
