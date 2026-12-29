/* Small helpers that several lessons share. */
const Bits = (() => {
  const BLUE = '#2f86ab', RED = '#d3243f';
  const spot = s => { const m = Ink.info(s); return m && { x: m.box.x + m.box.w / 2, y: m.box.y + m.box.h / 2, base: m.box.y + m.box.h, w: m.box.w, h: m.box.h }; };
  const far = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);

  function say(g, text, x, y, colour = RED, align = 'center') {
    g.fillStyle = colour; g.textAlign = align;
    g.font = '700 22px ' + getComputedStyle(document.body).fontFamily;
    g.fillText(text, x, y);
  }
  function line(g, pts, colour = BLUE, dash = [], width = 3) {
    g.save(); g.strokeStyle = colour; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.setLineDash(dash);
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();
  }
  // Two half-size stages side by side; `left` and `right` each draw in full-page units.
  function duo(g, names, left, right, y = 110) {
    [left, right].forEach((draw, i) => {
      g.save(); g.translate(i * 400, y); g.scale(0.5, 0.5); draw(); g.restore();
      say(g, names[i], i * 400 + 200, y - 30, BLUE);
    });
    line(g, [[400, 50], [400, 550]], BLUE, [2, 14]);
  }

  // The blob from lesson one, if it's in this browser.
  function mine() {
    try {
      const s = JSON.parse(localStorage.getItem('flipbook-school-1')).a.frames[0].s;
      return Ink.blank(s) ? null : s;
    } catch (e) { return null; }
  }
  // Someone to draw with, even if lesson one was skipped.
  const me = mine() || Ink.starter();
  const who = mine() ? 'blob' : 'ball';

  // For pages that arrive partly drawn: what was there already, and what you added.
  const parts = new WeakMap();
  function split(f) {
    let p = parts.get(f.s);
    if (!p) parts.set(f.s, p = { body: f.s.slice(0, f.base || 0), extra: f.s.slice(f.base || 0) });
    return p;
  }
  const shift = (s, dx, dy) => s.map(k => ({ ...k, p: k.p.map((v, i) => i % 3 === 0 ? Math.round(v + dx) : i % 3 === 1 ? Math.round(v + dy) : v) }));
  const dot = (g, [x, y], on) => { g.fillStyle = on ? RED : BLUE; g.beginPath(); g.arc(x, y, on ? 10 : 5, 0, 7); g.fill(); };
  function ring(g, x, base, w, h) {
    g.save(); g.strokeStyle = RED; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 13]);
    g.beginPath(); g.ellipse(x, base - h / 2, w / 2, h / 2, 0, 0, 7); g.stroke(); g.restore();
  }
  // Points along a curve through three places, for guides and the helping hand.
  const curve = (a, b, c, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  });
  const pen = (pts, w = 9, c = '#1d1b4c') => ({ t: 'ink', c, p: pts.flatMap(([x, y]) => [Math.round(x), Math.round(y), w]) });

  // The mark between two drawings: which way something went, and how far.
  function arrow(p, q) {
    if (!p || !q) return [null];
    const v = far(p, q); if (v < 8) return ['M18.5 22 H19.5', 'Hardly moved'];
    const r = Math.min(17, 5 + v / 12), t = Math.atan2(q.y - p.y, q.x - p.x), at = (l, s) => `${(19 + l * Math.cos(t) - s * Math.sin(t)).toFixed(1)} ${(22 + l * Math.sin(t) + s * Math.cos(t)).toFixed(1)}`;
    return [`M${at(-r, 0)} L${at(r, 0)} M${at(r - 7, -6)} L${at(r, 0)} L${at(r - 7, 6)}`, 'Moves'];
  }
  // One entry per beat, for lessons where each drawing has its own hold.
  const beats = frames => frames.flatMap((f, i) => Array(f.hold || 4).fill(i));

  return { BLUE, RED, spot, far, mean, lower, say, line, duo, mine, me, who, split, shift, dot, ring, curve, pen, arrow, beats };
})();
