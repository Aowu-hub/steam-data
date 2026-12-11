
(function(){
  if(typeof LEVELS === 'undefined' || typeof renderLevels !== 'function') return;
  const W = window.ALG_WORLD = {on: true, version: 'bg-ui2', hour: null,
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


  // 👨‍🔧 the brothers (goggles + cheeky grin, from the logo's "A" and "o") · used by the intro
  function bro(x, y, hair, skin){ return '<g><circle cx="' + x + '" cy="' + y + '" r="15" fill="' + skin + '"/><path d="M' + (x - 15) + ' ' + (y - 3) + 'q2 -16 15 -15q13 -1 15 15q-6 -8 -15 -7q-9 -1 -15 7Z" fill="' + hair + '"/>' +
    '<rect x="' + (x - 15) + '" y="' + (y - 6) + '" width="30" height="3" fill="#5A3A12"/><circle cx="' + (x - 6) + '" cy="' + (y - 4) + '" r="5.2" fill="#9FD8F0" stroke="#5A3A12" stroke-width="2"/><circle cx="' + (x + 6) + '" cy="' + (y - 4) + '" r="5.2" fill="#9FD8F0" stroke="#5A3A12" stroke-width="2"/>' +
    '<circle cx="' + (x - 6) + '" cy="' + (y - 4) + '" r="1.6" fill="#2A1A0A"/><circle cx="' + (x + 6) + '" cy="' + (y - 4) + '" r="1.6" fill="#2A1A0A"/><path d="M' + (x - 6) + ' ' + (y + 6) + 'q6 5 12 0" fill="none" stroke="#2A1A0A" stroke-width="1.6" stroke-linecap="round"/>' +
    '<path d="M' + (x - 14) + ' ' + (y + 14) + 'h28v14h-28Z" fill="#3D6FB0"/></g>'; }
  function scene(k){
    const bg = '<rect width="360" height="170" fill="#F6ECD6"/><rect y="146" width="360" height="24" fill="#8A5A32"/>';
    const beam = deg => '<g transform="rotate(' + deg + ' 180 46)"><rect x="92" y="42" width="176" height="7" rx="3.5" fill="#C9973B" stroke="#6E4E18"/><path d="M100 49L84 114M100 49L136 114M260 49L232 114M260 49L288 114" stroke="#8C6420" stroke-width="1.2" stroke-dasharray="2.5 1.5"/>' +
      '<path d="M76 114Q110 132 144 114Z" fill="#C9973B" stroke="#6E4E18"/><path d="M224 114Q260 132 296 114Z" fill="#C9973B" stroke="#6E4E18"/>';
    const post = '<path d="M150 148L160 134H200L210 148Z" fill="#C9973B" stroke="#6E4E18"/><rect x="175" y="46" width="10" height="90" fill="#C9973B" stroke="#6E4E18"/><circle cx="180" cy="46" r="7" fill="#E8C26A" stroke="#6E4E18"/>';
    if(k === 0) return '<svg viewBox="0 0 360 170">' + bg + post + beam(-16) + weight(110, 116, 1) + weight(128, 112, 1) + '</g>' + weight(300, 150, 1.1) + weight(326, 150, .9) +
      '<text x="70" y="40" font-family="Fredoka,sans-serif" font-size="22" font-weight="700" fill="#C0392B">?!</text></svg>';
    if(k === 1) return '<svg viewBox="0 0 360 170">' + bg + post + beam(0) + '<g font-family="Fredoka,sans-serif" font-size="11" font-weight="700" fill="#3A2608">' +
      ['2', '+', '6'].map((c, i) => '<rect x="' + (90 + i * 14) + '" y="98" width="13" height="14" rx="2" fill="#FFF3D6" stroke="#8A6A44"/><text x="' + (96.5 + i * 14) + '" y="109" text-anchor="middle">' + c + '</text>').join('') +
      '<rect x="253" y="98" width="13" height="14" rx="2" fill="#FFF3D6" stroke="#8A6A44"/><text x="259.5" y="109" text-anchor="middle">8</text></g></g>' +
      '<rect x="166" y="66" width="28" height="20" rx="3" fill="#FFF3D6" stroke="#8A6A44"/><text x="180" y="81" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#C9973B">=</text>' +
      bro(44, 112, '#3A2410', '#E8B98E') + bro(318, 112, '#7A3B12', '#C98F62') + '</svg>';
    return '<svg viewBox="0 0 360 170">' + bg + post + beam(9) + weight(110, 116, 1) + '</g>' + tilt(246, 30) + bro(44, 112, '#3A2410', '#E8B98E') +
      '<text x="290" y="28" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#8B5A2B">hee hee!</text></svg>'; }
  W.intro = [['The Great Scale went wonky!', 'ตาชั่งใหญ่เบี้ยวไปหมดแล้ว!'],
    ['The Algebros found out: only a TRUE number sentence makes it level.', 'สองพี่น้องอัลจีบรอสค้นพบว่า ต้องวางประโยคตัวเลขที่ถูกต้องเท่านั้น ตาชั่งถึงจะตรง'],
    ['But 🐒 Tilt loves a wobbly scale. Beat him!', 'แต่เจ้าลิงทิลต์ชอบตาชั่งเบี้ยว ๆ — เอาชนะมันให้ได้!']];
  W.showIntro = function(){
    if(document.querySelector('.aw-intro')) return; let k = 0;
    const o = document.createElement('div'); o.className = 'aw-intro'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'The story of the Great Scale');
    const draw = () => { o.innerHTML = '<div class="aw-in-card">' + scene(k) + '<div class="aw-in-t">' + W.intro[k][0] + '</div><div class="aw-in-th">' + W.intro[k][1] + '</div>' +
      '<div class="aw-in-dots">' + W.intro.map((_, i) => '<i class="' + (i === k ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="aw-in-btns">' + (k < 2 ? '<button class="btn soft sp-btn sp-secondary" data-a="skip">Skip</button><button class="btn sp-btn sp-primary" data-a="next">Next ▶</button>' : '<button class="btn sp-btn sp-primary" data-a="skip">⚖️ Let\'s weigh!</button>') + '</div></div>';
      o.querySelectorAll('button').forEach(b => b.onclick = () => { try{ UISound.play('pop'); }catch(e){} if(b.dataset.a === 'next'){ k++; draw(); } else o.remove(); }); };
    draw(); document.body.appendChild(o); };
  const introKey = () => 'sp_numberboard_intro:' + (S.player || '');
  hall.title = 'Tap to see the story again'; hall.onclick = () => W.showIntro();
  const _showScreen = showScreen;
  showScreen = function(name){
    const r = _showScreen.apply(this, arguments);
    try{ if(name === 'menu' && S.player && !localStorage.getItem(introKey())){ localStorage.setItem(introKey(), '1'); setTimeout(W.showIntro, 450); } }catch(e){}
    return r; };

  // 🧾 the result card becomes a weigh slip: the scale levels for a win, tips for a loss, a stamp lands (← 5 How · 6 When)
  // 🏆 bg-5: o = {head, l, r} → a Weigh-Off slip: its own head + who sat on each pan (left = the winner side / you, right = the other seat)
  const xe = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  W.slip = function(won, o){
    const deg = won ? 0 : 10; o = o || {};
    return '<svg viewBox="0 0 300 92" aria-hidden="true"><rect width="300" height="92" fill="#FFFDF6"/>' +
      '<text x="8" y="14" font-family="Fredoka,sans-serif" font-size="9" font-weight="700" fill="#6B4A1A">' + xe(o.head || '⚖️ WEIGH HOUSE · WEIGH SLIP') + '</text>' +
      (o.l ? '<text x="65" y="89" text-anchor="middle" font-family="Nunito,sans-serif" font-size="9" font-weight="800" fill="#23254A">' + xe(o.l) + '</text>' : '') +
      (o.r ? '<text x="161" y="89" text-anchor="middle" font-family="Nunito,sans-serif" font-size="9" font-weight="800" fill="#23254A">' + xe(o.r) + '</text>' : '') +
      '<g transform="translate(-30 -6) scale(.78)"><path d="M150 118L160 104H200L210 118Z" fill="#C9973B" stroke="#6E4E18"/><rect x="175" y="40" width="10" height="66" fill="#C9973B" stroke="#6E4E18"/>' +
      '<g transform="rotate(' + deg + ' 180 40)"><rect x="110" y="36" width="140" height="6" rx="3" fill="#C9973B" stroke="#6E4E18"/><path d="M116 42L104 92M116 42L140 92M244 42L222 92M244 42L268 92" stroke="#8C6420" stroke-dasharray="2.5 1.5"/>' +
      '<path d="M98 92Q122 106 146 92Z" fill="#C9973B" stroke="#6E4E18"/><path d="M216 92Q245 106 274 92Z" fill="#C9973B" stroke="#6E4E18"/>' + weight(122, 92, .9) + weight(245, 92, .9) + '</g></g>' +
      (won ? '' : tilt(262, 52)) + '</svg>'; };
  function dressResult(){
    const card = document.getElementById('result-card'); if(!card || card.querySelector('.aw-slip') || !G) return;
    const P = G.players || [], me = P.find(p => !p.bot), bot = P.find(p => p.bot);
    let won = card.classList.contains('win') || /You beat|won!|🏆/.test((card.querySelector('h2, .gf-title, .title') || {}).textContent || '');
    if(me && bot) won = me.score >= bot.score;
    let o = null, stamp = won ? 'LEVEL ✓' : 'TILTED';
    const fw = G.fullWin;   // 🏆 bg-5: 📕 full rules = the Weigh-Off: final scores (racks + clock in), never a "LEVEL" stamp
    if(fw){ const sc = fw.scores, w = sc[0], l = sc[1] || ['', 0]; won = !fw.bot || fw.draw; stamp = fw.draw ? 'EVEN ⚖' : fw.bot ? 'TILTED' : 'WEIGHED ✓';
      const hu = fw.bot ? l : w, ot = fw.bot ? w : l; o = {head: '🏆 WEIGH HOUSE · THE WEIGH-OFF', l: hu[0] + ' ' + hu[1], r: ot[0] + ' ' + ot[1]}; }
    const d = document.createElement('div'); d.className = 'aw-slip';
    d.innerHTML = W.slip(won, o) + '<span class="aw-stamp ' + (won ? 'ok' : 'no') + '">' + stamp + '</span>';
    let a = card.querySelector('h2'); while(a && a.parentElement !== card) a = a.parentElement; if(a) a.insertAdjacentElement('afterend', d); else card.insertBefore(d, card.firstChild);
  }
  const res = document.getElementById('result');
  if(res && window.MutationObserver) new MutationObserver(() => { if(!res.classList.contains('hidden')) setTimeout(dressResult, 60); }).observe(res, {attributes: true, attributeFilter: ['class']});

  // 🏆 📕 full rules = the Weigh-Off (tournament day at the Weigh House)
  const sc = document.getElementById('sheet-card');
  if(sc && window.MutationObserver) new MutationObserver(() => { const h = sc.querySelector('h2'); if(h && h.textContent === 'Full rules · A-Math'){ h.textContent = '🏆 The Weigh-Off'; const b = sc.querySelector('.big'); if(b) b.textContent = '⚖️';
    h.insertAdjacentHTML('afterend', '<div style="font-weight:700;color:#6B4A1A;margin:-4px 0 6px">Real A-Math rules · tournament day at the Weigh House</div>'); } }).observe(sc, {childList: true});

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
      if(G && G.full){ try{ BAR.level('🏆 Weigh-Off · ' + THEMES[G.theme].icon, 'hc'); }catch(e){} }
      if(G && G.full && bc){ bc.innerHTML = '<span class="i">📘</span><span class="aw-lbl"><span class="ww">Manual</span><span class="pw aw-sr">Rules</span></span>'; }
    }catch(e){}
    return r; };
})();
