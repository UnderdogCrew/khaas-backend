/* Designs 7 to 20. Same shape as those in designs.js: html(data) returns markup, run(c) wires it up and returns {open(i), begin?}. */
(() => {
const D = Gift.designs, {esc, RM, HEART, rain, say, tell, progress, go, onStop} = Gift.kit;
const svg = (label, inner, h = 420) => `<svg class="scene" viewBox="0 0 400 ${h}" role="group" aria-label="${label}">${inner}</svg>`;
const tap = (cls, i, word, x, y, inner, hit = '<circle class="hit" r="40"/>') => `<g class="tap ${cls}" data-i="${i}" tabindex="0" role="button" aria-label="${word} ${i+1}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${inner}${hit}</g>`;
/* Spreads n things over rows inside a box. */
function spots(n, x0, x1, y0, y1, per = 4) {
  const rows = Math.ceil(n / per), out = [];
  for (let r = 0, left = n; r < rows; r++) { const m = Math.ceil(left / (rows - r)); left -= m;
    for (let k = 0; k < m; k++) out.push([x0 + (x1-x0) * (k+.5) / m, rows > 1 ? y0 + (y1-y0) * r / (rows-1) : (y0+y1)/2, r, k]) }
  return out;
}
const heart = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-14 0-10-10-5-10-2-10 0-7 0-5 0-7 2-10 5-10 10-10 14 0 0 9Z" fill="${f}"/>`;
const stars = (n, h) => Array.from({length:n}, (_, i) => `<circle cx="${(i*137)%400}" cy="${(i*61)%h}" r="${.6+i%3*.5}" fill="#fff" opacity="${.4+i%4*.15}"/>`).join('');
const cloud = (x, y, s, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse rx="34" ry="11"/><ellipse cx="14" cy="-9" rx="19" ry="13"/><ellipse cx="-13" cy="-6" rx="14" ry="10"/></g>`;
const simple = (sel, word, cols) => c => ({open:progress(c, sel, word, cols).tap});

D.lanterns = {
  html: d => { const n = d.items.length, P = spots(n, 14, 386, n > 5 ? 285 : 335, 362, 5);
    return svg('Paper lanterns beside a river', `<defs><linearGradient id="ls" x2="0" y2="1"><stop stop-color="#0c2b45"/><stop offset=".6" stop-color="#3b5c86"/><stop offset="1" stop-color="#f08d61"/></linearGradient></defs><rect width="400" height="262" fill="url(#ls)"/>${stars(46,170)}<path d="M0 232L60 196 118 226 190 180 262 224 330 190 400 222V262H0Z" fill="#274769"/><path d="M0 246Q90 214 190 240T400 232V264H0Z" fill="#17324f"/><rect y="258" width="400" height="162" fill="#1d5273"/><g fill="#ffb27a" opacity=".55"><rect x="120" y="268" width="150" height="4" rx="2"/><rect x="60" y="284" width="96" height="3" rx="2"/><rect x="230" y="296" width="120" height="3" rx="2"/></g><path d="M0 398Q110 372 220 390T400 380V420H0Z" fill="#0c2b45"/>${P.map((p, i) => tap('lan', i, 'Lantern', p[0], p[1], `<g class="mv" style="--x:${(30+340*(i+.5)/n-p[0]).toFixed(0)}px;--y:${([62,128,90,164][i%4]-p[1]).toFixed(0)}px"><g class="bob"><circle class="glow" r="46" fill="#ffb457"/><path d="M-21-24Q0-36 21-24L25 18Q0 28-25 18Z" fill="#ff9d45"/><path d="M-9-28L-10 23M9-28L10 23" stroke="#d9692a" stroke-width="1.5"/><path d="M0-31Q21-31 21-24L25 18Q14 24 6 25Z" fill="#ffc06f" opacity=".6"/><ellipse cy="19" rx="24" ry="6" fill="#8c3514"/><path d="M0 20C7 12 4 4 0-2-4 4-7 12 0 20Z" fill="#fff0b8"/></g></g>`)).join('')}`) + say('Touch a lantern to let it go.') },
  run: simple('.lan', 'released', ['#ff9d45','#ffc06f','#fff0b8'])
};

D.cake = {
  html: d => { const n = d.items.length, gap = Math.min(40, 250/n), cs = ['#ffd23f','#6ed3cf','#ff7fa0','#fff'];
    const drip = (x, y, w, c) => `<path d="M${x} ${y}h${w}v16${Array.from({length:Math.round(w/26)}, (_, k) => `q-6.500 ${k%2?26:13}-13 0t-13 0`).join('')}Z" fill="${c}"/>`;
    return svg('A birthday cake with candles', `<circle cx="200" cy="190" r="185" fill="#137277"/><circle cx="200" cy="170" r="125" fill="#2a9291"/><g stroke="#ffd23f" stroke-width="1.500">${[[0,40,200,74],[200,74,400,40]].map(([a,b,c,e]) => `<path d="M${a} ${b}Q${(a+c)/2} ${b+40} ${c} ${e}" fill="none"/>`).join('')}</g>${[20,62,104,146,188,230,272,314,356].map((x, i) => `<path d="M${x} ${58+(4-Math.abs(4-i))*5}h26l-13 28z" fill="${cs[i%4]}"/>`).join('')}<ellipse cx="200" cy="392" rx="172" ry="17" fill="#063539"/><path d="M28 372h344l-22 18H50z" fill="#fff4ee"/><rect x="56" y="292" width="288" height="82" rx="12" fill="#ff9fb8"/>${drip(56,292,288,'#fff4ee')}<g fill="#d6325f">${[90,145,200,255,310].map(x => `<circle cx="${x}" cy="350" r="7"/>`).join('')}</g><rect x="84" y="214" width="232" height="80" rx="12" fill="#ffe9c9"/>${drip(84,214,232,'#ff7fa0')}<g fill="#6ed3cf">${[118,159,200,241,282].map(x => `<circle cx="${x}" cy="270" r="6"/>`).join('')}</g><path d="M268 214h36q12 0 12 12v56q0 12-12 12h-16zM300 292h32q12 0 12 12v58q0 12-12 12h-20z" fill="#6d1030" opacity=".1"/>${d.items.map((_, i) => tap('cdl', i, 'Candle', 200+(i-(n-1)/2)*gap, 206, `<rect x="-5" y="-44" width="10" height="52" rx="2" fill="${cs[i%4]}"/><path d="M-5-30L5-38M-5-14L5-22M-5 2L5-6" stroke="#d6325f" stroke-width="2.500"/><path d="M0-44v-7" stroke="#222" stroke-width="2"/><g transform="translate(0 -50)"><g class="flame"><circle cy="-9" r="19" fill="#ffd23f" opacity=".3"/><g class="flick"><path d="M0-27C9-15 9-6 0 0-9-6-9-15 0-27Z" fill="#ff8a1f"/><path d="M0-17C4-10 4-4 0-1-4-4-4-10 0-17Z" fill="#fff0a8"/></g></g><path class="smoke" d="M0-4q-7-9 0-17t0-17" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`, `<rect class="hit" x="${-gap/2}" y="-88" width="${gap}" height="100"/>`)).join('')}`) + say('Tap a candle to blow it out.') },
  run: simple('.cdl', 'blown out', ['#ffd23f','#6ed3cf','#ff7fa0','#fff'])
};

D.balloons = {
  html: d => { const n = d.items.length, P = spots(n, 8, 392, 74, 318, n > 6 ? 4 : 3), cs = ['#f23b4b','#ffd92e','#ff6fb1','#7b4be0','#26c281','#ff8b2b'];
    return svg('Balloons in the sky', `<rect width="400" height="420" fill="#1593d6"/><circle cx="350" cy="40" r="90" fill="#4db4e8"/>${cloud(70,60,1.2,.9)}${cloud(310,200,1,.8)}${cloud(90,370,1.5,.95)}${cloud(300,396,1.8)}${P.map((p, i) => { const c = cs[i%6]; return tap('bln', i, 'Balloon', p[0], p[1]+(p[3]%2)*26, `<g class="fx"><path d="M-22-6L20-14 26 14-18 22Z" fill="#fff"/><path d="M-10 0L14-5M-8 9L16 4" stroke="#1593d6" stroke-width="2.500"/>${[0,1,2,3,4,5].map(k => `<path transform="rotate(${k*60}) translate(0 -38)" d="M-3 6L0-8 4 5Z" fill="${c}"/>`).join('')}</g><g class="mv"><g class="bob"><path d="M0 44q-9 22 1 42t-1 34" stroke="#fff" stroke-width="1.500" fill="none"/><path d="M0 44l-7 9h14z" fill="${c}"/><path d="M0-46C30-46 38-20 34 0 29 24 12 42 0 45-12 42-29 24-34 0-38-20-30-46 0-46Z" fill="${c}"/><path d="M12-43C36-34 38-14 34 0 29 24 12 42 0 45 22 24 26-14 12-43Z" fill="#000" opacity=".12"/><ellipse cx="-15" cy="-22" rx="7" ry="12" transform="rotate(24 -15 -22)" fill="#fff" opacity=".55"/></g></g>`) }).join('')}`) + say('Tap a balloon to pop it.') },
  run: simple('.bln', 'popped', ['#f23b4b','#ffd92e','#ff6fb1','#7b4be0','#26c281'])
};

D.gifts = {
  html: d => { const n = d.items.length, per = 3, rows = Math.ceil(n/per), H = rows*132+30, P = spots(n, 12, 388, 100, 100+(rows-1)*132, per), cs = [['#d62839','#ffc845'],['#fff6e6','#d62839'],['#ffc845','#d62839'],['#ff8aa3','#fff6e6'],['#2f6db5','#ffc845']];
    return svg('Wrapped gifts on shelves', Array.from({length:rows}, (_, r) => { const y = (rows > 1 ? 100+r*132 : 100)+34; return `<rect x="8" y="${y}" width="384" height="11" rx="3" fill="#a9672f"/><rect x="8" y="${y+8}" width="384" height="5" fill="#7c451b"/>` }).join('') + P.map((p, i) => { const [a, b] = cs[i%5], w = 36+(i%2)*5, h = 50+(i*7)%14; return tap('gft', i, 'Gift', p[0], p[1], `<ellipse cy="34" rx="${w}" ry="4" fill="#062a20" opacity=".5"/><g transform="translate(0 ${-h+14})"><g class="fx">${heart(0,0,2,'#ffe08a')}<circle cx="-24" cy="-6" r="3" fill="#fff"/><circle cx="25" cy="-12" r="3" fill="#ffc845"/><circle cx="14" cy="-26" r="2" fill="#fff"/></g></g><rect x="${-w}" y="${34-h}" width="${2*w}" height="${h}" rx="3" fill="${a}"/><rect x="${w*.4}" y="${34-h}" width="${w*.6}" height="${h}" fill="#000" opacity=".1"/><rect x="-6" y="${34-h}" width="12" height="${h}" fill="${b}"/><g transform="translate(0 ${34-h})"><g class="lid"><rect x="${-w-5}" y="-13" width="${2*w+10}" height="17" rx="3" fill="${a}"/><rect x="${-w-5}" y="1" width="${2*w+10}" height="3" fill="#000" opacity=".15"/><rect x="-6" y="-13" width="12" height="17" fill="${b}"/><path d="M0-13C-26-38-30-12 0-13 30-12 26-38 0-13Z" fill="${b}"/><circle cy="-14" r="5" fill="${b}"/></g></g>`, '<circle class="hit" r="46"/>') }).join(''), H) + say('Choose a box and open it.') },
  run: simple('.gft', 'opened', ['#d62839','#ffc845','#fff6e6','#ff8aa3'])
};

D.scratch = {
  html: d => `<div class="sc" data-sc><div class="pan"><small>You have won</small><h3 data-h></h3><p data-t></p><canvas data-cv tabindex="0" role="button" aria-label="Scratch card. Rub it, or press Enter to reveal"></canvas></div></div><div class="nav"><button data-go="-1" aria-label="Previous card">←</button><span data-count></span><button data-go="1" aria-label="Next card">→</button></div>`,
  run: c => { let i = 0, down = false, last, hits; const n = c.d.items.length, q = c.q, cv = q('[data-cv]'), x = cv.getContext('2d'), sc = q('[data-sc]');
    const cover = () => { const r = Math.min(devicePixelRatio || 1, 2), W = cv.offsetWidth, H = cv.offsetHeight; if (!W) return; cv.width = W*r; cv.height = H*r; x.setTransform(r,0,0,r,0,0); hits = new Set();
      const g = x.createLinearGradient(0,0,W,H); [['#e0a21b',0],['#ffe58a',.35],['#d99512',.6],['#ffdf73',1]].forEach(([a, b]) => g.addColorStop(b, a)); x.fillStyle = g; x.fillRect(0,0,W,H);
      x.fillStyle = '#8a5a0055'; for (let a = 0; a < W+30; a += 34) for (let b = 0; b < H+30; b += 34) { x.beginPath(); x.arc(a+(b/34%2)*17, b, 2.6, 0, 7); x.fill() }
      x.fillStyle = '#5a3500'; x.textAlign = 'center'; x.font = '700 30px "Baloo Bhai 2",sans-serif'; x.fillText('Scratch here', W/2, H/2+10) };
    const paint = () => { sc.classList.toggle('on', c.on.has(i)); q('[data-count]').textContent = `Card ${i+1} of ${n}` };
    const show = k => { i = (k+n)%n; const v = c.d.items[i]; q('[data-h]').textContent = v.h; q('[data-t]').textContent = v.t; cv.style.transition = 'none'; paint(); cover(); void cv.offsetWidth; cv.style.transition = '' };
    const win = () => { if (c.on.has(i)) return; c.on.add(i); c.save(); paint(); rain(['#ffd23d','#ff7fc1','#7be0ff']); if (c.on.size === n) setTimeout(() => c.finish(true), 2200) };
    /* The card is cut into squares; once 45% have been rubbed the rest clears itself. */
    const rub = e => { const b = cv.getBoundingClientRect(), p = [e.clientX-b.left, e.clientY-b.top]; x.globalCompositeOperation = 'destination-out'; x.lineWidth = 46; x.lineCap = 'round'; x.beginPath(); x.moveTo(...(last || p)); x.lineTo(p[0]+.1, p[1]); x.stroke(); x.globalCompositeOperation = 'source-over';
      const a = last || p, m = Math.ceil(Math.hypot(p[0]-a[0], p[1]-a[1])/12)+1; for (let k = 0; k <= m; k++) { const u = a[0]+(p[0]-a[0])*k/m, v = a[1]+(p[1]-a[1])*k/m; for (const [f, g] of [[0,0],[16,0],[-16,0],[0,16],[0,-16]]) { const s = u+f, t = v+g; if (s >= 0 && t >= 0 && s < b.width && t < b.height) hits.add((s/24|0)+'.'+(t/24|0)) } }
      last = p; if (hits.size > Math.ceil(b.width/24)*Math.ceil(b.height/24)*.45) { down = false; win() } };
    cv.onpointerdown = e => { down = true; last = null; try { cv.setPointerCapture(e.pointerId) } catch (z) {} rub(e) }; cv.onpointermove = e => { if (down) rub(e) }; cv.onpointerup = cv.onpointercancel = () => { down = false };
    cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); win() } };
    c.qa('[data-go]').forEach(e => e.onclick = () => show(i + +e.dataset.go)); show(0); document.fonts.ready.then(() => { if (cv.isConnected && !hits.size) cover() }); if (c.on.size === n) c.finish(false);
    let w = innerWidth; const rs = () => { if (innerWidth !== w) { w = innerWidth; cover() } }; addEventListener('resize', rs); onStop(() => removeEventListener('resize', rs));
    return {open:k => { c.on.add(k); show(k) }} }
};

D.kites = {
  html: d => { const n = d.items.length, P = spots(n, 14, 386, 58, 226, n > 6 ? 4 : 3), cs = [['#e0245e','#ffd23f'],['#1b8a8f','#fff3e2'],['#ffd23f','#d63a2f'],['#5a35a8','#ff9ec0'],['#fff3e2','#e0245e'],['#2f7d3b','#ffd23f']];
    const roof = (x, y, w, c, win) => `<rect x="${x}" y="${y}" width="${w}" height="${420-y}" fill="${c}"/><rect x="${x-4}" y="${y-7}" width="${w+8}" height="9" fill="${c}"/>${Array.from({length:win}, (_, k) => `<path d="M${x+12+k*30} ${y+48}v-17a7 7 0 0 1 14 0v17z" fill="#ffc861"/>`).join('')}`;
    return svg('Kites over the rooftops', `<defs><linearGradient id="ks" x2="0" y2="1"><stop stop-color="#ffc06a"/><stop offset=".6" stop-color="#ff8259"/><stop offset="1" stop-color="#d9505c"/></linearGradient></defs><rect width="400" height="420" fill="url(#ks)"/><circle cx="312" cy="262" r="46" fill="#ffe6a0"/>${cloud(70,120,1,.35)}${cloud(300,60,1.2,.35)}<path d="M0 330h46v-20h40v26h60v-34h50v24h70v-20h44v26h90v90H0Z" fill="#a83b50"/>${P.map((p, i) => { const [a, b] = cs[i%6], X = p[0], Y = p[1]+(p[3]%2)*24; return tap('kt', i, 'Kite', X, Y, `<path class="str" d="M0 0Q${(200-X)*.2} ${(342-Y)*.7} ${200-X} ${342-Y}" fill="none" stroke="#fff3e2" stroke-width="1.500"/><g class="sw"><g class="mv"><path d="M0-32L31 0 0 34-31 0Z" fill="${a}"/><path d="M0-32L31 0 0 34Z" fill="${b}"/><circle r="9" fill="${a}"/><path d="M0-9A9 9 0 0 0 0 9Z" fill="${b}"/><path d="M0-32V34M-31 0Q0-20 31 0" stroke="#4b1523" stroke-width="1.300" fill="none"/><path d="M0 34l-9 13h18z" fill="${a}"/></g></g>`) }).join('')}${roof(-6,372,120,'#7d2a3c',3)}${roof(290,362,120,'#7d2a3c',3)}${roof(118,380,168,'#5c1c2d',5)}<g fill="#2f0d17"><circle cx="200" cy="334" r="7"/><path d="M193 342h14l3 32h-20z"/><path d="M207 346l12-10 3 3-13 14zM193 346l-10-8-3 3 11 13z"/></g>`) + say('Touch a kite to catch it.') },
  run: simple('.kt', 'caught', ['#e0245e','#ffd23f','#1b8a8f','#5a35a8'])
};

const POT = ['#ffc52e','#e5277e','#ff8126','#4fae3e','#1c86c4','#fff8ec','#8b3fc0','#d3202f'];
D.rangoli = {
  html: d => { const n = d.items.length, R = 188, w = (R-20)/n;
    const ring = i => { const a = 20+i*w*.92, b = 20+(i+1)*w+4, m = [8,8,12,16,16,20,24,24][i], s = Math.PI/m, y = r => -r, half = (a+b)/2*Math.tan(s)*.94;
      const shape = i % 3 === 1 ? `M0 ${y(a)}L${half} ${y((a+b)/2)} 0 ${y(b)} ${-half} ${y((a+b)/2)}Z` : `M0 ${y(a)}C${half*1.5} ${y(a+(b-a)*.35)} ${half*1.2} ${y(a+(b-a)*.8)} 0 ${y(b)}C${-half*1.2} ${y(a+(b-a)*.8)} ${-half*1.5} ${y(a+(b-a)*.35)} 0 ${y(a)}Z`;
      return `<g data-ring="${i}" style="--c:${POT[i]}">${Array.from({length:m}, (_, k) => `<path style="--n:${k}" transform="rotate(${k*360/m+(i%2)*180/m})" d="${shape}"/>`).join('')}</g>` };
    return `<svg class="rg" viewBox="-200 -200 400 400" role="img" aria-label="A rangoli"><circle r="197" fill="#7a3019"/>${Array.from({length:36}, (_, k) => `<circle r="2.500" cx="${193*Math.cos(k*Math.PI/18)}" cy="${193*Math.sin(k*Math.PI/18)}" fill="#fff5e8"/>`).join('')}${d.items.map((_, i) => ring(n-1-i)).join('')}<circle r="17" fill="#ffc52e"/><circle r="8" fill="#d3202f"/></svg><div class="pots">${d.items.map((x, i) => `<button class="pot" data-i="${i}" style="--c:${POT[i]}" aria-label="${esc(x.h)}"></button>`).join('')}</div>${say('Pick a colour.')}` },
  run: c => { const paint = () => c.qa('[data-ring]').forEach(g => g.classList.toggle('on', c.on.has(+g.dataset.ring))), p = progress(c, '.pot', 'colours added', POT); paint();
    c.qa('.pot').forEach(e => e.addEventListener('click', paint)); return {open:i => { p.tap(i); paint() }} }
};

D.chocolates = {
  html: d => { const n = d.items.length, per = n > 6 ? 4 : 3, rows = Math.ceil(n/per), H = rows*92+64, P = spots(n, 28, 372, 78, 78+(rows-1)*92, per), cs = ['#6b2f1c','#8f4a2a','#4a1d12','#b36b3f','#f0d3b0'];
    const S = ['<rect x="-23" y="-23" width="46" height="46" rx="9"/>','<circle r="25"/>','<path d="M0 26C-38 4-28-24-13-24-5-24 0-17 0-12 0-17 5-24 13-24 28-24 38 4 0 26Z"/>','<path d="M-14-25h28l12 14v22l-12 14h-28l-12-14v-22z"/>'], T = ['<path d="M-15-9L15-15M-15 2L15-4M-15 13L15 7" stroke-width="4"/>','<path d="M0-13a13 13 0 1 1-13 13M0-5a5 5 0 1 1-5 5" stroke-width="4" fill="none"/>','<path d="M-14-10q4-8 10-5" stroke-width="4" fill="none"/>','<path d="M0-14V14M-14 0H14M-10-10L10 10M10-10L-10 10" stroke-width="3"/>'];
    return svg('A box of chocolates', `<rect x="10" y="12" width="380" height="${H-20}" rx="26" fill="#a81e44"/><rect x="10" y="12" width="380" height="${H-28}" rx="26" fill="#e8557a"/><rect x="24" y="26" width="352" height="${H-56}" rx="16" fill="#7a1230"/>${P.map((p, i) => { const k = (i+p[2])%4, c = cs[(i*2)%5]; return tap('chc', i, 'Chocolate', p[0], p[1], `<path d="${Array.from({length:20}, (_, q) => { const a = q*Math.PI/10, r = q%2 ? 34 : 39; return (q ? 'L' : 'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1) }).join('')}Z" fill="#ffe3e6"/><circle r="30" fill="#f5b9c4"/><g class="fx">${heart(0,1,1.5,'#e8557a')}</g><g class="mv"><g fill="#000" opacity=".25" transform="translate(2 4)">${S[k]}</g><g fill="${c}">${S[k]}</g><g transform="scale(.82) translate(-2 -3)" fill="#fff" opacity=".13">${S[k]}</g><g stroke="${c === '#f0d3b0' ? '#8f4a2a' : i%3 ? '#f0d3b0' : '#ff8fa8'}" stroke-linecap="round">${T[k]}</g></g>`) }).join('')}`, H) + say('Pick a chocolate.') },
  run: simple('.chc', 'tasted', ['#e8557a','#ffe3e6','#b36b3f','#ff8fa8'])
};

D.bottles = {
  html: d => { const n = d.items.length, P = spots(n, 12, 388, 172, 338, n > 6 ? 4 : 3), wave = (y, c, o = 1) => `<path d="M0 ${y}${Array.from({length:8}, () => 'q12.500-9 25 0t25 0').join('')}V420H0Z" fill="${c}" opacity="${o}"/>`;
    return svg('Bottles floating in the sea', `<rect width="400" height="130" fill="#9be2ee"/><circle cx="78" cy="52" r="26" fill="#fff2b0"/>${cloud(200,46,1)}${cloud(330,70,.8,.8)}<path d="M286 112h64l-10 16h-46zM316 110V66l28 38h-28zM312 110V74l-20 30h20z" fill="#fff"/><path d="M286 112h64l-10 16h-46z" fill="#e4572e"/>${wave(126,'#2fb0c4')}${wave(196,'#1a97b0')}${wave(278,'#0f7d99')}${P.map((p, i) => tap('btl', i, 'Bottle', p[0], p[1]+(p[3]%2)*16, `<g class="bob"><g transform="rotate(${i%2 ? 16 : -14})"><g class="nt"><rect x="-8" y="-14" width="16" height="42" rx="3" fill="#fff6df"/><path d="M-8 4h16v6h-16z" fill="#e4572e"/></g><path class="cork" d="M-6-46h12v14h-12z" fill="#b98046"/><path d="M-8-38h16v14q14 7 14 20v34q0 9-9 9h-26q-9 0-9-9v-34q0-13 14-20z" fill="#d8fff2" opacity=".5"/><path d="M-8-38h16v14q14 7 14 20v34q0 9-9 9h-26q-9 0-9-9v-34q0-13 14-20z" fill="none" stroke="#eafffa" stroke-width="2.500"/><path d="M-15 0v26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><g class="fx"><g transform="translate(0 -50)"><path d="M-24-16Q0-22 24-16V18Q0 12-24 18Z" fill="#fff6df"/><path d="M-24-16q-5 3 0 7M24 18q5-3 0-7" stroke="#d8b878" stroke-width="3" fill="none"/><g>${heart(0,0,1,'#e4572e')}</g></g></g></g></g><path d="M-36 34q9-7 18 0t18 0 18 0 18 0v12h-72z" fill="${p[1] > 260 ? '#0f7d99' : '#1a97b0'}"/>`)).join('')}${wave(398,'#0b6c86')}`) + say('Open a bottle and read the note.') },
  run: simple('.btl', 'opened', ['#fff6df','#ffd98a','#9be2ee'])
};

D.cassette = {
  html: d => { const reel = x => `<g transform="translate(${x} 112)"><circle r="31" fill="#2b0f1c"/><g class="reel"><circle r="21" fill="#ffe9c9"/>${[0,60,120,180,240,300].map(a => `<rect x="-3" y="-21" width="6" height="9" transform="rotate(${a})" fill="#2b0f1c"/>`).join('')}<circle r="7" fill="#2b0f1c"/></g></g>`;
    return `<div data-tape><svg class="tape" viewBox="0 0 400 256" role="img" aria-label="A cassette tape"><rect y="8" width="400" height="248" rx="20" fill="#7d2412" opacity=".45"/><rect width="400" height="248" rx="20" fill="#2b0f1c"/><rect x="24" y="20" width="352" height="164" rx="10" fill="#ffe9c9"/><rect x="24" y="66" width="352" height="16" fill="#ff6b3d"/><rect x="24" y="82" width="352" height="16" fill="#ffc53d"/><rect x="24" y="98" width="352" height="16" fill="#1fa39a"/><rect x="24" y="114" width="352" height="16" fill="#2b4c8c"/><rect x="90" y="72" width="220" height="80" rx="40" fill="#4a2030"/>${reel(134)}${reel(266)}<rect x="176" y="94" width="48" height="36" rx="4" fill="#8a5a4a"/><text x="200" y="50" text-anchor="middle" font-size="25" font-family="Righteous,Baloo Bhai 2,Mukta Vaani,sans-serif" fill="#2b0f1c" ${d.title.length > 22 ? 'textLength="330" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(d.title)}</text><text x="40" y="174" font-size="16" font-weight="700" font-family="Mukta Vaani,sans-serif" fill="#2b0f1c">Side A</text><path d="M84 248l14-46h204l14 46z" fill="#4a2030"/><g fill="#ff6b3d"><circle cx="126" cy="230" r="6"/><circle cx="274" cy="230" r="6"/></g><g fill="#8a5a4a"><circle cx="16" cy="16" r="5"/><circle cx="384" cy="16" r="5"/><circle cx="16" cy="232" r="5"/><circle cx="384" cy="232" r="5"/></g></svg></div>${say('Press a track to play it.')}<div class="trks">${d.items.map((x, i) => `<button class="trk" data-i="${i}"><i></i><span>${esc(x.h)}</span></button>`).join('')}</div>` },
  run: c => { const p = progress(c, '.trk', 'played', ['#ff6b3d','#ffc53d','#1fa39a','#2b4c8c']), now = i => { c.q('[data-tape]').classList.add('play'); c.qa('.trk').forEach((e, k) => e.classList.toggle('now', k === i)) };
    c.qa('.trk').forEach((e, i) => e.addEventListener('click', () => { now(i); const b = c.q('[data-box]').getBoundingClientRect(); if (b.top < 0) scrollTo({top:b.top+scrollY-90, behavior:RM ? 'auto' : 'smooth'}) }));
    return {open:i => { p.tap(i); now(i) }} }
};

const VIEW = [
  '<rect width="400" height="280" fill="#ffb27a"/><circle cx="200" cy="170" r="62" fill="#fff0b8"/><path d="M0 190L90 120 170 190 260 110 400 200V280H0Z" fill="#e0675c"/><path d="M0 226Q120 180 240 220T400 210V280H0Z" fill="#8a3350"/>',
  '<rect width="400" height="280" fill="#2c7fb8"/><path d="M40 280V130h70v-34h64v60h54v-80h70v104h62v100z" fill="#154b75"/><g fill="#ffd98a"><path d="M124 116h12v14h-12zM150 116h12v14h-12zM244 96h12v14h-12zM272 96h12v14h-12zM244 128h12v14h-12zM60 150h12v14H60zM310 200h12v14h-12zM190 176h12v14h-12z"/></g><circle cx="336" cy="110" r="22" fill="#ffd98a"/>',
  '<rect width="400" height="280" fill="#f4a63a"/><circle cx="200" cy="196" r="78" fill="#fff"/><circle cx="200" cy="196" r="56" fill="#ffe3c2"/><circle cx="184" cy="188" r="22" fill="#d2452f"/><circle cx="222" cy="198" r="19" fill="#4b9a46"/><circle cx="196" cy="222" r="15" fill="#ffcf4a"/><path d="M84 130v130M76 130v30q8 12 16 0v-30M314 130q-14 30 0 60v70" stroke="#7a3413" stroke-width="7" fill="none" stroke-linecap="round"/>',
  '<rect width="400" height="280" fill="#ff7b6b"/><rect y="190" width="400" height="90" fill="#4a3b52"/><path d="M0 235h400" stroke="#fff" stroke-width="5" stroke-dasharray="34 24"/><g><path d="M96 214v-34q0-32 34-32h50q24 0 32 28l24 6v32z" fill="#ffd23f"/><path d="M118 176v-6q0-10 12-10h16v16zM156 160h22q12 0 16 16h-38z" fill="#2b4a5e"/><path d="M96 200h140v14H96z" fill="#2f7d3b"/><circle cx="126" cy="216" r="15" fill="#1c1720"/><circle cx="212" cy="216" r="15" fill="#1c1720"/></g>',
  '<rect width="400" height="280" fill="#1b2358"/><circle cx="300" cy="120" r="34" fill="#ffe9a8"/><circle cx="286" cy="112" r="30" fill="#1b2358"/>' + stars(40,200) + '<path d="M0 230Q90 190 190 222T400 206V280H0Z" fill="#0d1236"/><path d="M96 240v-46l34-26 34 26v46z" fill="#3a2f6e"/><rect x="120" y="202" width="20" height="20" fill="#ffd98a"/>'];
D.postcards = {
  html: d => `<div class="pc"><button data-card></button></div><div class="nav"><button data-go="-1" aria-label="Previous postcard">←</button><span data-count></span><button data-go="1" aria-label="Next postcard">→</button></div>`,
  run: c => { let i = 0; const n = c.d.items.length, b = c.q('[data-card]'), d = c.d;
    const show = k => { i = (k+n)%n; const x = d.items[i]; b.classList.remove('on'); b.setAttribute('aria-label', 'Postcard '+(i+1)+', tap to turn');
      b.innerHTML = `<div class="a"><svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${VIEW[i%5]}</svg><span><small>Greetings from</small>${esc(x.h)}</span></div><div class="b"><p>${esc(x.t)}</p><div><svg viewBox="0 0 62 74" aria-hidden="true"><rect width="62" height="74" fill="#fff" stroke="#17403d" stroke-width="2" stroke-dasharray="4 3"/><rect x="7" y="7" width="48" height="60" fill="#ff8a5c"/>${heart(31,38,1.5,'#fff')}</svg>${esc(d.to)}</div></div>`; c.q('[data-count]').textContent = `${i+1} of ${n}` };
    const flip = () => { b.classList.toggle('on'); const f = !c.on.has(i); c.on.add(i); c.save(); if (f && c.on.size === n) setTimeout(() => { rain(['#ff8a5c','#fffaf0','#ffd98a']); c.finish(false) }, 1200) };
    b.onclick = flip; c.qa('[data-go]').forEach(e => e.onclick = () => show(i + +e.dataset.go)); show(0); if (c.on.size === n) c.finish(false);
    return {open:k => { show(k); flip() }} }
};

D.journey = {
  html: d => `<div class="jn"><svg class="trn" data-train viewBox="0 0 56 64" aria-hidden="true"><rect x="6" y="4" width="44" height="54" rx="13" fill="#b3202c"/><rect x="6" y="4" width="44" height="46" rx="13" fill="#e23744"/><rect x="12" y="12" width="14" height="15" rx="3" fill="#fff3c4"/><rect x="30" y="12" width="14" height="15" rx="3" fill="#fff3c4"/><rect x="6" y="32" width="44" height="6" fill="#ffcf4a"/><circle cx="16" cy="45" r="4" fill="#fff"/><circle cx="40" cy="45" r="4" fill="#fff"/><path d="M10 58h36l4 6H6z" fill="#2a1038"/></svg>${d.items.map((x, i) => `<button class="stn" data-i="${i}"><b>${esc(x.h)}</b><span><i>${esc(x.t)}</i></span></button>`).join('')}</div>`,
  run: c => { const E = c.qa('.stn'), n = E.length, t = c.q('[data-train]'); let at = 0;
    const move = () => t.style.transform = `translateY(${E[at].offsetTop}px)`, paint = () => E.forEach((e, i) => e.classList.toggle('on', c.on.has(i)));
    const open = i => { const f = !c.on.has(i); at = i; c.on.add(i); c.save(); paint(); move(); if (f && c.on.size === n) setTimeout(() => { rain(['#ffcf4a','#f0787a','#fff']); c.finish(true) }, 2200) };
    E.forEach((e, i) => e.onclick = () => open(i)); paint();
    const ro = new ResizeObserver(move); ro.observe(E[0].parentNode); onStop(() => ro.disconnect()); if (c.on.size === n) c.finish(false);
    return {open} }
};

D.newspaper = {
  bare: true,
  html: d => `<article class="np"><h1>${esc(d.title)}</h1><div class="ear"><span>${new Date().toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</span><span>Special edition</span></div><p class="lead">${esc(d.intro)}</p><div class="cols">${d.items.map((x, i) => `<button class="art" data-i="${i}"><h3>${esc(x.h)}</h3><span><i>${esc(x.t)}</i></span><em>Read the story</em></button>`).join('')}</div></article>`,
  run: c => { const paint = () => c.qa('.art').forEach((e, i) => e.classList.toggle('on', i === 0 || c.on.has(i))), open = i => { c.on.add(i); c.save(); paint() };
    c.qa('.art').forEach((e, i) => e.onclick = () => open(i)); paint(); c.finish(false);
    return {open, begin:() => { const e = c.q('.np'); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '' }} }
};

D.chat = {
  bare: true,
  html: d => `<header class="chh"><i>${esc([...d.from][0] || '')}</i><div><b>${esc(d.from)}</b><small data-st>${esc(d.intro)}</small></div></header><p class="cht">${esc(d.title)}</p><div class="ch" data-ch aria-live="polite"></div>`,
  run: c => { const box = c.q('[data-ch]'), n = c.d.items.length; let i = 0, tm, live = true, started = false; onStop(() => { live = false; clearTimeout(tm) });
    const add = k => { const b = document.createElement('button'); b.className = 'bub'; b.innerHTML = `<span>${esc(c.d.items[k].t)}</span>${HEART}`; b.setAttribute('aria-label', c.d.items[k].t + '. Tap to like'); b.onclick = () => b.classList.toggle('on'); box.append(b) };
    const status = s => c.q('[data-st]').textContent = s;
    const fin = () => { status('online'); c.on.add(0); c.save(); c.finish(false) };
    const all = k => { while (i < k) add(i++) };
    const next = () => { if (!live) return; if (i >= n) return fin(); const t = document.createElement('div'); t.className = 'bub dots3'; t.innerHTML = '<i></i><i></i><i></i>'; box.append(t); status('typing…'); stick();
      tm = setTimeout(() => { t.remove(); add(i++); stick(); tm = setTimeout(next, 650) }, 700 + Math.min(1500, c.d.items[i].t.length*28)) };
    const stick = () => { const e = document.documentElement; if (e.scrollHeight - innerHeight - scrollY < 260) scrollTo({top:e.scrollHeight, behavior:RM ? 'auto' : 'smooth'}) };
    if (c.on.has(0)) { all(n); fin(); started = true }
    return {open:k => { started = true; all(k+1); box.lastChild.scrollIntoView ? go(box.lastChild) : 0 }, begin:() => { if (started) return; started = true; if (RM) { all(n); fin() } else next() }} }
};
})();
