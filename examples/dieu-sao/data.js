const KITES = [
  { id: 'trang-non', name: 'Trăng Non', span: 2.2, paper: '#e6d3a3', price: 1900000, days: 9, note: 'Giấy dó mộc. Một người thả được.' },
  { id: 'canh-coc', name: 'Cánh Cốc', span: 3, paper: '#b98048', price: 3200000, days: 14, note: 'Giấy nhuộm củ nâu, chịu gió lớn.' },
  { id: 'bo-de', name: 'Bờ Đê', span: 4.2, paper: '#d9b978', price: 5600000, days: 21, note: 'Hai người đâm, một người giữ dây.' },
  { id: 'con-ca', name: 'Con Cả', span: 5.2, paper: '#a94a34', price: 8900000, days: 30, note: 'Giấy đỏ điều. Chỉ làm vào mùa tre già.', rest: 'đợi tre già' },
];
const FLUTES = [
  { id: 'coi', name: 'Ba ống còi', notes: [392, 494, 587], price: 450000, note: 'cao và trong' },
  { id: 'chieng', name: 'Ba ống chiêng', notes: [147, 185, 220], price: 650000, note: 'trầm, vang xa' },
  { id: 'nam', name: 'Năm ống', notes: [147, 196, 247, 294, 392], price: 1200000, note: 'đủ giọng, chỉ hợp diều từ 3 m' },
];
const STEPS = ['Vót tre, buộc khung', 'Phất giấy', 'Gọt sáo', 'Thử gió', 'Đã giao'];
const kiteOf = (o) => KITES.find((k) => k.id === o.kite), fluteOf = (o) => FLUTES.find((f) => f.id === o.flute);
const priceOf = (o) => kiteOf(o).price + fluteOf(o).price;
const resting = (k) => `Đang nghỉ làm${k.rest ? ', ' + k.rest : ''}`;
const soonest = (k) => kit.day(k.days);
const phone = (s) => s.replace(/\D/g, '').replace(/^84/, '0');
const day = (d) => kit.date(d), LAST = kit.day(365);
const order = (id, kite, flute, who, tel, step, due) => ({ id, kite, flute, who, phone: tel, step, due: kit.day(due) });

// step: how many of STEPS are done. Paper on the frame means no way back
const shop = kit.store('sao-dieu', () => ({
  paused: ['con-ca'],
  orders: [
    order(241, 'canh-coc', 'chieng', 'Nguyễn Thị Tư', '0000345678', 3, 2),
    order(242, 'bo-de', 'nam', 'Câu lạc bộ diều Hồng Hà', '0000001122', 1, 9),
    order(243, 'trang-non', 'coi', 'Phạm Quốc Huy', '0000334455', 0, 8),
    order(239, 'con-ca', 'nam', 'Đình Thượng Cát', '0000667788', 2, -1),
    order(238, 'trang-non', 'chieng', 'Nguyễn Thị Tư', '0000345678', 5, -6),
  ],
}));
const place = (f) => { const id = Math.max(...shop.state.orders.map((o) => o.id)) + 1; shop.change((s) => { s.orders.push({ id, kite: f.kite, flute: f.flute, who: f.who.trim(), phone: phone(f.phone), step: 0, due: f.due }); }); return id; };
const change = (id, fn) => shop.change((s) => fn(s.orders.find((o) => o.id === +id)));
