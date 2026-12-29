/* Lesson six: anticipation. Before a big move one way, a small move the other way. */
(() => {
  const { BLUE, RED, spot, far, lower, say, line, duo, me, who, ring, beats } = Bits;
  const FLOOR = 480, TALL = 140;

  const KINDS = {
    still: ['The Statue', 'Nothing much happened. Move it further, so there’s something to get ready for.'],
    none: ['The Ambush', 'No warning at all, so it’s over before we know it. That’s perfect for a fright.'],
    small: ['The Little Hint', 'A small move first, just enough to tell us where to look.'],
    big: ['The Catapult', 'It pulls right back, and we can feel it’s about to go.'],
    huge: ['The Drama Queen', 'An enormous wind-up. The whole theatre knows what’s coming.']
  };
  const TRY = {
    none: 'leave out the wind-up, and go straight from still to moving', small: 'move it back just a little before it goes',
    big: 'crouch or lean well back before it goes', huge: 'squash right down or lean miles back before it goes'
  };

  // Find the biggest move, then see how far it went the other way beforehand.
  function windup(frames) {
    const p = frames.map(f => spot(f.s)), o = p[0];
    const jump = p.map((q, i) => i ? far(p[i - 1], q) + (Math.abs(q.h - p[i - 1].h) + Math.abs(q.w - p[i - 1].w)) / 2 : 0);
    const big = Math.max(...jump), k = jump.indexOf(big);
    if (big < 45) return null;
    let dx = p[k].x - o.x, dy = p[k].y - o.y; const len = Math.hypot(dx, dy);
    if (len < 15) { dx = 0; dy = p[k].h > o.h ? -1 : 1; } else { dx /= len; dy /= len; }
    return Math.max(0, ...p.slice(1, k).map(q => {
      const back = -((q.x - o.x) * dx + (q.y - o.y) * dy) / o.h;
      const coil = dy > 0.6 ? q.h / o.h - 1 : (1 - q.h / o.h) * 1.3;
      return Math.max(back, coil);
    }));
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const w = windup(f), k = w === null ? 'still' : w < 0.07 ? 'none' : w < 0.28 ? 'small' : w < 0.6 ? 'big' : 'huge';
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  const stand = (x, y = FLOOR, h = TALL) => Ink.place(me, x, y, h);
  const wide = () => spot(stand(400)).w;
  const LEAP = [[170, FLOOR, 1, 1], [400, 330, 0.8, 1.25], [630, FLOOR, 1, 1]];
  const CROUCH = [140, FLOOR, 1.35, 0.6];
  const BEATS = [5, 5, 2, 2, 9];
  const WORDS = [['Just before.', 'Where it starts, with nothing going on yet.'], ['The wind-up.', 'Back, or down, or away from where it’s going. This is the drawing the lesson’s about.'],
    ['Go!', 'The big move. It’s only up for a moment, so stretch it.'], ['Still going.', 'Further along, or already landing.'], ['There.', 'Where it ends up. Give us a moment to enjoy it.']];

  Desk({
    number: 6, parts: ['Leap', 'Wind-up', 'Action'], card: 'action', max: 8,
    holds: 3, redraw: { a: 0, b: 1, c: 1 }, given: 0,
    read,
    reel: (d, f) => beats(f),

    first(take) { const t = take(3, 12); [7, 2, 10].forEach((h, i) => t.frames[i].hold = h); return t; },
    second(d) {
      const a = d.st.a.frames, t = d.take(4, 12);
      t.frames = [d.copy(a[0].s, { hold: 5 }), d.copy([], { hold: 6 }), d.copy(a[1].s, { hold: 2 }), d.copy(a[2].s, { hold: 10 })];
      return t;
    },
    stale: b => Ink.blank(b.frames[1].s),
    third(d) { const t = d.take(5, 12); BEATS.forEach((h, i) => t.frames[i].hold = h); return t; },

    below(d) {
      const { cur } = d, f = d.T().frames;
      if (!cur && Ink.blank(f[0].s)) return [stand(d.st.at === 'c' ? 230 : LEAP[0][0])];
      return d.st.at === 'b' && cur === 1 ? [f[2].s, f[0].s] : [cur && f[cur - 1].s];
    },

    guide(g, d) {
      const { cur } = d, at = d.st.at, blank = d.empty(d.F());
      line(g, [[40, FLOOR], [760, FLOOR]], BLUE, [], 4);
      if (!blank || at === 'c') return;
      const [x, y, w, h] = at === 'a' ? LEAP[cur] : cur === 1 ? CROUCH : [0, 0, 0, 0];
      if (!w) return;
      const p = at === 'b' ? spot(d.T().frames[0].s) : { w: wide(), h: TALL };
      ring(g, at === 'b' ? p.x - 35 : x, y, p.w * w, p.h * h);
      say(g, at === 'b' ? 'down and back' : ['start here', 'in the air', 'land here'][cur], at === 'b' ? Math.max(110, p.x - 35) : x, y + 42);
    },

    stage(g, d, i, scale, beat) {
      const f = d.drawn(d.T()), put = k => g.drawImage(Ink.bitmap(f[k].s, scale), 0, 0, Ink.W, Ink.H), floor = () => line(g, [[40, FLOOR], [760, FLOOR]], BLUE, [], 4);
      if (d.st.at === 'b' && d.done && f.length === 4) {
        // The left side spends the wind-up's time standing still.
        duo(g, ['without', 'with a wind-up'], () => { floor(); put(i === 1 ? 0 : i); }, () => { floor(); put(i); }, 150);
      } else { floor(); put(i); }
      return true;
    },

    tick(d, i, was) { if (i !== was) d.pip([260, 190, 620, 520, 330][i % 5], 0, i === 2 ? 0.16 : 0.07, i === 2 ? 900 : undefined); },

    help(d) {
      const { cur } = d, at = d.st.at, f = d.T().frames, src = f.find(x => !Ink.blank(x.s)), s = src ? src.s : stand(230);
      const go = ([x, y, w, h], from = s) => Ink.retrace(Ink.place(from, x, y), w, h, 0.4);
      if (at === 'a') return go(LEAP[cur], cur ? s : stand(170));
      if (at === 'b') { const p = spot(f[0].s); return go([p.x - 35, p.base, CROUCH[2], CROUCH[3]], f[0].s); }
      const w = { none: 0, small: 0.15, big: 0.45, huge: 0.9 }[d.mood.want[0]];
      return go([[230, FLOOR, 1, 1], [230 - 60 * w, FLOOR, 1 + w * 0.5, 1 - w * 0.6], [430, 340, 0.85, 1.25], [560, 420, 0.95, 1.1], [600, FLOOR, 1, 1]][cur] || [600, FLOOR, 1, 1]);
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, next = d.nextBlank(), more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) return ['Wait, what happened?', 'It’s sitting there, then it’s over there. The leap is fine, but it’s gone before we’re ready to watch it.',
          'It needs one more drawing. Can you guess where?', 'Add a wind-up', () => d.enter('b')];
        return [['Sitting still.', `Your ${who}, minding its own business on the left.`, '', more],
          ['And it’s off!', 'One drawing in mid-air, stretched towards where it’s going.', '', more],
          ['Landed.', 'Over on the right, looking pleased with itself.', '', more]][cur];
      }
      if (st.at === 'b') {
        if (d.done) {
          const w = windup(d.drawn(d.T()));
          return ['Now we’re watching.', 'It’s the same leap at the same speed, plus one drawing going the wrong way first. That’s what makes us look, and it makes the leap feel stronger.',
            w !== null && w < 0.12 ? 'Yours is quite a small one. Try squashing it right down, and hold it for longer.' : 'Animators call this anticipation. You do it too: try jumping without bending your knees.',
            'Try some action', () => d.enter('c')];
        }
        if (cur === 1) return ['Down and back.', 'To go up and right, it goes down and left first. Squash it into the red shape, like a spring.', '', more];
        return ['From your leap.', 'I’ve copied this one over. The only new drawing is number 2.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits the action. If you want another go: ' + lower(m.tip) : r.kind === 'still' ? '' : `For this one, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new action' : 'Keep it', t.kept ? d.another : d.keep];
      }
      const w = t.frames.length === 5 ? WORDS[cur] : ['', 'Still, wind-up, go. Any number of drawings will do.'];
      return [`Your ${who} is ${d.mood.name}.`, (cur ? w[0] + ' ' : '') + w[1], d.twist, more];
    }
  });
})();
