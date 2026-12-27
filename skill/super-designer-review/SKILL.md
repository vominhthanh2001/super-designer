---
name: super-designer-review
description: >-
  Strictly read-only report on a frontend: what the design communicates and where it is generic,
  every function tried to its end, then source and live engineering checks. Use for
  /super-designer-review or "sd review".
---

# /super-designer-review `<dir> [url]`

**Strictly read-only.** Never change a file of the project. No URL? Serve `dist/` or start the dev server, and stop it afterwards. Do not submit anything to a live service that is not a mock.

1. **See and use.** `sd look <url> --routes ... --out critique/look`, `sd fingerprint check <url>` (workplaces with `--workplace`), then parts 1 and 2 of `../super-designer-critique/SKILL.md`, before reading any source. Make the list of functions yourself from what the product offers.
2. **Press.** `sd probe <url> --routes ...` (local addresses only) and read the FAIL and look lines.
3. **Source.** `sd audit <dir>`, then what pictures cannot show: overlays cut off by `overflow: hidden`, missing states, formats and promises that differ between files, code that the browser or the kit already has.
4. **Speed.** `sd verify <dir> <url> --routes ...`.

## Report
1. **Verdict** in three sentences: what people come for and whether they get it, what is remembered, the biggest thing in the way.
2. **Design:** what it is made of, where the idea stops, what is generic, what should leave.
3. **Functions:** which do not finish, and which facts disagree.
4. **Engineering:** MUST / SHOULD / NICE, each with `file:line` or a measurement, as **Lỗi (Issue) · Nguyên nhân (Cause) · Cách sửa (Fix)**.
5. **First three things to do**, and what was not checked.

A page with no engineering faults is not thereby well designed, and the report must not suggest it.
