# Parts (components)

A part is something the product shows more than once: a button, a price, a customer card, a table row. **Written once, used everywhere.** That keeps the look the same, makes a fix reach every page, and saves output.

## Before writing any HTML
Stop at the first yes:
1. Is it in the project already? Use it.
2. Is it in the kit ([kit.md](./kit.md)), or in the library this project already uses? Use it.
3. Will it appear twice, or once in a list? Write the part first, then use it.
4. Only then write it in place.

A list is **one** row and its data, never ten written rows. Header, footer and menu are one part for all pages. If you paste and change three words, stop: that is a part with three values.

## How a part is built
1. **One job, one name.** The name says what it is (`OrderRow`), not how it looks (`BlueBox`).
2. **Behaviour, look and data are three things.** Behaviour (opening, keyboard, focus) knows nothing about colours. Look comes from tokens. Data comes in from outside; a part does not fetch it or know which page it is on.
3. **Pieces instead of switches.** Something larger is put together from named pieces: a dialog has a title, content and actions, and the page fills them. A part with `isAdmin`, `isSmall2` and `hideFooter` wants to be two parts.
4. **Few values, and only what to show:** size, tone, content. A value that says *who* is using the part is a warning sign.
5. **Everything it can be is there from the start:** normal, under the mouse, in focus, pressed, off, loading, empty, wrong, too long.
6. **It fits wherever it is put.** It takes the width it is given and brings no outer margin; the parent sets the distance.
7. **It stays the real element.** A button is a `<button>`, a tick is an `<input type="checkbox">` with its own look. Keyboard, forms and screen readers then work by themselves.
8. **Looks come from tokens.** A colour, a corner or a distance typed into a part is a fault.

## When to make one, and when not
Buttons, fields, dialogs, lists, tables, formats for money and dates: at once, everything uses them. For the rest, wait until the same thing appears for the same reason. Two things that only look alike today but will change for different reasons stay two. A wrong shared part costs more than a little repetition.

## Where they live
Small to large, and a larger one is only made of smaller ones: **tokens -> basic parts** (button, field, tick, list) **-> parts of the trade** (order row, account card) **-> areas** (order table with its functions) **-> pages**. A page puts areas in order and has almost no look of its own. What only one page uses lives beside that page; it moves to the shared place when a second page needs it. In any stack: the project's existing folders win.

## Nothing drawn by Windows or the browser
| Never as it comes | Instead |
|---|---|
| check box, round choice, switch, slider | the real element with its own look |
| `<select>` list, date picker | the real element, own list and calendar |
| scroll bar | thin, in the colours of the product. On iPhones the system draws it and no page can change that |
| `alert`, `confirm`, `prompt` | own dialog |
| `title="..."` as a hint | own small panel, which a finger can open too |
| the bubble "Please fill out this field" | own words under the field |
| file button, number arrows, blue focus ring | own look; the focus stays clearly visible |

The kit does all of these. In React, Vue, Svelte or Rust (Leptos, Dioxus, Yew) take an unstyled library that the project has or the customer agrees to, or carry the kit's rules over into the project's own parts.

## Where these rules come from
From the libraries that are used most, by weekly installs and not by stars (npm, counted 8 to 14 December 2026: Base UI 35.5 million, shadcn 19.1, MUI 16.0, React Aria 9.0, Ant Design 5.8; installs also count machines and packages that bring others along, so they show how widespread something is, not how many people chose it):
- **Radix, Base UI, React Aria:** behaviour without a look, a part made of named pieces, the page may exchange the element.
- **shadcn/ui:** the parts belong to the project and take their look from tokens.
- **MUI, Ant Design:** one set of tokens for a whole product; tables, filters and actions that go on working with real amounts of data.
- **Carbon (IBM), Fiori (SAP), PatternFly (Red Hat):** the main actions in sight, the others in a list, dangerous ones last and apart.

And from people whose work others build on: **Brad Frost** (large parts made of small ones), **Kent C. Dodds** and **Sandi Metz** (do not share too early; repeating is cheaper than sharing the wrong thing), **Nathan Curtis** (open places in a part instead of ever more switches).

These are ideas to follow, not looks to copy.
