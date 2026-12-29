# Looking, fixing, looking again

## Three different things to check on
People mix these up and then test one of them three times.

| | What it changes | How it is checked |
|---|---|---|
| **The product:** website, web app | which functions there are, how long someone stays | every function to its end |
| **What it runs in:** Chrome and Edge, Safari (WebKit), a window inside an app (WebView) | what the browser allows: new windows, storage, full height, dates | `sd look` and `sd probe --homes chrome,safari,app` |
| **The device:** wide screen, laptop, tablet, phone upright and on its side | how much room there is, mouse or finger | every size in [devices.json](./devices.json), and everything in between |

`devices.json` holds the phones people really use, old ones too as long as they are still around, with the month it was checked. Older than six months, or the customer knows their own visitors? Bring it up to date first; no other file mentions a size.

## 1. See it
```bash
sd look <url> --routes "/,/don.html,/admin/" --use "type #name Ana | press Enter"
```
Open all four pictures and look at them one by one: first sight, every page to its end, how it moves, **every size and every home**. Ask of each screen:
- Is everything in line, equally high, equally far apart? In the agreed style, on this page too?
- Does anything stick out, touch, cover or repeat? Is anything missing that the other sizes have?
- Did a row of buttons fall to a second line? Did a word break inside a button?
- Would someone who has never seen it know what it is for? Is the main button the first one the eye meets?
- On the narrow screen: rearranged, or only squeezed?

## 2. Press it
```bash
sd probe <url> --routes "/,/admin/"
```
It presses everything on desktop and phone, draws the window from wide to narrow, looks on both sides of every width where the page changes its form, puts very long data into rows and cards, and reports:

| Finding | Means |
|---|---|
| `too-wide`, `words-leave-their-box`, `words-on-words` | something spills |
| `no-room-side-by-side` | logo under the menu, name under a button: the row kept its wide form too long. The finding names the widths; change the form above the largest one |
| `touches-the-edge` | a section lost the page frame, mostly because a second class sets `width` or `padding` again |
| `long-data-breaks-it` | fine with the samples, broken with real data |
| `cut-off`, `dots-without-the-whole` | cut without dots, or dots and no way to read the rest |
| `buttons-fall-to-another-line`, `button-words-break` | too many or too long: keep the main ones, list for the others |
| `short-value-breaks` | a price, a date or a status on two lines |
| `uneven` | one row, different heights: decide |
| `drawn-by-the-system` | a part still looks like Windows or the browser |
| `dead-control`, `bad-answer`, `too-small-for-a-thumb` | does nothing, answers out of sight, cannot be hit |

**[FAIL]** gets fixed. **[look]** gets decided, one by one. Pages behind a sign-in: `--first "type #user admin | press Enter" --door /admin/`.

What it cannot do, you do by hand: open every menu and dialog on a phone size, with the keyboard up; every function once wrongly, empty, twice, and going back.

## 3. Fix it, and what hangs on it
1. Find the cause, not the spot. One finding usually stands for a family.
2. `grep` every place that uses the part. Change it once, in the shared place. If only this one place needs it different, ask why.
3. **Look at the place again, and at every other page that uses the same part**, on the narrowest and the widest size at least. A repair that breaks something else is not a repair.
4. `sd probe` again on the pages the change can reach. Repeat until the list is empty.
5. After three honest tries at the same thing: stop, show the customer the picture, and ask.

Never make a finding go away by hiding it: no `overflow: hidden` over what sticks out, no `data-system` or `data-many` to silence the check, no function removed.

## 4. One fresh pair of eyes
A session that built none of it follows `/super-designer-critique`, with the customer's sentence, **Functions**, the address and `critique/look/`. Not your reasons, not the code. Its list is worked off in one go, then the same reviewer says what is gone. Two checks at most: a page always has a next wish, and the customer is waiting.

## 5. Close
```bash
sd final <dir> <url> --routes "/,/admin/"
```
Everything pressed, in Chrome, Safari's engine and an app window; pictures, if the page changed; source and speed; and whether the customer's answers are written down. It stops at the first fault; run it again and what was clean is skipped. `sd clean <dir>` shows leftovers.

**Be honest about what was tested.** Safari's engine on Windows is close to an iPhone, not an iPhone: its keyboard, its moving address bar and its speed are missing. The app window is imitated. If Safari's engine cannot be installed, `--without safari`, and say so. Before launch, open it once on a real iPhone, a real Android phone and in the real app.

## When something still got through
Fix it and every place like it. Then save the kind of mistake as a question any project can ask itself: `sd lesson add "Did the page choose anything before the visitor did?" --from "repair shop"`.
