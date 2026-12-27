# Super-Designer v0.5.0 (简体中文)

> **语言：** **🇨🇳 中文** · [🇬🇧 English](../en/README.md) · [🇻🇳 Tiếng Việt](../vi/README.md) · [仓库主页](../../README.md)

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的设计技能。它让 AI 在写第一行代码之前，用一页纸把一切决定好；每个产品都需要的部分直接复制，不再重写；把力气花在人们唯一会记住的那件事上；最后交给一个没有参与制作的人看一次。

之前的版本学会了什么样的页面值得记住，代价是时间：有个项目花了 100 分钟、七轮评审，每轮指出的问题数是 11、11、8、9、4、6、11。页面永远还有下一个问题。v0.5.0 保留让页面变好的部分，去掉重复。为此拆解了另外两个技能：从 [ponytail](https://github.com/DietrichGebert/ponytail) 学到一个问题，“这个真的需要写吗？”；从 [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 学到 `sd probe` 里四项最便宜的检查。它的现成风格表被有意舍弃：分别为摩托车修理店和奥黛裁缝店提问，得到的是同样的配色和同样的布局。

## 工作方式

1. **开始。** `sd new` 复制套件：一个脚本和一个样式表，21 KB，不装包，不构建。两端共用的数据仓库、会说明错误的表单、对话框、撤销、本地日期与金额、没人看时自动暂停的场景。套件没有任何外观，因此不会让页面彼此相像。
2. **只决定一次。** 一页 `design.md`：人们为何而来，页面由什么构成，会记住什么，什么在动，以及每类使用者的每项功能和可能出错之处。这份清单就是“完成”的定义。
3. **先做高潮**，桌面和手机同时做。看一次，改一次，趁代价还小。
4. **其余部分一气呵成**，每个文件只写一次。
5. **让电脑找毛病。** `sd probe` 把所有东西按一遍，`sd look` 把整个产品放进三张图。
6. **一次评审**，由新的 AI 会话完成：逐项试用功能，列一份清单，然后关闭。一次修完，由同一位评审核对。
7. **`sd final`**：Safari 的内核、应用内窗口、速度、与以往项目的相似度，以及一道只看证据的关卡。

## 一次试运行

输入只有一句话：*“为巴阳内村的一家风筝哨作坊做网站，有顾客页面和作坊页面，使用模拟数据”*。按住按钮，风筝升起，线绷紧，三支竹哨开始鸣响。作坊里看到的是同样的风筝，做到哪一步就显示到哪一步。

![试运行页面：桌面与手机上的黄昏风筝，以及作坊的工作台](../media/trial-dieu.jpg)

一个会话做完全部决定并一气建成：四个页面，九项功能，465 行自有代码（41 KB）。另一个会话只评审一次，找出 14 处问题：刚停做的商品被悄悄换成另一件，双击产生两张订单，撤销回到只输入了一半的日期。经过两次核对，14 处全部消失，`sd final` 以 “This may be called finished” 结束。从 `sd new` 到这里共 34 分钟，其中包括修理技能本身的时间。14 处里有五处是任何产品都可能犯的，因此在套件里修好，不会再出现。这只是一个题材的一次尝试。速度：处理器降速四倍、没有显卡的容器里，桌面为每秒 53 帧。

## 快速开始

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
# 在 AI 对话中
/super-designer-build 轮胎修理店网站
/super-designer-renew ./my-app
/super-designer-fix ./my-app http://127.0.0.1:5173/
```

```bash
# 终端（需要：pip install playwright）
sd setup                      # 每台电脑一次：WebKit，Safari 与 iPhone 的内核
sd new ./my-shop              # 套件、空白页面、design.md 表格
sd look http://127.0.0.1:4300/ --routes /,/admin/ --use "type #name Ana | press Enter"   # 三张图
sd probe http://127.0.0.1:4300/ --routes /,/admin/      # 全部按一遍
sd final ./my-shop http://127.0.0.1:4300/ --name my-shop --routes /,/admin/ --workplace /admin/   # 最后一次
sd clean ./my-shop            # 旧图片在磁盘上留下了什么
```

## 指令

| 指令 | 作用 |
|---|---|
| `/super-designer-build <需求>` | 决定一次，构建一次，评审一次，完成 |
| `/super-designer-renew <目录>` | 用同一个产品做出另一个页面：功能保留，旧样子收起，新页面必须与它不同 |
| `/super-designer-fix <目录> [URL]` | 修复功能与缺陷，不改变设计方向 |
| `/super-designer-critique <URL>` | 唯一的评审，请在新会话中运行 |
| `/super-designer-review <目录> [URL]` | 只读报告：设计、功能、工程 |

## 须知

套件在 Chrome 和 WebKit 中测试过。Windows 和 Linux 上的 WebKit 接近 Safari，但不是 iPhone；应用内窗口是模拟的。上线前请在两者上真实试一次。10 个示例由 v0.4.0 及更早版本构建，展示的正是之后版本想要终结的千篇一律。[v0.4 评测](./review.md) · [v0.3 至 v0.4 基准](../benchmarks/v0.3.0-vs-v0.4.0.md) · 运行 `python serve_all.py`。
