# Super-Designer v0.2.0 adapter for OpenAI Codex & universal agents (`AGENTS.md`)

For every UI, frontend, dashboard or web app task, load `super-designer` (`~/.codex/skills/super-designer/SKILL.md` or `~/.agents/skills/super-designer/SKILL.md`) and follow its "The way of working":

1. `sd new <dir>`: the ready parts and the form for `design.md`. An existing project keeps its stack.
2. **What the owner said is done exactly so.** The tone follows from what they want to achieve. Ask only what is unclear, in one message, before any work; never again after that. No answer: take your own recommendation and write it down. Missing functions are proposals, built only after a yes.
3. First screen with depth and pictures, then **every page to the end**, from parts, without checking in between.
4. **Rules of the page:** everything in line; nothing spills; a full screen gets filled; long data ends in three dots and shows itself whole on hover or tap; small buttons, never on two lines; many functions go into one drop-down list; nothing drawn by Windows.
5. `sd check <dir> <url> --routes ...` once, then its pictures and every function by hand. All faults go into `critique/todo.md`.
6. Fix the whole list in one go, then `sd final`, twice at most. What is left goes into the report, with what was not tested.

One agent does all of it; no sub agents unless the owner asks. Keep the chat short, the report within 15 lines.
