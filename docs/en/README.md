# Super-Designer v0.4.3 (English)

> **Language:** **🇬🇧 English** · [🇻🇳 Tiếng Việt](../vi/README.md) · [🇨🇳 中文](../zh/README.md) · [Repo root](../../README.md)

A design skill for **Claude Code**, **OpenAI Codex** and **Google Gemini / Antigravity**. It makes the AI study a subject before drawing it, sketch structures instead of colourways, and face an independent critic who sees only the screen. Engineering checks come last.

A page can have zero defects and still be forgettable. Up to v0.4.1 this repo measured defects very well and nothing else; two of its own showcases, a restaurant and an architecture magazine, came out sharing five visual habits out of six. v0.4.2 changed what gets judged. v0.4.3 stops collecting rules for single mistakes: it makes the page show what it does, asks for proof before "done", and lets your computer remember what slipped through.

## How it works

1. **Study.** Which version of the subject, 20 things found only in that world with sources, the promise to be shown on screen.
2. **Direct.** Three directions with different structures. Any that still works with another trade's brand on it is a template and is dropped.
3. **Build** the part people will remember first.
4. **Press everything.** `sd probe` finds whatever can be pressed, also inside drawings, presses it on desktop and phone and writes down what the page answers.
5. **Critique.** A fresh AI session gets screenshots, a wordless version, motion strips and that record. It names what is missing and which promises the page breaks. Round 1 never passes.
6. **Rework** until two fresh critics in a row find nothing important, or 5 rounds.
7. **Verify.** Three real tasks for every kind of person, what travels between them, then Chrome and Edge.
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
/super-designer-critique http://127.0.0.1:5173/
```

```bash
# Terminal (needs: pip install playwright)
sd shots http://127.0.0.1:5173/ --out critique/round-1 --use "type #name Ana | press Enter" --use "press Enter"
sd probe http://127.0.0.1:5173/ --routes /,/admin
sd fingerprint check http://127.0.0.1:5173/ --name my-app
sd verify ./my-app http://127.0.0.1:5173/ --routes /,/admin
sd gate ./my-app
```

## Commands

| Command | What it does |
|---|---|
| `/super-designer-build <idea>` | Study, three directions, build, critic loop, verify |
| `/super-designer-renew <dir>` | New structure for an existing product; facts and functions kept |
| `/super-designer-critique <url>` | Independent critic from images only. Run it in a fresh session |
| `/super-designer-review <dir> [url]` | Read-only: design, real tasks, then engineering |
| `/super-designer-fix <dir> [url]` | Repairs broken tasks and defects without changing the direction |

## Showcases

The 10 showcases were built with v0.4.0 and earlier and have not been rebuilt. They show clean engineering, and also the sameness later versions are meant to end. [Review of v0.4](./review.md) · [Benchmark v0.3 to v0.4](../benchmarks/v0.3.0-vs-v0.4.0.md) · run them with `python serve_all.py`.
