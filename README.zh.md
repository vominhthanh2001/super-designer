# Super-Designer

[English](./README.md) · [Tiếng Việt](./README.vi.md) · **中文**

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的设计技能。你给它一句话，它还你一个完整的网站：带着题材本身的气质，代码很少，用一个让人记住的动作代替一堆特效。

![技能如何工作：一句话，只决定一次，一气建成，一次评审一份清单，拿出证据](./docs/media/flow.png)

## 背后的三个想法

- **从不使用现成的风格。** 没有配色表、字体表或布局模板。每个页面都由题材自身的某样东西构成，新页面会在去掉颜色之后与你以往的项目比较。
- **永远相同的部分直接复制。** 表单、撤销、对话框、日期、金额，以及顾客端与管理端之间的连接，都来自一个 21 KB、没有任何外观的套件。没有框架，不装包，不构建。AI 只写你这一行与众不同的部分。
- **总有终点。** 一位评审，一份清单，最多核对两次。之后由你决定，而不是继续循环。

## 安装

```powershell
# Windows
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
.\install.ps1
pip install playwright
python -m playwright install webkit
```

```bash
# macOS / Linux
git clone https://github.com/vominhthanh2001/super-designer.git
cd super-designer
bash ./install.sh
pip3 install playwright
python3 -m playwright install webkit
```

最后两行用于检查工具：需要 Python，并下载 Safari 的内核，每台电脑一次。

## 使用

在 AI 对话中输入：

| 指令 | 作用 |
|---|---|
| `/super-designer-build 摩托车修理店网站` | 从一句话开始制作 |
| `/super-designer-renew ./my-app` | 用同一个产品做出另一个页面，功能全部保留 |
| `/super-designer-fix ./my-app` | 修复问题，不改变设计 |
| `/super-designer-review ./my-app` | 只看并报告，不做改动 |

检查用的命令见 `sd help`。

## 一个例子

*“为一家乡村作坊做卖风筝哨的网站，有顾客页面和作坊页面，使用模拟数据。”* 按住按钮：风筝升起，线绷紧，竹哨开始鸣响。作坊的工作台上就是同样的风筝，做到哪一步就显示到哪一步。

![桌面与手机上的黄昏风筝，风筝与真人的大小对比，以及作坊的工作台](./docs/media/trial-dieu.jpg)

四个页面，九项功能，465 行代码。评审在第一版里找出 14 处问题，经过两次核对全部消失。双击 [`examples/dieu-sao/index.html`](./examples/dieu-sao/) 即可打开。

## 须知

- 一个例子只说明它如何工作，并不保证每个页面都这样好。
- Windows 和 Linux 上的 WebKit 接近 Safari，但不是 iPhone；应用内窗口是模拟的。上线前请在两者上真实试一次。
- “这个真的需要写吗？”这个问题来自 [ponytail](https://github.com/DietrichGebert/ponytail)；四项检查的灵感来自 [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)。

## 许可证

[MIT](./LICENSE)：任何人都可以免费使用，也可用于商业项目。示例中的字体有自己的[免费许可证](./examples/dieu-sao/fonts/OFL.txt)。
