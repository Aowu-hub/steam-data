
var IwMash = (function(){
  'use strict';
  const INK = '#3B2410';
  // 🅰️ way A: a real emoji that IS the word (Emoji ≤ 14 only, so old phones show it) — move into WordMaker `merge` when it goes live
  const REAL = {EGGPLANT: '🍆', POLICEMAN: '👮', CARTWHEEL: '🤸', HANDBALL: '🤾', THUNDERCLOUD: '⛈️', STORMCLOUD: '⛈️', RAINSTORM: '⛈️', SNOWFALL: '🌨️',
    RAINFALL: '🌧️', BOATMAN: '🚣', SNOWCAP: '🏔️', HEADSCARF: '🧕', NOTEPAD: '🗒️', MONEYBAG: '💰', SPACEWALK: '🧑‍🚀', FIREBALL: '☄️', SKYROCKET: '🚀',
    THUNDERBOLT: '⚡', PADLOCK: '🔒', EYEBALL: '👁️', BOWLINGBALL: '🎳'};
  // 🎨 colour words paint the body
  const TINT = {BLACK: ['#1B1B2A', 0.74], BLUE: ['#2F6BFF', 0.55], RED: ['#FF2E3B', 0.5], GREEN: ['#2FBF45', 0.52], WHITE: ['#FFFFFF', 0.62], GOLD: ['#FFC21F', 0.55], JET: ['#1B1B2A', 0.74]};
  // 📍 the first part's word → its spot (anything not here: body rule, else badge)
  const MOD = {};
  const put = (spot, words, extra) => words.split(' ').forEach(w => { MOD[w] = Object.assign({spot}, extra || {}); });
  put('top', 'SUN RAIN CLOUD STORM THUNDER FOG SKY WIND STEAM HAT CAP FLAG');
  put('top', 'KING QUEEN', {pic: '👑'});
  put('sky', 'MOON');
  put('under', 'SEA SAND WATER DESERT MOUNTAIN EARTH');
  put('behind', 'FIRE LIGHT HEAT NIGHT SPACE FLASH AIR LAMP CANDLE LANTERN ICE');
  put('pattern', 'STAR SPARK SNOW FALL SEED HEART BEAD BUTTON');
  put('nose', 'SWORD NEEDLE PIN PENCIL STICK SAW');
  put('ears', 'CAT FOX WOLF');
  put('horns', 'BULL RAM GOAT');
  put('wings', 'BAT WING');
  put('stripes', 'TIGER');
  Object.keys(TINT).forEach(w => { MOD[w] = {spot: 'tint'}; });
  // 🐾 creatures (peek out of a 🏠 door / a box) · 📦 bodies that things peek OUT of
  const CREATURE = new Set('DOG BIRD ANT BUG PIG COW HORSE SHEEP GOOSE HEN FROG SNAIL SPIDER MAN LADY BABY POLICE COOK GUARD MOUSE BEAR CAT FOX WOLF LION TURTLE CRAB SEAL WHALE GHOST DOLL TOY'.split(' '));
  const HOLDER = new Set('BOX BAG BOWL CUP POT BED BASKET CAN JAR PEN CART BATH HOLE NEST CASE PAN TRAP KITBAG'.split(' '));
  // 🔧 fix table: words that come out odd. Any spot number can be set: mx my ms (first part x y size) · mr (turn) · ma (see-through) ·
  // hx hy hs (body x y size) · head / pic (swap the body / first picture) · flip (mirror the first part)
  const FIX = {
    SNOWBALL: {spot: 'inside', head: '⚪', ms: 1.05},   // a white snow ball with the flake inside (plan)
    DOGHOUSE: {spot: 'door'},
    BEDBUG: {spot: 'under', ms: 1.45, my: 0.55},       // the bug sits on its bed
    DOORBELL: {spot: 'behind', ma: 1, ms: 2.3, hs: 1.05, hx: 0.42, hy: 0.05},   // the bell on the door
    SWORDFISH: {spot: 'nose', mr: 0.8},                // 🗡️ turned so the blade points out in front
    CATBED: {spot: 'in'}, CATNAP: {spot: 'in'}
  };
  // default numbers per spot (r units; the card shows ±1.4 r) — first = the first part is painted BEHIND the body
  const SPOT = {
    badge:   {mx: -0.8, my: -0.8, ms: 0.66, mr: -0.18, hx: 0.14, hy: 0.16, hs: 1.82},
    top:     {mx: 0, my: -0.8, ms: 0.85, hx: 0, hy: 0.32, hs: 1.65},
    sky:     {mx: 0.66, my: -0.68, ms: 0.78, mr: 0.2, hx: -0.08, hy: 0.16, hs: 1.85, first: true},
    under:   {mx: 0, my: 0.72, ms: 1.6, hx: 0, hy: -0.18, hs: 1.6, first: true},
    behind:  {mx: 0, my: 0, ms: 2.45, ma: 0.5, hx: 0, hy: 0.06, hs: 1.75, first: true},
    pattern: {ms: 0.42, hx: 0, hy: 0.06, hs: 2.0},
    nose:    {mx: -0.8, my: 0.04, ms: 1.0, mr: 0, hx: 0.24, hy: 0.06, hs: 1.75, first: true},
    ears:    {hx: 0, hy: 0.2, hs: 1.8},
    horns:   {hx: 0, hy: 0.22, hs: 1.75},
    wings:   {hx: 0, hy: 0.08, hs: 1.6},
    stripes: {hx: 0, hy: 0.06, hs: 2.0},
    tint:    {hx: 0, hy: 0.06, hs: 2.1},
    peek:    {mx: 0.5, my: -0.48, ms: 1.15, mr: 0.12, hx: -0.12, hy: 0.16, hs: 1.75, first: true},
    in:      {mx: 0.02, my: -0.4, ms: 1.1, hx: 0, hy: 0.28, hs: 1.8, first: true},
    door:    {mx: 0, my: 0.5, ms: 0.62, hx: 0, hy: 0.02, hs: 2.15},
    inside:  {mx: 0, my: 0.04, ms: 0.95, hx: 0, hy: 0.04, hs: 2.05}
  };
  const P5 = [[-0.5, -0.28, -0.3], [0.12, -0.46, 0.25], [0.5, 0.02, 0.1], [-0.18, 0.3, 0.35], [0.36, 0.48, -0.2]];
  const isOff = () => api.OFF || (typeof window !== 'undefined' && window.IW_MASH_OFF);

  function spotOf(p){
    const w = String(p.word || '').toUpperCase(), m = p.parts[0].w, h = p.parts[1].w;
    if(REAL[w]) return {spot: 'real', pic: REAL[w]};
    const f = FIX[w] || {};
    let base;
    if(f.spot) base = {spot: f.spot};
    else if(MOD[m]) base = MOD[m];
    else if(h === 'HOUSE' && CREATURE.has(m)) base = {spot: 'door'};
    else if(HOLDER.has(h)) base = {spot: 'in'};
    else if(h === 'HOUSE' || CREATURE.has(m)) base = {spot: 'peek'};
    else base = {spot: 'badge'};
    return Object.assign({}, SPOT[base.spot], base, f, {spot: base.spot});
  }

  // the body painted alone on a scratch canvas (tint · stripes) then laid on the card
  function scratch(c, draw, size){
    const m = c.getTransform ? c.getTransform() : null, sc = m ? Math.hypot(m.a, m.b) || 1 : 1, n = Math.max(8, Math.ceil(size * sc * 1.2));
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const o = cv.getContext('2d');
    o.translate(n / 2, n / 2); o.scale(sc, sc); draw(o); return {cv, d: n / sc};
  }
  function sticker(c, x, y, rad, rot){
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.shadowColor = 'rgba(40,20,0,.28)'; c.shadowBlur = rad * 0.35; c.shadowOffsetY = rad * 0.08;
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, rad, 0, Math.PI * 2); c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = rad * 0.1; c.strokeStyle = '#FFB13B'; c.stroke(); c.restore();
  }
  function ear(c, x, y, s, lean, col, inner){
    c.save(); c.translate(x, y); c.rotate(lean); c.lineJoin = 'round'; c.lineWidth = s * 0.1; c.strokeStyle = INK;
    c.fillStyle = col; c.beginPath(); c.moveTo(-s * 0.5, s * 0.35); c.quadraticCurveTo(-s * 0.32, -s * 0.5, 0, -s * 0.7); c.quadraticCurveTo(s * 0.32, -s * 0.5, s * 0.5, s * 0.35); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = inner; c.beginPath(); c.moveTo(-s * 0.26, s * 0.25); c.quadraticCurveTo(-s * 0.14, -s * 0.25, 0, -s * 0.4); c.quadraticCurveTo(s * 0.14, -s * 0.25, s * 0.26, s * 0.25); c.closePath(); c.fill(); c.restore();
  }
  function horn(c, x, y, s, side, curl){
    c.save(); c.translate(x, y); c.scale(side, 1); c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 0); if(curl) c.bezierCurveTo(s * 0.7, -s * 0.5, s * 0.95, s * 0.25, s * 0.45, s * 0.3); else c.quadraticCurveTo(s * 0.55, -s * 0.05, s * 0.62, -s * 0.62);
    c.lineWidth = s * 0.34; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * 0.22; c.strokeStyle = curl ? '#D9B27A' : '#F3E6C8'; c.stroke(); c.restore();
  }
  function wing(c, x, y, s, side, bat){
    c.save(); c.translate(x, y); c.scale(side, 1); c.lineJoin = 'round'; c.lineWidth = s * 0.07; c.strokeStyle = INK; c.fillStyle = bat ? '#4A3A6A' : '#FFFFFF';
    c.beginPath(); c.moveTo(0, -s * 0.1);
    if(bat){ c.quadraticCurveTo(s * 0.6, -s * 0.7, s * 1.05, -s * 0.3); c.quadraticCurveTo(s * 0.85, -s * 0.05, s * 0.8, s * 0.2); c.quadraticCurveTo(s * 0.6, 0, s * 0.48, s * 0.3); c.quadraticCurveTo(s * 0.3, s * 0.05, 0, s * 0.25); }
    else { c.quadraticCurveTo(s * 0.5, -s * 0.75, s * 1.05, -s * 0.45); c.quadraticCurveTo(s * 0.95, -s * 0.15, s * 0.75, -s * 0.05); c.quadraticCurveTo(s * 0.85, s * 0.12, s * 0.6, s * 0.2); c.quadraticCurveTo(s * 0.6, s * 0.35, 0, s * 0.25); }
    c.closePath(); c.fill(); c.stroke(); c.restore();
  }

  function paint(c, p, r, picAt){
    if(isOff() || !p || p.merge || p.mode !== 'plus' || !p.parts || p.parts.length !== 2) return false;
    const st = stickerOf(p.word);   // ✏️ iw-r15 way C: Aowu's Gemini word sticker wins once it has loaded (else the mash below)
    if(st){ const d = r * 2.7;   /* 🔍 iw-r16: fills the card (was 2.3) */ c.drawImage(st, -d / 2, r * 0.06 - d / 2, d, d); spark(c, r); return true; }
    const S = spotOf(p), mw = p.parts[0].w, hw = p.parts[1].w, mp = S.pic || p.parts[0].pic, hp = S.head || p.parts[1].pic;
    const head = (g, x, y, size, a) => { if(a == null || a >= 1) picAt(g, hp, x, y, size, S.head ? null : hw); else { const a0 = g.globalAlpha; g.globalAlpha = a0 * a; picAt(g, hp, x, y, size, S.head ? null : hw); g.globalAlpha = a0; } };
    const mod = (x, y, size, rot, a) => { c.save(); c.translate(x, y); if(rot) c.rotate(rot); if(S.flip) c.scale(-1, 1); if(a != null) c.globalAlpha *= a; picAt(c, mp, 0, 0, size, S.pic ? null : mw); c.restore(); };
    const HX = S.hx * r, HY = S.hy * r, HS = S.hs * r;
    if(S.spot === 'real'){ picAt(c, S.pic, 0, r * 0.06, r * 2.35); spark(c, r); return true; }
    if(S.spot === 'tint' || S.spot === 'stripes'){
      const t = TINT[mw], sc = scratch(c, o => { head(o, 0, 0, HS);
        o.globalCompositeOperation = 'source-atop';
        if(t){ o.globalAlpha = t[1]; o.fillStyle = t[0]; o.fillRect(-HS, -HS, HS * 2, HS * 2); if(mw === 'WHITE'){ o.globalAlpha = 0.25; o.fillStyle = '#C9E6FF'; o.fillRect(-HS, -HS, HS * 2, HS * 2); } }
        else { o.globalAlpha = 0.9; o.fillStyle = '#FF9A1F'; o.globalAlpha = 0.35; o.fillRect(-HS, -HS, HS * 2, HS * 2); o.globalAlpha = 0.92; o.fillStyle = '#20140A';
          for(let i = -3; i <= 3; i++){ const x = i * HS * 0.16; o.beginPath(); o.moveTo(x - HS * 0.05, -HS); o.quadraticCurveTo(x + HS * 0.07, 0, x - HS * 0.05, HS); o.lineTo(x + HS * 0.02, HS); o.quadraticCurveTo(x + HS * 0.13, 0, x + HS * 0.02, -HS); o.closePath(); o.fill(); } }
      }, HS);
      c.drawImage(sc.cv, HX - sc.d / 2, HY - sc.d / 2, sc.d, sc.d); spark(c, r); return true;
    }
    if(S.first) mod(S.mx * r, S.my * r, S.ms * r, S.mr, S.ma);
    if(S.spot === 'wings'){ const s = r * 0.95, bat = mw === 'BAT'; wing(c, HX - HS * 0.22, HY - HS * 0.1, s, -1, bat); wing(c, HX + HS * 0.22, HY - HS * 0.1, s, 1, bat); }
    if(S.spot === 'horns'){ const curl = mw === 'RAM', s = r * 0.62; horn(c, HX - HS * 0.18, HY - HS * 0.3, s, -1, curl); horn(c, HX + HS * 0.18, HY - HS * 0.3, s, 1, curl); }
    if(S.spot === 'ears'){ const col = {CAT: '#F7A440', FOX: '#F07A2A', WOLF: '#9AA3AE'}[mw] || '#C08A52', s = r * 0.62;
      ear(c, HX - HS * 0.24, HY - HS * 0.36, s, -0.32, col, '#FFB3C7'); ear(c, HX + HS * 0.24, HY - HS * 0.36, s, 0.32, col, '#FFB3C7'); }
    head(c, HX, HY, HS);
    switch(S.spot){
      case 'badge': sticker(c, S.mx * r, S.my * r, S.ms * r * 0.72, S.mr); mod(S.mx * r, S.my * r, S.ms * r, S.mr); break;
      case 'top': mod(S.mx * r, S.my * r, S.ms * r, S.mr); break;
      case 'pattern': P5.forEach(([x, y, a], i) => mod(HX + x * HS * 0.62, HY + y * HS * 0.62, S.ms * r * (i % 2 ? 0.85 : 1), a)); break;
      case 'ears': if(mw === 'CAT' || mw === 'FOX'){ c.save(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = r * 0.045;   // whiskers
        [[-0.12, 0], [0, 0.02], [0.12, 0.04]].forEach(([a]) => { c.beginPath(); c.moveTo(HX - HS * 0.36, HY + HS * 0.02); c.lineTo(HX - HS * 0.62, HY + HS * (0.02 + a)); c.stroke(); }); c.restore(); } break;
      case 'door': { const dw = r * 0.5, dh = r * 0.58, dx = S.mx * r, dy = S.my * r;   // a dark arched doorway with the creature peeking out
        c.save(); c.beginPath(); c.moveTo(dx - dw / 2, dy + dh / 2); c.lineTo(dx - dw / 2, dy - dh * 0.1); c.arc(dx, dy - dh * 0.1, dw / 2, Math.PI, 0); c.lineTo(dx + dw / 2, dy + dh / 2); c.closePath();
        c.fillStyle = '#3A2414'; c.fill(); c.lineWidth = r * 0.05; c.strokeStyle = INK; c.stroke(); c.clip(); mod(dx, dy + dh * 0.12, S.ms * r); c.restore(); break; }
      case 'inside': mod(S.mx * r, S.my * r, S.ms * r, S.mr); break;
    }
    spark(c, r); return true;
  }
  function spark(c, r){ if(typeof window !== 'undefined' && window.IwLogo && IwLogo.art) IwLogo.art.sparkle(c, r * 0.95, -r * 0.95, r * 0.26); }

  // ✏️ iw-r15 way C — Aowu's Gemini word stickers (4×4 sheets, Drive `Claude outputs/imaword-icons/ImaWord-word-sticker-sheets.html`).
  // They live in data files IwStick1, IwStick2 … (remote/, one per sheet, 192 px webp) and come in the background AFTER the page is up
  // (server getImaWordStickers(i) → UI.loadData), so a word shows its sticker once its part has arrived; before that the mash draws it.
  const STK = {}, IMG = {};
  function addStickers(map){ Object.keys(map || {}).forEach(k => { const w = k.toUpperCase(); if(STK[w] !== map[k]) delete IMG[w]; STK[w] = map[k]; }); }   // pk-1: a newer copy redraws
  function stickerOf(w){ w = String(w || '').toUpperCase(); if(!STK[w]) return null;
    let im = IMG[w]; if(!im){ im = IMG[w] = new Image(); im.src = STK[w]; }
    return im.complete && im.naturalWidth ? im : null; }
  // 🃏 iw-r16: clue-card stickers (the small pictures a kid adds up: BOARD + WALK …) — IwArt.part draws one when it has loaded
  const CLU = {}, CIMG = {};
  function addClues(map){ Object.keys(map || {}).forEach(k => { const w = k.toUpperCase(); if(CLU[w] !== map[k]) delete CIMG[w]; CLU[w] = map[k]; }); }
  function clueOf(w){ w = String(w || '').toUpperCase(); if(!CLU[w]) return null;
    let im = CIMG[w]; if(!im){ im = CIMG[w] = new Image(); im.src = CLU[w]; }
    return im.complete && im.naturalWidth ? im : null; }
  // ⚡ iw-r17 (Aowu 11:59 "POTHOLE in game still shows the 2 emoji"): on the real server one part = one google.script.run (≈ 1–3 s), so 53 in a row took minutes.
  //   Now: 4 at a time · the round's own words jump the queue (IwMash.need(words) from newRound, via the PART index below) · order otherwise = 🃏 clue parts, then Ta-da.
  //   PART = "n:WORD WORD …|…" (which IwStick<n> holds a word) — rebuild it when a sheet is added (Test Harness/rounds/iw-r17/mkidx.py); a new part not listed here still loads at the end (asks n+1 … until '').
  const PART = '1:APPLETREE BOOKSHOP BOWTIE CAMPFIRE CARDOOR CARROTJUICE CARWHEEL CARWINDOW CATWALK CHEESECAKE EARACHE EARRING FOGHORN ORANGEJUICE SANDBAR TOOTHPICK|2:EGGSHELL FISHBALL FISHBONE GIFTSHOP GRAPEJUICE HAIRBRUSH HOTWATER KEYRING LEMONJUICE LEMONTREE MAILMAN MEATBALL MEATPIE ORANGETREE PEARTREE PLAYTIME|3:ARMCHAIR BACKACHE BACKBONE BACKDOOR BANANABREAD BATHWATER POSTCARD POSTMAN SCHOOLBELL SCHOOLBOY SCHOOLBUS SCHOOLGIRL SHOESHOP SKATEPARK SLEDDOG TOOTHACHE|4:BELLTOWER BOOKWORM BUTTERCOOKIE BUTTERDISH CAMPCHAIR CANDYAPPLE CANDYCORN CARDBOARD CARROTSTICK CARWASH CHERRYRED CLOCKTOWER COCONUTCAKE COCONUTMILK COFFEEBEAN COFFEESHOP|5:CORNBREAD CUPBOARD DISHWATER DOORSTEP DOORSTOP DRAGONFLY DRESSSHOP EARPLUG FARMYARD FINGERPRINT FISHFARM FISHFINGER FISHNET FISHSTICK FLOWERCHAIN FLOWERGIRL|6:HAIRPIN HANDTOOL HONEYCAKE HOUSEBOAT HOUSEMOUSE HOUSEWORK MILKMAN NOTEPAPER NUTCRACKER NUTSHELL NUTTREE PAPERCHAIN PAPERDOLL PAPERFLOWER PEASOUP POTATOSALAD|7:POTPIE RINGFINGER ROPEBRIDGE ROPELADDER SALTWATER SCHOOLBOOK SCHOOLWORK SCHOOLYARD SHELLFISH SOAPDISH SOUPSPOON TEALEAF TEATIME TRAPDOOR TREEFARM WALLPAPER|8:APPLEBUTTER BANANABOAT BEDPOST BELLBOY BELLFLOWER BOARDWALK BOXFISH BOXKITE BOXTURTLE BREADSTICK BUTTERMILK CARPET CLOCKWORK WATCHDOG WORKBOOK WORKSHOP|9:COFFEECAKE CORNFLOWER COUCHPOTATO DOORMAN EARDRUM FARMHAND FOOTBRIDGE FOOTHILL HAIRBALL HAIRNET HANDBOOK HANDRAIL HANDSAW HOMEWORK HONEYBEAR HONEYCOMB|10:KEYCARD KNEECAP LADDERTRUCK LEMONDROP LEMONSHARK MAILTRAIN MILKTOOTH NETBALL NEWSBOY NUTBUTTER PAPERBACK PAPERWORK PEAHEN PHONEBOOK PINENUT PINEWOOD|11:ANCHORMAN BACKBOARD BACKDROP BACKFIRE BACKHAND BACKSTOP BALLBOY BOATYARD BOTTLECAP BOXOFFICE SALADFORK STONEWALL TEACAKE TEASHOP WATCHTOWER WOODWORK|12:BRAINSTORM BREADBOARD BRUSHFIRE BUSBOY BUTTERBALL BUTTERNUT CAKEWALK CHAINMAIL CHAINSAW CHAIRMAN CHEESEBOARD CROSSBAR CROSSROAD CROSSWORD DATEBOOK DRESSSHIRT|13:EARPIECE EGGWHITE FISHEYE FISHSCALE FLYPAPER FLYWHEEL FOOTNOTE FOOTWORK GARLICBREAD HANDMIRROR HANDPICK HANDTRUCK HEADBOARD HEADLAMP HONEYMOON HOTROD|14:HOUSECOAT KEYPAD KEYSTONE KEYWORD LEMONGRASS NEWSFLASH PAINTWORK PAPERMONEY PEACOAT PEPPERCORN PLAYBACK PRINTSHOP RICEPAPER ROCKETFUEL ROSEWATER ROSEWOOD|15:SALADBAR SCHOOLBOARD SCHOOLKID SHIPYARD SHOEHORN STONEFISH STONEWORK SURFBOARD TEASING TIMECARD TIMECLOCK TOWNSHIP WALLFLOWER WASHBOARD WATCHMAN WEBPAGE|16:BACKDATE BACKWASH BACKWATER BANKBOOK BARROW BOTTLEBRUSH BOWWINDOW BRUSHWORK BUTTERBEAN BUTTERFISH WINDOWSEAT WOODWIND WORDPLAY WORKHORSE WORKSPACE YARDSTICK|17:CANAPE CORNICE CORNROW CROSSPIECE CROSSTIE CROSSWIND CUTBACK DATEPALM DOORPOST DREAMBOAT DRUMHEAD EGGHEAD EYEBOLT EYEPIECE EYETOOTH EYEWASH|18:FLYLEAF FOOTFALL FOOTGEAR FOOTMAN GEARSTICK GIFTHORSE GUITARFISH HAIRPIECE HANDCAR HANDWORK HEADPIECE HEADWATER HEADWIND HEADWORD HOTAIR HOTHEAD|19:HOTKEY KEYNOTE LEGWORK LOCKNUT LOCKSTEP NEWSHOUND NEWSPRINT PAGEANT PAGEBOY PANACHE PAPERTIGER PEAKING PIECEWORK PLAYBOOK POSTDATE ROSEWINDOW|20:ROWLOCK SHOETREE SOAPSTONE SOCKEYE STRAWFLOWER TENANT TENSING TIEPIN TIERED TULIPWOOD VANGUARD WALLEYE WATCHWORD WORDBOOK WORMWOOD YARDARM|21:BACK BAG BALL BED BIRD BLACK BOARD BOOK BOX BUTTER CAR DOG EYE FIRE FISH HAND HEAD HORSE HOT HOUSE ICE LIGHT MAN PAPER RED SEA SHIP SNOW TEA TREE WATER WORK|22:AIR APPLE BAR BELL BLUE BOAT BOY CAKE DOOR FLOWER FLY FOOT GREEN HOLE KEY KING NIGHT NUT PEA PIN POST RAIN SAND SCHOOL SHOE SHOP STICK STONE STORM SUN WIND WOOD|23:ANT BATH BEAN BERRY BREAD BRUSH BULL CAP CAT CHAIR COW CRAB CUP EAR FALL FARM HAIR HAT MAIL MOON NOTE PLAY POT SPACE TIME TOOTH WALL WASH WATCH WHEEL WHITE YARD|24:ACHE BANK BEAR BOW BOWL BUS CARD CLOUD COFFEE CORN CROSS DISH EGG HONEY HORN JUICE LEMON LOCK NET NEWS PEN PEPPER PIE PIECE PLANE SAW SOAP STAR STOP TEN WALK WORD|25:BABY BOTTLE BUG CART CHEESE CLOCK COCONUT DATE DRESS DROP FLAG FOX FROG LION MILK PET PINE POLICE PRINT RAIL RING ROAD ROW SALAD SHELL SKY TIE TOOL TRAP TRUCK WHALE WINDOW|26:BANANA BEE BONE BUBBLE CAMP CANDY CHAIN CHERRY COAT FINGER GEAR GIRL GOLD GRASS GUARD JET LADY LAMP LEAF MEAT PAGE PAINT PICK PLUG ROSE SEED SHARK STEP THUNDER TOWER TOY WORM|27:CAN CUT DRUM FLASH FOUR GOOSE HILL HOUND KIT LADDER MOUNTAIN ORANGE PAD PAN PARK PHONE PLANT POTATO RAM RICE ROCKET SKATE SNAKE SOUP SPIDER STEAM STRAW TICKET TOWN TURTLE WEB WING|28:ARM BASKET BRIDGE BUTTON CANDLE CARROT COOK COOKIE COUCH CRACKER DEER DOLL GIFT GLASSES GOAT HEN HOOK JAR LIP MELON MOUSE PEAR PIG ROPE SHAKE SHEEP SHIRT SLED SPOON TAP TIGER TRAIN|29:BAT BIKE BOLT BOOT BROOM BURGER CLIP FAIRY FEATHER FOG GO GRAPE HEART KNEE LEG MEDAL MONEY NEEDLE OFFICE PENCIL QUEEN RAT SEE SHIELD SING SOCK SURF TUNE TWO VAN WIN WOLF|30:AID ANCHOR AXE BEAD BOWLING BRAIN CAMERA CASH CASTLE COMB DART DAY DRAGON EAGLE EARTH FORK GHOST HOME KITE KNEES LAND MAGIC MAP MONKEY NAP OWL REST SALT STOOL SWAN TOAD WITCH|31:APE DESERT DOE DOVE DREAM FILM FUEL GARLIC GEM GLOVE GUITAR HAMMER HEAT KID LANTERN LOG MIRROR NEST NEW NOSE PALM PARROT PLANET ROD ROT SCALE SCARF SEAL SEAT SKI SNAIL SPARK|32:ANTHILL BABYBED BABYSHOE BABYTOOTH BEANBAG BEDBUG CATBED DOGBOWL EGGCUP SANDBOX STARFISH SUNBEAR SUNHAT TOYBOX TOYSHOP WATERBOTTLE|33:BIRDBATH BIRDHOUSE BLACKBEAR BLACKBERRY BLACKBIRD BLUEBIRD BLUESKY CATFISH COOKIEJAR COWGIRL DOGHOUSE DOLLHOUSE DOORBELL EGGPLANT FARMHOUSE FIREBALL|34:FIREWOOD FISHBOWL FLOWERBED GREENBEAN NIGHTLIGHT NIGHTTIME PAINTBOX PAPERBAG PAPERCUP PENCILBOX PIGFARM PLAYHOUSE POLICEDOG POLICEMAN QUEENBEE RAINCOAT|35:BLACKBEAN BLACKBOARD BLACKPEPPER RAINSTORM RAINWATER REDFOX SCHOOLHOUSE SEAHORSE SEALION SHEEPDOG SNOWBALL SNOWFALL SUNLIGHT TEABAG TREEHOUSE WATERFALL|36:BLACKSHEEP BLACKSWAN BOATHOUSE BREADBOX BULLDOG CAMPBED CANDLELIGHT CARTWHEEL CATNAP COFFEEPOT COOKBOOK COWBELL DOGSLED EYEBALL FIREANT FIREBELL|37:FIREFLY FOOTBATH GREENHOUSE GREENLIGHT GREENSNAKE HANDBALL HATSHOP HENHOUSE HORSEBACK HORSECART HORSESHOE ICETEA KEYHOLE KINGCRAB LAMPPOST LIGHTHOUSE|38:MAILBAG MOONLIGHT MOONWALK MOUNTAINLION NIGHTSHIRT PINBALL PINWHEEL PLAYPEN POLICEBOAT RAINFALL REDBIRD REDHEAD REDHOT REDLIGHT REDPEPPER ROSEBED|39:SANDBAG SANDCASTLE SANDPAPER SANDSTORM SEABED SEABIRD SEASNAKE SEASTAR SEAWATER SHOEBOX SNOWPEA SNOWSHOE SPACEWALK SPIDERMONKEY STARLIGHT STORMCLOUD|40:BLACKCHERRY BLUEBELL BLUECHEESE BLUECRAB BLUEFISH BLUEMOON TIGERSHARK TOOLBAG TOYDOG WATERBED WATERHOLE WATERTOWER WHALESHARK WHITEBOARD WHITEBREAD WINDSTORM|41:BLUEPRINT BOATMAN BREADBASKET BULLSHARK BUTTONHOLE CANDLESTICK COFFEEHOUSE CRABAPPLE EARTHWORM FEATHERBED FIREBIRD FIREBOAT FIRELIGHT FLYTRAP GHOSTTOWN GOATCHEESE|42:GOOSEEGG HANDCART HATBOX HORSEBOX ICEBOX ICESTORM LAMPLIGHT LIONFISH LOCKBOX MANHOLE MOONSTONE NIGHTDRESS NIGHTSCHOOL PIGPEN PINHOLE PLUGHOLE|43:POTHOLE RAINSTICK REDDEER REDWOOD SANDMAN SANDSTONE SEACOW SEAEAGLE SEAGRASS SEAWALL SKYLIGHT SKYROCKET SKYWALK SNOWDROP SNOWGOOSE SOAPBOX|44:AIRBAG AIRSPACE APPLECART BATHHOUSE SPIDERCRAB STEAMBOAT STEAMSHIP SUNDRESS SUNFISH TEAHOUSE THUNDERCLOUD TOWNHOUSE WATERBUG WATERWHEEL WINDFARM WINDOWBOX|45:BEADWORK BIRDSEED BLACKBOX BLACKICE BLACKTEA BLUEGRASS BOWLINGBALL BULLPEN CATBIRD CLOUDBERRY COWHAND CRABMEAT DISHPAN DOGFISH DOGWOOD FIREBOX|46:FIREDOOR FIREPLUG FLAGSHIP FLASHBACK FLASHCARD FOXHOUND GEARBOX GOOSEBERRY GUARDRAIL HEADSCARF HORSEPLAY ICECAP ICEPICK KINGFISH KINGSNAKE KITBAG|47:MONEYBAG NEEDLEWORK NIGHTCAP NIGHTFALL NIGHTWATCH NOTEPAD PADLOCK REDFISH REDPLANET SANDBANK SANDFLY SANDTRAP SAWFISH SAWHORSE SAWTOOTH SNAILMAIL|48:SNOWBANK SNOWCAP SPARKPLUG STICKBALL SUNLAMP THUNDERBOLT TURTLEDOVE WASHBOWL WATERCLOCK WATERSKI WHALEBONE WHEELHOUSE WHITEFISH WHITEPEPPER WINDSHIELD WINDSURF|49:AIRBRUSH AIRLOCK ANTLION BATTEN BUGBEAR BUTTONHOOK CAPRICE CAPSTONE CLOUDBANK COOKHOUSE COWPEA CRABGRASS WINGCHAIR WOLFHOUND WORMHOLE|50:DESERTFOX DOGLEG DOGWATCH EARNEST FALLBACK FIRETRAP FIREWALL FLAGMAN FLAGSTONE FOGBANK FROGFISH GOLDLEAF GREENHORN GUARDHOUSE HATPIN HATRED|51:HEARTACHE HEARTWOOD HEATSHIELD HORSEHAIR HOTBED ICEBOAT ICEFALL ICEHOUSE JETBLACK KINGBIRD KINGPIN KINGSHIP LADYFINGER LADYSHIP LANTERNFISH LIGHTSHIP|52:MANDATE MOONFISH NEEDLEFISH NIGHTJAR PINFEATHER POSTHOLE RAMJET RAMPAGE REDDISH SEABOARD SEADOG SEALANT SEARING SEEDBED SKYCAP SNOWBERRY|53:SNOWBIRD STARBOARD STICKPIN STORMDOOR WASHHOUSE WATERBIRD WEBBED WHALEBOAT WHITEWASH WINDBAG WINDFALL WINGMAN WINGNUT WOLFRAM|54:ART BEACH BIG CLEAN COLD DANCE DRINK EAT FAST FRUIT FUNNY GAME HAPPY JUMP LOOK MUSIC|55:BEANBAGCHAIR BLUEBERRYPIE BUTTERFLYNET COWBOYBOOT PARTY PINK READ ROUND SLEEP SLOW SWEET SWIM TALL WET YELLOW ZOO|56:BUILD CIRCUS COWBOYHAT DOCTOR GARDEN GOLDFISHBOWL JUNGLE KITCHEN LOUD MAGICCARPET MORNING NOTEBOOKPAPER PAPERAIRPLANE PEANUTBUTTER RAINBOWFISH SUNFLOWERSEED|57:OCEAN RACE ROBOT SHARP SHINY SMALL SMELL SOFT SOUND SPOOKY SPRING SUMMER TAIL TASTE VEGETABLE WARM|58:BAREFOOT BELIEF BREAKFAST FORTUNE GLASS HORSESHOECRAB PINEAPPLEJUICE POLAR QUIET REDCARPET SPOTS STICKY TOUCAN WATERMELONSEED WINTER WRITE|59:BIRTHDAY BROWN CLIMB COLOR DEEP FLOAT GROW HEAVY KICK LONG MELT OLD PURPLE STRIPES TREASURE TRUNK|60:BACKSPACEKEY BEANIE BOWHEADWHALE BULLDOGANT CASHEW CATALOG FORTY HORNET ICEBOXCAKE LEMONADE NEWSPAPERMAN SPICY SPORT SQUARE WHEELBARROW WILD|61:AIRMANSHIP BAND BRIGHT BULLDOGCLIP CARPETBAG CHAIRMANSHIP CHECK HANDBARROW HORSEMANSHIP JAM POP ROCK SPIN STRONG WAVE WORKMANSHIP|62:AIRPLANE APPLEJUICE APPLEPIE BABYBIRD BATHSOAP CUPCAKE HAIRCUT HOTDOG HOUSECAT MAILBOX MOONCAKE RAINBOW RAINCLOUD SNOWMAN SUNFLOWER TEACUP|63:AIRBUBBLE BACKYARD BANANATREE BASKETBALL BEDTIME BLACKCAT BLUEWHALE BOOKBAG BUBBLEBATH BUSSTOP BUSTICKET CANDYBAR CARHORN CHEESEBURGER CHERRYTREE COCONUTTREE|64:COCONUTWATER COFFEECUP COWBOY FIREMAN FIRETRUCK FIREWORK FLOWERPOT FOOTBALL FOOTPRINT GREENFROG GREENPEA HANDBAG HEADACHE HONEYBEE ICESKATE ICEWATER|65:JETPLANE MILKSHAKE MOUSETRAP NEWSPAPER NOTEBOOK PANCAKE PETSHOP PINETREE POLICECAR POTPLANT RAINDROP SCHOOLBAG SEASHELL SEATURTLE SEESAW SKATEBOARD|66:SNOWSTORM SOUPBOWL SPACEMAN SPACEROCKET SPIDERWEB STRAWBERRY STRAWHAT SUNGLASSES TEAPOT TEASPOON TOOLBOX TOOTHBRUSH TOOTHFAIRY TRAINTICKET TREEFROG WALLCLOCK|67:BALLPARK BLUEBERRY BOXCAR BROOMSTICK BULLFROG BUTTERCUP BUTTERFLY CARPARK DRUMSTICK EARPHONE EYEGLASSES FIRECRACKER FIREHOUSE FISHCAKE WATERTAP WHEELCHAIR|68:FISHHOOK FOOTSTEP GOLDFISH GREENPEPPER GREENSALAD GREENTEA HONEYPOT HOTCAKE HOTPEPPER HOUSEFLY KEYBOARD LADYBIRD LADYBUG LIPSTICK MOUNTAINBIKE MOUNTAINGOAT|69:NIGHTOWL PAINTBRUSH PAPERBOY PEANUT PINEAPPLE POSTBOX RAILROAD ROADMAP SALADBOWL SEAPLANE SNOWBOARD SOAPBUBBLE SPACESHIP STARSHIP STEPLADDER STOPLIGHT|70:BLACKHOLE CARTOON DARTBOARD FOREST FROGMAN HANDSHAKE HORSEMAN HOTPOT ICY IDEA ISLAND STOPWATCH THUNDERSTORM WATERMELON WHITEFLAG WHITERICE|71:KITTEN MANGO PARROT PICKAXE PIRATE RAILCAR RAILROADCAR ROADWORK SANDWICH SEASON SUNDAE TEACHER TENNIS TOADSTOOL TULIP WINDSOCK|72:AIRSHIP BANKNOTE BARBELL BARKING BATTERY BOTTLENOSE BULLHORN CAMERAMAN CANOE CARGO CARROT CLIPBOARD FILMSTAR GEMSTONE GOLDMEDAL GUARDDOG|73:HAMMERHEAD HANDBELL HEADDRESS HEADGEAR HEADLIGHT HEADPHONE HORSEFLY HOUSEPLANT NETWORK PARROTFISH PENGUIN PENLIGHT PLANETICKET POLICEVAN POSTOFFICE SPACEBAR|74:AIRMAIL BLACKTIE BOXWOOD BUSKING DISHEARTEN FIRESTORM FOXGLOVE GREENBACK STEAMBATH TAPWATER TEALIGHT TENPIN TIMEPIECE TOOLKIT TRUCKSTOP WINDOW|75:HOTHOUSE HOTPOTATO MEDALLION MOONFLOWER PENMANSHIP REDEYE REDFLAG SEAMANSHIP THUNDERHEAD WHITEWATER|76:BACKSPACE BOWHEAD PENMAN SEAMAN WORKMAN|77:BALLOON BLACKBALL CHEETAH CRICKET DONUT FIREEXTINGUISHER FREEZINGFACE LIGHTNINGBOLT LOLLIPOP PIANOKEYS REDCIRCLE TRACTOR UMBRELLAINRAIN VOLCANO WHEAT YOYO|78:BALLETSHOES BLUEHEART CLOSEDUMBRELLA CROISSANT DANCINGMAN FLAMINGO FLIPFLOPS KANGAROO KOALA LONGNECKDINOSAUR PUMPKINLANTERN RABBIT SLOTH SODACUP SPONGE YELLOWCHICK|79:BAGUETTE CACTUS CHESSPAWN CHRISTMASTREE CLOWN GAMECONTROLLER GRADUATIONCAP HIGHHEEL PARTYFACE PUFFERFISH SILLYFACE SPEEDBOAT TAXI TELESCOPE TOPHAT UPSIDEDOWNFACE|80:ALIEN BLACKHEART BROCCOLI CAMEL CHEQUEREDFLAG CORAL FOURLEAFCLOVER HOSPITAL MAGNIFYINGGLASS OCTOPUS OLDCLOCK ROOSTER SCORPION SHOWER SPARKLES STETHOSCOPE|81:BANKCARD BUILDER CRANEBUILDINGSITE FALLENLEAVES GLOWINGSTAR JUGGLER MAPLELEAF OLDKEY PIZZASLICE RHINO SHOOTINGSTAR SKUNK SQUIRREL TONGUE TORNADO UNICORN|82:ASIANCASTLE AVOCADO BASEBALL CRICKETBAT HOCKEYSTICK LETTUCE PHONERINGING PINGPONG RUGBYBALL SHAVEDICE SKIER SUITCASE SUNFACE SUNLOTION TOILETROLL VOLLEYBALL|83:BAGEL BLACKFLAG BROWNBEAR BROWNCIRCLE DARKMOON FULLMOONFACE GOLFFLAG GRANDMA HALFMOON HERBSPRIG OLDTEMPLEBUILDING PRICETAG SUNANDRAINCLOUD SUNBEHINDCLOUD TREX TWOFLAGS|84:BLUESQUARE CRYSTALBALL GREENSQUARE HOTFACE KARATESUIT PAELLAPAN PANDA PURPLECIRCLE PURPLEHEART PURPLEMONSTER PURPLESQUARE REDSQUARE SQUAREBUTTON TACO WAFFLE WHITESQUARE|85:COMPUTERMOUSE GLOBEAMERICAS GLOBEASIA GUIDEDOG KIDRAISINGHAND LAPTOP PLAYBUTTON POPCORN ROCKHAND SAXOPHONE SEALANDLOCK SIGNALBARS STONEHEAD SUBWAYTRAIN THEATREMASKS WILDBOAR|86:BALLOTBOX BIGGRIN BOXINGGLOVE CROCODILE DIZZYSTARS FERRISWHEEL FRIES HANDFINGERSSPREAD MOVIECLAPPER OPENPALMS PRETZEL RECEIPT SWIRL TICKEDBOX';
  const WHERE = {}; PART.split('|').forEach(seg => { const k = seg.indexOf(':'), n = +seg.slice(0, k); seg.slice(k + 1).split(' ').forEach(w => { if(w && !WHERE[w]) WHERE[w] = []; if(w) WHERE[w].push(n); }); });
  const KNOWN = PART.split('|').map(seg => +seg.slice(0, seg.indexOf(':'))), CLUEP = KNOWN.filter(n => n >= 21 && n <= 31), LAST = Math.max.apply(null, KNOWN);
  const SEQ = CLUEP.concat(KNOWN.filter(n => CLUEP.indexOf(n) < 0));
  const Q = { todo: SEQ.slice(), busy: {}, done: {}, run: 0, next: LAST + 1, off: false };
  // 🖼️ pk-1 (🃏 WisDeck chat, Aowu 2026-12-18 00:57 go): a part the shared Picture Pool knows loads through PicPool.load (one loader for every game +
  //   💾 its device copy: a part seen once shows at once next time, a newer copy on the server replaces it). Same 4-at-a-time queue, same SEQ / need() order.
  //   The pool's IwStick parts are read as data (never run); iwc parts → addClues, iw → addStickers — exactly what the part's own script did.
  //   A part the pool index doesn't list yet (a new IwStick<n> before tools/picpool-index.mjs) or a page without PicPool = the old way (getImaWordStickers + UI.loadData).
  let POOL = null;   // IwStick<n> → its pool sources (iw / iwc), read once from PicPool.files()
  const viaPool = n => { const P = window.PicPool; if(!P || !P.load || !P.files) return false;
    if(!POOL){ POOL = {}; P.files().forEach(f => { POOL[f.file] = f.srcs; }); } return !!POOL['IwStick' + n]; };
  const KIND = {}; function poolLoad(k){ const file = 'IwStick' + k, srcs = POOL[file]; let first = true;
    window.PicPool.load(file, (map, state) => { const got = Object.keys(map).length;
      if(got){ if(srcs.indexOf('iwc') >= 0) addClues(map); if(srcs.indexOf('iw') >= 0) addStickers(map); }
      if(!first) return; if(!got && state !== 'done' && state !== 'failed') return;   // still opening, nothing yet
      first = false;
      if(!got && state === 'failed' && !KIND[k]){ KIND[k] = 'old'; return oldLoad(k); }   // pk-1b (🖼️ ImaWord review): the pool gave up → ask the old way once
      Q.run--; delete Q.busy[k]; if(got) Q.done[k] = 1; else if(state === 'done' && k >= Q.next - 1) Q.next = 999; if(k === Q.next - 1) Q.tail = false; if(!KIND[k]) KIND[k] = 'pool'; pump(); }); }
  const canLoad = () => typeof google !== 'undefined' && google.script && google.script.run && window.UI && UI.loadData;
  function pump(){ if(!canLoad() || Q.off) return;
    while(Q.run < 4){ let n = Q.todo.shift(); if(n == null){ if(Q.next > 200 || Q.tail) return; n = Q.next++; Q.tail = true; }
      if(Q.done[n] || Q.busy[n]) continue; Q.busy[n] = 1; Q.run++; const k = n;
      if(viaPool(k)){ poolLoad(k); continue; }
      oldLoad(k); } }
  function oldLoad(k){
      google.script.run.withSuccessHandler(b => { Q.run--; delete Q.busy[k]; Q.done[k] = 1; if(!b){ if(k >= Q.next - 1) Q.next = 999; pump(); return; } UI.loadData(b).catch(() => {}).then(() => { if(k === Q.next - 1) Q.tail = false; pump(); }); })
        .withFailureHandler(() => { Q.run--; delete Q.busy[k]; pump(); }).getImaWordStickers(k); }
  function need(words){ const front = []; [].concat(words || []).forEach(w => (WHERE[String(w || '').toUpperCase()] || []).forEach(n => { if(!Q.done[n] && !Q.busy[n] && front.indexOf(n) < 0) front.push(n); }));
    if(front.length){ Q.todo = front.concat(Q.todo.filter(n => front.indexOf(n) < 0)); pump(); } }
  function loadStickers(){ pump(); }
  if(typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(pump, 300));
  // 🔍 iw-r19 (Fri 12-18 picture recheck, Aowu 12:02 "every word its own proper picture" + 12:03 "keep images consistent"): 🖼️ 4 Pics / 🎞️ 6 Pics cards are emoji —
  //   EMO = emoji → a sticker the game already has (306 of the 464, each checked by eye on a side-by-side sheet: Test Harness/rounds/iw-r19/). IwArt.part draws it when the card has no word.
  //   iw-r19b (Aowu 2026-12-18 08:11 sent page 4): the other 158 = their own Gemini stickers (IwStick77–86) added at the end of this list → all 464 4/6 Pics emoji draw a sticker.
  const EMO = {}; '🔥=FIRE 🚒=FIRETRUCK ❄️=SNOW 🧊=ICE ⛄=SNOWMAN 🍬=CANDY 🧁=CUPCAKE 🍯=HONEYPOT 🚀=ROCKET 🏎️=FAST 🎸=GUITAR 🥁=DRUM 🎵=TUNE ⚽=FOOTBALL 🏀=BASKETBALL 🎾=TENNIS 🍎=APPLE 🍌=BANANA 🍇=GRAPE 🍓=STRAWBERRY 😴=NAP 🛏️=BED 🌙=MOON 🎂=CAKE 🎁=GIFT 🎉=PARTY 🌶️=HOTPEPPER ☀️=SUN 💡=LIGHT 🕯️=CANDLE 🔦=PENLIGHT 🦋=BUTTERFLY 🐦=BIRD ✈️=AIRPLANE 🦇=BAT ⏰=CLOCK ⌚=WATCH 🪐=PLANET 🌌=SPACE 🐸=FROG 🌲=PINE 🌹=ROSE 🌊=SEA 💦=DROP 🐳=BLUEWHALE 🧣=SCARF 🎿=SKI 🌧️=RAIN 🌕=BLUEMOON 🐄=COW 🐖=PIG 🐬=BOTTLENOSE 🐚=SHELL 🦀=CRAB 🏫=SCHOOL 📚=BOOK ✏️=PENCIL 🎒=SCHOOLBAG 🦜=PARROT 🦉=OWL 🐧=PENGUIN 🦅=EAGLE 🐞=LADYBUG 🐜=ANT 🐛=BUG 🐶=DOG 🐱=CAT 🐠=PARROTFISH 🧸=TOY 🪁=KITE 🪆=DOLL 🏖️=BEACH 💧=RAINDROP ⭐=STAR 🌃=NIGHT 🌻=SUNFLOWER 🧀=CHEESE 🫐=BLUEBERRY 🧢=CAP 🍊=ORANGE 🥕=CARROT 🦊=FOX 🌸=FLOWER 🐷=PIG 🎀=BOW ☁️=CLOUD 🥛=MILK 🐑=SHEEP 🏔️=MOUNTAIN 🗼=TOWER 🏢=OFFICE 🐢=TURTLE 🐌=SNAIL 🐟=FISH 📖=SCHOOLBOOK 👓=GLASSES 📰=NEWS 🎨=PAINT 🖌️=PAINTBRUSH 🧹=BROOM 🧼=SOAP 🫧=BUBBLE 🛁=BATH 🍽️=DISH 🍴=FORK 🥄=SPOON 🧃=JUICE ☕=COFFEE 👶=BABY 🍼=BOTTLE 🐣=BABYBIRD 🍞=BREAD 🥪=SANDWICH 🥚=EGG 🍳=PAN 🐔=HEN 🌱=SEED 🪴=PLANT 🌳=TREE 🌴=PALM 🌷=TULIP 🦁=LION 🐒=MONKEY 🦈=SHARK 👟=SHOE 🥾=BOOT 👒=HAT ✉️=MAIL 📮=POSTBOX 📦=BOX 📬=MAILBOX ⛵=BOAT 🛶=CANOE 🚢=SHIP 🚗=CAR 🚓=POLICECAR 🌈=RAINBOW 🎲=GAME 🧩=PIECE 🏆=WIN 🥇=GOLDMEDAL 🏅=MEDAL 👀=SEE ⛺=CAMP 🪄=MAGIC 👻=GHOST 🕸️=SPIDERWEB 🐈‍⬛=BLACKCAT 🕷️=SPIDER 🐭=MOUSE 🪶=FEATHER ✂️=CUT 📌=PIN 🪡=NEEDLE 🚲=BIKE 🛞=WHEEL 🛒=CART 🧂=SALT 🐝=BEE 🐋=WHALE 🐍=SNAKE 🏜️=DESERT 🩹=AID 🖊️=PEN 📝=NOTE ✍️=WRITE 🧤=GLOVE 🌬️=WIND 🍃=LEAF ⛈️=STORM 👑=KINGSHIP 🪙=GOLD 🤖=ROBOT ⚙️=GEAR 🔋=BATTERY 🔩=BOLT 🪚=SAW 🪓=AXE 💇=HAIRCUT 💎=GEM 🍉=WATERMELON 🍦=MELT 🌰=NUT 🍔=BURGER 🥜=PEANUT 🥥=COCONUT 🐂=BULL 📯=HORN 🐕=HOUND 🐁=HOUSEMOUSE 🎤=SING 🔑=KEY ⌨️=KEYBOARD 🧱=WALL 🔨=HAMMER 👃=NOSE 🧦=SOCK 🔊=MUSIC 🔔=BELL 🍋=LEMON 🎪=CIRCUS 💰=MONEYBAG 💵=CASH 🏦=BANK 🏪=SHOP 🛍️=BAG 🪵=LOG 🪑=CHAIR 📄=PAPER 🛣️=ROAD 🚦=STOPLIGHT 🚧=ROADWORK 🌽=CORN 🤫=QUIET 🐻‍❄️=POLAR 🗺️=MAP 🥞=PANCAKE 🥣=BOWL 🍄=TOADSTOOL 🐯=TIGER 💍=RING 🪟=WINDOW 🕶️=SUNGLASSES 🚂=TRAIN 🚆=RAILCAR 🌉=BRIDGE 🌨️=SNOWSTORM 🏂=SNOWBOARD ⛸️=ICESKATE 🏰=CASTLE 🐉=DRAGON 🤴=KING 🛡️=SHIELD 🍫=BAR 🥔=POTATO 👴=OLD 🕳️=HOLE 🌩️=THUNDER 💭=DREAM 🌫️=FOG 🍵=GREENTEA 🌼=BUTTERCUP 👨‍🚀=SPACEMAN 🐺=WOLF 🪜=LADDER 🐐=GOAT 🧈=BUTTER 🚩=REDFLAG 🏳️=WHITEFLAG 🤿=FROGMAN ⛏️=PICKAXE 🧑‍🍳=COOK 🍲=POT 🏋️=BARBELL 🪨=ROCK ⚓=ANCHOR 🍛=RICE 🍜=SOUPBOWL 🥅=NET 🎣=ROD 🐴=HORSE 🦵=LEG 🏕️=CAMP 🌍=EARTH 🪱=WORM 🏞️=PARK 🛤️=RAIL 🐈=HOUSECAT 👋=HAND ✋=HAND 🦭=SEAL 🧠=BRAIN 🧰=TOOLBOX 📺=CARTOON 🏝️=ISLAND 🦷=TOOTH 🪥=TOOTHBRUSH 🧚=TOOTHFAIRY 💪=ARM 🦍=APE ✔️=CHECK 🦒=TALL 🐘=BIG 🏊=SWIM 🦆=WATERBIRD 🦓=STRIPES 😀=HAPPY 😂=FUNNY 💃=DANCE 🖍️=COLOR 📏=YARDSTICK 🧗=CLIMB 🏃=RACE 📢=BULLHORN 🎺=HORN 💥=POP 🌅=MORNING 🌡️=HOT ⌛=TIME 💤=SLEEP 🐹=BUTTERBALL 🏄=SURF 🎶=TUNE 🖼️=ART 😋=EAT 📜=MANDATE 🧯=FIREEXTINGUISHER 🌋=VOLCANO 🥶=FREEZINGFACE 🍭=LOLLIPOP ⚡=LIGHTNINGBOLT 🐆=CHEETAH 🎹=PIANOKEYS 🎱=BLACKBALL 🎈=BALLOON ☔=UMBRELLAINRAIN 🍩=DONUT 🔴=REDCIRCLE 🚜=TRACTOR 🌾=WHEAT 🦗=CRICKET 🪀=YOYO 🩴=FLIPFLOPS 🌂=CLOSEDUMBRELLA 🐥=YELLOWCHICK 💙=BLUEHEART 🎃=PUMPKINLANTERN 🦩=FLAMINGO 🦕=LONGNECKDINOSAUR 🦥=SLOTH 🐨=KOALA 🦘=KANGAROO 🐇=RABBIT 🕺=DANCINGMAN 🩰=BALLETSHOES 🧽=SPONGE 🥤=SODACUP 🥐=CROISSANT 🥖=BAGUETTE 🌵=CACTUS 🎄=CHRISTMASTREE 🐡=PUFFERFISH 👠=HIGHHEEL 🎩=TOPHAT 🎓=GRADUATIONCAP 🚤=SPEEDBOAT 🚕=TAXI 🎮=GAMECONTROLLER ♟️=CHESSPAWN 🥳=PARTYFACE 🤡=CLOWN 🙃=UPSIDEDOWNFACE 🤪=SILLYFACE 🔭=TELESCOPE 🔍=MAGNIFYINGGLASS 🕰️=OLDCLOCK 👽=ALIEN 🍀=FOURLEAFCLOVER 🥦=BROCCOLI 🚿=SHOWER 🐓=ROOSTER ✨=SPARKLES 🖤=BLACKHEART 🏁=CHEQUEREDFLAG 🐙=OCTOPUS 🪸=CORAL 🐪=CAMEL 🦂=SCORPION 🩺=STETHOSCOPE 🏥=HOSPITAL 🌪️=TORNADO 🍂=FALLENLEAVES 🍁=MAPLELEAF 🍕=PIZZASLICE 🐿️=SQUIRREL 🦏=RHINO 🦄=UNICORN 🌠=SHOOTINGSTAR 🌟=GLOWINGSTAR 🗝️=OLDKEY 🏗️=CRANEBUILDINGSITE 👷=BUILDER 🦨=SKUNK 👅=TONGUE 🤹=JUGGLER 💳=BANKCARD 🧻=TOILETROLL 🥬=LETTUCE 🧳=SUITCASE ⚾=BASEBALL 🏏=CRICKETBAT 🏓=PINGPONG 📞=PHONERINGING 🌞=SUNFACE 🧴=SUNLOTION 🥑=AVOCADO ⛷️=SKIER 🏒=HOCKEYSTICK 🍧=SHAVEDICE 🏯=ASIANCASTLE 🏈=RUGBYBALL 🏐=VOLLEYBALL 🐻=BROWNBEAR 🟤=BROWNCIRCLE 👵=GRANDMA 🦖=TREX 🏛️=OLDTEMPLEBUILDING 🏷️=PRICETAG 🌑=DARKMOON ⛳=GOLFFLAG 🥯=BAGEL ⛅=SUNBEHINDCLOUD 🌦️=SUNANDRAINCLOUD 🌿=HERBSPRIG 🌝=FULLMOONFACE 🌗=HALFMOON 🎌=TWOFLAGS 🏴=BLACKFLAG 🐼=PANDA 🟣=PURPLECIRCLE 💜=PURPLEHEART 🔮=CRYSTALBALL 👾=PURPLEMONSTER 🟪=PURPLESQUARE 🟥=REDSQUARE 🟦=BLUESQUARE 🟩=GREENSQUARE 🔲=SQUAREBUTTON ⬜=WHITESQUARE 🧇=WAFFLE 🥘=PAELLAPAN 🥵=HOTFACE 🌮=TACO 🥋=KARATESUIT 🐗=WILDBOAR 🌎=GLOBEAMERICAS 🌏=GLOBEASIA 🚇=SUBWAYTRAIN 🦮=GUIDEDOG 🖱️=COMPUTERMOUSE 💻=LAPTOP 🙋=KIDRAISINGHAND 📶=SIGNALBARS 🗿=STONEHEAD 🤘=ROCKHAND 🎭=THEATREMASKS ▶️=PLAYBUTTON 🎷=SAXOPHONE 🔏=SEALANDLOCK 🍿=POPCORN 🥊=BOXINGGLOVE 🗳️=BALLOTBOX 🎬=MOVIECLAPPER 🤲=OPENPALMS 🖐️=HANDFINGERSSPREAD 🌀=SWIRL 🎡=FERRISWHEEL 💫=DIZZYSTARS 🐊=CROCODILE 😁=BIGGRIN 🥨=PRETZEL 🍟=FRIES ☑️=TICKEDBOX 🧾=RECEIPT'.split(' ').forEach(x => { const k = x.lastIndexOf('='); EMO[x.slice(0, k)] = x.slice(k + 1); });
  const emoOf = e => EMO[e] || EMO[String(e || '').replace(/\uFE0F/g, '')] || null;
  const api = {paint, spotOf, REAL, MOD, FIX, SPOT, TINT, OFF: false, VERSION: 'pk-1', addStickers, stickerOf, loadStickers, STK, addClues, clueOf, CLU, SEQ, need, WHERE, Q, EMO, emoOf, KIND};
  return api;
})();
