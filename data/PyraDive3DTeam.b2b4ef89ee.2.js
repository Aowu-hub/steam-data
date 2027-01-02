
window.PD3Team = (function(){
'use strict';
/* ================= 🤝 the four plans ================= */
/* net on top, your half below. The white stroke = their ball, the red one = you or a friend who stops it */
const HEAD = (x, y) => '<circle class="f" cx="' + x + '" cy="' + y + '" r="3.300"/>', NET = '<path class="n" d="M3 10H55"/>';
const PLAN = {
  line: {n: 'Line', svg: NET + '<path d="M12 1V7"/><path class="h" d="M6 12.500H18"/><path class="n" d="M12 17V31M9 28L12 31L15 28"/>' + HEAD(44, 24), say: n => 'You close the straight way. ' + n + ' waits in the far corner.'},
  cross: {n: 'Corner', svg: NET + '<path d="M9 1L14 7"/><path class="h" d="M14 12.500H26"/><path class="n" d="M21 17L46 30M41 30.500H46.500V26"/>' + HEAD(10, 25), say: n => 'You close the corner. ' + n + ' waits behind you.'},
  short: {n: 'Short', svg: NET + '<path d="M29 2Q31 1 33 8T35 15"/><path class="h" d="M25 21Q34 26 43 21"/><path class="n" d="M34 32V27M31 29L34 26L37 29"/>' + HEAD(16, 28), say: n => n + ' comes up for the short balls. The back is open!'},
  tired: {n: 'Tired', svg: '<path class="n" d="M3 23H55"/>' + HEAD(29, 5) + '<path d="M29 9V15M23 19Q29 12 35 19"/><path class="n" d="M17 12A13 9 0 1 0 41 12"/><path d="M12 31Q16 20 24 14M18.500 13.500L24.500 13.500L23 19.500"/><path class="fl" d="M48 2c3 3 5 5 5 8a5 4 0 0 1-10 0c0-3 4-4 5-8z"/>', say: (n, m) => 'We play on ' + m + '. Every ball costs breath!'}};
const ORDER = ['line', 'cross', 'short', 'tired'];
function talk(o){ const el = document.createElement('div'); el.className = 'tt'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Team talk. Pick a plan for your friends'); el.innerHTML = ORDER.map(k => '<button type="button" class="pstone" data-k="' + k + '" data-sound="none"><svg viewBox="0 0 58 33" aria-hidden="true">' + PLAN[k].svg + '</svg><span>' + PLAN[k].n + '</span></button>').join(''); o.H.appendChild(el);
  let M0 = null, cls = '', key = '?'; const set = c => { if(c !== cls){ cls = c; el.className = 'tt' + c; } };
  el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', e => { const b = e.target.closest('button'); if(b && M0 && el.classList.contains('on')) o.PD.talk(M0, b.dataset.k); });
  return {el, hide(){ M0 = null; set(''); }, get open(){ return cls === ' on'; },
    /* open = nobody has the ball in play: after a point and until the serve is tossed */
    step(M, quiet){ M0 = M; if(!M.talk || quiet || M.over){ set(''); return; } const idle = M.phase === 'point' && M.phaseT > 0.5 || M.phase === 'serve' && !(M.bt && M.bt.toss); set(idle ? ' on' : M.talk.k ? ' keep' : ''); if(key !== M.talk.k){ key = M.talk.k; for(const b of el.children){ const on = b.dataset.k === key; b.classList.toggle('lit', on); b.setAttribute('aria-pressed', on); } } },
    /* what a friend answers */
    words(e, M){ const f = M.players[e.p], n = f ? f.name : 'Your friend', m = e.mark != null && M.players[e.mark]; return e.key ? PLAN[e.key].say(M.sp.n > 3 ? 'The back row' : n, m ? m.name : 'them') : 'No plan. Everybody plays free'; }}; }

/* ================= 🌱 the five friends ================= */
/* k = the strength in the engine (gift). Level n: from AT[n - 1] flames on */
const AT = [0, 4, 10, 18, 28], GIFT = {Ember: {k: 'hit', w: 'Hits harder', t: 'Kicks harder'}, Cinder: {k: 'wall', w: 'Wide hands at the net', t: 'A wide leg at the net'}, Amber: {k: 'set', w: 'Sets give you more time', t: 'Sets give you more time'}, Flint: {k: 'run', w: 'Fast feet', t: 'Fast feet'}, Mesa: {k: 'air', w: 'Breath for a long match', t: 'Breath for a long match'}}, NAMES = Object.keys(GIFT);
const fresh = () => ({v: 1, p: {}, team: []}), clean = B => B && B.v === 1 && B.p && Array.isArray(B.team) ? B : fresh();
const pts = (B, n) => Math.max(0, +B.p[n] || 0), levelAt = p => { let n = 1; while(n < 5 && p >= AT[n]) n++; return n; }, level = (B, n) => levelAt(pts(B, n));
const gift = (B, n) => GIFT[n] ? {k: GIFT[n].k, n: level(B, n)} : null;
const order = B => B.team.filter(n => GIFT[n]).concat(NAMES.filter(n => !B.team.includes(n)));
/* n = how many friends play. A new one comes in, and with a full team the one who was picked first steps out. The last one can't leave */
function pick(B, name, n){ if(!GIFT[name] || n < 1 || n >= NAMES.length) return false; const on = order(B).slice(0, n), rest = order(B).slice(n); if(on.includes(name)) return false; on.push(name); rest.unshift(on.shift()); B.team = on.concat(rest.filter(q => q !== name)); return true; }
const part = p => { const n = levelAt(p); return n > 4 ? 1 : (p - AT[n - 1]) / (AT[n] - AT[n - 1]); };
function grow(B, names, won){ return names.filter(n => GIFT[n]).map(n => { const was = level(B, n); B.p[n] = Math.min(99, pts(B, n) + (won ? 3 : 2)); const now = level(B, n); return {n, was, now, up: now > was, part: part(pts(B, n))}; }); }
const FL = on => '<svg viewBox="0 0 20 28" aria-hidden="true"' + (on ? '' : ' class="o"') + '><path d="M10 0C13 6 19 10 19 18A9 9 0 0 1 1 18C1 13 4 11 5 7C7 9 8 10 8 12C10 9 11 5 10 0Z" fill="' + (on ? '#F0521A' : 'currentColor') + '"/>' + (on ? '<path d="M10 11C12 14 15 16 15 20A5 5 0 0 1 5 20C5 17 8 15 10 11Z" fill="#FFE07A"/>' : '') + '</svg>';
const flames = n => '<i class="fs" role="img" aria-label="' + n + ' of 5 flames">' + [1, 2, 3, 4, 5].map(i => FL(i <= n)).join('') + '</i>';
/* the cards. In team = pressed */
function html(B, n, tk){ return order(B).slice().sort((a, b) => NAMES.indexOf(a) - NAMES.indexOf(b)).map(q => '<button type="button" class="fr-c" data-sound="tap" data-n="' + q + '" aria-pressed="' + (order(B).indexOf(q) < n) + '"><canvas width="144" height="168"></canvas><b>' + q + '</b><span>' + GIFT[q][tk ? 't' : 'w'] + '</span>' + flames(level(B, q)) + '</button>').join(''); }
const ask = (n, tk) => n < 1 ? 'You play alone now. With more players on a side your friends come along.' : n > 4 ? 'On the big court all five play with you. They get stronger with every match.' : (n === 1 ? 'Who plays with you?' : 'Pick two. Who plays with you?') + ' Friends get stronger with every match.';
function result(G){ if(!G.length) return ''; const up = G.filter(g => g.up); return '<div class="gr">' + (up.length ? up.map(g => '<span class="up"><b>' + g.n + '</b> grew! ' + GIFT[g.n].w + ', flame ' + g.now + '</span>').join('') : '') + (G.length > 2 ? '' : G.filter(g => !g.up).map(g => '<span><b>' + g.n + '</b>' + (g.now > 4 ? 'full of fire' : '<i class="bar" role="img" aria-label="on the way to flame ' + (g.now + 1) + '"><i style="width:' + Math.round(g.part * 100) + '%"></i></i>') + '</span>').join('')) + '</div>'; }
return {PLAN, ORDER, talk, AT, GIFT, NAMES, fresh, clean, level, gift, order, pick, grow, html, ask, flames, result};
})();
