---
name: super-designer-review
description: >-
  Strictly read-only review of a frontend: first what the design communicates and where it is
  generic, then real tasks end to end, then source and live engineering checks on Chrome and
  Edge. Reports issue, root cause, fix and expected result. Use for /super-designer-review or
  "sd review".
---

# /super-designer-review `<dir> [url]`

**Strictly read-only.** Never modify a project source file.

## Procedure
1. Read `../super-designer/SKILL.md` and `../super-designer/references/verify-and-fix.md`. If no URL is given, serve `dist/` or start the dev server, and stop it afterwards.
2. **Design.** `sd shots <url> --out critique/review --routes "/,/admin"`, then follow `../super-designer-critique/SKILL.md` on the images **before** reading any source.
3. **Sameness.** `sd fingerprint check <url>`.
4. **Tasks.** Walk 3 real tasks with clicks and typing, plus one wrong turn each. A screenshot after every action, without scrolling. Do not submit anything to a live service that is not a mock.
5. **Source.** Read entry layout, CSS, shell, data and formatters, components. Look for what images cannot show: overlays clipped by `overflow: hidden`, `Escape` leaking to parents, missing states, `min-width: 0`, formats that differ between files, test controls shipped to users, promises that differ between texts.
6. **Engineering.** `sd audit <dir>` and `sd verify <dir> <url> --routes "..."`.

## Report
1. **Verdict** in three sentences: what the page communicates, what is remembered, the biggest thing missing.
2. **Design findings:** where the idea stops, what is generic, the ranked missing list.
3. **Task findings:** step, what was seen, what should have been seen.
4. **Engineering findings:** grouped MUST / SHOULD / NICE, each with `file:line` or a measurement, and **Lỗi (Issue) · Nguyên nhân (Root cause) · Cách sửa (Fix) · Kết quả (Expected result)**.
5. **First three things to do**, and what was not checked.

Keep design and engineering separate. A page with no engineering faults is not thereby well designed, and the report must not suggest it.
