
const KB = UI.keys.make({game: 'brawlbuddies', player: '', cls: 'kk-card', drop: () => window.dispatchEvent(new Event('blur')), old: p => JSON.parse(localStorage.getItem('sp_brawl_keys:' + p) || 'null'),
  note: 'Playing alone? Both sets of keys work for you.',
  onChange: () => { if($('scr-menu') && !$('scr-menu').classList.contains('hidden')) buildSeats(); movesTable(); const l = G && document.querySelector('#scr-play .legend'), a = typeof AV !== 'undefined' && AV && document.querySelector('#scr-advplay .legend'); if(l) l.outerHTML = legendHtml(); if(a) a.outerHTML = advLegend(); },
  list: UI.keys.seats({who: ['Left player', 'Right player'], acts: [['left', 'Walk left', 'Move'], ['right', 'Walk right', 'Move'], ['jump', 'Jump', 'Move'], ['duck', 'Duck', 'Move'], ['boop', 'Boop', 'Hit'], ['bonk', 'Big Bonk', 'Hit'], ['power', 'Power Push', 'Hit'], ['dodge', 'Dodge roll', 'Hit']], keys: [
    {left: 'KeyA', right: 'KeyD', jump: 'KeyW', duck: 'KeyS', boop: 'KeyF', bonk: 'KeyG', power: 'KeyH', dodge: 'KeyT'},
    {left: 'KeyL', right: 'Quote', jump: 'KeyP', duck: 'Semicolon', boop: 'ArrowLeft', bonk: 'ArrowDown', power: 'ArrowRight', dodge: 'ArrowUp'}]}).concat({id: 'pause', name: 'Pause', group: 'Hit', keys: ['Escape'], fixed: 1})});
const KEYS = KB.sets;
function keyName(c){ return UI.keys.label(c) || '—'; }
function openKeys(h){ KB.open(h); }
