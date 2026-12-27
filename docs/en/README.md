# Super-Designer v0.5.0 (English)

> **Language:** **🇬🇧 English** · [🇻🇳 Tiếng Việt](../vi/README.md) · [🇨🇳 中文](../zh/README.md) · [Repo root](../../README.md)

A design skill for **Claude Code**, **OpenAI Codex** and **Google Gemini / Antigravity**. It makes the AI decide everything on one page before the first line of code, copy what every product needs instead of writing it, spend the effort on the one thing people will remember, and show the result once to someone who built none of it.

Earlier versions learned what makes a page worth remembering, and paid for it with time: one project took 100 minutes and seven rounds of critics, and the number of faults they named went 11, 11, 8, 9, 4, 6, 11. A page always has a next one. v0.5.0 keeps what made the pages good and drops the repetition. Two other skills were taken apart for it: from [ponytail](https://github.com/DietrichGebert/ponytail) comes the question "does this have to be written at all?", from [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) the four cheapest checks in `sd probe`. Its tables of ready-made styles were left out on purpose: asked for a motorbike workshop and for a dressmaker, they gave both the same colours and the same layout.

## How it works

1. **Start.** `sd new` copies the kit: one script and one stylesheet, 21 KB, no packages, no build. Store shared by both sides, forms that explain themselves, dialogs, undo, local dates and money, scenes that pause when nobody looks. It has no look of its own, so nothing comes out alike because of it.
2. **Decide once.** One page, `design.md`: what people come for, what the page is made of, what they will remember, what moves, and every function of every kind of person with what can go wrong. That list is the definition of done.
3. **The peak first.** The part people will remember, on a desktop and on a phone. One look, one correction, while it is cheap.
4. **Everything else in one go**, each file written once.
5. **The computer looks for faults.** `sd probe` presses everything, `sd look` puts the whole product on three sheets.
6. **One review** by a fresh AI session: every function tried, one list, closed. Fixed in one go, checked by the same reviewer.
7. **`sd final`**: Safari's engine, an app window, speed, sameness with earlier projects, and a gate that reads proof instead of promises.

## A trial run

One sentence went in: *"a shop for flute kites from a workshop in Bá Dương Nội, with a customer site and a workshop page, mock data"*. Hold the button and the kite climbs, the line tightens and its three bamboo flutes begin to sound. The workshop sees the same kites on the bench, each as far as it has got.

![Trial page: the kite at dusk on a desktop and on a phone, and the workshop bench](../media/trial-dieu.jpg)

One session decided and built it in one go: four pages, nine functions, 465 lines (41 KB) of its own code. One other session reviewed it once and found 14 things: a paused product that was quietly replaced by another one, two orders from a double click, an undo that went back to a half-typed date. All 14 were gone after two checks, and `sd final` ended with "This may be called finished". From `sd new` to there: 34 minutes, repairs to the skill itself included. Five of the 14 were faults any product could have, so they were fixed in the kit and will not come back. This is one subject, tried once. Speed: 53 frames a second on a desktop with the processor slowed four times, in a container without a graphics card.

## Quick start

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
# In your AI chat
/super-designer-build website for a tyre repair shop
/super-designer-renew ./my-app
/super-designer-fix ./my-app http://127.0.0.1:5173/
```

```bash
# Terminal (needs: pip install playwright)
sd setup                      # once per computer: WebKit, the engine of Safari and iPhones
sd new ./my-shop              # the kit, empty pages, the form for design.md
sd look http://127.0.0.1:4300/ --routes /,/admin/ --use "type #name Ana | press Enter"   # three sheets
sd probe http://127.0.0.1:4300/ --routes /,/admin/      # press everything
sd final ./my-shop http://127.0.0.1:4300/ --name my-shop --routes /,/admin/ --workplace /admin/   # at the end, once
sd clean ./my-shop            # what old pictures left on the disk
```

## Commands

| Command | What it does |
|---|---|
| `/super-designer-build <idea>` | Decide once, build once, one review, done |
| `/super-designer-renew <dir>` | Another page out of the same product: functions stay, the old look is put away and the new one has to differ from it |
| `/super-designer-fix <dir> [url]` | Repairs functions and defects without changing the direction |
| `/super-designer-critique <url>` | The one reviewer. Run it in a fresh session |
| `/super-designer-review <dir> [url]` | Read-only report: design, functions, engineering |

## What to know

The kit is tested in Chrome and in WebKit. WebKit on Windows and Linux is close to Safari but is not an iPhone, and the app window is imitated: try both for real before launch. The 10 showcases were built with v0.4.0 and earlier and show the sameness later versions are meant to end. [Review of v0.4](./review.md) · [Benchmark v0.3 to v0.4](../benchmarks/v0.3.0-vs-v0.4.0.md) · run them with `python serve_all.py`.
