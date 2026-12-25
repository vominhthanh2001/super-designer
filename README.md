# Super-Designer

Bộ kỹ năng thiết kế giao diện web & ứng dụng cho **Claude Code**, **OpenAI Codex** và **Google Gemini**. Chỉ cần mô tả bằng ngôn ngữ tự nhiên, AI tự dựng giao diện có gu mỹ thuật, mượt 60 FPS và tự kiểm lỗi trước khi bàn giao.

## Video Review

[![Xem video review HD (MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v2.0.0/super-designer-review.mp4)

- **Video HD đầy đủ (1280×720 · MP4):** [Xem / tải super-designer-review.mp4](https://github.com/vominhthanh2001/super-designer/releases/download/v2.0.0/super-designer-review.mp4)

## Skill này làm được gì?

- **Nền tảng mỹ thuật thực chiến:** Kết hợp 5 nguyên lý thẩm mỹ (nền trung tính pha sắc OKLCH, viền phản chiếu đỉnh dark-mode, typography quang học an toàn dấu tiếng Việt, khoảng thở *Ma* & lưới bất đối xứng 12 cột, ảnh đồng bộ ánh sáng & nét icon đồng nhất) — **cấm tuyệt đối** các bẫy Awwwards làm hỏng UX (chữ mờ `< 3:1`, font mảnh `100–200`, cướp cuộn, `cursor: none`, live SVG noise/WebGL nặng).
- **Đúng chất từng lĩnh vực:** Tự vẽ logo SVG riêng (đồng bộ favicon), khóa 1 ngôn ngữ chuyển động đồng nhất và bảng màu 60–30–10 (bỏ màu tím–xanh kiểu AI).
- **Tách bạch 3 chế độ bề mặt:**
  - **Thương hiệu (`Experience`):** giữ trọn màu sắc chủ đề, khoảng thở rộng, bảng giá thanh lịch, không rác quản trị hay nhãn xanh–vàng–đỏ lạc tông.
  - **Đọc sâu (`Read`):** cột chữ `60–70ch`, mục lục bám dính, chú thích rõ ràng, không hiệu ứng gây nhiễu.
  - **Vận hành nhiều dữ liệu (`Operate`):** ưu tiên hàng chờ xử lý, bảng gọn 5–7 cột vừa khung `1440px`, số căn phải, đủ lọc, chọn nhiều dòng, sao chép và xuất/nhập Excel.
- **Tự kiểm tra & tự sửa:** Quét tự động **50 luật** (`audit_ui.py` — chặn 65 lỗi AI & Awwwards, kiểm luôn trục Google Fonts `opsz`) kèm kiểm đo thực tế trên trình duyệt Desktop & Mobile.

## 5 Dự án kiểm chứng theo 5 thể loại

![Toàn cảnh 5 dự án kiểm chứng](docs/media/00-showcase-collage.png)

### 1. Sương Bếp — Ẩm thực Fine Dining / Omakase Huế *(`Experience` · Warm Paper Ma)*
Nền giấy ấm OKLCH, khoảng thở *Ma* bất đối xứng, serif tiếng Việt sắc nét, cuộn kể chuyện kéo màn liên tục và thẻ món ăn hover gọn trong khung.

![Sương Bếp — Hero Omakase](docs/media/01-suong-bep-omakase.png)

![Sương Bếp — Thực đơn nếm vị](docs/media/02-suong-bep-courses.png)

### 2. Vang Âm Lab — Phòng thu Mastering & Đèn Analog *(`Experience` · Dark Specular)*
Bậc sáng tối OKLCH kèm viền phản chiếu đỉnh, bàn EQ/VU Canvas tương tác thời gian thực, ảnh macro thiết bị đồng bộ ánh sáng thấp.

![Vang Âm Lab — Phòng thu Mastering](docs/media/03-vang-am-studio.png)

### 3. AnTâm Clinic OS — Quản trị Phòng khám & Bệnh án *(`Operate` · Mineral Light)*
Nền đá khoáng dịu mắt, bảng hàng đợi khám 7 cột vừa khít khung `1440px`, chọn hàng loạt, sao chép cột/dòng, xuất/nhập Excel, hồ sơ bệnh án trượt êm và đủ 5 trạng thái hệ thống.

![AnTâm Clinic OS — Điều phối khám & xét nghiệm](docs/media/04-antam-clinic-os.png)

### 4. Tạp Chí Dáng Việt — Kiến trúc & Vật liệu *(`Read` · Archival Editorial)*
Cột đọc `65ch` thoáng mắt, mục lục bám dính lướt mượt, bản vẽ mặt cắt SVG đồng bộ nét chữ, ghi chú footnote mở tại chỗ và bộ ảnh kiến trúc ánh sáng tự nhiên đồng nhất.

![Tạp Chí Dáng Việt — Không Gian, Đá Ong & Ánh Sáng](docs/media/05-dang-viet-journal.png)

### 5. Vốn Lõi — Quản trị Tài sản & Dòng tiền *(`Operate` · Dark Precision)*
Bảng tối chuẩn tương phản AA, biểu đồ `<canvas>` tài sản ròng & thu/chi tương tác trực tiếp, sổ lệnh đầy đủ công cụ bảng và chế độ khóa quyền kiểm toán.

![Vốn Lõi — Quản trị tài sản & dòng tiền](docs/media/06-von-loi-wealth-os.png)

## Cài đặt nhanh (Claude · Codex · Gemini)

```powershell
# Windows (PowerShell)
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

**Quét kiểm tra một dự án UI bất kỳ:**
```bash
python skill/super-designer/scripts/audit_ui.py <thu-muc-du-an>
```

**Chạy 5 dự án mẫu trên máy** (chạy `npm ci && npm run build` trong thư mục con thuộc `test-projects/`, rồi mở):
```bash
python serve_all.py
```
