# Super-Designer v0.4.5 (English)

> **Language:** **🇬🇧 English** · [🇻🇳 Tiếng Việt](../vi/README.md) · [🇨🇳 中文](../zh/README.md) · [Repo root](../../README.md)

A design skill for **Claude Code**, **OpenAI Codex** and **Google Gemini / Antigravity**. It makes the AI ask what people come for, choose what a page is made of before laying it out, and face an independent critic who sees only the screen. Engineering checks come last.

A page can have zero defects and still be forgettable. Up to v0.4.1 this repo measured defects very well and nothing else; two of its own showcases, a restaurant and an architecture magazine, came out sharing five visual habits out of six. v0.4.2 changed what gets judged. v0.4.3 asked for proof before "done" and let your computer remember what slipped through.

Then five projects built with v0.4.3 came out as one design: a wholesale market, a tailor, a travel agency and an account exchange all became sheets of small facts in thin boxes with typewriter figures. New colours, same page. The skill itself had caused it, by asking for forms, labels and exact values and never for something to look at. v0.4.4 changed those questions and compares pages without their colour. The same five projects, renewed with it, came out as five different kinds of page.

That run showed the next faults. The critics could not stop: 22 verdicts in a row said rework, mostly over wrong sums and cut-off buttons, and once they were told to separate faults from wishes they passed a fashion shop whose six garments were small line drawings. v0.4.5 hunts bugs before it asks for taste, gives critics six reasons to stop a page and calls the rest ideas, and opens every page in Safari's engine and inside an app window too.

## How it works

1. **Study.** What people come for, which version of the subject, 20 things found only in that world with sources. At most 3 of them may be paperwork.
2. **Choose the material.** Three directions made of three different things (photographs, a living scene, letterforms, a drawing, data ...), each with a budget for words. Any that still works with another trade's brand on it is a template and is dropped.
3. **Build** the part people will remember first.
4. **Press everything.** `sd probe` finds whatever can be pressed, also inside drawings, presses it and writes down what the page answers. It also finds words that leave their box or lie on each other, and a "today" that is not today.
5. **Hunt bugs.** A fresh AI session walks three real tasks for every kind of person, attacks the promises and compares every fact that appears twice.
6. **Critique.** A fresh AI session looks at the pictures, next to a line-up of your projects without colour, and says first what to take away. When it passes them, a second one has to agree. Only six things can stop a page; everything else is an idea.
7. **Rework** until two pass the same round. At most 10 rounds; after that it is handed over as not finished. What two critics said and the builder refused is your decision.
8. **Prove and remember.** `sd gate` lists what is still missing before anyone may say "done". `sd lesson` keeps kinds of mistakes on your computer and every later project reads them, without a new release.

## A trial run

One sentence went in: *"make a hacker-style site for a 24-hour CTF in Hanoi"*. The sign-up field on this page behaves like a 16-byte buffer: a team name that is too long overwrites the return address, crashes the page, and the crash hands over the first flag.

![Trial page: at rest, after a team name overflows the buffer, and on a phone](../media/trial-ctf.jpg)

Five different AI sessions judged it from screenshots only. The first three asked for rework; the last two, in a row, found nothing important missing. Things the builder had missed and a critic caught: no way to submit a flag, no board of challenges, no schedule, contest dates that fell on a Sunday and Monday, and standings that contradicted the solve counts. At the end: 60 FPS on desktop and phone (Chrome, 4x CPU slowdown), 0 errors and 0 warnings. This is one subject, tried once; it shows how the loop works, not that it always wins.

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
/super-designer-critique http://127.0.0.1:5173/
```

```bash
# Terminal (needs: pip install playwright)
sd setup    # once per computer: WebKit, the engine of Safari and iPhones
sd shots http://127.0.0.1:5173/ --out critique/round-1 --use "type #name Ana | press Enter" --use "press Enter"
sd probe http://127.0.0.1:5173/ --routes /,/admin
sd fingerprint check http://127.0.0.1:5173/ --name my-app
sd verify ./my-app http://127.0.0.1:5173/ --routes /,/admin
sd final ./my-app http://127.0.0.1:5173/ --name my-app --routes /,/admin --workplace /admin   # at the end: WebKit, app window (WebView), speed, gate
sd clean ./my-app     # what old rounds left on the disk
```

## Commands

| Command | What it does |
|---|---|
| `/super-designer-build <idea>` | Study, three directions, build, critic loop, verify |
| `/super-designer-renew <dir>` | Another page out of the same product: functions stay, the old look is put away first and the new one has to differ from it |
| `/super-designer-critique <url>` | Independent critic from images only. Run it in a fresh session |
| `/super-designer-review <dir> [url]` | Read-only: design, real tasks, then engineering |
| `/super-designer-fix <dir> [url]` | Repairs broken tasks and defects without changing the direction |

## Showcases

The 10 showcases were built with v0.4.0 and earlier and have not been rebuilt. They show clean engineering, and also the sameness later versions are meant to end. No site has been built from start to finish with v0.4.5 yet. WebKit on Windows and Linux is close to Safari but is not an iPhone, and the app window is imitated: try both for real before launch. [Review of v0.4](./review.md) · [Benchmark v0.3 to v0.4](../benchmarks/v0.3.0-vs-v0.4.0.md) · run them with `python serve_all.py`.
