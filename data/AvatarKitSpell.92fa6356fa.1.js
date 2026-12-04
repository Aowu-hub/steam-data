
/* ================= 🧙 AvatarKitSpell (ss-r4, 🌀 Spellspin chat, pitch §14c) =================
   Steps (each adds to the one before): v0 🎩 Star hat · v1 🌌 Starry cape · v2 📘 Spell-book belt · v3 🌙 Moon robe · v4 ✨ Grand Spellcaster (letter tiles orbit + glow).
   Wardrobe 🎨 My colours: a = hat · cape · robe, b = trims (stars · band · belt buckle). The saved avatar never changes. Page wear already on the avatar wins. */
(function(){
'use strict';
const TAU = Math.PI * 2, OK_HEX = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
function SH(h, f){ const n = parseInt(h.slice(1), 16), c = x => Math.max(0, Math.min(255, Math.round(x * f))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => c(v).toString(16).padStart(2, '0')).join(''); }
function star(g, x, y, r, r2, n){ g.beginPath(); for(let i = 0; i < n * 2; i++){ const a = -Math.PI / 2 + i * Math.PI / n, rr = i & 1 ? r2 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function ink(g, k){ g.strokeStyle = 'rgba(25,18,48,0.55)'; g.lineWidth = 1.1 * k; g.stroke(); }
function cols(e){ const c = e && e.c; const a = c && OK_HEX(c.a) ? c.a : '#5B3CC4', b = c && OK_HEX(c.b) ? c.b : '#FFC845';
  return {a, d: SH(a, 0.62), l: SH(a, 1.35), b, night: c && OK_HEX(c.a) ? SH(c.a, 0.5) : '#1D2463'}; }
function txt(g, ch, x, y){ const m = g.getTransform ? g.getTransform() : null; if(m && m.a < 0){ g.save(); g.translate(x, y); g.scale(-1, 1); g.fillText(ch, 0, 0); g.restore(); } else g.fillText(ch, x, y); }   // letters never read backwards when the avatar faces left
const twinkle = (t, i) => 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7);

/* ---------- 🎩 the pointed star hat (head) ---------- */
function hat(g, k, y, T, t, v){
  const tip = Math.sin(t * 2) * 1.5 * k;
  g.fillStyle = T.a; g.beginPath(); g.moveTo(-15 * k, y - 10 * k); g.quadraticCurveTo(-6 * k, y - 26 * k, 4 * k + tip, y - 40 * k);
  g.quadraticCurveTo(12 * k + tip, y - 41 * k, 14 * k + tip, y - 35 * k); g.quadraticCurveTo(8 * k, y - 34 * k, 6 * k, y - 30 * k);
  g.quadraticCurveTo(9 * k, y - 20 * k, 15 * k, y - 10 * k); g.closePath(); g.fill(); ink(g, k);
  g.fillStyle = T.d; g.beginPath(); g.moveTo(2 * k, y - 10 * k); g.quadraticCurveTo(6 * k, y - 22 * k, 6 * k, y - 30 * k); g.quadraticCurveTo(10 * k, y - 20 * k, 15 * k, y - 10 * k); g.closePath(); g.fill();
  g.fillStyle = T.a; g.beginPath(); g.ellipse(0, y - 9 * k, 20 * k, 4.6 * k, 0, 0, TAU); g.fill(); ink(g, k);   // brim
  g.fillStyle = T.b; g.fillRect(-14 * k, y - 14 * k, 28 * k, 3.4 * k);   // band
  g.fillStyle = T.b; star(g, 15 * k + tip, y - 35 * k, 3 * k, 1.3 * k, 5); g.fill();   // star on the curled tip
  [[-4, -20, 2.2], [3, -27, 1.6], [-1, -15.5, 1.2]].forEach(([x, yy, r], i) => { g.globalAlpha = twinkle(t, i); g.fillStyle = '#FFF4C2'; star(g, x * k, y + yy * k, r * k, r * 0.45 * k, 4); g.fill(); g.globalAlpha = 1; });
  if(v >= 4){ g.save(); g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4); g.fillStyle = '#FFF4C2'; star(g, 15 * k + tip, y - 35 * k, 6 * k, 1.2 * k, 4); g.fill(); g.restore(); }
}
/* ---------- 🌌 the starry cape (back) ---------- */
function cape(g, k, T, t, o){
  const walk = o && o.av ? 0 : 0, fl = Math.sin(t * 3.2) * 2.5 * k + walk;
  const path = q => { q.moveTo(-10 * k, -47 * k); q.lineTo(10 * k, -47 * k); q.quadraticCurveTo(20 * k, -24 * k, 17 * k + fl * 0.4, -3 * k); q.quadraticCurveTo(0, 0, -17 * k - fl, -2 * k); q.quadraticCurveTo(-21 * k, -24 * k, -10 * k, -47 * k); q.closePath(); };
  const gr = g.createLinearGradient(0, -47 * k, 0, -2 * k); gr.addColorStop(0, T.night); gr.addColorStop(1, SH(T.night, 0.7));
  g.fillStyle = gr; g.beginPath(); path(g); g.fill(); ink(g, k);
  g.save(); g.beginPath(); path(g); g.clip(); g.fillStyle = T.a; g.globalAlpha = 0.35; g.fillRect(-24 * k, -8 * k, 48 * k, 8 * k); g.globalAlpha = 1;
  [[-11, -30], [8, -36], [-4, -18], [12, -14], [-14, -9], [3, -8], [6, -26]].forEach(([x, y], i) => { g.globalAlpha = twinkle(t, i); g.fillStyle = i % 3 ? '#FFFFFF' : T.b; star(g, x * k, y * k, 1.8 * k, 0.6 * k, 4); g.fill(); });
  g.restore(); g.globalAlpha = 1;
}
/* ---------- 📘 belt + book · 🌙 robe (suit, chest frame — over the body) ---------- */
function robe(g, k, T, t, back){
  const sway = Math.sin(t * 2.4) * 0.8 * k;
  const path = q => { q.moveTo(-10 * k, -48 * k); q.lineTo(10 * k, -48 * k); q.lineTo(12 * k, -24 * k); q.quadraticCurveTo(15 * k + sway, -10 * k, 16 * k + sway, -3 * k); q.lineTo(-16 * k + sway, -3 * k); q.quadraticCurveTo(-15 * k + sway, -10 * k, -12 * k, -24 * k); q.closePath(); };
  const gr = g.createLinearGradient(-16 * k, 0, 16 * k, 0); gr.addColorStop(0, T.d); gr.addColorStop(0.45, T.a); gr.addColorStop(1, T.d);
  g.fillStyle = gr; g.beginPath(); path(g); g.fill(); ink(g, k);
  g.save(); g.beginPath(); path(g); g.clip();
  g.fillStyle = T.b; g.fillRect(-20 * k, -7.5 * k, 40 * k, 1.6 * k);   // hem stripe
  if(!back){ g.fillStyle = T.l; g.fillRect(-1 * k, -48 * k, 2 * k, 24 * k);   // front seam
    g.fillStyle = '#FFF4C2'; g.beginPath(); g.arc(-7 * k, -13 * k, 3.4 * k, 0, TAU); g.fill(); g.fillStyle = T.a; g.beginPath(); g.arc(-5.6 * k, -14 * k, 3 * k, 0, TAU); g.fill();   // 🌙 moon
    g.fillStyle = 'rgba(255,244,194,0.85)'; g.font = '700 ' + (4.4 * k).toFixed(1) + 'px SPThai,Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ['A', 'B', 'C'].forEach((ch, i) => txt(g, ch, (1 + i * 5) * k, -11 * k + (i & 1) * 2 * k)); }
  g.restore();
}
function belt(g, k, T, back){
  g.fillStyle = '#3A2A5E'; g.fillRect(-11.5 * k, -25 * k, 23 * k, 3.6 * k);
  if(back) return;
  g.fillStyle = '#F3E6C4'; g.beginPath(); g.rect(-3 * k, -26.4 * k, 6 * k, 6.4 * k); g.fill(); ink(g, k);   // letter-tile buckle
  g.fillStyle = '#5B3CC4'; g.font = '800 ' + (5 * k).toFixed(1) + 'px SPThai,Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; txt(g, 'S', 0, -23 * k);
  g.save(); g.translate(8.5 * k, -20 * k); g.rotate(0.12);   // 📘 the little spell book on the hip
  g.fillStyle = '#7A3E1E'; g.fillRect(-3.6 * k, -4.6 * k, 7.6 * k, 9.4 * k); g.fillStyle = '#FFF8E6'; g.fillRect(3 * k, -3.8 * k, 1.2 * k, 7.8 * k);
  g.fillStyle = T.b; star(g, 0, 0, 2 * k, 0.8 * k, 5); g.fill(); g.restore();
}
/* ---------- ✨ letter tiles orbiting (v4): back half behind, front half in front ---------- */
const ORBIT = ['S', 'P', 'E', 'L', 'L'];
function orbit(g, k, T, t, front){
  ORBIT.forEach((ch, i) => { const a = t * 1.1 + i * TAU / ORBIT.length, z = Math.sin(a); if((z > 0) !== front) return;
    const x = Math.cos(a) * 25 * k, y = -34 * k + z * 6 * k + Math.sin(t * 2 + i) * 1.5 * k, s = (0.82 + 0.18 * z) * 8 * k;
    g.save(); g.globalAlpha = front ? 1 : 0.85; const gl = g.createRadialGradient(x, y, s * 0.3, x, y, s * 1.15); gl.addColorStop(0, 'rgba(255,236,160,0.7)'); gl.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, s * 1.15, 0, TAU); g.fill();
    g.fillStyle = '#F3E6C4'; g.beginPath(); g.rect(x - s / 2, y - s / 2, s, s); g.fill(); ink(g, k);
    g.fillStyle = T.a; g.font = '800 ' + (s * 0.72).toFixed(1) + 'px SPThai,Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; txt(g, ch, x, y + s * 0.04); g.restore(); });
}
function aura(g, k, T, t){ const gr = g.createRadialGradient(0, -36 * k, 3 * k, 0, -36 * k, 44 * k); gr.addColorStop(0, 'rgba(170,130,255,' + (0.32 + 0.1 * Math.sin(t * 3)).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(170,130,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, -36 * k, 44 * k, 0, TAU); g.fill(); }

function nearOutfit(hex){ const L = typeof OUTFIT_COLS !== 'undefined' ? OUTFIT_COLS.slice(0, 10) : []; let best = 6, bd = 1e9; const q = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), a = q(hex);
  L.forEach((c, i) => { if(!OK_HEX(c)) return; const b = q(c), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if(d < bd){ bd = d; best = i; } }); return best; }
const hasPageWear = av => !!(av.cw && Object.keys(av.cw).some(s => av.cw[s] && av.cw[s].td));
const MEMO = typeof WeakMap === 'function' ? new WeakMap() : null;
function dress(a){
  const av = a && a.av, e = av && av.eq && av.eq.costume;
  if(!e || e.id !== 'spellcaster' || hasPageWear(av)) return a;
  const v = Math.max(0, Math.min(4, e.v | 0)), sig = v + '|' + (e.c ? e.c.a + e.c.b : '') + '|' + (av.cw ? Object.keys(av.cw).join() : '') + '|' + (av.eq.back ? av.eq.back.id : '');
  let m = MEMO && MEMO.get(av);
  if(!m || m.sig !== sig){ const T = cols(e), b = Object.assign({}, av); b.cw = Object.assign({}, av.cw || {});
    if(v >= 3){ b.outfit = 0; b.outfitColor = nearOutfit(T.a); b.oc2 = 0; }   // 🌙 robe sleeves: the arms take the outfit colour closest to the robe
    b.cw.head = {td: 1, sk: 'hat', v, T};
    if(v >= 1 && !av.eq.back) b.cw.back = {td: 1, sk: 'cape', v, T};
    if(v >= 2) b.cw.suit = {td: 1, sk: 'suit', v, T};
    if(v >= 4) b.cw.neck = {td: 1, sk: 'orbit', v, T};
    b.acc = 0; b.eq = Object.assign({}, av.eq); delete b.eq.costume;
    m = {sig, b}; if(MEMO) MEMO.set(av, m); }
  return Object.assign({}, a, {av: m.b}); }
// the wear hook (chained like AKRealm / AvatarWear) — only items with `sk` are ours
const prevWear = window.AK_WEAR;
window.AK_WEAR = function(g, slot, it, o){
  if(it && it.sk){ const k = o.k, t = o.t || 0, T = it.T, back = !!(o.P && o.P.back);
    if(it.sk === 'hat') return hat(g, k, o.hy, T, t, it.v);
    if(it.sk === 'cape'){ if(it.v >= 4){ aura(g, k, T, t); orbit(g, k, T, t, false); } return cape(g, k, T, t, o); }
    if(it.sk === 'suit'){ if(it.v >= 3) robe(g, k, T, t, back); return belt(g, k, T, back); }
    if(it.sk === 'orbit') return orbit(g, k, T, t, true);
    return; }
  if(prevWear) return prevWear(g, slot, it, o); };
window.AKSpell = {dress, STEPS: ['Star hat', 'Starry cape', 'Spell-book belt', 'Moon robe', 'Grand Spellcaster'], v: 'ss-r4'};
})();
