const say = document.querySelector('#pull'), quiet = document.querySelector('#hush');
let held = false, pull = 0, mute = false, voice = null, seen = 0;

const sky = document.querySelector('#sky'), fly = document.querySelector('#fly'), line = document.querySelector('#line path');
let W = 0, H = 0, S = 0;

// sky, haze and the far bank are painted once per size; after that only the kite moves, as one piece
function backdrop(w, h) {
  sky.width = w; sky.height = h;
  const g = sky.getContext('2d'), a = g.createLinearGradient(0, 0, 0, h);
  [[0, '#0f2a30'], [.34, '#24494a'], [.6, '#466257'], [.78, '#8f8459'], [.9, '#d08a4c'], [1, '#5a3a2a']].forEach((s) => a.addColorStop(...s));
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const y = h * (.5 + i * .045), b = g.createLinearGradient(0, y, w, y); b.addColorStop(0, 'rgba(255,214,150,0)'); b.addColorStop(.3 + i % 4 * .13, `rgba(255,214,150,${.02 + i * .004})`); b.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = b; g.fillRect(0, y, w, h * (.03 + i % 3 * .02)); }
  for (const [tone, base, far] of [['#6b4a38', .925, 2.3], ['#121d1a', .95, 1]]) { // the other bank in the haze, then the dyke with its bamboo
    g.fillStyle = tone; g.fillRect(0, h * base, w, h);
    for (let i = 0; i < w / 5; i++) { const x = i * 5, u = x / Math.max(w, 700) * far, a = fibre[i % 46][0], b = fibre[(i * 7) % 46][1], clump = Math.max(0, Math.sin(u * 7 + far) * .7 + Math.sin(u * 17) * .4 - .25);
      g.beginPath(); g.ellipse(x + a * 6, h * base, 5 + Math.abs(b) * 8, h * (.006 + clump * .06 / far) * (.65 + Math.abs(a) * .6), b * .35, 0, 7); g.fill(); }
  }
}

new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio, 2); W = sky.clientWidth; H = sky.clientHeight; if (!W) return;
  backdrop(W, H);
  S = Math.round(W > 700 ? Math.min(W * .6, H * 1.05) : W * .94);
  fly.width = S * d; fly.height = S * .56 * d; fly.style.width = S + 'px';
  const g = fly.getContext('2d'); g.setTransform(d, 0, 0, d, S * d / 2, S * .24 * d); kite(g, S * .99, KITES[0].paper, 4);
}).observe(sky);

kit.loop('.sky', (t, dt) => {
  if (!W) return;
  const wide = W > 700, gust = .5 + .28 * Math.sin(t * .61) * Math.sin(t * .23 + 1) + .17 * Math.sin(t * 1.7 + Math.sin(t * .5) * 2);
  pull += ((held ? 1 : 0) - pull) * Math.min(1, dt * (held ? 1.5 : .42)); // up quickly, home slowly: it is heavy
  const k = (1 - .3 * pull) * (1 - .03 * gust), s = S * k;
  const x = W * (wide ? .6 : .5) + Math.sin(t * .37) * W * .025 + (gust - .5) * W * .03, y = H * (wide ? .43 : .47) - pull * H * (wide ? .16 : .13) - (gust - .5) * H * .05;
  const tilt = -.06 + Math.sin(t * .37 + .9) * .045 + (gust - .5) * .09, hx = say.offsetLeft + say.parentNode.offsetLeft + say.offsetWidth * (wide ? .5 : .74), hy = say.parentNode.offsetTop;
  const kx = x - Math.sin(tilt) * s * .3, ky = y + Math.cos(tilt) * s * .3, sag = (1 - pull) * H * .16 + 8;
  fly.style.transform = `translate(${x - S / 2}px, ${y - S * .24}px) rotate(${tilt}rad) scale(${k})`;
  line.setAttribute('d', `M${kx} ${ky}Q${(kx + hx) / 2 - sag * .4} ${(ky + hy) / 2 + sag} ${hx} ${hy}`);
  if (voice) { voice.level(mute ? 0 : Math.max(0, pull - .06) * (.13 + gust * .2)); if (!held && pull < .05) { voice.stop(); voice = null; quiet.hidden = true; } }
});

const grab = (e) => { if (held || (e.key && !/^( |Enter)$/.test(e.key))) return; e.preventDefault(); held = true; seen = performance.now(); say.textContent = 'Buông ra, nó trôi về'; quiet.hidden = false; try { voice ||= flutes(FLUTES[1].notes); } catch { /* no sound here: the kite still climbs */ } };
const drop = () => { if (!held) return; const rest = Math.max(0, 1500 - (performance.now() - seen)); setTimeout(() => { held = false; say.textContent = 'Giữ để kéo dây'; }, rest); }; // a short tap is a short tug
say.addEventListener('pointerdown', grab); say.addEventListener('keydown', grab);
['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, drop)); say.addEventListener('keyup', drop); say.addEventListener('blur', drop);
say.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press is the point here

document.querySelector('#from').textContent = `Bốn cỡ, từ ${kit.money(Math.min(...KITES.map((k) => k.price)))}`;
kit.view('#kites', () => kit.html`${KITES.map((k) => { const off = shop.state.paused.includes(k.id); return kit.html`
  <article data-key="${k.id}" style="--w:${k.span / 5.2}">
    <div class="air"><svg class="man" viewBox="0 0 40 165" role="img" aria-label="Người cao 1 mét 65"><path d="M20 2c5 0 8 4 8 9s-3 10-8 10-8-5-8-10 3-9 8-9Zm-7 22h14c5 0 7 4 7 9l2 45c0 4-5 4-5 0l-3-30-1 38 2 72c0 6-8 6-8 0l-1-62-1 62c0 6-8 6-8 0l2-72-1-38-3 30c0 4-5 4-5 0l2-45c0-5 2-9 7-9Z"/></svg><canvas data-key="c" data-keep data-kite="${k.id}" role="img" aria-label="Diều ${k.name}, dài ${kit.num(k.span, 1)} mét"></canvas></div>
    <h3>${k.name}</h3><p class="long">${kit.num(k.span, 1)} m</p><p>${k.note}</p>
    <p class="buy"><b>${kit.money(k.price)}</b> ${off ? kit.html`<span>${resting(k)}</span>` : kit.html`<a class="go" href="dat.html?kite=${k.id}">Đặt con này</a> <span>làm ${k.days} ngày</span>`}</p>
  </article>`; })}`, shop);
hang();

let playing = null;
const listen = kit.view('#flutes', () => kit.html`${FLUTES.map((f) => kit.html`<button type="button" data-key="${f.id}" data-do="hear" data-id="${f.id}" aria-pressed="${playing?.id === f.id ? 'true' : 'false'}">
  <span class="pipes">${f.notes.map((n) => kit.html`<i style="--l:${(147 / n).toFixed(2)}"></i>`)}</span><b>${f.name}</b><span>${f.note}, thêm ${kit.money(f.price)}</span><em>${playing?.id === f.id ? 'Đang kêu, bấm để dừng' : 'Bấm để nghe'}</em></button>`)}`);
const end = () => { playing?.air.stop(); clearTimeout(playing?.timer); playing = null; listen(); };
kit.act({
  hush() { mute = !mute; quiet.textContent = mute ? 'Bật tiếng' : 'Tắt tiếng'; },
  hear({ id }) { const again = playing?.id === id; end(); if (again) return; const a = flutes(FLUTES.find((f) => f.id === id).notes); a.level(.24); playing = { id, air: a, timer: setTimeout(end, 5000) }; listen(); },
});
