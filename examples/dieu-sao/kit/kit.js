/* Super-Designer kit: what every product needs and nobody should write twice.
   No look, no dependencies, no build step. A plain script, so it runs from any server, a double click
   or an app's WebView:  <script src="kit.js"></script>  before your own script. All of it is on `kit`. */
(() => {
  'use strict';
  const kit = (window.kit = {}), doc = document, root = doc.documentElement;
  const all = (q, el = doc) => (typeof q === 'string' ? [...el.querySelectorAll(q)] : q instanceof Element ? [q] : [...q]);
  const LOCALE = !root.lang || root.lang.startsWith('vi') ? 'vi-VN' : root.lang;
  const words = Object.assign({ yes: 'Đồng ý', no: 'Thôi', undo: 'Hoàn tác', need: 'Mục này cần điền', wrong: 'Chưa đúng, xem lại giúp', phone: 'Số điện thoại gồm 10 số, bắt đầu bằng 0', email: 'Email chưa đúng, ví dụ ten@gmail.com', min: 'Ít nhất là ', max: 'Nhiều nhất là ', from: 'Sớm nhất là ', till: 'Muộn nhất là ' }, LOCALE === 'vi-VN' ? {} : { yes: 'Yes', no: 'Cancel', undo: 'Undo', need: 'Please fill this in', wrong: 'Please check this', phone: 'Please check the phone number', email: 'Please check the email address', min: 'At least ', max: 'At most ', from: 'From ', till: 'Until ' });
  let stale = () => {}; // an offered undo goes away when something newer happens
  kit.words = words; // change any of them to the product's own voice

  // ---- Days, money, search. Local days: toISOString() gives yesterday in Vietnam before 7 in the morning
  const fmt = (o, k = JSON.stringify(o)) => (fmt[k] ||= new Intl.DateTimeFormat(LOCALE, o));
  const toDate = (d) => (d instanceof Date ? d : /^\d{4}-\d\d-\d\d$/.test(d) ? new Date(...d.split('-').map((x, i) => x - (i === 1))) : new Date(d));
  kit.iso = (d = new Date()) => { d = toDate(d); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
  kit.day = (n = 0, from = new Date()) => { const d = toDate(from); return kit.iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
  kit.date = (d, o) => fmt(o || { weekday: 'long', day: 'numeric', month: 'numeric', ...(Math.abs(kit.daysTo(d)) > 300 && { year: 'numeric' }) }).format(toDate(d)); // a far day needs its year
  kit.time = (d) => fmt({ hour: '2-digit', minute: '2-digit', hour12: false }).format(toDate(d));
  kit.daysTo = (d) => Math.round((toDate(kit.iso(d)) - toDate(kit.day())) / 864e5);
  kit.num = (n, digits = 0) => new Intl.NumberFormat(LOCALE, { maximumFractionDigits: digits }).format(n);
  kit.money = (n, currency = 'VND') => new Intl.NumberFormat(LOCALE, { style: 'currency', currency, maximumFractionDigits: currency === 'VND' ? 0 : 2 }).format(n);
  kit.plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
  kit.has = (text, query) => kit.plain(query).split(/\s+/).every((w) => kit.plain(text).includes(w));
  kit.query = Object.fromEntries(new URLSearchParams(location.search));

  // ---- One store for all pages and tabs. Works on without storage; seed dates never go stale
  kit.store = (name, seed, version = 1) => {
    const key = `${name}@${version}`, copy = (x) => JSON.parse(JSON.stringify(x)), ears = new Set();
    const fresh = () => ({ state: copy(typeof seed === 'function' ? seed() : seed), day: kit.day(), touched: false });
    const bag = () => { try { return JSON.parse(window.name)?.kit || {}; } catch { return {}; } }; // storage refused: the tab carries it from page to page
    const get = () => { try { return localStorage.getItem(key); } catch { return bag()[key]; } };
    const read = () => { try { const s = JSON.parse(get()); return s && (s.touched || s.day === kit.day()) ? s : null; } catch { return null; } };
    const write = () => { try { localStorage.setItem(key, JSON.stringify(now)); } catch { window.name = JSON.stringify({ kit: { ...bag(), [key]: JSON.stringify(now) } }); } };
    const tell = () => ears.forEach((f) => f(now.state));
    let now = read() || fresh();
    addEventListener('storage', (e) => { if (e.key === key || e.key === null) { stale(); now = read() || fresh(); tell(); } });
    addEventListener('pageshow', (e) => { if (e.persisted) { now = read() || now; tell(); } }); // back button brings an old page
    return {
      get state() { return now.state; },
      change(fn) { // returns an undo that only takes back this change while it is still the last one
        const before = now, next = copy(now.state);
        fn(next); stale();
        now = { ...now, state: next, touched: true };
        const mine = now; write(); tell();
        return () => { if (now !== mine) return false; now = { ...before, touched: true }; write(); tell(); return true; };
      },
      on(fn) { ears.add(fn); return () => ears.delete(fn); },
      reset() { now = fresh(); write(); tell(); },
    };
  };

  // ---- Text into the page, always escaped; a repaint keeps focus, typing, open dialogs and running animations
  class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
  const put = (v) => (v == null || typeof v === 'boolean' ? '' : Array.isArray(v) ? v.map(put).join('') : v instanceof Safe ? v.s : String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt()};`));
  kit.html = (t, ...v) => new Safe(t.reduce((a, s, i) => a + put(v[i - 1]) + s));
  const name = (n) => (n.nodeType === 1 && (n.dataset?.key || n.id)) || null;
  const OWN = { DIALOG: ['open'], DETAILS: ['open'] }; // the browser changes these, not the page
  const same = (a, b) => {
    if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    if (a.dataset?.keep !== undefined) return;
    const was = { v: a.getAttribute('value'), c: a.hasAttribute('checked'), t: a.tagName === 'TEXTAREA' && a.textContent, s: a.tagName === 'SELECT' && a.querySelector('[selected]')?.value };
    for (const { name: n, value } of [...b.attributes]) if (a.getAttribute(n) !== value) a.setAttribute(n, value);
    for (const { name: n } of [...a.attributes]) if (!b.hasAttribute(n) && !OWN[a.tagName]?.includes(n)) a.removeAttribute(n);
    kids(a, b);
    if (a.matches('input,textarea,select')) { // only when the page itself wants another value; never under the user's fingers
      if (/^(checkbox|radio)$/.test(a.type)) { if (was.c !== a.hasAttribute('checked')) a.checked = a.hasAttribute('checked'); return; }
      if (a === doc.activeElement && a.tagName !== 'SELECT') return;
      if (a.tagName === 'SELECT') { const s = a.querySelector('[selected]')?.value; if (s !== was.s && s !== undefined) a.value = s; } else if (a.tagName === 'TEXTAREA') { if (was.t !== a.textContent) a.value = a.textContent; } else if (was.v !== a.getAttribute('value')) a.value = a.getAttribute('value') || '';
    }
  };
  const kids = (a, b) => {
    const keyed = new Map([...a.childNodes].filter(name).map((n) => [name(n), n]));
    let at = a.firstChild;
    for (const n of [...b.childNodes]) {
      const k = name(n); let m = k ? keyed.get(k) : at;
      if (!k) while (m && (name(m) || m.nodeName !== n.nodeName)) m = m.nextSibling;
      if (!m || m.nodeName !== n.nodeName) { a.insertBefore(n, at); continue; }
      if (m === at) at = at.nextSibling; else a.insertBefore(m, at);
      same(m, n);
    }
    while (at) { const gone = at; at = at.nextSibling; gone.remove(); }
  };
  kit.view = (el, draw, ...stores) => { // draw() returns kit.html`...`; painted now and after every change of the stores
    const [box] = all(el);
    if (!box) return () => {};
    const paint = () => { const t = doc.createElement('template'); t.innerHTML = put(draw()); kids(box, t.content); };
    stores.forEach((s) => s.on(paint));
    paint();
    return paint;
  };

  // ---- <button data-do="add" data-id="7"> or <form data-do="order"> calls act({ add({ id }, el), order(fields, form) })
  const acts = {}, busy = new WeakSet(), late = new WeakMap();
  const TYPED = /^(date|time|month|week|datetime-local)$/; // browsers report every keystroke in these
  kit.act = (map) => Object.assign(acts, map);
  const clear = (f) => { f.removeAttribute('aria-invalid'); f._note?.remove(); f._note = null; };
  const complain = (f, text) => {
    clear(f);
    const p = (f._note = doc.createElement('p')), id = `say-${f.name || f.id || Math.random().toString(36).slice(2)}`;
    Object.assign(p, { id, className: 'kit-wrong', textContent: text });
    p.setAttribute('role', 'alert');
    f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', id);
    const group = f.type === 'radio' && f.closest('fieldset');
    const box = group || f.closest('label'); // inside, so that it never becomes a cell of its own in a grid
    box ? box.append(p) : f.after(p);
  };
  const fault = (f) => {
    const v = f.validity, val = typeof f.value === 'string' ? f.value.trim() : '';
    if (f.disabled || f.type === 'hidden' || f.type === 'submit') return '';
    if (v.valueMissing || (f.required && f.type !== 'checkbox' && f.type !== 'radio' && !val)) return f.dataset.need || words.need;
    if (f.type === 'tel' && val && !/^(0|\+?84)\d{9,10}$|^\+(?!84)\d{7,14}$/.test(val.replace(/[\s.()-]/g, ''))) return f.dataset.wrong || words.phone;
    if (val && f.min && (f.type === 'number' ? +val < +f.min : val < f.min)) return f.dataset.wrong || (f.type === 'date' ? words.from + kit.date(f.min) : words.min + f.min); // iPhones ignore min and max on dates
    if (val && f.max && (f.type === 'number' ? +val > +f.max : val > f.max)) return f.dataset.wrong || (f.type === 'date' ? words.till + kit.date(f.max) : words.max + f.max);
    return v.valid ? '' : f.dataset.wrong || (f.type === 'email' ? words.email : words.wrong);
  };
  const right = (form) => {
    const bad = [...form.elements].filter((f, i, l) => f.validity && f.tagName !== 'FIELDSET' && (f.type !== 'radio' || l.findIndex((x) => x.name === f.name) === i)).map((f) => [f, fault(f)]).filter(([f, t]) => (t ? (complain(f, t), true) : (clear(f), false)));
    if (!bad.length) return true;
    bad[0][0].focus({ preventScroll: true }); bad[0][0].scrollIntoView({ block: 'center', behavior: kit.still ? 'auto' : 'smooth' });
    return false;
  };
  kit.complain = (f, text) => { complain(f, text); f.focus(); }; // for what only the product can know: sold out, taken, too late
  const run = async (e) => {
    const el = e.target.closest?.('[data-do]');
    if (e.type === 'input' && e.target._note) clear(e.target);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    const kind = el.matches('form') ? 'submit' : el.matches('input,select,textarea') ? (el.dataset.live !== undefined ? 'input' : 'change') : 'click';
    if (e.type !== kind) return;
    if (kind === 'submit' || (el.tagName === 'A' && /^#?$/.test(el.getAttribute('href') || ''))) e.preventDefault();
    if (kind === 'submit' && !right(el)) return;
    if (kind === 'change' && TYPED.test(el.type) && e.type === 'change' && !e.settled) {
      const go = () => { clearTimeout(late.get(el)?.t); if (!late.delete(el)) return; el.removeEventListener('blur', go); run({ type: 'change', target: el, settled: true }); };
      if (late.has(el)) clearTimeout(late.get(el).t); else el.addEventListener('blur', go);
      late.set(el, { t: setTimeout(go, 900) });
      return;
    }
    const f = acts[el.dataset.do];
    if (!f) return console.error(`kit: nothing is called "${el.dataset.do}"`);
    if (busy.has(el)) return; // a second press while the first is still working
    busy.add(el); el.setAttribute('aria-busy', 'true');
    if (el._note) clear(el);
    try { await f(kind === 'submit' ? Object.fromEntries(new FormData(el)) : { ...el.dataset, value: el.value, checked: el.checked }, el, e); if (kind === 'submit') await new Promise((r) => setTimeout(r, 900)); /* a double click, or the next page still loading */ } finally { busy.delete(el); el.removeAttribute('aria-busy'); }
  };
  ['click', 'submit', 'change', 'input'].forEach((t) => doc.addEventListener(t, run));
  // the browser's own bubbles speak another language and are missing in some apps
  ['click', 'keydown'].forEach((t) => doc.addEventListener(t, (e) => { const f = e.target.closest?.('form[data-do]'); if (f) f.noValidate = true; }, true));

  // ---- Layers: <button data-open="#cart">, <button data-close>. The browser keeps focus, Escape and the layer on top
  kit.open = (el) => { const [d] = all(el); if (d && !d.open) { d._from = doc.activeElement; d.showModal ? d.showModal() : d.setAttribute('open', ''); } return d; };
  kit.close = (el) => { const [d] = all(el); if (d?.open) d.close ? d.close() : d.removeAttribute('open'); };
  doc.addEventListener('click', (e) => {
    const o = e.target.closest?.('[data-open]'), c = e.target.closest?.('[data-close]'), d = e.target;
    if (o) { if (o.tagName === 'A') e.preventDefault(); kit.open(o.dataset.open); }
    if (c) kit.close(c.dataset.close || c.closest('dialog'));
    if (d.tagName === 'DIALOG' && d.dataset.firm === undefined) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) kit.close(d); }
  });
  const top = () => all('dialog[open]').pop() || doc.body; // whatever is outside an open dialog cannot be pressed
  kit.ask = (text, yes = words.yes, no = words.no) => new Promise((done) => { // instead of confirm(), which apps leave out
    const d = doc.createElement('dialog');
    d.className = 'kit-ask';
    d.innerHTML = put(kit.html`<p>${text}</p><footer><button type="button" data-close>${no}</button><button type="button" value="yes">${yes}</button></footer>`);
    d.querySelector('[value=yes]').onclick = () => { d.returnValue = 'yes'; d.close('yes'); };
    d.addEventListener('close', () => { done(d.returnValue === 'yes'); d.remove(); });
    doc.body.append(d); kit.open(d);
  });
  const bar = Object.assign(doc.createElement('div'), { className: 'kit-say' }); let timer;
  bar.setAttribute('role', 'status');
  const hush = () => { clearTimeout(timer); stale = () => {}; bar.replaceChildren(); };
  const rest = (ms) => { clearTimeout(timer); timer = setTimeout(() => (bar.matches(':hover, :focus-within') ? rest(ms) : hush()), ms); };
  kit.say = (text, undo, label = words.undo) => { // one line about what just happened; undo is what store.change() gave back
    if (bar.parentNode !== top()) top().append(bar);
    hush();
    const at = doc.activeElement?.getBoundingClientRect();
    bar.classList.toggle('up', !!at && doc.activeElement !== doc.body && at.bottom > innerHeight - 130 && at.top < innerHeight); // never on top of what was just pressed
    bar.innerHTML = put(kit.html`<span>${text}</span>${undo && kit.html`<button type="button">${label}</button>`}`);
    if (undo) { stale = hush; bar.querySelector('button').onclick = () => { hush(); undo(); }; }
    rest(undo ? 8000 : 4500);
  };
  addEventListener('DOMContentLoaded', () => doc.body.append(bar)); // a screen reader only follows a line that was already there

  // ---- Movement that stops when nobody sees it
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  Object.defineProperty(kit, 'still', { get: () => calm.matches });
  kit.seen = (q, fn = (el) => el.classList.add('seen'), at = '0px 0px -12% 0px') => { // once, when it comes into view
    if (!('IntersectionObserver' in window)) return all(q).forEach(fn);
    const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); fn(x.target); } }), { rootMargin: at });
    all(q).forEach((el) => io.observe(el));
  };
  kit.loop = (el, draw) => { // draw(seconds, step): only while on screen; one finished picture for people who want it still
    const [box] = all(el); let on = false, id = 0, t = 0, last = 0;
    if (!box) return () => {};
    const tick = (n) => { const dt = Math.min(0.05, last ? (n - last) / 1000 : 0.016); last = n; t += dt; draw(t, dt); id = requestAnimationFrame(tick); };
    const set = () => { cancelAnimationFrame(id); last = 0; if (on && !doc.hidden && !kit.still) id = requestAnimationFrame(tick); else if (kit.still && on) draw(+(box.dataset.stillAt || 3), 0); };
    const io = new IntersectionObserver(([x]) => { on = x.isIntersecting; set(); }); io.observe(box);
    doc.addEventListener('visibilitychange', set); calm.addEventListener?.('change', set);
    return () => { cancelAnimationFrame(id); io.disconnect(); doc.removeEventListener('visibilitychange', set); };
  };
  kit.canvas = (el, draw) => { // draw(ctx, width, height, seconds, step) in CSS pixels, sharp but never more than 1.5x
    const [c] = all(el), g = c?.getContext('2d'); let w = 0, h = 0, last = kit.still ? +(c.dataset.stillAt || 3) : 0;
    if (!g) return () => {};
    const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5); w = c.clientWidth; h = c.clientHeight; c.width = Math.round(w * k); c.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0); if (w) draw(g, w, h, last, 0); };
    new ResizeObserver(size).observe(c);
    return kit.loop(c, (t, dt) => { last = t; if (w) draw(g, w, h, t, dt); });
  };
  kit.move = (fn) => { // change the page and let the browser carry things over; a plain change where it cannot
    if (kit.still || !doc.startViewTransition) return void fn();
    doc.startViewTransition(fn).ready.catch(() => {}); // interrupted by the next one: fine
  };
  root.classList.add('kit');
})();
