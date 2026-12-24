
(function(){
'use strict';
if(window.PultrickTeam) return;
const RUB = 0.95, MAX = 25, HEAVE = 0.24, BEAT = 0.65, HOLD = 0.34, LEVEL = 0.2, COUNT = 3, GAIN = {great: 1, good: 0.88, off: 0.6};
/* right = the part of the weight on the right end (walk: where it ends when the passenger has crossed) · wheels = the pile both kids share · hide = the pull is a secret until the first try */
const LIFTS = [
  {id: 'log',  kg: 80,  right: 0.5,    wheels: 5,  h: 1.5, icon: '🪵', name: 'Bridge log', th: 'ซุงทำสะพาน', tip: ['Both ends weigh the same. Share the wheels, then pull together!', 'สองฝั่งหนักเท่ากัน แบ่งลูกรอก แล้วดึงพร้อมกัน!']},
  {id: 'boat', kg: 130, right: 2 / 3,  wheels: 7,  h: 1.5, icon: '⚓', name: 'Boat and anchor', th: 'เรือกับสมอ', tip: ['The anchor hangs on the blue end, so the blue end is heavier.', 'สมออยู่ฝั่งฟ้า ฝั่งฟ้าเลยหนักกว่า']},
  {id: 'sofa', kg: 110, right: 0.6,    wheels: 6,  h: 1.5, icon: '🛋️', name: 'Sofa and toy chest', th: 'โซฟากับกล่องของเล่น', tip: ['A toy chest rides on the blue end. How many ropes for each end?', 'กล่องของเล่นอยู่ฝั่งฟ้า แต่ละฝั่งใช้กี่เส้นดี']},
  {id: 'tank', kg: 150, right: 0.4,    wheels: 9,  h: 1.5, hide: true, icon: '🚀', name: 'Fuel tank and tool box', th: 'ถังเชื้อเพลิงกับกล่องเครื่องมือ', tip: ['The tool box rides on the orange end. Guess the ropes, then try!', 'กล่องเครื่องมืออยู่ฝั่งส้ม ทายจำนวนเชือก แล้วลองดู!']},
  {id: 'goat', kg: 130, right: 45 / 130, walk: 85 / 130, wheels: 8, h: 1.5, hide: true, icon: '🐐', name: 'The goat walks across', th: 'แพะเดินข้ามเลื่อน', tip: ['The goat will walk to the other end while you lift. Get both ends ready!', 'แพะจะเดินไปอีกฝั่งตอนยก เตรียมให้พร้อมทั้งสองฝั่ง!']},
  {id: 'orca', kg: 180, right: 2 / 3,  wheels: 10, h: 1.5, hide: true, icon: '🐋', name: 'Baby orca goes home', th: 'ลูกวาฬเพชฌฆาตกลับบ้าน', tip: ['A baby orca needs the sea! Her big head is the heavy end. Keep her level.', 'ลูกวาฬต้องกลับทะเล! หัวใหญ่เป็นฝั่งที่หนัก ยกให้ตรงนะ']}];
const eff = r => { if(r < 2) return 1; let s = 0; for(let i = 1; i <= r; i++) s += Math.pow(RUB, i); return s; }, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const right = (l, u) => l.walk == null ? l.right : l.right + (l.walk - l.right) * clamp(u || 0, 0, 1), share = (l, u) => [l.kg * (1 - right(l, u)), l.kg * right(l, u)], pulls = (l, r, u) => share(l, u).map((kg, j) => kg / eff(r[j]));
const worst = (l, r) => { const a = pulls(l, r, 0), b = pulls(l, r, 1); return a.map((p, j) => Math.max(p, b[j])); }, ok = (l, r) => worst(l, r).every(p => p <= MAX + 0.05);
const best = l => { let b = null; for(let a = 1; a < l.wheels; a++) for(let c = 1; a + c <= l.wheels; c++) if(ok(l, [a, c]) && (!b || a + c < b[0] + b[1])) b = [a, c]; return b; };
function lift(l, r, easy){ const need = Math.ceil(l.h * Math.max(r[0], r[1]) / HEAVE), P = {l, r, t: -COUNT * BEAT, y: [0, 0], beat: -COUNT, taps: [-1, -1], song: Math.ceil(need * (easy ? 1.9 : 1.4)), good: 0, seen: 0, holds: 0, great: 0, done: false};
  P.phase = () => P.t / BEAT - Math.round(P.t / BEAT); P.tilt = () => P.y[0] - P.y[1]; P.level = () => P.seen ? P.good / P.seen : 1; P.left = () => clamp(1 - P.t / BEAT / P.song, 0, 1);
  /* one pull: only the first tap of a beat counts · 'hold' = this end is too high, Tack keeps the rope until the friend has caught up */
  P.heave = j => { const b = Math.round(P.t / BEAT); if(P.done || b < 0 || b === P.taps[j] || P.y[j] >= l.h) return null; P.taps[j] = b; const e = Math.abs(P.t - b * BEAT), g = e <= 0.1 ? 'great' : e <= 0.2 ? 'good' : 'off', o = 1 - j;
    if(P.y[j] >= P.y[o] && P.y[j] - P.y[o] + HEAVE / r[j] > HOLD && P.y[o] < l.h){ P.holds++; return 'hold'; }
    if(g === 'great') P.great++; P.y[j] = Math.min(l.h, P.y[j] + HEAVE * GAIN[g] / r[j]); if(P.y[j] > l.h - 1e-6) P.y[j] = l.h; P.done = P.y[0] >= l.h && P.y[1] >= l.h; return g; };
  /* 📱 the other phone's own end: how high its kid has pulled it */
  P.mark = (j, y, b) => { if(b != null) P.taps[j] = Math.max(P.taps[j], b); P.y[j] = Math.min(l.h, Math.max(P.y[j], y)); if(P.y[j] > l.h - 1e-6) P.y[j] = l.h; P.done = P.y[0] >= l.h && P.y[1] >= l.h; };
  P.step = dt => { if(P.done) return P; P.t += dt; P.beat = Math.round(P.t / BEAT); if(P.t > 0){ P.seen += dt; if(Math.abs(P.tilt()) <= LEVEL) P.good += dt; } return P; };
  P.stars = () => P.done ? 1 + (P.level() >= 0.8 ? 1 : 0) + (P.t / BEAT <= P.song ? 1 : 0) : 0;
  P.score = () => P.done ? Math.round(400 + 300 * P.level() + 300 * clamp((P.song * 1.35 - P.t / BEAT) / (P.song * 1.35 - need), 0, 1)) : 0;
  P.wants = j => P.y[j] < l.h && (P.y[j] - P.y[1 - j] <= HEAVE / r[j] * 0.6 || P.y[1 - j] >= l.h); return P; }
/* Deckhand Dot: watches the bubble, pulls a breath after the drum */
function bot(P, j){ if(P.done || P.beat < 0 || P.taps[j] === P.beat || P.t < P.beat * BEAT + 0.05 || !P.wants(j)) return null; return P.heave(j); }
window.PultrickTeam = {LIFTS, MAX, HEAVE, BEAT, HOLD, LEVEL, COUNT, eff, right, share, pulls, worst, ok, best, lift, bot};
})();
