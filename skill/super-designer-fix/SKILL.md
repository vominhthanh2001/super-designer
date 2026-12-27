---
name: super-designer-fix
description: >-
  Repair an existing interface with Super-Designer v0.1.0: functions that do not finish, engineering
  defects, contradictions, without changing the design direction. Use for /super-designer-fix or
  "sd fix".
---

# /super-designer-fix `<dir> [url]`

If the design itself is generic, `/super-designer-renew` is the right command; say so instead of disguising it as a fix.

1. Read `../super-designer/references/verify-and-fix.md` and "Write less" in `../super-designer/SKILL.md`. No `design.md`? `sd new <dir>` writes the form (an existing project keeps its stack); fill it in from what is there, above all **Functions**.
2. `sd audit <dir>` (reads files only), then `sd probe <url> --routes ...`. Together with what the user reported, that is the list. Put every promise on the page next to what the page does.
3. Sort by cause, not by symptom. `grep` every place that uses it, fix it once in the shared part, prefer taking code away. A hand-made list box, dialog or date picker that causes trouble is replaced by what the browser or the kit has.
4. `sd probe` the pages you touched, `sd look`, and compare with before: nothing else moved.
5. One review by a fresh session (`/super-designer-critique`), its list fixed in one go, one check. Then `sd final`, once.
6. For each fault the user had to point out: `sd lesson add`.

**Output:** a table of **Issue · Cause · Fix · Other places with the same cause**, the last lines of `sd gate`, what was not tested. At most 25 lines.
