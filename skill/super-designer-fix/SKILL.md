---
name: super-designer-fix
description: >-
  Repair an existing interface with Super-Designer: things that spill, stand crooked or fall to a
  second line, long data, too many buttons, functions that do not finish, without changing the style.
  Use for /super-designer-fix or "sd fix".
---

# /super-designer-fix `<dir> [url]`

The style stays as it is. If the owner wants another look, that is `/super-designer-renew`.

1. Read `layout.md` and `verify-and-fix.md` in `../super-designer/references/`. No `design.md`? `sd new <dir>` writes the form; the stack stays. Fill in the style and the functions from what is there.
2. `sd check <dir> <url> --routes ...`, open the pictures, write what the owner reported and what you see into `critique/todo.md`, By hand. That is the whole list. One small thing on one page? Then skip this: fix it, look at that page, done.
3. Sort by cause. `grep` every place that uses it, fix it once in the shared part. The same HTML in several places becomes one part (`components.md`), as far as the fault reaches.
4. Look at the place again **and at every other page that uses the same part**: nothing else may move.
5. A missing function you noticed is a proposal at the end, not part of the repair.
6. Everything in one go, then `sd final`, twice at most. No sub agents, unless the owner asks for them. For each fault the owner had to point out: `sd lesson add`.

**Output:** a table of **Issue · Cause · Fix · Other places looked at**, what was tested on what, what was not, and proposals if there are any. At most 25 lines.
