import { buildChapter, MONTHS, LEVEL, FORMAT_META, ITEMS, monthOf } from './content.js';
import { RENDER } from './activities.js';
import { say, stopSpeaking, sfx, setVoice, setSfx, scheduleReminder, onBackButton, exitApp, isNative } from './platform.js';

const APP = 'Tiny Trails';
const KEY = 'tinytrails_v1';
const BUDDIES = ['🦁', '🐰', '🐼', '🦊', '🦉', '🐘', '🐨', '🐯'];
const ACCENTS = [['en-US', 'US'], ['en-GB', 'UK'], ['en-AU', 'Australia'], ['en-IN', 'India'], ['en-CA', 'Canada']];
const ROLES = ['Mum', 'Dad', 'Grandparent', 'Caregiver', 'Other'];

// ---------------- State ----------------
const DEFAULT = { onboarded: false, child: { name: '', dobMonth: '', dobYear: '', buddy: '🦁' }, parent: { name: '', role: 'Mum' },
  voice: { lang: 'en-US', rate: 'normal' }, sounds: true, reminder: { on: true, time: '18:30' }, startDate: null,
  completed: {}, streak: { count: 0, best: 0, last: null }, minutes: 0, skills: {}, dayOffset: 0 };
let S = load();
function load() { try { return { ...structuredClone(DEFAULT), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return structuredClone(DEFAULT); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
setVoice(S.voice); setSfx(S.sounds);

// ---------------- Dates and unlocking ----------------
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
function realToday() { return new Date(); }
function effToday() { const d = realToday(); d.setDate(d.getDate() + (S.dayOffset || 0)); return d; }
function daysBetween(a, b) { const A = new Date(a.getFullYear(), a.getMonth(), a.getDate()); const B = new Date(b.getFullYear(), b.getMonth(), b.getDate()); return Math.round((B - A) / 86400000); }
function dayNumber() { if (!S.startDate) return 1; return Math.max(1, Math.min(LEVEL.days, daysBetween(parseKey(S.startDate), effToday()) + 1)); }
function unlockedThrough() { return Math.min(LEVEL.days, Math.ceil(dayNumber() / 7) * 7); }
function opensOn(chapter) { const wk = Math.ceil(chapter / 7); const d = parseKey(S.startDate); d.setDate(d.getDate() + (wk - 1) * 7); return d; }
const fmtDate = (d) => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
function currentChapter() { const u = unlockedThrough(); for (let c = 1; c <= u; c++) if (!S.completed[c]) return c; return Math.min(u + 1, LEVEL.days); }
const doneCount = () => Object.keys(S.completed).length;
const stars = () => Object.values(S.completed).reduce((a, c) => a + (c.stars || 3), 0);
function liveStreak() {
  if (!S.streak.last) return 0; const gap = daysBetween(parseKey(S.streak.last), effToday());
  return gap <= 1 ? S.streak.count : 0;
}
function childAgeText() {
  const { dobMonth, dobYear } = S.child; if (!dobMonth || !dobYear) return '';
  const now = new Date(); let m = (now.getFullYear() - +dobYear) * 12 + (now.getMonth() + 1 - +dobMonth);
  if (m < 0) return ''; const y = Math.floor(m / 12); m %= 12; return `${y} yr${y === 1 ? '' : 's'}${m ? ` ${m} mo` : ''}`;
}
const childName = () => S.child.name || 'little one';

// ---------------- DOM helpers ----------------
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const app = $('#app');
function toast(msg, ms = 2400) { const t = h('div', 'toast', msg); document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('show')); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms); }
function modal(html, cls = '') {
  const back = h('div', 'modal-back'); const m = h('div', `modal ${cls}`, html); back.appendChild(m); document.body.appendChild(back);
  requestAnimationFrame(() => back.classList.add('show'));
  const close = () => { back.classList.remove('show'); setTimeout(() => back.remove(), 250); modalStack.pop(); };
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  modalStack.push(close); return { el: m, close };
}
const modalStack = [];

// Confetti
const cv = h('canvas', 'confetti'); document.body.appendChild(cv); const cg = cv.getContext('2d'); let parts = []; let confRaf = null;
function confetti(x, y, n = 36) {
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  const cols = ['#FFC93C', '#FF6B6B', '#5BC0EB', '#7BD389', '#9B5DE5', '#F15BB5', '#FF9F1C'];
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 3, r: 4 + Math.random() * 6, c: cols[i % cols.length], a: 1, rot: Math.random() * 6, s: Math.random() < 0.5 });
  if (!confRaf) confRaf = requestAnimationFrame(stepConf);
}
function stepConf() {
  const k = devicePixelRatio; cg.clearRect(0, 0, cv.width, cv.height);
  parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.a -= 0.012; p.rot += 0.2; cg.globalAlpha = Math.max(0, p.a); cg.fillStyle = p.c; cg.save(); cg.translate(p.x * k, p.y * k); cg.rotate(p.rot); if (p.s) cg.fillRect(-p.r * k / 2, -p.r * k / 4, p.r * k, p.r * k / 2); else { cg.beginPath(); cg.arc(0, 0, (p.r * k) / 2, 0, 7); cg.fill(); } cg.restore(); });
  parts = parts.filter((p) => p.a > 0 && p.y < innerHeight + 40);
  confRaf = parts.length ? requestAnimationFrame(stepConf) : (cg.clearRect(0, 0, cv.width, cv.height), null);
}
function celebrateEl(el, n) { const r = el.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, n); }

// ================= ONBOARDING (for grown-ups) =================
let ob = 0;
function renderOnboarding() {
  const steps = [obWelcome, obHow, obChild, obParent, obHabit, obPromise];
  app.className = 'screen onboarding';
  app.innerHTML = '';
  const top = h('div', 'ob-hero'); top.innerHTML = heroArt(ob); app.appendChild(top);
  const card = h('div', 'ob-card slide-up'); app.appendChild(card);
  const dots = h('div', 'ob-dots'); steps.forEach((_, i) => dots.appendChild(h('span', i === ob ? 'on' : i < ob ? 'done' : ''))); card.appendChild(dots);
  steps[ob](card);
}
function heroArt(i) {
  const sets = [['🦁', '🐰', '🐘', '🦊', '🐼'], ['🎨', '🔢', '🎵', '📖', '🧩'], ['🌱', '🌼', '🌳'], ['💛', '🤗', '💛'], ['⏰', '🔥', '⭐'], ['🛡️', '💛', '🌈']][i];
  return `<div class="sky"><span class="cloud c1">☁️</span><span class="cloud c2">☁️</span><span class="sunny">☀️</span></div><div class="parade">${sets.map((e, k) => `<span class="emo lg" style="animation-delay:${k * 0.15}s">${e}</span>`).join('')}</div><div class="hill"></div>`;
}
function obNav(card, { next = 'Continue', onNext, back = true, disabled = false }) {
  const row = h('div', 'ob-nav');
  if (back && ob > 0) { const b = h('button', 'btn-ghost', '← Back'); b.onclick = () => { ob--; renderOnboarding(); }; row.appendChild(b); } else row.appendChild(h('span'));
  const n = h('button', 'btn-big btn-sun', next); n.disabled = disabled; n.onclick = async () => { sfx.tap(); if (onNext && (await onNext()) === false) return; ob++; renderOnboarding(); };
  row.appendChild(n); card.appendChild(row); return n;
}
function obWelcome(card) {
  card.insertAdjacentHTML('beforeend', `<div class="brand">🗺️ ${APP}</div><h1>One playground to learn, play and grow</h1>
  <p class="lead">Every day, your little one walks a new step on the trail: a short chapter of games, songs, stories and real-world play, made for the year they are two.</p>
  <div class="pill-row"><span class="pill">Ages 2–3 · Level 1</span><span class="pill">365 chapters</span><span class="pill">No ads, ever</span></div>`);
  obNav(card, { next: 'Get started', back: false });
}
function obHow(card) {
  card.insertAdjacentHTML('beforeend', `<h2>Built for how toddlers learn</h2>
  <div class="feature"><span class="fi" style="--c:#FFC93C">⏱️</span><div><b>About 10 minutes a day</b><p>One short chapter each day. A new week of chapters unlocks every 7 days.</p></div></div>
  <div class="feature"><span class="fi" style="--c:#5BC0EB">👆</span><div><b>Learn by doing</b><p>Tap, sort, sing, move and paint. Your child is always doing, never just watching.</p></div></div>
  <div class="feature"><span class="fi" style="--c:#F15BB5">💛</span><div><b>Together time, every day</b><p>Each chapter ends with a moment for the two of you, away from the screen.</p></div></div>
  <div class="feature"><span class="fi" style="--c:#7BD389">🌍</span><div><b>Everything a 2-year-old explores</b><p>Words, colours, shapes, counting, animals, feelings, habits, music and the world around them.</p></div></div>`);
  obNav(card, {});
}
function obChild(card) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const y = new Date().getFullYear(); const years = [y - 1, y - 2, y - 3, y - 4];
  card.insertAdjacentHTML('beforeend', `<h2>Who is exploring?</h2>
  <label class="field"><span>Child's first name or nickname</span><input id="cname" maxlength="18" placeholder="e.g. Maya" value="${esc(S.child.name)}"></label>
  <div class="field"><span>Birthday</span><div class="row2"><select id="dm"><option value="">Month</option>${months.map((m, i) => `<option value="${i + 1}" ${+S.child.dobMonth === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>
  <select id="dy"><option value="">Year</option>${years.map((v) => `<option ${+S.child.dobYear === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
  <div id="agenote" class="note"></div>
  <div class="field"><span>Pick a trail buddy</span><div class="buddies">${BUDDIES.map((b) => `<button class="buddy ${S.child.buddy === b ? 'sel' : ''}" data-b="${b}">${b}</button>`).join('')}</div></div>`);
  const upd = () => {
    S.child.name = $('#cname').value.trim(); S.child.dobMonth = $('#dm').value; S.child.dobYear = $('#dy').value;
    const a = childAgeText(); const months2 = a ? (new Date().getFullYear() - +S.child.dobYear) * 12 + (new Date().getMonth() + 1 - +S.child.dobMonth) : null;
    $('#agenote').innerHTML = !a ? '' : months2 >= 22 && months2 <= 40 ? `✅ ${esc(a)}: Level 1, the <b>Little Explorer</b> year, is a perfect fit.` : months2 < 22 ? `💡 ${esc(a)}: Level 1 is made for ages 2–3. Younger toddlers can join with lots of help from you.` : `💡 ${esc(a)}: Level 1 is made for ages 2–3. More levels are on the way; you can start here for now.`;
    btn.disabled = !S.child.name;
  };
  card.querySelectorAll('.buddy').forEach((b) => (b.onclick = () => { card.querySelectorAll('.buddy').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); S.child.buddy = b.dataset.b; sfx.pop(); }));
  const btn = obNav(card, { disabled: !S.child.name });
  ['input', 'change'].forEach((ev) => card.addEventListener(ev, upd)); upd();
}
function obParent(card) {
  card.insertAdjacentHTML('beforeend', `<h2>And you are…</h2>
  <label class="field"><span>Your first name</span><input id="pname" maxlength="20" placeholder="e.g. Priya" value="${esc(S.parent.name)}"></label>
  <div class="field"><span>I'm ${esc(childName())}'s…</span><div class="chips" id="roles">${ROLES.map((r) => `<button class="chip ${S.parent.role === r ? 'sel' : ''}">${r}</button>`).join('')}</div></div>
  <div class="field"><span>Voice accent</span><div class="chips" id="acc">${ACCENTS.map(([k, l]) => `<button class="chip ${S.voice.lang === k ? 'sel' : ''}" data-k="${k}">${l}</button>`).join('')}</div></div>
  <div class="field"><span>Voice speed</span><div class="chips" id="rate"><button class="chip ${S.voice.rate === 'gentle' ? 'sel' : ''}" data-k="gentle">Gentle</button><button class="chip ${S.voice.rate === 'normal' ? 'sel' : ''}" data-k="normal">Normal</button></div></div>
  <button class="btn-ghost small" id="hear">🔊 Hear the voice</button>`);
  const chipGroup = (id, fn) => card.querySelectorAll(`#${id} .chip`).forEach((c) => (c.onclick = () => { card.querySelectorAll(`#${id} .chip`).forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); sfx.tap(); fn(c); }));
  chipGroup('roles', (c) => (S.parent.role = c.textContent));
  chipGroup('acc', (c) => { S.voice.lang = c.dataset.k; setVoice(S.voice); say(`Hello ${childName()}! Let's go on an adventure.`); });
  chipGroup('rate', (c) => { S.voice.rate = c.dataset.k; setVoice(S.voice); say(`Hello ${childName()}! Let's go on an adventure.`); });
  $('#hear').onclick = () => say(`Hello ${childName()}! I'm so happy to play with you. Let's go on an adventure!`);
  obNav(card, { onNext: () => { S.parent.name = $('#pname').value.trim(); } });
}
function obHabit(card) {
  const presets = ['08:00', '12:30', '17:00', '18:30', '19:30'];
  card.insertAdjacentHTML('beforeend', `<h2>Make it a happy habit</h2>
  <p class="lead">Little ones love routines. Pick a daily time and we'll send you a gentle reminder.</p>
  <div class="chips" id="times">${presets.map((t) => `<button class="chip ${S.reminder.time === t ? 'sel' : ''}" data-t="${t}">${fmtTime(t)}</button>`).join('')}</div>
  <label class="field inline"><span>Or choose a time</span><input type="time" id="tcustom" value="${S.reminder.time}"></label>
  <label class="toggle"><input type="checkbox" id="ron" ${S.reminder.on ? 'checked' : ''}><span class="sw"></span> Daily reminder</label>
  <div class="streak-demo"><span class="flame">🔥</span><div><b>Keep your streak glowing</b><p>Finish one chapter a day to grow your streak. Miss a day? No stress, just start again.</p></div></div>`);
  card.querySelectorAll('#times .chip').forEach((c) => (c.onclick = () => { card.querySelectorAll('#times .chip').forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); S.reminder.time = c.dataset.t; $('#tcustom').value = c.dataset.t; sfx.tap(); }));
  $('#tcustom').onchange = (e) => { S.reminder.time = e.target.value; card.querySelectorAll('#times .chip').forEach((x) => x.classList.toggle('sel', x.dataset.t === e.target.value)); };
  $('#ron').onchange = (e) => (S.reminder.on = e.target.checked);
  obNav(card, { onNext: async () => { const r = await scheduleReminder({ ...S.reminder, childName: S.child.name }); if (S.reminder.on && !r.ok && r.reason === 'denied') toast('Notifications are off. You can turn them on later in Grown-ups.'); } });
}
function obPromise(card) {
  card.insertAdjacentHTML('beforeend', `<h2>Our promise to you</h2>
  <ul class="promises"><li>🚫 <b>No ads</b> and no surprise purchases for your child.</li><li>🔒 <b>No chatting</b> with anyone. ${esc(childName())} only ever plays with you.</li>
  <li>⏳ <b>Short and sweet.</b> We suggest a break after every chapter.</li><li>📱 <b>Your data stays on this phone.</b></li><li>🧑‍🔬 <b>Grounded in early-childhood research:</b> playful, hands-on, and shared with a grown-up.</li></ul>
  <p class="lead">Week 1 is ready. Chapters 1 to 7 are open, and a new week unlocks every 7 days.</p>`);
  obNav(card, { next: 'Let’s begin 🚀', onNext: () => { S.onboarded = true; S.startDate = S.startDate || dayKey(realToday()); save(); sfx.tada(); setTimeout(() => { tab = 'map'; render(); say(`Welcome, ${childName()}! Let's start the trail.`); }, 50); return false; } });
}
const fmtTime = (t) => { const [H, M] = t.split(':').map(Number); return new Date(2000, 0, 1, H, M).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };

// ================= MAIN SHELL =================
let tab = 'map';
function render() {
  if (!S.onboarded) return renderOnboarding();
  app.className = 'screen main'; app.innerHTML = '';
  app.appendChild(header());
  const body = h('div', 'body'); app.appendChild(body);
  ({ map: renderMap, explorers: renderExplorers, grownups: renderGrownups }[tab])(body);
  app.appendChild(navBar());
}
function header() {
  const st = liveStreak();
  const e = h('div', 'topbar');
  e.innerHTML = `<div class="me"><span class="avatar">${S.child.buddy}</span><div><b>${esc(childName())}</b><small>Level 1 · Little Explorer</small></div></div>
  <div class="stats"><span class="stat streak ${st ? 'lit' : ''}">🔥 ${st}</span><span class="stat">⭐ ${stars()}</span></div>`;
  e.querySelector('.streak').onclick = () => { say(st ? `${st} day streak! Keep it glowing.` : 'Play a chapter today to light your streak!'); toast(st ? `🔥 ${st}-day streak. Best: ${S.streak.best}` : '🔥 Play today to light your streak!'); };
  return e;
}
function navBar() {
  const n = h('nav', 'nav');
  [['map', '🗺️', 'Trail'], ['explorers', '🏆', 'Explorers'], ['grownups', '👪', 'Grown-ups']].forEach(([k, i, l]) => {
    const b = h('button', tab === k ? 'on' : '', `<span class="ni">${i}</span><span>${l}</span>`);
    b.onclick = () => { if (k === 'grownups' && tab !== 'grownups') return parentGate(() => { tab = k; render(); }); sfx.tap(); tab = k; render(); };
    n.appendChild(b);
  });
  return n;
}

// ================= TRAIL MAP =================
const SP = 118; // vertical spacing between chapter stops
const xAt = (i) => 50 + Math.sin(i * 0.95) * 27;
function renderMap(body) {
  body.classList.add('map-body');
  const unlocked = unlockedThrough(); const cur = currentChapter(); const today = dayNumber();
  const wk = Math.ceil(today / 7);
  const banner = h('div', 'week-banner', `<div><b>Week ${wk} is open</b><small>Chapters ${(wk - 1) * 7 + 1}–${Math.min(wk * 7, 365)} · next week opens ${fmtDate(opensOn(wk * 7 + 1))}</small></div><span class="wk-prog">${weekDone(wk)}/7</span>`);
  body.appendChild(banner);
  const trail = h('div', 'trail'); body.appendChild(trail);
  let lastMonth = 0;
  for (let w = 1; w <= 53; w++) {
    const first = (w - 1) * 7 + 1; if (first > 365) break; const last = Math.min(365, w * 7);
    const m = monthOf(first);
    if (m !== lastMonth) { lastMonth = m; const M = MONTHS[m - 1]; trail.appendChild(h('div', `month-banner m${m}`, `<span class="emo">${M.e}</span><div><small>Month ${m}</small><b>${M.n}</b></div>`)); }
    const sec = h('section', `week ${first > unlocked ? 'future' : ''}`); sec.style.background = MONTHS[m - 1].bg;
    const n = last - first + 1; const H = n * SP + 40; sec.style.height = H + 'px';
    // path
    const pts = []; for (let c = first; c <= last; c++) pts.push([xAt(c), (c - first) * SP + SP / 2 + 20]);
    const prevX = xAt(first - 1); const nextX = xAt(last + 1);
    let d = `M ${prevX} 0`; let px = prevX; let py = 0;
    for (const [x, y] of [...pts, [nextX, H]]) { const my = (py + y) / 2; d += ` C ${px} ${my}, ${x} ${my}, ${x} ${y}`; px = x; py = y; }
    sec.innerHTML = `<svg class="road" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${d}" class="road-edge"/><path d="${d}" class="road-fill"/><path d="${d}" class="road-dash"/></svg>`;
    sec.appendChild(h('div', 'week-label', `Week ${w}${first > unlocked ? ` · 🔒 opens ${fmtDate(opensOn(first))}` : ''}`));
    // decorations
    const deco = MONTHS[m - 1].pool; const decoE = ['🌳', '🌼', ...deco.filter((id) => ITEMS[id] && !['body', 'feeling', 'family'].includes(ITEMS[id].cat)).slice(0, 4).map((id) => ITEMS[id].e), '🦋', '🍄'];
    for (let k = 0; k < 3; k++) { const c = first + k * 2 + 1; if (c > last) break; const side = xAt(c) > 50 ? 12 : 84; const dd = h('span', 'deco', decoE[(w + k) % decoE.length]); dd.style.left = side + '%'; dd.style.top = (c - first) * SP + SP / 2 + 20 - 10 + 'px'; sec.appendChild(dd); }
    for (let c = first; c <= last; c++) {
      const done = !!S.completed[c]; const open = c <= unlocked; const isCur = c === cur && open;
      const node = h('button', `stop ${done ? 'done' : open ? 'open' : 'locked'} ${isCur ? 'current' : ''} ${c === today && !done ? 'today' : ''}`);
      node.style.left = xAt(c) + '%'; node.style.top = (c - first) * SP + SP / 2 + 20 + 'px';
      node.style.setProperty('--mc', monthColour(m));
      node.innerHTML = done ? `<span class="n">${c}</span><span class="badge">⭐</span>` : open ? `<span class="n">${c}</span>` : `<span class="lock">🔒</span>`;
      if (isCur) node.insertAdjacentHTML('beforeend', `<span class="you">${S.child.buddy}</span>`);
      if (open && (isCur || c === today)) node.insertAdjacentHTML('beforeend', `<span class="tag">${isCur ? 'Play' : 'Today'}</span>`);
      node.onclick = () => onStop(c, open);
      sec.appendChild(node);
    }
    trail.appendChild(sec);
  }
  trail.appendChild(h('div', 'trail-end', '🏁 Level 2 awaits at the end of the trail!'));
  requestAnimationFrame(() => { const el = trail.querySelector('.stop.current') || trail.querySelector('.stop.open'); if (el) body.scrollTop = el.offsetTop + el.parentElement.offsetTop - body.clientHeight / 2 + 40; });
}
const MC = ['#FF9F1C', '#F15BB5', '#5BC0EB', '#43AA8B', '#FF6B6B', '#9B5DE5', '#00BBF9', '#38B000', '#F9A620', '#EF476F', '#7B2CBF', '#FFB703'];
const monthColour = (m) => MC[m - 1];
function weekDone(w) { let n = 0; for (let c = (w - 1) * 7 + 1; c <= Math.min(365, w * 7); c++) if (S.completed[c]) n++; return n; }

function onStop(c, open) {
  if (!open) { sfx.soft(); const d = opensOn(c); toast(`🔒 Chapter ${c} opens on ${fmtDate(d)}`); say(`This one opens on ${d.toLocaleDateString(undefined, { weekday: 'long' })}. Wait and see!`); return; }
  sfx.tap(); chapterSheet(c);
}
function chapterSheet(c) {
  const ch = buildChapter(c);
  const done = S.completed[c];
  const m = modal(`<div class="sheet-top" style="--mc:${monthColour(ch.month)}"><span class="emo xl">${ch.monthEmoji}</span><small>Chapter ${c} · ${ch.monthName}</small><h2>${esc(ch.title)}</h2></div>
  <div class="acts">${ch.steps.map((s) => `<div class="act"><span class="emo">${s.icon}</span><span>${s.name}</span>${s.together ? '<i>💛</i>' : ''}</div>`).join('')}<div class="act t"><span class="emo">💛</span><span>Together time</span></div></div>
  <p class="tip">For grown-ups: about ${ch.steps.length * 2 + 2} minutes. Sit with ${esc(childName())} for the 💛 moments.</p>
  <button class="btn-big btn-sun" id="go">${done ? 'Play again ▶' : 'Let’s go! ▶'}</button>`, 'sheet');
  say(`Chapter ${c}. ${ch.title}`);
  $('#go', m.el).onclick = () => { m.close(); playChapter(c); };
}

// ================= CHAPTER PLAYER =================
let player = null;
async function playChapter(c) {
  const ch = buildChapter(c); const started = Date.now();
  const ov = h('div', 'player'); document.body.appendChild(ov);
  ov.innerHTML = `<div class="ptop"><button class="x" aria-label="Close">✕</button><div class="steps">${ch.steps.map((s) => `<span class="sdot">${s.icon}</span>`).join('')}<span class="sdot">💛</span></div></div><div class="stage"></div>`;
  ov.style.setProperty('--mc', monthColour(ch.month)); ov.style.background = MONTHS[ch.month - 1].bg;
  const stage = $('.stage', ov); let alive = true; let cleanups = [];
  player = { quit: () => confirmQuit() };
  const api = {
    get root() { return stage; }, say, sfx, alive: () => alive,
    clear: () => { cleanups.forEach((f) => f()); cleanups = []; stage.innerHTML = ''; },
    onCleanup: (f) => cleanups.push(f), celebrate: (el) => celebrateEl(el),
    praises: () => ['Yay!', `Great job, ${childName()}!`, 'You did it!', 'Wonderful!', 'Super star!', 'Hooray!', `Well done, ${childName()}!`, 'Fantastic!', 'High five!'],
    personal: (t) => t.replaceAll('{c}', childName()),
  };
  const close = () => { alive = false; api.clear(); stopSpeaking(); ov.remove(); player = null; render(); };
  function confirmQuit() {
    const m = modal(`<h3>Leave this chapter?</h3><p>Progress in this chapter won't be saved.</p><div class="row2"><button class="btn-big btn-ghost" id="stay">Keep playing</button><button class="btn-big btn-coral" id="leave">Leave</button></div>`);
    $('#stay', m.el).onclick = m.close; $('#leave', m.el).onclick = () => { m.close(); close(); };
  }
  $('.x', ov).onclick = confirmQuit;
  const dots = ov.querySelectorAll('.sdot');
  for (let i = 0; i < ch.steps.length; i++) {
    if (!alive) return;
    dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
    const s = ch.steps[i];
    api.clear();
    stage.innerHTML = `<div class="intro pop-in"><span class="emo xl">${s.icon}</span><h2>${s.name}</h2>${s.together ? '<div class="together-badge">💛 With your grown-up</div>' : ''}</div>`;
    await say(i === 0 ? `Let's play! ${s.name}!` : rand(['Next up', 'Now', 'Time for']) + `: ${s.name}!`);
    if (!alive) return;
    await new Promise((r) => setTimeout(r, 300));
    try { await RENDER[s.type](api, s.data); } catch (e) { console.error(e); }
    if (!alive) return;
    (S.skills[s.domain] = (S.skills[s.domain] || 0) + 1);
  }
  if (!alive) return;
  // Together time
  dots.forEach((d, k) => { d.classList.toggle('on', k === dots.length - 1); d.classList.toggle('done', k < dots.length - 1); });
  api.clear();
  stage.innerHTML = `<div class="together pop-in"><div class="tg-head"><span class="emo xl">💛</span><h2>Together time</h2><small>For ${esc(childName())} and ${esc(S.parent.name || 'you')}</small></div>
  <p class="tg-text">${esc(ch.together.text)}</p><p class="tg-tip">💡 ${esc(ch.together.tip)}</p>
  <button class="btn-big btn-green" id="tgdone">We did it together!</button><button class="btn-ghost" id="tglater">We'll do it later</button></div>`;
  say(`Together time! ${ch.together.text}`);
  await new Promise((r) => { $('#tgdone', stage).onclick = () => { sfx.good(); r(); }; $('#tglater', stage).onclick = r; });
  if (!alive) return;
  // Save progress
  const first = !S.completed[c];
  S.completed[c] = { at: dayKey(effToday()), stars: 3 };
  S.minutes += Math.max(1, Math.round((Date.now() - started) / 60000));
  const prevStreak = liveStreak(); const msg = bumpStreak(); save();
  // Celebration
  api.clear(); sfx.tada();
  stage.innerHTML = `<div class="celebrate pop-in"><div class="stars3"><span>⭐</span><span>⭐</span><span>⭐</span></div><h1>Chapter ${c} done!</h1>
  <div class="streak-big ${liveStreak() > prevStreak ? 'up' : ''}">🔥 <b>${liveStreak()}</b><small>day streak</small></div>
  ${msg ? `<p class="lead">${msg}</p>` : ''}<p class="lead">Time for a little break. See you on the trail ${c >= unlockedThrough() ? 'next week' : 'tomorrow'}!</p>
  <button class="btn-big btn-sun" id="home">Back to the trail 🗺️</button></div>`;
  confetti(innerWidth / 2, innerHeight / 3, 90);
  say(`Hooray, ${childName()}! Chapter ${c} is done! ${first ? 'Three shiny stars!' : ''}`);
  $('#home', stage).onclick = () => { close(); };
}
const rand = (a) => a[Math.floor(Math.random() * a.length)];
function bumpStreak() {
  const today = dayKey(effToday());
  if (S.streak.last === today) return '';
  const gap = S.streak.last ? daysBetween(parseKey(S.streak.last), effToday()) : 99;
  S.streak.count = gap === 1 ? S.streak.count + 1 : 1; S.streak.last = today; S.streak.best = Math.max(S.streak.best, S.streak.count);
  const c = S.streak.count;
  return { 3: '3 days in a row! The trail is getting brighter.', 7: 'A whole week streak! Amazing.', 14: 'Two weeks in a row! You two are a great team.', 30: 'A 30-day streak! What a habit.', 50: '50 days! Incredible.', 100: '100-day streak! Legendary explorers.' }[c] || (c === 1 ? 'Your streak is lit! Come back tomorrow to grow it.' : '');
}

// ================= EXPLORERS (progress board) =================
const SAMPLE = [['Ava', '🇺🇸', '🐰', 1.0], ['Noah', '🇬🇧', '🦊', 0.92], ['Aarav', '🇮🇳', '🐘', 0.97], ['Mia', '🇨🇦', '🐼', 0.85], ['Oliver', '🇦🇺', '🦁', 0.8], ['Sofia', '🇩🇪', '🦉', 0.74], ['Zara', '🇦🇪', '🐨', 0.9], ['Liam', '🇮🇪', '🐯', 0.66], ['Anaya', '🇸🇬', '🐰', 0.88], ['Lucas', '🇳🇱', '🦊', 0.6], ['Isla', '🇳🇿', '🐼', 0.7], ['Kabir', '🇮🇳', '🦁', 0.78]];
function renderExplorers(body) {
  const day = dayNumber(); const mine = doneCount(); const st = liveStreak();
  const peers = SAMPLE.map(([n, f, b, k], i) => ({ n, f, b, ch: Math.max(0, Math.round(day * k - (i % 3))), st: Math.max(0, Math.round(day * k * 0.6) - i), me: false }));
  peers.push({ n: childName(), f: '⭐', b: S.child.buddy, ch: mine, st, me: true });
  peers.sort((a, b) => b.ch - a.ch || b.st - a.st);
  const skills = Object.entries(S.skills).sort((a, b) => b[1] - a[1]);
  body.innerHTML = `<div class="page"><h1 class="page-title">Little Explorers</h1>
  <div class="card me-card"><span class="avatar big">${S.child.buddy}</span><div><b>${esc(childName())}</b><small>Level 1 · ${childAgeText() || 'Little Explorer'}</small></div>
  <div class="mini-stats"><div><b>${mine}</b><small>chapters</small></div><div><b>${stars()}</b><small>stars</small></div><div><b>${st}</b><small>streak</small></div></div></div>
  ${skills.length ? `<div class="card"><h3>Skills growing</h3><div class="skill-chips">${skills.map(([k, v]) => `<span class="schip">${skillIcon(k)} ${k} <b>${v}</b></span>`).join('')}</div></div>` : ''}
  <div class="card"><h3>Explorers on the trail</h3><p class="muted">See how little learners everywhere are growing. No chatting, no contact: just progress.</p>
  <ol class="board">${peers.map((p, i) => `<li class="${p.me ? 'me' : ''}"><span class="rank">${i + 1}</span><span class="avatar">${p.b}</span><span class="who">${esc(p.n)} <span class="flag">${p.f}</span></span><span class="val">🗺️ ${p.ch}</span><span class="val">🔥 ${p.st}</span></li>`).join('')}</ol>
  <p class="sample-note">Preview: the other explorers shown are sample families. The live community board will appear when accounts launch.</p></div></div>`;
}
const skillIcon = (k) => ({ Language: '🗣️', Colours: '🎨', Shapes: '🔺', Numbers: '🔢', Thinking: '🧠', Memory: '🃏', Listening: '👂', Feelings: '💛', Body: '🧍', Movement: '🤸', Creativity: '🖌️', 'Pre-writing': '✏️', Music: '🎵', 'Stories & values': '📖', 'Everyday world': '🏠' }[k] || '✨');

// ================= GROWN-UPS =================
function parentGate(onPass) {
  const a = 2 + Math.floor(Math.random() * 5); const b = 2 + Math.floor(Math.random() * 5); const ans = a + b;
  const opts = [ans, ans + 2, ans - 1].sort(() => Math.random() - 0.5);
  const m = modal(`<h3>For grown-ups only</h3><p>What is ${a} + ${b}?</p><div class="gate">${opts.map((o) => `<button class="btn-big btn-ghost" data-v="${o}">${o}</button>`).join('')}</div>`);
  m.el.querySelectorAll('[data-v]').forEach((x) => (x.onclick = () => { if (+x.dataset.v === ans) { m.close(); onPass(); } else { sfx.soft(); x.classList.add('shake'); } }));
}
function renderGrownups(body) {
  const day = dayNumber(); const wk = Math.ceil(day / 7); const ch = buildChapter(Math.min(currentChapter(), 365));
  const skills = Object.entries(S.skills).sort((a, b) => b[1] - a[1]); const maxS = Math.max(1, ...skills.map((s) => s[1]));
  body.innerHTML = `<div class="page"><h1 class="page-title">Hi ${esc(S.parent.name || 'there')} 👋</h1>
  <div class="card summary"><div><b>${doneCount()}</b><small>chapters done</small></div><div><b>${weekDone(wk)}/7</b><small>this week</small></div><div><b>${S.minutes}</b><small>minutes played</small></div><div><b>${S.streak.best}</b><small>best streak</small></div></div>
  <div class="card"><h3>💛 Today's together idea</h3><p>${esc(ch.together.text)}</p><p class="muted">💡 ${esc(ch.together.tip)}</p></div>
  <div class="card"><h3>What ${esc(childName())} is practising</h3>${skills.length ? skills.map(([k, v]) => `<div class="bar-row"><span>${skillIcon(k)} ${k}</span><div class="bar"><i style="width:${(v / maxS) * 100}%"></i></div><b>${v}</b></div>`).join('') : '<p class="muted">Finish a chapter to see skills here.</p>'}</div>
  <div class="card"><h3>This month: ${MONTHS[monthOf(day) - 1].e} ${MONTHS[monthOf(day) - 1].n}</h3><p class="muted">Day ${day} of 365 · Week ${wk} of 53</p></div>
  <div class="card settings"><h3>Settings</h3>
   <label class="field"><span>Child's name</span><input id="sname" value="${esc(S.child.name)}" maxlength="18"></label>
   <div class="field"><span>Trail buddy</span><div class="buddies">${BUDDIES.map((b) => `<button class="buddy ${S.child.buddy === b ? 'sel' : ''}" data-b="${b}">${b}</button>`).join('')}</div></div>
   <label class="toggle"><input type="checkbox" id="ron" ${S.reminder.on ? 'checked' : ''}><span class="sw"></span> Daily reminder at <input type="time" id="rtime" value="${S.reminder.time}"></label>
   <div class="field"><span>Voice accent</span><div class="chips" id="acc">${ACCENTS.map(([k, l]) => `<button class="chip ${S.voice.lang === k ? 'sel' : ''}" data-k="${k}">${l}</button>`).join('')}</div></div>
   <div class="field"><span>Voice speed</span><div class="chips" id="rate"><button class="chip ${S.voice.rate === 'gentle' ? 'sel' : ''}" data-k="gentle">Gentle</button><button class="chip ${S.voice.rate === 'normal' ? 'sel' : ''}" data-k="normal">Normal</button></div></div>
   <label class="toggle"><input type="checkbox" id="snd" ${S.sounds ? 'checked' : ''}><span class="sw"></span> Sound effects</label>
  </div>
  <div class="card tester"><h3>🧪 Test tools (preview build)</h3><p class="muted">Pretend time has passed to see weekly unlocking and streaks.</p>
   <div class="day-ctl"><button class="btn-ghost" id="dminus">− 1 day</button><span>Day <b>${day}</b></span><button class="btn-ghost" id="dplus">+ 1 day</button><button class="btn-ghost" id="dweek">+ 7 days</button></div>
   <button class="btn-ghost" id="dreset">Back to real date</button> <button class="btn-ghost danger" id="wipe">Reset everything</button></div>
  <p class="muted center">${APP} · Level 1 preview · ${isNative ? 'Android' : 'web'} build</p></div>`;
  const rerender = () => { save(); render(); };
  $('#sname').onchange = (e) => { S.child.name = e.target.value.trim() || S.child.name; rerender(); };
  body.querySelectorAll('.buddy').forEach((b) => (b.onclick = () => { S.child.buddy = b.dataset.b; rerender(); }));
  const resched = async () => { save(); const r = await scheduleReminder({ ...S.reminder, childName: S.child.name }); toast(!isNative ? 'Reminders work in the Android app' : r.ok ? (S.reminder.on ? `Reminder set for ${fmtTime(S.reminder.time)}` : 'Reminder off') : 'Please allow notifications in phone settings'); };
  $('#ron').onchange = (e) => { S.reminder.on = e.target.checked; resched(); };
  $('#rtime').onchange = (e) => { S.reminder.time = e.target.value; resched(); };
  body.querySelectorAll('#acc .chip').forEach((c) => (c.onclick = () => { S.voice.lang = c.dataset.k; setVoice(S.voice); say(`Hello ${childName()}!`); rerender(); }));
  body.querySelectorAll('#rate .chip').forEach((c) => (c.onclick = () => { S.voice.rate = c.dataset.k; setVoice(S.voice); say(`Hello ${childName()}!`); rerender(); }));
  $('#snd').onchange = (e) => { S.sounds = e.target.checked; setSfx(S.sounds); save(); };
  const shift = (n) => { const before = unlockedThrough(); S.dayOffset = (S.dayOffset || 0) + n; save(); if (unlockedThrough() > before) { sfx.unlock(); toast(`🔓 Week ${Math.ceil(dayNumber() / 7)} unlocked!`); } render(); };
  $('#dminus').onclick = () => { if (dayNumber() > 1) shift(-1); };
  $('#dplus').onclick = () => shift(1); $('#dweek').onclick = () => shift(7);
  $('#dreset').onclick = () => { S.dayOffset = 0; rerender(); };
  $('#wipe').onclick = () => { const m = modal(`<h3>Reset everything?</h3><p>This clears all progress on this phone.</p><div class="row2"><button class="btn-big btn-ghost" id="no">Cancel</button><button class="btn-big btn-coral" id="yes">Reset</button></div>`); $('#no', m.el).onclick = m.close; $('#yes', m.el).onclick = () => { localStorage.removeItem(KEY); location.reload(); }; };
}

// ================= Boot =================
onBackButton(() => {
  if (modalStack.length) return modalStack[modalStack.length - 1]();
  if (player) return player.quit();
  if (S.onboarded && tab !== 'map') { tab = 'map'; return render(); }
  if (!S.onboarded && ob > 0) { ob--; return renderOnboarding(); }
  exitApp();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeaking(); else if (S.onboarded && !player) render(); });
window.__tt = { S, render, playChapter, setTab: (t) => { tab = t; render(); }, save };
render();
