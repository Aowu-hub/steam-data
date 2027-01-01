
(function(root){
  'use strict';
  const LIVE = {}, CARDS = {}; let now = null;
  const wideNow = () => root.innerWidth / Math.max(1, root.innerHeight) >= 23 / 20;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const say = v => typeof v === 'function' ? v() : v;   /* words may be functions: a game with its own language switch (Avateer) */
  function add(id, cfg){ LIVE[id] = cfg; }
  // 🎮 a mode card: ▶ Play first (the line-up, the cheer, the family's rooms stay as they are), then that mode is picked on the setup page
  function opener(C, q){ const el = C.el; let going = 0;
    return s => { if(going || (q.go && q.go(s.k, C))) return; const pl = el.querySelector('.gf-play'); if(!pl || pl.disabled) return; going = 1; const t0 = Date.now(); pl.click();
      const t = setInterval(() => { const away = C.destroyed || !el.isConnected || el.classList.contains('gf-hide'); if(!away && Date.now() - t0 < 4000) return; clearInterval(t); going = 0; if(!away) return;
        try { if(q.pick) q.pick(s.k); else { const b = document.querySelector('#scr-menu .ui-mbtn[data-k="' + s.k + '"]') || document.querySelector('#scr-menu [data-k="' + s.k + '"]'); if(b && !b.classList.contains('on')) b.click(); } } catch(e){ if(root.console) console.warn('CoverLive mode', e); } }, 40); }; }
  // 🃏 CARDS: a page that keeps its own look gets its modes as picture cards over ▶ Play. Rows of 4 at most, the first row has the fewest = the biggest cards (Daily stands there)
  function rowsOf(n){ const r = n === 4 ? 2 : Math.ceil(n / 4), out = [];   /* 4 ways = 2 + 2: four in a row cut their names */ for(let i = 0, left = n; i < r; i++){ const k = Math.floor(left / (r - i)); out.push(k); left -= k; } return out; }
  function deal(C, id){
    const q = CARDS[id], el = C.el, MD = q.modes, box = document.createElement('div'), rows = rowsOf(MD.length), open = opener(C, q); let at = -1, touched = 0, n = 0;
    el.classList.add('gf-mcs', 'gf-mcr' + Math.min(4, rows.length)); box.className = 'gf-mc mc-r' + Math.min(4, rows.length); for(const k in (q.css || {})) box.style.setProperty('--mc-' + k, q.css[k]);
    box.innerHTML = '<p class="mc-say" aria-hidden="true"><b>' + esc(say(q.line) || MD.length + ' ways to play') + '</b></p><div class="mc-all" role="group" aria-label="' + MD.length + ' ways to play">' + rows.map(r => '<div class="mc-row mc-' + r + '">' + MD.slice(n, n += r).map(s => '<button type="button" data-sound="tap" data-mode="' + esc(s.k) + '" aria-label="' + esc(say(s.t) + '. ' + (say(s.say) || '')) + '"><img alt="" src="' + s.pic + '"><span>' + esc(say(s.t)) + '</span>' + (s.k === 'daily' ? '<i>Today</i>' : '') + '</button>').join('') + '</div>').join('') + '</div>';
    el.querySelector('.gf-btns').before(box); const all = box.querySelector('.mc-all'), bs = [...box.querySelectorAll('button')], p = box.querySelector('.mc-say');
    function pick(i){ at = i; bs.forEach((b, j) => b.classList.toggle('on', j === i)); const s = MD[i]; p.innerHTML = '<b>' + esc(say(s.t)) + '</b>' + esc(say(s.say) || ''); const b = bs[i]; if(all.scrollWidth > all.clientWidth + 4 && Date.now() - touched > 6000) all.scrollTo({left: b.offsetLeft - all.offsetLeft - (all.clientWidth - b.offsetWidth) / 2, behavior: 'smooth'}); }
    bs.forEach((b, i) => { b.onclick = () => { touched = Date.now(); pick(i); open(MD[i]); }; }); ['pointerdown', 'wheel', 'touchmove'].forEach(e => box.addEventListener(e, () => { touched = Date.now(); }, {passive: true}));
    const t1 = setInterval(() => { if(C.destroyed || !el.isConnected){ clearInterval(t1); return; } if(!document.hidden && !el.classList.contains('gf-hide') && Date.now() - touched > 3000) pick((at + 1) % MD.length); }, 3000);
    C.cards = {pick, el: box}; root.dispatchEvent(new Event('resize'));   /* the picture and the best-score note find their new room */
  }
  // the free part of the picture (the Cover_<id> files ask while they draw): only the picture of the open live page is as wide as the window
  function pane(W){ return now && !now.C.destroyed && wideNow() && Math.abs(W - root.innerWidth) < 2 ? 0.66 : 1; }
  function shows(W){ if(!now || now.C.destroyed) return false; const a = now.C.el.querySelector('.gf-art'); return !!a && Math.abs(W - a.clientWidth) < 2; }   // is this picture the open live page (the player's own avatar stands in it)?
  // 🏆 the three champions on a live page: two on the free side of the player's avatar, one behind it
  function champs(W, H, me){ const w = W * pane(W), up = pane(W) === 1, left = Math.max(40, me.x - me.h * 0.36), right = me.x + me.h * 0.36, y = Math.min(H * 0.93, H - (up ? 76 : 40)), s = Math.max(0.42, Math.min(0.9, left / 2 / 100, H / 620)), far = w - right > 64 * s + 20;
    return [{x: left * 0.72, y, s, k: s}, {x: left * 0.24, y, s, k: s}, {x: far ? (right + w) / 2 : left * 0.48, y: far ? y : y - 60 * s, s, k: s}]; }
  function dress(C, id){
    const q = LIVE[id], el = C.el, $ = s => el.querySelector(s), me = {C, id}; now = me;
    el.classList.add('cl', 'cl-in', 'cl-' + (q.age || 8)); document.body.classList.add('cl-open'); for(const k in (q.css || {})) el.style.setProperty('--cl-' + k, q.css[k]);
    const MD = q.modes && q.modes.length > 1 ? q.modes : null;   // 🎮 the game's own ways to play
    const sh = document.createElement('div'); sh.className = 'cl-shade'; $('.gf-cv').after(sh);
    const head = document.createElement('div'); head.className = 'cl-now'; head.innerHTML = '<h2>' + esc(say(q.line)) + '</h2>' + (q.sub ? '<p' + (MD ? ' class="cl-say"' : '') + '>' + esc(say(q.sub)) + '</p>' : ''); $('.gf-btns').before(head);
    // 🎮 a mode card: ▶ Play first (the line-up, the cheer, the family's rooms stay as they are), then that mode is picked on the setup page
    let touched = 0; const open = opener(C, q);
    // 🎞️ the tickets (the drawn ones wait for the game's letters; then the picture behind is painted once more with them)
    const draws = [], ink = () => { if(C.destroyed) return; draws.forEach(f => f()); root.dispatchEvent(new Event('resize')); };
    const tix = document.createElement('div'); tix.className = 'cl-tix'; (MD || q.steps || []).forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cl-tk'; b.setAttribute('data-sound', 'tap'); b.setAttribute('aria-label', MD ? say(s.t) + (s.say ? '. ' + say(s.say) : '') : (i + 1) + '. ' + say(s.t)); if(MD) b.dataset.mode = s.k;
      if(s.pic){ const im = new Image(); im.alt = ''; im.src = s.pic; b.appendChild(im); } else if(s.draw){ const c = document.createElement('canvas'); c.width = 420; c.height = 300; b.appendChild(c); draws.push(() => { try { s.draw(c.getContext('2d'), 420, 300); } catch(e){} }); }
      const t = document.createElement('span'); t.textContent = say(s.t); b.appendChild(t); b.onclick = MD ? () => { touched = Date.now(); pick(i); open(s); } : () => { const h = $('.gf-help'); pick(i); if(h) h.click(); }; tix.appendChild(b); });
    if(MD){ const n = MD.length, cols = n <= 4 ? n : n <= 6 ? 3 : n % 4 === 1 || n > 12 ? 5 : 4, rows = Math.ceil(n / cols); tix.classList.add('cl-modes', 'cl-r' + Math.min(3, rows)); tix.setAttribute('role', 'group'); tix.setAttribute('aria-label', n + ' ways to play'); tix.style.setProperty('--c', cols); ['pointerdown', 'wheel', 'touchmove'].forEach(e => tix.addEventListener(e, () => { touched = Date.now(); }, {passive: true})); }
    if(tix.children.length) $('.gf-btns').before(tix);
    try { Promise.all([document.fonts.load('800 20px ' + ((q.css || {}).font || 'Fredoka')), document.fonts.load('700 20px ' + ((q.css || {}).font || 'Fredoka'))]).then(ink, ink); } catch(e){ ink(); }
    let at = 0; function pick(i){ at = i; [...tix.children].forEach((b, j) => b.classList.toggle('on', j === i)); if(!MD) return;
      const p = head.querySelector('.cl-say'), s = MD[i]; if(p) p.innerHTML = s ? '<b>' + esc(say(s.t)) + '</b> ' + esc(say(s.say) || '') : esc(say(q.sub)); const b = tix.children[i]; if(b && tix.scrollWidth > tix.clientWidth + 4 && Date.now() - touched > 6000) tix.scrollTo({left: b.offsetLeft - tix.offsetLeft - (tix.clientWidth - b.offsetWidth) / 2, behavior: 'smooth'}); }; if(tix.children.length) pick(MD ? -1 : 0);
    // 🧍 the avatar stands on the picture
    let was = '';
    function place(){
      if(C.destroyed || !el.isConnected){ stop(); return; }
      if(el.classList.contains('gf-hide')) return;
      const wide = wideNow(), pn = $('.gf-panel').getBoundingClientRect(), H0 = el.clientHeight, art = $('.gf-art');
      if(!wide && pn.height){ const a = Math.round(Math.max(H0 * 0.36, H0 - pn.height + 34)) + 'px'; if(art.style.getPropertyValue('--cl-art') !== a) art.style.setProperty('--cl-art', a); }
      const r = art.getBoundingClientRect(); if(!r.width || !r.height) return;
      const p = q.stand(r.width, r.height), st = $('.gf-stage'), many = st.classList.contains('gf-many'), n = Math.max(1, el.querySelectorAll('.gf-spot:not(.gf-add)').length), free = r.width * (wide ? 0.66 : 1); if(!wide) p.y = Math.min(p.y, r.height - 34 - 48);   /* the name stays above the big line */
      const h = Math.min(p.h * (many ? 0.82 : 1), many ? free / (n + 0.6) / 0.62 : 9999), key = [p.x, p.y, h, n, many].map(v => Math.round(+v)).join('|'); if(key !== was){ was = key;
        st.style.setProperty('--cl-x', Math.round(r.left + (many ? free / 2 : p.x)) + 'px'); st.style.setProperty('--cl-y', Math.round(r.top + p.y) + 'px'); st.style.setProperty('--cl-h', Math.round(h) + 'px'); st.style.setProperty('--cl-w', Math.round(h * 0.62) + 'px'); }
      const px = Math.min(760, Math.round(h * Math.min(2, root.devicePixelRatio || 1))); el.querySelectorAll('.gf-spot canvas').forEach(c => { if(Math.abs(c.height - px) > 8){ c.width = Math.round(px * 1.75); c.height = px; } });
    }
    const t1 = setInterval(() => { if(!document.hidden && !el.classList.contains('gf-hide') && tix.children.length) pick((at + 1) % tix.children.length); }, 3400), t2 = setInterval(place, 400);
    const stop = () => { clearInterval(t1); clearInterval(t2); root.removeEventListener('resize', soon); if(now === me){ now = null; document.body.classList.remove('cl-open'); } }, soon = () => requestAnimationFrame(place);
    root.addEventListener('resize', soon); if(C.onChange) C.onChange(soon); place(); soon();
    const ds = C.destroy; if(ds) C.destroy = function(){ stop(); return ds.apply(C, arguments); };
    setTimeout(() => el.classList.remove('cl-in'), 1100); C.live = {place, pick};
  }
  function wrap(){ const G = root.GF; if(!G || !G.cover || G.cover._cl) return; const f = G.cover; G.cover = function(host, o){ if(o && LIVE[o.game]) o = Object.assign({}, o, {btns: null, logo: Object.assign({size: 0.25, max: 380}, typeof o.logo === 'object' ? o.logo : null, LIVE[o.game].logo)});   /* the picture is as wide as the window now → the logo keeps its size */ const C = f.call(this, host, o); try { if(o && LIVE[o.game]) dress(C, o.game); else if(o && CARDS[o.game]) deal(C, o.game); } catch(e){ if(root.console) console.warn('CoverLive', e); } return C; }; G.cover._cl = true; }
  root.CoverLive = {add, cards: (id, cfg) => { CARDS[id] = cfg; }, rowsOf, pane, shows, champs, on: id => !!LIVE[id], wrap};
  wrap(); if(!root.GF) document.addEventListener('DOMContentLoaded', wrap);
})(window);
