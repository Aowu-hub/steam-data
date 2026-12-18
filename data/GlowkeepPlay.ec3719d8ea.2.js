
(function(){
'use strict';
if(window.GlowkeepPlay) return;
const JOB = {hedge: ['🌿', 'wall'], oven: ['🥐', 'splash'], loom: ['🧶', 'hold'], kite: ['🪁', 'push'], star: ['🔭', 'beam'], dragon: ['🐉', 'row'], bath: ['🫧', 'float'], clock: ['⏰', 'slow'], fountain: ['⛲', 'chain'], pepper: ['🌶️', 'spicy']};
const POPC = {oven: '#E07B2E', loom: '#C2485A', kite: '#4F7FC4', hedge: '#3FA34D', item: '#3A2E22', flame: '#C2483E', wax: '#B8923A'};

function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'glowkeep', kind: ['🏮', 'Lighting the lanterns', 'bob'], kindKey: 'glowkeep3d', player: o.player || '', page: 'Glowkeep', meter: false, props: ['gk']}).then(K => make(K, o));
}

function make(K, o){
  const {T, scene} = K, E = window.GlowkeepEngine, PR = ThreeProps.make(K), CH = ThreeChibi.make(K), S = GlowkeepScene.make(K, PR, E), root = o.root, cv = o.canvas;
  scene.background = new T.Color('#27325C'); S.CH = CH;
  /* 🧑 Lumi = the player's own Avatar, the Lamplighter, lantern in hand */
  try { S.lumi = CH.makeAvatar(CH.loadOf ? CH.loadOf(o.avatar || {}) : {}); CH.setSlot(S.lumi, 'off', 'lantern'); scene.add(S.lumi.root); } catch(e){ S.lumi = null; }
  const el = (cls, html, tag) => { const d = document.createElement(tag || 'div'); d.className = cls; if(html != null) d.innerHTML = html; root.appendChild(d); return d; };
  const chain = el('gk-chain'), next = el('gk-next'), ring = el('gk-ring', '<i>🔔</i><span>Ring</span>', 'button'), fastB = el('gk-fast', '⏩', 'button'), moss = el('gk-moss', '', 'button');
  ring.setAttribute('data-sound', 'none'); fastB.setAttribute('data-sound', 'pop'); moss.setAttribute('data-sound', 'pop');
  let G = null, on = {}, paused = false, speed = 1, open = null, mossOn = true, tLumi = 0, ended = false, plan = null;
  const P = {S, E, K, get G(){ return G; }};
  try { const r = K.softAuto([S.cam]); K.preset('softcel', r.tier || 'high'); } catch(e){ K.preset('softcel', 'high'); }

  /* ---------- 🧾 HUD ---------- */
  const walls = () => E.wallsOf(G.M, G.towers.map(t => t.i), G.stalls);
  const steps = () => { const r = S.road(G); return r ? r.steps : 0; };
  P.state = () => G ? {ch: G.ch, level: G.level, wave: G.wave, waves: E.WAVES, flames: G.flames, flamesMax: G.flamesMax, wax: G.wax, state: G.state, steps: steps(), moss: plan ? plan.steps : 0, stats: G.stats, result: G.result, stars: G.stars} : null;
  function hud(){
    if(!G) return; const st = P.state();
    chain.innerHTML = G.M.stations.map((s, k) => s.em + ' <b>' + '①②③④⑤'[k] + '</b>').join(' → ') + ' → 🏮 · road <b>' + st.steps + '</b> steps';
    const night = G.state === 'night';
    ring.classList.toggle('night', night); ring.classList.toggle('glow', G.state === 'dusk' && G.towers.length > 0 && !open);
    ring.innerHTML = night ? '<i>🌙</i><span>' + G.wave + ' / ' + E.WAVES + '</span>' : '<i>🔔</i><span>Ring ' + (G.wave + 1) + '</span>';
    ring.style.display = G.state === 'over' ? 'none' : ''; fastB.style.display = night ? 'block' : 'none'; fastB.classList.toggle('on', speed > 1);
    if(G.state === 'dusk' && G.wave < E.WAVES){ const list = E.waveList(G.ch, G.wave + 1, G.level, G.seed), ic = E.waveIcons(list), cnt = {};
      ic.forEach(s => { cnt[s] = (cnt[s] || 0) + 1; }); next.innerHTML = 'next: ' + Object.keys(cnt).map(k => k + (cnt[k] > 1 ? '×' + cnt[k] : '')).join(' '); next.style.display = ''; placeNext(); }
    else next.style.display = 'none';
    mossHint(); if(on.hud) on.hud(st);
  }
  function placeNext(){ const g = S.gate; if(!g) return; const p = S.screenOf([g.position.x, 2.1, g.position.z]); next.style.left = Math.max(70, Math.min(root.clientWidth - 70, p[0])) + 'px'; next.style.top = Math.max(64, p[1]) + 'px'; }
  /* 💡 Old Moss's notebook: by level (§0b) */
  function mossHint(){
    if(!G || !plan){ moss.style.display = 'none'; return; } const h = E.hint(G.M, G.towers.map(t => t.i), plan, G.level); moss.style.display = h.kind === 'none' ? 'none' : '';
    moss.classList.toggle('off', !mossOn);
    if(h.kind === 'ghost'){ moss.innerHTML = '<i>💡</i>Old Moss: "a long road is a slow road" — gold squares = his plan (' + plan.steps + ' steps)'; S.ghost(mossOn && G.state !== 'night' ? h.cells : null); }
    else if(h.kind === 'next'){ moss.innerHTML = '<i>💡</i>Old Moss: "try the gold square" (+' + h.delta + ' steps) · his best road ' + plan.steps; S.ghost(mossOn && G.state !== 'night' ? [h.cell] : null); }
    else { moss.innerHTML = '<i>💡</i>Old Moss\'s best road: ' + plan.steps + ' steps · yours: ' + steps(); S.ghost(null); }
  }
  moss.onclick = () => { mossOn = !mossOn; hud(); };
  function pop(xyz, text, col, big){ const p = S.screenOf(xyz), d = el('gk-pop', ''); d.textContent = text; d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; d.style.color = col || '#333'; if(big) d.style.fontSize = '22px'; setTimeout(() => d.remove(), 950); }
  S.on.pop = (xyz, o2) => { if(!o2.text) return; pop(xyz, o2.text, o2.m > 1 ? '#2E9C42' : o2.m < 1 ? '#7D7870' : POPC[o2.kind]); };

  /* ---------- 🏗️ build ring · tower card ---------- */
  function close(){ if(open){ open.el.remove(); (open.tag || {remove(){}}).remove(); open = null; } S.preview(-1); S.select(-1); if(G) hud(); }
  function tap(i){
    if(!G || G.state === 'over') return; if(open && open.i === i){ close(); return; } close(); if(i < 0) return;
    const k = G.towers.findIndex(t => t.i === i); if(k >= 0) return card(k);
    const W = walls(), r = G.state === 'night' ? E.waveBuild(G.M, W, G.run.road, i) : E.canBuild(G.M, W, i), [x, z] = S.cellXZ(i), sp = S.screenOf([x, 0.2, z]);
    if(!r.ok){ S.preview(i, false); const t = el('gk-tag', ''); t.textContent = r.say || E.SAY[r.why] || '❌'; t.style.color = '#C2483E'; t.style.left = sp[0] + 'px'; t.style.top = (sp[1] + 18) + 'px';
      open = {i, el: t}; try { UISound.play('error'); } catch(e){} setTimeout(() => { if(open && open.el === t) close(); }, 1600); return; }
    const pv = G.state === 'night' ? null : E.preview(G.M, W, i); S.preview(i, true, pv && pv.road ? pv.road.path : null);
    const b = el('gk-bld', ''); b.style.left = sp[0] + 'px'; b.style.top = sp[1] + 'px';
    const ids = E.unlocked(G).filter(id => JOB[id] && (!E.TOWERS[id].one || !G.towers.some(t => t.id === id))), n = ids.length;
    ids.forEach((id, k2) => { const Tw = E.TOWERS[id], a = -Math.PI / 2 + (k2 - (n - 1) / 2) * 0.78, rad = 70, bt = document.createElement('button');
      bt.innerHTML = '<i>' + JOB[id][0] + '</i>' + JOB[id][1] + '<br>🕯️' + Tw.cost[0]; bt.className = G.wax < Tw.cost[0] ? 'no' : ''; bt.setAttribute('data-sound', 'none');
      bt.style.left = Math.cos(a) * rad + 'px'; bt.style.top = Math.sin(a) * rad + 'px'; bt.title = Tw.name + ' · ' + Tw.who;
      bt.onclick = ev => { ev.stopPropagation(); buildAt(i, id); }; b.appendChild(bt); });
    const x2 = document.createElement('button'); x2.className = 'gk-x'; x2.textContent = '✕'; x2.style.left = '0px'; x2.style.top = '58px'; x2.onclick = ev => { ev.stopPropagation(); close(); }; b.appendChild(x2);
    let tag = null; if(pv && pv.ok){ tag = el('gk-tag', ''); tag.textContent = (pv.delta >= 0 ? '+' : '') + pv.delta + ' steps'; tag.style.color = pv.delta > 0 ? '#2E9C42' : '#7D7870'; tag.style.left = sp[0] + 'px'; tag.style.top = (sp[1] + 86) + 'px'; }
    open = {i, el: b, tag}; hud();
  }
  function buildAt(i, id){
    const r = E.build(G, i, id); if(!r.ok){ try { UISound.play('error'); } catch(e){} if(on.say) on.say(r.say || E.SAY[r.why] || 'Not here', 'small'); close(); return r; }
    try { UISound.play('pop'); } catch(e){} close(); S.sync(G); const [x, z] = S.cellXZ(i); pop([x, 1.2, z], JOB[id][0] + ' −🕯️' + E.TOWERS[id].cost[0], POPC.wax); hud(); return r;
  }
  function card(k){
    const t = G.towers[k], Tw = E.TOWERS[t.id], [x, z] = S.cellXZ(t.i), sp = S.screenOf([x, 1.1, z]), c = el('gk-card', ''), night = G.state === 'night';
    const up = t.tier < 3 ? Tw.cost[t.tier] : 0, back = night ? Math.floor(t.paid / 2) : t.paid;
    c.innerHTML = '<h4>' + JOB[t.id][0] + ' ' + Tw.name + ' ' + '★'.repeat(t.tier) + '</h4>' + UI_esc(Tw.who) + ' · ' + Tw.job + ' · ' + (E.ELEMENTS[Tw.el] || {}).em
      + '<div class="row"><button class="up"' + (t.tier >= 3 || G.wax < up ? ' disabled' : '') + '>' + (t.tier >= 3 ? 'Top tier ★★★' : '⬆️ Tier ' + (t.tier + 1) + ' · 🕯️' + up) + '</button><button class="sell">↩️ 🕯️' + back + '</button></div>';
    c.style.left = Math.max(100, Math.min(root.clientWidth - 100, sp[0])) + 'px'; c.style.top = Math.max(170, sp[1]) + 'px';
    c.querySelector('.up').onclick = ev => { ev.stopPropagation(); const r = E.upgrade(G, G.towers.indexOf(t)); if(r.ok){ try { UISound.play('success'); } catch(e){} S.sync(G); pop([x, 1.4, z], '⬆️ ' + '★'.repeat(t.tier), POPC.wax); } close(); };
    c.querySelector('.sell').onclick = ev => { ev.stopPropagation(); const r = E.sell(G, G.towers.indexOf(t)); if(!r.ok){ if(on.say) on.say(r.say || E.SAY[r.why] || 'Not now', 'small'); try { UISound.play('error'); } catch(e){} } else { S.sync(G); pop([x, 1, z], '+🕯️' + r.wax, POPC.wax); } close(); };
    open = {i: t.i, el: c}; S.select(t.i); hud();
  }
  const UI_esc = s => String(s).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
  /* 👆 a tap (not a drag) on the board = that square */
  let down = null;
  cv.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, id: e.pointerId}; });
  cv.addEventListener('pointerup', e => { if(!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; if(moved > 12 || paused) return;
    const r = cv.getBoundingClientRect(); tap(S.cellAt(e.clientX - r.left, e.clientY - r.top)); });
  /* ---------- 🔔 Ring = the night · ⏩ ---------- */
  function ringIt(){
    if(!G || G.state !== 'dusk' || paused) return false; close(); const r = E.startWave(G); if(!r.ok){ if(on.say) on.say(E.SAY.seal, 'small'); return false; }
    try { UISound.play('success'); } catch(e){} S.sync(G); S.ghost(null);
    if(S.lumi){ try { CH.act(S.lumi, 'wave', 1.2); } catch(e){} }
    const b = S.stations[S.stations.length - 1], bell = b && b.getObjectByName('bell'); if(bell) bell.userData.ring = 1.2;
    if(on.say) on.say(G.wave === E.WAVES ? '👑 ' + (E.CHAPTERS[G.ch] || {}).boss + ' is coming!' : '🌙 Night ' + G.wave + '!', G.wave === E.WAVES ? 'big' : 'small'); hud(); return true;
  }
  ring.onclick = () => ringIt();
  fastB.onclick = () => { speed = speed > 1 ? 1 : 2; hud(); };
  /* ---------- ⏱️ the loop ---------- */
  const evOf = evs => { for(const e of evs){
    if(e.e === 'friend'){ const gm = S.grums.get(e.g); if(gm) pop([gm.g.position.x, 1.3, gm.g.position.z], '💗 +🕯️' + e.wax, POPC.wax); try { UISound.play('pop'); } catch(x){} }
    else if(e.e === 'flame'){ try { UISound.play('error'); } catch(x){} if(S.lumi){ try { CH.act(S.lumi, 'look', 0.9); } catch(x){} } }
    else if(e.e === 'shield'){ if(on.say) on.say('🐉 The shield saved ' + e.n + ' flame' + (e.n > 1 ? 's' : '') + '!', 'good'); }
    else if(e.e === 'dawn'){ const k = S.keep.position; pop([k.x, 3.6, k.z], '🌅 +🕯️' + e.wax, POPC.wax, true); if(on.say) on.say(e.lost ? '🌅 Dawn — ' + e.lost + ' flame' + (e.lost > 1 ? 's' : '') + ' carried off' : '🌅 Dawn — every flame safe!', e.lost ? 'small' : 'good'); }
    else if(e.e === 'win' || e.e === 'lose'){ if(!ended){ ended = true; if(S.lumi){ try { CH.act(S.lumi, e.e === 'win' ? 'jump' : 'look', 1.4); } catch(x){} }
      const rd = steps(), rs = E.roadStars(G.stats.bestRoad, plan ? plan.time : 0); setTimeout(() => { if(on.end) on.end({result: G.result, stars: G.stars || 0, wave: G.wave, flames: G.flames, flamesMax: G.flamesMax, stats: G.stats, road: G.stats.bestRoad || rd, moss: plan ? plan.time : 0, roadStars: rs}); }, 1200); } }
  } };
  const step = dt => {
    if(G && !paused){
      if(G.state === 'night'){ const d = dt * speed, ev = E.step(G, d); S.events(G, ev); evOf(ev); S.frame(G, d); if(G.state !== 'night'){ S.sync(G); hud(); } else if((tLumi += dt) > 0.25){ tLumi = 0; if(on.hud) on.hud(P.state()); } }
      else S.frame(G, dt);
      const b = S.stations && S.stations[S.stations.length - 1], bell = b && b.getObjectByName('bell'); if(bell && bell.userData.ring > 0){ bell.userData.ring -= dt; bell.rotation.x = Math.sin(bell.userData.ring * 18) * 0.5 * bell.userData.ring; }
      if(S.lumi){ try { CH.poseAvatar(S.lumi, 'idle', performance.now() / 1000, dt); } catch(e){} }
    }
    if(open && open.el && open.el.className === 'gk-bld'){ /* keep the ring on its square when the view changes size */ const [x, z] = S.cellXZ(open.i), p = S.screenOf([x, 0.2, z]); open.el.style.left = p[0] + 'px'; open.el.style.top = p[1] + 'px'; }
  };
  K.loop(dt => { step(dt); S.render(); });
  addEventListener('resize', () => { if(G){ S.view('auto'); hud(); } });
  P.chapter = function(c){
    close(); on = c.on || {}; ended = false; speed = 1; paused = false; mossOn = true;
    const L = E.LEVELS[c.level || 0] || E.LEVELS[0]; G = E.newGame({ch: c.ch || 1, level: L.k, seed: c.seed || 1}); plan = E.plan(G.ch, (E.CHAPTERS[G.ch] || {}).budgets ? E.CHAPTERS[G.ch].budgets[(E.CHAPTERS[G.ch].budgets.length - 1)] : 22);
    window.GK_PLAY = P; S.board(G); S.view('auto'); if(S.lumi){ const k = S.keep.position; S.lumi.root.position.set(k.x + 0.9, 0, k.z + 0.2); } hud(); return G;
  };
  P.pause = v => { paused = !!v; if(paused) close(); };
  P.stop = () => { close(); G = null; S.ghost(null); };
  P.tap = tap; P.buildAt = (i, id) => buildAt(i, id); P.ring = ringIt; P.fast = v => { speed = v ? 2 : 1; hud(); }; P.hud = hud; P.close = close;
  /* 🧪 tests: run the night forward without drawing (n steps of dt) */
  P.ff = (secs, dt) => { dt = dt || 1 / 30; for(let t = 0; t < secs && G && G.state === 'night'; t += dt) step(dt); return G && G.state; };
  return P;
}
window.GlowkeepPlay = {version: 'gk-r2', boot, JOB};
})();
