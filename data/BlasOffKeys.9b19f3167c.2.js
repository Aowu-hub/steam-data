
const KB = UI.keys.make({game: 'blasoff', player: '', cls: 'kk-shirt', drop: () => window.dispatchEvent(new Event('blur')), old: p => JSON.parse(localStorage.getItem('sp_blasoff_keys:' + p) || 'null'),
  onChange: () => { if(typeof keyTexts === 'function') keyTexts(); if(G && typeof padKeys === 'function') padKeys(); },
  list: (L => L.slice(0, 5).concat({id: 'zoom', name: 'Closer or wider', group: 'Everybody', keys: ['KeyZ']}, {id: 'view', name: 'Another camera', group: 'Everybody', keys: ['KeyV']}, {id: 'pause', name: 'Pause', group: 'Everybody', keys: ['Escape'], also: ['KeyP'], fixed: 1}, L.slice(5)))(UI.keys.seats({who: ['Player 1', 'Player 2'], acts: [['up', 'Up', 'Run'], ['left', 'Left', 'Run'], ['down', 'Down', 'Run'], ['right', 'Right', 'Run'], ['sprint', 'Sprint', 'Run'], ['pass', 'Pass or tackle', 'Ball'], ['thru', 'Pass ahead', 'Ball'], ['shoot', 'Shoot or slide', 'Ball'], ['trick', 'Trick or call', 'Ball'], ['jump', 'Jump', 'Ball'], ['sw', 'Switch player', 'Ball'], ['shoutL', 'Shout left', 'Ball'], ['shoutR', 'Shout right', 'Ball']], keys: [
    {up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', pass: 'KeyJ', thru: 'KeyU', shoot: 'KeyK', trick: 'KeyL', jump: 'Space', sprint: 'ShiftLeft', sw: 'KeyC', shoutL: 'KeyQ', shoutR: 'KeyE'},
    {up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', pass: 'Numpad1', thru: 'Numpad5', shoot: 'Numpad2', trick: 'Numpad3', jump: 'Numpad0', sprint: 'ShiftRight', sw: 'NumpadEnter', shoutL: 'Numpad4', shoutR: 'Numpad6'}]}))});
const KEYS = KB.sets;
function keyName(c){ return UI.keys.label(c) || '—'; }
function openKeys(h){ KB.open(h); }
