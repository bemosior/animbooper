/* Lesson eight: posing. One clear curve through the body, and a shadow you can read. */
(() => {
  const { BLUE, RED, spot, lower, say, line, duo, me, who, curve, pen, beats } = Bits;
  const FLOOR = 520;

  // Each led pose: the line of action from foot to head, then arms and legs for the helping hand.
  const POSES = [
    { line: [[330, FLOOR], [300, 330], [470, 270]], arms: [[-10, 150], [40, 160]], word: 'worn out' },
    { line: [[340, FLOOR], [500, 370], [380, 150]], arms: [[-130, 60], [120, 50]], word: 'proud' },
    { line: [[230, FLOOR], [380, 420], [580, 130]], arms: [[80, -130], [150, -60]], word: 'nearly got it' }
  ];

  // A body bent along a line, with sticks for arms and legs.
  function figure(p) {
    const [a, b, c] = p.line, tall = 230, up = 70, s = Ink.place(me, 400, 500, tall), m = spot(s);
    const at = t => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; };
    const slim = Math.min(1, 170 / m.w);
    const body = s.map(k => ({ ...k, p: k.p.map((v, i, q) => {
      if (i % 3 === 2) return v;
      const x = (q[i - i % 3] - m.x) * slim, t = up / 330 + (1 - up / 330) * (m.base - q[i - i % 3 + 1]) / m.h, [px, py] = at(Math.min(1, t)), [qx, qy] = at(Math.min(1, t) - 0.05);
      const l = Math.hypot(px - qx, py - qy) || 1; // across the line, not just sideways
      return Math.round(i % 3 === 0 ? px - (py - qy) / l * x : py + (px - qx) / l * x);
    }) }));
    const hip = at(0.27), arm = at(0.62), foot = a;
    return body.concat(
      pen([[hip[0] - 25, hip[1]], [foot[0] - 45, foot[1]], [foot[0] - 20, foot[1]]]), pen([[hip[0] + 25, hip[1]], [foot[0] + 40, foot[1]], [foot[0] + 65, foot[1]]]),
      pen(curve([arm[0] - 70, arm[1]], [arm[0] - 80 + p.arms[0][0] * 0.3, arm[1] + p.arms[0][1] * 0.7], [arm[0] - 70 + p.arms[0][0], arm[1] + p.arms[0][1]])),
      pen(curve([arm[0] + 70, arm[1]], [arm[0] + 80 + p.arms[1][0] * 0.3, arm[1] + p.arms[1][1] * 0.7], [arm[0] + 70 + p.arms[1][0], arm[1] + p.arms[1][1]])));
  }

  /* Part two: the same blob, pointing. First with its arm in front of its body, then out to the side. */
  const plain = () => { const s = Ink.place(me, 330, 450, 270), p = spot(s); return s.concat(pen([[p.x - 40, p.base - 6], [p.x - 45, FLOOR], [p.x - 15, FLOOR]]), pen([[p.x + 40, p.base - 6], [p.x + 40, FLOOR], [p.x + 70, FLOOR]])); };
  const hidden = s => { const p = spot(s); return pen(curve([p.x - 50, p.y + 45], [p.x - 10, p.y + 75], [p.x + 50, p.y + 35])); };
  const out = s => { const p = spot(s); return pen(curve([p.x + p.w * 0.45, p.y], [p.x + p.w * 0.45 + 90, p.y + 10], [p.x + p.w * 0.45 + 200, p.y - 50])); };

  /* Reading a pose: how much the shadow changes, and whether it's spread out or tucked in. */
  function fits(s) { // cells, moved so every shadow stands on the same spot
    const h = Ink.shadow(s); if (!h) return null;
    const cx = Math.round((h.box.x + h.box.w / 2) / h.cell), by = Math.round((h.box.y + h.box.h) / h.cell);
    return { set: new Set(h.cells.map(i => (Math.floor(i / h.across) - by) * 1000 + i % h.across - cx)), full: h.cells.length * h.cell * h.cell / (h.box.w * h.box.h) };
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const a = fits(f[0].s), z = fits(f[f.length - 1].s);
    let same = 0; z.set.forEach(i => { if (a.set.has(i)) same++; });
    const change = 1 - same / (a.set.size + z.set.size - same), open = z.full < 0.56;
    const k = change < 0.22 ? 'same' : open ? (change > 0.5 ? 'star' : 'sign') : change > 0.5 ? 'melt' : 'tuck';
    const [name, text] = {
      same: ['The Waxwork', 'The first and last poses cast nearly the same shadow, so the story’s hard to spot.'],
      star: ['The Superstar', 'Arms and legs out, with a completely new shape. You could read that from the back row.'],
      sign: ['The Signpost', 'A clear, open pose. Every bit of it shows up in the shadow.'],
      melt: ['The Melted Candle', 'A big change of shape, all folded in at the end. We can feel it sink.'],
      tuck: ['The Hedgehog', 'It ends up tucked in tight, keeping itself to itself.']
    }[k];
    return { kind: k, open, name, line: text };
  }

  const cast = (g, s, x, y, k, colour = '#1d1b4c') => { const h = Ink.shadow(s, colour); if (h) g.drawImage(h.c, x, y, Ink.W * k, Ink.H * k); };
  // The shadow of the page you're on, in the corner while you draw.
  function corner(g, s) {
    g.save(); g.fillStyle = '#e4f6fc'; g.fillRect(612, 20, 168, 126); g.restore();
    if (!Ink.blank(s)) cast(g, s, 612, 20, 0.21);
    say(g, 'its shadow', 696, 172, BLUE);
  }
  const ground = g => line(g, [[40, FLOOR], [760, FLOOR]], BLUE, [], 4);

  Desk({
    number: 8, parts: ['Line', 'Shadow', 'Story'], card: 'story', max: 8,
    holds: 9, redraw: { a: 0, b: 1, c: 0 }, given: 0,
    read,
    reel: (d, f) => beats(f),

    first: take => { const t = take(3, 12); t.frames.forEach(f => f.hold = 12); return t; },
    second(d) {
      const t = d.take(2, 12), s = plain();
      t.frames = [d.copy(s.concat(hidden(s)), { hold: 12 }), d.copy(s, { hold: 12, base: s.length })];
      return t;
    },
    stale: () => false,
    third: d => d.take(3, 12),

    below: d => d.st.at === 'c' && d.cur ? [d.T().frames[d.cur - 1].s] : [],

    guide(g, d) {
      const { cur } = d, at = d.st.at;
      ground(g);
      if (at === 'a') {
        const p = POSES[cur]; line(g, curve(...p.line, 30), RED, [2, 13], 5);
        if (d.empty(d.F())) { const [x, y] = p.line[2]; say(g, 'head up here', x, y - 18); say(g, 'feet down here', p.line[0][0], FLOOR + 36); }
      } else {
        if (at === 'b' && d.empty(d.F())) { const pts = out(d.F().s).p; line(g, [0, 1, 2].map(i => i * 7).map(i => [pts[i * 3], pts[i * 3 + 1]]), RED, [2, 13], 5); say(g, 'arm out here', pts[21] + 30, pts[22] - 75); }
        corner(g, d.F().s);
      }
    },

    stage(g, d, i, scale, beat) {
      const f = d.drawn(d.T()), at = d.st.at, put = k => g.drawImage(Ink.bitmap(f[k].s, scale), 0, 0, Ink.W, Ink.H);
      if (at === 'b' && d.done && f.length === 2) {
        const dark = Math.floor(beat / 12) % 2;
        duo(g, ['arm in front', 'arm out'], () => { ground(g); dark ? cast(g, f[0].s, 0, 0, 1) : put(0); }, () => { ground(g); dark ? cast(g, f[1].s, 0, 0, 1) : put(1); }, 150);
        return true;
      }
      ground(g); put(i);
      if (at === 'a' && d.done && f.length === 3) { g.globalAlpha = 0.8; line(g, curve(...POSES[i].line, 30), RED, [2, 13], 5); g.globalAlpha = 1; }
      if (at === 'c') corner(g, f[i].s);
      return true;
    },

    tick(d, i, was) { if (i !== was) { d.pip([262, 392, 523][i % 3], 0, 0.12); if (d.st.at === 'a' && i) d.pip([262, 392, 659][i % 3] * 1.5, 0.06, 0.12); } },

    help(d) {
      const { cur } = d;
      if (d.st.at === 'a') return figure(POSES[cur]);
      if (d.st.at === 'b') { const s = d.F().s.slice(0, d.F().base || 0); return s.concat(out(s)); }
      const n = d.T().frames.length, last = cur === n - 1, open = d.mood.want === 'open';
      const slump = { line: [[380, FLOOR], [330, 400], [430, 300]], arms: [[25, 110], [-35, 110]] };
      const star = { line: [[360, FLOOR], [330, 330], [440, 170]], arms: [[-130, -150], [130, -150]] };
      const mid = { line: [[390, FLOOR], [400, 360], [400, 220]], arms: [[-60, 70], [60, 70]] };
      return figure(last ? (open ? star : slump) : cur ? mid : open ? slump : star);
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['Three moods, no words.', 'Worn out, proud, and nearly got it. The face hardly matters, because the curve through the whole body says it first.',
          'Animators call that curve the line of action. Find it before you draw anything else.', 'Now check its shadow', () => d.enter('b')];
        return [['Worn out.', `Draw your ${who} bent along the red line, like a wilting flower. Give it arms and legs this time. Sticks are fine.`],
          ['Proud.', 'Now the line pushes its chest out. Wrap the body round it, and put the hands on its hips if you like.'],
          ['Nearly got it.', 'One long stretch from its toes to its fingertips. There’s something on a high shelf.']][cur].concat('', more);
      }
      if (st.at === 'b') {
        if (d.done) {
          const f = d.T().frames, a = Ink.shadow(f[0].s), z = Ink.shadow(f[1].s), found = z && z.cells.length - a.cells.length;
          return ['Lights out!', 'Both of them are pointing at something. In the dark, only one of them still is.',
            found < 60 ? 'Your arm’s hiding against the body too. Move it further out, with some space around it.' : 'If the shadow tells the story, the drawing will too. Animators call this a clear silhouette.', 'Tell a story', () => d.enter('c')];
        }
        if (cur === 0) return ['It’s pointing.', 'Can you tell? The arm’s in front of its body. Look at the shadow in the corner.', '', more];
        return ['Point again.', 'Same body, no arm. Draw one that sticks right out to the side, and watch the shadow in the corner.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, ok = r.kind !== 'same' && r.open === (m.want === 'open');
        return [r.name, r.line, ok ? 'That suits the story. If you want another go: ' + lower(m.tip) : r.kind === 'same' ? 'Push the two poses further apart. ' + m.tip
          : m.want === 'open' ? 'For this one, you could finish with the arms and legs well away from the body.' : 'For this one, you could finish with everything tucked in close.',
          t.kept ? 'Deal me a new story' : 'Keep it', t.kept ? d.another : d.keep];
      }
      const n = t.frames.length;
      return [`Your ${who} is ${d.mood.name}.`, cur === 0 ? 'Start with how it feels at the beginning. One pose, one feeling.' : cur === n - 1 ? 'The last pose is the punchline. Make its shadow as different from the first as you can.' : 'The moment it changes.', d.twist, more];
    }
  });
})();
