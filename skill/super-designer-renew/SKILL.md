---
name: super-designer-renew
description: >-
  Redesign an existing web, desktop or mobile interface with Super-Designer v0.4.5: keep what the
  client gave and what the product can do, put the old look away, make the page out of another
  material, loop with an independent critic, then verify. Use for /super-designer-renew or
  "sd renew".
---

# /super-designer-renew `<dir>`

A renew makes another page out of the same product. If the structure stays and only defects go away, that is `/super-designer-fix`; call it that. New colours and fonts on the old structure are neither.

## Procedure
1. Read `../super-designer/SKILL.md`, `sd lesson list` and `../super-designer/references/subject-study.md`. Several projects at once: also `../super-designer/references/many-hands.md`, "Renewing several at once".
2. **Put the old look away.** For each area: `sd fingerprint save <current-url> --name "<project> before"` (admin areas and tools with `--workplace`). Then `sd archive <dir>`. From now on the old page is one of the pages the new one has to differ from, and its old brief and verdicts no longer count.
3. **Fixed or free.** From the content and data files only, never from layout components or screenshots, make two lists:
   - *Fixed:* what the user or the client gave (name, mark, products, prices, promises, languages) and what the product can do (every function, its data and rules).
   - *Free:* whatever an earlier build made up: slogans, codes, receipts, stamps, status words, section names, sample customers, small print. Free things leave unless the new direction asks for them.
4. Write a new `design-brief.md` from the subject and the fixed list. The old page's material is taken; choose another. Do not repair the old idea.
5. Now look: `sd shots <current-url> --out critique/before` and `sd probe <current-url> --routes ... --out critique/before-probe`. Use them for one thing: a list of every function and where it will live. Every function stays reachable. **Reachable is not the same as on the first screen:** put there what most people came for, the rest one step away.
6. **Start from an empty stylesheet.** Keep data, state and logic. Delete the old CSS and the old layout components instead of editing them; an edited layout keeps its skeleton. Fonts and colours go too, unless they are the client's mark.
7. Build the peak first and run `sd fingerprint check` on it alone. If it names "<project> before" or says USUAL PAGE, go back to step 4: the first is a repaint, the second belongs to nobody.
8. Finish, probe, hunt bugs, critique and rework exactly as in `/super-designer-build` steps 4 to 8. For the three tasks, the bug hunter uses things people could already do before, so nothing got lost.
9. Finish with `sd final`, as in step 9 there.

## Output
Before and after side by side, what the page is made of now and why, what was free and left, functions that moved, the last two verdicts with their ideas, `critique/open.md` with anything that waits for the user, tasks walked, and the output of `sd gate`.
