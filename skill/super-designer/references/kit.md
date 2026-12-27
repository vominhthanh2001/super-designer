# The kit

`kit/kit.js` (one plain script, everything on `kit`) and `kit/kit.css` (lowest layer, no look; any rule of yours wins). Tested in Chrome and in Safari's engine. Do not edit or read them; this page is all you need.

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

## What the browser already has, and where it trips
| Instead of | Use | Watch |
|---|---|---|
| list box | `<select>`, or radio buttons for up to 6 | on phones the system picker opens, which is what people know |
| date picker | `<input type=date>`; radio buttons for the next few days | iPhones ignore `min`/`max`; the kit checks them. It shows the browser's order of day and month: repeat the chosen day in words with `kit.date` |
| menu, tooltip | `popover` | older iPhones do not close it on a tap outside: add a close button |
| scroll effects | `animation-timeline: view()` inside `@supports` | not everywhere: the page is complete without it |
| sideways swiping | `scroll-snap-type` | show the edge of the next one |
| charts | CSS bars, inline SVG | words in HTML beside it, or they shrink on a phone |
| sticky header | `position: sticky`, set `--bar` to its height | dies inside `overflow: hidden`; use `clip` |
| glass | a solid or half-clear ground | `backdrop-filter` over a scroller stutters |

If one of these *is* the thing people should remember, build your own. That is what the saved code is for.
