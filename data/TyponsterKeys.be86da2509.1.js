
(function(){
'use strict';
const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];
const FINGER = {};
['qaz', 'wsx', 'edc', 'rfvtgb', '', '', 'yhnujm', 'ik,', 'ol.', 'p;/'].forEach((s, f) => [...s].forEach(c => { FINGER[c] = f; }));
FINGER[' '] = 5; FINGER.Backspace = 9;
/* one colour per finger, mirrored: pinky 💜 · ring 💙 · middle 💚 · index 🧡 · thumb ⚪ */
const FCOL = ['#9B6BE0', '#3D8FE0', '#3CB86A', '#F08A24', '#9AA3B5', '#9AA3B5', '#F08A24', '#3CB86A', '#3D8FE0', '#9B6BE0'];
const FNAME = ['left pinky', 'left ring finger', 'left middle finger', 'left pointer', 'left thumb', 'right thumb', 'right pointer', 'right middle finger', 'right ring finger', 'right pinky'];
const HOME = ['a', 's', 'd', 'f', ' ', ' ', 'j', 'k', 'l', ';'];
const CODE = {Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Space: ' ', Backspace: 'Backspace'};
function fromCode(code){ if(!code) return null; if(/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase(); return CODE[code] || null; }

/* the tray: 11 key-units wide (10 keys + ⌫ on the top row), rows staggered like a typewriter, a space bar below */
const OFF = [0, 0.3, 0.8], GW = 11, GH = 4.25;
function layout(x, y, w, h){
  const u = Math.max(8, Math.min(w / (GW + 0.4), h / (GH + 0.3))), tw = u * (GW + 0.4), th = u * (GH + 0.3), ox = x + (w - tw) / 2 + u * 0.2, oy = y + (h - th) / 2 + u * 0.15, keys = [];
  ROWS.forEach((r, ri) => [...r].forEach((c, i) => keys.push({c, x: ox + (OFF[ri] + i) * u, y: oy + ri * u * 1.02, w: u * 0.94, h: u * 0.94, row: ri})));
  keys.push({c: 'Backspace', x: ox + 10 * u, y: oy, w: u * 0.94, h: u * 0.94, row: 0});
  keys.push({c: ' ', x: ox + 2.6 * u, y: oy + 3.1 * u, w: u * 5.8, h: u * 0.9, row: 3});
  return {x: ox - u * 0.2, y: oy - u * 0.15, w: tw, h: th, u, keys};
}
function hit(T, x, y){ if(!T) return null; const pad = T.u * 0.04; const k = T.keys.find(k => x >= k.x - pad && x <= k.x + k.w + pad && y >= k.y - pad && y <= k.y + k.h + pad); return k ? k.c : null; }
const key = (T, c) => T.keys.find(k => k.c === c);
function rr(g, x, y, w, h, r){ g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
function draw(g, T, o){
  o = o || {}; const u = T.u, t = o.t || 0, dim = o.dim || 0;
  // brass tray
  let gr = g.createLinearGradient(0, T.y, 0, T.y + T.h); gr.addColorStop(0, '#D9A63A'); gr.addColorStop(1, '#A8761C'); g.fillStyle = gr; rr(g, T.x, T.y, T.w, T.h, u * 0.35); g.fill();
  g.strokeStyle = '#6B4A12'; g.lineWidth = Math.max(2, u * 0.05); g.stroke();
  g.fillStyle = '#2B2B38'; rr(g, T.x + u * 0.12, T.y + u * 0.1, T.w - u * 0.24, T.h - u * 0.2, u * 0.28); g.fill();
  T.keys.forEach(k => {
    const isNext = o.glow && o.next === k.c, pr = o.press && o.press.c === k.c && t - o.press.t < 0.14, dip = pr ? u * 0.06 : 0, f = FINGER[k.c];
    const cx = k.x + k.w / 2, cy = k.y + k.h / 2 + dip, sp = k.c === ' ', bk = k.c === 'Backspace';
    if(isNext){ const a = 0.55 + 0.35 * Math.sin(t * 7); g.fillStyle = 'rgba(255,214,90,' + a + ')'; rr(g, k.x - u * 0.09, k.y - u * 0.09, k.w + u * 0.18, k.h + u * 0.18, u * 0.3); g.fill(); }
    // key stem shadow + round cap (space = a long cap)
    g.fillStyle = '#14141C'; rr(g, k.x + u * 0.04, k.y + u * 0.1, k.w - u * 0.08, k.h - u * 0.04, sp ? u * 0.3 : k.w / 2); g.fill();
    g.fillStyle = pr && o.press.ok === false ? '#F7B2B2' : isNext ? '#FFF1BE' : '#F5E9CC'; g.strokeStyle = '#1E2A44'; g.lineWidth = Math.max(1.5, u * 0.045);
    if(sp || bk) rr(g, k.x + u * 0.04, k.y + dip, k.w - u * 0.08, k.h - u * 0.1, u * 0.3); else { g.beginPath(); g.arc(cx, k.y + k.h / 2 - u * 0.04 + dip, k.w / 2 - u * 0.04, 0, 7); }
    g.fill(); g.stroke();
    // finger colour ring (finger guide on)
    if(o.fingers && f != null && !sp){ g.strokeStyle = FCOL[f]; g.globalAlpha = isNext ? 1 : 0.55; g.lineWidth = Math.max(2, u * (isNext ? 0.09 : 0.06));
      if(bk) rr(g, k.x + u * 0.1, k.y + u * 0.06 + dip, k.w - u * 0.2, k.h - u * 0.22, u * 0.25); else { g.beginPath(); g.arc(cx, k.y + k.h / 2 - u * 0.04 + dip, k.w / 2 - u * 0.13, 0, 7); } g.stroke(); g.globalAlpha = 1; }
    // label
    g.fillStyle = '#1E2A44'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if(sp){ g.font = '700 ' + Math.round(u * 0.3) + 'px Nunito, sans-serif'; g.fillText('space', cx, k.y + k.h / 2 - u * 0.05 + dip); }
    else if(bk){ g.font = '700 ' + Math.round(u * 0.42) + 'px Nunito, sans-serif'; g.fillText('⌫', cx, k.y + k.h / 2 - u * 0.05 + dip); }
    else { g.font = '700 ' + Math.round(u * 0.46) + 'px Georgia, serif'; g.fillText(k.c.toUpperCase(), cx, k.y + k.h / 2 - u * 0.06 + dip); }
    if(k.c === 'f' || k.c === 'j'){ g.fillStyle = '#1E2A44'; rr(g, cx - u * 0.12, k.y + k.h * 0.74 + dip, u * 0.24, u * 0.05, u * 0.03); g.fill(); }   /* the bumps */
  });
  if(dim > 0){ g.fillStyle = 'rgba(30,24,40,' + Math.min(0.75, dim) + ')'; rr(g, T.x, T.y, T.w, T.h, u * 0.35); g.fill(); }
}
/* the two ghost hands = the Avatar's hands: palms under the tray's bottom row, each finger on its home key; the finger for the next key reaches to it */
function hands(g, T, o){
  o = o || {}; const u = T.u, a = o.alpha == null ? 0.5 : o.alpha; if(a <= 0) return;
  const skin = o.skin || '#F2C9A0', want = o.next != null ? FINGER[o.next] : null, t = o.t || 0;
  g.save(); g.globalAlpha = a; g.lineCap = 'round';
  [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]].forEach((fs, side) => {
    const kf = key(T, side ? 'j' : 'f'), kp = key(T, side ? ';' : 'a'), px = (kf.x + kp.x + kf.w) / 2 + (side ? u * 0.3 : -u * 0.3), py = key(T, ' ').y + u * 0.8;
    // palm
    g.fillStyle = skin; g.strokeStyle = 'rgba(60,40,30,.7)'; g.lineWidth = Math.max(1.5, u * 0.04);
    g.beginPath(); g.ellipse(px, py, u * 0.95, u * 0.42, 0, 0, 7); g.fill(); g.stroke();
    fs.forEach(f => {
      const home = key(T, HOME[f]), target = f === want ? key(T, o.next) : null, k = target || home;
      const tx = f === 4 || f === 5 ? px + (side ? -u * 0.9 : u * 0.9) : k.x + k.w / 2, ty = f === 4 || f === 5 ? key(T, ' ').y + u * 0.45 : k.y + k.h / 2 + u * 0.12;
      const bx = px + (f === 4 || f === 5 ? (side ? -u * 0.6 : u * 0.6) : (f - (side ? 7.5 : 1.5)) * u * 0.42), by = py - u * 0.3;
      g.strokeStyle = skin; g.lineWidth = u * (f === want ? 0.24 : 0.17); g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
      g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = Math.max(1, u * 0.03); g.stroke();
      if(f === want){ g.globalAlpha = Math.min(1, a + 0.35); g.fillStyle = FCOL[f]; g.beginPath(); g.arc(tx, ty, u * (0.2 + 0.03 * Math.sin(t * 8)), 0, 7); g.fill(); g.globalAlpha = a; }
    });
  });
  g.restore();
}
const api = {ROWS, FINGER, FCOL, FNAME, HOME, fromCode, layout, hit, draw, hands, VERSION: 'ty-r1'};
if(typeof window !== 'undefined') window.TyponsterKeys = api; if(typeof module !== 'undefined') module.exports = api;
})();
