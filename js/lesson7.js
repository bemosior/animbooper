/* Lesson seven: follow-through and overlap. The body moves first; whatever's loose finds out late.
   The body is already on each page, so you only draw the loose part. */
(() => {
  const { BLUE, RED, spot, far, lower, say, line, duo, me, who, split, shift, dot, curve, pen, arrow } = Bits;
  const TALL = 130;

  const KINDS = {
    stiff: ['The Tin Soldier', 'It moves exactly with the body, so it feels solid, as if it’s been glued on.'],
    trail: ['The Kite', 'It drags behind nicely, then stops dead with everything else.'],
    swing: ['The Diving Board', 'It keeps still on the way, then wobbles when everything stops.'],
    loose: ['The Ponytail', 'It’s late to set off and late to stop, so it feels soft and light.'],
    whip: ['The Whip', 'It’s a mile behind, then it catches up in style.']
  };
  const TRY = {
    stiff: 'draw it in exactly the same place on the body every time', trail: 'let it drag behind while the body’s moving',
    swing: 'let it keep swinging in the last few drawings, once the body’s stopped', loose: 'let it drag behind, then swing past when the body stops',
    whip: 'throw it a long way back, then a long way forward when the body stops'
  };

  // How far the loose part strays from where it ends up, while the body moves and after it stops.
  function sway(frames) {
    const p = frames.filter(f => f.base).map(split).map(k => [spot(k.body), spot(k.extra)]).filter(([b, e]) => b && e);
    if (p.length < 3) return null;
    const off = p.map(([b, e]) => ({ x: e.x - b.x, y: e.y - b.y })), end = off[off.length - 1];
    const moving = p.map(([b], i) => i ? far(p[i - 1][0], b) > 12 : true);
    const most = go => Math.max(0, ...off.filter((_, i) => i < off.length - 1 && moving[i] === go).map(o => far(o, end)));
    return { drag: most(true), after: most(false) };
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const s = sway(f) || { drag: 0, after: 0 }, a = s.drag > 14, b = s.after > 14;
    const k = !a && !b ? 'stiff' : !b ? 'trail' : !a ? 'swing' : Math.max(s.drag, s.after) > 62 ? 'whip' : 'loose';
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  // Where the body stands on each page, and where the end of the tail wants to be, measured from the root.
  const BOB = [[440, 330], [440, 390], [440, 450], [440, 390]], BOBTAIL = [[-150, 70], [-165, -30], [-140, -85], [-165, 25]];
  const STOP = [[210, 450], [370, 450], [540, 450], [650, 450], [650, 450], [650, 450]], STOPTAIL = [[-105, 55], [-165, 12], [-175, -5], [-60, -165], [-150, 40], [-100, 60]];
  const PATHS = {
    run: [[110, 500], [270, 500], [450, 500], [600, 500], [600, 500], [600, 500], [600, 500]],
    hop: [[130, 500], [260, 300], [400, 250], [540, 330], [630, 500], [630, 500], [630, 500]],
    drop: [[400, 170], [400, 230], [400, 340], [400, 500], [400, 500], [400, 500], [400, 500]]
  };
  const stand = ([x, y], h = TALL) => Ink.place(me, x, y, h);
  const root = s => { const p = spot(s); return [p.x - p.w * 0.44, p.base - p.h * 0.28]; };
  const tail = (s, [dx, dy]) => { const [x, y] = root(s); return curve([x, y], [x + dx * 0.55, y - dy * 0.25 + 10], [x + dx, y + dy]); };
  const fill = (d, spots, h) => spots.map(p => { const s = stand(p, h); return d.copy(s, { base: s.length }); });

  // The first drawing's tail, stuck fast to every body, for comparison.
  let key = null, glued = [];
  function stiff(frames) {
    if (!key || key.length !== frames.length || key.some((s, i) => s !== frames[i].s)) {
      key = frames.map(f => f.s);
      const a = split(frames[0]), o = spot(a.body);
      glued = frames.map(f => { const b = split(f).body, p = spot(b); return b.concat(shift(a.extra, p.x - o.x, p.base - o.base)); });
    }
    return glued;
  }
  const plan = d => d.st.at === 'a' ? BOBTAIL : STOPTAIL;

  Desk({
    number: 7, parts: ['Tail', 'Stop', 'Loose'], card: 'loose end', max: 12,
    loops: false, redraw: { a: 0, b: 3, c: 0 }, given: 0,
    read,
    reel: (d, f) => d.st.at === 'a' ? f.flatMap((_, i) => [i, i]) : d.rests(f.length, 7),

    first(take) {
      const t = take(4, 12);
      t.frames = BOB.map(p => { const s = stand(p); return { s, base: s.length, back: [], fwd: [] }; });
      return t;
    },
    second(d) { const t = d.take(6, 10); t.frames = fill(d, STOP); return t; },
    stale: () => false,
    third(d) { const t = d.take(7, 10); t.frames = fill(d, PATHS[d.mood ? d.mood.go : 'run']); return t; },
    // A new card can move differently, so the bodies move with it until something's been drawn.
    dealt(d) { if (d.st.c && d.st.c.frames.every(d.empty)) d.st.c.frames = fill(d, PATHS[d.mood.go]); },

    below: d => [d.cur > 1 && d.T().frames[d.cur - 2].s, d.cur && d.T().frames[d.cur - 1].s],

    guide(g, d) {
      const f = d.F();
      if (d.st.at !== 'a') line(g, [[40, d.st.at === 'b' ? 450 : 500], [760, d.st.at === 'b' ? 450 : 500]], BLUE, [], 4);
      if (d.st.at === 'c' || !d.empty(f)) return;
      const pts = tail(split(f).body, plan(d)[d.cur]);
      line(g, pts, RED, [2, 13], 4); dot(g, pts[0], true);
      const end = pts[pts.length - 1];
      say(g, d.cur ? 'tip here' : 'tail goes here', end[0], end[1] + (end[1] > pts[0][1] ? 34 : -18));
    },

    stage(g, d, i, scale) {
      const f = d.drawn(d.T()), at = d.st.at, put = s => g.drawImage(Ink.bitmap(s, scale), 0, 0, Ink.W, Ink.H);
      const floor = () => { if (at !== 'a') line(g, [[40, at === 'b' ? 450 : 500], [760, at === 'b' ? 450 : 500]], BLUE, [], 4); };
      if (at !== 'c' && d.done && f.every(x => x.base)) duo(g, ['glued on', 'yours'], () => { floor(); put(stiff(f)[i]); }, () => { floor(); put(f[i].s); }, 160);
      else { floor(); put(f[i].s); }
      return true;
    },

    tick(d, i, was) { if (i !== was && i < was + 2) d.pip(d.st.at === 'a' ? [520, 390, 260, 390][i % 4] : 300 + i * 45, 0, 0.05); },

    help(d) {
      const { cur } = d, f = d.F(), body = f.s.slice(0, f.base || 0);
      if (d.st.at !== 'c') return body.concat(pen(tail(body, plan(d)[cur]), 11));
      const b = body.length ? body : stand([400, 470]), p = spot(b), k = d.mood.want[0];
      const near = d.T().frames.map(x => x.base ? spot(split(x).body) : p), n = near.length, v = cur ? [p.x - near[cur - 1].x, p.y - near[cur - 1].y] : [0, 0];
      const hit = cur && Math.hypot(...v) < 12, since = hit ? cur - near.findIndex((q, i) => i && far(near[i - 1], q) < 12) : 0;
      const drag = { stiff: 0, trail: 0.7, swing: 0, loose: 0.55, whip: 1.2 }[k], over = { stiff: 0, trail: 0, swing: 70, loose: 60, whip: 150 }[k];
      const go = PATHS[d.mood.go], way = d.mood.go === 'drop' ? [0, 1] : [1, 0], swing = hit && cur < n - 1 ? over * [1, -0.4, 0.15][Math.min(2, since)] : 0;
      const tip = [p.x - 30 - v[0] * drag + way[0] * swing + (way[1] ? 20 : 0), p.y - p.h * 0.5 - 90 - v[1] * drag + (way[1] ? swing * 0.7 : 0)];
      return b.concat(pen(curve([p.x, p.y - p.h * 0.48], [p.x - 10, p.y - p.h * 0.5 - 50], tip), 11, '#e2364f'));
    },

    link: (a, b) => arrow(spot(a), spot(b)),

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['It’s got a tail!', 'On the left, the tail’s glued on. On the right is yours. The body leads, and the tip only finds out a moment later.',
          'Animators call this overlap: different parts moving at different times.', 'Now make it stop', () => d.enter('b')];
        return [['A tail. Finally.', `Your ${who} is already on the page, so all you draw is the tail. Four drawings, one line each. It’s at the top of its bounce, so the tail’s still hanging down.`],
          ['Coming down.', 'The body drops, and the tail floats up behind it.'], ['At the bottom.', 'The body’s turned round already. The tip hasn’t noticed, so it’s still up.'],
          ['Going up again.', 'Now the tail gets dragged down after it.']][cur].concat('', more);
      }
      if (st.at === 'b') {
        if (d.done) {
          const s = sway(d.T().frames);
          return ['The tail didn’t get the message.', `The ${who} stops in drawing 4, but the movement doesn’t. It runs out through the tail and settles.`,
            s && s.after < 14 ? 'Yours stops quite suddenly. Try flinging the tail right up in drawing 4.' : 'Animators call this follow-through. Hair, ears, coats and arms all do it.', 'Try something loose', () => d.enter('c')];
        }
        return [['About to run.', 'It’s going to dash across the page and stop. Give it a tail at rest.'], ['And it’s off.', 'The tail streams out behind.'], ['Flat out.', 'As far back as it goes.'],
          ['Stop!', `The ${who} stops here. The tail’s still going, so fling it up and over.`], ['Flop.', 'The body hasn’t moved. The tail comes back down, a bit too far.'], ['And settle.', 'Back to where it started. Now everything’s stopped.']][cur].concat('', more);
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits it. If you want another go: ' + lower(m.tip) : `For this one, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new loose end' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your ${who} is ${d.mood.name}.`, cur ? 'Ask what the body just did. The loose part does that next.' : 'The moving’s done for you. Draw only what it’s wearing or carrying, and let it arrive late.', d.twist, more];
    }
  });
})();
