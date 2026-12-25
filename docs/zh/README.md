# Super-Designer v3.0 (简体中文)

> **语言 / Language / Ngôn ngữ:**
> [🇻🇳 Tiếng Việt](../vi/README.md) ([评测](../vi/review.md)) |
> [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) |
> **🇨🇳 中文 (简体)** · [10 个项目完整评测](./review.md) |
> [仓库主页](../../README.md)

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的 **Web**、**桌面端** 与 **移动端** UI/UX 设计与双引擎校验技能。

[![观看 Super-Designer v3.0 演示视频 (HD MP4)](../media/super-designer-preview.gif)](https://github.com/vominhthanh2001/super-designer/releases/download/v3.0.0/super-designer-review.mp4)

👉 **[查看 10 个真实项目完整评测与 Chrome/Edge 基准报告 (简体中文)](./review.md)**

![Super-Designer v3.0 10 个真实项目全景](../media/00-showcase-collage.png)

## 快速上手（2 步）

**第 1 步 — 克隆并安装（仅需一次）：**

```powershell
# Windows (PowerShell) — 同步安装至 Claude、Codex、.agents、Gemini 与 `sd` 命令行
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
/super-designer build 现代男士理发店在线预约网页
/super-designer renew ./my-app
/super-designer fix ./my-app http://127.0.0.1:5173/
```

```bash
# 在终端中（任意项目目录下均可运行）：
sd audit ./my-app                             # 48 项静态代码审计
sd bench http://127.0.0.1:5173/               # Google Chrome + Microsoft Edge 双引擎实测 (4x CPU)
sd verify ./my-app http://127.0.0.1:5173/     # 合并静态审计与双引擎基准测试
sd help                                       # 查看 CLI 与 IDE 指令说明
python serve_all.py                           # 本地启动全部 10 个示例项目 (4191-4195 & 4201-4205)
```

> *提示：* `sd bench` / `sd verify` 需要 Python 环境安装 `playwright`（`pip install playwright`）。若终端未识别 `sd`，请将 `%USERPROFILE%\.local\bin`（Windows）或 `~/.local/bin`（macOS/Linux）加入 `PATH`。

## IDE / AI 对话指令

在 **Claude Code**、**OpenAI Codex**、**Gemini** 或 **Antigravity** 对话框中直接输入 `/super-designer <指令>` 或简写 `sd <指令>`：

| IDE 对话指令 | 模式 | 执行内容 |
|---|---|---|
| `/super-designer build <需求>` | 新建 | 完整构建 UI → 48 项静态审计 → **Chrome + Edge** 实测 → 自动修复阻塞项 |
| `/super-designer renew <目录>` | 焕新 | 按易懂表达重构旧项目、清除 QA 残留 → 构建并复测 |
| `/super-designer verify <URL/目录>` | 只读 | 48 项审计 + **Chrome & Edge** 双引擎基准 → 输出达标/未达标、根因与修复方案 |
| `/super-designer fix <目录> [URL]` | 修复并复测 | 自动检测并根治报错、Edge 掉帧、遮挡与裁切 → 重新构建验证 |
| `/super-designer bench <URL...>` | 只读 | 对比 **Chrome 与 Microsoft Edge** 4× CPU 负载下的真实 FPS 与特效开销 |
| `/super-designer humanize <目录>` | 表达优化 | 将工程腔界面转为 2 秒可读结论、单参考线图表与精简卡片 |
| `/super-designer score <目录> [URL]` | 只读 | 10 维度 `/100` 评分 + Top 3 优先修复建议 |
