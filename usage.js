'use strict';
// Shows the working time Panda Code recorded. The file never leaves the browser.
(() => {
  const $ = id => document.getElementById(id), KEY = 'pandaUsage';
  const long = ms => ms >= 3600000 ? `${Math.floor(ms / 3600000)} h ${Math.floor(ms / 60000) % 60} min` : ms >= 60000 ? `${Math.floor(ms / 60000)} min ${Math.floor(ms / 1000) % 60} s` : `${Math.floor(ms / 1000)} s`;
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function clean(u) {
    if (!u || !Number.isFinite(u.total_ms) || u.total_ms < 0 || typeof u.days !== 'object' || !u.days) throw new Error('bad');
    return { total_ms: u.total_ms, tasks: Number.isFinite(+u.tasks) ? Math.max(0, Math.floor(+u.tasks)) : 0, days: u.days };
  }
  function show(u) {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { d, ms: Math.max(0, Number(u.days[dayKey(d)]) || 0) }; });
    const top = Math.max(1, ...days.map(x => x.ms));
    $('total').textContent = long(u.total_ms);
    $('sums').textContent = `in total over ${u.tasks} request${u.tasks === 1 ? '' : 's'}, ${long(days[6].ms)} today`;
    $('week').replaceChildren(...days.map(x => { const li = document.createElement('li'), bar = document.createElement('i'), name = document.createElement('span'); bar.style.height = Math.max(x.ms ? 6 : 2, x.ms / top * 100) + '%'; name.textContent = x.d.toLocaleDateString(undefined, { weekday: 'short' }); li.title = long(x.ms); li.setAttribute('aria-label', `${name.textContent}: ${long(x.ms)}`); li.append(bar, name); return li; }));
    $('stats').hidden = false;
  }
  $('file').addEventListener('change', async () => {
    const f = $('file').files[0]; $('fileerr').textContent = ''; if (!f) return;
    try { if (f.size > 1e6) throw new Error('big'); const u = clean(JSON.parse(await f.text())); localStorage.setItem(KEY, JSON.stringify(u)); show(u); }
    catch { $('fileerr').textContent = 'That is not a Panda Code usage file.'; }
    $('file').value = '';
  });
  $('forget').addEventListener('click', () => { localStorage.removeItem(KEY); $('stats').hidden = true; });
  try { show(clean(JSON.parse(localStorage.getItem(KEY)))); } catch { }
})();
