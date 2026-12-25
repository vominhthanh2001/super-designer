# Đánh Giá Chuyên Sâu & Kiến Trúc Nén Tri Thức UX/UI (230 Benchmarks + 37 Lỗi AI Agent)

Tài liệu này tổng hợp kết quả kiểm định, phân tích chuyên sâu và nén kiến thức từ bộ dữ liệu thực nghiệm gồm **230 sản phẩm/website/design system hàng đầu** (220 tên miền độc lập, kiểm chứng URL 100%) cùng **37 lỗi thiết kế đặc trưng của AI Agent** (Claude, Codex/GPT, Gemini, v0, Bolt, Lovable).

---

## 1. Kiểm Định Chất Lượng Bộ Dữ Liệu (Dataset Audit)

| Chỉ số | Kết quả thực đo | Nhận xét kiểm định |
|---|---:|---|
| Tổng số mẫu đã xác thực | **230** (220 domain độc lập) | Vượt chuẩn ≥ 200; 0 URL lỗi, 0 trường mô tả rỗng/chung chung. |
| Phủ **Desktop** | **209** mẫu (90.9%) | Rất mạnh ở SaaS vận hành (Linear, Stripe, Rippling, Datadog), fintech, hệ thống thiết kế. |
| Phủ **Mobile** | **170** mẫu (73.9%) | Phủ tốt cả responsive web lẫn app gốc (Grab, MoMo, Deputy, Shopify storefronts). |
| Phủ **iOS** | **158** mẫu (68.7%) | Chứa các chuẩn Apple Design Awards & HIG (Things 3, Flighty, Gentler Streak, Halide, Cash App). |
| Phủ **Android** | **137** mẫu (59.6%) | Phủ sâu Material 3, Dynamic Color, Predictive Back, foldable/tablet split pane, BiometricPrompt. |
| Phủ **WebKit / Safari** | **103** mẫu (44.8%) | Bao gồm cả motion/WebGL (Apple, Lusion, Rauno, Emil Kowalski) và PWA/e-commerce tối ưu Safari. |
| Tổng lỗi AI Agent phân loại | **37** lỗi (6 nhóm) | Mỗi lỗi đều gắn nguyên nhân gốc (LLM bias), tác động thực tế, quy tắc sửa định lượng và heuristic phát hiện tự động. |

### Phê bình thẳng thắn về giới hạn & thiên lệch của bộ mẫu (Critical Critique)
1. **Bẫy "Awwwards ≠ Enterprise UX":** Trong 230 mẫu có sự phân cực cực mạnh giữa hai chế độ thiết kế:
   - **Operate / Work Mode** (Linear, Stripe Dashboard, Ramp, Rippling, GitHub Primer, IBM Carbon): tốc độ phản hồi dưới 100ms, viền 1px phẳng, màu trung tính, mật độ dữ liệu cao, gần như không dùng hiệu ứng phô trương.
   - **Experience / Persuade Mode** (Apple Vision Pro, Lusion, Igloo Inc., Playdate, The Pudding): kể chuyện theo cuộn (scroll choreography), WebGL/shader, nhịp chuyển động sân khấu.
   - *Hệ quả cốt lõi:* Lỗi chí mạng khi huấn luyện/nhắc AI từ "website đẹp nhất" là lấy hiệu ứng sân khấu của Experience Mode (glassmorphism dày, parallax, hover bounce, gradient phát sáng) áp vào màn hình vận hành (ERP, HR, kế toán, chấm công). Skill nén **bắt buộc phải khóa chế độ (Surface Mode)** ngay từ bước đầu trước khi chọn màu hay animation.
2. **Thiên lệch thiết bị cao cấp (High-End Bias):** Nhiều showcase WebKit/iOS giả định màn hình ProMotion 120Hz, OLED sắc nét và mạng ổn định. Khi triển khai thực tế tại Việt Nam/doanh nghiệp (máy Android tầm trung, máy chấm công tablet/kiosk, màn hình văn phòng 1366×768, chữ tiếng Việt nhiều dấu phụ), cần bổ sung lớp chuẩn hóa **line-height tiếng Việt**, **tối ưu GPU compositor (`transform`/`opacity`)**, **trạng thái offline/mất camera/quét vân tay trượt** (rút ra từ MoMo, Zalo, Grab, Deputy, Connecteam).
3. **Tần suất mẫu hình kỹ nghệ thực đo trên 230 mẫu:**
   - **Bố cục & dữ liệu:** `sticky` headers/columns (40 mẫu), `tabular` / `tabular-nums` (38 mẫu), inline actions/filters (36 + 33 mẫu), slide-over `drawer` / inspector (31 mẫu), `split` / `master-detail` / `rail` (27 + 27 mẫu), `bottom sheet` đa nấc (12 mẫu).
   - **Chuyển động & phản hồi:** `spring` có giảm chấn (35 mẫu), `scroll`-coupled motion (35 mẫu), `sheet`/`drawer` transitions (34 + 27 mẫu), `haptic`-coupled feedback (26 mẫu), `optimistic` UI (22 mẫu), `progress` đa giai đoạn (21 mẫu), `skeleton` khớp hình học (13 mẫu).

---

## 2. Phân Tích Chuyên Sâu 5 Trụ Cột Thiết Kế Đẳng Cấp (Distilled from 230 Benchmarks)

### Trụ cột 1: Kiến trúc Bố cục & Trực quan hóa Dữ liệu (Anti-Clutter Data Craft)
- **Ưu tiên hàng đợi hành động (Work-Queue-First > Vanity KPI):** Các hệ thống tài chính/nhân sự xuất sắc nhất (Ramp, Brex, Rippling, Vanta, Deputy, Factorial) KHÔNG mở màn bằng 4 ô KPI khổng lồ với biểu đồ giả. Chúng dùng **dải tổng quan gọn (summary strip ≤ 64–80px)** đặt trực tiếp phía trên **hàng đợi ngoại lệ cần xử lý ngay** (ai đi muộn, ca chưa chấm công, đơn chờ duyệt, thiết bị sinh trắc học lỗi).
- **Kỷ luật Bảng dữ liệu (Table Discipline — Stripe, Adyen, Linear, Personio, Carta):**
  - Mặc định chỉ hiển thị **5–7 cột tín hiệu cao nhất**; ghép thuộc tính phụ thành dòng phụ trong ô chính (ví dụ: Tên + Mã NV + Phòng ban trong 1 ô danh tính thay vì 3 cột rời).
  - **Cố định trục tham chiếu:** `position: sticky; top: 0` cho `<thead>` nền đục và `position: sticky; left: 0` cho cột định danh nhân viên khi có cuộn ngang.
  - **Kỷ luật số học:** Mọi con số, giờ công, lương, tỉ lệ phần trăm bắt buộc `font-variant-numeric: tabular-nums` và căn phải (`text-right`) đồng bộ cả `<th>` lẫn `<td>`.
  - **Tiết lộ dần (Progressive Disclosure):** Bấm dòng mở **Right Slide-Over Inspector Drawer (420–560px)** hoặc accordion mở rộng tại chỗ, giữ nguyên vị trí cuộn và bộ lọc hiện tại (Lattice, Personio, Stripe, Plane).
  - **Phân cấp tổ chức/cấp bậc trực quan:** Không nhồi 5 badge màu rực trên một dòng. Phân biệt cấp bậc (C-Level / Director / Manager / Senior / Staff / Intern) bằng cấu trúc thị giác có tiết chế: thứ tự nhóm/cây báo cáo, độ đậm chữ, ký hiệu cấp bậc trung tính hoặc thanh sắc độ đơn sắc — chỉ để tối đa **1 cột trạng thái hành động** mang màu ngữ nghĩa (đỏ/vàng/xanh).

### Trụ cột 2: Tâm Lý Học Độ Trễ & Hệ Thống Trạng Thái (Latency Budget & Feedback Architecture)
Đây là ranh giới rõ nhất giữa giao diện "demo AI" và phần mềm sản xuất (Linear, Superhuman, Plaid, MoMo, Grab, Flighty):
- **0 – 300ms:** Tuyệt đối **KHÔNG bật spinner** (gây chớp nháy khó chịu). Các thao tác rủi ro thấp (duyệt nhanh, đánh dấu, đổi bộ lọc, toggle) chạy **Optimistic UI** tức thì kèm rollback rõ ràng nếu server lỗi.
- **300ms – 1s:** Hiển thị trạng thái bận **tại chỗ** (inline button spinner + khóa nút chống bấm đúp, không che phủ toàn màn hình, giữ nguyên chiều rộng nút để tránh nhảy layout).
- **1s – 10s:** Hiển thị **Geometry-Matched Skeleton** khớp đúng chiều cao dòng bảng, tỉ lệ khung ảnh, số dòng chữ thực tế (**CLS < 0.05**), shimmer trôi nhẹ từ trái sang phải thay vì `animate-pulse` nhấp nháy nặng nề.
- **> 10s hoặc Thao tác Phần cứng / Sinh trắc học (Quét mặt, Vân tay, Đồng bộ máy chấm công):**
  - Hiển thị **tiến trình theo từng chặng rõ ràng** (ví dụ: *Định vị khuôn mặt → Kiểm tra liveness → Đối chiếu mẫu sinh trắc → Ghi nhận ca làm việc*), khóa kích hoạt lặp, hiển thị vòng phản hồi không gian trực quan (khung canh khuôn mặt, sóng quét cảm biến vân tay), và **luôn mở lối thoát dự phòng (Fallback CTA: Mã PIN / Thẻ từ / Quét lại)** trong vòng 1.5–2s nếu cảm biến mờ hoặc bị từ chối quyền.
- **Đủ 5 trạng thái bắt buộc cho mọi màn hình:** `Populated` (dữ liệu thực có edge case tên dài/số âm/0), `Loading` (skeleton chuẩn hình học), `Empty / Zero-Result` (nguyên nhân ngắn + nút khôi phục/xóa lọc), `Error / Offline` (nguyên nhân + bước tiếp theo ≤ 15 từ + giữ nguyên nháp + nút thử lại), `Permission / Role-Locked` (giải thích quyền hạn rõ ràng).

### Trụ cột 3: Chuyển Động Có Mục Đích (Purposeful Motion Engineering)
Rút trực tiếp từ IBM Carbon, Apple HIG, Rauno Freiberg, Emil Kowalski (Sonner/Vaul), Motion.dev:
- **Tách biệt 2 lớp chuyển động:**
  - *Productive Motion (App/Dashboard):* Micro-interaction `80–150ms`, Enter `150–250ms ease-out`, Exit `120–200ms ease-in`, View/Drawer `220–320ms`. Lò xo giảm chấn tới hạn (critically damped — tối đa 1 nhịp lắng cực nhẹ, **cấm nảy lò xo kiểu hoạt hình**).
  - *Expressive Motion (Marketing/Launch/Hero):* Chỉ dùng cho trang thuyết phục/kể chuyện, tối đa `300–500ms`, đồng bộ cuộn hoặc shared-element.
- **Luật 4 KHÔNG:**
  1. Không bao giờ chặn thao tác nhấn/gõ khi hiệu ứng đang chạy (interruptible transitions).
  2. Không bao giờ animate thuộc tính gây reflow (`width`, `height`, `top`, `left`, `margin`, `padding`); chỉ dùng GPU compositor (`transform`, `opacity`, `clip-path`).
  3. Không chạy vòng lặp vô hạn (`infinite`) cho yếu tố trang trí đứng yên (chỉ cho tiến trình đang thực sự chạy/quét live).
  4. Không bao giờ bỏ qua `@media (prefers-reduced-motion: reduce)`.

### Trụ cột 4: Kỷ Luật Màu Sắc & Kiểu Chữ Kháng "AI Slop"
- **Quy tắc 60–30–10 có chủ đích theo miền nghiệp vụ:** 60% bề mặt nền trung tính có độ sâu phân tầng (light mode: nền giấy ấm/xám mát `#F8FAFC`/`#F7F7F5` + bề mặt thẻ `#FFFFFF` + viền 1px mảnh; dark mode: bậc độ sáng `#0B0D10` → `#12161C` → `#1A2029`, tuyệt đối không tạo chiều sâu bằng đốm sáng `blur-3xl`), 30% thang chữ độ tương phản chuẩn WCAG AA (≥ 4.5:1 cho toàn bộ chữ đọc và metadata), ≤ 10% màu nhấn chủ đạo bám sát ngành (ví dụ: Xanh ngọc/Slate/Forest/Cobalt công nghiệp cho HR/Fintech thay vì dải tím-cyan AI).
- **Khóa màu ngữ nghĩa:** Đỏ = lỗi/vi phạm/vắng mặt, Vàng hổ phách = cảnh báo/đi muộn/chờ duyệt, Xanh lá = hợp lệ/đúng giờ/đã xác thực. **Cấm dùng đỏ/vàng/xanh để tô màu trang trí** cho phòng ban hay thẻ tính năng.
- **Kiểu chữ & Tiếng Việt:** Không dùng một font Inter phẳng lì cho mọi thứ. Kết hợp font hiển thị sắc nét (Plus Jakarta Sans / Be Vietnam Pro / Manrope / IBM Plex Sans — hỗ trợ dấu tiếng Việt hoàn hảo, `line-height` 1.45–1.6 cho thân bài) + font monospace (`JetBrains Mono` / `IBM Plex Mono`) cho mã nhân viên, mốc giờ chấm công, log thiết bị, mã hash xác thực. **Cấm emoji trang trí** (`🚀✨📊🔥`) trong tiêu đề/nút/tab doanh nghiệp.

### Trụ cột 5: Tương Thích Đa Nền Tảng (Desktop · Mobile · WebKit · iOS · Android)
| Nền tảng | Quy tắc kỹ thuật bắt buộc (rút từ 230 mẫu) |
|---|---|
| **Desktop Web** | Mật độ thông tin có chủ đích, hỗ trợ phím tắt (`Cmd/Ctrl+K`, `Esc`, mũi tên), master-detail / slide-over drawer, hover state chỉ dành cho phần tử bấm được (cấm `hover:scale-105` trên thẻ tĩnh). |
| **Mobile Web** | Chuyển bảng rộng thành thẻ tóm tắt xếp dọc hoặc bảng ghim cột đầu; nút chạm tối thiểu `44×44px`; hành động chính nằm trong vùng ngón cái (bottom bar/sheet); không làm mất filter/vị trí cuộn khi quay lại. |
| **WebKit / Safari** | Cấm `100vh` cho khung toàn màn hình → dùng `100svh` / `100dvh`; mọi fixed header/bottom bar dùng `padding-top/bottom: max(16px, env(safe-area-inset-*))`; mọi `backdrop-filter` phải kèm `-webkit-backdrop-filter`, nền mờ ≥ 0.80 opacity và `transform: translateZ(0)`, **cấm đặt `backdrop-blur` trên vùng bảng/thẻ cuộn**. |
| **iOS App (HIG)** | Chuyển động spring giữ vận tốc ngón tay, bottom sheet đa nấc (detent), Dynamic Island / Live Activity cho tiến trình đang chạy (ca làm việc/trạng thái check-in), Face ID native sheet không bị che khuất, vùng chạm ≥ `44×44pt`, phản hồi Taptic/Haptic đồng bộ. |
| **Android App (M3)** | Material 3 tonal surface + dynamic elevation, hỗ trợ Predictive Back, `ListDetailPaneScaffold` tự tách 2 cột từ `600dp+` (tablet/foldable), `BiometricPrompt` kèm nút fallback PIN/mật khẩu thiết bị, vùng chạm ≥ `48×48dp`. |

---

## 3. Giải Phẫu 37 Lỗi AI Agent Thường Mắc (Root-Cause Synthesis)

Toàn bộ 37 lỗi trong [AI_AGENT_ANTIPATTERNS.md](./AI_AGENT_ANTIPATTERNS.md) thực chất bắt nguồn từ **5 thiên lệch cốt lõi của LLM**:

1. **Thiên lệch "Đầy đủ Schema" (Schema-Completeness Bias → 7 lỗi Bảng dữ liệu):** AI duyệt qua từng key của object rồi đổ thẳng 10–16 cột ra bảng, bọc mọi chuỗi vào pill màu, quên `tabular-nums`, quên sticky header/column, quên drawer chi tiết, gắn thanh phân trang giả không nối state.
2. **Thiên lệch "Giải thích tận tình" từ RLHF (Helpfulness Verbosity Bias → 5 lỗi Microcopy):** AI coi giao diện như câu trả lời chat nên viết đoạn văn 2–3 câu giải thích chức năng ngay dưới mỗi tiêu đề thẻ/bảng/nút (*"Sử dụng bảng thông minh bên dưới để theo dõi và quản lý..."*), lặp lại eyebrow–title–subtitle 3 lần, nhét ngôn từ quảng cáo (*"Supercharge", "Seamlessly"*) và dữ liệu giả dễ nhận diện (*"John Doe", "Sarah Chen", "Elena Vance", "Acme Corp"*).
3. **Thiên lệch "Kịch bản lý tưởng đồng bộ" (Happy-Path Synchronous Bias → 7 lỗi Loading & Trạng thái):** AI viết UI với mảng mock có sẵn nên bỏ qua hoàn toàn độ trễ 300ms/1s/10s, không có skeleton khớp kích thước (gây giật CLS), không có hiệu ứng chờ trực quan cho thao tác phần cứng/sinh trắc học, không khóa bấm đúp, không có empty/zero-result/error/offline/403.
4. **Sụp đổ phân phối về template Tailwind 2022–2024 (Template Mode Collapse → 12 lỗi Màu sắc & Bố cục Robot):** Gradient tím–chàm–cyan (`#6366F1` → `#8B5CF6` → `#06B6D4`), đốm sáng `blur-3xl` nền tối, thẻ lồng trong thẻ 3 lớp, 4 ô KPI giống hệt nhau + sparkline SVG vẽ cứng + 2 chart + 1 table, icon Lucide nằm trong ô vuông nền nhạt lặp lại trên mọi thẻ, emoji trang trí, `hover:scale-105` trên thẻ tĩnh, chữ xám nhạt tụt tương phản WCAG.
5. **Điểm mù trình duyệt Desktop Chrome (Chrome-Desktop Myopia → 6 lỗi Motion & Đa nền tảng):** Animate `height`/`width`/`margin` gây giật mobile, lò xo nảy chậm > 500ms, bỏ quên `prefers-reduced-motion`, vỡ `100vh` và mất safe-area trên iOS Safari, nhét bảng desktop xuống màn 375px với nút 24px.

---

## 4. Kiến Trúc Nén Thành Skill `super-designer` (Claude · Codex · Gemini)

Để skill chạy mượt trên cả **Claude Code**, **OpenAI Codex**, và **Gemini / Antigravity** mà không đốt context window, toàn bộ 230 mẫu + 37 lỗi được nén theo kiến trúc **3 tầng Progressive Disclosure**:

1. **Tầng 1 — Core Operating System (`SKILL.md`, ~180 dòng):**
   - Quy trình 5 bước bắt buộc trước và sau khi thiết kế: *(1) Khóa Surface Mode & Domain Palette → (2) Kiến trúc Layout & Budget dữ liệu → (3) State Matrix (5 trạng thái + Latency Budget) → (4) Motion & Platform Contract → (5) Chạy `audit_ui.py` kiểm định tự động trước khi bàn giao*.
   - Bảng **12 Luật Thép Chống AI Slop (Hard Bans)** ngắn gọn, có ngưỡng định lượng.
2. **Tầng 2 — Chuyên đề nạp theo nhu cầu (`references/*.md`, 5 file):**
   - `anti-slop-laws.md`: Bảng tra cứu nhanh đủ 37 lỗi AI Agent + cách sửa định lượng.
   - `data-tables-and-layouts.md`: Chuẩn bảng mật độ cao, phân cấp vai trò/cấp bậc, sticky anchor, drawer, filter, virtualization.
   - `motion-and-loading-states.md`: Ngân sách độ trễ (0–300ms / 1s / 10s+), skeleton hình học, optimistic UI, luồng sinh trắc học/phần cứng, bảng timing curves.
   - `platform-craft.md`: Đặc tả Desktop, Mobile Web, WebKit/Safari, iOS HIG, Android M3, chuẩn tiếng Việt.
   - `benchmark-index.md`: Bản đồ tra cứu nhanh 230 sản phẩm theo bài toán (HR/Attendance, Fintech, High-Density Table, Motion, iOS Biometric, Android Adaptive, WebKit PWA).
3. **Tầng 3 — Công cụ kiểm định tự động (`scripts/audit_ui.py`):**
   - Script Python không phụ thuộc thư viện ngoài, quét mã nguồn `.html/.jsx/.tsx/.vue/.css` và bắt tự động các lỗi AI slop định lượng (màu tím-cyan slop, glowing blur orbs, bảng > 7 cột mặc định, câu tự giải thích/hype copy, thiếu `tabular-nums`, `h-screen`/`100vh`, thiếu `prefers-reduced-motion`, thiếu `safe-area-inset`, `hover:scale` trên thẻ tĩnh, emoji trang trí, tên dữ liệu giả lộ liễu, `animate-pulse` trần thiếu skeleton geometry).
   - Đi kèm **adapter rules** (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`) và script cài đặt một lệnh (`install.ps1`, `install.sh`) đồng bộ vào đúng thư mục khám phá của **Claude (`~/.claude/skills`)**, **Codex (`~/.codex/skills` & `~/.agents/skills`)**, và **Gemini/Antigravity (`~/.gemini/config/skills`)**.
