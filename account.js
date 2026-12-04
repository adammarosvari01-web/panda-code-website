'use strict';
const $ = id => document.getElementById(id);
const base = SUPABASE_URL.replace(/\/+$/, '');
const secret = key => { if (key.startsWith('sb_secret_')) return true; try { return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch { return false; } };
const ready = /^https:\/\/[a-z0-9-]+\.supabase\.co$|^http:\/\/127\.0\.0\.1:\d+$/.test(base) && SUPABASE_KEY !== '' && !secret(SUPABASE_KEY);
const STORE = 'pandaSession';
let mode = 'signup';
const face = pose => { $('face').innerHTML = pandaSVG(pose); };
const say = (text, bad) => { $('status').textContent = text; $('status').className = 'status' + (bad ? ' bad' : ''); };

async function api(path, { body, token } = {}) {
  const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await fetch(base + '/auth/v1/' + path, { method: body || path === 'logout' ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.msg || data.error_description || data.message || `The account service answered ${r.status}.`); e.status = r.status; throw e; }
  return data;
}
const saved = () => { try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; } };
const keep = d => localStorage.setItem(STORE, JSON.stringify({ access_token: d.access_token, refresh_token: d.refresh_token }));
function loggedIn(email) { $('google').hidden = true; $('form').hidden = true; $('in').hidden = false; $('who').textContent = email; $('title').textContent = 'Welcome to the den'; face('cool'); }
function setMode(m) {
  mode = m; $('google').hidden = false; $('form').hidden = false; $('in').hidden = true; face(m === 'signup' ? 'head' : 'wink');
  $('title').textContent = m === 'signup' ? 'Create your account' : 'Log in';
  $('submit').textContent = m === 'signup' ? 'Sign up' : 'Log in';
  $('password').autocomplete = m === 'signup' ? 'new-password' : 'current-password';
  $('hint').hidden = m !== 'signup';
  for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === m);
  say('');
}
for (const b of document.querySelectorAll('[data-mode]')) b.addEventListener('click', () => setMode(b.dataset.mode));

$('form').addEventListener('submit', async e => {
  e.preventDefault(); if (!ready) return;
  const email = $('email').value.trim(), password = $('password').value;
  if (!$('email').checkValidity() || !email) return say('Enter a valid email address.', true);
  if (password.length < (mode === 'signup' ? 8 : 1)) return say(mode === 'signup' ? 'Use at least 8 characters for the password.' : 'Enter your password.', true);
  $('submit').disabled = true; say('One moment…');
  try {
    const data = mode === 'signup'
      ? await api('signup?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { body: { email, password } })
      : await api('token?grant_type=password', { body: { email, password } });
    $('password').value = '';
    if (data.access_token) { keep(data); say(''); loggedIn(data.user?.email || email); }
    else { setMode('login'); say('Check your email and open the confirmation link, then log in.'); }
  } catch (err) { say(err.message, true); face('wow'); }
  finally { $('submit').disabled = false; }
});
$('out').addEventListener('click', async () => {
  const s = saved(); localStorage.removeItem(STORE);
  try { if (s) await api('logout', { token: s.access_token }); } catch { }
  setMode('login'); say('You are logged out.');
});
// Google sign-in with PKCE: a one-time secret kept in this tab means a stolen or planted link cannot log anyone in.
const url64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
$('google').addEventListener('click', async () => {
  if (!ready) return;
  const verifier = url64(crypto.getRandomValues(new Uint8Array(48)));
  sessionStorage.setItem('pandaVerifier', verifier);
  const challenge = url64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  location.assign(`${base}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}&code_challenge=${challenge}&code_challenge_method=S256`);
});
async function start() {
  setMode(location.hash === '#login' ? 'login' : 'signup');
  if (!ready) { $('off').hidden = false; $('google').disabled = true; for (const el of $('form').querySelectorAll('input, button')) el.disabled = true; if (SUPABASE_KEY && secret(SUPABASE_KEY)) say('config.js holds a secret key. Remove it and use the publishable key.', true); return; }
  // the Google button only works once Google is turned on in Supabase
  fetch(base + '/auth/v1/settings', { headers: { apikey: SUPABASE_KEY } }).then(r => r.json()).then(d => { if (d.external && !d.external.google) { $('google').disabled = true; $('google').lastChild.textContent = 'Google sign-in is not set up yet'; } }).catch(() => { });
  const query = new URLSearchParams(location.search);
  if (query.get('code') || query.get('error_description')) { // coming back from Google
    history.replaceState(null, '', location.pathname);
    const verifier = sessionStorage.getItem('pandaVerifier'); sessionStorage.removeItem('pandaVerifier');
    if (query.get('error_description')) { setMode('login'); return say(query.get('error_description'), true); }
    if (!verifier) { setMode('login'); return say('That sign-in link was not started in this tab. Please try again.', true); }
    try { const d = await api('token?grant_type=pkce', { body: { auth_code: query.get('code'), code_verifier: verifier } }); keep(d); return loggedIn(d.user.email); }
    catch (err) { setMode('login'); return say(err.message, true); }
  }
  // arriving from the confirmation email: the session comes in the address, which is cleaned at once
  const hash = new URLSearchParams(location.hash.slice(1));
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (hash.get('error_description')) { setMode('login'); return say(hash.get('error_description'), true); }
  if (hash.get('access_token')) keep({ access_token: hash.get('access_token'), refresh_token: hash.get('refresh_token') });
  const s = saved(); if (!s) return;
  try { loggedIn((await api('user', { token: s.access_token })).email); }
  catch (err) {
    if (err.status !== 401 && err.status !== 403) return say('Could not reach the account service.', true);
    try { const d = await api('token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } }); keep(d); loggedIn(d.user.email); }
    catch { localStorage.removeItem(STORE); setMode('login'); say('Please log in again.'); }
  }
}
start();
