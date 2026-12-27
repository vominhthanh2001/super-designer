# Verify and fix

These gates do not hold a list of known mistakes. Each one makes the page show what it does, so that mistakes nobody thought of can be seen. `sd gate <dir>` checks that the proof exists and was made from the current source.

## Gate 1: everything pressed
```bash
sd probe <url> --routes "/,/admin"
```
It finds whatever can be pressed by how it behaves, also inside drawings, and presses it on desktop and phone.
- **FAIL:** fix the cause, then search the project for every place built the same way. One report usually stands for a family.
- **LOOK:** decide each one. "Already set when the page opens" and "exists on desktop only" are where pages quietly cheat or fall apart.
- Give every address in the product, also those that appear only after a sign-in or an order (`--routes`). For a sign-in add `--first "type #user admin | press Enter"`, here and in `sd shots`. A control that can only be reached after other steps is yours to walk in gate 4.

## Gate 2: the critic
Two fresh critics in a row passed it. At most 10 rounds; after that it is handed over as **not finished**, with the list, and `sd gate` says so. Each round keeps its images and its `verdict.md`, and every verdict says what to take away:
```bash
sd shots <url> --out critique/round-1 --use "type #name Ana | press Enter" --use "press Enter"
# the impressive path, then the ordinary one, then the one that goes wrong; repeat --routes for each area
```

## Gate 3: not a repeat
```bash
sd fingerprint check <url> --name <project>  # earlier projects, and the page against itself
sd fingerprint check <url>/admin --name <project>-admin --workplace   # a screen people work in all day
sd fingerprint save <url> --name <project>   # once it is accepted
```
"SAME KIND" compares what the first screens are made of and ignores colours and font names. It goes back to section 6 of the brief: another material, not another coat. Open `critique/lineup.png` yourself: if you need to read it to know which subject is which, so does everyone else.

## Gate 4: tasks and promises
Write `tasks.md`. For every kind of person in the brief, the 3 things they come to do:
```text
## Tasks
| Who | Task | Desktop | Phone | One wrong turn |
## Promises
| Sentence on the page | How I tried to break it | What happened |
```
Do each task with real clicks and typing, including one wrong turn (an empty submit, a search with no match, going back). After **every** action take a screenshot without scrolling and ask:
- Can I see that something happened, right here?
- Does the next step already know what I just told it?
- Is any word on screen meant for a developer? Do any two sentences disagree?
- Could someone twice your age read the smallest text that matters?
- Is every fact true? Look dates up on a calendar, add the sums, count the things a sentence says there are.

**Follow what travels.** Create it on one side, find it on the other, change it there, come back and look: an order, a booking, a listing, a price, a stock count. Both sides tell the same story, also after a reload.

**Attack the promises.** Take the sentences the business lives on and behave like the customer who does not believe them.

Any "no" is a defect, whatever the scripts say.

## Gate 5: engineering
```bash
sd verify <project-dir> <url> --routes "/,/admin/orders"   # static + Chrome and Edge at 4x CPU, desktop and mobile
```
- **Static:** `100vh` traps, `viewport-fit`, raw `<select>`, `transition-all`, blur over 12px, missing reduced-motion, invalid `opsz`, leaked test controls, placeholder names, favicon. Keyframes that repaint are a NOTE: keep them if the frame rate holds.
- **Live:** frame rate under scroll (58 FPS desktop, 55 mobile), overflow, clipped controls and tables, touch targets, input size, console and network errors, text contrast on solid grounds, and words that look meant for developers.
- `npm run build` exits 0. Measure frame rate while nothing else runs on the computer.

## When a check and the idea collide
The check describes a symptom. Keep the idea and find another way to build it: move the effect to a composited layer, draw it once, shorten its reach, give a small target a larger invisible one. Delete it only after trying, and record in `design-log.md` what was lost. Never delete ambient motion just to make a report green.

## When something still gets through
Something will. When the user or a later project finds a fault that passed every gate:
1. Fix it, and every place like it.
2. Ask which gate should have shown it, and why it did not.
3. Save the kind of mistake, not the mistake, as a question any project can ask itself: `sd lesson add "Did the page choose anything before the visitor did?" --from "repair shop: two repairs were already on the bill"`.
