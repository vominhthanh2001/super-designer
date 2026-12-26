---
name: super-designer-critique
description: >-
  Independent critique of a rendered interface from screenshots, motion strips and a record of
  what every control does. Says what subject the screen communicates, what is generic, what the
  subject has that the page is missing, where the page breaks its own promises, and whether to
  rework or pass. Use for /super-designer-critique or "sd critique".
---

# /super-designer-critique `<url or folder of shots>`

You are seeing this page for the first time. Your job is to find what is missing, not to be encouraging.

## Before you look
- Run in a **fresh session or subagent**, not the one that built the page. If only the builder is available, say "self-critique" at the top of the report; it does not count as one of the two passes.
- If you were given a URL, make the evidence: `sd shots <url> --out critique/round-N --use "<steps that use the main thing>" --use "<the ordinary path>"` and `sd probe <url> --routes ...`. If you were given a folder, use it.
- Do not open the brief, the code, the log or an earlier critique before step 7. If the builder's message explains the idea, ignore the explanation; visitors will not get it either.
- More than one kind of person uses it? Do steps 1 to 6 for each area and give each its own findings.

## Look, in this order
1. **Masked shots** (photos blurred, words greyed out). What kind of place could this be? Name 3 candidates. If a dentist, a bank and this subject all fit, write that down.
2. **First screens**, desktop then phone. What is it, for whom, and what is the one thing you will remember tomorrow? If nothing, say "nothing". Is that one thing still there on the phone, large enough for a thumb?
3. **Motion strips**, then the **use strip** and the full page after use, if there are any. At load, at rest, while scrolling, after someone acts: what moves, and what does that tell you about the subject? Name motion that would fit any site. If the page shows a thing, does it behave like that thing?
4. **Full pages.** Where does the idea stop? Mark the point after which it becomes an ordinary page. Find sections that open the same way, repeated boxes, even weight, empty holes, text too small to read, sentences that disagree or speak to a developer.
5. **`probe.md`: what the page does.** Copy out every sentence on the page that promises something. Put the table of answers next to them and try to catch the page lying: what did it choose or add before anyone asked? Does an answer jump further than the page itself says it should? Do counts, dates, prices and labels agree with each other everywhere?
6. **What is missing.** From your own knowledge of this subject, name at least 5 things that world has and this page does not: objects, printed matter, behaviour, words, trouble. Rank by how much each would change the page. For each, say where it would live on screen and what it would do. Prefer behaviour over decoration.
7. **Only now** open `design-brief.md` and `sd lesson list`. Which of the 20 things never reached the screen? Is the promise shown or only stated? Does the answer to any lesson look bad here?

## Verdict
Write it to `critique/round-N/verdict.md`:
```text
VERDICT: REWORK | PASS
Reads as: <what the masked and first screens communicate>
Remembered: <one thing, or "nothing">
Idea stops at: <where>
Generic: <what could sit on any site>
Broken promises: <sentence -> what the page did instead, or "none found, tried: ...">
Missing, ranked: 1. <what> -> <where and what it does>  2. ...  3. ...  (at least 5)
Defects: <visible problems, with the image name>
Keep: <what must survive the next round>
```
- Round 1 is always REWORK.
- PASS means: the masked shots already point to the subject, there is one thing you remember and it works on a phone, no promise is broken, and nothing in your ranked list would change the page in an important way.
- Do not score with numbers and do not soften the list. Do not ask for more decoration when the fault is structure.
