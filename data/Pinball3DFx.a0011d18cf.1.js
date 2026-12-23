
(function(){
'use strict';
if(window.Pinball3DFx) return;
/* 🎨 each machine's story look for its numbers + which ActionFX element a zone's hits use */
const THEMES = {
  valley: {fill: '#FFE08A', ink: '#5A3A10', small: '#FFF3C4', badge: ['#C77A12', '#FFE08A'], ring: '#FFD35C', path: 'leaf', el: 'nature', bigFx: ['cast.rain', 'light'],
    zones: [[/volcano|cave|lava|gem|roost|geyser|feather|ledge|steam|ember|fire/, 'fire'], [/river|stone|turtle|tar/, 'water'], [/moon|sky|geode|crown|egg/, 'light']]},
  rust: {fill: '#E8FFFF', ink: '#C2187A', small: '#BFFBFF', badge: ['#0B2E36', '#36F0FF'], ring: '#36F0FF', path: 'cable', el: 'zap', bigFx: ['cast.bolt', 'zap'],
    zones: [[/puddle|compost|tube|rain/, 'water'], [/dome|sun|solar|plant|seed/, 'nature'], [/crane|turbine|gear/, 'fire']]}};
/* 💥 which contact effect each event kind gets (ActionFX keys; words are off — the numbers + Grandma Pell's lines do the talking) */
const STYLE = {bump: 'punch.straight', sling: 'punch.jab', kick: 'punch.jab', count: 'punch.jab', done: 'punch.charged', hit: 'defend.parry', target: 'kick.stomp',
  sink: 'cast.orb', lift: 'cast.slam', spin: 'cast.spin', bonus: 'punch.charged', big: 'cast.rain'};
const SMALL = 300, BIG = 1000, MERGE = 0.35, MAX = 12;
const tier = pts => pts >= BIG ? 'big' : pts >= SMALL ? 'mid' : 'small';
const elementOf = (th, id) => { id = String(id || ''); for(const [re, el] of th.zones) if(re.test(id)) return el; return th.el; };
const fmt = n => '+' + Math.round(n).toLocaleString('en-US');
/* the path a number flies: from the hit (x0, y0) to the score chip (x1, y1); u = 0…1 → [x, y]. Leaf: rises, sways out and back like a falling leaf going UP. Cable: up, along, up (round corners). */
function pathAt(kind, a, b, u, seed){
  const s = seed % 2 ? 1 : -1;
  if(kind === 'cable'){ const ry = Math.min(a[1], b[1] + 60) - 24, L1 = Math.abs(a[1] - ry), L2 = Math.abs(b[0] - a[0]), L3 = Math.abs(ry - b[1]), L = L1 + L2 + L3 || 1, d = u * L;
    if(d < L1) return [a[0], a[1] - d * Math.sign(a[1] - ry || 1)];
    if(d < L1 + L2) return [a[0] + (d - L1) * Math.sign(b[0] - a[0] || 1), ry];
    return [b[0], ry - (d - L1 - L2) * Math.sign(ry - b[1] || 1)]; }
  const c1 = [a[0] + s * 46, a[1] - 70], c2 = [b[0] - s * 60 + (a[0] - b[0]) * 0.2, b[1] + 90], v = 1 - u;   /* cubic Bézier + a gentle sway on top */
  const x = v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0], y = v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1];
  return [x + Math.sin(u * Math.PI * 2) * 12 * s * (1 - u), y]; }
/* close hits on the same thing within MERGE s add into one number (+150 → +300 → +450) instead of filling the table */
function addPop(list, o, now){
  const same = list.find(q => q.id === o.id && q.id != null && now - q.t0 < MERGE + (q.n - 1) * 0.15 && q.ph === 'pop' && !q.bonus);
  if(same){ same.pts += o.pts; same.n++; same.kick = 1; same.tier = tier(same.pts); return same; }
  const q = Object.assign({t0: now, n: 1, kick: 0, ph: 'pop', tier: tier(o.pts), seed: (list.seq = (list.seq || 0) + 1)}, o); list.push(q);
  while(list.length > MAX){ const old = list.shift(); if(list.onDrop) list.onDrop(old); }
  return q; }
const ease = q => 1 - Math.pow(1 - Math.max(0, Math.min(1, q)), 3);
function mount(stage, o){
  o = o || {}; const cv = document.createElement('canvas'); cv.className = 'pb-fx'; cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, {position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 6}); document.body.appendChild(cv);   /* the whole screen: numbers fly out of the table up into the score chip */
  const g = cv.getContext('2d'), AF = window.ActionFX; if(AF) AF.opts.words = false;
  let th = THEMES[o.theme] || THEMES.valley, W = 0, H = 0, dpr = 1, now = 0, owed = 0, rings = [], busy = false; const pops = [], owes = {}, sideOf = q => q.side || (/^[AB]:/.test(q.id || '') ? q.id[0] : ''), owe = (q, n) => { owed += n; const k = sideOf(q); if(k) owes[k] = (owes[k] || 0) + n; };
  const turn = (p, a) => a ? [p[0] * Math.cos(a) + p[1] * Math.sin(a), -p[0] * Math.sin(a) + p[1] * Math.cos(a)] : p;   /* page px → the reader's own way up */
  pops.onDrop = q => { owe(q, -q.pts); if(o.onLand) o.onLand(q.pts); };   /* a number pushed out early still counts at once */
  const size = () => { const r = {width: window.innerWidth, height: window.innerHeight}, d = Math.min(2, window.devicePixelRatio || 1); if(r.width !== W || r.height !== H || d !== dpr){ W = r.width; H = r.height; dpr = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); } };
  const land = q => { if(q.landed) return; q.landed = true; owe(q, -q.pts); if(o.onLand) o.onLand(q.pts, q); const T = o.target && o.target(q); if(T) rings.push({x: T[0], y: T[1], t0: now, big: q.tier === 'big'}); };
  let raf = 0, last = 0; const loop = t => { raf = 0; const dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t; api.frame(dt); if(busy || pops.length || rings.length) raf = requestAnimationFrame(loop); else g.clearRect(0, 0, cv.width, cv.height); };
  const wake = () => { if(raf || o.manual) return; last = performance.now(); raf = requestAnimationFrame(loop); };   /* runs only while something is on screen (o.manual: the caller steps frame(dt) itself, look shots + tests) */
  const fx = (key, p, el, k) => { if(!AF || !p) return; AF.at(key, {x: p[0], y: p[1], k: k, element: el, sound: false, shake: false, t: now});   /* ActionFX runs on this layer's own clock (look shots + tests can step it) */ busy = true; };
  const api = {
    theme(id){ th = THEMES[id] || THEMES.valley; },
    hit(e, pts){ if(!e) return; const s = e.p && o.screen ? o.screen(e.p, sideOf(e)) : null; if(!s){ if(pts > 0 && o.onLand) o.onLand(pts); return; }
      const k = Math.max(0.5, Math.min(1.2, s[2] * 6 / 30)), key = pts >= BIG && e.t !== 'sink' ? STYLE.done : STYLE[e.t] || STYLE.kick;
      if(e.t !== 'flip' && (pts || e.t === 'bump' || e.t === 'sling' || e.t === 'hit' || e.t === 'target')) fx(key, s, elementOf(th, e.id), k);
      if(pts > 0){ owe(e, pts); const L = turn(s, s[3]); addPop(pops, {id: e.id, pts, x: L[0], y: L[1] - 10 * k, k, ang: s[3] || 0}, now); busy = true; } wake(); },
    bonus(pts, p, side){ if(!(pts > 0)) return; const s = (p && o.screen && o.screen(p, side)) || [W / 2, H * 0.45, 3], L = turn(s, s[3]); owe({side}, pts); const q = addPop(pops, {id: null, side, pts, x: L[0], y: L[1], k: 1, bonus: true, ang: s[3] || 0}, now); q.tier = 'big';
      fx(pts >= 5000 ? th.bigFx[0] : STYLE.bonus, s, pts >= 5000 ? th.bigFx[1] : th.el === 'zap' ? 'zap' : 'light', 0.9); busy = true; wake(); },
    /* the chip shows score − what is still flying (never below 0, never more than 1.6 s behind) */
    shown(score, side){ return Math.max(0, score - Math.max(0, side ? owes[side] || 0 : owed)); },
    flying: () => pops.length, owed: () => owed, manual(on){ o.manual = !!on; if(on && raf){ cancelAnimationFrame(raf); raf = 0; } },
    clear(side){ if(side){ for(let i = pops.length - 1; i >= 0; i--) if(sideOf(pops[i]) === side){ const q = pops.splice(i, 1)[0]; if(!q.landed){ owe(q, -q.pts); if(o.onLand) o.onLand(q.pts, q); } } return; }   /* c3-pb10: one seat's numbers only (its card opens, the other player goes on) */
      pops.splice(0).forEach(q => { if(!q.landed){ owe(q, -q.pts); if(o.onLand) o.onLand(q.pts, q); } }); owed = 0; owes.A = owes.B = 0; rings = []; g.clearRect(0, 0, cv.width, cv.height); if(AF) AF.clear(); },
    frame(dt){ now += dt; if(!busy && !pops.length && !rings.length){ if(cv.width) g.clearRect(0, 0, cv.width, cv.height); return; } size(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if(AF){ AF.draw(g, now); busy = AF.live() > 0; }
      for(let i = pops.length - 1; i >= 0; i--){ const q = pops[i], T0 = o.target && o.target(q), T = T0 && turn(T0, q.ang), age = now - q.t0, hold = q.tier === 'small' ? 0.7 : q.tier === 'mid' ? 0.28 : 0.4, fly = q.tier === 'big' ? 1.0 : 0.75;
        q.kick = Math.max(0, q.kick - dt * 5); let x = q.x, y = q.y, a = 1, sc = 1;
        if(q.tier === 'small' || !T){ const u = age / 0.7; y -= 26 * ease(u); a = 1 - Math.max(0, (u - 0.55) / 0.45); sc = 0.6 + 0.4 * ease(age / 0.12); if(u >= 1){ land(q); pops.splice(i, 1); continue; } }
        else if(age < hold){ sc = 0.5 + 0.5 * ease(age / 0.18) + (q.tier === 'big' ? 0.12 * Math.sin(Math.min(1, age / hold) * Math.PI) : 0); y -= 8 * ease(age / hold); }
        else { const u = (age - hold) / fly; if(u >= 1){ land(q); pops.splice(i, 1); continue; } const P = pathAt(th.path, [q.x, q.y - 8], T, ease(u), q.seed); x = P[0]; y = P[1]; sc = 1 - 0.45 * ease(u); a = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1;
          if(th.path === 'cable'){ g.save(); if(q.ang) g.rotate(q.ang); g.globalAlpha = 0.35 * a; g.strokeStyle = th.ring; g.lineWidth = 2; g.beginPath(); for(let k = 0; k <= 12; k++){ const Q = pathAt('cable', [q.x, q.y - 8], T, ease(u) * k / 12, q.seed); k ? g.lineTo(Q[0], Q[1]) : g.moveTo(Q[0], Q[1]); } g.stroke(); g.restore(); } }
        if(th.path === 'cable' && age < 0.25) a *= (Math.sin(age * 90) > -0.3 ? 1 : 0.25);   /* the neon sign flickers on */
        draw(q, x, y, sc * (1 + 0.25 * q.kick), a); }
      for(let i = rings.length - 1; i >= 0; i--){ const r = rings[i], u = (now - r.t0) / 0.4; if(u >= 1){ rings.splice(i, 1); continue; }
        g.save(); g.globalAlpha = 1 - u; g.strokeStyle = th.ring; g.lineWidth = r.big ? 3 : 2; g.beginPath(); g.arc(r.x, r.y, (r.big ? 10 : 6) + u * (r.big ? 26 : 14), 0, Math.PI * 2); g.stroke(); g.restore(); } }};
  function draw(q, x, y, sc, a){ const big = q.tier === 'big', fs = (q.tier === 'small' ? 12 : big ? 15 : 13) * Math.max(0.9, Math.min(1.2, q.k + 0.3)), txt = fmt(q.pts);
    g.save(); g.globalAlpha = Math.max(0, a); if(q.ang) g.rotate(q.ang); g.translate(x, y); g.scale(sc, sc); g.font = '900 ' + fs + 'px SPThai,Fredoka,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if(big){ const w = g.measureText(txt).width + 16, h = fs * 1.4; g.fillStyle = th.badge[0]; g.strokeStyle = th.badge[1]; g.lineWidth = 2; g.beginPath();
      if(th.path === 'leaf'){ /* a cracked egg-shell badge: round bottom, zig-zag top */ g.moveTo(-w / 2, -h * 0.1); for(let k = 0; k <= 8; k++) g.lineTo(-w / 2 + w * k / 8, -h / 2 + (k % 2 ? 0 : h * 0.22)); g.lineTo(w / 2, -h * 0.1); g.arc(0, -h * 0.1, w / 2, 0, Math.PI, false); g.closePath(); }
      else { const r = h / 2; g.moveTo(-w / 2 + r, -h / 2); g.arcTo(w / 2, -h / 2, w / 2, h / 2, r); g.arcTo(w / 2, h / 2, -w / 2, h / 2, r); g.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); g.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); g.closePath(); g.shadowColor = th.badge[1]; g.shadowBlur = 10; }
      g.fill(); g.shadowBlur = 0; g.stroke(); }
    g.lineWidth = fs * 0.22; g.strokeStyle = th.ink; g.strokeText(txt, 0, 1); g.fillStyle = big ? '#FFFFFF' : q.tier === 'small' ? th.small : th.fill; if(th.path === 'cable'){ g.shadowColor = th.badge[1]; g.shadowBlur = 8; } g.fillText(txt, 0, 1); g.restore(); }
  size(); return api; }
window.Pinball3DFx = {VERSION: 'c3-pb8b', THEMES, STYLE, tier, elementOf, pathAt, addPop, mount, SMALL, BIG, MERGE, MAX};
})();
