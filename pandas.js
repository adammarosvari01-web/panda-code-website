'use strict';
// Every panda on the site is drawn here, in black and white.
const POSES = ['head', 'sit', 'wink', 'sleep', 'cool', 'wow'];
function pandaSVG(pose = 'head') {
  const eyes = pose === 'sleep' ? '<path class="ln w" d="M36 49q7 6 14 0M70 49q7 6 14 0"/>'
    : pose === 'wink' ? '<circle class="w" cx="44" cy="48" r="5"/><circle class="pu" cx="44" cy="48" r="2.4"/><path class="ln w" d="M70 49q7-8 14 0"/>'
    : pose === 'cool' ? '<path d="M26 40h30v10q-3 9-15 9t-15-9zM64 40h30v10q-3 9-15 9t-15-9z"/><path class="ln" d="M24 43h72"/><path class="ln w" d="M32 45l8 8M70 45l8 8"/>'
    : `<circle class="w" cx="44" cy="48" r="${pose === 'wow' ? 7 : 5}"/><circle class="w" cx="76" cy="48" r="${pose === 'wow' ? 7 : 5}"/><circle class="pu" cx="44" cy="48" r="2.6"/><circle class="pu" cx="76" cy="48" r="2.6"/>`;
  const mouth = pose === 'wow' ? '<ellipse cx="60" cy="77" rx="7" ry="9"/>' : '<path class="ln" d="M50 73q10 11 20 0"/>';
  const body = pose === 'sit' ? '<ellipse class="o" cx="60" cy="128" rx="46" ry="34"/><ellipse class="w o" cx="60" cy="124" rx="28" ry="25"/><ellipse class="o" cx="25" cy="153" rx="19" ry="13"/><ellipse class="o" cx="95" cy="153" rx="19" ry="13"/>' : '';
  return `<svg class="pd" viewBox="0 0 120 ${pose === 'sit' ? 170 : 108}" aria-hidden="true">${body}<circle class="o" cx="27" cy="24" r="18"/><circle class="o" cx="93" cy="24" r="18"/><ellipse class="w o" cx="60" cy="56" rx="50" ry="46"/><ellipse cx="41" cy="50" rx="14" ry="18" transform="rotate(35 41 50)"/><ellipse cx="79" cy="50" rx="14" ry="18" transform="rotate(-35 79 50)"/>${eyes}<ellipse cx="60" cy="66" rx="7" ry="5"/>${mouth}</svg>`;
}
for (const el of document.querySelectorAll('[data-panda]')) el.innerHTML = pandaSVG(el.dataset.panda);
// a whole row of them
for (const row of document.querySelectorAll('[data-crowd]')) {
  row.setAttribute('aria-hidden', 'true');
  row.innerHTML = Array.from({ length: +row.dataset.crowd }, (_, i) => `<span style="--i:${i};--s:${[1, .78, .9, 1.12, .7][i % 5]}">${pandaSVG(POSES[(i * 5 + 2) % POSES.length])}</span>`).join('');
}

// every panda on the page watches the pointer
let looking = false;
addEventListener('pointermove', e => {
  if (looking || matchMedia('(prefers-reduced-motion: reduce)').matches) return; looking = true;
  requestAnimationFrame(() => {
    looking = false;
    for (const svg of document.querySelectorAll('.pd')) {
      const b = svg.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue;
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), far = Math.hypot(dx, dy) || 1, r = Math.min(1, far / 160) * 1.8;
      for (const p of svg.querySelectorAll('.pu')) p.style.transform = `translate(${dx / far * r}px, ${dy / far * r}px)`;
    }
  });
});
