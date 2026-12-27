for (const player of document.querySelectorAll('[data-sort-player]')) {
  const frames = player.querySelectorAll('[data-sort-frame]');
  const controls = player.querySelector('.sort-controls');
  const [previous, toggle, next] = controls.querySelectorAll('button');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0,
    playing = !motion.matches,
    timer,
    visible = true;
  function schedule() {
    clearTimeout(timer);
    toggle.textContent = playing ? 'Pause' : 'Play';
    if (playing && visible && !document.hidden)
      timer = setTimeout(() => step(1), index === frames.length - 1 ? 3200 : 2100);
  }
  function step(delta) {
    frames[index].hidden = true;
    index = (index + delta + frames.length) % frames.length;
    frames[index].hidden = false;
    schedule();
  }
  previous.onclick = () => {
    playing = false;
    step(-1);
  };
  next.onclick = () => {
    playing = false;
    step(1);
  };
  toggle.onclick = () => {
    playing = !playing;
    schedule();
  };
  motion.addEventListener('change', () => {
    if (motion.matches) {
      playing = false;
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    visible = false;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(player);
  }
  controls.hidden = false;
  schedule();
}
