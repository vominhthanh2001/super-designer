---
name: super-designer-build
description: >-
  Build an interface from an idea with Super-Designer v0.4.2: study the subject, sketch three
  structurally different directions, build one peak-first, loop with an independent critic, then
  verify real tasks and engineering. Use for /super-designer-build or "sd build".
---

# /super-designer-build `<idea>`

## Procedure
1. Read `../super-designer/SKILL.md` and `../super-designer/references/subject-study.md`. Write `design-brief.md`: version, 20 things with sources, promise, three directions, swap test, choice.
2. If the choice of version changes what the client gets (which decade, which audience), show the user the three directions in a few lines each and let them pick. Otherwise choose, say why, and go on.
3. Read `../super-designer/references/craft-and-motion.md`. Build the peak first and look at it on screen before building anything around it.
4. Finish the page, then `sd shots <url> --out critique/round-1 --use "<steps that use the peak>"` and look at every image yourself. Fix what is plainly broken.
5. Run `/super-designer-critique` in a fresh session or subagent. Give it the folder of images and the one-sentence request the user made. Nothing else.
6. Rework the top 3 missing things. New shots, new fresh critic. Repeat until two in a row pass, or 5 rounds.
7. Read `../super-designer/references/verify-and-fix.md` and go through its gates.

## Output
The running URL, the direction in two sentences, what each round changed, the critic's last verdict including what is still missing, the three tasks walked, and the engineering result with what was not tested.
