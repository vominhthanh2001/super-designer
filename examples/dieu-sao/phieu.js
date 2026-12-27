let asked = kit.query.id ? { id: +kit.query.id } : null;
const CALL = kit.html`<a href="tel:0000000338">0000 000 338</a>`, form = document.querySelector('form');
const head = (mine) => { const fresh = asked?.id && kit.query.moi && mine[0] && !mine[0].cancelled; document.querySelector('#title').textContent = fresh ? 'Xưởng đã nhận' : asked?.id && mine[0]?.cancelled ? 'Phiếu này đã hủy' : 'Diều làm tới đâu rồi?'; form.hidden = !!fresh; };

const paint = kit.view('#tickets', () => {
  if (!asked) return head([]), '';
  const mine = shop.state.orders.filter((o) => (asked.id ? o.id === asked.id : o.phone === asked.phone)).sort((a, b) => a.step - b.step || b.id - a.id);
  head(mine);
  if (!mine.length) return kit.html`<p style="margin-top:28px">Không có phiếu nào ${asked.id ? `số ${asked.id}` : `với số ${asked.phone}`}. Gọi xưởng ${CALL}, có khi lúc ghi nghe nhầm một số.</p>`;
  return mine.map((o) => { const k = kiteOf(o), free = o.step < 2 && !o.cancelled, left = kit.daysTo(o.due); return kit.html`<article class="ticket" data-key="${o.id}">
    <canvas data-key="c${o.id}-${o.step}" data-keep data-kite="${o.kite}" data-made="${Math.min(o.step, 4)}" data-tubes="${fluteOf(o).notes.length}" role="img" aria-label="${STEPS[Math.max(0, o.step - 1)]}"></canvas>
    <h2>Phiếu ${o.id}: ${k.name} ${kit.num(k.span, 1)} m, ${fluteOf(o).name.toLowerCase()}</h2>
    <p>${o.who}. ${o.cancelled ? 'Xưởng không làm con này nữa, bạn không phải trả gì.' : kit.html`${o.step > 4 ? 'Đã lấy' : 'Hẹn lấy'} ${day(o.due)}${o.step > 4 ? '' : left > 0 ? `, còn ${left} ngày` : left ? `, trễ ${-left} ngày, xưởng xin lỗi và sẽ gọi` : ', hôm nay'}. ${o.step > 4 ? 'Đã trả' : 'Trả khi lấy'} ${kit.money(priceOf(o))}.`}</p>
    ${!o.cancelled && kit.html`<ol class="way">${STEPS.map((s, i) => kit.html`<li class="${i < o.step ? 'on' : ''}">${s}</li>`)}</ol>`}
    ${free ? kit.html`<div class="acts"><label>Đổi ngày lấy <input type="date" value="${o.due}" min="${soonest(k)}" max="${LAST}" data-do="move" data-id="${o.id}"></label><button type="button" data-do="cancel" data-id="${o.id}">Hủy phiếu này</button></div>` : o.step < 5 && !o.cancelled ? kit.html`<p>Giấy đã phất lên khung nên không hủy được nữa. Cần đổi ngày thì gọi xưởng ${CALL}.</p>` : ''}
  </article>`; });
}, shop);
const show = () => { paint(); hang(); };
shop.on(() => hang()); hang();
kit.act({
  find({ phone: p }) { asked = { phone: phone(p) }; show(); document.querySelector('#tickets').scrollIntoView({ block: 'start', behavior: kit.still ? 'auto' : 'smooth' }); },
  move({ id, value }, el) {
    const o = shop.state.orders.find((x) => x.id === +id), first = soonest(kiteOf(o));
    if (!value || value < first) { el.value = o.due; return kit.complain(el, `Sớm nhất là ${day(first)}, giấy và keo cần từng ấy ngày để khô`); }
    if (value > LAST) { el.value = o.due; return kit.complain(el, `Xưởng chỉ hẹn trước một năm, tới ${day(LAST)}`); }
    kit.say(`Đổi sang ${day(value)}`, change(id, (x) => { x.due = value; }));
  },
  async cancel({ id }) { if (await kit.ask(`Hủy phiếu ${id}? Xưởng sẽ dừng làm con này.`, 'Hủy phiếu', 'Giữ lại')) kit.say(`Đã hủy phiếu ${id}`, change(id, (o) => { o.cancelled = true; })); },
});
