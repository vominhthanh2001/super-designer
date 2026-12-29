# Super-Designer

[Tiếng Việt](./README.md) · [English](./README.en.md) · **中文**

面向 **Claude Code**、**OpenAI Codex** 与 **Google Gemini / Antigravity** 的设计技能。你说出想要什么，没说到的它会问你，然后做出普通人看得懂、有吸引力、细节精致的网站。它遵循规则，而不是套用现成模板。

![技能的工作方式：阅读并找出缺口，询问你，先做一个页面，完成其余部分，查看并逐个点击，从根源修复直到没有问题，换一个新的 AI 试用](./docs/media/flow.zh.png)

## 背后的三个想法

- **由你选择，而不是由 AI 选择。** 没有配色表、字体表或布局模板。没提到风格，它就问；发现缺少功能，它先提议，你同意后才做。
- **用规则代替固定数值。** 一切对齐，不溢出，不重叠。过长的数据显示省略号，悬停或点按即可看到全部。按钮小巧；太多时，主要按钮留在外面，其余收进下拉列表。相关的小功能放进所属的大功能里。
- **写一次，处处使用。** 复选框、下拉列表、日历、滚动条、对话框、撤销、日期和金额都来自 40 KB 的基础包，采用你确认的风格，不用 Windows 的默认样式。新项目无需框架或构建；已有项目保留原来的技术。

完成后它会自行检查：在仍有很多人使用的手机尺寸、平板和宽屏上，在 Chrome、Safari 内核和模拟的应用窗口中查看。它会点击每个按钮，把窗口从宽拉到窄，放入很长的数据，修复后再检查。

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
| `/super-designer-build 摩托车修理店网站` | 先询问，给你看一个页面，再制作 |
| `/super-designer-renew ./my-app` | 为同一个产品更换界面，功能全部保留 |
| `/super-designer-fix ./my-app` | 修复问题，不改变风格 |
| `/super-designer-review ./my-app` | 只查看并报告，不做改动 |

检查用的命令见 `sd help`。

## 详细的提示词与新手的提示词

下面两个春节礼品网站都用这个技能制作，使用示例数据。一个写了详细的要求，另一个只有几句日常的话。原始提示词和网站都是越南语。

![两个春节礼品网站的对比：上面是详细的和新手的提示词，下面是电脑版、手机版和管理后台](./docs/media/compare.zh.jpg)

| | 详细的提示词 | 新手的提示词 |
|---|---|---|
| 你说了 | 风格、颜色、动效、每项功能 | 卖什么、要好用、年纪大的人也能点 |
| AI 还问了 | 只问缺少的功能 | 名称、标志、风格、颜色、主要按钮、缺少的功能 |
| 建议的功能 | 6 个，做了获得同意的 3 个 | 7 个，做了获得同意的 4 个 |
| 管理后台 | 另有库存、负责员工、批量处理订单 | 一张简洁的表，包含个人和企业订单 |

不会写提示词？照平常说话就行，缺的部分 AI 会问你。

## 许可证

[MIT](./LICENSE)：任何人都可以免费使用，也可用于商业项目。`examples` 文件夹中的字体有自己的[免费许可证](./examples/dieu-sao/fonts/OFL.txt)。
