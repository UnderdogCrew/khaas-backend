/* First-party usage events: page views, clicks and a few shop actions. Gift message text is never sent. */
(() => {
  const cfgEl = document.getElementById('cfg');
  try { if (cfgEl && JSON.parse(cfgEl.textContent).demo) return } catch (e) {}
  const KEY = 'khaas-sid';
  let sid = '';
  try { sid = localStorage.getItem(KEY) || '' } catch (e) {}
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(sid)) {
    sid = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random().toString(16).slice(2);
    sid = sid.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
    try { localStorage.setItem(KEY, sid) } catch (e) {}
  }
  const csrf = () => (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '';
  let giftData = null;
  try { const gift = document.getElementById('gift'); if (gift) giftData = JSON.parse(gift.textContent) } catch (e) {}
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  function send(name, label, props) {
    const body = JSON.stringify({
      name, path: location.pathname, label: clean(label), session: sid,
      props: {hash: location.hash.slice(0, 40), ...(giftData && giftData.design ? {design: giftData.design} : {}), ...(props || {})}
    });
    fetch('/api/events/', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-CSRFToken': csrf()}, body, keepalive: true, credentials: 'same-origin'}).catch(() => {});
  }
  window.khaasTrack = send;
  send('page_view', document.title);
  addEventListener('hashchange', () => send('screen', location.hash.slice(1) || 'home'));
  document.addEventListener('click', e => {
    const el = e.target.closest('a,button,summary');
    if (!el || el.closest('#pf')) return;
    if (giftData) { send('click', el.tagName === 'A' ? 'link' : 'tap'); return }
    const label = el.getAttribute('aria-label') || el.getAttribute('href') || el.textContent;
    send('click', label, {tag: el.tagName.toLowerCase()});
  }, true);
})();
