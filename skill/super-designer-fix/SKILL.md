---
name: super-designer-fix
description: >-
  Repair an existing interface with Super-Designer v0.4.5: broken tasks, engineering defects,
  leaked test controls and contradictions, without changing the design direction. Use for
  /super-designer-fix or "sd fix".
---

# /super-designer-fix `<dir> [url]`

Fix repairs what is there. If the review says the design itself is generic, tell the user that `/super-designer-renew` is the right command; do not disguise it as a fix.

## Procedure
1. Read `../super-designer/references/verify-and-fix.md`, sections 3 to 6 of `../super-designer/references/craft-and-motion.md`, and `sd lesson list`.
2. `sd probe <url> --routes ...` and read the whole `probe.md`, answers included. Then put every promise on the page next to what the page does, and note where it chose, added or hid something by itself.
3. Let a fresh session that built nothing do the bug hunt (gate 2 of `verify-and-fix.md`) and write `tasks.md`. If there is no `design-brief.md`, write a short one from what is there: version, people, things, promise.
4. `sd audit <dir>`: it only reads files and costs nothing.
5. Sort by cause, not by symptom. One cause, one fix in the shared part, then search for every place built the same way. Before removing an effect to satisfy a check, try another way to build it.
6. Rebuild, probe the routes you touched, and compare one new screenshot of each with the old one so nothing else moved. The bug hunter checks only what was on the list. Two fresh `/super-designer-critique` look at the result once, at the same time; then their list is closed as in `/super-designer-build` step 8, without new critics.
7. `sd final <dir> <url> --name <project> --routes ... --workplace /admin`, once, and report what it says. For each fault the user had to point out: `sd lesson add`.

## Output
A table of **Issue · Root cause · Fix · Other places with the same cause · Checked how**, tasks before and after, the output of `sd gate`, and what was not tested. If the check found a sibling, the same kind of page or a template, say that `/super-designer-renew` is the command that solves it.
