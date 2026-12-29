/* Lesson one: the difference between one drawing and the next IS the motion. */
(() => {
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLOURS = [['ink', '#1d1b4c'], ['red', '#e2364f'], ['orange', '#ff8a2a'], ['yellow', '#ffd02e'],
    ['green', '#35b37a'], ['blue', '#3f8efc'], ['pink', '#ff9ec4'], ['white', '#ffffff']];
  const SIZE = { ink: 9, paint: 46, erase: 42 };
  const SCALE = 1.5, MAX = 8;

  // want = [lowest, highest] energy level that suits the mood, 0 (nearly still) to 4 (wild).
  const MOODS = [
    { name: 'fast asleep', want: [0, 1], tip: 'Let only the belly move, and leave the eyes exactly where they are.' },
    { name: 'furious', want: [3, 4], tip: 'Try spikier lines on every other drawing.' },
    { name: 'just had six coffees', want: [3, 4], tip: 'Try giving the eyes a different size in each drawing.' },
    { name: 'trying not to laugh', want: [1, 3], tip: 'Puff the cheeks out in one drawing only.' },
    { name: 'freezing cold', want: [1, 3], tip: 'Shift the whole body a tiny bit left, then right.' },
    { name: 'about to sneeze', want: [2, 4], tip: 'Lean back a little further each time, then let go in the last drawing.' },
    { name: 'melting', want: [1, 3], tip: 'Make each drawing a little wider and lower than the last.' },
    { name: 'hopelessly in love', want: [1, 2], tip: 'Tilt it one way, then the other, slowly.' },
    { name: 'very proud of itself', want: [1, 3], tip: 'Grow the chest and shrink the feet.' },
    { name: 'hiding, badly', want: [0, 1], tip: 'Freeze the body and move only the eyes.' },
    { name: 'a jelly in an earthquake', want: [3, 4], tip: 'Push the top left while the bottom goes right, then swap.' },
    { name: 'remembering something embarrassing', want: [1, 3], tip: 'Shrink it suddenly in one drawing.' }
  ];
  const TWISTS = ['Use your other hand.', 'One line per drawing. Don’t lift the pen.', 'Straight lines only.',
    'Ten seconds per drawing.', 'No eyes allowed.', 'Eyes closed for the last drawing.', 'Draw it as small as you dare.', 'Turn the light table off.'];
  const LEVELS = ['Barely There', 'Simmering', 'Wobbly', 'Rattled', 'Unhinged'];
  const HOW = ['hardly any difference', 'small differences', 'medium differences', 'big differences', 'enormous differences'];

  /* ---------- state ---------- */
  const take = (n, fps) => ({ frames: Array.from({ length: n }, () => ({ s: [], back: [], fwd: [] })), fps, kept: false });
  const KEY = 'flipbook-school-1';
  let st = { at: 'a', a: take(3, 8), b: null, c: null, woke: false, mood: 0, twist: null, seen: [], book: [], sound: true };
  let cur = 0, playing = false, frozen = false, tool = 'ink', lamp = true;
  const colour = { ink: '#1d1b4c', paint: '#ffd02e' };
  const T = () => st[st.at];
  const F = () => T().frames[cur];
  const drawn = t => t.frames.filter(f => !Ink.blank(f.s));
  const whole = t => drawn(t).length === t.frames.length;

  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old && old.v === 1) {
      st = Object.assign(st, old);
      ['a', 'b', 'c'].forEach(k => st[k] && st[k].frames.forEach(f => { f.back = []; f.fwd = []; }));
    }
  } catch (e) { /* storage blocked or damaged: start fresh */ }

  const slim = t => t && { ...t, frames: t.frames.map(f => ({ s: f.s })) };
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, ...st, a: slim(st.a), b: slim(st.b), c: slim(st.c) }));
      return true;
    } catch (e) { toast('This browser couldn’t save that. Your drawings will last until you close the page.'); return false; }
  }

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
  const main = $('main'), g = main.getContext('2d'), mini = $('mini').getContext('2d');
  const live = Ink.layers(SCALE);
  let stroke = null, dirty = true, under = null;

  function loadFrame() { Ink.fill(live, F().s); under = null; dirty = true; }

  // What shines through from below: the previous drawing, or your blob under a fresh first page.
  function below() {
    const t = T();
    if (cur > 0) return t.frames[cur - 1].s;
    return st.at === 'c' ? st.a.frames[0].s : null;
  }

  function guide() {
    if (st.at !== 'b' || (cur !== 1 && cur !== 3)) return;
    const m = Ink.info(T().frames[0].s); if (!m) return;
    const { x, y, w, h } = m.box, up = cur === 1;
    const line = Math.max(34, y + h - h * (up ? 1.28 : 0.74)), wide = up ? w * 0.9 : w * 1.2;
    g.save();
    g.strokeStyle = g.fillStyle = '#d3243f'; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 14]);
    g.beginPath(); g.moveTo(x + w / 2 - wide / 2, line); g.lineTo(x + w / 2 + wide / 2, line); g.stroke();
    g.font = '700 22px ' + getComputedStyle(document.body).fontFamily;
    g.textAlign = 'center';
    g.fillText(up ? 'stretch up to here' : 'squash down to here', x + w / 2, line - 12);
    g.restore();
  }

  function paint() {
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    g.clearRect(0, 0, Ink.W, Ink.H);
    if (playing) {
      const d = drawn(T()); if (d.length) g.drawImage(Ink.bitmap(d[beat % d.length].s, SCALE), 0, 0, Ink.W, Ink.H);
      return;
    }
    g.drawImage(live.paint.c, 0, 0, Ink.W, Ink.H);
    const b = lamp && below();
    if (b && !Ink.blank(b)) {
      under = under || Ink.ghost(b, SCALE, '#4db4dd');
      g.globalAlpha = 0.6; g.drawImage(under, 0, 0, Ink.W, Ink.H); g.globalAlpha = 1;
    }
    guide();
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
  let beat = 0, clock = 0, since = 0;
  function loop(now) {
    const dt = Math.min(200, now - since); since = now;
    const step = 1000 / T().fps;
    clock += dt;
    if (clock >= step) {
      clock %= step;
      if (!frozen) beat++;
      if (playing) dirty = true;
      const d = drawn(T());
      if (!$('peek').hidden && d.length) {
        mini.clearRect(0, 0, 480, 360);
        mini.drawImage(Ink.bitmap(d[beat % d.length].s, SCALE), 0, 0, 480, 360);
      }
    }
    if ($('sketchbook').open && !calm) flip(now);
    if (dirty) { dirty = false; paint(); }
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
  function burst() {
    const m = Ink.info(st.a.frames[0].s).box, k = $('paper').clientWidth / Ink.W, b = $('burst');
    b.style.left = (m.x + m.w / 2) * k + 'px'; b.style.top = (m.y + m.h / 2) * k + 'px';
    b.replaceChildren(...Array.from({ length: 16 }, (_, i) => {
      const el = document.createElement('i'), a = i / 16 * Math.PI * 2;
      el.style.setProperty('--a', a + 'rad');
      el.style.setProperty('--d', (Math.hypot(Math.cos(a) * m.w, Math.sin(a) * m.h) / 2 + 24) * k + 'px');
      return el;
    }));
    setTimeout(() => b.replaceChildren(), 700);
  }

  /* ---------- reading the motion ---------- */
  function read(t) {
    const d = drawn(t); if (d.length < 2) return null;
    const boxes = d.map(f => Ink.info(f.s).box);
    const gaps = d.map((f, i) => Ink.gap(f.s, d[(i + 1) % d.length].s));
    const mean = gaps.reduce((a, b) => a + b) / gaps.length;
    const energy = mean * Math.sqrt(t.fps / 8);
    const rank = v => [2, 7, 14, 26].filter(x => v >= x).length;
    const range = f => { const v = boxes.map(f); return Math.max(...v) - Math.min(...v); };
    const moves = [
      ['Soufflé', 'what changes most is its height', range(b => b.h)],
      ['Accordion', 'what changes most is its width', range(b => b.w)],
      ['Commuter', 'it mostly travels side to side', range(b => b.x + b.w / 2) * 1.3],
      ['Lift Operator', 'it mostly bobs up and down', range(b => b.y + b.h) * 1.3]
    ].sort((a, b) => b[2] - a[2]);
    const top = moves[0][2] > 30 ? moves[0] : ['Jelly', 'the outline does the moving, and the body stays put'];
    const lvl = rank(energy);
    return { lvl, same: mean < 0.6, name: `The ${LEVELS[lvl]} ${top[0]}`,
      line: `You used ${HOW[rank(mean)]}, and ${top[1]}.` };
  }
  function nudge(r, mood) {
    if (r.same) return 'Your drawings are identical, so nothing moves. Redraw one of them.';
    if (r.lvl < mood.want[0]) return 'For this mood, try more energy: make neighbouring drawings less alike, or speed it up.';
    if (r.lvl > mood.want[1]) return 'For this mood, try less energy: trace more closely, or slow it down.';
    return 'That energy suits the mood. If you want another go: ' + mood.tip.charAt(0).toLowerCase() + mood.tip.slice(1);
  }

  /* ---------- moving through the lesson ---------- */
  const copy = s => ({ s: s.map(x => x), back: [], fwd: [] });
  function enter(k) {
    if (stroke) return;
    // Rebuild while neither breath is drawn, in case the first blob has changed since.
    if (k === 'b' && (!st.b || (Ink.blank(st.b.frames[1].s) && Ink.blank(st.b.frames[3].s)))) {
      const rest = st.a.frames[0].s;
      st.b = take(4, 5); st.b.frames[0] = copy(rest); st.b.frames[2] = copy(rest);
    }
    if (k === 'c' && !st.c) deal(true);
    st.at = k; save();
    const next = T().frames.findIndex(f => Ink.blank(f.s));
    go(next < 0 ? 0 : next);
    if (next < 0 && !calm) play();
  }
  function deal(fresh) {
    if (fresh) st.c = take(3, 8);
    const left = MOODS.map((_, i) => i).filter(i => i !== st.mood && !st.seen.includes(i));
    const pool = left.length ? left : MOODS.map((_, i) => i).filter(i => i !== st.mood);
    st.mood = pool[Math.random() * pool.length | 0]; st.twist = null; save();
  }
  function keep() {
    const t = T(), r = read(t); if (!r) return;
    const mood = st.at === 'c' ? st.mood : null;
    st.book.unshift({ id: Date.now(), name: r.name, mood, fps: t.fps, frames: drawn(t).map(f => f.s) });
    if (mood !== null && !st.seen.includes(mood)) st.seen.push(mood);
    t.kept = true;
    if (save()) toast(`${r.name} is in your sketchbook.`);
    pip(523, 0, 0.12); pip(784, 0.09, 0.22);
    render();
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

  function script() {
    const t = T(), done = playing && whole(t), here = Ink.blank(F().s), next = nextBlank();
    const more = next < 0 ? 'Play it' : 'Next drawing';
    if (st.at === 'a') {
      if (done && st.woke) return ['It’s alive!', 'Nobody drew that wiggle. It lives in the differences between your three drawings, where your hand couldn’t quite repeat itself. Animators call it line boil.',
        'Press and hold the paper to freeze it, then let go.', 'Make it breathe', () => enter('b')];
      if (cur === 0) return ['Draw a blob.', 'Any lump will do. Give it two dots for eyes. It doesn’t need to be good, and wonky ones wake up better.', '', next < 0 ? 'Play it' : 'Done. Trace it'];
      if (cur === 1) return ['Now trace it.', 'Your blob is shining through in blue. Draw over it on this new sheet, and don’t fix the wobbles.', '', next < 0 ? 'Play it' : 'One more'];
      return ['And once more.', 'Three drawings are enough for a loop. Be a bit sloppy. That’s where the magic gets in.', '', st.woke ? more : next < 0 ? 'Wake it up' : more];
    }
    if (st.at === 'b') {
      if (done) return ['It’s breathing.', 'You changed the shape on purpose this time. The differences are bigger, so the motion is too.',
        'You only drew two of these. Drawing 3 is drawing 1 again, and animators do that all the time. Try changing the speed.', 'Give it a mood', () => enter('c')];
      if (cur === 1) return ['Make it taller.', 'This is the breath in. Leave its bottom where it is, stretch the top up to the red line, and make it a little thinner.', '', more];
      if (cur === 3) return ['Now squash it.', 'This is the breath out. Same bottom, lower top, and a bit wider, as if it’s settling into a sofa.', '', next < 0 ? 'Watch it breathe' : more];
      return ['At rest.', 'This is a copy of your first blob. It sits between the breath in and the breath out.', '', more];
    }
    const m = MOODS[st.mood];
    if (done) {
      const r = read(t);
      return [r.name, r.line, nudge(r, m), t.kept ? 'Deal me a new mood' : 'Keep it', t.kept ? () => { deal(true); go(0); } : keep];
    }
    return [`Your blob is ${m.name}.`, here || cur ? 'How would that look? Small differences feel calm. Big ones feel frantic. Move the face, the body or both.' : 'Good. What changes in the next one?',
      st.twist !== null ? 'Twist: ' + TWISTS[st.twist] : '', more];
  }
  function nextBlank() {
    const fs = T().frames, n = fs.length;
    for (let i = 1; i < n; i++) if (Ink.blank(fs[(cur + i) % n].s)) return (cur + i) % n;
    return -1;
  }
  function advance() {
    show();
    const n = nextBlank();
    if (n >= 0) go(n);
    else if (st.at === 'a' && !st.woke) wake();
    else play();
  }

  function render() {
    const t = T(), n = drawn(t).length, done = playing && whole(t);
    const [title, text, more, label, act] = script();
    document.body.classList.toggle('alive', playing);
    if ($('title').textContent !== title) $('title').textContent = title;
    if ($('text').textContent !== text) $('text').textContent = text;
    if ($('more').textContent !== more) $('more').textContent = more;
    $('go').textContent = label; $('go').onclick = act || advance;
    $('go').disabled = !act && Ink.blank(F().s);

    const also = [];
    if (done) {
      if (st.at !== 'c' && !t.kept) also.push(button('Keep it', keep));
      also.push(button('Redraw it', () => stop(st.at === 'b' ? 1 : 0)));
      if (st.at === 'c' && !t.kept) also.push(button('Different mood', () => { deal(); render(); }));
      if (st.at === 'a') also.push(button('Start a new blob', () => { st.a = take(3, 8); st.b = null; st.c = null; st.woke = false; enter('a'); }, 'This clears the lesson. Sure?'));
    } else {
      if (Ink.blank(F().s)) also.push(button('Draw this one for me', help));
      if (st.at === 'c') {
        also.push(button('Different mood', () => { deal(); render(); }));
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
    $('count').textContent = st.book.length;
    $('sound').textContent = st.sound ? 'Sound on' : 'Sound off';
    $('sound').setAttribute('aria-pressed', st.sound);

    document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    [...$('swatches').children].forEach(b => { b.disabled = tool === 'erase'; b.setAttribute('aria-pressed', b.dataset.c === colour[tool]); });
    $('undo').disabled = playing || !F().back.length;
    $('redo').disabled = playing || !F().fwd.length;
    $('clear').disabled = playing || !F().s.length;
    $('light').setAttribute('aria-pressed', lamp);
    $('hint').hidden = playing || !Ink.blank(F().s) || cur > 0 || st.at !== 'a';
    // Before the first wake-up, the preview would spoil the surprise.
    $('peek').hidden = playing || !st.woke || n < 2 || calm;
    $('play').disabled = n < 2 || (st.at === 'a' && !st.woke);
    $('play').textContent = playing ? 'Stop' : 'Play';
    $('fps').value = t.fps; $('fpsText').textContent = `${t.fps} drawings a second`;
    $('edits').hidden = st.at !== 'c' || playing;
    $('addBlank').disabled = $('addCopy').disabled = t.frames.length >= MAX;
    $('remove').disabled = t.frames.length <= 2;
    strip();
  }

  // The wiggle between two drawings is as tall as the difference between them.
  function wiggle(d) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 38 44');
    const a = d === null ? 0 : Math.min(21, Math.sqrt(d) * 3.6);
    if (d === null) s.classList.add('none');
    p.setAttribute('d', `M2 22 Q6.25 ${22 - a * 2} 10.5 22 T19 22 T27.5 22 T36 22`);
    const label = d === null ? 'No difference to show yet' : d < 0.6 ? 'Identical' : HOW[[2, 7, 14, 26].filter(x => d >= x).length];
    s.setAttribute('role', 'img'); s.setAttribute('aria-label', label);
    const title = document.createElementNS(NS, 'title'); title.textContent = label;
    s.append(title, p);
    return s;
  }
  function strip() {
    const fs = T().frames, focus = document.activeElement && document.activeElement.dataset.frame;
    $('strip').replaceChildren(...fs.map((f, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), num = document.createElement('b');
      c.width = 168; c.height = 126;
      if (f.s.length) c.getContext('2d').drawImage(Ink.bitmap(f.s, SCALE), 0, 0, 168, 126);
      num.textContent = i + 1;
      b.dataset.frame = i; b.append(c, num);
      b.setAttribute('aria-label', `Drawing ${i + 1}${Ink.blank(f.s) ? ', blank' : ''}`);
      if (i === cur && !playing) b.setAttribute('aria-current', 'true');
      b.disabled = st.at === 'a' && i > 0 && Ink.blank(fs[i - 1].s);
      b.onclick = () => go(i);
      li.append(b, wiggle(Ink.gap(f.s, fs[(i + 1) % fs.length].s)));
      return li;
    }));
    const now = $('strip').querySelector('[aria-current]');
    if (now) $('strip').scrollLeft = now.offsetLeft - $('strip').offsetLeft - 60;
    if (focus !== undefined) { const b = $('strip').querySelector(`[data-frame="${focus}"]`); if (b) b.focus(); }
  }

  function help() {
    if (st.at === 'a') return commit(cur ? Ink.retrace(st.a.frames[cur - 1].s) : Ink.starter());
    if (st.at === 'b') {
      const m = Ink.info(T().frames[0].s).box, room = (m.y + m.h - 34) / m.h;
      return commit(cur === 1 ? Ink.retrace(T().frames[0].s, 0.9, Math.min(1.28, room)) : Ink.retrace(T().frames[0].s, 1.2, 0.74));
    }
    const big = 0.06 + 0.07 * MOODS[st.mood].want[1], r = () => 1 + (Math.random() * 2 - 1) * big;
    commit(Ink.retrace(st.a.frames[0].s, r(), r()));
  }

  /* ---------- sketchbook ---------- */
  let pages = [], resume = false;
  $('sketchbook').addEventListener('close', () => { if (resume) play(); resume = false; });
  function openBook() {
    if (stroke) return;
    resume = playing;
    if (playing) stop();
    fillBook(); $('sketchbook').showModal();
  }
  function fillBook() {
    $('bookText').textContent = !st.book.length ? 'Nothing here yet. Wake up a blob and press “Keep it”.'
      : `You’ve kept ${st.seen.length} of ${MOODS.length} moods.` + (st.seen.length === MOODS.length ? ' That’s all of them!' : '');
    pages = [];
    $('pages').replaceChildren(...st.book.map(k => {
      const li = document.createElement('li'), c = document.createElement('canvas'), name = document.createElement('input'), p = document.createElement('p'), row = document.createElement('div');
      c.width = 480; c.height = 360;
      pages.push({ k, g: c.getContext('2d'), i: -1 });
      name.value = k.name; name.maxLength = 60; name.setAttribute('aria-label', 'Name');
      name.onchange = () => { k.name = name.value.trim() || k.name; name.value = k.name; save(); };
      p.textContent = k.mood === null ? 'No mood, just alive' : 'Mood: ' + MOODS[k.mood].name;
      row.append(
        button('Draw on a copy', () => {
          const load = () => {
            st.c = { frames: k.frames.map(copy), fps: k.fps, kept: true };
            if (k.mood !== null) st.mood = k.mood;
            st.at = 'c'; st.woke = true;
            // A saved take can outlive its lesson, so give the light table something to show.
            if (Ink.blank(st.a.frames[0].s)) st.a.frames = k.frames.slice(0, 3).map(copy);
            while (st.a.frames.length < 3) st.a.frames.push(copy(k.frames[0]));
            resume = false; save(); $('sketchbook').close(); go(0);
          };
          load();
        }, st.c && !st.c.kept && drawn(st.c).length ? 'Replaces your unkept mood. Sure?' : ''),
        button('Delete', () => { st.book = st.book.filter(x => x !== k); save(); fillBook(); render(); }, 'Delete for good?'));
      li.append(c, name, p, row);
      return li;
    }));
    flip(0);
  }
  function flip(now) {
    pages.forEach(p => {
      const i = Math.floor(now / 1000 * p.k.fps) % p.k.frames.length;
      if (i === p.i) return;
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
  $('clear').onclick = () => commit([]);
  $('play').onclick = () => playing ? stop() : play();
  $('fps').oninput = e => { T().fps = +e.target.value; T().kept = false; save(); render(); };
  $('sound').onclick = () => { st.sound = !st.sound; save(); render(); pip(523); };
  $('book').onclick = openBook; $('shut').onclick = () => $('sketchbook').close();
  const insert = f => { T().frames.splice(cur + 1, 0, f); T().kept = false; save(); go(cur + 1); };
  $('addBlank').onclick = () => insert(copy([]));
  $('addCopy').onclick = () => insert(copy(F().s));
  let sureTimer;
  $('remove').onclick = e => {
    const b = e.currentTarget, reset = () => { b.armed = false; b.textContent = 'Remove this one'; };
    clearTimeout(sureTimer);
    if (!Ink.blank(F().s) && !b.armed) { b.armed = true; b.textContent = 'Sure? Press again'; sureTimer = setTimeout(reset, 3500); return; }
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

  if (!st[st.at]) st.at = 'a';
  loadFrame(); render();
  requestAnimationFrame(t => { since = t; loop(t); });
})();
