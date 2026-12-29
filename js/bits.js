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
  return { BLUE, RED, spot, far, mean, lower, say, line, duo, mine };
})();
