# 10 个真实项目完整评测与 Chrome/Edge 性能基准 — Super-Designer v3.0 (简体中文)

> **切换评测语言：**
> [🇻🇳 Tiếng Việt](../vi/review.md) |
> [🇬🇧 English Review](../en/review.md) |
> **🇨🇳 中文 (简体)** |
> [返回中文概览](./README.md) |
> [仓库主页](../../README.md)

## v3.0 高清演示视频 (Web · 桌面端 · 移动端 · Chrome & Edge 基准)

[![观看 Super-Designer v3.0 完整评测视频 (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

- **观看 / 下载 1280×720 高清 MP4：** [super-designer-review.mp4 (Release v3.0.0)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

![Super-Designer v3.0 10 个真实项目全景](../media/00-showcase-collage.png)

---

## 双引擎实测结果：Google Chrome vs Microsoft Edge (`4× CPU` 负载)

使用 [benchmark_ui.py](../../skill/super-designer/scripts/benchmark_ui.py) 在真实 **Chrome `159`** 与 **Microsoft Edge `159`**（原生鼠标滚轮 + 悬停压测、`4× CPU` 降速模拟普通笔记本、`1440×900` 与 `375×812`）下实测：

- **48 项静态审计 (`audit_ui.py`)：** **10/10 项目全部通过 (`0 ERROR / 0 WARN`)**，顶部与内页零开发者 QA 模拟器残留。
- **Chrome vs Edge 帧率一致性：** 全线保持 **131–144 FPS** (`p95 ~7.1ms`)，**Edge 与 Chrome 帧率差在 `±2 FPS` 内**（无 Windows DirectComposition 模糊/画布掉帧），`0px` 横向溢出，`0` 字体音标裁切，`0` 控制台/网络报错。

---

## 1. Web 体验与编辑类 (`test-projects/web/` — 3 个项目)

### 01 · Sương Bếp — 顺化四季 Omakase 餐厅 (`http://127.0.0.1:4191/`)
- 首屏 2 秒直接给出今晚余位结论，同时保持温润纸感与留白美学。
- 新增**8 座胡桃木吧台交互选座图**与 6 道菜风味节奏曲线（单条平衡参考线），彻底移除预订弹窗中的离线模拟复选框。

![Sương Bếp v3.0](../media/01-web-suong-bep.png)

### 02 · Vang Âm Lab — 甲类电子管母带工作室 (`http://127.0.0.1:4192/`)
- 保留真实模拟母带仪表，并在频响曲线上方加入**实时听感结论**（适配 Spotify / Apple Music 发行标准）、`±1.5 dB` 参考带及 **Web Audio 实时试听**。
- 在每段 EQ 与 `LUFS / CORR / THD` 下方附带一行通俗听感解释，歌手与混音师均可一眼读懂。

![Vang Âm Lab v3.0](../media/02-web-vang-am.png)

### 03 · Dáng Việt 建筑志 — 本土建筑与材料期刊 (`http://127.0.0.1:4194/`)
- 开篇以真实空间体感切入，将每项建筑热工数据与体感凉爽度配对呈现（室内较室外低 3–7°C）。
- 新增结论先行隔热对比图（单条普通砖墙基准线）、交互式日照剖面图与克制安静的 `65ch` 长文阅读体验。

![Dáng Việt 建筑志 v3.0](../media/03-web-dang-viet.png)

---

## 2. 桌面端工作台 (`test-projects/desktop/` — 2 个项目)

### 04 · AnTâm Clinic OS — 诊所接诊与检验协同系统 (`http://127.0.0.1:4193/`)
- 移除顶栏 `[真实数据 ▾]` QA 模拟下拉框，仅保留真实的班次（早班/晚班）与医护角色切换。
- 顶部指标按临床紧急度排序，表格工具栏整合为 `显示` + `导出 / 导入 ▾` + `+ 接诊`（静态列表隐藏复制图标减少噪点），流量图直接给出高峰结论并配 **15 分钟 SLA 虚线基准**。

![AnTâm Clinic OS v3.0](../media/04-desktop-antam-clinic.png)

### 05 · Vốn Lõi — 个人资产与现金流工作台 (`http://127.0.0.1:4195/`)
- 顶栏精简为周期选择 + 只读保护 + 实时刷新；首屏先区分**立即可用现金**与总净资产，并直达待对账入口。
- 故事化净值与收支曲线配单条年度目标线，资产配置标注通俗流动性，记账弹窗支持金额实时转中文/越文大写并明示 `0 ₫` 手续费。

![Vốn Lõi v3.0](../media/05-desktop-von-loi.png)

---

## 3. 大众移动端应用 (`test-projects/app/` — 5 个项目)

![Super-Designer v3.0 5 款移动端应用全景](../media/00-mobile-showcase-strip.png)

### 06 · Trạm Xanh — 新能源汽车充电地图 (`http://127.0.0.1:4201/`)
- 彻底抛弃 `240px` 盒装地图，重构为**全屏通栏城市地图** + 顶部悬浮搜索胶囊 + 快捷筛选芯片。
- 地图大头针直接展示车主关心的结果（`空余 4 位 · 7 分钟`、`仅剩 1 位`、`已满`）而非枯燥 `120kW` 参数，并搭配丝滑 GPU **三段式底部抽屉** (`peek → half → full`)。

![Trạm Xanh v3.0](../media/06-app-tram-xanh.png)

### 07 · Hạt Mộc — 精品咖啡到店自提与会员 (`http://127.0.0.1:4202/`)
- 单行极简顶栏 + 门店等待时间胶囊，风味导向主视觉、常点饮品一键复购、每卡 ≤ 3 项信息，以及带省钱趋势图与高对比取餐码的会员积分页。

![Hạt Mộc v3.0](../media/07-app-hat-moc.png)

### 08 · Nhịp Sâu — 睡眠、心率与精力恢复 (`http://127.0.0.1:4203/`)
- 单行顶栏，首屏 2 秒给出恢复结论并锚定个人稳定区间带；将 `HRV / RHR / SpO2` 等专业指标收纳至一键通俗释义抽屉，睡眠阶段全程采用日常自然语言。

![Nhịp Sâu v3.0](../media/08-app-nhip-sau.png)

### 09 · Tổ Ấm OS — 家庭智能家居与电费管家 (`http://127.0.0.1:4204/`)
- 温暖家庭配色，顶栏内置适合长辈的**大字模式 (`Chữ lớn`)** 切换；首屏直报室温舒适度与每小时估算电费而非原始 `kW` 功率，48dp 房间设备卡片清爽直观。

![Tổ Ấm OS v3.0](../media/09-app-to-am.png)

### 10 · Lộ Trình — 地铁、航班与铁路票夹 (`http://127.0.0.1:4205/`)
- 单行顶栏，票面顶部随时间自动突出当前最紧迫行动（**"14:25 前前往 14B 登机口 · 约 33 分钟"**），一键打开高对比过闸二维码，并提供**全屏地铁 1 号线交互线路图**与三段式站点抽屉。

![Lộ Trình v3.0](../media/10-app-lo-trinh.png)
