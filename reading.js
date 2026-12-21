(() => {
  const root = document.documentElement;
  const topLink = document.querySelector('.to-top');
  const chooser = document.querySelector('.switch');
  const rail = document.querySelector('.rail');
  const cue = document.querySelector('.read-cues');
  const timeline = document.querySelector('#timeline');
  const track = timeline?.querySelector('.track i');
  const steps = [...document.querySelectorAll('.stage')];
  const main = document.querySelector('.case-page main');
  const quiet = matchMedia('(prefers-reduced-motion:reduce)');
  if (chooser) {
    document.addEventListener('click', e => {
      if (!chooser.contains(e.target) || e.target.closest('a')) chooser.open = false;
    });
    document.addEventListener('focusin', e => {
      if (!chooser.contains(e.target)) chooser.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && chooser.open) {
        chooser.open = false;
        chooser.querySelector('summary').focus();
      }
    });
  }
  const viewer = document.querySelector('#viewer');
  if (viewer) {
    const img = viewer.querySelector('#viewer-img');
    const body = viewer.querySelector('.dlg-body');
    const zoom = document.createElement('button');
    zoom.type = 'button';
    const reset = () => {
      viewer.classList.remove('zoomed');
      zoom.textContent = 'Zoom +';
      body.scrollTo(0,0);
    };
    const toggle = () => {
      if (viewer.classList.contains('zoomed')) return reset();
      viewer.classList.add('zoomed');
      zoom.textContent = 'Fit −';
      body.scrollLeft = (body.scrollWidth - body.clientWidth) / 2;
    };
    viewer.querySelector('.dlg-bar').insertBefore(zoom,viewer.querySelector('[data-close]'));
    zoom.onclick = toggle;
    img.onclick = toggle;
    new MutationObserver(reset).observe(img,{attributes:true,attributeFilter:['src']});
    reset();
  }
  const bounded = n => Math.max(0, Math.min(1,n));
  let queued = false;
  function update(){
    queued = false;
    const vh = innerHeight;
    const extent = root.scrollHeight - vh;
    root.style.setProperty('--progress',bounded(scrollY/Math.max(1,extent)));
    topLink.hidden = scrollY < Math.min(1.5*vh,extent*.8) || scrollY < 80;
    if (!timeline) return;
    cue.classList.toggle('past',cue.getBoundingClientRect().bottom < 64);
    if (rail && rail.offsetHeight) {
      const overlap = rail.getBoundingClientRect().bottom - main.getBoundingClientRect().bottom;
      rail.style.clipPath = 'inset(0 0 '+ Math.max(0,overlap)+'px 0)';
      rail.inert = overlap >= rail.offsetHeight;
    }
    const rect = timeline.getBoundingClientRect();
    const compact = innerWidth<=900;
    let p = bounded((82-rect.top)/Math.max(1,rect.height*.53));
    if (compact) {
      const first=steps[0].getBoundingClientRect(),last=steps[steps.length-1].getBoundingClientRect();
      p = bounded((vh*.42-first.top-first.height/2)/(last.top-first.top));
    }
    const index = Math.round(p*(steps.length-1));
    if(track) track.style.transform='scaleX('+(quiet.matches?1:p)+')';
    steps.forEach((el,i)=>el.classList.toggle('is-active',i===index));
  }
  function schedule(){
    if(!queued){queued=true;requestAnimationFrame(update)}
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('pageshow',schedule);
  new ResizeObserver(schedule).observe(document.body);
  quiet.addEventListener('change',schedule);
  update();
})();
