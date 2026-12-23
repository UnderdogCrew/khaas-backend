/* Draws a gift page from its data: window.Gift.mount(rootElement, data).
   data: {design,to,from,pet,occ,title,intro,end,items:[{h,t}],date,dateKind,song,photo,id?,home?,preview?,peek?,skip?}
   Every value the customer typed goes through esc() before it reaches the page. */
(() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.3 8.3 2.3 4 6.3 4c2.2 0 3.8 1.3 5.7 3.4C13.9 5.3 15.5 4 17.7 4c4 0 6 4.3 4.3 7.7C19.5 16.4 12 21 12 21z"/></svg>';
const go = (e, smooth) => scrollTo({top:e.getBoundingClientRect().top + scrollY, behavior:smooth && !RM ? 'smooth' : 'auto'});  // scrollIntoView would also scroll the builder around the frame
let stop = [];           // clean-ups from the last mount

/* ---- shared pieces ---- */
function dayCount(d) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d.date || ''), k = KH.DATES.find(x => x[0] === d.dateKind);
  if (!m || !k || !k[2]) return null;
  const n = new Date(), a = Date.UTC(+m[1], m[2] - 1, +m[3]), b = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  const v = Math.round((d.dateKind === 'until' ? a - b : b - a) / 864e5);
  return v > 0 ? [v.toLocaleString('en-IN'), v === 1 ? k[2].replace('days', 'day') : k[2]] : null;
}
const songOK = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(youtube\.com|youtu\.be|spotify\.com|jiosaavn\.com|gaana\.com|music\.apple\.com)$/.test(x.hostname) } catch (e) { return false } };
function rain(cols) {
  if (RM) return;
  const r = document.createElement('div'); r.className = 'rain';
  r.innerHTML = Array.from({length:46}, (_, k) => `<i style="left:${Math.random()*100}%;background:${cols[k % cols.length]};--dx:${Math.random()*120-60}px;animation-duration:${3+Math.random()*3}s;animation-delay:${Math.random()*1.5}s"></i>`).join('');
  document.body.append(r); setTimeout(() => r.remove(), 7500);
}
const say = first => `<div class="say"><p class="count" data-count></p><div class="box" data-box aria-live="polite">${esc(first)}</div></div>`;
const pressable = (el, f) => { el.addEventListener('click', f); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(e) } }) };

/* Shows one message in the box, with its heading if it has one. */
function tell(b, x) { b.innerHTML = (x.h ? `<h3>${esc(x.h)}</h3>` : '') + `<div>${esc(x.t)}</div>`; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop') }

/* One set of tapped items, with counter, message box and ending. */
function progress(c, sel, word, colors) {
  const {q, d, on, save} = c, n = d.items.length;
  const paint = () => {
    c.qa(sel).forEach(e => e.classList.toggle('on', on.has(+e.dataset.i)));
    q('[data-count]').textContent = `${on.size} of ${n} ${word}`;
  };
  const tap = i => {
    const fresh = !on.has(i); on.add(i); save(); paint();
    tell(q('[data-box]'), d.items[i]);
    if (fresh && on.size === n) setTimeout(() => { rain(colors); c.finish(true) }, RM ? 0 : 1400);
  };
  c.qa(sel).forEach(e => pressable(e, () => tap(+e.dataset.i)));
  paint(); if (on.size === n) c.finish(false);
  return {tap, paint};
}

/* ---- the six designs ---- */
const D = {};

D.garden = {
  html: d => {
    const K = [
      [4,'#c95f00',1,[[14,20,8,'#f08a1c'],[10,14,7,'#f7a823',18],[8,8,5,'#ffc43d']]],
      [3,'#7d0f2e',1,[[6,21,12,'#c9184a'],[5,15,10,'#e0335f',30],[4,9,7,'#a4133c',10]]],
      [3.5,'#f3c94b',.95,[[8,19,6,'#fffaf0',0,'#d9b98a'],[6,11,5,'#fff',30,'#e2d6bd']]],
      [9,'#5a3a1a',1,[[16,23,5,'#ffc727'],[16,18,5,'#f5a800',11]]],
      [4,'#ffd35c',1,[[8,22,8,'#f7a1c4'],[6,16,7,'#f06a9f',30]]],
      [5,'#f6b93b',1,[[5,21,11,'#fff4d6',0,'#e5b765']]],
      [4,'#7a0b1a',1,[[5,24,14,'#e5383b']]],
      [3.5,'#ffe066',1.05,[[5,14,10,'#4b94dd']]]
    ];
    const pet = (l,w) => `M0 0C${w} ${-l*.3} ${w} ${-l*.85} 0 ${-l}C${-w} ${-l*.85} ${-w} ${-l*.3} 0 0Z`;
    const head = k => k[3].map(L => Array.from({length:L[0]}, (_, i) => `<path d="${pet(L[1],L[2])}" fill="${L[3]}"${L[5]?` stroke="${L[5]}" stroke-width=".8"`:''} transform="rotate(${(L[4]||0)+i*360/L[0]})"/>`).join('')).join('') + `<circle r="${k[0]}" fill="${k[1]}"/>`;
    const n = d.items.length, gap = 400 / n;
    const fl = d.items.map((_, i) => { const x = gap*(i+.5), y = i%2 ? 172 : 108, s = i%2 ? -1 : 1, k = K[i % 8], z = k[2]*Math.min(1.7, 1.3*Math.sqrt(8/n));
      const leaf = (a,b) => `<path d="M0 ${a}C${b*14} ${a-14} ${b*22} ${a-6} ${b*24} ${a-2}C${b*14} ${a+2} ${b*6} ${a+2} 0 ${a}Z" fill="#2d7a3e"/>`;
      return `<g class="fl" data-i="${i}" tabindex="0" role="button" aria-label="Flower ${i+1}" transform="translate(${x.toFixed(1)} 0)"><path d="M0 300C-7 ${(300+y)/2+20} 7 ${(300+y)/2-10} 0 ${y}" stroke="#2d7a3e" stroke-width="3" fill="none"/>${leaf(y+52,s)}${leaf(y+78,-s)}<g transform="translate(0 ${y})"><g class="sway"><g class="bud"><g transform="scale(1.3)"><path d="M0 8C9 2 8-12 0-20C-8-12-9 2 0 8Z" fill="#4c9a52"/><path d="M0-20C4-16 4-11 0-9C-4-11-4-16 0-20Z" fill="#f0528a"/><path d="M0 8C-6 4-8-2-7-8" stroke="#2d6b37" stroke-width="1.5" fill="none"/></g></g><g transform="scale(${z.toFixed(2)})"><g class="open">${head(k)}</g></g></g><circle class="hit" r="${Math.min(34,gap*.56).toFixed(0)}"/></g></g>` }).join('');
    return `<div class="gwrap"><svg class="scene" viewBox="0 0 400 300" role="group" aria-label="A garden of flower buds"><rect width="400" height="300" fill="#fff0dc"/><circle cx="330" cy="50" r="52" fill="#ffb547" opacity=".22"/><circle cx="330" cy="50" r="25" fill="#ffb547"/><g fill="#fff"><ellipse cx="70" cy="46" rx="32" ry="9"/><ellipse cx="86" cy="39" rx="18" ry="11"/><ellipse cx="214" cy="28" rx="26" ry="7"/></g><path d="M0 210Q80 176 170 206T400 190V300H0Z" fill="#a9cf8b"/><path d="M0 236Q100 209 200 226T400 218V300H0Z" fill="#5aa04f"/>${fl}<path d="M0 272Q120 250 240 264T400 258V300H0Z" fill="#2f7a3e"/></svg></div>${say('Start with any bud you like.')}`;
  },
  run: c => { const p = progress(c, '.fl', 'in bloom', ['#f08a1c','#e0335f','#f7a1c4','#ffc727','#fffaf0','#5aa9e6']); return {open:p.tap} }
};

D.diyas = {
  html: d => {
    const n = d.items.length, rows = n > 5 ? [Math.floor(n/2), Math.ceil(n/2)] : [n]; let i = 0;
    const dy = rows.map((m, r) => Array.from({length:m}, (_, k) => { const s = rows.length > 1 ? (r ? 1.02 : .8) : 1.12, x = 200 + (k-(m-1)/2)*Math.min(100, 372/m), y = (rows.length > 1 ? (r ? 262 : 178) : 238) + Math.abs(k-(m-1)/2)*-6, j = i++;
      return `<g class="dy" data-i="${j}" tabindex="0" role="button" aria-label="Diya ${j+1}" transform="translate(${x.toFixed(1)} ${y}) scale(${s})"><ellipse cy="19" rx="38" ry="6" fill="#0a0415" opacity=".7"/><path d="M-32-2C-30 26 30 26 32-2C16 6-16 6-32-2Z" fill="#b5522a"/><path d="M-32-2C-24 20 0 21 10 17C-10 16-24 8-32-2Z" fill="#7e3118"/><ellipse cy="-2" rx="32" ry="7" fill="#e07b43"/><ellipse cy="-2" rx="25" ry="4.6" fill="#5b1f10"/><g fill="#ffd27a"><circle cx="-16" cy="11" r="2"/><circle cx="-5.500" cy="14" r="2"/><circle cx="5.500" cy="14" r="2"/><circle cx="16" cy="11" r="2"/></g><path class="wick" d="M0-2V-9" stroke="#fff1d9" stroke-width="2.6" stroke-linecap="round"/><g transform="translate(0 -7)"><g class="flame"><circle cy="-12" r="38" fill="#ffa63a" opacity=".16"/><circle cy="-12" r="22" fill="#ffc05a" opacity=".25"/><g class="flick"><path d="M0-36C11-20 12-8 0 0C-12-8-11-20 0-36Z" fill="#ff8a1f"/><path d="M0-25C6-15 7-6 0-1C-7-6-6-15 0-25Z" fill="#ffe08a"/></g></g></g><circle class="hit" cy="-4" r="38"/></g>` }).join('')).join('');
    const bell = x => `<path d="M${x} 0V${26+x%23}" stroke="#ffb03a" stroke-width="1.5"/><g transform="translate(${x} ${26+x%23})" fill="#ffb03a"><circle cy="4" r="6" fill="#f0711c"/><circle cy="14" r="6"/><circle cy="24" r="6" fill="#f0711c"/></g>`;
    return `<div class="yard" data-yard><svg class="scene" viewBox="0 0 400 300" role="group" aria-label="Diyas in a courtyard"><g opacity=".95">${[20,60,100,140,180,220,260,300,340,380].map(bell).join('')}</g><g fill="none" stroke="#6b3357" stroke-width="3"><path d="M40 300V150Q40 88 200 70Q360 88 360 150V300"/><path d="M54 300V156Q54 104 200 86Q346 104 346 156V300" opacity=".5"/></g><path d="M0 286Q200 246 400 286V300H0Z" fill="#2a1130"/>${dy}</svg></div>${say('Touch any diya to light it.')}`;
  },
  run: c => {
    const lit = () => c.q('[data-yard]').style.setProperty('--lit', c.on.size / c.d.items.length);
    const p = progress(c, '.dy', 'lit', ['#ffb03a','#f0711c','#ffd27a','#d6336c']); lit();
    c.qa('.dy').forEach(e => pressable(e, lit));
    return {open:i => { p.tap(i); lit() }};
  }
};

D.letters = {
  html: d => `<div class="grid">${d.items.map((x, i) => `<button class="env" data-i="${i}"><span class="seal">${HEART}</span><b>Open when ${esc(x.h)}</b></button>`).join('')}</div><div class="veil" data-veil role="dialog" aria-modal="true" aria-label="Letter"><article class="letter"><button class="x" data-x aria-label="Close the letter">×</button><h2 data-lh></h2><p data-lt></p><p class="s">${esc(d.from)}</p></article></div>`,
  run: c => {
    const v = c.q('[data-veil]'); let last;
    const paint = () => c.qa('.env').forEach(e => e.classList.toggle('on', c.on.has(+e.dataset.i)));
    const open = i => { c.on.add(i); c.save(); paint(); c.q('[data-lh]').textContent = 'Open when ' + c.d.items[i].h; c.q('[data-lt]').textContent = c.d.items[i].t; v.classList.add('on') };
    const close = () => { v.classList.remove('on'); last?.focus({preventScroll:true}) };
    c.qa('.env').forEach(e => e.onclick = () => { last = e; open(+e.dataset.i); c.q('[data-x]').focus() });
    c.q('[data-x]').onclick = close; v.onclick = e => { if (e.target === v) close() };
    const k = e => { if (e.key === 'Escape') close() }; addEventListener('keydown', k); stop.push(() => removeEventListener('keydown', k));
    paint(); c.finish(false); return {open};
  }
};

const ART = ['<path d="M32 52s-18-11-18-24a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z" class="f"/>','<path d="M14 26h30v14a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z" class="f"/><path d="M44 30h4a6 6 0 0 1 0 12h-5M22 10c-3 4 3 6 0 10M34 10c-3 4 3 6 0 10"/>','<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" class="f"/>','<path d="M42 44A20 20 0 1 1 30 10a16 16 0 0 0 12 34z" class="f"/><path d="M46 12h8l-8 8h8"/>','<path d="M10 30h44v24H10zM7 20h50v10H7z" class="f"/><path d="M32 20v34M32 20c-14 0-14-12-6-12 5 0 6 8 6 12 0-4 1-12 6-12 8 0 8 12-6 12"/>','<path d="M16 56V8"/><path d="M16 10c10-6 16 6 32 0v24c-16 6-22-6-32 0z" class="f"/>','<circle cx="32" cy="32" r="11" class="f"/><path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M15 49l4-4M45 19l4-4"/>','<path d="M40 44V12l14-3v31" /><circle cx="33" cy="45" r="7" class="f"/><circle cx="47" cy="41" r="7" class="f"/><path d="M40 20l14-3"/>'];

D.coupons = {
  html: d => `<div class="track" data-track tabindex="0" aria-label="Coupons, swipe sideways">${d.items.map((x, i) => `<article class="cp" data-i="${i}"><div class="stub"><span>Admit one, ${esc(d.to)}</span></div><div class="in"><svg viewBox="0 0 64 64" aria-hidden="true">${ART[i % 8]}</svg><h3>${esc(x.h)}</h3><p>${esc(x.t)}</p><button class="btn" data-r="${i}">Redeem</button></div><div class="stamp">Redeemed</div></article>`).join('')}</div><div class="nav"><button data-go="-1" aria-label="Previous coupon">←</button><span data-count></span><button data-go="1" aria-label="Next coupon">→</button></div>`,
  run: c => {
    const t = c.q('[data-track]'), cs = c.qa('.cp'), n = cs.length, step = () => cs[0].offsetWidth + 14;
    const paint = () => { cs.forEach((e, i) => { const o = c.on.has(i); e.classList.toggle('on', o); c.q(`[data-r="${i}"]`).textContent = o ? 'Undo' : 'Redeem' }); c.q('[data-count]').textContent = `${c.on.size} of ${n} redeemed` };
    c.qa('[data-r]').forEach(b => b.onclick = () => { const i = +b.dataset.r; if (c.on.has(i)) c.on.delete(i); else { c.on.add(i); rain(['#ffb81c','#ffd9df','#fff6ea']) } c.save(); paint() });
    const to = i => t.scrollTo({left:Math.max(0, Math.min(n-1, i)) * step(), behavior:RM ? 'auto' : 'smooth'});
    c.qa('[data-go]').forEach(b => b.onclick = () => to(Math.round(t.scrollLeft / step()) + +b.dataset.go));
    paint(); c.finish(false); return {open:to};
  }
};

const GLYPH = ['<circle cx="50" cy="60" r="16"/><path d="M50 34V22M50 98V86M24 60H12M88 60H76M32 42l-8-8M76 86l-8-8M68 42l8-8M24 86l8-8"/>','<circle cx="40" cy="62" r="18"/><circle cx="60" cy="62" r="18"/><path d="M50 34c7-7 3-14 0-18-3 4-7 11 0 18z" fill="#f0bf5e"/>','<path d="M50 14v10M36 34h28l6 12v38l-8 10H38l-8-10V46z"/><path d="M50 82c13-11 7-24 0-32-7 8-13 21 0 32z" fill="#c92a62"/>','<path d="M22 56h24v18a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10zM54 56h24v18a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10zM16 94h68"/><path d="M34 46c-4-6 4-8 0-14M66 46c-4-6 4-8 0-14"/>','<path d="M18 100c12-20 44-16 36-38-4-10 6-16 0-28M78 100c-8-18-20-16-10-36 4-8-4-16-6-28"/><circle cx="58" cy="20" r="8" fill="#f0bf5e"/>','<path d="M50 92C16 70 20 38 38 38c8 0 12 8 12 12 0-4 4-12 12-12 18 0 22 32-12 54z" fill="#c92a62"/><path d="M24 24l4 4M76 24l-4 4M50 16v8"/>'];
D.cards = {
  html: d => `<div class="spread">${['What was','What is','What will be'].map((s, i) => `<div><span>${s}</span><button class="card" data-i="${i}" aria-label="${s}: turn the card"><div class="bk"><svg viewBox="0 0 100 160" fill="none" stroke="#f0bf5e" stroke-width="2"><rect x="8" y="8" width="84" height="144" rx="8"/><path d="M50 24L80 80 50 136 20 80zM50 46L68 80 50 114 32 80z"/><path d="M50 92C36 82 40 68 46 68c3 0 4 3 4 5 0-2 1-5 4-5 6 0 10 14-4 24z" fill="#f0bf5e"/></svg></div><div class="ft" data-f="${i}"></div></button></div>`).join('')}</div>${say('Turn over the first card.')}<p class="mid"><button class="btn" data-deal hidden>Deal three more</button></p>`,
  run: c => {
    let round = 0; const cs = c.qa('.card'), open = new Set(), deal = c.q('[data-deal]');
    const idx = i => i * 2 + round;   // items are stored as was, was, is, is, will, will
    const count = () => c.q('[data-count]').textContent = `Reading ${round + 1} of 2`;
    const face = () => cs.forEach((e, i) => { const x = c.d.items[idx(i)]; c.q(`[data-f="${i}"]`).innerHTML = `<svg viewBox="0 0 100 112" fill="none" stroke="#f0bf5e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${GLYPH[idx(i)]}</svg><b>${esc(x.h)}</b>` });
    const flip = i => { open.add(i); cs[i].classList.add('on'); const x = c.d.items[idx(i)], b = c.q('[data-box]'); b.innerHTML = `<h3>${esc(x.h)}</h3><div>${esc(x.t)}</div>`; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (open.size === 3) { if (!round) deal.hidden = false; else setTimeout(() => { rain(['#f0bf5e','#c92a62','#fbeedd']); c.finish(true) }, 1400) } };
    cs.forEach((e, i) => e.onclick = () => flip(i));
    deal.onclick = () => { deal.hidden = true; open.clear(); cs.forEach(e => e.classList.remove('on')); setTimeout(() => { round = 1; face(); count() }, RM ? 0 : 450); c.q('[data-box]').textContent = 'Three more. Turn them over.' };
    face(); count();
    return {open:i => { round = i % 2; face(); count(); flip(i >> 1) }};
  }
};

D.sky = {
  bare: true,
  html: d => `<section class="night" data-night><canvas data-cv aria-hidden="true"></canvas><div class="top"><h1>${esc(d.title)}</h1><p>${esc(d.intro)}</p></div><div data-stars></div><div class="say"><div class="box" data-box aria-live="polite">Tap a glowing star.</div><p class="count" data-count style="margin:10px 0 0"></p><p class="more" data-more hidden><button class="btn">Read the last message</button></p></div></section>`,
  run: c => {
    const {q, d, on} = c, N = d.items.length, box = q('[data-night]'), cv = q('[data-cv]'), x = cv.getContext('2d'), wrap = q('[data-stars]');
    let W, H, bg = [], P = [], name = [], t0 = 0, raf, cx, cy, s;
    const curve = t => [16*Math.sin(t)**3, -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))];
    const size = () => {
      const r = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W*r; cv.height = H*r; x.setTransform(r,0,0,r,0,0);
      s = Math.min(W*.82, H*.4)/34; cx = W/2; cy = H*.47;
      P = Array.from({length:N}, (_, i) => { const [a, b] = curve((i+.0)/N*Math.PI*2); return [cx+a*s, cy+b*s] });
      bg = Array.from({length:Math.round(W*H/2400)}, () => [Math.random()*W, Math.random()*H, Math.random()*1.3+.2, Math.random()*6.3]);
      wrap.innerHTML = P.map((p, i) => `<button class="ws${on.has(i)?' on':''}" data-i="${i}" style="left:${p[0]}px;top:${p[1]}px;--d:${(i*.37%2.4).toFixed(2)}s" aria-label="Star ${i+1}"></button>`).join('');
      c.qa('.ws').forEach(e => e.onclick = () => tap(+e.dataset.i));
      if (on.size === N) letters(false);
    };
    async function letters(anim) {
      try { await document.fonts.load('italic 600 90px "Cormorant Garamond"') } catch (e) {}
      const o = document.createElement('canvas'); o.width = W; o.height = H; const k = o.getContext('2d'), f = z => k.font = `italic 600 ${z}px "Cormorant Garamond","Mukta Vaani",Georgia,serif`;
      f(100); const z = Math.min(s*11, 100*s*25/k.measureText(d.to).width); f(z); k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(d.to, cx, cy-s*1.5);
      const a = k.getImageData(0,0,W,H).data; let st = Math.max(2, Math.round(z/28)), pts;
      do { pts = []; for (let v = 0; v < H; v += st) for (let u = 0; u < W; u += st) if (a[(v*W+u)*4+3] > 130) pts.push([u, v]); st++ } while (pts.length > 2600);
      name = pts.map(p => { const b = bg[Math.floor(Math.random()*bg.length)] || [0,0]; return [p[0]+Math.random()*1.6-.8, p[1]+Math.random()*1.6-.8, b[0], b[1], Math.random()*900, Math.random()*6.3] });
      t0 = anim && !RM ? performance.now() : -1e6; box.classList.add('done'); if (RM) draw(performance.now());
    }
    function draw(t) {
      x.clearRect(0,0,W,H);
      for (const b of bg) { x.globalAlpha = .35+.6*Math.abs(Math.sin(t/1400+b[3])); x.fillStyle = '#fff'; x.beginPath(); x.arc(b[0],b[1],b[2],0,7); x.fill() }
      x.globalAlpha = 1;
      if (on.size > 1 && on.size < N) { x.strokeStyle = '#ffd37a66'; x.lineWidth = 1.2; for (let i = 0; i < N; i++) { const j = (i+1)%N; if (on.has(i) && on.has(j)) { x.beginPath(); x.moveTo(...P[i]); x.lineTo(...P[j]); x.stroke() } } }
      if (name.length) {
        const e = Math.min(1, (t-t0)/1800); x.strokeStyle = '#ff9fb5'; x.lineWidth = 2; x.shadowColor = '#ff9fb5'; x.shadowBlur = 14; x.beginPath();
        for (let i = 0; i <= 90*e; i++) { const [a, b] = curve(i/90*Math.PI*2); x[i ? 'lineTo' : 'moveTo'](cx+a*s, cy+b*s) } x.stroke(); x.shadowBlur = 0;
        for (const p of name) { let u = Math.max(0, Math.min(1, (t-t0-600-p[4])/1500)); u = 1-(1-u)**3; x.globalAlpha = u*(.75+.25*Math.sin(t/500+p[5])); x.fillStyle = '#ffe6b0'; x.beginPath(); x.arc(p[2]+(p[0]-p[2])*u, p[3]+(p[1]-p[3])*u, 1.15, 0, 7); x.fill() }
        x.globalAlpha = 1;
      }
      if (!RM) raf = requestAnimationFrame(draw);
    }
    const cnt = () => q('[data-count]').textContent = `${on.size} of ${N} stars found`;
    function complete(anim) { c.finish(false); setTimeout(() => { letters(anim); q('[data-box]').textContent = 'It was always going to be your name.'; q('[data-more]').hidden = false }, anim ? 2600 : 0) }
    function tap(i) {
      const fresh = !on.has(i); on.add(i); c.save(); cnt(); q(`.ws[data-i="${i}"]`).classList.add('on');
      const b = q('[data-box]'); b.textContent = d.items[i].t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      if (RM) draw(0); if (fresh && on.size === N) complete(true);
    }
    q('[data-more]').onclick = () => go(q('[data-end]'), true);
    size(); cnt(); if (on.size === N) complete(false); draw(0);
    let w0 = W; const rs = () => { if (box.clientWidth !== w0) { w0 = box.clientWidth; size(); if (RM) draw(0) } }; addEventListener('resize', rs);
    stop.push(() => { cancelAnimationFrame(raf); removeEventListener('resize', rs) });
    return {open:tap};
  }
};

/* ---- put it together ---- */
function mount(root, d) {
  stop.forEach(f => f()); stop = [];
  const S = D[d.design] || D.garden, call = d.pet || d.to, n = dayCount(d);
  const photo = /^(data:image\/(jpeg|png|webp);base64,|\/p\/)/.test(d.photo || '') ? d.photo : '';
  document.body.className = 'd-' + (D[d.design] ? d.design : 'garden'); document.title = d.title || 'For you';
  root.innerHTML = `
    <div class="gate${d.skip ? ' gone' : ''}" data-gate><div><p class="k">${esc(KH.kicker(d.occ))}</p><h1>${esc(call)}</h1><p class="f">${esc(d.from)} made something for you</p><button class="btn" data-begin>Open it</button></div></div>
    ${S.bare ? '' : `<header class="top"><h1>${esc(d.title)}</h1><p>${esc(d.intro)}</p></header>`}
    <main>${S.html(d)}</main>
    <section class="end" data-end hidden><h2>${esc(d.end)}</h2>
      ${photo ? `<img class="pic" src="${esc(photo)}" alt="A photo from ${esc(d.from)}">` : ''}
      ${n ? `<p class="num"><b>${n[0]}</b>${n[1]}</p>` : ''}
      ${songOK(d.song) ? `<p class="song"><a class="btn" href="${esc(d.song)}" target="_blank" rel="noopener">Play our song</a></p>` : ''}
      <p class="sign">With love, ${esc(d.from)}</p></section>
    ${d.home ? `<p class="made"><a href="${esc(d.home)}">Make a page like this for someone you love</a></p>` : ''}`;
  const q = s => root.querySelector(s), key = d.id && 'khaas-' + d.id;
  let saved = []; if (key) try { saved = JSON.parse(localStorage.getItem(key)) || [] } catch (e) {}
  const on = new Set(saved.filter(i => i < d.items.length));
  const c = {q, qa: s => [...root.querySelectorAll(s)], d, on,
    save: () => { if (key) try { localStorage.setItem(key, JSON.stringify([...on])) } catch (e) {} },
    finish: scroll => { const e = q('[data-end]'); if (!e) return; e.hidden = false; if (scroll) go(e, true) }};
  const api = S.run(c);
  q('[data-begin]').onclick = () => { q('[data-gate]').classList.add('gone'); api.begin?.() };
  if (d.preview) {
    const w = document.createElement('div'); w.className = 'wm';
    w.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="170"><text x="110" y="90" text-anchor="middle" transform="rotate(-24 110 85)" font-family="sans-serif" font-weight="700" font-size="30" fill="#fff" stroke="#000" stroke-width=".7">PREVIEW</text></svg>')}")`;
    root.append(w);
  }
  if (d.peek === 'end') { c.finish(false); go(q('[data-end]')) }
  else if (d.peek != null && d.items[d.peek]) api.open(d.peek);
  else if (d.skip) api.begin?.();
}
window.Gift = {mount, songOK, designs:D, kit:{esc, RM, HEART, rain, say, tell, pressable, progress, go, onStop:f => stop.push(f)}};
})();
