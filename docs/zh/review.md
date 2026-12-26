# 10 个焕新项目评测 — Super-Designer v0.4.0 (简体中文)

> **语言：** **🇨🇳 中文** · [🇬🇧 English](../en/review.md) · [🇻🇳 Tiếng Việt](../vi/review.md) · [📊 基准报告](../benchmarks/v0.3.0-vs-v0.4.0.md) · [中文概览](./README.md) · [仓库主页](../../README.md)

全部 10 个示例应用（`3 Web`、`2 桌面端`、`5 移动端`）均已使用 **`Super-Designer v0.4.0`** 焕新，并在 **Chrome `159.0.8154.113`** 与 **Microsoft Edge `159.0.4402.78`**（`4× CPU`、`1440×900` & `375×812`、**292 个 Depth-2 标签页**）完成顺序实测。

- **全套件通过率：** **10/10 (`100%`)**（`v0.3.0` 为 `5/10`，静态与 Depth-2 缺陷由 **`34 → 0`**）。
- **性能表现：** Chrome 与 Edge 平均 **141.6 FPS**（Edge 最大掉帧差由 `8.3 FPS` 收敛至 **`1.0 FPS`**），**`0` 帧 `>50ms`**，`0px` 横向溢出，`0` 处 `<44×44px` 控件，`100%` 覆盖 Portal `Combobox` 与空间因果动效。
- **高清演示视频 (MP4)：** [在线观看 / 下载](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

![Super-Designer v0.3.0 与 v0.4.0 实测对比图](../media/benchmark-v03-vs-v04.png)

![Super-Designer v0.4.0 — 10 个焕新项目全景](../media/00-showcase-collage.png)

---

## 1. Web 体验 (`test-projects/web/` — 3 个项目)

### 01 · Kiri Counter — 波特兰四季 Omakase (`http://127.0.0.1:4191/`)
- 修复无效的 Google Fonts `opsz` 参数（`1E → 0E`）并消除 Edge 移动端帧率差（`-8.3 → -0.1 FPS`）；新增 8 座胡桃木吧台选座飞入预约锚点的 GPU 轨迹反馈与角标回弹。

![Kiri Counter v0.4.0](../media/01-web-omakase.png)

### 02 · Kestrel Mastering — 甲类电子管母带工作室 (`http://127.0.0.1:4192/`)
- 清除全部 `14` 处移动端 Depth-2 `<44×44px` 触控缺陷；升级 GPU 频响预设过渡、Web Audio 实时试听与带 `Escape` 隔离的 Portal 下拉选择。

![Kestrel Mastering v0.4.0](../media/02-web-analog-studio.png)

### 03 · Monolith — 建筑与被动降温专刊 (`http://127.0.0.1:4194/`)
- 修复 `opsz` 字体错误及移动端 `[1]/[2]/[3]` 脚注 `6` 处小触控问题；加入 GPU 日照光束扫掠、图版收藏飞入阅读夹及视口防裁切 Portal 下拉框。

![Monolith v0.4.0](../media/03-web-architecture-journal.png)

---

## 2. 桌面工作台 (`test-projects/desktop/` — 2 个项目)

### 04 · Alder Clinical — 门诊候诊与检验分诊 (`http://127.0.0.1:4193/`)
- 清零 `Lab Results` 移动端 `10` 处 `<44×44px` 缺陷；升级无损堆叠移动卡片、分时段到达图表点击联动筛选、Portal `Combobox` 与入诊/签收高亮反馈。

![Alder Clinical v0.4.0](../media/04-desktop-clinical-os.png)

### 05 · Ledgerline — 个人资产与现金流 (`http://127.0.0.1:4195/`)
- 清零全部 `10` 项 Depth-2 移动端触控失败，移动吸顶栏压至 `103px`；加入纯 GPU `clip-path` 机械滑轨、转账实时 `±delta` 指标提示与 `Undo` 撤回。

![Ledgerline v0.4.0](../media/05-desktop-wealth-os.png)

---

## 3. 移动端应用 (`test-projects/app/` — 5 个项目)

![5 款移动端应用 — Super-Designer v0.4.0](../media/00-mobile-showcase-strip.png)

### 06 · VoltWay — 全屏新能源充电地图 (`http://127.0.0.1:4201/`)
- 全屏矢量地图配 GPU 三段式抽屉、弹性大头针、有限 2 拍充电提示（空闲零无限动画）及 Portal 筛选下拉（`144.0 / 144.0 FPS`）。

![VoltWay v0.4.0](../media/06-app-ev-map.png)

### 07 · Alder Roasters — 精品咖啡自提 (`http://127.0.0.1:4202/`)
- 抛物线 GPU 飞入购物袋、拇指区悬浮购物车 Dock、`>=44×44px` 卡片内联步进器与防裁切 Portal 门店选择器（桌面 `144.0 FPS`，44 标签页全通过）。

![Alder Roasters v0.4.0](../media/07-app-specialty-coffee.png)

### 08 · Duskline — 睡眠、心率与恢复 (`http://127.0.0.1:4203/`)
- GPU 睡眠阶段触控刷扫、平滑滚动读数、切换周期信标脉冲及 Portal 周期选择器（`0E/0W`，40 个 Depth-2 标签全通过）。

![Duskline v0.4.0](../media/08-app-sleep-recovery.png)

### 09 · Hearth Home — 家庭智能家居与电费 (`http://127.0.0.1:4204/`)
- 温暖护眼石纸配色与长辈友好 `Large Text` 切换，设备开关附 WAAPI 能耗弧线反馈及 Portal 房间选择（`0E/0W`，32 标签全通过）。

![Hearth Home v0.4.0](../media/09-app-smart-home.png)

### 10 · Waypass — 航班、地铁与铁路票夹 (`http://127.0.0.1:4205/`)
- 新增票证与切换出行模式附阳极铝票牌飞入动画、落位高光与 `Undo` 撤回，`>=48px` 周统计条联动筛选记录与 Portal 车站搜索（`144.0 / 144.0 FPS`）。

![Waypass v0.4.0](../media/10-app-transit-wallet.png)
