---
name: super-designer-renew
description: >-
  Redesign an existing web, desktop or mobile interface with Super-Designer v0.4.3: keep the
  client's facts and identity, rethink the structure from the subject, loop with an independent
  critic, then verify. Use for /super-designer-renew or "sd renew".
---

# /super-designer-renew `<dir>`

A renew changes how the page is built up. If the structure stays the same and only defects go away, that is `/super-designer-fix`; call it that.

## Procedure
1. Read `../super-designer/SKILL.md`, `sd lesson list` and `../super-designer/references/subject-study.md`.
2. **Facts before screens.** From the content and data files only, list what must survive: name, mark, products, promises, rules, functions, languages. Do not open layout components or screenshots yet.
3. Write `design-brief.md` with three directions sketched from the subject and those facts.
4. Now look: `sd shots <current-url> --out critique/before` and `sd probe <current-url> --out critique/before-probe`. The table of answers is the list of functions nobody may lose. Note habits its users rely on and anything that is truly the client's. Adjust the directions; do not fall back to the old skeleton.
5. Build the chosen direction peak-first, reusing working logic, state and data code. Keep every function; list any that moved.
6. Probe, critique and rework exactly as in `/super-designer-build` steps 4 to 6.
7. Go through the gates in `../super-designer/references/verify-and-fix.md`. For the three tasks, use things people could already do before, so nothing got lost. Finish with `sd gate <dir>`.

## Output
Before and after images side by side, what changed in structure and why, what was kept, functions that moved, the critic's last verdict with what is still missing, tasks walked, and the output of `sd gate`.
