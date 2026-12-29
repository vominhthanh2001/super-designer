# Check once, fix once, finish

Three things get mixed up: **the product** (does every function finish?), **what it runs in** (Chrome and Edge, Safari's engine, a window inside an app) and **the device** (how much room, mouse or finger). `sd` looks at all three; the sizes of real phones stand in [devices.json](./devices.json), with the month they were checked. Older than six months? Bring them up to date first.

## 1. Check: everything, before anything is fixed
Every page is built? Then once:
```bash
sd check <dir> <url> --routes "/,/don.html,/admin/" --use "type #name Ana | press Enter"
```
It reads the source, measures the speed, presses everything on desktop and phone, draws the window from wide to narrow, puts very long data into rows and cards, and takes the pictures. It never stops at a fault. All of it stands in `critique/todo.md`: **Found by the computer** (fix), **Decide once** (one decision each, no investigation), **By hand** (yours).

| Finding | Means |
|---|---|
| `too-wide`, `words-leave-their-box`, `words-on-words` | something spills |
| `no-room-side-by-side` | logo under the menu, name under a button: the row kept its wide form too long. The finding names the widths; change the form above the largest one |
| `empty-sides` | on a full screen the content stands in a narrow strip. Let the frame grow, larger pictures, more columns (layout.md, Full screen) |
| `button-out-of-sight` | a table scrolls sideways inside its box and hides the buttons of its rows, mostly on a laptop |
| `touches-the-edge` | a section lost the page frame, mostly because a second class sets `width` or `padding` again |
| `long-data-breaks-it` | fine with the samples, broken with real data |
| `cut-off`, `dots-without-the-whole` | cut without dots, or dots and no way to read the rest. Dots never appear inside a box with `display: flex` or `inline-flex`: put them on a plain element inside |
| `words-touch-the-rim` | an open dialog without distance between its words and its edge |
| `buttons-fall-to-another-line`, `button-words-break` | too many or too long: keep the main ones, list for the others |
| `short-value-breaks` | a price, a date or a status on two lines |
| `uneven` | one row, different heights: decide |
| `drawn-by-the-system` | a part still looks like Windows or the browser |
| `dead-control`, `bad-answer`, `too-small-for-a-thumb` | does nothing, answers out of sight, cannot be hit |

Pages behind a sign-in: `--first "type #user admin | press Enter" --door /admin/`.

## 2. By hand: what no computer sees
Do this right after, still without fixing. You are a stranger now; forget why it was built this way.

**The four pictures** in `critique/look`, one after the other:
- `1-first`: three seconds. What is it for, where would I press, do I believe it, do I want it? Flat, empty, a habit?
- `2-pages`: the same tone to the last page? In line, equally high, equally spaced? What repeats, what could leave?
- `4-sizes`: rearranged, or only squeezed? Is something missing on one of them?
- `3-moves`: does each movement have a reason? Does a layer of cloud, light or mist show a cut edge while it drifts?

**Every function** of the table, on a desktop and a phone size, to its end:
- Once right: can I see, without scrolling, that it happened? Does the other side know it, also after a reload? Do the sums add up?
- Once wrong: empty, impossible, twice, going back, nothing found, **and at the wrong time** (arriving before the day, closing what has not begun). Where it makes no sense, the page says so and asks.
- What did the page choose, fill in or add before I did?

One line for each thing: `- [ ] what I did, what I saw, what I expected`. Only what someone it happens to would notice. A wish is not a fault: it goes to the proposals.

## 3. Fix: the whole list, in one go
1. **Read all of it first.** Twenty lines are mostly five causes. Group them.
2. Order: what makes a function impossible, then shared parts (kit tokens, basic parts, header), then single pages, then small things.
3. `grep` every place that uses the part. Change it once, in the shared place.
4. Tick what is done: `[x]`. What cannot be solved after two honest tries moves to **Left open** with one sentence why.
5. In between, no check. A single question ("is the menu right now?") is answered by opening that one page.

Never make a finding go away by hiding it: no `overflow: hidden` over what sticks out, no `data-system` or `data-many` to silence the check, no function removed.

## 4. Final: at most twice
```bash
sd final <dir> <url> --routes "/,/don.html,/admin/"
```
The first run looks at everything in Chrome, Safari's engine and an app window, and ends with the gate. Something left? It is all in `critique/todo.md`: fix it in one go, and run it once more. The second run looks only at what failed, and at the other pages in passing. **Then it is closed.** What is left stands in the report with its reason. Do not touch the code afterwards; a small change after the last run is named in the report as not checked again.

A third round is the owner's decision (`--again`), never yours.

**Be honest about what was tested.** Safari's engine on Windows is close to an iPhone, not an iPhone: its keyboard, its moving address bar and its speed are missing. The app window is imitated. If Safari's engine cannot be installed, `--without safari`, and say so. Before launch, open it once on a real iPhone, a real Android phone and in the real app.

## A second pair of eyes, if the owner wants one
You walked through your own work, and the report says so. An owner who asks for an independent review gets one: a fresh session with `/super-designer-critique`, right after `sd check`, writing into the same list. Before the repair, never after it, so that there is still only one repair.

## When something still got through
Save the kind of mistake as a question any project can ask itself: `sd lesson add "Did the page choose anything before the visitor did?" --from "repair shop"`.
