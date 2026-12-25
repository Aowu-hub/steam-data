
window.FlingdomFair = (function(){
'use strict';
  /* ===== 🧑 the cast (SVG portraits, box 150 × 150 — drawn for the fl-r2 look test, kept as the one source) ===== */
  const INK = '#14234A', GREEN = '#4CC04A', GOLD = '#FFC83D';
  function mug(cx, cy, r, o = {}) {
    const skin = o.skin || '#F6C9A0';
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}" stroke="${INK}" stroke-width="${r*0.09}"/>`;
    const ey = cy + r * 0.05, ex = r * 0.34;
    const mood = o.mood || 'happy';
    if (o.eyesClosed) {
      s += `<path d="M${cx-ex-r*.12},${ey} q${r*.12},${r*.1} ${r*.24},0 M${cx+ex-r*.12},${ey} q${r*.12},${r*.1} ${r*.24},0" stroke="${INK}" stroke-width="${r*.07}" fill="none" stroke-linecap="round"/>`;
    } else {
      s += `<ellipse cx="${cx-ex}" cy="${ey}" rx="${r*.1}" ry="${r*.14}" fill="${INK}"/><ellipse cx="${cx+ex}" cy="${ey}" rx="${r*.1}" ry="${r*.14}" fill="${INK}"/>`;
      s += `<circle cx="${cx-ex+r*.04}" cy="${ey-r*.05}" r="${r*.04}" fill="#fff"/><circle cx="${cx+ex+r*.04}" cy="${ey-r*.05}" r="${r*.04}" fill="#fff"/>`;
    }
    s += `<ellipse cx="${cx-r*.55}" cy="${cy+r*.3}" rx="${r*.13}" ry="${r*.08}" fill="#FF8FA3" opacity=".7"/><ellipse cx="${cx+r*.55}" cy="${cy+r*.3}" rx="${r*.13}" ry="${r*.08}" fill="#FF8FA3" opacity=".7"/>`;
    const my = cy + r * 0.42;
    if (mood === 'happy') s += `<path d="M${cx-r*.2},${my} q${r*.2},${r*.22} ${r*.4},0" stroke="${INK}" stroke-width="${r*.07}" fill="#E5576B" stroke-linecap="round"/>`;
    else if (mood === 'worried') s += `<path d="M${cx-r*.16},${my+r*.06} q${r*.16},${-r*.12} ${r*.32},0" stroke="${INK}" stroke-width="${r*.07}" fill="none" stroke-linecap="round"/>`;
    else if (mood === 'calm') s += `<path d="M${cx-r*.12},${my} q${r*.12},${r*.08} ${r*.24},0" stroke="${INK}" stroke-width="${r*.06}" fill="none" stroke-linecap="round"/>`;
    else if (mood === 'proud') s += `<path d="M${cx-r*.22},${my-r*.02} q${r*.22},${r*.16} ${r*.44},-${r*.04}" stroke="${INK}" stroke-width="${r*.07}" fill="none" stroke-linecap="round"/>`;
    else if (mood === 'o') s += `<ellipse cx="${cx}" cy="${my+r*.04}" rx="${r*.09}" ry="${r*.12}" fill="${INK}"/>`;
    return s;
  }
  function body(cx, top, w, h, col, trim) {
    return `<path d="M${cx-w/2},${top+h} q0,-${h} ${w/2},-${h} q${w/2},0 ${w/2},${h} z" fill="${col}" stroke="${INK}" stroke-width="3"/>` + (trim ? `<path d="M${cx-w*.3},${top+h*.35} h${w*.6}" stroke="${trim}" stroke-width="5"/>` : '');
  }
  // cast portraits (box 150x150)
  const CAST = {
    flicky: () => `<g>${body(75,105,70,45,'#2E7DD7',GOLD)}<circle cx="45" cy="62" r="13" fill="#B97A48" stroke="${INK}" stroke-width="3"/><circle cx="105" cy="62" r="13" fill="#B97A48" stroke="${INK}" stroke-width="3"/>${mug(75,68,34,{skin:'#B97A48'})}<ellipse cx="75" cy="82" rx="20" ry="14" fill="#F2D3B0" opacity=".9"/>${mug(75,68,34,{skin:'transparent'}).replace(/<circle cx="75" cy="68"[^>]*>/,'')}<path d="M105,104 l26,-12 l4,14 z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><rect x="92" y="98" width="18" height="8" rx="3" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/><path d="M131,92 l8,-6 M133,100 h10 M131,108 l8,6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></g>`,
    swipe: () => `<g>${body(75,108,62,42,'#7C7F8C')}<path d="M110,140 q30,-10 24,-40" stroke="#5C5F6B" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M128,112 q8,-6 6,-14" stroke="#2B2E3A" stroke-width="13" fill="none"/><path d="M48,40 l6,-20 l14,16 z M102,40 l-6,-20 l-14,16 z" fill="#7C7F8C" stroke="${INK}" stroke-width="3"/>${mug(75,70,34,{skin:'#9DA0AC',mood:'o'})}<path d="M47,66 q28,-14 56,0 q-4,16 -16,14 q-12,-6 -24,0 q-12,2 -16,-14z" fill="#2B2E3A" opacity=".85"/><ellipse cx="63" cy="70" rx="4" ry="5" fill="#fff"/><ellipse cx="87" cy="70" rx="4" ry="5" fill="#fff"/><rect x="88" y="112" width="26" height="16" rx="3" fill="#F2E3B3" stroke="${INK}" stroke-width="2.5" transform="rotate(-14 101 120)"/><text x="98" y="125" font-size="9" font-family="Fira Sans" font-weight="800" fill="${INK}" transform="rotate(-14 101 120)">?</text></g>`,
    clank: () => `<g>${body(75,104,74,46,'#AEB8C8','#5A6A86')}<path d="M64,116 l11,10 l11,-10 v18 h-22z" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>${mug(75,72,32,{mood:'proud'})}<path d="M40,72 q0,-44 35,-44 q35,0 35,44 l-6,0 q-2,-30 -29,-32 q-27,2 -29,32z" fill="#C9D2E0" stroke="${INK}" stroke-width="3"/><rect x="47" y="44" width="56" height="15" rx="5" fill="#8C99AE" stroke="${INK}" stroke-width="3" transform="rotate(-18 75 51)"/><path d="M75,28 q4,-16 16,-18" stroke="#E5576B" stroke-width="8" fill="none" stroke-linecap="round"/></g>`,
    pip: () => `<g>${body(75,104,72,46,'#8BB04A','#6B4A2B')}<path d="M54,104 l-4,40 M96,104 l4,40" stroke="#6B4A2B" stroke-width="5"/>${mug(75,72,32,{skin:'#E9B98C',mood:'worried'})}<path d="M90,88 l26,-8" stroke="#E8C65A" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="75" cy="48" rx="50" ry="10" fill="#E8C65A" stroke="${INK}" stroke-width="3"/><path d="M50,48 q2,-26 25,-26 q23,0 25,26z" fill="#F2D77A" stroke="${INK}" stroke-width="3"/><path d="M52,40 h46" stroke="#C0392B" stroke-width="5"/></g>`,
    vela: () => `<g>${body(75,104,76,46,'#8E5BD8',GOLD)}<path d="M41,74 q-6,40 10,60 M109,74 q6,40 -10,60" stroke="#7A3E1E" stroke-width="12" fill="none" stroke-linecap="round"/>${mug(75,72,32,{mood:'happy'})}<path d="M42,60 q33,-34 66,0" fill="#7A3E1E" stroke="${INK}" stroke-width="3"/><ellipse cx="75" cy="40" rx="42" ry="9" fill="#5B2E9E" stroke="${INK}" stroke-width="3"/><path d="M57,40 q2,-20 18,-20 q16,0 18,20z" fill="#7240C4" stroke="${INK}" stroke-width="3"/><path d="M92,30 q30,-26 40,-6 q-14,4 -38,10" fill="#FFF3D6" stroke="${INK}" stroke-width="2.5"/></g>`,
    wren: () => `<g>${body(75,102,80,48,'#5F6F86','#E9E2CF')}${mug(75,72,32,{skin:'#EBC7A2',mood:'calm',eyesClosed:true})}<path d="M44,66 q0,-36 31,-36 q31,0 31,36 q-4,-20 -31,-22 q-27,2 -31,22z" fill="#D9D9DE" stroke="${INK}" stroke-width="3"/><circle cx="75" cy="30" r="11" fill="#D9D9DE" stroke="${INK}" stroke-width="3"/><path d="M75,19 l4,-12" stroke="#6B4A2B" stroke-width="3"/><path d="M79,7 l6,-3 l-2,7z" fill="#C0392B"/><circle cx="68" cy="122" r="4" fill="${GOLD}"/><circle cx="68" cy="132" r="4" fill="${GOLD}"/></g>`,
    quill: () => `<g>${body(75,104,72,46,'#E07A2E','#6B4A2B')}<rect x="93" y="112" width="18" height="12" rx="2" fill="#6B4A2B"/>${mug(75,72,32,{mood:'o'})}<path d="M43,64 q4,-36 32,-36 q30,0 33,36 l-8,-4 l-4,-14 l-6,10 l-8,-14 l-6,12 l-8,-12 l-6,14z" fill="#E86A3A" stroke="${INK}" stroke-width="3"/><circle cx="62" cy="46" r="11" fill="#9BE7FF" stroke="${INK}" stroke-width="4"/><circle cx="88" cy="46" r="11" fill="#9BE7FF" stroke="${INK}" stroke-width="4"/><path d="M73,46 h4" stroke="${INK}" stroke-width="4"/><path d="M110,110 l22,-30 l3,6 z" fill="#fff" stroke="${INK}" stroke-width="2"/></g>`,
    mare: () => `<g>${body(75,104,74,46,'#2E8C66','#F2E3B3')}${mug(75,72,32,{skin:'#C98B5E',mood:'calm'})}<path d="M43,62 q2,-32 32,-32 q30,0 32,32z" fill="#1E5E44" stroke="${INK}" stroke-width="3"/><path d="M40,62 h60 q10,0 16,6 h-76z" fill="#1E5E44" stroke="${INK}" stroke-width="3"/><path d="M106,120 q16,-24 32,-12 q-2,18 -20,26z" fill="#A0703E" stroke="${INK}" stroke-width="2.5"/><circle cx="128" cy="112" r="2.5" fill="${INK}"/></g>`,
    bastia: () => `<g>${body(75,104,74,46,'#8A5A2B','#FFC83D')}${mug(75,72,32,{skin:'#E8B88A',mood:'proud'})}<path d="M42,64 q0,-36 33,-36 q33,0 33,36 l-8,-10 l-8,8 l-8,-12 l-9,10 l-9,-10 l-8,12 l-8,-8z" fill="#6B4A2A" stroke="${INK}" stroke-width="3"/><path d="M47,30 h56 v-10 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8 v6 h-8 v-6 h-8z" fill="#C9A227" stroke="${INK}" stroke-width="2.5"/><path d="M52,104 q40,6 46,44" stroke="#D8C08A" stroke-width="5" fill="none"/><circle cx="62" cy="108" r="3.5" fill="#B8935A" stroke="${INK}" stroke-width="1.5"/><circle cx="80" cy="116" r="3.5" fill="#B8935A" stroke="${INK}" stroke-width="1.5"/><circle cx="92" cy="130" r="3.5" fill="#B8935A" stroke="${INK}" stroke-width="1.5"/></g>`,
    rumi: () => `<g>${body(75,102,82,48,'#D84A6A',GOLD)}<path d="M36,140 q39,-14 78,0" stroke="#FFF3D6" stroke-width="7" fill="none"/>${mug(75,72,32,{mood:'happy'})}<path d="M43,64 q0,-34 32,-34 q32,0 32,34 q8,28 -2,48 M43,64 q-8,28 2,48" stroke="#3A2A1E" stroke-width="10" fill="none"/><path d="M43,62 q2,-30 32,-30 q30,0 32,30 q-12,-14 -32,-14 q-20,0 -32,14z" fill="#3A2A1E"/><g transform="rotate(-14 75 30)"><path d="M52,36 l4,-22 l10,12 l9,-16 l9,16 l10,-12 l4,22z" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><circle cx="75" cy="28" r="3.5" fill="#E5576B"/></g></g>`,
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const PEOPLE = {
    flicky: {name: 'Flicky', em: '🐵', role: 'Fair herald · coach', quirk: 'trumpet goes pff when nervous', line: {hi: 'Step up, everyone!', beaten: 'What a throw!', won: 'Try again — I believe in you!'}},
    swipe: {name: 'Swipe', em: '🦝', role: 'no ticket (yet)', quirk: 'grabs stuck arrows "to help"'},
    clank: {name: 'Sir Clank', em: '🛡️', role: 'young knight', quirk: 'visor slams when embarrassed', look: {skin: 1, hair: 0, hairColor: 2, outfit: 2, outfitColor: 9, oc2: 21, acc: 0},
      line: {hi: 'Knights throw best!', beaten: '*clang!* …Well thrown.', won: 'A knight never misses!', tie: 'Hmph. A draw, newcomer.'}},
    pip: {name: 'Pip Furrow', em: '🌾', role: 'farm kid', quirk: 'chews a straw, counts on fingers', look: {skin: 2, hair: 3, hairColor: 2, outfit: 3, outfitColor: 3, oc2: 18, acc: 3},
      line: {hi: 'Um… good luck?', beaten: 'Wow! Show me how?', won: 'I did it! For the ox!', tie: 'Both of us! Ha!'}},
    vela: {name: 'Lady Vela', em: '👑', role: 'noble archer', quirk: 'hat feather droops / perks up', look: {skin: 0, hair: 1, hairColor: 1, outfit: 1, outfitColor: 6, oc2: 0, acc: 4},
      line: {hi: 'Nobles can shoot too!', beaten: "Again? I'll win next one!", won: 'Books were right!', tie: 'A tie! Once more?'}},
    wren: {name: 'Gran Wren', em: '🪶', role: 'keeper of the Quiet Hall', quirk: 'taps her chest twice to speak', look: {skin: 1, hair: 4, hairColor: 8, outfit: 2, outfitColor: 8, oc2: 20, acc: 0},
      line: {hi: 'Breathe first.', beaten: '…Good. You listened.', won: 'Breathe. Then again.', tie: 'Calm, both of us.'}},
    quill: {name: 'Tinker Quill', em: '🔧', role: 'inventor', quirk: 'goggles slide down', look: {skin: 0, hair: 3, hairColor: 16, outfit: 3, outfitColor: 1, oc2: 18, acc: 1},
      line: {hi: 'Steer gently!', beaten: 'Brilliant steering!', won: 'My feathers WORK!', tie: 'Same score? Curious!'}},
    mare: {name: 'Captain Mare', em: '🐎', role: 'stable keeper', quirk: 'pats every horse twice', look: {skin: 3, hair: 8, hairColor: 0, outfit: 7, outfitColor: 3, oc2: 0, acc: 0},
      line: {hi: 'Calm horses first.', beaten: 'Fine riding!', won: 'Steady wins.', tie: 'Neck and neck!'}},
    bastia: {name: 'Dame Bastia', em: '🏰', role: 'wall-keeper · Siege Yard', quirk: 'a knotted measuring rope · taps the wall and listens', look: {skin: 1, hair: 4, hairColor: 1, outfit: 2, outfitColor: 6, oc2: 0, acc: 0},
      line: {hi: 'No stone reaches MY tower!', beaten: 'Show me those numbers again…', won: 'My wall stands!', tie: 'Hmm, a draw.'}},   // 🏰 fl-s1b (Siege Yard pitch §2)
    rumi: {name: 'Queen Rumi III', em: '👸', role: 'host · Crown Day', quirk: 'crown tilts when she laughs', line: {hi: 'A crown is heavy to carry alone.'}}
  };
  for(const k in PEOPLE) PEOPLE[k].svg = () => CAST[k] ? CAST[k]() : '';
  /* every ground has its rival (pitch §2.2) — 🗡️ lance · 🥏 lid-shield = the knight; ⚫ sacks · 🔨 stake mallets = the farm kid */
  const RIVAL_OF = {javelin: 'clank', discus: 'clank', four: 'clank', shot: 'pip', hammer: 'pip', target: 'vela', homing: 'quill', kyudo: 'wren', mounted: 'mare', siegelab: 'bastia', holdwall: 'bastia', takewall: 'bastia', dthrow: 'flicky', dend: 'flicky'};
  /* 🎚️ levels → Fair rounds (same numbers, new names) — ribbon colours white · green · blue · red · purple · gold */
  const ROUNDS = [{name: 'Page Day', short: 'Page Day', col: '#FFFFFF', why: 'practice'}, {name: 'Village Round', short: 'Village', col: '#4CC04A'}, {name: 'Town Round', short: 'Town', col: '#2F8BE8'},
    {name: 'Castle Round', short: 'Castle', col: '#E5394B'}, {name: 'Royal Round', short: 'Royal', col: '#8E5BD8'}, {name: 'Crown Round', short: 'Crown', col: '#FFC83D'}];
  const GROUNDS = [{k: 'daily', icon: '🌟', name: 'Daily', c: '#22377A', modes: window.FlingdomDaily ? ['dthrow', 'dend'] : [], soon: !window.FlingdomDaily},   /* 🌟 psw-1: Daily first */
    {k: 'field', icon: '🏅', name: 'Field', c: '#3FA34D', modes: ['javelin', 'shot', 'hammer', 'discus', 'four']},
    {k: 'range', icon: '🏹', name: 'Range', c: '#C9921E', modes: ['target', 'homing', 'kyudo', 'mounted']},
    {k: 'siege', icon: '🏰', name: 'Siege Yard', c: '#8A5A2B', modes: ['takewall', 'holdwall', 'siegelab']}];   /* 🏰 fl-s1b · 🛡️ fl-s3a */
  const groundOf = mode => (GROUNDS.find(g => g.modes.indexOf(mode) >= 0) || GROUNDS.find(g => !g.soon && g.k !== 'daily')).k;
  /* 🌱 the origin each event comes from (Rope Day) — one line on its tag tooltip + the board mural */
  const ORIGIN = {javelin: 'the bridge poles', shot: 'the sand sacks', hammer: 'the stake mallets', discus: 'the lid-shields', four: 'all four Rope Day throws',
    target: 'the first rope line', homing: 'the rope line that bent round the rocks', kyudo: 'where the tired throwers rested and breathed', mounted: 'the riders who carried the rope', siegelab: 'the first trebuchet that flung the rope line over the flood', holdwall: 'the hay wall that kept the flood out all night', takewall: 'the morning everybody pushed together and the big cart rolled'};

  /* ===== drawings ===== */
  const face = (k, px, cls) => '<svg class="' + (cls || 'ff-face') + '" viewBox="0 0 150 150" width="' + (px || 48) + '" height="' + (px || 48) + '" aria-label="' + esc((PEOPLE[k] || {}).name || k) + '">' + (CAST[k] ? CAST[k]() : '') + '</svg>';
  function rosette(col, o){ o = o || {}; let p = '';
    for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2, x = 50 + Math.cos(a) * 30, y = 44 + Math.sin(a) * 30; p += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="13" ry="9" transform="rotate(' + (a * 180 / Math.PI).toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="' + col + '" stroke="#0B1430" stroke-width="2.5"/>'; }
    const inner = o.icon ? '<text x="50" y="54" font-size="26" text-anchor="middle">' + o.icon + '</text>' : o.stars != null ? [0, 1, 2].map(i => '<text x="' + (30 + i * 20) + '" y="' + (51 - (i === 1 ? 5 : 0)) + '" font-size="16" text-anchor="middle"' + (i < o.stars ? '' : ' opacity=".3"') + '>⭐</text>').join('') : '';
    return '<svg viewBox="0 0 100 124"' + (o.px ? ' width="' + o.px + '" height="' + Math.round(o.px * 1.24) + '"' : '') + (o.dull ? ' style="filter:grayscale(1) opacity(.5)"' : '') + ' aria-hidden="true">' +
      '<path d="M36,62 l-12,48 l14,-8 l8,14 l6,-50z M64,62 l12,48 l-14,-8 l-8,14 l-6,-50z" fill="' + col + '" stroke="#0B1430" stroke-width="2.5"/>' + p +
      '<circle cx="50" cy="44" r="27" fill="#FFF6DC" stroke="#0B1430" stroke-width="3"/><circle cx="50" cy="44" r="21" fill="none" stroke="' + (col === '#FFFFFF' ? '#9AA7C4' : col) + '" stroke-width="3" stroke-dasharray="3 3"/>' + inner + '</svg>'; }
  function pennants(n, w){ n = n || 14; w = w || 400; const cols = [GREEN, GOLD, '#22377A']; let s = '<path d="M0,3 Q' + w / 2 + ',17 ' + w + ',3" stroke="#5A3A1A" stroke-width="2" fill="none"/>';
    for(let i = 0; i < n; i++){ const t = (i + .5) / n, x = t * w, y = 3 + 14 * 4 * t * (1 - t) * .5; s += '<path d="M' + (x - 9).toFixed(1) + ',' + y.toFixed(1) + ' L' + (x + 9).toFixed(1) + ',' + y.toFixed(1) + ' L' + x.toFixed(1) + ',' + (y + 18).toFixed(1) + ' z" fill="' + cols[i % 3] + '" stroke="#0B1430" stroke-width="1.5"/>'; }
    return '<svg class="ff-pen" viewBox="0 0 ' + w + ' 26" preserveAspectRatio="none" aria-hidden="true">' + s + '</svg>'; }
  /* 🛡️ a herald shield (scroll) — one colour a seat, the leader wears the crown */
  const SHC = ['#2F8BE8', '#E5394B', '#8E5BD8', '#3FA34D'];
  const shield = (i, crown, hall) => '<svg class="sh" viewBox="0 0 26 30" aria-hidden="true">' + (crown ? '<path d="M7,6 l2,-5 l4,3 l4,-3 l2,5z" fill="' + (hall ? '#2A2A2A' : '#FFC83D') + '" stroke="#0B1430" stroke-width="1"/>' : '') +
    '<path d="M3,7 h20 v9 q0,9 -10,13 q-10,-4 -10,-13z" fill="' + (hall ? '#FBF7EC' : SHC[i % 4]) + '" stroke="' + (hall ? '#2A2A2A' : '#0B1430') + '" stroke-width="2"/>' +
    (hall ? '' : '<path d="M3,7 h20 v4 h-20z" fill="rgba(255,255,255,.3)"/>') + '</svg>';
  /* the Rope Day mural — the bridge with a gap (twist plant ①) */
  const mural = () => '<svg viewBox="0 0 96 34" aria-hidden="true"><rect width="96" height="34" rx="5" fill="#9ED7FF"/><path d="M0,24 q12,-6 24,0 v10 h-24z M72,24 q12,-6 24,0 v10 h-24z" fill="#4CC04A"/>' +
    '<path d="M0,30 h96 v4 h-96z" fill="#2F8BE8"/><path d="M18,21 h26 M52,21 h26" stroke="#8A5A2B" stroke-width="3"/><path d="M10,10 q38,-14 76,0" stroke="#FFC83D" stroke-width="1.4" stroke-dasharray="2 2" fill="none"/>' +
    '<text x="48" y="25" font-size="7" font-weight="800" text-anchor="middle" fill="#0B1430">gap</text></svg>';

  /* ===== 🧾 the Festival Board ===== */
  function board(menu, o){ o = o || {}; menu.classList.add('ff-board'); document.body.classList.add('ff-fair');
    const h = menu.querySelector('.ff-headbox'); if(!h) return;
    if(h.dataset.ff){ const w = h.querySelector('#who-name'); if(w) w.textContent = o.who || ''; return; } h.dataset.ff = '1';
    h.innerHTML = pennants(16) + '<h1 class="ff-title"><span class="g">GREAT FLING</span> <span class="y">FAIR</span></h1>' +
      '<div class="ff-who">👤 <span id="who-name">' + esc(o.who || '') + '</span> <button data-sound="none" onclick="changePlayer()">change</button></div>' +
      '<div class="ff-mural">' + mural() + '<span><b>Rope Day:</b> the town threw ropes, poles and sacks across the flood until a bridge was made. Every Fair throw comes from that day.</span></div>'; }
  function events(host, modes, pick, onPick, onGround){ const g0 = host.dataset.ground || groundOf(pick), G = GROUNDS.find(g => g.k === g0) || GROUNDS.find(g => !g.soon);
    const tags = [].concat(...GROUNDS.map(g => g.modes)).map(k => modes.find(m => m.k === k)).filter(Boolean);   /* every tag is on the board; the other grounds' tags wait folded (.ff-off) */
    host.innerHTML = '<div class="ff-lab">① Pick a ground</div><div class="ff-grounds">' + GROUNDS.map(g => '<button class="ff-ground' + (g.k === G.k ? ' on' : '') + (g.soon ? ' soon' : '') + '" data-g="' + g.k + '" data-sound="pop" style="--c:' + g.c + '" aria-pressed="' + (g.k === G.k) + '"><span class="i">' + g.icon + '</span>' + g.name + (g.soon ? ' 🔜' : '') + '</button>').join('') + '</div>' +
      '<div class="ff-lab">② Event · its rival</div><div class="ff-tags">' + tags.map((m, i) => { const r = PEOPLE[RIVAL_OF[m.k]] || PEOPLE.flicky;
        return '<button class="ff-tag ui-mbtn' + (m.k === pick ? ' on' : '') + (m.soon ? ' soon' : '') + (G.modes.indexOf(m.k) < 0 ? ' ff-off' : '') + '" data-k="' + m.k + '" data-sound="' + (m.soon ? 'none' : 'pop') + '" style="--tilt:' + ([-1.2, 1, -0.6, 1.4, -1, 0.8][i % 6]) + 'deg" title="' + esc('From Rope Day: ' + (ORIGIN[m.k] || '')) + '" aria-pressed="' + (m.k === pick) + '">' +
          face(RIVAL_OF[m.k] || 'flicky', 42) + '<span>' + m.icon + ' ' + esc(m.name) + (m.soon ? ' 🔜' : '') + '<small>' + (m.k === 'dthrow' || m.k === 'dend' ? esc(m.sub) : (m.k === 'holdwall' ? 'for ' : 'vs ') + esc(r.name)) + '</small></span></button>'; }).join('') + '</div>';
    host.querySelectorAll('.ff-ground').forEach(b => b.onclick = () => { const g = GROUNDS.find(x => x.k === b.dataset.g); if(g.soon || !modes.some(m => g.modes.indexOf(m.k) >= 0)){ if(onGround) onGround(g); return; } host.dataset.ground = g.k;
      /* 🐞 fl-s1c (FB179672697599345): a ground tap only folded the tags — the old pick (🐎 mounted) stayed and ▶ Play opened it. Now a ground that doesn't hold the pick picks its own first event. */
      if(g.modes.indexOf(pick) < 0){ const k = g.modes.find(x => { const m = modes.find(y => y.k === x); return m && !m.soon; }); if(k && onPick(k) !== 'stop') return; }
      events(host, modes, pick, onPick, onGround); });
    host.querySelectorAll('.ff-tag').forEach(b => b.onclick = () => { if(onPick(b.dataset.k) !== 'stop'){ host.dataset.ground = groundOf(b.dataset.k); } }); }
  /* ④ a round = a rosette (the level card keeps .goal / .sub for the plate + screen readers) */
  const roundInner = (i, open, done) => rosette(ROUNDS[i].col, {icon: ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][i], dull: !open}) + '<div class="nm">' + ROUNDS[i].short + '</div>';
  const roundName = i => (ROUNDS[i] || ROUNDS[0]).name;
  /* 🤖 the ground's rival takes a seat (pick 4 ⭐) — a bot with a name, a face and a seed of its own */
  function rivalBot(mode, seed){ const k = RIVAL_OF[mode], R = PEOPLE[k]; if(!R || !R.look) return null;
    return {name: R.name, em: R.em, bot: true, rival: k, look: R.look, seed: seed || 77}; }
  const ticketRival = (mode, on) => { const k = RIVAL_OF[mode], R = PEOPLE[k]; if(!R) return '';
    return '<button class="ff-tk rival-pick' + (on ? '' : ' off') + '" data-sound="pop" aria-pressed="' + !!on + '" title="' + esc(R.name + ' (' + R.role + ') takes a seat') + '"><span class="tick">' + (on ? '✅' : '➕') + '</span>' + face(k, 44) + '<span>' + esc(R.name.split(' ').pop()) + '</span></button>'; };

  /* ===== 🎺 the turn card ===== */
  function turnHtml(p, head, sub, hall){
    if(hall) return '<div class="ff-turn hall"><span class="tx"><b>' + esc(p.em || '') + ' ' + esc(p.name) + '</b><small>' + esc(sub) + '</small></span></div>';
    return '<div class="ff-turn">' + face(p.rival || 'flicky', 60) + '<span class="tx"><b>' + esc(p.name) + ' ' + esc(head || 'steps up!') + '</b><small>' + esc(sub) + '</small></span></div>'; }

  /* ===== 📜 the herald scroll ===== */
  function scroll(el, players, lead, nowFn, valFn, o){ o = o || {}; el.classList.add('ff-scroll');
    el.innerHTML = players.map((p, i) => '<div class="p' + (nowFn(p) ? ' now' : '') + '">' + shield(i, players.length > 1 && p === lead && o.has(p), o.hall) + '<span class="nm"><span>' + esc(p.name) + '</span><b>' + esc(valFn(p)) + '</b></span></div>').join('') +
      (o.round != null ? '<div class="ff-rib" title="' + esc(roundName(o.round)) + '">' + rosette(o.hall ? '#E8E2D2' : ROUNDS[o.round].col, {icon: o.hall ? '' : ['🌱', '🐣', '🔦', '⚡', '🌋', '💀'][o.round]}) + '</div>' : ''); }

  /* ===== 🚩 pennant + 🪧 signpost: the chips stay the data, the Fair draws them ===== */
  function hud(wrap){ if(wrap.classList.contains('ff-hud')) return; wrap.classList.add('ff-hud');
    const w = wrap.querySelector('.fl-chip[data-k="wind"]'); if(!w) return;
    const pw = document.createElement('div'); pw.className = 'ff-penw off'; pw.innerHTML = '<span class="pole"></span><span class="flag"></span><span class="lb"></span>'; w.insertAdjacentElement('afterend', pw);
    const AR = {'⬆️': '↑', '↗️': '↗', '➡️': '→', '↘️': '↘', '⬇️': '↓', '↙️': '↙', '⬅️': '←', '↖️': '↖'};
    const read = () => { const t = w.textContent.trim(), m = t.match(/([\d.]+)\s*m\/s\s*(\S*)/), q = /\?/.test(t), s = m ? +m[1] : q ? 3 : 0, a = m ? m[2] : '';
      pw.classList.toggle('off', !t || wrap.classList.contains('ff-hall')); pw.classList.toggle('left', /⬅️|↖️|↙️/.test(a));
      pw.style.setProperty('--fl', Math.min(1, s / 6).toFixed(2)); pw.querySelector('.lb').textContent = q ? '? watch me' : m ? s.toFixed(1) + ' m/s ' + (AR[a] || '') : ''; };
    new MutationObserver(read).observe(w, {childList: true, characterData: true, subtree: true}); read(); }
  const hall = (wrap, on) => { wrap.classList.toggle('ff-hall', !!on); document.body.classList.toggle('ff-hall', !!on); };

  /* ===== 🎀 the Ribbon card ===== */
  function ribbon(card, o){ card.classList.add('ff-ribbon'); card.classList.toggle('hall', !!o.hall);
    const R = ROUNDS[o.round] || ROUNDS[0], h2 = card.querySelector('.gf-r-head h2'), ic = card.querySelector('.gf-r-ic');
    if(!o.hall) card.insertAdjacentHTML('afterbegin', pennants(14));
    if(ic) ic.innerHTML = rosette(o.hall ? '#E9DFC6' : R.col, {stars: o.stars || 0, dull: !o.won});
    if(h2) h2.innerHTML = o.hall ? esc(o.won ? 'The Quiet Hall · well breathed' : 'The Quiet Hall · breathe, then again') :
      '<span class="g">' + esc(R.name) + '</span><br>' + esc(o.won ? (o.round === 5 ? 'Crown ribbon won!' : 'Ribbon won!') : 'No ribbon yet');
    const top = card.querySelector('.gf-r-top'); let rv = null;
    if(top && o.rival){ const P = PEOPLE[o.rival], line = P && P.line ? (o.vs === 'beaten' ? P.line.beaten : o.vs === 'won' ? P.line.won : o.vs === 'tie' ? P.line.tie : P.line.hi) : '';
      if(line){ rv = document.createElement('div'); rv.className = 'ff-rival'; rv.innerHTML = face(o.rival, 58) + '<div class="bub">' + esc(line) + '</div>'; top.insertAdjacentElement('afterend', rv); } }
    else if(top && !o.hall){ rv = document.createElement('div'); rv.className = 'ff-rival'; const P = PEOPLE[o.host] ? o.host : 'flicky'; rv.innerHTML = face(P, 58) + '<div class="bub">' + esc(PEOPLE[P].line[o.won ? 'beaten' : 'won']) + '</div>'; top.insertAdjacentElement('afterend', rv); }
    if(!o.hall){ const rk = document.createElement('div'); rk.className = 'ff-rank'; const got = Math.max(0, o.ribbons || 0);
      rk.innerHTML = '<span>Fair rank&nbsp;</span>' + ROUNDS.map((r, i) => '<span title="' + esc(r.name) + '">' + rosette(r.col, {dull: i >= got}) + '</span>').join('');
      (rv || top).insertAdjacentElement('afterend', rk); } }

  return {CAST, PEOPLE, RIVAL_OF, ROUNDS, GROUNDS, ORIGIN, groundOf, face, rosette, pennants, shield, board, events, roundInner, roundName, rivalBot, ticketRival, turnHtml, scroll, hud, hall, ribbon, version: 'fl-s1c'};
})();
