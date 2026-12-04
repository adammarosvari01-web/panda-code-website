'use strict';
// Sections, cards and rows appear slowly, one after another, as they are scrolled to.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const groups = [
    '.hero h1, .hero .lede, .hero .quick, .hero .meta, .hero .show',
    '.works h2, .works li',
    '.intro', '.features li', '.hw > div', '.explorer > div', '.compare .panel', 'tbody tr',
    '.steps li', '.setup > div', 'details', '.end > *', '.team li', '.foot', '.card.usage',
  ];
  const watcher = new IntersectionObserver(entries => {
    // those that arrive together take turns
    entries.filter(e => e.isIntersecting && !e.target.classList.contains('in')).forEach((e, i) => {
      e.target.style.setProperty('--delay', Math.min(i, 6) * 0.14 + 's');
      e.target.classList.add('in');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  // Once something is well off the screen it is reset, so it appears again next time. The wide margin
  // is larger than the distance it slides, so an element at the edge can never flicker.
  const leaver = new IntersectionObserver(entries => {
    for (const e of entries) if (!e.isIntersecting && !e.target.contains(document.activeElement)) e.target.classList.remove('in');
  }, { rootMargin: '90px 0px 90px 0px' });
  for (const el of document.querySelectorAll(groups.join(', '))) {
    el.classList.add('reveal'); watcher.observe(el); leaver.observe(el);
  }
  // keyboard users can jump to something that has not appeared yet
  addEventListener('focusin', e => { const hidden = e.target.closest('.reveal:not(.in)'); if (hidden) hidden.classList.add('in'); });
  // at the very bottom of the page, nothing may be left waiting
  addEventListener('scroll', () => { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) document.querySelectorAll('.reveal:not(.in)').forEach(el => el.classList.add('in')); }, { passive: true });
})();
