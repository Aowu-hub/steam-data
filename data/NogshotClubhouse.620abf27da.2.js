
/* 🏠 NogHouse — open({player, av, owned:{id:true}, seen:{id:true}, progress:{feat: n, loopTop, holes, aces…}, badges:[{stat, icon, name, tier, medal}], bag:{driver…}, onSave(bag, seen), onClose(), onMirror()}) · close()
   Needs NogClubs (NogshotClubs.html) + drawAvatar (UiKit) for the mirror. Bag rule (⭐ pick 1): one club per kind; tapping a slot puts the starter back.
   🧪 look tests: NogHouse.state {bag, page, seen, mood, said} · NogHouse.swoosh(id) · NogHouse.react(mood) */
(function(){
'use strict';
const CK = () => window.NogClubs, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const LV = ['🌱', '🐣', '🔦', '⚡'], LVN = ['Basic', 'Junior', 'Intermediate', 'Hard'], SET_LVL = {bronze: 1, silver: 2, gold: 3};
const UNIT = {powerShots: ['💥', 'Power Shot', 'Power Shots'], eagles: ['🦅', 'eagle', 'eagles'], backspinGreens: ['🌀', 'backspin landing', 'backspin landings'], loops: ['🚩', 'Meadow Loop', 'Meadow Loops'],
  discAces: ['🥧', 'pie tin ace', 'pie tin aces'], discNine: ['🥏', 'Orchard Nine', 'Orchard Nines'], discPlays: ['🥏', 'Orchard round', 'Orchard rounds'], rangeHearts: ['🥚', 'golden egg', 'golden eggs'],
  swipeBeaten: ['🦝', 'win over Swipe', 'wins over Swipe'], dailyStreak: ['🌟', 'day in a row', 'days in a row'], kickWins: ['🎀', 'Sports Day win', 'Sports Day wins'],
  pondHops: ['🦆', 'shot over water', 'shots over water'], braveWays: ['🔥', 'brave way', 'brave ways'], goldApples: ['🍎', 'golden apple', 'golden apples'], cowBonks: ['🐄', 'cow bonk', 'cow bonks']};   /* 🎒 nog-cb-l disc + ball feats */
/* 🪵 Grandpa Knot: a big knotty tee peg with round glasses, stuck in his old stump. data-m = the moods a part shows (smile · joy · wow · think · sad · wink) */
const M = (m, svg) => '<g data-m="' + m + '">' + svg + '</g>';
const KNOT_SVG = '<svg viewBox="0 0 96 134" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
  /* 🏮 his lantern on a hook (warm light = cosy) */
  '<path d="M10 0 L10 10" stroke="#2A1A0E" stroke-width="2"/><circle class="kglow" cx="10" cy="22" r="15" fill="#FFD27A" opacity=".8" style="filter:blur(4px)"/>' +
  '<path d="M4 12 L16 12 L18 30 L2 30 Z" fill="#FFE7A3" stroke="#2A1A0E" stroke-width="2" stroke-linejoin="round"/><path d="M3 12 Q10 6 17 12 M2 30 L18 30" stroke="#2A1A0E" stroke-width="2.4" fill="none"/><path d="M10 16 Q7 21 10 26 Q13 21 10 16 Z" fill="#FF9F1C"/>' +
  /* 🪵 the stump he stands in + shavings */
  '<path d="M20 116 Q48 108 82 116 L84 132 L18 132 Z" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="51" cy="116" rx="31" ry="6" fill="#C9935A" stroke="#2A1A0E" stroke-width="2.4"/>' +
  '<path d="M38 116 Q51 112 64 116 M44 117 Q51 115 58 117" stroke="#8E5A2A" stroke-width="1.4" fill="none"/>' +
  '<path d="M8 130 q4 -5 8 0 M86 128 q4 -6 8 -1 M80 133 q3 -4 6 0" stroke="#E8C38E" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
  '<g class="kbob"><g transform="translate(16 6)">' +
  '<path d="M30 60 L40 60 L37 112 L33 112 Z" fill="#B57A42" stroke="#2A1A0E" stroke-width="2.6" stroke-linejoin="round"/>' +   /* the peg's point (into the stump) */
  '<path d="M4 16 Q35 28 66 16 L48 58 Q45 66 35 66 Q25 66 22 58 Z" fill="#C88A4E" stroke="#2A1A0E" stroke-width="3" stroke-linejoin="round"/>' +   /* the cup = his head */
  '<ellipse cx="35" cy="16" rx="31" ry="7" fill="#DDA568" stroke="#2A1A0E" stroke-width="3"/><ellipse cx="35" cy="16" rx="22" ry="3.6" fill="none" stroke="#B57A42" stroke-width="1.4"/>' +
  '<ellipse cx="17" cy="44" rx="4" ry="2.6" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="1.4"/><ellipse cx="53" cy="50" rx="3" ry="2" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="1.2"/>' +   /* knots */
  /* brows: normal · raised · sad · one up (think) */
  M('smile joy wink', '<path d="M18 27 Q24 23 30 27 M40 27 Q46 23 52 27" stroke="#FFFFFF" stroke-width="3.6" fill="none" stroke-linecap="round"/>') +
  M('wow', '<path d="M18 23 Q24 18 30 23 M40 23 Q46 18 52 23" stroke="#FFFFFF" stroke-width="3.6" fill="none" stroke-linecap="round"/>') +
  M('sad', '<path d="M18 24 Q24 25 30 29 M40 29 Q46 25 52 24" stroke="#FFFFFF" stroke-width="3.6" fill="none" stroke-linecap="round"/>') +
  M('think', '<path d="M18 28 Q24 26 30 28 M40 24 Q46 18 52 23" stroke="#FFFFFF" stroke-width="3.6" fill="none" stroke-linecap="round"/>') +
  '<circle cx="25" cy="34" r="6.5" fill="#E8F6FF" stroke="#2A1A0E" stroke-width="2.4"/><circle cx="45" cy="34" r="6.5" fill="#E8F6FF" stroke="#2A1A0E" stroke-width="2.4"/><path d="M31.5 34 L38.5 34" stroke="#2A1A0E" stroke-width="2.2"/>' +   /* round glasses */
  M('smile sad', '<circle cx="26" cy="35" r="2.4" fill="#2A1A0E"/><circle cx="44" cy="35" r="2.4" fill="#2A1A0E"/>') +
  M('think', '<circle cx="27" cy="33" r="2.4" fill="#2A1A0E"/><circle cx="47" cy="32" r="2.4" fill="#2A1A0E"/>') +
  M('wow', '<circle cx="25" cy="34" r="3.4" fill="#2A1A0E"/><circle cx="45" cy="34" r="3.4" fill="#2A1A0E"/><circle cx="26.4" cy="32.6" r="1.1" fill="#fff"/><circle cx="46.4" cy="32.6" r="1.1" fill="#fff"/>') +
  M('joy', '<path d="M21.5 36 Q25 31 28.5 36 M41.5 36 Q45 31 48.5 36" stroke="#2A1A0E" stroke-width="2.4" fill="none" stroke-linecap="round"/>') +
  M('wink', '<circle cx="26" cy="35" r="2.4" fill="#2A1A0E"/><path d="M41.5 35 Q45 37.5 48.5 35" stroke="#2A1A0E" stroke-width="2.4" fill="none" stroke-linecap="round"/>') +
  M('joy wow smile wink think', '<ellipse cx="18" cy="42" rx="3.6" ry="2" fill="#F29B7A" opacity=".55"/><ellipse cx="52" cy="42" rx="3.6" ry="2" fill="#F29B7A" opacity=".55"/>') +
  /* mouth (under the moustache): smile · open (wow / talking) · frown · hmm */
  M('smile joy wink', '<path class="kmo" d="M29 50 Q35 57 41 50 Q35 53 29 50 Z" fill="#7A2E1A" stroke="#2A1A0E" stroke-width="2" stroke-linejoin="round"/>') +
  M('wow', '<ellipse class="kmo" cx="35" cy="53" rx="4" ry="4.6" fill="#7A2E1A" stroke="#2A1A0E" stroke-width="2"/>') +
  M('sad', '<path class="kmo" d="M30 55 Q35 50 40 55" stroke="#2A1A0E" stroke-width="2.4" fill="none" stroke-linecap="round"/>') +
  M('think', '<path class="kmo" d="M31 53 Q36 51 40 54" stroke="#2A1A0E" stroke-width="2.4" fill="none" stroke-linecap="round"/>') +
  '<path d="M22 46 Q28 41 35 45 Q42 41 48 46 Q43 51 35 48 Q27 51 22 46 Z" fill="#FFFFFF" stroke="#2A1A0E" stroke-width="2"/>' +   /* moustache */
  /* arms: the left one waves (think = scratches his chin), the right one holds his carving mallet */
  M('smile joy wow wink sad', '<path d="M16 42 Q6 46 3 56" stroke="#2A1A0E" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M16 42 Q6 46 3 56" stroke="#C88A4E" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="3" cy="57" r="3.6" fill="#C88A4E" stroke="#2A1A0E" stroke-width="1.6"/>') +
  M('think', '<path d="M16 42 Q14 54 26 56" stroke="#2A1A0E" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M16 42 Q14 54 26 56" stroke="#C88A4E" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="27" cy="56" r="3.6" fill="#C88A4E" stroke="#2A1A0E" stroke-width="1.6"/>') +
  '<path d="M54 42 Q64 42 66 32" stroke="#2A1A0E" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M54 42 Q64 42 66 32" stroke="#C88A4E" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  '<g transform="translate(66 31)"><g class="kmal"><g transform="rotate(-25)"><rect x="-2" y="-15" width="4" height="17" rx="1.5" fill="#8E5A2A" stroke="#2A1A0E" stroke-width="1.4"/><rect x="-7" y="-21" width="14" height="7" rx="1.8" fill="#B8C0CF" stroke="#2A1A0E" stroke-width="1.4"/></g></g>' +
  '<circle cx="0" cy="1" r="3.6" fill="#C88A4E" stroke="#2A1A0E" stroke-width="1.6"/></g>' +
  '</g></g></svg>';
/* 🪓 the cracked first club on the wall (tap = his story) */
const CRACK_SVG = '<svg viewBox="0 0 120 30" aria-hidden="true"><path d="M2 4 L10 12 M118 4 L110 12" stroke="#2A1A0E" stroke-width="2"/><path d="M6 15 L70 12" stroke="#7A4A2A" stroke-width="5" stroke-linecap="round"/><path d="M70 12 L74 18 L78 9 L84 15 L112 13" stroke="#7A4A2A" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M104 6 Q118 8 116 18 Q112 24 102 20 Z" fill="#7A4A2A" stroke="#2A1A0E" stroke-width="2"/><path d="M71 6 L76 13 L72 20" stroke="#2A1A0E" stroke-width="1.6" fill="none"/></svg>';

/* ✏️ one club on a canvas — nog-r3-l2: drawn by NogClubs.drawClub (the club design rules), fitted to the canvas */
function fitCanvas(cv){ const dpr = Math.min(2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = Math.max(20, r.width), H = Math.max(30, r.height);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); return {g, W, H}; }
function drawClub(cv, kind, L, opt){ opt = opt || {}; const {g, W, H} = fitCanvas(cv);
  if(opt.bag){ const s = Math.min(W / 0.72, H / 0.62); g.save(); g.translate(W / 2, H / 2); g.rotate(Math.PI); g.translate(-W / 2, -H / 2);   /* 🎒 in the bag the heads stick out the top, like a real golf bag */
    CK().drawClub(g, kind, L, W - (W * 0.05 + s * 0.44), H * 0.98 - s * 0.98, s, {extra: 0, len: false}); g.restore(); return; }
  const s = Math.min(H * 0.94 / (0.95 + CK().SHAFT), W / 0.7), ex = Math.max(s * CK().SHAFT, H * 0.95 - s * 0.95), top = H * 0.015, x = W * 0.05 + s * 0.44;   /* 📏 real-long: clubs hang from the peg, shorter clubs end higher */ g.save();
  CK().drawClub(g, kind, L, x, top, s, {chalk: !!opt.chalk, glow: !!opt.glow, extra: ex}); g.restore(); }
/* 🐾 the empty hook: raccoon paw prints in the dust (story: someone "borrowed" a putter — 🦝 Swipe, later) */
function drawPaws(cv){ const {g, W, H} = fitCanvas(cv), s = Math.min(W, H) * 0.16;
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([4, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.5, 4); g.lineTo(W * 0.5, H * 0.35); g.stroke(); g.setLineDash([]);
  [[0.36, 0.5, -0.3], [0.6, 0.64, 0.25], [0.4, 0.8, -0.2], [0.64, 0.94, 0.3]].forEach(([x, y, a]) => { if(y * H + s > H) return; g.save(); g.translate(W * x, H * y); g.rotate(a); g.fillStyle = 'rgba(42,26,14,.75)';
    g.beginPath(); g.ellipse(0, 0, s * 0.42, s * 0.36, 0, 0, 7); g.fill(); [-0.42, -0.14, 0.14, 0.42].forEach((dx, i) => { g.beginPath(); g.ellipse(dx * s, -s * (i === 0 || i === 3 ? 0.48 : 0.62), s * 0.12, s * 0.16, 0, 0, 7); g.fill(); }); g.restore(); });
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 ' + Math.round(s * 1.2) + 'px Fredoka,sans-serif'; g.textAlign = 'center'; g.fillText('?', W * 0.5, H * 0.42); }

let st = null;
function open(o){ if(!CK()){ console.error('NogHouse: NogClubs missing'); return; } close(true);
  const C = CK(), el = document.createElement('div'); el.className = 'nh'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', "Grandpa Knot's Club House");
  st = {o, el, bag: C.bagAll(o.bag), bagK: '', sortK: '', page: 0, pick: null, seen: Object.assign({}, o.seen || {}), raf: 0, mraf: 0, mood: 'smile', said: '', cheer: 0, tk: 0};
  el.innerHTML = '<div class="nh-top"><div class="nh-title">🏠 Grandpa Knot’s Club House</div><button class="nh-x" data-sound="pop" aria-label="Close">✕</button></div>' +
    '<div class="nh-body"><div class="nh-left"><div class="nh-rack"><button class="nh-pg" data-pg="-1" aria-label="Back">‹</button><div class="nh-hooks"></div><button class="nh-pg" data-pg="1" aria-label="More">›</button></div>' +
    '<div class="nh-bag"><div class="nh-tabs"><div class="lbl"><span class="em">🎒</span><span class="t">&nbsp;My bag</span></div></div><div class="nh-slots"></div></div></div>' +
    '<div class="nh-mid"><div class="nh-knot" role="button" title="Grandpa Knot">' + KNOT_SVG + '</div><div class="nh-say" aria-live="polite"></div>' +
    '<div class="nh-mirror" role="button" title="Mirror"><canvas></canvas><span class="nm">🪞 ' + esc(o.player || 'You') + '</span></div>' +
    '<div class="nh-shelfbox"><div class="nh-crack" role="button" title="The cracked club">' + CRACK_SVG + '</div><div class="nh-shelf"></div></div></div></div>' +
    '<canvas class="nh-fx"></canvas>';
  document.body.appendChild(el);
  el.querySelector('.nh-x').onclick = () => close();
  el.querySelectorAll('.nh-pg').forEach(b => b.onclick = () => { st.page += +b.dataset.pg; rack(); });
  el.querySelector('.nh-knot').onclick = () => { react('joy', true); say(hint()); };
  el.querySelector('.nh-crack').onclick = () => { react('sad'); say('My very first club. I swung too hard once and it cracked. <b>Big power needs a steady hand.</b>'); };
  el.querySelector('.nh-mirror').onclick = () => { st.cheer = performance.now(); react('wink'); say(mirrorLine()); };
  barnStart();
  setMood('smile'); shelf(); rack(); bagRow(); mirrorLoop();
  say(o.hello || (anyGift() ? 'Ho ho! Welcome back, ' + esc(o.player || 'golfer') + '! I carved you something. <b>Tap the 🎁 parcel!</b>' : 'Welcome to my barn, ' + esc(o.player || 'golfer') + '! Every club here was made for a special moment. Tap one!'));
  if(anyGift()) react('wow', true);
  window.addEventListener('resize', onResize); return api; }
function onResize(){ if(!st) return; rack(); bagRow(); }
/* 🏠 nog-cb3: the 3D barn (3 rooms: ⛳ clubs · 🥏 discs · ⚽ balls). Off with ?barn=0 / o.barn === false, or when 3D can't start (then the 2D rack stays, as before) */
function barnOn(){ try { if(new URLSearchParams(location.search).get('barn') === '0') return false; } catch(e){} return st.o.barn !== false && !!(window.NogBarn && window.ThreeKit && window.ThreeCozy); }
function barnStart(){ if(!barnOn()) return; const left = st.el.querySelector('.nh-left'), me = st; st.el.classList.add('nh3d');
  st.b3 = NogBarn.open(left, {av: st.o.av, name: st.o.player,
    onReady: B3 => { if(st !== me) return; st.b3 = B3; left.insertBefore(left.querySelector('.nb'), left.querySelector('.nh-bag')); barnSync(); bagRow(); },
    onPick: (id, kind) => { if(st !== me) return; if(kind === 'wear'){ tryOn(id); return; } const c = byId(id); if(!c) return; tapClub(c, st.el.querySelector('.nb-tag.gift:not(.hide)') || st.el.querySelector('.nb'), kind); },
    onBin: k => { if(st !== me) return; openKind(k); },   /* 🗂️ nog-cb4: a golf bag / tray lane / cart bin (or the thing on its wall peg) = open that kind */
    onBack: () => { if(st !== me) return; pickBag(st.sortK ? st.bagK : ''); },
    onRoom: k => { if(st !== me) return; pickBag(k); },
    onFail: e => { if(st !== me) return; console.warn('[club house] 3D barn off:', e && e.message || e); st.el.classList.remove('nh3d'); st.b3 = null; const nb = st.el.querySelector('.nb'); if(nb) nb.remove(); rack(); }});
  const nb = left.querySelector('.nb'); if(nb) left.insertBefore(nb, left.querySelector('.nh-bag')); }
/* every item goes to the barn (each room hangs its own); the bag you open = the room you look at */
function barnSync(){ if(!st || !st.b3) return; 
  st.b3.show(ofKind, {bag: st.bag, seen: st.seen, owned: st.o.owned || {}, worn: st.o.worn || {}, prog: c => { const p = prog(c); return p && !p.txt && p.lvl != null ? Object.assign({}, p, {txt: '🚩 Loop on ' + LV[p.lvl]}) : p; }}); st.b3.room(st.bagK, st.sortK); }
function close(quiet){ if(!st) return; const o = st.o; if(st.b3) try { st.b3.close(); } catch(e){} cancelAnimationFrame(st.raf); cancelAnimationFrame(st.mraf); clearTimeout(st.tk); clearTimeout(st.mt); window.removeEventListener('resize', onResize); st.el.remove(); st = null; if(!quiet && o.onClose) o.onClose(); }
function save(){ if(st && st.o.onSave) st.o.onSave(Object.assign({}, st.bag), Object.assign({}, st.seen)); }
const owns = id => !!(st && st.o.owned && st.o.owned[id]);
const P = k => Number((st.o.progress || {})[k]) || 0;
const anyGift = () => Object.keys(st.o.owned || {}).some(id => st.o.owned[id] && !st.seen[id]);
/* 🪵 Knot's face + body: setMood shows the parts of that mood · react = mood + (hop) for a moment, then back to his smile */
function setMood(m){ if(!st) return; st.mood = m; st.el.querySelectorAll('.nh-knot [data-m]').forEach(e => { e.style.display = e.dataset.m.split(' ').includes(m) ? '' : 'none'; }); }
function react(m, hop, ms){ if(!st) return; const k = st.el.querySelector('.nh-knot'); setMood(m); clearTimeout(st.mt);
  if(hop){ k.classList.remove('hop'); void k.offsetWidth; k.classList.add('hop'); }
  st.mt = setTimeout(() => { if(!st) return; k.classList.remove('hop'); if(m !== 'smile') setMood('smile'); }, ms || 2600); }
/* 💬 he talks: the words come in one by one (the full text is there at once, so it reads the same for tests + screen readers) and his mouth moves until the last word */
function say(html, club){ if(!st || html == null) return; const b = st.el.querySelector('.nh-say');
  b.innerHTML = '<b>Grandpa Knot:</b> <span class="tx">' + html + '</span>' + (club ? '<span class="nh-perk">👍 ' + esc(club.perk || 'looks only — every club swings the same') + '</span>' + (club.trade ? '<span class="nh-trade">✋ ' + esc(club.trade) + '</span>' : '') + '<button class="nh-try" data-sound="pop">▶ Test swing</button>' : '');
  let i = 0; const walk = n => { [...n.childNodes].forEach(c => { if(c.nodeType === 3){ const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if(!w) return; if(/^\s+$/.test(w)){ f.appendChild(document.createTextNode(w)); return; }
    const s = document.createElement('span'); s.className = 'w'; s.style.animationDelay = Math.min(1800, i++ * 40) + 'ms'; s.textContent = w; f.appendChild(s); }); c.replaceWith(f); } else if(c.nodeType === 1 && c.tagName !== 'BUTTON') walk(c); }); };
  walk(b.querySelector('.tx')); st.said = b.textContent;
  const k = st.el.querySelector('.nh-knot'); k.classList.add('talk'); clearTimeout(st.tk); st.tk = setTimeout(() => { if(st) k.classList.remove('talk'); }, Math.min(1800, i * 40) + 280);
  const t = b.querySelector('.nh-try'); if(t) t.onclick = () => swoosh(club); }
function hint(){ const got = Object.keys(st.o.owned || {}).filter(owns).length, near = items().filter(c => c.feat && !owns(c.id)).map(c => ({c, f: c.feat === 'longPutt' ? P('longPutt') / c.need : P(c.feat) / c.need})).sort((a, b) => b.f - a.f)[0];
  if(near && near.f > 0) return 'You are close to the <b>' + esc(near.c.em + ' ' + near.c.name) + '</b>! ' + left(near.c) + '.';
  return got ? 'Every club on my rack tells a story. Which one is yours today?' : 'Show me a special moment on the course, and I’ll carve you a club for it!'; }
/* 📈 how far a 🔒 club is: the bar, the line under it, and Knot's words */
function prog(c){ if(c.paw) return null;
  if(c.feat === 'longPutt'){ const p = P('longPutt'); return {pct: Math.min(1, p / c.need), txt: 'best ' + p.toFixed(1) + ' / ' + c.need + ' m'}; }
  if(c.feat){ const p = Math.min(c.need, P(c.feat)), u = UNIT[c.feat] || ['', '', '']; return {pct: p / c.need, txt: p + ' / ' + c.need + ' ' + u[0]}; }
  const lvl = SET_LVL[c.id], top = (st.o.progress || {}).loopTop; return {lvl, top: top == null ? -1 : +top, pct: Math.max(0, ((top == null ? -1 : +top) + 1) / (lvl + 1))}; }
function left(c){ if(c.feat === 'longPutt') return 'Your best putt is ' + P('longPutt').toFixed(1) + ' m. Sink one from ' + c.need + ' m';
  if(c.feat){ const n = Math.max(0, c.need - P(c.feat)), u = UNIT[c.feat] || ['', 'more', 'more']; return n === c.need ? esc(c.how) : 'Only ' + n + ' more ' + u[0] + ' ' + (n === 1 ? u[1] : u[2]); }
  const lvl = SET_LVL[c.id], top = (st.o.progress || {}).loopTop; return 'Finish the 🚩 Meadow Loop on ' + LV[lvl] + ' ' + LVN[lvl] + ' with ⭐⭐' + (top >= 0 ? ' (your best so far: ' + LV[top] + ')' : ''); }
/* the rack: earned clubs first, then the sets, then the raccoon's empty hook · per page as many hooks as fit (≥ 3) */
const PAW = {id: 'paw', paw: true, name: 'Empty hook', em: '🐾'};
const bagKOf = c => c.paw || !c.kind ? 'club' : c.bag || CK().kindOf(c.kind);
const plainOf = k => { const C = CK(), b = C.kindOf(k), L = b === 'club' ? C.STARTER[k] : C.gearLook(k, ''); return Object.assign({}, L, {id: 'plain:' + k, kind: k, plain: true, bag: b === 'club' ? undefined : b}); };
/* 🗂️ nog-cb4: everything of ONE kind: the plain one, the earned ones, then (clubs) the 🥉🥈🥇 sets — a new item in NogClubs.LIST / GEAR shows up here by itself */
const ofKind = k => { const C = CK(), club = C.kindOf(k) === 'club'; return [plainOf(k)].concat(club ? C.LIST.filter(c => c.kind === k) : C.GEAR.filter(c => c.kind === k), club ? C.SETS : []).map(c => c.plain ? Object.assign(c, {name: 'Plain ' + c.name.toLowerCase()}) : c); };
const seenAt = id => { const v = st.seen[id]; return typeof v === 'number' ? v : v ? 1 : 0; };
/* 🗂️ nog-cb-l: what the rack shows (Aowu 2026-12-13 19:22)
   · no bag picked = every club / disc / ball: 🎁 new gifts first, then what you own newest first, then the 🔒 ones (closest first) · the 🐾 hook last
   · a bag picked = only that bag, in its kind order · a slot tapped = that kind jumps to the front (its plain one first, so you can put it back), the rest dims behind */
function items(){ const C = CK(), every = C.LIST.concat(C.SETS, C.GEAR);
  if(!st.bagK){ const pr = c => { const p = prog(c); return p ? (p.pct || 0) : 0; };
    return every.filter(c => owns(c.id) && !st.seen[c.id]).concat(every.filter(c => owns(c.id) && st.seen[c.id]).sort((a, b) => seenAt(b.id) - seenAt(a.id)), every.filter(c => !owns(c.id)).sort((a, b) => (a.soon ? 1 : 0) - (b.soon ? 1 : 0) || pr(b) - pr(a)), [PAW]); }
  const bag = C.BAGS.find(b => b.k === st.bagK), mine = every.filter(c => bagKOf(c) === st.bagK).sort((a, b) => (a.kind ? bag.kinds.indexOf(a.kind) : 99) - (b.kind ? bag.kinds.indexOf(b.kind) : 99));
  if(!st.sortK || st.sortK === 'wear') return mine.concat(st.bagK === 'club' ? [PAW] : []);
  const front = [plainOf(st.sortK)].concat(mine.filter(c => c.kind === st.sortK), st.bagK === 'club' ? C.SETS : []);
  return front.concat(mine.filter(c => !front.includes(c)).map(c => Object.assign({}, c, {dim: true}))); }
const byId = id => id === 'paw' ? PAW : /^plain:/.test(id) ? plainOf(id.slice(6)) : CK().byId(id);
/* 📱 a tall, narrow rack (phone) gets 2 rows, so each club is drawn bigger */
function grid(){ const r = st.el.querySelector('.nh-rack').getBoundingClientRect(), cols = Math.max(3, Math.min(9, Math.floor((r.width - 70) / 92))), rows = r.height > 300 && r.height / r.width > 0.7 ? 2 : 1; return {cols, rows}; }
function rack(){ barnSync(); const C = CK(), all = items(), q = grid(), n = q.cols * q.rows, pages = Math.ceil(all.length / n); st.page = Math.max(0, Math.min(pages - 1, st.page));
  const [pb, pf] = st.el.querySelectorAll('.nh-pg'); pb.disabled = st.page === 0; pf.disabled = st.page >= pages - 1; pb.style.visibility = pf.style.visibility = pages > 1 ? '' : 'hidden';
  const box = st.el.querySelector('.nh-hooks'); box.innerHTML = ''; box.style.gridAutoFlow = 'row'; box.style.gridTemplateColumns = 'repeat(' + q.cols + ',minmax(0,1fr))'; box.style.gridTemplateRows = 'repeat(' + q.rows + ',minmax(0,1fr))';
  all.slice(st.page * n, st.page * n + n).forEach(c => { const own = c.plain || owns(c.id), h = document.createElement('div'), inBag = c.paw ? false : c.plain ? !st.bag[c.kind] : c.kind ? st.bag[c.kind] === c.id : C.KINDS.every(k => st.bag[k] === c.id), p = own ? null : prog(c);
    h.className = 'nh-hook' + (c.paw ? ' paw' : own ? '' : ' lock') + (c.plain ? ' plain' : '') + (c.soon ? ' soon' : '') + (c.dim ? ' dim' : '') + (inBag ? ' on' : '') + (st.pick && st.pick.id === c.id ? ' pick' : ''); h.dataset.id = c.id; h.setAttribute('role', 'button');
    h.innerHTML = '<canvas></canvas>' + (inBag ? '<span class="nh-in">🎒</span>' : '') + '<div class="nh-tag">' + (c.paw ? '🐾 Empty' : c.plain ? esc(c.em + ' Plain ' + c.name.toLowerCase()) : own ? esc(c.em + ' ' + c.name) : (c.soon ? '🔜 ' : '🔒 ') + esc(c.name)) + '</div>' +
      (!p ? '' : c.feat ? '<div class="nh-bar"><i style="width:' + Math.round(100 * p.pct) + '%"></i></div><div class="nh-n">' + esc(p.txt) + '</div>'
        : '<div class="nh-lad" title="' + esc(c.how) + '">' + LV.map((e, i) => '<i class="' + (i === p.lvl ? 'goal' : i <= p.top ? 'ok' : '') + '">' + e + '</i>').join('') + '</div><div class="nh-n">🚩 Loop on ' + LV[p.lvl] + '</div>') +
      (own && !c.plain && !st.seen[c.id] ? '<div class="nh-wrap"><b>🎁 New!<br>Tap to unwrap</b></div>' : '');
    box.appendChild(h); h.onclick = () => tapClub(c, h); });
  requestAnimationFrame(() => { if(!st) return; box.querySelectorAll('.nh-hook').forEach(h => { const c = byId(h.dataset.id); if(c.paw){ drawPaws(h.querySelector('canvas')); return; } const own = c.plain || owns(c.id), kind = c.kind || 'driver';
    if(bagKOf(c) !== 'club'){ drawGear(h.querySelector('canvas'), c, {chalk: !own, glow: own && !c.plain, hang: true}); return; }
    drawClub(h.querySelector('canvas'), kind, c.kind ? c : C.look(kind, c.id), {chalk: !own, glow: own && !c.plain}); }); }); }
/* 🥏 ⚽ a disc / ball on a hook (hangs in a little twine sling) or in a bag slot */
function drawGear(cv, L, opt){ opt = opt || {}; const {g, W, H} = fitCanvas(cv), C = CK(), ball = bagKOf(L) === 'ball', s = Math.min(W * 0.86, (opt.hang ? H * 0.86 : H * 0.92) * (ball ? 0.8 : 1)), cy = opt.hang ? H * 0.06 + s * 0.52 + H * 0.08 : H / 2;
  if(opt.hang && !opt.chalk){ g.strokeStyle = '#C9A46A'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2 - s * 0.3, cy - s * 0.2); g.moveTo(W / 2, 0); g.lineTo(W / 2 + s * 0.3, cy - s * 0.2); g.stroke(); }
  (ball ? C.drawBall : C.drawDisc)(g, L, W / 2, cy, s, {chalk: !!opt.chalk, glow: !!opt.glow}); }
function tapClub(c, h, kind){ const C = CK();
  if(c.plain){ st.pick = null; st.bag[c.kind] = ''; bagRow(c.kind); rack(); save(); react('joy'); say('My plain ' + esc(c.name.toLowerCase()) + ' back in the bag. Good as ever!'); return; }
  if(c.paw){ react('think'); say('Hmm! This hook had a putter on it yesterday… and look at these little paw prints in the dust. <b>Somebody sneaky borrowed it!</b>'); return; }
  st.pick = c;
  if(!owns(c.id)){ react('think'); say(c.soon ? 'Sports Day isn’t here yet! When it comes: ' + esc(c.how) + ' for the <b>' + esc(c.name) + '</b>.' : 'Not ' + (bagKOf(c) === 'club' ? 'carved' : 'made') + ' yet! ' + left(c) + ', and I’ll make the <b>' + esc(c.name) + '</b> for you.'); rack(); return; }
  if(!st.seen[c.id]){ st.seen[c.id] = Date.now(); save(); confetti(c, h); rack(); if(st.b3) st.b3.pop(c.id); react('wow', true, 3200); say(esc(c.knot || 'A shiny new set, just for you!'), c); return; }
  if(c.kind || kind){ st.bag[c.kind || kind] = c.id; bagRow(c.kind || kind); } else {   /* 🗂️ nog-cb4: a set club picked from ONE bag dresses only that kind (mix + match) */ C.KINDS.forEach(k => { if(!st.bag[k] || C.byId(st.bag[k]).kind !== k) st.bag[k] = c.id; }); bagRow(true); }
  save(); rack(); react('joy'); say(esc(c.knot || 'The whole set, shining!'), c); }
/* 🏷️ the bag tags: 🏌️ club → 🥏 disc → ⚽ ball (Aowu's pick order) · tap = open that bag (the rack follows) · tap again = every bag · 🪄 = the plain set back (the open bag, or all) */
function tabs(){ const C = CK(), row = st.el.querySelector('.nh-tabs'); row.querySelectorAll('.nh-tab,.nh-reset').forEach(e => e.remove());
  row.classList.toggle('all', !st.bagK); C.BAGS.forEach(b => { const n = b.kinds.filter(k => st.bag[k]).length, t = document.createElement('button'); t.className = 'nh-tab' + (st.bagK === b.k ? ' on' : ''); t.dataset.b = b.k; t.setAttribute('data-sound', 'pop');
    t.innerHTML = (window.NogBag ? NogBag.icon(b.k) : '<span>' + b.em + '</span>') + '<span>' + esc(b.name) + '</span><span class="n">' + (n ? '★' + n : '') + '</span>'; row.appendChild(t); t.onclick = () => pickBag(st.bagK === b.k ? '' : b.k); });
  const r = document.createElement('button'); r.className = 'nh-reset'; r.setAttribute('data-sound', 'pop'); r.textContent = '↩ Plain'; r.title = 'Put my plain set back'; if((st.bagK ? C.BAGS.find(b => b.k === st.bagK).kinds : C.BAGS.reduce((a, b) => a.concat(b.kinds), [])).some(k => st.bag[k])) row.appendChild(r);   /* 🎒 nog-ch6: only when there is something to put back */
  r.onclick = () => { const ks = st.bagK ? C.BAGS.find(b => b.k === st.bagK).kinds : C.BAGS.reduce((a, b) => a.concat(b.kinds), []); ks.forEach(k => st.bag[k] = ''); bagRow(true); rack(); react('joy');
    say(st.bagK === 'disc' ? 'Back to my plain pie tins. They still fly true!' : st.bagK === 'ball' ? 'Plain balls it is. Round is round!' : 'Back to my plain old set. They still swing true!'); save(); }; }
const BAG_SAY = {club: 'One <b>golf bag</b> for every kind of club! Tap a bag to see them all. The wall holds the ones you play.', disc: 'My <b>pie tray</b>: pie tins, plates and jar lids, for the 🥏 Orchard. Tap a lane!', ball: 'My <b>big ball cart</b>! Golf balls for the course, kick balls for ⚽ Sports Day. Tap a side!', '': 'Three rooms: clubs, discs and balls. Pick one!'};
function pickBag(k, sortK){ st.bagK = k; st.sortK = sortK || ''; st.page = 0; bagRow(); rack(); if(!sortK){ react('smile'); say(BAG_SAY[k]); } }
const plural = n => n + (/(s|sh|ch)$/i.test(n) ? 'es' : 's');
/* 🎭 nog-ch5: the dress-up trunk → the clothes rail (NogRail). Played on the tee = a real costume you can put on here · not met yet = a paper pattern */
function openWear(){ const L = NogRail.list(st.o.worn).slice(1), n = L.filter(c => c.own).length; pickBag('club', 'wear'); react('joy');
  say(!n ? 'My <b>dress-up trunk</b>! These are only paper patterns so far. On every tee the trunk picks who you are, and then I sew that costume for you.' : n === L.length ? 'The whole village play, all sewn! Tap a costume to put it on.' : 'My <b>dress-up trunk</b>! Tap a costume to put it on. The paper ones get sewn when you meet them on the tee.'); }
function tryOn(id){ const c = NogRail.list(st.o.worn).find(x => x.id === id); if(!c) return;
  if(!c.own){ react('think'); say('That is still a paper pattern. Play more holes! When the trunk picks the <b>' + esc(c.name.toLowerCase()) + '</b> for your tee shot, I sew it.'); return; }
  st.b3.wear(id); pickBag('club', ''); react('wow', true); say(c.plain ? 'Your own clothes again. You look like you!' : 'Look at you, a real <b>' + esc(c.name.toLowerCase()) + '</b>! Tap the trunk to change again.'); }
function openKind(k){ if(k === 'wear'){ openWear(); return; } const C = CK(), S = C.kindOf(k) === 'club' ? C.STARTER[k] : C.gearLook(k, ''); pickBag(C.kindOf(k), k); const mine = ofKind(k).filter(c => !c.plain && owns(c.id)).length; react('joy');
  say('All my <b>' + esc(plural(S.name.toLowerCase())) + '</b>! ' + (mine ? 'Tap one and it goes up on the wall.' : 'Only my plain one so far, but keep playing!')); }
function bagRow(popK){ const C = CK(), box = st.el.querySelector('.nh-slots'); box.innerHTML = ''; tabs(); box.classList.toggle('all', !st.bagK);
  const bags = st.bagK ? C.BAGS.filter(b => b.k === st.bagK) : C.BAGS; box.style.gridTemplateColumns = st.bagK ? 'repeat(' + bags[0].kinds.length + ',minmax(0,1fr))' : '';
  bags.forEach((b, bi) => b.kinds.forEach((k, ki) => { const club = b.k === 'club', L = club ? C.look(k, st.bag[k]) : C.gearLook(k, st.bag[k]), S = club ? C.STARTER[k] : C.gearLook(k, ''), s = document.createElement('div');
    s.className = 'nh-slot' + (st.bag[k] ? ' mine' : '') + (st.sortK === k ? ' sort' : '') + (bi && !ki ? ' g0' : '') + (popK === true || popK === k ? ' pop' : ''); s.dataset.k = k; s.dataset.b = b.k; s.setAttribute('role', 'button');
    s.innerHTML = '<canvas></canvas><small>' + esc(S.name) + '</small>'; s.title = L.name || S.name; box.appendChild(s);
    s.onclick = () => { if(st.bagK === b.k && st.sortK === k){ pickBag(b.k); return; } openKind(k); }; }));
  requestAnimationFrame(() => { if(!st) return; box.querySelectorAll('.nh-slot').forEach(s => { const k = s.dataset.k; if(window.NogBag){ pocket(s, k, C); return; } if(s.dataset.b === 'club') drawClub(s.querySelector('canvas'), k, C.look(k, st.bag[k]), {bag: true}); else drawGear(s.querySelector('canvas'), C.gearLook(k, st.bag[k]), {}); }); }); }
/* 🎒 nog-ch6: one pocket of the carry roll with the REAL thing from the barn in it (2D drawing until the barn is ready / without 3D) */
function pocket(s, k, C){ const club = s.dataset.b === 'club', id = st.bag[k], L = club ? C.look(k, id) : C.gearLook(k, id), c = Object.assign({}, L, {id: id || 'plain:' + k, plain: !id, kind: k});
  const cv = s.querySelector('canvas:not(.pick-glow)'), open = st.sortK === k; requestAnimationFrame(() => { if(window.PickGlow && cv.isConnected) PickGlow.slot(cv, open, {look: 'gold'}); });   /* 🎯 vfx-20 */
  NogBag.pocket(cv, {kind: k, mine: !!id, pic: api.portrait(k, c),
    two: (g, cx, y, S) => { if(!club){ (s.dataset.b === 'ball' ? C.drawBall : C.drawDisc)(g, L, cx, y + S / 2, S * 0.96, {flat: true}); return; } const q = S / 0.72; g.save(); g.translate(cx, y + S / 2); g.rotate(Math.PI); g.translate(-S / 2, -S / 2); C.drawClub(g, k, L, S - (S * 0.05 + q * 0.44), S * 0.98 - q * 0.98, q, {extra: 0, len: false}); g.restore(); }}); }
/* 🏆 the shelf: real numbers from your Nogshot feats (server nogClubsFor_ → progress + badges) · grey = not yet · tap = Knot tells you about it */
function trophies(){ const o = st.o, b = (o.badges || []).filter(x => x && x.tier), best = b.reduce((m, x) => Math.max(m, x.tier), 0), top = o.progress && o.progress.loopTop != null ? +o.progress.loopTop : -1, loops = P('loops'), eg = P('eagles'), lp = P('longPutt'), ace = P('aces');
  return [
    {k: 'badges', c: 'Badges', em: best ? ['🥉', '🥈', '🥇'][best - 1] : '🏅', v: b.length ? '×' + b.length : '0', on: b.length > 0,
      say: b.length ? 'Your Nogshot badges: ' + b.map(x => esc(x.medal + ' ' + x.icon + ' ' + x.name)).join(' · ') + '. I polish them every morning!' : 'No golf badges yet. Play a few holes and this spot will shine!'},
    {k: 'loop', c: 'Meadow Loop', em: '🚩', v: top >= 0 ? LV[top] + ' ×' + loops : loops ? '×' + loops : '—', on: loops > 0,
      say: loops ? 'You walked my whole 🚩 Meadow Loop ' + loops + (loops === 1 ? ' time' : ' times') + (top >= 0 ? ', best on ' + LV[top] + ' ' + LVN[top] : '') + '. Nine holes! My knees could never.' : 'The 🚩 Meadow Loop is nine holes round my meadow. Finish it and its flag goes up here.'},
    {k: 'eagle', c: 'Eagles', em: '🦅', v: '×' + eg, on: eg > 0, say: eg ? eg + (eg === 1 ? ' eagle' : ' eagles') + ' — two under par! The eagles nest on my roof, you know.' : 'Score two under par on a par 4 or 5 and an eagle lands here.'},
    {k: 'putt', c: 'Best putt', em: '🕳️', v: lp ? lp.toFixed(1) + ' m' : '—', on: lp > 0, say: lp ? 'Your longest putt: <b>' + lp.toFixed(1) + ' m</b>. Steady hands!' : 'Sink a long putt and I’ll write how long it was right here.'},
    {k: 'ace', c: ace ? 'Hole in one' : 'Secret', em: ace ? '🎯' : '❔', v: ace ? '×' + ace : '?', on: ace > 0, say: ace ? 'A HOLE IN ONE! I told the whole meadow about it.' : 'A secret trophy… nobody has won it yet. Maybe one perfect shot?'},
    /* 🦝 nog-r5b: Swipe's flags take the Meadow Cup's spot (the Cup moves in with the Tournament) */
    (n => ({k: 'swipe', c: 'Swipe’s flags', em: n ? '🚩' : '🦝', v: n + '/7', on: n > 0, say: n ? 'You beat Swipe on his own hole and he gave ' + (n === 1 ? 'a flag' : n + ' flags') + ' back! Bring all 7 home and maybe my putter comes back to its hook too.' : 'That little raccoon Swipe has my flags in his stash by the creek. Beat him on his hole (🦝 Swipe’s challenge) and he’ll give one back.'}))(P('swipeBeaten'))]; }
function shelf(){ const box = st.el.querySelector('.nh-shelf'), T = trophies();
  const one = x => '<div class="nh-tro' + (x.on ? '' : ' no') + '" role="button" data-k="' + x.k + '"><span class="em">' + x.em + '</span><span class="c">' + esc(x.c) + '</span><span class="v">' + esc(x.v) + '</span></div>';
  box.innerHTML = [0, 2, 4].map(i => '<div class="nh-tier">' + T.slice(i, i + 2).map(one).join('') + '</div>').join('');   /* 🗄️ nog-cb4: 3 shelves × 2 */
  box.querySelectorAll('.nh-tro').forEach(e => e.onclick = () => { const x = T.find(t => t.k === e.dataset.k); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); react(x.on ? 'joy' : 'smile', x.on); say(x.say); }); }
/* 🪞 the mirror: you + the club you tapped (or your bag's driver), the club at its TRUE length next to you (the 3D game's ratio, NogClubs.AV_S) · breathes, cheers when tapped */
function mirrorLine(){ const C = CK(), pk = st.pick && owns(st.pick.id) && bagKOf(st.pick) === 'club' ? st.pick : null, n = esc(st.o.player || 'golfer');
  return pk ? 'Looking sharp, ' + n + '! That ' + esc(pk.em + ' ' + pk.name) + ' suits you.' : 'Looking sharp, ' + n + '! ' + (C.KINDS.some(k => st.bag[k]) ? 'What a golfer with that bag!' : 'Pick a club from my rack, and I’ll hang it in your bag.'); }
function mirrorLoop(){ let last = 0; const step = now => { if(!st) return; st.mraf = requestAnimationFrame(step); if(now - last < 50) return; last = now; drawMirror(now); }; st.mraf = requestAnimationFrame(step); }
function drawMirror(now){ const cv = st.el.querySelector('.nh-mirror canvas'), r = cv.getBoundingClientRect(); if(!r.width || !r.height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1); if(cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)){ cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height);
  const C = CK(), pk = st.pick && owns(st.pick.id) && bagKOf(st.pick) === 'club' ? st.pick : null, kind = pk && pk.kind ? pk.kind : 'driver', L = pk ? (pk.kind ? pk : C.look(kind, pk.id)) : C.look('driver', st.bag.driver);
  const ch = st.cheer && now - st.cheer < 1400 ? (now - st.cheer) / 1400 : 0, hop = ch ? Math.abs(Math.sin(ch * Math.PI * 2)) * 10 * (1 - ch) : 0;
  const k = Math.min(r.width / 84, (r.height - 34) / 100), avPx = 88.75 * k, feet = r.height - 30 - hop, ax = r.width * 0.4;
  g.fillStyle = 'rgba(42,26,14,.14)'; g.beginPath(); g.ellipse(ax, r.height - 29, 22 * k, 5 * k, 0, 0, 7); g.fill();
  if(typeof drawAvatar === 'function' && st.o.av){ try { drawAvatar(g, {name: '', av: st.o.av, dir: 1}, ax, feet, k, {t: now / 1000, noShadow: true, pose: ch ? {eyes: 'happy'} : undefined}); } catch(e){ console.error('mirror', e); } }
  const s = C.AV_S(kind, avPx), want = C.AV_RATIO[kind] * avPx; C.drawClub(g, kind, L, Math.min(ax + avPx * 0.42 + s * 0.4, r.width * 0.95 - s * 0.2), r.height - 30 - want, s, {}); }
/* ▶ test swing: Knot swings his mallet, the club's trail swooshes over the barn (an arc of its shapes, 1.3 s) */
function swoosh(c){ const C = CK(), L = c.kind ? c : C.look('driver', c.id), tr = L.trail || {style: 'plain', col: '#fff'}, cv = st.el.querySelector('.nh-fx'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const kn = st.el.querySelector('.nh-knot'); kn.classList.remove('swing'); void kn.offsetWidth; kn.classList.add('swing'); setTimeout(() => st && kn.classList.remove('swing'), 1100); react('joy');
  const W = st.el.clientWidth, H = st.el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); cancelAnimationFrame(st.raf);
  const t0 = performance.now(), D = 1300, Q = u => ({x: W * (0.12 + 0.78 * u), y: H * (0.78 - 0.62 * Math.sin(Math.PI * u * 0.92))});
  const step = now => { if(!st) return; const u = Math.min(1.25, (now - t0) / D); g.clearRect(0, 0, W, H);
    const head = Math.min(1, u); g.lineCap = 'round'; g.beginPath(); for(let i = 0; i <= 40; i++){ const q = Q(head * i / 40); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }
    g.globalAlpha = Math.max(0, 1 - Math.max(0, u - 1) * 4); g.lineWidth = 7; g.strokeStyle = tr.col; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke();
    for(let i = 1; i <= 9; i++){ const v = i / 10; if(v > head) break; const q = Q(v); g.save(); g.translate(q.x, q.y + (tr.style === 'feather' || tr.style === 'straw' ? (u - v) * 40 : 0)); C.draw(g, tr.style, tr.col, Math.min(W, H) * 0.07, (u - v) * 2); g.restore(); }
    const b = Q(head); g.beginPath(); g.arc(b.x, b.y, 7, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1A2030'; g.stroke(); g.globalAlpha = 1;
    if(u < 1.25) st.raf = requestAnimationFrame(step); else g.clearRect(0, 0, W, H); };
  st.raf = requestAnimationFrame(step); }
/* 🎁 unwrap: a burst of the club's own trail shapes */
function confetti(c, h){ const C = CK(), L = c.kind ? c : C.look('driver', c.id), tr = L.trail || {style: 'sparkle', col: '#FFD23F'}, cv = st.el.querySelector('.nh-fx'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = st.el.clientWidth, H = st.el.clientHeight, r = h.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2; cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bits = Array.from({length: 18}, (_, i) => ({a: i / 18 * 6.28 + Math.random() * 0.4, v: 120 + Math.random() * 160, s: 14 + Math.random() * 12})), t0 = performance.now(); cancelAnimationFrame(st.raf);
  const step = now => { if(!st) return; const t = (now - t0) / 1000; g.clearRect(0, 0, W, H); if(t > 1.1){ return; }
    bits.forEach(b => { g.save(); g.globalAlpha = Math.max(0, 1 - t / 1.1); g.translate(x0 + Math.cos(b.a) * b.v * t, y0 + Math.sin(b.a) * b.v * t + 160 * t * t); C.draw(g, tr.style, tr.col, b.s, t * 2); g.restore(); });
    st.raf = requestAnimationFrame(step); }; st.raf = requestAnimationFrame(step); }
const api = {open, close, isOpen: () => !!st, get state(){ return st && {bag: Object.assign({}, st.bag), bagK: st.bagK, sortK: st.sortK, rack: items().map(c => c.id), page: st.page, seen: Object.assign({}, st.seen), mood: st.mood, said: st.said}; },
  pickBag: (k, sortK) => st && pickBag(k || '', sortK), swoosh: id => st && swoosh(CK().byId(id)), react: (m, hop) => react(m, hop), KNOT: KNOT_SVG /* 🌟 nog-r3d: Knot beside the daily chalkboard */, barn: () => st && st.b3 && st.b3.state, portrait: (k, c) => st && st.b3 && st.b3.portrait ? st.b3.portrait(k, c) : null, barnAt: id => st && st.b3 && st.b3.at(id), version: 'nog-cb4'};
window.NogHouse = api;
})();
