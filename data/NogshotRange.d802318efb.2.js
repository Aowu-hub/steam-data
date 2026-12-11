
(function(){
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const hyp = Math.hypot;
/* 🌾 the 7 rings: distance (kid scale = what the clubs really reach: driver ≈ 150 m stopped), the farm thing in the heart, its sound, the painted sign's points (edge / middle / ⭐ heart) */
const RINGS = [
  {n: 1, m: 15, y: 0, k: 'bucket', em: '🪣', name: 'Tin bucket', snd: 'clang', pts: [5, 10, 20]},
  {n: 2, m: 30, y: -5, k: 'tub', em: '🛁', name: 'Washtub', snd: 'splash', pts: [10, 20, 40]},
  {n: 3, m: 50, y: 6, k: 'hay', em: '🌾', name: 'Hay bale', snd: 'thump', pts: [15, 30, 60]},
  {n: 4, m: 70, y: -8, k: 'barrow', em: '🛞', name: 'Wheelbarrow', snd: 'rattle', pts: [20, 40, 80]},
  {n: 5, m: 95, y: 9, k: 'trough', em: '🐄', name: 'Water trough', snd: 'splash', pts: [25, 50, 100]},
  {n: 6, m: 120, y: -11, k: 'wheel', em: '☸️', name: 'Wagon wheel', snd: 'knock', pts: [30, 60, 120]},
  {n: 7, m: 145, y: 0, k: 'tyre', em: '🚜', name: 'Tractor tyre', snd: 'gong', pts: [35, 70, 140]}];
const OPEN = {basic: 4, beginner: 6};
const HEART = {basic: 1.5, hard: 0.85, extreme: 0.85, hardcore: 0.85};
/* rings for a level: 🌱 1–4 (hearts ×1.5) · 🐣 1–6 · 🦝+ all 7 (⚡+ rings 15 % smaller) */
function ringsFor(level){ const n = OPEN[level] || 7, hm = HEART[level] || 1, rm = hm < 1 ? 0.85 : 1;
  return RINGS.slice(0, n).map(r => { const R = (3.6 + r.m * 0.055) * rm; return Object.assign({}, r, {x: r.m, R, mid: R * 0.58, heart: Math.max(1.1, R * 0.24) * hm}); }); }
/* ⛳ the field as a hole NogshotField can play: wide mown field (no cup, no green, no penalties), wind from the level's normal hole, cup = the ring you aim at (moved per ball by aim(i)) */
function field(E, seed, level){ const base = E.makeHole(seed, level, 3), rings = ringsFor(level), far = rings[rings.length - 1], fw = 52, len = Math.round(far.x + far.R + 8);
  const H = {seed, level, par: 3, len, range: true, rings, tee: {x: 0, y: 0}, fair: [{x: -4, y: 0}, {x: len, y: 0}], fw, bunkers: [], wind: base.wind,
    green: {x: far.x, y: far.y, r: 0.4, slope: {x: 0, y: 0, m: 0, dirDeg: 0, word: 'GENTLE'}}, cup: {x: rings[0].x, y: rings[0].y, r: 0.06, cap: 1.6}, bounds: {x0: -14, x1: len + 18, y0: -48, y1: 48}};
  H.surf = (x, y) => (x > -3 && x < 3 && Math.abs(y) < 2.5) ? 'tee' : (Math.abs(y) < fw / 2 && x > -6 && x < len) ? 'fairway' : (x > H.bounds.x0 && x < H.bounds.x1 && Math.abs(y) < fw / 2 + 22) ? 'rough' : 'deep';
  H.out = () => false;   /* 🌾 no penalties anywhere: tall grass just scores 0 */
  H.toCup = b => hyp(H.cup.x - b.x, H.cup.y - b.y);
  H.aim = i => { const r = rings[Math.max(0, Math.min(rings.length - 1, i))]; H.cup.x = r.x; H.cup.y = r.y; return r; };
  return H; }
/* 🎯 where the ball STOPPED → the ring + band + points (× 2 when it's Knot's called ring) */
function score(rings, p, call){ if(!p) return {ring: null, band: null, pts: 0, called: false}; let best = null;
  rings.forEach(r => { const d = hyp(p.x - r.x, p.y - r.y); if(d <= r.R && (!best || d / r.R < best.f)) best = {r, d, f: d / r.R}; });
  if(!best) return {ring: null, band: null, pts: 0, called: false};
  const r = best.r, band = best.d <= r.heart ? 'heart' : best.d <= r.mid ? 'mid' : 'edge', called = call === r.n, pts = r.pts[band === 'heart' ? 2 : band === 'mid' ? 1 : 0] * (called ? 2 : 1);
  return {ring: r, band, pts, called}; }
/* 🔔 Knot's calls: every 5th ball he calls one ring the level can reach (🌱 rings 1–3) — seeded, so a basket is the same for everyone */
function rng(s){ let a = (s | 0) * 2654435761 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function calls(seed, balls, rings, level){ const r = rng(seed * 31 + 7), top = level === 'basic' ? Math.min(3, rings.length) : rings.length, out = []; let last = 0;
  for(let i = 0; i < balls; i++){ if(i % 5 === 4){ let n = 1 + Math.floor(r() * top); if(n === last) n = n % top + 1; out.push(n); last = n; } else out.push(0); } return out; }
/* ⭐ stars: ⭐ finish · ⭐⭐ / ⭐⭐⭐ = a share of "every ball in the middle ring's heart" (ref), per level — nog-r4a bot sim (typical-kid bot, 30 baskets of 10):
   median 🌱 0.55 · 🐣 0.48 · 🦝 0.41 of ref, p10 ≈ 0.36 / 0.25 / 0.25 → ⭐⭐ ≈ 9 kids in 10 · ⭐⭐⭐ ≈ the top quarter */
const STARS = {basic: [0.35, 0.7], beginner: [0.25, 0.62]}, STARS0 = [0.25, 0.52];
function stars(pts, balls, rings, level){ const ref = balls * rings[Math.floor((rings.length - 1) / 2)].pts[2], t = STARS[level] || STARS0; return pts >= ref * t[1] ? 3 : pts >= ref * t[0] ? 2 : 1; }
function knotSay(st){ return st >= 3 ? {m: 'joy', t: 'Ring the bell, that’s a champion basket!'} : st === 2 ? {m: 'smile', t: 'That’s a full basket! Every ring you hit is an egg on my chart.'} : {m: 'smile', t: 'Every egg counts! Try the nearer rings first, then reach.'}; }
function knot(m){ const s = window.NogHouse && NogHouse.KNOT; if(!s) return '<span style="font-size:2rem">🪵</span>'; const t = document.createElement('div'); t.innerHTML = s;
  t.querySelectorAll('[data-m]').forEach(e => { if(!e.getAttribute('data-m').split(' ').includes(m || 'smile')) e.setAttribute('display', 'none'); }); return t.innerHTML; }
/* 🧺 the egg basket: woven rattan, the balls left sitting in it like eggs */
function basketSvg(left, total, w){ total = Math.max(1, total || 10); const show = Math.min(12, Math.round(12 * left / total)), egg = [];
  const spots = [[16, 20], [25, 18], [34, 17], [43, 18], [52, 20], [20, 13], [29, 11], [38, 11], [47, 13], [25, 6], [34, 5], [43, 6]];
  for(let i = 0; i < show; i++){ const [x, y] = spots[i]; egg.push(`<ellipse cx="${x}" cy="${y + 4}" rx="4.6" ry="4.6" fill="#FFFFFF" stroke="#7A6A55" stroke-width="1"/><circle cx="${x - 1.4}" cy="${y + 2.6}" r="1.1" fill="#E6E2D8"/>`); }
  return `<svg viewBox="0 0 66 50" width="${w || 66}" aria-hidden="true"><path d="M8 22 Q33 -6 58 22" fill="none" stroke="#8C5627" stroke-width="3.2" stroke-linecap="round"/>${egg.join('')}` +
    `<path d="M5 22 H61 L55 46 Q33 50 11 46 Z" fill="#C98F48" stroke="#5A3417" stroke-width="2"/>` +
    `<path d="M8 29 H58 M10 36 H56 M12 42 H54" stroke="#9A6430" stroke-width="2"/><path d="M17 23 L19 46 M27 23 L28 48 M39 23 L38 48 M49 23 L47 46" stroke="#E2B676" stroke-width="1.6" opacity=".7"/>` +
    `<path d="M4 21 H62" stroke="#E8C27E" stroke-width="3.2" stroke-linecap="round"/></svg>`; }
function basket(left, total){ return '<div class="nr-bask">' + basketSvg(left, total) + '<b>' + left + '</b></div>'; }
function sign(pts, sub){ return '<div class="nr-sign">' + (pts | 0) + '<small>' + esc(sub || 'POINTS') + '</small></div>'; }
const BELL = '<svg viewBox="0 0 34 38" aria-hidden="true"><path d="M17 2 v4" stroke="#5A3417" stroke-width="3" stroke-linecap="round"/><path d="M6 28 Q6 8 17 7 Q28 8 28 28 Z" fill="#E4B23A" stroke="#7A5208" stroke-width="2"/><path d="M10 24 Q11 12 16 10" stroke="#FFF1A8" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="3" y="27" width="28" height="4" rx="2" fill="#C98F1C" stroke="#7A5208" stroke-width="1.6"/><circle cx="17" cy="34" r="3" fill="#7A5208"/></svg>';
function bell(r){ return r ? '<div class="nr-bell in">' + BELL + '<span class="em">' + r.em + '</span><span class="t">Knot calls: <b>' + esc(r.name) + '!</b><br>land in ring ' + r.n + ' = ×2</span></div>' : ''; }
/* 🥚 the egg chart: rows = [{n, balls: [{band, called}], pts}] per ring + misses · o = {total, stars, best, newBest, who: [{name, pts}], knot: {m, t}, size} */
function chart(rings, shots, o){ o = o || {}; const by = {}; rings.forEach(r => by[r.n] = {r, e: [], p: 0}); const miss = {e: [], p: 0};
  shots.forEach(s => { const g = s.ring ? by[s.ring.n] : miss; if(!g) return; g.e.push(s); g.p += s.pts || 0; });
  const egg = s => '<span class="nr-egg' + (s.band === 'heart' ? ' gold' : s.band === 'mid' ? ' mid' : '') + (s.called ? ' x2' : '') + '"></span>';
  let rows = rings.slice().reverse().map(r => { const g = by[r.n]; return '<div class="nr-row"><span class="ic">' + r.em + '</span><div><div class="nm">' + r.m + ' m · ' + esc(r.name) + '<i>' + r.pts.join(' / ') + '</i></div><div class="nr-eggs">' + g.e.map(egg).join('') + '</div></div><span class="pt">' + (g.p || '') + '</span></div>'; }).join('');
  rows += '<div class="nr-row miss"><span class="ic">🌿</span><div><div class="nm">tall grass</div><div class="nr-eggs">' + miss.e.map(() => '<span class="nr-egg"></span>').join('') + '</div></div><span class="pt"></span></div>';
  const st = o.stars || 1;
  return '<div class="nr-wrap"><div class="nr-chart"><span class="nr-nail" style="left:7px"></span><span class="nr-nail" style="right:7px"></span>' +
    '<div class="nr-top"><span class="nr-tt">🥚 KNOT’S EGG CHART<small>' + (o.size || shots.length) + ' balls</small></span><span class="st">' + '⭐'.repeat(st) + '<span style="opacity:.25">' + '⭐'.repeat(3 - st) + '</span></span></div>' + rows +
    '<div class="nr-sum"><span>Total <span class="tot">' + (o.total | 0) + '</span></span>' + (o.newBest ? '<span class="nb">🎀 New best!</span>' : o.best ? '<span style="font-size:.8rem;color:#6B4A2A">best ' + o.best + '</span>' : '') + '</div>' +
    (o.who && o.who.length > 1 ? '<div class="nr-who">' + o.who.map(w => '<span>' + esc(w.name) + ' <b>' + w.pts + '</b></span>').join('') + '</div>' : '') + '</div></div>' +
    (o.knot ? '<div class="nr-knot">' + knot(o.knot.m) + '<span><b>Grandpa Knot:</b> ' + esc(o.knot.t) + '</span></div>' : ''); }
/* 🧺 setup picks: 3 baskets (small · middle · big) on twine tags */
const SIZES = [{k: '10', n: 10, name: 'Small basket'}, {k: '20', n: 20, name: 'Middle basket'}, {k: '30', n: 30, name: 'Big basket'}];
function picks(on, best){ best = best || {}; return '<div class="nr-picks">' + SIZES.map((s, i) => '<button type="button" class="nr-pick' + (s.k === on ? ' on' : '') + '" data-k="' + s.k + '"><span class="tag">' + s.n + ' balls</span>' + basketSvg(Math.round(s.n * (0.5 + i * 0.25)), s.n, 54 + i * 8) + esc(s.name) + '<small>' + (best[s.k] ? 'best ' + best[s.k] : 'no score yet') + '</small></button>').join('') + '</div>'; }
/* 🔊 each farm thing has its own sound in the heart */
function ding(kind){ try{ if(window.UISound && UISound.muted && UISound.muted()) return; const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return; const a = ding.ac || (ding.ac = new AC()), t = a.currentTime, out = a.createGain(); out.gain.value = 0.32; out.connect(a.destination);
    const tone = (f, d, type, v, at) => { const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || 0.5, t + (at || 0)); g.gain.exponentialRampToValueAtTime(0.001, t + (at || 0) + d); o.connect(g); g.connect(out); o.start(t + (at || 0)); o.stop(t + (at || 0) + d + 0.05); };
    const noise = (d, f, q, v, at) => { const n = Math.round(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); for(let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q || 1; g.gain.value = v || 0.6; s.buffer = b; s.connect(fl); fl.connect(g); g.connect(out); s.start(t + (at || 0)); };
    if(kind === 'clang'){ tone(1320, 0.7, 'triangle', 0.5); tone(2110, 0.5, 'sine', 0.25); tone(3170, 0.3, 'sine', 0.15); }
    else if(kind === 'splash'){ noise(0.5, 900, 0.7, 0.9); noise(0.3, 2400, 1.2, 0.4, 0.05); }
    else if(kind === 'thump'){ tone(110, 0.3, 'sine', 0.9); noise(0.2, 400, 0.8, 0.5); }
    else if(kind === 'rattle'){ for(let i = 0; i < 5; i++) noise(0.06, 1800, 3, 0.5, i * 0.06); tone(420, 0.2, 'square', 0.08); }
    else if(kind === 'knock'){ tone(330, 0.15, 'triangle', 0.7); tone(330, 0.15, 'triangle', 0.5, 0.16); }
    else if(kind === 'gong'){ tone(196, 1.2, 'sine', 0.6); tone(294, 0.9, 'sine', 0.3); tone(98, 0.5, 'sine', 0.5); }
    else if(kind === 'bell'){ tone(880, 1.0, 'sine', 0.5); tone(1760, 0.6, 'sine', 0.2); tone(880, 1.0, 'sine', 0.4, 0.35); tone(1760, 0.6, 'sine', 0.15, 0.35); }
  }catch(e){} }
window.NogRange = {RINGS, SIZES, ringsFor, field, score, calls, stars, knotSay, basket, basketSvg, sign, bell, chart, picks, ding, version: 'nog-r4a'};
})();
