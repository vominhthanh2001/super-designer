# Super-Designer v0.4.3 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard, PWA, iOS or Android task:
1. Load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`) and run `sd lesson list`. The skill sends you to its references when you reach each step; do not load them all up front.
2. **Study before code.** Write `design-brief.md`: which version of the subject, the people and their tasks, 20 things found only in that world with sources, the promise, three directions with different structures, the swap test, the choice. `sd fingerprint claim` says whether the look is still free.
3. **Build the peak first**, desktop and phone, then the rest.
4. **Press everything.** `sd probe <url> --routes ...` until no FAIL is left. Fix causes, not single spots.
5. **Independent critic.** `sd shots <url> --out critique/round-1`, then `/super-designer-critique` in a new session or agent, with the images, `probe.md` and the user's one-sentence request and nothing else. Rework the top 3 missing things and every broken promise. Round 1 never passes; stop after two fresh passes in a row or 5 rounds.
6. **Then** tasks and promises (`tasks.md`), `sd fingerprint check <url> --name <project>`, `npm run build`, `sd verify <dir> <url>`.
7. **Never say "done" before `sd gate <dir>` says "This may be called finished".** Otherwise name what is missing.

Several agents or projects at once: `references/many-hands.md`. A clean report is not a sign of good design. Never remove an effect only to make a report green.
