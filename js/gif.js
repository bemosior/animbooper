/* A small GIF89a encoder. Everything happens in the browser; nothing is uploaded.
   gif(pages, w, h): pages = [{ data: RGBA bytes, delay: hundredths of a second }], looping forever. */
function gif(pages, w, h) {
  const out = [], u16 = v => out.push(v & 255, v >> 8), text = s => { for (const c of s) out.push(c.charCodeAt(0)); };

  // One palette for all pages: the 256 commonest colours, after rounding each channel to 5 bits.
  const bin = (d, i) => (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3;
  const seen = new Map();
  pages.forEach(({ data: d }) => {
    for (let i = 0; i < d.length; i += 4) {
      const k = bin(d, i), hit = seen.get(k);
      if (hit) hit[3]++; else seen.set(k, [d[i], d[i + 1], d[i + 2], 1]);
    }
  });
  // Flat colours fill whole areas, so keep the exact shade that fills each bin most, not merely the first met.
  pages.forEach(({ data: d }) => {
    for (let i = 0; i < d.length; i += 4) {
      const hit = seen.get(bin(d, i));
      if (hit[0] === d[i] && hit[1] === d[i + 1] && hit[2] === d[i + 2]) hit[4] = Math.min(1e9, (hit[4] || 0) + 1);
      else if ((hit[4] || 0) <= 0) { hit[0] = d[i]; hit[1] = d[i + 1]; hit[2] = d[i + 2]; hit[4] = 1; }
      else hit[4]--;
    }
  });
  const palette = [...seen.values()].sort((a, b) => b[3] - a[3]).slice(0, 256);
  const index = new Uint8Array(32768);
  seen.forEach((c, k) => {
    let best = 0, least = Infinity;
    palette.forEach((p, i) => {
      const e = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
      if (e < least) { least = e; best = i; }
    });
    index[k] = best;
  });

  text('GIF89a'); u16(w); u16(h); out.push(0xf7, 0, 0);
  for (let i = 0; i < 256; i++) { const p = palette[i] || [0, 0, 0]; out.push(p[0], p[1], p[2]); }
  out.push(0x21, 0xff, 11); text('NETSCAPE2.0'); out.push(3, 1, 0, 0, 0);

  const next = new Uint16Array(4096 * 256);
  pages.forEach(({ data: d, delay }) => {
    out.push(0x21, 0xf9, 4, 4); u16(delay); out.push(0, 0);
    out.push(0x2c); u16(0); u16(0); u16(w); u16(h); out.push(0, 8);

    // LZW, 8-bit symbols: 256 = clear, 257 = end.
    let block = [], bits = 0, held = 0, size = 9, top = 258;
    const byte = b => { block.push(b); if (block.length === 255) { out.push(255); for (const x of block) out.push(x); block = []; } };
    const emit = code => { bits |= code << held; held += size; while (held >= 8) { byte(bits & 255); bits >>>= 8; held -= 8; } };
    next.fill(0); emit(256);
    let run = index[bin(d, 0)];
    for (let i = 4; i < d.length; i += 4) {
      const c = index[bin(d, i)], at = run * 256 + c;
      if (next[at]) { run = next[at]; continue; }
      emit(run);
      if (top < 4096) {
        next[at] = top;
        if (top === 1 << size) size++;
        top++;
      } else { emit(256); next.fill(0); size = 9; top = 258; }
      run = c;
    }
    emit(run); emit(257);
    if (held > 0) byte(bits & 255);
    if (block.length) { out.push(block.length); for (const x of block) out.push(x); }
    out.push(0);
  });
  out.push(0x3b);
  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}
