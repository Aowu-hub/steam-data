
(function(){
  if(typeof LEVELS === 'undefined' || typeof renderLevels !== 'function') return;
  const W = window.LC_WORLD = {on: true, version: 'bg-3', hour: null,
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
  /* 📜 bg-3: the 3-panel intro — 1 the storm · 2 the guild · 3 Munch (once per player · tap the lane to see it again) */
  function scene(k){
    const sign = (x, y, txt, rot) => '<g transform="rotate(' + (rot || 0) + ' ' + (x + 30) + ' ' + y + ')"><path d="M' + (x + 8) + ' ' + (y - 9) + 'v9M' + (x + 52) + ' ' + (y - 9) + 'v9" stroke="#5A5048" stroke-width="1.5"/><rect x="' + x + '" y="' + y + '" width="60" height="17" rx="3" fill="#7A4B2A" stroke="#4A2C16"/><text x="' + (x + 30) + '" y="' + (y + 12.5) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="10" font-weight="700" letter-spacing="1" fill="#FFE9B0">' + txt + '</text></g>';
    const tile = (x, y, c, r) => '<g transform="rotate(' + (r || 0) + ' ' + (x + 7) + ' ' + (y + 7) + ')"><rect x="' + x + '" y="' + y + '" width="14" height="15" rx="2" fill="#FBF4E4" stroke="#8A6A44"/><text x="' + (x + 7) + '" y="' + (y + 11.5) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="10" font-weight="700" fill="#2E2414">' + c + '</text></g>';
    const house = (x, roof) => '<path d="M' + x + ' 66L' + (x + 40) + ' 34L' + (x + 80) + ' 66Z" fill="' + roof + '" stroke="#3A2410"/><rect x="' + (x + 5) + '" y="66" width="70" height="84" fill="#F2E4C6" stroke="#8A6A44"/><rect x="' + (x + 30) + '" y="118" width="20" height="32" fill="#7A4B2A"/>';
    if(k === 0) return '<svg viewBox="0 0 360 170"><rect width="360" height="170" fill="#3C3F7A"/><path d="M0 0H360V40Q300 60 220 44T80 50T0 44Z" fill="#23254A"/>' +
      Array.from({length: 26}, (_, i) => '<path d="M' + (i * 15 + 4) + ' ' + (8 + (i % 4) * 9) + 'l-7 16" stroke="#9FB4E8" stroke-width="1.4" opacity=".7"/>').join('') +
      house(14, '#8C3B2E') + house(196, '#3F5D7A') + sign(24, 84, 'B K RY', -8) + sign(206, 84, 'TO  S', 10) +
      '<path d="M120 70q30 -24 60 -4t60 -6M110 100q40 -20 80 0" fill="none" stroke="#E3ECFF" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>' +
      tile(136, 52, 'A', -30) + tile(168, 40, 'E', 22) + tile(200, 60, 'Y', -12) + tile(150, 88, 'O', 40) + tile(318, 30, 'S', 18) +
      '<rect y="150" width="360" height="20" fill="#5E5A66"/><path d="M262 22l-10 18h9l-8 16" fill="none" stroke="#FFE36B" stroke-width="3" stroke-linejoin="round"/></svg>';
    if(k === 1) return '<svg viewBox="0 0 360 170"><rect width="360" height="170" fill="#F6ECD6"/><rect y="132" width="360" height="38" fill="#9A6438"/><rect y="128" width="360" height="8" fill="#7A4B2A"/>' +
      '<rect x="30" y="20" width="120" height="70" rx="4" fill="#C9A06A" stroke="#7A4B2A" stroke-width="2"/>' + Array.from({length: 12}, (_, i) => tile(36 + (i % 6) * 19, 28 + ((i / 6) | 0) * 30, 'LETTER'.concat('CRAFTS')[i])).join('') +
      '<g transform="translate(184 60)"><circle cx="16" cy="0" r="14" fill="#E8B98E"/><path d="M2 -4q2 -16 14 -15q12 -1 14 15q-6 -7 -14 -6q-8 -1 -14 6Z" fill="#3A2410"/><circle cx="11" cy="0" r="1.6" fill="#2A1A0A"/><circle cx="21" cy="0" r="1.6" fill="#2A1A0A"/><path d="M11 6q5 4 10 0" fill="none" stroke="#2A1A0A" stroke-width="1.5" stroke-linecap="round"/><path d="M-2 14h36v54h-36Z" fill="#23254A"/><path d="M4 18h24v46h-24Z" fill="#D9C7A0"/></g>' +
      '<g transform="translate(270 56)"><circle cx="16" cy="0" r="14" fill="#C98F62"/><path d="M2 -2q0 -18 14 -16q14 -2 14 16q-4 -9 -14 -9q-10 0 -14 9Z" fill="#7A3B12"/><circle cx="11" cy="0" r="1.6" fill="#2A1A0A"/><circle cx="21" cy="0" r="1.6" fill="#2A1A0A"/><path d="M11 6q5 4 10 0" fill="none" stroke="#2A1A0A" stroke-width="1.5" stroke-linecap="round"/><path d="M-2 14h36v58h-36Z" fill="#C0392B"/><path d="M4 18h24v50h-24Z" fill="#D9C7A0"/></g>' +
      '<rect x="210" y="112" width="60" height="10" rx="5" fill="#23254A"/><rect x="232" y="102" width="4" height="12" fill="#7A4B2A"/>' + sign(150, 10, 'BAKERY', 0) +
      '<path d="M215 12l4 -6M225 10l1 -7M206 14l-5 -5" stroke="#D9A441" stroke-width="2" stroke-linecap="round"/></svg>';
    return '<svg viewBox="0 0 360 170"><rect width="360" height="170" fill="#F6ECD6"/><rect y="132" width="360" height="38" fill="#9A6438"/>' +
      '<g transform="translate(-6 -143) scale(2.6)">' + munch(60, 108) + '</g>' + tile(262, 112, 'S', 12) + tile(286, 114, 'K', -16) + tile(306, 110, 'Y', 8) +
      '<path d="M236 70q8 -10 18 -4" fill="none" stroke="#7A4B2A" stroke-width="1.5"/><text x="250" y="62" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#4E8A2A">crunch!</text>' +
      '<text x="24" y="40" font-family="Fredoka,sans-serif" font-size="13" font-weight="700" fill="#7A4B2A">"I read by tasting!"</text></svg>'; }
  W.intro = [['A storm blew every letter off the shop signs on Lettercraft Lane!', 'พายุพัดตัวอักษรหลุดจากป้ายร้านทุกร้านบนถนนเล็ตเตอร์คราฟต์!'],
    ['The Letter Guild crafts new letters. You put them into words to fix the signs.', 'สมาคมตัวอักษรช่วยกันทำตัวอักษรใหม่ ส่วนเธอเอามาต่อเป็นคำเพื่อซ่อมป้าย'],
    ['But 🐛 Munch the bookworm nibbles loose letters, because he reads by tasting. Beat him!', 'แต่หนอนหนังสือมันช์ชอบแทะตัวอักษร เพราะมัน "อ่านด้วยการชิม" — เอาชนะมันให้ได้!']];
  W.showIntro = function(){
    if(document.querySelector('.lw-intro')) return; let k = 0;
    const o = document.createElement('div'); o.className = 'lw-intro'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'The story of Lettercraft Lane');
    const draw = () => { o.innerHTML = '<div class="lw-in-card">' + scene(k) + '<div class="lw-in-t">' + W.intro[k][0] + '</div><div class="lw-in-th">' + W.intro[k][1] + '</div>' +
      '<div class="lw-in-dots">' + W.intro.map((_, i) => '<i class="' + (i === k ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="lw-in-btns">' + (k < 2 ? '<button class="btn soft sp-btn sp-secondary" data-a="skip">Skip</button><button class="btn sp-btn sp-primary" data-a="next">Next ▶</button>' : '<button class="btn sp-btn sp-primary" data-a="skip">🖨️ Let\'s craft!</button>') + '</div></div>';
      o.querySelectorAll('button').forEach(b => b.onclick = () => { try{ UISound.play('pop'); }catch(e){} if(b.dataset.a === 'next'){ k++; draw(); } else o.remove(); }); };
    draw(); document.body.appendChild(o); };
  const introKey = () => 'sp_wordboard_intro:' + (S.player || '');
  lane.title = 'Tap to see the story again'; lane.onclick = () => W.showIntro();
  const _showScreen = showScreen;
  showScreen = function(name){
    const r = _showScreen.apply(this, arguments);
    try{ if(name === 'menu' && S.player && !localStorage.getItem(introKey())) setTimeout(() => { const m = document.getElementById('scr-menu'); if(!m || m.classList.contains('hidden') || localStorage.getItem(introKey())) return; localStorage.setItem(introKey(), '1'); W.showIntro(); }, 450); }catch(e){}
    return r; };

  /* 📜 bg-3: the result card becomes a signed guild scroll — a wax seal lands; a loss = Munch nibbled the corner (← 6 When) */
  const xe = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  W.scroll = function(o){
    const won = !!o.won, bite = won ? '' : '<path d="M300 14q-10 4 -8 12q-8 -2 -10 6q-6 -4 -12 2V8h30Z" fill="#F6ECD6"/>';
    return '<svg viewBox="0 0 320 112" aria-hidden="true"><path d="M18 10H302V102H18Z" fill="#FBF4E4" stroke="#C9A86A"/>' +
      '<rect x="6" y="4" width="16" height="104" rx="8" fill="#E8D4AA" stroke="#9A7A44"/><rect x="298" y="4" width="16" height="104" rx="8" fill="#E8D4AA" stroke="#9A7A44"/>' + bite +
      '<text x="160" y="26" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="10" font-weight="700" letter-spacing="1.2" fill="#7A4B2A">' + xe(o.head) + '</text>' +
      '<text x="160" y="50" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="700" fill="#23254A">' + xe(o.line) + '</text>' +
      '<text x="160" y="68" text-anchor="middle" font-family="Nunito,sans-serif" font-size="9.5" font-weight="700" fill="#6B4A1A">' + xe(o.sub || '') + '</text>' +
      '<path d="M36 92H136M150 92H230" stroke="#8A6A44" stroke-width="1"/><text x="86" y="88" text-anchor="middle" font-family="cursive" font-size="13" fill="#23254A">' + xe(o.sign) + '</text>' +
      '<text x="190" y="88" text-anchor="middle" font-family="cursive" font-size="12" fill="#23254A">Guild Master</text>' +
      '<text x="86" y="102" text-anchor="middle" font-family="Nunito,sans-serif" font-size="7" fill="#8A6A44">' + (won ? 'crafter' : 'better luck next time') + '</text><text x="190" y="102" text-anchor="middle" font-family="Nunito,sans-serif" font-size="7" fill="#8A6A44">Letter Guild</text>' +
      (won ? '' : '<g transform="translate(-28 -34) scale(.9)">' + munch(60, 108) + '</g>') + '</svg>'; };
  W.waxSeal = function(won){ const c = won ? ['#C0392B', '#86241A'] : ['#6E6A66', '#4A4642'];
    return '<svg class="lw-wax" viewBox="0 0 70 70" aria-hidden="true"><path d="M35 4C45 2 52 9 58 14C64 20 67 27 65 36C66 45 60 52 53 57C46 62 38 63 30 61C21 60 13 54 9 46C4 38 4 29 8 21C12 13 25 5 35 4Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2"/>' +
      '<circle cx="35" cy="33" r="19" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="3 2.5"/><text x="35" y="41" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="20" font-weight="700" fill="#FFE9B0">' + (won ? 'L' : '…') + '</text></svg>'; };
  function dressResult(){
    const card = document.getElementById('result-card'); if(!card || card.querySelector('.lw-scroll') || !G) return;
    const g = G, P = g.players || [], fw = g.fullWin;
    let won, line, sub, sign;
    if(fw){ won = !fw.draw && !fw.bot; const sc = fw.scores.map(s => s[0] + ' ' + s[1]).join(' – ');
      line = fw.draw ? 'A drawn trial' : fw.bot ? BOT_NAME + ' wins the trial' : fw.name + ' passes the trial'; sub = '🏆 ' + sc; sign = fw.draw ? 'both crafters' : fw.name; }
    else if(g.L && g.L.together){ const top = P.slice().sort((a, b) => b.score - a.score)[0] || {}; won = true; line = (top.name || '') + ' crafted the best words'; sub = P.map(p => p.name + ' ' + p.score).join(' – '); sign = top.name || ''; }
    else { const me = P.find(p => !p.bot) || {}, bot = P.find(p => p.bot) || {}; won = (me.score || 0) > (bot.score || 0);
      const n = Math.max(0, Math.min(5, typeof g.lvl === 'number' ? g.lvl : 0)); line = won ? 'The ' + W.shops[n] + ' sign shines again!' : BOT_NAME + ' nibbled this one'; sub = (me.name || '') + ' ' + (me.score || 0) + ' – ' + BOT_NAME + ' ' + (bot.score || 0); sign = me.name || ''; }
    const d = document.createElement('div'); d.className = 'lw-scroll';
    d.innerHTML = W.scroll({won, head: fw ? '🏆 LETTER GUILD · GUILD TRIAL' : '📜 LETTER GUILD · SCROLL OF MERIT', line, sub, sign}) + W.waxSeal(won);
    let a = card.querySelector('h2'); while(a && a.parentElement !== card) a = a.parentElement; if(a) a.insertAdjacentElement('afterend', d); else card.insertBefore(d, card.firstChild);
  }
  const res = document.getElementById('result');
  if(res && window.MutationObserver) new MutationObserver(() => { if(!res.classList.contains('hidden')) setTimeout(dressResult, 60); }).observe(res, {attributes: true, attributeFilter: ['class']});

  /* 🏆 bg-3: 📕 full rules = the Guild Trial (judges' table day at the Letter Guild) */
  const sc = document.getElementById('sheet-card');
  if(sc && window.MutationObserver) new MutationObserver(() => { const h = sc.querySelector('h2'); if(h && h.textContent === 'Full rules · Crossword'){ h.textContent = '🏆 The Guild Trial'; const b = sc.querySelector('.big'); if(b) b.textContent = '📜';
    h.insertAdjacentHTML('afterend', '<div style="font-weight:700;color:#7A4B2A;margin:-4px 0 6px">Real crossword rules · trial day at the Letter Guild</div>'); } }).observe(sc, {childList: true});

  const _startGame = startGame;
  startGame = function(){
    const r = _startGame.apply(this, arguments);
    try{
      const i = G && G.L ? LEVELS.indexOf(G.L) : -1, kid = !(G && G.full) && (i === 0 || i === 1 || (G && G.L && G.L.together));
      document.body.classList.toggle('lcw-kid', !!kid);
      const bc = document.getElementById('b-check');
      if(G && G.full){ try{ BAR.level('🏆 Guild Trial · ' + THEMES[G.theme].icon, 'hc'); }catch(e){} document.querySelectorAll('.br-clock .br-ck i').forEach(e => { e.textContent = '⏳'; }); }   // 🏆 bg-3: twin hourglasses
      if(G && G.full && bc){ bc.innerHTML = '<span class="i">📜</span><span class="aw-lbl"><span class="ww">Guild Book</span><span class="pw aw-sr">Rules</span></span>'; }
    }catch(e){}
    return r; };
})();
