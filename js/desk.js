/* The desk: paper, tools, playback, saving and the sketchbook, shared by every lesson.
   A lesson calls Desk({...}) with its words, guides and way of reading motion.
   Each lesson has three takes: a and b are led, c is dealt from a deck of cards. */
const LESSONS = [
  { page: 'index.html', name: 'It’s alive!' },
  { page: 'lesson2.html', name: 'Mind the gaps' },
  { page: 'lesson3.html', name: 'Wait for it' },
  { page: 'lesson4.html', name: 'Everything swings' },
  { page: 'lesson5.html', name: 'Boing!' },
  { page: 'lesson6.html', name: 'Ready, steady…' },
  { page: 'lesson7.html', name: 'The tail end' },
  { page: 'lesson8.html', name: 'Strike a pose' },
  { page: 'lesson9.html', name: 'Look over here' },
  { page: 'lesson10.html', name: 'Too much' },
  { page: 'lesson11.html', name: 'Meanwhile…' },
  { page: 'lesson12.html', name: 'Ten seconds' }
];
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function Desk(L) {
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" class="defs" aria-hidden="true">
  <filter id="b1"><feTurbulence baseFrequency=".03" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
  <filter id="b2"><feTurbulence baseFrequency=".03" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
  <filter id="b3"><feTurbulence baseFrequency=".03" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
</svg>

<header>
  <div class="brand"><span>Flipbook School</span> ${LESSONS.map((l, i) => `<a href="${l.page}" title="${l.name}" aria-label="Lesson ${i + 1}: ${l.name}"${i + 1 === L.number ? ' aria-current="page"' : ''}>${i + 1}</a>`).join('')}</div>
  <nav aria-label="Parts of this lesson">${['a', 'b', 'c'].map((k, i) => `<button data-take="${k}">${L.parts[i]}</button>`).join('')}</nav>
  <div class="right">
    <button id="sound" class="quiet" aria-pressed="true">Sound on</button>
    <button id="book" class="quiet">Sketchbook <b id="count">0</b></button>
  </div>
</header>

<main>
  <section class="say" aria-live="polite">
    <h1 id="title"></h1>
    <p id="text"></p>
    <p id="more" class="more"></p>
  </section>

  <section class="desk" aria-label="Drawing desk">
    <div class="sheet">
      <div class="paper" id="paper">
        <canvas id="main" width="1200" height="900" role="img" aria-label="Your drawing"></canvas>
        <div class="burst" id="burst" aria-hidden="true"></div>
        <p class="hint" id="hint">draw here</p>
      </div>
      <div class="pegs" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>
    <div class="tools" role="toolbar" aria-label="Drawing tools">
      <div class="set">
        <button data-tool="ink" title="Pen (B)"><svg viewBox="0 0 40 16" aria-hidden="true"><path d="M3 11c6-9 9-8 11-3s6 4 9-1 8-4 14-1" stroke-width="2.6"/></svg>Pen</button>
        <button data-tool="paint" title="Paint (P)"><svg viewBox="0 0 40 16" aria-hidden="true"><path d="M7 9c8-3 18 2 26-2" stroke-width="11"/></svg>Paint</button>
        <button data-tool="erase" title="Eraser (E)"><svg viewBox="0 0 40 16" aria-hidden="true"><path d="M3 9h9M28 9h9" stroke-width="3"/><path d="M16 9h8" stroke-width="3" stroke-dasharray=".1 4"/></svg>Eraser</button>
      </div>
      <div class="set swatches" id="swatches" role="group" aria-label="Colour"></div>
      <div class="set small">
        <button id="undo" title="Undo (Z)">Undo</button>
        <button id="redo" title="Redo (Shift+Z)">Redo</button>
        <button id="clear">Clear</button>
        <button id="light" aria-pressed="true" title="Show the previous drawing in blue (L)">Light table</button>
      </div>
    </div>
    <div class="reel">
      <button id="play" class="play" title="Play or stop (Space)">Play</button>
      <ol id="strip" class="strip" aria-label="Your drawings, in order"></ol>
      <label class="speed"><span id="fpsText"></span><input id="fps" type="range" min="2" max="14" step="1" aria-label="Drawings per second"></label>
    </div>
    <div class="edits" id="edits">
      <button id="addBlank">Add a blank</button>
      <button id="addCopy">Copy this one</button>
      <button id="remove">Remove this one</button>
    </div>
  </section>

  <section class="act">
    <button id="go" class="go"></button>
    <div class="also" id="also"></div>
    <figure id="peek" hidden><canvas id="mini" width="480" height="360" aria-hidden="true"></canvas><figcaption>Moving so far</figcaption></figure>
    <p id="toast" role="status"></p>
  </section>
</main>

<dialog id="sketchbook" aria-labelledby="bookTitle">
  <div class="bookhead"><h2 id="bookTitle">Your sketchbook</h2><button id="shut" class="quiet">Close</button></div>
  <p id="bookText"></p>
  <ul id="pages"></ul>
</dialog>`);
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLOURS = [['ink', '#1d1b4c'], ['red', '#e2364f'], ['orange', '#ff8a2a'], ['yellow', '#ffd02e'],
    ['green', '#35b37a'], ['blue', '#3f8efc'], ['pink', '#ff9ec4'], ['white', '#ffffff']];
  const SIZE = { ink: 9, paint: 46, erase: 42 };
  const SCALE = L.scale || 1.5, MAX = L.max;
  // Which take is free-form (kept with its card, open to adding pages), and which one the card is dealt for.
  const FREE = L.free || 'c', DEAL = L.deals || 'c';

  const { moods: MOODS, twists: TWISTS } = Cards[L.number];

  /* ---------- state ---------- */
  const take = (n, fps) => ({ frames: Array.from({ length: n }, () => ({ s: [], back: [], fwd: [] })), fps, kept: false });
  const KEY = 'flipbook-school-' + L.number, BOOK = 'flipbook-school-book';
  let st = { at: 'a', a: L.first(take), b: null, c: null, woke: false, mood: 0, twist: null, seen: [], sound: true };
  let cur = 0, playing = false, frozen = false, tool = 'ink', lamp = true;
  const colour = { ink: '#1d1b4c', paint: '#ffd02e' };
  // A page can arrive with something already on it (`base` strokes); it still counts as empty until you add to it.
  const empty = f => f.s.length <= (f.base || 0) || Ink.blank(f.s);
  const T = () => st[st.at];
  const F = () => T().frames[cur];
  const drawn = t => t.frames.filter(f => !empty(f));
  const whole = t => drawn(t).length === t.frames.length;

  try {
    const old = Ink.thaw(localStorage.getItem(KEY));
    if (old && old.v === 1) {
      st = Object.assign(st, old);
      ['a', 'b', 'c'].forEach(k => st[k] && st[k].frames.forEach(f => { f.back = []; f.fwd = []; }));
    }
  } catch (e) { /* storage blocked or damaged: start fresh */ }

  // The sketchbook is shared by all lessons. It began life inside lesson one's own save.
  let book = [];
  function openStore() {
    try {
      const own = localStorage.getItem(BOOK);
      if (own) book = Ink.thaw(own);
      else {
        const one = Ink.thaw(localStorage.getItem('flipbook-school-1'));
        book = ((one && one.book) || []).map(k => ({ lesson: 1, ...k }));
        if (book.length) localStorage.setItem(BOOK, Ink.freeze(book));
      }
    } catch (e) { /* keep whatever is in memory */ }
  }
  openStore();
  delete st.book;
  if (L.deals && !st.told) { st.mood = Math.random() * MOODS.length | 0; st.told = true; }

  const slim = t => t && { ...t, frames: t.frames.map(f => ({ s: f.s, hold: f.hold, base: f.base, note: f.note })) };
  function store(key, value) {
    try { localStorage.setItem(key, Ink.freeze(value)); return true; }
    catch (e) { toast(book.length > 5 ? 'There’s no room left to save. Delete a few sketchbook pages to make some.' : 'This browser couldn’t save that. Your drawings will last until you close the page.'); return false; }
  }
  const save = () => store(KEY, { v: 1, ...st, a: slim(st.a), b: slim(st.b), c: slim(st.c) });
  const saveBook = () => store(BOOK, book);

  /* ---------- sound ---------- */
  let ac;
  function audio() {
    if (!st.sound) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { return null; }
    return ac;
  }
  function pip(freq, when = 0, len = 0.16, to = freq) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + 0.02);
  }
  function flick() { // a sheet of paper turning
    const a = audio(); if (!a) return;
    const n = a.sampleRate * 0.09 | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * 0.16;
    const s = a.createBufferSource(), f = a.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 2600; s.buffer = b;
    s.connect(f).connect(a.destination); s.start();
  }

  /* ---------- drawing on the paper ---------- */
  const main = $('main'); main.width = Ink.W * SCALE; main.height = Ink.H * SCALE;
  const g = main.getContext('2d'), mini = $('mini').getContext('2d');
  const live = Ink.layers(SCALE);
  let stroke = null, dirty = true, under = null;

  function loadFrame() { Ink.fill(live, F().s); under = null; dirty = true; }

  // Everything on the light table, nearest sheet last and strongest.
  function shine(sheets) {
    const c = document.createElement('canvas'), k = c.getContext('2d');
    c.width = Ink.W * SCALE; c.height = Ink.H * SCALE;
    sheets.forEach((s, i) => { k.globalAlpha = i === sheets.length - 1 ? 1 : 0.45; k.drawImage(Ink.ghost(s, SCALE, '#4db4dd'), 0, 0); });
    return c;
  }

  function paint() {
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    g.clearRect(0, 0, Ink.W, Ink.H);
    if (playing) {
      const s = reel(), i = s[beat % s.length];
      if (L.stage && L.stage(g, api, i, SCALE, beat)) return;
      g.drawImage(Ink.bitmap(drawn(T())[i].s, SCALE), 0, 0, Ink.W, Ink.H);
      return;
    }
    g.drawImage(live.paint.c, 0, 0, Ink.W, Ink.H);
    if (lamp) {
      under = under || shine(L.below(api).filter(s => s && !Ink.blank(s)));
      g.globalAlpha = 0.6; g.drawImage(under, 0, 0, Ink.W, Ink.H); g.globalAlpha = 1;
    }
    if (L.guide) { g.save(); L.guide(g, api); g.restore(); }
    g.drawImage(live.ink.c, 0, 0, Ink.W, Ink.H);
  }

  function spot(e) {
    const r = main.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * Ink.W, (e.clientY - r.top) / r.height * Ink.H];
  }
  let pace = 0, last = null;
  function width(e, dist) {
    const base = SIZE[tool];
    if (tool !== 'ink') return base;
    if (e.pointerType === 'pen' && e.pressure) return +(base * (0.35 + e.pressure * 1.4)).toFixed(1);
    pace = pace * 0.75 + dist * 0.25; // quick strokes thin out, slow ones pool
    return +(base * Math.max(0.55, 1.3 - pace / 45)).toFixed(1);
  }

  main.addEventListener('pointerdown', e => {
    if (e.button || stroke) return;
    e.preventDefault();
    main.setPointerCapture(e.pointerId);
    if (playing) { frozen = true; return; }
    const [x, y] = spot(e); pace = 0; last = [x, y];
    stroke = { id: e.pointerId, t: tool, c: colour[tool] || '', p: [Math.round(x), Math.round(y), width(e, 0) ] };
    $('hint').hidden = true;
    Ink.lay(live, stroke); dirty = true;
  });
  main.addEventListener('pointermove', e => {
    if (!stroke || e.pointerId !== stroke.id) return;
    const many = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (many.length ? many : [e]).forEach(m => {
      const [x, y] = spot(m), d = Math.hypot(x - last[0], y - last[1]);
      if (d < 3) return;
      last = [x, y];
      stroke.p.push(Math.round(x), Math.round(y), width(m, d));
      Ink.lay(live, stroke, stroke.p.length / 3 - 1);
    });
    dirty = true;
  });
  function lift() {
    frozen = false;
    if (!stroke) return;
    const { t, c, p } = stroke; stroke = null;
    commit([...F().s, { t, c, p }]);
  }
  main.addEventListener('pointerup', lift);
  main.addEventListener('pointercancel', lift);
  main.addEventListener('contextmenu', e => e.preventDefault());

  function commit(next) {
    const f = F();
    f.back.push(f.s); if (f.back.length > 80) f.back.shift();
    Ink.forget(f.s);
    f.fwd = []; f.s = next; T().kept = false;
    changed();
  }
  function changed() { loadFrame(); save(); render(); }
  function undo() { const f = F(); if (!playing && f.back.length) { Ink.forget(f.s); f.fwd.push(f.s); f.s = f.back.pop(); T().kept = false; changed(); } }
  function redo() { const f = F(); if (!playing && f.fwd.length) { Ink.forget(f.s); f.back.push(f.s); f.s = f.fwd.pop(); T().kept = false; changed(); } }

  /* ---------- playback ---------- */
  // Which drawing shows on each beat. Journeys rest at both ends, so the jump home isn't read as motion.
  const rests = (n, lesson) => {
    const all = Array.from({ length: n }, (_, i) => i);
    return lesson === 1 || n < 2 ? all : [0, 0, ...all, n - 1, n - 1, n - 1, n - 1];
  };
  // Lessons with their own rhythm supply a reel; the rest is worked out from the lesson number.
  const reel = () => L.reel ? L.reel(api, drawn(T())) : rests(drawn(T()).length, L.number);
  const keptReel = k => k.reel || rests(k.frames.length, k.lesson);
  let beat = 0, clock = 0, since = 0;
  function loop(now) {
    const dt = Math.min(200, now - since); since = now;
    const step = 1000 / T().fps;
    clock += dt;
    if (clock >= step) {
      clock %= step;
      if (!frozen) { beat++; if (playing && L.tick) { const s = reel(); L.tick(api, s[beat % s.length], s[(beat - 1) % s.length]); } }
      if (playing) dirty = true;
      const d = drawn(T());
      if (!$('peek').hidden && d.length) {
        mini.clearRect(0, 0, 480, 360);
        mini.drawImage(Ink.bitmap(d[reel()[beat % reel().length]].s, SCALE), 0, 0, 480, 360);
      }
    }
    if ($('sketchbook').open && !calm) flip(now);
    if (dirty) { dirty = false; paint(); if (playing) follow(); }
    requestAnimationFrame(loop);
  }

  // On small screens the paper may have scrolled away from the button that changed it.
  function show() {
    const top = $('title').getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.55) $('title').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }
  function play() {
    if (stroke || drawn(T()).length < 2) return;
    playing = true; beat = 0; clock = 0; dirty = true; render(); show();
  }
  function stop(i = cur) { playing = false; frozen = false; go(i, true); }
  function go(i, hush) {
    if (stroke) return;
    playing = false; cur = Math.max(0, Math.min(T().frames.length - 1, i));
    if (!hush) flick();
    loadFrame(); render();
  }

  function wake() {
    st.woke = true; save();
    if (calm) { play(); return; }
    document.body.classList.add('dark'); $('go').disabled = true;
    pip(180, 0, 0.5, 90);
    setTimeout(() => {
      document.body.classList.remove('dark');
      play(); burst();
      [392, 523, 659, 1046].forEach((f, i) => pip(f, i * 0.07, 0.2, f * 1.04));
    }, 650);
  }
  function burst(big) { // `big` fills the page instead of ringing the first drawing
    const m = big ? { x: 200, y: 120, w: 400, h: 330 } : Ink.info(st.a.frames[0].s).box, k = $('paper').clientWidth / Ink.W, b = $('burst');
    b.style.left = (m.x + m.w / 2) * k + 'px'; b.style.top = (m.y + m.h / 2) * k + 'px';
    b.replaceChildren(...Array.from({ length: 16 }, (_, i) => {
      const el = document.createElement('i'), a = i / 16 * Math.PI * 2;
      el.style.setProperty('--a', a + 'rad');
      el.style.setProperty('--d', (Math.hypot(Math.cos(a) * m.w, Math.sin(a) * m.h) / 2 + 24) * k + 'px');
      return el;
    }));
    setTimeout(() => b.replaceChildren(), 700);
  }

  /* ---------- taking it with you ---------- */
  // Repeated beats become longer holds, so the GIF keeps the same rhythm as the page.
  function exportGif(name, frames, fps, order) {
    const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true });
    c.width = Ink.W; c.height = Ink.H;
    let clock = 0, last = -1;
    const pages = [];
    order.forEach((i, beat) => {
      const end = Math.round((beat + 1) * 100 / fps), delay = end - clock;
      clock = end;
      if (i === last) { pages[pages.length - 1].delay += delay; return; }
      last = i;
      k.fillStyle = '#fdfeff'; k.fillRect(0, 0, c.width, c.height);
      k.drawImage(Ink.bitmap(frames[i], SCALE), 0, 0, c.width, c.height);
      pages.push({ data: k.getImageData(0, 0, c.width, c.height).data, delay });
    });
    const a = document.createElement('a'), url = URL.createObjectURL(gif(pages, c.width, c.height));
    a.href = url;
    a.download = (name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'flipbook') + '.gif';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  /* ---------- moving through the lesson ---------- */
  const copy = (s, more) => ({ s: s.map(x => x), back: [], fwd: [], ...more });
  function enter(k) {
    if (stroke) return;
    if (k === 'c' && L.premiere) { if (st.b && drawn(st.b).length > 1) L.premiere(api); else toast('Draw a bit of the film first.'); return; }
    // Rebuild while neither breath is drawn, in case the first blob has changed since.
    if (k === 'b' && (!st.b || L.stale(st.b))) st.b = L.second(api);
    if (k === 'c' && !st.c) deal(true);
    st.at = k; save();
    const next = nextBlank(true);
    go(next < 0 ? 0 : next);
    if (next < 0 && !calm) play();
  }
  function deal(fresh) {
    const left = MOODS.map((_, i) => i).filter(i => i !== st.mood && !st.seen.includes(i));
    const pool = left.length ? left : MOODS.map((_, i) => i).filter(i => i !== st.mood);
    st.mood = pool[Math.random() * pool.length | 0]; st.twist = null;
    if (fresh) L.afresh ? L.afresh(api) : st.c = L.third(api);
    else if (L.dealt) L.dealt(api);
    save();
  }
  function keep() {
    const t = T(), r = L.read(api, t); if (!r) return;
    const mood = st.at === FREE ? st.mood : null;
    openStore();
    book.unshift({ id: Date.now(), lesson: L.number, name: r.name, mood, fps: t.fps, frames: drawn(t).map(f => f.s),
      ...(L.reel && { reel: reel() }), ...(L.holds && { holds: drawn(t).map(f => f.hold) }), ...(drawn(t).some(f => f.base) && { bases: drawn(t).map(f => f.base) }) });
    if (mood !== null && !st.seen.includes(mood)) st.seen.push(mood);
    t.kept = true;
    const safe = save() && saveBook();
    if (safe) toast(`${r.name} is in your sketchbook.`);
    pip(523, 0, 0.12); pip(784, 0.09, 0.22);
    if (L.finale && mood !== null && st.seen.length === 1) {
      [523, 659, 784, 1046, 1318].forEach((f, i) => pip(f, 0.3 + i * 0.09, 0.25));
      if (!calm) burst(true);
    }
    render();
    return safe;
  }

  /* ---------- the page ---------- */
  let toastTimer;
  function toast(m) { $('toast').textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').textContent = '', 5000); }
  function button(label, fn, sure) { // `sure`: a second press confirms
    const b = document.createElement('button'); b.textContent = label;
    b.onclick = () => {
      if (sure && !b.armed) { b.armed = true; b.textContent = sure; setTimeout(() => { b.armed = false; b.textContent = label; }, 3500); return; }
      fn();
    };
    return b;
  }

  // The next empty sheet, in the order this lesson likes them drawn.
  function nextBlank(fromStart) {
    const fs = T().frames, n = fs.length, order = L.order ? L.order(st.at, n) : fs.map((_, i) => i);
    const here = fromStart ? -1 : order.indexOf(cur);
    for (let i = 1; i <= n; i++) {
      const k = order[(here + i) % n];
      if ((fromStart || k !== cur) && empty(fs[k])) return k;
    }
    return -1;
  }
  function advance() {
    show();
    const n = nextBlank();
    if (n >= 0) go(n);
    else if (st.at === 'a' && !st.woke && L.wakes) wake();
    else if (st.at === 'a' && !st.woke) { st.woke = true; save(); play(); }
    else play();
  }

  function render() {
    const t = T(), n = drawn(t).length, done = playing && whole(t);
    const [title, text, more, label, act] = L.script(api);
    document.body.classList.toggle('alive', playing);
    if ($('title').textContent !== title) $('title').textContent = title;
    if ($('text').textContent !== text) $('text').textContent = text;
    if ($('more').textContent !== more) $('more').textContent = more;
    $('go').textContent = label; $('go').onclick = act || advance;
    $('go').disabled = !act && empty(F());

    const also = [];
    if (done) {
      if (st.at !== FREE && !t.kept) also.push(button('Keep it', keep));
      also.push(button('Save as GIF', () => {
        exportGif(L.read(api, t).name, drawn(t).map(f => f.s), t.fps, reel());
        toast('Your GIF is on its way to your downloads.');
      }));
      also.push(button('Redraw it', () => stop(L.redraw[st.at])));
      if (st.at === DEAL && !t.kept) also.push(button('Different ' + L.card, () => { deal(); render(); }));
      if (st.at === FREE && t.kept && LESSONS[L.number]) also.push(button('On to lesson ' + WORDS[L.number], () => { location.href = LESSONS[L.number].page; }));
      if (L.extras) also.push(...L.extras(api, button));
    } else {
      if (empty(F())) also.push(button('Draw this one for me', help));
      if (st.at === DEAL) {
        also.push(button('Different ' + L.card, () => { deal(); render(); }));
        also.push(button(st.twist === null ? 'Add a twist' : 'Different twist', () => {
          let i; do i = Math.random() * TWISTS.length | 0; while (i === st.twist);
          st.twist = i; save(); render();
        }));
      }
    }
    $('also').replaceChildren(...also);

    document.querySelectorAll('nav button').forEach(b => {
      const k = b.dataset.take;
      b.disabled = k !== 'a' && !st.woke;
      k === st.at ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
    });
    $('count').textContent = book.length;
    $('sound').textContent = st.sound ? 'Sound on' : 'Sound off';
    $('sound').setAttribute('aria-pressed', st.sound);

    document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    [...$('swatches').children].forEach(b => { b.disabled = tool === 'erase'; b.setAttribute('aria-pressed', b.dataset.c === colour[tool]); });
    $('undo').disabled = playing || !F().back.length;
    $('redo').disabled = playing || !F().fwd.length;
    $('clear').disabled = playing || F().s.length <= (F().base || 0);
    $('light').setAttribute('aria-pressed', lamp);
    $('hint').hidden = playing || !empty(F()) || cur > 0 || st.at !== 'a' || !L.hint;
    // Before the first wake-up, the preview would spoil the surprise.
    $('peek').hidden = playing || !st.woke || n < 2 || calm;
    $('play').disabled = n < 2 || (st.at === 'a' && !st.woke);
    $('play').textContent = playing ? 'Stop' : 'Play';
    document.querySelector('.speed').hidden = !!L.holds;
    $('fps').value = t.fps; $('fpsText').textContent = `${t.fps} drawings a second`;
    $('edits').hidden = st.at !== FREE || playing;
    $('addBlank').disabled = $('addCopy').disabled = t.frames.length >= MAX;
    $('remove').disabled = t.frames.length <= 2;
    strip();
  }

  // The red mark between two drawings pictures the difference between them.
  function link(path, label) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 38 44');
    if (!path) s.classList.add('none');
    p.setAttribute('d', path || 'M2 22 H36');
    label = label || 'No difference to show yet';
    s.setAttribute('role', 'img'); s.setAttribute('aria-label', label);
    const title = document.createElementNS(NS, 'title'); title.textContent = label;
    s.append(title, p);
    return s;
  }
  function strip() {
    $('strip').classList.toggle('many', L.max > 8);
    $('strip').classList.toggle('held', !!L.holds);
    const fs = T().frames, had = document.activeElement && document.activeElement.dataset, focus = had && had.frame, held = had && had.hold;
    $('strip').replaceChildren(...fs.map((f, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), num = document.createElement('b');
      c.width = 168; c.height = 126;
      if (f.s.length) c.getContext('2d').drawImage(Ink.bitmap(f.s, SCALE), 0, 0, 168, 126);
      num.textContent = i + 1;
      b.dataset.frame = i; b.append(c, num);
      b.setAttribute('aria-label', `Drawing ${i + 1}${empty(f) ? ', still to draw' : ''}`);
      if (i === cur && !playing) b.setAttribute('aria-current', 'true');
      b.disabled = !!L.locked && L.locked(api, i);
      b.onclick = () => go(i);
      li.append(b);
      if (L.holds) li.append(holder(f, i));
      else if (L.loops || i < fs.length - 1) li.append(link(...L.link(f.s, fs[(i + 1) % fs.length].s)));
      return li;
    }));
    const now = $('strip').querySelector('[aria-current]');
    if (now) $('strip').scrollLeft = now.offsetLeft - $('strip').offsetLeft - 60;
    if (focus !== undefined) { const b = $('strip').querySelector(`[data-frame="${focus}"]`); if (b) b.focus(); }
    if (held) { const b = $('strip').querySelector(`[data-hold="${held}"]`); if (b) b.focus(); }
    lit = -1; follow();
  }

  // Marks the drawing that's showing right now.
  let lit = -1;
  function follow() {
    const r = playing && whole(T()) ? reel() : null, i = r ? r[beat % r.length] : -1;
    if (i === lit) return;
    lit = i;
    // A long strip follows the film along.
    if (MAX > 12 && i >= 0) { const b = $('strip'), li = b.children[i], x = li.offsetLeft - b.offsetLeft; if (x < b.scrollLeft || x + li.offsetWidth > b.scrollLeft + b.clientWidth) b.scrollLeft = x - 8; }
    [...$('strip').children].forEach((li, k) => li.classList.toggle('now', k === i));
  }

  // Lessons about timing: how many beats each drawing stays up.
  const LONG = L.longest || 24;
  function holder(f, i) {
    const box = document.createElement('div'), n = document.createElement('span'), set = by => {
      const r = reel(), now = r[beat % r.length], into = playing ? beat % r.length - r.indexOf(now) : 0;
      f.hold = Math.max(1, Math.min(LONG, f.hold + by)); T().kept = false;
      // Stay on the drawing that's showing, so the change is felt and not seen as a jump.
      if (playing) beat = reel().indexOf(now) + Math.min(into, reel().filter(x => x === now).length - 1);
      dirty = true; pip(by > 0 ? 440 : 330, 0, 0.05); save(); render();
    };
    f.hold = f.hold || L.holds;
    box.className = 'hold'; box.hidden = !st.woke;
    n.textContent = f.hold; n.title = `${f.hold} beats`;
    const step = (label, by, word) => {
      const b = document.createElement('button');
      b.textContent = label; b.dataset.hold = i + label; b.disabled = by < 0 ? f.hold <= 1 : f.hold >= LONG;
      b.setAttribute('aria-label', `Show drawing ${i + 1} for ${word}. Now ${f.hold} beats`);
      b.onclick = () => set(by); return b;
    };
    box.append(step('−', -1, 'less time'), n, step('+', 1, 'longer'));
    return box;
  }

  const help = () => commit(L.help(api));

  /* ---------- sketchbook ---------- */
  let pages = [], resume = false;
  $('sketchbook').addEventListener('close', () => {
    // Let go of the little pictures; a full sketchbook holds a lot of them.
    const held = new Set(['a', 'b', 'c'].flatMap(k => st[k] ? st[k].frames.map(f => f.s) : []));
    book.forEach(k => k.frames.forEach(s => held.has(s) || Ink.forget(s))); pages = [];
    if (resume) play(); resume = false;
  });
  function openBook() {
    if (stroke) return;
    openStore();
    resume = playing;
    if (playing) stop();
    fillBook(); $('sketchbook').showModal();
  }
  function fillBook() {
    $('bookText').textContent = !book.length ? 'Nothing here yet. Make something move and press “Keep it”.'
      : `You’ve kept ${st.seen.length} of ${MOODS.length} ${L.card}s in this lesson.` + (st.seen.length === MOODS.length ? ' That’s all of them!' : '');
    pages = [];
    $('pages').replaceChildren(...book.map(k => {
      const li = document.createElement('li'), c = document.createElement('canvas'), name = document.createElement('input'), p = document.createElement('p'), row = document.createElement('div');
      c.width = 480; c.height = 360;
      pages.push({ k, g: c.getContext('2d'), i: -1 });
      name.value = k.name; name.maxLength = 60; name.setAttribute('aria-label', 'Name');
      name.onchange = () => { k.name = name.value.trim() || k.name; name.value = k.name; saveBook(); };
      p.textContent = `Lesson ${k.lesson}` + (k.mood === null ? '' : ': ' + Cards[k.lesson].moods[k.mood].name);
      if (L.graft && st.woke) row.append(button('Put it in my film', () => { resume = false; $('sketchbook').close(); graft(k); }));
      row.append(
        button('Draw on a copy', () => {
          if (k.lesson !== L.number) { location.href = LESSONS[k.lesson - 1].page + '#copy=' + k.id; return; }
          resume = false; $('sketchbook').close(); borrow(k);
        }, k.lesson === L.number && unkept() ? 'Replaces your unkept one. Sure?' : ''),
        button('Save as GIF', () => exportGif(k.name, k.frames, k.fps, keptReel(k))),
        button('Delete', () => { book = book.filter(x => x !== k); saveBook(); fillBook(); render(); }, 'Delete for good?'));
      li.append(c, name, p, row);
      return li;
    }));
    flip(0);
  }
  const unkept = () => st[FREE] && !st[FREE].kept && drawn(st[FREE]).length > (L.given || 0);
  // Splice something kept into the film, after the page you're on.
  function graft(k) {
    if (!st.b) st.b = L.second(api);
    if (st.at !== 'b') { st.at = 'b'; cur = st.b.frames.length - 1; }
    const runs = [];
    keptReel(k).forEach(i => runs.length && runs[runs.length - 1].i === i ? runs[runs.length - 1].n++ : runs.push({ i, n: 1 }));
    const room = MAX - st.b.frames.length, add = runs.slice(0, room).map(({ i, n }) => copy(k.frames[i], { hold: Math.max(1, Math.min(LONG, Math.round(n * st.b.fps / k.fps))) }));
    if (!add.length) { toast('The film’s full. Remove a few drawings to make room.'); return; }
    st.b.frames.splice(cur + 1, 0, ...add); st.b.kept = false; save(); go(cur + add.length); // ready for the next piece to follow on
    toast(add.length < runs.length ? `${k.name} is in your film, as far as it fits.` : `${k.name} is in your film.`);
  }
  function borrow(k) {
    // There-and-back loops become plain one-way flipbooks, so every drawing can be changed.
    const order = L.unroll && k.mood === null && k.reel ? k.reel.filter((x, i, r) => x !== r[i - 1]) : k.frames.map((_, i) => i);
    st[FREE] = { frames: order.map(i => copy(k.frames[i], { hold: k.holds && k.holds[i], base: k.bases && k.bases[i] })), fps: k.fps, kept: true };
    if (k.mood !== null) st.mood = k.mood;
    st.at = FREE; st.woke = true;
    if (L.adopt) L.adopt(api, k);
    save(); go(0);
  }
  function flip(now) {
    pages.forEach(p => {
      const beats = keptReel(p.k), i = beats[Math.floor(now / 1000 * p.k.fps) % beats.length];
      if (i === p.i) return;
      const r = p.g.canvas.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      p.i = i; p.g.clearRect(0, 0, 480, 360); p.g.drawImage(Ink.bitmap(p.k.frames[i], 0.6), 0, 0, 480, 360);
    });
  }

  /* ---------- controls ---------- */
  COLOURS.forEach(([name, c]) => {
    const b = document.createElement('button'), i = document.createElement('i');
    b.dataset.c = c; b.title = name; b.setAttribute('aria-label', name); i.style.setProperty('--c', c); b.append(i);
    b.onclick = () => { colour[tool] = c; render(); };
    $('swatches').append(b);
  });
  const pick = t => { tool = t; render(); };
  const light = () => { lamp = !lamp; dirty = true; render(); };
  document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => pick(b.dataset.tool));
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => enter(b.dataset.take));
  $('undo').onclick = undo; $('redo').onclick = redo; $('light').onclick = light;
  $('clear').onclick = () => commit(F().s.slice(0, F().base || 0));
  $('play').onclick = () => playing ? stop() : play();
  $('fps').oninput = e => { T().fps = +e.target.value; T().kept = false; save(); render(); };
  $('sound').onclick = () => { st.sound = !st.sound; save(); render(); pip(523); };
  $('book').onclick = openBook; $('shut').onclick = () => $('sketchbook').close();
  const insert = f => { T().frames.splice(cur + 1, 0, f); T().kept = false; save(); go(cur + 1); };
  $('addBlank').onclick = () => insert(copy(F().s.slice(0, F().base || 0), { base: F().base }));
  $('addCopy').onclick = () => insert(copy(F().s, { base: F().base }));
  let sureTimer;
  $('remove').onclick = e => {
    const b = e.currentTarget, reset = () => { b.armed = false; b.textContent = 'Remove this one'; };
    clearTimeout(sureTimer);
    if (!empty(F()) && !b.armed) { b.armed = true; b.textContent = 'Sure? Press again'; sureTimer = setTimeout(reset, 3500); return; }
    reset(); T().frames.splice(cur, 1); T().kept = false; save(); go(cur);
  };
  addEventListener('keydown', e => {
    if (stroke || $('sketchbook').open || e.altKey || e.target.matches('input')) return;
    const k = e.key.toLowerCase();
    if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (e.metaKey || e.ctrlKey) return;
    if (k === ' ' && !e.target.closest('button')) { e.preventDefault(); $('play').click(); }
    else if (k === 'b') pick('ink');
    else if (k === 'p') pick('paint');
    else if (k === 'e') pick('erase');
    else if (k === 'l') light();
    else if (k === 'arrowleft' || k === 'arrowright') {
      const i = cur + (k === 'arrowleft' ? -1 : 1), b = $('strip').querySelector(`[data-frame="${i}"]`);
      if (b && !b.disabled) { e.preventDefault(); go(i); }
    }
  });

  function reset() { st.a = L.first(take); st.b = null; st.c = null; st.woke = false; st.film = ''; enter('a'); }

  // What a lesson may see and do.
  const api = {
    get st() { return st; }, get cur() { return cur; }, get playing() { return playing; }, get mood() { return MOODS[st.mood]; },
    get done() { return playing && whole(T()); }, get twist() { return st.twist === null ? '' : 'Twist: ' + TWISTS[st.twist]; },
    T, F, take, copy, empty, drawn, rests, nextBlank, enter, keep, reset, pip, toast, save, render, exportGif, stop, calm,
    another() { deal(true); go(Math.max(0, nextBlank(true))); }
  };

  if (!st[st.at]) st.at = 'a';
  loadFrame(); render();
  const asked = location.hash.match(/^#copy=(\d+)$/), wanted = asked && book.find(k => k.id === +asked[1] && k.lesson === L.number);
  if (asked) history.replaceState(null, '', location.pathname);
  if (wanted && (!unkept() || confirm('This replaces the drawing you haven’t kept in this lesson. Go ahead?'))) borrow(wanted);
  requestAnimationFrame(t => { since = t; loop(t); });
}
