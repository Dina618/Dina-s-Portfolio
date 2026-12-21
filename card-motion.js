/* Plays the screens inside each moving project card while it is on screen; holds still for reduced motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.card-motion:not(.cm-mentor)').forEach(box => {
    const frames = [...box.querySelectorAll('.cm-phone, .cm-screen')].filter(f => f.querySelector('img'));
    const sets = frames.map((f, i) => ({ imgs: [...f.querySelectorAll(':scope > img, :scope > .cm-item')], offset: f.dataset.offset != null ? +f.dataset.offset : i }));
    const every = +box.dataset.interval || 2600;
    let step = 0, timer = 0, visible = false;
    const show = () => sets.forEach(({ imgs, offset }) => imgs.forEach((img, j) => img.classList.toggle('is-on', j === (step + offset) % imgs.length)));
    const sync = () => {
      clearInterval(timer);
      if (visible && !reduce.matches && !document.hidden) timer = setInterval(() => { step++; show(); }, every);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: .4 }).observe(box);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    show();
  });

  /* AI Mentor Bot card: fit the 375 × 812 screen into the phone, run the orb only on screen,
     and let the orb lean a little toward the pointer. */
  document.querySelectorAll('.cm-mentor').forEach(box => {
    const phone = box.querySelector('.cm-live'), screen = box.querySelector('.mb-screen'), orb = box.querySelector('.mb-orb');
    const fit = () => screen.style.setProperty('--mb-s', (phone.clientHeight / 812).toFixed(4));
    new ResizeObserver(fit).observe(phone); fit();
    new IntersectionObserver(([e]) => box.classList.toggle('is-playing', e.isIntersecting && !document.hidden), { threshold: .2 }).observe(box);
    const card = box.closest('.project-card, .next-feature') || box;
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    card.addEventListener('pointermove', e => {
      if (!fine.matches || reduce.matches) return;
      const r = phone.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * .25)) / r.height));
      orb.style.setProperty('--mb-x', (dx * 14).toFixed(1) + 'px');
      orb.style.setProperty('--mb-y', (dy * 10).toFixed(1) + 'px');
    });
    card.addEventListener('pointerleave', () => { orb.style.setProperty('--mb-x', '0px'); orb.style.setProperty('--mb-y', '0px'); });
    /* Two flows from the Figma prototype, each screen held for its own time (data-ms):
       left phone — welcome → "Connecting…" → email → phone → code → account → AI chat with resume upload;
       right phone — the mock interview from setup to report, sharing and a human mentor. */
    const google = screen.querySelector('.mb-btns span');
    if (google) google.insertAdjacentHTML('beforeend', '<em class="mb-conn">Connecting…</em>');
    const play = (items, onStep) => {
      let i = 0;
      const render = () => { onStep(i); items.forEach((el, n) => el && el.classList.toggle('is-on', n === i)); };
      const hold = n => +(items[n]?.dataset.ms || items[n]?.ms || 2600);
      const tick = () => {
        const on = box.classList.contains('is-playing') && !reduce.matches;
        if (on) { i = (i + 1) % items.length; render(); }
        else if (reduce.matches && i !== 0) { i = 0; render(); }
        setTimeout(tick, on ? hold(i) : 600);
      };
      render(); setTimeout(tick, hold(0));
    };
    /* null entries are the live welcome screen and its "Connecting…" moment */
    const welcome = { dataset: { ms: 3200 } }, connecting = { dataset: { ms: 1900 } };
    const leftItems = [welcome, connecting, ...phone.querySelectorAll(':scope > .cm-reg')];
    play(leftItems.map(x => (x === welcome || x === connecting) ? { classList: { toggle() {} }, dataset: x.dataset } : x),
      n => box.classList.toggle('is-connecting', n === 1));
    const right = box.querySelector('.cm-b');
    if (right) play([...right.querySelectorAll(':scope > img, :scope > .cm-item')], () => {});
  });
})();
