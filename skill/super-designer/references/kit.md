# The kit

`kit/kit.js` (one plain script, everything on `kit`) and `kit/kit.css` (lowest layer; any rule of yours wins). They bring the parts every product needs, without a look: that comes from the tokens you set. Do not edit or read them; this page is all you need.

## Give it the agreed look, once
```css
/* style.css: values from design.md, nothing here is a suggestion */
:root { --ink: ...; --ground: ...; --accent: ...; --on-accent: ...; --line: ...; --soft: ...; --radius: ...; }
```
Do not set `--page` in pixels: it grows with the window. Also there: `--tick` (size of check boxes), `--page` and `--side` (width of the content, distance to the window), `--control` (height of buttons and fields), `--gap`, `--cut` (how long a table value may get). Every part below follows. A filled button is a class of yours (`.main { background: var(--accent); color: var(--on-accent) }`), written once.

## Parts that need no extra HTML
| Write | You get |
|---|---|
| `<label><input type="checkbox"> Nhớ tôi</label>`, `type="radio"`, `type="range"` | own tick, round choice, slider. `role="switch"` on a checkbox makes a switch |
| `<select>`, `<input type="date">` | own list and calendar, by mouse, finger and keyboard. A day is written in the language of the page (31/12/2026), whatever language the browser speaks. Values, forms and `change` as always. `data-system` gives one back to the phone or computer |
| any scrolling box | own thin scroll bar |
| `<div data-tools data-more="Chức năng">` with buttons in it | one line, always. `data-main` on those that stay in sight; when the row is too short, all others go into one list with that name. `data-danger` comes last, behind a line. `data-tools="list"`: always the list (table rows) |
| `<table data-cut>`, or `data-cut` on any text | one line and three dots; the whole text on hover, focus or tap. `data-whole` on cells that are never cut (money, dates, status, buttons). `data-cut="2"`: two lines first |
| `data-frame` on the one box inside each section (header, first screen and footer too) | the same width and the same distance to both sides everywhere. The section itself carries ground and picture; look, padding and inner layout go on a box **inside** the frame |
| `<div data-cols style="--col: 20rem">` with cards | as many equal columns as fit, one on a phone. `--col` is the narrowest a card may get |
| `<header><div data-frame><div data-row>` logo, `<nav data-tools data-more="Menu">` with links, `<button>` `</div></div></header>` | a header that measures itself: the links go into one list the moment they no longer fit, at whatever width that is. No media query for it |
| `<button>` | small, words on one line, a larger reach for fingers |

```html
<div data-tools data-more="Chức năng"><button data-main data-do="run">Chạy</button><button data-main data-do="stop">Dừng</button><button data-do="copy">Nhân bản</button><button data-do="export">Xuất Excel</button><button data-danger data-do="drop">Xóa</button></div>
```
The buttons in the list are the same ones: `data-do` and `data-open` go on working. A button's own `::after` is taken by its reach; draw with `::before`.

## Data, forms, messages

```html
<ul id="list"></ul>
<form data-do="order"><label>Tên <input name="who" required data-need="Cho xin cái tên"></label> <button>Đặt</button></form>
<button data-open="#cart">Giỏ</button> <dialog id="cart">... <button data-close>Đóng</button></dialog>
```
```js
// data.js, loaded by every page: one store, also between tabs, so the workplace sees an order at once
const shop = kit.store('dieu-sao', () => ({ items: [...], orders: [{ id: 1, day: kit.day(-2) }] }));   // JSON only; days relative to today

// page.js
kit.view('#list', () => kit.html`${shop.state.items.map(i => kit.html`<li data-key=${i.id}>${i.name} <button data-do="drop" data-id=${i.id}>Bỏ</button></li>`)}`, shop);
kit.act({
  drop({ id }) { kit.say('Đã bỏ', shop.change(s => { s.items = s.items.filter(i => i.id != id); })); },   // says it and offers undo
  async order(fields, form) { shop.change(s => s.orders.push({ ...fields, id: Date.now() })); location.href = 'xong.html?id=...'; },
});
```

| | |
|---|---|
| `kit.store(name, seed, version)` | `.state`, `.change(fn)` returns undo, `.on(fn)`, `.reset()`. Raise the version when the shape changes. Without storage the tab carries it from page to page |
| `` kit.html`...` `` | escapes every value; arrays, `false` and `null` just work; quote attributes that may hold spaces |
| `kit.view(el, draw, ...stores)` | paints now and after every change; keeps focus, typing, open details. Returns `paint()` for things outside the store. `data-key` on rows; `data-keep` on what it must not touch (canvas, video, map) |
| `kit.act({ name(data, el) })` | `data-do="name"` on a button, a form (checked first, `data` = its fields), a field (`data-live`: while typing). A second press waits; a date being typed counts once |
| forms | `required`, `min`, `max`, `type=tel/email/date/number`; own words with `data-need`, `data-wrong`; `kit.complain(field, text)` for what only you know |
| `kit.open(el)`, `kit.close(el)`, `await kit.ask(text)` | dialogs; `data-firm` when a tap outside must not close; `ask` instead of `confirm()` |
| `kit.say(text, undo)` | one line about what happened, never on top of what was pressed |
| `kit.day(n)`, `date`, `time`, `daysTo`, `money`, `num`, `has(text, query)`, `kit.query.id` | local days, Vietnamese formats (or `<html lang>`), search without accents, the address |
| `kit.canvas(el, (g, w, h, t, dt) => ...)`, `kit.loop(el, (t, dt) => ...)` | a living scene: sharp, stops off screen (`canvas` repaints all of it, so keep it small; for something large paint once and move layers in `loop`), one finished picture for reduced motion (`data-still-at` seconds) |
| `kit.seen(q, fn)`, `kit.move(fn)`, `kit.still` | when it comes into view; carry things across a change; is motion unwanted? |

**Pages are files:** `index.html`, `don.html?id=7`, `admin/index.html`. Reload, back button, sharing and apps then work without a router. Link to `admin/index.html`, not to `admin/`: then a client can also open it with a double click. `@view-transition { navigation: auto; }` lets browsers that can carry the picture across.

**Hide something until it appears** only under `.kit` (`.kit .rise:not(.seen)`), so that a page whose script failed still shows everything.

**With React, Vue or Svelte:** keep the stack; `kit.css`, the formats, `canvas`, `say` and `ask` work beside it, and a store subscribes with `useSyncExternalStore(shop.on, () => shop.state)`.

**With Rust front ends (Leptos, Dioxus, Yew):** `kit.css` works as it is, and so do `data-tools`, `data-cut`, `<select>` and dates, because `kit.js` watches the page; load it once in `index.html`.

## Where the browser trips
| | |
|---|---|
| sticky header | `position: sticky`, set `--bar` to its height. Dies inside `overflow: hidden`; use `clip` |
| sideways swiping | `scroll-snap-type`, and show the edge of the next one |
| charts | CSS bars or inline SVG, words in HTML beside it, or they shrink on a phone |
| scroll effects | `animation-timeline: view()` inside `@supports`; the page is complete without it |
| `position: fixed` | breaks inside anything with a `transform` |
