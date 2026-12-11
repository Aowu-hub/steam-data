
(function(){
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const D0 = Date.UTC(2026, 0, 1), DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/* 📅 the day → the hole: seed = days since 2026-01-01 · Sat + Sun = par 5 ("big weekend hole") · Mon–Fri = par 3 or 4 (seeded) — the SAME maths as Code.gs nogDayOf_ */
function dayOf(date){ const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(date || '')); if(!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), seed = Math.round((t - D0) / 864e5) + 1, wd = new Date(t).getUTCDay();
  const par = wd === 0 || wd === 6 ? 5 : ((seed * 2654435761) >>> 0) % 7 < 3 ? 3 : 4; return {seed, par, wd, label: DAYS[wd] + ' ' + (+m[3]) + ' ' + MON[+m[2] - 1]}; }
const ENG = () => window.NogshotEngine;
/* ⛳ one hole for everyone, drawn at 🐣 Junior (same hole + wind) — each player keeps their own help */
function hole(d){ return ENG().makeHole(d.seed, 'beginner', d.par); }
function word(n, par){ const v = n - par; return v === 0 ? {t: 'E', c: ''} : v < 0 ? {t: (v <= -2 ? '🦅 ' : '🐦 ') + v, c: 'u'} : {t: '+' + v, c: 'o'}; }
function say(n, par){ const v = n - par; return v < 0 ? {m: 'joy', t: 'Chalk it BIG! Under par on today’s hole!'} : v === 0 ? {m: 'smile', t: 'Right on the line — par on today’s hole!'} : {m: 'sad', t: 'Tomorrow’s a new hole. Practice makes the next one better!'}; }
/* 🖍️ the hole in chalk: fairway = two chalk edges (a wide chalk stroke + a slightly narrower board-coloured one), green ring, ● cup + pink flag, bunkers = chalk dots, creek = wavy blue, tee = ✕, 🌬 wind arrow */
function mapSvg(H, w, h){ w = w || 320; h = h || 100; const b = H.bounds, x0 = -8, x1 = H.len + 16; let ys = H.fair.map(p => p.y).concat([H.green.y + H.green.r, H.green.y - H.green.r]); H.bunkers.forEach(k => ys.push(k.y + k.r, k.y - k.r));
  const yc = (Math.max.apply(0, ys) + Math.min.apply(0, ys)) / 2, s = Math.min((w - 34) / (x1 - x0), (h - 22) / Math.max(30, Math.max.apply(0, ys) - Math.min.apply(0, ys) + H.fw + 6));
  const X = x => 18 + (x - x0) * s, Y = y => h / 2 - (y - yc) * s, pts = H.fair.map(p => X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join(' '), C = '#F4F1E4', B = '#2C4A39', fw = Math.max(9, H.fw * s);
  let o = '<svg class="nd-map" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><defs><filter id="ndchalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="' + (H.seed % 97) + '" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></defs><g filter="url(#ndchalk)" fill="none" stroke-linecap="round" stroke-linejoin="round">';
  o += '<polyline points="' + pts + '" stroke="' + C + '" stroke-opacity=".16" stroke-width="' + (fw + 2).toFixed(1) + '"/><polyline points="' + pts + '" stroke="' + C + '" stroke-width="' + (fw + 2).toFixed(1) + '" stroke-opacity=".9"/><polyline points="' + pts + '" stroke="' + B + '" stroke-width="' + (fw - 2).toFixed(1) + '"/>';
  o += '<polyline points="' + pts + '" stroke="' + C + '" stroke-opacity=".12" stroke-width="' + (fw - 2).toFixed(1) + '"/>';
  if(H.creek){ const cx = X(H.creek.x), a = []; for(let y = -14; y <= h + 14; y += 6) a.push((cx + (y / 6 % 2 ? 3 : -3)).toFixed(1) + ',' + y); o += '<polyline points="' + a.join(' ') + '" stroke="#9FD4FF" stroke-width="3" stroke-opacity=".85"/>'; }
  const g = H.green; o += '<circle cx="' + X(g.x).toFixed(1) + '" cy="' + Y(g.y).toFixed(1) + '" r="' + Math.max(7, g.r * s).toFixed(1) + '" fill="' + C + '" fill-opacity=".22" stroke="' + C + '" stroke-width="2.2"/>';
  H.bunkers.forEach(k => { const r = Math.max(5.5, k.r * s), cx = X(k.x), cy = Y(k.y); o += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" stroke="#FFF3B0" stroke-width="1.6" stroke-dasharray="1.5 3"/>';
    for(let i = 0; i < 5; i++){ const a = i * 2.4 + k.x, d = r * 0.5 * ((i % 3) / 2); o += '<circle cx="' + (cx + Math.cos(a) * d).toFixed(1) + '" cy="' + (cy + Math.sin(a) * d).toFixed(1) + '" r=".9" fill="#FFF3B0" stroke="none"/>'; } });
  const tx = X(0), ty = Y(0), cx = X(H.cup.x), cy = Y(H.cup.y);
  o += '<path d="M' + (tx - 4) + ' ' + (ty - 4) + 'l8 8m0 -8l-8 8" stroke="' + C + '" stroke-width="2.2"/>';
  o += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="2.6" fill="' + C + '" stroke="none"/><path d="M' + cx.toFixed(1) + ' ' + cy.toFixed(1) + 'v-20" stroke="' + C + '" stroke-width="1.8"/><path d="M' + cx.toFixed(1) + ' ' + (cy - 20).toFixed(1) + 'l11 3.5l-11 3.5z" fill="#FFB3CC" fill-opacity=".85" stroke="#FFB3CC" stroke-width="1.4"/>';
  const W = H.wind || {}, sp = Math.round(W.speed || 0); if(sp > 0){ const a = Math.atan2(-(W.y || 0), W.x || 1), ax = w - 30, ay = 16, L = 11; const ex = ax + Math.cos(a) * L, ey = ay + Math.sin(a) * L, sx = ax - Math.cos(a) * L, sy = ay - Math.sin(a) * L;
    o += '<path d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'l' + (-Math.cos(a - .5) * 6).toFixed(1) + ' ' + (-Math.sin(a - .5) * 6).toFixed(1) + 'M' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'l' + (-Math.cos(a + .5) * 6).toFixed(1) + ' ' + (-Math.sin(a + .5) * 6).toFixed(1) + '" stroke="#BFE3FF" stroke-width="2"/><path d="M' + (ax - 22) + ' ' + (ay + 16) + 'q4 -4 8 0t8 0M' + (ax - 22) + ' ' + (ay + 21) + 'q4 -4 8 0" stroke="#BFE3FF" stroke-width="1.4" stroke-opacity=".7"/>'; }
  o += '</g>';
  return o + '</svg>'; }
/* 🪵 Knot (from the Club House) in one mood */
function knot(m){ const s = window.NogHouse && NogHouse.KNOT; if(!s) return '<span style="font-size:2rem">🪵</span>'; const t = document.createElement('div'); t.innerHTML = s;
  t.querySelectorAll('[data-m]').forEach(e => { if(!e.getAttribute('data-m').split(' ').includes(m || 'smile')) e.setAttribute('display', 'none'); }); return t.innerHTML; }
/* the board: d = {date, seed, par, board: {Name: {strokes, lvl, streak}}} · o = {players: [names], lvlIcon(i), me, ink (= name being chalked in), practice: n, knot: {m, t}} */
function board(d, o){ o = o || {}; const H = o.hole || hole(d), day = dayOf(d.date) || {label: ''}, rows = d.board || {}, names = (o.players || Object.keys(rows)).slice();
  names.sort((a, b) => { const A = rows[a], B = rows[b]; if(!!A !== !!B) return A ? -1 : 1; if(A && B) return A.strokes - B.strokes; return a === o.me ? -1 : b === o.me ? 1 : 0; });
  let r = '';
  names.forEach(n => { const v = rows[n], me = n === o.me, lv = v && o.lvlIcon ? o.lvlIcon(v.lvl) : '';
    if(v){ const wd = word(v.strokes, d.par); r += '<div class="nd-row' + (me ? ' me' : '') + (n === o.ink ? ' ink' : '') + '" data-name="' + esc(n) + '"><span class="nm">' + esc(n) + '<span class="lv">' + lv + '</span></span><span class="sc">' + v.strokes + ' ⛳<i class="' + wd.c + '">' + wd.t + '</i></span><span class="st">' + (v.streak > 1 ? '🔥' + v.streak : '') + '</span>' + (n === o.ink ? '<span class="nd-stick"></span>' : '') + '</div>'; }
    else r += '<div class="nd-row wait' + (me ? ' me' : '') + '" data-name="' + esc(n) + '"><span class="nm">' + esc(n) + '</span><span class="sc">— waiting for you!</span><span class="st">' + (o.streaks && o.streaks[n] > 1 ? '🔥' + o.streaks[n] : '') + '</span></div>'; });
  const wsp = Math.round((H.wind && H.wind.speed) || 0);
  return '<div class="nd-wrap" data-seed="' + d.seed + '"><div class="nd-board"><span class="nd-nail" style="left:8px"></span><span class="nd-nail" style="right:8px"></span>' +
    '<div class="nd-top"><span class="nd-t">🌟 TODAY’S HOLE</span><span class="nd-date">' + esc(day.label) + '</span></div>' +
    '<div class="nd-info">par <b>' + d.par + '</b> · ' + H.len + ' m' + (wsp ? ' · 🌬 ' + wsp + ' m/s' : ' · no wind') + (d.par === 5 ? ' · big weekend hole!' : '') + '</div>' +
    mapSvg(H) + '<div class="nd-rows">' + r + '</div>' + (o.practice ? '<div class="nd-prac">🏋️ practice: ' + o.practice + ' (the board keeps ' + (rows[o.me] || {}).strokes + ')</div>' : '') +
    '<div class="nd-tray"><i></i><i></i><i></i><b></b></div></div></div>' + (o.knot ? '<div class="nd-knot">' + knot(o.knot.m) + '<span><b>Grandpa Knot:</b> ' + esc(o.knot.t) + '</span></div>' : ''); }
/* ✍️ chalk your line in: a stepped wipe left → right + the chalk stick + a scratchy chalk sound */
function chalkIn(root, delay){ const row = root && root.querySelector('.nd-row.ink'); if(!row) return; setTimeout(() => { row.classList.add('go'); const s = row.querySelector('.nd-stick'); if(s) s.classList.add('go'); scratch(1.5);
    setTimeout(() => row.classList.remove('ink', 'go'), 1600); }, delay == null ? 450 : delay); }
function scratch(sec){ try{ if(window.UISound && UISound.muted && UISound.muted()) return; const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return; const a = scratch.ac || (scratch.ac = new AC()), n = Math.round(a.sampleRate * sec), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for(let i = 0; i < n; i++){ const t = i / a.sampleRate, k = Math.sin(t * Math.PI * 2 * 4.6); ch[i] = (Math.random() * 2 - 1) * Math.max(0, k) * (0.6 + 0.4 * Math.random()) * 0.32; }
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.9; g.gain.value = 0.5; src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start(); }catch(e){} }
window.NogDaily = {dayOf, hole, word, say, board, mapSvg, chalkIn, scratch, version: 'nog-r3d-l'};
})();
