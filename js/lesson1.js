/* Lesson one: the difference between one drawing and the next IS the motion. */
(() => {
  const LEVELS = ['Barely There', 'Simmering', 'Wobbly', 'Rattled', 'Unhinged'];
  const HOW = ['hardly any difference', 'small differences', 'medium differences', 'big differences', 'enormous differences'];
  const rank = v => [2, 7, 14, 26].filter(x => v >= x).length;

  // From the measured differences: how energetic is this loop, and what is doing the moving?
  function read(d, t) {
    const f = d.drawn(t); if (f.length < 2) return null;
    const boxes = f.map(x => Ink.info(x.s).box);
    const gaps = f.map((x, i) => Ink.gap(x.s, f[(i + 1) % f.length].s));
    const mean = gaps.reduce((a, b) => a + b) / gaps.length;
    const range = fn => { const v = boxes.map(fn); return Math.max(...v) - Math.min(...v); };
    const moves = [
      ['Soufflé', 'what changes most is its height', range(b => b.h)],
      ['Accordion', 'what changes most is its width', range(b => b.w)],
      ['Commuter', 'it mostly travels side to side', range(b => b.x + b.w / 2) * 1.3],
      ['Lift Operator', 'it mostly bobs up and down', range(b => b.y + b.h) * 1.3]
    ].sort((a, b) => b[2] - a[2]);
    const top = moves[0][2] > 30 ? moves[0] : ['Jelly', 'the outline does the moving, and the body stays put'];
    const lvl = rank(mean * Math.sqrt(t.fps / 8));
    return { lvl, same: mean < 0.6, name: `The ${LEVELS[lvl]} ${top[0]}`, line: `You used ${HOW[rank(mean)]}, and ${top[1]}.` };
  }
  function nudge(r, mood) {
    if (r.same) return 'Your drawings are identical, so nothing moves. Redraw one of them.';
    if (r.lvl < mood.want[0]) return 'For this mood, try more energy: make neighbouring drawings less alike, or speed it up.';
    if (r.lvl > mood.want[1]) return 'For this mood, try less energy: trace more closely, or slow it down.';
    return 'That energy suits the mood. If you want another go: ' + mood.tip.charAt(0).toLowerCase() + mood.tip.slice(1);
  }

  Desk({
    number: 1, parts: ['Wake it', 'Breathe', 'Mood'], card: 'mood', max: 8,
    loops: true, wakes: true, hint: true, redraw: { a: 0, b: 1, c: 0 },
    read,

    first: take => take(3, 8),
    second: d => {
      const rest = d.st.a.frames[0].s, t = d.take(4, 5);
      t.frames[0] = d.copy(rest); t.frames[2] = d.copy(rest);
      return t;
    },
    // Rebuild while neither breath is drawn, in case the first blob has changed since.
    stale: b => Ink.blank(b.frames[1].s) && Ink.blank(b.frames[3].s),
    third: d => d.take(3, 8),
    locked: (d, i) => d.st.at === 'a' && i > 0 && Ink.blank(d.T().frames[i - 1].s),
    // A saved drawing can outlive its lesson, so give the light table something to show.
    adopt(d, k) {
      const a = d.st.a.frames;
      a.forEach((f, i) => { if (Ink.blank(f.s)) a[i] = d.copy(k.frames[i] || k.frames[0]); });
    },

    // Under each sheet: the previous drawing, or your blob under a fresh first page.
    below: d => [d.cur > 0 ? d.T().frames[d.cur - 1].s : d.st.at === 'c' ? d.st.a.frames[0].s : null],

    guide(g, d) {
      if (d.st.at !== 'b' || (d.cur !== 1 && d.cur !== 3)) return;
      const m = Ink.info(d.T().frames[0].s); if (!m) return;
      const { x, y, w, h } = m.box, up = d.cur === 1;
      const line = Math.max(34, y + h - h * (up ? 1.28 : 0.74)), wide = up ? w * 0.9 : w * 1.2;
      g.strokeStyle = g.fillStyle = '#d3243f'; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 14]);
      g.beginPath(); g.moveTo(x + w / 2 - wide / 2, line); g.lineTo(x + w / 2 + wide / 2, line); g.stroke();
      g.font = '700 22px ' + getComputedStyle(document.body).fontFamily;
      g.textAlign = 'center';
      g.fillText(up ? 'stretch up to here' : 'squash down to here', x + w / 2, line - 12);
    },

    help(d) {
      const first = d.st.a.frames[0].s;
      if (d.st.at === 'a') return d.cur ? Ink.retrace(d.st.a.frames[d.cur - 1].s) : Ink.starter();
      if (d.st.at === 'b') {
        const rest = d.T().frames[0].s, m = Ink.info(rest).box, room = (m.y + m.h - 34) / m.h;
        return d.cur === 1 ? Ink.retrace(rest, 0.9, Math.min(1.28, room)) : Ink.retrace(rest, 1.2, 0.74);
      }
      const big = 0.06 + 0.07 * d.mood.want[1], r = () => 1 + (Math.random() * 2 - 1) * big;
      return Ink.retrace(first, r(), r());
    },

    // The wiggle between two drawings is as tall as the difference between them.
    link(a, b) {
      const v = Ink.gap(a, b); if (v === null) return [null];
      const h = Math.min(21, Math.sqrt(v) * 3.6);
      return [`M2 22 Q6.25 ${22 - h * 2} 10.5 22 T19 22 T27.5 22 T36 22`, v < 0.6 ? 'Identical' : HOW[rank(v)]];
    },

    extras(d, button) {
      const out = [];
      if (d.st.at === 'a') out.push(button('Start a new blob', d.reset, 'This clears the lesson. Sure?'));
      if (d.st.at === 'c' && d.T().kept) out.push(button('On to lesson two', () => { location.href = LESSONS[1].page; }));
      return out;
    },

    // What the page says: heading, text, second line, red button, and what the button does if it isn't "next".
    script(d) {
      const { st, cur } = d, here = Ink.blank(d.F().s), next = d.nextBlank();
      const more = next < 0 ? 'Play it' : 'Next drawing';
      if (st.at === 'a') {
        if (d.done && st.woke) return ['It’s alive!', 'Nobody drew that wiggle. It lives in the differences between your three drawings, where your hand couldn’t quite repeat itself. Animators call it line boil.',
          'Press and hold the paper to freeze it, then let go.', 'Make it breathe', () => d.enter('b')];
        if (cur === 0) return ['Draw a blob.', 'Any lump will do. Give it two dots for eyes. It doesn’t need to be good, and wonky ones wake up better.', '', next < 0 ? 'Play it' : 'Done. Trace it'];
        if (cur === 1) return ['Now trace it.', 'Your blob is shining through in blue. Draw over it on this new sheet, and don’t fix the wobbles.', '', next < 0 ? 'Play it' : 'One more'];
        return ['And once more.', 'Three drawings are enough for a loop. Be a bit sloppy. That’s where the magic gets in.', '', st.woke ? more : next < 0 ? 'Wake it up' : more];
      }
      if (st.at === 'b') {
        if (d.done) return ['It’s breathing.', 'You changed the shape on purpose this time. The differences are bigger, so the motion is too.',
          'You only drew two of these. Drawing 3 is drawing 1 again, and animators do that all the time. Try changing the speed.', 'Give it a mood', () => d.enter('c')];
        if (cur === 1) return ['Make it taller.', 'This is the breath in. Leave its bottom where it is, stretch the top up to the red line, and make it a little thinner.', '', more];
        if (cur === 3) return ['Now squash it.', 'This is the breath out. Same bottom, lower top, and a bit wider, as if it’s settling into a sofa.', '', next < 0 ? 'Watch it breathe' : more];
        return ['At rest.', 'This is a copy of your first blob. It sits between the breath in and the breath out.', '', more];
      }
      if (d.done) {
        const r = read(d, d.T());
        return [r.name, r.line, nudge(r, d.mood), d.T().kept ? 'Deal me a new mood' : 'Keep it', d.T().kept ? d.another : d.keep];
      }
      return [`Your blob is ${d.mood.name}.`, here || cur ? 'How would that look? Small differences feel calm. Big ones feel frantic. Move the face, the body or both.' : 'Good. What changes in the next one?',
        d.twist, more];
    }
  });
})();
