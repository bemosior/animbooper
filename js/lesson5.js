/* Lesson five, the first mini-boss: a bouncing ball. Spacing, timing and arcs together, plus squash and stretch. */
(() => {
  const { BLUE, RED, spot, mean, lower, say, line, duo, mine } = Bits;
  const FLOOR = 510, TALL = 100, HIGH = 350;

  /* Parts one and two: straight up and down. Four drawings, and the way up is the way down in reverse. */
  const DROP = [0, 1, 2, 3].map(k => HIGH * (1 - (k / 3) ** 2));
  const foot = k => [400, FLOOR - DROP[k]];
  // Same amount of ball each time: what it gains in height it loses in width.
  const SHAPE = [[1, 1], [1, 1], [0.8, 1.25], [1.45, 0.69]];

  /* Part three: right across the page. Three landings, each hop lower than the last. */
  const HITS = [2, 6, 9], N = 10;
  const SPRING = [0.07, 0.45, 0.78];
  function flight(k, e) {
    const y = k <= 2 ? 1 - (k / 2) ** 2 : k <= 6 ? 4 * e * ((k - 2) / 4) * (1 - (k - 2) / 4) : 4 * e * e * ((k - 6) / 3) * (1 - (k - 6) / 3);
    return [80 + 640 * k / (N - 1), FLOOR - HIGH * y];
  }
  const spring = m => SPRING[m.bounce[0]];

  const SOFT = ['Solid', 'Springy', 'Squishy'], HOP = ['Doorstop', 'Bouncer', 'Superball'];
  const HARD = ['It never changes shape, so it feels hard', 'It gives a little when it lands, so it feels rubbery', 'It flattens right out when it lands, so it feels soft'];
  const LIVE = ['and it’s heavy, because it barely leaves the floor again.', 'and each hop loses some height, like a real ball.', 'and it’s full of energy, because it comes back up so high.'];

  // Find the landings, then compare the ball there with the ball in the air.
  function measure(frames) {
    const p = frames.map(f => spot(f.s)), floor = Math.max(...p.map(q => q.base)), top = Math.min(...p.map(q => q.base)), drop = floor - top;
    if (drop < 60) return null;
    const low = p.map(q => floor - q.base < Math.max(16, drop * 0.07));
    const first = low.indexOf(true), air = p.filter((_, i) => !low[i]);
    if (!air.length) return null;
    const flat = q => q.w / q.h, size = q => q.w * q.h, usual = mean(air.map(flat));
    const hits = p.filter((_, i) => low[i]);
    const again = p.slice(first + 1).map(q => floor - q.base);
    return {
      // The first landing is the hardest; later ones can be gentler.
      squash: Math.max(...hits.map(flat)) / usual,
      bounce: again.length ? Math.max(0, ...again) / (floor - p[0].base || drop) : 0,
      grew: size(hits.reduce((a, q) => flat(q) > flat(a) ? q : a)) / mean(air.map(size))
    };
  }
  const level = (v, a, b) => v < a ? 0 : v < b ? 1 : 2;
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const m = measure(f);
    if (!m) return { name: 'The Paperweight', line: 'It never really left the floor. Start it up high and let it drop.', lost: true };
    if (d.st.at !== 'c') { // there and back: it always returns to the top
      const s = level(m.squash, 1.18, 1.75);
      return { s, m, name: `The ${SOFT[s]} Yo-Yo`, line: HARD[s] + '.' };
    }
    const s = level(m.squash, 1.18, 1.75), b = level(m.bounce, 0.22, 0.6);
    return { s, b, m, name: `The ${SOFT[s]} ${HOP[b]}`, line: `${HARD[s]}, ${LIVE[b]}` };
  }
  function nudge(r, m) {
    if (r.lost) return '';
    if (!m.squash.includes(r.s)) return r.s < m.squash[0] ? 'For this one, flatten it more when it lands, and make it wider to match.' : 'For this one, keep it rounder when it lands. Hard things don’t squash.';
    if (!m.bounce.includes(r.b)) return r.b < Math.min(...m.bounce) ? 'For this one, send it back up higher after it lands.' : 'For this one, keep the hops lower. Heavy things don’t come back up.';
    if (r.s && r.m.grew > 1.5) return 'It suits, but the ball grew when it landed. As it gets wider, make it flatter too.';
    if (r.s && r.m.grew < 0.62) return 'It suits, but the ball shrank when it landed. As it gets flatter, make it wider too.';
    return 'That suits it perfectly. If you want another go: ' + lower(m.tip);
  }

  const blob = mine(), who = blob ? 'blob' : 'ball';
  const ball = (x, y) => Ink.place(blob || Ink.starter(), x, y, TALL);
  const floor = g => line(g, [[30, FLOOR], [770, FLOOR]], BLUE, [], 4);
  const dot = (g, [x, y], on) => { g.fillStyle = on ? RED : BLUE; g.beginPath(); g.arc(x, y, on ? 10 : 5, 0, 7); g.fill(); };
  const back = n => [...Array(n).keys(), ...[...Array(Math.max(0, n - 2)).keys()].map(i => n - 2 - i)];

  Desk({
    number: 5, parts: ['Bounce', 'Squash', 'Boss'], card: 'material', max: 12,
    loops: false, unroll: true, finale: true, redraw: { a: 0, b: 3, c: 2 }, given: 0,
    read,
    reel: (d, f) => d.st.at === 'c' ? d.rests(f.length, 5) : back(f.length),

    first: take => take(4, 12),
    second(d) {
      const t = d.take(4, d.st.a.fps), a = d.st.a.frames;
      t.frames[0] = d.copy(a[0].s); t.frames[1] = d.copy(a[1].s);
      return t;
    },
    stale: b => Ink.blank(b.frames[2].s) && Ink.blank(b.frames[3].s),
    third: d => d.take(N, 12),
    // Landings are the poses that matter, so they come first.
    order: (at, n) => at === 'a' && n === 4 ? [0, 3, 1, 2] : at === 'b' && n === 4 ? [0, 1, 3, 2] : at === 'c' && n === N ? [0, 2, 6, 9, 1, 3, 4, 5, 7, 8] : Array.from({ length: n }, (_, i) => i),

    below(d) {
      const { cur } = d, f = d.T().frames;
      if (f.every(x => Ink.blank(x.s))) {
        const a = d.st.a.frames[0].s, [x, y] = d.st.at === 'c' ? flight(0, spring(d.mood)) : foot(0);
        return [Ink.blank(a) ? blob && ball(x, y) : Ink.place(a, x, y, d.st.at === 'c' ? TALL * 0.9 : null)];
      }
      const near = cur && !Ink.blank(f[cur - 1].s) ? cur - 1 : f.findIndex((x, i) => i !== cur && !Ink.blank(x.s));
      return [...f.keys()].filter(i => i !== cur && i !== near).concat(near).map(i => f[i] && f[i].s);
    },

    guide(g, d) {
      const { cur } = d, empty = Ink.blank(d.F().s), n = d.T().frames.length;
      floor(g);
      if (d.st.at === 'c') {
        if (n !== N) return; // once drawings are added or removed, the suggested path no longer lines up
        const e = spring(d.mood);
        line(g, Array.from({ length: 91 }, (_, i) => flight(i / 10, e)), BLUE, [2, 11]);
        for (let k = 0; k < N; k++) dot(g, flight(k, e), k === cur);
        const [x] = flight(cur, e);
        if (empty) say(g, HITS.includes(cur) ? 'it lands here' : cur ? 'bottom goes here' : 'it starts up here', Math.max(100, Math.min(700, x)), HITS.includes(cur) ? FLOOR + 42 : flight(cur, e)[1] + 36);
        return;
      }
      line(g, [foot(0), foot(3)], BLUE, [2, 11]);
      DROP.forEach((_, k) => dot(g, foot(k), k === cur));
      const [x, y] = foot(cur);
      if (!empty) return;
      if (d.st.at === 'b' && cur > 1) {
        const p = spot(d.T().frames[0].s), [w, h] = SHAPE[cur]; if (!p) return;
        g.save(); g.strokeStyle = RED; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 13]);
        g.beginPath(); g.ellipse(x, y - p.h * h / 2, p.w * w / 2, p.h * h / 2, 0, 0, 7); g.stroke(); g.restore();
      }
      say(g, cur === 3 ? 'it hits the floor here' : 'bottom goes here', cur === 3 ? x : x + 160, cur === 3 ? y + 42 : y + 7);
    },

    stage(g, d, i, scale) {
      const f = d.drawn(d.T()), put = s => g.drawImage(Ink.bitmap(s, scale), 0, 0, Ink.W, Ink.H), a = d.st.a.frames;
      if (d.st.at === 'b' && d.done && f.length === 4 && a.every(x => !Ink.blank(x.s))) {
        duo(g, ['before', 'with squash and stretch'], () => { floor(g); put(a[i].s); }, () => { floor(g); put(f[i].s); }, 170);
      } else { floor(g); put(f[i].s); }
      return true;
    },

    // A thud for every landing, and nothing in the air.
    tick(d, i, was) {
      const p = d.drawn(d.T()).map(x => spot(x.s)), low = Math.max(...p.map(q => q.base));
      if (i !== was && low - p[i].base < 16) d.pip(210, 0, 0.13, 90);
    },

    help(d) {
      const { cur } = d, a = d.st.a.frames[0].s, src = Ink.blank(a) ? ball(400, 300) : a;
      const put = (s, x, y, w = 1, h = 1) => Ink.retrace(Ink.place(s, x, y), w, h, 0.3);
      if (d.st.at === 'a') return put(src, ...foot(cur));
      if (d.st.at === 'b') return put(src, ...foot(cur), ...SHAPE[cur]);
      const m = d.mood, s = m.squash[0], [x, y] = d.T().frames.length === N ? flight(cur, spring(m)) : [80 + 640 * cur / (d.T().frames.length - 1), 300];
      const w = HITS.includes(cur) ? [1, 1.24, 1.55][s] : [1, 7].includes(cur) || cur === 3 ? [1, 0.93, 0.88][s] : 1;
      return put(Ink.place(src, x, y, TALL * 0.9), x, y, w, 1 / w);
    },

    // An arrow for each move: down, up, or along.
    link(a, b) {
      const p = spot(a), q = spot(b); if (!p || !q) return [null];
      const dx = q.x - p.x, dy = q.base - p.base, v = Math.hypot(dx, dy); if (v < 8) return ['M18.5 22 H19.5', 'Hardly moved'];
      const r = Math.min(17, 5 + v / 12), t = Math.atan2(dy, dx), at = (l, s) => `${(19 + l * Math.cos(t) - s * Math.sin(t)).toFixed(1)} ${(22 + l * Math.sin(t) + s * Math.cos(t)).toFixed(1)}`;
      return [`M${at(-r, 0)} L${at(r, 0)} M${at(r - 7, -6)} L${at(r, 0)} L${at(r - 7, 6)}`, Math.abs(dy) < 12 ? 'Rolls along' : dy > 0 ? 'Falls' : 'Rises'];
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['It bounces!', 'You drew four and got a whole bounce, because going up is just coming down backwards. The gaps get bigger as it falls, so it speeds up all the way to the floor.',
          'But it lands like a marble, doesn’t it? Let’s make it softer.', 'Make it squashy', () => d.enter('b')];
        if (cur === 0) return ['The top of the bounce.', `Draw your ${who} up here, sitting on the red dot. This is the bouncing ball, the most famous exercise in animation. You already know nearly everything you need.`, '', 'Now the bottom'];
        if (cur === 3) return ['It hits the floor.', 'Same size, same shape, standing on the line. Top and bottom first, then the ones between.', '', more];
        return ['On the way down.', cur === 1 ? 'Only a little below the top. It’s just started falling, so the gap is small.' : 'A bigger gap this time, because it’s picking up speed.', '', more];
      }
      if (st.at === 'b') {
        if (d.done) {
          const r = read(d, d.T()), g = r.m ? r.m.grew : 1;
          return ['Boing!', 'It moves exactly as it did before, with the same dots and the same time. Only two drawings changed shape, and now it’s made of something.',
            r.m && r.s === 0 ? 'Want more? Redraw the landing flatter and wider. It’s only up for a moment, so go too far.'
              : g > 1.5 ? 'Your ball grew as it landed. Keep the same amount of ball: as it gets wider, it gets flatter.' : g < 0.62 ? 'Your ball shrank as it landed. Keep the same amount of ball: as it gets flatter, it gets wider.'
              : 'You kept the same amount of ball, too: wider means flatter. Animators call this squash and stretch.', 'Face the boss', () => d.enter('c')];
        }
        if (cur === 3) return ['Splat.', 'This is the landing. Follow the red shape: flat and wide, as if it’s pushing into the floor.', '', more];
        if (cur === 2) return ['Stretch!', 'Just before it lands, when it’s fastest. Tall and thin, like it can’t wait to get there.', '', more];
        return ['Still round.', 'I’ve copied this one. Near the top it’s moving slowly, so it keeps its own shape.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t);
        return [r.name, r.line, nudge(r, d.mood), t.kept ? 'Deal me a new material' : 'Keep it', t.kept ? d.another : d.keep];
      }
      const n = t.frames.length, text = n !== N ? 'Keep the landings on the floor, and let each hop get lower.'
        : cur === 0 ? 'Ten drawings, right across the page. What’s it made of, and how would you know from watching it land?'
        : HITS.includes(cur) ? (cur === 2 ? 'The first landing, and the hardest. How much does it squash?' : cur === 6 ? 'The second landing. A bit gentler than the first.' : 'The last one. It’s nearly out of energy.')
        : cur === 1 ? 'Falling fast. If it’s soft, stretch it a little.' : [4, 8].includes(cur) ? 'Near the top of a hop, so it goes back to its own shape.' : 'In the air between landings. Follow the curve.';
      return [`Your ${who} is ${d.mood.name}.`, text, d.twist, more];
    }
  });
})();
