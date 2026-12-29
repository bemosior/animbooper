/* Lesson three: timing. The drawings stay the same; how long each one stays up changes what they mean. */
(() => {
  const { BLUE, RED, spot, mean, lower, say, line, duo, mine } = Bits;
  const START = 4, FPS = 12; // twelve beats a second: one beat is a drawing "on twos" in film
  const hold = f => f.hold || START;

  const KINDS = {
    flicker: ['The Hummingbird', 'Every drawing is gone in a blink, so it buzzes.'],
    even: ['The Metronome', 'Every drawing gets about the same time, so nothing feels more important than anything else.'],
    slow: ['The Sloth', 'Everything gets plenty of time. Nobody is in a hurry here.'],
    wait: ['The Jump Scare', 'A long wait, then it all happens at once.'],
    end: ['The Long Stare', 'It gets there fast, then stays and stays.'],
    freeze: ['The Rabbit in Headlights', 'It stops dead in the middle, and we hold our breath with it.'],
    quickening: ['The Runaway Train', 'Each drawing is shorter than the one before, so it speeds up.'],
    slowing: ['The Wind-Up Toy', 'Each drawing is longer than the one before, so it runs down.'],
    mixed: ['The Jazz Drummer', 'Long and short are all mixed up, so we can’t guess what’s next.']
  };
  const TRY = {
    flicker: 'give every drawing just one or two beats', even: 'give every drawing the same number of beats', slow: 'give every drawing eight beats or more',
    wait: 'make the first drawing last much longer than the rest', end: 'rush to the last drawing, then hold it',
    freeze: 'hold one drawing in the middle far longer than the others', quickening: 'make each drawing shorter than the one before', slowing: 'make each drawing longer than the one before'
  };

  function kind(frames) {
    const h = frames.map(hold), n = h.length, max = Math.max(...h), min = Math.min(...h), at = h.indexOf(max);
    if (max <= 2) return 'flicker';
    if (max / min < 1.6) return min >= 8 ? 'slow' : 'even';
    const steps = h.slice(1).map((v, i) => v - h[i]);
    if (n > 2 && steps.every(v => v < 0)) return 'quickening';
    if (n > 2 && steps.every(v => v > 0)) return 'slowing';
    const rest = h.filter((_, i) => i !== at);
    if (max >= 8 && mean(rest) <= max / 2) return at === 0 ? 'wait' : at === n - 1 ? 'end' : 'freeze';
    return min >= 8 ? 'slow' : 'mixed';
  }
  const secs = frames => (frames.reduce((a, f) => a + hold(f), 0) / FPS).toFixed(1).replace('.0', '');
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const k = kind(f);
    return { kind: k, name: KINDS[k][0], line: `${KINDS[k][1]} It takes ${secs(f)} seconds.` };
  }

  const blob = mine();
  const each = f => f.flatMap((x, i) => Array(hold(x)).fill(i));

  // For the helping hand: anything small and inked near the top is probably an eye.
  function eyes(s, open) {
    const m = Ink.info(s).box;
    return s.map(k => {
      const x = k.p.filter((_, i) => i % 3 === 0), y = k.p.filter((_, i) => i % 3 === 1);
      const cx = (Math.min(...x) + Math.max(...x)) / 2, cy = (Math.min(...y) + Math.max(...y)) / 2;
      const small = Math.max(...x) - Math.min(...x) < 40 && Math.max(...y) - Math.min(...y) < 40;
      if (k.t !== 'ink' || !small || cy > m.y + m.h * 0.6) return k;
      return open ? { ...k, p: [cx, cy, 34] } : { ...k, p: [cx - 20, cy, 8, cx - 8, cy + 6, 8, cx + 8, cy + 6, 8, cx + 20, cy, 8].map(Math.round) };
    });
  }

  // The timeline: one block per drawing, as wide as its hold.
  function timeline(g, frames, beat, y, x0 = 60, x1 = 740) {
    const all = frames.reduce((a, f) => a + hold(f), 0), k = (x1 - x0) / all;
    let x = x0; const now = beat % all;
    let passed = 0;
    frames.forEach((f, i) => {
      const w = hold(f) * k, on = now >= passed && now < passed + hold(f);
      g.fillStyle = on ? RED : BLUE; g.globalAlpha = on ? 1 : 0.35;
      g.fillRect(x + 2, y, w - 4, 26); g.globalAlpha = 1;
      if (w > 22) say(g, i + 1, x + w / 2, y + 50, on ? RED : BLUE);
      x += w; passed += hold(f);
    });
  }

  Desk({
    number: 3, parts: ['Blink', 'Boo', 'Scene'], card: 'scene', max: 8,
    holds: START, redraw: { a: 0, b: 1, c: 1 }, given: 1,
    read,
    reel: (d, frames) => each(frames),

    first: take => take(2, FPS),
    second(d) { const t = d.take(3, FPS); t.frames[0] = d.copy(d.st.a.frames[0].s); return t; },
    stale: b => b.frames.slice(1).every(f => Ink.blank(f.s)),
    third(d) { const t = d.take(4, FPS); t.frames[0] = d.copy(d.st.a.frames[0].s); return t; },

    below: d => [d.cur ? d.T().frames[d.cur - 1].s : d.st.at === 'a' ? blob : d.st.a.frames[0].s],

    guide(g, d) {
      if (d.st.at !== 'b' || !d.cur) return;
      const p = spot(d.T().frames[0].s); if (!p) return;
      const up = d.cur === 2, y = Math.max(34, p.base - p.h * (up ? 1.25 : 0.65)), w = p.w * (up ? 0.45 : 0.6);
      line(g, [[p.x - w, y], [p.x + w, y]], RED, [2, 14], 4);
      say(g, up ? 'jump up to here' : 'scrunch down to here', p.x, y - 12);
    },

    stage(g, d, i, scale, beat) {
      const t = d.T(), f = d.drawn(t), put = k => g.drawImage(Ink.bitmap(f[k].s, scale), 0, 0, Ink.W, Ink.H);
      if (d.st.at === 'b' && d.done) {
        duo(g, ['same time each', 'your timing'], () => put(Math.floor(beat / START) % f.length), () => put(i));
        timeline(g, f.map(() => ({ hold: START })), beat, 480, 40, 360);
        timeline(g, f, beat, 480, 440, 760);
      } else { put(i); timeline(g, f, beat, 530); }
      return true;
    },

    // One tick per new drawing, so you can hear the rhythm.
    tick(d, i, was) { if (i !== was) d.pip(300 + 110 * i, 0, 0.07); },

    help(d) {
      const { cur } = d, first = d.st.a.frames[0].s;
      if (d.st.at === 'a') return cur ? Ink.retrace(eyes(first, false)) : blob ? Ink.retrace(blob) : Ink.starter();
      if (d.st.at === 'b') {
        const p = spot(first), room = (p.base - 34) / p.h;
        return cur === 1 ? Ink.retrace(eyes(first, false), 1.18, 0.65) : cur === 2 ? Ink.retrace(eyes(first, true), 0.88, Math.min(1.25, room)) : Ink.retrace(first);
      }
      const r = () => 0.85 + Math.random() * 0.3;
      return cur ? Ink.retrace(cur % 3 === 0 ? eyes(first, true) : cur % 2 ? eyes(first, false) : first, r(), r()) : Ink.retrace(first);
    },

    extras: (d, button) => d.st.at === 'a' ? [button('Start this lesson again', d.reset, 'This clears the lesson. Sure?')] : [],

    script(d) {
      const { st, cur } = d, f = d.T().frames, h = f.map(hold), next = d.nextBlank();
      const more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done) {
          const go = ['Now make it jump', () => d.enter('b')];
          if (h[0] >= 8 && h[1] <= 3) return ['That’s a blink.', 'You didn’t redraw a thing. A long look and a quick shut is a blink, and it was hiding in your two drawings all along.',
            'What happens if the eyes stay shut for ages instead?', ...go];
          if (h[1] >= 8) return [h[0] >= 8 ? 'So sleepy.' : 'It nodded off.', 'Same two drawings, completely different story. Long holds on shut eyes make it tired.',
            'For a blink, hold drawing 1 for 8 beats or more, and drawing 2 for 3 or fewer.', ...go];
          return ['It flickers.', 'Both drawings get the same time, so it looks more like a faulty light bulb than a blink. Leave the drawings alone and change the time.',
            'Press + under drawing 1, again and again, until it feels right.', ...go];
        }
        if (cur === 0) return ['Draw a face, awake.', blob ? 'Your blob is shining through. Trace it, with its eyes wide open. You only need two drawings for this one.'
          : 'A big blob with its eyes wide open. You only need two drawings for this one.', '', next < 0 ? 'Play it' : 'Now shut its eyes'];
        return ['Shut its eyes.', 'Trace everything else, but turn each eye into a little curved line.', '', more];
      }
      if (st.at === 'b') {
        if (d.done) {
          const go = ['Give it a scene', () => d.enter('c')];
          if (h[0] >= 10 && h[1] <= 3 && h[2] >= 5) return ['Boo!', 'The long wait makes us lean in. The scrunch is over before we notice it, and then the surprise hangs there so we can enjoy it.',
            'The drawings on both sides are the same. Animators call the difference timing.', ...go];
          return ['Now for the timing.', 'On the left, every drawing gets the same time. On the right is yours. Use + and − to make it jump out at us.',
            h[0] < 10 ? 'Start by making drawing 1 wait. Ten beats, at least.' : h[1] > 3 ? 'Good wait. Now make the scrunch quick: 3 beats or fewer.' : 'Nearly. Let the big surprise hang for 5 beats or more.', ...go];
        }
        if (cur === 1) return ['Scrunch it up.', 'It’s about to jump. Squash it down to the red line with its eyes squeezed shut.', '', more];
        if (cur === 2) return ['And… surprise!', 'Stretch it up tall, with enormous eyes. Go too far. It’s only up for a moment.', '', next < 0 ? 'Play it' : more];
        return ['Nothing to see here.', 'This is a copy of your calm face. It has no idea what’s coming.', '', more];
      }
      const t = d.T();
      if (d.done) {
        const r = read(d, t), m = d.mood, fits = m.want.includes(r.kind);
        return [r.name, r.line, fits ? 'That suits the scene. If you want another go: ' + lower(m.tip) : `Use + and − while it plays. For this scene, you could ${TRY[m.want[0]]}.`,
          t.kept ? 'Deal me a new scene' : 'Keep it', t.kept ? d.another : d.keep];
      }
      return [`Your blob is ${d.mood.name}.`, 'Draw the few moments that matter, then set how long each one lasts. A pause can be the funniest part.', d.twist, more];
    }
  });
})();
