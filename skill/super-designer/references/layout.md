# The rules of the page

Each rule says what must be true, how to see that it is not, and what to do. Values for spacing, type and corners come from the tone; choose them once, write them once as tokens, use nothing else.

## 1. In line and even
- One set of distances for the whole product. Close together means belonging together; more space means something new begins.
- In one row everything has the same height and the same middle line: button, field, list, search box.
- Cards side by side are equally high; their buttons stand on one line at the bottom, however long the text above is. Pictures in a row have one ratio.
- Text starts at one edge. Numbers stand under numbers, aligned to the right, with figures of equal width.
- A last row with one lonely card, a gap that nothing explains, a heading closer to the block above than to its own: that is what "something is off" means.
- **One page frame.** Every section, the header and the first screen included, begins and ends on the same two lines and keeps a distance to the window at any width. One part owns that (`data-frame`); no other class on the same element may set `width`, `margin` or side padding. A picture may run to the edge, words never.

## 2. A full screen
Most people at a desk open the window as large as it goes. Content in a narrow strip between two bare sides looks unfinished there.
- **The frame grows with the window** (`--page`), never a fixed number of pixels. On a full screen the content uses at least three quarters of the width.
- **More room means more, not further apart:** larger pictures, more columns (`data-cols`) so that three or four choices are seen at one glance and none is left alone in the last row, things that stood below move beside. Only then more air.
- **Letters grow along** a little, so sizes are written in `rem`. **Lines of text do not grow:** 60 to 75 letters. Beside a few words stands something: a picture, numbers, the next step.
- Scenes and pictures at the first sight go to both edges. A workplace uses the whole window.
- Narrow on purpose is only one text to read or one short form (`data-frame="narrow"`).

## 3. Nothing spills
- No text, button, card, picture or table leaves its box, touches the edge, covers something else or widens the page. This holds at **every** width between the ones you looked at.
- The usual causes: a fixed width or height around text; a flex or grid child without `min-width: 0`; one long word, email or link without `overflow-wrap`; something absolute above text that grew; a picture without its size.
- Give text room to grow downwards, never a fixed height. Never hide the fault with `overflow: hidden`.

## 4. Long data
Ask of every place that shows data: what if this is three times as long, empty, a thousand rows, or an email with no place to break?

| Where | What happens |
|---|---|
| Table, list, card title, tab (in code: truncate, `text-overflow: ellipsis`, tooltip) | One line (a card title may have two), then three dots. Mouse on it, focus or tap: the whole text appears |
| Price, amount, date, time, phone, code, status | Never cut, never broken over two lines. The other columns give way |
| Description, message, address on its own page | Goes on to the next line. That is not a fault |
| Button, tab, column heading | One line. Too long means: find shorter words |
| Very short: two letters, one entry | The card keeps its height and its rhythm; nothing looks like it is missing |
| Nothing there | A sentence that says so and the button that changes it |
| Very many | Pages or loading on, and a search |

A mouse is needed for hovering; a phone has none. So the same place also answers a tap. If the text matters for deciding, there is a page or panel that shows it in full.

**Tables on a phone** become stacked entries: the name first, then the two or three facts people decide by, the rest behind a tap. Or the table scrolls sideways inside its own box, with the first column staying.

## 5. Buttons
- **Smaller than your habit.** Generated pages make buttons about a fifth too large. The kit's height already takes that off (`--control`); do not make it larger again. Weight comes from colour and place, not from size.
- One main button in each area. It is filled; the others are quiet (a line, or words only). Two filled buttons side by side means nobody decided.
- A button says what happens: "Lưu thay đổi", not "OK". Dangerous ones stand apart and can be undone or ask first.
- In a row of fields, the button has the height of the fields.

## 6. Too many functions
A tool with ten buttons does not get ten buttons.
1. The one to three functions people came for stay in sight: run, stop, save, add. The owner may name them.
2. **All others go into one drop-down list** at the end of the row (what people call a combo box; in code an overflow menu). It has a name that says what is inside: "Chức năng", "Thao tác", "Thêm". Inside: what belongs together stands together, dangerous ones last, behind a line.
3. The row measures itself. As long as everything fits on one line, everything may be in sight; as soon as it does not, all but the main ones go into the list. **It never wraps to a second line and never scrolls sideways.**
4. In table rows: one action in sight at most, the others in a small list at the end of the row.
5. When rows are ticked, the functions for the ticked ones appear in the same place and say how many: "Đã chọn 12".

Filters follow the same rule: search and the most used one outside, the rest behind "Bộ lọc" with the number that is on.

### Large functions with small ones inside
Many functions are really parts of a larger one: "Khách hàng" opens and shows "Hạng thành viên", "Nhật ký", "Phiếu quà tặng" (nested navigation: a sidebar with collapsible groups).

1. **Find the ties first.** List all functions. Two belong together when they are about the same thing (customer, order, account), when one follows the other in the same job, or when the same person uses them in the same sitting. That two names sound alike, or that both are "settings", is no tie.
2. **Split only when it helps.** Few functions, or none that belong together: one flat list. A group with a single child is no group. A function used all day never hides inside one.
3. **The parent has the name of the thing**, in the words of the people who use it. Whoever reads only the parents can guess where everything is. "Khác" and "Quản lý chung" mean that nobody decided.
4. **Two levels, no third.** What would be a third becomes tabs or a filter on the page itself.
5. **It always shows where you are.** The current child is marked, its parent is open and marked too. Children are indented or hang on a line. The arrow says open or closed, and what someone opened stays open on the next page.
6. **Order:** daily work on top, reports and rare things below. Settings, sign out and the person's own account stand apart at the bottom.
7. **Narrower:** the sidebar becomes a strip of icons. Each icon shows its name on hover and focus, a parent opens its children beside it, a new message still shows as a dot. On a phone it becomes a menu behind one button, with the words, never icons alone.

**Menu or drop-down list?** The menu holds **places to go**. The list "Chức năng" holds **things to do** with what is on the screen now. Never mix them.

Arranging what was agreed is your work and needs no question. Adding, renaming or dropping a function the owner named is not yours to do: propose it at the start, or in the report.

## 7. From a wide screen to a narrow one
Draw the window slowly from wide to narrow. The page may change its form, but never break on the way.
- **Laptop (1280, 1366):** a table that fits at 1920 may push its buttons out of sight here. Names give way first, then side columns, then the table becomes cards.
- **Narrower:** fewer columns, then one. What stood beside goes below, or behind a button. The menu becomes a list. The order stays the order of importance.
- **Pressing a filter or a tab moves nothing else.** What stands around the list keeps its place, however long the names of the filters are.
- **Phone:** the main button within reach of the thumb. Nothing hides under the notch, the bottom bar or the keyboard. Use `dvh`/`svh` and `env(safe-area-inset-*)`.
- **The widths in between are where it breaks.** Large is fine, phone is fine, and at 1000px the logo lies under the menu, because the page still has its wide form and no longer has the room. Find the width where the row stops fitting with its longest words, and change the form **before** that. Better: let the row measure itself (`data-row` with `data-tools`).
- In a row, what may not be cut keeps its size: logo, name and main button `flex: none`. `min-width: 0` on a box whose words stay on one line does not make room, it lets the words run over the neighbour. Not enough room on a small phone? Then the second line under the name goes first, then the words of the button get shorter.
- **Shorter words on a small screen.** A title that ends in dots is no title: "Lịch hẹn bệnh nhân" becomes "Lịch hẹn".
- **What can be swiped sideways shows it:** the next piece is half in sight or the edge fades out.
- **On a phone the picture gets a clear part of its own.** No veil over all of it; words stand below or on its calm end.
- Change the form where **the content** stops fitting, not at the width of a certain phone. Where a part is used in places of different width, let it ask its own box (`@container`).

## 8. Clear and refined
- **Clear.** The first screen says in ordinary words what this is, for whom, and what to do first. Cover the logo: can a stranger still tell? No trade words without an explanation, no icon without its word unless everyone knows it.
- **Refined.** Few colours, each with one job. The accent stands only where someone should press or look. One family of icons. Lines, shadows and corners the same everywhere. When it is finished, take one thing away and see whether anyone misses it.
