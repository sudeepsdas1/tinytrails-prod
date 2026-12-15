// Renderers for each activity format. Each returns a Promise that resolves when the child finishes.
import { ITEMS, COLOURS } from './content.js';

const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const art = (id) => { const it = ITEMS[id]; return it ? (it.a === 'your' ? `your ${it.n}` : it.a === 'some' ? it.n : `the ${it.n}`) : id; };
const nm = (id) => (ITEMS[id] ? ITEMS[id].n : COLOURS[id] ? COLOURS[id].n : id);
export function plural(n, name) {
  if (n === 1) return name;
  if (['fish', 'sheep', 'corn', 'broccoli', 'bread', 'milk', 'cheese', 'grapes', 'blueberries', 'shoes', 'feet', 'teeth', 'eyes', 'ears', 'hands', 'arms', 'legs'].includes(name)) return name;
  if (/(s|sh|ch|x)$/.test(name)) return name + 'es';
  if (/[^aeiou]y$/.test(name)) return name.slice(0, -1) + 'ies';
  if (name === 'mouse') return 'mice';
  return name + 's';
}
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

export function emoji(id, cls = '') { const it = ITEMS[id]; return `<span class="emo ${cls}">${it ? it.e : id}</span>`; }
export function shapeSvg(s, hex = '#3B82F6', size = 120) {
  const st = `fill="${hex}" stroke="#2B2D42" stroke-width="6" stroke-linejoin="round"`;
  const body = s === 'circle' ? `<circle cx="60" cy="60" r="50" ${st}/>` : s === 'square' ? `<rect x="12" y="12" width="96" height="96" rx="8" ${st}/>` : `<polygon points="60,10 112,104 8,104" ${st}/>`;
  return `<svg class="shape" viewBox="0 0 120 120" width="${size}" height="${size}">${body}</svg>`;
}
const blob = (c) => `<span class="blob" style="--c:${COLOURS[c].hex}"></span>`;

// ---------- Shared helpers ----------
function prompt(api, text) {
  const p = h('div', 'prompt'); p.innerHTML = `<button class="speak" aria-label="Hear again">🔊</button><span class="ptext">${text}</span>`;
  p.querySelector('.speak').onclick = () => api.say(p.dataset.line || text);
  api.root.appendChild(p); return p;
}
function setPrompt(p, text, line) { p.querySelector('.ptext').textContent = text; p.dataset.line = line || text; }
function nextButton(api, label = '') {
  return new Promise((resolve) => {
    const b = h('button', 'btn-next pop-in', `<span>${label || '➜'}</span>`);
    b.onclick = () => { api.sfx.tap(); b.remove(); resolve(); };
    api.root.appendChild(b);
  });
}
function togetherBadge(api, text = 'Do it together') { const b = h('div', 'together-badge', `💛 ${text}`); api.root.appendChild(b); return b; }
function doneButton(api, label = 'We did it!') {
  return new Promise((resolve) => {
    const b = h('button', 'btn-big btn-green pop-in', `✓ ${label}`);
    b.onclick = () => { api.sfx.good(); b.remove(); resolve(); };
    api.root.appendChild(b);
  });
}
async function praise(api, el, extra) { api.sfx.good(); if (el) api.celebrate(el); const p = rand(api.praises()); await api.say(extra ? `${p} ${extra}` : p); }

// Generic "tap the right one" rounds
async function choiceRounds(api, rounds, o) {
  for (const r of rounds) {
    if (!api.alive()) return;
    api.clear();
    const p = prompt(api, o.text(r));
    if (o.header) { const hd = h('div', 'choice-header'); hd.innerHTML = o.header(r); api.root.appendChild(hd); r._header = hd; }
    const grid = h('div', `choices n${o.options(r).length}`); api.root.appendChild(grid);
    const ask = o.ask(r); setPrompt(p, o.text(r), ask);
    let solved = false; let resolveRound;
    const done = new Promise((res) => (resolveRound = res));
    o.options(r).forEach((opt) => {
      const b = h('button', 'opt'); b.innerHTML = o.render(opt, r); grid.appendChild(b);
      b.onclick = async () => {
        if (solved) return;
        if (o.isRight(opt, r)) {
          solved = true; b.classList.add('right'); if (o.onRight) o.onRight(b, r);
          grid.querySelectorAll('.opt').forEach((x) => x !== b && x.classList.add('fade'));
          await praise(api, b, o.rightLine ? o.rightLine(r) : '');
          await wait(250); resolveRound();
        } else {
          api.sfx.soft(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          api.say(o.wrongLine ? o.wrongLine(opt, r) : `That’s ${art(opt)}. Try again!`);
        }
      };
    });
    await wait(300); api.say(ask);
    await done;
  }
}

// ---------- Formats ----------
export const RENDER = {
  async look_listen(api, d) {
    for (let i = 0; i < d.items.length; i++) {
      if (!api.alive()) return;
      api.clear(); const it = ITEMS[d.items[i].id];
      prompt(api, `Look and listen`).dataset.line = d.items[i].line;
      const card = h('button', 'big-card pop-in', `${emoji(it.id, 'xl')}<div class="label">${it.n}</div>`);
      card.onclick = () => { api.sfx.tap(); card.classList.remove('wiggle'); void card.offsetWidth; card.classList.add('wiggle'); api.say(d.items[i].line); };
      api.root.appendChild(card); api.root.appendChild(dots(i, d.items.length));
      await api.say(d.items[i].line);
      await nextButton(api);
    }
  },
  async look_shapes(api, d) {
    for (let i = 0; i < d.shapes.length; i++) {
      if (!api.alive()) return;
      api.clear(); const s = d.shapes[i];
      prompt(api, 'Meet the shape').dataset.line = s.line;
      const card = h('button', 'big-card pop-in', `${shapeSvg(s.s, COLOURS[s.col].hex, 170)}<div class="label">${s.s}</div>`);
      card.onclick = () => { api.sfx.tap(); card.classList.add('wiggle'); setTimeout(() => card.classList.remove('wiggle'), 600); api.say(s.line); };
      api.root.appendChild(card); api.root.appendChild(dots(i, d.shapes.length));
      await api.say(s.line); await nextButton(api);
    }
  },
  tap_find(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => `Find ${art(r.target)}`, ask: (r) => rand([`Where is ${art(r.target)}? Tap ${art(r.target)}!`, `Can you find ${art(r.target)}?`, `Tap ${art(r.target)}!`]),
      options: (r) => r.options, render: (id) => emoji(id, 'lg'), isRight: (id, r) => id === r.target,
      rightLine: (r) => `That’s ${art(r.target)}!`,
    });
  },
  tap_colour(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => `Find ${COLOURS[r.target].n}`, ask: (r) => rand([`Where is ${COLOURS[r.target].n}? Tap ${COLOURS[r.target].n}!`, `Tap the ${COLOURS[r.target].n} paint!`]),
      options: (r) => r.options, render: (c) => blob(c), isRight: (c, r) => c === r.target,
      rightLine: (r) => `That’s ${COLOURS[r.target].n}!`, wrongLine: (c, r) => `That’s ${COLOURS[c].n}. Where is ${COLOURS[r.target].n}?`,
    });
  },
  tap_shape(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => `Find the ${r.target}`, ask: (r) => `Where is the ${r.target}? Tap the ${r.target}!`,
      options: (r) => r.options, render: (o) => shapeSvg(o.s, COLOURS[o.col].hex, 110), isRight: (o, r) => o.s === r.target,
      rightLine: (r) => `That’s a ${r.target}!`, wrongLine: (o, r) => `That’s a ${o.s}. Find the ${r.target}!`,
    });
  },
  sound_guess(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => `Who says “${ITEMS[r.target].says}”?`,
      ask: (r) => (ITEMS[r.target].cat === 'vehicle' ? `What goes ${ITEMS[r.target].says}?` : `Listen! ${ITEMS[r.target].says}! Who says ${ITEMS[r.target].says}?`),
      header: () => '<div class="ear">👂</div>',
      options: (r) => r.options, render: (id) => emoji(id, 'lg'), isRight: (id, r) => id === r.target,
      rightLine: (r) => `${ITEMS[r.target].cat === 'vehicle' ? 'The' : 'The'} ${ITEMS[r.target].n} ${ITEMS[r.target].cat === 'vehicle' ? 'goes' : 'says'} ${ITEMS[r.target].says}!`,
      wrongLine: (id) => `That’s ${art(id)}. ${ITEMS[id].says ? `It ${ITEMS[id].cat === 'vehicle' ? 'goes' : 'says'} ${ITEMS[id].says}.` : ''} Try again!`,
    });
  },
  shadow_match(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => `Which shadow is ${art(r.target)}?`, ask: (r) => `Which shadow is ${art(r.target)}? Tap the shadow!`,
      header: (r) => emoji(r.target, 'lg'),
      options: (r) => r.options, render: (id) => emoji(id, 'lg shadow'), isRight: (id, r) => id === r.target,
      onRight: (b) => b.querySelector('.emo').classList.remove('shadow'), rightLine: (r) => `It’s ${art(r.target)}!`,
      wrongLine: () => 'Hmm, not that shadow. Look again!',
    });
  },
  puzzle(api, d) {
    return choiceRounds(api, d.rounds, {
      text: () => 'Finish the picture', ask: (r) => `Oh no! ${art(r.target)} is missing a piece. Which piece fits?`.replace(/^o/, 'O'),
      header: (r) => `<div class="puzzle"><span class="emo xl half-l">${ITEMS[r.target].e}</span><span class="slot"></span></div>`,
      options: (r) => r.options, render: (id) => `<span class="emo lg half-r">${ITEMS[id].e}</span>`, isRight: (id, r) => id === r.target,
      onRight: (b, r) => { const pz = r._header.querySelector('.puzzle'); pz.classList.add('done'); pz.innerHTML = `<span class="emo xl">${ITEMS[r.target].e}</span>`; },
      rightLine: (r) => `It’s ${art(r.target)}!`, wrongLine: () => 'That piece doesn’t fit. Try another!',
    });
  },
  opposites_tap(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => r.q, ask: (r) => r.q, options: (r) => (r.flip ? [r.b, r.a] : [r.a, r.b]),
      render: (id) => emoji(id, 'lg'), isRight: (id, r) => id === r.a, rightLine: (r) => r.line, wrongLine: () => 'Hmm, not that one. Try the other!',
    });
  },
  what_is_it_for(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => r.q, ask: (r) => r.q, options: (r) => r.options, render: (id) => emoji(id, 'lg'),
      isRight: (id, r) => id === r.a, rightLine: (r) => r.line, wrongLine: (id) => `That’s ${art(id)}. Try again!`,
    });
  },
  what_next(api, d) {
    return choiceRounds(api, d.rounds, {
      text: () => 'What comes next?', ask: (r) => `${r.first[1]} What comes next?`,
      header: (r) => `<div class="seq">${emoji(r.first[0], 'lg')}<span class="arrow">➜</span><span class="q">?</span></div>`,
      options: (r) => r.options, render: (id) => emoji(id, 'lg'), isRight: (id, r) => id === r.next, rightLine: (r) => r.line,
      onRight: (b, r) => { r._header.querySelector('.q').outerHTML = emoji(r.next, 'lg'); }, wrongLine: () => 'Hmm, what do we do next? Try again!',
    });
  },
  async bubble_pop(api, d) {
    api.clear();
    const t = COLOURS[d.target].n;
    const p = prompt(api, `Pop the ${t} bubbles!`);
    const field = h('div', 'bubbles'); api.root.appendChild(field);
    const meter = h('div', 'meter'); api.root.appendChild(meter);
    for (let i = 0; i < d.goal; i++) meter.appendChild(h('span', 'pip', ''));
    let popped = 0; let finished; const fin = new Promise((r) => (finished = r));
    const W = () => field.clientWidth; const Hh = () => field.clientHeight;
    const bubbles = new Set();
    function spawn(col) {
      const b = h('button', 'bubble'); const size = 78 + Math.random() * 34;
      b.style.setProperty('--c', COLOURS[col].hex); b.style.width = b.style.height = size + 'px';
      const st = { x: Math.random() * (W() - size), y: Hh() + 10, v: 0.45 + Math.random() * 0.45, ph: Math.random() * 6, col, el: b, size };
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (col === d.target) {
          api.sfx.pop(); b.classList.add('popped'); bubbles.delete(st); setTimeout(() => b.remove(), 250);
          meter.children[popped] && meter.children[popped].classList.add('on'); popped++;
          if (popped >= d.goal) finished(); else if (popped % 2 === 0) api.say(rand(['Pop!', 'Yay!', 'More!', 'Keep going!']));
        } else { api.sfx.soft(); b.classList.add('boing'); setTimeout(() => b.classList.remove('boing'), 400); api.say(`That one is ${COLOURS[col].n}. Pop the ${t} ones!`); }
      };
      field.appendChild(b); bubbles.add(st);
    }
    let last = 0; let raf;
    const loop = (ts) => {
      if (!api.alive()) return;
      if (ts - last > 750 && bubbles.size < 7) { last = ts; spawn(Math.random() < 0.6 ? d.target : rand(d.others)); }
      for (const s of bubbles) { s.y -= s.v * 2.2; s.ph += 0.03; s.el.style.transform = `translate(${s.x + Math.sin(s.ph) * 14}px, ${s.y}px)`; if (s.y < -s.size) { s.el.remove(); bubbles.delete(s); } }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); api.onCleanup(() => cancelAnimationFrame(raf));
    setPrompt(p, `Pop the ${t} bubbles!`, `Pop the ${t} bubbles! Pop, pop, pop!`);
    api.say(`Pop the ${t} bubbles! Pop, pop, pop!`);
    await fin; cancelAnimationFrame(raf);
    await praise(api, meter, `You popped all the ${t} bubbles!`);
  },
  async which_basket(api, d) {
    api.clear();
    const p = prompt(api, 'Sort it!');
    const stageEl = h('div', 'sort-item'); api.root.appendChild(stageEl);
    const row = h('div', 'baskets'); api.root.appendChild(row);
    const bEls = d.baskets.map((b) => {
      const el = h('button', 'basket', `${d.mode === 'colour' ? blob(b.key) : ''}<span class="blabel">${d.mode === 'colour' ? b.label : b.label}</span><span class="bin">🧺</span><span class="inside"></span>`);
      if (d.mode === 'colour') el.style.setProperty('--c', COLOURS[b.key].hex);
      row.appendChild(el); return el;
    });
    for (const item of d.items) {
      if (!api.alive()) return;
      stageEl.innerHTML = emoji(item.id, 'xl pop-in');
      const ask = d.mode === 'colour' ? `${cap(art(item.id))} is ${COLOURS[item.key].n}. Put it in the ${COLOURS[item.key].n} basket!` : `Where does ${art(item.id)} go?`;
      setPrompt(p, d.mode === 'colour' ? 'Which basket?' : 'Where does it go?', ask);
      api.say(d.mode === 'colour' ? `Which basket for ${art(item.id)}?` : ask);
      await new Promise((res) => {
        bEls.forEach((el, i) => {
          el.onclick = async () => {
            if (d.baskets[i].key === item.key) {
              bEls.forEach((x) => (x.onclick = null)); api.sfx.good();
              el.querySelector('.inside').insertAdjacentHTML('beforeend', emoji(item.id, 'sm'));
              stageEl.innerHTML = ''; api.celebrate(el);
              await api.say(rand(['Yes!', 'In it goes!', 'Good sorting!'])); res();
            } else { api.sfx.soft(); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); api.say(d.mode === 'colour' ? `Hmm, ${art(item.id)} is ${COLOURS[item.key].n}. Try the other basket!` : 'Try the other basket!'); }
          };
        });
      });
    }
    await praise(api, row, 'All sorted!');
  },
  async count_tap(api, d) {
    for (const r of d.rounds) {
      if (!api.alive()) return;
      api.clear(); const it = ITEMS[r.id];
      const p = prompt(api, `Count the ${plural(r.count, it.n)}`);
      const field = h('div', 'count-field'); api.root.appendChild(field);
      let n = 0; let resolve; const done = new Promise((res) => (resolve = res));
      const spots = [[22, 30], [62, 26], [42, 62], [16, 74], [72, 70]];
      for (let i = 0; i < r.count; i++) {
        const b = h('button', 'count-item pop-in', emoji(r.id, 'lg'));
        b.style.left = spots[i][0] + '%'; b.style.top = spots[i][1] + '%'; b.style.animationDelay = i * 0.12 + 's';
        b.onclick = () => {
          if (b.classList.contains('counted')) return;
          n++; b.classList.add('counted'); b.insertAdjacentHTML('beforeend', `<span class="num">${n}</span>`); api.sfx.inst('piano', n);
          api.say(cap(NUM[n]) + '!'); if (n === r.count) setTimeout(resolve, 700);
        };
        field.appendChild(b);
      }
      const ask = r.count === 1 ? `Tap the ${it.n} and count. One!` : `Let’s count the ${plural(r.count, it.n)}! Tap each one.`;
      setPrompt(p, `Count the ${plural(r.count, it.n)}`, ask); api.say(ask);
      await done; await praise(api, field, `${cap(NUM[r.count])} ${plural(r.count, it.n)}!`);
    }
  },
  big_small(api, d) {
    return choiceRounds(api, d.rounds, {
      text: (r) => `Tap the ${r.ask.toUpperCase()} ${nm(r.id)}`, ask: (r) => `Tap the ${r.ask} ${nm(r.id)}! The ${r.ask === 'big' ? 'BIG' : 'little'} one.`,
      options: (r) => (r.bigLeft ? ['big', 'small'] : ['small', 'big']),
      render: (sz, r) => `<span class="emo ${sz === 'big' ? 'xl' : 'sm'}">${ITEMS[r.id].e}</span>`,
      isRight: (sz, r) => sz === r.ask, rightLine: (r) => (r.ask === 'big' ? 'That one is big! Biiig!' : 'That one is small. Teeny tiny!'),
      wrongLine: (sz, r) => (r.ask === 'big' ? 'That one is small. Find the big one!' : 'That one is big. Find the small one!'),
    });
  },
  async peekaboo(api, d) {
    for (const r of d.rounds) {
      if (!api.alive()) return;
      api.clear(); const it = ITEMS[r.id];
      const p = prompt(api, `Where is ${art(r.id)}?`);
      const row = h('div', `cups n${r.cups}`); api.root.appendChild(row);
      const cups = [];
      for (let i = 0; i < r.cups; i++) { const c = h('div', 'cup-wrap'); c.innerHTML = `<div class="hidden-item">${i === r.at ? emoji(r.id, 'lg') : ''}</div><button class="cup">🎁</button>`; row.appendChild(c); cups.push(c); }
      cups.forEach((c) => c.classList.add('open'));
      setPrompt(p, `Here is ${art(r.id)}!`, `Here is ${art(r.id)}! Watch!`);
      await api.say(`Here is ${art(r.id)}! Watch carefully.`);
      await wait(400); cups.forEach((c) => c.classList.remove('open')); api.sfx.whoosh();
      await wait(700);
      let at = r.at;
      if (r.swap && api.alive()) {
        const other = (at + 1) % r.cups; const a = cups[at]; const b = cups[other];
        const dx = b.offsetLeft - a.offsetLeft;
        a.style.transition = b.style.transition = 'transform .9s ease-in-out';
        a.style.transform = `translateX(${dx}px)`; b.style.transform = `translateX(${-dx}px)`; api.sfx.whoosh();
        await wait(1000);
        a.style.transition = b.style.transition = 'none'; a.style.transform = b.style.transform = '';
        const ah = a.querySelector('.hidden-item').innerHTML; a.querySelector('.hidden-item').innerHTML = b.querySelector('.hidden-item').innerHTML; b.querySelector('.hidden-item').innerHTML = ah; at = other;
      }
      setPrompt(p, `Where is ${art(r.id)}?`, `Where is ${art(r.id)}? Tap a box!`);
      api.say(`Where is ${art(r.id)}? Tap a box!`);
      await new Promise((res) => {
        cups.forEach((c, i) => {
          c.querySelector('.cup').onclick = async () => {
            c.classList.add('open');
            if (i === at) { cups.forEach((x) => (x.querySelector('.cup').onclick = null)); await praise(api, c, `Peekaboo! You found ${art(r.id)}!`); res(); }
            else { api.sfx.soft(); api.say('Not here! Try another box.'); setTimeout(() => c.classList.remove('open'), 900); }
          };
        });
      });
    }
  },
  async match_pairs(api, d) {
    api.clear();
    const p = prompt(api, 'Find the pairs');
    const grid = h('div', `memory n${d.cards.length}`); api.root.appendChild(grid);
    const els = d.cards.map((id) => { const c = h('button', 'mcard up', `<span class="front">${emoji(id, 'lg')}</span><span class="back">⭐</span>`); c.dataset.id = id; grid.appendChild(c); return c; });
    setPrompt(p, 'Find the pairs', 'Look at the pictures! Remember where they are.');
    await api.say('Look at the pictures! Remember where they are.'); await wait(1600);
    els.forEach((c) => c.classList.remove('up')); api.sfx.whoosh();
    setPrompt(p, 'Find the pairs', 'Tap two cards. Find two the same!'); api.say('Tap two cards. Can you find two the same?');
    let open = []; let matched = 0; let resolve; const done = new Promise((r) => (resolve = r)); let busy = false;
    els.forEach((c) => {
      c.onclick = async () => {
        if (busy || c.classList.contains('up')) return;
        api.sfx.tap(); c.classList.add('up'); open.push(c);
        if (open.length === 2) {
          busy = true; const [a, b] = open; open = [];
          if (a.dataset.id === b.dataset.id) { a.classList.add('matched'); b.classList.add('matched'); api.sfx.good(); api.celebrate(b); matched += 2; await api.say(`Two ${plural(2, nm(a.dataset.id))}! A pair!`.replace('Two teeth', 'Teeth').replace('Two ears', 'Ears')); busy = false; if (matched === els.length) resolve(); }
          else { await wait(900); a.classList.remove('up'); b.classList.remove('up'); api.say('Not the same. Try again!'); busy = false; }
        }
      };
    });
    await done; await praise(api, grid, 'You found them all!');
  },
  async feelings_face(api, d) {
    for (const f of d.faces) {
      if (!api.alive()) return;
      api.clear(); const it = ITEMS[f];
      const p = prompt(api, `${cap(it.n)}`); togetherBadge(api, 'Make the face together');
      const card = h('div', 'big-card face pop-in', `${emoji(f, 'xl')}<div class="label">${it.n}</div>`); api.root.appendChild(card);
      const line = `${it.line} Can you make a ${it.n} face? Show your grown-up!`; setPrompt(p, `Make a ${it.n} face!`, line);
      await api.say(line); await doneButton(api, 'We made the face!');
    }
    if (!api.alive()) return;
    await choiceRounds(api, [d.quiz], {
      text: (r) => `Which face is ${r.target}?`, ask: (r) => `Which face is ${r.target}?`, options: (r) => r.options, render: (id) => emoji(id, 'lg'),
      isRight: (id, r) => id === r.target, rightLine: (r) => `Yes! That face is ${r.target}.`, wrongLine: (id) => `That face is ${id}. Try again!`,
    });
  },
  async body_touch(api, d) {
    for (const x of d.items) {
      if (!api.alive()) return;
      api.clear(); const it = ITEMS[x.id];
      const p = prompt(api, x.line + '!'); togetherBadge(api, 'Together time');
      const card = h('div', 'big-card pop-in', `${emoji(x.id, 'xl')}<div class="label">${it.n}</div>`); api.root.appendChild(card);
      await api.say(`${x.line}!`);
      if (d.turn && api.alive()) { const l2 = `Now, find your grown-up’s ${it.n}!`; setPrompt(p, l2, l2); await api.say(l2); }
      await doneButton(api, 'Done!');
      api.celebrate(card);
    }
  },
  async move_with_me(api, d) {
    for (const m of d.moves) {
      if (!api.alive()) return;
      api.clear();
      const p = prompt(api, m.cue); togetherBadge(api, 'Grown-ups move too!');
      const card = h('div', 'move-card', `${emoji(m.id, 'xl bouncy')}`); api.root.appendChild(card);
      await api.say(`${m.cue} Grown-ups too! Ready?`);
      const ring = h('div', 'timer'); ring.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="track"/><circle cx="50" cy="50" r="44" class="bar"/></svg><span class="tleft">${d.secs}</span>`;
      api.root.appendChild(ring); const bar = ring.querySelector('.bar'); const tl = ring.querySelector('.tleft');
      for (let s = 0; s < d.secs; s++) {
        if (!api.alive()) return;
        bar.style.strokeDashoffset = String(276 * (s / d.secs)); tl.textContent = d.secs - s; api.sfx.inst('drum');
        if (s === 1) api.say(m.chant); if (s === Math.floor(d.secs / 2) + 1) api.say(m.chant);
        await wait(1000);
      }
      bar.style.strokeDashoffset = '276'; tl.textContent = '✓';
      await praise(api, card);
    }
  },
  async magic_paint(api, d) {
    api.clear();
    const pic = PICS[d.pic];
    const p = prompt(api, 'Magic paint');
    const wrap = h('div', 'paint-wrap', pic.svg); api.root.appendChild(wrap);
    const pal = h('div', 'palette'); api.root.appendChild(pal);
    let current = d.palette[0];
    d.palette.forEach((c, i) => { const b = h('button', `paint ${i === 0 ? 'sel' : ''}`); b.style.setProperty('--c', COLOURS[c].hex); b.onclick = () => { current = c; pal.querySelectorAll('.paint').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); api.sfx.tap(); api.say(COLOURS[c].n); }; pal.appendChild(b); });
    const regions = [...wrap.querySelectorAll('[data-r]')]; const painted = new Set();
    // guided first step
    const guideR = regions[Math.floor(Math.random() * regions.length)]; const gName = guideR.dataset.r; const gShape = guideR.dataset.s;
    const gCol = d.palette[1 % d.palette.length];
    const gLine = `Tap ${COLOURS[gCol].n} paint, then paint the ${gShape || gName} ${COLOURS[gCol].n}!`;
    setPrompt(p, `Paint the ${gShape || gName} ${COLOURS[gCol].n}`, gLine);
    await api.say(gLine);
    let guided = false; let resolve; const done = new Promise((r) => (resolve = r)); let shownDone = false;
    regions.forEach((r) => {
      r.addEventListener('click', async () => {
        r.style.fill = COLOURS[current].hex; r.classList.add('splash'); setTimeout(() => r.classList.remove('splash'), 400); api.sfx.pop(); painted.add(r);
        if (!guided && r === guideR && current === gCol) { guided = true; api.celebrate(wrap); await api.say(`Beautiful ${COLOURS[gCol].n} ${gShape || gName}! Now paint anything you like.`); setPrompt(p, 'Paint anything you like!', 'Paint anything you like!'); }
        else if (!guided && r === guideR) { api.say(`That’s ${COLOURS[current].n}. Try ${COLOURS[gCol].n} for the ${gShape || gName}!`); }
        if (guided && painted.size >= Math.min(3, regions.length) && !shownDone) { shownDone = true; doneButton(api, 'Finished!').then(resolve); }
      });
    });
    await done; await praise(api, wrap, 'What a lovely painting!');
  },
  async trace(api, d) {
    for (const t of d.paths) {
      if (!api.alive()) return;
      api.clear();
      const p = prompt(api, t.label); const geo = TRACE_GEO[t.id];
      const wrap = h('div', 'trace-wrap');
      wrap.innerHTML = `<svg viewBox="0 0 300 380" class="trace-svg"><path d="${geo.d}" class="guide"/><path d="${geo.d}" class="ink" pathLength="1"/></svg><span class="emo lg tstart">${ITEMS[t.from].e}</span><span class="emo lg tend">${t.from === t.to ? '' : ITEMS[t.to].e}</span><canvas></canvas>`;
      api.root.appendChild(wrap);
      const svg = wrap.querySelector('svg'); const path = wrap.querySelector('.guide'); const ink = wrap.querySelector('.ink');
      const L = path.getTotalLength(); const pts = []; for (let i = 0; i <= 40; i++) pts.push(path.getPointAtLength((L * i) / 40));
      const place = (el, pt) => { const r = svg.getBoundingClientRect(); const k = r.width / 300; el.style.left = pt.x * k + 'px'; el.style.top = pt.y * k + 'px'; };
      const st = wrap.querySelector('.tstart'); const en = wrap.querySelector('.tend');
      await wait(30); place(st, pts[0]); place(en, pts[40]);
      const cv = wrap.querySelector('canvas'); const r0 = svg.getBoundingClientRect(); cv.width = r0.width; cv.height = r0.height; const g = cv.getContext('2d');
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = 'rgba(255,183,3,.9)';
      setPrompt(p, t.label, `${t.label} Put your finger on the ${nm(t.from)} and follow the dots.`); api.say(`${t.label} Put your finger on the ${nm(t.from)} and follow the dots.`);
      const covered = new Array(41).fill(false); let drawing = false; let lastP = null; let resolve; const done = new Promise((r) => (resolve = r)); let finished = false;
      const toSvg = (e) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 300, y: ((e.clientY - r.top) / r.width) * 300, cx: e.clientX - r.left, cy: e.clientY - r.top }; };
      cv.onpointerdown = (e) => { drawing = true; lastP = toSvg(e); cv.setPointerCapture(e.pointerId); };
      cv.onpointerup = () => { drawing = false; lastP = null; };
      cv.onpointermove = (e) => {
        if (!drawing || finished) return; const q = toSvg(e);
        g.beginPath(); g.moveTo(lastP.cx, lastP.cy); g.lineTo(q.cx, q.cy); g.stroke(); lastP = q;
        pts.forEach((pt, i) => { if (!covered[i] && Math.hypot(pt.x - q.x, pt.y - q.y) < 34) { covered[i] = true; if (i % 8 === 0) api.sfx.tap(); } });
        const frac = covered.filter(Boolean).length / covered.length; ink.style.strokeDashoffset = String(1 - frac);
        if (frac > 0.8 && !finished) { finished = true; resolve(); }
      };
      await done;
      st.style.transition = 'left 1s ease, top 1s ease'; place(st, pts[40]); g.clearRect(0, 0, cv.width, cv.height); ink.style.strokeDashoffset = '0';
      await wait(300); await praise(api, wrap, t.from === t.to ? 'Round and round!' : `The ${nm(t.from)} made it!`);
    }
  },
  async music_play(api, d) {
    api.clear();
    const p = prompt(api, 'Play the band!');
    const grid = h('div', `band n${d.instruments.length}`); api.root.appendChild(grid);
    let want = null; let resolveAsk = null; let k = 0;
    const pads = d.instruments.map((name, i) => {
      const b = h('button', `pad c${i}`, `${emoji(name, 'lg')}<span class="label">${nm(name)}</span>`);
      b.onclick = () => {
        api.sfx.inst(name, k++); b.classList.remove('boom'); void b.offsetWidth; b.classList.add('boom');
        if (want) { if (name === want) { const r = resolveAsk; want = null; resolveAsk = null; api.celebrate(b); r(); } else api.say(`That’s the ${nm(name)}. Find the ${nm(want)}!`); }
      };
      grid.appendChild(b); return b;
    });
    setPrompt(p, 'Tap to play!', 'This is your band! Tap each one to play.');
    await api.say('This is your band! Tap each one to play.'); await wait(2500);
    for (const a of d.asks) {
      if (!api.alive()) return;
      const line = `Play the ${nm(a)}! ${cap(ITEMS[a].says)}!`; setPrompt(p, `Play the ${nm(a)}!`, line);
      const got = new Promise((r) => { want = a; resolveAsk = r; }); api.say(line); await got; await api.say(rand(['Yay!', 'Lovely music!', 'Well played!']));
    }
    await praise(api, grid, 'What a band!');
  },
  async clap_along(api, d) {
    api.clear();
    const p = prompt(api, 'Clap along!'); togetherBadge(api, 'Clap together');
    const lines = d.rhyme;
    const card = h('div', 'rhyme', `<div class="r1">${lines[0]}</div><div class="r2">${lines[1]}</div>`); api.root.appendChild(card);
    setPrompt(p, 'Clap along!', `${lines[0]} ${lines[1]}`);
    await api.say(`${lines[0]} ${lines[1]}`);
    const btn = h('button', 'clap-btn', '👏'); api.root.appendChild(btn);
    let claps = 0; btn.onpointerdown = () => { claps++; api.sfx.clap(); btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); };
    api.say('Now clap with me! Clap, clap, clap!');
    await wait(1600);
    for (let i = 0; i < d.claps; i++) { if (!api.alive()) return; btn.classList.add('beat'); api.sfx.inst('drum'); await wait(380); btn.classList.remove('beat'); await wait(320); }
    await praise(api, btn, claps >= 4 ? 'Great clapping!' : '');
  },
  async story_time(api, d) {
    const s = d.story;
    for (let i = 0; i < s.panels.length; i++) {
      if (!api.alive()) return;
      api.clear(); const [e1, e2, txt] = s.panels[i]; const line = api.personal(txt);
      prompt(api, s.title).dataset.line = line;
      const card = h('div', 'story-card pop-in', `<div class="scene"><span class="emo xl">${e1}</span><span class="emo xl">${e2}</span></div><div class="caption">${line}</div>`);
      api.root.appendChild(card); api.root.appendChild(dots(i, s.panels.length));
      await api.say(line); await nextButton(api);
    }
    if (!api.alive()) return;
    const q = s.q; const special = (id) => (id === 'hug' ? '🤗' : ITEMS[id] ? ITEMS[id].e : id);
    await choiceRounds(api, [q], {
      text: (r) => r.text, ask: (r) => r.text, options: (r) => (Math.random() < 0.5 ? [r.a, r.d] : [r.d, r.a]),
      render: (id) => `<span class="emo lg">${special(id)}</span>`, isRight: (id, r) => id === r.a,
      rightLine: (r) => r.aText || '', wrongLine: () => 'Hmm, think about the story. Try again!',
    });
  },
};

function dots(i, n) { const d = h('div', 'dots'); for (let k = 0; k < n; k++) d.appendChild(h('span', k <= i ? 'on' : '')); return d; }
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

// ---------- Paint pictures ----------
const R = (r, s, el) => el.replace('<', `<`).replace(/^<(\w+)/, `<$1 data-r="${r}"${s ? ` data-s="${s}"` : ''}`);
const PICS = {
  sun: { svg: `<svg viewBox="0 0 300 300">${R('sky', '', '<rect x="6" y="6" width="288" height="288" rx="24"/>')}${R('rays', '', '<path d="M150 22 L165 70 L135 70Z M150 278 L135 230 L165 230Z M22 150 L70 135 L70 165Z M278 150 L230 165 L230 135Z M60 60 L100 88 L88 100Z M240 240 L200 212 L212 200Z M240 60 L212 100 L200 88Z M60 240 L88 200 L100 212Z"/>')}${R('sun', 'circle', '<circle cx="150" cy="150" r="70"/>')}</svg>` },
  house: { svg: `<svg viewBox="0 0 300 300">${R('sun', 'circle', '<circle cx="250" cy="52" r="32"/>')}${R('roof', 'triangle', '<polygon points="150,40 262,140 38,140"/>')}${R('wall', 'square', '<rect x="62" y="140" width="176" height="140"/>')}${R('door', '', '<rect x="130" y="200" width="44" height="80" rx="6"/>')}${R('window', 'square', '<rect x="80" y="166" width="38" height="38"/>')}</svg>` },
  balloons: { svg: `<svg viewBox="0 0 300 300"><path d="M75 152 Q85 210 150 280 M150 137 L150 280 M225 152 Q215 210 150 280" class="line"/>${R('first balloon', 'circle', '<ellipse cx="75" cy="100" rx="46" ry="52"/>')}${R('middle balloon', 'circle', '<ellipse cx="150" cy="84" rx="46" ry="52"/>')}${R('last balloon', 'circle', '<ellipse cx="225" cy="100" rx="46" ry="52"/>')}</svg>` },
  boat: { svg: `<svg viewBox="0 0 300 300">${R('sea', '', '<path d="M6 230 Q40 210 75 230 T150 230 T225 230 T294 230 L294 294 L6 294Z"/>')}${R('sail', 'triangle', '<polygon points="150,40 150,190 60,190"/>')}${R('flag', 'triangle', '<polygon points="160,40 210,60 160,80"/>')}${R('boat', '', '<polygon points="50,200 250,200 220,250 80,250"/>')}</svg>` },
  icecream: { svg: `<svg viewBox="0 0 300 300">${R('cone', 'triangle', '<polygon points="95,150 205,150 150,288"/>')}${R('ice cream', 'circle', '<circle cx="150" cy="118" r="66"/>')}${R('cherry', 'circle', '<circle cx="150" cy="44" r="18"/>')}</svg>` },
  flower: { svg: `<svg viewBox="0 0 300 300">${R('stem', '', '<rect x="142" y="150" width="16" height="140" rx="8"/>')}${R('leaf', '', '<ellipse cx="190" cy="230" rx="38" ry="18" transform="rotate(-25 190 230)"/>')}<g data-r="petals"><circle cx="150" cy="52" r="34"/><circle cx="207" cy="92" r="34"/><circle cx="186" cy="160" r="34"/><circle cx="114" cy="160" r="34"/><circle cx="93" cy="92" r="34"/></g>${R('middle', 'circle', '<circle cx="150" cy="110" r="38"/>')}</svg>` },
};
const TRACE_GEO = {
  down: { d: 'M150 50 L150 330' }, down2: { d: 'M150 50 L150 330' },
  across: { d: 'M40 190 L260 190' }, across2: { d: 'M40 190 L260 190' },
  circle: { d: 'M150 70 A110 110 0 1 1 149.9 70' },
};
