/* Optional phone login. Guests can ignore this and still make a page. */
(() => {
  const cfgEl = document.getElementById('cfg');
  let CFG = {};
  try { CFG = cfgEl ? JSON.parse(cfgEl.textContent) : {} } catch (e) {}
  if (CFG.demo) {
    document.querySelectorAll('[data-login],[data-orders],#login').forEach(el => el.hidden = true);
    return;
  }
  const $ = id => document.getElementById(id);
  const csrf = () => (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '';
  const KEY = 'khaas-pages';
  const tokens = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) { return [] } };
  const remember = token => { if (!token) return; const all = tokens().filter(t => t !== token); all.unshift(token); try { localStorage.setItem(KEY, JSON.stringify(all.slice(0, 30))) } catch (e) {} };
  async function api(path, method = 'GET', body) {
    const r = await fetch('/api/' + path, {method, credentials: 'same-origin', headers: {'Content-Type': 'application/json', 'X-CSRFToken': csrf()}, body: body && JSON.stringify(body)});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Please try again.'), {status: r.status});
    return j;
  }
  let user = CFG.user && CFG.user.logged_in ? CFG.user : {logged_in: false};
  const listeners = [];
  const notify = () => { paint(); listeners.forEach(fn => fn(user)) };
  function paint() {
    document.querySelectorAll('[data-login]').forEach(btn => {
      btn.textContent = user.logged_in ? (user.name || 'Account') : 'Log in';
    });
  }
  function show(step) {
    document.querySelector('[data-login-step=phone]').hidden = step !== 'phone';
    document.querySelector('[data-login-step=code]').hidden = step !== 'code';
    ($('login-err').textContent = '');
    ($('login-err2').textContent = '');
  }
  function openLogin() {
    if (user.logged_in) { location.href = '/order-history/'; return }
    show('phone');
    $('login').showModal();
    $('login-phone').focus();
  }
  async function refresh() {
    try { user = await api('auth/me/'); notify() } catch (e) {}
    return user;
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-login]')) { e.preventDefault(); openLogin() }
    if (e.target.closest('[data-login-close]')) $('login').close();
    if (e.target.closest('[data-login-back]')) show('phone');
    const out = e.target.closest('[data-logout]');
    if (out) { e.preventDefault(); api('auth/logout/', 'POST').then(() => { user = {logged_in: false}; notify(); if (location.pathname.indexOf('/order-history') === 0) location.reload(); else if (location.hash === '#orders') location.hash = 'home' }) }
    const menu = e.target.closest('[data-navmenu]');
    if (menu) {
      const open = document.body.classList.toggle('navopen');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    } else if (!e.target.closest('.navlinks')) {
      document.body.classList.remove('navopen');
      document.querySelector('[data-navmenu]')?.setAttribute('aria-expanded', 'false');
    }
  });
  $('loginf')?.addEventListener('submit', async e => {
    e.preventDefault();
    const sending = document.querySelector('[data-login-step=code]').hidden;
    try {
      if (sending) {
        const phone = $('login-phone').value;
        const r = await api('auth/otp/', 'POST', {phone});
        show('code');
        if (r.dev_code) { $('login-dev').hidden = false; $('login-dev').textContent = 'For local testing, the code is ' + r.dev_code }
        else { $('login-dev').hidden = true }
        $('login-code').focus();
      } else {
        user = await api('auth/verify/', 'POST', {phone: $('login-phone').value, code: $('login-code').value, name: $('login-name').value, tokens: tokens()});
        $('login').close();
        notify();
      }
    } catch (err) {
      ($(sending ? 'login-err' : 'login-err2').textContent = err.message);
    }
  });
  window.KhaasAccount = {
    get user() { return user },
    remember, tokens, refresh, openLogin,
    onChange(fn) { listeners.push(fn) },
    logout: () => api('auth/logout/', 'POST').then(() => { user = {logged_in: false}; notify() })
  };
  paint();
  refresh();
})();
