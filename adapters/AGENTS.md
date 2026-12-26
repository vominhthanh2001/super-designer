# Super-Designer v0.4.2 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard, PWA, iOS or Android task:
1. Load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`). It sends you to its three references when you reach each step; do not load them all up front.
2. **Study before code.** Write `design-brief.md`: which version of the subject, 20 things found only in that world with sources, the promise, three directions with different structures, the swap test, the choice.
3. **Build the peak first**, then the rest.
4. **Independent critic.** `sd shots <url> --out critique/round-1`, then `/super-designer-critique` in a new session, with the images and the user's one-sentence request and nothing else. Rework the top 3 missing things. Round 1 never passes; stop after two fresh passes in a row or 5 rounds.
5. **Engineering last.** Walk 3 real tasks, then `sd fingerprint check <url>`, `npm run build`, `sd audit <dir>`, `sd verify <dir> <url>`.

A clean audit is not a sign of good design. Never remove an effect only to make a report green.
