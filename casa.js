// ChoreFox home: one day at home. Scroll moves the clock; the sky, the house
// and the phone follow it. Built by genera_sito.py from sorgenti/casa.js.
// No inline styles or scripts: the site's Content-Security-Policy allows
// only its own files, so everything is set through classes or element.style.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const IMGS = new URL('img/casa/', document.currentScript.src).href;
const TEXTS = {
  it: {
    clocks: ['7:30', '7:31', '13:02', '18:34', '21:05', '20:00'],
    rooms: {balcony: 'Balcone', bath: 'Bagno', bed: 'Camera da letto', kitchen: 'Cucina', laundry: 'Lavanderia', living: 'Soggiorno'},
    late1: '1 in ritardo', ok: 'In ordine', today2: '2 da fare oggi', tomorrow1: '1 domani',
    taskDone: 'Fatta: Lava i piatti', doneNow: 'Fatta adesso', tdN: '3 fatte su 7 oggi', tdS: 'Restano 2 in ritardo e 2 per oggi',
    balanced: 'Equilibrato', you: 'Tu', shopOn: 'Stai facendo la spesa', shopDone: 'Ho finito',
    done: {task: 'Piatti lavati', fair: 'Lavoro diviso in modo equo', shop: 'Emma è al supermercato', room: 'Bagno pulito'}
  },
  en: {
    clocks: ['7:30', '7:31', '1:02', '6:34', '9:05', '8:00'],
    rooms: {balcony: 'Balcony', bath: 'Bathroom', bed: 'Bedroom', kitchen: 'Kitchen', laundry: 'Laundry Room', living: 'Living Room'},
    late1: '1 overdue', ok: 'In order', today2: '2 due today', tomorrow1: '1 tomorrow',
    taskDone: 'Done: Wash Dishes', doneNow: 'Done just now', tdN: '3 of 7 done today', tdS: 'Still 2 overdue and 2 for today',
    balanced: 'Balanced', you: 'You', shopOn: "You're Shopping", shopDone: 'Done Shopping',
    done: {task: 'Dishes washed', fair: 'Work shared fairly', shop: 'Emma is at the supermarket', room: 'Bathroom cleaned'}
  }
};
const TX = TEXTS[document.documentElement.lang === 'it' ? 'it' : 'en'];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; };

/* ---------- the day: one key per chapter ---------- */
const KEYS = [
  {skyT:'#F6D0AE', skyB:'#F5EEE4', gnd:'#D6DDB7', gnd2:'#C5CFA2', sunc:'#FFE0B4', beamc:'#FFF2D4', sx:43, sy:31, sun:1, moon:0, night:0, lamp:.05, beam:.9, cz:1, ox:50, fx:.5},
  {skyT:'#F9DDBE', skyB:'#F4F0E8', gnd:'#D6DEB9', gnd2:'#C3CFA2', sunc:'#FFE7BF', beamc:'#FFF4DA', sx:48, sy:22, sun:1, moon:0, night:0, lamp:0, beam:1, cz:1.1, ox:22, fx:.24},
  {skyT:'#CFE3E1', skyB:'#F3F1EA', gnd:'#CFDBB0', gnd2:'#BDCB98', sunc:'#FFF1C9', beamc:'#FFFBEA', sx:60, sy:19, sun:1, moon:0, night:0, lamp:0, beam:.75, cz:1, ox:50, fx:.5},
  {skyT:'#F1A46D', skyB:'#F7D9B6', gnd:'#D5CB9E', gnd2:'#C2B585', sunc:'#FFB979', beamc:'#FFD39C', sx:69, sy:47, sun:1, moon:0, night:.12, lamp:.35, beam:1, cz:1.08, ox:84, fx:.86},
  {skyT:'#2C2B4C', skyB:'#5E4A69', gnd:'#565B4B', gnd2:'#454A3C', sunc:'#FFB979', beamc:'#FFD39C', sx:96, sy:80, sun:0, moon:1, night:.82, lamp:1, beam:0, cz:1, ox:50, fx:.5},
  {skyT:'#1B1C31', skyB:'#3B2F4B', gnd:'#43483B', gnd2:'#363A30', sunc:'#FFB979', beamc:'#FFD39C', sx:96, sy:80, sun:0, moon:1, night:1, lamp:1, beam:0, cz:1.12, ox:56, fx:.56}
];
const chapters = $$('.step');
const panels = $$('.w');
let P = 0, active = -1, mode = 'wide';
let mids = [0], storyEnd = 0, houseW = 0, pair = -1, mx = 0, my = 0, lastScroll = 0, cam = {cz: 1, ox: 50, tx: 0};

// Layout is read only here (on resize and when fonts or images arrive),
// never while scrolling, so the browser never has to stop and measure.
function measure() {
  mids = chapters.map(el => { const r = el.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
  storyEnd = $('#storia').getBoundingClientRect().bottom + scrollY;
  houseW = house.offsetWidth;
}

// A style is written only when it changes, and only on the few elements
// that use it: changing a variable on the page would restyle everything.
const put = (el, k, v) => {
  const c = el._v || (el._v = {});
  if (c[k] === v) return;
  c[k] = v;
  if (k[0] === '-') el.style.setProperty(k, v); else el.style[k] = v;
};

function progress() {
  const c = scrollY + innerHeight / 2;
  if (c <= mids[0]) return 0;
  for (let i = 0; i < mids.length - 1; i++) {
    if (c < mids[i + 1]) return i + (c - mids[i]) / (mids[i + 1] - mids[i]);
  }
  return mids.length - 1;
}

function paint() {
  P = progress();
  const now = Math.round(P);
  if (now !== active) enter(now);
  const i = Math.min(4, Math.floor(P)), f = smooth((P - i - .3) / .4), a = KEYS[i], b = KEYS[i + 1] || a;
  // Two skies, this hour's and the next one: only the second one fades in.
  if (i !== pair) {
    pair = i;
    put(sky, '--sa1', a.skyT); put(sky, '--sa2', a.skyB);
    put(sky2, '--sb1', b.skyT); put(sky2, '--sb2', b.skyB);
  }
  put(sky2, 'opacity', f.toFixed(3));
  const n = lerp(a.night, b.night, f), night = n.toFixed(3);
  for (const el of nightUsers) put(el, '--night', night);
  // The light of the house is in its own layers: only their opacity moves.
  put(litNight, 'opacity', night);
  put(litLamps, 'opacity', lerp(a.lamp, b.lamp, f).toFixed(3));
  put(litBeams, 'opacity', lerp(a.beam, b.beam, f).toFixed(3));
  put(litBeams, '--beamc', mixc(a.beamc, b.beamc, f));
  put(ground, '--gnd', mixc(a.gnd, b.gnd, f)); put(ground, '--gnd2', mixc(a.gnd2, b.gnd2, f));
  put(sun, '--sunc', mixc(a.sunc, b.sunc, f));
  put(sun, '--sunx', lerp(a.sx, b.sx, f).toFixed(2)); put(sun, '--suny', lerp(a.sy, b.sy, f).toFixed(2));
  put(sun, '--sunop', lerp(a.sun, b.sun, f).toFixed(3)); put(moon, '--moonop', lerp(a.moon, b.moon, f).toFixed(3));
  const inkT = smooth((n - .35) / .3), ink = mixc('#1D1D1B', '#F5F0E7', inkT), ink2 = mixc('#57534C', '#D9D2E2', inkT);
  const skyB = mixc(a.skyB, b.skyB, f);
  for (const el of [words, topBar]) { put(el, '--ink', ink); put(el, '--ink2', ink2); put(el, '--skyB', skyB); }
  put(topBar, '--skyT', mixc(a.skyT, b.skyT, f));
  let cz = lerp(a.cz, b.cz, f), ox = lerp(a.ox, b.ox, f);
  const fx = lerp(a.fx, b.fx, f), duo = stage.classList.contains('duo');
  if (mode !== 'wide') cz = 1;
  if (duo && mode === 'wide') { cz = .6; ox = 0; }
  cam = {cz, ox, tx: mode === 'narrow' && !duo ? (.3 - fx) * houseW * .9 : 0};
  placeHouse();
  topBar.classList.toggle('solid', storyEnd - scrollY < 68);
}

// The camera on the house (zoom, pan) and the slight follow of the mouse.
function placeHouse() {
  put(house, 'transformOrigin', cam.ox.toFixed(2) + '% 100%');
  put(house, 'transform', 'translate(' + (cam.tx - mx * 6).toFixed(1) + 'px,' + (-my * 3).toFixed(1) + 'px) scale(' + cam.cz.toFixed(4) + ')');
}

/* ---------- layout: three zones that never overlap ---------- */
const stage = $('#stage'), house = $('#house'), words = $('#words'), topBar = $('.top'), phone = $('#phone');
const sky = $('.sky'), sky2 = $('.sky2'), sun = $('.sun'), moon = $('.moon'), ground = $('.ground');
const litBeams = $('.lit.beams'), litLamps = $('.lit.lamps'), litNight = $('.lit.night');
const nightUsers = [$('.stars'), ground, $('.pshadow'), ...$$('.cloud')];
function fit() {
  const W = stage.clientWidth, H = stage.clientHeight, gh = Math.min(110, Math.max(56, H * .11));
  mode = W >= 1100 ? 'wide' : W >= 700 ? 'mid' : 'narrow';
  stage.classList.remove('wide', 'mid', 'narrow'); stage.classList.add(mode);
  let ps, wl, wt, ww, wh, hl, hw, pr, ptop, k2, p2l, p2t;
  if (mode === 'wide') {
    wl = W * .05; wt = 68; ww = Math.min(W * .27, 460); wh = H - wt - gh;
    ps = Math.min(H * .78 / 868, W * .27 / 414, 1);
    pr = W * .04; ptop = (H - ps * 868) / 2 - gh * .18;
    hl = W * .33; hw = Math.min(W * .39, (H - gh - 90) / .72);
    k2 = .62; p2l = hl + hw * .6 + 16; p2t = H - gh * .6 - ps * 868 * k2;
  } else {
    const narrow = mode === 'narrow';
    wl = narrow ? 20 : W * .06; wt = narrow ? 72 : 78; ww = narrow ? W - 40 : Math.min(W * .88, 700);
    stage.style.setProperty('--ww', ww.toFixed(1) + 'px'); stage.style.setProperty('--wh', '600px');
    let need = 0;
    panels.forEach(w => { const r = w.getBoundingClientRect(), b = w.lastElementChild.getBoundingClientRect(); need = Math.max(need, b.bottom - r.top - 14); });
    wh = Math.min(Math.max(need + 18, 180), H * .5);
    const top = wt + wh, room = H - top;
    pr = narrow ? 14 : W * .05;
    ps = Math.min((room - 6) / 868, W * (narrow ? .5 : .34) / 414);
    ptop = H - ps * 868 - gh * .3;
    if (ptop < top + 4) { ps = (H - gh * .3 - top - 4) / 868; ptop = top + 4; }
    const left = narrow ? 6 : W * .05, right = narrow ? W - 6 : W - pr - ps * 414 - W * .04;
    hw = Math.min(right - left, (room - gh - 4) / .72); hl = narrow ? left : left + (right - left - hw) / 2;
    k2 = narrow ? .78 : .82;
    p2l = narrow ? 14 : left + (right - left - ps * 414 * k2) / 2;
    p2t = H - ps * 868 * k2 - gh * .3;
  }
  const px = v => v.toFixed(1) + 'px', set = (k, v) => stage.style.setProperty(k, v);
  set('--ps', ps.toFixed(4)); set('--k2', k2);
  set('--wl', px(wl)); set('--wt', px(wt)); set('--ww', px(ww)); set('--wh', px(wh));
  set('--hl', px(hl)); set('--hw', px(hw)); set('--pr', px(pr)); set('--ptop', px(ptop));
  set('--p2l', px(p2l)); set('--p2t', px(p2t));
}

/* ---------- house state per chapter ---------- */
const TOK = {
  E: [[220, 640], [214, 640], [440, 655], [826, 650], [440, 655], [440, 655]],
  J: [[178, 386], [178, 386], [492, 655], [492, 655], [492, 655], [492, 655]],
  L: [[470, 386], [470, 386], [544, 655], [452, 386], [544, 655], [544, 655]]
};
const pos = (el, x, y) => { el.style.left = x / 10 + '%'; el.style.top = y / 7.2 + '%'; };
const toks = {E: $('#tokE'), J: $('#tokJ'), L: $('#tokL')};
const CH_BEFORE = {kitchen:'EE', living:'E', entrance:'E', bath:'EJ', bed:'J', laundry:'EL'};
const CH_AFTER = {kitchen:'EJ', living:'L', entrance:'J', bath:'LE', bed:'J', laundry:'EL'};
const COL = {E:'#C0663F', J:'#7767B4', L:'#C46B7C'};
const state = {task:false, fair:false, shop:false, rooms:{balcony:[.42, TX.late1], bath:[.36, TX.late1], bed:[1, TX.ok], kitchen:[.55, TX.today2], laundry:[.72, TX.tomorrow1], living:[.9, TX.ok]}};
const NAMES = TX.rooms;
const IMG = {balcony:'balcony', bath:'bathroom', bed:'bedroom', kitchen:'kitchen', laundry:'laundry', living:'living'};
const SPOT = {balcony:[954,380], bath:[228,350], bed:[540,350], kitchen:[250,610], laundry:[790,350], living:[560,620]};
function batColor(v) {
  const s = [[1,'#2E7D62'],[.64,'#E2B93B'],[.46,'#E5893A'],[.25,'#D0564D'],[0,'#D0564D']];
  for (let k = 0; k < s.length - 1; k++) if (v >= s[k + 1][0]) return mixc(s[k + 1][1], s[k][1], (v - s[k + 1][0]) / (s[k][0] - s[k + 1][0]));
  return '#D0564D';
}
function stColor(v) { return v >= .8 ? 'var(--green)' : v >= .5 ? 'var(--orange)' : 'var(--red)'; }
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function drawChips(map, flip) {
  $$('.chips').forEach(c => {
    c.replaceChildren(...[...(map[c.dataset.room] || '')].map(k => {
      const chip = el('span', 'chip' + (flip ? ' flip' : ''), k);
      chip.style.background = COL[k];
      return chip;
    }));
  });
}
function drawRooms() {
  $('#roomGrid').replaceChildren(...Object.keys(NAMES).map(k => {
    const [v, t] = state.rooms[k];
    const b = el('button', 'pc room' + (k === 'bath' && v < 1 ? ' hint' : ''));
    b.dataset.room = k;
    const img = el('img'); img.src = IMGS + 'room/' + IMG[k] + '.webp'; img.alt = '';
    const bar = el('div', 'rb'), fill = el('i');
    fill.style.width = Math.round(v * 100) + '%'; fill.style.background = batColor(v);
    bar.append(fill);
    const st = el('small', null, t); st.style.color = stColor(v);
    b.append(img, el('b', null, NAMES[k]), bar, st);
    return b;
  }));
  $$('.bat').forEach(b => {
    const [v] = state.rooms[b.dataset.room];
    b.querySelector('b').style.width = Math.round(v * 100) + '%';
    b.querySelector('b').style.background = batColor(v);
  });
}

/* ---------- effects ---------- */
const fx = $('#fx');
const STAR = '<svg viewBox="-10 -10 20 20"><path d="M0-10 2.4-2.4 10 0 2.4 2.4 0 10-2.4 2.4-10 0-2.4-2.4z" fill="#FFC93C"/></svg>';
function sparkle(x, y, n = 6) {
  if (RM.matches) return;
  for (let k = 0; k < n; k++) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.innerHTML = STAR;
    pos(s, x + (Math.random() - .5) * 110, y + (Math.random() - .5) * 80);
    s.style.animationDelay = (k * 0.07) + 's';
    fx.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  }
}
function points(x, y, txt) {
  const s = document.createElement('span');
  s.className = 'pts'; s.textContent = txt; pos(s, x, y);
  fx.appendChild(s); setTimeout(() => s.remove(), 1700);
}
function tapOn(el) {
  if (RM.matches || !el) return;
  const g = el.closest('.glass'); if (!g) return;
  const r = el.getBoundingClientRect(), G = g.getBoundingClientRect(), k = G.width / 390;
  const t = document.createElement('span');
  t.className = 'tap';
  t.style.left = ((r.left + r.width / 2 - G.left) / k) + 'px';
  t.style.top = ((r.top + r.height / 2 - G.top) / k) + 'px';
  g.appendChild(t); setTimeout(() => t.remove(), 800);
}

/* ---------- actions ---------- */
function doTask() {
  if (state.task) return; state.task = true;
  $('#taskRow').classList.add('done'); $('#taskBtn').classList.remove('hint');
  $('#taskBtn').setAttribute('aria-label', TX.taskDone);
  $('#taskWhen').textContent = TX.doneNow; $('#taskWhen').style.color = 'var(--green)';
  $('#tdN').textContent = TX.tdN; $('#tdS').textContent = TX.tdS;
  $('#b3a').style.flex = '3'; $('#b3c').style.flex = '2';
  let p = 80; const step = () => { p = Math.min(95, p + 1); $('#tdP').textContent = p; if (p < 95) setTimeout(step, 45); }; step();
  $('#kBar').style.width = '80%'; $('#kBar').style.background = batColor(.8);
  $('#kSt').textContent = '● ' + TX.ok; $('#kSt').style.color = 'var(--green)';
  state.rooms.kitchen = [.8, TX.tomorrow1]; drawRooms();
  const t = $('#toast1'); t.classList.add('in'); setTimeout(() => t.classList.remove('in'), 2400);
  $('#dishes').classList.add('gone');
  sparkle(172, 610, 7); points(214, 600, '+15');
  celebrate();
  lockTry('task');
}
function doFair() {
  if (state.fair) return; state.fair = true;
  const b = $('#fairBtn'); b.classList.add('spin'); b.classList.remove('hint');
  $('#eE').style.flex = '35'; $('#eJ').style.flex = '33'; $('#eL').style.flex = '32';
  count('#pE', 65, 35); count('#pJ', 25, 33); count('#pL', 10, 32);
  const s = $('#effS'); s.style.color = 'var(--green)';
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1.5 14.5-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4z"/></svg><span></span>';
  s.querySelector('span').textContent = TX.balanced;
  $$('.who [data-sw]').forEach((av, k) => setTimeout(() => {
    const to = av.dataset.sw; av.className = 'av a' + to; av.textContent = to;
    av.nextElementSibling.textContent = to === 'E' ? TX.you : to === 'J' ? 'Jack' : 'Leo';
  }, 250 + k * 180));
  drawChips(CH_AFTER, true);
  sparkle(500, 560, 8);
  lockTry('fair');
}
function count(sel, a, b) {
  const el = $(sel); const t0 = performance.now();
  const f = t => { const k = clamp((t - t0) / 1000); el.textContent = Math.round(lerp(a, b, smooth(k))); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
function doShop() {
  if (state.shop) return; state.shop = true;
  const g = $('#goBtn'); g.classList.remove('hint'); g.classList.add('on');
  g.replaceChildren(el('span', null, TX.shopOn), el('em', null, TX.shopDone));
  toks.E.classList.add('out'); pos(toks.E, 958, 690);
  if (active === 3) { stage.classList.add('duo'); paint(); }
  setTimeout(() => $('#phone2').classList.add('in'), 500);
  const word = 'Yogurt'; let k = 0; const ty = $('#typeJ');
  setTimeout(function type() { ty.textContent = word.slice(0, ++k); if (k < word.length) setTimeout(type, RM.matches ? 0 : 120); }, 1700);
  setTimeout(() => {
    ty.textContent = ''; $('#slotJ').classList.add('open');
    setTimeout(() => { $('#slotE').classList.add('open'); $('#yogE').classList.add('fresh'); $('#shopN').textContent = '7'; }, 500);
  }, 2900);
  lockTry('shop');
}
function doRoom(k) {
  if (!state.rooms[k] || state.rooms[k][0] >= 1) return;
  state.rooms[k] = [1, TX.ok]; drawRooms();
  const [x, y] = SPOT[k]; sparkle(x, y, 7);
  if (k === 'bath') lockTry('room');
}
const DONE = TX.done;
function lockTry(a) {
  const b = $('.try[data-act="' + a + '"]'); if (!b || b.classList.contains('done')) return;
  b.classList.add('done'); b.setAttribute('aria-disabled', 'true');
  b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  b.append(DONE[a]);
}

/* ---------- chapter changes ---------- */
let demo = null;
const screens = $$('#glass > .s');
function enter(n) {
  active = n;
  put(house, '--wT', KEYS[n].skyT); put(house, '--wB', KEYS[n].skyB);
  panels.forEach((w, k) => w.classList.toggle('on', k === n));
  stage.classList.toggle('duo', n === 3 && state.shop);
  screens.forEach((s, k) => { s.classList.toggle('on', k === n); s.classList.toggle('past', k < n); });
  $$('#tabs span').forEach(s => s.classList.toggle('on', +s.dataset.t === n));
  $('#tabs').style.opacity = n === 0 ? 0 : 1;
  $('#sb').style.color = n === 0 ? '#fff' : '';
  $('#clk').textContent = n === 0 ? '' : TX.clocks[n];
  $('#glass').classList.toggle('dark', n >= 4);
  house.classList.toggle('show-chips', n === 2);
  house.classList.toggle('show-bat', n === 4);
  for (const k in toks) {
    const out = state.shop && k === 'E' && n === 3;
    const [x, y] = out ? [958, 690] : TOK[k][n];
    pos(toks[k], x, y);
    toks[k].classList.toggle('out', out);
  }
  $('#phone2').classList.toggle('in', n === 3 && state.shop);
  teaMood = ['wave', 'sweep', 'wave', 'sweep', 'sweep', 'celebrate'][n];
  clearTimeout(demo);
  if (!RM.matches) {
    const run = {1: ['#taskBtn', doTask, 'task'], 2: ['#fairBtn', doFair, 'fair'], 3: ['#goBtn', doShop, 'shop'], 4: ['.room[data-room="bath"]', () => doRoom('bath'), 'room']}[n];
    if (run && !(n === 4 ? state.rooms.bath[0] >= 1 : state[run[2]])) demo = setTimeout(() => { if (active === n) { tapOn($(run[0])); setTimeout(run[1], 250); } }, 5200);
  }
}

/* ---------- Tea, drawn like in the app ---------- */
const TL = {head:[427,22,649,562], body:[549,461,366,497], tail:[343,570,332,226], broom:[451,383,287,612], dustpan:[931,581,287,401],
  arm_open:[-42,-61,340,114], arm_rest:[-38,-61,268,114], arm_broom:[-38,-55,253,108], arm_pan:[-39,-55,265,108],
  beach_base:[39,21,1399,1003], beach_sun:[1039,99,256,251], beach_umbrella:[189,17,601,508], beach_ear:[710,147,222,259]};
const IM = {};
Object.keys(TL).forEach(k => { const i = new Image(); i.src = IMGS + 'tea/' + k + '.webp'; IM[k] = i; });
const RIG = {sL:[680,598], sR:[870,604], tail:[660,745], neck:[776,590], feet:[745,958], broomRest:-11.65, panRest:29.5,
  eyes:[[691.5,370,31.5,35,704.5,356.5,8.5],[896,375,31,35,908,361.5,8]], sun:[1167.5,230.5], umb:[545,510], ear:[800,356],
  beachEyes:[[702,433.5,17,17.5,707.5,427.5,3.6],[810,398.5,17,17.5,815.5,392.5,3.6]]};
const FUR = 'rgb(253,112,38)', INK = 'rgb(58,28,15)', BFUR = 'rgb(254,113,41)', BINK = 'rgb(24,18,14)', DUST = 'rgb(205,187,165)', GOLD = 'rgb(255,201,60)', TANG = 'rgb(255,159,28)';
const CONF = ['rgb(253,112,38)','rgb(254,203,26)','rgb(10,106,227)','rgb(48,194,90)','rgb(255,111,168)','rgb(0,195,181)'];
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const easeOut = x => { x = clamp(x); return 1 - (1 - x) ** 3; };
function blink(t, every, dur, off) {
  const s = t + off, n = Math.floor(s / every), c = s - n * every;
  if (c < dur) return Math.abs(Math.cos(Math.PI * c / dur));
  if (hash(n) > .62 && c > dur + .1 && c < 2 * dur + .1) return Math.abs(Math.cos(Math.PI * (c - dur - .1) / dur));
  return 1;
}
function rotAt(c, deg, p) { c.translate(p[0], p[1]); c.rotate(deg * Math.PI / 180); c.translate(-p[0], -p[1]); }
function lay(c, k) { const r = TL[k], i = IM[k]; if (i.complete && i.naturalWidth) c.drawImage(i, r[0], r[1], r[2], r[3]); }
function oval(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, Math.max(rx, .01), Math.max(ry, .01), 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function arm(c, k, sh, ang, mir) { c.save(); c.translate(sh[0], sh[1]); if (mir) c.scale(-1, 1); c.rotate(ang * Math.PI / 180); lay(c, k); c.restore(); }
function eyes(c, list, fur, ink, open, happy) {
  if (!(open < .999 || happy)) return;
  for (const [x, y, rx, ry, gx, gy, gr] of list) {
    oval(c, x, y, rx + 3, ry + 3, fur);
    c.lineCap = 'round';
    if (happy) { c.beginPath(); c.moveTo(x - rx * .8, y + ry * .25); c.quadraticCurveTo(x, y - ry * .85, x + rx * .8, y + ry * .25); c.strokeStyle = ink; c.lineWidth = rx * .36; c.stroke(); }
    else if (open > .18) { oval(c, x, y + ry * (1 - open) * .45, rx, ry * open, ink); if (open > .65) oval(c, gx, gy + (y - gy) * (1 - open), gr, gr * open, '#fff'); }
    else { c.beginPath(); c.moveTo(x - rx * .85, y + ry * .2); c.quadraticCurveTo(x, y + ry * .62, x + rx * .85, y + ry * .2); c.strokeStyle = ink; c.lineWidth = rx * .32; c.stroke(); }
  }
}
function twinkles(c, t, slots, period, dur, col) {
  for (const [x, y, r0, d] of slots) {
    const cc = (t + d) % period; if (cc >= dur) continue;
    const r = r0 * Math.sin(Math.PI * cc / dur);
    c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, l = i % 2 ? r * .3 : r; i ? c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l) : c.moveTo(x + Math.cos(a) * l, y + Math.sin(a) * l); }
    c.closePath(); c.fillStyle = col; c.fill();
  }
}
function standing(c, t, mood) {
  const br = Math.sin(2 * Math.PI * t / 3);
  let sx = 1 - .006 * br, sy = 1 + .012 * br, lift = 0, lean = 0, head = 0, tail = 0, aL = 0, aR = 0, happy = false;
  const open = blink(t, 3.7, .18, .9);
  if (mood === 'wave') {
    const cy = t % 3.6, w = smooth(cy / .3) * (1 - smooth((cy - 2.1) / .4)), sw = Math.sin(2 * Math.PI * t / .6);
    aR = -25 + 12 * sw * w + 2 * (1 - w) * Math.sin(2 * Math.PI * t / 2.4); aL = 6 + 2.5 * Math.sin(2 * Math.PI * t / 3);
    head = 3 * w + 1.2 * Math.sin(2 * Math.PI * t / 3.6 + 1); tail = 5 * Math.sin(2 * Math.PI * t / 1.5); lift = 4 * Math.abs(sw) * w;
  } else if (mood === 'sweep') {
    const st = Math.sin(2 * Math.PI * t / 1.2);
    aL = RIG.broomRest + 9 * st; aR = RIG.panRest + 2 * Math.sin(2 * Math.PI * t / 1.2 + 1.2); lean = 1.2 * st;
    head = -2 * Math.sin(2 * Math.PI * t / 1.2 + .7); tail = 6 * Math.sin(2 * Math.PI * t / 1.2 + 2); lift = 3 * Math.abs(Math.cos(2 * Math.PI * t / 1.2));
  } else {
    const u = t % 2.6; let sq = 0;
    if (u < .22) sq = .1 * Math.sin(Math.PI / 2 * u / .22);
    else if (u < .34) sq = lerp(.1, -.07, smooth((u - .22) / .12));
    else if (u < .62) sq = lerp(-.07, 0, smooth((u - .34) / .28));
    else if (u >= .8 && u < .92) sq = .08 * Math.sin(Math.PI * (u - .8) / .12);
    else if (u >= .92 && u < 1.1) sq = -.02 * Math.sin(Math.PI * (u - .92) / .18);
    sy *= 1 - sq; sx *= 1 + .6 * sq;
    if (u > .22 && u < .8) { const p = (u - .22) / .58; lift = 130 * 4 * p * (1 - p); }
    const hold = smooth((u - 1) / .2) * (1 - smooth((u - 2.2) / .3));
    lift += 9 * Math.abs(Math.sin(2 * Math.PI * u / .6)) * hold;
    if (u < .22) aL = lerp(-26, 22, smooth(u / .22)); else if (u < .42) aL = lerp(22, -36, easeOut((u - .22) / .2)); else if (u < .62) aL = lerp(-36, -26, smooth((u - .42) / .2)); else aL = -26 + 6 * Math.sin(2 * Math.PI * u / .32) * hold;
    aR = aL; happy = u > .24 && u < 1.95; head = 3 * Math.sin(2 * Math.PI * u / .6) * hold;
    tail = -14 * Math.sin(Math.PI * clamp((u - .22) / .6)) + 6 * Math.sin(2 * Math.PI * t / .8);
  }
  const air = mood === 'celebrate' ? clamp(lift / 130) : 0;
  c.save(); c.globalAlpha = .12 * (1 - .5 * air); oval(c, RIG.feet[0], 962, 200 * (1 - .35 * air), 17 * (1 - .35 * air), INK); c.restore();
  c.save();
  c.translate(RIG.feet[0], RIG.feet[1] - lift); c.rotate(lean * Math.PI / 180); c.scale(sx, sy); c.translate(-RIG.feet[0], -RIG.feet[1]);
  c.save(); rotAt(c, tail, RIG.tail); lay(c, 'tail'); c.restore();
  if (mood === 'sweep') {
    c.save(); rotAt(c, aR - RIG.panRest, RIG.sR); lay(c, 'dustpan'); c.restore();
    arm(c, 'arm_pan', RIG.sR, aR, false); lay(c, 'body');
    c.save(); rotAt(c, -(aL - RIG.broomRest), RIG.sL); lay(c, 'broom'); c.restore();
    arm(c, 'arm_broom', RIG.sL, aL, true);
  } else {
    arm(c, mood === 'wave' ? 'arm_rest' : 'arm_open', RIG.sL, aL, true);
    arm(c, 'arm_open', RIG.sR, aR, false); lay(c, 'body');
  }
  c.save(); rotAt(c, head, RIG.neck); lay(c, 'head'); eyes(c, RIG.eyes, FUR, INK, open, happy); c.restore();
  c.restore();
  if (mood === 'sweep') dust(c, t); else if (mood === 'celebrate') confetti(c, t % 2.6);
}
function dust(c, t) {
  const per = 1.2, half = per / 2, newest = Math.floor((t - per / 4) / half);
  for (const n of [newest - 1, newest]) {
    const age = t - (per / 4 + n * half); if (age < 0 || age > .75) continue;
    const dir = ((n % 2) + 2) % 2 === 0 ? 1 : -1, tip = 615 + dir * 52, p = age / .75;
    for (let k = 0; k < 3; k++) {
      const h = hash(n * 7 + k), x = tip + dir * (20 + 70 * easeOut(p)) * (.6 + h) + (k - 1) * 18, y = 975 - 55 * easeOut(p) * (.5 + hash(n * 5 + k + 3)), r = (10 + 22 * easeOut(p)) * (.7 + .5 * h);
      c.save(); c.globalAlpha = .7 * (1 - p); oval(c, x, y, r, r, DUST); c.restore();
    }
  }
  twinkles(c, t, [[1130,700,30,0],[985,905,22,.9],[1175,860,18,1.6]], 2.4, .5, GOLD);
}
function confetti(c, u) {
  const th = u - .3; if (th < 0) return;
  for (let i = 0; i < 32; i++) {
    const age = th - hash(i + 400) * .06; if (age < 0) continue;
    const al = 1 - smooth((age - 1.45) / .6); if (al <= 0) continue;
    const side = i % 2 ? 1 : -1, x0 = 776 + side * 300 + (hash(i) - .5) * 60, y0 = 420 + (hash(i + 50) - .5) * 50;
    const vx = side * (-320 + 560 * hash(i + 100)), vy = -(620 + 480 * hash(i + 150)), e = 1 - Math.exp(-1.7 * age);
    const x = x0 + vx * e / 1.7 + 24 * Math.sin(4 * age + i), y = y0 + 380 * age + (vy - 380) * e / 1.7;
    c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(hash(i + 300) * 6.28 + (hash(i + 200) - .5) * 14 * age); c.scale(Math.max(.15, Math.abs(Math.cos(7 * age + i))), 1);
    c.fillStyle = CONF[i % CONF.length]; c.fillRect(-14, -7, 28, 14); c.restore();
  }
}
function beach(c, t) {
  c.save(); const pu = 1 + .045 * Math.sin(2 * Math.PI * t / 2.6); c.translate(RIG.sun[0], RIG.sun[1]); c.rotate(t / 24 * 2 * Math.PI); c.scale(pu, pu); c.translate(-RIG.sun[0], -RIG.sun[1]); lay(c, 'beach_sun'); c.restore();
  c.save(); rotAt(c, 1.4 * Math.sin(2 * Math.PI * t / 4.2), RIG.umb); lay(c, 'beach_umbrella'); c.restore();
  lay(c, 'beach_base');
  const fl = (t + 1.3) % 4.8; let ea = 0; if (fl < .45) { const p = fl / .45; ea = 7 * Math.sin(2 * Math.PI * p) * (1 - p); }
  c.save(); rotAt(c, ea, RIG.ear); lay(c, 'beach_ear'); c.restore();
  eyes(c, RIG.beachEyes, BFUR, BINK, blink(t, 4.2, .34, 2), false);
  twinkles(c, t, [[1075,440,18,0],[925,470,13,.8],[1060,345,12,1.7]], 2.6, .55, GOLD);
  twinkles(c, t, [[1300,330,15,.4],[1020,115,13,1.3],[1300,110,11,2.1]], 2.6, .55, TANG);
}
const STILL = {wave:.45, sweep:0, celebrate:1.5, relax:.5};
let teaMood = 'wave', burstUntil = 0;
function celebrate() { burstUntil = performance.now() + 2600; }
const TEAS = [
  {el: $('#teaH'), frame: [270, -175, 1000, 1185], mood: () => (performance.now() < burstUntil ? 'celebrate' : teaMood), seen: true, t0: 0},
  {el: $('#teaB'), frame: [180, 15, 1130, 970], mood: () => 'relax', seen: false, t0: 0},
  {el: $('#teaW'), frame: [320, 0, 900, 1010], mood: () => 'wave', seen: false, t0: 0}
];
function sizeTea(T) {
  const r = T.el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  T.el.width = Math.max(1, Math.round(r.width * d)); T.el.height = Math.max(1, Math.round(r.height * d));
}
const io = new IntersectionObserver(es => es.forEach(e => { const T = TEAS.find(x => x.el === e.target); if (T) T.seen = e.isIntersecting; }));
TEAS.forEach(T => { sizeTea(T); io.observe(T.el); });
let lastMood = '';
function drawTea(T, now) {
  const c = T.el.getContext('2d'), [fx0, fy0, fw] = T.frame, s = T.el.width / fw;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, T.el.width, T.el.height);
  c.setTransform(s, 0, 0, s, -fx0 * s, -fy0 * s);
  const mood = T.mood();
  if (T === TEAS[0] && mood !== lastMood) { lastMood = mood; T.t0 = now; }
  const t = RM.matches ? STILL[mood] : (now - T.t0) / 1000 + (mood === 'celebrate' ? 0 : 1);
  mood === 'relax' ? beach(c, t) : standing(c, t, mood);
}
let lastTea = 0;
function loop(now) {
  // While the page scrolls, Tea moves at 30 frames a second: the scroll comes first.
  if (now - lastScroll > 200 || now - lastTea > 30) {
    lastTea = now;
    TEAS.forEach(T => { if (T.seen || RM.matches) drawTea(T, now); });
  }
  if (!RM.matches) requestAnimationFrame(loop);
}

/* ---------- wiring ---------- */
drawChips(CH_BEFORE, false);
drawRooms();
$('#taskBtn').addEventListener('click', doTask);
$('#fairBtn').addEventListener('click', doFair);
$('#goBtn').addEventListener('click', doShop);
$('#roomGrid').addEventListener('click', e => { const b = e.target.closest('.room'); if (b) doRoom(b.dataset.room); });
$$('.try').forEach(b => b.addEventListener('click', () => {
  if (b.classList.contains('done')) return;
  const a = b.dataset.act, n = {task: 1, fair: 2, shop: 3, room: 4}[a];
  const go = () => ({task: doTask, fair: doFair, shop: doShop, room: () => doRoom('bath')})[a]();
  if (active !== n) { chapters[n].scrollIntoView({behavior: RM.matches ? 'auto' : 'smooth', block: 'center'}); setTimeout(go, RM.matches ? 0 : 700); }
  else { tapOn($({task: '#taskBtn', fair: '#fairBtn', shop: '#goBtn', room: '.room[data-room="bath"]'}[a])); go(); }
}));
if (!RM.matches && matchMedia('(pointer:fine)').matches) {
  let mq = false;
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    if (!mq) { mq = true; requestAnimationFrame(() => { put(phone, 'translate', (mx * 10).toFixed(1) + 'px ' + (my * 6).toFixed(1) + 'px'); placeHouse(); mq = false; }); }
  }, {passive: true});
}
let ticking = false;
addEventListener('scroll', () => { lastScroll = performance.now(); if (!ticking) { ticking = true; requestAnimationFrame(() => { paint(); ticking = false; }); } }, {passive: true});
const ro = new ResizeObserver(() => { fit(); measure(); paint(); TEAS.forEach(sizeTea); if (RM.matches) TEAS.forEach(T => drawTea(T, performance.now())); });
ro.observe(stage);
fit(); measure(); paint();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); measure(); paint(); });
addEventListener('load', () => { measure(); paint(); });
setTimeout(() => $('#note').classList.add('in'), RM.matches ? 0 : 900);
Promise.all(Object.values(IM).map(i => i.decode ? i.decode().catch(() => {}) : null)).then(() => { if (RM.matches) TEAS.forEach(T => drawTea(T, 0)); });
if (RM.matches) TEAS.forEach(T => drawTea(T, 0)); else requestAnimationFrame(loop);
RM.addEventListener('change', () => location.reload());
}
