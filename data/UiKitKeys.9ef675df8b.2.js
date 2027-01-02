
(function(){
  if(!window.UI || UI.keys) return;
  /* ---------- the names on the caps ---------- */
  const NAME = {ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', Enter: 'Enter', Backspace: 'Backspace', Escape: 'Esc', Slash: '/', Period: '.', Comma: ',', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`', Insert: 'Insert', Delete: 'Delete', Home: 'Home', End: 'End', PageUp: 'Page Up', PageDown: 'Page Down', NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .', NumpadEnter: 'Num Enter', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click'};
  const label = c => !c ? '' : NAME[c] || (/^Key[A-Z]$/.test(c) ? c[3] : /^Digit\d$/.test(c) ? c[5] : /^Numpad\d$/.test(c) ? 'Num ' + c[6] : '');
  /* why a key can't be used: '' = fine */
  const bad = c => /^Control/.test(c) ? 'Ctrl can close the whole page together with W. Pick another key.' : /^(Alt|Meta|OS|ContextMenu)/.test(c) ? 'The computer needs that key for itself. Pick another key.' : c === 'Escape' ? 'Esc always means stop. Pick another key.' : /^Mouse[3-9]/.test(c) ? 'That mouse button goes back a page. Pick another one.' : !label(c) ? 'That key does not work in a game. Pick another key.' : '';
  const mouse = (n, on) => '<svg viewBox="0 0 24 32" aria-hidden="true"><rect x="2" y="2" width="20" height="28" rx="10" fill="#FFF" stroke="#2B2440" stroke-width="2.4"/><path d="' + ['M11 3.2C6 3.6 3.2 7 3.2 12v1.6H11z', 'M9.6 5.5h4.8v7H9.6z', 'M13 3.2c5 .4 7.8 3.8 7.8 8.8v1.6H13z'][n] + '" fill="#E8503A"/><path d="M2.5 14h19M12 2.5V14" stroke="#2B2440" stroke-width="1.8"/></svg>';
  const face = c => /^Mouse[0-2]$/.test(c) ? mouse(+c[5]) : label(c);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, m => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[m]));
  const codeOf = e => typeof e === 'string' ? e : e.code != null && /^key/.test(e.type) ? e.code : e.button != null ? 'Mouse' + e.button : e.code || '';

  /* ---------- the rules, no page needed ---------- */
  /* saved = {id: [codes]} only for changed actions. First what the player chose, then the game's own keys where they are still free */
  function solve(list, saved){ const out = {}, used = new Set(), take = (id, ks) => { out[id] = []; for(const c of ks || []) if(c && !used.has(c) && out[id].length < 2){ used.add(c); out[id].push(c); } };
    for(const a of list) if(a.fixed) take(a.id, a.keys); for(const a of list) if(!a.fixed && saved && Array.isArray(saved[a.id])) take(a.id, saved[a.id].filter(c => !bad(c)));
    for(const a of list) if(!out[a.id] || (!out[a.id].length && !a.fixed)) take(a.id, a.keys); return out; }
  /* put `code` on action `id`, place n (0 / 1) → {map, swap: other action} or {no: 'why'} */
  function put(list, map, id, n, code){ const why = bad(code); if(why) return {no: why}; const m = {}; for(const k in map) m[k] = map[k].slice(); const A = list.find(a => a.id === id), old = m[id][n] || ''; if(!A || A.fixed) return {no: 'This one always stays the same.'}; if(old === code) return {map: m};
    const o = list.find(a => m[a.id].includes(code)); if(o && o.fixed) return {no: label(code) + ' is always ' + o.name + (o.who && o.part !== A.part ? ' of ' + o.who : '') + '. Pick another key.'};
    if(o && o.id === id){ m[id] = m[id].slice().reverse(); return {map: m}; }
    if(o){ if(!old && m[o.id].length < 2) return {no: label(code) + ' is the only key for ' + o.name + (o.who && o.part !== A.part ? ' of ' + o.who : '') + '. Change that one first.'}; const i = m[o.id].indexOf(code); if(old) m[o.id][i] = old; else m[o.id].splice(i, 1); }
    m[id][old ? n : m[id].length] = code; return {map: m, swap: o || null, gave: old}; }
  const same = (a, b) => a.length === b.length && a.every((c, i) => c === b[i]);
  function diff(list, map){ const d = solve(list), s = {}; for(const a of list) if(!a.fixed && !same(map[a.id], d[a.id])) s[a.id] = map[a.id]; return s; }

  /* 👥 one list for everybody on this keyboard */
  const seats = o => o.who.flatMap((who, n) => o.acts.filter(a => o.keys[n][a[0]]).map(a => Object.assign({id: n + 1 + '.' + a[0], name: a[1], group: a[2] || 'Play', part: String(n + 1), who, keys: [].concat(o.keys[n][a[0]])}, a[3] ? {hold: 1} : {})));
  /* keys from a game's page before ui-key5: {id: code} or [{act: code}, …] → only what the kid changed */
  function carry(list, v){ const s = {}; if(!v || typeof v !== 'object') return s; for(const a of list){ const [n, act] = a.id.split('.'), c = Array.isArray(v) ? (v[n - 1] || {})[act] : v[a.id]; if(typeof c === 'string' && c && !a.fixed && c !== a.keys[0] && !bad(c)) s[a.id] = [c].concat(a.keys.slice(1).filter(k => k !== c)); } return s; }
  const DOWN = new Set(); addEventListener('keydown', e => { if(e.code) DOWN.add(e.code); }, true); addEventListener('keyup', e => { DOWN.delete(e.code); }, true); addEventListener('blur', () => DOWN.clear());

  let SEEN = false; addEventListener('keydown', e => { if(e.isTrusted && e.code && !/^(input|textarea)$/i.test((e.target || {}).tagName || '')) SEEN = true; }, true);
  const has = () => { try { return SEEN || matchMedia('(any-pointer: fine) and (any-hover: hover)').matches; } catch(e){ return SEEN; } };
  const typing = e => /^(input|textarea|select)$/i.test((e.target || {}).tagName || '');
  const snd = k => { try { if(window.UISound) UISound.play(k); } catch(e){} };

  function make(o){ const L = o.list, LOOK = {speed: 1, flip: 0, use: 'mouse'}, K = {look: Object.assign({}, LOOK), list: L, sets: [], now: {}}; let who = o.player || '', map = {}, at = {}, el = null, B = [];
    const store = () => 'sp_keys:' + o.game + ':' + who, index = () => { at = {}; for(const id in map) for(const c of map[id]) at[c] = id; for(const a of L) for(const c of a.also || []) if(!at[c]) at[c] = a.id; for(const a of L) K.now[a.id] = map[a.id][0] || ''; for(const a of L) if(a.part && a.id.startsWith(a.part + '.')) (K.sets[a.part - 1] = K.sets[a.part - 1] || {})[a.id.slice(a.part.length + 1)] = map[a.id][0] || ''; };
    const load = () => { let v = null; try { v = JSON.parse(localStorage.getItem(store()) || 'null'); } catch(e){} if(!v && o.old) try { v = {k: carry(L, o.old(who))}; } catch(e){} map = solve(L, v && v.k); const l = (v && v.look) || {}, s = +l.speed; K.look.speed = s >= 0.25 && s <= 3 ? s : 1; K.look.flip = l.flip ? 1 : 0; K.look.use = o.pickMouse && l.use === 'keys' ? 'keys' : 'mouse'; index(); };
    const save = () => { index(); try { localStorage.setItem(store(), JSON.stringify({k: diff(L, map), look: K.look})); } catch(e){} B.forEach(b => b.drop()); if(o.onChange) o.onChange(K); };
    K.code = e => { const c = codeOf(e), id = at[c]; if(e.type === 'keydown'){ if(e.ctrlKey || e.metaKey || e.altKey || typing(e)) return ''; if(id && e.cancelable) e.preventDefault(); } if(!id) return c; return map[id].some(x => x !== c && DOWN.has(x)) ? '' : map[id][0] || c; };
    K.id = e => at[codeOf(e)] || ''; K.free = m => { const o = {}; for(const k in m) if(!at[m[k]]) o[k] = m[k]; return o; }; K.keys = id => (map[id] || []).slice(); K.label = (id, n) => label((map[id] || [])[n || 0]); K.html = id => (map[id] || []).map(c => '<kbd class="kk-in" aria-label="' + esc(label(c)) + '">' + (/^Mouse/.test(c) ? face(c) : esc(label(c))) + '</kbd>').join(' ');
    K.player = n => { who = n || ''; load(); B.forEach(b => b.drop()); if(o.onChange) o.onChange(K); };
    K.reset = () => { map = solve(L); Object.assign(K.look, LOOK); if(o.onReset) o.onReset(); save(); };
    K.set = (id, n, code) => { const no = o.no && o.no(code), r = no ? {no} : put(L, map, id, n, code); if(r.map){ map = r.map; save(); } return r; };
    K.bind = h => { const held = {}, live = () => !el && (!h.live || h.live());
      const down = e => { const c = codeOf(e), id = at[c]; if(!id || !live() || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return; if(e.cancelable) e.preventDefault(); if(held[c] || (e.repeat && !(L.find(a => a.id === id) || {}).hold)) return; const was = Object.values(held).includes(id); held[c] = id; if(!was) h.on(id, true, e); };
      const up = e => { const c = codeOf(e), id = held[c]; if(!id) return; delete held[c]; if(!Object.values(held).includes(id)) h.on(id, false, e); };
      const drop = () => { const ids = new Set(Object.values(held)); for(const c in held) delete held[c]; ids.forEach(id => h.on(id, false, null)); }, hide = () => { if(document.hidden) drop(); }, menu = e => e.preventDefault(), md = e => { if(e.pointerType == null || e.pointerType === 'mouse') down(e); };
      addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', drop); document.addEventListener('visibilitychange', hide); if(h.el){ h.el.addEventListener('mousedown', md); addEventListener('mouseup', up); h.el.addEventListener('contextmenu', menu); }
      const b = {drop, held: id => Object.values(held).includes(id), off(){ drop(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', drop); document.removeEventListener('visibilitychange', hide); if(h.el){ h.el.removeEventListener('mousedown', md); removeEventListener('mouseup', up); h.el.removeEventListener('contextmenu', menu); } B = B.filter(x => x !== b); }}; B.push(b); return b; };

    /* ---------- the page ---------- */
    K.isOpen = () => !!el;
    K.open = h => { if(el) return; h = Object.assign({}, h); const parts = [...new Set(L.map(a => a.part).filter(Boolean))]; h.tabs = h.tabs || (o.tabs && o.tabs()) || (parts.length > 1 ? parts.map(p => ({name: L.find(a => a.part === p).who, keys: K, part: p})) : null);
      const mine = (h.tabs || []).filter(t => t.keys === K), part = h.part || (mine[0] && mine[0].part) || '', rows = part ? L.filter(a => !a.part || a.part === part) : L, many = parts.length > 1, heldNow = new Set(); let wait = null, eat = 0, msg = ['Click a key, then press the new one. Or press any key to see what it does.', ''], back = h.back || document.activeElement; B.forEach(b => b.drop()); if(o.drop) o.drop(); try { if(document.pointerLockElement) document.exitPointerLock(); } catch(e){} if(h.hold) h.hold();
      el = document.createElement('div'); el.className = 'kk-veil'; el.innerHTML = '<div class="kk ' + esc(o.cls || '') + '" role="dialog" aria-modal="true" aria-label="My keys" data-part="' + esc(part) + '"><h2>My keys</h2>' + (h.tabs ? '<div class="kk-tabs">' + h.tabs.map((t, i) => '<button type="button" data-tab="' + i + '" data-sound="none" data-part="' + esc(t.part || '') + '" aria-pressed="' + (t.keys === K && (t.part || '') === part) + '">' + esc(t.name) + '</button>').join('') + '</div>' : '') + '<div class="kk-say" aria-live="polite"></div>' + (o.note ? '<div class="kk-note">' + esc(o.note) + '</div>' : '') + '<div class="kk-body"></div>' + (many ? '<div class="kk-held"></div>' : '') + '<div class="kk-foot"><button type="button" class="kk-b2" data-x="reset" data-sound="none">All keys back to normal</button><button type="button" data-x="done" data-sound="none">Done</button></div></div>';
      document.body.appendChild(el); const $ = s => el.querySelector(s), tell = (t, c) => { msg = [t, c || '']; const s = $('.kk-say'); s.textContent = t; s.className = 'kk-say ' + (c || ''); }, nameOf = id => { const a = L.find(a => a.id === id) || {}; return (a.name || '') + (a.who && a.part !== part ? ' (' + a.who + ')' : ''); };
      const heldLine = () => { const b = $('.kk-held'); if(b) b.innerHTML = heldNow.size ? [...heldNow].map(c => '<b>' + esc(label(c)) + '</b>').join('') + '<span>' + heldNow.size + ' at once</span>' : '<span>Hold all your keys at once. Is one missing here? Pick another key for it.</span>'; };
      const cap = (a, n) => { const c = map[a.id][n], w = wait && wait.id === a.id && wait.n === n; if(a.fixed) return c ? '<b class="kk-c fix" data-c="' + c + '" aria-label="' + esc(label(c)) + '">' + face(c) + '</b>' : ''; if(w) return '<button type="button" class="kk-c wait" data-id="' + a.id + '" data-n="' + n + '" data-sound="none">Press</button>';
        if(!c) return n && map[a.id].length ? '<button type="button" class="kk-c add" data-id="' + a.id + '" data-n="1" data-sound="none" aria-label="A second key for ' + esc(a.name) + '">+</button>' : n ? '' : '<button type="button" class="kk-c gone" data-id="' + a.id + '" data-n="0" data-sound="none">No key</button>';
        return '<button type="button" class="kk-c" data-id="' + a.id + '" data-n="' + n + '" data-c="' + c + '" data-sound="none" aria-label="' + esc(a.name + ': ' + label(c)) + '">' + (/^Mouse/.test(c) ? face(c) : esc(label(c))) + '</button>'; };
      const paint = () => { const G = []; for(const a of rows){ let g = G.find(x => x.n === (a.group || 'Play')); if(!g) G.push(g = {n: a.group || 'Play', h: '', k: 1}); g.k++; g.h += '<div class="kk-r"><span>' + esc(a.name) + '</span><i>' + cap(a, 0) + cap(a, 1) + '</i></div>'; }
        if(o.mouse){ let h2 = ''; if(o.pickMouse) h2 += '<div class="kk-r"><span>I play with</span><div class="kk-seg"><button type="button" data-use="mouse" data-sound="none" aria-pressed="' + (K.look.use === 'mouse') + '">Mouse</button><button type="button" data-use="keys" data-sound="none" aria-pressed="' + (K.look.use === 'keys') + '">Keyboard only</button></div></div>';
          if(K.look.use === 'mouse') h2 += '<div class="kk-r"><label for="kk-sp">Mouse speed</label><input id="kk-sp" type="range" min="-10" max="10" step="1" value="' + Math.round(K.look.speed < 1 ? (K.look.speed - 1) / 0.075 : (K.look.speed - 1) / 0.2) + '"></div><div class="kk-r"><span>Push the mouse up to look</span><div class="kk-seg"><button type="button" data-flip="0" data-sound="none" aria-pressed="' + !K.look.flip + '">Up</button><button type="button" data-flip="1" data-sound="none" aria-pressed="' + !!K.look.flip + '">Down</button></div></div>';
          G.push({n: 'Mouse', h: h2, k: 3 + !!o.pickMouse}); }
        if(o.extra) G.push({n: o.extra.name, h: '<div class="kk-extra">' + o.extra.html() + '</div>', k: o.extra.k || 3});
        /* two columns of about the same height, groups stay whole and in order */
        const all = G.reduce((s, g) => s + g.k, 0); let sum = 0, best = 1, bd = 99; G.forEach((g, i) => { sum += g.k; const d = Math.abs(all / 2 - sum); if(i < G.length - 1 && d < bd){ bd = d; best = i + 1; } });
        const col = gs => '<div class="kk-col">' + gs.map(g => '<section><h3>' + esc(g.n) + '</h3>' + g.h + '</section>').join('') + '</div>', b = $('.kk-body'), y = b.scrollTop; b.innerHTML = col(G.slice(0, best)) + col(G.slice(best)); b.scrollTop = y; tell(msg[0], msg[1]); heldLine(); if(o.extra && o.extra.on) o.extra.on($('.kk-extra')); }; K.paint = () => { if(el) paint(); };
      const got = code => { const w = wait; if(code === 'Escape'){ wait = null; tell('Nothing changed.'); paint(); return; } const r = K.set(w.id, w.n, code); if(r.no){ snd('error'); tell(r.no, 'no'); return; } wait = null; snd('success');
        msg = [nameOf(w.id) + ' is now ' + label(code) + '.' + (r.swap ? r.gave ? ' ' + nameOf(r.swap.id) + ' got ' + label(r.gave) + '.' : ' ' + nameOf(r.swap.id) + ' keeps ' + K.label(r.swap.id) + '.' : ''), 'ok']; paint(); };
      const close = tab => { if(!el) return; ['keydown', 'keyup', 'mousedown', 'mouseup', 'contextmenu', 'click', 'auxclick'].forEach(t => removeEventListener(t, all, true)); el.remove(); el = null; if(tab){ snd('tap'); tab.keys.open({go: h.go, tabs: h.tabs, part: tab.part, back}); return; } snd('pop'); try { back && back.focus && back.focus({preventScroll: true}); } catch(e){} if(h.go) h.go(); };
      const light = (c, on) => el.querySelectorAll('[data-c="' + (at[c] && !map[at[c]].includes(c) ? map[at[c]][0] : c) + '"]').forEach(x => x.classList.toggle('hit', on));
      /* while the page is open nothing reaches the game: every key and click is ours first */
      function all(e){ if(!el) return; const inside = el.contains(e.target), T = e.target;
        if(e.type === 'keydown'){ e.stopImmediatePropagation(); if(many && !wait && label(e.code) && e.code !== 'Escape'){ heldNow.add(e.code); heldLine(); } if(wait){ e.preventDefault(); if(!e.repeat) got(e.code); return; } if(e.code === 'Escape'){ e.preventDefault(); close(); return; } if(e.code === 'Tab' || /^(INPUT)$/.test(T.tagName || '')) return; if(/^(Enter|Space)$/.test(e.code) && T.matches && T.matches('button:focus-visible') && inside) return; e.preventDefault(); light(e.code, true); return; }
        if(e.type === 'keyup'){ e.stopImmediatePropagation(); light(e.code, false); if(heldNow.delete(e.code)) heldLine(); return; }
        if(e.type === 'contextmenu'){ e.preventDefault(); e.stopImmediatePropagation(); return; }
        if(wait && e.type === 'mousedown'){ e.preventDefault(); e.stopImmediatePropagation(); if(T.closest && T.closest('[data-x]')){ wait = null; paint(); return; } eat = performance.now(); got('Mouse' + e.button); return; }
        if(e.type === 'click' && eat && performance.now() - eat < 1500){ eat = 0; e.preventDefault(); e.stopImmediatePropagation(); return; }   /* the click that was the new "key" presses nothing */
        if(e.type === 'mousedown'){ eat = 0; if(e.button) { e.preventDefault(); light('Mouse' + e.button, true); } } if(e.type === 'mouseup') light('Mouse' + e.button, false);
        if(e.type === 'auxclick') e.preventDefault(); if(!inside) e.stopImmediatePropagation(); }
      ['keydown', 'keyup', 'mousedown', 'mouseup', 'contextmenu', 'click', 'auxclick'].forEach(t => addEventListener(t, all, true)); ['pointerdown', 'pointerup', 'mousedown', 'click'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
      el.addEventListener('click', e => { const b = e.target.closest('button'); if(e.detail && b) b.blur(); if(!b){ return; } const d = b.dataset; if(d.x === 'done') return close(); if(d.tab){ const t = h.tabs[+d.tab]; if(t && (t.keys !== K || (t.part || '') !== part)) close(t); return; } if(d.x === 'reset'){ K.reset(); wait = null; snd('success'); msg = ['All keys are back to normal.', 'ok']; return paint(); }
        if(d.use){ K.look.use = d.use; save(); snd('tap'); return paint(); } if(d.flip){ K.look.flip = +d.flip; save(); snd('tap'); return paint(); }
        if(d.id){ wait = {id: d.id, n: +d.n}; snd('tap'); msg = ['Press the new key or mouse button for ' + nameOf(d.id) + '. Esc = leave it.', '']; paint(); } });
      el.addEventListener('input', e => { if(e.target.id !== 'kk-sp') return; const v = +e.target.value; K.look.speed = Math.round((v < 0 ? 1 + v * 0.075 : 1 + v * 0.2) * 1000) / 1000; save(); });
      paint(); return K; };
    K.close = () => { if(el) el.querySelector('[data-x=done]').click(); };
    load(); return K; }
  UI.keys = {make, seats, has, label, rules: {solve, put, diff, bad, carry}};
})();
