---
name: super-designer-build
description: >-
  Build an interface from an idea with Super-Designer v0.4.5: study the subject, sketch three
  structurally different directions, build one peak-first, loop with an independent critic, then
  verify real tasks and engineering. Use for /super-designer-build or "sd build".
---

# /super-designer-build `<idea>`

## Procedure
1. Read `../super-designer/SKILL.md`, `sd lesson list` and `../super-designer/references/subject-study.md`. Write `design-brief.md`: what people come for, version, people and their tasks, 20 things with sources, the lead material and its budget, promise, three directions in three materials, swap test, choice. Several agents or projects at once: `../super-designer/references/many-hands.md` first.
2. If the choice of version changes what the client gets (which decade, which audience), show the user the three directions in a few lines each and let them pick. Otherwise choose, say why, and go on. Claim it with `sd fingerprint claim`.
3. Read `../super-designer/references/craft-and-motion.md`. Get the material (pictures, models, drawings) and look at it full size. Build the peak first, desktop and phone, and look at it on screen before building anything around it. Run `sd fingerprint check` on the peak alone: "SAME KIND" now costs an hour, later it costs the project.
4. Finish the page. `sd probe <url> --routes ...` until no FAIL is left.
5. **Bug hunt, once** (gate 2 of `../super-designer/references/verify-and-fix.md`) by a fresh session that built nothing. Fix everything it lists in one go.
6. `sd shots <url> --out critique/round-1 --use "<steps that use the peak>"`. At most three pages get the full set: the one people will remember (first in `--routes`), the one where they choose or pay, the workplace. The others go on one sheet. Look at every image yourself, down to the last screen.
7. Two fresh sessions or subagents run `/super-designer-critique` at the same time. Give each the folder of images, `lineup.png`, `probe.md` and the one-sentence request the user made, nothing else. One writes `critique/round-1/verdict-a.md`, the other `verdict-b.md`.
8. Close the list. Take away first, then clear every `[BLOCK]` of both verdicts in one go, then weigh the ideas. What you do not follow goes into `critique/open.md`. Photograph what you touched: `sd shots ... --out critique/round-1-check`. One fresh session gets both verdicts and the new pictures, follows "Closing a list" in the critique skill and writes `critique/round-1/check.md`. Not closed: fix once more, `check-2.md`. Still not: ask the user. If the list had a blocker 1, 2 or 3, one more fresh critic looks at the rebuilt page (`critique/round-2`), its list is closed the same way, and that was the last one. `sd shots` refuses further rounds; `--go-on` is for when the user said so.
9. `sd final <dir> <url> --name <project> --routes "/,/admin" --workplace /admin`. It opens Safari's engine and an app window, measures speed, compares with other projects and ends with `sd gate`. What was clean is not repeated, so run it again after each fix. Until it says "This may be called finished", you are not finished.

## Output
The running URL, the direction in two sentences, what each round changed, the last two verdicts with their ideas, `critique/open.md` with anything that waits for the user, the output of `sd gate`, and what was not tested (a real iPhone, the real app).
