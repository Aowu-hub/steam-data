
/* ===================================================================
   🧺 SpotsPlay (dg-3b) — the Picnic Spots play screen inside Digitinct (NumberGrid.html).
   NumberGrid keeps ONE game object G; a Picnic game is G = {spots: true, …} so the shared bar · ⏸ · 📣 cheer · 🎵 mood code keeps working.
   Uses the page's globals (G · S · BAR · $ · LEVELS · DIFF_PAR · DIFF_BASE · AGE_START · say · showBanner · cheerSay · cheerEnd · confetti · party …).
   Tap cycles grass → ✖ → seat → grass · drag = ✖ many (or wipe ✖) · right-click = seat · auto-✖ round every seat (🌱🐣🔦 on, ⚡🌋 a toggle, 💀 off)
   ❤️ 3 (a seat that breaks a rule: grumble + shuffle off + ❤️ −1) · 💀 no hearts, nothing checked, ✅ Submit · 💡 one forced cell + the reason line · ↩ undo.
   🎬 the strip under the lawn: the blanket's owner hops in and sits (digitinct.sit) / grumbles off (digitinct.grumble) · solved: everyone stretches → 📸 group photo.
   dg-3c adds: 🌟 daily lawn · scores lane (MODES_ number-grid:spots) · feats. Until then progress + bests stay on this device.
   =================================================================== */
var SpotsPlay = (function(){
  var MAPS = [
    {k: '5', n: 5, mult: 1,    par: 120, name: '5 × 5', blurb: 'First picnic'},
    {k: '6', n: 6, mult: 1.25, par: 180, name: '6 × 6', blurb: 'Six friends'},
    {k: '7', n: 7, mult: 1.5,  par: 300, name: '7 × 7', blurb: 'Busy park'},
    {k: '8', n: 8, mult: 1.75, par: 420, name: '8 × 8', blurb: 'Big family'},
    {k: '9', n: 9, mult: 2,    par: 600, name: '9 × 9', blurb: 'Whole village'}];
  var AGE_MAP = {'4-5': '5', '6-7': '5', '8-9': '6', '10+': '8'};
  var HINTS = [3, 3, 3, 3, 1, 0], HELP = ['2 friends already sitting', '1 friend already sitting', 'No helpers', 'Think ahead: a blanket gets blocked', 'Two blankets share two rows', 'Sunset · no hearts · no help'];
  var TIME = ['morning', 'morning', 'morning', 'noon', 'noon', 'sunset'];
  var BUDS = ['Bo', 'Pip', 'Zuzu', 'Kiki', 'Momo', 'Tiko', 'Nina', 'Kai', 'Lulu'];
  var MAP = '';   // picked map ('' = by age)
  var DR = null, quiet = 0, STRIP = null, MINI = {};
  var CSS = '\
#scr-play.mode-spots{--t1:#EAF7DF;--t2:#A9DC86;--tline:#2F6B2A;--tink:#1E3A16}\
#scr-play.mode-spots #board-wrap,#scr-play.mode-spots #palette,#scr-play.mode-spots #notes-btn,#scr-play.mode-spots #erase-btn{display:none!important}\
#scr-play:not(.mode-spots) .spo{display:none!important}\
.spots-wrap{position:relative;flex:none}\
#scr-play.mode-spots .arena:not(.side){justify-content:center}\
#scr-play.mode-spots .buddy{height:76px}\
#scr-play.mode-spots .arena.cramped .buddy{height:52px}\
.spots-wrap .sp-c{cursor:pointer}\
.spots-wrap .sp-c.bump{animation:spBump .3s}\
.spots-wrap .sp-c.hint::before{border-color:#FF7A00;box-shadow:0 0 0 3px #fff,0 0 0 6px rgba(255,122,0,.55),0 0 18px 8px rgba(255,200,69,.9)}\
.spots-wrap .sp-c.hint::after{content:"👆";position:absolute;right:-8%;bottom:-14%;font-size:calc(var(--cs)*.42);z-index:4;pointer-events:none;animation:spPoint .8s ease-in-out infinite alternate}\
@keyframes spPoint{from{transform:translate(0,0)}to{transform:translate(-12%,-12%)}}\
.spots-wrap .sp-seat.pop{animation:spSit .5s cubic-bezier(.3,1.6,.5,1)}\
.spots-wrap .sp-c.gone .sp-seat{animation:spGone .55s ease-in forwards}\
.spots-wrap.won .sp-seat{animation:spWave .9s ease-in-out var(--wd,0s) 2}\
@keyframes spBump{30%{transform:translateX(-3px)}70%{transform:translateX(3px)}}\
@keyframes spSit{0%{transform:translateY(-55%) scale(.6);opacity:.2}60%{transform:translateY(6%) scale(1.06,.92);opacity:1}100%{transform:none}}\
@keyframes spGone{0%{transform:none;opacity:1}100%{transform:translate(70%,-25%) rotate(14deg) scale(.7);opacity:0}}\
@keyframes spWave{0%,100%{transform:none}30%{transform:translateY(-14%) rotate(-6deg)}60%{transform:translateY(-6%) rotate(6deg)}}\
.tool.spo.on{background:#DFF7D8;box-shadow:inset 0 0 0 2px #2F8A3A}\
.tip-line.why{background:#FFF6D2;border:2px solid #FFC845;border-radius:12px;padding:6px 10px;opacity:1}\
.dg-photo{display:block;margin:6px auto 2px;border-radius:14px;box-shadow:0 3px 0 rgba(0,0,0,.12);background:#fff;padding:5px 5px 18px;max-width:100%}\
.dg-photo-cap{text-align:center;font:800 .8rem Nunito,sans-serif;opacity:.75;margin:-2px 0 6px}\
.sp-mini{display:grid;gap:1px;margin:4px auto;border-radius:5px;overflow:hidden;width:max-content;box-shadow:0 0 0 2px #4E9A3A}\
.sp-mini i{display:block}\
.sp-dcard{display:flex;align-items:center;gap:10px;flex-wrap:wrap;max-width:640px;margin:4px auto 12px;padding:10px 12px;border-radius:16px;background:linear-gradient(160deg,#FFF8DE,#FFEDB8);border:2px dashed #C9A54A;box-shadow:0 3px 0 rgba(0,0,0,.08);color:#4A3A12;box-sizing:border-box}\
.sp-dcard .dt{flex:1 1 200px;min-width:0}.sp-dcard .dh{font:700 1.05rem Fredoka,Nunito,sans-serif}.sp-dcard .df{font:700 .82rem Nunito,sans-serif;opacity:.85;margin-top:2px}\
.sp-dcard .btn{flex:0 0 auto}';
  function css(){ if(document.getElementById('spp-css')) return; var s = document.createElement('style'); s.id = 'spp-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- 🧾 setup page: 🗺️ maps 5–9 + 🎚️ the 6 levels (own progress, on this device until dg-3c) ---------- */
  function progKey(){ return 'sp_numbergrid_spots:' + (S.player || ''); }
  function prog(){   // 🧺 dg-3c: the 🏆 picnic-spots board (server) + the dg-3b device copy, whichever is further
    var loc = {unlocked: 0, best: []}; try{ var p = JSON.parse(localStorage.getItem(progKey()) || '{}'); loc = {unlocked: p.unlocked || 0, best: p.best || []}; }catch(e){}
    var sv = (S.progressSpots || {})[S.player] || {}, best = [];
    for(var i = 0; i < 6; i++){ var a = loc.best[i], b = sv.best && sv.best[i]; best[i] = b && b.score >= ((a && a.score) || 0) ? b : a; }
    return {unlocked: Math.max(loc.unlocked, sv.unlocked || 0), best: best};
  }
  function saveProg(p){ try{ localStorage.setItem(progKey(), JSON.stringify(p)); }catch(e){} }
  function canPlay(i){ var p = prog(); if(i === 5) return p.unlocked >= 5; if(i === 4) return p.unlocked >= 4; return i <= Math.max(p.unlocked, AGE_START[S.age] || 0); }
  function mapOf(k){ for(var i = 0; i < MAPS.length; i++) if(MAPS[i].k === String(k)) return MAPS[i]; return MAPS[0]; }
  function curMap(){ return mapOf(MAP || AGE_MAP[S.age] || '5'); }
  function setMap(k){ MAP = MAPS.some(function(m){ return m.k === k; }) ? k : ''; }
  function levelFor(i, k){ var D = LEVELS[i], M = k == null ? curMap() : mapOf(k);
    return {name: D.name, emoji: D.emoji, hints: HINTS[i], hardcore: i === 5, n: M.n, map: M.k, mapName: M.name, mult: M.mult, par: Math.round(M.par * DIFF_PAR[i]), base: DIFF_BASE[i], time: TIME[i]}; }
  function mini(n){
    if(!MINI[n]){ var B = Spots.make({n: n, level: 0, seed: 7 + n}), px = n >= 8 ? 6 : 9, h = '';
      for(var i = 0; i < n * n; i++){ var cl = SpotsView.CLOTH[B.reg[i] % SpotsView.CLOTH.length]; h += '<i style="width:' + px + 'px;height:' + px + 'px;background:' + cl.c + '"></i>'; }
      MINI[n] = '<div class="sp-mini" style="grid-template-columns:repeat(' + n + ',' + px + 'px)">' + h + '</div>'; }
    return MINI[n];
  }
  function bestHtml(p, i){ var b = (p.best || [])[i]; if(!b || !b.score) return '<div class="best none">No score yet</div>'; return '<div class="best"><span>🏆 ' + Number(b.score).toLocaleString() + '</span>' + (b.timeSec ? '<span>⏱ ' + fmt(b.timeSec * 1000) + '</span>' : '') + '<span>' + '⭐'.repeat(b.stars || 0) + '</span></div>'; }
  var DAILY_N = [7, 6, 6, 6, 6, 7, 7];   // Sun … Sat: today's picnic size (🔦 Intermediate, the same lawn for the whole family)
  function today(){ var d = S.spotsDay && S.spotsDay.today; if(d) return d; var t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  function dailyN(day){ return DAILY_N[new Date(day + 'T12:00:00Z').getUTCDay()]; }
  function famLine(){ var f = (S.spotsDay && S.spotsDay.fam) || []; return f.length ? f.map(function(x){ return '✅ ' + x.name + ' ' + fmt(x.t * 1000); }).join(' · ') : 'Nobody has played it yet — be the first!'; }
  function runOf(){ return ((S.spotsDay && S.spotsDay.runs) || {})[S.player] || 0; }
  function doneToday(){ return ((S.spotsDay && S.spotsDay.fam) || []).some(function(x){ return x.name === S.player; }); }
  function dailyCard(){
    var c = $('sp-daily'); if(!c){ c = document.createElement('div'); c.id = 'sp-daily'; c.className = 'sp-dcard'; var h = $('map-head'); h.parentNode.insertBefore(c, h); }
    var day = today(), n = dailyN(day), run = runOf(), done = doneToday();
    c.innerHTML = '<div style="font-size:2rem">🌟</div><div class="dt"><div class="dh">Today’s picnic · ' + n + ' × ' + n + ' · 🔦</div><div class="df">' + UI.esc(famLine()) + '</div>' +
      '<div class="df">📅 ' + (run ? 'Your picnic streak: ' + run + ' day' + (run === 1 ? '' : 's') + (done ? ' ✅' : ' — play today to keep it!') : 'Play every day to start a streak') + '</div></div>' +
      '<button class="btn sp-btn ' + (done ? 'sp-secondary' : 'sp-primary') + '" id="sp-daily-go" data-sound="pop">' + (done ? '🔁 Play again' : '▶ Play today’s') + '</button>';
    c.classList.remove('hidden'); $('sp-daily-go').onclick = function(){ start(2, null, day); };
  }
  function renderSetup(onLevel){
    css(); dailyCard();
    var box = $('map-list'), cur = curMap().k;
    box.innerHTML = MAPS.map(function(M){ return '<button class="mapc' + (M.k === cur ? ' on' : '') + '" data-k="' + M.k + '" data-sound="tap"><div class="nm">' + M.name + '</div>' + mini(M.n) + '<div class="sub">' + M.blurb + '</div><div class="x">×' + M.mult + '</div></button>'; }).join('');
    box.querySelectorAll('.mapc').forEach(function(b){ b.onclick = function(){ MAP = b.dataset.k; savePrefs(); renderLevels(); }; });
    var lv = $('level-list'), p = prog(), rec = AGE_START[S.age]; lv.innerHTML = '';
    LEVELS.forEach(function(D, i){ var L = levelFor(i), open = canPlay(i), done = p.unlocked > i, b = document.createElement('button');
      b.className = 'pick lvl' + (open ? '' : ' locked') + (i === rec && open ? ' recommended' : '') + (L.hardcore ? ' hardcore' : ''); b.setAttribute('data-sound', open ? 'pop' : 'none');
      b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (done ? '<span class="badge">🏅</span>' : open ? '' : '<span class="badge">🔒</span>') +
        '<div class="big">' + L.emoji + '</div><div class="nm">' + L.name + '</div>' + mini(L.n) + '<div class="learn">' + L.n + ' friends · ' + HELP[i] + '</div>' +
        '<div class="lives">' + (L.hardcore ? '💀 ✅ Submit at the end · ×3' : '❤️❤️❤️ · 💡 ' + L.hints + (i < 3 ? ' · 🧹 auto-✖' : '')) + '</div>' +
        '<div class="sub">' + (L.hardcore && !open ? '🔒 Beat Extreme to open 💀 Hardcore' : L.time === 'sunset' ? '🏮 Sunset picnic' : L.time === 'noon' ? '☀️ Afternoon' : '🌅 Morning') + '</div>' + (L.mult > 1 ? '<div class="lives">🗺️ ' + L.mapName + ' · ×' + L.mult + ' points</div>' : '') + bestHtml(p, i);
      b.onclick = function(){ if(!open){ UISound.play('error'); UI.toast(i === 5 ? 'Beat Extreme to open 💀 Hardcore' : i === 4 ? 'Pass Hard to unlock Extreme!' : 'Pass the level before to unlock it'); return; } onLevel(i); };
      b.dataset.i = i; lv.appendChild(b); });
  }

  /* ---------- 🧑‍🤝‍🧑 who sits: your own Avatar first, then the family, then guests ---------- */
  function avOf(name){ return (S.avatars && S.avatars[name]) || defaultAvatar(name); }
  function owners(n, R){
    var fam = (S.players || []).map(function(p){ return p.Name; }).filter(function(x){ return x && x !== S.player; });
    for(var i = fam.length - 1; i > 0; i--){ var j = Math.floor(R() * (i + 1)), t = fam[i]; fam[i] = fam[j]; fam[j] = t; }
    var who = [S.player || 'You'].concat(fam).concat(BUDS.filter(function(b){ return fam.indexOf(b) < 0 && b !== S.player; })).slice(0, n);
    var order = []; for(i = 0; i < n; i++) order.push(i); for(i = n - 1; i > 0; i--){ j = Math.floor(R() * (i + 1)); t = order[i]; order[i] = order[j]; order[j] = t; }
    return order.map(function(k){ return who[k]; });   // blanket g → name
  }
  function whose(g){ return G.own[g] === S.player ? 'your' : G.own[g] + '’s'; }

  /* ---------- ▶ start / restart ---------- */
  function start(lvl, again, daily){
    css(); clearInterval(timerId); hideResult(); coverOff(); setTimeout(cheerMount, 0);
    daily = daily || (again && again.daily) || '';
    var L = daily ? levelFor(lvl, String(dailyN(daily))) : levelFor(lvl), seed = again ? again.B.seed : daily ? Spots.seedOf('picnic|' + daily) : Math.floor(Math.random() * 4294967296);
    var B = again ? again.B : Spots.make({n: L.n, level: lvl, seed: seed});
    if(!B){ UI.toast('Could not lay out the picnic — try again', 'err'); return; }
    var n = B.n, R = Spots.rng(seed ^ 0x5bd1e995), own = again ? again.own : owners(n, R);
    G = {spots: true, lvl: lvl, L: L, n: n, B: B, own: own, face: own.map(function(nm, g){ return SpotsView.face(avOf(nm), nm, 112); }),
      marks: new Array(n * n).fill(0), hearts: L.hardcore ? null : 3, hints: L.hints, hintsUsed: (again && again.hintsUsed) || 0, mistakes: (again && again.mistakes) || 0, undo: [],
      auto: lvl < 3, hint: -1, clash: [], gone: -1, over: false, t0: again ? again.t0 : performance.now(), paused: false, pausedAt: 0, pausedTotal: again ? again.pausedTotal : 0, tries: again ? again.tries + 1 : 1, cs: 0, V: null, daily: daily};
    var sp = $('scr-play'); sp.classList.add('mode-spots'); sp.classList.remove('theme-pic');
    ['--t1', '--t2', '--tline', '--tink'].forEach(function(k){ sp.style.removeProperty(k); });
    BAR.level(daily ? '🌟 Today’s picnic · ' + L.mapName : '🧺 ' + L.emoji + ' ' + L.name + ' · ' + L.mapName, L.hardcore ? 'hc' : ''); BAR.hide('miss', true); BAR.time(elapsed() / 1000);
    if(L.hardcore) BAR.hide('lives', true); else BAR.lives(G.hearts, false);
    paintVoice();
    $('hint-btn').classList.toggle('hidden', !L.hints); $('submit-btn').classList.toggle('hidden', !L.hardcore);
    $('sp-auto').classList.toggle('hidden', lvl < 3 || L.hardcore);
    $('spots-wrap').innerHTML = ''; showScreen('play'); BAR.fit(); layout(); hud();
    requestAnimationFrame(function(){ if(G && G.spots) layout(); });
    timerId = setInterval(hud, 500); STRIP = null; buddyStart();
    var line = 'Seat ' + n + ' friends: 1 per blanket · row · column · nobody touching!';
    showBanner(L.hardcore ? '💀 Sunset picnic: no hearts, no help — seat everyone, then ✅ Submit!' : again ? '🔁 Same lawn — you can do it!' : daily ? '🌟 Today’s picnic — the same lawn for the whole family!' : line, L.hardcore ? 'bad' : 'gold');
    say(L.hardcore ? 'Sunset picnic. Seat everyone, then submit.' : 'Seat every friend. One on each blanket, row and column. Nobody touching.');
    tip('👆 Tap grass = ✖ keep clear · tap ✖ = the blanket’s owner sits · tap again = clear' + (lvl < 3 ? '' : ' · drag = ✖ many'));
  }
  function retry(){ var g = G; if(!g || !g.spots) return; start(g.lvl, g); }

  /* ---------- 📐 layout: the lawn as big as the screen allows, the strip + tools under it (or beside it, sideways) ---------- */
  function layout(){
    if(!G || !G.spots) return;
    var ar = $('arena'), side = $('side-col'), W = ar.clientWidth, H = ar.clientHeight, n = G.n, sideways = W > H * 1.1;
    ar.classList.toggle('side', sideways);
    var acs = getComputedStyle(ar), pad = (parseFloat(acs.paddingTop) || 0) + (parseFloat(acs.paddingBottom) || 0), room;
    if(sideways){ side.style.width = Math.max(220, Math.min(320, Math.round(W * 0.3))) + 'px'; room = Math.min(H - pad - 10, W - side.offsetWidth - 40); }
    else { side.style.width = Math.min(W - 16, 620) + 'px'; ar.classList.remove('cramped'); room = Math.min(W - 16, H - pad - side.offsetHeight - 14); if(room < W * 0.8 && W <= 759){ ar.classList.add('cramped'); room = Math.min(W - 16, H - pad - side.offsetHeight - 14); } }
    var cs = Math.max(24, Math.min(100, Math.floor(room / (n + 0.46))));
    if(cs !== G.cs || !G.V || !G.V.lawn.isConnected){ G.cs = cs; mount(); }
  }
  function mount(){
    var host = $('spots-wrap'); host.innerHTML = '';
    G.V = SpotsView.mount(host, G.B, {cs: G.cs, time: G.L.time, face: function(g){ return G.face[g]; }});
    var lawn = G.V.lawn;
    lawn.addEventListener('pointerdown', down); lawn.addEventListener('pointermove', move); lawn.addEventListener('pointerup', up); lawn.addEventListener('pointercancel', abort);
    lawn.addEventListener('lostpointercapture', function(e){ if(DR && DR.pid === e.pointerId) up(e); });
    lawn.addEventListener('contextmenu', function(e){ e.preventDefault(); var i = cellAt(e.clientX, e.clientY); if(i >= 0 && performance.now() - quiet > 80) seat(i); });
    paint();
  }

  /* ---------- 🖌️ paint ---------- */
  function seats(extra){ var out = (G.B.given || []).slice(); G.marks.forEach(function(m, i){ if(m === 2) out.push(i); }); if(extra != null && out.indexOf(extra) < 0) out.push(extra); return out; }
  function autoCells(){ if(!G.auto) return []; var on = {}, out = []; seats().forEach(function(s){ Spots.shadow(G.n, G.B.reg, s).forEach(function(j){ if(!on[j] && !G.marks[j] && (G.B.given || []).indexOf(j) < 0){ on[j] = 1; out.push(j); } }); }); return out; }
  function paint(pop){
    if(!G || !G.V) return;
    G.V.paint(G.marks, {auto: autoCells(), clash: G.clash, hint: G.hint});
    if(pop != null){ var c = G.V.cell(pop), s = c && c.querySelector('.sp-seat'); if(s){ s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } }
    G.V.cells.forEach(function(c, i){ c.classList.toggle('gone', i === G.gone); });
    $('sp-undo').disabled = !G.undo.length || G.over;
    var au = $('sp-auto'); au.textContent = '🧹 Auto-✖: ' + (G.auto ? 'on' : 'off'); au.classList.toggle('on', G.auto);
    hud();
  }
  function hud(){
    if(!G || !G.spots) return;
    BAR.time(elapsed() / 1000);
    var left = G.n - seats().length; BAR.count('cells', '🧺', left, 'Friends still to seat');
    if(G.hearts != null) BAR.lives(G.hearts, G.hearts === 1);
    var hb = $('hint-btn'); hb.textContent = '💡 Hint (' + G.hints + ')'; hb.disabled = G.hints <= 0 || G.over;
    if(G.L.hardcore) $('submit-btn').disabled = left > 0 || G.over;
    if(lockHandle){ var l = lockHandle.remainingMs(); BAR.left(l, l < 120000); }
  }
  function tip(t, why){ var e = $('tip-line'); e.textContent = t; e.classList.toggle('why', !!why); }

  /* ---------- 👆 taps · ✋ drags (dg-2 drag guard: one finger, capture, abort on pause / leave) ---------- */
  function cellAt(x, y){ var el = document.elementFromPoint(x, y), c = el && el.closest && el.closest('.spots-wrap .sp-c'); return c ? Number(c.dataset.i) : -1; }
  function down(e){
    if(!G || !G.spots || G.over || G.paused || G.busy || e.button > 0) return;
    if(DR){ if(DR.pid !== e.pointerId) return; abort(); }
    var i = cellAt(e.clientX, e.clientY); if(i < 0) return;
    DR = {pid: e.pointerId, i0: i, last: i, moved: false, wipe: G.marks[i] === 1, ch: []};
    try{ G.V.lawn.setPointerCapture(e.pointerId); DR.cap = true; }catch(err){}
    e.preventDefault();
  }
  function move(e){
    if(!DR || DR.pid !== e.pointerId) return;
    var i = cellAt(e.clientX, e.clientY); if(i < 0 || i === DR.last) return;
    if(!DR.moved){ DR.moved = true; brush(DR.i0); }
    DR.last = i; brush(i);
  }
  function brush(i){
    if((G.B.given || []).indexOf(i) >= 0) return;
    var m = G.marks[i], to = DR.wipe ? (m === 1 ? 0 : m) : (m === 0 ? 1 : m);
    if(to === m) return; DR.ch.push([i, m, to]); G.marks[i] = to; if(G.hint === i) G.hint = -1; paint();
    ngTone(DR.wipe ? 520 : 680, 0.04, 'triangle', 0.06);
  }
  function up(e){
    if(!DR || DR.pid !== e.pointerId) return; var d = DR; DR = null; release(d);
    if(d.moved){ quiet = performance.now(); if(d.ch.length){ G.undo.push(d.ch); tip(d.wipe ? '🧽 Cleared ' + d.ch.length + ' ✖' : '✖ Kept ' + d.ch.length + ' spots clear'); } paint(); return; }
    if(performance.now() - quiet > 80) tap(d.i0);
  }
  function release(d){ if(d && d.cap){ try{ if(G && G.V && G.V.lawn.hasPointerCapture(d.pid)) G.V.lawn.releasePointerCapture(d.pid); }catch(err){} } }
  function abort(){ var d = DR; DR = null; if(d){ release(d); if(d.moved && d.ch.length && G && G.spots){ G.undo.push(d.ch); paint(); } } }
  function bump(i, text){ var c = G.V.cell(i); if(c){ c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); } ngTone(330, 0.09, 'triangle', 0.12); if(text) tip(text); }
UISound.need && UISound.need(['page', 'body', 'win']);
  function tap(i){
    if(!G || !G.spots || G.over || G.paused || G.busy) return;
    var B = G.B, g = B.reg[i];
    if((B.given || []).indexOf(i) >= 0){ bump(i, G.own[g] === S.player ? '🧺 You came early — your seat is fixed.' : '🧺 ' + G.own[g] + ' came early — their seat is fixed.'); return; }
    var m = G.marks[i];
    if(m === 0){
      if(autoCells().indexOf(i) >= 0){ bump(i, '🧹 This spot is kept clear: ' + clearWhy(i) + '. Tap a bright grass spot.'); return; }
      set(i, 1); if(!snd('pen.scratch', '', {v: .6, rate: 1.1})) ngTone(620, 0.05, 'triangle', 0.08); return;
    }
    if(m === 1){ seat(i); return; }
    set(i, 0); if(!snd('cloth', '', {v: .4})) ngTone(440, 0.05, 'sine', 0.06); STRIP = null;
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function clearWhy(i){   // who keeps this spot clear (for the bump line)
    var n = G.n, r = (i / n) | 0, c = i % n, B = G.B, s = seats();
    for(var k = 0; k < s.length; k++){ var a = s[k], ra = (a / n) | 0, ca = a % n, nm = G.own[B.reg[a]] === S.player ? 'you' : G.own[B.reg[a]];
      if(B.reg[a] === B.reg[i]) return nm + (nm === 'you' ? ' already sit' : ' already sits') + ' on this blanket';
      if(ra === r) return nm + ' already ' + (nm === 'you' ? 'have' : 'has') + ' this row';
      if(ca === c) return nm + ' already ' + (nm === 'you' ? 'have' : 'has') + ' this column';
      if(Math.abs(ra - r) < 2 && Math.abs(ca - c) < 2) return 'it is right next to ' + (nm === 'you' ? 'you' : nm); }
    return 'a friend is too close';
  }
  function set(i, to){ var m = G.marks[i]; if(m === to) return; G.undo.push([[i, m, to]]); G.marks[i] = to; if(G.hint === i) G.hint = -1; G.clash = []; tip(''); paint(to === 2 ? i : null); }
  function seat(i){
    if(!G || !G.spots || G.over || G.paused || G.busy || (G.B.given || []).indexOf(i) >= 0 || G.marks[i] === 2) return;
    var g = G.B.reg[i], who = G.own[g];
    if(!G.L.hardcore){
      var bad = Spots.clashes(G.B, seats(i)).filter(function(x){ return x.cells.indexOf(i) >= 0; });
      if(bad.length){ grumble(i, bad[0]); return; }
    }
    set(i, 2); act(g, 'digitinct.sit', (who === S.player ? 'You sit' : who + ' sits') + ' down 🌼');
    snd('land.soft', '', {v: .7, delay: .3}); ngTone(392, 0.08, 'sine', 0.14, null, 0.3); ngTone(587, 0.1, 'sine', 0.1, null, 0.37);   /* 🔊 tu-2c: a friend sits down on the blanket */
    tip('🌼 ' + (who === S.player ? 'You are happy on your own blanket.' : who + ' is happy on their own blanket.'));
    cheerSay('goal');
    if(!G.L.hardcore && seats().length === G.n && Spots.isSolved(G.B, seats())) setTimeout(function(){ win(); }, 650);
  }
  var WHY = {row: 'same row', column: 'same column', blanket: 'same blanket', touch: 'too close'};
  function grumble(i, clash){
    var g = G.B.reg[i], who = G.own[g], other = clash.cells[0] === i ? clash.cells[1] : clash.cells[0], on = G.own[G.B.reg[other]];
    var prev = G.marks[i]; G.marks[i] = 2; G.clash = clash.cells.slice(); G.hearts--; G.mistakes++; G.hint = -1; G.busy = true;
    paint(i); act(g, 'digitinct.grumble', (who === S.player ? 'You' : who) + ': hmph! ' + WHY[clash.why] + ' as ' + (on === S.player ? 'you' : on) + ' 😣');
    ngTone(220, 0.16, 'sawtooth', 0.08, 150); cheerSay('miss');
    tip('😣 ' + (clash.why === 'touch' ? 'Too close to ' + (on === S.player ? 'you' : on) + ' — nobody may touch, not even corner to corner.' : clash.why === 'blanket' ? 'Only one friend per blanket.' : 'Only one friend per ' + clash.why + '.') + ' ❤️ −1');
    setTimeout(function(){ if(!G || !G.spots) return; G.gone = i; paint(); }, 520);
    setTimeout(function(){ if(!G || !G.spots) return; G.marks[i] = prev; G.clash = []; G.gone = -1; G.busy = false; paint(); if(G.hearts <= 0) lose(); }, 1100);
  }
  function undo(){
    if(!G || !G.spots || G.over || G.busy || !G.undo.length) return;
    var ch = G.undo.pop(); for(var k = ch.length - 1; k >= 0; k--) G.marks[ch[k][0]] = ch[k][1];
    G.hint = -1; G.clash = []; STRIP = null; tip('↩ Undone'); paint(); UISound.play('tap');
  }
  function toggleAuto(){ if(!G || !G.spots || G.L.hardcore || G.lvl < 3) return; G.auto = !G.auto; paint(); tip(G.auto ? '🧹 Auto-✖ on: spots round each friend fill with faint ✖' : '🧹 Auto-✖ off: you place every ✖ yourself'); }

  /* ---------- 💡 hint: ONE forced cell + the reason line ---------- */
  function hint(){
    if(!G || !G.spots || G.over || G.hints <= 0) return;
    var mm = G.marks.slice(); autoCells().forEach(function(j){ mm[j] = 1; });
    var h = Spots.hint(G.B, mm); if(!h){ UI.toast('Everyone is sitting already!'); return; }
    G.hints--; G.hintsUsed++; G.hint = h.cell;
    var line = Spots.why(G.B, h); Spots.COLOURS.forEach(function(c, g){ if(g < G.n) line = line.split('the ' + c + ' blanket').join(whose(g) + ' ' + c + ' blanket'); });
    line = line.charAt(0).toUpperCase() + line.slice(1);
    var todo = h.kind === 'seat' ? ' 👉 Seat ' + (G.own[G.B.reg[h.cell]] === S.player ? 'yourself' : G.own[G.B.reg[h.cell]]) + ' on the glowing spot.' : h.kind === 'oops' ? '' : ' 👉 Put ✖ on the glowing spot.';
    tip('💡 ' + line + todo, true); say(line); paint(); snd('ui.ask', 'pop', {v: .5});
  }

  /* ---------- ✅ 💀 submit · 🏁 win · 💔 lose ---------- */
  function submit(){
    if(!G || !G.spots || G.over || !G.L.hardcore) return;
    var s = seats(); if(s.length < G.n){ UISound.play('error'); showBanner('Seat all ' + G.n + ' friends first!', 'bad'); return; }
    if(Spots.isSolved(G.B, s)){ win(); return; }
    var bad = {}; Spots.clashes(G.B, s).forEach(function(x){ x.cells.forEach(function(c){ bad[c] = 1; }); });
    G.clash = Object.keys(bad).map(Number); paint(); lose(G.clash.length);
  }
  function stars(secs){ var st = G.mistakes === 0 && G.hintsUsed === 0 && secs <= G.L.par ? 3 : G.mistakes <= 1 && G.hintsUsed <= 1 ? 2 : 1; return G.hintsUsed ? Math.min(st, 2) : st; }
  function win(){
    if(!G || G.over) return; abort();
    var g = G, L = g.L, secs = Math.max(1, Math.round(elapsed() / 1000)), st = stars(secs);
    var score = Math.round(Math.max(50, L.base + Math.max(0, L.par - secs) * (g.lvl + 1) * 2 - g.mistakes * 50 - g.hintsUsed * 100) * (L.hardcore ? 3 : 1) * L.mult);
    g.over = true; clearInterval(timerId); g.hint = -1; paint();
    var p = prog(), b = p.best[g.lvl]; if(!g.daily){ p.unlocked = Math.max(p.unlocked, g.lvl + 1); if(!b || score > b.score) p.best[g.lvl] = {score: score, timeSec: secs, stars: st}; saveProg(p); }
    var run = g.daily ? (doneToday() ? runOf() : runOf() + 1) : 0;
    save(g, {timeSec: secs, stars: st, score: score, theme: g.daily ? '🌟 Daily Picnic · ' + g.daily : '🗺️ ' + L.mapName + ' · ' + L.time, cleared: !g.daily,
      stats: {solved: 1, perfect: g.mistakes === 0 && g.hintsUsed === 0 ? 1 : 0, friends: g.n, daily: g.daily ? 1 : 0, streak: run, grumbles: g.mistakes, rounds: 1}}, secs, run);
    var wrap = $('spots-wrap'); wrap.classList.add('won'); g.V.cells.forEach(function(c, k){ c.style.setProperty('--wd', ((((k / g.n) | 0) + k % g.n) * 0.05).toFixed(2) + 's'); });
    STRIP = {all: true, t0: performance.now() / 1000, label: 'Everyone is happy! 🌞'};
    cheerEnd(true); party('🧺 Picnic perfect, ' + S.player + '!'); say('Picnic perfect! Everyone is happy.'); confetti(['🌼', '🧺', '🌸', '⭐', '🍉', '🥪'], 40); snd('win.string', 'success');
    setTimeout(function(){
      if(G !== g) return;
      var next = g.lvl < 5 && !g.daily;
      GF.result({wrap: $('result'), card: $('result-card'), win: true, icon: g.daily ? '🌟' : st === 3 ? '💯' : '🧺', title: g.daily ? 'Today’s picnic done!' : st === 3 ? 'Picnic perfect!' : 'Everyone is seated!',
        sub: g.daily ? '📅 Picnic streak: ' + run + ' day' + (run === 1 ? '' : 's') + ' · ' + famLine() : st < 3 ? (secs > L.par ? '⏱ Seat everyone within ' + fmt(L.par * 1000) + ' for 3 stars. ' : '') + (g.mistakes ? 'No grumbles = more stars. ' : '') + (g.hintsUsed ? 'Fewer 💡 hints = more stars.' : '') : '',
        stars: st, score: score, best: b && b.score >= score ? 'Your best here: 🏆 ' + Number(b.score).toLocaleString() : null,
        stats: [['⏱', fmt(secs * 1000)]].concat(L.hardcore ? [['💀', '×3']] : [['❤️', g.hearts + ' left']], [['💡', g.hintsUsed + ' hints']], [['🗺️', L.mapName]]),
        buddy: {name: S.player, av: avOf(S.player)}, confetti: false, save: 'Saving your picnic…',
        levels: function(){ backToMenu(); }, levelsText: '🎚️ Levels', again: function(){ start(g.lvl, null, g.daily); }, againText: g.daily ? '🔁 Play again' : '🔁 New lawn',
        next: next ? function(){ start(g.lvl + 1); } : null, nextText: g.lvl === 4 ? '💀 Try Hardcore ▶' : 'Next level ▶'});
      [['btn-levels', 'b-menu'], ['btn-again', 'b-again'], ['btn-next', 'b-next']].forEach(function(x){ var e = $(x[0]); if(e) e.id = x[1]; });
      photo(g); cheerFaces();
    }, 1900);
  }
  function lose(wrong){
    if(!G || G.over) return; abort();
    var g = G; g.over = true; clearInterval(timerId); paint(); cheerEnd(false); UISound.play('error');
    say(g.L.hardcore ? 'Not quite. Some friends are unhappy.' : 'Picnic is over. Try this lawn again!');
    setTimeout(function(){
      if(G !== g) return;
      GF.result({wrap: $('result'), card: $('result-card'), win: false, icon: g.L.hardcore ? '💀' : '💔', title: g.L.hardcore ? '💀 Sunset picnic over!' : 'Picnic’s over!',
        sub: g.L.hardcore ? '😣 ' + wrong + ' friends are unhappy (shown in red). Hardcore needs everyone happy!' : 'Too many grumbles. Try this lawn again? Your time keeps going.',
        stars: null, stats: [['⏱', fmt(elapsed())], ['🗺️', g.L.mapName]], buddy: {name: S.player, av: avOf(S.player)},
        levels: function(){ backToMenu(); }, levelsText: '🎚️ Levels', again: g.L.hardcore ? function(){ start(g.lvl); } : function(){ retry(); }, againText: g.L.hardcore ? '🔁 New lawn' : '🔁 Try this lawn again',
        extra: g.L.hardcore ? [{text: '👀 Look at it', fn: function(){ hideResult(); }, id: 'b-look'}] : [{text: '🆕 New lawn', fn: function(){ start(g.lvl); }, id: 'b-newlawn'}]});
      [['btn-levels', 'b-menu'], ['btn-again', 'b-again']].forEach(function(x){ var e = $(x[0]); if(e) e.id = x[1]; });
    }, g.L.hardcore ? 900 : 600);
  }

  /* ---------- 💾 save to the 🏆 picnic-spots board (dg-3c) — same flow as Fill: retry once, else the pending list ---------- */
  function save(g, extra, secs, run, tries){
    var name = S.player, idx = g.lvl; tries = tries || 0;
    if(g.daily){ var f = (S.spotsDay = S.spotsDay || {today: g.daily, fam: [], runs: {}}); f.fam = (f.fam || []).filter(function(x){ return x.name !== name || x.t <= secs; });
      if(!f.fam.some(function(x){ return x.name === name; })) f.fam.push({name: name, t: secs, stars: extra.stars}); f.fam.sort(function(a, b){ return a.t - b.t; }); (f.runs = f.runs || {})[name] = run; }
    try{ google.script.run.withSuccessHandler(function(res){
        var cur = (S.progressSpots = S.progressSpots || {})[name] || {}, best = (cur.best || []).slice(); if(res.best) best[idx] = res.best;
        S.progressSpots[name] = {unlocked: res.unlocked, tokens: res.tokens, best: best}; flushPending(); putNote(saveText(res));
      }).withFailureHandler(function(){
        if(tries < 1){ setTimeout(function(){ save(g, extra, secs, run, tries + 1); }, 1200); return; }
        writePending(readPending().concat([{g: 'picnic-spots', name: name, lvl: idx, extra: extra}])); putNote('⚠️ Could not save yet — it will be sent again next time.');
      }).saveLevelResult('picnic-spots', name, idx, extra); }catch(e){}
  }

  /* ---------- 🎬 the strip (the bench canvas): the friend who just moved, acting on their blanket ---------- */
  function act(g, key, label){ STRIP = {g: g, key: key, label: label, t0: performance.now() / 1000, run: null}; }
  function who(name){ return {name: name, av: avOf(name), dir: 1}; }
  function blanket(c, x, y, w, h, cl){ c.fillStyle = cl.c; c.strokeStyle = cl.d; c.lineWidth = 1.5; c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, h, 6); else c.rect(x, y, w, h); c.fill(); c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]); }
  function drawWho(c, name, key, x, y, k, t, run){
    try{ if(run){ var F = run.at(t); Acting.draw(c, who(name), x, y, k, F, {t: t}); return; } Acting.draw(c, who(name), x, y, k, key, {t: t}); }
    catch(e){ try{ drawAvatar(c, {name: name, av: avOf(name), dir: 1}, x, y, k, {t: t}); }catch(x2){} }
  }
  function strip(c, w, h, t){
    if(!G || !G.spots) return;
    var grd = c.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(255,255,255,.35)'); grd.addColorStop(1, 'rgba(120,190,80,.45)'); c.fillStyle = grd; c.fillRect(0, 0, w, h);
    var k = (h - 8) / 100, base = h - 4, txt = '', S2 = STRIP;
    if(S2 && S2.all){   // 🌞 solved: everyone stretches, one after another
      var n = G.n, step = Math.min(w / n, 64), x0 = (w - step * n) / 2 + step / 2, kk = Math.min(k * 1.1, step / 46);
      for(var g = 0; g < n; g++){ var cl = SpotsView.CLOTH[g % SpotsView.CLOTH.length]; blanket(c, x0 + g * step - step * 0.42, base - 7, step * 0.84, 8, cl);
        S2['r' + g] = S2['r' + g] || (window.Acting ? Acting.play(who(G.own[g]), 'digitinct.stretch', {t0: S2.t0 + g * 0.12}) : null);
        drawWho(c, G.own[g], 'digitinct.p.sit', x0 + g * step, base, kk, t, S2['r' + g]); }
      return;
    }
    var name = S.player, g2 = -1, key = 'digitinct.p.sit', run = null;
    if(S2 && t - S2.t0 < 2.4){ g2 = S2.g; name = G.own[g2]; if(!S2.run && window.Acting) S2.run = Acting.play(who(name), S2.key, {t0: S2.t0}); run = S2.run; txt = S2.label; }
    else { for(var q = 0; q < G.n; q++) if(G.own[q] === S.player) g2 = q; txt = '🧺 ' + seats().length + ' / ' + G.n + ' friends seated'; }
    var cx = Math.min(w * 0.22, 80), cl2 = SpotsView.CLOTH[(g2 < 0 ? 0 : g2) % SpotsView.CLOTH.length];
    blanket(c, cx - 30, base - 8, 60, 9, cl2);
    if(!(S2 && S2.key === 'digitinct.grumble' && t - S2.t0 > 1.0)) drawWho(c, name, key, cx, base, k, t, run);
    c.font = '800 13px Nunito, SPThai, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#1E3A16';
    var tx = cx + 44, maxW = w - tx - 8, words = txt.split(' '), lines = [''], li = 0;
    words.forEach(function(wd){ var tryL = lines[li] ? lines[li] + ' ' + wd : wd; if(c.measureText(tryL).width > maxW && lines[li]){ lines.push(wd); li++; } else lines[li] = tryL; });
    lines = lines.slice(0, 3); var lh = 15, y0 = h / 2 - (lines.length - 1) * lh / 2; lines.forEach(function(l, i){ c.fillText(l, tx, y0 + i * lh); });
  }

  /* ---------- 📸 the group photo on the result card ---------- */
  function photo(g){
    var card = $('result-card'), at = card && card.querySelector('.res-btns'); if(!at || !window.Acting) return;
    var W = Math.min(330, card.clientWidth - 40), H = 132, dpr = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
    cv.className = 'dg-photo'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var capt = document.createElement('div'); capt.className = 'dg-photo-cap'; capt.textContent = '📸 ' + (g.daily ? 'Today’s picnic' : 'Our picnic') + ' · ' + new Date().toLocaleDateString();
    at.parentNode.insertBefore(cv, at); at.parentNode.insertBefore(capt, at);
    var n = g.n, t0 = performance.now() / 1000 + 0.3, runs = g.own.map(function(nm, i){ return Acting.play(who(nm), 'digitinct.photo', {t0: t0 + (i % 3) * 0.04}); });
    var step = (W - 20) / n, k = Math.min((H - 22) / 112, step / 40), c = cv.getContext('2d'), flashAt = t0 + 0.38, shot = false;
    (function loop(){
      if(!cv.isConnected || $('result').classList.contains('hidden')) return; requestAnimationFrame(loop);
      var t = performance.now() / 1000; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      var sky = c.createLinearGradient(0, 0, 0, H); var sun = g.L.time === 'sunset'; sky.addColorStop(0, sun ? '#FFC39A' : '#CFEFFF'); sky.addColorStop(0.62, sun ? '#F7A3B5' : '#EAF8FF'); sky.addColorStop(0.63, '#8CCF63'); sky.addColorStop(1, '#64AE47'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      g.own.forEach(function(nm, i){ var x = 10 + step * (i + 0.5), cl = SpotsView.CLOTH[i % SpotsView.CLOTH.length]; blanket(c, x - step * 0.46, H - 16, step * 0.92, 10, cl); drawWho(c, nm, 'digitinct.p.peace', x, H - 10, k, t, runs[i]); });
      if(t > flashAt && t < flashAt + 0.35){ c.fillStyle = 'rgba(255,255,255,' + (1 - (t - flashAt) / 0.35).toFixed(2) + ')'; c.fillRect(0, 0, W, H); if(!shot){ shot = true; ngTone(1800, 0.03, 'square', 0.06); ngTone(900, 0.05, 'square', 0.05, null, 0.04); } }
    })();
  }

  /* ---------- ⌨️ keys ---------- */
  function key(e){
    if(!G || !G.spots || G.over) return;
    var k = e.key;
    if(k === 'h' || k === 'H'){ hint(); e.preventDefault(); }
    else if(k === 'Backspace' || k === 'z' || k === 'Z' || k === 'u' || k === 'U'){ undo(); e.preventDefault(); }
    else if(k === 'Enter' && G.L.hardcore){ submit(); e.preventDefault(); }
  }
  function off(){ abort(); var sp = $('scr-play'); if(sp) sp.classList.remove('mode-spots'); var w = $('spots-wrap'); if(w){ w.innerHTML = ''; w.classList.remove('won'); } STRIP = null; }

  return {MAPS: MAPS, AGE_MAP: AGE_MAP, version: 'dg-3c', daily: function(){ start(2, null, today()); }, dailyN: dailyN, today: today, css: css, renderSetup: renderSetup, canPlay: canPlay, levelFor: levelFor, curMap: curMap, setMap: setMap, map: function(){ return MAP; },
    prog: prog, start: start, retry: retry, layout: layout, hud: hud, tap: tap, seat: seat, undo: undo, hint: hint, submit: submit, toggleAuto: toggleAuto,
    abort: abort, key: key, strip: strip, off: off, seats: seats, autoCells: autoCells, win: win};
})();
