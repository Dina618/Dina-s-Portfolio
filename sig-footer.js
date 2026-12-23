/* Signature footer: plays once in view, copies the email, and rewrites the signature on click. */
(() => {
  const root = document.querySelector('.sf');
  if (!root) return;
  const paths = [...root.querySelectorAll('.sf-sign path')];
  const measure = () => paths.forEach(p => p.style.setProperty('--l', Math.ceil(p.getTotalLength()) + 1 + 'px'));
  measure();
  new IntersectionObserver((entries, io) => {
    if (entries.some(e => e.isIntersecting)) { root.classList.add('is-in'); io.disconnect(); }
  }, { threshold: .2 }).observe(root);
  /* click the signature: write it again */
  root.querySelector('.sf-sign')?.addEventListener('click', () => {
    paths.forEach(p => { p.style.animation = 'none'; p.getBoundingClientRect(); });
    paths.forEach((p, i) => { p.style.animation = i ? 'sfWrite .3s 1.75s ease-out both, sfDotPop .5s 1.85s cubic-bezier(.2,1.6,.3,1) both' : 'sfWrite 1.7s cubic-bezier(.55,.1,.35,1) both'; });
  });
  /* copy the email; fall back to opening the mail app */
  const copy = root.querySelector('.sf-copy'), status = root.querySelector('.sf-sr');
  let t;
  copy?.addEventListener('click', async () => {
    const email = copy.dataset.email;
    try { await navigator.clipboard.writeText(email); }
    catch { location.href = 'mailto:' + email; return; }
    copy.classList.add('is-copied'); status.textContent = 'Email address copied';
    clearTimeout(t); t = setTimeout(() => { copy.classList.remove('is-copied'); status.textContent = ''; }, 2200);
  });
})();
