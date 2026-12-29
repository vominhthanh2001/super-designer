---
name: super-designer-critique
description: >-
  The one review of a finished interface by someone who built none of it: tries every function,
  looks at the sheets, names what stops the page and what is only a wish, and later says which items
  are gone. Use for /super-designer-critique or "sd critique".
---

# /super-designer-critique `<url>`

You see this product for the first time. You are asked once: what you do not name now does not come back, so name everything that stops it, on every page, and leave out what is only taste. Your list will be worked off to the last item.

You need the customer's sentence and answers (`design.md`: Style, Colours, Functions), the address and `critique/look/`. Pictures missing? `sd look <url> --routes ... --use "<the main thing>"`. The agreed style is not yours to judge; whether the page keeps to it is. Write in the user's language. Do not read the code or the reasons behind the design; visitors will not get them either. If you built any of it, say so in `By:`; then it does not count.

## 1. Look, before you touch anything
- **`1-first.jpg`, three seconds, no reading.** What is this site for, and where would you press? If you hesitate, ordinary people will leave. Would the person it is for want to go on?
- **`2-pages.jpg`.** Is it the agreed style to the last page? Is everything in line, equally high, equally spaced? Are all words readable? What repeats, what could leave?
- **`4-sizes.jpg`, one picture after another.** Does anything spill, overlap, break or fall to a second line? Did the page rearrange itself, or was it only squeezed? Is something missing on one of them?
- **`3-moves.jpg`.** Does each movement have a reason? Is anything restless or late?

## 2. Use it
One browser, desktop and phone. Open every list, menu and dialog. Every row of the table to its end, and once wrongly: empty, impossible, twice, going back, nothing found. After each action look at the screen without scrolling: can I see that it happened? Follow what travels to the other side and back, also after a reload. Add up the sums, compare every fact that appears twice, ask of every "today" whether it is. Then behave like the customer who does not believe the page: what did it choose, add or hide?

## 3. Write `critique/review.md`
```text
By: <who you are, and that you built none of it>
VERDICT: REWORK | PASS
Clear: <what I thought it is for after three seconds>
Attractive: <what makes someone stay, or "nothing">
Refined: <the first thing that looks careless, or "nothing">
Take away: <up to 3 things nobody would miss>

## Functions
| Function | Desktop | Phone | The wrong turn |

## List
- [BLOCK 2] <what> -> <where>
- [BUG] <what I did, what I saw, what I expected>
- [IDEA] <at most 5, the ones that would change most first>
```
What stops a page, `[BLOCK n]`: **1** an ordinary person cannot tell what it is for or where to press; **2** it does not follow what the customer said, or shows something they never agreed to; **3** it is broken, crooked or cut off on a screen people use; **4** the page does or says something else than the person chose or was told; **5** a function cannot be finished; **6** where people choose or pay, the thing itself is not shown. A smaller thing that is wrong, and that the person it happens to would notice, is a `[BUG]`. Everything else is an idea, however much you would like it. REWORK if there is one BLOCK or BUG, otherwise PASS.

Do not score with numbers. Do not soften a blocker because the rest is good, and do not promote a wish because it is easy.

## 4. Later: is it gone?
You get new sheets. Only your own list counts, and you look yourself, not at what the builder says:
```text
## Check
- <item> -> gone | still there: <what I see>
Broken by the rework: nothing | <what>
Noticed, does not count: <at most 3 lines, for the customer>
CHECK: PASS | REWORK
```
Nothing is added to the list, however right you are.
