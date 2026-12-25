
(function(){
'use strict';
function make(o){
  const E = window.StackIt3DEngine, T = o.T, hud = o.hud, cam = o.cam, cv = o.canvas; let R = null, JOBS = [], CARD = null;
  const prop = (id, st, k) => { try { if(o.prop) o.prop(id, st, k); } catch(e){} }, say = (t, s) => o.tip(t, s || 3), snd = k => { try { UISound.play(k); } catch(e){} };
  /* 🔊 snd-7: a job sounds like its own thing */
  const did = (...a) => { try { UISound.did && UISound.did(...a); } catch(e){} };
  function work(id){ if(id === 'valve' || id === 'bellows') did('turn', 'metal', {size: 0.4, or: 'pop'}); else if(id === 'crack') did('put', 'paper', {size: 0.3, or: 'pop'}); else if(id === 'bucket' || id === 'trickle') did('splash', 'water', {size: 0.4, or: 'pop'}); else if(id === 'vent' || id === 'funnel' || id === 'glyph') did('put', 'stone', {size: 0.4, or: 'pop'}); else if(id === 'levers') did('turn', 'wood', {size: 0.4, or: 'pop'}); else snd('pop'); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  function start(r){ stop(); R = r; JOBS = E.questPlan(R.p).map(j => Object.assign({}, j, {q: E.QUESTS[R.p.roomId].find(x => x.id === j.id), state: 'wait', life: E.QUEST_LIFE})); }
  function stop(){ JOBS.forEach(j => j.el && j.el.remove()); JOBS = []; close(); prop(null, 'off'); }
  function close(){ if(CARD){ CARD.el.remove(); CARD = null; } }
  /* 📍 the paper tag rides its spot in the room */
  const _v = new T.Vector3();
  function tick(dt){ if(!R) return;
    JOBS.forEach(j => { if(j.state === 'wait' && R.dz >= j.at && !R.done){ j.state = 'up'; j.el = document.createElement('button'); j.el.className = 'sq-tag'; j.el.setAttribute('data-sound', 'none');
        j.el.innerHTML = esc(j.q.icon + ' ' + j.q.name[R.lang === 'th' ? 1 : 0]) + '<i></i>'; j.el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); open(j.id); }); hud.appendChild(j.el); prop(j.id, 'up');
        say('❗ A job! ' + j.q.name[0] + ' to slow the ' + R.p.D.word[0] + ' down.', 4); snd('pop'); }
      if(j.state === 'up'){ if(!CARD || CARD.j !== j) j.life -= dt; if(j.life <= 0 || R.done){ j.state = 'gone'; j.el.remove(); prop(j.id, 'off'); return; }
        _v.set(j.q.at[0], j.q.at[1], j.q.at[2]).project(cam); const w = cv.clientWidth, h = cv.clientHeight;
        const hw = (j.el.offsetWidth || 160) / 2 + 8; j.el.style.left = Math.max(hw, Math.min(w - hw, (_v.x + 1) / 2 * w)) + 'px'; j.el.style.top = Math.max(110, Math.min(h - 150, (1 - _v.y) / 2 * h)) + 'px'; j.el.querySelector('i').style.transform = 'scaleX(' + Math.max(0, j.life / E.QUEST_LIFE) + ')'; } });
    if(CARD && CARD.tick) CARD.tick(dt);
    if(CARD && R.done) close(); }
  /* 🗒️ the card */
  function open(id){ const j = JOBS.find(x => x.id === id); if(!j || j.state !== 'up' || R.done) return; if(CARD) close(); const q = j.q, L = R.lang === 'th' ? 1 : 0;
    const el = document.createElement('div'); el.className = 'sq-card'; el.innerHTML = '<button class="x" aria-label="Close" data-sound="none">✕</button><h3>' + esc(q.icon + ' ' + q.name[L]) + '</h3><div class="hint">' + esc(q.hint) + '</div><div class="body"></div><div class="beats"></div>';
    el.addEventListener('pointerdown', e => e.stopPropagation()); hud.appendChild(el); CARD = {el, j, n: 0, need: q.type === 'tap' ? 4 : q.type === 'pick' ? 1 : q.type === 'dots' ? 4 : 3};
    el.querySelector('.x').onclick = () => { close(); };
    const body = el.querySelector('.body'), beats = () => { el.querySelector('.beats').textContent = '●'.repeat(CARD.n) + '○'.repeat(Math.max(0, CARD.need - CARD.n)); };
    o.act(q.act === 'look' ? 'look' : 'crouch', 0.6, q.at); beats();
    const good = () => { CARD.n++; beats(); prop(j.id, 'work', CARD.n / CARD.need); work(j.id); o.act(CARD.n % 2 ? q.act : 'crouch', 0.5, q.at); if(CARD.n >= CARD.need) done(true); };
    const bad = () => { snd('error'); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); if(j.worse) done(false); };
    if(q.type === 'spin'){ body.innerHTML = '<svg class="sq-wheel" viewBox="-50 -50 100 100"><circle r="44" fill="#C9CED6" stroke="#5A5A66" stroke-width="5"/><g stroke="#5A5A66" stroke-width="7" stroke-linecap="round"><path d="M0 -40V40M-40 0H40"/></g><circle r="10" fill="#D8473A"/></svg><div class="row"><button data-d="1" data-sound="none">⟳</button><button data-d="-1" data-sound="none">⟲</button></div>';
      let ang = 0; body.querySelectorAll('button').forEach(b => b.onclick = () => { const d = +b.getAttribute('data-d'); ang += d * 120; body.querySelector('.sq-wheel').style.transform = 'rotate(' + ang + 'deg)'; if(d === q.dir) good(); else { CARD.n = Math.max(0, CARD.n - 1); beats(); bad(); } }); }
    else if(q.type === 'dots'){ const P = [[16, 70], [38, 30], [62, 62], [84, 24]], ord = [0, 1, 2, 3]; body.innerHTML = '<div class="sq-dots"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M16 70 L38 30 L62 62 L84 24" fill="none" stroke="#5A5A66" stroke-width="2" stroke-dasharray="4 3"/></svg></div>';
      const box = body.querySelector('.sq-dots'); ord.forEach(i => { const b = document.createElement('button'); b.setAttribute('data-sound', 'none'); b.textContent = i + 1; b.style.left = P[i][0] + '%'; b.style.top = P[i][1] + '%'; b.onclick = () => { if(i === CARD.n){ b.classList.add('on'); good(); } else bad(); }; box.appendChild(b); }); }
    else if(q.type === 'tap'){ body.innerHTML = '<div class="sq-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="#3F8FB7" stroke-width="10" stroke-dasharray="339.3" stroke-dashoffset="339.3"/></svg>' + esc(q.icon) + '</div><div class="row"><button data-sound="none">' + (q.id === 'vent' ? '🪨 Drop!' : '🪣 Tip!') + '</button></div>';
      const arc = body.querySelector('circle'); let f = 0; CARD.tick = dt => { f = (f + dt / 1.1) % 1.25; const k = Math.min(1, f); arc.setAttribute('stroke-dashoffset', 339.3 * (1 - k)); arc.setAttribute('stroke', k >= 0.8 ? '#6FA34E' : '#3F8FB7'); };
      body.querySelector('.row button').onclick = () => { if(Math.min(1, f) >= 0.8){ f = 0; good(); } else { f = 0; bad(); } }; }
    else if(q.type === 'pick'){ const opts = q.opts.slice(), Rr = E.rng((R.p.seed ^ CARD.j.at) >>> 0); for(let i = opts.length - 1; i > 0; i--){ const k = Math.floor(Rr() * (i + 1)); [opts[i], opts[k]] = [opts[k], opts[i]]; }
      body.innerHTML = (q.id === 'glyph' ? '<div style="font-size:40px;margin-bottom:6px">🚪 🪲</div>' : '') + '<div class="row">' + opts.map((x, i) => '<button class="pk" data-i="' + i + '" data-sound="none"><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</button>').join('') + '</div>';
      body.querySelectorAll('button').forEach(b => b.onclick = () => { const x = opts[+b.getAttribute('data-i')]; if(x[2]){ say('🔬 ' + q.why, 5); good(); } else bad(); }); } }
  function done(ok){ const j = CARD.j; close(); j.state = 'gone'; j.el.remove(); prop(j.id, ok ? 'done' : 'fail');
    if(ok){ R.pauseT = j.pause; snd('success'); say('⏸ Nice job! The ' + R.p.D.word[0] + ' stops for ' + j.pause + ' s.', 4); o.act('wave', 1, j.q.at); }
    else { R.fast = E.QUEST_FAST_SECS; say('Oh no, that made it worse! The ' + R.p.D.word[0] + ' is rising faster.', 4); } }
  return {start, tick, stop, close, open, force: id => { const j = JOBS[0]; if(j){ j.id = id; j.q = E.QUESTS[R.p.roomId].find(x => x.id === id); } }, state: () => ({jobs: JOBS.map(j => ({id: j.id, state: j.state, at: j.at})), card: CARD ? {id: CARD.j.id, n: CARD.n, need: CARD.need} : null})};
}
window.StackIt3DQuests = {version: 'c3-st3b', make};
})();
