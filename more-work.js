/* Shows the "Up next" pill after the reader is past the middle of the case study,
   and hides it again once the More work section itself is in view. */
(() => {
  const main = document.querySelector('main');
  const first = document.querySelector('.next-feature');
  if (!main || !first) return;
  const name = first.querySelector('h3')?.childNodes[0]?.textContent.trim() || 'Next project';
  const pill = document.createElement('a');
  pill.className = 'up-next';
  pill.href = first.getAttribute('href');
  pill.innerHTML = '<small>Up next</small><b></b><span aria-hidden="true">→</span>';
  pill.querySelector('b').textContent = name;
  document.body.appendChild(pill);
  let queued = false;
  function update() {
    queued = false;
    const vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    const past = max > 0 && scrollY / max > .45;
    const endInView = main.getBoundingClientRect().bottom < vh * 1.05;
    pill.classList.toggle('is-shown', past && !endInView);
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
