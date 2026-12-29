/* Ink: strokes, drawings and how different two drawings are.
   A drawing is an immutable array of strokes, so its array can key the bitmap cache.
   A stroke is { t: 'ink' | 'paint' | 'erase', c: colour, p: [x, y, width, x, y, width, ...] }.
   Plain script (not a module) so the site opens straight from the file system. */
const Ink = (() => {
  const W = 800, H = 600;

  function canvas(scale) {
    const c = document.createElement('canvas');
    c.width = Math.round(W * scale);
    c.height = Math.round(H * scale);
    const g = c.getContext('2d');
    g.scale(scale, scale);
    g.lineCap = g.lineJoin = 'round';
    return { c, g };
  }

  function wipe(layer) {
    layer.g.save();
    layer.g.setTransform(1, 0, 0, 1, 0, 0);
    layer.g.clearRect(0, 0, layer.c.width, layer.c.height);
    layer.g.restore();
  }

  // Draw stroke `s` from point index `from` onward, on one context.
  function trail(g, s, from) {
    const p = s.p, n = p.length / 3;
    g.globalCompositeOperation = s.t === 'erase' ? 'destination-out' : 'source-over';
    g.strokeStyle = g.fillStyle = s.t === 'erase' ? '#000' : s.c;
    if (n === 1) {
      g.beginPath(); g.arc(p[0], p[1], p[2] * 0.75, 0, 7); g.fill();
    }
    for (let i = Math.max(1, from); i < n; i++) {
      const a = (i - 1) * 3, b = i * 3, z = (i - 2) * 3;
      const sx = i > 1 ? (p[z] + p[a]) / 2 : p[a], sy = i > 1 ? (p[z + 1] + p[a + 1]) / 2 : p[a + 1];
      g.lineWidth = (p[a + 2] + p[b + 2]) / 2;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(p[a], p[a + 1], (p[a] + p[b]) / 2, (p[a + 1] + p[b + 1]) / 2);
      if (i === n - 1) g.lineTo(p[b], p[b + 1]);
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }

  // Paint always sits under ink; the eraser cuts through both.
  function lay(layers, s, from = 0) {
    if (s.t !== 'ink') trail(layers.paint.g, s, from);
    if (s.t !== 'paint') trail(layers.ink.g, s, from);
  }

  function layers(scale) { return { ink: canvas(scale), paint: canvas(scale), scale }; }

  function fill(ls, drawing) {
    wipe(ls.ink); wipe(ls.paint);
    drawing.forEach(s => lay(ls, s));
  }

  const scratch = {}, caches = {};
  function bitmap(drawing, scale) {
    const cache = caches[scale] || (caches[scale] = new WeakMap());
    let hit = cache.get(drawing);
    if (!hit) {
      const ls = scratch[scale] || (scratch[scale] = layers(scale));
      fill(ls, drawing);
      const out = canvas(scale);
      out.g.drawImage(ls.paint.c, 0, 0, W, H);
      out.g.drawImage(ls.ink.c, 0, 0, W, H);
      cache.set(drawing, hit = out.c);
    }
    return hit;
  }
  function forget(drawing) { Object.values(caches).forEach(c => c.delete(drawing)); }

  // One-colour version for the light table. Lines only, unless there are no lines.
  function ghost(drawing, scale, colour) {
    const lines = drawing.filter(s => s.t !== 'paint');
    const out = canvas(scale);
    out.g.drawImage(bitmap(lines.some(s => s.t === 'ink') ? lines : drawing, scale), 0, 0, W, H);
    out.g.globalCompositeOperation = 'source-in';
    out.g.fillStyle = colour;
    out.g.fillRect(0, 0, W, H);
    return out.c;
  }

  /* Measuring: where the lines are, on a coarse grid of 5-unit cells. */
  const GW = 160, GH = 120, CELL = W / GW;
  const infos = new WeakMap();
  let grid;
  function info(drawing) {
    if (infos.has(drawing)) return infos.get(drawing);
    grid = grid || (() => {
      const c = document.createElement('canvas'); c.width = GW; c.height = GH;
      return c.getContext('2d', { willReadFrequently: true });
    })();
    grid.clearRect(0, 0, GW, GH);
    grid.drawImage(ghost(drawing, 0.4, '#000'), 0, 0, GW, GH);
    const px = grid.getImageData(0, 0, GW, GH).data;
    const dist = new Float32Array(GW * GH).fill(1e4), cells = [];
    let x0 = GW, y0 = GH, x1 = -1, y1 = -1;
    for (let i = 0; i < GW * GH; i++) if (px[i * 4 + 3] > 70) {
      const x = i % GW, y = (i / GW) | 0;
      dist[i] = 0; cells.push(i);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    // Two-pass distance transform: how far each cell is from the nearest line.
    const at = (x, y) => x < 0 || y < 0 || x >= GW || y >= GH ? 1e4 : dist[y * GW + x];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++)
      dist[y * GW + x] = Math.min(at(x, y), at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41);
    for (let y = GH - 1; y >= 0; y--) for (let x = GW - 1; x >= 0; x--)
      dist[y * GW + x] = Math.min(at(x, y), at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41);
    const out = cells.length ? {
      dist, cells,
      box: { x: x0 * CELL, y: y0 * CELL, w: (x1 - x0 + 1) * CELL, h: (y1 - y0 + 1) * CELL }
    } : null;
    infos.set(drawing, out);
    return out;
  }
  const blank = d => !info(d);

  // Average distance from a line in one drawing to the nearest line in the other.
  function gap(a, b) {
    const A = info(a), B = info(b);
    if (!A || !B) return null;
    const one = (P, Q) => P.cells.reduce((sum, i) => sum + Q.dist[i], 0) / P.cells.length;
    return (one(A, B) + one(B, A)) / 2 * CELL;
  }

  /* The drawing as a solid shadow. Whatever the outside can't reach is inside; lines are
     thickened first, so a small gap in an outline doesn't let the light in. */
  const shadows = new WeakMap();
  function shadow(drawing, colour = '#1d1b4c') {
    if (shadows.has(drawing)) return shadows.get(drawing);
    const m = info(drawing); if (!m) return null;
    const out = new Uint8Array(GW * GH), queue = [], WALL = 2.1;
    const visit = i => { if (!out[i] && m.dist[i] > WALL) { out[i] = 1; queue.push(i); } };
    for (let x = 0; x < GW; x++) { visit(x); visit((GH - 1) * GW + x); }
    for (let y = 0; y < GH; y++) { visit(y * GW); visit(y * GW + GW - 1); }
    while (queue.length) {
      const i = queue.pop(), x = i % GW;
      if (x) visit(i - 1); if (x < GW - 1) visit(i + 1);
      if (i >= GW) visit(i - GW); if (i < GW * (GH - 1)) visit(i + GW);
    }
    // Give back the thickness, from the outside in.
    for (let pass = 0; pass < 3; pass++) {
      const was = out.slice();
      for (let i = 0; i < GW * GH; i++) if (!was[i] && m.dist[i] > 0.5) {
        const x = i % GW;
        if ((x && was[i - 1]) || (x < GW - 1 && was[i + 1]) || was[i - GW] || was[i + GW] || !x || x === GW - 1 || i < GW || i >= GW * (GH - 1)) out[i] = 1;
      }
    }
    const small = document.createElement('canvas'), k = small.getContext('2d'); small.width = GW; small.height = GH;
    const px = k.createImageData(GW, GH), cells = [];
    for (let i = 0; i < GW * GH; i++) if (!out[i]) { px.data[i * 4 + 3] = 255; cells.push(i); }
    k.putImageData(px, 0, 0);
    const c = canvas(1);
    c.g.drawImage(small, 0, 0, W, H); c.g.drawImage(ghost(drawing, 1, colour), 0, 0, W, H);
    c.g.globalCompositeOperation = 'source-in'; c.g.fillStyle = colour; c.g.fillRect(0, 0, W, H);
    const hit = { c: c.c, cells, box: m.box, cell: CELL, across: GW };
    shadows.set(drawing, hit);
    return hit;
  }

  /* The helping hand: a starter blob, and a wobbly retrace of any drawing. */
  function starter() {
    const ring = [], bumps = [Math.random() * 6, Math.random() * 6];
    for (let i = 0; i <= 46; i++) {
      const a = -1.7 + i / 45 * Math.PI * 2;
      const r = 1 + 0.06 * Math.sin(a * 3 + bumps[0]) + 0.04 * Math.sin(a * 2 + bumps[1]);
      ring.push(400 + Math.cos(a) * 150 * r, 350 + Math.sin(a) * 135 * r, 8 + 2.5 * Math.sin(a * 2));
    }
    const c = '#1d1b4c';
    return [
      { t: 'ink', c, p: ring },
      { t: 'ink', c, p: [352, 325, 17] }, { t: 'ink', c, p: [442, 322, 17] },
      { t: 'ink', c, p: [376, 372, 7, 392, 383, 8, 410, 383, 8, 424, 370, 7] }
    ];
  }
  function retrace(drawing, sx = 1, sy = 1, wobble = 1) {
    const m = info(drawing); if (!m) return starter();
    const cx = m.box.x + m.box.w / 2, base = m.box.y + m.box.h, r = () => Math.random() * 6.28;
    const k = [r(), r(), r(), r()];
    return drawing.map(s => ({
      t: s.t, c: s.c, p: s.p.map((v, i, p) => {
        const j = i % 3; if (j === 2) return v;
        const x = p[i - j], y = p[i - j + 1];
        return Math.round(j === 0
          ? cx + (x - cx) * sx + wobble * (5 * Math.sin(y * 0.021 + k[0]) + 3 * Math.sin(x * 0.034 + k[1]))
          : base + (y - base) * sy + wobble * (5 * Math.sin(x * 0.019 + k[2]) + 3 * Math.sin(y * 0.037 + k[3])));
      })
    }));
  }

  // The same drawing, sized to height h (or kept, if null), standing at (cx, base).
  function place(drawing, cx, base, h) {
    const { box } = info(drawing), k = h ? Math.min(h / box.h, h * 1.5 / box.w) : 1;
    return drawing.map(s => ({
      t: s.t, c: s.c, p: s.p.map((v, i) => i % 3 === 0 ? Math.round(cx + (v - box.x - box.w / 2) * k)
        : i % 3 === 1 ? Math.round(base + (v - box.y - box.h) * k) : +Math.max(3, v * k).toFixed(1))
    }));
  }

  /* Saving: each number becomes one character (positions as steps from the last point), about a
     quarter of the space, so a full sketchbook still fits in the browser. Older saves read as they are. */
  const ZERO = 0x4000;
  const pack = p => String.fromCharCode(...p.map((v, i) => ZERO + Math.round(i % 3 === 2 ? v * 10 : v - (i > 2 ? Math.round(p[i - 3]) : 0))));
  function unpack(text) {
    const p = [];
    for (let i = 0; i < text.length; i++) { const v = text.charCodeAt(i) - ZERO; p.push(i % 3 === 2 ? v / 10 : v + (i > 2 ? p[i - 3] : 0)); }
    return p;
  }
  const freeze = value => JSON.stringify(value, (k, v) => k === 'p' && Array.isArray(v) ? pack(v.length < 60000 ? v : v.slice(0, 60000)) : v);
  const thaw = text => JSON.parse(text, (k, v) => k === 'p' && typeof v === 'string' ? unpack(v) : v);

  return { W, H, place, layers, fill, lay, bitmap, forget, ghost, info, blank, gap, retrace, starter, shadow, freeze, thaw };
})();
