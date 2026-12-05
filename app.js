'use strict';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));

const sessions = [
  { chip: 'Flaky test', ask: 'the invoice test is flaky — find and fix it', lines: [
    ['step', '· reads 14 files, traces billing/invoice.ts → tests/invoice.test.ts'],
    ['good', '✓ root cause: a shared clock mocked across tests leaks into the retry queue'],
    ['step', '· patches 2 files, adds an isolation guard in setup.ts'],
    ['bad', '! first run: 1 failure — assertion order depended on test execution order'],
    ['step', '· rewrites the expectation to be order-independent, re-runs'],
    ['done', '✓ all 48 tests pass  ·  ✓ build clean  ·  fix ready to commit']] },
  { chip: 'Crashing script', ask: 'shop.py crashes, fix it', lines: [
    ['step', '· runs python3 shop.py, reads the traceback'],
    ['good', '✓ root cause: one item uses "quantity" where the code reads "qty"'],
    ['step', '· fixes the data in shop.py, runs it again'],
    ['done', '✓ script runs  ·  total prints correctly']] },
  { chip: 'Dark mode', ask: 'add a dark mode switch', lines: [
    ['step', '· searches for the theme colours, reads app.js and style.css'],
    ['good', '✓ plan: colours become variables, one button flips them'],
    ['step', '· edits 2 files, previews the page'],
    ['bad', '! preview: the footer text is too faint in dark mode'],
    ['step', '· raises the contrast, previews again'],
    ['done', '✓ switch works  ·  ✓ nothing measured is wrong']] },
];
let turn = 0;
function row(kind) { const d = document.createElement('div'); d.className = kind; $('log').append(d); return d; }
// the panda on top watches the session and reacts to it
let face = 'head';
function mood(pose, jump) {
  const seat = document.querySelector('.sitter');
  if (pose !== face) seat.innerHTML = pandaSVG(face = pose);
  if (jump) seat.querySelector('.pd').classList.add('joy');
}
async function play(n) {
  const mine = ++turn, s = sessions[n];
  $('log').replaceChildren();
  mood('head');
  const ask = row('ask typing'), name = document.createElement('b'), words = document.createElement('span');
  name.textContent = '❯ panda-code'; ask.append(name, words);
  const quoted = `"${s.ask}"`;
  for (let i = 1; i <= quoted.length; i++) { words.textContent = quoted.slice(0, i); await sleep(28); if (mine !== turn) return; }
  ask.classList.remove('typing');
  // every line is typed out too
  for (const [kind, text] of s.lines) {
    await sleep(220); if (mine !== turn) return;
    const line = row(kind + ' typing');
    for (let i = 2; i < text.length + 2; i += 2) { line.textContent = text.slice(0, i); $('log').scrollTop = $('log').scrollHeight; await sleep(14); if (mine !== turn) return; }
    line.classList.remove('typing');
    if (kind === 'bad') mood('wow');
    else if (kind === 'good') mood('head', true);
    else if (kind === 'done') mood('wink', true);
  }
}
// the sessions take turns every 10 seconds; typing starts again each time the terminal comes back into view
let shown = 0, timer = 0, paused = calm; // with reduced motion the examples wait for the button
const label = () => { $('pause').textContent = paused ? 'Play' : 'Pause'; };
$('pause').addEventListener('click', () => { paused = !paused; label(); if (!paused) play(shown = (shown + 1) % sessions.length); });
label();
new IntersectionObserver(seen => {
  const visible = seen[seen.length - 1].isIntersecting;
  if (!visible) { clearInterval(timer); timer = 0; return; }
  if (timer) return;
  if (!paused || !$('log').childElementCount) play(shown);
  timer = setInterval(() => { if (!paused && !document.hidden) play(shown = (shown + 1) % sessions.length); }, 10000);
}).observe($('log'));

const raw = 'https://raw.githubusercontent.com/adammarosvari01-web/panda-code/main/';
const systems = [
  { name: 'Linux', line: `curl -fsSL ${raw}get-panda.sh | sh`, after: 'Needs Node.js 20.3 or newer. Then open a new terminal and type pandacode.' },
  { name: 'macOS', line: `curl -fsSL ${raw}get-panda.sh | sh`, after: 'Needs Node.js 20.3 or newer. Then open a new terminal and type pandacode.' },
  { name: 'Windows', line: 'npm install -g github:adammarosvari01-web/panda-code', after: 'Needs Node.js 20.3 or newer and Git. Then open a new terminal and type pandacode. If PowerShell says running scripts is disabled, use Command Prompt for both. If you installed panda.exe before, delete the %LOCALAPPDATA%\\Programs\\PandaCode folder so the old copy does not run instead.' },
];
let current;
function choose(s) { current = s; $('line').textContent = s.line; $('after').textContent = s.after; $('copy').textContent = 'Copy command'; for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.textContent === s.name); }
for (const s of systems) { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.addEventListener('click', () => choose(s)); $('tabs').append(b); }
const agent = navigator.userAgent;
choose(systems[/Windows/.test(agent) ? 2 : /Macintosh|Mac OS X/.test(agent) ? 1 : 0]);
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(current.line); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('line')); $('copy').textContent = 'Selected, press Ctrl+C'; }
  setTimeout(() => { $('copy').textContent = 'Copy command'; }, 2500);
});

/* what fits: roughly 0.65 GB per billion parameters at 4-bit, plus room for the conversation */
function fit() {
  const v = +$('vram').value, size = Math.max(2, Math.round((v - 2.5) / .65));
  $('gb').textContent = v + ' GB';
  $('size').textContent = `Models up to about ${size} billion parameters`;
  const [pose, text] = v <= 6 ? ['sleep', 'Small models. Good for short questions and small edits.'] : v <= 12 ? ['head', 'A solid start for everyday coding help.'] : v <= 20 ? ['wink', 'Comfortable for real work on small and medium projects.'] : v <= 32 ? ['cool', 'Great. Strong coding models fit here.'] : ['wow', 'A big den. Large models with room to spare.'];
  $('verdict').textContent = text; $('face').innerHTML = pandaSVG(pose); $('face').style.width = 70 + v * 1.8 + 'px';
  $('tiers').replaceChildren(...[[8, 'Around 7 to 8 billion', 'quick help'], [14, 'Around 14 billion', 'everyday coding'], [30, 'Around 30 billion', 'strong coding'], [70, 'Around 70 billion', 'very large']].map(([b, name, use]) => {
    const li = document.createElement('li'), l = document.createElement('span'), r = document.createElement('span'), ok = size >= b;
    li.className = ok ? 'yes' : ''; l.textContent = `${ok ? '✓' : '·'} ${name}`; r.textContent = ok ? use : 'needs more memory'; li.append(l, r); return li;
  }));
}
$('vram').addEventListener('input', fit); fit();

const commands = [
  ['/model', 'Switch brains', 'Pick any model your local server has.', '❯ /model\n  choose from your installed models'],
  ['/doctor', 'Check your setup', 'See how much context Ollama really gives your model, and how to fix it if the AI keeps stopping.', '❯ /doctor\n  checks the server, model and context'],
  ['/undo', 'Take it back', 'Reverts the file changes Panda made for your last request.', '❯ /undo\n  files go back to how they were'],
  ['/compact', 'Make room', 'Summarises a long conversation so a small model can keep going.', '❯ /compact\n  keeps your request and the changed files'],
  ['/effort', 'Choose how hard it works', 'From quick answers to careful work with several reviews.', '❯ /effort high\n  reads before changing, and verifies'],
  ['/memory', 'Remember me', 'Lasting preferences, stored on your computer. List, remove or switch it off.', '❯ remember that I prefer short answers'],
  ['/btw', 'Ask on the side', 'A read-only helper answers questions while the main work continues.', '❯ /btw what does this function do?'],
  ['/flaws', 'Get a review', 'Reviews the whole project against its purpose without changing files.', '❯ /flaws\n  an honest list of what to improve'],
];
function show(n) {
  const [name, title, text, demo] = commands[n];
  [...$('list').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  $('cname').textContent = title; $('ctext').textContent = text; $('cdemo').textContent = demo;
}
commands.forEach(([name], n) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => show(n)); $('list').append(b); });
show(0);

$('heroCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('heroLine').textContent); $('heroCopy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('heroLine')); $('heroCopy').textContent = 'Press Ctrl+C'; }
  setTimeout(() => { $('heroCopy').textContent = 'Copy'; }, 2500);
});

// a soft light follows the pointer across the cards
document.addEventListener('pointermove', e => {
  const card = e.target.closest('.features li, .panel, .team li');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--mx', e.clientX - box.left + 'px'); card.style.setProperty('--my', e.clientY - box.top + 'px');
}, { passive: true });
// the menu shows which section is on screen
const links = [...document.querySelectorAll('.top nav a[href^="#"]:not(.button)')];
const spy = new IntersectionObserver(entries => {
  for (const e of entries) for (const a of links) if (a.hash === '#' + e.target.id) { if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
}, { rootMargin: '-45% 0px -50% 0px' });
for (const a of links) spy.observe(document.querySelector(a.hash));
