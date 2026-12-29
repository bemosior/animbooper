/* Lesson nine: staging. Decide what we should look at, then make it the only thing we can look at. */
(() => {
  const { BLUE, RED, spot, lower, say, line, duo, me, who, split, shift, ring, curve, pen, beats } = Bits;

  const KINDS = {
    closer: ['The Slow Creep', 'Each shot gets nearer, so it matters more and more.'],
    away: ['The Big Reveal', 'We start close and pull back, and the world turns out to be bigger than we thought.'],
    peek: ['The Quick Peek', 'In for a close look, then back out again.'],
    dip: ['The Breath of Air', 'Back for a wide look in the middle, then in again.'],
    wide: ['The Postcard', 'We stay far away, so it looks small and the world looks huge.'],
    steady: ['The Front Row Seat', 'The camera stays put, so we watch what it does and nothing else.'],
    near: ['The Nose Print', 'So close we can almost feel it breathing.']
  };
  const TRY = {
    closer: 'start far away and end up close', away: 'start close and end up far away', peek: 'put the closest shot in the middle',
    wide: 'draw it tiny in every shot', steady: 'keep it the same size in every shot'
  };

  // How much of the page the pen lines take up: 0 far, 1 middling, 2 close.
  const share = s => { const m = Ink.info(s); return m ? m.box.w * m.box.h / (Ink.W * Ink.H) : 0; };
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const a = f.map(x => share(d.st.at === 'a' ? split(x).extra : x.s)), n = a.length, first = a[0], last = a[n - 1], mid = a.slice(1, -1), up = 1.7;
    const most = Math.max(...a), least = Math.min(...a);
    const k = most / least < up ? (most < 0.12 ? 'wide' : least > 0.5 ? 'near' : 'steady')
      : mid.length && Math.max(...mid) > up * Math.max(first, last) ? 'peek' : mid.length && Math.min(...mid) * up < Math.min(first, last) ? 'dip' : last > first ? 'closer' : 'away';
    if (d.st.at === 'a') return { kind: 'crowd', name: 'The One in the Crowd', line: '' };
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  /* Part one: seven blobs that all look alike, and one gap for yours. */
  const SEATS = [[120, 240], [305, 230], [490, 242], [675, 232], [130, 455], [305, 462], [680, 458]], GAP = [492, 455], SIZE = 105;
  const crowd = SEATS.map(([x, y]) => Ink.place(me, x, y, SIZE));

  const HILL = [[0, 470], [120, 440], [300, 425], [480, 440], [640, 465], [800, 455]];

  Desk({
    number: 9, parts: ['Crowd', 'Camera', 'Shots'], card: 'story', max: 8,
    holds: 8, redraw: { a: 1, b: 1, c: 0 }, given: 0,
    read,
    reel: (d, f) => beats(f),

    first(take) {
      const t = take(2, 12), s = crowd.flat();
      t.frames = [0, 1].map(() => ({ s: s.map(x => x), base: s.length, hold: 5, back: [], fwd: [] }));
      return t;
    },
    second(d) { const t = d.take(2, 12); t.frames.forEach(f => f.hold = 14); return t; },
    stale: b => b.frames.every(f => Ink.blank(f.s)),
    third(d) { const t = d.take(3, 12); t.frames.forEach(f => f.hold = 12); return t; },

    below(d) {
      const { cur } = d, f = d.T().frames;
      if (d.st.at === 'a') return [cur ? split(f[0]).extra : Ink.place(me, ...GAP, SIZE)];
      if (d.st.at === 'b') return [cur ? Ink.place(me, 420, 830, 860) : Ink.place(me, 560, 446, 58)];
      return [cur && f[cur - 1].s];
    },

    guide(g, d) {
      const { cur } = d, blank = d.empty(d.F());
      if (d.st.at === 'a') {
        if (blank) { ring(g, GAP[0], GAP[1], 135, SIZE + 14); say(g, cur ? 'up to something' : 'yours goes here', GAP[0], GAP[1] + 38); }
      } else if (d.st.at === 'b') {
        if (!cur) { line(g, HILL, BLUE, [], 4); if (blank) say(g, 'tiny, just here', 560, 376); }
        else if (blank) { say(g, 'so close it doesn’t fit', 400, 40); }
      }
    },

    stage(g, d, i, scale, beat) {
      const f = d.drawn(d.T()), at = d.st.at, put = s => g.drawImage(Ink.bitmap(s, scale), 0, 0, Ink.W, Ink.H);
      if (at === 'a' && d.done && f.every(x => x.base)) {
        // Left: the crowd fidgets, each in its own time. Right: only yours moves.
        duo(g, ['everybody moves', 'only yours moves'], () => {
          crowd.forEach((s, k) => { const t = Math.floor((beat + k * 2) / 3) * (k % 2 ? 1.9 : 2.6) + k; g.drawImage(Ink.bitmap(s, scale), 14 * Math.sin(t), -18 * Math.abs(Math.cos(t * 1.3)), Ink.W, Ink.H); });
          put(split(f[i]).extra);
        }, () => put(f[i].s), 150);
        return true;
      }
      if (at === 'b' && i === 0 && f[0] === d.T().frames[0]) line(g, HILL, BLUE, [], 4);
      put(f[i].s);
      return true;
    },

    tick(d, i, was) { if (i !== was) d.st.at === 'a' ? d.pip(i ? 620 : 440, 0, 0.06) : (d.pip(150, 0, 0.12, 80), d.pip(1400, 0, 0.03)); },

    help(d) {
      const { cur } = d, f = d.F(), base = f.s.slice(0, f.base || 0);
      if (d.st.at === 'a') {
        const first = d.T().frames[0], one = d.empty(first) ? null : split(first).extra, s = one || Ink.place(me, ...GAP, SIZE);
        if (!cur) return base.concat(Ink.retrace(s, 1, 1, 0.3));
        const p = spot(s), up = shift(s, 0, -26);
        return base.concat(Ink.retrace(up, 0.92, 1.12, 0.3), pen(curve([p.x - 42, p.y - 30], [p.x - 70, p.y - 50], [p.x - 74, p.y - 96]), 7, '#e2364f'), pen(curve([p.x + 42, p.y - 30], [p.x + 70, p.y - 50], [p.x + 74, p.y - 96]), 7, '#e2364f'));
      }
      if (d.st.at === 'b') return cur ? Ink.retrace(Ink.place(me, 420, 830, 860), 1, 1, 0.8) : Ink.place(me, 560, 446, 58);
      const n = d.T().frames.length, t = cur / Math.max(1, n - 1), sizes = [90, 250, 700], k = d.mood.want[0];
      const size = k === 'closer' ? sizes[Math.round(t * 2)] : k === 'away' ? sizes[2 - Math.round(t * 2)] : k === 'peek' ? (cur && cur < n - 1 ? 600 : 180) : k === 'wide' ? 80 : 260;
      return Ink.retrace(Ink.place(me, 400 + (size < 100 ? 150 : 0), size > 400 ? 700 : 470, size), 1, 1, size < 120 ? 0.2 : 0.7);
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['There it is!', 'Yours does the same thing on both sides. On the left you have to hunt for it. On the right, everybody else keeps still, so you can’t look anywhere else.',
          'Animators call this staging: one thing to look at, and everything else out of its way.', 'Now move the camera', () => d.enter('b')];
        return cur ? ['Now make it do something.', 'Wave, jump, sneeze, burst into song. Everyone else will stay exactly where they are.', '', more]
          : ['There’s a gap in the crowd.', `Draw your ${who} in it, standing nicely like the others. A splash of colour nobody else has wouldn’t hurt.`, '', more];
      }
      if (st.at === 'b') {
        if (d.done) {
          const f = d.T().frames, k = share(f[1].s) / share(f[0].s);
          return ['Cut!', 'The far shot tells us where it is, and how small. The close one tells us how it feels. You need both, but not at the same time.',
            k < 12 ? 'Try pushing them further apart: smaller in the first, bigger in the second.' : 'Films do this all the time. Next time you watch one, count the seconds between cuts.', 'Tell it in shots', () => d.enter('c')];
        }
        return cur ? ['Now right up close.', 'Same moment, but its face is so near that it doesn’t fit on the page. Let the lines run off the edges.', '', more]
          : ['A long way away.', `Draw your ${who} on the hill, about as big as your thumbnail. Leave all that space empty.`, '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits the story. If you want another go: ' + lower(m.tip) : `For this one, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new story' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your ${who} is ${d.mood.name}.`, cur ? 'Same story, new shot. Move the camera closer, or further away.' : `Three shots. Use the pen for your ${who} and paint for everything around it, so it’s clear who matters.`, d.twist, more];
    }
  });
})();
