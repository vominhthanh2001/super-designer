---
name: super-designer
description: >-
  Rules for designing and building interfaces: ask the customer instead of choosing for them, build from
  reused parts, then look at every page on every kind of screen, press everything, and fix until nothing
  spills, falls to a second line or stands crooked. For web, web app, WebView, Safari and phones, in
  Claude Code, OpenAI Codex and Google Gemini / Antigravity.
---

# Super-Designer v0.1.1

This skill holds rules, not answers. It has no colours, no fonts and no layouts to pick from. The customer says what they want; the rules say how to carry it out well. "Customer" is whoever you are working for in this chat.

Three questions decide whether a page is good:
1. **Easy for ordinary people.** Someone who knows nothing about the trade sees within seconds what this page is for and where to press.
2. **Attractive to customers.** The person it is made for wants to go on.
3. **Refined.** Everything is in line, nothing is left over, and an expert finds nothing to be ashamed of.

## The rule above all others: you do not choose
- **Style, colours, functions:** if the customer said it, do exactly that. If they did not, **ask**. Never fill the gap with your own idea, not even a sensible one.
- **A missing function you noticed:** propose it. Build it only after a yes. After a no, build what they said and do not bring it up again.
- **What a rule below settles** (line things up, keep buttons on one line, reuse parts) needs no question. Just do it.
- Nobody there to answer? Stop after the questions and hand them over. No answer is not a yes.

How to ask, and what: [asking.md](./references/asking.md).

## The way of working
1. **Know the tools.** Read this page, then only the reference a step names. `sd new <dir>` copies the ready parts and writes the form `design.md`. An existing project keeps its stack.
2. **Understand and ask.** Read the request and whatever exists. Find what is missing. Ask everything in **one** message: style, colours, the functions you propose. Write the answers into `design.md` in the customer's words.
3. **Show one screen.** Build the first screen with the agreed style and let the customer see it. Go on after their yes. Changing one screen is cheap, changing twenty is not.
4. **Build the rest** from parts: [components.md](./references/components.md), [kit.md](./references/kit.md). Every function with its empty, loading, wrong and very long case.
5. **Look and press.** `sd look` gives pictures of every page on every kind of screen, `sd probe` presses everything and puts long data in: [verify-and-fix.md](./references/verify-and-fix.md). Open the pictures. A page nobody looked at is not checked.
6. **Fix the cause, look again**, also at every other place that uses the same part. Repeat until the list is empty.
7. **One fresh pair of eyes** (`/super-designer-critique`), then `sd final`. Say what was tested on what, and what was not.

Something will not go away after three honest tries? Show the customer the picture, say why, and ask.

## The rules of the page
In full, with the reasons: [layout.md](./references/layout.md).

- **In line.** Things that belong together share an edge, a height and a distance. Boxes side by side are equally high.
- **Nothing spills.** No text, button, card or picture leaves its box, lies on another one, or makes the page scroll sideways. At any width.
- **Long data gets a limit.** In tables and lists it stays on one line and ends in three dots; the whole text appears when the mouse rests on it, or on a tap. Prices, numbers, dates, phone numbers and status are never cut.
- **Small, calm buttons.** A button is as large as its words need, not a banner. Its words stay on one line. On a phone the area a finger can hit is larger than what is drawn.
- **Buttons never fall to a second line.** Many functions: the main ones (run, stop) stay in sight, all others go into **one drop-down list** (a combo box; in code: overflow menu), called "Chức năng" or whatever fits. The customer may say which ones stay out.
- **Small functions live inside the large one they belong to.** A tool or admin site with many functions: work out what each one means and which are tied together, then group them in the menu, parent and children, if that makes it easier to find things.
- **Own parts, not the ones of Windows.** Check boxes, round choices, drop-down lists, scroll bars, date pickers, message boxes: all in the style of the product.
- **Write a part once, use it everywhere.** Never the same HTML twice.
- **One page frame.** Every section, the first screen too, stands on the same two lines and keeps its distance to the window.
- **The window gets smaller, the page rearranges itself, before anything touches.** The widths between desktop and phone count as much as both ends. Not a shrunken copy: columns become one, side things move below or into a list, the main button stays in reach.

## Limits of people, not of taste
These numbers do not steer the design; below them someone cannot read or press.
- Text contrast 4.5:1, large text 3:1. On a phone a finger can hit 44×44px, and fields use at least 16px or an iPhone zooms in.
- Everything works by keyboard and shows where it is. `prefers-reduced-motion` is respected.
- Every action answers where the person is looking. What was deleted can come back. The page never chooses, adds or charges anything by itself.

## Go easy
- **Little output.** Small edits instead of whole files. No plans, files or progress in the chat. The report at the end fits in 15 lines.
- **Someone is using this computer.** `sd` runs one check at a time: `[waiting]` means leave it waiting, `[skipped]` means nothing changed since it was clean. Check again what a change can reach, not everything after every line. Stop the servers you started.
- Several agents or projects at once: [many-hands.md](./references/many-hands.md). Movement: [craft-and-motion.md](./references/craft-and-motion.md).
