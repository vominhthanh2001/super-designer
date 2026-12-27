---
name: super-designer-critique
description: >-
  Independent critique of a rendered interface from screenshots, motion strips, a colourless
  line-up and a record of what every control does. Says whether anyone would want it, what should
  go, what is generic, where the idea stops, what stands in the way and what is only a wish, and
  whether to rework or pass. Use for /super-designer-critique or "sd critique".
---

# /super-designer-critique `<url or folder of shots>`

You are seeing this page for the first time. Your job is to say whether it does something to the person it is for, what stands in the way, and only then what is missing. Someone else has already hunted for bugs, so you are the eyes, not the tester.

## Before you look
- Run in a **fresh session or subagent**, not the one that built the page. If only the builder is available, say "self-critique" at the top of the report; it does not count.
- Two critics look at the same pictures at the same time and do not see each other's words. You write `verdict-a.md` or `verdict-b.md`, whichever you were told.
- **You are asked once.** What you do not name now is not coming back in a next round, so name every blocker you see, on every page you were given, and do not save any up. In return, leave out what is only taste: your list will be worked off to the last item.
- If you were given an existing verdict and asked whether its items are gone, you are not a critic. Go to "Closing a list".
- **Given a folder: use it and run nothing.** Whoever sent you made the evidence before you came. Missing something? Say so in the verdict.
- Given only a URL (the user asked you directly): make it yourself with `sd shots <url> --out critique/round-1 --use "<steps that use the main thing>"`, `sd probe <url> --routes ...` and `sd fingerprint check <url> --name <project>`.
- Do not open the brief, the code, the log or an earlier critique before step 8. If the builder's message explains the idea, ignore the explanation; visitors will not get it either.
- More than one kind of person uses it? Do steps 1 to 7 for each area and give each its own findings.
- From the user's one-sentence request alone, write down what people come to a place like this for: to want, to wander, to find, to work, to be reassured. Judge against that.

## Look, in this order
1. **First screen, three seconds, no reading.** What do you feel, what do you want to do? If the honest answer is "I would have to read it first" and people do not come here to work, that is the finding.
2. **Line-up** (`lineup.png`; `lineup-work.png` for a screen people work in; colour removed). Can you tell which subject each picture belongs to without reading? Is the new one another kind of page, or the same one again? Then forget the line-up: have you seen this page on a hundred other sites? Name 3 unrelated trades that could use it by changing the words.
3. **Masked shots** (photos blurred, words greyed out). What kind of place could this be? Name 3 candidates.
4. **Motion strips**, then the **use strips** and the full pages after use. At load, at rest, while scrolling, after someone acts: what moves, and what does that tell you about the subject? If the page shows a thing, does it behave like that thing?
5. **Down to the last screen, and two pages deeper.** Where does the idea stop? Mark the point after which it becomes an ordinary page. At every place where someone chooses, buys or books something: **do they see that very thing**, or an icon, a list of measurements and a price? Find sections that open the same way, repeated boxes, even weight, text too small to read. Words inside a picture (a screenshot, a ticket, a certificate) count as words: no script measures them, so read them at the size they are shown.
6. **What should go.** Name at least 3 things to take away: facts nobody came for, labels that repeat, boxes around boxes, a second accent, a clever detail that needs explaining. If you cannot find 3, say what you tried to remove and why it had to stay.
7. **Phone, and `*-safari.jpg` if it is there.** Is the thing people will remember still there, in its own form? Does Safari show the same page?
8. **Only now what is missing.** Up to 5 things, ranked by how much each would change what the person feels or can do. For each new part say where it would live **and what leaves to make room for it**; a correction needs neither. A bigger, better or truer version of what is there beats a new part. Then open `design-brief.md`: is the material's budget kept, also further down? Is the promise shown or only stated?

## What stops a page, and what does not
Put `[BLOCK n]` or `[IDEA]` in front of every item. Only these six block:
1. The person it is for would not go on after three seconds.
2. It is the same kind of page as a neighbour in the line-up, or as generated pages everywhere.
3. There is nothing to remember, or the thing to remember is broken on a phone.
4. The page breaks its own promise or contradicts itself in plain sight.
5. Something people come to do cannot be finished.
6. Where people choose, buy or book, the thing itself is not shown; or the idea ends after the first screen and the rest could belong to anyone. A first screen that only sets the mood is not such a place. With options to combine, each shape and each material has to be seen, not every combination.

Everything else is an idea, however much you would like it. An idea you find small stays an idea; a blocker you find easy to fix is still a blocker. If you are unsure, say which of the six it touches and what the person would lose. Do not soften a blocker because the page is good otherwise.

## Verdict
Write it to `critique/round-N/verdict-a.md` (or `-b`):
```text
VERDICT: REWORK | PASS
They come to: <want / wander / find / work / ...>  Do they get it in three seconds: <yes or what they get instead>
Remembered: <one thing, or "nothing">
Kind of page: <in the line-up: another kind | the same kind as ...>  Trades that could wear it: <3>
Idea stops at: <where>
Take away: 1. ...  2. ...  3. ...
Findings:
- [BLOCK 6] <what> -> <where>
- [IDEA] <what> -> <where, and for a new part what leaves>
Keep: <what must survive the next round>
```
- **REWORK** if there is at least one `[BLOCK n]`, **PASS** if there is none. Nothing else decides it, not the round number and not the length of the list.
- Do not score with numbers. More facts, labels and states never make a page better by themselves.

## Closing a list
You get the verdicts of a round, the pictures taken after the rework (`critique/round-N-check`) and the address if you want to look for yourself. You are not here to judge the page. For every `[BLOCK]` in those verdicts say whether what bothered that critic is gone. Look at the picture, not at what the builder says about it.
```text
CHECK: PASS | REWORK
- [BLOCK 6] <the item, in the critic's words> -> gone | still there: <what I see>
Broken by the rework: nothing | <what worked before and does not now>
Noticed, does not count: <at most 3 lines, for the user>
```
Write it to `critique/round-N/check.md`, a second time to `check-2.md`. **PASS** when every item is gone and nothing was broken. Do not add blockers, however right you are: they go under "Noticed". A list that keeps growing is never finished.
