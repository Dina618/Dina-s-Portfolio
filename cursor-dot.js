/* Cursor companion: follows the pointer with a little lag, rings links and says "View" on project cards.
   The normal cursor stays visible. Not shown on touch screens or with reduced motion. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dot = document.createElement('div');
  dot.className = 'cursor-dot'; dot.setAttribute('aria-hidden', 'true');
  dot.innerHTML = '<span>View</span>';
  document.body.appendChild(dot);
  let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
  const loop = () => {
    cx += (x - cx) * .22; cy += (y - cy) * .22;
    dot.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    mark(e.target);
    if (!dot.classList.contains('is-on')) { cx = x; cy = y; dot.classList.add('is-on'); }
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  let last = null;
  const mark = target => {
    if (target === last || !(target instanceof Element)) return;
    last = target;
    const card = target.closest('.project-card, .next-feature');
    const link = !card && target.closest('a, button, summary, [role="button"], label');
    dot.classList.toggle('is-card', !!card);
    dot.classList.toggle('is-link', !!link);
  };
  /* scrolling moves the page under a still mouse */
  addEventListener('scroll', () => { if (dot.classList.contains('is-on')) mark(document.elementFromPoint(x, y)); }, { passive: true });
  document.addEventListener('pointerdown', () => dot.classList.add('is-down'));
  document.addEventListener('pointerup', () => dot.classList.remove('is-down'));
  document.documentElement.addEventListener('mouseleave', () => dot.classList.remove('is-on'));
})();
