# Super-Designer v0.4.5 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard, PWA, iOS or Android task:
1. Load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`) and run `sd lesson list`. The skill sends you to its references when you reach each step; do not load them all up front.
2. **Study before code.** Write `design-brief.md`: what people come for (to want, wander, find, work), which version of the subject, 20 things found only in that world with sources, **what the page is made of** (photographs, a living scene, letterforms, data ...) and its budget, the promise, three directions in three materials, the choice. `sd fingerprint claim` says whether it is still free.
3. **Build the peak first**, desktop and phone, then the rest.
4. **Press everything.** `sd probe <url> --routes ...` until no FAIL is left. Fix causes, not single spots.
5. **Bug hunt before taste, once.** A new session or agent that built nothing walks the tasks, attacks the promises and compares facts that appear twice (`tasks.md`). Fix the whole list at once.
6. **Independent critics, once.** `sd shots <url> --out critique/round-1`, then `/super-designer-critique` in two new sessions or agents at the same time, with the images, `lineup.png`, `probe.md` and the user's one-sentence request and nothing else. Their `[BLOCK]` items are the list. Fix it in one go, photograph what you touched (`--out critique/round-1-check`), and let a fresh session check that list only (`check.md`). Nobody adds to it. No further critics, except one if the first screen itself had to be rebuilt. More rounds only when the user asks.
7. **At the end, once:** `sd final <dir> <url> --name <project> --routes ... --workplace /admin`. Never say "done" before it says "This may be called finished". Otherwise name what is missing.

**Go easy on the computer:** every check opens a browser. Check only what you touched, never start a second `sd` while one says `[waiting]`, two projects at a time, close what you opened.

Several agents or projects at once: `references/many-hands.md`. A clean report is not a sign of good design. Never remove an effect only to make a report green.
