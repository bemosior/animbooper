/* The cinema: curtains, a title card, the film once through, and "The end".
   The music is made from the film: every new drawing plays a note, higher when it's higher on the page. */
function Premiere(d, options) {
  const el = document.createElement('dialog');
  el.id = 'cinema'; el.setAttribute('aria-label', 'The premiere');
  el.innerHTML = `<div class="screen"><canvas width="1200" height="900" role="img" aria-label="Your film"></canvas>
    <div class="card"><span></span><strong></strong><em></em></div><div class="curtain"></div><div class="curtain"></div></div>
    <p role="status"></p>
    <div class="house"><label>Title <input maxlength="40"></label></div><div class="house"></div>`;
  document.body.append(el);
  const $ = s => el.querySelector(s), screen = $('.screen'), g = $('canvas').getContext('2d'), card = $('.card'), status = $('p'), title = $('input'), row = el.lastElementChild;
  g.scale(1.5, 1.5);

  const t = d.st.b, film = d.drawn(t), beats = Bits.beats(film), STEP = 1000 / t.fps;
  /* A drawing that's up for a while gets a second, slightly wobbly tracing, so it stays alive:
     lesson one's trick. Someone who prefers less motion gets the plain drawing. */
  const twin = film.map(f => !d.calm && (f.hold || 4) >= 6 ? Ink.retrace(f.s, 1, 1, 0.35) : null);
  const show = beat => { const i = beats[beat], since = beat - beats.indexOf(i); return { i, s: twin[i] && Math.floor(since / 3) % 2 ? twin[i] : film[i].s }; };

  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  const pitch = film.map(f => { const m = Bits.spot(f.s); return SCALE[Math.max(0, Math.min(9, Math.round((520 - m.y) / 42)))]; });

  let timers = [], frame = 0;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function halt() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(frame); }
  function words(small, big, tail) { const [a, b, c] = card.children; a.textContent = small; b.textContent = big; c.textContent = tail; card.hidden = false; }

  function run() {
    halt(); status.textContent = '';
    screen.classList.remove('open');
    words('Flipbook School presents', title.value.trim() || options.title, 'drawn by you');
    later(() => { screen.classList.add('open'); [262, 330, 392, 523].forEach((f, i) => d.pip(f, i * 0.11, 0.3)); }, 500);
    later(roll, 3400);
  }
  function roll() {
    card.hidden = true;
    const start = performance.now(); let was = -1, last = null;
    (function tick(now) {
      const beat = Math.max(0, Math.floor((now - start) / STEP));
      if (beat >= beats.length) { end(); return; }
      const { i, s } = show(beat);
      if (s !== last) { last = s; g.clearRect(0, 0, 800, 600); g.drawImage(Ink.bitmap(s, 1), 0, 0, 800, 600); }
      if (i !== was) { was = i; d.pip(pitch[i], 0, 0.14); d.pip(pitch[i] / 2, 0, 0.3); }
      frame = requestAnimationFrame(tick);
    })(start);
  }
  function end() {
    words('', 'The end', `${film.length} drawings in ${Math.round(beats.length / t.fps)} seconds`);
    [523, 659, 784, 1046].forEach((f, i) => d.pip(f, i * 0.12, 0.4));
    later(() => screen.classList.remove('open'), 2600);
    later(() => status.textContent = options.kept() ? 'Take a bow.' : 'Take a bow. Then keep it, so you can watch it again.', 2600);
  }

  function gif() {
    status.textContent = 'Developing your film…';
    // Let the message appear first; a film takes a moment.
    setTimeout(() => {
      const all = film.map(f => f.s), at = new Map(all.map((s, i) => [s, i]));
      twin.forEach(s => { if (s) { at.set(s, all.length); all.push(s); } });
      d.exportGif(title.value.trim() || options.title, all, t.fps, beats.map((_, b) => at.get(show(b).s)));
      status.textContent = 'Your GIF is on its way to your downloads.';
    }, 60);
  }
  function button(label, fn, name) { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; if (name) b.className = name; row.append(b); return b; }
  button('Play again', run, 'again');
  const keep = button('Keep it', () => { const safe = options.keep(); keep.disabled = true; status.textContent = safe ? 'It’s in your sketchbook.' : 'There wasn’t room to save it. Delete a few sketchbook pages first.'; });
  button('Save as GIF', gif);
  button('Back to the film', () => el.close());
  let sure = 0;
  const fresh = button('Make another film', () => {
    if (!options.kept() && Date.now() - sure > 3500) { sure = Date.now(); fresh.textContent = 'This one isn’t kept. Sure?'; setTimeout(() => fresh.textContent = 'Make another film', 3500); return; }
    el.close(); options.another();
  });

  title.value = options.title; keep.disabled = options.kept();
  title.oninput = () => { options.rename(title.value.trim()); keep.disabled = options.kept(); if (!card.hidden && card.children[0].textContent) card.children[1].textContent = title.value.trim() || options.title; };
  el.addEventListener('keydown', e => e.stopPropagation()); // the desk's shortcuts stay outside
  el.addEventListener('close', () => { halt(); el.remove(); });
  el.showModal(); row.firstChild.focus();
  run();
}
