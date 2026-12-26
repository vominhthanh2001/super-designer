# 10 个真实项目完整评测与 Chrome/Edge 性能基准 — Super-Designer v0.3.0 (简体中文)

> **切换评测语言：**
> [🇻🇳 Tiếng Việt](../vi/review.md) |
> [🇬🇧 English Review](../en/review.md) |
> **🇨🇳 中文 (简体)** |
> [📊 25 应用实测基准](../benchmarks/2026-12-26-real-benchmark.md) |
> [返回中文概览](./README.md) |
> [仓库主页](../../README.md)

## v0.3.0 高清演示视频 (Web · 桌面端 · 移动端 · Chrome & Edge 基准)

[![观看 Super-Designer v0.3.0 完整评测视频 (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

- **观看 / 下载 1280×720 高清 MP4：** [super-designer-review.mp4 (Release v0.3.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

![Super-Designer v0.3.0 10 个真实项目全景](../media/00-showcase-collage.png)

---

## 双引擎实测结果：Google Chrome vs Microsoft Edge (`4× CPU` 负载)

使用 [benchmark_ui.py](../../skill/super-designer/scripts/benchmark_ui.py) 在真实 **Chrome `159.0.8154.113`** 与 **Microsoft Edge `159.0.4402.78`**（原生鼠标滚轮 + 悬停压测、`4× CPU` 降速、`1440×900` 与 `375×812`）下实测（[查看完整 25 应用数据表](../benchmarks/2026-12-26-real-benchmark.md)）：

- **48 项静态审计 (`audit_ui.py`)：** **10/10 项目全部通过 (`0 ERROR / 0 WARN`)**（无技能对照组 0/5 通过、平均每应用 22.2 个问题）。
- **Chrome vs Edge 运行时实测：** 平均 **141.5 FPS (Chrome) / 141.6 FPS (Edge)**，**`0` 项 FAIL 阻断**，`0px` 横向溢出，`0` 遮挡重叠，`0` 文本裁切，`0` 小于 44px 触控按钮，客观均分 **`99.4 / 100`**（无技能对照组 **`24.6 / 100`**）。

![无技能与 Super-Designer v0.3.0 Web 与桌面端实测对比](../media/h2h-web-desktop-en.png)

---

## 1. Web 体验与编辑类 (`test-projects/web/` — 3 个项目)

### 01 · Kiri Counter — 波特兰四季 Omakase 餐厅 (`http://127.0.0.1:4191/`)
- 首屏 2 秒直接呈现今晚余位结论（`3 seats open — 2 together at 6:00 PM, 1 at 8:30 PM`），双行衬线主标题克制舒展，`$165 / guest` 价格直达。
- 配有 **8 座胡桃木吧台交互选座图** 与 6 道菜风味节奏曲线，彻底移除 QA 模拟器控件。

![Kiri Counter v0.3.0](../media/01-web-omakase.png)

### 02 · Kestrel Mastering — 甲类电子管母带工作室 (`http://127.0.0.1:4192/`)
- 保留真实模拟母带仪表，并在频响曲线上方给出**实时听感结论**（适配 Spotify / Apple Music）、`±1.5 dB` 参考带及 **Web Audio 实时试听**。
- 在 `-13.5 LUFS / +0.92 CORR / 0.28% THD` 指标下方配以通俗音乐听感说明，留白舒展清晰。

![Kestrel Mastering v0.3.0](../media/02-web-analog-studio.png)

### 03 · Monolith — 第 14 期 · 夯土、日光与被动降温建筑志 (`http://127.0.0.1:4194/`)
- 以真实空间体感开篇（`3–7°C cooler indoors without mechanical air`），搭配 2×2 建筑细线元信息网格与 `65ch` 沉浸阅读栏宽。
- 内置结论先行隔热对比图（`Standard Brick · 0.81` 参考基准线）与交互式日照剖面图。

![Monolith Journal v0.3.0](../media/03-web-architecture-journal.png)

---

## 2. 桌面端工作台 (`test-projects/desktop/` — 2 个项目)

### 04 · Alder Clinical — 诊所候诊与检验分诊工作台 (`http://127.0.0.1:4193/`)
- 移除顶栏所有 QA 模拟下拉框，仅保留真实的班次与医护角色切换。
- 4 张高优先级 KPI 卡片拥有清晰描边锚定，工具栏整合为 `Display` + `Export / Import ▾` + `+ Admit`，右侧 `Immediate Attention` 列表零省略号截断，流量图配 **15 分钟 SLA 基准虚线**。

![Alder Clinical v0.3.0](../media/04-desktop-clinical-os.png)

### 05 · Ledgerline — 个人资产与现金流工作台 (`http://127.0.0.1:4195/`)
- 顶栏精简为周期选择 + `View Only` 只读锁 + `Sync`；首屏将**立即可用现金 (`$184,200`)** 与总净资产 (`$2,486,500`) 清晰分离，并直达 `2 pending items` 待对账入口。
- 净值与收支曲线配单条年度目标线（`Year-end plan · $2.38M`），记账弹窗支持金额实时转英文大写并明示 `$0.00` 手续费。

![Ledgerline v0.3.0](../media/05-desktop-wealth-os.png)

---

## 3. 大众移动端应用 (`test-projects/app/` — 5 个项目)

![Super-Designer v0.3.0 5 款移动端应用全景](../media/00-mobile-showcase-strip.png)

### 06 · VoltWay — 旧金山全屏新能源充电地图 (`http://127.0.0.1:4201/`)
- **全屏通栏矢量城市地图** + 悬浮搜索胶囊 + 3 个不裁切快捷筛选芯片（`All`, `Open now`, `Fast ~20m`）。
- 大头针直报可用结果（`3 open · 4m`, `5 open · 9m`, `Full`）而非枯燥 `120kW` 参数，搭配丝滑 GPU **三段式底部抽屉** (`peek → half → full`)。

![VoltWay v0.3.0](../media/06-app-ev-map.png)

### 07 · Alder Roasters — 精品咖啡自提与会员 (`http://127.0.0.1:4202/`)
- 单行极简顶栏（`SoHo · ~4 min ▾`），单行烘焙眉标配拱门风味插画卡片、常点饮品一键复购、每卡 ≤ 3 项关键信息，以及带省钱趋势与取餐码的 **Rewards** 页。

![Alder Roasters v0.3.0](../media/07-app-specialty-coffee.png)

### 08 · Duskline — 睡眠、心率与恢复助手 (`http://127.0.0.1:4203/`)
- 单行顶栏，首屏 2 秒给出状态结论并锚定个人稳定区间带（`86/100`）；将 `HRV / RHR / SpO2` 收纳至一键通俗释义抽屉，圆润胶囊睡眠阶段图直观易读（`Awake / REM / Light / Deep`）。

![Duskline v0.3.0](../media/08-app-sleep-recovery.png)

### 09 · Hearth Home — 家庭智能家居与电费管家 (`http://127.0.0.1:4204/`)
- 温暖石纸配色，顶栏内置适合长辈的 **`Large Text`** 大字切换；首屏直报舒适温度与美元电费（`$1.85 / $3.00`, `About $0.28/hr`）而非原始 `kW`，单行 48dp 设备瓷砖一目了然。

![Hearth Home v0.3.0](../media/09-app-smart-home.png)

### 10 · Waypass — 航班、地铁与铁路票夹 (`http://127.0.0.1:4205/`)
- 单行顶栏配 3 个无裁切出行芯片（`Flight`, `Metro Line 1`, `Rail`），票面顶部高亮倒计时行动（**"Head to Gate 14B before 2:25 PM"**），一键展开高对比过闸二维码，完整行程时间线零截断，并内置全屏交互 **Metro Line 1 线路图**。

![Waypass v0.3.0](../media/10-app-transit-wallet.png)
