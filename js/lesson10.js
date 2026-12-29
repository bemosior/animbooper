/* Lesson ten: exaggeration. Go further than feels sensible, then choose what to go too far with. */
(() => {
  const { RED, spot, lower, say, line, duo, me, who, pen, beats } = Bits;
  const FLOOR = 545, TALL = 210;

  const KINDS = [
    ['The Polite Cough', 'Hardly anything changed. It’s keeping it all inside, and we have to lean in to notice.'],
    ['The Raised Eyebrow', 'Enough to read clearly, without making a scene.'],
    ['The Opera Singer', 'Big, bold and heard from the street outside.'],
    ['The Volcano', 'Completely over the top. Nobody could possibly miss it.']
  ];
  const TRY = ['change as little as you can', 'push it a bit, but keep the shape recognisable', 'stretch it well past sensible', 'go so far that it nearly leaves the page'];

  // How far the wildest drawing gets from the first one: its shape, and where all its lines are.
  function push(frames) {
    const s = frames.map(f => f.s), a = spot(s[0]);
    return Math.max(...s.slice(1).map(x => {
      const b = spot(x), edge = b.x - b.w / 2 < 12 || b.x + b.w / 2 > 788 || b.y - b.h / 2 < 12;
      return Math.abs(Math.log(b.h / a.h)) + Math.abs(Math.log(b.w / a.w)) + Ink.gap(s[0], x) / 70 + (edge ? 0.35 : 0);
    }));
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const p = push(f), k = p < 0.24 ? 0 : p < 0.7 ? 1 : p < 1.35 ? 2 : 3;
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  const calmly = () => Ink.place(me, 400, FLOOR, TALL);
  const STEPS = [null, [0.95, 1.15], [0.84, 1.55], [0.72, 2.3]];
  // The biggest thing about the helping hand's drawings is always the mouth.
  const mouth = (s, w, h) => { const p = spot(s), x = p.x, y = p.y + p.h * 0.2; return pen(Array.from({ length: 21 }, (_, i) => [x + Math.cos(i / 20 * 6.283) * w, y + Math.sin(i / 20 * 6.283) * h])); };

  let big = null; // the whole drawing made bigger, for comparison
  const bigger = s => { if (!big || big.from !== s) { const p = spot(s); big = { from: s, s: Ink.place(s, p.x, p.base, p.h * 1.5) }; } return big.s; };

  Desk({
    number: 10, parts: ['Louder', 'One thing', 'Too far'], card: 'reaction', max: 8,
    holds: 5, redraw: { a: 3, b: 1, c: 1 }, given: 1,
    read,
    // Back to calm between each go, so every reaction starts from the same place.
    reel: (d, f) => d.st.at === 'a' ? f.flatMap((x, i) => i ? [...Array(f[0].hold || 5).fill(0), ...Array(x.hold || 5).fill(i)] : []) : beats(f),

    first(take) {
      const t = take(4, 12); [6, 6, 7, 10].forEach((h, i) => t.frames[i].hold = h);
      t.frames[0].s = calmly(); return t;
    },
    second(d) {
      const t = d.take(2, 12), s = d.st.a.frames[0].s;
      t.frames = [d.copy(s, { hold: 8 }), d.copy([], { hold: 12 })]; return t;
    },
    stale: b => Ink.blank(b.frames[1].s),
    third(d) { const t = d.take(4, 12); t.frames[0] = d.copy(d.st.a.frames[0].s, { hold: 7 }); t.frames[3].hold = 9; return t; },

    below: d => [d.cur > 1 && d.T().frames[0].s, d.cur && d.T().frames[d.cur - 1].s],

    guide(g, d) {
      const { cur } = d;
      if (d.st.at !== 'a' || !cur || !d.empty(d.F())) return;
      const p = spot(d.T().frames[0].s), [w, h] = STEPS[cur], y = Math.max(44, p.base - p.h * h), half = Math.max(70, p.w * w / 2);
      line(g, [[p.x - half, y], [p.x + half, y]], RED, [2, 14], 4);
      say(g, ['', 'up to here', 'no, up to here', 'all the way up here'][cur], p.x, y - 12);
    },

    stage(g, d, i, scale) {
      const f = d.drawn(d.T()), put = s => g.drawImage(Ink.bitmap(s, scale), 0, 0, Ink.W, Ink.H);
      if (d.st.at === 'b' && d.done && f.length === 2) duo(g, ['everything bigger', 'one thing bigger'], () => put(i ? bigger(f[0].s) : f[0].s), () => put(f[i].s), 170);
      else put(f[i].s);
      return true;
    },

    tick(d, i, was) { if (i !== was && i) d.pip(260 + 90 * i, 0, 0.1 + i * 0.05, 330 + 260 * i); },

    help(d) {
      const { cur } = d, calm = d.st.a.frames[0].s, p = spot(calm);
      const to = (w, h, m) => { const s = Ink.retrace(calm, w, Math.min(h, (p.base - 30) / p.h)); return m ? s.concat(mouth(s, m, m * 1.4)) : s; };
      if (d.st.at === 'a') return cur ? to(...STEPS[cur], [0, 0, 26, 44][cur]) : calmly();
      if (d.st.at === 'b') return Ink.retrace(calm).concat(mouth(calm, p.w * 0.42, p.h * 0.55));
      const n = d.T().frames.length, t = cur / Math.max(1, n - 1), k = d.mood.want[0];
      return !cur ? Ink.retrace(calm) : to(1 - t * [0.01, 0.1, 0.22, 0.4][k], 1 + t * [0.02, 0.2, 0.7, 1.6][k], k > 1 ? t * 22 * k : 0);
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) {
          const [, b, , e] = d.T().frames.map(f => spot(f.s).h);
          return ['Three sizes of surprise.', 'The first one felt like plenty while you were drawing it. Now it looks a bit shy, doesn’t it? The one that felt silly is probably the best.',
            e < b * 1.25 ? 'Your last one could go much further. Redraw it, and go until it makes you laugh.' : 'Animators call this exaggeration. When a drawing feels a bit flat, push it further before you start again.', 'Now pick one thing', () => d.enter('b')];
        }
        return [['Perfectly calm.', `I’ve drawn your ${who} here already. Something surprising is about to happen.`],
          ['It’s surprised.', 'Draw it a bit taller, with its eyes a bit wider. A sensible amount of surprise.'],
          ['No, more surprised.', 'Same again, but further. Push whatever you changed last time.'],
          ['Far too surprised.', 'Forget sensible. Stretch it right up the page, with eyes on stalks if you like. You can’t overdo this one.']][cur].concat('', more);
      }
      if (st.at === 'b') {
        if (d.done) return ['What a face.', 'On the left, everything got bigger, so it just looks closer. On the right, one thing got bigger, and now we know exactly what it’s feeling.',
          'If everything’s shouting, nobody gets heard. Pick the part that tells the story.', 'Go too far', () => d.enter('c')];
        if (!cur) return ['Calm again.', 'I’ve copied this one. It’s just caught the smell of a cake.', '', more];
        return ['One enormous thing.', 'It’s smelled a cake. Trace it the same size, but make one part huge: the nose, the eyes, the mouth. Just one.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits it. If you want another go: ' + lower(m.tip) : `For this one, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new reaction' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your ${who} is ${d.mood.name}.`, cur < 2 ? 'Start small. You’ll need somewhere to go.' : cur === t.frames.length - 1 ? 'This is the big one. How far should it go? Sometimes hardly moving is funnier.' : 'Further than the last one.', d.twist, more];
    }
  });
})();
