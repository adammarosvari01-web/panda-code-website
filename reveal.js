'use strict';
// Sections, cards and rows appear slowly, one after another, as they are scrolled to.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groups = [
    '.hero h1, .hero .lede, .hero .quick, .hero .meta, .hero .show',
    '.works h2, .works li',
    '.intro', '.features li', '.hw > div', '.explorer > div', '.compare .panel', 'tbody tr',
    '.steps li', '.setup > div', 'details', '.end > *', '.foot', '.card.usage',
  ];
  const watcher = new IntersectionObserver(entries => {
    // those that arrive together take turns
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--delay', Math.min(i, 6) * 0.14 + 's');
      e.target.classList.add('in'); watcher.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  for (const el of document.querySelectorAll(groups.join(', '))) {
    el.classList.add('reveal'); watcher.observe(el);
    // once it has arrived it is an ordinary element again, so hover effects behave
    el.addEventListener('animationend', e => { if (e.target === el && e.animationName === 'rise') el.classList.remove('reveal', 'in'); });
  }
  // keyboard users can jump to something that has not appeared yet
  addEventListener('focusin', e => { const hidden = e.target.closest('.reveal:not(.in)'); if (hidden) hidden.classList.add('in'); });
  // at the very bottom of the page, nothing may be left waiting
  addEventListener('scroll', () => { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) document.querySelectorAll('.reveal:not(.in)').forEach(el => el.classList.add('in')); }, { passive: true });
})();
