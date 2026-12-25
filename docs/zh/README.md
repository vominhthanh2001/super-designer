# Super-Designer v3.0 (简体中文)

> **语言 / Language / Ngôn ngữ:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([评测](../vi/review.md)) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> **🇨🇳 中文 (简体)** · [10 个项目完整评测](./review.md) |
> [仓库主页](../../README.md)

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini** 的生产级 **以人为本 (Human-First)** UI/UX 设计与验证技能体系，全面覆盖 **Web**、**桌面端 (Desktop)** 与 **移动端 (Mobile App)** —— 内置 **Google Chrome + Microsoft Edge 双引擎实测基准** 与 **7 条极简懒人指令 (`sd ...`)**。

[![观看 Super-Designer v3.0 完整演示视频 (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

## v3.0 版本的四大突破

- **以人为本的数据表达 (Human-First Data Expression)：** 明确区分**大众消费应用 (`consumer`)** 与**专业工作台 (`specialist`)**。先用 2 秒可读的日常结论回答用户真实问题，再将 `120kW`、`HRV 68 ms`、`1.42 kW`、`PNR` 等专业参数收纳至下钻详情。
- **彻底告别"盒装地图"与开发者残留控件：** 地图类应用采用**全屏通栏交互画布** + 悬浮搜索胶囊 + GPU 三段式底部抽屉 (`peek → half → full`)；全面禁止在用户界面顶部或设置页暴露 `[在线 / 模拟断网 / 测试状态]` 等开发者 QA 控件。
- **Chrome + Microsoft Edge 双引擎实测基准：** 在 `4× CPU` 模拟普通笔记本负载下，使用真实滚轮与悬停同时压测 **Chrome** 与 **Microsoft Edge**，精准暴露 Edge 在 Windows DirectComposition 下的模糊回读、大图 Canvas 重绘与滚动掉帧，并自动输出**达标/未达标 · 具体指标 · 根因 · 修复方案**。
- **7 条极简懒人指令 (`sd ...`)：** 无需重复编写长提示词，输入一行短指令即可自动完成构建、静态审计、双引擎压测与修复汇报。

## 7 条内置极简指令 (`sd <command>`)

| 指令 | 模式 | AI 自动执行流程与输出 |
|---|---|---|
| `sd build <需求描述>` | 新建 | 锁定受众/模式/动效风格 → 完整构建 UI + 通用组件 + 定制 SVG Logo → 构建 → 48 项审计 → **Chrome + Edge** 基准测试 → 自动修复阻塞项 |
| `sd renew <项目目录>` | 焕新 | 按 Human-First 与防 AI 模版规范重构旧项目、清除 QA 残留 → 构建 → 审计 → Chrome/Edge 对比报告 |
| `sd verify <URL/目录>` | 只读审计 | 静态审计 + **Chrome & Edge** 双引擎实测 (`1440×900` & `375×812`) → 输出 **达标/未达标 · 问题 · 原因 · 修复方法** |
| `sd fix <目录> [URL]` | 自动修复 | 执行 `sd verify` → 根治所有报错、Edge 掉帧、遮挡、溢出与字体裁切 → 重新构建并复测通过 |
| `sd bench <URL...>` | 只读压测 | 横向对比 **Chrome vs Microsoft Edge** 真实滚动 FPS、`p95`/`max` 帧耗时、`>50ms` 卡顿帧与模糊/Canvas 预算 |
| `sd humanize <目录>` | 表达优化 | 将"工程师腔"界面重构为大众易懂表达（结论先行、单参考线故事图表、每卡 ≤ 3 项核心信息） |
| `sd score <目录> [URL]` | 只读评分 | 10 维度 `/100` 量化评分 + 最值得优先改进的 Top 3 项 |

## 10 个真实项目完整评测与 Chrome/Edge 基准

👉 **[查看简体中文 10 个真实项目完整评测与性能报告](./review.md)**

![Super-Designer v3.0 10 个真实项目全景](../media/00-showcase-collage.png)

## 快速安装

```powershell
# Windows (PowerShell) — 一键同步安装至 Claude Code、Codex、.agents 与 Gemini
.\install.ps1 -Verify
```

```bash
# macOS / Linux
bash ./install.sh --verify
```

```bash
# 运行 48 项静态代码审计
python skill/super-designer/scripts/audit_ui.py <项目目录>

# 运行 Chrome + Microsoft Edge 双引擎 4x CPU 性能基准
python skill/super-designer/scripts/benchmark_ui.py --url http://127.0.0.1:4201/ --engines chrome,msedge --viewports desktop,mobile --cpu-throttle 4
```
