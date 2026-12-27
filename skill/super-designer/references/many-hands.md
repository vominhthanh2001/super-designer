# Many hands at once

Parallel work is fast only when nobody waits and nobody overwrites. Speed never removes a step of the loop; it runs steps side by side.

## Several projects at once
1. **Briefs first, side by side.** Write every `design-brief.md` before anyone builds. Put them next to each other: **no two projects may have the same lead material**, and no two may share a version of the world, a first-screen structure or a way through. Send one back until that is true.
2. **Claim it.** Each project runs `sd fingerprint claim --name ... --lead "..." --type ... --ground ... --accent ...` before its first line of CSS. "Not claimed" means choose again from the subject.
3. **Peaks side by side.** When every project has its peak on screen and nothing else, run `sd fingerprint check <url1> <url2> ...` and look at the line-up without colour. Whoever cannot be told apart goes back now, while it is cheap. Look again at the end.
4. One folder, one port and one `critique/` per project. Never share a dev server.

## Renewing several at once
1. Before any project changes a file, save **every** old page of **every** project (`sd fingerprint save ... --name "<project> before"`, admin areas with `--workplace`). Otherwise the first new page is only compared with half of them.
2. Look at the old pages together without colour and write down what they all share: the frame, the kind of text, the size of things, where the eye lands, how the admin is laid out. That list goes into every new brief under "not here". What all of them have came from the tool that made them, not from their subjects.
3. Then go on as above: briefs side by side, one lead material each, peaks side by side.

## Several agents in one project
Settle the shared part alone and first; it takes one agent and it stops everyone else from guessing:
- `contract.md`: the data shapes and the mock data, the one store both sides read, routes, tokens, names of shared parts, who owns which files.
- The peak, seen working on desktop and phone.

Then split by **owner of files**, not by kind of work: one agent per area of the product (each public flow, each admin area), each building its screens with all their states. Nobody edits a file they do not own; they ask its owner.

One agent joins the parts and walks what crosses between them.

## What must stay separate
- The critics never built anything in this project and get no explanation. Two at the same time, once; neither sees the other's verdict. Whoever closes the list is a third session.
- The bug hunter who writes `tasks.md` built none of it either, and is not one of the critics.
- Findings go to the owner of the file. Two agents never fix the same file at the same time.

## What to run side by side
Looking things up for the brief; the three directions; areas after the contract. **Checks do not run side by side.** `sd` lets one run at a time on the whole computer and the others wait their turn, so more than two projects at once mostly means more waiting and a computer nobody can use. Finish two, then start the next two, unless the user asks for all of them at once.

## Before reporting
Each project shows its own `sd gate` result, and one line-up shows them all without colour. A project without one is reported as unfinished, however good it looks.
