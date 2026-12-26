---
name: super-designer
description: >-
  Designs and builds interfaces that belong to their subject. Studies the subject first,
  sketches directions with different structures, builds one, then loops with an independent
  critic who only sees the screen, and checks engineering last. For web, desktop and mobile
  UI in Claude Code, OpenAI Codex and Google Gemini / Antigravity.
---

# Super-Designer v0.4.2

A page can have zero defects and still be forgettable. Work in this order: make it belong to its subject, then make it correct. No step below hands you a colour, a font, a grid or a motion style. If you catch yourself reaching for one you used last time, that is the signal to go back to the subject.

## Read when you get there
- [references/subject-study.md](./references/subject-study.md) before any code.
- [references/craft-and-motion.md](./references/craft-and-motion.md) while building.
- [references/verify-and-fix.md](./references/verify-and-fix.md) after the critic is done.

## The loop
1. **Study.** Write `design-brief.md` following `subject-study.md`: which version of the subject, 20 things found only in that world with where you saw them, the one promise.
2. **Direct.** Sketch 3 directions that differ in structure, not in colour. Drop any that survives the swap test (put a brand from another trade on it; if it still works, it is a template). Choose one and write why.
3. **Build** the chosen direction, peak first: the one part people will remember gets built before the header, the footer and the cards.
4. **Critique.** Run `/super-designer-critique` in a fresh session or subagent that sees only screenshots and motion strips, never the brief, the code or your reasoning.
5. **Rework** the top 3 things it says are missing, then critique again with another fresh session. Round 1 never passes. Stop when two fresh critics in a row name nothing important that is missing, or after 5 rounds; then hand the remaining list to the user instead of declaring success.
6. **Verify.** Only now walk 3 real tasks end to end and run the engineering checks in `verify-and-fix.md`. If a check forces a visible change to the peak, critique once more.
7. **Remember.** Save the page's fingerprint so the next project cannot quietly become this one.

Keep a short `design-log.md`: per round, what the critic said, what you changed, what you chose not to change and why.

## Judging taste
Ask these of the screen, not of the plan:
- **Peak.** What will someone remember tomorrow? One thing should be clearly larger, stranger or more alive than everything else. If all parts carry the same weight, there is no peak.
- **Belonging.** Which decisions here would be wrong on any other site? Count them. Photos and headlines do not count; they are swapped in a minute.
- **Structure.** Blur the photos and grey out the words. Does the shape alone still hint at the subject?
- **Motion.** What does the movement say that a still picture cannot? If the answer is "it responds", it is feedback, which is needed but is not expression.
- **Proof.** Does the screen show the promise being kept, or only claim it in words?
- **The hundredth visit.** How often will the same person see this screen? What delights once can tire on the hundredth time. Let that decide how much moves, not the category of site.

## The floor
These protect the person using the page. They are never a reason to make it plainer.
- Text contrast at least 4.5:1 (3:1 for large text); touch targets at least 44×44px and inputs at least 16px on mobile; no hidden columns or clipped controls.
- Every action shows its result inside the current view.
- Loading, empty, error and offline states say what happened in the product's own voice. Destructive actions can be undone.
- `prefers-reduced-motion` gets a finished, still version, not a broken one.
- No test panels, mock labels or developer language on screen. No two parts of the page make different promises.
- Numbers, dates and currency use one explicit locale and one format.
