
(function(){
'use strict';
if(window.GlowkeepPlay) return;
/* 🔊 real sounds (tests/sound/README.md): wool, stone, wood and bells in the snow. A tower's sound = what lands on the Grumbler, quiet, with a gap between two of the same */
if(window.UISound && UISound.need) UISound.need(['body', 'stone', 'wood', 'metal', 'win', 'bow', 'step', 'toon']);
const SHOT = {soft: ['body.hit', 0.3], line: ['bow.shot', 0.25], light: ['glass.tap', 0.22], wet: ['water.small', 0.3], iron: ['metal.tap', 0.25], snow: ['step.snow', 0.35], plank: ['wood.tap', 0.3]};
const SHOT_OF = {loom: 'line', kite: 'line', star: 'light', lantern: 'light', mirror: 'light', music: 'light', bath: 'wet', fountain: 'wet', tea: 'wet', magnet: 'iron', sled: 'snow', clock: 'plank', windmill: 'plank'};   // the others = 'soft'
const heard = {}; let heardAny = 0;
function snd(code, old, o){ try { if(UISound.sfx) UISound.sfx(code, Object.assign({or: old}, o)); else if(old) UISound.play(old); } catch(e){} }
function shotSnd(id){ const t = performance.now(), s = SHOT[SHOT_OF[id] || 'soft']; if(t - heardAny < 90 || t - (heard[s[0]] || 0) < 260) return; heardAny = heard[s[0]] = t; snd(s[0], null, {v: s[1], rate: 0.94 + Math.random() * 0.12}); }
const JOB = {hedge: ['🌿', 'wall'], oven: ['🥐', 'splash'], loom: ['🧶', 'hold'], kite: ['🪁', 'push'], star: ['🔭', 'beam'], dragon: ['🐉', 'row'], bath: ['🫧', 'float'], clock: ['⏰', 'slow'], fountain: ['⛲', 'chain'], pepper: ['🌶️', 'spicy'],
  windmill: ['🌾', 'pull all'], magnet: ['🧲', 'armour'], music: ['🎵', 'dance'], lantern: ['🏮', 'light'], mirror: ['🪞', 'mirror'], sled: ['🛷', 'slide'], tea: ['🍵', 'cozy'], steam: ['🚂', 'steam']};
/* gk-r4m2 🏷️ the tier 2 split: which towers have their five kinds built · [icon, name] per element */
const KINDS5 = {oven: {plain: ['🍞', 'Big Loaf'], water: ['🍲', 'Soup Kettle'], heat: ['🌋', 'Ember Kiln'], leaf: ['🌿', 'Herb Bakery'], wind: ['🍿', 'Popcorn Mill'], ask: 'What will it bake?'},
  /* gk-r6: a tower shows its five kinds as soon as the engine row says split: true (numbers + models come tower by tower) */
  loom: {plain: ['🧶', 'Grand Loom'], water: ['🎣', 'Fishing Net'], heat: ['🧣', 'Scarf Knitter'], leaf: ['🌱', 'Ivy Weaver'], wind: ['🎐', 'Ribbon Spinner'], ask: 'What will it weave?'},
  kite: {plain: ['📯', 'Great Horn'], water: ['☔', 'Rain Kite'], heat: ['🎈', 'Balloon Burner'], leaf: ['🍃', 'Leaf Fan'], wind: ['🌪️', 'Whirligig'], ask: 'What will blow?'},
  star: {plain: ['🔭', 'Great Telescope'], water: ['🌙', 'Moon Pool'], heat: ['☀️', 'Sun Glass'], leaf: ['🪲', 'Firefly Lamp'], wind: ['☄️', 'Comet Catcher'], ask: 'Which light?'},
  dragon: {plain: ['👑', 'Golden Dragon'], water: ['🌧️', 'Rain Dragon'], heat: ['🔥', 'Ember Dragon'], leaf: ['🌿', 'Moss Dragon'], wind: ['☁️', 'Cloud Dragon'], ask: 'Which dragon?'},
  bath: {plain: ['🛁', 'Royal Tub'], water: ['🚿', 'Rain Shower'], heat: ['♨️', 'Hot Spring'], leaf: ['🍵', 'Herb Bath'], wind: ['🫧', 'Bubble Blower'], ask: 'What kind of bath?'},
  clock: {plain: ['🕰️', 'Grand Clock'], water: ['💧', 'Water Clock'], heat: ['🕯️', 'Candle Clock'], leaf: ['🌻', 'Flower Clock'], wind: ['🐓', 'Weather Clock'], ask: 'How will it tell time?'},
  fountain: {plain: ['⛲', 'Great Fountain'], water: ['🐟', 'Fish Fountain'], heat: ['💨', 'Geyser'], leaf: ['🎍', 'Bamboo Tipper'], wind: ['🌬️', 'Windmill Pump'], ask: 'What moves the water?'},
  pepper: {plain: ['🧂', 'Spice Pot'], water: ['🍜', 'Chili Soup'], heat: ['🔥', 'Sizzling Wok'], leaf: ['🫚', 'Ginger Garden'], wind: ['🌀', 'Pepper Mill'], ask: 'What will it cook?'},
  /* gk-r7 */
  windmill: {plain: ['🌾', 'Great Mill'], water: ['💦', 'Water Wheel'], heat: ['♨️', 'Bellows Mill'], leaf: ['🍀', 'Clover Rotor'], wind: ['🌪️', 'Whirlwind'], ask: 'What will it spin?'},
  magnet: {plain: ['🧲', 'Giant Magnet'], water: ['🧊', 'Frost Iron'], heat: ['⚒️', 'Hot Forge'], leaf: ['🌿', 'Vine Hook'], wind: ['🐓', 'Storm Vane'], ask: 'What will Ida forge?'},
  music: {plain: ['🎶', 'Grand Music Box'], water: ['🌧️', 'Rain Chimes'], heat: ['🎹', 'Fire Organ'], leaf: ['🐦', 'Bird Whistle'], wind: ['🎐', 'Wind Harp'], ask: 'What will Nell play?'},
  lantern: {plain: ['🏮', 'Great Lantern'], water: ['🌙', 'Moon Lamp'], heat: ['🔥', 'Coal Lamp'], leaf: ['✨', 'Firefly Lamp'], wind: ['🎏', 'Paper Lantern'], ask: 'What will shine?'},
  mirror: {plain: ['🪞', 'Grand Mirror'], water: ['💎', 'Ice Prism'], heat: ['🔆', 'Sun Mirror'], leaf: ['🟢', 'Emerald Glass'], wind: ['🌈', 'Sky Glass'], ask: 'Which glass?'},
  sled: {plain: ['🛷', 'Long Chute'], water: ['🧊', 'Ice Slide'], heat: ['♨️', 'Melt Slide'], leaf: ['🍂', 'Leaf Slide'], wind: ['🪂', 'Wind Sail Sled'], ask: 'What will it slide on?'},
  tea: {plain: ['🫖', 'Great Teapot'], water: ['🧋', 'Berry Tea'], heat: ['🍵', 'Ginger Tea'], leaf: ['🌿', 'Mint Tea'], wind: ['☁️', 'Cloud Tea'], ask: 'Which tea?'},
  steam: {plain: ['🚂', 'Big Engine'], water: ['💧', 'Mist Engine'], heat: ['🔥', 'Fire Engine'], leaf: ['🍃', 'Moss Engine'], wind: ['💨', 'Whistle Engine'], ask: 'What will Gus burn?'}};
const KINDS = ['plain', 'water', 'heat', 'leaf', 'wind'];
const POPC = {oven: '#E07B2E', loom: '#C2485A', kite: '#4F7FC4', hedge: '#3FA34D', item: '#3A2E22', flame: '#C2483E', wax: '#B8923A'};

/* 📖 the opening tells THIS chapter's story (plan §5): [the keep, the peek, caught!, go] */
const TALE = {
  1: ['🏮 This is our keep. Its lantern keeps the whole town warm.', '🌫️ Psst… the cold Grumblers want to carry the flames away.', '👀 Hey! I see you!', '🧱 Build a long road, and warm them on the way!'],
  2: ['⛏️ The Quarry Road is wide and windy tonight.', '🌫️ Psst… nobody built a wall here. Easy!', '👀 Not so fast!', '🪁 Zip brought his kites. Let the wind push them back!'],
  3: ['🐉 The Dragon and the Princess-Sage came to visit! Everyone runs to see them.', '🌿 Old Moss sighs: “Nobody looks at my plain hedge…”', '👀 The Grumblers sneak past! Old Moss sees them first!', '🌉 One bridge, and they cross it twice. Your hedge can save the night, Old Moss!'],
  4: ['🫧 Auntie Suds opened her new bath-house. Oops, a bubble took Lumi for a ride!', '🌫️ Psst… the pond is warm. Let’s walk round it!', '😄 Lumi laughs: “Bubbles can carry Grumblers too!”', '❄️ Deep snow is slow snow. Send the road through the drifts!'],
  5: ['🕰️ Bong! The town clock struck thirteen. “Puff did it!” everyone shouts.', '🌫️ Little Puff shakes his head. He only wanted to hear it ring…', '⏰ Tock finds an icicle in the gears. “It was the frost. We are sorry, Puff.”', '⛰️ They walk the pass twice to fetch the clock key. Build on BOTH sides of it!'],
  6: ['🛒 The longest night. Market stalls fill the whole square.', '🧊 A deep, tired voice: “My children are so cold…” It is Old Shiver.', '🏮 Lumi lifts the lantern. “Then come in and get warm, Grandpa Shiver.”', '👉 Tap a stall to push it. Each stall rolls only once, so plan first!'],
  /* 📖 Part 2 "The Hollow Lantern": the lamps in Shiver Hollow, the Grumblers are friends */
  7: ['🏮 Shiver Hollow has its first lantern. “A tiny sun of our own,” says little Puff.', '❄️ Whoosh! Frost Sprites skate down from the Ice Peaks. “Ooh, a sun! Can we keep it?”', '😰 Puff hides behind Lumi. Then he takes a deep breath: “No. We guard it together.”', '⛸️ Sprites fly over ice, and nobody can build on it. Lead the road round the ponds!'],
  8: ['🌫️ Tonight the fog is so thick that Lumi cannot see the path.', '🎵 Somewhere a small voice sings. It is Little Nell with her music box.', '😌 The Grumblers stop shaking and hum along. Being scared is easier together.', '🏮 Nobody can aim into the fog. A Lantern Post or a Star Tower lights it up!'],
  9: ['🪜 The way home goes over the Switchback Hill. “My legs are so tired,” sighs Puff.', '🏂 Rumble… the Avalanche Sprite slides past. “Too slow! Too slow!”', '😤 Puff looks back at all the steps he has climbed. “I did ALL of that!” Now he is proud.', '⛰️ Only the ramps go up. Build on the high terraces, towers there reach further!'],
  10: ['🔔 The Sprite Queen has a new idea. She will hang the bells the other way round!', '👑 “Nobody ever lit a lantern for ME,” she whispers when she thinks nobody hears.', '🏮 Lumi heard it. “Then tonight we make two lanterns. One of them is yours.”', '🔁 After night 15 the bells change their order. Plan your road again!']};

function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'glowkeep', kind: ['🏮', 'Lighting the lanterns', 'bob'], kindKey: 'glowkeep3d', player: o.player || '', page: 'Glowkeep', meter: false, props: ['gk', 'cf', 'ck']}).then(K => make(K, o));
}

function make(K, o){
  const {T, scene} = K, E = window.GlowkeepEngine, PR = ThreeProps.make(K), CH = ThreeChibi.make(K), S = GlowkeepScene.make(K, PR, E), root = o.root, cv = o.canvas, F = window.GlowkeepFX ? GlowkeepFX.make({root, K, S}) : null; S.F = F;
  scene.background = new T.Color('#27325C'); S.CH = CH;
  /* 🧑 Lumi = the player's own Avatar, the Lamplighter, lantern in hand */
  try { const av = o.avatar || {}, L = CH.loadOf ? CH.loadOf(av) : {}, base = CH.baseOf ? CH.baseOf(av, o.player) : {};   /* 🧍 3d-base1: the family Fem / Masc body */
    S.lumi = base.body ? CH.makeAvatar(L.load || {}, Object.assign({look: L.look || CH.lookOf(av)}, base)) : CH.makeAvatar(L); CH.setSlot(S.lumi, 'off', 'lantern'); scene.add(S.lumi.root); if(window.RoomMoves && RoomMoves.alive) RoomMoves.alive(CH, S.lumi, {name: o.player}); /* 🧍 mo-64: the lantern hand stays still */ } catch(e){ S.lumi = null; }
  const el = (cls, html, tag) => { const d = document.createElement(tag || 'div'); d.className = cls; if(html != null) d.innerHTML = html; root.appendChild(d); return d; };
  const top = el('gk-top'), chain = document.createElement('div'), next = document.createElement('div'), bub = el('gk-bub'), ring = el('gk-ring', '<i>🔔</i><span>Ring</span>', 'button'), fastB = el('gk-fast', '⏩', 'button'), moss = el('gk-moss', '', 'button');
  chain.className = 'gk-chain'; next.className = 'gk-next'; top.append(chain, next); bub.style.opacity = 0;
  ring.setAttribute('data-sound', 'none'); fastB.setAttribute('data-sound', 'pop'); moss.setAttribute('data-sound', 'pop');
  let introT = null, G = null, on = {}, paused = false, speed = 1, open = null, mossOn = true, tLumi = 0, ended = false, plan = null;
  const P = {S, E, K, get G(){ return G; }};
  try { const r = K.softAuto([S.cam]); K.preset('softcel', r.tier || 'high'); } catch(e){ K.preset('softcel', 'high'); }
  /* 🎨 the 3DKit look (Aowu 2026-12-23 "border thickness is already sort"): Rich Soft = the 3d-pick1 pick for Glowkeep · the kit's THIN line on everything (bold is for characters only).
     The kit line is a fixed number of screen pixels, so on the far board it follows the size of a square: ≈ 2 % of it, never thicker than the kit's own thin line. */
  /* 🎨 the look = ThreeLooks 'rich' (3d-look3: one line, every prop / avatar / model follows · ?look=<id> tries another), tuned here: a clear winter sky (rich alone turns snow into sand) and the thin line on. Tune the style, never K.sun / K.hemi: those are written again at every quality step */
  Object.assign(K.SHADES.rich, {sunCol: '#FFF6E8', hemiSky: '#E3EDFF', hemiGround: '#C9C2CC', hemiK: 1.85, tint: '#FFFCFA', ink: 1, inkCol: '#3A2B36'});
  const look = () => { try { const m = G && G.M, w = m ? m.w / 2 + 2.4 : 8, h = m ? m.h / 2 + 2.6 : 10; (K.LK = K.LK || ThreeLooks.make(K)).use('rich', {shadeOpt: {fit: [-w, 0, -h, w, 3.6, h]}}); } catch(e){ console.warn('[glowkeep] look', e); } K.inkBold(1); };
  /* ☀️ the opening looks at the keep's front door: the sun swings round to light it (u 1), then glides home with the camera (u 0) */
  const sunTo = u => { const s = K.sun, t = s.target.position; if(!s.castShadow || !S.keep) return; const r = s.position.distanceTo(t), ry = S.keep.rotation.y, h = new T.Vector3(-0.45, 0.75, 0.5).normalize(), k = new T.Vector3(Math.sin(ry) * 0.62 - Math.cos(ry) * 0.5, 0.72, Math.cos(ry) * 0.62 + Math.sin(ry) * 0.5).normalize(); s.position.copy(t).addScaledVector(h.lerp(k, u).normalize(), r); s.updateMatrixWorld(); };
  const line = near => { const a = S.screenOf([0, 0, 0]), b = S.screenOf([1, 0, 0]), c = S.screenOf([0, 0, 1]), cell = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1])), k = near ? 1 : Math.max(0.5, Math.min(1, cell * 0.021 / 1.15)); K.inkThin(0.55 * k, 0.8 * k); K.inkBold(1); };

  /* ---------- 🧾 HUD ---------- */
  const walls = () => E.wallsOf(G.M, G.towers.map(t => t.i), G.stalls);
  const steps = () => { const r = S.road(G); return r ? r.steps : 0; };
  P.state = () => G ? {ch: G.ch, level: G.level, wave: G.wave, waves: E.WAVES, flames: G.flames, flamesMax: G.flamesMax, wax: G.wax, state: G.state, steps: steps(), moss: plan ? plan.steps : 0, stats: G.stats, result: G.result, stars: G.stars} : null;
  function hud(){
    if(!G) return; const st = P.state();
    chain.innerHTML = G.M.stations.map((s, k) => s.em + ' <b>' + '①②③④⑤'[k] + '</b>').join(' → ') + ' → 🏮 · road <b>' + st.steps + '</b> steps';
    const night = G.state === 'night';
    ring.classList.toggle('night', night); ring.classList.toggle('glow', G.state === 'dusk' && G.towers.length > 0 && !open);
    ring.innerHTML = night ? '<i>🌙</i><span>' + G.wave + ' / ' + E.WAVES + '</span>' : '<i>🔔</i><span>Ring ' + (G.wave + 1) + '</span>';
    ring.style.display = G.state === 'over' ? 'none' : ''; fastB.style.display = night ? 'block' : 'none'; fastB.classList.toggle('on', speed > 1); fastB.textContent = speed > 1 ? '⏩×' + speed : '⏩';
    if(G.state === 'dusk' && G.wave < E.WAVES){ const list = E.waveList(G.ch, G.wave + 1, G.level, G.seed), KD = E.KINDS[E.kindOf(G.wave + 1)], cnt = elsOf(list); S.prep([G.ch, G.wave, G.level, G.seed].join(), list, E.stageOf(G.wave + 1));
      /* 🔮 reading tonight wins the night: what kind of night · how many of each element (the biggest first) · which skills walk */
      next.innerHTML = KD.em + ' ' + KD.name.replace(/ night$/, '') + Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).map(k => '<em class="' + k + '">' + E.ELEMENTS[k].em + cnt[k] + '</em>').join('') + skillsOf(list); next.style.display = '';
      if(on.save && !introT) on.save(P.snap()); }
    else next.style.display = 'none';
    if(!introT) pads();
    mossHint(); if(on.hud) on.hud(st); if(P.signs) P.signs();   /* ⌨️ ui-key4: the key on each choice (GlowkeepKeys) */
  }
  /* which skills walk tonight (icons, so the kid can plan) */
  const elsOf = list => { const c = {}; list.forEach(g => [].concat(g.els).forEach(e => { c[e] = (c[e] || 0) + 1; })); return c; };
  const strong = (id, list) => { const c = elsOf(list), n = Object.values(c).reduce((a, b) => a + b, 0) || 1; let s = 0; for(const e in c) s += E.mult(E.TOWERS[id].el, [e]) * c[e] / n; return s > 1.12; };   /* this tower warms tonight's Grumblers better than most */
  next.onclick = () => { if(!G || G.state !== 'dusk') return; const list = E.waveList(G.ch, G.wave + 1, G.level, G.seed), KD = E.KINDS[E.kindOf(G.wave + 1)], c = elsOf(list), good = E.unlocked(G).filter(id => id !== 'hedge' && JOB[id] && strong(id, list));
    say2(KD.em + ' ' + KD.name + ': ' + list.length + ' Grumblers, ' + Object.keys(c).map(k => c[k] + ' ' + E.ELEMENTS[k].em + ' ' + E.ELEMENTS[k].name).join(', ') + (good.length ? '. Best warmers: ' + good.map(id => JOB[id][0] + ' ' + E.TOWERS[id].name).join(', ') : '. Mix your towers!'), 6000); };
  P.snap = () => G && G.state === 'dusk' ? {v: 1, map: mapKey(G), ch: G.ch, level: G.level, seed: G.seed, wave: G.wave, wax: G.wax, flames: G.flames, towers: G.towers.map(t => ({i: t.i, id: t.id, tier: t.tier, paid: t.paid, el: t.el})), stalls: G.stalls.slice(), stats: Object.assign({}, G.stats)} : null;
  const mapKey = g => g.M.w + 'x' + g.M.h + ':' + JSON.stringify(E.CHAPTERS[g.ch].rows || '').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);   /* a changed map = an old save no longer fits */
  const skillsOf = list => { const u = [...new Set([].concat(...list.map(g => (E.GRUMBLERS[g.type].skills || []).filter(k => (g.stage || 1) >= k[1]).map(k => k[0]))))].map(k => window.GlowkeepFX && GlowkeepFX.SKILL[k]).filter(Boolean); return u.length ? '<b>' + u.join('') + '</b>' : ''; };
  /* 📐 the board fits under the top row and above the buttons; refit only when that room really changed */
  let padK = ''; function pads(){ const port = K.vw() < K.vh(), t = top.offsetHeight + 16; if(!t) return; const P = {t: port ? Math.max(t, 66) : t, r: port ? 8 : 100, b: port ? 104 : 16, l: port ? 8 : 90}, k = [P.t, P.r, P.b, P.l, K.vw(), K.vh()].join(); if(k === padK) return; padK = k; S.pad = P; S.view('auto'); line(); }
  /* 💡 Old Moss's notebook: by level (§0b) */
  function mossHint(){
    if(!G || !plan){ moss.style.display = 'none'; return; } const h = E.hint(G.M, G.towers.map(t => t.i), plan, G.level); moss.style.display = h.kind === 'none' ? 'none' : '';
    moss.classList.toggle('off', !mossOn);
    const btn = t => { moss.innerHTML = '<i>💡</i>' + t; }, night = G.state === 'night';
    if(h.kind === 'ghost'){ btn('his plan'); mossSay = 'Old Moss: "a long road is a slow road" — gold squares = his plan (' + plan.steps + ' steps)'; S.ghost(mossOn && !night ? h.cells : null); }
    else if(h.kind === 'next'){ btn((h.delta > 0 ? '+' + h.delta : 'next') + ''); mossSay = 'Old Moss: "try the gold square" (+' + h.delta + ' steps) · his best road ' + plan.steps; S.ghost(mossOn && !night ? [h.cell] : null); }
    else { btn(steps() + '/' + plan.steps); mossSay = 'Old Moss\'s best road: ' + plan.steps + ' steps · yours: ' + steps(); S.ghost(null); }
  }
  let mossSay = '', bubT = 0; const say2 = (t, sec) => { bub.textContent = t; bub.style.opacity = 1; clearTimeout(bubT); bubT = setTimeout(() => { bub.style.opacity = 0; }, sec || 4200); };
  moss.onclick = () => { mossOn = !mossOn; hud(); say2(mossOn ? mossSay : 'Old Moss closes his notebook. Tap 💡 to see his squares again.'); };
  function pop(xyz, text, col, big){ const p = S.screenOf(xyz), d = el('gk-pop', ''); d.textContent = text; d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; d.style.color = col || '#333'; if(big) d.style.fontSize = '22px'; setTimeout(() => d.remove(), 950); }
  S.on.pop = (xyz, o2) => { if(!o2.text) return; pop(xyz, o2.text, o2.m > 1 ? '#2E9C42' : o2.m < 1 ? '#7D7870' : POPC[o2.kind]); };

  /* ---------- 🏗️ build ring · tower card ---------- */
  /* 🛒 gk-r5 chapter 6: tap a stall → "Push it" → tap a square → see the new road → "Push here". Each stall rolls only once, so the kid sees the road first */
  let push = null;   /* {k, to} while a square is being picked */
  const movedStall = k => G.stalls[k] !== G.M.stalls[k];
  /* Old Moss's square for this stall, if it is free right now */
  const mossStall = k => { const to = mossOn && plan && plan.stalls && ['ghost', 'next'].includes((E.LEVELS.find(l => l.k === G.level) || {}).hint) ? plan.stalls[k] : -1; return to >= 0 && to !== G.stalls[k] && E.moveStall(G.M, G.stalls, k, to, G.towers.map(t => t.i)).ok ? to : -1; };
  let noteEl = null;
  function note(i, text, bad){ if(noteEl) noteEl.remove(); const [x, z, y] = S.cellXZ(i), sp = S.screenOf([x, y + 0.2, z]), t = el('gk-tag', ''); t.textContent = text; t.style.color = bad ? '#C2483E' : '#7A5A1E'; t.style.top = (sp[1] + 18) + 'px'; const half = t.offsetWidth / 2 + 6; t.style.left = Math.max(half, Math.min(root.clientWidth - half, sp[0])) + 'px'; if(bad) try { UISound.play('error'); } catch(e){} noteEl = t; setTimeout(() => { t.remove(); if(noteEl === t) noteEl = null; }, 1800); return t; }
  function boxAt(i, html){ const [x, z, y] = S.cellXZ(i), sp = S.screenOf([x, y + 1, z]), c = el('gk-card', ''); c.innerHTML = html; const half = c.offsetWidth / 2 + 8, low = sp[1] < 110 + c.offsetHeight; c.style.left = Math.max(half, Math.min(root.clientWidth - half, sp[0])) + 'px'; c.style.top = (low ? S.screenOf([x, y, z])[1] + F_cell() * 0.7 : sp[1]) + 'px'; if(low) c.style.transform = 'translate(-50%,0)'; c.querySelectorAll('button').forEach(b => b.setAttribute('data-sound', 'none')); return c; }
  function stallCard(k){ const i = G.stalls[k]; if(movedStall(k)) return note(i, '🛒 This stall has rolled already', true); if(G.state !== 'dusk') return note(i, '🌙 Stalls roll only by day', true);
    const c = boxAt(i, '<h4>🛒 Market stall</h4>It is a wall. You can push it once.<div class="row"><button class="up">👉 Push it</button><button class="no2">✕</button></div>'); open = {i, el: c}; S.pushFrom(i, -1);
    c.querySelector('.up').onclick = ev => { ev.stopPropagation(); close(); push = {k, to: -1}; S.pushFrom(i, mossStall(k)); say2('👉 Tap the square where the stall should go' + (mossStall(k) >= 0 ? ' (blue = Old Moss\'s idea)' : ''), 5000); };
    c.querySelector('.no2').onclick = ev => { ev.stopPropagation(); close(); }; hud(); }
  function pushTo(i){ const {k} = push, from = G.stalls[k]; if(open){ open.el.remove(); open = null; } S.preview(-1); if(i < 0 || i === from) return close();
    const r = E.moveStall(G.M, G.stalls, k, i, G.towers.map(t => t.i)); if(!r.ok) return void note(i, r.say || '❌', true);
    const rd = E.road(G.M, E.wallsOf(G.M, G.towers.map(t => t.i), r.stalls)), d = rd.steps - steps(); S.preview(i, true, rd.path);
    const c = boxAt(i, '<h4>🛒 Push it here?</h4>Road ' + (d >= 0 ? '+' : '') + d + ' steps<div class="row"><button class="up">✅ Push here</button><button class="no2">✕</button></div>'); open = {i, el: c};
    c.querySelector('.up').onclick = ev => { ev.stopPropagation(); close(); const q = E.move(G, k, i); if(!q.ok) return void note(i, q.say || '❌', true); try { UISound.play('pop'); } catch(e){} S.rollStall(G, k, from); S.sync(G); hud(); };
    c.querySelector('.no2').onclick = ev => { ev.stopPropagation(); close(); }; }
  P.pushing = () => push;
  function close(){ if(push){ push = null; bub.style.opacity = 0; } if(noteEl){ noteEl.remove(); noteEl = null; } S.pushFrom(-1); if(open){ open.el.remove(); (open.tag || {remove(){}}).remove(); open = null; } S.preview(-1); S.select(-1); S.range(-1); if(G) hud(); }
  function tap(i){
    if(!G || G.state === 'over') return; if(push) return pushTo(i); if(open && open.i === i){ close(); return; } close(); if(i < 0) return;
    if((G.stalls || []).includes(i)) return stallCard(G.stalls.indexOf(i));
    const k = G.towers.findIndex(t => t.i === i); if(k >= 0) return card(k);
    const W = walls(), r = G.state === 'night' ? E.waveBuild(G.M, W, G.run.road, i) : E.canBuild(G.M, W, i), [x, z, y] = S.cellXZ(i), sp = S.screenOf([x, y + 0.2, z]);
    if(!r.ok){ S.preview(i, false); const t = el('gk-tag', ''); t.textContent = r.say || E.SAY[r.why] || '❌'; t.style.color = '#C2483E'; t.style.left = sp[0] + 'px'; t.style.top = (sp[1] + 18) + 'px';
      open = {i, el: t}; try { UISound.play('error'); } catch(e){} setTimeout(() => { if(open && open.el === t) close(); }, 1600); return; }
    const pv = G.state === 'night' ? null : E.preview(G.M, W, i); S.preview(i, true, pv && pv.road ? pv.road.path : null);
    const b = el('gk-bld', ''); b.style.left = sp[0] + 'px'; b.style.top = sp[1] + 'px';
    const ids = E.unlocked(G).filter(id => JOB[id] && (!E.TOWERS[id].one || !G.towers.some(t => t.id === id))), n = ids.length, dn = sp[1] < 132 ? -1 : 1;   /* near the top edge the choices open downwards */
    const good = G.state === 'dusk' && G.wave < E.WAVES && E.LEVELS.findIndex(l => l.k === G.level) < 2 ? E.waveList(G.ch, G.wave + 1, G.level, G.seed) : null;   /* 🌱🐣 a 👍 on the towers that are strong tonight */
    /* gk-r4m3: near a side edge the fan turns inwards until every button is on the screen (the ✕ and the steps make room) */
    const rad = 70, inX = a => { const x1 = sp[0] + Math.cos(a) * rad; return x1 > 33 && x1 < root.clientWidth - 33; }, angs = off => ids.map((q, k2) => dn * (-Math.PI / 2 + (k2 - (n - 1) / 2) * 0.78 + off)), side = sp[0] > root.clientWidth / 2 ? -1 : 1;
    let off = 0; while(Math.abs(off) < 1.6 && !angs(off).every(inX)) off += side * 0.08; const fan = angs(off), room = Math.max(0, Math.abs(off) - 0.9) * 66;
    /* gk-r4: five towers and more (chapter 3 on) = two neat rows on the side with more room, always whole on the screen */
    const wide = n > 4, H = root.clientHeight, W0 = root.clientWidth, cols = Math.min(Math.ceil(n / 2), Math.floor((W0 - 8) / 64)), rows = Math.ceil(n / cols), dr = sp[1] > H / 2 ? -1 : 1, cx = Math.max(cols * 32 + 4, Math.min(W0 - cols * 32 - 4, sp[0])) - sp[0];
    const place = k2 => { if(!wide) return [Math.cos(fan[k2]) * rad, Math.sin(fan[k2]) * rad]; const r = (k2 / cols) | 0, m = r === rows - 1 ? n - cols * r : cols; return [cx + (k2 % cols - (m - 1) / 2) * 64, dr * (64 + (dr > 0 ? r : rows - 1 - r) * 66)]; };
    ids.forEach((id, k2) => { const Tw = E.TOWERS[id], at = place(k2), bt = document.createElement('button');
      bt.innerHTML = (good && id !== 'hedge' && strong(id, good) ? '<span class="gk-good">👍</span>' : '') + '<i>' + JOB[id][0] + '</i>' + JOB[id][1] + '<br>🕯️' + Tw.cost[0]; bt.className = G.wax < Tw.cost[0] ? 'no' : ''; bt.setAttribute('data-sound', 'none');
      bt.style.left = at[0] + 'px'; bt.style.top = at[1] + 'px'; bt.title = Tw.name + ' · ' + Tw.who;
      const show = () => S.range(i, E.rangeAt(G, i, id)); bt.addEventListener('pointerenter', show); bt.addEventListener('pointerdown', show);   /* 🎯 its reach while you point at it */
      bt.onclick = ev => { ev.stopPropagation(); buildAt(i, id); }; b.appendChild(bt); });
    const x2 = document.createElement('button'); x2.className = 'gk-x'; x2.textContent = '✕'; x2.style.left = '0px'; x2.style.top = (wide ? 0 : (dn > 0 ? sp[1] + 78 + room > root.clientHeight : sp[1] - 78 - room < 0) ? 0 : dn * (58 + room)) + 'px'; x2.onclick = ev => { ev.stopPropagation(); close(); }; b.appendChild(x2);
    let tag = null; if(pv && pv.ok){ tag = el('gk-tag', ''); tag.textContent = (pv.delta >= 0 ? '+' : '') + pv.delta + ' steps'; tag.style.color = pv.delta > 0 ? '#2E9C42' : '#7D7870'; tag.style.left = sp[0] + 'px'; tag.style.top = (wide ? sp[1] + (dr > 0 ? -56 : 26) : dn > 0 ? sp[1] + 86 + room : Math.max(4, sp[1] - 104 - room)) + 'px'; }
    open = {i, el: b, tag}; hud();
  }
  function buildAt(i, id){
    const r = E.build(G, i, id); if(!r.ok){ try { UISound.play('error'); } catch(e){} if(on.say) on.say(r.say || E.SAY[r.why] || 'Not here', 'small'); close(); return r; }
    snd('stone.hit', 'pop', {v: 0.6}); close(); S.sync(G); const [x, z, y] = S.cellXZ(i); if(F) F.fx('puff', [x, y + 0.05, z], {size: 1.2}); pop([x, y + 1.2, z], JOB[id][0] + ' −🕯️' + E.TOWERS[id].cost[0], POPC.wax); hud(); return r;
  }
  /* 👍 the kinds that are strong against tonight's clans */
  const strongEl = (el, list) => { if(el === 'plain') return false; const c = elsOf(list), n = Object.values(c).reduce((a, b) => a + b, 0) || 1; let s = 0; for(const e in c) s += E.mult(el, [e]) * c[e] / n; return s > 1.12; };
  const beats = el => el === 'plain' ? 'same for all' : 'best on ' + ['heat', 'water', 'leaf', 'wind'].filter(e => E.mult(el, [e]) > 1).map(e => E.ELEMENTS[e].em).join('');
  const F_cell = () => F ? F.cell() : 40;
  function card(k){
    const t = G.towers[k], Tw = E.TOWERS[t.id], [x, z, y] = S.cellXZ(t.i), sp = S.screenOf([x, y + 1.1, z]), c = el('gk-card', ''), night = G.state === 'night';
    const kinds = t.el && KINDS5[t.id] ? KINDS5[t.id][t.el] : null, split = t.tier === 1 && E.unlockSplit && Tw.split && KINDS5[t.id], up = t.tier < 3 ? Tw.cost[t.tier] : 0, back = night ? Math.floor(t.paid / 2) : t.paid;
    c.innerHTML = '<h4>' + (kinds || [JOB[t.id][0]])[0] + ' ' + (kinds ? kinds[1] : Tw.name) + ' ' + '★'.repeat(t.tier) + '</h4>' + UI_esc(Tw.who) + ' · ' + Tw.job + (t.el === 'plain' ? '' : ' · ' + (E.ELEMENTS[t.el || Tw.el] || {}).em)
      + '<div class="row"><button class="up"' + (t.tier >= 3 || G.wax < up ? ' disabled' : '') + '>' + (t.tier >= 3 ? 'Top tier ★★★' : '⬆️ Tier ' + (t.tier + 1) + ' · 🕯️' + up) + '</button><button class="sell">↩️ 🕯️' + back + '</button></div>';
    /* above the tower, or below it when the tower stands high on the screen (never under the top row) */
    const place = () => { c.style.transform = ''; const half = c.offsetWidth / 2 + 8; c.style.left = Math.max(half, Math.min(root.clientWidth - half, sp[0])) + 'px'; const lowC = sp[1] < 110 + c.offsetHeight; c.style.top = (lowC ? S.screenOf([x, y, z])[1] + F_cell() * 0.7 : sp[1]) + 'px'; if(lowC) c.style.transform = 'translate(-50%,0)'; if(c.offsetTop + c.offsetHeight > root.clientHeight - 20 && lowC) c.style.top = Math.max(60, root.clientHeight - 24 - c.offsetHeight) + 'px'; }; place();
    const upgrade = el => { const r = E.upgrade(G, G.towers.indexOf(t), el); if(r.ok){ try { UISound.play('success'); } catch(e){} S.sync(G); if(F) F.fx('levelup', [x, y, z], {r: 26, h: 60, big: true}); pop([x, y + 1.4, z], '⬆️ ' + '★'.repeat(t.tier), POPC.wax); } close(); };
    /* 🏷️ tier 2 = choose which kitchen it becomes */
    c.querySelector('.up').onclick = ev => { ev.stopPropagation(); if(!split) return upgrade(); const good = G.wave < E.WAVES && E.LEVELS.findIndex(l => l.k === G.level) < 2 ? E.waveList(G.ch, G.wave + (night ? 0 : 1), G.level, G.seed) : null;
      c.innerHTML = '<h4>' + split.ask + ' 🕯️' + up + '</h4><div class="gk-kinds">' + KINDS.map(el => '<button data-el="' + el + '">' + (good && strongEl(el, good) ? '<span class="gk-good">👍</span>' : '') + '<i>' + split[el][0] + '</i>' + split[el][1] + '<small>' + beats(el) + '</small></button>').join('') + '</div>';
      c.querySelectorAll('button').forEach(b => { b.setAttribute('data-sound', 'none'); b.onclick = e2 => { e2.stopPropagation(); upgrade(b.dataset.el); }; }); place(); if(P.signs) P.signs(); };
    c.querySelector('.sell').onclick = ev => { ev.stopPropagation(); const r = E.sell(G, G.towers.indexOf(t)); if(!r.ok){ if(on.say) on.say(r.say || E.SAY[r.why] || 'Not now', 'small'); try { UISound.play('error'); } catch(e){} } else { snd('stone.hit', 'drop', {v: 0.4, rate: 1.15}); S.sync(G); pop([x, y + 1, z], '+🕯️' + r.wax, POPC.wax); } close(); };
    open = {i: t.i, el: c}; S.select(t.i); const T1 = Tw.tiers[t.tier - 1], T2 = Tw.tiers[t.tier]; S.range(t.i, T1.range ? E.rangeOf(t) : 0, T2 && E.rangeOf(t, t.tier + 1)); hud();
  }
  const UI_esc = s => String(s).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
  /* 👆 a tap (not a drag) on the board = that square */
  let down = null;
  cv.addEventListener('pointerdown', e => { if(e.pointerType === 'mouse' && e.button) return;   /* ⌨️ ui-key4: the other mouse buttons are keys */ down = {x: e.clientX, y: e.clientY, id: e.pointerId}; });
  cv.addEventListener('pointerup', e => { if(!down || down.id !== e.pointerId) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; if(moved > 12 || paused || introT) return;
    const r = cv.getBoundingClientRect(); tap(S.cellAt((e.clientX - r.left) * K.vw() / Math.max(1, r.width), (e.clientY - r.top) * K.vh() / Math.max(1, r.height))); });   /* 🐞 st-r32: see StellorePlay pos() */
  /* ---------- 🔔 Ring = the night · ⏩ ---------- */
  function ringIt(){
    if(introT || !G || G.state !== 'dusk' || paused) return false; close(); const r = E.startWave(G); if(!r.ok){ if(on.say) on.say(E.SAY.seal, 'small'); return false; }
    snd('bell.big', 'success', {v: 0.8}); S.sync(G); S.ghost(null);
    if(S.lumi){ try { CH.act(S.lumi, 'wave', 1.2); } catch(e){} }
    const b = S.stations[S.stations.length - 1], bell = b && b.getObjectByName('bell'); if(bell) bell.userData.ring = 1.2;
    const kd = E.kindOf(G.wave), bs = kd === 'boss' && r.list.find(g => g.type === 'boss');
    if(on.say) on.say(bs ? '👑 ' + (bs.name || (E.CHAPTERS[G.ch] || {}).boss) + ' is coming!' : kd === 'elder' ? '🎩 Night ' + G.wave + ': an Elder Grumbler!' : '🌙 Night ' + G.wave + '!', bs ? 'big' : 'small'); hud(); return true;
  }
  ring.onclick = () => ringIt();
  fastB.onclick = () => { speed = speed % 3 + 1; hud(); };
  /* ---------- ⏱️ the loop ---------- */
  const evOf = evs => { for(const e of evs){
    if(e.e === (SHOT_OF[e.id] === 'line' ? 'hit' : 'land')) shotSnd(e.id);   // a string sounds when it leaves, all the others on the touch
    else if(e.e === 'friend'){ const gm = S.grums.get(e.g); if(gm) pop([gm.g.position.x, gm.g.position.y + 1.3, gm.g.position.z], '💗 +🕯️' + e.wax, POPC.wax); try { UISound.play('pop'); } catch(x){} }
    else if(e.e === 'flame'){ snd('wood.big', 'error', {v: 0.7}); if(S.lumi){ try { CH.act(S.lumi, 'look', 0.9); } catch(x){} } }
    else if(e.e === 'shield'){ if(on.say) on.say('🐉 The shield saved ' + e.n + ' flame' + (e.n > 1 ? 's' : '') + '!', 'good'); }
    else if(e.e === 'flip'){ plan = planFor(); S.board(G); look(); line(); if(on.say) on.say('🔔 The bells change! The road goes the other way round now.', 'big'); snd('bell.big', 'success', {v: 0.8}); }
    else if(e.e === 'dawn'){ snd('star.string', null, {v: 0.6}); const k = S.keep.position; pop([k.x, k.y + 3.6, k.z], '🌅 +🕯️' + e.wax, POPC.wax, true); if(on.say) on.say(e.lost ? '🌅 Dawn — ' + e.lost + ' flame' + (e.lost > 1 ? 's' : '') + ' carried off' : '🌅 Dawn — every flame safe!', e.lost ? 'small' : 'good'); }
    else if(e.e === 'win' || e.e === 'lose'){ if(!ended){ ended = true; if(S.lumi){ try { CH.act(S.lumi, e.e === 'win' ? 'jump' : 'look', 1.4); } catch(x){} }
      const rd = steps(), rs = E.roadStars(G.stats.bestRoad, plan ? plan.time : 0); setTimeout(() => { if(on.end) on.end({result: G.result, stars: G.stars || 0, wave: G.wave, flames: G.flames, flamesMax: G.flamesMax, stats: G.stats, road: G.stats.bestRoad || rd, moss: plan ? plan.time : 0, roadStars: rs}); }, 1200); } }
  } };
  const step = dt => {
    if(introT){ introStep(dt); if(introT) return; }
    if(G && !paused){
      if(G.state === 'night'){ const d = dt * speed, ev = E.step(G, d); S.events(G, ev); evOf(ev); S.frame(G, d); if(F) F.frame(G, d); if(G.state !== 'night'){ S.sync(G); hud(); } else if((tLumi += dt) > 0.25){ tLumi = 0; if(on.hud) on.hud(P.state()); } }
      else { S.frame(G, dt); if(F) F.frame(G, dt); }
      const b = S.stations && S.stations[S.stations.length - 1], bell = b && b.getObjectByName('bell'); if(bell && bell.userData.ring > 0){ bell.userData.ring -= dt; bell.rotation.x = Math.sin(bell.userData.ring * 18) * 0.5 * bell.userData.ring; }
      if(S.lumi){ try { CH.poseAvatar(S.lumi, 'idle', performance.now() / 1000, dt); } catch(e){} }
    }
    if(open && open.el && open.el.className === 'gk-bld'){ /* keep the ring on its square when the view changes size */ const [x, z, y] = S.cellXZ(open.i), p = S.screenOf([x, y + 0.2, z]); open.el.style.left = p[0] + 'px'; open.el.style.top = p[1] + 'px'; }
  };
  /* 🌙 3d-night1: the bell rings → the light goes down in 1.5 s, dawn brings it back (the building time stays bright) */
  let dark = 0; const nightTick = dt => { if(!K.night) return; const to = G && G.state === 'night' ? 1 : G && G.state === 'over' ? dark : 0; if(dark !== to) dark = to > dark ? Math.min(to, dark + dt / 1.5) : Math.max(to, dark - dt / 1.5); K.night(ease(dark)); };
  K.loop(dt => { step(dt); nightTick(dt); S.render(); });
  K.onResize(() => { if(G){ padK = ''; if(!introT) pads(); if(open) close(); } });
  /* ---------- 🏰 the opening: what we are guarding ---------- */
  const seen = {}, ease = u => u * u * (3 - 2 * u), lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  P.intro = function(long){
    padK = ''; pads(); const hm = S.home(), k = S.keep.position, ry = S.keep.rotation.y, dir = [Math.sin(ry), Math.cos(ry)], sd = [dir[1], -dir[0]], port = K.vw() < K.vh(), D = port ? 10.4 : 9;
    const at = (f, s, y) => [k.x + dir[0] * f + sd[0] * s, k.y + y, k.z + dir[1] * f + sd[1] * s];
    const A = {p: at(D, 1.5, 3.2), t: at(0.4, 0, port ? 1.85 : 1.6), f: port ? 46 : 36, o: [0, 0]}, B = {p: at(D * 0.9, -0.5, 2), t: at(1.2, port ? -0.12 : 0, port ? 1.5 : 1.45), f: A.f, o: [0, 0]};
    introEnd(true); introT = {t: 0, long, A, B, hm, at, dir, sd, ry, dur: long ? 7.2 : 1.6}; root.classList.add('gk-intro'); line(true); S.ghost(null); if(F) F.clear();
    const sk = el('gk-skip', '<span>Tap to start ▶</span>', 'button'); sk.setAttribute('data-sound', 'pop'); sk.onclick = ev => { ev.stopPropagation(); introEnd(); }; introT.sk = sk;
    if(long){ introT.line = el('gk-line', '📖 ' + G.ch + ' · ' + (E.CHAPTERS[G.ch] || {}).title + '<br>' + (TALE[G.ch] || TALE[1])[0]);
      const g = S.peeker(); g.scale.setScalar(1.35); g.visible = false; scene.add(g); introT.g = g; if(S.lumi){ const q = at(2.0, 0.95, 0); S.lumi.root.position.set(...q); S.lumi.root.rotation.y = ry + 0.1; } }
    introStep(0); };
  function introEnd(quiet){ const I = introT; if(!I) return; introT = null; root.classList.remove('gk-intro'); I.sk.remove(); if(I.line) I.line.remove(); if(I.g) scene.remove(I.g); if(F) F.clear(); sunTo(0); if(quiet) return; S.placeLumi && S.placeLumi(); padK = ''; pads(); hud(); if(G && plan && G.state === 'dusk' && mossSay && moss.style.display !== 'none') say2(mossSay, 5200); }
  P.introOn = () => !!introT; P.introEnd = () => introEnd();
  function introStep(dt){
    const I = introT; if(paused && !I.sk.isConnected) return; I.t += dt; const t = I.t, mixP = (X, Y, u) => ({p: lerp(X.p, Y.p, u), t: lerp(X.t, Y.t, u), f: X.f + (Y.f - X.f) * u, o: lerp(X.o || [0, 0], Y.o || [0, 0], u)});
    if(!I.long){ S.pose(mixP(I.A, I.hm, ease(Math.min(1, t / I.dur)))); }
    else {
      const say3 = (k, x) => { if(I.said !== k){ I.said = k; I.line.textContent = x; } }, act = (k, a, s) => { I.done = I.done || {}; if(I.done[k]) return; I.done[k] = 1; if(S.lumi) try { CH.act(S.lumi, a, s); } catch(e){} };
      if(t < 4.9) S.pose(mixP(I.A, I.B, ease(Math.min(1, t / 3.2)))); else S.pose(mixP(I.B, I.hm, ease(Math.min(1, (t - 4.9) / 2.2))));
      if(t > 0.35) act('w', 'wave', 1.3);
      /* 🌫️ the cheeky Grumbler: peek (1.7) → tiptoe, stop, tiptoe (2.1–3.4) → caught! hop (3.4) → scurries off up the road (3.9 →) */
      const g = I.g, a = g.userData.info && g.userData.info.act; g.visible = t > 1.6 && t < 6.4;
      if(g.visible){ let s, y = 0, f = 2.35, rx = 0, face = -1; const tip = t < 2.1 ? 0 : t < 2.6 ? (t - 2.1) / 0.5 * 0.35 : t < 2.95 ? 0.35 : t < 3.4 ? 0.35 + (t - 2.95) / 0.45 * 0.3 : 0.65; s = 1.55 - tip; if(t < 2.1) s = 1.55 + 0.7 * (1 - ease((t - 1.6) / 0.5));
        if(t > 3.4 && t < 3.95){ y = 0.55 * Math.sin((t - 3.4) / 0.55 * Math.PI); } if(t >= 3.95){ const u = t - 3.95; s += 0.3 * u; f += u * 2.6; y = 0.12 * Math.abs(Math.sin(u * 14)); rx = 0.25; }
        const q = I.at(f, -s, y); g.position.set(...q); g.rotation.set(rx, t >= 3.95 ? I.ry : t > 3.4 ? I.ry + Math.PI * 0.35 : I.ry + Math.PI / 2, 0); if(a) a(g, t > 2.6 && t < 2.95 ? 'idle' : 'walk', t * (t >= 3.95 ? 2 : t < 3.4 ? 0.7 : 1)); }
      if(t > 1.7) say3(1, (TALE[G.ch] || TALE[1])[1]); if(t > 3.4){ say3(2, (TALE[G.ch] || TALE[1])[2]); act('l', 'jump', 0.8); if(!I.bang){ I.bang = 1; if(F) F.fx('glyph', I.at(2.35, -0.9, 1.25), {mark: '!', ms: 700, big: true, size: 0.35}); try { UISound.play('pop'); } catch(e){} } }
      if(t > 4.9) say3(3, (TALE[G.ch] || TALE[1])[3]);
      if(S.lumi && t > 2.4) S.lumi.root.rotation.y += ((I.ry - (t > 3.3 ? 0.9 : 0.1)) - S.lumi.root.rotation.y) * Math.min(1, dt * 6);
    }
    sunTo(I.long ? 1 - ease(Math.max(0, Math.min(1, (t - 4.9) / 2.2))) : 1 - ease(Math.min(1, t / I.dur)));
    S.frame(G, dt); if(F) F.frame(G, dt); if(S.lumi) try { CH.poseAvatar(S.lumi, 'idle', performance.now() / 1000, dt); } catch(e){}
    if(I.t >= I.dur) introEnd(); }
  const planFor = () => { const C = E.CHAPTERS[G.ch] || {}; return E.planOf(G, C.budgets ? C.budgets[C.budgets.length - 1] : 22); };
  P.chapter = function(c){
    close(); on = c.on || {}; ended = false; speed = 1; paused = false; mossOn = true;
    const L = E.LEVELS[c.level || 0] || E.LEVELS[0]; G = E.newGame({ch: c.ch || 1, level: L.k, seed: c.seed || 1}); P.resumed = false;
    if(c.resume && c.resume.v === 1 && c.resume.map === mapKey(G)){ const R = c.resume; Object.assign(G, {seed: R.seed, wave: R.wave, wax: R.wax, flames: R.flames, towers: R.towers.map(t => Object.assign({cd: 0}, t)), stalls: R.stalls.slice(), stats: Object.assign(G.stats, R.stats)}); E.reach(G); P.resumed = true; } E.rehang(G); plan = planFor();
    window.GK_PLAY = P; introEnd(true); padK = ''; if(F) F.clear(); S.board(G); look(); line(); hud(); if(!P.warmed){ P.warmed = S.warm() || {ms: 0}; }   /* 🔥 once, still behind the loader */ if(c.intro !== false){ P.intro(!seen[G.ch]); seen[G.ch] = 1; } return G;
  };
  P.pause = v => { paused = !!v; if(paused) close(); };
  P.stop = () => { introEnd(true); close(); G = null; S.ghost(null); if(F) F.clear(); };
  P.tap = tap; P.buildAt = (i, id) => buildAt(i, id); P.ring = ringIt; P.fast = v => { speed = v === 3 ? 3 : v ? 2 : 1; hud(); }; P.hud = hud; P.close = close;
  /* 🧪 tests: run the night forward without drawing (n steps of dt) */
  P.ff = (secs, dt) => { dt = dt || 1 / 30; for(let t = 0; t < secs && G && G.state === 'night'; t += dt) step(dt); return G && G.state; };
  P.step = step; P.openI = () => open ? open.i : -1; P.F = F;   /* 🧪 tests: one frame by hand · the square whose ring / card is open */
  return P;
}
window.GlowkeepPlay = {version: 'gk-r3', boot, JOB, KINDS5};
})();
