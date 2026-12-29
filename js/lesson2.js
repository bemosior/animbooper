/* Lesson two: spacing. Same number of drawings, same time; where you put them decides how it moves. */
(() => {
  const N = 7, X0 = 100, X1 = 700, GROUND = 390, TALL = 110;
  const EVEN = Array.from({ length: N }, (_, i) => i / (N - 1));
  const BRAKE = EVEN.map(t => 1 - (1 - t) ** 2);
  const at = t => X0 + (X1 - X0) * t;
  const BLUE = '#2f86ab', RED = '#d3243f';

  const KINDS = {
    still: ['The Houseplant', 'It hardly went anywhere. Spread the drawings out across the page.'],
    back: ['The One Who Forgot Its Keys', 'It turns around on the way. Each change of direction is a change of mind.'],
    even: ['The Conveyor Belt', 'Your gaps are all about the same, so it never speeds up or slows down.'],
    out: ['The Reluctant Commuter', 'Small gaps first, then bigger ones, so it’s slow to leave and quick to go.'],
    in: ['The Careful Parker', 'Big gaps first, then smaller ones, so it rushes in and settles gently.'],
    both: ['The Polite Tram', 'Small gaps at both ends and big ones between, so it eases away and eases in.'],
    pause: ['The Second-Guesser', 'Your gaps shrink in the middle, so it hesitates and then carries on.'],
    jumpy: ['The Wonky Trolley', 'Big and small gaps are mixed together, so it lurches along.']
  };
  const TRY = {
    even: 'keep every gap the same size', out: 'bunch the drawings up at the start', in: 'bunch the drawings up at the end',
    both: 'bunch them at both ends and stretch the middle', pause: 'put two drawings almost on top of each other halfway',
    back: 'make a few drawings go back the way they came', jumpy: 'mix big gaps with tiny ones'
  };

  const spot = s => { const m = Ink.info(s); return m && { x: m.box.x + m.box.w / 2, y: m.box.y + m.box.h / 2, base: m.box.y + m.box.h }; };
  const far = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;

  function kind(frames) {
    const p = frames.map(f => spot(f.s)), gaps = p.slice(1).map((q, i) => far(p[i], q)), total = gaps.reduce((a, b) => a + b, 0);
    if (total < 90) return 'still';
    const dx = p.slice(1).map((q, i) => q.x - p[i].x), way = Math.sign(dx.reduce((a, b) => a + b, 0)) || 1;
    if (dx.some(v => v * way < -25)) return 'back';
    const g = gaps.map(v => v / mean(gaps)), n = g.length;
    if (n < 3 || Math.sqrt(mean(g.map(v => (v - 1) ** 2))) < 0.27) return 'even';
    // Compare the start, middle and end of the journey.
    const k = Math.max(1, Math.floor(n / 3)), a = mean(g.slice(0, k)), m = mean(g.slice(k, n - k)), e = mean(g.slice(n - k));
    if (Math.min(...g.slice(1, -1)) < 0.4 && m < 0.7 * Math.min(a, e)) return 'pause';
    // Real easing changes one way, or up then down. Flip-flopping reads as lurching.
    const turns = g.slice(1).map((v, i) => v - g[i]).filter(v => Math.abs(v) > 0.3).map(Math.sign);
    if (turns.filter((v, i) => i && v !== turns[i - 1]).length > 1) return 'jumpy';
    const slowA = a < 0.8, slowE = e < 0.8;
    return slowA && slowE ? 'both' : slowA ? 'out' : slowE ? 'in' : 'jumpy';
  }
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const k = kind(f);
    return { kind: k, name: KINDS[k][0], line: KINDS[k][1] };
  }

  // Your blob from lesson one, if it's in this browser: small, and ready to trace.
  let blob = null;
  try {
    const s = JSON.parse(localStorage.getItem('flipbook-school-1')).a.frames[0].s;
    if (!Ink.blank(s)) blob = s;
  } catch (e) { /* no blob yet, so a plain ball will do */ }
  const who = blob ? 'blob' : 'ball';

  const plan = d => d.st.at === 'a' ? EVEN : d.st.at === 'b' ? BRAKE : null;

  function ruler(g, y, xs, hot, colour = BLUE) {
    g.strokeStyle = colour; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X0 - 50, y); g.lineTo(X1 + 50, y); g.stroke();
    xs.forEach((x, i) => {
      if (x === null) return;
      const on = i === hot;
      g.strokeStyle = on ? RED : colour; g.lineWidth = on ? 7 : 3;
      g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x, y + (on ? 34 : 24)); g.stroke();
    });
  }
  const say = (g, text, x, y, colour = RED, align = 'center') => {
    g.fillStyle = colour; g.textAlign = align;
    g.font = '700 22px ' + getComputedStyle(document.body).fontFamily;
    g.fillText(text, x, y);
  };
  const xs = frames => frames.map(f => { const p = spot(f.s); return p && p.x; });

  Desk({
    number: 2, parts: ['Glide', 'Brake', 'Journey'], card: 'journey', max: 12,
    loops: false, redraw: { a: 1, b: 1, c: 1 }, given: 2,
    read,

    first: take => take(N, 8),
    second(d) {
      const t = d.take(N, d.st.a.fps), a = d.st.a.frames;
      t.frames[0] = d.copy(a[0].s); t.frames[N - 1] = d.copy(a[N - 1].s);
      return t;
    },
    stale: b => b.frames.slice(1, -1).every(f => Ink.blank(f.s)),
    third(d) { return this.second(d); },
    // Start, end, then everything between: animators call it pose to pose.
    order: (take, n) => [0, n - 1, ...Array.from({ length: n - 2 }, (_, i) => i + 1)],

    below(d) {
      const { cur } = d, f = d.T().frames;
      if (d.st.at === 'a' && cur === 0) return [blob && Ink.place(blob, X0, GROUND, TALL)];
      // The nearest drawing you can trace from comes last, so it shows strongest.
      const near = cur ? cur - 1 : 1, rest = f.map((_, i) => i).filter(i => i !== cur && i !== near);
      return [...rest, near].map(i => f[i] && f[i].s);
    },

    guide(g, d) {
      const p = plan(d), n = d.T().frames.length;
      if (p) {
        ruler(g, GROUND, p.map(at), d.cur);
        if (Ink.blank(d.F().s)) say(g, d.cur === 0 ? 'start here' : d.cur === n - 1 ? 'finish here' : 'draw it here', Math.max(90, Math.min(710, at(p[d.cur]))), GROUND + 64);
      } else {
        ruler(g, GROUND, xs(d.T().frames), d.cur);
        say(g, 'these marks follow your drawings', 400, GROUND + 64, BLUE);
      }
    },

    // While playing: the marks light up in turn. After braking, both versions race.
    stage(g, d, i, scale) {
      const t = d.T(), frames = d.drawn(t), even = d.st.a.frames;
      const row = (list, k, dy) => {
        g.save(); g.translate(0, dy);
        ruler(g, GROUND, xs(list), k);
        g.drawImage(Ink.bitmap(list[k].s, scale), 0, 0, Ink.W, Ink.H);
        g.restore();
      };
      if (d.st.at === 'b' && d.done && even.every(f => !Ink.blank(f.s))) {
        row(even, i, -175); row(frames, i, 110);
        say(g, 'even gaps', X0 - 50, 40, BLUE, 'left'); say(g, 'your new gaps', X0 - 50, 325, BLUE, 'left');
      } else row(frames, i, 0);
      return true;
    },

    // Hear the spacing: a bigger gap makes a higher note.
    tick(d, i, was) {
      if (i <= was) return;
      const f = d.drawn(d.T()), gap = far(spot(f[was].s), spot(f[i].s));
      d.pip(220 * 2 ** Math.min(2.5, gap / 80), 0, 0.07);
    },

    help(d) {
      const { cur } = d, f = d.T().frames, n = f.length, p = plan(d);
      const src = !Ink.blank(f[0].s) ? f[0].s : blob ? Ink.place(blob, X0, GROUND, TALL) : Ink.place(Ink.starter(), X0, GROUND, TALL);
      if (p) return Ink.retrace(Ink.place(src, at(p[cur]), GROUND), 1, 1, 0.35);
      const t = cur / (n - 1), bumps = [0, 0.03, -0.03];
      const shape = {
        even: t, out: t ** 2.2, in: 1 - (1 - t) ** 2.2, both: t * t * (3 - 2 * t), pause: 0.5 + 4 * (t - 0.5) ** 3,
        back: t < 0.6 ? t * 1.4 : 0.84 - (t - 0.6) * 1.6, jumpy: t + (cur % 2 ? 0.07 : -0.07)
      }[d.mood.want[0]];
      return Ink.retrace(Ink.place(src, at(Math.max(0, Math.min(1, shape + bumps[cur % 3] * 0.3))), GROUND), 1, 1, 0.35);
    },

    // The bar between two drawings is as long as the gap between them.
    link(a, b) {
      const p = spot(a), q = spot(b); if (!p || !q) return [null];
      const v = far(p, q), w = Math.max(1, Math.min(34, v / 5));
      return [`M${19 - w / 2} 22 H${19 + w / 2}`, v < 12 ? 'Hardly any gap' : v < 60 ? 'Small gap' : v < 125 ? 'Medium gap' : 'Big gap'];
    },

    extras(d, button) {
      return d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [];
    },

    script(d) {
      const { st, cur } = d, last = d.T().frames.length - 1, next = d.nextBlank();
      const more = next < 0 ? 'Play it' : 'Next drawing', ends = cur === 0 || cur === last;
      if (st.at === 'a') {
        if (d.done) {
          const even = kind(d.T().frames) === 'even';
          return [even ? 'It glides. Like a robot.' : 'It moves!', even
            ? 'Every gap is the same size, so it never speeds up or slows down. Hardly anything alive moves like that.'
            : 'Your gaps came out a bit uneven, so it speeds up and slows down along the way. That’s a clue.',
          'Listen, too: a bigger gap makes a higher note.', 'Make it brake', () => d.enter('b')];
        }
        if (cur === 0) return [blob ? 'Your blob’s going places.' : 'Draw a ball.', blob
          ? 'It’s shining through in blue, but smaller. Trace it, or draw a plain ball. You’ll draw it seven times, so keep it quick.'
          : 'Put it on the first mark, about as tall as your thumb. You’ll draw it seven times, so keep it quick.', '', 'Now the finish'];
        if (cur === last) return ['Jump to the end.', `Draw your ${who} where it stops. Animators often draw the start and the end first, then fill in the middle.`, '', next < 0 ? 'Play it' : 'Fill in the middle'];
        return ['Fill in the middle.', `Draw it on each red mark. The marks are evenly spread, so every gap is the same.`, '', more];
      }
      if (st.at === 'b') {
        if (d.done) {
          const good = kind(d.T().frames) === 'in';
          return ['Same time. Different feel.', `Both set off together and arrive together, with seven drawings each. You only changed the gaps.`,
            good ? 'Big gaps are fast and small gaps are slow. Animators call this spacing, and settling into a stop like this is slowing in.'
              : 'For a stronger brake, redraw the last few so they nearly overlap. Big gaps are fast and small gaps are slow.',
            'Send it on a journey', () => d.enter('c')];
        }
        if (ends) return [cur ? 'The finish.' : 'The start.', 'This is copied from last time. The start and end stay the same, and only the middle changes.', '', more];
        return ['Now hit the brakes.', 'The start and finish haven’t moved, but the marks bunch up near the end. It’s fine if your drawings overlap.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        const tip = m.tip.charAt(0).toLowerCase() + m.tip.slice(1);
        return [r.name, r.line, fits ? 'That suits the journey. If you want another go: ' + tip : r.kind === 'still' ? '' : `For this journey, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new journey' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your ${who} is ${d.mood.name}.`, 'No marks to follow this time. You decide where each one goes. Close together is slow, and far apart is fast.', d.twist, more];
    }
  });
})();
