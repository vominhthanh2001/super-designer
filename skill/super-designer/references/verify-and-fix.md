# Verify and fix

These gates do not hold a list of known mistakes. Each one makes the page show what it does, so that mistakes nobody thought of can be seen. `sd gate <dir>` checks that the proof exists and was made from the current source.

**Bugs first, taste second.** Gates 1 and 2 come before a critic is asked. Gates 3 and 4, Safari and the app window are run once, at the end, by `sd final`. A critic who trips over a wrong sum or a cut-off button writes about that and never gets to the design, and the next one trips over the next bug: that is how a project ends up in round 8.

## Gate 1: everything pressed
```bash
sd setup                                     # once per computer: WebKit, the engine of Safari and iPhones
sd probe <url> --routes "/,/admin"           # Chrome, while you build and between rounds
sd final <dir> <url> --name <project> --routes "/,/admin" --workplace /admin   # at the end: also Safari's engine, an app window, gates 3 to 5
```
It finds whatever can be pressed by how it behaves, also inside drawings, and presses it on desktop and phone.
- **FAIL:** fix the cause, then search the project for every place built the same way. One report usually stands for a family.
- **LOOK:** decide each one. "Already set when the page opens", "exists on desktop only" and "words under a panel" are where pages quietly cheat or fall apart.
- Give every address in the product, also those that appear only after a sign-in or an order (`--routes`). For a sign-in add `--first "type #user admin | press Enter"`, here and in `sd shots`.
- **Inside an app** means a WebView: a link opened in Zalo, Facebook or your own app. There is no back button, no second window, no browser question box and no printing. Anything that needs one of those needs another way.
- A run presses for four minutes at most, shared by all routes, and names what it did not reach. Run that route alone. With more than five addresses give the busy ones first and the rest in a second run.

## Gate 2: the bug hunt
**A fresh session that built nothing** walks the product and writes `tasks.md`. It gets the address, the brief's list of people and `probe.md`, and one instruction: find what is wrong, not whether it is nice. All of it at once, in one list, so that it is fixed in one go.
```text
Walked by: <who, and that they built none of it>
## Tasks
| Who | Task | Desktop | Phone | One wrong turn |
## Promises
| Sentence on the page | How I tried to break it | What happened |
## Facts that meet
| Fact | Every place it appears | Do they agree? |
```
For every kind of person in the brief, the 3 things they come to do, with real clicks and typing, including one wrong turn (an empty submit, a search with no match, going back). After **every** action look at the screen without scrolling and ask:
- Can I see that something happened, right here? Does the next step already know what I just told it?
- Is any word on screen meant for a developer? Do any two sentences disagree?
- Could someone twice your age read the smallest text that matters?

**Follow what travels.** Create it on one side, find it on the other, change it there, come back and look: an order, a booking, a listing, a price, a stock count. Both sides tell the same story, also after a reload.

**Facts that meet.** Take each price, count, date, status and total and find every place that shows it. Add the sums. Is "today" today, and will it be tomorrow? Does an order that has left still count as waiting? Is anything shown to a stranger that belongs to someone else (a phone number, a name)?

**Attack the promises.** Take the sentences the business lives on and behave like the customer who does not believe them. What did the page choose, add or fill in before anyone asked?

In the last column write what is true now. A cell that begins with FAIL, TODO or broken keeps the gate closed until it is rewritten.

Any "no" is a defect, whatever the scripts say. Use one browser for the whole walk and do not keep the screenshots. After a rework the hunter walks again only what the rework touched, and writes `Cleared after round N: <what>` when blockers 4 or 5 of that round are gone.

## Gate 3: engineering
```bash
sd verify <project-dir> <url> --routes "/,/admin/orders"   # static + the whole site in Chrome, its first page in Edge
```
- **Static:** `100vh` traps, `viewport-fit`, raw `<select>`, `transition-all`, blur over 12px, missing reduced-motion, invalid `opsz`, leaked test controls, placeholder names, favicon. Keyframes that repaint are a NOTE: keep them if the frame rate holds.
- **Live:** frame rate under scroll (58 FPS desktop, 55 mobile, Chrome and Edge at 4x CPU), overflow, clipped controls, tables and accents, touch targets, input size, console and network errors, text contrast on solid grounds, and words that look meant for developers.
- `npm run build` exits 0. Measure frame rate while nothing else runs on the computer.

## Gate 4: not a repeat
```bash
sd fingerprint check <url> --name <project>  # earlier projects, generated pages everywhere, and the page against itself
sd fingerprint check <url>/admin --name <project>-admin --workplace   # a screen people work in all day
sd fingerprint save <url> --name <project>   # once it is accepted
```
"SAME KIND" and "USUAL PAGE" compare what the first screens are made of and ignore the idea behind them. Both go back to section 6 of the brief: another material, not another coat. "FADES" says the picture ends with the first screen. Open `critique/lineup.png` yourself: if you need to read it to know which subject is which, so does everyone else.

## Gate 5: two critics, one list
```bash
sd shots <url> --routes "/,/checkout,/admin" --out critique/round-1 --use "type #name Ana | press Enter"
# at most three pages in full, the one people will remember first; the others end up together on others.jpg
# --use belongs to the first page; for another one begin with its address: --use "/admin | click text=Orders"
sd shots <url> --routes "/checkout" --out critique/round-1-check    # after the rework: only what you touched
```
Two fresh critics look once, at the same time. Their `[BLOCK]` items are the list. You fix it, a fresh session checks it (`critique/round-1/check.md`), and that is the end of it: **nobody adds to a list**. Two checks at most; what is still there then is a question for the user. If the list stopped the first screen itself (blocker 1, 2 or 3), one fresh critic sees the rebuilt page as round 2. `sd shots` refuses a third round and refuses a new one while a list is open.

Why so strict: in one project seven rounds with fourteen fresh critics took an hour and a half, and the number of blockers went 11, 11, 8, 9, 4, 6, 11. They were real, but a page always has a next one. Fresh eyes are for finding the big things once.

**Two critics said it, so it is not yours to refuse.** Keep `critique/open.md`:
```text
| What the critics said | Rounds | Why it stays | The user says |
```
An item you did not follow goes in. When a second critic says the same, whatever they marked it and whatever you call it ("style", "on purpose"), do it or ask the user and write down the answer. `sd gate` stays closed until then.

**What was judged is what is there.** If any code changes after the round that passed, `sd final` takes new pictures (`sd shots <url> --out critique/final`) and lays them over the ones the critics saw. The same: done. Different: a fresh session looks whether the list is still closed.

## What piles up on the disk
Pictures of rounds that are over are removed when a new round is photographed; verdicts stay. `sd clean <dir>` shows what older projects and stopped runs left behind, `sd clean <dir> --yes` removes it.

## When a check and the idea collide
The check describes a symptom. Keep the idea and find another way to build it: move the effect to a composited layer, draw it once, shorten its reach, give a small target a larger invisible one. Delete it only after trying, and record in `design-log.md` what was lost. Never delete ambient motion just to make a report green.

## When something still gets through
Something will. When the user or a later project finds a fault that passed every gate:
1. Fix it, and every place like it.
2. Ask which gate should have shown it, and why it did not.
3. Save the kind of mistake, not the mistake, as a question any project can ask itself: `sd lesson add "Did the page choose anything before the visitor did?" --from "repair shop: two repairs were already on the bill"`.
