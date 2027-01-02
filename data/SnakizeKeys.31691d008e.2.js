
const KB = UI.keys.make({game: 'snakize', player: '', cls: 'kk-snake', drop: () => window.dispatchEvent(new Event('blur')), old: p => JSON.parse(localStorage.getItem('sp_snake_keys:' + p) || 'null'),
  note: 'Playing alone? The keys of Player 1 and Player 2 both work for you, and Space is your skill too.',
  onChange: () => { if($('scr-menu') && !$('scr-menu').classList.contains('hidden')) buildSeats(); howTo(); if(G && !$('scr-play').classList.contains('hidden')) { const l = document.querySelector('#bottom .legend'); if(l) l.outerHTML = legendHtml(); } },
  list: UI.keys.seats({who: ['Player 1', 'Player 2', 'Player 3', 'Player 4'], acts: [['up', 'Up', 'Turn'], ['left', 'Left', 'Turn'], ['down', 'Down', 'Turn'], ['right', 'Right', 'Turn'], ['skill', 'Skill', 'Play'], ['boost', 'Boost in Snakigate', 'Play']], keys: [
    {up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', skill: 'KeyQ', boost: 'KeyE'},
    {up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', skill: 'Enter', boost: 'ShiftRight'},
    {up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', skill: 'KeyU', boost: 'KeyO'},
    {up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', skill: 'Numpad7', boost: 'Numpad9'}]}).concat({id: 'pause', name: 'Pause', group: 'Everybody', keys: ['Escape'], also: ['KeyP'], fixed: 1})});
const KEYS = KB.sets;
function keyName(c){ return UI.keys.label(c) || '—'; }
function openKeys(h){ KB.open(h); }
