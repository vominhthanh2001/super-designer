# Super-Designer v0.1.1 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard, PWA, iOS or Android task, load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`) and follow its "The way of working":

1. `sd new <dir>`: the ready parts and the form for `design.md`. An existing project keeps its stack.
2. **Do not choose for the customer.** Style, colours and functions are what they said. Not said? Ask, everything in one message, and wait. Missing functions are proposals; build only what they accept.
3. **One screen first**, wide and on a phone. Go on after the customer's yes.
4. **Build from parts.** Never the same HTML twice, nothing drawn by Windows or the browser, looks only from tokens.
5. **Rules of the page:** everything in line; nothing spills; long data ends in three dots and shows itself whole on hover or tap; small buttons, never on two lines; many functions go into one drop-down list, the main ones stay out.
6. `sd look <url> --routes ...` and open the pictures; `sd probe <url> --routes ...`. Fix causes, then look again, also at every other place that uses the same part. Repeat until the list is empty.
7. **One review** by a new session or agent that built nothing (`/super-designer-critique`), then `sd final <dir> <url> --routes ...`. Never say "done" before it says "This may be called finished"; otherwise name what is missing and what was not tested.

Keep the chat short: no plans, files or progress printed; a report of 15 lines. Every check opens a browser on someone's computer: never start a second `sd` while one says `[waiting]`.
