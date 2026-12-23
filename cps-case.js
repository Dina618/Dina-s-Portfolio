/* CPS Connect case page.
   One screen player drives both the hero prototype and the walkthroughs: each screen fades in only after it
   has decoded, a cursor glides to where the tap lands and presses, and a segmented bar shows the time left.
   Hovering the screen pauses it; click or swipe steps it; the bar jumps to any screen. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const media = u => (window.CPS_MEDIA || {})[u] || u;
  const PAUSE = 'M5 3H8V17H5Z M12 3H15V17H12Z', PLAY = 'M5 3L17 10L5 17Z';
  const icon = (btn, on) => { if (!btn) return; btn.querySelector('path').setAttribute('d', on ? PAUSE : PLAY); btn.setAttribute('aria-label', on ? 'Pause' : 'Play'); };
  const decoded = new Map();
  const load = url => {
    if (!decoded.has(url)) {
      const im = new Image(); im.src = url;
      decoded.set(url, (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => url));
    }
    return Promise.race([decoded.get(url), new Promise(r => setTimeout(r, 1500))]);
  };

  class Player {
    constructor(view, { prog, playBtn, hold = 2800, onShow } = {}) {
      Object.assign(this, { view, prog, playBtn, hold, onShow });
      [this.a, this.b] = view.querySelectorAll('img');
      this.front = this.a.classList.contains('showing') ? this.a : null;
      this.cursor = view.querySelector('.cps-cursor'); this.ripple = view.querySelector('.tap-ripple');
      this.frames = []; this.i = -1; this.playing = !reduce.matches; this.seen = false; this.hovered = false; this.t = []; this.token = 0;
      const fine = matchMedia('(hover: hover) and (pointer: fine)');
      view.addEventListener('mouseenter', () => { if (fine.matches) { this.hovered = true; this.sync(); } });
      view.addEventListener('mouseleave', () => { this.hovered = false; this.sync(); });
      let sx = null;
      view.addEventListener('pointerdown', e => { sx = e.clientX; });
      view.addEventListener('pointerup', e => {
        if (sx == null) return; const dx = e.clientX - sx; sx = null;
        this.go(this.i + (dx > 40 ? -1 : 1), true);
      });
      playBtn?.addEventListener('click', e => { e.stopPropagation(); this.playing = !this.playing; this.sync(); });
      new IntersectionObserver(([en]) => { this.seen = en.isIntersecting; this.sync(); }, { threshold: .3 }).observe(view);
      document.addEventListener('visibilitychange', () => this.sync());
      reduce.addEventListener('change', () => { this.playing = !reduce.matches; this.sync(); });
    }
    get running() { return this.playing && this.seen && !this.hovered && !document.hidden && this.frames.length > 1; }
    clear() { this.t.forEach(clearTimeout); this.t = []; }
    setFrames(frames) {
      this.frames = frames; this.i = -1;
      if (this.prog) {
        this.prog.innerHTML = frames.map((f, n) => `<button type="button" aria-label="Screen ${n + 1} of ${frames.length}"><i></i></button>`).join('');
        [...this.prog.children].forEach((b, n) => b.addEventListener('click', e => { e.stopPropagation(); this.go(n, true); }));
      }
      frames.slice(0, 3).forEach(f => load(media(f.src)));
      this.go(0);
    }
    go(n) {
      if (!this.frames.length) return;
      n = (n + this.frames.length) % this.frames.length;
      this.i = n; this.clear();
      const f = this.frames[n], url = media(f.src), my = ++this.token;
      this.onShow?.(f, n);
      if (this.prog) [...this.prog.children].forEach((b, k) => { b.classList.toggle('done', k < n); b.classList.remove('on'); b.toggleAttribute('aria-current', k === n); });
      load(url).then(() => {
        if (my !== this.token) return;
        if (!this.front || this.front.getAttribute('src') !== url) {
          const back = this.front === this.a ? this.b : this.a;
          back.src = url; back.alt = '';
          back.classList.add('showing'); this.front?.classList.remove('showing'); this.front = back;
        }
        this.point(f.mark);
        if (this.prog) { const seg = this.prog.children[n]; seg.style.setProperty('--hold', this.hold + 'ms'); void seg.offsetWidth; seg.classList.add('on'); }
        const nx = this.frames[(n + 1) % this.frames.length]; if (nx) load(media(nx.src));
        this.sync();
      });
    }
    point(mark) {
      const c = this.cursor; if (!c) return;
      if (!mark) { c.classList.remove('on'); return; }
      c.style.left = mark[0] + '%'; c.style.top = mark[1] + '%';
      this.ripple.style.left = mark[0] + '%'; this.ripple.style.top = mark[1] + '%';
      c.classList.add('on');
    }
    sync() {
      this.clear();
      const run = this.running;
      this.view.classList.toggle('is-paused', !run);
      this.prog?.classList.toggle('is-paused', !run);
      icon(this.playBtn, this.playing);
      if (!run || this.i < 0) return;
      if (this.frames[this.i]?.mark) this.t.push(setTimeout(() => this.press(), this.hold - 560));
      this.t.push(setTimeout(() => this.go(this.i + 1), this.hold));
    }
    press() {
      if (!this.cursor?.classList.contains('on')) return;
      this.view.classList.remove('is-press'); void this.view.offsetWidth; this.view.classList.add('is-press');
    }
  }

  /* ---------- 1. hero ---------- */
  const demo = document.querySelector('.cps-demo');
  if (demo) {
    const steps = JSON.parse(demo.querySelector('.cps-flow-data').textContent).map(s => ({ src: s.img, mark: s.mark, cap: s.cap, act: s.act }));
    const cap = demo.querySelector('.flow-step'), count = demo.querySelector('.flow-count'), screen = demo.querySelector('.cps-screen');
    const p = new Player(demo.querySelector('.cps-view'), {
      prog: demo.querySelector('.cps-prog'), playBtn: demo.querySelector('.play-flow'), hold: 2600,
      onShow: (f, n) => {
        cap.textContent = f.cap; count.textContent = (n + 1) + ' / ' + steps.length;
        screen.setAttribute('aria-label', 'Prototype step ' + (n + 1) + ' of ' + steps.length + ': ' + f.cap + '. Next: ' + f.act);
      }
    });
    demo.querySelector('.step-flow').addEventListener('click', () => p.go(p.i + 1));
    screen.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.go(p.i + 1); } });
    demo.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); p.go(p.i + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    p.setFrames(steps);
  }

  /* ---------- 2. walkthroughs ---------- */
  document.querySelectorAll('.rw').forEach(sec => {
    const items = [...sec.querySelectorAll('.rw-item')];
    const device = sec.querySelector('.rw-device'), cap = sec.querySelector('.rw-cap');
    const modes = [...sec.querySelectorAll('[data-mode]')];
    let mode = modes.length && matchMedia('(max-width: 700px)').matches ? 'mobile' : 'desktop', cur = 0;
    const framesOf = it => JSON.parse(it.dataset.frames).filter(x => mode === 'desktop' || x.hasM)
      .map(x => ({ src: 'media/' + (mode === 'desktop' ? 'd' : 'm') + '/' + x.id + '.webp', mark: mode === 'desktop' ? x.d : x.m }));
    const p = new Player(sec.querySelector('.rw-view'), {
      prog: sec.querySelector('.rw-prog'), playBtn: sec.querySelector('.rw-play'), hold: 3000,
      onShow: (f, n) => { cap.textContent = (mode === 'desktop' ? 'Desktop' : 'Mobile') + ' · screen ' + (n + 1) + ' of ' + p.frames.length; }
    });
    const pick = n => {
      cur = n;
      items.forEach((it, k) => { it.classList.toggle('is-on', k === n); it.querySelector('.rw-pick').setAttribute('aria-pressed', k === n); });
      p.setFrames(framesOf(items[n]));
    };
    const setMode = m => {
      mode = m;
      modes.forEach(x => x.setAttribute('aria-pressed', x.dataset.mode === mode));
      device.classList.add('is-morphing');
      device.classList.toggle('is-desktop', mode === 'desktop'); device.classList.toggle('is-mobile', mode === 'mobile');
      setTimeout(() => device.classList.remove('is-morphing'), 420);
      p.setFrames(framesOf(items[cur]));
    };
    items.forEach((it, n) => it.querySelector('.rw-pick').addEventListener('click', () => { if (n !== cur) pick(n); }));
    modes.forEach(btn => btn.addEventListener('click', () => { if (btn.dataset.mode !== mode) setMode(btn.dataset.mode); }));
    modes.forEach(x => x.setAttribute('aria-pressed', x.dataset.mode === mode));
    device.classList.toggle('is-desktop', mode === 'desktop'); device.classList.toggle('is-mobile', mode === 'mobile');
    /* warm every screen of this section shortly before it scrolls in */
    new IntersectionObserver(([en], io) => {
      if (!en.isIntersecting) return; io.disconnect();
      items.forEach(it => framesOf(it).forEach(f => load(media(f.src))));
    }, { rootMargin: '100% 0px' }).observe(sec);
    pick(0);
  });


  /* ---------- 4. iterations: one screen across six versions, with a compare wipe ---------- */
  document.querySelectorAll('.iv').forEach(iv => {
    const V = JSON.parse(iv.dataset.versions);
    const cur = iv.querySelector('.iv-cur'), prev = iv.querySelector('.iv-prev'), view = iv.querySelector('.iv-view');
    const steps = [...iv.querySelectorAll('.iv-step')], screens = [...iv.querySelectorAll('[data-screen]')];
    const cmp = iv.querySelector('.iv-cmp input'), range = iv.querySelector('.iv-range'), track = iv.querySelector('.iv-track i');
    const info = k => iv.querySelector('.iv-' + k);
    let v = 6, screen = 'home';
    const src = (s, n) => media('media/iter/' + s + '-v' + n + '.webp');
    const render = () => {
      const url = src(screen, v), d = V[v - 1];
      load(url).then(() => {
        if (cur.getAttribute('src') !== url) {
          view.classList.add('is-swapping');
          setTimeout(() => { cur.src = url; view.classList.remove('is-swapping'); }, reduce.matches ? 0 : 160);
        }
      });
      prev.src = src(screen, Math.max(1, v - 1));
      view.dataset.left = V[Math.max(0, v - 2)].v; view.dataset.right = d.v;
      iv.classList.toggle('is-cmp', cmp.checked && v > 1);
      cmp.disabled = v === 1;
      info('date').textContent = d.v + ' · ' + d.date; info('title').textContent = d.title;
      info('trigger').textContent = 'Started by: ' + d.trigger; info('text').textContent = d.text;
      iv.querySelector('.iv-url').textContent = 'CPS Connect · ' + d.v;
      steps.forEach((b, i) => { b.setAttribute('aria-pressed', i + 1 === v); b.classList.toggle('done', i + 1 < v); });
      track.style.setProperty('--prog', ((v - 1) / 5 * 100) + '%');
      for (let n = 1; n <= 6; n++) load(src(screen, n));
    };
    steps.forEach((b, i) => b.addEventListener('click', () => { v = i + 1; render(); }));
    screens.forEach(b => b.addEventListener('click', () => { screen = b.dataset.screen; screens.forEach(x => x.setAttribute('aria-pressed', x === b)); render(); }));
    cmp.addEventListener('change', () => { range.hidden = !cmp.checked; render(); });
    range.addEventListener('input', () => view.style.setProperty('--cut', range.value + '%'));
    iv.addEventListener('keydown', e => {
      if (e.target === range) return;
      if (e.key === 'ArrowRight' && v < 6) { v++; render(); } else if (e.key === 'ArrowLeft' && v > 1) { v--; render(); }
    });
    render();
  });

  /* ---------- 3. process: rows and the phase bars arrive as they scroll in ---------- */
  const rows = document.querySelectorAll('.cps-process .pr, .cps-process .pg');
  if (rows.length && 'IntersectionObserver' in window && !reduce.matches) {
    document.documentElement.classList.add('cps-reveal');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    rows.forEach(r => { r.querySelectorAll('.pc').forEach((c, k) => c.style.setProperty('--k', k)); io.observe(r); });
  }
})();
