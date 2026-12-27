# Finding faults, and closing

Each check makes the page show what it does, so that mistakes nobody thought of can be seen.

## While building
```bash
sd probe <url> --routes "/,/admin/"    # presses everything it can find, desktop and phone
sd look <url> --routes "/,/don.html,/admin/" --use "type #name Ana | press Enter"
```
- **[FAIL]**: fix the cause, then search the whole project for the same cause. One report usually stands for a family.
- **[look]**: decide each one. "Already set when the page opens" and "words under a panel" are where pages quietly cheat or fall apart.
- Give every address, also those that need a sign-in (`--first "type #user admin | press Enter" --door /admin/`). A run presses for four minutes at most and names what it did not reach; with more than five addresses make two runs.
- Before a fix: `grep` every place that uses it, then change it once in the shared part.

## The review
The reviewer gets the user's sentence, the **Functions** table, the address, `critique/look/` and `critique/lineup.png`. Not your reasons, not the code. Nobody reviews what they built, and whoever reviewed also checks: they know what they meant.

Fix the whole list in one go. First take away, then add; what comes in pushes something out. Then `sd look`, then the reviewer's `## Check`. Two checks at most.

**Why one list.** In one project seven rounds with fourteen fresh critics took an hour and a half, and the number of blockers went 11, 11, 8, 9, 4, 6, 11. All of them were real. A page always has a next one; fresh eyes are for finding the big things once.

## Closing
```bash
sd final <dir> <url> --name <project> --routes "/,/admin/" --workplace /admin/
```
In this order, stopping at the first fault: everything pressed, also in Safari's engine and in an app window; pictures, if the page changed; the same kind of page as earlier projects?; source and speed (58 frames a second on a desktop, 55 on a phone, slowed down four times); the gate. Fix and run it again: what was clean is skipped.
- "SAME KIND" and "USUAL PAGE" go back to **Made of** in `design.md`: another material, not another coat. "FADES": the picture ends with the first screen.
- Safari cannot be installed here? `--without safari`, and say so in the report. These checks imitate: before launch, open it once on a real iPhone and in the real app.
- `sd clean <dir>` shows what old pictures and stopped runs left on the disk; `--yes` removes it.

## When a check and the idea collide
Keep the idea and find another way to build it: a composited layer, drawn once, a shorter reach, a larger invisible target. Never delete the living part just to make a report green.

## When something still got through
Fix it and every place like it. Then save the kind of mistake, not the mistake, as a question any project can ask itself: `sd lesson add "Did the page choose anything before the visitor did?" --from "repair shop"`.
