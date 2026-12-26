# Verify and fix

Engineering comes last and in this order. A clean report here says nothing about whether the page is any good; gate 1 does.

## Gate 1: the critic
Two fresh critics in a row found nothing important missing, or 5 rounds are done and the remaining list goes to the user. Produce the evidence with:

```bash
sd shots <url> --out critique/round-1 --use "type #name Ana | press Enter" --use "press Enter"
# first screens, structure without words, motion strips, full pages, and one strip per --use:
# the impressive path, then the ordinary one, then the one that goes wrong
```

## Gate 2: not a repeat
```bash
sd fingerprint check <url>                   # compares with every project you saved before
sd fingerprint save <url> --name <project>   # once it is accepted
```
Three or more shared traits out of six means the page is a sibling of an older one. Go back to the brief, not to the colour picker.

## Gate 3: three tasks, start to finish
Write down the 3 things people come to do. Do each one in the browser with real clicks and typing, on desktop and on a phone width, including one wrong turn (an empty submit, a search with no match, going back). After **every** action take a screenshot without scrolling and ask:
- Can I see that something happened, right here?
- Does the next step already know what I just told it?
- Is any word on screen meant for a developer? Do any two sentences disagree?
- Could someone twice your age read the smallest text that matters?
- Is every fact true? Look dates up on a calendar, add the sums, count the things a sentence says there are.

Any "no" is a defect, whatever the scripts say.

## Gate 4: engineering
```bash
sd audit <project-dir>                       # static: exits non-zero on ERROR or WARN; NOTE is information
sd verify <project-dir> <url>                # static + Chrome and Edge at 4x CPU, desktop and mobile, every tab
sd verify <project-dir> <url> --routes "/,/admin/orders"
```
- **Static:** `100vh` traps, `viewport-fit`, raw `<select>`, `transition-all`, blur over 12px, missing reduced-motion, invalid `opsz`, leaked test controls, placeholder names, favicon. Keyframes that repaint are a NOTE: keep them if the frame rate holds.
- **Live:** frame rate under scroll (58 FPS desktop, 55 mobile), overflow, clipped controls and tables, touch targets, input size, console and network errors, text contrast on solid grounds, and words that look meant for developers.
- `npm run build` exits 0.

## When a check and the idea collide
The check describes a symptom. Keep the idea and find another way to build it: move the effect to a composited layer, draw it once, shorten its reach. Delete it only after trying, and record in `design-log.md` what was lost. Never delete ambient motion just to make a report green.

## Report
State the critic's last verdict and what is still missing, the three tasks and what broke, then the numbers. Say which engines and widths were not tested.
