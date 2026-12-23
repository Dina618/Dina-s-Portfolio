/* The hero dot: after it appears at the end of the "0-to-1" underline and hops, it falls in an arc
   and lands as the dot of the "Selected work" cue at the bottom of the hero. */
(() => {
  const word = document.querySelector('#home .hero-refresh-title .zero-one');
  const cue = document.querySelector('#home .scroll-indicator');
  const label = cue?.querySelector('.scroll-text');
  if (!word || !cue || !label || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cue.classList.add('dot-waiting');
  const show = () => { cue.classList.remove('dot-waiting'); cue.classList.add('dot-landed'); };
  let done = false;
  const fall = () => {
    if (done) return;
    done = true;
    word.classList.add('dot-gone');
    const r = word.getBoundingClientRect(), t = label.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(word).fontSize), size = .26 * fs, end = 7;
    const sx = r.left + r.width * .98, sy = r.bottom - (.015 * fs + 1);
    const tx = t.left - 8 - end / 2, ty = t.top + t.height / 2;
    if (sy < 0 || ty > innerHeight) { show(); return; }              // scrolled away: just place it
    const outer = document.createElement('i'); outer.className = 'hero-fall-x';
    const inner = document.createElement('b'); inner.className = 'hero-fall-y';
    Object.assign(inner.style, { width: size + 'px', height: size + 'px', marginLeft: -size / 2 + 'px', marginTop: -size / 2 + 'px' });
    outer.style.transform = `translate(${sx}px, ${sy}px)`;
    outer.appendChild(inner); document.body.appendChild(outer);
    const ms = 1050, hop = fs * .22, k = end / size;
    /* sideways at an even pace, up a little then down with gravity, shrinking to the cue's dot */
    outer.animate([{ transform: `translate(${sx}px, ${sy}px)` }, { transform: `translate(${tx}px, ${sy}px)` }],
      { duration: ms, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
    inner.animate([
      { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: `translateY(${-hop}px) scale(.85)`, offset: .22, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: `translateY(${ty - sy}px) scale(${k})` }
    ], { duration: ms, fill: 'forwards' }).finished.then(() => { outer.remove(); show(); });
  };
  /* the dot appears at the end of the underline at .8s and finishes its hops at 1.9s; it rests briefly, then falls */
  const timer = setTimeout(fall, 2400);
  addEventListener('scroll', () => { if (!done && scrollY > 40) { clearTimeout(timer); done = true; word.classList.add('dot-gone'); show(); } }, { passive: true });
})();
