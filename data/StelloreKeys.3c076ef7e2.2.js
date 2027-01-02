
window.SLKeys = {make(player){
  const K = UI.keys.make({game: 'stellore', player: player || '', cls: 'kk-sky', onChange: () => { if(K && K.changed) K.changed(); }, list: [
    {id: 'touch', name: 'Place a rock, see a card', group: 'The map', keys: ['Mouse0'], fixed: 1}, {id: 'up', name: 'Look up', group: 'The map', keys: ['KeyW', 'ArrowUp'], hold: 1}, {id: 'left', name: 'Look left', group: 'The map', keys: ['KeyA', 'ArrowLeft'], hold: 1}, {id: 'down', name: 'Look down', group: 'The map', keys: ['KeyS', 'ArrowDown'], hold: 1}, {id: 'right', name: 'Look right', group: 'The map', keys: ['KeyD', 'ArrowRight'], hold: 1}, {id: 'map', name: 'Whole map, follow', group: 'The map', keys: ['KeyM']}, {id: 'maze', name: 'Maze map', group: 'The map', keys: ['KeyN']},
    {id: 'go', name: 'The big button, pause', group: 'Day and night', keys: ['Space'], also: ['Enter']}, {id: 'fast', name: 'Faster', group: 'Day and night', keys: ['KeyF']}, {id: 'auto', name: 'Auto skill', group: 'Day and night', keys: ['KeyR']},
    {id: 'fuse', name: 'Fuse', group: 'Your sky', keys: ['KeyV']}, {id: 'swap', name: 'Swap', group: 'Your sky', keys: ['KeyC']}, {id: 'del', name: 'Delete', group: 'Your sky', keys: ['KeyX']}, {id: 'traps', name: 'Traps', group: 'Your sky', keys: ['KeyT']}, {id: 'book', name: 'Recipes', group: 'Your sky', keys: ['KeyB']}, {id: 'undo', name: 'Undo', group: 'Your sky', keys: ['KeyZ']}, {id: 'stop', name: 'Close', group: 'Your sky', keys: ['Escape'], fixed: 1},
    {id: 'n0', name: 'Choice 1', group: 'Rocks, gifts, night cards', keys: ['Digit1'], also: ['Numpad1']}, {id: 'n1', name: 'Choice 2', group: 'Rocks, gifts, night cards', keys: ['Digit2'], also: ['Numpad2']}, {id: 'n2', name: 'Choice 3', group: 'Rocks, gifts, night cards', keys: ['Digit3'], also: ['Numpad3']}, {id: 'n3', name: 'Choice 4', group: 'Rocks, gifts, night cards', keys: ['Digit4'], also: ['Numpad4']}, {id: 'n4', name: 'Choice 5', group: 'Rocks, gifts, night cards', keys: ['Digit5'], also: ['Numpad5']}, {id: 'n5', name: 'Choice 6', group: 'Rocks, gifts, night cards', keys: ['Digit6'], also: ['Numpad6']}, {id: 'n6', name: 'Choice 7', group: 'Rocks, gifts, night cards', keys: ['Digit7'], also: ['Numpad7']}, {id: 'n7', name: 'Choice 8', group: 'Rocks, gifts, night cards', keys: ['Digit8'], also: ['Numpad8']}]});
  const l = id => K.label(id), DIR = {up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0]}, PRESS = {auto: '[data-a=auto]', swap: '[data-a=swap]', del: '[data-a=delete],[data-a=drop]', traps: '[data-a=traps]', fuse: '.sl-can,[data-a=list]'},
    CHOICE = '.sl-rock,.sl-nc,[data-a=trap],[data-a=pick]:not(.sl-can),[data-a=gift],[data-a=invite],[data-a=orb],[data-a=orbput],[data-a=takein]';
  K.help = H => UI.keys.has() ? H.concat('On a computer: press 1, 2, 3 to choose a rock or a night card, then click the map. ' + l('go') + ' is the big button: it keeps, it rings the bell, and at night it stops the game for a moment. ' + l('fast') + ' is faster, ' + l('fuse') + ' fuses, ' + l('undo') + ' is Undo, ' + l('book') + ' opens the recipes. You can change all keys: gear, My keys.') : H;
  /* o = {P (StellorePlay), root, live, pause} */
  K.play = o => { const {P, root} = o, dock = root.querySelector('.sl-dock'), $ = s => dock.querySelector(s), book = () => root.querySelector('.sl-book'), shut = () => { const b = book() && book().querySelector('.x'); if(b) b.click(); };
    /* a story page, a question or the recipe book lies over the board: then the keys belong to it */
    const over = () => [...document.querySelectorAll('.sl-tale,.sl-star,.sl-book,[role=dialog],[role=alertdialog]')].some(d => d.getClientRects().length), live = () => o.live() && !over();
    const main = () => P.G.phase === 'keep' ? $('[data-a=keep]') : [...dock.querySelectorAll('button.go')].pop() || $('[data-a=trapok]');
    let run = 0, t0 = 0; const glide = t => { let x = 0, y = 0; if(live()) for(const d in DIR) if(B.held(d)){ x += DIR[d][0]; y += DIR[d][1]; } if(!x && !y){ run = 0; return; } const dt = Math.min(0.05, (t - t0) / 1000); t0 = t; const s = Math.max(360, root.clientWidth * 0.55) * dt / Math.hypot(x, y); P.slide(x * s, y * s); run = requestAnimationFrame(glide); };
    const B = K.bind({el: root, live, on(id, down){ if(!down) return; const A = document.activeElement; if(A && A !== document.body && root.contains(A) && A.blur) A.blur();
      if(DIR[id]){ if(!run){ t0 = performance.now(); run = requestAnimationFrame(glide); } return; }
      if(id === 'go'){ const b = main(); if(b) return b.click(); if(P.G.phase === 'night' && !P.mode) return o.pause(); const x = $('[data-a=done]'); return x && x.click(); }
      if(id === 'fast'){ if(P.G.phase === 'night' && !P.mode) P.fast({1: 2, 2: 4, 4: 1}[P.speed] || 1); return; }
      if(id === 'undo') return P.undo(); if(id === 'book') return P.act('book'); if(id === 'map' || id === 'maze'){ const b = root.querySelector(id === 'map' ? '.sl-map' : '.sl-mzb'); if(b && b.getClientRects().length) b.click(); return; }
      if(id === 'stop'){ const b = $('[data-a=done]'); return b && b.click(); }
      if(PRESS[id]){ const b = $(PRESS[id]); return b && b.click(); }
      const b = dock.querySelectorAll(CHOICE)[+id.slice(1)]; if(b) b.click(); }});
    /* Esc or the recipe key puts the book away again */
    addEventListener('keydown', e => { if(!book() || e.repeat || e.ctrlKey || e.metaKey || e.altKey || K.isOpen() || !o.live()) return; if(e.code === 'Escape' || K.id(e) === 'book'){ e.preventDefault(); e.stopImmediatePropagation(); shut(); } }, true);
    P.signs = () => { if(!UI.keys.has() || !P.G) return; dock.querySelectorAll('.sl-key').forEach(k => k.remove()); const put = (b, id) => { const t = b && K.label(id); if(!t) return; const s = document.createElement('span'); s.className = 'sl-key'; s.textContent = t; b.classList.add('sl-keyed'); b.appendChild(s); };
      [...dock.querySelectorAll(CHOICE)].slice(0, 8).forEach((b, i) => put(b, 'n' + i)); put(main(), 'go'); };
    return B; };
  return K; }};
