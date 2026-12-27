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
4. Finish the page. `sd probe <url> --routes ... --homes chrome` until no FAIL is left.
5. **Bug hunt** (gate 2 of `../super-designer/references/verify-and-fix.md`) by a fresh session that built nothing, then `sd verify`. Fix everything it lists in one go.
6. `sd shots <url> --out critique/round-1 --use "<steps that use the peak>" --use "<the ordinary path>"`, and look at every image yourself, down to the last screen.
7. Run `/super-designer-critique` in **two** fresh sessions or subagents at the same time. Give each the folder of images, `lineup.png`, `probe.md` and the one-sentence request the user made, and tell one to write `verdict-a.md`, the other `verdict-b.md`. Nothing else.
8. Take away first, then clear every `[BLOCK]`, then weigh the ideas, each in exchange for something that leaves. Write what you do not follow into `critique/open.md`. Probe, bug hunter on what changed, shots, two new critics. A round passes when both pass; 2 rounds at least, 10 at most.
9. Full `sd probe` (Safari's engine and an app window too) and the other gates in `verify-and-fix.md`. Best before the round you expect to be the last: code that changes afterwards has to be compared again.
10. `sd gate <dir>`. Until it says "This may be called finished", you are not finished.

## Output
The running URL, the direction in two sentences, what each round changed, the last two verdicts with their ideas, `critique/open.md` with anything that waits for the user, the output of `sd gate`, and what was not tested (a real iPhone, the real app).
