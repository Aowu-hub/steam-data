
(function(){
  if(typeof LEVELS === 'undefined' || typeof renderLevels !== 'function') return;
  const W = window.ALG_WORLD = {on: true, version: 'bg-ui1', hour: null,
    kg: ['1 kg', '5 kg', '20 kg', '100 kg', '500 kg', '1 tonne'],
    tag: ['Feather bench', 'Fruit scale', 'Rice-sack scale', 'Cart scale', 'Elephant scale', 'The Great Scale'],
    // the buttons, in the world's words (plain word kept under it: shown on 🌱 / 🐣, read by screen readers always)
    acts: {'b-play': ['🔩', 'Bolt it'], 'b-check': ['⚖️', 'Weigh it'], 'b-hint': ['✏️', 'Sketch', 1], 'b-recall': ['↩️', 'Take back'], 'b-mix': ['🔀', 'Jumble'], 'b-swap': ['📦', 'Parts bin', 1], 'b-pass': ['☕', 'Tea break']}};
  if(!W.on) return;
  document.body.classList.add('algw');
  // 🐒 Tilt: one face on every board (pick 3)
  BOT_NAME = 'Tilt'; BOT_FACE = '🐒'; Object.keys(THEMES).forEach(k => { THEMES[k].bot = '🐒'; });

  // 🏛️ the hall: the Great Scale (level beam), your won weights on the left pan, Tilt on the right end, the window follows the clock
  function sky(h){ return h < 6 || h >= 19 ? ['#22305A', '#3B4C80', 1] : h < 9 ? ['#FFD98A', '#FFF1C9', 0] : h < 16 ? ['#BFE3FF', '#E8F5FF', 0] : ['#FFB27A', '#FFE0B8', 0]; }
  function weight(x, y, s, c){ // an iron weight with a ring handle, bottom-centre at x,y, size s
    const w = 16 * s, h = 12 * s;
    return '<g><path d="M' + (x - w / 2) + ' ' + y + 'L' + (x - w / 2 + 3 * s) + ' ' + (y - h) + 'L' + (x + w / 2 - 3 * s) + ' ' + (y - h) + 'L' + (x + w / 2) + ' ' + y + 'Z" fill="' + (c || '#3B3F47') + '" stroke="#1E2126" stroke-width="1"/>' +
      '<circle cx="' + x + '" cy="' + (y - h - 3 * s) + '" r="' + (3.2 * s) + '" fill="none" stroke="#1E2126" stroke-width="' + (1.6 * s) + '"/>' +
      '<rect x="' + (x - w / 2 + 3 * s) + '" y="' + (y - h + 1) + '" width="' + (w - 6 * s) + '" height="' + (1.6 * s) + '" fill="rgba(255,255,255,.25)"/></g>'; }
  function tilt(x, y){ // 🐒 Tilt sitting on the beam end (drawn, not an emoji: S3 quirk = curly tail swinging)
    return '<g class="aw-tilt"><path d="M' + (x + 6) + ' ' + (y + 6) + 'q14 6 10 20q-4 8 -10 2" fill="none" stroke="#7A4A22" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="9" ry="8" fill="#8B5A2B"/><ellipse cx="' + x + '" cy="' + (y + 3) + '" rx="5" ry="5" fill="#E9C9A0"/>' +
      '<circle cx="' + (x - 9) + '" cy="' + (y - 10) + '" r="4" fill="#8B5A2B"/><circle cx="' + (x + 9) + '" cy="' + (y - 10) + '" r="4" fill="#8B5A2B"/><circle cx="' + (x - 9) + '" cy="' + (y - 10) + '" r="2" fill="#E9C9A0"/><circle cx="' + (x + 9) + '" cy="' + (y - 10) + '" r="2" fill="#E9C9A0"/>' +
      '<circle cx="' + x + '" cy="' + (y - 10) + '" r="9" fill="#8B5A2B"/><ellipse cx="' + x + '" cy="' + (y - 8) + '" rx="6.5" ry="5.5" fill="#E9C9A0"/>' +
      '<circle cx="' + (x - 2.6) + '" cy="' + (y - 10) + '" r="1.4" fill="#2A1A0A"/><circle cx="' + (x + 2.6) + '" cy="' + (y - 10) + '" r="1.4" fill="#2A1A0A"/><path d="M' + (x - 3) + ' ' + (y - 6) + 'q3 3 6 0" fill="none" stroke="#2A1A0A" stroke-width="1.2" stroke-linecap="round"/></g>'; }
  W.hall = function(won){
    const s = sky(W.hour != null ? W.hour : new Date().getHours()), n = Math.max(0, Math.min(6, won | 0));
    let wt = ''; const spots = [[-18, 0], [0, 0], [18, 0], [-9, -15], [9, -15], [0, -30]];
    for(let i = 0; i < n; i++) wt += weight(110 + spots[i][0], 104 + spots[i][1], i === 5 ? 1.1 : 1, i === 5 ? '#5A3A12' : null);
    if(!n) wt = '<text x="110" y="100" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="9" fill="#6B4A1A">your weights go here</text>';
    return '<svg viewBox="0 0 360 150" role="img" aria-label="The Great Scale in the Weigh House, ' + n + ' of 6 weights won">' +
      '<defs><linearGradient id="awWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6ECD6"/><stop offset="1" stop-color="#E7D3AC"/></linearGradient>' +
      '<linearGradient id="awBr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2D486"/><stop offset=".55" stop-color="#C9973B"/><stop offset="1" stop-color="#9A6E22"/></linearGradient>' +
      '<linearGradient id="awSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[0] + '"/><stop offset="1" stop-color="' + s[1] + '"/></linearGradient></defs>' +
      '<rect width="360" height="150" fill="url(#awWall)"/>' +
      // windows (← 3 Time: the real clock)
      [26, 306].map(x => '<path d="M' + x + ' 96V44a14 14 0 0 1 28 0V96Z" fill="url(#awSky)" stroke="#8A5A32" stroke-width="3"/><path d="M' + (x + 14) + ' 32V96M' + x + ' 66H' + (x + 28) + '" stroke="#8A5A32" stroke-width="2"/>' + (s[2] ? '<circle cx="' + (x + 20) + '" cy="46" r="4" fill="#FFF3C4"/>' : '')).join('') +
      // blueprint pinned on the wall + chalk slate (← 2 Origin)
      '<g transform="rotate(-4 78 40)"><rect x="62" y="18" width="40" height="30" fill="#1E3A66"/><path d="M62 28H102M62 38H102M72 18V48M82 18V48M92 18V48" stroke="rgba(255,255,255,.18)" stroke-width=".6"/><text x="82" y="37" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="8.5" fill="#EAF2FF">2+6=8</text><circle cx="82" cy="20" r="1.8" fill="#C9973B"/></g>' +
      '<g transform="rotate(-6 316 112)"><rect x="296" y="98" width="40" height="28" rx="2" fill="#2F3B3A" stroke="#8A5A32" stroke-width="3"/><text x="316" y="116" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="8.5" fill="#F4F1E8">4×2=8</text></g>' +
      // floor
      '<rect y="128" width="360" height="22" fill="#8A5A32"/><path d="M0 128H360" stroke="#6B4424" stroke-width="2"/><path d="M60 128V150M140 128V150M220 128V150M300 128V150" stroke="#6B4424" stroke-width="1"/>' +
      // the Great Scale: base + pillar + goggles on the hook
      '<path d="M150 130L160 116H200L210 130Z" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1.2"/><rect x="175" y="36" width="10" height="82" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1"/>' +
      '<g transform="translate(186 62)"><path d="M0 0h6" stroke="#6E4E18" stroke-width="1.5"/><circle cx="10" cy="5" r="4.2" fill="#9FD8F0" stroke="#5A3A12" stroke-width="2"/><circle cx="19" cy="5" r="4.2" fill="#9FD8F0" stroke="#5A3A12" stroke-width="2"/><path d="M14 5h1" stroke="#5A3A12" stroke-width="2"/></g>' +
      // beam + chains + pans (settles level once: ← 4 Why "a true sentence makes it level")
      '<g class="aw-beam"><rect x="92" y="32" width="176" height="7" rx="3.5" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1"/><circle cx="180" cy="36" r="7" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1.4"/><circle cx="180" cy="36" r="2.2" fill="#6E4E18"/>' +
      '<path d="M100 39L84 104M100 39L136 104M260 39L232 104M260 39L288 104" stroke="#8C6420" stroke-width="1.2" stroke-dasharray="2.5 1.5"/>' +
      '<path d="M76 104Q110 122 144 104Z" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1.2"/><path d="M224 104Q260 122 296 104Z" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1.2"/>' +
      wt + // right pan: a sack of tiles, "= ?" (what will you balance today?)
      '<path d="M246 104q-2 -20 14 -22q16 2 14 22Z" fill="#D8B98A" stroke="#8A5A32" stroke-width="1.2"/><path d="M252 84q8 -6 16 0" fill="none" stroke="#8A5A32" stroke-width="1.5"/><text x="260" y="101" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="10" font-weight="700" fill="#5A3A12">= ?</text>' +
      tilt(272, 20) + '</g>' +
      // the brass plate under it
      '<rect x="128" y="134" width="104" height="13" rx="3" fill="url(#awBr)" stroke="#6E4E18" stroke-width="1"/><text x="180" y="143.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="8" font-weight="700" fill="#3A2608">THE GREAT SCALE · ' + n + ' / 6</text>' +
      '</svg>'; };
  // 🏷️ a level's weight (bigger + darker each tier: every tier visibly distinct)
  W.tagWeight = function(i){
    const s = [.62, .74, .86, .98, 1.1, 1.22][i] || .8, c = ['#7C828C', '#666C76', '#525862', '#3B3F47', '#2B2E34', '#B0303C'][i] || '#3B3F47', L = LEVELS[i] || {};
    const w = 44 * s, h = 34 * s, y = 62, x = 40;
    return '<svg class="aw-w" viewBox="0 0 80 66" aria-hidden="true"><path d="M' + (x - w / 2) + ' ' + y + 'L' + (x - w / 2 + 8 * s) + ' ' + (y - h) + 'L' + (x + w / 2 - 8 * s) + ' ' + (y - h) + 'L' + (x + w / 2) + ' ' + y + 'Z" fill="' + c + '" stroke="#1E2126" stroke-width="1.5"/>' +
      '<circle cx="' + x + '" cy="' + (y - h - 8 * s) + '" r="' + (8 * s) + '" fill="none" stroke="#1E2126" stroke-width="' + (4 * s) + '"/><circle cx="' + x + '" cy="' + (y - h - 8 * s) + '" r="' + (8 * s) + '" fill="none" stroke="' + c + '" stroke-width="' + (2.4 * s) + '"/>' +
      '<rect x="' + (x - w / 2 + 8 * s) + '" y="' + (y - h + 2) + '" width="' + (w - 16 * s) + '" height="2.4" fill="rgba(255,255,255,.28)"/>' +
      '<text x="' + x + '" y="' + (y - h / 2 + 6 * s) + '" text-anchor="middle" font-size="' + (17 * s) + '">' + (L.emoji || '') + '</text></svg>'; };

  // 🏠 menu: hall + section words + weight tags + plaques
  const head = document.querySelector('#scr-menu .title p'); if(head) head.textContent = 'Lay true number sentences to level the Great Scale. Beat 🐒 Tilt!';
  const hall = document.createElement('div'); hall.className = 'aw-hall'; hall.id = 'aw-hall';
  const tl = document.getElementById('theme-list'); const h1 = tl && tl.previousElementSibling;
  if(h1) h1.parentNode.insertBefore(hall, h1);
  const say = (id, t) => { const e = document.getElementById(id); if(e) e.textContent = t; };
  if(h1) h1.textContent = '🎨 1. Pick a table cloth'; say('level-head', '⚖️ 2. Pick a weight'); say('opt-head', '🧰 3. Workbench');
  const _renderLevels = renderLevels;
  renderLevels = function(){
    const r = _renderLevels.apply(this, arguments);
    try{
      const p = progressOf(S.player); hall.innerHTML = W.hall(p.unlocked);
      document.querySelectorAll('#level-list .lvl[data-i]').forEach(b => { const i = +b.dataset.i; if(b.classList.contains('aw-tag')) return; b.classList.add('aw-tag');
        const nm = b.querySelector('.nm'); if(nm) nm.insertAdjacentHTML('beforebegin', W.tagWeight(i)), nm.insertAdjacentHTML('afterend', '<div class="aw-kg">' + W.kg[i] + ' · ' + W.tag[i] + '</div>'); });
      document.querySelectorAll('#level-list .lvl[data-i] .learn, #level-list .lvl[data-i] .sub').forEach(e => { e.textContent = e.textContent.replace(/\brobot\b/g, BOT_NAME); });
      const lab = (id, nm, sub) => { const c = document.getElementById(id); if(!c) return; const n = c.querySelector('.nm'), s = c.querySelector('.sub'); if(n) n.textContent = nm; if(s && sub) s.textContent = sub; };
      lab('together-card', 'Family weigh-in', 'Who balances the best number sentences?');
      lab('link-card', 'Two scales', 'Same Wi-Fi · your weights stay on your screen');
      lab('full-card', '🏆 The Weigh-Off', null);
    }catch(e){}
    return r; };

  // 🎮 play: world words on the buttons (pick 5: plain word under it on 🌱 / 🐣, kept for screen readers on every level)
  function dress(id, icon, word, keep){
    const b = document.getElementById(id); if(!b || b.dataset.aw) return; b.dataset.aw = '1';
    const ic = b.querySelector('.i'); if(ic) ic.textContent = icon;
    let pw = b.querySelector('#hint-n, #swap-txt');
    if(!pw){ const t = [].slice.call(b.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim()); pw = document.createElement('span'); pw.textContent = t.map(n => n.textContent.trim()).join(' '); t.forEach(n => n.remove()); b.appendChild(pw); }
    pw.classList.add('pw'); if(!keep) pw.classList.add('aw-sr');
    const lb = document.createElement('span'); lb.className = 'aw-lbl'; b.insertBefore(lb, pw);
    const ww = document.createElement('span'); ww.className = 'ww'; ww.textContent = word; lb.appendChild(ww); lb.appendChild(pw);
  }
  Object.keys(W.acts).forEach(id => dress(id, W.acts[id][0], W.acts[id][1], W.acts[id][2]));
  const _startGame = startGame;
  startGame = function(){
    const r = _startGame.apply(this, arguments);
    try{
      const i = G && G.L ? LEVELS.indexOf(G.L) : -1, kid = !(G && G.full) && (i === 0 || i === 1 || (G && G.L && G.L.together));
      document.body.classList.toggle('algw-kid', !!kid);
      const bc = document.getElementById('b-check');
      if(G && G.full && bc){ bc.innerHTML = '<span class="i">📘</span><span class="aw-lbl"><span class="ww">Manual</span><span class="pw aw-sr">Rules</span></span>'; }
    }catch(e){}
    return r; };
})();
