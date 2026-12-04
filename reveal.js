'use strict';
// Sections, cards and rows appear slowly, one after another, as they are scrolled to.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groups = [
    '.hero h1, .hero .lede, .hero .quick, .hero .meta, .hero .show',
    '.works h2, .works li',
    '.intro', '.features li', '.hw > div', '.explorer > div', '.compare .panel', 'tbody tr',
    '.steps li', '.setup > div', 'details', '.end > *', '.team li', '.foot', '.card.usage',
  ];
  const items = [...document.querySelectorAll(groups.join(', '))];
  for (const el of items) el.classList.add('reveal');
  // Positions are taken from the layout, which the sliding animation does not move, so nothing can flicker.
  const placeOf = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y - scrollY; };
  let waiting = false;
  function update() {
    waiting = false;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let turn = 0;
    for (const el of items) {
      const top = placeOf(el), bottom = top + el.offsetHeight, showing = Math.min(bottom, innerHeight) - Math.max(top, 0);
      if (showing <= 0) { if (!el.contains(document.activeElement)) el.classList.remove('in'); } // fully gone: ready to appear again
      else if (!el.classList.contains('in') && (showing >= Math.min(60, el.offsetHeight * 0.5) || atEnd)) {
        el.style.setProperty('--delay', Math.min(turn++, 6) * 0.14 + 's'); // those that arrive together take turns
        el.classList.add('in');
      }
    }
  }
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(update); } };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  addEventListener('load', soon);
  document.addEventListener('toggle', soon, true);
  // keyboard users can jump to something that has not appeared yet
  addEventListener('focusin', e => { const hidden = e.target.closest('.reveal:not(.in)'); if (hidden) hidden.classList.add('in'); });
  update();
})();
