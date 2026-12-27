---
name: super-designer
description: >-
  Designs and builds interfaces that belong to their subject. Asks what people come for, chooses
  what the page is made of before how it is laid out, builds one direction, then loops with an
  independent critic who only sees the screen, presses everything on the page, and proves it
  before saying done. For web, desktop and mobile UI in Claude Code, OpenAI Codex and Google
  Gemini / Antigravity.
---

# Super-Designer v0.4.5

A page can have zero defects and still be forgettable. Work in this order: make people want it, make it belong to its subject, then make it correct. No step below hands you a colour, a font, a grid or a motion style. If you catch yourself reaching for one you used last time, that is the signal to go back to the subject.

## Read when you get there
- `sd lesson list` first: questions this computer learned from earlier projects.
- [references/subject-study.md](./references/subject-study.md) before any code.
- [references/craft-and-motion.md](./references/craft-and-motion.md) while building.
- [references/verify-and-fix.md](./references/verify-and-fix.md) before the first critic, and at the end.
- [references/many-hands.md](./references/many-hands.md) when several agents or several projects run at once.

## The loop
1. **Study.** Write `design-brief.md` following `subject-study.md`: what people come for, which version of the subject, 20 things found only in that world with where you saw them, the one promise.
2. **Material.** Decide what the page is made of (photographs, a living scene, letterforms, a drawing, data ...) and write its budget: how much of the first screen it covers, how many words are left, what is not there at all. Then sketch 3 directions with three different materials, drop any that survives the swap test, choose one. `sd fingerprint claim` tells you whether it is still free.
3. **Get the material** and look at it full size. Then **build**, peak first: the one part people will remember gets built before the header, the footer and the cards. Build it for the phone at the same time, in its own form.
4. **Press everything.** `sd probe <url> --routes ...` before anyone judges. Fix the cause of each FAIL, then every place like it.
5. **Hunt bugs, once.** A fresh session that built nothing walks every task, attacks every promise and compares every fact that appears twice, and writes `tasks.md` (gate 2 of `verify-and-fix.md`). Fix the whole list in one go. Critics come after this, or they will spend their rounds on it.
6. **Critique, once.** `sd shots`, then two fresh `/super-designer-critique` at the same time on the same pictures: images, motion strips, the colourless line-up and `probe.md`, never the brief, the code or your reasoning. Their `[BLOCK]` items together are **the list**. It is closed for additions from here on.
7. **Close the list.** Fix all of it in one go. First take away what the critics want gone, then add; **what comes in pushes something out**. Weigh the ideas; what you do not follow goes into `critique/open.md`. Then photograph only what you touched (`--out critique/round-1-check`), and one fresh session goes through that list and nothing else: gone, or still there. Still there after a second check: stop and ask the user. **No new critics**, with one exception: if the list stopped the first screen itself (blocker 1, 2 or 3), one fresh critic sees the new one as round 2, and that list is closed the same way. A fresh critic always finds something; asking again and again is how a page takes two hours and gets no better. More rounds only if the user asks, 10 at most.
8. **Prove, once.** `sd final <dir> <url> --name <project> --routes ... --workplace /admin` runs everything that is still open, in the cheapest order, and ends with `sd gate`. It has to say "This may be called finished". If you cannot get there, tell the user exactly which lines are missing.
9. **Remember.** `sd fingerprint save`. If someone finds a fault that got past all of this, fix it, then save the kind of mistake as a question: `sd lesson add`.

Keep a short `design-log.md`: per round, what the critic said, what you took away, what you added, what you chose not to change and why.

## Go easy on the computer
Someone is working on it, and every check opens a browser.
- Reading the code and one look at the page answer most questions. A check is for what they cannot answer.
- During rounds: `sd probe` and `sd shots`, only for the routes you touched. Safari, the app window, `sd verify` and the comparison with other projects belong to `sd final`, once.
- `sd` runs one check at a time on the whole computer and says `[waiting]` if another project is at it. Leave it waiting, with a long timeout; never start a second one. It says `[skipped]` when nothing changed since a clean run.
- Two projects at a time, not five. Building is quick; the checks queue up anyway.
- Your own scripts: one browser, closed at the end, and look at a screenshot instead of keeping it. Stop the servers you started.

## Judging taste
Ask these of the screen, not of the plan:
- **Want.** Would the person it is for want this, go there, stay a minute longer? Say so before looking for faults.
- **Peak.** What will someone remember tomorrow? One thing should be clearly larger, stranger or more alive than everything else. If all parts carry the same weight, there is no peak.
- **Belonging.** Which decisions here would be wrong on any other site? The right picture counts; a stock picture of the general idea does not.
- **Kind.** Take the colour away and stand it next to your last projects, then next to what everybody's generated pages look like. Is it another kind of page, or the same one in a new coat?
- **To the end.** Scroll down and go two pages deeper. Is it still made of the same thing? Wherever someone chooses, do they see what they are choosing?
- **Room.** What could leave without anyone missing it? Every fact on the first screen has to be worth more than the empty space it takes.
- **Motion.** What does the movement say that a still picture cannot? If the answer is "it responds", it is feedback, which is needed but is not expression. The thing the page is about should behave like itself.
- **Proof.** Does the screen show the promise being kept, or only claim it in words? Does anything the page does break it?
- **The hundredth visit.** How often will the same person see this screen? What delights once can tire on the hundredth time. Let that decide how much moves, not the category of site.

## The floor
These protect the person using the page. They are never a reason to make it plainer or to explain it in small print.
- Text contrast at least 4.5:1 (3:1 for large text), also over pictures. On a phone, anything that can be pressed answers to a 44×44px thumb and inputs are at least 16px. Text is measured as it appears on screen, also inside drawings and scaled parts. No hidden columns or clipped controls.
- Every action shows its result inside the current view.
- The page never chooses, adds or charges anything the person did not ask for.
- Loading, empty, error and offline states say what happened in the product's own voice. Destructive actions can be undone.
- It works where people really open it: Chrome, Safari on an iPhone, and inside an app that shows web pages (no back button, no second window, no browser question box).
- `prefers-reduced-motion` gets a finished, still version, not a broken one.
- No test panels, mock labels or developer language on screen. No two parts of the page make different promises.
- Numbers, dates and currency use one explicit locale and one format. Whatever measures (a ruler, a chart, a meter) puts each label where its value is.
