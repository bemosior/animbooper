/* Lesson eleven: secondary action. A small extra movement that tells us what the big one means.
   The body's already moving on every page, so you only draw the extra. */
(() => {
  const { BLUE, RED, spot, far, lower, say, line, duo, me, who, split, dot, curve, pen, arrow } = Bits;
  const FLOOR = 520;

  const KINDS = {
    still: ['The Backpack', 'It’s there, but it only goes along for the ride. Move it a little on its own.'],
    hint: ['The Quiet Hint', 'A tiny movement, and just enough to change the story.'],
    helper: ['The Perfect Sidekick', 'It’s got a life of its own, and it still lets the walk do the walking.'],
    busy: ['The Scene Stealer', 'It’s doing more than the walk is. We can’t take our eyes off it.']
  };
  const TRY = {
    hint: 'keep the extra bit small, and move it only a little each time', helper: 'move the extra bit about as much as the blob bounces', busy: 'send the extra bit all over the page'
  };

  // How much the extra moves on its own, once the body's movement is taken away.
  function stir(frames) {
    const p = frames.filter(f => f.base).map(split).map(k => [spot(k.body), spot(k.extra)]).filter(([b, e]) => b && e);
    if (p.length < 2) return null;
    const off = p.map(([b, e]) => ({ x: e.x - b.x, y: e.y - (b.y - b.h / 2), w: e.w, h: e.h })); // from the top of the head, so its steps don't count
    const moves = off.slice(1).map((o, i) => far(off[i], o) + (Math.abs(o.w - off[i].w) + Math.abs(o.h - off[i].h)) / 2);
    return moves.reduce((a, b) => a + b, 0) / moves.length;
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const m = stir(f) || 0, k = m < 5 ? 'still' : m < 25 ? 'hint' : m < 75 ? 'helper' : 'busy';
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  // Parts one and two: standing about, breathing. Four drawings, looping.
  const BREATH = [[1, 1], [1.015, 0.985], [1.03, 0.97], [1.015, 0.985]];
  function breathe(k) {
    const s = Ink.place(me, 370, 440, 190), p = spot(s), [w, h] = BREATH[k];
    const body = s.map(q => ({ ...q, p: q.p.map((v, i) => i % 3 === 0 ? Math.round(p.x + (v - p.x) * w) : i % 3 === 1 ? Math.round(p.base + (v - p.base) * h) : v) }));
    return body.concat(pen([[345, 434], [343, FLOOR], [318, FLOOR]]));
  }
  const HIP = [400, 434], HEEL = [402, FLOOR], TOES = [[462, 476], [464, 490], [466, FLOOR], [465, 508]];
  const leg = k => [HIP, HEEL, TOES[k]];
  const NOTES = [[520, 330], [560, 270], [530, 205], [580, 140]];

  // Part three: a walk across the page, up and down as it goes.
  const WALK = Array.from({ length: 7 }, (_, k) => [110 + k * 95, k % 2 ? 462 : 485]);
  const step = k => { const [x, y] = WALK[k], s = Ink.place(me, x, y, 130), l = k % 2 ? 6 : 34; return s.concat(pen([[x - 14, y - 4], [x - l, FLOOR], [x - l + 18, FLOOR]], 8), pen([[x + 14, y - 4], [x + l, FLOOR], [x + l + 18, FLOOR]], 8)); };
  const based = (d, list) => list.map(s => d.copy(s, { base: s.length }));

  Desk({
    number: 11, parts: ['Waiting', 'Same body', 'Walk'], card: 'walk', max: 12,
    loops: false, redraw: { a: 0, b: 0, c: 0 }, given: 0,
    read,
    reel: (d, f) => d.st.at === 'c' ? d.rests(f.length, 11) : f.flatMap((_, i) => [i, i]),

    first(take) { const t = take(4, 12); t.frames = [0, 1, 2, 3].map(k => { const s = breathe(k); return { s, base: s.length, back: [], fwd: [] }; }); return t; },
    second(d) {
      const t = d.take(4, 10);
      // The same body, now standing on both feet.
      t.frames = based(d, d.st.a.frames.map(f => split(f).body.concat(pen([HIP, HEEL, [428, FLOOR]])))); return t;
    },
    stale: () => false,
    third(d) { const t = d.take(7, 9); t.frames = based(d, WALK.map((_, k) => step(k))); return t; },

    below: d => [d.cur && d.T().frames[d.cur - 1].s && (f => f.base ? split(f).extra : f.s)(d.T().frames[d.cur - 1])],

    guide(g, d) {
      const { cur } = d, at = d.st.at;
      line(g, [[40, FLOOR], [760, FLOOR]], BLUE, [], 4);
      if (at === 'c' || !d.empty(d.F())) return;
      if (at === 'a') { line(g, leg(cur), RED, [2, 13], 5); say(g, ['toes up', 'coming down', 'tap!', 'and up again'][cur], TOES[cur][0] + 30, TOES[cur][1] - 14, RED, 'left'); }
      else { line(g, NOTES, BLUE, [2, 12]); NOTES.forEach((p, i) => dot(g, p, i === cur)); say(g, 'note here', NOTES[cur][0] + 26, NOTES[cur][1] + 7, RED, 'left'); }
    },

    stage(g, d, i, scale) {
      const f = d.drawn(d.T()), at = d.st.at, put = s => g.drawImage(Ink.bitmap(s, scale), 0, 0, Ink.W, Ink.H), floor = () => line(g, [[40, FLOOR], [760, FLOOR]], BLUE, [], 4);
      const a = d.st.a.frames;
      if (at === 'a' && d.done && f.every(x => x.base)) duo(g, ['just standing', 'and tapping'], () => { floor(); put(split(f[i]).body); }, () => { floor(); put(f[i].s); }, 150);
      else if (at === 'b' && d.done && f.length === 4 && !a.some(d.empty)) duo(g, ['fed up', 'innocent'], () => { floor(); put(a[i].s); }, () => { floor(); put(f[i].s); }, 150);
      else { floor(); put(f[i].s); }
      return true;
    },

    tick(d, i, was) {
      if (i === was) return;
      if (d.st.at === 'a') { if (i === 2) d.pip(170, 0, 0.07, 90); }
      else if (d.st.at === 'b') d.pip([784, 880, 988, 880][i % 4], 0, 0.12);
      else if (i % 2 === 0) d.pip(150, 0, 0.06, 90);
    },

    help(d) {
      const { cur } = d, s = d.F().s.slice(0, d.F().base || 0);
      if (d.st.at === 'a') return s.concat(pen(leg(cur)));
      if (d.st.at === 'b') { const [x, y] = NOTES[cur]; return s.concat({ t: 'ink', c: '#1d1b4c', p: [x, y, 18] }, pen([[x + 11, y], [x + 11, y - 46], [x + 32, y - 34]], 6)); }
      // A bird on its head, more or less excitable.
      const p = s.length ? spot(s) : { x: 400, y: 300, h: 130 }, m = { hint: 4, helper: 26, busy: 95 }[d.mood.want[0]], up = cur % 2, x = p.x + (cur % 3 - 1) * m * 0.5, y = p.y - p.h * 0.72 - up * m;
      return s.concat(pen(Array.from({ length: 15 }, (_, i) => [x + 20 * Math.cos(i / 14 * 6.3), y + 15 * Math.sin(i / 14 * 6.3)]), 6, '#e2364f'), pen([[x + 20, y - 4], [x + 33, y], [x + 20, y + 5]], 5, '#ff8a2a'), pen([[x - 6, y], [x - 20, y + (up ? -26 : 8)]], 6, '#e2364f'));
    },

    link: (a, b) => arrow(spot(a), spot(b)),

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['Somebody’s late.', 'On the left it’s only standing there. Add one tapping foot and now it’s been waiting for twenty minutes.',
          'The body’s the main action. The foot’s the extra bit that tells us what it means. Animators call it secondary action.', 'Same body, new mood', () => d.enter('b')];
        return [['It’s waiting.', `Your ${who} is breathing in and out, and that’s all. Give it a second leg, with the toes up in the air.`],
          ['Toes on the way down.', 'The heel stays where it is. Only the front of the foot moves.'], ['Tap!', 'Foot flat on the floor.'], ['And up again.', 'Halfway back to where it started.']][cur].concat('', more);
      }
      if (st.at === 'b') {
        if (d.done) return ['Nothing to see here.', 'The body’s doing exactly the same thing on both sides. A foot makes it cross. A tune makes it look guilty.',
          'Keep the extra smaller than the main action, or we won’t know which one to watch.', 'Take it for a walk', () => d.enter('c')];
        return [['Now it’s whistling.', 'Same body, but both feet are still. Draw a musical note coming out of its mouth, on the red dot.'],
          ['Up it floats.', 'The same note, a bit higher.'], ['Drifting.', 'Higher again. Notes don’t travel in straight lines.'], ['Away it goes.', 'Nearly gone. Make it smaller, if you like.']][cur].concat('', more);
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits it. If you want another go: ' + lower(m.tip) : `For this one, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new walk' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your ${who} is ${d.mood.name}.`, cur ? 'Keep it going. Move the extra bit a little in every drawing.' : 'The walk’s already drawn. Add one small thing that tells us the rest: hands, eyes, something it’s carrying, something behind it.', d.twist, more];
    }
  });
})();
