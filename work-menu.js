/* Project switcher: each project shows a thumbnail and one line, and on desktop the menu opens on hover
   (click still works everywhere, so touch and keyboard users are unchanged). */
(() => {
  const root = (document.currentScript?.getAttribute('src') || '').replace(/work-menu\.js.*$/, '');
  const lines = { 'cps-connect': 'Capstone: students meet alumni', 'ai-mentor-bot': '0-to-1 AI interview coach', 'boston-cares': 'IA redesign for a nonprofit', 'colour': 'Startup MVP onboarding' };
  const keyOf = href => /cps-connect/.test(href) ? 'cps-connect' : /ai-mentor-bot/.test(href) ? 'ai-mentor-bot' : /boston-cares/.test(href) ? 'boston-cares' : /colour/.test(href) ? 'colour' : '';
  document.querySelectorAll('.work-menu a, .project-menu a').forEach(a => {
    const key = keyOf(a.getAttribute('href') || '') || keyOf(a.textContent.toLowerCase().replace(/\s+/g, '-'));
    if (!key || a.classList.contains('wm-item')) return;
    const name = a.textContent.trim();
    a.classList.add('wm-item');
    a.textContent = '';
    const img = new Image(60, 40);
    img.className = 'wm-thumb'; img.alt = ''; img.loading = 'lazy'; img.src = (window.WM_THUMBS || {})[key] || root + 'images/thumbs/' + key + '.webp';
    const text = document.createElement('span'); text.className = 'wm-text';
    const b = document.createElement('b'); b.textContent = name;
    const small = document.createElement('small'); small.textContent = lines[key];
    text.append(b, small); a.append(img, text);
  });
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const hover = (el, open, close, trigger) => {
    let t;
    el.addEventListener('mouseenter', () => { if (fine.matches) { clearTimeout(t); open(); } });
    el.addEventListener('mouseleave', () => { if (fine.matches) t = setTimeout(close, 200); });
    /* a click while it is already open from hovering keeps it open instead of closing it */
    trigger?.addEventListener('click', e => { if (fine.matches && el.dataset.hovered === '1') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  };
  document.querySelectorAll('.nav-work').forEach(w => {
    const btn = w.querySelector('.nav-work-toggle');
    hover(w, () => { w.classList.add('is-open'); btn?.setAttribute('aria-expanded', 'true'); w.dataset.hovered = '1'; },
      () => { w.classList.remove('is-open'); btn?.setAttribute('aria-expanded', 'false'); w.dataset.hovered = ''; }, btn);
  });
  document.querySelectorAll('details.switch').forEach(d => {
    hover(d, () => { d.open = true; d.dataset.hovered = '1'; }, () => { d.open = false; d.dataset.hovered = ''; }, d.querySelector('summary'));
  });
})();
