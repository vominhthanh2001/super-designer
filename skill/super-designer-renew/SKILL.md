---
name: super-designer-renew
description: >-
  Redesign an existing web, desktop or mobile interface with Super-Designer v0.5.0: keep what the
  client gave and what the product can do, put the old look away, make the page out of another
  material in one pass. Use for /super-designer-renew or "sd renew".
---

# /super-designer-renew `<dir>`

A renew makes another page out of the same product. If the structure stays and only defects go away, that is `/super-designer-fix`. New colours on the old structure are neither.

1. Read `../super-designer/SKILL.md`. Several projects at once: `../super-designer/references/many-hands.md`.
2. **Put the old look away.** For each area `sd fingerprint save <current-url> --name "<project> before"` (workplaces with `--workplace`). `sd look <current-url> --routes ... --out before/look`. Then `sd archive <dir>` and `sd new <dir>`: a project with its own stack keeps it and only gets the kit and the form.
3. **Fixed or free.** From content and data, never from layout: *fixed* is what the client gave (name, mark, products, prices, promises) and every function with its rules; *free* is whatever an earlier build made up (slogans, codes, stamps, status words, sample customers). Free things leave unless the new direction asks for them.
4. Write `design.md` from the subject. The old material is taken. Every old function goes into **Functions**: reachable, not necessarily on the first screen.
5. **Start from an empty stylesheet.** Keep data, state and logic; delete the old CSS and layout components instead of editing them. An edited layout keeps its skeleton.
6. The peak first, and `sd fingerprint check` on it alone. If it names "<project> before" or says USUAL PAGE, go back to step 4 now.
7. Go on with `/super-designer-build` from its step 3.

**Output:** as in build, plus before and after side by side, and which functions moved.
