---
name: super-designer-fix
description: >-
  Repair an existing interface with Super-Designer v0.4.2: broken tasks, engineering defects,
  leaked test controls and contradictions, without changing the design direction. Use for
  /super-designer-fix or "sd fix".
---

# /super-designer-fix `<dir> [url]`

Fix repairs what is there. If the review says the design itself is generic, tell the user that `/super-designer-renew` is the right command; do not disguise it as a fix.

## Procedure
1. Read `../super-designer/references/verify-and-fix.md` and sections 3 to 6 of `../super-designer/references/craft-and-motion.md`.
2. Walk 3 real tasks first and write down every step where nothing visible happened, where the page forgot something, or where words were wrong. These come before any number.
3. `sd audit <dir>` and `sd verify <dir> <url>`.
4. Fix at the root, shared components first. Before removing an effect to satisfy a check, try another way to build it.
5. Rebuild, walk the same tasks again, rerun the checks, and compare new screenshots with the old ones so nothing else moved.

## Output
A table of **Issue · Root cause · Fix · Checked how**, tasks before and after, remaining findings, and what was not tested.
