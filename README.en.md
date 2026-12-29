# Super-Designer

[Tiếng Việt](./README.md) · **English** · [中文](./README.zh.md)

A design skill for **Claude Code**, **OpenAI Codex** and **Google Gemini / Antigravity**. You say what you want; it asks once, then builds to the end a website that ordinary people understand, that attracts and that is refined. It follows rules instead of ready-made styles.

![The sample site Mây Về on a computer, on a phone and its admin page](./docs/media/may-ve.jpg)

*“Mây Về”, an invented brand with pictures made by AI. Built with this skill, renewed with `/super-designer-renew` in about 28 minutes, then adjusted by hand for large screens.*

## How it works

![You say what you want, the AI asks once, makes the first screen, builds every page, checks everything once, collects one list of faults, fixes once, final check twice at most](./docs/media/flow.en.png)

- **You choose, not the AI.** No tables of colours, fonts or layouts. The tone follows from what you want to achieve. What is unclear it asks, once, at the very start. A function seems to be missing? It proposes it, and builds it only after your yes.
- **One look and you believe it.** It works out what visitors have to see to believe it and want it, and makes exactly that, with true things only. Every page has depth.
- **Rules instead of numbers.** Everything in line, nothing spills or overlaps. A large screen gets used. Long data ends in three dots and shows itself whole on hover or tap. Too many buttons go into one drop-down list.
- **Written once, used everywhere.** Tick boxes, drop-down lists, calendar, scroll bars, dialogs, dates and money come from a 43 KB kit in your style. A new project needs no framework and no build; an existing one keeps its stack.
- **Easy on your quota.** One AI does it all, no sub agents. One check, one repair, at most two final runs.

## Install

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

The last two lines are for the checks: they need Python and get the engine of Safari, once per computer.

## Use

Write this in your AI chat:

| Command | What it does |
|---|---|
| `/super-designer-build website for a motorbike workshop` | Asks once, then builds to the end |
| `/super-designer-renew ./my-app` | A new look and layout for the same product; every function stays |
| `/super-designer-fix ./my-app` | Repairs faults without changing the style |
| `/super-designer-review ./my-app` | Looks and reports, changes nothing |
| `/super-designer-critique http://127.0.0.1:4300` | Another AI looks it over, if you want that |

The commands for the checks are in `sd help`.

## A detailed prompt and a beginner's prompt

Both gift shops below were built with this skill (version 0.1.1), with sample data. One had a carefully written request, the other only a few everyday sentences. The original prompts and the sites are in Vietnamese.

![Two gift shops compared: the detailed and the beginner's prompt on top, below them the site on a computer, on a phone and the admin page](./docs/media/compare.en.jpg)

| | Detailed prompt | Beginner's prompt |
|---|---|---|
| You said | Style, colours, movement, every function | What to sell, easy to use, also for older people |
| The AI asked about | Only the missing functions | Name, logo, style, colours, main buttons, missing functions |
| Functions proposed | 6, built the 3 that got a yes | 7, built the 4 that got a yes |
| Admin page | Adds stock, staff in charge, many orders at once | One simple table for single and company orders |

Not used to writing prompts? Just say it in your own words. The AI asks about the rest. You can paste it and walk away: if nobody answers, it follows its own advice and says so in the report.

## License

[MIT](./LICENSE): free for everyone, also for commercial work. The font in the `examples` folder has its own [free licence](./examples/dieu-sao/fonts/OFL.txt).
