
(function(){
'use strict';
if(window.StellorePlay) return;
const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'stellore', kind: ['☄️', 'Looking for falling stars', 'bob'], kindKey: 'stellore3d', player: o.player || '', page: 'Stellore', meter: false, props: ['sl']}).then(K => make(K, o));
}
function make(K, o){
  const D = window.StelloreData, E = window.StelloreEngine, PR = ThreeProps.make(K), root = o.root, cv = o.canvas;
  try { const r = K.softAuto([]); K.preset('softcel', r && r.tier || 'high'); } catch(e){ K.preset('softcel', 'high'); }
  const S = StelloreScene.make(K, PR, E, D, root), P = {S, E, K, D}; let G = null, on = {}, paused = false, speed = 2, mode = '', sel = -1, picks = [], tray = 0, fz = null, card = null, over = false, chalkOn = true, book = null, seenFly = 0, pin = '', av = null;
  const el = (cls, tag) => { const d = document.createElement(tag || 'div'); d.className = cls; root.appendChild(d); return d; }, top = el('sl-top'), mapB = el('sl-map', 'button'), dock = el('sl-dock'), toast = el('sl-toast'); mapB.setAttribute('data-sound', 'pop'); mapB.title = 'Whole map / follow';
  /* 🔊 st-r0h: glass and light in space (Sound plan §1). `or` = the old sound while the real one is still loading */
  try { UISound.need && UISound.need(['stone', 'space', 'metal', 'page', 'win', 'toy']); } catch(e){}
  const SND = {place: ['glass.note', 'pop', 0.7], take: ['stone.hit', 'pop', 0.6], cool: ['stone.hit', 'pop', 0.7], fuse: ['shield', 'win', 0.9], big: ['star.string', 'win', 0.9], bell: ['bell.big', 'win', 0.8], boss: ['boom.big', 'error', 0.8], shoot: ['laser', '', 0.16], home: ['glass.note', '', 0.32], core: ['glass.break', 'error', 0.8], cast: ['shield', 'pop', 0.7], page: ['page.turn', 'pop', 0.7], dawn: ['soft.string', 'win', 0.7]}, last = {};
  const snd = (k, o) => { try { const q = SND[k]; if(!q) return UISound.play(k); const v = Object.assign({v: q[2]}, o); if(q[1]) v.or = q[1]; if(UISound.sfx) UISound.sfx(q[0], v); else if(q[1]) UISound.play(q[1]); } catch(e){} };
  /* many towers shoot at once: a few soft ones are enough (gap in seconds), left and right as on the screen; every star that goes home rings the next note */
  const soft = (k, gap, o) => { const n = performance.now(); if(n - (last[k] || 0) < gap * 1000) return; last[k] = n; snd(k, o); }, SCALE = [1, 1.125, 1.25, 1.5, 1.667, 2]; let note = 0;
  const side = i => { const x = S.screenOf([S.xz(i)[0], 0, S.xz(i)[1]])[0] / Math.max(1, K.vw()) * 2 - 1; return Math.abs(x) > 1.1 ? null : Math.max(-0.7, Math.min(0.7, x)); };
  const hear = e => { if((e.k === 'shot' || e.k === 'beam' || e.k === 'zap') && e.from && e.from.i >= 0){ const p = side(e.from.i); if(p !== null) soft('shoot', 0.17, {pan: p, rate: 0.85 + (e.from.i % 5) * 0.1}); } else if(e.k === 'calm') soft('home', 0.07, {rate: SCALE[note++ % 6]}); else if(e.k === 'cast') snd('cast', {rate: 1.2}); };
  let toastT = 0; const say = (t, sec) => { toast.textContent = t; toast.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { toast.style.opacity = 0; }, (sec || 2.4) * 1000); };
  /* 🧑 the player's own Avatar on the landing ledge */
  S.board(); try { const CH = ThreeChibi.make(K), a = o.avatar || {}, L = CH.loadOf ? CH.loadOf(a) : {}, base = CH.baseOf ? CH.baseOf(a, o.player) : {}; av = base.body ? CH.makeAvatar(L.load || {}, Object.assign({look: L.look || CH.lookOf(a)}, base)) : CH.makeAvatar(L); av.root.position.set(S.ledge[0] + 0.95, 0, S.ledge[1] + 0.35); av.root.scale.setScalar(2.3); av.root.rotation.y = 0.25; K.scene.add(av.root); P.CH = CH; } catch(e){ console.warn('[stellore] avatar', e); av = null; }
  const cheer = (a, s) => { if(av) try { P.CH.act(av, a, s || 1); } catch(e){} };

  /* ---------- 🎥 st-r0h: the camera helps. The whole map is 42 squares wide, so from far a tower is a dot: it stays near what matters now
     (building = the next chalk square · night = the biggest group of Astrolings on the road). 🗺️ = whole map and back; a drag or pinch = you hold the camera until the next step. ---------- */
  let cam = 'auto', covered = false, group = null, look = 0; const NEAR = () => K.vw() < K.vh() ? 42 : 36, mapIcon = () => { mapB.textContent = cam === 'far' ? '🔍' : '🗺️'; }, setCam = c => { cam = c; mapIcon(); };
  const toBuild = () => { if(cam !== 'auto' || !G) return; const F = G.phase === 'keep' ? E.fresh(G).map(p => p.i) : E.planNext(G, 5).slice(0, 5), L = F.length ? F : [G.pieces.length ? G.pieces[G.pieces.length - 1].i : -1].filter(i => i >= 0); if(!L.length) return S.fit(); let x = 0, z = 0; L.forEach(i => { const q = S.xz(i); x += q[0]; z += q[1]; }); S.near(x / L.length, z / L.length, NEAR()); };
  const follow = dt => { if(cam !== 'auto' || !G.N || (look -= dt) > 0) return; look = 0.35; const L = G.N.w.filter(w => !w.gone && w.at); if(!L.length) return; let best = null, bs = -1;
    for(const w of L){ let n = w.boss ? 4 : 0; for(const q of L) if(Math.abs(q.at.x - w.at.x) + Math.abs(q.at.y - w.at.y) < 9) n++; if(group && !group.gone && Math.abs(group.at.x - w.at.x) + Math.abs(group.at.y - w.at.y) < 6) n += 3; if(n > bs){ bs = n; best = w; } }
    group = best; let x = 0, y = 0, n = 0; for(const q of L) if(Math.abs(q.at.x - best.at.x) + Math.abs(q.at.y - best.at.y) < 9){ x += q.at.x; y += q.at.y; n++; } S.near(x / n - 18.5, y / n - 20.5, NEAR()); };
  mapIcon();

  /* ---------- 🔤 little pieces of text ---------- */
  const RK = D.ROCKS, gem = (k, s, off) => '<span class="sl-gem' + (s ? ' s' : '') + (off ? ' off' : '') + '" style="background:' + RK[k].col + '">' + RK[k].em + '</span>', T_EM = {world: '🪐', star: '⭐', neb: '🌫️', gal: '🌌'};
  const nameOf = p => p.t === 'slag' ? 'Slag wall' : p.t === 'rock' ? RK[p.id].name + ' ' + D.GRADES[p.g].name : p.t === 'world' ? D.WORLDS[p.id][0] : p.t === 'star' ? D.STARS[p.id][0] : p.t === 'neb' ? D.NEBULAE[p.id][0] : D.GALAXIES[p.id][0];
  const ROCKDO = {atk: 'plain strong hits', mag: 'light that goes through shells', dot: 'clings on and keeps draining', slow: 'small hits + slow', aura: 'hums at everyone near it', skill: 'tap it at night: a burst of light', sup: 'pushes the first one back a little'};
  const doOf = p => p.t === 'rock' ? ROCKDO[RK[p.id].type] : p.t === 'world' ? D.WORLDS[p.id][4] : p.t === 'star' ? 'does the jobs of ' + D.STARS[p.id][1].split(' ').map(w => D.WORLDS[w][0]).join(', ') : p.t === 'neb' ? D.NEBULAE[p.id][3] : D.GALAXIES[p.id][3];
  const typeOf = p => p.t === 'rock' ? D.TYPES[RK[p.id].type] : p.t === 'world' ? D.TYPES[D.WORLDS[p.id][1]] : null, kids = p => p.t === 'rock' ? D.GRADES[p.g].name : '';
  const rockBtn = (r, cls, k) => '<button class="sl-rock ' + cls + '" data-k="' + k + '" data-sound="none">' + gem(r.k) + '<small>' + D.TYPES[RK[r.k].type].em + ' ' + D.GRADES[r.g].name.replace('Star-forged', 'Forged') + '</small><span class="sl-pip">' + '●'.repeat(r.g) + '</span></button>';
  /* 📌 what the pinned goal still needs */
  const has = (t, id) => G.pieces.some(p => p.t === t && p.id === id && !p.fresh), partsOf = (t, id) => t === 'world' ? (id === 'planetnine' ? [] : D.WORLDS[id][2].split(' ').map(k => ['rock', k])) : t === 'star' ? D.STARS[id][1].split(' ').map(w => ['world', w]) : t === 'neb' ? D.NEBULAE[id][1].split(' ').map(s => ['star', s]) : [['neb', D.GALAXIES[id][1]], ['star', D.GALAXIES[id][2]]];
  const need = () => { const out = {}; if(!pin || !G) return out; const go = (t, id) => { if(t === 'rock'){ if(!has('rock', id)) out[id] = 1; return; } partsOf(t, id).forEach(q => { if(q[0] === 'rock' || !has(q[0], q[1])) go(q[0], q[1]); }); }; const [t, id] = pin.split(':'); if(!has(t, id)) go(t, id); return out; };

  /* ---------- 🗂️ the dock: one panel, always the next thing to do ---------- */
  const fly = n => n.kinds.map(k => '<b>' + k[2] + '</b> ' + D.ASTROS[k[0]].em).join(' ');
  function hud(){
    if(!G) return; const night = G.phase === 'night', nx = E.next(G, 3); top.innerHTML = nx.slice(0, 2).map((n, k) => '<span class="sl-chip' + (k ? '' : ' now') + '">' + (k ? 'then ' : (night ? '🌙 ' : '🔔 ') + 'Night ' + n.n + ' · ') + (n.boss ? n.boss[0] + ' ' + h(n.boss[1]) + ' ' : '') + fly(n) + '</span>').join('') + '<span class="sl-chip">👣 ' + (G.N ? G.N.road.steps : E.road(G).steps) + '</span>';
    S.lane(nx.some(n => n.fly)); if(on.hud) on.hud(P.state());
  }
  P.state = () => G ? {level: G.level, round: G.round, rounds: D.ROUNDS, core: G.core, coreMax: G.coreMax, dust: G.dust, phase: G.phase, steps: E.road(G).steps, stats: G.stats, result: G.result, last: G.last, secs: Math.round(G.t)} : null;
  const btn = (act, html, cls, sound) => '<button data-a="' + act + '" class="' + (cls || '') + '" data-sound="' + (sound || 'pop') + '">' + html + '</button>', line = (t, x) => '<div class="sl-say"><span>' + t + '</span>' + (x ? btn(x, '✕', 'x') : '') + '</div>';
  function draw(){
    if(!G) return; let H = ''; const n = G.phase === 'dusk' ? E.fusions(G) : [], want = need();
    if(card) H = cardHtml(card);
    else if(G.phase === 'place'){ tray = Math.min(tray, G.tray.length - 1);
      H = line(G.round === 1 && G.tray.length === 5 ? '☄️ Five rocks fell! Tap the map to place them. Each one is a wall.' : '🔨 Place ' + G.tray.length + ' rock' + (G.tray.length > 1 ? 's' : '') + ': long road = more time to help') + '<div class="sl-row">' + G.tray.map((r, k) => rockBtn(r, (k === tray ? 'on' : '') + (want[r.k] ? ' need' : ''), k)).join('') + '</div><div class="sl-row">' + btn('chalk', '📐 Next chalk square', 'go') + (G.tray.length === D.CRACK ? btn('recrack', '🔄 New rocks<br><small>✨ ' + D.PRICE.recrack + '</small>', G.dust < D.PRICE.recrack ? 'no' : '') : btn('all', '📐 Place all ' + G.tray.length)) + '</div>'; }
    else if(G.phase === 'keep'){ const F = E.fresh(G), left = D.KEEP - (G.forged ? 1 : 0), fp = E.forgePairs(G)[0];
      H = line('💚 Keep ' + left + '. The others cool into walls.') + '<div class="sl-row">' + F.map(p => rockBtn({k: p.id, g: p.g}, (picks.includes(p.u) ? 'on' : '') + (want[p.id] ? ' need' : ''), p.u)).join('') + '</div><div class="sl-row">' + (fp ? btn('forge', '⚒️ Forge 2 ' + RK[E.byU(G, fp[0]).id].em + ' into ' + D.GRADES[E.byU(G, fp[0]).g + 1].name, 'gold') : '') + btn('keep', '💚 Keep ' + picks.length + ' of ' + left, picks.length === left ? 'go' : 'no') + '</div>'; }
    else if(G.phase === 'dusk'){
      if(mode === 'delete') H = line('🗑️ Tap a wall to take it away. It is free.') + '<div class="sl-row">' + btn('done', '✔ Done', 'go') + '</div>';
      else if(mode === 'swap') H = line('🔁 Tap two of your pieces, they trade places (✨ ' + D.PRICE.swap + ')') + '<div class="sl-row">' + btn('done', '✔ Done', 'go') + '</div>';
      else if(mode === 'list') H = line('✨ What do you want to make?', 'done') + '<div class="sl-list">' + n.map((f, k) => '<button data-a="pick" data-k="' + k + '" data-sound="pop"><span style="font-size:24px">' + T_EM[f.t] + '</span><span class="t">' + h(nameOf(f)) + ' · 💪 ' + S.nice(f.power) + '<small>' + h(doOf(f)) + '</small></span><span>' + f.use.map(u => E.byU(G, u)).slice(0, 4).map(p => p.t === 'rock' ? gem(p.id, 1) : T_EM[p.t]).join('') + '</span></button>').join('') + '</div>';
      else if(mode === 'spot') H = line(T_EM[fz.t] + ' Tap the gold square where <b>' + h(nameOf(fz)) + '</b> should stand', 'done') + '<div class="sl-row">' + btn('best', '⭐ Best spot: sees the most road', 'go') + '</div>';
      else H = line(G.last ? homeLine() : '🔔 Ready? Ring and the Astrolings come.') + '<div class="sl-row">' + btn('list', '✨ Fuse<br><small>' + (n.length ? n.length + ' ready' : '0 ready') + '</small>', n.length ? 'gold' : 'no') + btn('swap', '🔁<br><small>Swap</small>') + btn('delete', '🗑️<br><small>Delete</small>') + btn('book', '📖<br><small>Recipes</small>') + btn('ring', '🔔 Ring<br><small>Night ' + G.round + '</small>', 'go', 'none') + '</div>'; }
    else if(G.phase === 'night'){ const R = E.ready(G), ok = R.filter(q => q.left <= 0).length; H = line('🌙 Night ' + G.round + ' · <span id="sl-left"></span>') + '<div class="sl-row">' + [1, 2, 4].map(v => btn('x' + v, '⏩ ×' + v, speed === v ? 'on' : '')).join('') + (R.length ? btn('cast', '🎯 Skill <span id="sl-sk">' + ok + '/' + R.length + '</span>', 'gold', 'none') : '') + '</div>'; }
    dock.innerHTML = H; dock.style.display = G.phase === 'over' ? 'none' : ''; lights(); pads(); hud(); leftLine();
  }
  const homeLine = () => { const L = G.last, st = {0: 'the gate', F: 'First Light', 7: 'the Core', C: 'the Core'}; return L.touched ? '💔 ' + L.touched + ' reached the Core last night' : '💚 The last one went home ' + (L.stop === '7' ? 'just before the Core' : 'before ' + (st[L.stop] || 'post ' + L.stop)); };
  function leftLine(){ const e = dock.querySelector('#sl-left'); if(e && G.N) e.textContent = (G.N.q.length - G.N.qi + G.N.w.filter(w => !w.gone).length) + ' on their way · 🌠 ' + G.N.home + ' went home'; const s = dock.querySelector('#sl-sk'); if(s){ const R = E.ready(G); s.textContent = R.filter(q => q.left <= 0).length + '/' + R.length; } }
  function cardHtml(c){
    if(c.w){ const w = c.w, A = D.ASTROS[w.a]; return line('<b>' + (w.boss ? w.name[0] + ' ' + h(w.name[1]) : A.em + ' ' + A.names[w.e - 1]) + '</b> · 💛 ' + S.nice(w.v) + ' / ' + S.nice(w.c), 'done') + '<div>' + h(w.boss ? 'homesick and very big: it takes ' + w.hurt + ' charges if it touches the Core' : (A.trick || 'a small piece of something bigger') + '. It misses ' + A.misses + '.') + '</div>'; }
    const p = c.p, ty = typeOf(p), fu = G.phase === 'dusk' && !p.fresh ? E.fusions(G).filter(f => f.use.includes(p.u)).length : 0, star = p.t === 'world' && Object.keys(D.STARS).find(s => D.STARS[s][1].split(' ').includes(p.id));
    return line((p.t === 'rock' ? gem(p.id, 1) + ' ' : p.t === 'slag' ? '🧱 ' : T_EM[p.t] + ' ') + '<b>' + h(nameOf(p)) + '</b>' + (ty ? ' · ' + ty.em + ' ' + ty.name : '') + (p.rocks ? ' · 💪 ' + S.nice(E.power(p)) : ''), 'done') + '<div style="margin:0 2px 7px">' + h(p.t === 'slag' ? 'A cooled rock. It only stands in the way.' : doOf(p)) + (star ? '<br><small>Goes into ⭐ ' + h(D.STARS[star][0]) + '</small>' : '') + (p.did ? '<br><small>💛 gave ' + S.nice(p.did) + ' calm so far</small>' : '') + '</div>' + (G.phase !== 'night' && !p.fresh ? '<div class="sl-row">' + (fu ? btn('list', '✨ Fuse (' + fu + ')', 'gold') : '') + btn('drop', p.t === 'slag' ? '🗑️ Take away' : '🗑️ Delete') + '</div>' : '');
  }
  /* rings + chalk + reach */
  function lights(){
    const M = []; E.fresh(G).forEach(p => M.push({i: p.i, c: picks.includes(p.u) ? '#FFD23E' : '#FFFFFF'})); if(mode === 'spot' && fz) fz.use.forEach(u => M.push({i: E.byU(G, u).i, c: '#FFD23E'})); if(mode === 'swap' && picks[0]) M.push({i: E.byU(G, picks[0]).i, c: '#FFD23E'}); if(card && card.p) M.push({i: card.p.i, c: '#FFFFFF'}); S.marks(M);
    if(card && card.p && card.p.t !== 'slag'){ const j = E.jobsOf(G, card.p), st = E.stat(G)[card.p.u]; S.range(card.p.i, Math.max(...j.map(q => q.r)) + (st && st.b.reach || 0)); } else S.range(-1);
    S.chalk(G.phase === 'place' && chalkOn ? E.planNext(G, G.tray.length) : null);
  }
  let padK = ''; function pads(){ const r = root.getBoundingClientRect(), d = dock.getBoundingClientRect(), side = r.width > r.height, p = side ? {t: 8, l: 6, r: r.right - d.left + 6, b: 12} : {t: 46, l: 4, r: 4, b: Math.max(150, G && G.phase === 'night' ? 120 : 150)}, k = [p.t, p.l, Math.round(p.r), p.b, K.vw(), K.vh()].join(); if(k === padK) return; const first = !padK, far = first || S.isFar(); padK = k; S.pad = p; if(far && !(cam === 'auto' && !first)) S.fit(first); else S.pose(); }

  /* ---------- 👆 the hand ---------- */
  const save = () => { const s = E.snap(G); if(s && on.save) on.save(Object.assign(s, {pin})); }, after = () => { S.sync(G); draw(); save(); }, err = r => { snd('error'); say(r.say || 'Not here'); };
  function placeAt(i){ const b = E.road(G).steps, r = E.place(G, i, tray); if(!r.ok) return err(r); snd('place', {rate: SCALE[(5 - G.tray.length) % 6]}); const d = E.road(G).steps - b; if(d) say((d > 0 ? '👣 +' : '👣 ') + d + ' steps', 1.1); picks = []; if(G.phase === 'keep') say('💚 Now keep ' + D.KEEP, 1.6); after(); return r; }
  function tap(i){
    if(!G || paused || over) return; if(G.phase === 'place'){ const p = i >= 0 && E.pieceAt(G, i); if(p && p.fresh){ E.lift(G, i); tray = 0; snd('pop'); return after(); } if(p && p.t !== 'slag'){ card = {p}; return draw(); } card = null; if(i >= 0) return placeAt(i); return draw(); }
    const p = i >= 0 ? E.pieceAt(G, i) : null;
    if(G.phase === 'keep'){ if(p && p.fresh) return toggle(p.u); card = p ? {p} : null; return draw(); }
    if(G.phase === 'dusk'){
      if(mode === 'delete'){ if(!p) return; if(p.t !== 'slag') return ask(p); const r = E.remove(G, i); if(!r.ok) return err(r); snd('take'); return after(); }
      if(mode === 'swap'){ if(!p) return; if(!picks.length || picks[0] === p.u){ picks = picks[0] === p.u ? [] : [p.u]; return draw(); } const r = E.swap(G, picks[0], p.u); picks = []; if(!r.ok) err(r); else snd('pop'); return after(); }
      if(mode === 'spot'){ if(p && fz.use.includes(p.u)) return doFuse(p.u); return; }
      mode = ''; card = p ? {p} : null; return draw(); }
    if(G.phase === 'night'){ if(p && E.jobsOf(G, p).some(j => j.k === 'skill')){ const r = E.cast(G, p.u); if(r.ok) return leftLine(); } card = p ? {p} : null; draw(); }
  }
  const toggle = u => { const left = D.KEEP - (G.forged ? 1 : 0); if(picks.includes(u)) picks = picks.filter(q => q !== u); else { picks.push(u); if(picks.length > left) picks.shift(); } snd('pop'); draw(); };
  const ask = p => { const go = () => { const r = E.remove(G, p.i); card = null; if(!r.ok) return err(r); snd('take'); after(); }; if(p.t === 'slag') return go(); UI.confirm({icon: '🗑️', title: 'Delete ' + nameOf(p) + '?', body: 'It is one of your towers. You can not get it back.', okText: 'Delete', cancelText: 'Keep it'}).then(ok => { if(ok && G) go(); }); };
  function doFuse(u){ const r = E.fuse(G, fz, u); if(!r.ok) return err(r); const p = r.piece; mode = ''; fz = null; card = {p}; snd(p.t === 'world' ? 'fuse' : 'big'); if(cam === 'far') setCam('auto'); cheer('jump', 1.1); const [x, z] = S.xz(p.i); S.near(x, z); if(on.say) on.say(T_EM[p.t] + ' ' + nameOf(p) + '!', p.t === 'world' ? 'good' : 'big'); after(); }
  const ACT = {
    chalk(){ const i = E.planNext(G, 1)[0]; if(i === undefined) return say('The whole chalk plan is built. Build over old walls!'); if(cam === 'free') setCam('auto'); placeAt(i); toBuild(); }, all(){ while(G.phase === 'place'){ const i = E.planNext(G, 1)[0]; if(i === undefined || !placeAt(i)) break; } },
    recrack(){ const r = E.recrack(G); if(!r.ok) return err(r); tray = 0; cheer('jump'); after(); }, forge(){ const f = E.forgePairs(G)[0]; if(!f) return; const r = E.forge(G, f[0], f[1]); if(!r.ok) return err(r); picks = []; snd('fuse', {rate: 1.25}); say('⚒️ ' + nameOf(r.piece) + '!'); after(); },
    keep(){ const left = D.KEEP - (G.forged ? 1 : 0); if(picks.length !== left) return say('Tap ' + left + ' rock' + (left > 1 ? 's' : '') + ' to keep'); const r = E.keep(G, picks); if(!r.ok) return err(r); picks = []; snd('cool'); after(); if(E.fusions(G).length) say('✨ You can fuse something!', 1.8); },
    list(){ card = null; if(!E.fusions(G).length) return say('Collect 3 different rocks to make a world. 📖 shows every recipe'); mode = 'list'; draw(); }, best(){ const u = fz.use.slice().sort((a, b) => E.sees(G, E.byU(G, b).i, 6) - E.sees(G, E.byU(G, a).i, 6))[0]; doFuse(u); },
    swap(){ mode = 'swap'; picks = []; draw(); }, delete(){ mode = 'delete'; draw(); }, done(){ mode = ''; card = null; fz = null; picks = G.phase === 'keep' ? picks : []; draw(); }, drop(){ if(card && card.p) ask(card.p); }, book(){ openBook('world'); }, ring(){ ringIt(); }, x1(){ P.fast(1); }, x2(){ P.fast(2); }, x4(){ P.fast(4); },
    cast(){ const R = E.ready(G).filter(q => q.left <= 0); if(!R.length) return say('Skills are recharging', 1); for(const q of R) if(E.cast(G, q.u).ok) return leftLine(); say('Nobody in reach yet', 1); }};
  dock.addEventListener('click', ev => { const b = ev.target.closest('button'); if(!b || !G || paused) return; const a = b.dataset.a; if(a === 'pick'){ fz = E.fusions(G)[+b.dataset.k]; mode = 'spot'; const c = fz.use.map(u => S.xz(E.byU(G, u).i)); S.fit(); return draw(c); } if(a) return ACT[a](); if(b.classList.contains('sl-rock')){ if(G.phase === 'place'){ tray = +b.dataset.k; snd('pop'); draw(); } else toggle(+b.dataset.k); } });
  mapB.onclick = () => { if(!G) return; if(cam === 'far'){ setCam('auto'); look = 0; if(G.phase === 'night') follow(1); else toBuild(); } else { setCam('far'); S.fit(); } };
  function ringIt(){ if(!G) return false; const r = E.ring(G); if(!r.ok){ err(r); return false; } mode = ''; card = null; picks = []; group = null; look = 0; covered = false; if(cam === 'free') setCam('auto'); snd('bell'); cheer('wave', 1.2); const n = E.next(G, 1)[0]; if(n.boss) snd('boss', {delay: 0.9}); const main = n.kinds[0], A = D.ASTROS[main[0]]; if(on.say) on.say(n.boss ? '👑 ' + n.boss[1] + ' is coming!' : '🌙 Night ' + G.round, n.boss ? 'big' : 'small'); const nw = !G.met || !G.met[main[0]]; (G.met = G.met || {})[main[0]] = 1; if(nw && !n.boss) say(A.em + ' ' + A.names[0] + ': ' + A.trick, 4); draw(); return true; }

  /* ---------- 📖 every recipe, open from the start · tap one = 📌 your goal: its rocks sparkle in every crack ---------- */
  function openBook(tab){
    if(!book) book = el('sl-book'); snd('page'); const T4 = [['world', '🪐 Worlds'], ['star', '⭐ Stars'], ['neb', '🌫️ Nebulae'], ['gal', '🌌 Galaxies']], src = {world: D.WORLDS, star: D.STARS, neb: D.NEBULAE, gal: D.GALAXIES}[tab], plus = {world: '', star: '', neb: '+ any world', gal: '+ 2 worlds of Ingot or better'}[tab];
    const nm = q => q[0] === 'rock' ? RK[q[1]].em + ' ' + RK[q[1]].name : nameOf({t: q[0], id: q[1]});
    book.innerHTML = '<div class="tabs">' + T4.map(t => '<button data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '" data-sound="pop">' + t[1] + '</button>').join('') + '<button class="x" data-t="" data-sound="pop">✕</button></div><div class="in">' + Object.keys(src).map(id => { const Q = partsOf(tab, id), got = Q.filter(q => has(q[0], q[1])).length, ty = tab === 'world' ? D.TYPES[src[id][1]] : null; return [-got * 10 - (pin === tab + ':' + id ? 1000 : 0), '<button class="sl-rec' + (has(tab, id) ? ' have' : '') + (pin === tab + ':' + id ? ' pin' : '') + '" data-id="' + id + '" data-sound="pop"><span style="font-size:24px">' + (ty ? ty.em : T_EM[tab]) + '</span><span class="t"><b>' + h(src[id][0]) + '</b>' + (ty ? ' · ' + ty.name : '') + (pin === tab + ':' + id ? ' 📌' : '') + '<small>' + h(tab === 'star' ? 'does the jobs of its 3 worlds, stronger and further' : src[id][tab === 'world' ? 4 : 3]) + '</small><span class="sl-need">' + (Q.length ? Q.map(q => '<i class="' + (has(q[0], q[1]) ? 'ok' : '') + '">' + h(nm(q)) + '</i>').join('') : '<i>3 of the same rock</i>') + (plus ? '<i>' + plus + '</i>' : '') + '</span></span></button>']; }).sort((a, b) => a[0] - b[0]).map(q => q[1]).join('') + '</div>';
    book.onclick = ev => { const b = ev.target.closest('button'); if(!b) return; if(b.dataset.t !== undefined && !b.dataset.id){ if(!b.dataset.t){ book.remove(); book = null; draw(); return; } return openBook(b.dataset.t); } const k = tab + ':' + b.dataset.id; pin = pin === k ? '' : k; openBook(tab); save(); };
  }

  /* ---------- 👆 taps, drags, pinches on the canvas ---------- */
  const PT = new Map(); let moved = false, pinch = 0; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { const p = pos(e); PT.set(e.pointerId, p); if(PT.size === 1) moved = false; else moved = true; pinch = 0; P.p0 = p; try { cv.setPointerCapture(e.pointerId); } catch(x){} });
  cv.addEventListener('pointermove', e => { const a = PT.get(e.pointerId); if(!a || !G) return; const p = pos(e); if(PT.size >= 2){ PT.set(e.pointerId, p); const [q, r] = [...PT.values()], d = Math.hypot(q[0] - r[0], q[1] - r[1]); if(pinch && d > 10) setCam('free'), S.zoom(pinch / d, (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); pinch = d; return; } if(!moved && Math.hypot(p[0] - P.p0[0], p[1] - P.p0[1]) < 9) return; moved = true; setCam('free'); S.pan(a[0], a[1], p[0], p[1]); PT.set(e.pointerId, p); });
  const up = e => { const had = PT.delete(e.pointerId); if(!had || moved || PT.size || !G || paused || over || e.type === 'pointercancel') return; const p = pos(e), w = G.phase === 'night' && S.walkerAt(G, p[0], p[1]);
    if(w){ card = {w}; return draw(); } const i = S.cellAt(p[0], p[1], G), small = S.cellPx() < (e.pointerType === 'mouse' ? 9 : 20); if(small && i >= 0 && !(G.phase === 'night')){ const [x, z] = S.xz(i); setCam('free'); S.near(x, z, e.pointerType === 'mouse' ? undefined : 34); if(!seenFly){ seenFly = 1; say('Closer now. Tap the square · 🔍 whole map', 2.6); } return; } tap(i); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { if(!G) return; e.preventDefault(); const p = pos(e); setCam('free'); S.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), p[0], p[1]); }, {passive: false});

  /* ---------- ⏱️ the loop ---------- */
  let tick = 0; const step = dt => {
    S.rate = G && G.phase === 'night' && !paused ? speed : 1;   /* ⏩ what the scene divides its times by, so a shot lands when the engine says so */
    if(!G) return; if(paused){ S.frame(G, 0); return; }
    if(G.phase === 'night'){ const ev = E.step(G, Math.min(0.1, dt) * speed); if(ev.length){ S.events(G, ev); for(const e of ev){ hear(e); if(e.k === 'core'){ soft('core', 0.3); cheer('look', 1); } else if(e.k === 'brim' && e.cover){ if(!covered){ covered = true; say('🛡️ Prisma covers the Core for tonight. Make the road longer!', 4); } } else if(e.k === 'calm' && e.w.boss){ if(on.say) on.say('🌠 ' + e.w.name[1] + ' goes home!', 'big'); cheer('jump', 1.4); } else if(e.k === 'dawn') dawn(e.last); else if(e.k === 'win' || e.k === 'lose') finish(e.k); } } if((tick += dt) > 0.3){ tick = 0; if(G.phase === 'night'){ leftLine(); if(card && card.w && card.w.gone){ card = null; draw(); } else if(card && card.w) dock.innerHTML = cardHtml(card); if(on.hud) on.hud(P.state()); } } }
    if(G.phase === 'night') follow(dt); S.frame(G, Math.min(0.1, dt)); if(av) try { P.CH.poseAvatar(av, 'idle', performance.now() / 1000, dt); } catch(e){}
  };
  function dawn(L){ card = null; mode = ''; picks = []; tray = 0; S.clear(true); if(cam === 'free') setCam('auto'); if(G.phase !== 'over'){ snd('dawn'); toBuild(); say('🌅 ' + homeLine() + ' · ✨ +' + L.dust, 3.4); cheer(L.touched ? 'look' : 'jump', 1.2); } after(); }
  function finish(r){ if(over) return; over = true; hud(); dock.style.display = 'none'; cheer(r === 'win' ? 'jump' : 'look', 1.4); setTimeout(() => { if(on.end) on.end(Object.assign({result: r}, P.state())); }, 1100); }
  K.loop(dt => { step(dt); S.render(); }); K.onResize(() => { padK = ''; if(G) pads(); });
  P.start = c => { on = c.on || {}; over = false; paused = false; speed = 2; mode = ''; picks = []; tray = 0; card = null; fz = null; pin = ''; if(book){ book.remove(); book = null; } G = c.resume && E.load(c.resume) || E.newGame({level: c.level || 0, seed: c.seed || 1}); if(c.resume) pin = c.resume.pin || ''; P.resumed = !!(c.resume && G.round > 0); chalkOn = true; window.SL_PLAY = P; S.clear(); S.sync(G); padK = ''; setCam('auto'); draw(); S.fit(true); setTimeout(() => { if(G && G.phase !== 'night') toBuild(); }, 1500); if(!c.resume) cheer('wave', 1.4); return G; };
  P.pause = v => { paused = !!v; }; P.stop = () => { S.clear(); G = null; dock.innerHTML = ''; dock.style.display = 'none'; top.innerHTML = ''; S.range(-1); if(book){ book.remove(); book = null; } }; P.fast = v => { speed = v; draw(); }; P.tap = tap; P.ring = ringIt; P.act = (a, ...q) => ACT[a](...q); P.draw = draw; P.toggle = toggle; P.pick = k => { fz = E.fusions(G)[k]; mode = 'spot'; draw(); }; P.fuseAt = doFuse; P.after = after;
  Object.defineProperty(P, 'G', {get: () => G}); Object.defineProperty(P, 'mode', {get: () => mode});
  /* 🧪 tests: run the night forward without drawing */
  P.ff = (secs, dt) => { const s0 = speed; speed = 1; for(let t = 0; t < secs && G && G.phase === 'night'; t += dt || 1 / 15) step(dt || 1 / 15); speed = s0; return G && G.phase; };
  return P;
}
window.StellorePlay = {version: 'st-r0h', boot};
})();
