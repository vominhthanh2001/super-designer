# Super-Designer v0.1.0 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard, PWA, iOS or Android task, load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`) and follow its "One pass":

1. `sd new <dir>`: the kit, empty pages, the form for `design.md`. An existing project keeps its stack.
2. **Decide once.** Fill in `design.md`: what people come for, what the page is made of, what they will remember, what moves, and **every function** of every kind of person. No code before that.
3. **The peak first**, desktop and phone. `sd look <url>`, open the first sheet, change it now if it falls short.
4. **Everything else in one go**, down the list of functions. Kit first, then the browser, then what the project has; your own code is for the peak and for what this trade does differently. Every file once, whole.
5. `sd probe <url> --routes ...`: fix causes, not single spots.
6. **One review** by a new session or agent that built nothing (`/super-designer-critique`). Its list is closed: fix all of it, `sd look`, the same reviewer marks each item gone or still there. Two checks at most, then ask the user. No further reviewers unless the user wants them.
7. `sd final <dir> <url> --name <project> --routes ... --workplace /admin/`. Never say "done" before it says "This may be called finished"; otherwise name what is missing.

Keep the chat short: no plans, files or progress printed; a report of 15 lines. Every check opens a browser on someone's computer: never start a second `sd` while one says `[waiting]`. Never remove the living part only to make a report green.
