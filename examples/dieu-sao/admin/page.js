let query = '';
const form = document.querySelector('#walk form'), F = form.elements, live = () => shop.state.orders.filter((o) => o.step < 5 && !o.cancelled).sort((a, b) => a.due.localeCompare(b.due));
const when = (o) => { const n = kit.daysTo(o.due); return n < 0 ? `trễ ${-n} ngày` : n === 0 ? 'hôm nay' : n === 1 ? 'mai lấy' : `còn ${n} ngày`; };

kit.view('#today', () => { const l = live(), o = l[0]; return o ? kit.html`Trên bàn có ${l.length} con. Làm trước: <b>${kiteOf(o).name}</b> của ${o.who}, ${when(o)}.` : 'Bàn trống. Vót tre để dành thôi.'; }, shop);

const paint = kit.view('#bench', () => {
  const l = (query ? [...live(), ...shop.state.orders.filter((o) => o.step > 4 || o.cancelled)] : live()).filter((o) => kit.has(`${o.id} ${o.who} ${o.phone} ${kiteOf(o).name}`, query));
  if (!l.length) return kit.html`<p class="none">${query ? `Không có phiếu nào khớp “${query}”.` : 'Chưa có phiếu nào.'}</p>`;
  return l.map((o) => { const k = kiteOf(o); return kit.html`<article data-key="${o.id}" class="${o.step < 5 && !o.cancelled && kit.daysTo(o.due) < 0 ? 'late' : ''}" style="--w:${k.span / 5.2}">
    <canvas data-key="c${o.id}-${o.step}" data-keep data-kite="${o.kite}" data-made="${Math.min(o.step, 4)}" data-tubes="${fluteOf(o).notes.length}" role="img" aria-label="${o.step ? 'Đã xong: ' + STEPS[o.step - 1] : 'Chưa bắt đầu'}"></canvas>
    <div class="who"><h3>${o.who}</h3><p>Phiếu ${o.id}. ${k.name} ${kit.num(k.span, 1)} m, ${fluteOf(o).name.toLowerCase()}</p><p><a href="tel:${o.phone}">${o.phone.replace(/(\d{4})(\d{3})/, '$1 $2 ')}</a>, ${kit.money(priceOf(o))}</p></div>
    <div class="do">${o.cancelled || o.step > 4 ? kit.html`<p><b>${o.cancelled ? 'Khách đã hủy' : 'Đã giao'}</b><br>hẹn ${day(o.due)}</p>` : kit.html`<p><b>${when(o)}</b><br>${day(o.due)}</p><button type="button" class="main" data-do="next" data-id="${o.id}">${o.step === 4 ? 'Đã giao cho khách' : 'Xong: ' + STEPS[o.step].toLowerCase()}</button>`}</div>
  </article>`; });
}, shop);

kit.view('#kinds', () => KITES.map((k) => { const off = shop.state.paused.includes(k.id); return kit.html`<label data-key="${k.id}"><input type="checkbox" data-do="season" data-id="${k.id}" ${off ? '' : 'checked'}> <span>${k.name} ${kit.num(k.span, 1)} m</span> <small>${off ? 'đang nghỉ, khách không đặt được' : `nhận làm, ${k.days} ngày`}</small></label>`; }), shop);

function fit() {
  const open = KITES.filter((k) => !shop.state.paused.includes(k.id)), was = F.kite.value;
  F.kite.innerHTML = open.map((k) => `<option value="${k.id}">${k.name} ${kit.num(k.span, 1)} m</option>`).join(''); if (open.some((k) => k.id === was)) F.kite.value = was;
  const k = kiteOf({ kite: F.kite.value }), f = F.flute.value;
  const ok = FLUTES.filter((x) => x.notes.length < 5 || k.span >= 3); F.flute.innerHTML = ok.map((x) => `<option value="${x.id}">${x.name}</option>`).join(''); if (ok.some((x) => x.id === f)) F.flute.value = f;
  F.due.min = soonest(k); F.due.max = LAST; if (!F.due.value || F.due.value < F.due.min) F.due.value = F.due.min;
}
kit.act({
  find({ value }) { query = value; paint(); hang(); },
  next({ id }) { const o = shop.state.orders.find((x) => x.id === +id); kit.say(o.step === 4 ? `Đã giao phiếu ${id}` : `Phiếu ${id} xong: ${STEPS[o.step].toLowerCase()}`, change(id, (x) => { x.step++; })); },
  season({ id, checked }) { const k = kiteOf({ kite: id }); kit.say(checked ? `Nhận làm lại ${k.name}` : `${k.name} nghỉ làm, trang khách đã đổi`, shop.change((s) => { s.paused = checked ? s.paused.filter((x) => x !== id) : [...s.paused, id]; })); },
  fit,
  write(f, el) { const id = place(f); el.reset(); fit(); kit.close('#walk'); kit.say(`Phiếu ${id} đã nằm trên bàn`); document.querySelector(`[data-key="${id}"]`)?.scrollIntoView({ block: 'center', behavior: kit.still ? 'auto' : 'smooth' }); },
});
shop.on(() => { fit(); hang(); }); fit(); hang();
