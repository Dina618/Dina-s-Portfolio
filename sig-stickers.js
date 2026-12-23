/* Footer stickers: six original stickers drawn in code (no outside art), slapped onto the signature
   as the pen passes. Drag them anywhere (they tilt with the throw), double-click or press Escape to
   send one home, arrow keys to move. Clicking the signature writes it again and resets them. */
(() => {
  const stage = document.querySelector('.sf .sf-stage-in');
  const root = document.querySelector('.sf');
  if (!stage || !root) return;
  const INK = '#2a2530', CREAM = '#f4efe6', CUT = '#fbf7ef', ORANGE = '#d35c32', INDIGO = '#5b5bd6';
  /* each: label, home x/y in % of the signature box, width in % of it, tilt, whether phones show it, art */
  const STICKERS = [
    { label: '0 to 1 burst', x: 9, y: 30, w: 11, r: -12, small: [12, 22], shape: burst(), art: `
      ${burst(CREAM)}
      <text x="60" y="70" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-weight="600" font-size="30" fill="${INK}">0<tspan fill="${ORANGE}">→</tspan>1</text>` },
    { label: 'Light bulb sticker, ideas', x: 27, y: 3, w: 10, r: 10, shape: bulbShape(), art: `
      <circle cx="60" cy="50" r="34" fill="#f1c86b"/>
      <circle cx="60" cy="50" r="24" fill="#f7dc9a"/>
      <path d="M48 46 Q60 62 72 46" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M52 64 L52 78 M68 64 L68 78" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <rect x="44" y="80" width="32" height="20" rx="6" fill="${INK}"/>
      <path d="M48 87 H72 M48 93 H72" stroke="${CREAM}" stroke-width="2.5" opacity=".55"/>
      <path d="M96 22 L104 16 M100 40 L110 40 M24 22 L16 16 M20 40 L10 40" stroke="${CREAM}" stroke-width="4" stroke-linecap="round"/>` },
    { label: 'Speech bubble sticker saying hi', x: 51, y: 12, w: 10, r: 7, small: [54, 4], shape: bubble(), art: `
      ${bubble(INDIGO)}
      <text x="60" y="66" text-anchor="middle" font-family="'Instrument Serif', Georgia, serif" font-style="italic" font-size="40" fill="${CREAM}">hi!</text>` },
    { label: 'Pen nib sticker, design', x: 67, y: 49, w: 9.5, r: -22, shape: nib(), art: `
      ${nib('#b9b3f2')}
      <path d="M60 22 L60 70" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="60" cy="74" r="6" fill="${INK}"/>
      <path d="M38 96 H82 L78 108 H42 Z" fill="${INK}"/>` },
    { label: 'Sticky note sticker, research', x: 83, y: 24, w: 9.5, r: 9, shape: '<path d="M18 16 H102 V82 L80 104 H18 Z"/>', art: `
      <path d="M18 16 H102 V82 L80 104 H18 Z" fill="#f4e19c"/>
      <path d="M80 104 L80 82 H102 Z" fill="#dcc574"/>
      <rect x="46" y="8" width="28" height="14" rx="2" fill="${ORANGE}" opacity=".85" transform="rotate(-6 60 15)"/>
      <path d="M32 42 H88 M32 56 H82 M32 70 H64" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".75"/>
      <circle cx="74" cy="70" r="7" fill="none" stroke="${ORANGE}" stroke-width="3.5"/>
      <path d="M79 75 L86 82" stroke="${ORANGE}" stroke-width="3.5" stroke-linecap="round"/>` },
    { label: 'Orange dot smiley sticker', x: 96, y: 56, w: 9, r: -8, small: [84, 14], shape: '<circle cx="60" cy="60" r="46"/>', art: `
      <circle cx="60" cy="60" r="46" fill="${ORANGE}"/>
      <ellipse cx="46" cy="52" rx="5" ry="8" fill="${CREAM}"/>
      <ellipse cx="74" cy="52" rx="5" ry="8" fill="${CREAM}"/>
      <path d="M40 68 Q60 88 80 68" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="34" cy="70" r="6" fill="#ef8a63" opacity=".8"/><circle cx="86" cy="70" r="6" fill="#ef8a63" opacity=".8"/>` },
  ];
  function burst(fill) {
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 41 : 54;
      pts.push((60 + Math.cos(a) * rr).toFixed(1) + ' ' + (60 + Math.sin(a) * rr).toFixed(1));
    }
    return `<path d="M${pts.join('L')}Z"${fill ? ` fill="${fill}"` : ''}/>`;
  }
  function bubble(fill) { return `<path d="M24 22H96A14 14 0 0 1 110 36V70A14 14 0 0 1 96 84H56L34 102L38 84H24A14 14 0 0 1 10 70V36A14 14 0 0 1 24 22Z"${fill ? ` fill="${fill}"` : ''}/>`; }
  function nib(fill) { return `<path d="M60 8 C76 30 86 52 84 74 C83 86 76 94 70 96 H50 C44 94 37 86 36 74 C34 52 44 30 60 8 Z"${fill ? ` fill="${fill}"` : ''}/>`; }
  function bulbShape() { return '<circle cx="60" cy="50" r="34"/><rect x="44" y="64" width="32" height="36" rx="6"/>'; }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = () => root.getBoundingClientRect().width <= 760;
  const homeOf = s => (narrow() && s.small) ? { x: s.small[0], y: s.small[1] } : { x: s.x, y: s.y };
  const layer = document.createElement('div');
  layer.className = 'sf-stickers';
  stage.appendChild(layer);
  let top = 10;
  const items = STICKERS.map((s, i) => {
    const el = document.createElement('div');
    el.className = 'sf-st' + (s.small ? ' is-small' : '');
    const h0 = homeOf(s);
    el.style.cssText = `left:${h0.x}%;top:${h0.y}%;width:${s.w}%;--r:${s.r}deg;--at:${(1.05 + 1.7 * Math.pow(s.x / 100, .92) + .08).toFixed(2)}s`;
    el.innerHTML = `<button type="button" class="sf-st-btn" aria-label="${s.label}. Drag, or use the arrow keys, to move it. Escape puts it back.">
      <span class="sf-st-slap"><span class="sf-st-lift"><svg viewBox="-6 -6 132 132" aria-hidden="true" focusable="false">
        <g fill="${CUT}" stroke="${CUT}" stroke-width="11" stroke-linejoin="round">${s.shape}</g>${s.art}</svg></span></span></button>`;
    layer.appendChild(el);
    return { s, el, btn: el.querySelector('button'), x: h0.x, y: h0.y };
  });
  const place = it => { it.el.style.left = it.x + '%'; it.el.style.top = it.y + '%'; };
  const wiggle = (it, frames, ms) => { if (!reduce.matches) it.el.querySelector('.sf-st-lift').animate(frames, { duration: ms, easing: 'cubic-bezier(.3,1.4,.4,1)' }); };
  const slap = [{ transform: 'scale(1.14)' }, { transform: 'scale(.93,1.04)', offset: .4 }, { transform: 'scale(1.02,.98)', offset: .7 }, { transform: 'none' }];
  const shake = [{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.1)', offset: .3 }, { transform: 'rotate(9deg)', offset: .6 }, { transform: 'none' }];
  const home = it => { const h = homeOf(it.s); it.x = h.x; it.y = h.y; place(it); wiggle(it, slap, 420); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  items.forEach(it => {
    let d = null;
    it.btn.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      const r = stage.getBoundingClientRect();
      it.btn.setPointerCapture(e.pointerId);
      d = { id: e.pointerId, sx: it.x, sy: it.y, px: e.clientX, py: e.clientY, lx: e.clientX, t: performance.now(), tilt: 0, w: r.width, h: r.height, went: false };
      it.el.style.zIndex = ++top;
    });
    it.btn.addEventListener('pointermove', e => {
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.px, dy = e.clientY - d.py;
      if (!d.went && Math.hypot(dx, dy) < 4) return;
      if (!d.went) it.el.classList.add('is-drag');
      d.went = true;
      it.x = clamp(d.sx + dx / d.w * 100, 1, 99);
      it.y = clamp(d.sy + dy / d.h * 100, -140, 92);
      place(it);
      const now = performance.now(), v = (e.clientX - d.lx) / Math.max(1, now - d.t);
      d.tilt = d.tilt * .75 + clamp(v * 22, -24, 24) * .25; d.lx = e.clientX; d.t = now;
      it.el.style.setProperty('--tilt', d.tilt.toFixed(2) + 'deg');
    });
    const up = e => {
      if (!d || d.id !== e.pointerId) return;
      const went = d.went; d = null;
      it.el.classList.remove('is-drag'); it.el.style.setProperty('--tilt', '0deg');
      wiggle(it, went ? slap : shake, went ? 420 : 520);
    };
    it.btn.addEventListener('pointerup', up);
    it.btn.addEventListener('pointercancel', up);
    it.btn.addEventListener('dblclick', () => home(it));
    it.btn.addEventListener('keydown', e => {
      const step = e.shiftKey ? 6 : 2;
      const go = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (go) { e.preventDefault(); it.x = clamp(it.x + go[0], 1, 99); it.y = clamp(it.y + go[1], -140, 92); place(it); it.el.style.zIndex = ++top; }
      else if (e.key === 'Escape' || e.key === 'Home') { e.preventDefault(); home(it); }
    });
  });
  /* writing the signature again sends every sticker home and slaps them back down */
  root.querySelector('.sf-sign')?.addEventListener('click', () => {
    items.forEach(it => {
      const h = homeOf(it.s); it.x = h.x; it.y = h.y; place(it);
      const slapEl = it.el.querySelector('.sf-st-slap');
      slapEl.style.animation = 'none'; slapEl.getBoundingClientRect();
      slapEl.style.animation = `sfSlap .62s ${(1.7 * Math.pow(it.s.x / 100, .92) + .08).toFixed(2)}s cubic-bezier(.3,1.5,.4,1) both`;
    });
  });
})();
