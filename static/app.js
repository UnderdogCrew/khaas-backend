/* Landing page, builder, payment and "your link is ready" screen. */
{
const CFG = JSON.parse(document.getElementById('cfg').textContent), {DESIGNS, RELS, OCC, DATES} = KH;
const Account = window.KhaasAccount;
const $ = id => document.getElementById(id), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const img = d => CFG.static + 'img/' + d + '.jpg', rupees = n => '₹' + (n / 100).toLocaleString('en-IN'), price = rupees(CFG.price);
const KEY = 'khaas-draft';
const blank = () => ({step:1, design:'garden', rel:'boyfriend', occ:'just', to:'', from:'', pet:'', dateKind:'', date:'', song:'', photo:'', by:{}, token:'', edit:false});
let S = blank(), peek = null, frameUp = false, sample = null, busy = false, timer;

/* ---- remembering the draft on this device ---- */
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { try { localStorage.setItem(KEY, JSON.stringify({...S, photo:''})) } catch (e2) {} } }
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && DESIGNS[s.design]) S = {...blank(), ...s} } catch (e) {}

/* Suggested words, refreshed when a name or relationship changes unless the customer has edited them. */
function words() {
  const d = KH.defaults(S.design, S), w = S.by[S.design] ||= {touched:{}};
  for (const k of ['title','intro','end','items']) if (!w.touched[k]) w[k] = d[k];
  return w;
}
function gift() {
  const w = words();
  return {design:S.design, rel:S.rel, occ:S.occ, to:S.to.trim() || 'Their name', from:S.from.trim() || 'Your name', pet:S.pet.trim(), dateKind:S.dateKind, date:S.date, song:S.song.trim(), photo:S.photo, title:w.title, intro:w.intro, end:w.end, items:w.items};
}

/* ---- preview ---- */
const frame = $('pf');
addEventListener('message', e => { if (e.source === frame.contentWindow && e.data?.giftReady) { frameUp = true; send() } });
function send() { if (frameUp) frame.contentWindow.postMessage({gift:sample || {...gift(), skip:peek != null, peek}}, '*') }
function preview(ms = 350) { clearTimeout(timer); timer = setTimeout(send, ms) }
function openFrame() { if (!frame.src) frame.src = CFG.static + 'frame.html' }
function showPreview(full) { openFrame(); $('pv').classList.add(full ? 'full' : 'show'); document.body.style.overflow = 'hidden'; $('pvt').textContent = sample ? 'Sample page' : 'Live preview' }
function hidePreview() { $('pv').classList.remove('show', 'full'); document.body.style.overflow = ''; if (sample) { sample = null; document.body.append($('pv')); $$('.work')[0].append($('pv')); frameUp = false; send() } }
$('pvx').onclick = () => hidePreview();
addEventListener('keydown', e => { if (e.key === 'Escape') hidePreview() });

const SAMPLE = {garden:['wife','Meera','Arjun','just'], sky:['girlfriend','Aisha','Kabir','miss'], letters:['mother','Mummy','Riya','just'], coupons:['husband','Rohan','Tara','anniversary'], diyas:['father','Papa','Dev','thanks'], cards:['sister','Naina','Ishaan','rakhi'],
  lanterns:['mother','Aai','Sneha','newyear'], cake:['sister','Pooja','Varun','birthday'], balloons:['daughter','Anvi','Papa','birthday'], gifts:['wife','Kavya','Nikhil','christmas'], scratch:['brother','Yash','Diya','birthday'], kites:['friend','Harsh','Manan','uttarayan'], rangoli:['mother','Mummy','Isha','diwali'],
  cassette:['boyfriend','Aditya','Zoya','just'], postcards:['girlfriend','Tanvi','Rahul','miss'], journey:['husband','Sameer','Nisha','anniversary'], chocolates:['girlfriend','Ira','Vivaan','valentine'], bottles:['wife','Leela','Karan','miss'], newspaper:['friend','Farhan','Neha','birthday'], chat:['friend','Simran','Jay','sorry']};
const ORDER = ['garden','sky','cake','journey','gifts','lanterns','newspaper','chocolates','kites','letters','balloons','postcards','diyas','scratch','cassette','bottles','rangoli','coupons','chat','cards'];
const TAGS = [['all','All'],['romantic','Romantic'],['birthday','Birthday'],['festive','Festive'],['playful','Playful'],['heartfelt','Heartfelt']];
let tag = 'all';
function showSample(k) {
  const [rel, to, from, occ] = SAMPLE[k], s = {rel, to, from, occ, design:k};
  sample = {...s, ...KH.defaults(k, s)}; document.body.append($('pv')); frameUp = false; showPreview(true);
}

/* ---- landing ---- */
const chips = (list, cur, name) => list.map(r => `<button type="button" class="chip" data-${name}="${r[0]}" aria-pressed="${r[0] === cur}">${esc(r[1])}</button>`).join('');
function home() {
  if (Account?.user?.logged_in && Account.user.name && !S.from) S.from = Account.user.name;
  $('hrel').innerHTML = chips(RELS, S.pick, 'hr');
  $('tags').innerHTML = chips(TAGS, tag, 'tag');
  $('cards').innerHTML = ORDER.filter(k => tag === 'all' || DESIGNS[k].tags.includes(tag)).map(k => [k, DESIGNS[k]]).map(([k, d]) => `<article class="d"><button class="shot" data-sample="${k}" aria-label="See a sample of ${d.name}"><img src="${img(k)}" alt="" loading="lazy" width="390" height="700"></button><h3>${d.name}</h3><p>${d.blurb}</p><div class="a"><a class="btn pink" href="#create-${k}">Make this</a><button class="text" data-sample="${k}">See sample</button></div></article>`).join('');
  $$('[data-price]').forEach(e => e.textContent = price);
}
$('home').addEventListener('click', e => {
  const r = e.target.closest('[data-hr]'), s = e.target.closest('[data-sample]');
  if (r) { if (S.rel !== r.dataset.hr) setRel(r.dataset.hr); S.pick = r.dataset.hr; save(); home(); $('dh').textContent = 'Now choose a design for your ' + RELS.find(x => x[0] === S.rel)[1].toLowerCase(); if (S.rel === 'other') $('dh').textContent = 'Now choose a design'; $('designs').scrollIntoView() }
  const t = e.target.closest('[data-tag]'); if (t) { tag = t.dataset.tag; home() }
  if (s) showSample(s.dataset.sample);
});
function setRel(r) { S.rel = r; if (!KH.occFor(r).some(o => o[0] === S.occ)) S.occ = 'just' }

/* ---- builder ---- */
const fld = (id, label, val, o = {}) => `<div class="f"><label for="${id}">${label}</label><input id="${id}" data-k="${id}" value="${esc(val)}" maxlength="${o.max || 40}" type="${o.type || 'text'}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.mode ? `inputmode="${o.mode}"` : ''}>${o.hint ? `<small>${o.hint}</small>` : ''}</div>`;
const STEPS = ['Details', 'Messages', 'Preview'];
function form() {
  $('tabs').innerHTML = STEPS.map((s, i) => `<button type="button" data-step="${i+1}"${S.step === i+1 ? ' aria-current="step"' : ''}>${s}</button>`).join('');
  const w = words(), D = DESIGNS[S.design];
  const next = t => `<div class="go"><button type="button" class="btn line peek" data-peek>Preview</button><button type="button" class="btn pink" data-next>${t}</button></div>`;
  $('form').innerHTML = S.step === 1 ? `
    <h2>Who is this for?</h2>
    <div><span class="lab">Design</span><div class="dz">${ORDER.map(k => [k, DESIGNS[k]]).map(([k, d]) => `<button type="button" data-design="${k}" aria-pressed="${k === S.design}"><img src="${img(k)}" alt="" loading="lazy">${d.name}</button>`).join('')}</div></div>
    <fieldset class="f"><legend>They are my</legend><div class="chips">${chips(RELS, S.rel, 'rel')}</div></fieldset>
    <div class="two">${fld('to', 'Their name', S.to, {ph:'Meera', max:24})}${fld('from', 'Your name', S.from || Account?.user?.name || '', {ph:'Arjun', max:30})}</div>
    ${Account && !Account.user.logged_in && !CFG.demo ? '<p class="hint">Login is optional. <button type="button" class="text" data-login>Log in</button> if you want this page saved to your number.</p>' : ''}
    ${fld('pet', 'What you call them (optional)', S.pet, {ph:'jaan, Mummy, didi', max:24, hint:'Shown on the opening screen instead of their name.'})}
    <div class="f"><label for="occ">Occasion</label><select id="occ" data-k="occ">${KH.occFor(S.rel).map(o => `<option value="${o[0]}"${o[0] === S.occ ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>
    <div class="two"><div class="f"><label for="dateKind">A special date (optional)</label><select id="dateKind" data-k="dateKind">${DATES.map(o => `<option value="${o[0]}"${o[0] === S.dateKind ? ' selected' : ''}>${o[1]}</option>`).join('')}</select><small>Shows a live count of days at the end.</small></div>
    <div class="f" id="dbox"${S.dateKind ? '' : ' hidden'}><label for="date">Date</label><input type="date" id="date" data-k="date" value="${esc(S.date)}"></div></div>
    ${fld('song', 'Your song (optional)', S.song, {ph:'https://youtu.be/…', max:300, mode:'url', hint:'A link from YouTube, Spotify, JioSaavn, Gaana or Apple Music.'})}
    <div class="f"><span class="lab">A photo (optional)</span><div class="photo">${S.photo ? `<img src="${esc(S.photo)}" alt="Your photo">` : ''}<input type="file" id="photo" accept="image/*"><label for="photo" class="btn line">${S.photo ? 'Change photo' : 'Add a photo'}</label>${S.photo ? '<button type="button" class="text" data-nophoto>Remove</button>' : ''}</div><p class="err" id="perr"></p></div>
    <p class="err" id="err" role="alert"></p>${next('Next: messages')}`
  : S.step === 2 ? `
    <h2>Say it your way</h2>
    <p class="hint">These are suggestions. Change anything you like, and the preview opens the message you are editing.</p>
    <div class="f"><label for="title">Title</label><input id="title" data-w="title" maxlength="60" value="${esc(w.title)}"></div>
    <div class="f"><label for="intro">Opening line</label><textarea id="intro" data-w="intro" maxlength="240">${esc(w.intro)}</textarea></div>
    ${w.items.map((x, i) => `<div class="it"><div class="r"><label class="lab" for="t${i}" style="margin:0">${D.item} ${i+1}${S.design === 'cards' ? ` · ${['what was','what is','what will be'][i >> 1]}` : S.design === 'letters' ? ': open when…' : ''}</label>${w.items.length > D.min ? `<button type="button" class="text" data-del="${i}">Remove</button>` : ''}</div>${D.head ? `<input id="h${i}" data-i="${i}" data-p="h" maxlength="50" aria-label="${D.head}" placeholder="${D.head}" value="${esc(x.h)}">` : ''}<textarea id="t${i}" data-i="${i}" data-p="t" maxlength="${S.design === 'letters' ? 1500 : 260}">${esc(x.t)}</textarea></div>`).join('')}
    ${w.items.length < D.max ? `<button type="button" class="btn line" data-add>Add another ${D.item.toLowerCase()}</button>` : ''}
    <div class="f"><label for="endt">Last message</label><textarea id="endt" data-w="end" maxlength="400">${esc(w.end)}</textarea><small>Shown at the end, with your photo, date and song.</small></div>
    ${Object.keys(w.touched).length ? '<button type="button" class="text" data-fresh>Go back to the suggested words</button>' : ''}
    <p class="err" id="err" role="alert"></p>${next(S.edit ? 'Next: save' : 'Next: preview')}`
  : `
    <h2>${S.edit ? 'Save your changes' : 'Ready when you are'}</h2>
    <p>Open the preview and tap through the whole page, the way ${esc(S.to || 'they')} will. The preview mark goes away ${S.edit ? 'on the live page' : 'once you pay'}.</p>
    <button type="button" class="btn line" data-full>Open full preview</button>
    <div class="pay">${S.edit ? '' : `<div class="tot"><span>${D.name}, for ${esc(S.to)}</span><b>${price}</b></div>`}
      <p class="err" id="err" role="alert"></p>
      <button type="button" class="btn pink" data-pay>${S.edit ? 'Save changes' : `Pay ${price} and get the link`}</button>${S.edit ? '' : '<small>Paid securely through Razorpay. One payment, no subscription. Login is optional.</small>'}</div>`;
}
/* Brings the chosen design into view in the picker. */
function showPick() { const z = $$('.dz')[0], a = z?.querySelector('[aria-pressed=true]'); if (a) z.scrollLeft = a.offsetLeft - z.offsetLeft - (z.clientWidth - a.offsetWidth) / 2 }
function goStep(n) {
  if (n > 1) {
    const miss = ['to', 'from'].filter(k => !S[k].trim()), song = S.song.trim() && !songOK(S.song.trim()), dt = S.dateKind && !S.date;
    if (miss.length || song || dt) {
      S.step = 1; form(); miss.forEach(k => $(k).classList.add('bad')); if (song) $('song').classList.add('bad'); if (dt) $('date').classList.add('bad');
      $('err').textContent = miss.length ? 'Please add ' + miss.map(k => k === 'to' ? 'their name' : 'your name').join(' and ') + '.' : song ? 'That song link does not look right. Paste a full link from YouTube, Spotify, JioSaavn, Gaana or Apple Music.' : 'Please pick the date, or choose No date.';
      $(miss[0] || (song ? 'song' : 'date')).focus(); return;
    }
  }
  if (n > 2 && words().items.some(x => !x.t.trim() || (DESIGNS[S.design].head && !x.h.trim()))) { S.step = 2; form(); $('err').textContent = 'One of your messages is empty. Fill it in or remove it.'; $$('.it textarea,.it input').find(e => !e.value.trim())?.focus(); return }
  S.step = n; peek = null; save(); form(); showPick(); scrollTo(0, 0); preview(0);
}
const songOK = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(youtube\.com|youtu\.be|spotify\.com|jiosaavn\.com|gaana\.com|music\.apple\.com)$/.test(x.hostname) } catch (e) { return false } };

$('form').addEventListener('submit', e => e.preventDefault());
$('form').addEventListener('input', e => {
  const t = e.target, w = words(); t.classList.remove('bad');
  if (t.dataset.k) { S[t.dataset.k] = t.value; if (t.id === 'dateKind') { $('dbox').hidden = !t.value; peek = 'end' } else if (t.id === 'date') peek = 'end'; else if (['to','from','pet','occ'].includes(t.id)) peek = null }
  else if (t.dataset.w) { w[t.dataset.w] = t.value; w.touched[t.dataset.w] = 1; peek = t.dataset.w === 'end' ? 'end' : -1 }
  else if (t.dataset.p) { w.items[+t.dataset.i][t.dataset.p] = t.value; w.touched.items = 1; peek = +t.dataset.i }
  else return;
  save(); preview();
});
$('form').addEventListener('focusin', e => { const i = e.target.dataset?.i; if (i != null && peek !== +i) { peek = +i; preview(120) } });
$('form').addEventListener('change', e => { if (e.target.id === 'photo' && e.target.files[0]) readPhoto(e.target.files[0]) });
async function readPhoto(f) {
  try {
    const b = await createImageBitmap(f), k = Math.min(1, 1000 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width*k); c.height = Math.round(b.height*k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    S.photo = c.toDataURL('image/jpeg', .82); peek = 'end'; save(); form(); preview(0);
  } catch (e) { $('perr').textContent = 'That file could not be read. Try a JPG or PNG photo.' }
}
$('tabs').onclick = e => { const b = e.target.closest('[data-step]'); if (b) goStep(+b.dataset.step) };
$('form').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset, w = words();
  if (a.design) { S.design = a.design; peek = null; history.replaceState(null, '', '#create-' + a.design); const x = $$('.dz')[0].scrollLeft; form(); $$('.dz')[0].scrollLeft = x }
  else if (a.rel) { const x = $$('.dz')[0].scrollLeft; setRel(a.rel); form(); $$('.dz')[0].scrollLeft = x }
  else if ('nophoto' in a) { S.photo = ''; form() }
  else if ('add' in a) { w.items.push({h:'', t:''}); w.touched.items = 1; form(); $((DESIGNS[S.design].head ? 'h' : 't') + (w.items.length-1)).focus(); save(); return }
  else if (a.del) { w.items.splice(+a.del, 1); w.touched.items = 1; peek = -1; form() }
  else if ('fresh' in a) { S.by[S.design] = {touched:{}}; peek = -1; form() }
  else if ('next' in a) return goStep(S.step + 1);
  else if ('peek' in a) return showPreview();
  else if ('full' in a) { peek = null; send(); return showPreview(true) }
  else if ('pay' in a) { if (!S.edit) window.khaasTrack && khaasTrack('pay', 'Pay', {design:S.design, rel:S.rel, step:String(S.step)}); return pay() }
  else return;
  save(); preview(0);
});

/* ---- server ---- */
async function api(path, method = 'GET', body) {
  const r = await fetch(CFG.api + path, {method, headers:{'Content-Type':'application/json', 'X-CSRFToken':(document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || ''}, body:body && JSON.stringify(body)});
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Please try again.'), {status:r.status}); return j;
}
const mock = () => new Promise(ok => { const d = $('dlg'); d.showModal(); d.onclick = e => { const b = e.target.closest('button'); if (b) { d.close(); ok(!!b.dataset.v) } }; d.oncancel = () => ok(false) });
const loadRzp = () => window.Razorpay ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = () => no(new Error('The payment window could not load. Check your connection and try again.')); document.head.append(s) });
const wait = ms => new Promise(r => setTimeout(r, ms));
/* The bank may confirm a moment after the window closes, so ask our server for a while. */
async function confirmPaid(token) { for (let i = 0; i < 20; i++) { try { const p = await api(`pages/${token}/`); if (p.paid) return p } catch (e) {} await wait(3000) } return null }

async function pay() {
  if (busy) return; const err = m => { const e = $('err'); if (e) e.textContent = m || '' }, btn = $$('[data-pay]')[0];
  busy = true; btn.disabled = true; err();
  try {
    if (CFG.demo) { if (await mock()) finish({url:CFG.sampleUrl, demo:true}); return }
    const body = {data:gift()};
    if (S.token) { try { await api(`pages/${S.token}/`, 'PUT', body) } catch (e) { if (e.status !== 404 || S.edit) throw e; S.token = '' } }
    if (!S.token) { S.token = (await api('pages/', 'POST', body)).token; save() }
    if (S.edit) return finish(await api(`pages/${S.token}/`));
    const o = await api(`pages/${S.token}/order/`, 'POST');
    if (o.paid) return finish(o);
    if (o.mock) { if (await mock()) finish(await api('pay/mock/', 'POST', {order_id:o.order_id})); return }
    await loadRzp();
    const opt = {key:o.key, order_id:o.order_id, amount:o.amount, currency:o.currency, name:CFG.site, description:DESIGNS[S.design].name, theme:{color:'#c43b6e'}};
    // Instagram and Facebook's in-app browsers block the pop-up window, so use a full-page redirect there.
    if (/Instagram|FBAN|FBAV|FB_IAB/.test(navigator.userAgent)) { new Razorpay({...opt, callback_url:location.origin + '/pay/callback/', redirect:true}).open(); return }
    const res = await new Promise((ok, no) => { const r = new Razorpay({...opt, handler:ok, modal:{ondismiss:() => ok(null)}}); r.open() });
    if (!res) return err('Payment was not completed. Your page is saved, so you can try again.');
    btn.textContent = 'Confirming your payment…';
    let p = await api('pay/verify/', 'POST', res).catch(() => null);
    if (!p?.paid) p = await confirmPaid(S.token);
    if (p) finish(p); else err('Your payment is taking longer than usual to confirm. Do not pay again. Reopen this page in a few minutes and your link will be here.');
  } catch (e) { err(e.message) } finally { busy = false; if (btn.isConnected) { btn.disabled = false; btn.textContent = S.edit ? 'Save changes' : `Pay ${price} and get the link` } }
}

/* ---- link ready ---- */
let paid = null;
function finish(p) { const editing = S.edit; paid = {...p, design:S.design, to:S.to, gift:gift()}; if (p.token) Account?.remember(p.token); if (!p.demo) { S = blank(); save() } if (!editing) window.khaasTrack && khaasTrack('paid', 'Page ready', {design:paid.design}); location.hash = 'done'; route() }
function doneView() {
  const p = paid, msg = `I made something for you. Open it when you have a quiet minute: ${p.url}`;
  $('fin').innerHTML = `<div class="ph"><img src="${img(p.design)}" alt=""></div><h2>${esc(p.to)}'s page is ready</h2><p>${p.demo ? 'On the real site, this is where your customer gets their link.' : 'Send this link whenever the moment feels right.'}</p>
    <div class="link"><input id="url" readonly aria-label="Your link" value="${esc(p.url)}"><button class="btn pink" id="copy">Copy</button></div>
    <div class="row"><a class="btn" id="wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a>${p.demo ? '<button class="btn line" id="seeit">See the page</button>' : `<a class="btn line" href="${esc(p.url)}" target="_blank" rel="noopener">See the page</a>`}</div>
    ${p.manage ? `<p class="hint">To fix something later, keep this private edit link. Do not share it.<br><a href="${esc(p.manage)}" style="overflow-wrap:anywhere">${esc(p.manage)}</a></p><button class="text" id="edit">Edit the page now</button>` : ''}
    ${Account && !Account.user.logged_in && !p.demo ? '<p class="hint">Want these links on any phone? <button type="button" class="text" data-login>Log in</button> and we will save this page to your number.</p>' : Account?.user?.logged_in ? '<a class="text" href="/order-history/">See Order History</a>' : ''}
    <a class="text" href="#home">Make another page</a>`;
  $('copy').onclick = async () => { window.khaasTrack && khaasTrack('share', 'Copy'); try { await navigator.clipboard.writeText(p.url); $('copy').textContent = 'Copied' } catch (e) { $('url').select() } };
  $('wa').onclick = () => window.khaasTrack && khaasTrack('share', 'WhatsApp');
  if ($('seeit')) $('seeit').onclick = () => { sample = p.gift; document.body.append($('pv')); frameUp = false; showPreview(true) };
  if ($('edit')) $('edit').onclick = () => startEdit(p);
}
function startEdit(p) {
  const d = p.data, {title, intro, end, items} = d;
  S = {...blank(), ...d, by:{[d.design]:{title, intro, end, items, touched:{title:1, intro:1, end:1, items:1}}}, token:p.token, edit:true}; save(); location.hash = 'create-' + d.design; route();
}

/* ---- which screen ---- */
async function ordersView() {
  const box = $('orders-list'), lead = $('orders-lead');
  if (Account) await Account.refresh();
  if (!Account?.user?.logged_in) {
    lead.textContent = 'Log in to see the pages saved to your number. Login is optional.';
    box.innerHTML = '<p><button type="button" class="btn pink" data-login>Log in</button></p>';
    return;
  }
  lead.innerHTML = `Saved to ${esc(Account.user.phone)}${Account.user.name ? ' · ' + esc(Account.user.name) : ''}. <button type="button" class="text" data-logout>Log out</button>`;
  box.innerHTML = '<p class="hint">Loading your pages…</p>';
  try {
    const {pages} = await api('orders/');
    box.innerHTML = pages.length ? pages.map(p => `<article class="order"><img src="${img(p.design)}" alt=""><div><h3>${esc(DESIGNS[p.design]?.name || 'Page')} for ${esc(p.to || 'them')}</h3><p class="hint">From ${esc(p.from || 'you')}</p><div class="a"><a class="btn pink" href="${esc(p.url)}" target="_blank" rel="noopener">Open page</a><button type="button" class="btn line" data-edit-order="${esc(p.token)}">Edit</button></div></div></article>`).join('') : '<p>No paid pages yet. Make one, and it will show up here.</p>';
    $$('[data-edit-order]').forEach(b => b.onclick = () => { const p = pages.find(x => x.token === b.dataset.editOrder); if (p) startEdit(p) });
  } catch (e) { box.innerHTML = `<p class="err">${esc(e.message)}</p>` }
}
function route() {
  const h = location.hash.slice(1), m = /^create-(\w+)$/.exec(h), make = m && DESIGNS[m[1]], done = h === 'done' && paid, orders = h === 'orders';
  if (orders) { location.replace('/order-history/'); return }
  if (sample) hidePreview(); hidePreview();
  $('home').hidden = !!(make || done || orders); $('create').hidden = !make; $('done').hidden = !done; $('orders').hidden = !orders;
  const shopBar = document.querySelector('body > header.bar'); if (shopBar) shopBar.hidden = !!make;
  if (make) { if (S.design !== m[1]) { S.design = m[1]; S.step = 1 } if (Account?.user?.name && !S.from) S.from = Account.user.name; openFrame(); form(); showPick(); scrollTo(0, 0); preview(0) }
  else if (done) { doneView(); scrollTo(0, 0) }
  else if (orders) { ordersView(); scrollTo(0, 0) }
  else { if (S.edit) { S = blank(); save() } home(); if (!h || h === 'home') scrollTo(0, 0); else document.getElementById(h)?.scrollIntoView() }
}
addEventListener('hashchange', route);
$('demo').hidden = !CFG.demo; if (CFG.demo) $('legal').hidden = true;
if (CFG.manage) { paid = {...CFG.manage, design:CFG.manage.data.design, to:CFG.manage.data.to}; if (!location.hash) location.hash = 'done' }
route();
/* Came back after paying but before the link appeared? Pick it up from the server. */
if (!CFG.demo && !CFG.manage && S.token && !S.edit) api(`pages/${S.token}/`).then(p => { if (p.paid) finish(p) }).catch(() => {});
Account?.onChange(() => { if (location.hash === '#orders') ordersView(); else if (!$('home').hidden) home() });
}
