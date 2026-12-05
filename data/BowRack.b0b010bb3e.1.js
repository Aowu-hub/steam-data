
(function(){
'use strict';
const LIST = [
  {k: 'short', em: '🏹', name: 'Short bow', v: 48, note: 'Light and easy — your first bow'},
  {k: 'long', em: '🏹', name: 'Longbow', v: 56, note: 'Tall wooden bow — steady for longer'},
  {k: 'composite', em: '🏹', name: 'Composite bow', v: 64, note: 'Wood + horn + sinew, curved tips — the fastest bow'},
  {k: 'crossbow', em: '🎯', name: 'Crossbow', v: 58, note: 'A lock holds the string — no shaky arms, slow 3-crank reload'},
  {k: 'ballista', em: '🏰', name: 'Ballista', v: 72, note: 'A giant crossbow on a stand — flat and fast, crank it together'}];
const BY = {}; LIST.forEach(b => { BY[b.k] = b; });
const WAYS = ['long', 'composite', 'crossbow', 'ballista'];
const WOOD = '#9A6334', DARK = '#5B3A1E', STR = '#F4F1E8', METAL = '#9AA4B2';
function line(g, pts, w, c){ g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for(let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
function arrowAt(g, x0, y0, x1, y1, s){ line(g, [[x0, y0], [x1, y1]], Math.max(1.5, s * 0.025), '#E8E2D5'); g.fillStyle = METAL; g.beginPath(); const a = Math.atan2(y1 - y0, x1 - x0), L = s * 0.08;
  g.moveTo(x1 + Math.cos(a) * L, y1 + Math.sin(a) * L); g.lineTo(x1 + Math.cos(a + 2.4) * L * 0.6, y1 + Math.sin(a + 2.4) * L * 0.6); g.lineTo(x1 + Math.cos(a - 2.4) * L * 0.6, y1 + Math.sin(a - 2.4) * L * 0.6); g.fill();
  g.fillStyle = '#FF5A5F'; g.fillRect(x0 - s * 0.02, y0 - s * 0.05, s * 0.06, s * 0.1); }
/* one bow, upright (limbs up / down), the string on the LEFT, pointing right */
function draw(g, k, cx, cy, size, o){ o = o || {}; const s = size, h = s / 2; g.save();
  if(k === 'short' || k === 'long' || k === 'composite'){ const H = k === 'short' ? h * 0.72 : k === 'long' ? h * 0.98 : h * 0.86, bulge = k === 'long' ? s * 0.16 : s * 0.2;
    const pts = []; for(let i = 0; i <= 20; i++){ const u = i / 20 * 2 - 1; let x = cx + bulge * (1 - u * u); if(k === 'composite'){ const e = Math.max(0, Math.abs(u) - 0.72) / 0.28; x -= e * e * s * 0.14; } pts.push([x, cy + u * H]); }
    if(k === 'composite') { line(g, pts, s * 0.05, DARK); line(g, pts, s * 0.03, '#C9944A'); }
    else line(g, pts, k === 'long' ? s * 0.045 : s * 0.04, WOOD);
    const tip = k === 'composite' ? s * 0.14 : 0, sx = cx - tip * 0;
    line(g, [[pts[0][0], pts[0][1]], [sx - s * 0.02, cy], [pts[20][0], pts[20][1]]], Math.max(1, s * 0.012), STR);
    g.fillStyle = k === 'composite' ? '#2B2B33' : DARK; g.fillRect(cx + bulge - s * 0.035, cy - s * 0.06, s * 0.07, s * 0.12);
    if(o.arrow !== false) arrowAt(g, sx - s * 0.04, cy, cx + bulge + s * 0.22, cy, s); }
  else if(k === 'crossbow'){ const L = s * 0.62;
    g.fillStyle = WOOD; g.beginPath(); g.moveTo(cx - L / 2, cy - s * 0.03); g.lineTo(cx + L / 2, cy - s * 0.025); g.lineTo(cx + L / 2, cy + s * 0.025); g.lineTo(cx - L * 0.2, cy + s * 0.04);
    g.lineTo(cx - L * 0.32, cy + s * 0.16); g.lineTo(cx - L / 2, cy + s * 0.14); g.closePath(); g.fill();   /* stock + butt */
    const px = cx + L * 0.36, pts = []; for(let i = 0; i <= 14; i++){ const u = i / 14 * 2 - 1; pts.push([px + s * 0.07 * (1 - u * u), cy + u * s * 0.3]); } line(g, pts, s * 0.035, '#4E5560');   /* the prod (steel) across the front */
    line(g, [[pts[0][0], pts[0][1]], [cx + L * 0.05, cy], [pts[14][0], pts[14][1]]], Math.max(1, s * 0.012), STR);
    g.fillStyle = METAL; g.fillRect(cx - L * 0.05, cy - s * 0.045, s * 0.05, s * 0.03);   /* the lock (nut) */
    g.beginPath(); g.arc(cx - L * 0.12, cy + s * 0.07, s * 0.035, 0, Math.PI * 2); g.fillStyle = '#6B7280'; g.fill();   /* crank wheel */
    if(o.arrow !== false) arrowAt(g, cx + L * 0.05, cy - s * 0.04, cx + L * 0.55, cy - s * 0.04, s * 0.8); }
  else if(k === 'ballista'){ const L = s * 0.7, top = cy - s * 0.05;
    line(g, [[cx - s * 0.05, top + s * 0.06], [cx - s * 0.28, cy + h * 0.95]], s * 0.04, DARK); line(g, [[cx + s * 0.05, top + s * 0.06], [cx + s * 0.26, cy + h * 0.95]], s * 0.04, DARK); line(g, [[cx, top], [cx, cy + h * 0.9]], s * 0.035, DARK);   /* tripod */
    g.fillStyle = WOOD; g.fillRect(cx - L / 2, top - s * 0.04, L, s * 0.08);   /* the long beam */
    const px = cx + L * 0.32, pts = []; for(let i = 0; i <= 14; i++){ const u = i / 14 * 2 - 1; pts.push([px + s * 0.09 * (1 - u * u), top + u * s * 0.32]); } line(g, pts, s * 0.05, DARK);
    line(g, [[pts[0][0], pts[0][1]], [cx - L * 0.1, top], [pts[14][0], pts[14][1]]], Math.max(1.2, s * 0.016), STR);
    g.beginPath(); g.arc(cx - L * 0.4, top + s * 0.1, s * 0.06, 0, Math.PI * 2); g.lineWidth = s * 0.02; g.strokeStyle = METAL; g.stroke();   /* winch */
    if(o.arrow !== false){ line(g, [[cx - L * 0.1, top - s * 0.05], [cx + L * 0.62, top - s * 0.05]], s * 0.03, '#E8E2D5'); g.fillStyle = METAL; g.beginPath(); g.moveTo(cx + L * 0.7, top - s * 0.05); g.lineTo(cx + L * 0.6, top - s * 0.1); g.lineTo(cx + L * 0.6, top); g.fill(); } }
  g.restore(); }
/* Collection: step v = WAYS[v] (0 Longbow … 3 Ballista) on a square tile */
function preview(c, v){ const g = c.getContext('2d'), w = c.width, h = c.height, k = WAYS[v] || 'long'; g.clearRect(0, 0, w, h); draw(g, k, w * (k === 'ballista' || k === 'crossbow' ? 0.5 : 0.42), h * 0.5, Math.min(w, h) * 0.86); }
const owned = (ways, lvBow) => LIST.map(b => b.k).filter((k, i) => i === 0 || k === lvBow || !!(ways || [])[i - 1]);
window.BowRack = {LIST, BY, WAYS, draw, preview, owned, version: 'fl-c4a'};
})();
