
(function(){
  'use strict';
  const {LIST, BY} = HouseArt;   // FourHousesArt.html
  /* ---------- who lives where ---------- */
  let O = null, UPS = {}, hallKey = '';
  function of(name){ const s = O && O.saved && O.saved(name); return BY[s] ? s : ''; }   // '' = still on the road, no house yet
  const esc = s => UI.esc(s), on = n => O.online.indexOf(n) >= 0;
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if(tag === 'button') e.type = 'button'; if(html) e.innerHTML = html; return e; };
  const num = n => Number(n || 0).toLocaleString('en-US'), SCORE = {};
  // a house = everything its players bring; the leading house has the most points for each player, so a small house can win
  function count(o){ let lead = '', top = 0; LIST.forEach(h => { const all = o.players.filter(n => of(n) === h.k), t = {p: 0, s: 0, n: all.length}; all.forEach(n => { const x = o.points && o.points(n); if(x){ t.p += x.p; t.s += x.s; } }); t.each = t.n ? Math.round(t.p / t.n) : 0; SCORE[h.k] = t; if(t.each > top){ top = t.each; lead = h.k; } }); LIST.forEach(h => { SCORE[h.k].lead = h.k === lead; }); }
  // the most active first: online, then who played most this week (o.players is already newest first)
  const byActive = l => l.map((n, i) => ({n, i, on: on(n), w: ((O.points && O.points(n)) || {}).w || 0})).sort((a, b) => b.on - a.on || b.w - a.w || a.i - b.i).map(x => x.n);
  const people = n => n + (n === 1 ? ' player' : ' players');

  function street(box, o){
    O = o; box.classList.add('hs-street'); box.innerHTML = ''; count(o); const seen = {}, small = innerWidth <= 760;
    LIST.forEach((h, hi) => {
      const all = byActive(o.players.filter(n => of(n) === h.k)), up = all.filter(n => on(n) && n !== o.sky), home = all.filter(n => !on(n) && n !== o.sky), last = home.indexOf(o.last) >= 0 ? o.last : '';
      const e = el('div', 'hs-h' + (o.sel && of(o.sel) === h.k ? ' mine' : '')), art = el('div', 'hs-art'); e.dataset.house = h.k; e.style.setProperty('--hc', h.c[0]);
      HouseGarden.place(art, h, {up, home: home.filter(n => n !== last), last, small, sel: o.sel, was: UPS, av: o.av, body: o.body, face: o.face, pick: o.pick}); up.forEach(n => { seen[n] = 1; });   // 🌳 fh-3: a place for everybody
      const front = el('div', 'hs-pic'); front.style.backgroundImage = HouseArt.picture(h.k, !!last, all.length); art.appendChild(front);
      const go = el('button', 'hs-in'); go.setAttribute('aria-label', 'Go in to ' + h.en + ', ' + people(all.length)); go.dataset.sound = 'nav'; go.onclick = () => enter(h.k); art.appendChild(go);
      if(last){ const d = el('button', 'hs-door', '<canvas width="140" height="176" aria-hidden="true"></canvas><b>' + esc(last) + '</b>'); d.style.cssText = 'left:' + (h.cx / 3).toFixed(1) + '%;top:96%;width:' + (small ? 27 : 20) + '%'; d.dataset.name = last; d.dataset.sound = 'pop'; d.setAttribute('aria-label', 'Pick ' + last); d.onclick = () => o.pick(last); art.appendChild(d); o.body(d.firstChild, last); }
      const T = SCORE[h.k], sign = el('button', 'hs-sign', '<span class="hs-patch"></span><span class="hs-name"><b>' + h.en + (T.lead ? ' <i class="hs-crown" title="Leading house">👑</i>' : '') + '</b><small>' + (T.p ? '🏆 ' + num(T.p) + ' · ⭐ ' + num(T.s) : people(all.length)) + (up.length ? '<span class="hs-ow">· <i class="hs-on"></i> ' + up.length + '</span>' : '') + '</small></span>');
      sign.setAttribute('aria-label', h.en + ', ' + people(all.length) + ', ' + num(T.p) + ' points, ' + num(T.s) + ' stars, ' + up.length + ' online' + (T.lead ? ', leading house' : ''));
      sign.firstChild.style.backgroundImage = Houses.badge(h.k); sign.dataset.sound = 'nav'; sign.onclick = () => enter(h.k);
      const yard = el('div', 'hg-front', '<i class="hg-fence"></i>'); yard.style.backgroundImage = HouseGarden.front(h.k); yard.firstChild.style.backgroundImage = HouseGarden.fence(h.k); yard.onclick = () => enter(h.k);   // 🌳 fh-3
      e.append(art, yard, sign); box.appendChild(e);
    });
    // 📅 first day: whoever has no house yet stands on the road in front, the friends ask them in (HouseQuiz.html)
    const road = o.players.filter(n => !of(n));
    if(road.length){ const w = el('div', 'hs-road'), me = road.indexOf(o.sel) >= 0 ? o.sel : '';
      road.forEach(n => { const b = el('button', 'hs-kid' + (n === o.sel ? ' sel' : ''), (on(n) ? '<i class="hs-badge" style="font-style:normal"><i class="hs-on"></i>Online</i>' : '') + '<canvas width="140" height="176" aria-hidden="true"></canvas><b>' + esc(n) + '</b>'); if(n === o.sky) b.classList.add('hs-away'); b.dataset.name = n; b.dataset.sound = 'pop'; b.onclick = () => o.pick(n); w.appendChild(b); o.body(b.querySelector('canvas'), n); });
      const ask = el('button', 'hs-ask' + (me ? '' : ' off'), me ? '🏠 ' + esc(me) + ', find your house' : 'No house yet? Tap yourself'); ask.dataset.sound = 'nav'; if(me) ask.onclick = () => o.ask(me); else ask.disabled = true;
      box.append(w, ask); }
    UPS = seen; HouseGarden.ride(box); if(hallKey) enter(hallKey);
  }
  function enter(k){
    const h = BY[k], o = O; if(!h || !o) return; const was = document.querySelector('.hs-hall'), all = byActive(o.players.filter(n => of(n) === k));
    if(HouseGarden.has(k) && all.length){ garden(k, h, o, was, all); return; }
    const e = el('div', 'hs-hall'); e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', h.en); if(was) e.style.animation = 'none';
    e.innerHTML = '<div class="hs-room"' + (was ? ' style="animation:none"' : '') + '><div class="hs-wall"><div class="hs-ban"><span class="hs-patch"></span><div class="hs-name"><h3>' + h.en + '</h3><p>' + esc(h.line) + (SCORE[k].p ? '</p><p class="hs-sum">🏆 ' + num(SCORE[k].p) + ' · ⭐ ' + num(SCORE[k].s) + ' · ' + num(SCORE[k].each) + ' for each player' + (SCORE[k].lead ? ' 👑' : '') : '') + '</p></div></div></div><button type="button" class="hs-x" data-sound="nav">Go out</button><div class="hs-floor"></div></div>';
    const room = e.firstChild, floor = e.querySelector('.hs-floor'); room.style.setProperty('--fl', h.fl);
    e.querySelector('.hs-wall').style.backgroundImage = Houses.hall(k); e.querySelector('.hs-patch').style.backgroundImage = Houses.badge(k);
    all.forEach(n => { const i = o.info(n) || {}, P = o.points && o.points(n), b = el('button', 'hs-kid' + (n === o.sel ? ' sel' : ''), (on(n) ? '<i class="hs-badge" style="font-style:normal"><i class="hs-on"></i>Online</i>' : '') + '<canvas width="140" height="176" aria-hidden="true"></canvas>' + (i.mail ? '<i class="hs-mail" title="Gifts waiting in the mailbox">📬</i>' : '') + '<b>' + esc(n) + '</b>' + (P && P.p ? '<small class="hs-pts" title="' + P.m.map((x, j) => ['🥇', '🥈', '🥉'][j] + ' ' + x).join(' · ') + '">🏆 ' + num(P.p) + ' · ⭐ ' + num(P.s) + '</small>' : i.title || i.sub ? '<small>' + esc(i.title || i.sub) + '</small>' : ''));
      b.dataset.name = n; b.dataset.sound = 'pop'; b.onclick = () => { leave(); o.pick(n); }; floor.appendChild(b); o.body(b.querySelector('canvas'), n); });
    if(!all.length) floor.appendChild(el('div', 'hs-none', 'Nobody lives here yet.'));
    e.onclick = ev => { if(ev.target === e) leave(); }; e.querySelector('.hs-x').onclick = leave;
    if(was) was.remove(); hallKey = k; document.body.appendChild(e); if(!was) (floor.querySelector('.hs-kid') || e.querySelector('.hs-x')).focus({preventScroll: true});
  }
  // 🌳 fh-3: the whole garden instead of the hall (houses without a garden yet keep the hall)
  let stop = null;
  function garden(k, h, o, was, all){
    const T = SCORE[k], e = el('div', 'hs-hall'); e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'The garden of ' + h.en); if(was) e.style.animation = 'none';
    e.innerHTML = '<div class="hs-room hg-room"' + (was ? ' style="animation:none"' : '') + '><div class="hg-head"><span class="hs-patch"></span><div><h3>' + h.en + (T.lead ? ' 👑' : '') + '</h3><p class="hg-line">' + esc(h.line) + '</p><p>' + (T.p ? '🏆 ' + num(T.p) + ' · ⭐ ' + num(T.s) + ' · ' : '') + people(all.length) + '</p></div><button type="button" class="hs-x" data-sound="nav">Go out</button></div><div class="hg-view"></div></div>';
    const room = e.firstChild, sc = was && was.querySelector('.hg-scroll'), at = sc ? sc.scrollLeft : 0; room.style.setProperty('--fl', h.c[2]); e.querySelector('.hs-patch').style.backgroundImage = Houses.badge(k);
    let down = null; e.addEventListener('pointerdown', ev => { down = ev.target; }); e.onclick = ev => { if(ev.target === e && down === e) leave(); }; e.querySelector('.hs-x').onclick = leave;   // a pull that ends outside does not close it
    if(stop) stop(); if(was) was.remove(); hallKey = k; document.body.appendChild(e);
    stop = HouseGarden.fill(room, k, {all, on, av: o.av, sel: o.sel, pick: n => { leave(); o.pick(n); }, tag: (n, up) => { const P = o.points && o.points(n), i = o.info(n) || {}; return '<b>' + (up ? '<i></i>' : '') + esc(n) + (i.mail ? ' 📬' : '') + '</b>' + (P && P.p ? '<small>🏆 ' + num(P.p) + ' · ⭐ ' + num(P.s) + '</small>' : ''); }});
    if(at) e.querySelector('.hg-scroll').scrollLeft = at; if(!was) e.querySelector('.hs-x').focus({preventScroll: true});
  }
  function leave(){ if(stop){ stop(); stop = null; } const e = document.querySelector('.hs-hall'); hallKey = ''; if(e) e.remove(); }
  let rz = 0; if(window.addEventListener) addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if(stop && hallKey) enter(hallKey); }, 150); });   // the phone is turned: the garden fits again
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && hallKey) leave(); });
  window.Houses = {LIST, of, street, enter, leave, badge: HouseArt.badge, picture: HouseArt.picture, hall: HouseArt.hall};
})();
