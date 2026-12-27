const form = document.querySelector('form'), big = document.querySelector('#big'), due = form.elements.due;
const open = () => KITES.filter((k) => !shop.state.paused.includes(k.id)), fits = (k, f) => f.notes.length < 5 || k.span >= 3;
const asked = KITES.find((k) => k.id === kit.query.kite), pick = { kite: asked && open().includes(asked) ? asked.id : null, flute: null };
let gone = asked && !pick.kite ? asked : null; // chosen, and then the workshop stopped making it

const paint = kit.view('#choice', () => kit.html`
  ${gone && kit.html`<p class="sum" role="alert">${gone.name} vừa nghỉ làm${gone.rest ? ', ' + gone.rest : ''}. Bạn chọn con khác giúp nhé.</p>`}
  <fieldset><legend>Con diều</legend>${KITES.map((k) => { const off = !open().includes(k); return kit.html`<label class="pick" data-key="${k.id}"><input type="radio" name="kite" required data-need="Chọn một con diều" value="${k.id}" data-do="kite" ${pick.kite === k.id ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${k.name}, ${kit.num(k.span, 1)} m</span><span>${kit.money(k.price)}</span><small>${off ? resting(k) : `Làm ${k.days} ngày`}</small></label>`; })}</fieldset>
  <fieldset style="margin-top:30px"><legend>Bộ sáo</legend>${FLUTES.map((f) => { const ok = !pick.kite || fits(kiteOf(pick), f); return kit.html`<label class="pick" data-key="${f.id}"><input type="radio" name="flute" required data-need="Chọn tiếng cho diều" value="${f.id}" data-do="flute" ${pick.flute === f.id ? 'checked' : ''} ${ok ? '' : 'disabled'}><span>${f.name}</span><span>${kit.money(f.price)}</span><small>${ok ? f.note : `${kiteOf(pick).name} không cõng nổi, cần diều từ 3 m`}</small></label>`; })}</fieldset>`, shop);

function show() {
  if (pick.kite && !open().some((k) => k.id === pick.kite)) { gone = kiteOf(pick); pick.kite = null; }
  const k = kiteOf(pick), f = fluteOf(pick); if (k && f && !fits(k, f)) pick.flute = null;
  paint();
  Object.assign(big.dataset, { kite: (k || KITES[0]).id, made: !k ? 1 : pick.flute ? 3 : 2, tubes: fluteOf(pick)?.notes.length || 0 }); hang();
  due.min = k ? soonest(k) : kit.day(9); due.max = LAST; if (k && (!due.value || due.value < due.min)) due.value = due.min;
  document.querySelector('#sum').innerHTML = !k ? 'Chọn con diều để biết giá và ngày lấy' : `${pick.flute ? 'Trả khi lấy' : 'Riêng diều'}: <b>${kit.money(k.price + (fluteOf(pick)?.price || 0))}</b><br>${due.value >= due.min && due.value <= LAST ? 'Lấy ' + day(due.value) : 'Sớm nhất ' + day(due.min)}`;
}
kit.act({
  kite({ value }) { pick.kite = value; gone = null; show(); },
  flute({ value }) { pick.flute = value; show(); },
  due() { show(); },
  order(f) { location.href = `phieu.html?id=${place({ ...f, ...pick })}&moi=1`; },
});
shop.on(show); show();
