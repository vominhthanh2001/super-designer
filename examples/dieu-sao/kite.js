// One kite for every page. made: 1 frame, 2 paper, 3 flutes, 4 bridle
const bez = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
const TOP = [[-.5, -.36, -.17, 0], [-.135, -.07, -.062, -.062]], LOW = [[-.5, -.41, -.21, 0], [-.135, .055, .15, .15]];
const edge = (c, t) => { const m = t > .5 ? -1 : 1, k = 2 * (t > .5 ? 1 - t : t); return [m * bez(k, ...c[0]), bez(k, ...c[1])]; };
const fibre = Array.from({ length: 46 }, (_, i) => [Math.sin(i * 12.9) * 43758 % 1, Math.sin(i * 78.2) * 12543 % 1, Math.sin(i * 3.7)]);

function kite(g, s, paper, made = 4, tubes = 3) {
  const line = (c, a = 0, b = 1) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = edge(c, a + (b - a) * i / 40); g.lineTo(x * s, y * s); } };
  const cane = (w, tone) => { g.lineWidth = Math.max(.7, s * w); g.strokeStyle = tone; g.stroke(); };
  g.lineCap = g.lineJoin = 'round';
  if (made > 1) {
    g.save(); line(TOP); for (let i = 40; i >= 0; i--) { const [x, y] = edge(LOW, i / 40); g.lineTo(x * s, y * s); } g.closePath();
    g.fillStyle = paper; g.fill(); g.clip();
    const glow = g.createRadialGradient(.04 * s, .17 * s, 0, 0, .1 * s, .5 * s); // the last light comes from below, through the paper
    glow.addColorStop(0, 'rgba(255,236,190,.62)'); glow.addColorStop(.45, 'rgba(255,226,170,.14)'); glow.addColorStop(1, 'rgba(40,18,8,.42)');
    g.fillStyle = glow; g.fillRect(-s, -s, 2 * s, 2 * s);
    for (let i = 0; i < 18; i++) { const a = edge(TOP, i / 18)[0] * s, b = edge(TOP, (i + 1) / 18)[0] * s, v = fibre[i][0]; g.fillStyle = v > 0 ? `rgba(255,240,205,${v * .16})` : `rgba(66,34,12,${-v * .17})`; g.fillRect(a, -s, b - a, 2 * s); } // no two sheets of paper alike
    for (const [x, y, r] of fibre) { g.beginPath(); g.moveTo(x * .5 * s, y * .15 * s); g.lineTo((x * .5 + r * .035) * s, (y * .15 + .008) * s); g.lineWidth = s * .0012; g.strokeStyle = 'rgba(90,52,20,.22)'; g.stroke(); }
    g.restore();
  }
  const seen = made > 1 ? 'rgba(74,40,14,.5)' : '#a98a52';
  for (let i = 1; i < 18; i++) { const t = i / 18, a = edge(TOP, t), b = edge(LOW, t + Math.sin(i * 5) * .003); g.beginPath(); g.moveTo(a[0] * s, a[1] * s); g.lineTo(b[0] * s, b[1] * s); cane(i === 9 ? .006 : .0017 + (i % 3) * .0004, seen); }
  g.beginPath(); for (let i = 0; i <= 40; i++) { const a = edge(TOP, i / 40), b = edge(LOW, i / 40); g.lineTo(a[0] * s, (a[1] * .55 + b[1] * .45) * s); } cane(.0028, seen);
  line(LOW); cane(.0036, '#6f4d24'); line(TOP); cane(.0056, '#4f3416'); g.save(); g.translate(0, -s * .0012); line(TOP, .08, .92); cane(.0018, '#c79a58'); g.restore(); // lit from the far side
  if (made > 2) { // flutes on their post: bamboo barrels, jackwood caps with a dark mouth
    g.beginPath(); g.moveTo(0, .04 * s); g.lineTo(0, (-.075 - tubes * .036) * s); cane(.006, '#5b3d1c');
    for (let i = 0; i < tubes; i++) {
      const w = (.2 - i * .7 / tubes * .16) * s, h = (.034 - i * .5 / tubes * .018) * s, y = (-.088 - i * .037) * s, b = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
      b.addColorStop(0, '#5e3f1d'); b.addColorStop(.34, '#c89a55'); b.addColorStop(1, '#3b2510');
      g.fillStyle = b; g.fillRect(-w / 2, y - h / 2, w, h);
      for (const m of [-1, 1]) { g.fillStyle = '#d8b06a'; g.beginPath(); g.ellipse(m * w / 2, y, h * .34, h * .62, 0, 0, 7); g.fill(); g.fillStyle = '#1d1007'; g.beginPath(); g.ellipse(m * (w / 2 + h * .06), y - h * .06, h * .12, h * .3, 0, 0, 7); g.fill(); }
    }
  }
  if (made > 3) { g.beginPath(); for (const x of [-.13, 0, .13]) { g.moveTo(x * s, (x ? .05 : .13) * s); g.lineTo(0, .3 * s); } cane(.0016, 'rgba(235,220,185,.75)'); }
}

// A still kite in a canvas: data-kite, data-made, data-tubes; data-scale = share of the width
function hang(root = document) {
  for (const c of root.querySelectorAll('canvas[data-kite]')) {
    const k = KITES.find((x) => x.id === c.dataset.kite), now = [c.dataset.kite, c.dataset.made, c.dataset.tubes, c.clientWidth].join();
    if (c._now === now || !c.clientWidth) continue;
    c._now = now;
    const d = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'), s = Math.min(w, h / .5) * .995; // as wide as its canvas: the sizes on the page are true
    c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, w * d / 2, h * d * .57);
    kite(g, s, k.paper, +(c.dataset.made || 3), +(c.dataset.tubes || 3));
  }
}
addEventListener('resize', () => hang());

// The flutes: a few steady tones, breath, and a wobble that never repeats. Only ever after a press
let air;
function flutes(notes) {
  air ||= new (window.AudioContext || window.webkitAudioContext)();
  air.resume();
  const out = air.createGain(), hiss = air.createBufferSource(), buf = air.createBuffer(1, air.sampleRate * 2, air.sampleRate), d = buf.getChannelData(0), made = [hiss];
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  hiss.buffer = buf; hiss.loop = true; out.gain.value = 0; out.connect(air.destination);
  notes.forEach((f, i) => {
    const o = air.createOscillator(), wob = air.createOscillator(), depth = air.createGain(), v = air.createGain(), band = air.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f; wob.frequency.value = .31 + i * .17; depth.gain.value = f * .009; wob.connect(depth).connect(o.frequency);
    v.gain.value = .5 / notes.length; o.connect(v).connect(out);
    band.type = 'bandpass'; band.frequency.value = f * 2; band.Q.value = 9; hiss.connect(band).connect(v);
    made.push(o, wob);
  });
  made.forEach((n) => n.start());
  return { level(v) { out.gain.setTargetAtTime(v, air.currentTime, .12); }, stop() { out.gain.setTargetAtTime(0, air.currentTime, .3); made.forEach((n) => n.stop(air.currentTime + 1.6)); } };
}
