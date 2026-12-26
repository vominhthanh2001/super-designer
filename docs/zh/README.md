# Super-Designer v0.4.1 (简体中文)

> **语言：** **🇨🇳 中文** ([评测](./review.md)) · [🇬🇧 English](../en/README.md) ([Review](../en/review.md)) · [🇻🇳 Tiếng Việt](../vi/README.md) ([Review](../vi/review.md)) · [📊 基准报告](../benchmarks/v0.3.0-vs-v0.4.0.md) · [仓库主页](../../README.md)

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的超轻量 UI/UX 设计技能（仅 **3.5K tokens**，较 `v0.3.0` 精简 **93%**）与 **Chrome + Edge Depth-2 多路由/多标签页** 实测校验套件。

![Super-Designer v0.3.0 与 v0.4.0 实测对比图](../media/benchmark-v03-vs-v04.png)

*完整分项目数据：[v0.3.0 vs v0.4.0 实测基准](../benchmarks/v0.3.0-vs-v0.4.0.md) · [高清演示视频](https://github.com/vominhthanh2001/super-designer/releases/download/v0.3.0/super-designer-review.mp4)*

## 快速上手

```powershell
# Windows (PowerShell)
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

```text
# 在 IDE / AI 对话框中（Claude Code · Codex · Gemini · Antigravity）
/super-designer-build 现代男士理发店在线预约网页
/super-designer-renew ./my-app
/super-designer-review ./my-app
/super-designer-fix ./my-app
```

```bash
# 在终端中（双引擎实测需 `pip install playwright`）
sd verify ./my-app http://127.0.0.1:5173/
sd verify ./my-app http://127.0.0.1:3000/ --routes /,/admin
sd help
```

## 核心指令

| IDE 指令 | 执行内容 |
|---|---|
| `/super-designer-build <需求>` | 五轴原创设计 → 空间 GPU 动效 → 静态审计 → Chrome + Edge Depth-2 深度实测 |
| `/super-designer-renew <目录>` | 保留品牌基因焕新旧项目：全宽布局、空间因果反馈、Portal 下拉防裁切与移动端无损卡片 |
| `/super-designer-review <目录> [URL]` | *（只读）* 前端代码审查 + 静态审计 + Chrome/Edge 深度基准 → `/100` 评分与根因报告 |
| `/super-designer-fix <目录> [URL]` | 根治 Edge 掉帧、移动端裁切表格/下拉、Escape 泄漏与小触控目标并复测至通过 |

## 10 个焕新示例项目（`v0.4.0`）

![Super-Designer v0.4.0 — 10 个焕新项目全景](../media/00-showcase-collage.png)

👉 **[查看 10 项目评测](./review.md)** · 本地运行 `python serve_all.py`。
