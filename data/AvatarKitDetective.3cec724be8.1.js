
/* ================= 🔍 AvatarKitDetective (cc-r6, 🌡️ Closecret chat, plan §19 D) =================
   Steps (each adds to the one before): v0 🔍 Magnifying glass (in the hand) · v1 🧢 Detective cap (deerstalker) · v2 🧥 Trench coat · v3 🐶 Sniffy badge (gold, on the coat).
   Wardrobe 🎨 My colours: a = cap · coat, b = trims (band · belt · buttons). The saved avatar never changes. Page wear already on the avatar wins. */
(function(){
'use strict';
const TAU = Math.PI * 2, OK_HEX = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
function SH(h, f){ const n = parseInt(h.slice(1), 16), c = x => Math.max(0, Math.min(255, Math.round(x * f))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => c(v).toString(16).padStart(2, '0')).join(''); }
function ink(g, k){ g.strokeStyle = 'rgba(40,26,12,0.55)'; g.lineWidth = 1.1 * k; g.stroke(); }
function cols(e){ const c = e && e.c; const a = c && OK_HEX(c.a) ? c.a : '#C29A5B', b = c && OK_HEX(c.b) ? c.b : '#5A3B22';
  return {a, d: SH(a, 0.72), l: SH(a, 1.18), b, bl: SH(b, 1.4)}; }

/* ---------- 🔍 the magnifying glass (hand frame: origin = the hand) ---------- */
function glass(g, k, t, v){
  g.save(); g.rotate(-0.55 + Math.sin(t * 1.6) * 0.06); g.lineCap = 'round';
  g.strokeStyle = '#4A2E18'; g.lineWidth = 3.4 * k; g.beginPath(); g.moveTo(0, 3 * k); g.lineTo(0, -9 * k); g.stroke();   // handle
  g.strokeStyle = '#8A5A30'; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(-0.6 * k, 2 * k); g.lineTo(-0.6 * k, -8 * k); g.stroke();
  const cy = -17 * k, r = 7.6 * k;
  const lg = g.createRadialGradient(-2.5 * k, cy - 2.5 * k, 0.5 * k, 0, cy, r); lg.addColorStop(0, 'rgba(255,255,255,0.85)'); lg.addColorStop(0.5, 'rgba(190,226,255,0.55)'); lg.addColorStop(1, 'rgba(120,180,230,0.45)');
  g.fillStyle = lg; g.beginPath(); g.arc(0, cy, r, 0, TAU); g.fill();
  g.strokeStyle = v >= 3 ? '#E8B830' : '#9AA3AE'; g.lineWidth = 2.4 * k; g.beginPath(); g.arc(0, cy, r, 0, TAU); g.stroke();   // rim (gold once the badge is earned)
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.2 * k; g.beginPath(); g.arc(0, cy, r * 0.62, -2.5, -1.6); g.stroke();   // glint
  const sw = (t * 0.9) % 2; if(sw < 1){ g.save(); g.beginPath(); g.arc(0, cy, r - 1 * k, 0, TAU); g.clip(); g.globalAlpha = 0.5 * Math.sin(sw * Math.PI); g.fillStyle = '#FFFFFF'; g.fillRect(-r + sw * 2.4 * r - 2 * k, cy - r, 2.2 * k, r * 2); g.restore(); }   // shine sweep
  g.restore();
}
/* ---------- 🧢 the deerstalker cap (head; y = the head's middle) ---------- */
function cap(g, k, y, T, t){
  const by = y - 9 * k;
  g.fillStyle = T.d; g.beginPath(); g.moveTo(-16 * k, by + 1 * k); g.quadraticCurveTo(-21 * k, by + 3 * k, -23 * k, by + 7 * k); g.quadraticCurveTo(-17 * k, by + 6 * k, -12 * k, by + 2 * k); g.closePath(); g.fill(); ink(g, k);   // back peak
  g.fillStyle = T.d; g.beginPath(); g.moveTo(16 * k, by + 1 * k); g.quadraticCurveTo(21 * k, by + 3 * k, 23 * k, by + 7 * k); g.quadraticCurveTo(17 * k, by + 6 * k, 12 * k, by + 2 * k); g.closePath(); g.fill(); ink(g, k);    // front peak
  const dome = q => { q.moveTo(-16 * k, by + 2 * k); q.quadraticCurveTo(-17 * k, by - 15 * k, 0, by - 16 * k); q.quadraticCurveTo(17 * k, by - 15 * k, 16 * k, by + 2 * k); q.closePath(); };
  g.fillStyle = T.a; g.beginPath(); dome(g); g.fill(); ink(g, k);
  g.save(); g.beginPath(); dome(g); g.clip(); g.strokeStyle = T.d; g.globalAlpha = 0.55; g.lineWidth = 1 * k;   // houndstooth-ish check
  for(let x = -18; x <= 18; x += 5){ g.beginPath(); g.moveTo(x * k, by - 18 * k); g.lineTo(x * k, by + 3 * k); g.stroke(); }
  for(let yy = -16; yy <= 2; yy += 5){ g.beginPath(); g.moveTo(-18 * k, by + yy * k); g.lineTo(18 * k, by + yy * k); g.stroke(); }
  g.restore(); g.globalAlpha = 1;
  g.fillStyle = T.b; g.fillRect(-16 * k, by - 2.4 * k, 32 * k, 3 * k);   // band
  // ear flaps tied up on top with a little bow
  [-1, 1].forEach(s => { g.fillStyle = T.l; g.beginPath(); g.ellipse(s * 9 * k, by - 10 * k, 4 * k, 5.6 * k, s * 0.5, 0, TAU); g.fill(); ink(g, k); });
  const bob = Math.sin(t * 3) * 0.6 * k; g.fillStyle = T.b; g.beginPath(); g.arc(-2.2 * k, by - 16.5 * k + bob, 2 * k, 0, TAU); g.arc(2.2 * k, by - 16.5 * k + bob, 2 * k, 0, TAU); g.fill();
  g.fillStyle = T.bl; g.beginPath(); g.arc(0, by - 16.5 * k + bob, 1.3 * k, 0, TAU); g.fill();
}
/* ---------- 🧥 the trench coat + belt (suit, chest frame) · 🐶 Sniffy badge (v3) ---------- */
function coat(g, k, T, t, back, v){
  const sway = Math.sin(t * 2.2) * 0.7 * k;
  const path = q => { q.moveTo(-11 * k, -48 * k); q.lineTo(11 * k, -48 * k); q.lineTo(13 * k, -26 * k); q.quadraticCurveTo(16 * k + sway, -12 * k, 18 * k + sway, -1 * k); q.lineTo(-18 * k + sway, -1 * k); q.quadraticCurveTo(-16 * k + sway, -12 * k, -13 * k, -26 * k); q.closePath(); };
  const gr = g.createLinearGradient(-18 * k, 0, 18 * k, 0); gr.addColorStop(0, T.d); gr.addColorStop(0.45, T.a); gr.addColorStop(1, T.d);
  g.fillStyle = gr; g.beginPath(); path(g); g.fill(); ink(g, k);
  g.save(); g.beginPath(); path(g); g.clip();
  g.fillStyle = T.b; g.fillRect(-20 * k, -27 * k, 40 * k, 3.4 * k);   // belt
  if(back){ g.strokeStyle = T.d; g.lineWidth = 1.2 * k; g.beginPath(); g.moveTo(0, -24 * k); g.lineTo(0, -1 * k); g.stroke(); g.restore(); return; }   // back vent
  g.fillStyle = T.l; g.beginPath(); g.moveTo(-1 * k, -48 * k); g.lineTo(-9 * k, -48 * k); g.lineTo(-4 * k, -35 * k); g.closePath(); g.fill(); ink(g, k);   // lapels
  g.beginPath(); g.moveTo(1 * k, -48 * k); g.lineTo(9 * k, -48 * k); g.lineTo(4 * k, -35 * k); g.closePath(); g.fill(); ink(g, k);
  g.strokeStyle = T.d; g.lineWidth = 1 * k; g.beginPath(); g.moveTo(2 * k, -35 * k); g.lineTo(5 * k, -1 * k); g.stroke();   // front edge
  g.fillStyle = T.b; [[-4, -40], [6, -40], [-4, -32], [6, -32], [-3, -18], [7, -18]].forEach(([x, y]) => { g.beginPath(); g.arc(x * k, y * k, 1.25 * k, 0, TAU); g.fill(); });   // double buttons
  g.fillStyle = '#E9D9A8'; g.strokeStyle = T.b; g.lineWidth = 1 * k; g.beginPath(); g.rect(-3.6 * k, -27.6 * k, 4.6 * k, 4.6 * k); g.fill(); g.stroke();   // buckle
  g.restore();
  if(v >= 3) badge(g, k, t);
}
function badge(g, k, t){   // 🐶 the gold Sniffy badge on the chest, with a twinkle
  const x = -7.5 * k, y = -39 * k, r = 4.6 * k;
  g.save(); g.fillStyle = '#E8B830'; g.beginPath(); for(let i = 0; i < 12; i++){ const a = -Math.PI / 2 + i * Math.PI / 6, rr = i & 1 ? r * 0.78 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); ink(g, k);
  g.fillStyle = '#FFF1B8'; g.beginPath(); g.arc(x, y, r * 0.6, 0, TAU); g.fill();
  g.fillStyle = '#B07A3A'; g.beginPath(); g.ellipse(x - r * 0.42, y - r * 0.05, r * 0.2, r * 0.36, 0.3, 0, TAU); g.ellipse(x + r * 0.42, y - r * 0.05, r * 0.2, r * 0.36, -0.3, 0, TAU); g.fill();   // puppy ears
  g.fillStyle = '#2A1A10'; g.beginPath(); g.arc(x - r * 0.15, y - r * 0.08, r * 0.07, 0, TAU); g.arc(x + r * 0.15, y - r * 0.08, r * 0.07, 0, TAU); g.fill(); g.beginPath(); g.arc(x, y + r * 0.12, r * 0.1, 0, TAU); g.fill();
  const tw = 0.5 + 0.5 * Math.sin(t * 3.4); g.globalAlpha = tw; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(x + r * 0.9, y - r * 1.2); g.lineTo(x + r * 1.05, y - r * 0.9); g.lineTo(x + r * 1.35, y - r * 0.8); g.lineTo(x + r * 1.05, y - r * 0.7); g.lineTo(x + r * 0.9, y - r * 0.4); g.lineTo(x + r * 0.75, y - r * 0.7); g.lineTo(x + r * 0.45, y - r * 0.8); g.lineTo(x + r * 0.75, y - r * 0.9); g.closePath(); g.fill();
  g.restore();
}

function nearOutfit(hex){ const L = typeof OUTFIT_COLS !== 'undefined' ? OUTFIT_COLS.slice(0, 10) : []; let best = 6, bd = 1e9; const q = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), a = q(hex);
  L.forEach((c, i) => { if(!OK_HEX(c)) return; const b = q(c), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if(d < bd){ bd = d; best = i; } }); return best; }
const hasPageWear = av => !!(av.cw && Object.keys(av.cw).some(s => av.cw[s] && av.cw[s].td));
const MEMO = typeof WeakMap === 'function' ? new WeakMap() : null;
const STEPS = ['Magnifying glass', 'Detective cap', 'Trench coat', 'Sniffy badge'];
function dress(a){
  const av = a && a.av, e = av && av.eq && av.eq.costume;
  if(!e || e.id !== 'detective' || hasPageWear(av)) return a;
  const v = Math.max(0, Math.min(3, e.v | 0)), sig = v + '|' + (e.c ? e.c.a + e.c.b : '') + '|' + (av.cw ? Object.keys(av.cw).join() : '');
  let m = MEMO && MEMO.get(av);
  if(!m || m.sig !== sig){ const T = cols(e), b = Object.assign({}, av); b.cw = Object.assign({}, av.cw || {});
    if(!b.cw.hand) b.cw.hand = {td: 1, dk: 'glass', v, T};   // a crafted thing already in the hand stays
    if(v >= 1) b.cw.head = {td: 1, dk: 'cap', v, T};
    if(v >= 2){ b.cw.suit = {td: 1, dk: 'coat', v, T}; b.outfit = 0; b.outfitColor = nearOutfit(T.a); b.oc2 = 0; }   // 🧥 sleeves take the outfit colour closest to the coat
    b.acc = 0; b.eq = Object.assign({}, av.eq); delete b.eq.costume; delete b.eq.hand;
    m = {sig, b}; if(MEMO) MEMO.set(av, m); }
  return Object.assign({}, a, {av: m.b}); }
// the wear hook (chained like AKRealm / AKSpell / AvatarWear) — only items with `dk` are ours
const prevWear = window.AK_WEAR;
window.AK_WEAR = function(g, slot, it, o){
  if(it && it.dk){ const k = o.k, t = o.t || 0, back = !!(o.P && o.P.back);
    try{
      if(it.dk === 'glass') return glass(g, k, t, it.v);
      if(it.dk === 'cap') return cap(g, k, o.hy, it.T, t);
      if(it.dk === 'coat') return coat(g, k, it.T, t, back, it.v);
    }catch(e){}
    return; }
  if(prevWear) return prevWear(g, slot, it, o); };
window.AKDetective = {dress, STEPS, v: 'cc-r6'};
})();
