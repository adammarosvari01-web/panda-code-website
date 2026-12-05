'use strict';
// Every panda on the site is drawn here, in black and white.
const POSES = ['head', 'sit', 'wink', 'sleep', 'cool', 'wow'];
// Shared shading, defined once for every panda on the page.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="pg-fur" cx=".45" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".68" stop-color="#f6f6f4"/><stop offset="1" stop-color="#c9c9c6"/></radialGradient>
<radialGradient id="pg-ink" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#34343a"/><stop offset=".7" stop-color="#121214"/><stop offset="1" stop-color="#050506"/></radialGradient>
</defs></svg>`);
// One eye. Both are built the same way around the middle of their patch, so they always look the same direction.
function eye(x, big) {
  const star = `M${x - 3.4} 52.2q.5 1.9 2.4 2.4q-1.9 .5-2.4 2.4q-.5-1.9-2.4-2.4q1.9-.5 2.4-2.4z`;
  return `<g class="ey"><circle fill="#fff" cx="${x}" cy="51" r="${big ? 10 : 9.2}"/><circle fill="#0b0b0d" cx="${x}" cy="51.4" r="${big ? 6.4 : 7.4}"/><circle fill="#fff" cx="${x + 2.6}" cy="48.2" r="3"/><path fill="#fff" d="${star}"/></g>`;
}
const closed = (x, up) => `<path fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" d="M${x - 7} ${up ? 53 : 49}q7 ${up ? -8 : 8} 14 0"/>`;
function pandaSVG(pose = 'head') {
  const eyes = pose === 'sleep' ? closed(43) + closed(77)
    : pose === 'wink' ? eye(43) + closed(77, true)
    : pose === 'cool' ? '<g><path fill="#050506" stroke="#fff" stroke-width="1.6" d="M26 43q16-5 31 0 1 17-15 17T26 43zM63 43q15-5 31 0-0 17-16 17T63 43z"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" d="M57 45q3-3 6 0M26 43l-9-3M94 43l9-3"/><path fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".75" d="M33 47l7 7M70 47l7 7"/></g>'
    : eye(43, pose === 'wow') + eye(77, pose === 'wow');
  const mouth = pose === 'wow' ? '<ellipse fill="#0b0b0d" cx="60" cy="84" rx="5.6" ry="7"/><ellipse fill="#8d8d8a" cx="60" cy="87" rx="3.4" ry="2.4"/>'
    : pose === 'sleep' ? '<path fill="none" stroke="#111114" stroke-width="2.8" stroke-linecap="round" d="M60 74v5M53 80q7 5 14 0"/>'
    : '<path fill="#161619" stroke="#111114" stroke-width="2.4" stroke-linejoin="round" d="M49 79Q55 81 60 78.500Q65 81 71 79Q69.500 93 60 93Q50.500 93 49 79Z"/><path fill="#c4c4c0" d="M53.500 89Q55 83.500 60 85.500Q65 83.500 66.500 89Q64 92 60 92Q56 92 53.500 89Z"/><path stroke="#111114" stroke-width="2.6" stroke-linecap="round" d="M60 74v4.500"/>';
  const body = pose === 'sit' ? '<ellipse class="rim" fill="url(#pg-ink)" cx="60" cy="128" rx="43" ry="34"/><ellipse fill="url(#pg-fur)" cx="60" cy="129" rx="27" ry="27"/><ellipse class="rim" fill="url(#pg-ink)" cx="23" cy="119" rx="11" ry="23" transform="rotate(24 23 119)"/><g class="wave"><ellipse class="rim" fill="url(#pg-ink)" cx="97" cy="119" rx="11" ry="23" transform="rotate(-24 97 119)"/></g>'
    + [31, 89].map(x => `<ellipse class="rim" fill="url(#pg-ink)" cx="${x}" cy="154" rx="19" ry="13"/><ellipse fill="#cfcfcb" cx="${x}" cy="157" rx="8" ry="5.500"/><circle fill="#cfcfcb" cx="${x - 8}" cy="149" r="2.600"/><circle fill="#cfcfcb" cx="${x}" cy="146.500" r="2.600"/><circle fill="#cfcfcb" cx="${x + 8}" cy="149" r="2.600"/>`).join('') : '';
  const ear = x => `<g class="er ${x < 60 ? 'l' : 'r'}"><circle class="rim" fill="url(#pg-ink)" cx="${x}" cy="23" r="18"/><circle fill="#2c2c31" cx="${x + (x < 60 ? 2.5 : -2.5)}" cy="25.5" r="8.5"/></g>`;
  const patch = side => `<path fill="url(#pg-ink)" d="M43 34C54 33 59 42 56 52C53 63 43 72 32 69C23 66 23 55 28 46C32 39 36 35 43 34Z"${side ? ' transform="translate(120 0) scale(-1 1)"' : ''}/>`;
  return `<svg class="pd" viewBox="0 0 120 ${pose === 'sit' ? 170 : 108}" aria-hidden="true" style="--d:-${(Math.random() * 9).toFixed(2)}s">${body}<g class="hd ${pose}">${ear(26)}${ear(94)}<path class="rim" fill="url(#pg-fur)" d="M60 11C91 11 112 33 112 61C112 87 90 103 60 103C30 103 8 87 8 61C8 33 29 11 60 11Z"/><ellipse fill="#000" opacity=".13" cx="26" cy="77" rx="10" ry="6"/><ellipse fill="#000" opacity=".13" cx="94" cy="77" rx="10" ry="6"/>${patch(false)}${patch(true)}${eyes}<path fill="url(#pg-ink)" d="M60 64C66 64 70 66 69 69C67.500 72.500 63 75 60 75C57 75 52.500 72.500 51 69C50 66 54 64 60 64Z"/><ellipse fill="#fff" opacity=".45" cx="56.5" cy="66.8" rx="3" ry="1.4"/>${mouth}</g>${pose === 'sleep' ? '<g class="zz" fill="#fff" font-family="sans-serif" font-weight="800"><text x="98" y="24" font-size="15">z</text><text x="108" y="12" font-size="11">z</text></g>' : ''}</svg>`;
}
for (const el of document.querySelectorAll('[data-panda]')) el.innerHTML = pandaSVG(el.dataset.panda);
// a whole row of them
for (const row of document.querySelectorAll('[data-crowd]')) {
  row.setAttribute('aria-hidden', 'true');
  row.innerHTML = Array.from({ length: +row.dataset.crowd }, (_, i) => `<span style="--i:${i};--s:${[1, .78, .9, 1.12, .7][i % 5]}">${pandaSVG(POSES[(i * 5 + 2) % POSES.length])}</span>`).join('');
}
// poke a panda and it jumps for joy
document.addEventListener('click', e => {
  const panda = e.target.closest('.sitter, .mark, .mini, .face')?.querySelector('.pd');
  if (!panda) return;
  panda.classList.remove('joy'); panda.getBoundingClientRect(); panda.classList.add('joy');
});
// a soft blob of light that drifts after the mouse
if (matchMedia('(pointer: fine)').matches) {
  const blob = document.createElement('div'); blob.className = 'blob'; blob.setAttribute('aria-hidden', 'true'); document.body.append(blob);
  addEventListener('pointermove', e => { blob.style.translate = `${e.clientX}px ${e.clientY}px`; blob.classList.add('on'); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => blob.classList.remove('on'));
}
