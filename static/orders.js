/* Order history: paid pages saved to the logged-in number. */
(() => {
  const CFG = JSON.parse(document.getElementById('cfg').textContent);
  const DESIGNS = (window.KH && KH.DESIGNS) || {};
  const Account = window.KhaasAccount;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const img = d => (CFG.static || '/static/') + 'img/' + d + '.jpg';
  const TAGS = [['all', 'All'], ['romantic', 'Romantic'], ['birthday', 'Birthday'], ['festive', 'Festive'], ['playful', 'Playful'], ['heartfelt', 'Heartfelt']];
  let pages = [], tag = 'all';

  const when = iso => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', {day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'});
  };
  const tagsOf = d => ((DESIGNS[d] && DESIGNS[d].tags) || '').split(/\s+/).filter(Boolean);

  function empty(msg, action) {
    paintFilters();
    $('hist').innerHTML = `<div class="histempty"><svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/></svg><p>${esc(msg)}</p>${action}</div>`;
  }

  function paintFilters() {
    $('filters').innerHTML = TAGS.map(([k, label]) => `<button type="button" class="chip" data-tag="${k}" aria-pressed="${tag === k}">${label}</button>`).join('');
  }

  function paintList() {
    const rows = pages.filter(p => tag === 'all' || tagsOf(p.design).includes(tag));
    if (!pages.length) {
      empty('No pages here yet.', '<a class="btn pink" href="/#designs">Make a page</a>');
      return;
    }
    paintFilters();
    if (!rows.length) {
      $('hist').innerHTML = '<div class="histempty"><p>No pages in this filter yet.</p></div>';
      return;
    }
    $('hist').innerHTML = `<div class="histlist">${rows.map(p => {
      const name = (DESIGNS[p.design] && DESIGNS[p.design].name) || 'Page';
      return `<button type="button" class="histcard" data-token="${esc(p.token)}"><img src="${img(p.design)}" alt=""><span><b>${esc(name)} for ${esc(p.to || 'them')}</b><small>${esc(when(p.paid_at))}${p.from ? ' · From ' + esc(p.from) : ''}</small></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>`;
    }).join('')}</div><p class="histout"><button type="button" class="text" data-logout>Log out</button></p>`;
  }

  function openShare(p) {
    const name = (DESIGNS[p.design] && DESIGNS[p.design].name) || 'Page';
    $('share-title').textContent = `${name} for ${p.to || 'them'}`;
    $('share-lead').textContent = p.from ? `From ${p.from}` : 'Send this link whenever the moment feels right.';
    $('share-url').value = p.url;
    $('share-copy').textContent = 'Copy';
    $('share-wa').href = 'https://wa.me/?text=' + encodeURIComponent(`I made something for you. Open it when you have a quiet minute: ${p.url}`);
    $('share-open').href = p.url;
    $('share-edit').href = p.manage || ('/manage/' + p.token + '/');
    $('share').showModal();
  }

  async function load() {
    if (!Account?.user?.logged_in) {
      empty('Log in to see the pages saved to your number. Login is optional.', '<button type="button" class="btn pink" data-login>Log in</button>');
      return;
    }
    paintFilters();
    $('hist').innerHTML = '<p class="histload">Loading your pages…</p>';
    try {
      const r = await fetch('/api/orders/', {credentials: 'same-origin'});
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not load your pages.');
      pages = j.pages || [];
      paintList();
    } catch (e) {
      empty(e.message, '<button type="button" class="btn line" id="retry">Try again</button>');
      $('retry')?.addEventListener('click', load);
    }
  }

  document.addEventListener('click', e => {
    const chip = e.target.closest('[data-tag]');
    if (chip) { tag = chip.dataset.tag; paintList(); }
    const card = e.target.closest('[data-token]');
    if (card) { const p = pages.find(x => x.token === card.dataset.token); if (p) openShare(p) }
  });
  $('share-copy')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('share-url').value); $('share-copy').textContent = 'Copied' }
    catch (e) { $('share-url').select() }
  });
  Account?.onChange(() => load());
  load();
})();
