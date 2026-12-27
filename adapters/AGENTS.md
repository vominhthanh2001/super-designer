# Super-Designer v0.4.4 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard, PWA, iOS or Android task:
1. Load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`) and run `sd lesson list`. The skill sends you to its references when you reach each step; do not load them all up front.
2. **Study before code.** Write `design-brief.md`: what people come for (to want, wander, find, work), which version of the subject, 20 things found only in that world with sources, **what the page is made of** (photographs, a living scene, letterforms, data ...) and its budget, the promise, three directions in three materials, the choice. `sd fingerprint claim` says whether it is still free.
3. **Build the peak first**, desktop and phone, then the rest.
4. **Press everything.** `sd probe <url> --routes ...` until no FAIL is left. Fix causes, not single spots.
5. **Independent critic.** `sd shots <url> --out critique/round-1`, then `/super-designer-critique` in a new session or agent, with the images, `lineup.png`, `probe.md` and the user's one-sentence request and nothing else. Take away first, then add; what comes in pushes something out. Round 1 never passes; stop after two fresh passes in a row, 10 rounds at most.
6. **Then** tasks and promises (`tasks.md`), `sd fingerprint check <url> --name <project>`, `npm run build`, `sd verify <dir> <url>`.
7. **Never say "done" before `sd gate <dir>` says "This may be called finished".** Otherwise name what is missing.

Several agents or projects at once: `references/many-hands.md`. A clean report is not a sign of good design. Never remove an effect only to make a report green.
