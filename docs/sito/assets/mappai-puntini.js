/* Navigazione a puntini: segna la sezione in vista (aria-current) mentre si scorre. */
(() => {
  const nav = document.querySelector('.pv-dots');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a')];
  const items = links.map(a => ({ a, sec: document.getElementById(a.getAttribute('href').split('#')[1]) })).filter(x => x.sec);
  let tick = false;
  const update = () => {
    tick = false;
    const line = window.innerHeight * 0.4;
    let current = null;
    items.forEach(x => { if (x.sec.getBoundingClientRect().top <= line) current = x; });
    items.forEach(x => { if (x !== current) x.a.removeAttribute('aria-current'); else x.a.setAttribute('aria-current', 'true'); });
  };
  window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
