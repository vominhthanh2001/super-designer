# Super-Designer v0.4.5 (简体中文)

> **语言：** **🇨🇳 中文** · [🇬🇧 English](../en/README.md) · [🇻🇳 Tiếng Việt](../vi/README.md) · [仓库主页](../../README.md)

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的设计技能。它要求 AI 先问清人们为何而来，先决定页面由什么材料构成再谈布局，然后交给一个只看屏幕的独立评审。工程检查放在最后。

一个页面可以没有任何缺陷，却让人过目即忘。到 v0.4.1 为止，本仓库只擅长测量缺陷；它自己的两个示例，一家餐厅和一本建筑杂志，在六项视觉习惯中竟有五项相同。v0.4.2 改变了评判的内容。v0.4.3 在宣布完成之前索要证据，并让你的电脑记住曾经漏网的问题。

随后，用 v0.4.3 做的五个项目长成了同一个样子：批发市场、裁缝店、旅行社、账号交易所，全都变成细框里的小字资料和打字机字体的数字。颜色不同，页面相同。原因在技能本身：它追问表单、标签和精确数值，却从不问有什么值得看。v0.4.4 改掉了这些问题，并在去掉颜色之后比较页面。同样的五个项目用它重做，得到了五种完全不同的页面。

那次运行又暴露了新的毛病。评审停不下来：连续 22 份评语都要求返工，大多因为算错的数字和被截断的按钮；等到要求他们区分缺陷与愿望之后，他们又放过了一家服装店，六件衣服只是小小的线稿。v0.4.5 先找缺陷再问品味，只给评审六个可以拦下页面的理由，其余都算建议，并且在 Safari 的内核和应用内窗口里也打开每个页面。

## 工作方式

1. **研究题材。** 人们为何而来，选定题材的哪个版本，列出 20 件只属于那个世界的事物并注明来源。其中单据表格最多占 3 件。
2. **选择材料。** 三个方向由三种不同的东西构成（照片、活的场景、字形、绘画、数据……），各自限定字数。换上别的行业品牌仍然成立的方向就是模板，舍弃。
3. **先做**最会被记住的部分。
4. **全部按一遍。** `sd probe` 找出所有能按的东西，包括图形里的，逐个按下并记录页面的回应。它还会找出跑出边框或互相重叠的文字，以及写错日期的“今天”。
5. **找缺陷。** 新的 AI 会话为每一类使用者完整走完 3 个真实任务，试着打破页面的承诺，并核对每个出现在两处的数字。
6. **评审。** 一个新的 AI 会话看这组图片，旁边是你各个项目去掉颜色后的并排图，先说该拿掉什么。它通过之后，还要第二个会话同意。只有六件事能拦下页面，其余都是建议。
7. **返工**，直到两位在同一轮都通过。最多 10 轮；超过则按未完成交付。两位评审都提出而制作方没有照做的，由你决定。
8. **证明并记住。** `sd gate` 列出宣布完成之前还缺什么。`sd lesson` 把错误的类型留在你的电脑上，之后的每个项目都会读取，无需等待新版本。

## 一次试运行

输入只有一句话：*“为河内的一场 24 小时 CTF 比赛做一个黑客风格的网站”*。这个页面的报名框模拟了一个 16 字节的缓冲区：队名过长会覆盖返回地址，页面随之崩溃，而这次崩溃直接交出第一面旗帜。

![试运行页面：静止时、队名溢出后，以及手机端](../media/trial-ctf.jpg)

五个不同的 AI 会话只看截图进行评审。前三个要求返工，最后两个连续认为没有重要缺失。 构建者遗漏而被评审发现的问题：没有提交旗帜的地方，没有题目面板，没有日程，比赛日期落在周日和周一，排行榜与解题数互相矛盾。最终结果：桌面与手机均为 60 FPS（Chrome，CPU 降速 4 倍），0 错误，0 警告。这只是一个题材的一次尝试；它说明循环如何运作，并不证明每次都更好。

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
# 在 AI 对话框中
/super-designer-build 摩托车修理店网站
/super-designer-renew ./my-app
/super-designer-critique http://127.0.0.1:5173/
```

```bash
# 终端（需要：pip install playwright）
sd setup    # 每台电脑一次：WebKit，Safari 与 iPhone 的内核
sd shots http://127.0.0.1:5173/ --out critique/round-1 --use "type #name Ana | press Enter" --use "press Enter"
sd probe http://127.0.0.1:5173/ --routes /,/admin
sd fingerprint check http://127.0.0.1:5173/ --name my-app
sd verify ./my-app http://127.0.0.1:5173/ --routes /,/admin
sd final ./my-app http://127.0.0.1:5173/ --name my-app --routes /,/admin --workplace /admin   # 最后一次：WebKit、应用内窗口（WebView）、速度、gate
sd clean ./my-app     # 旧轮次在磁盘上留下了什么
```

## 指令

| 指令 | 作用 |
|---|---|
| `/super-designer-build <需求>` | 研究题材、三个方向、构建、评审循环、验证 |
| `/super-designer-renew <目录>` | 用同一个产品做出另一个页面：功能保留，先收起旧样子，新页面必须与它不同 |
| `/super-designer-critique <URL>` | 只看图片的独立评审，请在新会话中运行 |
| `/super-designer-review <目录> [URL]` | 只读：先设计，再真实任务，最后工程 |
| `/super-designer-fix <目录> [URL]` | 修复卡住的任务与缺陷，不改变设计方向 |

## 示例

10 个示例由 v0.4.0 及更早版本构建，尚未重做。它们展示了干净的工程，也展示了之后版本想要终结的千篇一律。目前还没有用 v0.4.5 从头到尾做完的网站。Windows 和 Linux 上的 WebKit 接近 Safari，但不是 iPhone；应用内窗口是模拟的。上线前请在两者上真实试一次。[v0.4 评测](./review.md) · [v0.3 至 v0.4 基准](../benchmarks/v0.3.0-vs-v0.4.0.md) · 运行 `python serve_all.py`。
