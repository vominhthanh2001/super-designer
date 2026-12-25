# Super-Designer

**Bộ kỹ năng (Agent Skill) thiết kế giao diện web & ứng dụng thực chiến** dành cho **Claude Code**, **OpenAI Codex** và **Google Gemini / Antigravity**.

Mục tiêu của **Super-Designer** rất đơn giản: khi bạn đưa một yêu cầu bằng **ngôn ngữ tự nhiên đời thường** (không cần mô tả kỹ thuật dài dòng), AI sẽ tự dựng ra một sản phẩm **có hồn, có phong cách riêng, mượt khi dùng thật trên cả máy tính lẫn điện thoại**, thay vì những mẫu giao diện AI na ná nhau, cứng đơ, đầy lỗi chữ hay chắp vá.

---

## Video Review Trực Quan

Nhấn vào hình động bên dưới để xem hoặc tải **video review đầy đủ chất lượng HD (1280×720)** ghi lại thao tác thực tế trên cả 9 dự án đã dựng từ bộ skill (cuộn mượt, hiệu ứng chuyển cảnh theo phong cách, mở/đóng hộp thoại, lọc bảng, xoay 3D, chạy workflow):

[![Video Review Trực Quan — Super-Designer (Nhấn để xem bản HD MP4)](docs/media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v1.0.0/super-designer-review.mp4)

- **Xem / tải trực tiếp video HD đầy đủ (MP4):** [super-designer-review.mp4 (Release v1.0.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v1.0.0/super-designer-review.mp4) · hoặc tệp gốc trong kho mã tại [docs/media/super-designer-review.mp4](docs/media/super-designer-review.mp4)

---

## Bộ skill này đã làm được những gì?

### 1. Học từ thực tế thay vì cảm tính
Thay vì viết vài dòng hướng dẫn chung chung, bộ skill được tổng hợp có hệ thống từ:
- **230 trang web, ứng dụng di động và hệ thống thiết kế hàng đầu** trên Desktop, Mobile, Safari/WebKit, iOS và Android.
- **268 kiểu hiệu ứng xuất hiện được ưa chuộng** rút gọn thành **Top 50 mẫu mượt 60 FPS**.
- **62 kiểu cuộn trang thịnh hành** rút gọn thành **Top 10 mẫu cuộn mượt, không xung đột thanh cuộn và tương thích Safari/Mobile**.
- **60 lỗi điển hình mà AI thường mắc phải khi tự thiết kế giao diện**, kèm quy tắc xử lý dứt điểm từng lỗi.

### 2. Giải quyết triệt để các "bệnh chung" của giao diện do AI tạo ra
- **Hết kiểu giao diện AI một màu:** Không tự động dùng màu tím–xanh neon hay các khối phát sáng mờ ảo vô nghĩa. Mỗi sản phẩm tự chọn bảng màu 60–30–10 đúng với lĩnh vực thực tế.
- **Logo riêng và phong cách chuyển động đồng nhất cho từng dự án:** Mỗi website đều có logo hình học vẽ bằng SVG riêng khớp phong cách (và đồng bộ làm biểu tượng trên tab trình duyệt). Mọi thành phần trong cùng một trang dùng chung một ngôn ngữ chuyển động: trang công nghiệp chuyển động dứt khoát kiểu máy móc, trang lập trình chuyển động sắc gọn kiểu dòng lệnh, trang kiến trúc/thủ công chuyển động chậm rãi trang nhã, trang kính quang học chuyển động êm nhẹ — không còn cảnh trang nào cũng trượt từ dưới lên giống hệt nhau.
- **Tách bạch rõ trang dành cho khách hàng và trang dành cho nhân viên vận hành:**
  - Với **trang thương hiệu / cửa hàng / giới thiệu sản phẩm**: giữ không khí đúng chủ đề, bảng giá trình bày thanh lịch dễ đọc, màu trạng thái hòa hợp vào bảng màu của thương hiệu (không biến trang gốm hay trang sản phẩm thành bảng quản trị gắn đầy ô tích chọn hay nhãn xanh–vàng–đỏ chói mắt), nút sao chép chỉ đặt ở vài thông tin liên hệ thật sự cần thiết.
  - Với **trang quản lý vận hành nhiều dữ liệu** (nhân sự, vận đơn, giám sát hệ thống, quy trình tự động): ưu tiên hàng chờ việc cần xử lý ngay trên màn hình đầu tiên, bảng dữ liệu gọn 5–7 cột chính dễ quét, số tiền và thời gian căn thẳng hàng dễ đối chiếu, tích hợp sẵn chọn nhiều dòng, sao chép từng ô/cột/bảng, xuất file Excel/CSV và nhập dữ liệu từ Excel.
- **Tương tác tinh tế, mượt và không đơ:**
  - Bộ chọn thả xuống (combobox), mục đóng mở, chuyển tab và hộp thoại chi tiết đều có hiệu ứng mở và đóng mượt mà, giữ nguyên toàn bộ nội dung trong suốt nhịp đóng (không bị xóa chữ trước rồi khung rỗng mới biến mất).
  - Rê chuột vào thẻ sản phẩm có phản hồi gọn ngay bên trong khung ảnh (phóng nhẹ ảnh và lộ tín hiệu bấm xem chi tiết), không bật cửa sổ nổi chạy theo chuột che mất sản phẩm bên cạnh.
  - Cuộn con lăn chuột êm có quán tính, bấm nút điều hướng mục lục lướt mượt từ từ tới đúng khu vực và giữ cố định thanh menu trên màn hình máy tính để người dùng không bị mất phương hướng.
  - Bấm nút sao chép hay thao tác nhanh chỉ đổi trực tiếp biểu tượng ngay tại nút (từ sao chép sang dấu tích hoặc vòng quay tải), không bật thông báo nổi gây rối ở góc màn hình.
  - Kể chuyện bằng ảnh khi cuộn có chiều sâu và chuyển cảnh liên tục theo nhịp lướt tay thay vì để ảnh đứng bám thụ động.
- **Chăm chút tiếng Việt và trải nghiệm di động:** Tự động kiểm tra độ cao nút và nhãn để chữ tiếng Việt nhiều dấu (như *Ổn định*, *Hệ thống*, *Sắp đầy*) không bao giờ bị cắt mất dấu; đảm bảo mọi nút trong cùng một hàng đều cao bằng nhau; trên điện thoại không bị tràn ngang và không bị trình duyệt tự phóng to khi gõ ô nhập liệu.
- **Tự kiểm tra và tự sửa trước khi bàn giao:** Bộ skill đi kèm công cụ quét tĩnh **46 quy tắc tự động** và quy trình mở trình duyệt thật kiểm đo tốc độ khung hình (60 FPS), độ mờ, dấu chữ, độ thẳng hàng và chống đè lắp giao diện. Nếu phát hiện lỗi, AI phải tự sửa và kiểm lại cho đến khi đạt chuẩn mới bàn giao.

---

## Toàn cảnh 9 dự án thực tế đã kiểm chứng từ bộ skill

Toàn bộ 9 dự án dưới đây được xây dựng để kiểm chứng bộ skill trên nhiều lĩnh vực hoàn toàn khác nhau — trong đó **Mộc Sương** và **Trục Việt** là 2 bài nghiệm thu hoàn toàn "mù" (chỉ gửi yêu cầu bằng văn bản tiếng Việt đời thường, không gợi ý bất kỳ chi tiết kỹ thuật giao diện nào):

![Toàn cảnh 9 dự án kiểm chứng từ Super-Designer](docs/media/00-showcase-collage.png)

### 1. Mộc Sương — Tiệm Gốm Thủ Công & Xưởng Trải Nghiệm Đà Lạt *(Nghiệm thu mù · Trang thương hiệu)*
Dựng từ yêu cầu tự nhiên về một tiệm gốm mộc ở Đà Lạt. Giao diện ấm áp đúng tinh thần đất sét và lò nung: có logo hình bình gốm riêng, mục câu chuyện xưởng kéo màn hình ảnh liên tục theo nhịp cuộn, thẻ sản phẩm rê chuột phóng nhẹ ảnh kèm nhãn *Xem chi tiết ↗* ngay trong khung, hộp thoại chi tiết đóng mượt trong một nhịp, lịch workshop dùng chấm tròn hiển thị chỗ trống thay cho thanh tiến độ quản trị, và bảng giá nung gửi trình bày sạch đẹp không dính nút quản trị.

![Mộc Sương — Kệ gốm thủ công & tương tác thẻ trong khung](docs/media/01-moc-suong-catalog.png)

![Mộc Sương — Bảng giá dịch vụ nung gửi dạng trang nhã & ước tính chi phí](docs/media/02-moc-suong-ledger.png)

### 2. Trục Việt — Điều phối Vận đơn & Giao nhận Nội địa *(Nghiệm thu mù · Dữ liệu vận hành thực tế)*
Dựng từ yêu cầu tự nhiên về một công cụ điều phối giao hàng nội địa nhiều dữ liệu. Hệ thống tự chuyển sang chế độ vận hành chuyên sâu: đưa ngay dải chỉ số tổng quan 1 hàng và danh sách đơn sự cố cần gọi xử lý gấp lên đầu trang; bảng 24 vận đơn cô đọng đúng 7 cột mặc định kèm bộ chọn ẩn/hiện cột, sao chép TSV, xuất file Excel/CSV/JSON, nhập bảng Excel, chọn nhiều dòng xử lý hàng loạt, bấm từng vận đơn mở khung hành trình chi tiết bên phải, cùng tab theo dõi đội xe, tải kho và tiến độ theo khung giờ.

![Trục Việt — Màn hình điều phối vận đơn & xử lý sự cố vận hành](docs/media/03-truc-viet-logistics.png)

### 3. KINETA A1 — Giới thiệu Sản phẩm Âm thanh Công nghiệp CNC
Thể hiện rõ phong cách cơ khí công nghiệp: logo núm xoay CNC riêng, bản vẽ kỹ thuật tương tác chuyển mặt trước / mặt cắt / mặt sau với hiệu ứng quét màn trập, tùy biến lớp hoàn thiện vỏ nhôm cập nhật giá dạng đồng hồ số, khu vực cấu trúc bên trong chuyển cảnh liên tục theo nhịp cuộn và bảng đối chiếu thông số gọn gàng.

![KINETA A1 — Trang giới thiệu thiết bị âm thanh phay nhôm CNC](docs/media/04-kineta-a1-product.png)

### 4. VORTEX M-04 — Trình Cấu hình 3D Thời gian thực
Kết hợp mô hình 3D WebGL xoay trực tiếp mượt mà 60 FPS với bộ điều khiển góc máy, vật liệu và thông số tách bạch, không bị xung đột giữa thao tác xoay 3D và cuộn bảng thông tin.

![VORTEX M-04 — Trình cấu hình 3D WebGL thời gian thực](docs/media/05-vortex-m04-3d.png)

### 5. LUMA OS — Giao diện Kính Quang học Không gian
Kiểm chứng khả năng làm giao diện hiệu ứng kính mờ sang trọng nhưng vẫn kiểm soát nghiêm ngặt hiệu năng (giới hạn số lớp và bán kính làm mờ để không gây giật trên Safari hay điện thoại), kèm chuyển cảnh bối cảnh ánh sáng và không gian êm mượt.

![LUMA OS — Giao diện kính quang học không gian](docs/media/06-luma-os-glass.png)

### 6. An Gia Estate — Nền tảng Bất động sản Thực tế
Phong cách kiến trúc biên tập trang trọng, trình bày giỏ căn hộ rõ ràng theo khu vực, loại hình và khoảng giá, thẻ căn hộ gọn gàng trong khung, lọc mượt và mở chi tiết mặt bằng/tài chính không bị rối thông tin.

![An Gia Estate — Nền tảng tra cứu và trình bày bất động sản](docs/media/07-an-gia-estate.png)

### 7. PULSE GRID — Board Sóng Thời gian thực, Mini-Map & Mini-Apps
Phong cách giám sát kỹ thuật sắc bén: biểu đồ sóng lên xuống trực quan theo cụm hạ tầng, bản đồ mini-map quan sát nhanh trạng thái từng vùng, tích hợp các tiện ích nhỏ và dừng hoàn toàn hoạt động nền khi tạm dừng để tiết kiệm tài nguyên.

![PULSE GRID — Board giám sát sóng thời gian thực và mini-map](docs/media/08-pulse-grid-telemetry.png)

### 8. FLOWFORGE — Xưởng Tự động hóa Kịch bản Node (kiểu n8n)
Môi trường kéo thả, nối dây giữa các node, cấu hình tham số, soạn mã kịch bản và chạy mô phỏng từng bước trực tiếp ngay trên trình duyệt với phản hồi dòng tín hiệu rõ ràng và phong cách chuyển động sắc gọn kiểu công cụ lập trình.

![FLOWFORGE — Trình dựng và chạy workflow tự động hóa bằng Node](docs/media/09-flowforge-n8n.png)

### 9. Minh Long HR — Quản trị Nhân sự & Chấm công Sinh trắc
Hệ thống quản trị nhân sự chi tiết hỗ trợ mô phỏng chấm công khuôn mặt / vân tay có bước dự phòng khi lỗi thiết bị, xem danh sách nhân viên theo 3 chế độ (bảng phẳng, nhóm theo cấp bậc, cây báo cáo tổ chức) và đầy đủ bộ công cụ xử lý bảng dữ liệu.

![Minh Long HR — Hệ thống quản trị nhân sự & chấm công sinh trắc](docs/media/10-minh-long-hr.png)

---

## Cấu trúc thư mục

```text
super-designer/
├── skill/super-designer/       # Bộ skill chuẩn dùng chung cho Claude, Codex, Gemini
│   ├── SKILL.md                # 16 nguyên tắc cốt lõi & quy trình tự kiểm định 5 bước
│   ├── references/             # 10 tài liệu hướng dẫn chuyên sâu (logo, motion, scroll, bảng, mobile...)
│   └── scripts/audit_ui.py     # Công cụ kiểm tra tự động 46 quy tắc chất lượng giao diện
├── adapters/                   # File gắn nhanh cho CLAUDE.md, AGENTS.md, GEMINI.md
├── research/                   # Dữ liệu khảo sát gốc (230 sản phẩm, 268 entrance, 62 scroll, 60 lỗi AI)
├── docs/media/                 # Ảnh chụp 9 dự án, ảnh tổng hợp và video review trực quan
├── test-projects/              # Mã nguồn đầy đủ của cả 9 dự án kiểm chứng thực tế
├── install.ps1                 # Cài đặt nhanh 1 lệnh trên Windows
├── install.sh                  # Cài đặt nhanh 1 lệnh trên macOS / Linux
└── serve_all.py                # Chạy đồng thời các bản build ở cổng nội bộ 4175–4183
```

---

## Cài đặt nhanh cho Claude Code, Codex và Gemini

**Trên Windows (PowerShell):**
```powershell
.\install.ps1 -Verify
```

**Trên macOS / Linux:**
```bash
bash ./install.sh --verify
```

Bộ cài sẽ tự động đưa `super-designer` vào đúng thư mục kỹ năng của cả 3 nền tảng và chạy kiểm thử tự động công cụ rà soát:
- **Claude Code:** `~/.claude/skills/super-designer/`
- **OpenAI Codex:** `~/.codex/skills/super-designer/` và `~/.agents/skills/super-designer/`
- **Google Gemini / Antigravity:** `~/.gemini/config/skills/super-designer/`

## Chạy công cụ tự kiểm tra trên bất kỳ dự án giao diện nào

```bash
python skill/super-designer/scripts/audit_ui.py <duong-dan-thu-muc-giao-dien>
```

## Chạy thử 9 dự án kiểm chứng trên máy

Tại từng thư mục con trong `test-projects/`:
```bash
npm install
npm run build
```
Sau đó mở đồng loạt các bản đã build bằng:
```bash
python serve_all.py
```
