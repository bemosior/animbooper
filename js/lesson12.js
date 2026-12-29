/* Lesson twelve, the capstone: a ten-second film. Four storyboard drawings hold the whole story,
   then each one opens out into a moment with a wind-up, a big move and a settle. */
(() => {
  const { BLUE, RED, spot, say, me, who, beats } = Bits;
  const FPS = 12, LENGTH = 120; // ten seconds

  const BOARD = [
    ['Once upon a time.', 'Where are we, and what does it want? A far-away shot works well for this.'],
    ['And then…', 'It tries something. Give it a clear pose, with a shadow you could read.'],
    ['Oh no!', 'It goes wrong, or much too right. Come in close, and go too far.'],
    ['The end.', 'How does it finish? A small surprise is plenty.']
  ];
  const SCENE = ['The beginning', 'It tries', 'Oh no', 'The end'];
  const NOTES = {
    key: ['', 'I’ve copied this from your storyboard. Everything in this moment starts from here.'],
    wind: ['Get ready.', 'A small move the wrong way first, so we know something’s coming. That’s anticipation, from lesson six.'],
    go: ['Go!', 'The big move. It’s only up for a moment, so stretch it and follow a curve.'],
    after: ['And settle.', 'The body stops. What’s still moving? A tail, an arm, a hat.']
  };
  const HOLDS = { key: 12, wind: 5, go: 2, after: 11 };

  const secs = f => (beats(f).length / FPS).toFixed(1).replace('.0', '');
  const film = d => d.st.film || 'The one where it’s ' + d.mood.name;

  const hint = d => 'If you’re stuck for an ending: ' + Bits.lower(d.mood.tip);

  // Ten seconds along the bottom of the page, one block for each drawing.
  function clock(g, d, frames, at) {
    const k = 720 / Math.max(LENGTH, beats(frames).length), y = 580; let x = 40;
    g.fillStyle = BLUE; g.globalAlpha = 0.15; g.fillRect(40, y, 720, 8); g.globalAlpha = 1;
    frames.forEach((f, i) => {
      const w = (f.hold || 4) * k;
      g.fillStyle = i === at ? RED : BLUE; g.globalAlpha = i === at ? 1 : d.empty(f) ? 0.25 : 0.75;
      g.fillRect(x + 1, y, Math.max(1, w - 2), 8); g.globalAlpha = 1; x += w;
    });
  }

  Desk({
    number: 12, parts: ['Storyboard', 'Film', 'Premiere'], card: 'story', max: 48, scale: 1, longest: 48,
    free: 'b', deals: 'a', graft: true, holds: 6, redraw: { a: 0, b: 0 }, given: 4,
    read: (d, t) => d.drawn(t).length < 2 ? null : { name: d.st.at === 'a' ? 'Storyboard: ' + film(d) : film(d), line: '' },
    reel: (d, f) => beats(f),

    first(take) { const t = take(4, FPS); t.frames.forEach(f => f.hold = 30); return t; },
    second(d) {
      const t = d.take(0, FPS);
      t.frames = d.st.a.frames.flatMap((f, i) => ['key', 'wind', 'go', 'after'].map(n => d.copy(n === 'key' ? f.s : [], { hold: HOLDS[n], note: n + i })));
      return t;
    },
    // Until something's been drawn between the storyboard pictures, the film follows the storyboard.
    stale: b => b.frames.length === 16 && b.frames.every((f, i) => f.note === ['key', 'wind', 'go', 'after'][i % 4] + (i >> 2) && (i % 4 === 0 || Ink.blank(f.s))),
    afresh(d) { d.st.a = this.first(d.take); d.st.b = null; d.st.film = ''; d.st.at = 'a'; d.st.woke = false; },

    // Before you: the last drawing. Behind that, faintly, the next one that's done.
    below(d) {
      const f = d.T().frames, { cur } = d, find = (i, by) => { while (f[i] && d.empty(f[i])) i += by; return f[i] && f[i].s; };
      return d.st.at === 'a' ? [] : [find(cur + 1, 1), find(cur - 1, -1)];
    },

    guide(g, d) {
      const { cur } = d;
      clock(g, d, d.T().frames, cur);
      if (d.st.at === 'a' && d.empty(d.F())) say(g, `Picture ${cur + 1} of 4`, 400, 44, BLUE);
    },
    stage(g, d, i, scale) {
      const f = d.drawn(d.T());
      g.drawImage(Ink.bitmap(f[i].s, scale), 0, 0, Ink.W, Ink.H); clock(g, d, f, i);
      return true;
    },
    tick(d, i, was) { if (i !== was) { const p = spot(d.drawn(d.T())[i].s); d.pip(220 * 2 ** ((560 - p.y) / 260), 0, 0.08); } },

    help(d) {
      const { cur } = d, f = d.T().frames;
      if (d.st.at === 'a') return Ink.retrace(Ink.place(me, ...[[190, 480, 110], [400, 480, 230], [400, 590, 520], [600, 480, 150]][cur]), ...[[1, 1], [0.85, 1.2], [1, 1], [1.2, 0.8]][cur], 0.5);
      let i = cur; while (i > 0 && d.empty(f[i])) i--;
      const from = d.empty(f[i]) ? Ink.place(me, 400, 480, 200) : f[i].s, p = spot(from), n = (f[cur].note || '').replace(/\d/, '');
      if (n === 'wind') return Ink.retrace(from, 1.15, 0.78, 0.4);
      if (n === 'go') return Ink.retrace(Ink.place(from, p.x + 50, p.base - 60), 0.85, Math.min(1.4, (p.base - 80) / p.h), 0.4);
      return Ink.retrace(from, 1.04, 0.96, 0.6);
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this film again', d.reset, 'This clears the film. Sure?')] : [],

    premiere(d) {
      if (d.playing) d.stop();
      d.st.at = 'b'; d.save(); d.stop(0);
      const t = d.st.b;
      Premiere(d, {
        title: film(d),
        rename(name) { d.st.film = name; t.kept = false; d.save(); },
        keep: d.keep, kept: () => t.kept,
        another: d.another
      });
    },

    script(d) {
      const { st, cur } = d, f = d.T().frames, next = d.nextBlank(), done = d.drawn(d.T());
      if (st.at === 'a') {
        if (d.done) return ['That’s a story.', 'Four drawings, ten seconds, beginning to end. Watch it a few times. Could somebody else tell what’s going on?',
          'If a picture isn’t clear, redraw it now, while it’s only one drawing. This is why animators make storyboards.', 'Open it up into a film', () => d.enter('b')];
        const [name, text] = BOARD[cur];
        return cur === 0 && Ink.blank(f[0].s)
          ? [`Your ${who} is ${d.mood.name}.`, 'You’re making a ten-second film. Start with four quick pictures: the beginning, a try, a problem and an ending. This is the beginning.', d.twist || hint(d), next < 0 ? 'Play it' : 'Next picture']
          : [name, text, d.twist || (cur === 3 ? hint(d) : ''), next < 0 ? 'Play it' : 'Next picture'];
      }
      const left = f.length - done.length, time = `${secs(done)} seconds drawn so far.`;
      if (d.playing) {
        const long = secs(done);
        return [left ? 'It’s coming along.' : 'It’s a film!', left ? `${time} The pages you haven’t drawn yet are skipped.` : `${long} seconds, ${done.length} drawings.` + (long < 9 ? ' Hold the good bits for longer and you’ll reach ten.' : long > 12 ? ' A bit over ten, but who’s counting?' : ''),
          left ? 'Stop it whenever you’re ready to draw some more.' : 'Use + and − to get the rhythm right. Add pages wherever a move feels too sudden. When you’re happy, dim the lights.', 'Go to the premiere', () => d.enter('c')];
      }
      const [, n, scene] = (f[cur].note || '').match(/^(\D+)(\d)$/) || [], [name, text] = NOTES[n] || ['Your page.', 'Whatever this moment needs.'];
      const more = left ? `${time} ${left} ${left === 1 ? 'page' : 'pages'} to go. You can remove any you don’t need, or use something from your sketchbook.` : `${time} Every page is drawn.`;
      return [n === 'key' ? SCENE[scene] + '.' : name, text, more, next < 0 ? 'Play it' : 'Next drawing'];
    }
  });
})();
