---
name: super-designer-build
description: >-
  Build an interface from an idea with Super-Designer v0.4.3: study the subject, sketch three
  structurally different directions, build one peak-first, loop with an independent critic, then
  verify real tasks and engineering. Use for /super-designer-build or "sd build".
---

# /super-designer-build `<idea>`

## Procedure
1. Read `../super-designer/SKILL.md`, `sd lesson list` and `../super-designer/references/subject-study.md`. Write `design-brief.md`: version, people and their tasks, 20 things with sources, promise, three directions, swap test, choice. Several agents or projects at once: `../super-designer/references/many-hands.md` first.
2. If the choice of version changes what the client gets (which decade, which audience), show the user the three directions in a few lines each and let them pick. Otherwise choose, say why, and go on. Claim the look with `sd fingerprint claim`.
3. Read `../super-designer/references/craft-and-motion.md`. Build the peak first, desktop and phone, and look at it on screen before building anything around it.
4. Finish the page. `sd probe <url> --routes ...` until no FAIL is left, then `sd shots <url> --out critique/round-1 --use "<steps that use the peak>" --use "<the ordinary path>"`, and look at every image yourself.
5. Run `/super-designer-critique` in a fresh session or subagent. Give it the folder of images, `probe.md` and the one-sentence request the user made. Nothing else.
6. Rework the top 3 missing things and every broken promise. Probe and shots again, new fresh critic. Repeat until two in a row pass, or 5 rounds.
7. Read `../super-designer/references/verify-and-fix.md` and go through its gates.
8. `sd gate <dir>`. Until it says "This may be called finished", you are not finished.

## Output
The running URL, the direction in two sentences, what each round changed, the critic's last verdict including what is still missing, the output of `sd gate`, and what was not tested.
