'use strict';
const $ = id => document.getElementById(id);
const holes = Array.from({ length: 9 }, (_, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'hole'; b.setAttribute('aria-label', `Hole ${i + 1}, empty`); b.innerHTML = pandaSVG(POSES[i % POSES.length].replace('sit', 'head')); $('holes').append(b);
  b.addEventListener('click', () => { if (!b.classList.contains('up')) return; hide(b); $('score').textContent = ++score; });
  return b;
});
let score = 0, left = 0, clock, popper;
let best = 0;
try { best = +localStorage.getItem('pandaBest') || 0; } catch { } // storage can be blocked $('best').textContent = best;
const hide = b => { clearTimeout(b.timer); b.classList.remove('up'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace('panda!', 'empty')); };
function pop() {
  const free = holes.filter(h => !h.classList.contains('up')), b = free[Math.floor(Math.random() * free.length)];
  if (b) { b.classList.add('up'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace('empty', 'panda!')); b.timer = setTimeout(() => hide(b), 700 + left * 20); }
  popper = setTimeout(pop, 300 + left * 18);
}
$('start').addEventListener('click', () => {
  if (left > 0) return;
  holes.forEach(hide); score = 0; left = 30; $('score').textContent = 0; $('time').textContent = left; $('start').textContent = 'Playing'; pop();
  clock = setInterval(() => {
    $('time').textContent = --left;
    if (left > 0) return;
    clearInterval(clock); clearTimeout(popper); holes.forEach(hide); $('start').textContent = 'Play again';
    if (score > best) { best = score; try { localStorage.setItem('pandaBest', best); } catch { } $('best').textContent = best; }
  }, 1000);
});
// holes show a sleepy hello before the game starts
holes[4].classList.add('up'); setTimeout(() => { if (!left) hide(holes[4]); }, 2500);
