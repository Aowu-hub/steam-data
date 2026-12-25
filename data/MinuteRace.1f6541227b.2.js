
(function(root){
  'use strict';
  /* ---------- the shared chance (no page needed: tests/minuterace.test.mjs) ---------- */
  function rng(seed){ let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dice(seed){ const R = rng(seed); return fn => { const real = Math.random; Math.random = R; try{ return fn(); } finally { Math.random = real; } }; }
  const SECS = Number(root.MR_SECS) || 60, COL = ['#FF5FA8', '#3D9BFF', '#3FC46B', '#FFB02E'], NOW = [];
  let door = false;

  function game(A){
    let ROOM = null, X = null, stopped = false, saved = false;
    const D = {who: null, v: {}}, setts = [{k: 'lv', icon: '🎚️', label: 'How hard', first: A.first, opts: A.levels.slice(0, 5).map((L, i) => ({v: i, ic: L.emoji, name: L.name, sub: (A.sub && A.sub(L, i)) || L.blurb || ''}))}].concat(A.rows || []);
    const key = k => 'sp_race_' + A.key + '_' + k + ':' + (A.player() || ''), opt = (s, v) => s.opts.find(o => String(o.v) === String(v));
    function load(){ if(D.who === A.player()) return; D.who = A.player(); setts.forEach(s => { let v = null; try{ v = localStorage.getItem(key(s.k)); }catch(e){} const f = typeof s.first === 'function' ? s.first() : s.first; D.v[s.k] = (opt(s, v) || opt(s, f) || s.opts[0]).v; }); }
    // the room card's settings (LinkKit ROWS)
    const rows = () => { load(); return {rows: setts.map(s => ({k: s.k === 'lv' ? 'lvl' : s.k, icon: s.icon, label: s.label, cur: D.v[s.k], opts: s.opts, pick: (v, done) => { const o = opt(s, v); if(o){ D.v[s.k] = o.v; try{ localStorage.setItem(key(s.k), String(o.v)); }catch(e){} } done(); }}))}; };
    const names = set => setts.map(s => { const o = opt(s, set[s.k]); return o ? o.ic + ' ' + o.name : ''; }).filter(Boolean).join(' · ');

    function strip(){ let e = document.getElementById('mr-strip'); if(!e){ e = document.createElement('div'); e.id = 'mr-strip'; e.className = 'mr-strip'; document.getElementById('gbar').after(e); } return e; }
    function off(){ const e = document.getElementById('mr-strip'); if(e) e.remove(); X = null; }
    const count = () => { try{ return A.count(); }catch(e){ return null; } };
    function stop(){ if(stopped) return; stopped = true; A.stop(X); if(A.save && !saved){ saved = true; try{ A.save(X); }catch(e){} } }

    const ADAPT = {game: A.game, title: A.title, page: A.page, kind: A.key, url: A.url, secs: SECS, look: A.look, name: () => A.player(), av: n => A.av(n), drawAvatar: (c, p) => drawPreviewCanvas(c, p.av || A.av(p.name), {name: p.name, t: 1}),
      label: () => { load(); return A.title + ' · 🏁 One-minute race · ' + names(D.v); }, set: () => { load(); return Object.assign({}, D.v, A.extra ? A.extra() : null); }, tip: x => A.tip + (x && x.me < 0 ? '' : ' One minute.' + (A.tip2 ? ' ' + A.tip2 : '')), unit: A.unit, at: strip,
      start(x){ A.menu(); off(); X = x; stopped = saved = false; x.dice = dice(x.seed); strip(); A.prep(x.set, x); },
      bell(x){ if(x.sc[x.me].f){ stopped = saved = true; return; }   /* reloaded after its own time was up */ A.go(x); R.tell(); }, time(x){ stop(); x.done(count()); },
      result(list, x){ stop(); card(list, x); }, leave(){ A.menu(); off(); A.open(); }};
    // 🏁 the same card on every phone, best first
    function card(list, x){
      const first = list.filter(r => r.place === 1), none = !first[0].n, tie = first.length > 1, close = !tie && list[1] && list[1].n === first[0].n && !none, again = x.canAgain(), $ = id => document.getElementById(id);
      GF.result({wrap: $('result'), card: $('result-card'), win: none ? null : true, icon: '🏁', title: none ? 'Nobody scored this time' : tie ? 'A tie! ' + first.map(r => r.name).join(' & ') : first[0].name + ' wins!',
        sub: close ? 'Same number, so ' + A.tie : 'Same puzzle, one minute · ' + names(x.set), stars: null, save: null, buddy: {name: first[0].name, av: first[0].av || A.av(first[0].name)}, confetti: !none,
        levels: () => x.room(), levelsText: '◀ Back to the room', again: again ? () => x.again() : null, againText: '🏁 Race again', next: null});
      const el = $('result-card'), d = document.createElement('div'), btn = el.querySelector('.gf-r-again'); d.className = 'mr-rank'; if(again && btn) btn.dataset.lr = 'again';
      list.forEach(r => { const e = document.createElement('div'); e.className = 'mr-row'; e.style.setProperty('--pc', COL[r.i % 4]); e.innerHTML = '<span class="m"></span><canvas width="96" height="112"></canvas><div><b></b><small></small></div><strong></strong>';
        e.querySelector('.m').textContent = ['🥇', '🥈', '🥉', '4th'][r.place - 1]; e.querySelector('b').textContent = r.name + (r.me ? ' (you)' : r.gone ? ' (left)' : ''); e.querySelector('strong').textContent = r.n + ' ' + A.unit(r.n);
        e.querySelector('small').textContent = (A.note && r.x && A.note(r)) || ''; try{ drawPreviewCanvas(e.querySelector('canvas'), r.av || A.av(r.name), {name: r.name, t: 1}); }catch(err){} d.appendChild(e); });
      if(!again && !x.lost){ const s = document.createElement('small'); s.className = 'mr-wait'; s.textContent = (x.tv ? 'The TV' : x.cfg.host) + ' can start the next race'; d.appendChild(s); }
      el.querySelector('.gf-r-top').after(d); R.last = list.map(r => ({name: r.name, n: r.n, p: r.p, place: r.place, me: r.me}));
    }

    function need(go){
      const back = () => { const C = A.cover(); if(C) C.setMode('solo'); };
      if(!(root.Link && Link.cover && root.GameParts)){ UI.toast('📱 Own devices need the internet'); return back(); }
      const ok = () => { if(!ROOM) ROOM = LinkRace.room(ADAPT); go(ROOM); }; if(root.LinkRace) return ok();
      UI.loading(A.key, '📱 Getting the room ready…'); GameParts.need('LinkRace', y => { UI.loaded(); if(y && root.LinkRace) return ok(); UISound.play('error'); back(); UI.toast('📱 The room did not load. Check the internet, then tap 📱 Own devices again'); });
    }
    const R = {rows, SECS, last: null, get X(){ return X; }, get room(){ return ROOM; },
      own: C => need(r => r.open(C)),
      door(){ if(door || !root.Station || !Station.params) return; door = true; Station.params().then(p => { const c = String(p.link || '').replace(/[^0-9]/g, '').slice(0, 4); if(c.length === 4) need(r => { const C = A.cover(); if(C.mode !== 'own') C.setMode('own'); r.join(C, c); }); }); },
      left: () => X ? Math.max(0, Math.min(SECS, X.left())) : SECS,
      tell(){ if(X && !stopped){ const c = count(); if(c) X.score(c); } },
      // ◀ in the middle of a race: ask first, the minute runs on
      ask(){ const x = X; if(!x) return; if(x.over) return x.quit(); UI.confirm({icon: '🏁', title: x.host ? 'Stop the race for everyone?' : 'Leave the race?', body: 'The clock keeps running.', okText: x.host ? 'Stop it' : 'Leave', cancelText: 'Keep racing'}).then(ok => { if(ok && X === x && !x.over) x.quit(); }); }};
    // the game's own ❓ says what 📱 Own devices does
    try{ const line = '📱 Own devices = a one-minute race for 2 to 4 phones. ' + A.tip, t = document.getElementById('b3-rules'), l = t && t.content && t.content.querySelector('li'), H = root.UI && UI.GAME_HELP && UI.GAME_HELP[A.key];
      if(l){ const e = l.cloneNode(false); e.textContent = line; l.parentNode.appendChild(e); } else if(H) H.push(line); }catch(e){}
    NOW[0] = R; return R;
  }
  root.MinuteRace = {game, rng, dice, rows: () => NOW[0] ? NOW[0].rows() : null, version: 'lk-mr1'};
})(typeof window !== 'undefined' ? window : globalThis);
