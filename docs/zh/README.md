# Super-Designer v0.4.0 (简体中文)

> **语言 / Language / Ngôn ngữ:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([评测](../vi/review.md)) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> **🇨🇳 中文 (简体)** · [10 个项目完整评测](./review.md) |
> [📊 25 应用实测基准](../benchmarks/2026-12-26-real-benchmark.md) |
> [仓库主页](../../README.md)

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的超轻量 UI/UX 设计技能（仅 **~3.2K tokens**，较 `v0.3.0` 精简 **93%**）与 **Chrome + Edge 深度双层多标签页** 实测校验套件。

## `v0.4.0` 核心升级
- **极简上下文（`~3.2K tokens`）：** 浓缩为 3 份高密度 Markdown 文档，无冗余条条框框。
- **零创意束缚 & 无陷阱审计：** 以真实工程不变量替代主观审美限制（`audit_ui.py` 支持 JSX 安全注释解析、双行 `100vh/100dvh` 回退、`blur > 12px` 与 Google Fonts `opsz` 白名单），提供 3 套品牌适配 GPU 动效原型（*Editorial Glide*、*Mechanical Snap*、*Tactile Instrument*）。
- **空间交互因果反馈：** 滚动时目标容器始终可达（桌面单一吸顶入口 + 移动端拇指区悬浮 Dock）、GPU 轨迹飞入与角标回弹、Portal 视口防裁切 `Combobox` 及 `Escape` 事件隔离。
- **Depth-2 UTF-8 双引擎多标签页校验（`4× CPU`）：** 在 **Chrome** 与 **Edge** 上自动遍历顶层与嵌套子标签及移动端抽屉，实时拦截移动端隐藏表格列、全页 `<44×44px` 触控目标与滚动模糊陷阱。

![Super-Designer v0.4.0 — 3 个原创实测项目展示](../media/v04-showcase-collage.png)

[![观看 Super-Designer 演示视频 (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)

👉 **[10 个真实项目评测](./review.md)** · **[25 个应用实测基准报告](../benchmarks/2026-12-26-real-benchmark.md)**

## 25 应用实测数据与指令工作流

![25 应用实测核心指标对比](../media/sd-card-01-numbers.png)
![无技能与 Super-Designer 移动端真实对比](../media/sd-card-02-before-after.png)
![无技能与 Super-Designer Web 与桌面端真实对比](../media/h2h-web-desktop-en.png)
![build 与 fix 自动校验修复闭环](../media/sd-card-03-build-fix-flow.png)
![Chrome 与 Edge 双引擎诊断示例](../media/sd-card-04-verify-bench.png)
![实测评分拆解与 IDE/CLI 快捷指令](../media/sd-card-05-score-audit.png)

## 快速上手（2 步）

**第 1 步 — 克隆并安装（仅需一次）：**

```powershell
# Windows (PowerShell) — 同步安装 v0.4.0 全部 5 项技能至 Claude、Codex、.agents、Gemini 与 `sd` 命令行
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

**第 2 步 — 在 IDE 对话框或终端中直接使用：**

```text
# 在 IDE / AI 对话框中（Claude Code · Codex · Gemini · Antigravity）：
/super-designer-build 现代男士理发店在线预约网页
/super-designer-renew ./my-app
/super-designer-review ./my-app
/super-designer-fix ./my-app
```

```bash
# 在终端中（任意项目目录下均可运行）：
sd audit ./my-app                             # 无陷阱静态工程审计
sd bench http://127.0.0.1:5173/               # Chrome + Edge Depth-2 双引擎多标签实测 (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/     # 合并静态审计与双引擎深度校验
sd help                                       # 查看 CLI 与 IDE 指令说明
python serve_all.py                           # 本地启动全部 10 个示例项目 (4191-4195 & 4201-4205)
```

## IDE / AI 对话指令

| IDE 对话指令 | 模式 | 执行内容 |
|---|---|---|
| `/super-designer-build <需求>` | 新建 | 五轴原创设计 → 空间 GPU 动效 → 静态审计 → **Chrome + Edge Depth-2** 实测 → 自动修复阻塞项 |
| `/super-designer-renew <目录>` | 焕新 | 保留品牌调性重构旧项目（全宽布局、飞入反馈、移动端无损卡片与 Portal 下拉）→ 构建复测 |
| `/super-designer-review <目录> [URL]` | 只读 | 全量前端代码审查 + 静态审计 + **Chrome & Edge Depth-2** 基准 → `/100` 评分与 **问题 · 根因 · 修复 · 预期结果** |
| `/super-designer-fix <目录> [URL]` | 修复并复测 | 自动检测并根治掉帧、移动端裁切表格/下拉与遮挡 → 重新构建验证 |

![Super-Designer 10 个真实项目全景](../media/00-showcase-collage.png)
