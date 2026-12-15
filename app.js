/* Change this to your real address before publishing. */
const CONTACT_EMAIL = 'hello@example.com';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Clicks (off by default) ---------- */
let audio;
function tick(freq = 1800, vol = 0.04) {
  if (!$('#sound').checked) return;
  audio ??= new AudioContext();
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq / 3, t + 0.03);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + 0.05);
}
document.addEventListener('pointerdown', (e) => { if (e.target.closest('button,.btn')) tick(1200); });

/* ---------- Rolling digits ---------- */
function roll(el, value) {
  const text = String(value);
  el.setAttribute('aria-label', text);
  if (!el.firstElementChild || el.dataset.len !== String(text.length)) {
    el.dataset.len = text.length;
    el.innerHTML = `<span class="roll" aria-hidden="true">${[...text].map((c) => /\d/.test(c) ? `<span class="col">${[...'0123456789'].map((d) => `<i>${d}</i>`).join('')}</span>` : `<span>${c}</span>`).join('')}</span>`;
    el.offsetWidth;
  }
  $$('.roll > span', el).forEach((s, i) => { if (s.classList.contains('col')) s.style.transform = `translateY(${-10 * text[i]}%)`; });
}

/* ---------- Segmented controls ---------- */
function movePill(seg, item) {
  const pill = $('.seg-pill', seg);
  $$('a,button', seg).forEach((b) => b.classList.toggle('on', b === item));
  if (!item) { pill.style.opacity = 0; return; }
  if (pill.style.opacity !== '1') { pill.style.transition = 'none'; }
  pill.style.width = `${item.offsetWidth}px`;
  pill.style.transform = `translateX(${item.offsetLeft}px)`;
  if (pill.style.transition) { pill.offsetWidth; pill.style.transition = ''; }
  pill.style.opacity = 1;
}

/* ---------- Dial, accent, theme ---------- */
const dial = $('#dial');
const SWEEP = 270, TICKS = 41;
$('.ticks').innerHTML = Array.from({ length: TICKS }, (_, i) => {
  const a = (-SWEEP / 2 + (SWEEP * i) / (TICKS - 1)) * Math.PI / 180, long = i % 10 === 0;
  const p = (r) => `${(140 + r * Math.sin(a)).toFixed(1)}" y#="${(140 - r * Math.cos(a)).toFixed(1)}`;
  return `<line x1="${p(long ? 120 : 124).replace('y#', 'y1')}" x2="${p(133).replace('y#', 'y2')}"/>`;
}).join('');
const tickEls = $$('.ticks line');
let dialValue = 50;
function setDial(v, snap) {
  v = Math.round(Math.max(0, Math.min(100, v)));
  if (Math.floor(v / 5) !== Math.floor(dialValue / 5)) tick();
  dialValue = v;
  dial.classList.toggle('snap', Boolean(snap));
  dial.style.setProperty('--a', `${-SWEEP / 2 + (SWEEP * v) / 100}deg`);
  dial.setAttribute('aria-valuenow', v);
  dial.setAttribute('aria-valuetext', v < 10 ? `${v}, square` : v > 90 ? `${v}, fully round` : `${v}`);
  $('#dialOut').textContent = v;
  root.style.setProperty('--k', v / 50);
  tickEls.forEach((t, i) => t.classList.toggle('lit', i / (TICKS - 1) <= v / 100));
}
let last = 0;
const angleAt = (e) => { const r = dial.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI; };
let exact = 50;
dial.addEventListener('pointerdown', (e) => { dial.setPointerCapture(e.pointerId); last = angleAt(e); exact = dialValue; });
dial.addEventListener('pointermove', (e) => {
  if (!dial.hasPointerCapture(e.pointerId)) return;
  const a = angleAt(e), d = ((a - last + 540) % 360) - 180; // relative drag, so grabbing anywhere never jumps
  last = a; exact = Math.max(0, Math.min(100, exact + (d / SWEEP) * 100)); setDial(exact);
});
dial.addEventListener('keydown', (e) => {
  const step = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2, PageUp: 10, PageDown: -10 }[e.key];
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? 100 : step ? dialValue + step : null;
  if (to === null) return;
  e.preventDefault(); setDial(to, true);
});

const ACCENTS = ['indigo', 'tomato', 'pine', 'plum'];
function setAccent(name) {
  root.dataset.accent = name;
  $$('.keys button').forEach((b) => { const on = b.dataset.accent === name; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
}
function radioKeys(group, pick) { // arrow keys move and select, as in native radios
  group.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const all = $$('[role=radio],[role=tab]', group), n = all[(all.indexOf(document.activeElement) + d + all.length) % all.length];
    n.focus(); pick(n);
  });
}
$$('.keys button').forEach((b) => b.addEventListener('click', () => setAccent(b.dataset.accent)));
radioKeys($('.keys'), (b) => setAccent(b.dataset.accent));
$('#keycap').addEventListener('click', async (e) => {
  setAccent(ACCENTS[(ACCENTS.indexOf(root.dataset.accent) + 1) % ACCENTS.length]);
  const k = e.currentTarget;
  if (e.detail === 0) { k.classList.add('down'); await wait(110); k.classList.remove('down'); } // keyboard press
});
function setTheme(dark) { // every surface changes in the same crossfade, not at its own speed
  const apply = () => { root.classList.add('theming'); root.dataset.theme = dark ? 'dark' : 'light'; $('#dark').checked = dark; root.offsetWidth; root.classList.remove('theming'); };
  if (document.startViewTransition && !document.hidden) document.startViewTransition(apply).ready.catch(() => {}); else apply();
}
$('#dark').addEventListener('change', (e) => { setTheme(e.target.checked); tick(900); });
$('#reset').addEventListener('click', () => { setDial(50, true); setAccent('indigo'); setTheme(false); });

/* ---------- Work: Tally ---------- */
const RANGES = {
  '7D': { delta: '↑ 12% on last week', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], v: [182, 210, 196, 241, 268, 304, 287] },
  '1M': { delta: '↑ 6% on last month', labels: ['W1', 'W2', 'W3', 'W4'], v: [1410, 1522, 1489, 1688] },
  '6M': { delta: '↓ 3% on the half before', labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], v: [6240, 5980, 5710, 6105, 6420, 6109] },
};
function setRange(key) {
  const { labels, v, delta } = RANGES[key], max = Math.max(...v);
  roll($('#tallyNum'), v.reduce((a, b) => a + b, 0).toLocaleString('en-US'));
  $('#tallyDelta').textContent = delta;
  $('#tallyDelta').style.color = delta.startsWith('↓') ? 'var(--ink-2)' : '';
  const bars = $('#bars');
  bars.innerHTML = v.map((n, i) => `<button type="button" class="bar${i === v.length - 1 ? ' last' : ''}" style="--h:0%;--i:${i}" aria-label="${labels[i]}: ${n.toLocaleString('en-US')} orders"><b aria-hidden="true">${n.toLocaleString('en-US')}</b><i></i><span aria-hidden="true">${labels[i]}</span></button>`).join('');
  bars.offsetWidth;
  $$('.bar', bars).forEach((b, i) => b.style.setProperty('--h', `${(v[i] / max) * 78}%`));
}
$$('[data-range]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-range]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  movePill(b.parentElement, b); setRange(b.dataset.range);
}));

/* ---------- Work: Fern ---------- */
const pickRow = (el, items, html) => {
  el.innerHTML = items.map((x, i) => `<button type="button" class="pick" role="radio" aria-checked="${i === 1}" tabindex="${i === 1 ? 0 : -1}" data-v="${x}">${html(x)}</button>`).join('');
  const pick = (b) => { $$('.pick', el).forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); when(); };
  $$('.pick', el).forEach((b) => b.addEventListener('click', () => pick(b)));
  radioKeys(el, pick);
};
const when = () => {
  const on = $$('.fern [aria-checked=true]').map((b) => b.dataset.v);
  $('#bookWhen').textContent = on.length === 2 ? `${on[0].split(' ')[0]}, ${on[1]}` : '';
  if ($('#book').dataset.s === 'done') $('#book').dataset.s = '';
};
pickRow($('#days'), ['Wed 7', 'Thu 8', 'Fri 9', 'Sat 10', 'Sun 11'], (x) => `<small>${x.split(' ')[0]}</small>${x.split(' ')[1]}`);
pickRow($('#times'), ['18:30', '19:15', '20:00'], (x) => x);
when();
$('#book').addEventListener('click', async (e) => {
  const b = e.currentTarget;
  if (b.dataset.s) { if (b.dataset.s === 'done') b.dataset.s = ''; return; }
  b.dataset.s = 'busy'; await wait(900);
  b.dataset.s = 'done'; toast(`Demo booking: ${$('#bookWhen').textContent}`);
});

/* ---------- Work: Relay ---------- */
$('#stackBtn').addEventListener('click', (e) => {
  const open = $('#stack').dataset.open !== 'true';
  $('#stack').dataset.open = open;
  e.currentTarget.setAttribute('aria-expanded', open);
  e.currentTarget.textContent = open ? 'Stack them' : 'Show all 3';
});

/* ---------- Bench ---------- */
async function copyText(btn, text) {
  try { await navigator.clipboard.writeText(text); } catch { toast('Copy is blocked in this browser'); return; }
  btn.classList.add('done'); toast('Copied');
  await wait(1600); btn.classList.remove('done');
}
$('#copy').addEventListener('click', (e) => copyText(e.currentTarget, location.href));

let seats = 8;
const setSeats = (n) => { seats = Math.max(1, Math.min(20, n)); roll($('#seats'), String(seats).padStart(2, '0')); $('[data-step="-1"]').disabled = seats === 1; $('[data-step="1"]').disabled = seats === 20; };
$$('[data-step]').forEach((b) => b.addEventListener('click', () => setSeats(seats + Number(b.dataset.step))));

const hold = $('#hold');
let holdTimer;
const holdStart = () => {
  if (hold.classList.contains('holding') || hold.classList.contains('gone')) return;
  hold.classList.add('holding');
  holdTimer = setTimeout(async () => {
    hold.classList.replace('holding', 'gone'); $('span', hold).textContent = 'Deleted'; tick(500);
    await wait(1500); hold.classList.remove('gone'); $('span', hold).textContent = 'Hold to delete';
  }, 900);
};
const holdEnd = () => { clearTimeout(holdTimer); hold.classList.remove('holding'); };
hold.addEventListener('pointerdown', holdStart);
['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((t) => hold.addEventListener(t, holdEnd));
hold.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) holdStart(); } });
hold.addEventListener('keyup', holdEnd);
hold.addEventListener('contextmenu', (e) => e.preventDefault());

const form = $('#mailForm'), mail = $('#mail'), HINT = $('#mailMsg').textContent;
const problem = (v) => !v ? 'Enter an email address.' : !v.includes('@') ? 'Add the @ sign, as in you@company.com.' : !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v) ? 'Finish the part after the @, as in company.com.' : '';
const say = (cls, msg) => { form.classList.remove('bad', 'ok'); if (cls) form.classList.add(cls); mail.setAttribute('aria-invalid', cls === 'bad'); $('#mailMsg').textContent = msg; };
form.addEventListener('submit', (e) => { e.preventDefault(); const p = problem(mail.value.trim()); say(p ? 'bad' : 'ok', p || 'That address looks right.'); if (p) mail.focus(); });
mail.addEventListener('input', () => { if (form.classList.contains('bad')) { if (!problem(mail.value.trim())) say('ok', 'That address looks right.'); } else say('', HINT); });

let toastTimer, undo;
function toast(msg, onUndo) {
  const t = $('#toast'), b = $('button', t);
  $('span', t).textContent = msg; b.hidden = !onUndo; undo = onUndo;
  t.classList.add('on'); arm();
}
const arm = () => { clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 4000); };
$('#toast').addEventListener('pointerenter', () => clearTimeout(toastTimer));
$('#toast').addEventListener('pointerleave', arm);
$('#toast').addEventListener('focusin', () => clearTimeout(toastTimer));
$('#toast').addEventListener('focusout', arm);
$('#toast button').addEventListener('click', () => undo?.());
$('#toastBtn').addEventListener('click', (e) => {
  const b = e.currentTarget; b.disabled = true; b.textContent = 'Archived';
  const back = () => { b.disabled = false; b.textContent = 'Archive item'; };
  const t = setTimeout(back, 4600);
  toast('Item archived', () => { clearTimeout(t); back(); toast('Item restored'); b.focus(); });
});

/* ---------- Process ---------- */
const lanes = $('.lanes');
const pickStage = (b) => {
  $$('[role=tab]', lanes).forEach((x) => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
  const out = $('#stageOut'); out.textContent = b.dataset.t; out.classList.remove('in'); out.offsetWidth; out.classList.add('in');
};
$$('[role=tab]', lanes).forEach((b) => b.addEventListener('click', () => pickStage(b)));
radioKeys(lanes, pickStage);

/* ---------- Start ---------- */
const briefText = () => { const d = new FormData($('#brief')); return `We need ${d.get('what')} for ${d.get('who')}, ready ${d.get('when')}.`; };
$('#brief').addEventListener('submit', (e) => { e.preventDefault(); location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('New project')}&body=${encodeURIComponent(briefText())}`; });
$('#copyBrief').addEventListener('click', (e) => copyText(e.currentTarget, briefText()));

/* ---------- Footer wordmark: letters gain weight near the cursor ---------- */
const word = $('#word');
word.innerHTML = [...'DesignFlow'].map((c) => `<span>${c}</span>`).join('');
const letters = [...word.children];
const weigh = (x) => letters.forEach((l) => {
  const r = l.getBoundingClientRect(), near = x === null ? 0 : Math.max(0, 1 - Math.abs(x - r.left - r.width / 2) / (word.offsetWidth * 0.22));
  l.style.setProperty('--w', Math.round(300 + near * 550)); l.style.setProperty('--p', `${Math.round(near * 100)}%`);
});
word.addEventListener('pointermove', (e) => weigh(e.clientX));
word.addEventListener('pointerleave', () => weigh(null));

/* ---------- Nav follows the section in view ---------- */
const nav = $('.top .seg'), links = $$('a', nav);
const spy = () => {
  const at = links.filter((a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.4).pop();
  movePill(nav, at && $('#start').getBoundingClientRect().top > innerHeight * 0.4 ? at : null);
};
addEventListener('scroll', spy, { passive: true });
const layout = () => { spy(); const r = $('.seg-s'); movePill(r, $('[aria-pressed=true]', r)); };
addEventListener('resize', layout);

setDial(50); setAccent('indigo'); setRange('7D'); setSeats(8); pickStage($('[role=tab]', lanes));
document.fonts.ready.then(layout);
