
/* the keys of this game were one set for the whole device before ui-key5: every player starts with them */
const KB = UI.keys.make({game: 'slabrall', player: '', cls: 'kk-court', drop: () => window.dispatchEvent(new Event('blur')), old: () => JSON.parse(localStorage.getItem('sp_slabrall_keys') || 'null'),
  note: 'Playing alone? The keys of the left and the right player both work for you, and Space is a normal shot.',
  onChange: () => { if($('scr-menu') && !$('scr-menu').classList.contains('hidden')) buildSeats(); if(G && typeof padKeys === 'function') padKeys(); },
  list: UI.keys.seats({who: ['Left player', 'Right player', 'Left partner', 'Right partner'], acts: [['up', 'Up', 'Run and aim'], ['left', 'Left', 'Run and aim'], ['down', 'Down', 'Run and aim'], ['right', 'Right', 'Run and aim'], ['power', 'Power', 'Run and aim'], ['smash', 'Smash', 'Shots'], ['lob', 'Lob', 'Shots'], ['slice', 'Slice', 'Shots'], ['drop', 'Drop', 'Shots']], keys: [
    {up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', smash: 'KeyF', drop: 'KeyG', lob: 'KeyT', slice: 'KeyH', power: 'KeyE'},
    {up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', smash: 'Quote', drop: 'Semicolon', lob: 'KeyP', slice: 'KeyL', power: 'KeyO'},
    {up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', smash: 'Numpad7', drop: 'Numpad1', lob: 'Numpad9', slice: 'Numpad3', power: 'Numpad0'},
    {up: 'Home', down: 'End', left: 'Delete', right: 'PageDown', smash: 'Insert', drop: 'Backslash', lob: 'PageUp', slice: 'Enter', power: 'ShiftRight'}]}).concat({id: 'pause', name: 'Pause', group: 'Shots', keys: ['Escape'], fixed: 1})});
const KEYS = KB.sets;
function keyName(c){ return UI.keys.label(c) || '—'; }
function openKeys(h){ KB.open(h); }
