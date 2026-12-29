// The more you reject, the more you get. Real cookies, simple circle physics.
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), FILM = Q.has('film'), c = $('#c'), g = c.getContext('2d'), no = $('#no'), yes = $('#yes'), fl = $('#float'), ask = $('#ask'), line = $('#line'), head = $('#head');
FILM && document.body.classList.add('film');
let seed = +Q.get('seed') || (FILM ? 7 : Date.now() % 1e6), W, H, R, D, now = 0, B = [], queue = [], open = false, taps = 0, done = false, grab = null, ptr = [0, 0], drift = null; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, log = window.__log = [];
// ---- cookies are painted once, then stamped
const SP = 220, sprites = [];
function bake(k) {
  const e = document.createElement('canvas'); e.width = e.height = SP; const x = e.getContext('2d'), m = SP / 2, r = m - 6, dark = k % 3 === 2, pal = dark ? ['#8a4e2a', '#6b3517', '#4a2210', '#f6e7cf'] : [['#efb566', '#d98f3f', '#a9601f', '#4a2412'], ['#f4c47c', '#e2a050', '#b56f2a', '#3d1c0d']][k % 2];
  x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, q = r - 3 - 2.6 * Math.sin(a * 5 + k) - 2 * Math.sin(a * 9 + k * 2); x.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); } x.closePath();
  const G = x.createRadialGradient(m - 26, m - 34, 8, m, m, r); G.addColorStop(0, pal[0]); G.addColorStop(.68, pal[1]); G.addColorStop(1, pal[2]); x.fillStyle = G; x.fill(); x.save(); x.clip();
  for (let i = 0; i < 90; i++) { const a = rnd() * 6.3, q = Math.sqrt(rnd()) * r; x.globalAlpha = .1 + rnd() * .14; x.fillStyle = rnd() < .5 ? pal[2] : '#fff2d2'; x.beginPath(); x.arc(m + Math.cos(a) * q, m + Math.sin(a) * q, 1.5 + rnd() * 5, 0, 7); x.fill(); }
  x.globalAlpha = .35; x.strokeStyle = pal[2]; x.lineWidth = 3; for (let i = 0; i < 3; i++) { let a = rnd() * 6.3, q = r * (.35 + rnd() * .3), X = m + Math.cos(a) * q, Y = m + Math.sin(a) * q; x.beginPath(); x.moveTo(X, Y); for (let j = 0; j < 4; j++) x.lineTo(X += (rnd() - .5) * 34, Y += (rnd() - .5) * 34); x.stroke(); }
  x.globalAlpha = 1; const face = k < 4, n = face ? 6 : 9;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k + rnd() * .4, q = r * (face ? .76 : i % 3 === 0 ? .22 : .66) + rnd() * 6, X = m + Math.cos(a) * q, Y = m + Math.sin(a) * q, z = 10 + rnd() * 5; x.save(); x.translate(X, Y); x.rotate(rnd() * 3); x.fillStyle = 'rgba(60,20,0,.35)'; x.beginPath(); x.ellipse(1, 4, z + 2, z * .85, 0, 0, 7); x.fill(); x.fillStyle = pal[3]; x.beginPath(); x.ellipse(0, 0, z, z * .82, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(-z * .3, -z * .3, z * .3, z * .18, -.6, 0, 7); x.fill(); x.restore(); }
  x.restore(); e.face = face; return e;
}
for (let i = 0; i < 12; i++) sprites.push(bake(i));
// ---- layout
function size() { const w = W; W = innerWidth; H = innerHeight; D = Math.min(3, Q.get('dpr') || devicePixelRatio || 1); c.width = W * D; c.height = H * D; R = Math.sqrt(W * H / 57) * .5; R = Math.max(24, Math.min(64, R)); if (w && w !== W) for (const b of B) { b.x = Math.min(b.x, W - b.r); b.y = Math.min(b.y, H - b.r); } }
addEventListener('resize', size); size();
const drop = (n, gap, big = 1) => { let t = now + 60; for (let i = 0; i < n; i++) queue.push([t += gap * (.6 + rnd() * .8), big]); };
const total = () => B.length + queue.length;
function spawn(big) { const r = R * (.82 + rnd() * .36) * big, k = B.length ? Math.floor(rnd() * sprites.length) : 0; B.push({ x: big > 1 ? W * .56 : r + rnd() * (W - 2 * r), y: -r - 10, vx: (rnd() - .5) * 160, vy: 500 + rnd() * 250, r, a: rnd() * 6.3, w: (rnd() - .5) * 6, k: big > 1 ? 1 : k, sq: 0 }); }
// ---- physics
const SUB = 5, LIFT = FILM ? 104 : 0; // the video crops the bottom of the page
function step(ms) {
  now += ms; while (queue.length && queue[0][0] <= now) spawn(queue.shift()[1]);
  const h = ms / 1000 / SUB, hits = [];
  for (let s = 0; s < SUB; s++) {
    for (const b of B) { b.vy += 2600 * h; if (b === grab) { b.vx = (ptr[0] - b.x) / h * .3; b.vy = (ptr[1] - b.y) / h * .3; } b.px = b.x; b.py = b.y; b.x += b.vx * h; b.y += b.vy * h; }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < B.length; i++) { const p = B[i]; for (let j = i + 1; j < B.length; j++) { const q = B[j], dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r; if (Math.abs(dx) > m || Math.abs(dy) > m) continue; const d = Math.hypot(dx, dy) || .01; if (d >= m) continue; const o = (m - d) / d / 2, f = p === grab ? 0 : q === grab ? 2 : 1; p.x -= dx * o * f; p.y -= dy * o * f; q.x += dx * o * (2 - f); q.y += dy * o * (2 - f); it === 0 && hits.push([p, q]); } }
      for (const b of B) { b.x = Math.max(b.r, Math.min(W - b.r, b.x)); if (!open && b.y > H - LIFT - b.r) { b.y = H - LIFT - b.r; b.floor = 1; } }
    }
    for (const b of B) { const ox = b.vx, oy = b.vy; b.vx = (b.x - b.px) / h; b.vy = (b.y - b.py) / h; const lost = Math.hypot(b.vx - ox, b.vy - oy); if (oy > 420 && lost > 380 && now - (b.last || 0) > 260) { b.last = now; b.sq = 1; log.push(['bonk', now, Math.min(1, oy / 1500), b.x / W]); FILM || crunch(Math.min(1, oy / 1500)); } const cap = 2600, v = Math.hypot(b.vx, b.vy); if (v > cap) { b.vx *= cap / v; b.vy *= cap / v; } b.vx *= .9985; const roll = b.floor ? b.vx / b.r : b.w; b.w += (roll - b.w) * .02; b.w *= .995; b.a += b.w * h; b.floor = 0; b.sq *= .955; }
    for (const [p, q] of hits.splice(0)) { const t = (p.vx - q.vx) * .02; p.vx -= t; q.vx += t; }
  }
  if (open && B.length && B.every(b => b.y > H + b.r * 2)) { B = []; open = false; log.push(['empty', now]); after(); }
  place(); draw();
}
let after = () => {}, floatY = 0; const timers = [];
function place() { if (fl.hidden) return; let top = H; for (const b of B) if (Math.abs(b.x - W / 2) < 125 + b.r * .4 && b.vy < 900 && b.y > 0) top = Math.min(top, b.y - b.r); const y = Math.max(70, Math.min(H - 70, top - 56)); floatY += (y - floatY) * .12; fl.style.transform = `translateY(${floatY.toFixed(1)}px) rotate(${(Math.sin(now / 300) * 2.2).toFixed(2)}deg)` + (fl.classList.contains('hit') ? ' scale(.93)' : ''); }
function draw() {
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(20,30,70,.16)'; for (const b of B) { g.beginPath(); g.arc(b.x + 3, b.y + 6, b.r, 0, 7); g.fill(); }
  for (const b of B) {
    const s = sprites[b.k]; g.save(); g.translate(b.x, b.y); g.scale(1 + b.sq * .1, 1 - b.sq * .1); g.save(); g.rotate(s.face ? Math.sin(b.a) * .5 : b.a); g.drawImage(s, -b.r - 1, -b.r - 1, b.r * 2 + 2, b.r * 2 + 2);
    if (s.face) { const e = b.r * .27, dx = ptr[0] - b.x, dy = ptr[1] - b.y, l = Math.hypot(dx, dy) || 1, an = -Math.sin(b.a) * .5, ux = (dx * Math.cos(an) - dy * Math.sin(an)) / l, uy = (dx * Math.sin(an) + dy * Math.cos(an)) / l, blink = (now + b.r * 900) % 2600 < 110; for (const i of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(i * e * 1.12, -e * .5, e, blink ? e * .12 : e * 1.1, 0, 0, 7); g.fill(); if (!blink) { g.fillStyle = '#1b0d06'; g.beginPath(); g.arc(i * e * 1.12 + ux * e * .42, -e * .5 + uy * e * .42, e * .52, 0, 7); g.fill(); } } g.fillStyle = '#3a1509'; g.beginPath(); g.arc(0, e * 1.05, e * .95, 0, Math.PI); g.fill(); g.fillStyle = '#ff7a7a'; g.beginPath(); g.ellipse(0, e * 1.72, e * .5, e * .26, 0, 0, 7); g.fill(); }
    g.restore(); g.restore();
  }
}
// ---- the argument
const SAY = [['Can we use cookies?', 'Just a few. You will not even notice.', 'Reject all', 0], ['Are you sure?', 'He came all this way.', 'Reject all', 1], ['Really sure?', 'He brought friends.', 'Reject again', 4], ['Last chance.', 'We counted that as a yes.', 'Reject. All.', 12], ['Your choice is saved.', 'You chose more cookies.', 'Stop', 40]];
const show = i => { ask.textContent = SAY[i][0]; line.textContent = SAY[i][1]; no.textContent = SAY[i][2]; };
function reject() {
  if (open) return; if (done) return reset(); taps++; log.push(['reject', now]);
  if (taps < 5) { show(taps); drop(SAY[taps][3], [0, 10, 110, 60, 50][taps], taps === 1 ? 1.75 : 1); if (taps === 4) { head.textContent = 'Where did the website go?'; later(2600, () => { floatY = -80; fl.hidden = false; }); } return; }
  // dug the button out under all of that: you win
  finish('Fine. No cookies.', 'You dug through ' + total() + ' cookies to say no. Respect.', 'You beat it.');
}
function finish(a, b, h) { queue = []; timers.length = 0; fl.hidden = true; open = true; log.push(['drain', now]); after = () => { done = true; ask.textContent = a; line.textContent = b; head.textContent = h; no.textContent = 'Play again'; }; }
function accept() { if (open) return; if (done) return reset(); log.push(['accept', now]); const n = total(); if (!n) return finish0(); finish('Thank you!', (FILM ? 'Your cookies are saved. All of them.' : n + ' cookies saved. Try to say no next time.'), 'That was easy.'); }
function finish0() { drop(1, 10, 1.9); ask.textContent = 'Thank you!'; line.textContent = 'See? Only one cookie. Now try saying no.'; done = true; no.textContent = 'Say no'; }
function reset() { done = false; taps = 0; open = B.length > 0; after = () => {}; queue = []; timers.length = 0; fl.hidden = true; head.textContent = 'A very normal website.'; show(0); }
const later = (ms, f) => timers.push([now + ms, f]); const tick = ms => { step(ms); for (let i = timers.length; i--;) if (timers[i][0] <= now) timers.splice(i, 1)[0][1](); };
no.onclick = reject; yes.onclick = () => taps ? (reject(), line.textContent = 'Too late for that one.') : accept(); fl.onclick = accept;
// ---- cookies can be thrown, and they block the buttons under them
const hit = (x, y, m = 0) => { for (let i = B.length; i--;) if (Math.hypot(B[i].x - x, B[i].y - y) < B[i].r + m) return B[i]; }, onFloat = e => e.target === fl;
addEventListener('pointerdown', e => { window.__pd = [e.clientX, e.clientY, e.target.id]; ptr = [e.clientX, e.clientY]; wake(); if (!onFloat(e)) { grab = hit(...ptr, 7) || null; blocked = !!grab; if (grab) e.preventDefault(); } else blocked = false; }); addEventListener('pointermove', e => { ptr = [e.clientX, e.clientY]; });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { grab = null; });
addEventListener('click', e => { if (blocked && e.isTrusted && !onFloat(e)) { e.stopPropagation(); e.preventDefault(); } blocked = false; }, true);
addEventListener('keydown', () => { blocked = false; });
// ---- sound
let blocked = false; let ac, lastC = 0; const wake = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.state === 'suspended' && ac.resume(); };
function crunch(v) { if (!ac || ac.currentTime - lastC < .022) return; lastC = ac.currentTime; const n = ac.createBufferSource(), L = ac.sampleRate * .07 | 0, b = ac.createBuffer(1, L, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / L * 7) * (Math.random() < .3 ? 1 : .25); n.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1800; const G = ac.createGain(); G.gain.value = .5 * v; n.connect(f).connect(G).connect(ac.destination); n.start(); }
if (FILM) Object.assign(window, { __tick: tick, __ptr: (x, y) => ptr = [x, y], __grab: (x, y) => { ptr = [x, y]; grab = hit(x, y) || null; }, __drop: () => { grab = null; }, __n: total, __do: { reject, accept, reset }, __now: () => now });
else { let last = 0; const loop = t => { let d = Math.min(50, t - (last || t)); last = t; while (d > 0) { const s = Math.min(17, d); tick(s); d -= s; } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
window.__first = () => B[0] ? B[0].y : 0; window.__hit = (x, y) => !!hit(x, y); window.__state = () => ({ taps, done, open, n: B.length, float: !fl.hidden, ask: ask.textContent });
document.fonts.ready.then(() => { draw(); window.__ready = 1; });
