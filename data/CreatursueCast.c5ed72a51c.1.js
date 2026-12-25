
(function(){
'use strict';
if(window.CreatursueCast) return;
/* 🐾 where each R-1 animal comes from (facts-file ids → engine ids) */
const SRC = {   /* all grade A sculpted models (🧊 3d-an1), each with a light <glb>-far past FAR m · y 0 = what it stands on (ground, bark, branch top; the hornbill's = its grip) */
  tokay: {glb: 'creatures/tokay'}, elephant: {glb: 'creatures/elephant', ground: true}, hornbill: {glb: 'creatures/hornbill'}, beetle: {glb: 'creatures/beetle'}, atlasmoth: {glb: 'creatures/atlasmoth'},
  firefly: {pr: 'cr-firefly1', o: {lod: 'swarm', n: 46, r: 1.4, h: 2.4}, acts: ['glow_pulse', 'blink_code'], real: 'creatures/firefly'},   /* the cloud of lights + three real ones in it (7 mm: seen through the lens, close by) */
  flylizard: {glb: 'creatures/draco'}, flyfrog: {glb: 'creatures/flyfrog'}, gibbon: {glb: 'creatures/gibbon', h: 0.62, idle: 'sit'}, loris: {glb: 'creatures/loris', h: 0.3, idle: 'sit'}, pangolin: {glb: 'creatures/pangolin'},
  tiger: {glb: 'creatures/tiger'}, tapir: {glb: 'creatures/tapir'}, stick: {glb: 'creatures/stick'}, leopardcat: {glb: 'creatures/leopardcat'}, goldencat: {glb: 'creatures/goldencat'}, sambar: {glb: 'creatures/sambar'}, muntjac: {glb: 'creatures/muntjac'},   /* cs-r9 group 1 (🧊 3d-an2) */
  rhinohornbill: {glb: 'creatures/rhinohornbill'}, junglefowl: {glb: 'creatures/junglefowl'}, fireback: {glb: 'creatures/fireback'}, peacockpheasant: {glb: 'creatures/peacockpheasant'}, pitta: {glb: 'creatures/pitta'}, scopsowl: {glb: 'creatures/scopsowl'},   /* group 2 */
  colugo: {glb: 'creatures/colugo'}, flysquirrel: {glb: 'creatures/flysquirrel'}, giantsquirrel: {glb: 'creatures/giantsquirrel'}, treeshrew: {glb: 'creatures/treeshrew'}, binturong: {glb: 'creatures/binturong'}, civet: {glb: 'creatures/civet'}, flyingfox: {glb: 'creatures/flyingfox'}, sunbear: {glb: 'creatures/sunbear'},   /* group 3 */
  otter: {glb: 'creatures/otter'}, kingfisher: {glb: 'creatures/kingfisher'},   /* 🏞️ cs-m2a River & Pond */
  ricefrog: {glb: 'creatures/ricefrog'}, mudskipper: {glb: 'creatures/mudskipper'}, skimmer: {glb: 'creatures/skimmer'}, waterstrider: {glb: 'creatures/waterstrider'}, watermonitor: {glb: 'creatures/watermonitor'}, ricecrab: {glb: 'creatures/ricecrab'},   /* cs-m3a river group 1 (🧊 3d-rv2) */
  bettafish: {glb: 'creatures/bettafish'}, pufferfish: {glb: 'creatures/pufferfish'}, featherback: {glb: 'creatures/featherback'}, walkingcatfish: {glb: 'creatures/walkingcatfish'}, swampeel: {glb: 'creatures/swampeel'}, watersnake: {glb: 'creatures/watersnake'}, waterbug: {glb: 'creatures/waterbug'},   /* cs-m3b group 2 (🧊 3d-rv3) */
  crocodile: {glb: 'creatures/crocodile'}, boxturtle: {glb: 'creatures/boxturtle'}, snailturtle: {glb: 'creatures/snailturtle'}, fishowl: {glb: 'creatures/fishowl'}, nightheron: {glb: 'creatures/nightheron'}, darter: {glb: 'creatures/darter'}, fishingspider: {glb: 'creatures/fishingspider'},   /* cs-m3c group 3 (🧊 3d-rv4) */
  openbill: {glb: 'creatures/openbill'}, whistlingduck: {glb: 'creatures/whistlingduck'}, archerfish: {glb: 'creatures/archerfish'}, climbingperch: {glb: 'creatures/climbingperch'}, snakehead: {glb: 'creatures/snakehead'}, riverprawn: {glb: 'creatures/riverprawn'}, applesnail: {glb: 'creatures/applesnail'}, toad: {glb: 'creatures/toad'}, damselfly: {glb: 'creatures/damselfly'},   /* cs-m3d group 4 (🧊 3d-rv5) */
  tigerfish: {glb: 'creatures/tigerfish'}, paintedterrapin: {glb: 'creatures/paintedterrapin'}, softshell: {glb: 'creatures/softshell'}, wingedduck: {glb: 'creatures/whitewingduck'}, saruscrane: {glb: 'creatures/saruscrane'}, hairynoseotter: {glb: 'creatures/hairynoseotter'}, clawedotter: {glb: 'creatures/smallclawotter'}, fishingcat: {glb: 'creatures/fishingcat'},
  mekongcatfish: {glb: 'creatures/mekongcatfish', n: 1, melt: 0.45}, irrawaddydolphin: {glb: 'creatures/irrawaddydolphin', n: 2, melt: 0.4}, phayanaga: {glb: 'creatures/phayanaga', forms: 4, n: 1, melt: 1.1, idle: 'idle', shine: 0.42},   /* 🐉 cs-m5a river legends (🧊 3d-rv7): n = copies · shine = its own soft light (the paint glows a little, so he is seen on a dark river) · forms = creatures/phayanaga1 … 4, one per sighting (cast.form(id, k) before need) */   /* cs-m3e group 5 (🧊 3d-rv6): all 39 river animals */
  python: {glb: 'creatures/python', melt: 1.1}, porcupine: {glb: 'creatures/porcupine'}, bullfrog: {glb: 'creatures/bullfrog'}, orchidmantis: {glb: 'creatures/orchidmantis'}, lanternbug: {glb: 'creatures/lanternbug'}, weaverants: {glb: 'creatures/weaverants'}, birdwing: {glb: 'creatures/birdwing'}, hawkmoth: {glb: 'creatures/hawkmoth'}   /* group 4: all 40 rainforest animals */
};
/* 🫥 hides each animal really uses (a hide kind from CreatursueWorld, or 'trunk' / 'open') */
const HOME = {ricefrog: ['edge'], mudskipper: ['mud'], skimmer: ['stem'], waterstrider: ['still'], watermonitor: ['shore'], ricecrab: ['crab'],   /* 🏞️ */
  bettafish: ['weed'], pufferfish: ['sunk'], featherback: ['deep'], walkingcatfish: ['bed', 'flat'], swampeel: ['bed', 'mouth'], watersnake: ['sedge', 'skin'], waterbug: ['cling', 'floor'],
  crocodile: ['bask', 'lurk'], boxturtle: ['sedge', 'bed'], snailturtle: ['sedge', 'bed'], fishowl: ['snag', 'roost', 'ford'], nightheron: ['ford'], darter: ['snag', 'afloat'], fishingspider: ['pad'],
  openbill: ['shoal'], whistlingduck: ['lawn', 'raft', 'snag'], archerfish: ['weed', 'sunk'], climbingperch: ['weed', 'sunk'], snakehead: ['sunk', 'weed'], riverprawn: ['bed', 'floor'], applesnail: ['egg', 'ford', 'floor'], toad: ['lawn', 'sedge'], damselfly: ['stem'],
  tigerfish: ['deep', 'sunk'], paintedterrapin: ['sedge', 'dune', 'bed'], softshell: ['silt', 'dune'], wingedduck: ['treehole', 'raft', 'snag', 'lawn'], saruscrane: ['shoal', 'lawn'], hairynoseotter: ['shore', 'mat'], clawedotter: ['shore', 'quay'], fishingcat: ['quay', 'shore'],
  mekongcatfish: ['reach'], irrawaddydolphin: ['reach'], phayanaga: ['channel'],
  otter: ['shore'], kingfisher: ['snag'], tokay: ['hollow', 'crack', 'logtunnel', 'trunk'], hornbill: ['perch'], elephant: ['open'], beetle: ['logtunnel', 'burrow', 'grass'], atlasmoth: ['trunk'],
  firefly: ['reeds', 'grass'], flylizard: ['trunk'], flyfrog: ['reeds', 'bamboo'], gibbon: ['perch'], loris: ['perch'], pangolin: ['burrow', 'logtunnel'],
  stick: ['trunk'], rhinohornbill: ['perch'], scopsowl: ['perch'], colugo: ['trunk'], flysquirrel: ['trunk'], giantsquirrel: ['perch'], binturong: ['perch'], flyingfox: ['perch'],
  bullfrog: ['reeds', 'grass'], orchidmantis: ['trunk'], lanternbug: ['trunk'], weaverants: ['perch'], birdwing: ['trunk'], hawkmoth: ['trunk']};   /* everyone else walks on the ground = 'open' */
/* 🔊 clue sounds (🐣 Junior+): what you hear from a hidden one (pitch §1 clues · facts traits) */
const CALL = {ricefrog: 'a quick “ack-ack-ack” by the water', mudskipper: 'a tiny plop in the mud', skimmer: 'nothing — look at the tips of dry stalks', waterstrider: 'nothing — look for dents on the still water', watermonitor: 'a long body sliding through the reeds', ricecrab: 'a soft click of claws',
  bettafish: 'nothing — look for a raft of tiny bubbles', pufferfish: 'nothing — look by the sunken branches', featherback: 'a soft gulp at the top of the water', walkingcatfish: 'a wet slap in the mud', swampeel: 'nothing — look for a nose in the mud', watersnake: 'reeds parting without a sound', waterbug: 'nothing — look at the stalks by the water',
  crocodile: 'nothing — look for two eyes on the water', boxturtle: 'a slow rustle in the wet grass', snailturtle: 'a tiny crunch of a snail shell', fishowl: 'a deep, soft “huu… whoo… huu…”', nightheron: 'one short “kwok!” in the dark', darter: 'a quiet splash, then nothing', fishingspider: 'nothing — look at the lily leaves',
  openbill: 'a loud “clack-clack-clack” of a bill', whistlingduck: 'a thin, clear whistle', archerfish: 'a tiny “pshht!” over the water', climbingperch: 'a small “plip” as it takes a breath', snakehead: 'a heavy “gloop” by the weeds', riverprawn: 'nothing — look on the bed of the river', applesnail: 'nothing — look for pink eggs on a stalk', toad: 'a rattling “rrrk-rrrk-rrrk”', damselfly: 'nothing — look for a blue needle on a stalk',
  tigerfish: 'nothing — look for gold and black stripes in deep water', paintedterrapin: 'a crunch of soft fruit on the bank', softshell: 'nothing — look for a nose in the sand', wingedduck: 'a sad, ringing honk at dusk', saruscrane: 'a trumpet you can hear far away', hairynoseotter: 'quick little chirps in the reeds', clawedotter: 'a whole family chattering', fishingcat: 'a paw slapping the water',
  mekongcatfish: 'nothing — look for a long shadow on the river bed', irrawaddydolphin: 'a soft “pfff!” over the water', phayanaga: 'nothing — look for lights that rise from the river',
  otter: 'wet chirps and a splash', kingfisher: 'a high, sharp “tseee!”', tokay: '“To-kay! To-kay!”', elephant: 'a deep rumble and a trumpet', hornbill: 'a loud whoosh of big wings', beetle: 'a hiss and a scrape on wood', atlasmoth: 'a soft flutter',
  firefly: 'nothing — look for blinking lights', flylizard: 'a tiny rustle up a trunk', flyfrog: 'a soft “tok-tok”', gibbon: '“Whoop-whoop-whoop!”', loris: 'a tiny whistle', pangolin: 'sniffing and digging',
  tiger: 'a deep, low “aaoow”', tapir: 'a high whistle in the dark', stick: 'nothing — look for a twig with legs', leopardcat: 'a soft step in the leaves', goldencat: 'a low growl', sambar: 'a loud “pook!” and a stamp', muntjac: 'a sharp bark, like a dog',
  junglefowl: '“Cock-a-doodle-doo!”', pitta: 'a sweet two-note whistle', fireback: 'scratching in dry leaves', peacockpheasant: 'a soft rustle of long feathers', rhinohornbill: 'a booming honk from the treetops', scopsowl: 'a soft, slow “whoo”',
  colugo: 'claws on bark', flysquirrel: 'a long, low moan', giantsquirrel: 'a loud chatter up high', treeshrew: 'quick little squeaks', binturong: 'a warm smell of popcorn', civet: 'a twig snapping', flyingfox: 'leather wings and squabbling', sunbear: 'claws ripping bark',
  python: 'leaves sliding slowly', porcupine: 'rattling quills', bullfrog: '“Mooo-ung! Mooo-ung!”', orchidmantis: 'nothing — look at the flowers', lanternbug: 'nothing — look for a long nose', weaverants: 'nothing — look for leaves sewn together', birdwing: 'slow, big wing beats', hawkmoth: 'a tiny hum'};
/* 🎬 clips that belong to a trip (CreatursueMoves), never a show on the spot: a bird that beats its wings on a branch looks as if it floats */
const MOVING = ['bottom_walk', 'swim_fast', 'graze_bed', 'breathe_roll', 'spyhop', 'rise', 'call_fly', 'flat_glide', 'swim_under_log', 'paddle', 'steer_tail', 'walk_land', 'wriggle_land', 'walk_wall', 'crawl', 'wade', 'skim', 'swim_low', 'run_on_water', 'walk', 'climb', 'slow_climb', 'brachiate', 'leap', 'hop', 'fly', 'fly_whoosh', 'glide', 'glide_open', 'glide_turn', 'glide_frog', 'sit', 'cling_wall',
  'run', 'trot', 'swim', 'dive', 'plunge', 'bough_run', 'slither', 'hover', 'skip', 'slide', 'eye_peek', 'skate', 'dart', 'burrow', 'gulp', 'blow_bubbles', 'puffed', 'wriggle', 'cling', 'peek'], FAR = 11;
/* 🔭 lens hint per size (true-size bugs need the 4× lens and a close, quiet step) */
const SIZE = {tigerfish: 'small', paintedterrapin: 'small', wingedduck: 'small', clawedotter: 'small', whistlingduck: 'small', archerfish: 'tiny', climbingperch: 'tiny', riverprawn: 'tiny', applesnail: 'tiny', toad: 'tiny', damselfly: 'micro', boxturtle: 'small', snailturtle: 'small', fishingspider: 'tiny', nightheron: 'small', fishowl: 'small', ricefrog: 'tiny', mudskipper: 'tiny', skimmer: 'tiny', waterstrider: 'micro', ricecrab: 'tiny', bettafish: 'tiny', pufferfish: 'tiny', waterbug: 'tiny', walkingcatfish: 'small', swampeel: 'tiny', watersnake: 'small', kingfisher: 'small', beetle: 'tiny', atlasmoth: 'small', firefly: 'tiny', tokay: 'small', flylizard: 'small', flyfrog: 'small', loris: 'small',
  stick: 'small', pitta: 'small', scopsowl: 'small', treeshrew: 'small', bullfrog: 'small', orchidmantis: 'tiny', lanternbug: 'tiny', weaverants: 'small', birdwing: 'small', hawkmoth: 'small'};

/* 📏 cs-r12 (Aowu 2026-12-25 20:21 "small animals will come out more its harder to find any way"): how big it is on a walk. 0 = small (comes out more, in little groups, close to you) · 1 = middle · 2 = big (few, further off) */
const BIG = ['elephant', 'tiger', 'tapir', 'sambar', 'sunbear', 'crocodile', 'saruscrane', 'mekongcatfish', 'irrawaddydolphin', 'phayanaga'], bulk = id => BIG.includes(id) ? 2 : SIZE[id] ? 0 : 1;

/* 👪 cs-r12 (Aowu 2026-12-25 20:56 "keep it true to animal that stay in group"): only those that live in groups come in groups, all others alone */
const HERD = {elephant: 2, gibbon: 2, hornbill: 2, rhinohornbill: 2, flyingfox: 3, junglefowl: 3, fireback: 2, porcupine: 2,
  otter: 3, clawedotter: 3, saruscrane: 2, openbill: 3, whistlingduck: 3, wingedduck: 2, mudskipper: 3, waterstrider: 3, archerfish: 3, climbingperch: 2, ricefrog: 2, irrawaddydolphin: 2}, herd = id => HERD[id] || 1;

function make(K, o){
  o = o || {}; const {T} = K, CC = window.CreatursueCreatures, PR = window.ThreeProps ? ThreeProps.make(K) : null, glb = {}, mixers = new Set();
  if(CC && CC.use) CC.use(K);
  const has = id => { const s = SRC[id]; if(!s) return false; if(s.pr) return !!(PR && PR.LIB && PR.LIB.has(s.pr)); if(s.glb) return !!(glb[id] && glb[id].length); return false; };
  /* near + far version in one Group; lod(m) shows the right one · the near one may arrive later (put(near)) */
  const opt = s => Object.assign({ink: true, ground: !!s.ground}, s.h ? {height: s.h} : {}), good = m => m && !m.userData.modelMissing ? m : null, get = (n, s) => K.models.load(n, opt(s)).then(good, () => null);
  const shine = (m, s) => { if(s.shine) m.traverse(x => { if(x.isMesh) [].concat(x.material).forEach(q => { if(q && q.emissive){ q.emissive.setRGB(1, 0.93, 0.8); q.emissiveMap = q.map || null; q.emissiveIntensity = q.map ? s.shine : s.shine * 0.3; q.needsUpdate = true; } }); }); return m; };
  function pair(far, s){ shine(far, s); const g = new T.Group(), U = g.userData; let last = 99; g.add(far); U.info = far.userData.info; U.far = far; U.near = null; U.parts = [far]; U.F = null;
    U.lod = d => { last = d; const n = U.near; if(!n) return; const f = d > FAR + (U.far.visible ? -1 : 1); U.far.visible = f; n.visible = !f; };
    U.put = n => { if(U.near || !n) return; shine(n, s); U.near = n; U.parts.push(n); g.add(n); if(U.F) U.F.push(clipActs(n, s.idle, s.melt)); n.visible = false; U.lod(last); }; return g; }
  /* 📦 cs-r9: a walk loads only its own animals: need(ids) → the light far versions (await it), then the full near ones in the background; what is loaded stays for the next walk */
  let nearP = Promise.resolve(); const REAL = [], gone = new Set(), asked = {}, per = o.per || 3, listOf = s => [...Array(s.n || per)], FORM = {}, fileOf = id => SRC[id].glb + (SRC[id].forms ? FORM[id] || 1 : '');   /* a fresh copy per animal on the map (K.models.load = new copy, shared geometry) */
  const wants = id => SRC[id] && (!o.only || o.only.includes(id)), can = id => wants(id) && !gone.has(id) && (SRC[id].glb ? !!(K.models && K.models.load) : has(id));
  const seen = () => { cast.ids = Object.keys(SRC).filter(can); };
  /* a missing model comes back as a 📦 stand-in box (modelMissing) → that animal stays off the map (a lost connection may bring it back on the next walk) */
  const far1 = id => asked[id] = asked[id] || (async () => { const s = SRC[id]; let gs = (await Promise.all(listOf(s).map(() => get(fileOf(id) + '-far', s)))).filter(Boolean).map(f => pair(f, s));
    if(!gs.length){ gs = (await Promise.all(listOf(s).map(() => get(fileOf(id), s)))).filter(Boolean).map(f => { const g = pair(f, s); g.userData.near = f; g.userData.lod = () => {}; return g; }); }
    if(gs.length){ glb[id] = gs; gone.delete(id); } else { gone.add(id); delete asked[id]; } seen(); })();
  /* 🐉 which form comes next (another one is loaded in its place) */
  function form(id, k){ const s = SRC[id]; if(!s || !s.forms) return; k = Math.max(1, Math.min(s.forms, k | 0)); if((FORM[id] || 1) === k) return; rest(Object.keys(glb).filter(x => x !== id)); FORM[id] = k; delete glb[id]; delete asked[id]; }
  /* 📱 animals that are not on this walk leave the graphics memory (three.js sends them again when they come back) */
  const rest = ids => { for(const id in glb) if(!ids.includes(id)) for(const g of glb[id]) if(!g.parent) g.traverse(x => { if(!x.isMesh) return; if(x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => { for(const k in m) if(m[k] && m[k].isTexture) m[k].dispose(); }); }); };
  async function need(ids){ if(!K.models || !K.models.load) return cast; rest(ids); const L = ids.filter(id => wants(id) && SRC[id].glb); await Promise.all(L.map(far1));
    nearP = nearP.then(async () => { for(const id of L) for(const g of glb[id] || []) if(!g.userData.near) g.userData.put(await get(fileOf(id), SRC[id])); if(ids.includes('firefly') && !REAL.asked){ REAL.asked = true; for(let i = 0; i < 6; i++){ const f = await get(SRC.firefly.real, SRC.firefly); if(f) REAL.push(f); } } }); return cast; }
  /* 🔁 cs-r12: during a walk: more(id) = one more kind (light version first, the full one right after) · leave(id) = a kind that went home gives back its memory: shapes, pictures and the kit's own copy (it comes from the device cache next time) */
  async function more(id){ if(!wants(id)) return false; if(SRC[id].glb && K.models && K.models.load){ await far1(id); nearP = nearP.then(async () => { for(const g of glb[id] || []) if(!g.userData.near) g.userData.put(await get(fileOf(id), SRC[id])); }).catch(() => {}); } return has(id); }
  function leave(id){ const L = glb[id]; if(!L || L.some(g => g.parent)) return; const P = K.models.MD && K.models.MD.protos, pics = new Set(); L.forEach(g => g.traverse(x => { if(!x.isMesh) return; if(x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => { for(const k in m) if(m[k] && m[k].isTexture && k !== 'gradientMap') pics.add(m[k]); }); }));
    pics.forEach(t => { t.dispose(); const im = t.image; if(im && im.close) im.close(); }); if(P) for(const n of [fileOf(id), fileOf(id) + '-far']) [...P.keys()].forEach(k => { if(k.startsWith(n + '|')) P.delete(k); }); delete glb[id]; delete asked[id]; }
  const tidy = ids => Object.keys(glb).forEach(id => { if(!ids.includes(id)) leave(id); });   /* a new walk starts: the kinds of the last one that are not on it give back their memory */
  const ready = () => need(Object.keys(SRC));
  /* 🎬 acts for the pool's still models: small, true moves on the whole body (a beetle pushes its horn, a moth opens its wings, fireflies blink together) */
  function stillActs(id, g){
    const glow = (g.userData.info || {}).glow || null;
    return (name, t) => { g.position.set(0, 0, 0); g.scale.set(1, 1, 1);
      if(name === 'hide'){ const d = Math.min(1, t / 0.8); g.scale.setScalar(1 - 0.35 * d); if(glow) glow.opacity = 0.9 * (1 - d); return; }
      if(glow) glow.opacity = name === 'glow_pulse' ? 0.45 + 0.45 * Math.sin(t * 5) : name === 'blink_code' ? (Math.floor(t * 4) % 3 === 2 ? 0.05 : 0.95) : 0.55 + 0.35 * Math.sin(t * 2.1);   /* idle: they glow softly */
      g.position.y = Math.sin(t * 1.7) * 0.002; };
  }
  /* ✨ cs-r7: three real fireflies fly slow rounds inside the cloud, their lantern lit with the cloud's own rhythm; drawn within 5 m (or through the lens) */
  let dot = null; const dotMap = () => { if(!dot){ const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 1, 16, 16, 16); q.addColorStop(0, '#FBFFD0'); q.addColorStop(0.3, 'rgba(214,255,110,.75)'); q.addColorStop(1, 'rgba(170,255,60,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); dot = new T.CanvasTexture(c); } return dot; };
  function lamp(){ const m = new T.Sprite(new T.SpriteMaterial({map: dotMap(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false})); m.scale.setScalar(0.014); m.userData.csSkip = true; return m; }
  function realFlies(g, swarm){ const L = [], U = g.userData, act0 = U.act, I = swarm.userData.info || {}, glow = I.glow; let soft = null, tt = 0, near = false;
    if(glow && I.pts){   /* every light of the cloud = a soft glow; the pool's little balls stay for the camera's eye only (it draws its own colours) */
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(I.pts.flat(), 3)); soft = new T.PointsMaterial({map: dotMap(), size: 0.13, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}); const P = new T.Points(G, soft); P.frustumCulled = false; g.add(P); glow.colorWrite = glow.depthWrite = false; }
    const take = () => { while(L.length < 3 && REAL.length){ const m = REAL.pop(), F = clipActs(m), b = m.getObjectByName('lantern'), s = lamp(), i = L.length; if(b){ m.updateMatrixWorld(true); const k = b.getWorldScale(new T.Vector3()).x || 1; s.scale.setScalar(0.014 / k); b.add(s); } m.visible = near; g.add(m); L.push({m, F, s, b, a: i * 2.1, r: 0.22 + i * 0.13, y: 0.75 + i * 0.22, v: 0.5 + i * 0.12}); } };
    const put = q => { const a = q.a + tt * q.v; q.m.position.set(Math.cos(a) * q.r, q.y + Math.sin(tt * 0.9 + q.a) * 0.08, Math.sin(a) * q.r); q.m.rotation.y = -a; };
    U.lod = d => { near = d < 5; if(near) take(); L.forEach(q => { q.m.visible = near; put(q); }); };
    U.act = (n, t, dt) => { act0(n, t, dt); if(soft) soft.opacity = Math.min(1, glow.opacity * 1.1); if(!near) return; tt += dt || 0; L.forEach(q => { put(q); q.F('fly', tt + q.a, dt); q.s.material.opacity = glow ? Math.min(1, glow.opacity * 1.1) : 0.8; }); };
    U.dispose = () => { L.forEach(q => { if(q.b) q.b.remove(q.s); q.s.material.dispose(); g.remove(q.m); q.F.stop(); REAL.push(q.m); }); L.length = 0; }; }
  /* 🎞️ clips: one mixer each, time set by us (pause-safe, test speed-safe) */
  function clipActs(g, idle, melt){
    const clips = g.userData.clips || (K.models.anims ? K.models.anims(g) : []) || [], mx = new T.AnimationMixer(g), by = {}; mixers.add(mx);
    clips.forEach(c => { const a = by[c.name] = mx.clipAction(c); a.play(); a.enabled = false; a.setEffectiveWeight(0); }); const ONCE = ['hide', 'curl_ball', 'leap', 'slide', 'dive', 'burrow', 'rise', 'greet', 'breathe_roll', 'spyhop', 'spit_water'], MELT = melt || 0.28; let cur = null, old = null, f = 1, cut = false;
    /* cs-r6: the old clip melts into the new one while both hold their own time, so nothing jumps when it sits down, walks off or lands */
    const go = (name, t, dt) => { if(name === 'idle' && idle) name = idle; const a = by[name] || by[idle] || by.idle; if(!a) return;
      if(cur !== a){ if(old && old !== a){ old.enabled = false; old.setEffectiveWeight(0); } old = cur; cur = a; f = old && dt ? 0 : 1; a.enabled = true; }
      if(cut){ cut = false; f = 1; }   /* cs-m5a: this copy (near or far) was not drawn until now: it takes the pose at once, it must not melt out of an old one */
      f = Math.min(1, f + (dt || 0) / MELT); const D = a.getClip().duration, k = f * f * (3 - 2 * f); t = Math.max(0, t); a.time = ONCE.includes(name) ? Math.min(t, D - 1e-3) : t % D; a.setEffectiveWeight(k);
      if(old){ if(f >= 1){ old.enabled = false; old.setEffectiveWeight(0); old = null; } else { old.enabled = true; old.setEffectiveWeight(1 - k); } } mx.update(0); };
    go.cut = () => { cut = true; }; go.stop = () => { mx.stopAllAction(); mixers.delete(mx); }; go.clips = clips.map(c => c.name); go.len = n => by[n] ? by[n].getClip().duration : 0; return go;
  }
  const makeOne = id => { const g = makeRaw(id); if(!g) return null; const sp = g.userData.speed = (g.userData.info || {}).speed || {}; g.userData.acts = (g.userData.acts || ['idle']).filter(a => !MOVING.includes(a) && !sp[a]);   /* an act with a speed is a way of walking (stalk, night walk): only on a trip */ return g; };
  function makeRaw(id){
    const s = SRC[id]; if(!has(id)) return null; let g;
    if(s.pr){ const m = PR.make(s.pr, Object.assign({seed: 1 + (Math.random() * 999 | 0)}, s.o || {}));
      g = new T.Group(); g.add(m); g.userData.info = m.userData.info; g.userData.kind = 'pr-still'; g.userData.acts = ['idle', 'hide'].concat(s.acts || []); g.userData.act = stillActs(id, m); g.userData.prop = s.pr; if(s.real) realFlies(g, m); return g; }
    if(s.glb){ g = glb[id].find(x => !x.parent); if(!g) return null; const U = g.userData; U.kind = 'glb';
      U.F = U.parts.map(m => clipActs(m, s.idle, s.melt)); U.acts = U.F[0].clips.slice(); U.len = n => U.F ? U.F[0].len(n) : 0; U.dispose = () => { U.F.forEach(f => f.stop()); U.F = null; };
      U.act = (n, t, dt) => U.parts.forEach((m, i) => { const on = m.visible || m === U.near; if(on && m.userData.csOn === false) U.F[i].cut(); m.userData.csOn = on; if(on) U.F[i](n, t, dt); }); U.lod(99); return g; }
    return null;
  }
  const cast = {ids: Object.keys(SRC).filter(can), need, more, leave, tidy, form, formOf: id => FORM[id] || 1, loaded: () => Object.keys(SRC).filter(has), ready, all: () => ready().then(() => nearP).then(() => cast), near: () => nearP, make: makeOne, has, HOME, CALL, SIZE,
    stats(){ return {ids: cast.ids.slice(), glb: Object.keys(glb), mixers: mixers.size}; }};
  return cast;
}
window.CreatursueCast = {version: 'cs-r12', FAR, SRC, HOME, CALL, SIZE, bulk, herd, props: ['cr', 'cs', 'rf'], make};   /* = CreatursuePlay boot props (literal there for tests/propssplit; 'cs' only once ThreeProps has it) · 'cs' (🚙 cs-jeep1) once 🧊 3d-cs2 is on release — boot fails on a family that does not exist */
})();
