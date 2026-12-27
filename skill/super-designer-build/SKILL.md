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
6. `sd shots <url> --out critique/round-1 --use "<steps that use the peak>"`, the page people will remember first in `--routes`. Look at every image yourself, down to the last screen.
7. Run `/super-designer-critique` in a fresh session or subagent. Give it the folder of images, `lineup.png`, `probe.md` and the one-sentence request the user made, nothing else. It writes `verdict-a.md`. Only if it passes, a second fresh critic writes `verdict-b.md` from the same images. Both pass: step 9.
8. Take away first, then clear every `[BLOCK]`, then weigh the ideas, each in exchange for something that leaves. Write what you do not follow into `critique/open.md`. Only blockers 4 and 5: the bug hunter checks them and adds `Cleared after round N: ...` to `tasks.md`; no new critic. Otherwise probe what you touched, shots, a new critic. 10 rounds at most.
9. `sd final <dir> <url> --name <project> --routes "/,/admin" --workplace /admin`. It opens Safari's engine and an app window, measures speed, compares with other projects and ends with `sd gate`. What was clean is not repeated, so run it again after each fix. Until it says "This may be called finished", you are not finished.

## Output
The running URL, the direction in two sentences, what each round changed, the last two verdicts with their ideas, `critique/open.md` with anything that waits for the user, the output of `sd gate`, and what was not tested (a real iPhone, the real app).
