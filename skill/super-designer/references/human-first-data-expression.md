# Human-First Data Expression & Non-Tech Comprehension

Distilled from 59 mass-market consumer products and usability systems (Google Maps, Apple Maps, Waze, Grab, Be, Xanh SM, MoMo, Zalo, Apple Health, Oura, Gentler Streak, Apple Home, Google Home, Apple Weather, Flighty, Apple Wallet, Airbnb, GrabFood, Shopee, Wise, Monzo, GOV.UK, NN/g, Apple HIG, Material 3).

**Core Diagnosis:** Visually polished interfaces still feel "AI-generated" or intimidating when they present data like an **engineer's database or spec sheet** instead of answering the user's real everyday question in 2 seconds.

---

## Step 0: Classify the Audience (`data-audience="consumer | specialist"`)

Before designing layouts, headings, cards, or charts, decide who is actually holding the device:

| Audience Mode | Who Uses It & Examples (Universal) | Information Expression Standard |
|---|---|---|
| **`consumer`** *(Everyday / Non-Tech)* | Anyone with zero technical background (drivers, parents, shoppers, diners, readers, households: maps, charging/rides, food/coffee, personal health/sleep, smart home, wallets, personal wealth/money, ticketing, brand/editorial web) | **2-Second Human Clarity:** Plain everyday language, verdict before numbers, human-tangible meaning beside any craft/material spec, edge-to-edge spatial context for maps/locations, max 1 title/search pill + 1 action in mobile header, max 3 human cues per list card, **ZERO developer/QA simulator controls anywhere in user UI**, progressive disclosure for deep specs. |
| **`specialist`** *(Pro / Domain-Trained)* | Trained domain staff doing high-throughput work (clinicians, financial analysts, dispatchers, engineers, HR/ERP operators) | Domain terminology (`SpO2`, `TSV`, multi-column `DataTable`, bulk operations) is welcome and efficient—still lead with **actionable priority & decision-first chart takeaways** (+ 1 SLA/target line), keep toolbars uncluttered (group Copy/Export/Import cleanly instead of scattering 5+ icon buttons or stamping copy icons on every cell), and **ZERO developer/QA state-simulator dropdowns in headers or user panels**. |

---

## The 8 Non-Negotiable Human-First Expression Rules (Mobile, Web & Desktop)

### 1. Edge-to-Edge Spatial Context — Kill "Map-in-a-Box"
Whenever location, movement, or physical space is the core mental model (maps, station finders, ride tracking, neighborhood discovery):
- **Full-Bleed Interactive Canvas First:** Render the map/spatial canvas **edge-to-edge across the viewport** (occupying the primary visual stage behind floating controls)—**NEVER** trap a map inside a cramped `200–250px` bordered widget sandwiched between a tall multi-row header and a stacked list!
- **Floating Single Pill + Peekable Bottom Sheet:** Float **1 clean search/context pill** (`"Bạn muốn tìm / đi đâu?"`) plus optional compact 1-tap filter chips lightly over the top of the map, and anchor results/place details in a **peekable Bottom Sheet** (collapsed 1-card peek → half-expanded beside visible pins → full detail) so users never lose spatial orientation.
- **Human-Outcome Map Pins:** Label map pins with what the person actually needs to decide (**`"Trống 3 chỗ · 4 phút"`**, **`"Sạc nhanh ~20p"`**, **`"Đang mở · 4.8★"`**)—NOT raw engineering telemetry (`120kW`, `CCS2`, coordinates, or node IDs).

### 2. Clean Header Budget & ZERO Developer/QA Simulator Chrome Anywhere (All Platforms)
- **Strict Mobile Header Budget:** On mobile consumer apps, cap the top bar at **1 orientation anchor** (compact brand/title OR single floating search pill) + **at most 1 high-priority action** (`44–48px` touch target). **BAN 2-row headers stuffed with multiple `<Combobox>` dropdowns above the fold!** Also hide native desktop OS scrollbar tracks (`scrollbar-width: none` / `::-webkit-scrollbar { display: none }`) inside contained mobile app shells so Windows `15px` scrollbars never squeeze `375px` cards or clip chips.
- **Calm Desktop Header Budget:** On desktop workspaces and web apps, keep top bars focused—at most **1–2 genuine user-owned context pickers** (e.g., date range or branch/issue switcher). **NEVER stack 3+ `<Combobox>` dropdowns side-by-side** in the top-right corner!
- **Ban Developer/QA Simulators Everywhere on User UI (Mobile, Web & Desktop — BOTH `consumer` and `specialist`!):** Real shipped products **NEVER** expose `[Trực tuyến ▾]`, `[Dữ liệu thực ▾]`, `[Hoạt động ▾]`, `[Đã đồng bộ ▾]`, `[Ổn định ▾]`, `[Chế độ máy bay ▾]` dropdowns in the header **AND NEVER** render visible `"Chế độ xem thử giao diện / Kiểm thử trạng thái / Giả lập mất mạng"` accordions inside Profile, Settings, Wallet, or Footer! Satisfy 5-state coverage authentically:
  - *Loading:* smooth geometry-matched skeleton on real filter/date/tab refresh.
  - *Empty:* helpful guided bridge when a real user search/filter returns 0 matches or a list is cleared.
  - *Offline / Error:* real `navigator.onLine` + `online`/`offline` listeners showing a calm safety-first banner (*"Đang mất mạng — dữ liệu của bạn vẫn an toàn"* + `Thử lại`).
  - *Success:* crisp inline icon morph inside the triggered button.

### 3. Verdict-First Framing — Ban Naked Numbers & Tech Jargon
Everyday people do NOT wake up wanting raw sensor/electrical/accounting telemetry—they open an app with ONE immediate question:
- **Health / Sleep / Fitness:** Open with a **1-line human verdict + daily guidance** (*"Sáng nay cơ thể đủ sức — phù hợp vận động nhẹ"*) anchored against a soft **personal baseline range band** ("trong vùng ổn định của bạn"), rather than dumping `HRV 68 ms`, `REM 23%`, `Hiệu suất 94%` on row 1. Tuck raw metrics + brief plain explanations ("Vì sao chỉ số này quan trọng") one tap deeper. Avoid harsh red "CRITICAL" alarms for routine daily fluctuations.
- **Smart Home / Energy / Weather:** Organize by **physical rooms & human comfort** (*"Phòng khách · 2 thiết bị đang bật · Mát 24°C"*, *"Đang dùng ~3.500đ/giờ"*, *"Nắng gắt đến 17:00 — nhớ che nắng"*) instead of leading with raw `1.42 kW`, `680 lux`, or hardware IDs. Keep 1-tap muscle-memory room/device toggles upfront; tuck fine sliders and wattage logs into bottom sheets.
- **Everyday Money:** Lead with **spendable clarity** (*"Còn dùng được 10.000.000đ"*, separating savings goals), spell out large VND amounts on confirmation (*"Một triệu đồng"*), and show exact upfront fees (`0đ phí`) before confirmation.

### 4. Story-First Charts With a Single Unobstructed Reference Anchor (All Platforms)
- **Declarative Takeaway Headline:** Replace neutral engineer chart titles (`"Biểu đồ điện năng 24h"`, `"Biểu đồ giấc ngủ"`, `"Biến động Tài sản & Dòng tiền"`, `"Lưu lượng & Thời gian chờ theo giờ"`) with a **1-line human or operational conclusion** (*"Hôm nay dùng điện ít hơn hôm qua 12%"*, *"Ngủ sâu tốt, ít thức giấc giữa đêm"*, *"Tài sản ròng tăng +154 triệu (+3,2%) trong 30 ngày"*, *"Cao điểm 08:00 — chờ TB vượt mốc 15 phút lúc 11:00"*).
- **1 Reference Anchor, Zero Gridline Clutter & Zero Label Collision:** Strip dense horizontal gridlines and dual Y-axes; draw **1 clear reference line or soft target band** (average, SLA threshold, daily budget, streaming loudness target, or personal usual range) so users judge "better or worse" in 1 second without doing mental math. Position the benchmark label in clear whitespace (e.g., pill badge in the chart header or pinned to an unobstructed corner)—**NEVER let the reference label collide with tall bars or curve peaks!** Reveal exact per-bar/per-point numbers on hover, tap, or scrub.

### 5. Three-Cue Card Cap & Temporal Phase Morphing
- **Max 3 Human Cues Per Browse/List Card:** Cap resting list cards at **3 instantly scannable cues** (*What it is · Current status/availability · Time or Price*)—defer IDs, SKUs, coordinates, fare codes, and technical specs into the tap-through detail sheet.
- **Temporal Phase Morphing (Show What Matters *Right Now*):** For journeys, tickets, charging, and orders, adapt the hero focal point to the exact moment:
  - *Before boarding / arrival:* Giant high-contrast **Gate + Boarding Countdown + Scannable QR** (or *"Tài xế còn cách 4 phút · Biển số 51K-123.45"*), tucking PNR/13-digit ticket numbers/receipts onto the back or collapsible detail sheet.
  - *During charging / delivery:* Forgiving human time (*"Còn khoảng 15–20 phút"* -> *"Sắp xong — còn 3 phút"*), plain human reason line if delayed (*"Đông xe do trời mưa"*), zero bouncing fake seconds (`02m 47s`).

### 6. Natural Everyday Language & Empathetic Safety-First Recovery
- **Everyday Verbs Over Tech Loanwords:** Use natural spoken words matching physical errands (*"Chụp CCCD"*, *"Nạp tiền"*, *"Hoàn tiền"*, *"Sạc nhanh ~20 phút"*, *"Mở bản đồ"*)—ban raw English/dev jargon (`eKYC`, `Top-up`, `Sync BLE`, `MQTT`, `API timeout`, `IN_TRANSIT`, `Error 504`) on everyday screens.
- **Safety-First Recovery:** When offline, empty, or encountering an error, answer *"Did I lose anything?"* and *"What do I tap next?"* calmly (*"Không tải được dữ liệu mới. Thông tin của bạn vẫn an toàn — tự động cập nhật khi có mạng"* + 1 clear button). Empty states explain what belongs there plus 1 obvious starter CTA—never cold `"0 records found"`.

### 7. Calm Desktop Workspaces — Action-First Toolbars & Quiet Copy Chrome (Desktop Web)
Desktop operational tools (`specialist` OR personal `consumer` dashboards) fail usability when every utility button fights for attention at once:
- **Generous Search + Grouped Data Menu:** Give search inputs enough width to show their full placeholder without mid-word clipping (`min-w-[220px]`). Keep **1 primary workspace CTA** + **1 grouped `Xuất / Nhập ▾` or `Thao tác dữ liệu ▾` menu** (housing Copy All/Column TSV, Export CSV/JSON, Import CSV/Excel) instead of scattering 5–7 separate unlabeled tiny icon buttons across the toolbar!
- **Quiet Table & Portfolio Copy Affordance:** NEVER stamp visible copy icons (`📋`) onto every single column header AND every resting row/account/SWIFT code simultaneously—it creates visual static that looks unmistakably AI-generated. Reveal inline `CopyableValue` cleanly on row hover/focus or inside the opened detail drawer, keeping resting tables serene and scannable.
- **Priority-First Summary:** Lead desktop KPI strips and side panels with *"What needs a decision right now?"* (urgent queue, cashflow surplus, net movement vs. goal) rather than equal-weight passive database counts, and keep all data fixtures 100% realistic (zero leaked `"test..."`, `"dummy..."`, or truncated corporate suffixes!).

### 8. Human-Tangible Meaning Beside Craft & Editorial Specs (Brand & Editorial Web)
On brand, hospitality, craft studio, and editorial websites (`experience` / `read`), technical or artisanal numbers (`-13.5 LUFS`, `0.28% THD`, `420 mm stone`, `21°08'N`, `1.580m altitude`, `6 courses`) are authentic—**never strip genuine craft identity**, **BUT always pair specialist specs with 1-line lived or sensory meaning** right beside them so a first-time visitor immediately understands *what they will hear, taste, feel, or experience* (e.g., pairing acoustic readings with *"Giọng hát ấm dày, mượt dải cao — đạt chuẩn phát hành Spotify & Apple Music"*, or pairing wall thickness with *"Giữ không gian mát hơn ngoài trời ~4°C vào trưa hè"*). Keep booking, tasting, and reading flows free of admin labels or cramped multi-dropdown headers.
