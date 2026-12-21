(() => {
  const demo = document.querySelector('.flow-demo');
  const phone = demo.querySelector('.flow-phone');
  const screens = [...phone.querySelectorAll('img')];
  const play = demo.querySelector('.play-flow');
  const next = demo.querySelector('.step-flow');
  const caption = demo.querySelector('.flow-step');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Coordinates are percentages of the original Figma screens.
  const steps = [
    [0, 50, 93.7, 'Create a post', 'Open the post composer'],
    [1, 88.5, 7.5, 'Share a photo', 'Preview sharing the photo'],
    [0, 91.2, 6.2, 'Check activity', 'Open notifications'],
    [2, 6, 7.4, 'Notifications', 'Return to the feed']
  ];
  let index = 0, timer, inView = false, playing = !reduce.matches;
  function render() {
    const [image,x,y,title,action] = steps[index];
    screens.forEach((screen,i) => screen.classList.toggle('showing', i === image));
    const mark = phone.querySelector('.tap-mark');
    mark.style.left = x + '%';
    mark.style.top = y + '%';
    phone.setAttribute('aria-label', 'COLOUR preview · ' + action);
    caption.textContent = title;
    play.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
    play.querySelector('path').setAttribute('d', playing ? 'M5 3H8V17H5Z M12 3H15V17H12Z' : 'M5 3L17 10L5 17Z');
  }
  function cancel() {
    clearTimeout(timer);
    phone.classList.remove('tapping');
  }
  function advance(manual) {
    if (phone.classList.contains('tapping')) return;
    cancel();
    if (manual) playing = false;
    if (!reduce.matches) phone.classList.add('tapping');
    timer = setTimeout(() => {
      index = (index + 1) % steps.length;
      if (index === 0) playing = false;
      render();
      schedule();
    }, reduce.matches ? 0 : manual ? 185 : 440);
  }
  function schedule() {
    cancel();
    if (inView && playing && !document.hidden) timer = setTimeout(() => advance(false), 1750);
  }
  play.addEventListener('click', () => {
    playing = !playing;
    render();
    schedule();
  });
  for (const el of [phone,next]) el.addEventListener('click', () => advance(true));
  demo.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    playing = false;
    index = (index + (event.key === 'ArrowLeft' ? -1 : 1) + steps.length) % steps.length;
    render();
    schedule();
  });
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change', () => { playing = false; render(); schedule(); });
  render();
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .5;
    schedule();
  }, { threshold: .5 }).observe(phone);
})();
