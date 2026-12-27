# Super-Designer

**English** · [Tiếng Việt](./README.vi.md) · [中文](./README.zh.md)

A design skill for **Claude Code**, **OpenAI Codex** and **Google Gemini / Antigravity**. You give it one sentence; it gives back a finished website that belongs to its subject, with little code and one signature movement instead of a pile of effects.

![How the skill works: one sentence, decide once, build once, one review with one list, proof](./docs/media/flow.png)

## Three ideas behind it

- **Never a ready-made style.** No table of palettes, fonts or layouts. Every page is made of something from its own subject, and a new one is compared with your earlier projects with the colour taken away.
- **Copy what is always the same.** Forms, undo, dialogs, dates, money and the link between the customer side and the admin side come from a 21 KB kit without any look. No framework, no packages, no build. The AI only writes what is different about your trade.
- **An end you can count on.** One reviewer, one list, two checks at most. After that you decide, not a loop.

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
| `/super-designer-build website for a motorbike workshop` | Builds from one sentence |
| `/super-designer-renew ./my-app` | Another page out of the same product; every function stays |
| `/super-designer-fix ./my-app` | Repairs faults without changing the design |
| `/super-designer-review ./my-app` | Looks and reports, changes nothing |

The commands for the checks are in `sd help`.

## An example

*"A shop for flute kites from a village workshop, with a customer site and a workshop page, mock data."* Hold the button: the kite climbs, the line tightens and the bamboo flutes begin to sound. The workshop sees the same kites on its bench, each as far as it has got.

![The kite at dusk on a desktop and on a phone, the sizes next to a person, and the workshop bench](./docs/media/trial-dieu.jpg)

Four pages, nine functions, 465 lines of code. The reviewer found 14 faults in the first version; after two checks all of them were gone. Open [`examples/dieu-sao/index.html`](./examples/dieu-sao/) with a double click.

## Good to know

- One example shows how it works, not that every page will turn out this well.
- WebKit on Windows and Linux is close to Safari but is not an iPhone, and the app window is imitated. Try both for real before launch.
- The question "does this have to be written at all?" comes from [ponytail](https://github.com/DietrichGebert/ponytail); four checks were inspired by [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).

## License

[MIT](./LICENSE): free for everyone, also for commercial work. The font in the example has its own [free licence](./examples/dieu-sao/fonts/OFL.txt).
