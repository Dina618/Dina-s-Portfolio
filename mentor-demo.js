/* AI Mentor Bot hero demo: the mock-interview flow, played step by step or tapped through.
   Built on the COLOUR demo (colour-demo.css); tall screens scroll to the part being tapped. */
(() => {
  const demo = document.querySelector('.flow-demo');
  if (!demo) return;
  const phone = demo.querySelector('.flow-phone');
  const screens = [...phone.querySelectorAll('img')];
  const play = demo.querySelector('.play-flow');
  const next = demo.querySelector('.step-flow');
  const caption = demo.querySelector('.flow-step');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  /* [screen, tap x %, tap y %, scroll %, caption, what the tap does] — positions are of the visible screen */
  const steps = [
    [0, 30, 60.3, 0, 'Mock interview home', 'Start an interview'],
    [1, 50, 29.6, 0, 'Paste a job link', 'Paste the job link'],
    [2, 50, 91, 100, 'AI tailors the session', 'Begin the interview'],
    [3, 86, 93.6, 0, 'Question 1 on video', 'Go to the next question'],
    [4, 39, 93.7, 0, 'Question 2, recording', 'Turn the camera off'],
    [5, 90, 8.9, 0, 'Camera off, still answering', 'Finish the interview'],
    [6, 30, 54.8, 0, 'Score and feedback', 'Share the report'],
    [7, 85, 95.5, 0, 'Share your progress', 'Close and try a low score'],
    [8, 50, 82.5, 40.1, 'Low score: meet a mentor', 'Connect with a mentor'],
    [9, 73.6, 87, 0, 'Connect via WeChat', 'Start over']
  ];
  let index = 0, timer, inView = false, playing = !reduce.matches;
  function render() {
    const [image, x, y, pos, title, action] = steps[index];
    screens.forEach((screen, i) => screen.classList.toggle('showing', i === image));
    const img = screens[image];
    if (img.classList.contains('tall')) {
      img.style.transition = 'none'; img.style.objectPosition = '50% 0%';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        img.style.transition = reduce.matches ? 'none' : ''; img.style.objectPosition = '50% ' + pos + '%';
      }));
    }
    const mark = phone.querySelector('.tap-mark');
    mark.style.left = x + '%';
    mark.style.top = y + '%';
    phone.setAttribute('aria-label', 'AI Mentor Bot preview, step ' + (index + 1) + ' of ' + steps.length + ': ' + action);
    caption.textContent = title;
    play.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
    play.querySelector('path').setAttribute('d', playing ? 'M5 3H8V17H5Z M12 3H15V17H12Z' : 'M5 3L17 10L5 17Z');
  }
  function cancel() { clearTimeout(timer); phone.classList.remove('tapping'); }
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
    const tall = steps[index][3] > 0;
    if (inView && playing && !document.hidden) timer = setTimeout(() => advance(false), tall ? 2600 : 1900);
  }
  play.addEventListener('click', () => { playing = !playing; render(); schedule(); });
  for (const el of [phone, next]) el.addEventListener('click', () => advance(true));
  demo.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    playing = false;
    index = (index + (event.key === 'ArrowLeft' ? -1 : 1) + steps.length) % steps.length;
    render(); schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reduce.addEventListener('change', () => { playing = false; render(); schedule(); });
  render();
  new IntersectionObserver(([entry]) => { inView = entry.intersectionRatio >= .5; schedule(); }, { threshold: .5 }).observe(phone);
})();
