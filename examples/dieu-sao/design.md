# Sáo Diều Bá Giang
Asked for: web bán diều sáo của một xưởng làng Bá Dương Nội, có trang khách và trang xưởng, dữ liệu mock
They come to: khách: ngẩng lên thấy con diều của mình và nghe được tiếng sáo của nó / thợ: biết sáng nay phải làm con nào
Version: diều sáo ven sông Hồng, thả đêm hè, thân tre phất giấy dó, dài 2 đến 5 mét. Không phải diều nilon ngoài công viên, không phải lễ hội diều Huế
Seen: cánh diều cong như trăng khuyết và không có đuôi; khung tre hiện qua giấy khi ngược sáng; bộ sáo 3 ống to dần gắn trên lưng; tiếng sáo kéo dài lên xuống theo gió; dây võng xuống vì nặng; diều to hơn người cầm; thả từ chiều tới khuya; thợ nghe tiếng mà gọt miệng sáo. Nguồn: nhandan.vn (dài từ 2,2 m, đủ 3 sáo), mytour.vn (không đuôi, giấy dó, nắp sáo gỗ mít), vietnamdiscovery.com (dây lèo, hình trăng khuyết), ảnh hội diều
Made of: bầu trời chạng vạng với con diều ngược sáng, vẽ bằng canvas / ở xưởng: chính những con diều đó nằm trên bàn, đang làm dở tới đâu thì hiện tới đó
First screen: trời phủ 100%, dưới 20 chữ, diều rộng hơn nửa màn hình, không có ô thẻ, không menu ngang, không khẩu hiệu
Look: Bricolage Grotesque (nét tre vót, có dấu tiếng Việt), trời xanh lá mạ sẫm ngả vàng chân trời, giấy dó, đỏ điều chỉ ở con dấu; không viền không bo góc because giấy, tre và trời không có góc bo
Remembered: kéo dây thì diều bốc lên và bộ sáo kêu
Moves: diều chao theo gió thật (gió giật không đều), dây võng rồi căng, kéo xuống thì diều vươn lên, buông thì trôi về từ từ. Everything else only answers a hand
On a phone: diều ở trên, đầu dây nằm ngay ngón cái, kéo bằng một tay
Thrown away: ảnh lễ hội (giống trang du lịch); bản vẽ kỹ thuật khung tre (thay tên bán ghế vẫn hợp)

## Functions
| Who | Does | Where | Ends with | When it goes wrong |
|---|---|---|---|---|
| Khách | Kéo dây, nghe sáo | / | Diều lên cao, sáo kêu to dần | Máy tắt tiếng hoặc muốn yên: có nút tắt |
| Khách | So các con diều theo cỡ thật | / | Thấy từng con cạnh người cao 1m65 | Con đang nghỉ làm: nói rõ, không đặt được |
| Khách | Đặt làm: con nào, bộ sáo nào, ngày lấy | /dat.html | Mã phiếu, giá, ngày hẹn | Thiếu tên, sai số, ngày sớm hơn số ngày cần làm |
| Khách | Tra phiếu bằng số điện thoại | /phieu.html | Thấy diều làm tới đâu | Không có phiếu: nói cách gọi xưởng |
| Khách | Hủy hoặc đổi ngày khi chưa phất giấy | /phieu.html | Phiếu đổi, hoàn tác được | Đã phất giấy: không cho, nói vì sao |
| Thợ | Xem hôm nay làm con nào, chuyển sang bước sau | /admin/ | Diều hiện thêm bước vừa xong, hoàn tác được | Giao rồi thì rời bàn |
| Thợ | Tìm phiếu theo tên hoặc số | /admin/ | Còn đúng phiếu đó | Không thấy: nói rõ |
| Thợ | Ghi phiếu cho khách tới xưởng | /admin/ | Phiếu nằm trên bàn | Thiếu mục, sai số |
| Thợ | Cho một con nghỉ làm hoặc làm lại | /admin/ | Trang khách đổi ngay | Phiếu đã nhận vẫn giữ |
Left out: thanh toán, vận chuyển, đăng nhập

## Facts that appear twice
| Fact | Worked out from | Shown in |
|---|---|---|
| Giá | kite.price + flute.price trong data.js | trang khách, đặt, phiếu, xưởng |
| Bước đang làm | order.step | phiếu, xưởng |
| Ngày sớm nhất | hôm nay + kite.days | đặt, đổi ngày, xưởng |
