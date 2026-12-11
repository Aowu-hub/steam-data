
(function(){
  if(typeof LEVELS === 'undefined' || typeof renderLevels !== 'function') return;
  const W = window.LC_WORLD = {on: true, version: 'bg-ui1', hour: null,
    rank: ['Apprentice', 'Helper', 'Journeyman', 'Craftsman', 'Master', 'Grand Master'],
    wax: [['#4E9A3E', '#2F6B24'], ['#2A9D9A', '#1B6E6C'], ['#3A6FC4', '#264C8C'], ['#7B4FC4', '#53348A'], ['#C0392B', '#86241A'], ['#2B2B2B', '#D9A441']],
    shops: ['BAKERY', 'BOOKS', 'TOYS', 'TEA', 'HATS', 'FISH'],
    acts: {'b-play': ['🖨️', 'Press it'], 'b-check': ['📖', 'Look it up'], 'b-hint': ['🔍', 'Peek', 1], 'b-recall': ['↩️', 'Take back'], 'b-mix': ['🔀', 'Shuffle'], 'b-swap': ['🗃️', 'Type tray', 1], 'b-pass': ['🕯️', 'Rest']}};
  if(!W.on) return;
  document.body.classList.add('lcw');
  BOT_NAME = 'Munch'; BOT_FACE = '🐛'; Object.keys(THEMES).forEach(k => { THEMES[k].bot = '🐛'; });

  function sky(h){ return h < 6 || h >= 19 ? ['#1D2147', '#3C3F7A'] : h < 9 ? ['#FFCF94', '#FFEBC8'] : h < 16 ? ['#A9D8F5', '#E3F3FF'] : ['#F49A6C', '#FFD3A6']; }
  function munch(x, y){ // 🐛 Munch peeking out of a red book (S3 quirk: round glasses + a nibbled letter)
    return '<g><rect x="' + (x - 22) + '" y="' + (y - 2) + '" width="44" height="12" rx="2" fill="#B03A2E" stroke="#6E2018" stroke-width="1.2"/><rect x="' + (x - 20) + '" y="' + (y + 1) + '" width="40" height="5" fill="#FBF4E4"/>' +
      [[-8, -4, 6], [-2, -10, 6.5], [5, -15, 7.5]].map(c => '<circle cx="' + (x + c[0]) + '" cy="' + (y + c[1]) + '" r="' + c[2] + '" fill="#8BCB5A" stroke="#4E8A2A" stroke-width="1"/>').join('') +
      '<circle cx="' + (x + 2.5) + '" cy="' + (y - 17) + '" r="2.6" fill="#fff" stroke="#2A2A2A" stroke-width="1"/><circle cx="' + (x + 8.5) + '" cy="' + (y - 17) + '" r="2.6" fill="#fff" stroke="#2A2A2A" stroke-width="1"/><path d="M' + (x + 5.1) + ' ' + (y - 17) + 'h0.8" stroke="#2A2A2A" stroke-width="1"/>' +
      '<circle cx="' + (x + 2.8) + '" cy="' + (y - 16.6) + '" r="1" fill="#2A2A2A"/><circle cx="' + (x + 8.8) + '" cy="' + (y - 16.6) + '" r="1" fill="#2A2A2A"/><path d="M' + (x + 3) + ' ' + (y - 11.5) + 'q3 2.4 6 0" fill="none" stroke="#2A2A2A" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M' + (x + 4) + ' ' + (y - 22) + 'q-2 -5 -5 -5M' + (x + 8) + ' ' + (y - 22) + 'q2 -5 5 -5" fill="none" stroke="#4E8A2A" stroke-width="1.2" stroke-linecap="round"/>' +
      '<text x="' + (x + 16) + '" y="' + (y - 10) + '" font-family="Fredoka,sans-serif" font-size="9" font-weight="700" fill="#7A4B2A" transform="rotate(14 ' + (x + 16) + ' ' + (y - 10) + ')">A</text></g>'; }
  W.lane = function(won){
    const s = sky(W.hour != null ? W.hour : new Date().getHours()), n = Math.max(0, Math.min(6, won | 0));
    let houses = '';
    for(let i = 0; i < 6; i++){
      const x = 8 + i * 58, lit = i < n, roof = ['#8C3B2E', '#3F5D7A', '#6B4E9A', '#2E7D5B', '#A0522D', '#3A6FC4'][i];
      const word = W.shops[i], shown = lit ? word : word.split('').map((c, k) => (k % 2 ? ' ' : c)).join('');
      houses += '<g><path d="M' + x + ' 54L' + (x + 26) + ' 30L' + (x + 52) + ' 54Z" fill="' + roof + '" stroke="#3A2410" stroke-width="1"/><rect x="' + (x + 3) + '" y="54" width="46" height="56" fill="#F2E4C6" stroke="#8A6A44" stroke-width="1"/>' +
        '<rect x="' + (x + 9) + '" y="62" width="14" height="14" fill="' + (lit ? '#FFD66B' : '#4A4A5A') + '"' + (lit ? ' class="lw-lit"' : '') + ' stroke="#7A4B2A" stroke-width="1.5"/><rect x="' + (x + 29) + '" y="62" width="14" height="14" fill="' + (lit ? '#FFD66B' : '#4A4A5A') + '"' + (lit ? ' class="lw-lit"' : '') + ' stroke="#7A4B2A" stroke-width="1.5"/>' +
        '<rect x="' + (x + 19) + '" y="88" width="14" height="22" fill="#7A4B2A"/>' +
        '<path d="M' + (x + 12) + ' 79v3M' + (x + 40) + ' 79v3" stroke="#5A5048" stroke-width="1"/><rect x="' + (x + 6) + '" y="81" width="40" height="11" rx="2" fill="' + (lit ? '#7A4B2A' : '#3E3A36') + '" stroke="' + (lit ? '#D9A441' : '#2A2622') + '" stroke-width="1.2"/>' +
        '<text x="' + (x + 26) + '" y="89.4" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="' + (word.length > 5 ? 6.2 : 7.2) + '" font-weight="700" letter-spacing=".4" fill="' + (lit ? '#FFE9B0' : '#7C766E') + '">' + shown + '</text></g>';
    }
    // a few blown-away letters on the cobbles (← 1 Story: the storm)
    const loose = n >= 6 ? '' : ['K', 'O', 'E', 'S'].map((c, k) => '<g transform="rotate(' + [-18, 12, -6, 22][k] + ' ' + (60 + k * 70) + ' 128)"><rect x="' + (54 + k * 70) + '" y="121" width="12" height="13" rx="2" fill="#FBF4E4" stroke="#8A6A44"/><text x="' + (60 + k * 70) + '" y="131" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="9" font-weight="700" fill="#2E2414">' + c + '</text></g>').join('');
    return '<svg viewBox="0 0 360 150" role="img" aria-label="Lettercraft Lane, ' + n + ' of 6 shop signs fixed">' +
      '<defs><linearGradient id="lwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[0] + '"/><stop offset="1" stop-color="' + s[1] + '"/></linearGradient></defs>' +
      '<rect width="360" height="150" fill="url(#lwSky)"/>' + houses +
      '<rect y="110" width="360" height="40" fill="#B8A88E"/>' + Array.from({length: 24}, (_, k) => '<ellipse cx="' + (k * 16 + (k % 2) * 8) + '" cy="' + (116 + (k % 3) * 10) + '" rx="7" ry="3.4" fill="#A39278" opacity=".75"/>').join('') +
      loose + munch(300, 132) +
      '<rect x="118" y="135" width="124" height="13" rx="3" fill="#7A4B2A" stroke="#4A2C16"/><text x="180" y="144.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="8" font-weight="700" fill="#FFE9B0">LETTERCRAFT LANE · ' + n + ' / 6 SIGNS</text>' +
      '</svg>'; };
  W.seal = function(i){
    const c = W.wax[i] || W.wax[0], L = LEVELS[i] || {};
    return '<svg class="lw-seal" viewBox="0 0 70 70" aria-hidden="true"><path d="M22 46L14 68L24 62L30 70L35 50Z" fill="' + c[1] + '"/><path d="M48 46L56 68L46 62L40 70L35 50Z" fill="' + c[1] + '"/>' +
      '<path d="M35 4C45 2 52 9 58 14C64 20 67 27 65 36C66 45 60 52 53 57C46 62 38 63 30 61C21 60 13 54 9 46C4 38 4 29 8 21C12 13 25 5 35 4Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2"/>' +
      '<circle cx="35" cy="33" r="19" fill="none" stroke="' + (i === 5 ? '#D9A441' : 'rgba(255,255,255,.35)') + '" stroke-width="2" stroke-dasharray="3 2.5"/>' +
      '<text x="35" y="40" text-anchor="middle" font-size="19">' + (L.emoji || '') + '</text></svg>'; };

  const head = document.querySelector('#scr-menu .title p'); if(head) head.textContent = 'Craft words to fix the shop signs on Lettercraft Lane. Beat 🐛 Munch!';
  const lane = document.createElement('div'); lane.className = 'lw-lane'; lane.id = 'lw-lane';
  const tl = document.getElementById('theme-list'); const h1 = tl && tl.previousElementSibling;
  if(h1) h1.parentNode.insertBefore(lane, h1);
  const say = (id, t) => { const e = document.getElementById(id); if(e) e.textContent = t; };
  if(h1) h1.textContent = '🎨 1. Pick your paper'; say('level-head', '🎖️ 2. Pick your guild rank'); say('opt-head', '🧰 3. Workbench');
  const _renderLevels = renderLevels;
  renderLevels = function(){
    const r = _renderLevels.apply(this, arguments);
    try{
      const p = progressOf(S.player); lane.innerHTML = W.lane(p.unlocked);
      document.querySelectorAll('#level-list .lvl[data-i]').forEach(b => { const i = +b.dataset.i; if(b.classList.contains('lw-badge')) return; b.classList.add('lw-badge');
        const nm = b.querySelector('.nm'); if(nm) nm.insertAdjacentHTML('beforebegin', W.seal(i)), nm.insertAdjacentHTML('afterend', '<div class="lw-rank">' + W.rank[i] + '</div>'); });
      document.querySelectorAll('#level-list .lvl[data-i] .learn, #level-list .lvl[data-i] .sub').forEach(e => { e.textContent = e.textContent.replace(/\brobot\b/g, BOT_NAME); });
      const lab = (id, nm, sub) => { const c = document.getElementById(id); if(!c) return; const n = c.querySelector('.nm'), s = c.querySelector('.sub'); if(n) n.textContent = nm; if(s && sub) s.textContent = sub; };
      lab('together-card', 'Family workshop', 'Who crafts the best words?');
      lab('link-card', 'Two presses', 'Same Wi-Fi · your letters stay on your screen');
      lab('full-card', '🏆 The Guild Trial', null);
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
      document.body.classList.toggle('lcw-kid', !!kid);
      const bc = document.getElementById('b-check');
      if(G && G.full && bc){ bc.innerHTML = '<span class="i">📜</span><span class="aw-lbl"><span class="ww">Guild Book</span><span class="pw aw-sr">Rules</span></span>'; }
    }catch(e){}
    return r; };
})();
