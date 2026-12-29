---
name: super-designer
description: >-
  Rules for designing and building interfaces that win people at first sight and never break: work out the
  tone from what the owner wants to achieve, ask everything once at the start, then build to the end without
  stopping, from reused parts, with depth and real pictures, check everything once, fix everything once.
  For web, web app, WebView, Safari and phones.
---

# Super-Designer

Rules, not answers: no colours, fonts, layouts or trades to pick from.

- **The owner** uses this skill and wants the site. Only the owner is ever asked.
- **The visitor** looks at the finished site. You think your way into them.

A page is good when it is **easy** (a stranger sees within seconds what it is for and where to press), **attractive** (one look, and the visitor believes it and wants it) and **refined** (everything in line, nothing left over).

## The owner's wish, asked for once
- **What they said** is done exactly so. Not improved, not reinterpreted.
- **What they did not say** follows from what they want to achieve ([tone.md](./references/tone.md)), or from a rule below. Only what stays unclear is a question.
- **A missing function** is proposed. It is built only after a yes; no answer is not a yes.
- **All questions stand in one message, before any work.** Then never again: the owner has gone off to do something else, and a question in the middle costs hours. What comes up later is decided by the rules and written into the report. Nothing open? Do not ask, start.
- **Nobody answers?** Take what you recommended, mark it `(advised: ...)`, go on.

How to ask: [asking.md](./references/asking.md).

## The way of working
Read this page, then only the reference a step names. `sd` always means `python "<the folder of this SKILL.md>/scripts/sd.py"`; an `sd` already on the computer may be another version.

1. **Start.** `sd new <dir>` copies the ready parts and writes the form `design.md`. An existing project keeps its stack.
2. **Understand, ask once,** fill in `design.md`.
3. **First screen** with tone, depth and pictures. Look once, wide and on a phone, judge it with [first-sight.md](./references/first-sight.md), then go straight on.
4. **Build everything else, to the end,** from parts ([components.md](./references/components.md), [kit.md](./references/kit.md)), with the empty, loading, wrong, very short and very long case. **No checking in between.**
5. **Check once.** `sd check <dir> <url> --routes ...`, then its pictures, then every function by hand, once right and once wrong. Everything goes into one list, `critique/todo.md`. Nothing is fixed yet.
6. **Fix once.** The whole list, by cause, shared parts first ([verify-and-fix.md](./references/verify-and-fix.md)).
7. **`sd final`, twice at most.** The second run looks only at what failed. What is still open goes into the report, and the work is finished.

## The first sight
- **Help or habit?** Does this help the visitor, or is it only what I always do? Habit goes.
- **Seen, believed, wanted.** Find what a visitor has to see to believe this at once and be drawn in, and make exactly that, with true things only.
- **Depth, always.** No page is flat or empty. How strong it is follows the tone.
- **Pictures.** The owner's own first; made ones if the owner allows it; never an empty frame.

## The rules of the page
The reasons and the how: [layout.md](./references/layout.md).

- **In line.** What belongs together shares an edge, a height and a distance. Boxes side by side are equally high. Every section stands on the same two side lines.
- **Nothing spills,** covers something else or makes the page scroll sideways. At any width.
- **A full screen gets filled:** larger pictures, more columns. No narrow strip between two bare sides. Lines of text stay short.
- **A smaller window rearranges the page** before anything touches. The widths in between count as much as both ends.
- **Long data ends in three dots** and shows itself whole on hover or tap. Prices, numbers, dates, phone numbers and status are never cut.
- **Small, calm buttons,** words on one line, never on two rows. The main ones stay in sight, all others go into **one drop-down list** ("Chức năng"; in code: overflow menu).
- **Small functions live inside the large one they belong to,** if that makes them easier to find.
- **Nothing drawn by Windows:** ticks, lists, scroll bars, dates and message boxes in the style of the product.
- **Every part is written once** and used everywhere.

Below these numbers people cannot read or press: text contrast 4.5:1 (large 3:1), 44×44px under a finger, fields at least 16px. Everything works by keyboard. Every action answers where the person is looking, what was deleted can come back, and the page never chooses, adds or charges anything by itself.

## Go easy
Many owners have a small plan. What this skill uses up is part of its quality.
- **One agent does the whole job.** No sub agents and no second session, unless the owner asks. Then each owns its own files, only one asks the owner, and never do two edit the same file.
- **No checks after every change.** One check, one repair, at most two final runs.
- **Read and write little.** Small edits instead of whole files, no plans or progress in the chat, a report of 15 lines.
- **As deep as the request.** A few sentences get the core, done well, and the rest as proposals. A long list of functions gets all of them.
- `[waiting]` means another check is running: leave it waiting.
