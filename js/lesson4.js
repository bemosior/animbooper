/* Lesson four: arcs. Living things swing round their joints and fall in curves, so they rarely move in straight lines. */
(() => {
  const { BLUE, RED, spot, far, lower, say, line, duo, mine } = Bits;
  const TALL = 105;
  const HOOK = [400, 40], ROPE = 330;
  // Eased like a pendulum: slow at the ends, quick through the middle.
  const SWING = [0, 1, 2, 3, 4].map(k => -52 * Math.cos(Math.PI * k / 4) * Math.PI / 180);
  const swing = k => [HOOK[0] + ROPE * Math.sin(SWING[k]), HOOK[1] + ROPE * Math.cos(SWING[k])];
  const N = 7, FLOOR = 510, HIGH = 330;
  const hop = k => { const t = k / (N - 1); return [100 + 600 * t, FLOOR - 4 * HIGH * t * (1 - t)]; };

  const KINDS = {
    still: ['The Garden Gnome', 'It hardly moved. Spread your drawings across the page.'],
    straight: ['The Ruler', 'A dead straight line. Machines move like this, but not much else does.'],
    hill: ['The Rainbow', 'Up and over in one clean curve, so it feels thrown.'],
    dip: ['The Hammock', 'It swoops down and out again, as if something’s holding it from above.'],
    bend: ['The Sneaky Bend', 'It leans gently off to one side as it goes.'],
    wave: ['The Falling Leaf', 'It curves one way, then the other, like something with nowhere to be.'],
    loop: ['The Show-Off', 'It goes all the way round. Completely unnecessary, and wonderful.'],
    vee: ['The Change of Plan', 'One sharp corner, so it looks like it hit something.'],
    zigzag: ['The Pinball', 'Sharp corners all the way. Every one feels like a bump.']
  };
  const TRY = {
    straight: 'line every drawing up along one straight line', hill: 'go up and over in one smooth curve', dip: 'swoop down in the middle and back up',
    bend: 'curve gently to one side', wave: 'curve one way, then the other', loop: 'go all the way round in a circle',
    vee: 'travel straight, then turn one sharp corner', zigzag: 'use straight lines and sharp corners'
  };

  // Follow the path from centre to centre, adding up how much it turns.
  function kind(frames) {
    const all = frames.map(f => spot(f.s)), p = all.filter((q, i) => !i || far(all[i - 1], q) > 8), n = p.length;
    if (n < 3 || p.slice(1).reduce((a, q, i) => a + far(p[i], q), 0) < 130) return n > 1 && far(p[0], p[n - 1]) >= 130 ? 'straight' : 'still';
    const way = p.slice(1).map((q, i) => Math.atan2(q.y - p[i].y, q.x - p[i].x));
    const turns = way.slice(1).map((a, i) => { let v = (a - way[i]) * 180 / Math.PI; while (v > 180) v -= 360; while (v < -180) v += 360; return v; });
    const total = turns.reduce((a, v) => a + v, 0), sharp = turns.filter(v => Math.abs(v) > 112).length;
    if (sharp >= 2) return 'zigzag';
    if (Math.abs(total) >= 230) return 'loop';
    if (sharp === 1) return 'vee';
    // How far the path strays from the straight line between its ends, and to which side.
    const a = p[0], b = p[n - 1], len = far(a, b) || 1;
    const off = p.map(q => ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)) / len);
    const hi = Math.max(...off), lo = Math.min(...off), stray = Math.max(hi, -lo);
    if (stray < Math.max(14, len * 0.05)) return 'straight';
    const bends = turns.filter(v => Math.abs(v) > 14), flips = bends.filter((v, i) => i && Math.sign(v) !== Math.sign(bends[i - 1])).length;
    if (flips && turns.filter(v => v > 0).reduce((x, v) => x + v, 0) > 40 && turns.filter(v => v < 0).reduce((x, v) => x - v, 0) > 40) return 'wave';
    if (Math.abs(b.x - a.x) < Math.abs(b.y - a.y) * 0.6) return 'bend';
    const mid = p.reduce((x, q) => x + q.y - (a.y + (b.y - a.y) * (q.x - a.x) / ((b.x - a.x) || 1)), 0);
    return mid < 0 ? 'hill' : 'dip';
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const k = kind(f);
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  const blob = mine(), who = blob ? 'blob' : 'ball';
  const small = (x, y) => Ink.place(blob || Ink.starter(), x, y + TALL / 2, TALL);

  // The path through your drawings, smoothed, with a dot for each one.
  function path(g, pts, hot = -1, hide = -1) {
    if (pts.length > 1) {
      g.save(); g.strokeStyle = BLUE; g.lineWidth = 3; g.lineCap = 'round'; g.setLineDash([2, 11]);
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
        g.bezierCurveTo(b.x + (c.x - a.x) / 6, b.y + (c.y - a.y) / 6, c.x - (e.x - b.x) / 6, c.y - (e.y - b.y) / 6, c.x, c.y);
      }
      g.stroke(); g.restore();
    }
    pts.forEach((p, i) => { if (i === hide) return; g.fillStyle = i === hot ? RED : BLUE; g.beginPath(); g.arc(p.x, p.y, i === hot ? 9 : 6, 0, 7); g.fill(); });
  }
  const rope = (g, x, y) => {
    line(g, [HOOK, [x, y]], BLUE, [], 4);
    g.fillStyle = BLUE; g.beginPath(); g.arc(...HOOK, 9, 0, 7); g.fill();
  };
  // The rope stops at the edge of the drawing, on its way to the middle.
  function tied(g, p) {
    const a = Math.atan2(p.y - HOOK[1], p.x - HOOK[0]), r = Math.min(p.w / 2 / Math.abs(Math.cos(a) || 1e-6), p.h / 2 / Math.abs(Math.sin(a) || 1e-6));
    rope(g, p.x - Math.cos(a) * r * 0.95, p.y - Math.sin(a) * r * 0.95);
  }
  const there = n => [...Array(n).keys(), ...[...Array(Math.max(0, n - 2)).keys()].map(i => n - 2 - i)];

  Desk({
    number: 4, parts: ['Swing', 'Hop', 'Flight'], card: 'flight', max: 12,
    loops: false, unroll: true, redraw: { a: 0, b: 1, c: 0 }, given: 0,
    read,
    reel: (d, f) => d.st.at === 'a' ? there(f.length) : d.rests(f.length, 4),

    first: take => take(5, 10),
    second(d) {
      const t = d.take(N, 10), s = d.st.a.frames[2].s;
      t.frames[0] = d.copy(Ink.place(s, ...hop(0))); t.frames[N - 1] = d.copy(Ink.place(s, ...hop(N - 1)));
      return t;
    },
    stale: b => b.frames.slice(1, -1).every(f => Ink.blank(f.s)),
    third: d => d.take(7, 8),
    // Both ends first, then the middle, then the drawings between: pose to pose.
    order: (at, n) => at === 'a' && n === 5 ? [0, 4, 2, 1, 3] : at === 'b' ? [0, n - 1, 3, 1, 2, 4, 5] : Array.from({ length: n }, (_, i) => i),

    below(d) {
      const { cur } = d, f = d.T().frames;
      if (f.every(x => Ink.blank(x.s))) {
        if (d.st.at === 'a') return [blob && small(...swing(0))];
        return [d.st.a.frames[2].s && !Ink.blank(d.st.a.frames[2].s) ? Ink.place(d.st.a.frames[2].s, 130, 330) : blob && small(130, 280)];
      }
      const near = cur && !Ink.blank(f[cur - 1].s) ? cur - 1 : f.findIndex((x, i) => i !== cur && !Ink.blank(x.s));
      return [...f.keys()].filter(i => i !== cur && i !== near).concat(near).map(i => f[i] && f[i].s);
    },

    guide(g, d) {
      const { cur } = d, empty = Ink.blank(d.F().s);
      if (d.st.at === 'a') {
        line(g, Array.from({ length: 31 }, (_, i) => { const a = SWING[0] + (SWING[4] - SWING[0]) * i / 30; return [HOOK[0] + ROPE * Math.sin(a), HOOK[1] + ROPE * Math.cos(a)]; }), BLUE, [2, 11]);
        SWING.forEach((_, k) => { const [x, y] = swing(k); g.fillStyle = k === cur ? RED : BLUE; g.beginPath(); g.arc(x, y, k === cur ? 11 : 6, 0, 7); g.fill(); });
        const [x, y] = swing(cur);
        if (empty) { rope(g, x, y); say(g, 'middle goes here', x, y + 84); }
      } else if (d.st.at === 'b') {
        line(g, [[40, FLOOR], [760, FLOOR]]);
        line(g, Array.from({ length: 31 }, (_, i) => hop(i / 5)), BLUE, [2, 11]);
        for (let k = 0; k < N; k++) { const [x, y] = hop(k); g.fillStyle = k === cur ? RED : BLUE; g.beginPath(); g.arc(x, y, k === cur ? 11 : 6, 0, 7); g.fill(); }
        const [x, y] = hop(cur); if (empty) say(g, 'feet go here', x, y + 36);
      } else {
        const f = d.T().frames, pts = f.map(x => spot(x.s));
        path(g, pts.filter(Boolean), empty ? -1 : pts.slice(0, cur).filter(Boolean).length);
      }
    },

    stage(g, d, i, scale) {
      const f = d.drawn(d.T()), p = f.map(x => spot(x.s)), put = (k, dy = 0) => g.drawImage(Ink.bitmap(f[k].s, scale), 0, dy, Ink.W, Ink.H);
      if (d.st.at === 'a' && d.done) {
        // The same drawings, slid along the straight line between the first and the last.
        const a = p[0], b = p[p.length - 1], y = a.y + (b.y - a.y) * (p[i].x - a.x) / ((b.x - a.x) || 1), dy = y - p[i].y;
        duo(g, ['in a straight line', 'in a curve'],
          () => { line(g, [[a.x, a.y], [b.x, b.y]], BLUE, [2, 11]); tied(g, { ...p[i], y }); put(i, dy); },
          () => { path(g, p, -1, i); tied(g, p[i]); put(i); }, 170);
      } else {
        if (d.st.at === 'b') line(g, [[40, FLOOR], [760, FLOOR]]);
        path(g, p, -1, i); put(i);
      }
      return true;
    },

    // Higher on the page is a higher note, so you can hear the curve.
    tick(d, i, was) { if (i !== was) d.pip(220 * 2 ** ((560 - spot(d.drawn(d.T())[i].s).y) / 230), 0, 0.07); },

    help(d) {
      const { cur } = d, f = d.T().frames, n = f.length, wob = s => Ink.retrace(s, 1, 1, 0.35);
      const any = f.find(x => !Ink.blank(x.s)), src = any ? any.s : !Ink.blank(d.st.a.frames[2].s) ? d.st.a.frames[2].s : small(400, 300);
      const h = spot(src).h, put = ([x, y]) => wob(Ink.place(src, x, y + h / 2));
      if (d.st.at === 'a') return put(swing(cur));
      if (d.st.at === 'b') return wob(Ink.place(src, ...hop(cur)));
      const t = cur / (n - 1), turn = a => [400 + 170 * Math.cos(a), 300 + 170 * Math.sin(a)];
      return put({
        hill: [110 + 580 * t, 460 - 1300 * t * (1 - t)], dip: [110 + 580 * t, 130 + 1240 * t * (1 - t)], straight: [110 + 580 * t, 300],
        bend: [250 + 700 * t * (1 - t), 90 + 420 * t], wave: [150 + 500 * t, 300 + 90 * Math.sin(t * Math.PI * 2)], loop: turn(-Math.PI / 2 + t * Math.PI * 2),
        vee: [t < 0.5 ? 120 + 1100 * t : 670 - 1000 * (t - 0.5), 180 + 240 * t], zigzag: [cur % 2 ? 620 : 180, 100 + 400 * t]
      }[d.mood.want[0]]);
    },

    // A little arrow showing which way it went, and how far.
    link(a, b) {
      const p = spot(a), q = spot(b); if (!p || !q) return [null];
      const v = far(p, q); if (v < 8) return ['M18.5 22 H19.5', 'Hardly moved'];
      const r = Math.min(17, 5 + v / 12), t = Math.atan2(q.y - p.y, q.x - p.x), at = (l, s) => `${(19 + l * Math.cos(t) - s * Math.sin(t)).toFixed(1)} ${(22 + l * Math.sin(t) + s * Math.cos(t)).toFixed(1)}`;
      const side = Math.abs(q.x - p.x) > Math.abs(q.y - p.y) ? (q.x > p.x ? 'right' : 'left') : q.y > p.y ? 'down' : 'up';
      return [`M${at(-r, 0)} L${at(r, 0)} M${at(r - 7, -6)} L${at(r, 0)} L${at(r - 7, 6)}`, 'Moves ' + side];
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['It swings.', 'Those are the same five drawings on both sides. On the left I’ve slid them onto a straight line, and the rope has to stretch and shrink to keep up. It looks wrong, even if you can’t say why.',
          'Arms, legs, heads and tails all swing round a joint, so they move in curves. Animators call them arcs.', 'Now make it hop', () => d.enter('b')];
        if (cur === 0) return ['Hang it on a rope.', `Draw your ${who} on the red dot, at one end of the swing. You’ll draw five, and the way back is free.`, '', 'Now the other end'];
        if (cur === 4) return ['The other end.', 'As far as it goes the other way. You could tilt it a little, since it’s hanging from the rope.', '', next < 0 ? 'Play it' : 'Now the middle'];
        if (cur === 2) return ['The lowest point.', 'This middle drawing decides the whole path. Put it down here and you get a curve. Put it higher and you’d get a straight line.', '', more];
        return ['Fill the gaps.', 'It’s nearer the end than the middle, because it slows down before it turns. Lesson two again.', '', more];
      }
      if (st.at === 'b') {
        if (d.done) {
          const k = kind(d.T().frames);
          return ['Hup!', k === 'hill' ? 'One clean curve, and it feels like it has weight. Anything thrown, dropped or jumping falls along a path like this.'
            : 'It’s up and over, with a few bumps on the way. If one drawing jitters, look for the dot that’s off the curve and redraw it.',
          'See how the dots bunch up at the top? Small gaps are slow, so it hangs in the air for a moment.', 'Let it fly', () => d.enter('c')];
        }
        if (cur === 0 || cur === N - 1) return [cur ? 'The landing.' : 'Ready to go.', 'I’ve copied this from your swing. Only the drawings in the air are missing.', '', more];
        if (cur === 3) return ['The top of the hop.', 'As high as it gets. Draw this one before the rest, and you’ve decided how big the jump is.', '', more];
        return [cur < 3 ? 'On the way up.' : 'On the way down.', 'Stand it on the red dot. Look at the whole row of blue drawings as you go: they should make one smooth hill.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits the flight. If you want another go: ' + lower(m.tip) : r.kind === 'still' ? '' : `For this flight, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new flight' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your ${who} is ${d.mood.name}.`, 'The whole page is yours. A dotted line joins up your drawings as you go, so you can see the path you’re making.', d.twist, more];
    }
  });
})();
