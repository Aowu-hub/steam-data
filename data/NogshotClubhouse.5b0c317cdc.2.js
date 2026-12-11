
/* 🏠 NogHouse — open({player, av, owned:{id:true}, seen:{id:true}, progress:{feat: n}, bag:{driver…}, shelf:[{em, on}], onSave(bag), onClose(), onMirror()}) · close()
   Needs NogClubs (NogshotClubs.html) + drawAvatar (UiKit) for the mirror. Bag rule (⭐ pick 1): one club per kind; tapping a slot puts the starter back. */
(function(){
'use strict';
const CK = () => window.NogClubs, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const KNOT_SVG = '<svg viewBox="0 0 70 112" aria-hidden="true">' +
  '<path d="M30 60 L40 60 L37 108 L33 108 Z" fill="#B57A42" stroke="#2A1A0E" stroke-width="2.6" stroke-linejoin="round"/>' +   /* the peg's point */
  '<path d="M4 16 Q35 28 66 16 L48 58 Q45 66 35 66 Q25 66 22 58 Z" fill="#C88A4E" stroke="#2A1A0E" stroke-width="3" stroke-linejoin="round"/>' +   /* the cup = his head */
  '<ellipse cx="35" cy="16" rx="31" ry="7" fill="#DDA568" stroke="#2A1A0E" stroke-width="3"/>' +
  '<ellipse cx="17" cy="44" rx="4" ry="2.6" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="1.4"/><ellipse cx="53" cy="50" rx="3" ry="2" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="1.2"/>' +   /* knots */
  '<path d="M18 27 Q24 23 30 27 M40 27 Q46 23 52 27" stroke="#FFFFFF" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +   /* bushy white brows */
  '<circle cx="25" cy="34" r="6.5" fill="#E8F6FF" stroke="#2A1A0E" stroke-width="2.4"/><circle cx="45" cy="34" r="6.5" fill="#E8F6FF" stroke="#2A1A0E" stroke-width="2.4"/><path d="M31.5 34 L38.5 34" stroke="#2A1A0E" stroke-width="2.2"/>' +   /* round glasses */
  '<circle cx="26" cy="35" r="2.4" fill="#2A1A0E"/><circle cx="44" cy="35" r="2.4" fill="#2A1A0E"/>' +
  '<path d="M22 46 Q28 41 35 45 Q42 41 48 46 Q43 51 35 48 Q27 51 22 46 Z" fill="#FFFFFF" stroke="#2A1A0E" stroke-width="2"/>' +   /* moustache */
  '<path d="M30 52 Q35 56 40 52" stroke="#2A1A0E" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
  '<path d="M9 62 Q2 70 6 80" stroke="#C88A4E" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M61 62 Q70 66 66 52" stroke="#C88A4E" stroke-width="5" fill="none" stroke-linecap="round"/>' +   /* arms: one waves */
  '<g transform="translate(66 50) rotate(-30)"><rect x="-2" y="-14" width="4" height="16" rx="1.5" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="1.4"/><rect x="-6" y="-19" width="12" height="6" rx="1.5" fill="#B8C0CF" stroke="#2A1A0E" stroke-width="1.4"/></g>' +   /* his carving mallet */
  '</svg>';
/* 🪓 the cracked first club on the wall (tap = his story) */
const CRACK_SVG = '<svg viewBox="0 0 120 30" width="100%" height="100%" aria-hidden="true"><path d="M6 15 L70 12" stroke="#7A4A2A" stroke-width="5" stroke-linecap="round"/><path d="M70 12 L74 18 L78 9 L84 15 L112 13" stroke="#7A4A2A" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M104 6 Q118 8 116 18 Q112 24 102 20 Z" fill="#7A4A2A" stroke="#2A1A0E" stroke-width="2"/><path d="M71 6 L76 13 L72 20" stroke="#2A1A0E" stroke-width="1.6" fill="none"/></svg>';

/* ✏️ one club on a canvas — nog-r3-l2: drawn by NogClubs.drawClub (the club design rules), fitted to the canvas */
function drawClub(cv, kind, L, opt){ opt = opt || {}; const dpr = Math.min(2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = Math.max(20, r.width), H = Math.max(30, r.height);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  if(opt.bag){ const s = Math.min(W / 0.72, H / 0.62); g.save(); g.translate(W / 2, H / 2); g.rotate(Math.PI); g.translate(-W / 2, -H / 2);   /* 🎒 in the bag the heads stick out the top, like a real golf bag */
    CK().drawClub(g, kind, L, W - (W * 0.05 + s * 0.44), H * 0.98 - s * 0.98, s, {extra: 0, len: false}); g.restore(); return; }
  const s = Math.min(H * 0.94 / (0.95 + CK().SHAFT), W / 0.7), ex = Math.max(s * CK().SHAFT, H * 0.95 - s * 0.95), top = H * 0.015, x = W * 0.05 + s * 0.44;   /* 📏 real-long: clubs hang from the peg, shorter clubs end higher */ g.save();   /* the head's toe sits 3 % in from the left edge */ if(opt.tilt){ g.translate(W / 2, H / 2); g.rotate(-0.1); g.translate(-W / 2, -H / 2); }
  CK().drawClub(g, kind, L, x, top, s, {chalk: !!opt.chalk, glow: !!opt.glow, extra: ex}); g.restore(); }

let st = null;
function open(o){ if(!CK()){ console.error('NogHouse: NogClubs missing'); return; } close(true);
  const C = CK(), el = document.createElement('div'); el.className = 'nh'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', "Grandpa Knot's Club House");
  st = {o, el, bag: C.bagOf(o.bag), page: 0, pick: null, seen: Object.assign({}, o.seen || {}), raf: 0};
  el.innerHTML = '<div class="nh-top"><div class="nh-title">🏠 Grandpa Knot’s Club House</div><button class="nh-x" data-sound="pop" aria-label="Close">✕</button></div>' +
    '<div class="nh-body"><div class="nh-rack"><button class="nh-pg" data-pg="-1" aria-label="Back">‹</button><div class="nh-hooks"></div><button class="nh-pg" data-pg="1" aria-label="More">›</button></div>' +
    '<div class="nh-mid"><div class="nh-knot" title="Grandpa Knot">' + KNOT_SVG + '</div><div class="nh-say"></div>' +
    '<div class="nh-side"><div class="nh-crack" style="height:26px;cursor:pointer" title="The cracked club">' + CRACK_SVG + '</div><div class="nh-mirror"><canvas></canvas><span>🪞 ' + esc(o.player || 'You') + '</span></div><div class="nh-shelf"></div></div></div></div>' +
    '<div class="nh-bag"><div class="lbl">🎒<br>My bag</div><div class="nh-slots"></div><button class="nh-reset" data-sound="pop">🪄 Starter set</button></div><canvas class="nh-fx"></canvas>';
  document.body.appendChild(el);
  el.querySelector('.nh-x').onclick = () => close();
  el.querySelectorAll('.nh-pg').forEach(b => b.onclick = () => { st.page += +b.dataset.pg; rack(); });
  el.querySelector('.nh-reset').onclick = () => { C.KINDS.forEach(k => st.bag[k] = ''); bagRow(true); say('Back to my plain old set. They still swing true!'); save(); };
  el.querySelector('.nh-knot').onclick = () => say(st.pick ? null : 'Show me a special moment on the course, and I’ll carve you a club for it!');
  el.querySelector('.nh-crack').onclick = () => say('My very first club. I swung too hard once and it cracked. <b>Big power needs a steady hand.</b>');
  el.querySelector('.nh-mirror').onclick = () => { if(o.onMirror) o.onMirror(); else say('Looking sharp! Change your clothes on your 🧑 Avatar page.'); };
  shelf(); mirror(); rack(); bagRow(); say(o.hello || 'Welcome to my barn, ' + esc(o.player || 'golfer') + '! Every club here was made for a special moment. Tap one!');
  window.addEventListener('resize', onResize); return api; }
function onResize(){ if(!st) return; rack(); bagRow(); mirror(); }
function close(quiet){ if(!st) return; const o = st.o; cancelAnimationFrame(st.raf); window.removeEventListener('resize', onResize); st.el.remove(); st = null; if(!quiet && o.onClose) o.onClose(); }
function save(){ if(st && st.o.onSave) st.o.onSave(Object.assign({}, st.bag), Object.assign({}, st.seen)); }
function say(html, club){ if(!st) return; const b = st.el.querySelector('.nh-say'); if(html == null) return;
  b.innerHTML = '<b>Grandpa Knot:</b> ' + html + (club ? '<span class="nh-perk">👍 ' + esc(club.perk || 'looks only — every club swings the same') + '</span>' + (club.trade ? '<span class="nh-trade">✋ ' + esc(club.trade) + '</span>' : '') + '<button class="nh-try" data-sound="pop">▶ Test swing</button>' : '');
  const t = b.querySelector('.nh-try'); if(t) t.onclick = () => swoosh(club); }
const owns = id => !!(st && st.o.owned && st.o.owned[id]);
/* the rack: earned clubs first, then the sets · per page as many hooks as fit (≥ 3) */
function items(){ const C = CK(); return C.LIST.concat(C.SETS); }
/* 📱 a tall, narrow rack (phone) gets 2 rows, so each club is drawn bigger */
function grid(){ const r = st.el.querySelector('.nh-rack').getBoundingClientRect(), cols = Math.max(3, Math.min(8, Math.floor((r.width - 70) / 92))), rows = r.height > 300 && r.height / r.width > 0.7 ? 2 : 1; return {cols, rows}; }
function per(){ const q = grid(); return q.cols * q.rows; }
function rack(){ const C = CK(), all = items(), n = per(), pages = Math.ceil(all.length / n); st.page = Math.max(0, Math.min(pages - 1, st.page));
  const [pb, pf] = st.el.querySelectorAll('.nh-pg'); pb.disabled = st.page === 0; pf.disabled = st.page >= pages - 1; pb.style.visibility = pf.style.visibility = pages > 1 ? '' : 'hidden';
  const box = st.el.querySelector('.nh-hooks'), q = grid(); box.innerHTML = ''; box.style.gridAutoFlow = 'row'; box.style.gridTemplateColumns = 'repeat(' + q.cols + ',minmax(0,1fr))'; box.style.gridTemplateRows = 'repeat(' + q.rows + ',minmax(0,1fr))';
  all.slice(st.page * n, st.page * n + n).forEach(c => { const own = owns(c.id), h = document.createElement('div'), kind = c.kind || 'driver', inBag = c.kind ? st.bag[c.kind] === c.id : C.KINDS.every(k => st.bag[k] === c.id);
    h.className = 'nh-hook' + (own ? '' : ' lock') + (inBag ? ' on' : ''); h.dataset.id = c.id; h.setAttribute('role', 'button');
    const prog = c.feat ? Math.min(c.need, (st.o.progress || {})[c.feat] || 0) : 0;
    h.innerHTML = '<canvas></canvas>' + (inBag ? '<span class="nh-in">🎒</span>' : '') + '<div class="nh-tag">' + (own ? esc(c.em + ' ' + c.name) : '🔒 ' + esc(c.name)) + '</div>' +
      (own ? '' : c.feat ? '<div class="nh-bar"><i style="width:' + Math.round(100 * prog / c.need) + '%"></i></div><div class="nh-n">' + esc(c.feat === 'longPutt' ? 'best ' + prog.toFixed(1) + ' / ' + c.need + ' m' : prog + ' / ' + c.need) + '</div>' : '<div class="nh-n how">' + esc(c.how) + '</div>') +
      (own && !st.seen[c.id] ? '<div class="nh-wrap"><b>🎁 New!<br>Tap to unwrap</b></div>' : '');
    box.appendChild(h); h.onclick = () => tapClub(c, h); });
  requestAnimationFrame(() => { if(!st) return; box.querySelectorAll('.nh-hook').forEach(h => { const c = C.byId(h.dataset.id), own = owns(c.id), kind = c.kind || 'driver';
    drawClub(h.querySelector('canvas'), kind, c.kind ? c : C.look(kind, c.id), {chalk: !own, glow: own}); }); }); }
function tapClub(c, h){ const C = CK(); st.pick = c; setTimeout(mirror, 0);
  if(!owns(c.id)){ say('Not carved yet! ' + esc(c.how) + ' and I’ll make this one for you.'); return; }
  if(!st.seen[c.id]){ st.seen[c.id] = true; save(); confetti(c, h); rack(); say(esc(c.knot || 'A shiny new set, just for you!'), c); return; }
  if(c.kind){ st.bag[c.kind] = c.id; bagRow(c.kind); } else { C.KINDS.forEach(k => { if(!st.bag[k] || C.byId(st.bag[k]).kind !== k) st.bag[k] = c.id; }); bagRow(true); }
  save(); rack(); say(esc(c.knot || 'The whole set, shining!'), c); }
function bagRow(popK){ const C = CK(), box = st.el.querySelector('.nh-slots'); box.innerHTML = '';
  C.KINDS.forEach(k => { const L = C.look(k, st.bag[k]), s = document.createElement('div'); s.className = 'nh-slot' + (popK === true || popK === k ? ' pop' : ''); s.dataset.k = k; s.setAttribute('role', 'button');
    s.innerHTML = '<canvas></canvas><small>' + esc((L.id && !L.set ? L.em : C.STARTER[k].em) + ' ' + C.STARTER[k].name) + '</small>'; box.appendChild(s);
    s.onclick = () => { if(!st.bag[k]) { say('That’s my plain ' + C.STARTER[k].name.toLowerCase() + '. Tap a club on the rack to swap it.'); return; } st.bag[k] = ''; bagRow(k); rack(); save(); say('Plain ' + C.STARTER[k].name.toLowerCase() + ' back in the bag. Good as ever!'); }; });
  requestAnimationFrame(() => { if(!st) return; box.querySelectorAll('.nh-slot').forEach(s => drawClub(s.querySelector('canvas'), s.dataset.k, C.look(s.dataset.k, st.bag[s.dataset.k]), {bag: true})); }); }
function shelf(){ const sh = (st.o.shelf && st.o.shelf.length ? st.o.shelf : [{em: '🏅', on: false}, {em: '🚩', on: false}, {em: '🦅', on: false}]).slice(0, 4);
  st.el.querySelector('.nh-shelf').innerHTML = sh.map(x => '<i class="' + (x.on ? '' : 'no') + '" title="' + esc(x.name || '') + '">' + esc(x.em) + '</i>').join(''); }
function mirror(){ const cv = st.el.querySelector('.nh-mirror canvas'), r = cv.getBoundingClientRect(); if(!r.width || typeof drawAvatar !== 'function' || !st.o.av) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* 🧍 nog-r3-l2: you + the club you tapped (or your bag's driver), the club at its TRUE length next to you (the 3D game's ratio, NogClubs.AV_S) */
  const C = CK(), pk = st.pick && owns(st.pick.id) ? st.pick : null, kind = pk && pk.kind ? pk.kind : 'driver', L = pk ? (pk.kind ? pk : C.look(kind, pk.id)) : C.look('driver', st.bag.driver);
  const k = Math.min(r.width / 92, r.height / 112), avPx = 88.75 * k, feet = r.height - 18, ax = r.width * 0.36;
  try { drawAvatar(g, {name: '', av: st.o.av, dir: 1}, ax, feet, k, {t: 0.2, noShadow: true}); } catch(e){ console.error('mirror', e); }
  const s = C.AV_S(kind, avPx), want = C.AV_RATIO[kind] * avPx; C.drawClub(g, kind, L, Math.min(ax + avPx * 0.42 + s * 0.4, r.width * 0.95 - s * 0.2), feet - want, s, {}); }
/* ▶ test swing: the club's trail swooshes over the barn (an arc of its shapes, 1.2 s) */
function swoosh(c){ const C = CK(), L = c.kind ? c : C.look('driver', c.id), tr = L.trail || {style: 'plain', col: '#fff'}, cv = st.el.querySelector('.nh-fx'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = st.el.clientWidth, H = st.el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); cancelAnimationFrame(st.raf);
  const t0 = performance.now(), D = 1300, P = u => ({x: W * (0.12 + 0.78 * u), y: H * (0.78 - 0.62 * Math.sin(Math.PI * u * 0.92))});
  const step = now => { if(!st) return; const u = Math.min(1.25, (now - t0) / D); g.clearRect(0, 0, W, H);
    const head = Math.min(1, u); g.lineCap = 'round'; g.beginPath(); for(let i = 0; i <= 40; i++){ const q = P(head * i / 40); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }
    g.globalAlpha = Math.max(0, 1 - Math.max(0, u - 1) * 4); g.lineWidth = 7; g.strokeStyle = tr.col; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
    for(let i = 1; i <= 9; i++){ const v = i / 10; if(v > head) break; const q = P(v); g.save(); g.translate(q.x, q.y + (tr.style === 'feather' || tr.style === 'straw' ? (u - v) * 40 : 0)); C.draw(g, tr.style, tr.col, Math.min(W, H) * 0.07, (u - v) * 2); g.restore(); }
    const b = P(head); g.beginPath(); g.arc(b.x, b.y, 7, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1A2030'; g.stroke(); g.globalAlpha = 1;
    if(u < 1.25) st.raf = requestAnimationFrame(step); else g.clearRect(0, 0, W, H); };
  st.raf = requestAnimationFrame(step); }
/* 🎁 unwrap: a burst of the club's own trail shapes */
function confetti(c, h){ const C = CK(), L = c.kind ? c : C.look('driver', c.id), tr = L.trail || {style: 'sparkle', col: '#FFD23F'}, cv = st.el.querySelector('.nh-fx'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = st.el.clientWidth, H = st.el.clientHeight, r = h.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bits = Array.from({length: 16}, (_, i) => ({a: i / 16 * 6.28 + Math.random() * 0.4, v: 120 + Math.random() * 160, s: 14 + Math.random() * 12})), t0 = performance.now(); cancelAnimationFrame(st.raf);
  const step = now => { if(!st) return; const t = (now - t0) / 1000; g.clearRect(0, 0, W, H); if(t > 1.1){ return; }
    bits.forEach(b => { g.save(); g.globalAlpha = Math.max(0, 1 - t / 1.1); g.translate(x0 + Math.cos(b.a) * b.v * t, y0 + Math.sin(b.a) * b.v * t + 160 * t * t); C.draw(g, tr.style, tr.col, b.s, t * 2); g.restore(); });
    st.raf = requestAnimationFrame(step); }; st.raf = requestAnimationFrame(step); }
const api = {open, close, isOpen: () => !!st, get state(){ return st && {bag: Object.assign({}, st.bag), page: st.page, seen: Object.assign({}, st.seen)}; }, swoosh: id => st && swoosh(CK().byId(id)), version: 'nog-r3-l'};
window.NogHouse = api;
})();
