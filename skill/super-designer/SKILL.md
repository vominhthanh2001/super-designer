---
name: super-designer
description: >-
  Designs and builds interfaces that belong to their subject, right in the first go and with little
  code. Decides everything on one page before the first line, copies what every product needs instead
  of writing it, spends the effort on the one thing people will remember, and is seen once by fresh
  eyes. For web, desktop and mobile UI in Claude Code, OpenAI Codex and Google Gemini / Antigravity.
---

# Super-Designer v0.5.0

A page can have zero defects and still be forgettable. Make people want it, make it belong to its subject, make it work. Nothing here hands you a colour, a font, a grid or a motion style: tables of ready-made styles give a repair shop and a dressmaker the same page. If you catch yourself reaching for what you used last time, go back to the subject.

## One pass
Time goes into deciding, not into repeating. Later rounds find other wishes, not a better page.

1. **Start.** `sd new <dir>` copies the kit, writes empty pages and the form for `design.md`, and prints what earlier projects taught this computer.
2. **Decide, once.** Fill in `design.md` following [subject-study.md](./references/subject-study.md). One page, a line or two for each entry. **Functions** is the definition of done: every function of every kind of person, where it lives, what it ends with, what can go wrong. Name what you leave out. `sd fingerprint claim` says whether the look is still free.
3. **The peak first.** Get the material and look at it full size. Read [craft-and-motion.md](./references/craft-and-motion.md) and [kit.md](./references/kit.md). Build only the part people will remember, desktop and phone, then `sd look <url>` and open sheet 1. Ask the questions below. Not there yet? Now is the cheap moment: change it, twice at most, before anything is built around it.
4. **Everything else in one go**, down the list of functions, each with its empty, late and wrong cases. Every file is written once and whole.
5. **Let the computer find faults.** `sd probe <url> --routes ...`: fix the causes, everywhere they occur. `sd look` again and go down the sheets yourself.
6. **One review.** A fresh session that built none of it follows `/super-designer-critique`: it tries every function and names what stops the page. That list is closed from then on. Fix all of it in one go, `sd look` again, and the same reviewer marks each item gone or still there.
7. **Close.** `sd final <dir> <url> --name <project> --routes ... --workplace /admin/`, details in [verify-and-fix.md](./references/verify-and-fix.md). It ends with "This may be called finished" or with what is missing. Then `sd fingerprint save`.

Still open after the second check: show the user the item and the picture, and ask. More reviewers or more rounds only when the user asks for them.

Several agents or projects at once: [many-hands.md](./references/many-hands.md).

## Write less
Output is the expensive part, and code nobody wrote has no faults.
- Before writing any part, stop at the first yes: does a function in `design.md` need it? Is it in the kit? Does the browser do it (`<dialog>`, `<details>`, `<select>`, `popover`, `position: sticky`, `grid`, `Intl`)? Is it already in the project? Only then write it.
- **Your own code is for the peak and for what this trade does differently.** That is where the saved effort goes. Never shorten there, and never by dropping a function or one of its cases.
- No framework, package or build step for a new project unless the user wants one or a function needs it. An existing project keeps its stack.
- No wrapper used once, no option nobody asked for, no comment that repeats the line, no second way of doing the same thing. One stylesheet for each area, about one rule for each kind of thing.
- 8 to 12 real records and everything else worked out from them. Among them the ones that cause trouble: sold out, late, no picture, a very long name.
- Change a file with small edits. Do not print files, plans or progress into the chat. The report at the end fits in 15 lines.

## Taste
Ask these of the screen, not of the plan:
- **Want.** Would the person it is for stay a minute longer, before reading a word?
- **Peak.** What will someone remember tomorrow? One thing is clearly larger, stranger or more alive than the rest. If everything weighs the same, there is no peak.
- **Belonging.** Which decisions would be wrong on any other site? Swap in a brand from another trade: whatever still works is a template.
- **Kind.** Without colour, next to your last projects (`critique/lineup.png`): another kind of page, or the same one in a new coat?
- **To the end.** Two pages deeper, is it still made of the same thing? Wherever someone chooses, do they see what they are choosing?
- **Room.** What could leave without anyone missing it?
- **Motion.** What does it say that a still picture cannot? One signature movement that behaves like the real thing; the rest only answers a hand. If it would tire someone on the hundredth visit, it is too much.
- **Proof.** Does the screen keep the promise, or only claim it?

## The floor
Never a reason to make the page plainer.
- Text contrast 4.5:1 (3:1 for large text), also over pictures. On a phone, targets of 44×44px, inputs of 16px, nothing cut off or hidden.
- Every action shows its result where the person is looking. Loading, empty, wrong and offline say what happened, in the product's voice. What was deleted can come back.
- The page never chooses, adds or charges anything by itself.
- Chrome, Safari on an iPhone, and inside an app (no back button, no second window, no `confirm()`). Keyboard and visible focus. `prefers-reduced-motion` gets a finished still picture.
- One locale and one format for numbers, dates and money. "Today" comes from the clock. A fact that appears twice is worked out once. No test panels, mock labels or developer words on screen.

## Go easy on the computer
Someone is working on it. `sd` runs one check at a time and says `[waiting]`: leave it waiting, with a timeout of 10 minutes. `[skipped]` means nothing changed since a clean run. Two projects at a time at most. Stop the servers you started.
