---
name: super-designer-build
description: >-
  Build an interface from an idea with Super-Designer v0.1.1: ask the customer for style, colours and
  missing functions, show one screen, build the rest from reused parts, look at it on every kind of
  screen and fix until nothing is off. Use for /super-designer-build or "sd build".
---

# /super-designer-build `<idea>`

Read `../super-designer/SKILL.md` and follow "The way of working" from step 1 to 7. The references are in `../super-designer/references/`.

1. `sd new <dir>`. Read `asking.md`. Find out what the customer already said and what is missing.
2. **Ask, in one message**, and wait: style, colours, the functions you propose, the main buttons. Skip what they already said. Write the answers into `design.md`.
3. Tokens and basic parts first (`components.md`, `kit.md`), then the first screen, wide and on a phone. `sd look`, fix what is off, show it to the customer, wait for their yes.
4. Data and shared parts, then page after page down the list of functions, following `layout.md`.
5. `sd look`, open the pictures. `sd probe`. Fix as in `verify-and-fix.md`, until the list is empty.
6. One fresh session or subagent with `/super-designer-critique`. Fix its list, `sd look`, back to the same reviewer.
7. `sd final`.

## Output
At most 15 lines, in the customer's language: the address, what they can do there, which proposed functions were built or left out, on which screens and browsers it was tested, what was not (a real iPhone, the real app), what is still open.
