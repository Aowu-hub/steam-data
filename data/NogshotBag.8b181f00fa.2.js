
/* NogBag.pocket(cv, {kind, pic, two(g, x, y, s), mine}) paints one pocket with its club / tin / ball standing in it (pic = the square 3D picture, two = the 2D stand-in) · NogBag.icon(bag) = the small drawn sign on a tab */
(function(){
const INK = '#2A1A0E', CLOTH = {driver: ['#2F4078', '#F5E6C4', 'canvas'], wood: ['#8A5230', '#F0D9A8', 'leather'], iron: ['#3F82B4', '#F2F7FA', 'denim'], wedge: ['#CFA650', '#F6E8C0', 'sack'], putter: ['#2F8260', '#DDF6E6', 'felt'],
  pie: ['#D9873A', '#FFF4D6', 'canvas'], plate: ['#4E7FB0', '#FFF4D6', 'denim'], lid: ['#B83A30', '#FFF4D6', 'felt'], golf: ['#3E8E4A', '#FFF4D6', 'felt'], kick: ['#2F6FD0', '#FFF4D6', 'denim']};
const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; };
function pocket(cv, o){ const dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.max(20, cv.clientWidth), H = Math.max(30, cv.clientHeight), g = cv.getContext('2d'), [col, trim, weave] = CLOTH[o.kind] || CLOTH.driver; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round';
  const club = ['driver', 'wood', 'iron', 'wedge', 'putter'].includes(o.kind), lw = Math.max(1.6, Math.min(2.6, W * 0.03)), w = Math.min(W - Math.max(6, W * 0.08), H * (club ? 1.12 : 1.5)), x0 = (W - w) / 2, x1 = W - x0, mouth = H * (club ? 0.56 : 0.6), rim = Math.max(6, H * 0.12), bot = H - 3, cx = W / 2;
  /* soft shadow on the lining, the dark inside of the pocket */
  g.fillStyle = 'rgba(58,28,8,.28)'; g.beginPath(); g.ellipse(cx, bot - 1, w * 0.5, 4, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(cx, mouth, w / 2 - 1, rim * 0.62, 0, 0, 7); g.fillStyle = mix(col, '#120A06', 0.72); g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  /* the back half of the fleece collar */
  g.save(); g.beginPath(); g.rect(0, 0, W, mouth); g.clip(); fleece(g, cx, mouth, w / 2 - rim * 0.18, rim * 0.62, rim * 0.34, mix(trim, '#8A6A48', 0.28), lw); g.restore();
  /* the thing itself: clubs head up, tins and balls half out */
  const box = o.pic ? bounds(o.pic) : [0, 0.2, 1, 1], s = club ? Math.min(w * 1.04, (mouth + rim * 0.55 - lw * 1.5) / (1 - box[1])) : Math.min(w * 0.9, H * 0.74), sx = cx - s * (box[0] + box[2]) / 2, sy = club ? Math.min(mouth + rim * 0.5 - s, Math.max(lw * 1.5 - s * box[1] + (TALL[o.kind] || 0) * H, mouth - s * 1.25)) : Math.max(lw * 1.6, mouth - s * 0.7);
  g.save(); g.beginPath(); g.rect(0, 0, W, mouth); g.ellipse(cx, mouth, w / 2 - 2, rim * 0.6, 0, 0, 7); g.clip();
  if(o.pic){ g.save(); g.imageSmoothingQuality = 'high'; const put = (p, x, y) => { g.drawImage(p, sx + x, sy + y, s, s); if(club) shaft(g, p, sx + x, sy + y, s, mouth + rim); }, k = ink(o.pic); g.globalAlpha = 0.22; put(k, 3.5, 3.5); g.globalAlpha = 1; for(let a = 0; a < 12; a++) put(k, Math.cos(a / 6 * Math.PI) * lw * 0.8, Math.sin(a / 6 * Math.PI) * lw * 0.8); put(o.pic, 0, 0); g.restore(); } else if(o.two) o.two(g, cx, sy, s, mouth);
  g.restore();
  /* the front of the pocket: cloth, side seams, weave, sewing line */
  const front = () => { g.beginPath(); g.moveTo(x0, mouth); g.quadraticCurveTo(x0 + w * 0.015, H * 0.8, x0 + w * 0.05, bot - 7); g.quadraticCurveTo(x0 + w * 0.06, bot, x0 + w * 0.14, bot); g.lineTo(x1 - w * 0.14, bot); g.quadraticCurveTo(x1 - w * 0.06, bot, x1 - w * 0.05, bot - 7); g.quadraticCurveTo(x1 - w * 0.015, H * 0.8, x1, mouth); g.ellipse(cx, mouth, w / 2, rim * 0.62, 0, 0, Math.PI); g.closePath(); };
  const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, mix(col, '#1A0E08', 0.38)); gr.addColorStop(0.22, mix(col, '#FFFFFF', 0.1)); gr.addColorStop(0.45, mix(col, '#FFFFFF', 0.2)); gr.addColorStop(0.75, col); gr.addColorStop(1, mix(col, '#1A0E08', 0.45));
  front(); g.fillStyle = gr; g.fill(); g.save(); g.clip(); g.lineWidth = 1;
  if(weave === 'denim' || weave === 'canvas'){ g.strokeStyle = 'rgba(255,255,255,.10)'; for(let i = -H; i < W; i += 3.5){ g.beginPath(); g.moveTo(i, H); g.lineTo(i + H * 0.5, 0); g.stroke(); } }
  else if(weave === 'sack'){ g.strokeStyle = 'rgba(90,56,14,.20)'; for(let y = mouth; y < H; y += 3.5){ g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for(let x = 0; x < W; x += 3.5){ g.beginPath(); g.moveTo(x, mouth); g.lineTo(x, H); g.stroke(); } }
  else { let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; for(let i = 0; i < 70; i++){ g.fillStyle = i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.10)'; g.beginPath(); g.arc(rnd() * W, mouth + rnd() * (H - mouth), 0.8 + rnd(), 0, 7); g.fill(); } }
  const sh = g.createLinearGradient(0, mouth, 0, mouth + rim * 2.1); sh.addColorStop(0, 'rgba(20,8,2,.5)'); sh.addColorStop(1, 'rgba(20,8,2,0)'); g.fillStyle = sh; g.fillRect(0, mouth, W, rim * 2.1); g.restore();
  front(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); g.save(); g.setLineDash([4, 3]); g.lineWidth = 1.3; g.strokeStyle = mix(trim, col, 0.15); g.beginPath(); g.moveTo(x0 + w * 0.07, mouth + rim * 1.15); g.quadraticCurveTo(x0 + w * 0.085, H * 0.8, x0 + w * 0.11, bot - 5); g.lineTo(x1 - w * 0.11, bot - 5); g.quadraticCurveTo(x1 - w * 0.085, H * 0.8, x1 - w * 0.07, mouth + rim * 1.15); g.stroke(); g.restore();
  /* the front of the collar */
  g.save(); g.beginPath(); g.rect(0, mouth - 0.5, W, H); g.clip(); fleece(g, cx, mouth, w / 2 - rim * 0.18, rim * 0.62, rim * 0.42, trim, lw); g.restore(); }
/* the picture ends at its own edge: the shaft goes on down into the pocket */
function shaft(g, pic, x, y, s, to){ const n = pic.width; if(y + s < to) g.drawImage(pic, 0, n - 6, n, 5, x, y + s - 1, s, to - y - s + 2); }
/* the clubs stand at different heights, like in a real bag */
const TALL = {driver: 0, wood: 0.05, iron: 0.02, wedge: 0.07, putter: 0.01}, BOX = new WeakMap(), DARK = new WeakMap();
function bounds(c){ if(BOX.has(c)) return BOX.get(c); const n = c.width, d = c.getContext('2d').getImageData(0, 0, n, n).data; let a = n, b = n, e = 0, f = 0; for(let y = 0; y < n; y++) for(let x = 0; x < n; x++) if(d[(y * n + x) * 4 + 3] > 40){ if(x < a) a = x; if(x > e) e = x; if(y < b) b = y; f = y; } const B = e ? [a / n, b / n, e / n, f / n] : [0, 0, 1, 1]; BOX.set(c, B); return B; }
function ink(c){ if(DARK.has(c)) return DARK.get(c); const o = document.createElement('canvas'), g = o.getContext('2d'); o.width = o.height = c.width; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(0, 0, c.width, c.width); DARK.set(c, o); return o; }
/* a sheep-wool roll: one soft scalloped shape along an oval, with little curls */
function fleece(g, cx, cy, rx, ry, r, col, lw){ const n = Math.max(12, Math.round(rx * 3.4 / r)), P = []; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r * (0.92 + 0.2 * ((i * 5) % 4) / 3), a]); }
  g.fillStyle = INK; P.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, q + lw * 0.75, 0, 7); g.fill(); }); g.fillStyle = col; P.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); });
  g.lineWidth = Math.max(0.9, r * 0.17); g.strokeStyle = 'rgba(120,78,34,.42)'; P.forEach(([x, y, q], i) => { const t = i * 2.1; g.beginPath(); g.arc(x, y + q * 0.1, q * 0.5, t, t + 3.6); g.stroke(); }); g.strokeStyle = 'rgba(255,255,255,.75)'; P.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, q * 0.72, 3.7, 5.2); g.stroke(); }); }
const SIGN = {club: '<path d="M7 3l7 14" stroke="#E9EEF5" stroke-width="2.6"/><path d="M13 16q8-2 8 3 0 3-7 3-3 0-3-3z" fill="#7F8DA3"/>', disc: '<ellipse cx="12" cy="13" rx="10" ry="6.5" fill="#E08A3C"/><ellipse cx="12" cy="11.6" rx="6.4" ry="3.6" fill="#FFD79A"/>', ball: '<circle cx="12" cy="12" r="9" fill="#FFF8EA"/><path d="M12 8l3.8 2.8-1.5 4.4H9.7L8.2 10.8z" fill="#3D2A1E"/>'};
const icon = b => '<svg viewBox="0 0 24 24" fill="none" stroke="#2A1A0E" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + (b === 'club' ? '<path d="M7 3l7 14" stroke-width="5.4"/>' : '') + SIGN[b] + '</svg>';
window.NogBag = {pocket, icon, CLOTH, version: 'nog-ch6'};
})();
