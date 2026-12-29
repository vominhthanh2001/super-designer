---
name: super-designer-review
description: >-
  Strictly read-only report on a frontend: is it clear to ordinary people, attractive and refined, does
  everything stay in line on every screen, does every function finish. Use for /super-designer-review or
  "sd review".
---

# /super-designer-review `<dir> [url]`

**Strictly read-only.** Never change a file of the project. No URL? Serve `dist/` or start the dev server, and stop it afterwards. Do not submit anything to a live service that is not a mock.

1. **See and use.** `sd look <url> --routes ... --out critique/look`, then parts 1 and 2 of `../super-designer-critique/SKILL.md` (your findings go into the report, not into a file of the project), before reading any source. Make the list of functions yourself from what the product offers.
2. **Press.** `sd probe <url> --routes ... --homes chrome,safari,app` (local addresses only) and read the FAIL and look lines.
3. **Source.** `sd audit <dir>`, then what pictures cannot show: the same HTML written several times, colours and distances typed in instead of tokens, missing states.
4. **Speed.** `sd verify <dir> <url> --routes ...`.

## Report
1. **Verdict** in three sentences: clear, attractive, refined? What is the biggest thing in the way?
2. **On which screens** it holds and where it breaks, with the width.
3. **Functions:** which do not finish, which facts disagree, which are missing (as proposals).
4. **Engineering:** MUST / SHOULD / NICE, each with `file:line` or a measurement, as **Lỗi (Issue) · Nguyên nhân (Cause) · Cách sửa (Fix)**.
5. **First three things to do**, and what was not checked.
