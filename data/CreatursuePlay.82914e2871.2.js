
(function(){
'use strict';
if(window.CreatursuePlay) return;
const HOME = CreatursueCast.HOME;   /* where each one likes to be (🫥 World hides · 'trunk' = on the bark · 'perch' = on a bough · 'open') */
const CALLS = CreatursueCast.CALL;
const GOES = {elephant: 'walks on', pangolin: 'runs to its den', beetle: 'buzzes off', tokay: 'runs round the trunk', flylizard: 'glides away', atlasmoth: 'flutters off', firefly: 'drifts away', flyfrog: 'leaps away', hornbill: 'flies off', gibbon: 'swings away', loris: 'creeps off',
  bettafish: 'dashed into other weeds', pufferfish: 'blew itself up and swam off', featherback: 'glided away', walkingcatfish: 'swam off over the mud', swampeel: 'slid into the mud', watersnake: 'swam away', waterbug: 'let go and paddled off',
  crocodile: 'slid into the river', boxturtle: 'swam off', snailturtle: 'swam off', fishowl: 'flew off without a sound', nightheron: 'flew off with a “kwok!”', darter: 'dived or flew off', fishingspider: 'ran over the water',
  openbill: 'flew to other shallows', whistlingduck: 'flew off, whistling', archerfish: 'dashed off', climbingperch: 'dashed into other weeds', snakehead: 'shot away', riverprawn: 'darted off', applesnail: 'shut its door', toad: 'hopped off, or puffed itself up', damselfly: 'flew to another stalk',
  tigerfish: 'shot into the deep', paintedterrapin: 'swam off', softshell: 'glided away over the sand', wingedduck: 'flew off, calling', saruscrane: 'flew off on huge wings', hairynoseotter: 'slipped under the water', clawedotter: 'slid into the water', fishingcat: 'ran into the bushes',
  mekongcatfish: 'swam off into the deep', irrawaddydolphin: 'dived and swam away', phayanaga: 'sank back into the river',
  ricefrog: 'hopped into the water', mudskipper: 'skipped over the mud and slid under', skimmer: 'darted to another stalk', waterstrider: 'skated away', watermonitor: 'ran into the river', ricecrab: 'ran sideways into its hole',
  otter: 'slipped into the water', kingfisher: 'shot off over the river',
  tiger: 'slips behind the trees', tapir: 'trots into the dark', sambar: 'bounds away', muntjac: 'barks and dashes off', leopardcat: 'darts behind a tree', goldencat: 'slips away', stick: 'keeps still',
  junglefowl: 'runs off', pitta: 'hops away', fireback: 'runs off', peacockpheasant: 'slips into the shade', rhinohornbill: 'flies off', scopsowl: 'flies off without a sound', colugo: 'glides away', flysquirrel: 'glides away', giantsquirrel: 'races up the tree',
  treeshrew: 'darts off', binturong: 'climbs away', civet: 'slips away', flyingfox: 'flies off', sunbear: 'trots off', python: 'slides away', porcupine: 'rattles and trots off', bullfrog: 'hops away', orchidmantis: 'keeps still', lanternbug: 'flies off', weaverants: 'stay in their nest', birdwing: 'flutters off', hawkmoth: 'zips away'};
const SAYS = {behind: ['Something is in the way!', 'Leaves or bark cover it — move a little'], almost: ['Almost!', 'Only a bit of it shows — move a little'], none: ['Nothing in the frame', 'Look for a rustle, a ripple or eye-shine'],
  small: ['Too small', 'Turn the lens ring to zoom in'], edge: ['Off to the side', 'Put it in the middle'], far: ['Too far for this lens', 'Creep closer, quietly']};
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));

function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'creatursue', kind: ['🔭', 'Walking into the wild', 'bob'], kindKey: 'creatursue3d', player: o.player || '', page: 'Creatursue', meter: false, shade: 'rich', props: ['cr', 'cs', 'rf']})   /* 🌤️ cs-look1: Rich Soft (Aowu ok 2026-12-18, 3DKit 3d-pick1) · 🗂️ cs-r3a: only the pool families the cast uses */
    .then(K => make(K, o));   /* the animals come with P.prep: only those of the walk (cs-r9) */
}

function make(K, o){
  const {T, scene} = K, E = window.CreatursueEngine, CH = ThreeChibi.make(K), CAM = CreatursueCamera.make(K), CC = window.CreatursueCreatures;
  if(CC && CC.use) CC.use(K);
  const CAST = window.CreatursueCast ? CreatursueCast.make(K) : null;   /* 🐾 cs-r3a: every animal through one door (CreatursueCast) */
  const root = o.root, cv = o.canvas;
  const cam = new T.PerspectiveCamera(55, 1, 0.08, 400);
  const VF = CreatursueCamera.viewfinder(root);
  /* 🧭 HUD (story UI: brass + leather + field-book paper) */
  const hud = document.createElement('div'); hud.className = 'csp-hud';
  hud.innerHTML = '<div class="csp-roam"><div class="csp-comp"><div class="csp-rose"><span style="top:15%">N</span><span style="top:85%">S</span><span style="left:15%">W</span><span style="left:85%">E</span></div><div class="csp-clue off"><i></i></div><em></em></div>'
    + '<div class="csp-move">🚶 Walk<u>🍃🍃</u></div><button class="csp-crouch" aria-label="Crouch"><svg viewBox="0 0 34 28"><circle cx="17" cy="5" r="4.2"/><path d="M15 11 L12 19 L21 17 L19 25 M15 12 L23 13"/></svg><span>Crouch</span></button><button class="csp-lie" aria-label="Lie down"><svg viewBox="0 0 34 28"><circle cx="28" cy="13" r="4.2"/><path d="M23 18 L13 21 L3 21 M22 19 L27 23"/></svg><span>Lie down</span></button><button class="csp-jump" aria-label="Jump"><svg viewBox="0 0 34 28"><circle cx="17" cy="4.6" r="4"/><path d="M17 10 L17 16 L11 19 L13 24 M17 16 L23 18 L22 23 M8 7 L16 12 L26 7"/></svg><span>Jump</span></button><button class="csp-cam" aria-label="Lift the camera"><i></i><b>CAMERA</b></button>'
    + '<button class="csp-jeep" aria-label="Jeep"><big>🚙</big><span>Get in</span></button><button class="csp-key" aria-label="Engine"><big>🔑</big><span>Engine off</span></button><button class="csp-pole" aria-label="Under water"><svg viewBox="0 0 26 30"><path d="M21 2 L12 17"/><rect x="5" y="16" width="13" height="9" rx="2"/><circle cx="11.5" cy="20.5" r="2.4"/><path d="M1 11 q3 -3 6 0 M17 11 q3 -3 6 0"/></svg><span>Under water</span></button></div>'
    + '<div class="csp-page"><big>📖</big><div><span class="csp-pn">Field book</span><s class="csp-pg"></s></div></div><div class="csp-stick"><i></i></div><div class="csp-go"></div>';
  root.appendChild(hud);
  const q = c => hud.querySelector(c), stickEl = q('.csp-stick'), knob = q('.csp-stick i'); try{ if(matchMedia('(any-pointer: coarse)').matches) stickEl.classList.add('rest'); }catch(e){}
  let R = null, SLEEP = true, PAUSED = false, W = null, M = null, C = null, foot = null;   /* M = 🐾 CreatursueMoves on this map */
  const _v = new T.Vector3(), _f = new T.Vector3(), OUT = {p: new T.Vector3(), q: new T.Quaternion()};
  const IN = {kx: 0, kz: 0, sx: 0, sz: 0, sm: 0, run: 0, tip: 0, look: 0, lookV: 0, stick: null, drag: null, tap: null};

  /* ================= 🌴 a trip = a new map + creatures ================= */
  const SOLID = K.solid || null;   /* 🧱 3d-solid1 */
  let FX = null; try{ FX = window.CreatursueFX ? CreatursueFX.make(K, {clock: () => R ? R.t : 0, cam, root}) : null; }catch(e){ console.warn('[creatursue] effects', e); }   /* 🎇 vfx-12 */
  /* 🔊 snd-7: a safari is quiet: one place, soft steps, and one sound for each thing that happens */
  const HEAR = (() => { const U = window.UISound && UISound.did && UISound.loop ? UISound : null, did = (v, m, o) => !!U && U.did(v, m, o); let bed = null, motor = null, way = 0, fly = null, low = false, mt = 0;
    const STRIDE = {walk: [1, 0.4], run: [1.5, 0.8], crouch: [0.6, 0.1], tiptoe: [0.7, 0.1], crawl: [0.5, 0], wade: [0.8, 0.4]};
    /* only an animal whose real voice we have calls; the others rustle */
    const VOICE = {elephant: ['elephant', 0.6, 1], gibbon: ['gibbon', 0.6, 1], junglefowl: ['rooster', 0.6, 1], tiger: ['roar.dino', 0.5, 0.95], muntjac: ['dog', 0.5, 0.9], bullfrog: ['frog.croak', 0.7, 0.8], ricefrog: ['frog.croak', 0.6, 1.2], flyfrog: ['frog.croak', 0.5, 1.15], toad: ['frog.croak', 0.6, 0.95]};
    const off = () => { if(bed) bed.stop(1); if(motor) motor.stop(0.4); bed = motor = null; };
    const place = () => W.river ? (R.time === 'day' ? U.loop('stream', {v: 0.4}) : U.loop('frogs', {v: 0.4})) : R.time === 'day' ? U.loop('jungle', {v: 0.45}) : U.loop('night', {v: 0.45});
    const under = () => { const me = R.me, v = W.river, wet = v && W.wet(me.x, me.z) > 0.05; return v && ((wet && Math.abs(me.x - v.pier.x) < 1.6) || (v.house && me.y > W.h(me.x, me.z) + 0.25 && Math.abs(me.x - v.house.x) < 4)) ? 'wood' : wet || me.y > W.h(me.x, me.z) + 0.25 ? 'stone' : 'grass'; };
    const pan = cr => Math.sin(Math.atan2(cr.h.position.x - R.me.x, -(cr.h.position.z - R.me.z)) + R.me.yaw) * 0.7, far = cr => Math.max(0.35, 1 - Math.hypot(cr.h.position.x - R.me.x, cr.h.position.z - R.me.z) / 60);
    return {off, did,
      open(){ if(!U) return; way = 0; fly = null; U.world(['grass', 'stone', 'wood', 'water', 'soft', 'metal'], ['step', 'land', 'slide', 'splash', 'open', 'photo']);
        if(R.time !== 'day') UISound.need(['night']); else if(W.river) UISound.need(['river']); else UISound.need(['day']);
        if(R.L.hints !== 2) return; const out = re => R.out.some(cr => re.test(cr.id)); if(out(/^(elephant|gibbon|junglefowl)$/)) UISound.need(['wild']); if(out(/^(tiger|muntjac)$/)) UISound.need(['beast']); if(out(/^(bullfrog|ricefrog|flyfrog|toad)$/)) UISound.need(['pond']); },
      moves(cr){ if(W.wet && W.wet(cr.h.position.x, cr.h.position.z) > 0.1) did('splash', 'water', {size: 0.25, pan: pan(cr), v: far(cr)}); else did('step', 'leaf', {size: 0.8, pan: pan(cr), v: far(cr)}); },
      calls(cr){ const c = VOICE[cr.id]; if(c && U) U.sfx(c[0], {v: c[1] * far(cr), rate: c[2], pan: pan(cr)}); else if(!/^nothing/.test(CALLS[cr.id] || '')) HEAR.moves(cr); },
      splash(r){ did('splash', 'water', {size: r > 0.85 ? 0.6 : 0.25}); },
      tick(dt){ if(!U) return; if(PAUSED || R.done) return off(); const me = R.me; if(!bed) { bed = place(); low = false; }
        const dip = !!(R.pole && R.pole.wet); if(bed && dip !== low){ low = dip; bed.v(dip ? 0.12 : 0.4); }
        if(me.ride && me.ride.engine){ if(!motor){ UISound.need(['road']); motor = U.loop('car.engine', {v: 0.35}); } mt -= dt; if(motor && mt < 0){ mt = 0.2; const k = Math.min(1, me.speed / 9); motor.v(0.35 + 0.3 * k).rate(0.85 + 0.35 * k); } } else if(motor){ motor.stop(0.4); motor = null; }
        if(me.fly){ if(me.fly !== fly && me.fly.kind === 'climb') did('slide', 'soft', {size: 0.3}); fly = me.fly; way = 0; return; }
        if(fly){ if(me.landT < 0.5) { const u = under(), o = {size: fly.kind === 'climb' ? 0.1 : 0.4}; if(u === 'wood') did('land', 'wood', o); else if(u === 'stone') did('land', 'stone', o); else did('land', 'grass', o); } fly = null; }
        const s = !me.ride && me.speed > 0.05 && STRIDE[me.move]; if(!s){ way = 0.3; return; }
        way += me.speed * dt; if(way < s[0]) return; way = 0; const o = {size: s[1], often: true};
        if(me.move === 'crawl') did('slide', 'soft', o); else if(me.move === 'wade') did('splash', 'water', o); else { const u = under(); if(u === 'wood') did('step', 'wood', o); else if(u === 'stone') did('step', 'stone', o); else did('step', 'grass', o); } }}; })();
  if(FX && FX.splash){ const wet = FX.splash; FX.splash = (p, r) => { HEAR.splash(r); return wet(p, r); }; }
  const setup = c => { const lvl = Math.max(0, Math.min(2, c.level | 0)), L = E.LEVELS[lvl]; return {lvl, L, size: c.size === 'm' ? 'm' : 's', seed: (c.seed >>> 0) || 7, time: L.times.includes(c.time) ? c.time : L.times[0], type: c.type === 'river' && window.CreatursueRiver ? 'river' : 'rainforest'}; };
  /* 🎲 who is out on this walk · 🧭 the Guided Walk always starts with one big calm animal by the trail: the elephant, on the river the openbill stork (cs-m4a) */
  const STAR = type => type === 'river' ? 'openbill' : 'elephant';
  function drawIds(c, L, size, seed, time, only){ const ids = E.draw(c.book, {type: setup(c).type, size, seed, time, only, all: L.all}).ids, star = STAR(setup(c).type); if(L.tapGo && only.includes(star) && !ids.includes(star)){ const k = ids.findIndex(i => E.ALL[i].tier === 'common'); ids[k < 0 ? ids.length - 1 : k] = star; } return ids; }
  /* 📦 cs-r9: choose the animals first and load only those (at most 9 s, then the walk starts with the ones that are here) → P.trip(c) */
  function prep(c){ if(!CAST) return Promise.resolve(c); const {L, size, seed, time} = setup(c), d = Object.assign({}, c, {ids: drawIds(c, L, size, seed, time, CAST.ids)}); d.ids.forEach(id => { if(E.ALL[id].forms && CAST.form) CAST.form(id, E.formOf(c.book, id)); });   /* 🐉 cs-m5a: the next of his four forms */ const got = Promise.race([CAST.need(d.ids).catch(() => {}), new Promise(r => setTimeout(r, 9000))]).then(() => d); return K.loading ? K.loading(got) : got; }   /* ⏳ 3d-load1 */
  function trip(c){
    stop(); SLEEP = false; PAUSED = false;
    const {lvl, L, size, seed, time} = setup(c);
    W = CreatursueWorld.build(K, {type: setup(c).type, size, seed, time}); scene.add(W.root); W.apply(scene); if(W.river && window.CreatursueUnder){ W.under3 = CreatursueUnder.make(K, W, {time}); W.deepLook = W.under3; W.root.add(W.under3.group); } if(SOLID) W.solids = W.solid(SOLID);   /* 🧱 3d-solid1 */
    if(window.CreatursueAir){ W.air = CreatursueAir.build(K, W, {time, seed}); W.root.add(W.air.group); }   /* 🌫️ cs-r5 */
    const rnd = E.rng(seed ^ 0x51a7);
    const A = CH.avatarOf(c.avatar || {}, {main: false, off: false}, CH.baseOf ? CH.baseOf(c.avatar || {}, c.player) : {}); scene.add(A.root);   /* 🧍 cs-r3a: the family Tripo body (3d-base1) · cs-r7: in their own clothes (Aowu 2026-12-23 18:20 "avatar get change from 2D to 3D with its looks") */
    A.root.updateMatrixWorld(true); if(HANDS) HANDS.free(); HANDS = null; try{ HANDS = window.CreatursueHands ? CreatursueHands.make(K, CH, A) : null; }catch(e){ console.warn('[creatursue] camera in hand', e); }
    const eye = HANDS ? HANDS.eyeY + 0.025 : 0.9;   /* 👁️ the lens sits at the explorer's own eyes, measured on the face (cs-r11: it was 90 % of the height WITH the hairdo = 24 cm above the eyes) */
    const z1 = W.camp.z - 10, x1 = W.river ? W.trailX(z1) : W.camp.x + 1, me = {x: x1, y: W.h(x1, z1), z: z1, fly: null, landT: 9, yaw: W.river ? Math.atan2(W.trailX(z1) - W.trailX(z1 - 8), 8) : 0, pitch: -0.12, vy: 0, crouch: false, lie: false, body: {name: c.player || 'me', av: c.avatar || {}, dir: 1, stance: 'stand', low: 'walk', ahead: true, walkT: 0, path: []}, A, move: 'walk', speed: 0, eye, ride: null};
    M = CreatursueMoves.make({T, W, S: SOLID && W.solids ? SOLID : null, rnd: E.rng(seed ^ 0x3c1d)}); W.trunks = CreatursueMoves.trunkSpots(M, W, E.rng(seed ^ 0x7a11));   /* 🐾 cs-r6 */
    C = CreatursueClimb.make({T, W, S: SOLID && W.solids ? SOLID : null}); foot = C.foot;   /* 🪨 cs-r10 */
    /* 🔊 noise ring on the grass (see-through → the ID pass never counts it) */
    const ring = new T.Mesh(new T.RingGeometry(0.94, 1, 48), new T.MeshBasicMaterial({color: 0xFFF2C0, transparent: true, opacity: 0.35, depthWrite: false, fog: false}));
    ring.rotation.x = -Math.PI / 2; ring.userData.csSkip = true; scene.add(ring);
    const ids = !CAST ? [] : (c.ids || drawIds(c, L, size, seed, time, CAST.loaded())).filter(CAST.has);
    const out = [];
    const per = size === 'm' && !L.all ? 3 : 2;
    ids.forEach((id, k) => { for(let n = 0; n < (KIN[id] || CreatursueCast.SRC[id].n || per); n++){
      const g = CAST.make(id); if(!g) continue; const h = new T.Group(); h.add(g); scene.add(h);
      const cr = {id, g, h, tier: E.ALL[id].tier, acts: (g.userData.acts || ['idle']).filter(a => a !== 'idle' && a !== 'hide'), state: 'out', t: 0, act: 'idle', actT: 0, spot: null, next: 4 + rnd() * 8, roam: (0.4 + rnd()) * L.roam[1], calm: 0, n: out.length};
      out.push(cr); } });
    /* 🐘 first 10 s (spine §1b When): one big calm creature in view of base camp */
    R = {c, lvl, L, size, seed, time, rnd, A, me, ring, out, jeep: jeepUp(), boat: boatUp(), clueT: 9, ping: null, puffs: [], t: 0, photos: 0, stars: 0, actions: 0, lens: false, zoom: 1.5, macro: 1, macroTo: 1, mt: 0, last: null, planT: 1, keep: [],
      noiseT: 0, chunkT: 0, done: false, seen: {}, pageId: null};
    const star = STAR(W.type), first = out.find(cr => cr.id === star && (L.tapGo || star === 'elephant'));
    out.forEach(cr => { if(cr === first) place(cr, W.river ? {x: me.x + 1.6, z: me.z - 8, kind: 'lawn', fx: -0.9, fz: 0.6} : {x: me.x + 3, z: me.z - 12, kind: 'open', fx: -0.3, fz: 1}); else place(cr, pickSpot(cr, true)); });
    if(W.forest){ const R0 = R; keepTrees(); W.forest.keep((x, z) => R0.keep.some(t => t.x === x && t.z === z)); }
    HEAR.open(); if(FX) FX.show(W, {time, me: A.root});   /* 🎇 vfx-12 */
    VF.setZoom(R.zoom).time(time).say('', '').show(false); hud.classList.remove('lens'); q('.csp-cam').classList.add('glow');
    showStance(); page(first ? star : ids[0]);
    K.fogFor(cam, true); W.update(me.x, me.z); placeMe(0); camRoam(1);
    const melt = out.filter(cr => M.GO[cr.id].bolt); melt.forEach(cr => fade(cr, 0.9));   /* the see-through shader of a fading animal is built now, not when it runs */
    if(FX) FX.warm(true); try{ const w = K.warm([cam]); K.PERF.warmMs = w.ms; }catch(e){} if(FX) FX.warm(false); melt.forEach(cr => fade(cr, 1));   /* 🔥 every shader is built behind the loader, none in play */
    say(L.hints ? 'Lift the 📷 camera — something big is by the trail!' : 'No hints here. Trust your eyes and go softly 🐾');
    return R;
  }
  const others = cr => R ? R.out.filter(o2 => o2 !== cr).map(o2 => o2.trip && o2.trip.end || o2.spot).filter(Boolean) : [];
  function pickSpot(cr, start){
    const used = others(cr), list = spotsFor0(cr.id).filter(s => !used.some(u => Math.hypot(u.x - s.x, u.z - s.z) < 1.3)), me = R ? R.me : {x: 0, z: 0, yaw: 0};
    const kin = KIN[cr.id] && R && R.out.find(o2 => o2 !== cr && o2.id === cr.id && o2.spot); if(kin && start){ const L3 = list.slice().sort((p, q2) => Math.hypot(p.x - kin.spot.x, p.z - kin.spot.z) - Math.hypot(q2.x - kin.spot.x, q2.z - kin.spot.z)); if(L3[0]) return L3[0]; }   /* 🦦 a family stays together (cs-m3a: mudskippers and water striders too) */
    if(!start) return E.spawnSpot(list, {x: me.x, z: me.z, yaw: -me.yaw, fov: 70}, R.rnd, {rmin: 14, rmax: 46});   /* null = every free place is in view: wait, never pop up in front of the player */
    const far = list.filter(p => Math.hypot(p.x - me.x, p.z - me.z) > 16), L2 = far.length ? far : list; return L2[Math.floor(R.rnd() * L2.length)];
  }
  function spotsFor0(id){ const kinds = HOME[id] || ['open'];
    return [].concat(kinds.includes('perch') || kinds.includes('trunk') ? M.spots(id) : [], W.hides.filter(h => h.kind !== 'perch' && kinds.includes(h.kind) && (h.kind !== 'shore' || (h.wayOut == null ? h.wayOut = !!M.plan(id, h, {how: 'roam', pace: 1, taken: []}) : h.wayOut))).map(h => Object.assign({}, h)),
      kinds.includes('open') ? W.spots.filter(s => s.zone === 'ground').map(s => ({x: s.x, z: s.z, kind: 'open'})) : []); }
  const KIN = {otter: 3, clawedotter: 3, saruscrane: 2, mudskipper: 3, waterstrider: 3, featherback: 3, pufferfish: 3};   /* how many of a family are out together */
  const grounded = s => !!s && !/trunk|perch|air|snag|stem|still|swim|weed|sunk|deep|skin|cling|mouth|bed|floor|roost|pad|afloat|lurk|shoal|raft|egg|reach|channel/.test(s.kind);
  /* cs-m3b: what it does while it waits here (peek out of a hole, cling to a stalk) · its shows that fit the place (GO.shows: a list, or a list by kind of place) */
  const rest = cr => cr.spot && cr.spot.idle || 'idle', showsOf = cr => { const S = M.GO[cr.id].shows; return !S ? cr.acts : cr.acts.filter(a => (Array.isArray(S) ? S : S[cr.spot && cr.spot.kind] || []).includes(a)); };
  function place(cr, s){
    if(!s) return; body(cr, false); if(SOLID && s.kind === 'open'){ const p = SOLID.free(s.x, s.z, 1.2, {y: W.h(s.x, s.z), any: true, max: 10}); if(p) s = Object.assign({}, s, p); }   /* 🧱 never born inside a tree or a rock */
    const lg = M.GO[cr.id].long; if(lg){ if(s.kind === 'open' && !s.lay) s = M.room(cr.id, s) || s; const U = cr.g.userData; if(U.snakeAct !== U.act){ const a = U.act; U.act = U.snakeAct = (n, t, dt) => { M.unlay(U); a(n, t, dt); }; } }
    cr.spot = s; cr.trip = null; M.place(cr.h, cr.id, s); cr.h.visible = true; cr.state = 'out'; cr.t = 0; cr.act = 'idle'; cr.actT = 0; cr.shot = false; cr.roam = roamIn(); cr.g.userData.act(rest(cr), 0); snake(cr); body(cr, grounded(s));
  }
  /* 🐍 a long one lies on its track: every bone on the ground, the tail where the nose went */
  function snake(cr){ if(!cr.h.visible || !cr.spot || !M.GO[cr.id].long) return; const g = M.GO[cr.id].long; cr.lay = cr.trip ? cr.trip.lay : cr.spot.lay || (cr.spot.lay = M.layOf(cr.id, cr.spot)); cr.mid = cr.trip ? OUTS(cr) : cr.lay[cr.lay.length - 1].d - g; if(cr.g.visible) M.lay(cr.g.userData, cr.h, cr.lay, cr.mid); }
  const OUTS = cr => { M.at(cr.trip, cr.tt || 0, OUT); return OUT.s; }, hereOf = cr => { _f.set(0, 0, 1).applyQuaternion(cr.h.quaternion); return cr.trip && cr.trip.lay ? M.stopAt(cr.trip.lay, OUTS(cr), M.GO[cr.id].long) : {kind: 'open', x: cr.h.position.x, z: cr.h.position.z, fx: _f.x, fz: _f.z}; };   /* where it stops half way */
  const roamIn = () => R ? R.L.roam[0] + R.rnd() * (R.L.roam[1] - R.L.roam[0]) : 10;
  /* 🌳 trees with an animal on them (or flying to them) keep their full shape, so feet and bark meet from far away too */
  function keepTrees(){ if(!R || !W.forest) return; W.forest.keepR(R.lens && R.zoom > 1.6 ? Math.max(62, CAM.lens(R.zoom).range) : 36); const L = []; R.out.forEach(cr => { if(!cr.h.visible) return; [cr.spot, cr.trip && cr.trip.from, cr.trip && cr.trip.end].forEach(s => { const t = s && s.tree != null && W.trees[s.tree]; if(t && !L.includes(t)) L.push(t); }); });
    if(L.length !== R.keep.length || L.some(t => !R.keep.includes(t))){ R.keep = L; W.forest.touch(); W.update(cam.position.x, cam.position.z); } }
  /* 🧱 3d-solid1: an animal on the ground is solid (small ones under 25 cm are not); its box walks with it */
  function body(cr, on){ if(cr.sol){ SOLID.drop(cr.sol); cr.sol = null; } if(!on || !SOLID || !W.solids) return; const h = cr.h, po = M.GO[cr.id].post; if(po){ cr.bb = null; cr.sol = SOLID.disc(h.position.x, h.position.z, po[0], {y0: h.position.y + po[1], y1: h.position.y + po[2], tag: cr.id, cam: false}); return; }   /* 🐉 only what stands over the water */ const lg = M.GO[cr.id].long; if(lg){ cr.bb = null; cr.sol = []; for(let d = -lg + 0.15; d < lg; d += 0.42) cr.sol.push(Object.assign(SOLID.disc(h.position.x, h.position.z, 0.09, {y0: h.position.y - 0.3, y1: h.position.y + 0.3, tag: cr.id, cam: false}), {along: d})); bodyAt(cr); return; }
    if(cr.bb === undefined){ const q = h.quaternion.clone(); h.quaternion.identity(); h.updateMatrixWorld(true); const b = new T.Box3().setFromObject(cr.g), p = h.position; h.quaternion.copy(q); h.updateMatrixWorld(true); const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z;
      cr.bb = !(sx > 0 && sx < 8 && sz < 8) || Math.max(sx, sz) < 0.4 || b.max.y - b.min.y < 0.25 ? null : {x: (b.min.x + b.max.x) / 2 - p.x, z: (b.min.z + b.max.z) / 2 - p.z, hx: sx * 0.42, hz: sz * 0.45, y0: b.min.y - p.y - 0.3, y1: b.max.y - p.y}; }
    const b = cr.bb; if(!b) return; cr.sol = SOLID.box(h.position.x, h.position.z, b.hx, b.hz, {ry: 0, y0: h.position.y + b.y0, y1: h.position.y + b.y1, tag: cr.id, cam: false}); bodyAt(cr); }
  function bodyAt(cr){ if(!cr.sol) return; const po = M.GO[cr.id].post; if(po){ const p = cr.h.position; SOLID.at(cr.sol, p.x, p.z, null, p.y + po[1]); return; } if(cr.bb === null && Array.isArray(cr.sol)){ const L = cr.trip ? cr.trip.lay : M.layOf(cr.id, cr.spot), m = cr.trip ? OUTS(cr) : L[L.length - 1].d - M.GO[cr.id].long; cr.sol.forEach(q => { const c = M.along(L, m + q.along); SOLID.at(q, c.x, c.z, null, W.h(c.x, c.z) - 0.3); }); return; } const b = cr.bb, p = cr.h.position; _v.set(0, 0, 1).applyQuaternion(cr.h.quaternion); const ry = Math.atan2(_v.x, _v.z), c = Math.cos(ry), n = Math.sin(ry); SOLID.at(cr.sol, p.x + b.x * c + b.z * n, p.z - b.x * n + b.z * c, ry, p.y + b.y0); }
  function stop(){
    SLEEP = true; HEAR.off(); if(FX) FX.clear(); if(!R && !W) return;
    if(R){ R.out.forEach(cr => { body(cr, false); scene.remove(cr.h); if(cr.g.userData.dispose) cr.g.userData.dispose(); if(cr.g.userData.kind !== 'glb') dispose(cr.h); else cr.h.remove(cr.g); }); R.puffs.forEach(p => { scene.remove(p.g); dispose(p.g); }); if(HANDS){ HANDS.free(); HANDS = null; } scene.remove(R.A.root); try{ CH.disposeAvatar && CH.disposeAvatar(R.A); }catch(e){} scene.remove(R.ring); dispose(R.ring); }
    if(W){ if(SOLID && W.solids) SOLID.drop(W.solids); scene.remove(W.root); if(W.air) W.air.dispose(); if(W && W.dispose) W.dispose(); dispose(W.root); } R = null; W = null; M = null; VF.show(false); hud.classList.remove('lens'); stickEl.classList.remove('on');
  }
  function dispose(g){ g.traverse(x => { if(x.geometry) x.geometry.dispose(); }); }
  const say = t => { if(R && R.c.on && R.c.on.say) R.c.on.say(t); };
  function page(id){ if(!R || !id) return; R.pageId = id; const s = E.pageState(R.c.book, id), sp = E.ALL[id];
    q('.csp-page big').textContent = sp.em; q('.csp-pn').textContent = sp.name.replace(/ \(.*$/, '').split(' ').slice(-1)[0]; q('.csp-pg').textContent = '●'.repeat(Math.min(s.g, s.spots)) + '○'.repeat(Math.max(0, s.spots - s.g)); }

  /* ================= 🕹️ input ================= */
  const box = () => cv.getBoundingClientRect();
  cv.style.touchAction = 'none';
  /* 🕹️ js-1 (cs-r4b): the shared floating stick (UiKitTouch UI.stickFloat) — dead zone for a resting thumb, the ring trails a finger past its rim and stays whole on screen */
  const SF = UI.stickFloat({R: 54, box: () => { const r = box(); return {l: 12, t: 12, r: r.width - 12, b: r.height - 28}; }});
  const stickDraw = s => { IN.sm = s.m; IN.sx = s.x; IN.sz = s.y; stickEl.style.left = s.cx + 'px'; stickEl.style.top = s.cy + 'px'; const k = Math.min(1, 46 / (Math.hypot(s.dx, s.dy) || 1)); knob.style.transform = 'translate(' + s.dx * k + 'px,' + s.dy * k + 'px)'; };
  cv.addEventListener('pointerdown', e => {
    if(SLEEP || PAUSED || !R) return; const r = box(), x = e.clientX - r.left, left = x < r.width * 0.45;   /* 🚶 cs-r11: the walking thumb works with the camera up too */
    if(e.pointerType !== 'mouse') stickEl.classList.add('rest');
    if(left && e.pointerType !== 'mouse' && IN.stick == null){ IN.stick = {id: e.pointerId}; stickDraw(SF.start(x, e.clientY - r.top)); stickEl.classList.add('on'); }
    else if(IN.drag == null){ IN.drag = {id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now()}; }
    try{ cv.setPointerCapture(e.pointerId); }catch(x2){} e.preventDefault();
  });
  cv.addEventListener('pointermove', e => {
    if(!R) return;
    if(IN.stick && e.pointerId === IN.stick.id){ const r = box(); stickDraw(SF.at(e.clientX - r.left, e.clientY - r.top)); }
    else if(IN.drag && e.pointerId === IN.drag.id){ const k = R.lens ? 0.0042 / R.zoom / R.macro : 0.0065; R.me.yaw -= (e.clientX - IN.drag.x) * k; R.me.pitch = Math.max(-0.9, Math.min(0.75, R.me.pitch - (e.clientY - IN.drag.y) * k)); IN.drag.x = e.clientX; IN.drag.y = e.clientY; }
  });
  const up = e => {
    if(IN.stick && e.pointerId === IN.stick.id){ IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); }
    if(IN.drag && e.pointerId === IN.drag.id){ const d = IN.drag; IN.drag = null;
      if(R && R.L.tapGo && !R.lens && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8 && performance.now() - d.t0 < 350) tapGo(e.clientX, e.clientY); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const letGo = () => { IN.stick = null; IN.drag = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); for(const k in KEYS) KEYS[k] = 0; };   /* js-1: phone turned / left the page = nobody walks (or drives) on */
  let land0 = innerWidth > innerHeight; addEventListener('blur', letGo); addEventListener('resize', () => { const l = innerWidth > innerHeight; if(l !== land0){ land0 = l; letGo(); } }); document.addEventListener('visibilitychange', () => { if(document.hidden) letGo(); });
  cv.addEventListener('wheel', e => { if(R && R.lens){ zoomTo(R.zoom * Math.pow(1.12, -Math.sign(e.deltaY))); e.preventDefault(); } }, {passive: false});
  const KEYS = {};
  addEventListener('keydown', e => { if(SLEEP || !R || R.done) return; const k = e.code; KEYS[k] = 1;
    if(k === 'KeyJ' && !e.repeat) jeepGo(); else if(k === 'KeyK' && !e.repeat) engine(); else if(k === 'KeyU' && !e.repeat) pole(); else if(k === 'KeyC' && !e.repeat) crouch(); else if(k === 'KeyZ' && !e.repeat) lie(); else if(k === 'Space' && !e.repeat) jump(); else if(k === 'KeyF' && !e.repeat) raise(!R.lens && !R.lift); else if(k === 'Enter' && R.lens && !e.repeat) snap();
    else if(k === 'Equal' || k === 'NumpadAdd') markTo(1); else if(k === 'Minus' || k === 'NumpadSubtract') markTo(-1); else if(k === 'Escape' && (R.lens || R.lift)) raise(false);
    if(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); });
  addEventListener('keyup', e => { KEYS[e.code] = 0; });
  q('.csp-cam').onclick = () => raise(true); q('.csp-crouch').onclick = () => crouch(); q('.csp-lie').onclick = () => lie(); q('.csp-jump').onclick = () => jump(); q('.csp-jeep').onclick = () => jeepGo(); q('.csp-key').onclick = () => engine(); q('.csp-pole').onclick = () => pole();
  VF.onSnap(() => snap()).onLower(() => raise(false));
  VF.onZoom((z, tap) => { if(tap && R) R.zGo = z; else zoomTo(z); });
  /* 🧍 stand · crouch · lie down (cs-r10, Aowu 2026-12-24 00:40): the same button again = stand up */
  function stance(to){ if(!R || (R.me.ride && to !== 'stand')) return; const me = R.me; me.crouch = to === 'crouch'; me.lie = to === 'lie'; me.body.stance = to; showStance(); }
  function showStance(){ const me = R && R.me; [['.csp-crouch', me && me.crouch, 'Crouch'], ['.csp-lie', me && me.lie, 'Lie down']].forEach(([c, on, w]) => { const b = q(c); b.classList.toggle('on', !!on); b.lastElementChild.textContent = on ? 'Stand up' : w; b.setAttribute('aria-label', on ? 'Stand up' : w); }); }
  function crouch(){ if(R) stance(R.me.crouch ? 'stand' : 'crouch'); }
  function lie(){ if(R) stance(R.me.lie ? 'stand' : 'lie'); }
  /* 🦘 cs-r10 (Aowu 2026-12-24 00:51 "add jump too, to jump on rocks / climbing"): in front of a stone or a log the same button takes you up onto it */
  const nose = () => { const a = R.me.A.root.rotation.y; return [Math.sin(a), Math.cos(a)]; };
  function jump(){ if(!R || R.done || R.lens || R.lift || R.me.ride || R.me.fly) return; if(R.me.crouch || R.me.lie){ stance('stand'); return; } const n = nose(); R.go = null; C.begin(R.me, n[0], n[1]); }
  function jumpHint(dt){ const me = R.me; R.upT = (R.upT || 0) - dt; if(R.upT > 0) return; R.upT = 0.2; const n = nose(), u = !me.fly && !me.ride && !me.crouch && !me.lie && C.up(me, n[0], n[1]), w = u ? (u.hop ? 'Jump up' : 'Climb') : 'Jump', b = q('.csp-jump'); if(b.__w !== w){ b.__w = w; b.lastElementChild.textContent = w; b.setAttribute('aria-label', w); b.classList.toggle('on', !!u); } }
  function zoomTo(z){ if(!R) return; R.zGo = null; R.zoom = Math.max(1, Math.min(CreatursueCamera.ZMAX, z)); VF.setZoom(R.zoom); }
  function markTo(d){ if(!R) return; const z = R.zGo || R.zoom, L = CreatursueCamera.MARKS; R.zGo = d > 0 ? L.find(m => m > z * 1.02) || L[L.length - 1] : L.slice().reverse().find(m => m < z / 1.02) || 1; }   /* + − keys: the next mark on the ring */
  function lens(on){ if(!R || R.done) return; if(on && R.me.ride && R.me.ride.engine){ say('🔑 Turn the engine off first — the jeep shakes and its noise scares them'); return; } const was = R.lens; R.lens = !!on; R.lift = null; hud.classList.remove('lift'); if(HANDS && !R.pole) HANDS.u = 1; R.near = 0; if(!on && R.pole){ R.pole = null; if(FX && FX.splash) FX.splash([R.me.x, W.river.level, R.me.z], 0.4); } VF.show(R.lens); hud.classList.toggle('lens', R.lens); q('.csp-cam').classList.remove('glow');
    if(!on && was){ stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; }
    if(R.lens){ VF.say('Frame it, then SNAP', '', R.L.hints === 2 ? 'The two circles turn green when it is clear' : ''); if(!was){ R.pitch0 = R.me.pitch; R.me.pitch = levelPitch(); } } else { VF.say('', ''); if(was && R.pitch0 != null) R.me.pitch = R.pitch0; } }
  /* 👁️ cs-r11 (Aowu 2026-12-25 "the camera push up too much. It should be on the character eyes level"): the lens opens straight ahead from the eyes, along the hill. Only somebody who was looking up into the trees keeps looking up */
  function levelPitch(){ const me = R.me, d = 7, top = (x, z) => W.h(x, z) + (W.wet ? Math.max(0, W.wet(x, z)) : 0), s = me.ride ? 0 : Math.atan2(top(me.x - Math.sin(me.yaw) * d, me.z - Math.cos(me.yaw) * d) - top(me.x, me.z), d); return Math.max(-0.2, Math.min(0.22, s)) + Math.max(0, Math.min(0.5, (me.pitch - 0.25) * 1.1)); }
  /* 📷 the 3D camera goes up to the eye (LIFT seconds), the view glides beside the explorer and in through the finder · down again: the arms sink while the view steps back */
  const LIFT = 1.05; let HANDS = null;
  function raise(on){ if(!R || R.done) return; if(!on){ if(R.lift && !R.lens){ R.lift = null; hud.classList.remove('lift'); VF.show(false); return; } if(R.lens) lens(false); return; }
    if(R.lens || R.lift) return; if(!HANDS || (R.me.ride && R.me.ride.engine) || R.me.fly){ if(!R.me.fly) lens(true); return; }
    HEAR.did('slide', 'soft', {size: 0.3}); R.go = null; R.lift = {t: 0, p: cam.position.clone(), q: cam.quaternion.clone()}; hud.classList.add('lift'); q('.csp-cam').classList.remove('glow'); }
  const _p1 = new T.Vector3(), _p2 = new T.Vector3(), _q1 = new T.Quaternion(), _m1 = new T.Matrix4(), _up = new T.Vector3(0, 1, 0), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function camLift(dt){ const L = R.lift, me = R.me; L.t += dt; const u = Math.min(1, L.t / LIFT); HANDS.u = u;
    const p0 = me.pitch, f0 = cam.fov; me.pitch = levelPitch(); camLens(); const eyeP = _p1.copy(cam.position).clone(), eyeQ = cam.quaternion.clone(), eyeF = cam.fov; me.pitch = p0; cam.near = 0.08;
    /* beside the right shoulder, a little behind: you see the hands lift it */
    const a = me.yaw + 1.15, dd = me.ride ? 1.7 : 1.35, hy = eyeP.y - 0.1; let sx = eyeP.x + Math.sin(a) * dd, sz = eyeP.z + Math.cos(a) * dd, sy = Math.max(hy + 0.16, W.h(sx, sz) + 0.25); if(W.river) sy = Math.max(sy, W.river.level + 0.2);
    if(SOLID && W.solids){ const q2 = SOLID.cam(eyeP.x, hy, eyeP.z, sx, sy, sz, 0.18), k2 = typeof q2 === 'number' ? q2 : 1; sx = eyeP.x + (sx - eyeP.x) * k2; sy = hy + (sy - hy) * k2; sz = eyeP.z + (sz - eyeP.z) * k2; }
    _p2.set(sx, sy, sz); const g = sm(0, 0.42, u), n = sm(0.66, 1, u); cam.position.copy(L.p).lerp(_p2, g).lerp(eyeP, n);
    _v.set(eyeP.x - Math.sin(me.yaw) * 0.12, hy - 0.1 * (1 - sm(0.3, 0.7, u)), eyeP.z - Math.cos(me.yaw) * 0.12); _q1.setFromRotationMatrix(_m1.lookAt(_p2, _v, _up)); cam.quaternion.copy(L.q).slerp(_q1, g).slerp(eyeQ, sm(0.6, 0.95, u)); cam.fov = 55 + (eyeF - 55) * n; cam.updateProjectionMatrix();
    R.me.A.root.visible = HANDS.G.visible = u < 0.88; if(u >= 1){ hud.classList.remove('lift'); lens(true); camLens(); } }
  /* 🔍 a leaf right in front of the lens is pushed aside (it is not drawn), but never a trunk, a stone or an animal: the lens starts just before the nearest solid thing */
  function lensNear(dt){ if(R.pole || R.me.ride){ cam.near = 0.08; return; } const me = R.me; R.nearT = (R.nearT || 0) - dt; if(R.nearT <= 0 || !R.near){ R.nearT = 0.1; let n = 0.62; const y = me.y + eyeY();
      if(SOLID && W.solids) for(const d of [-0.5, 0, 0.5]){ const a = me.yaw + d, q2 = SOLID.cam(me.x, y, me.z, me.x - Math.sin(a) * 0.9, y + Math.tan(me.pitch) * 0.9, me.z - Math.cos(a) * 0.9, 0.05); if(typeof q2 === 'number') n = Math.min(n, q2 * 0.9 * 0.8 - 0.06); }
      for(const cr of R.out) if(cr.h.visible && cr.state !== 'gone'){ const d = Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z); if(d < 2.4) n = Math.min(n, Math.max(0.1, d - 1.4)); }
      R.near = Math.max(0.1, n); } cam.near = R.near; }
  function tapGo(cx, cy){ const r = box(), nx = (cx - r.left) / r.width * 2 - 1, ny = -((cy - r.top) / r.height) * 2 + 1;
    const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(nx, ny), cam); const pl = new T.Plane(new T.Vector3(0, 1, 0), -W.h(R.me.x, R.me.z)), hit = new T.Vector3();
    if(!ray.ray.intersectPlane(pl, hit)) return; R.go = {x: hit.x, z: hit.z}; if(FX) return FX.tap(hit.x, hit.z); const gEl = q('.csp-go'); gEl.style.left = (cx - r.left) + 'px'; gEl.style.top = (cy - r.top) + 'px'; gEl.style.display = 'block'; setTimeout(() => { gEl.style.display = 'none'; }, 600); }

  /* ================= 🚶 the explorer ================= */
  function moveKind(){ const me = R.me; if(R.pole) return me.ride ? 'drift' : 'still'; if(me.ride && me.ride.boat) return R.boat.B.k > 0.12 ? 'paddle' : Math.abs(R.boat.B.v) > 0.15 ? 'glide' : 'drift'; if(me.ride) return me.ride.engine ? 'jeep' : 'jeepOff'; if(me.fly) return me.fly.kind === 'climb' ? 'climb' : 'jump'; if(me.landT < 0.3) return 'jump'; const kb = (KEYS.KeyW || KEYS.ArrowUp || KEYS.KeyS || KEYS.ArrowDown || KEYS.KeyA || KEYS.KeyD) ? 1 : 0;
    const mag = IN.stick ? IN.sm : kb ? 1 : R.go ? 0.7 : 0;
    if(!mag) return 'still'; if(W.wet && !me.dry && W.wet(me.x, me.z) > 0.12) return 'wade'; if(me.lie) return 'crawl'; if(me.crouch) return 'crouch'; if(R.lens || R.lift) return KEYS.ShiftLeft || KEYS.ShiftRight || (IN.stick && mag > 0.9) ? 'walk' : 'tiptoe';   /* 🚶 camera up: slow, quiet steps; the stick pushed all the way (or Shift) = a normal walk */
    return KEYS.ShiftLeft || KEYS.ShiftRight || (IN.stick && mag > 0.96) ? 'run' : 'walk'; }
  function placeMe(dt){ if(HANDS) HANDS.pre();
    const me = R.me; let ix = 0, iz = 0;
    if(KEYS.KeyA) ix -= 1; if(KEYS.KeyD) ix += 1; if(KEYS.KeyW || KEYS.ArrowUp) iz -= 1; if(KEYS.KeyS || KEYS.ArrowDown) iz += 1;
    if(KEYS.ArrowLeft) me.yaw += dt * 1.9; if(KEYS.ArrowRight) me.yaw -= dt * 1.9;
    if(IN.stick){ ix = IN.sx; iz = IN.sz; }
    if(R.pole){ poleTick(dt, ix, iz); ix = iz = 0; }
    let mv = moveKind(); me.move = mv;
    if(R.go && !IN.stick && !ix && !iz){ const dx = R.go.x - me.x, dz = R.go.z - me.z, d = Math.hypot(dx, dz); if(d < 0.4) R.go = null; else { const wy = Math.atan2(-dx, -dz); me.yaw += ang(wy - me.yaw) * Math.min(1, dt * 4); iz = -1; } }
    else if(ix || iz) R.go = null;
    if(me.ride && me.ride.boat && R.go && !ix && !iz && !IN.stick) R.go = null;
    const M = E.MOVES[mv === 'still' ? 'walk' : mv] || E.MOVES.walk, spd = mv === 'still' ? 0 : M.spd * (mv === 'jeep' && !onTrail(me.x, me.z) ? 0.55 : 1);   /* 🚙 fast on the trail, slow in the bush */
    const l = Math.hypot(ix, iz); let vx = 0, vz = 0;
    if(l > 0.05 && spd > 0){ const s = Math.sin(me.yaw), c = Math.cos(me.yaw), fx = ix / Math.max(1, l), fz = iz / Math.max(1, l);
      vx = (fx * c + fz * s) * spd; vz = (-fx * s + fz * c) * spd; }
    me.speed = Math.hypot(vx, vz);
    if(!me.ride && me.fly && C.tick(me, dt, vx, vz)){ const A = me.A, f = me.fly; if(f && f.fx != null) A.root.rotation.y += ang(Math.atan2(f.fx, f.fz) - A.root.rotation.y) * Math.min(1, dt * 12); A.root.position.set(me.x, me.y, me.z); A.baseY = me.y; poseMe(me.y, dt); A.root.visible = !R.lens; placeMeTail(mv, W.h(me.x, me.z), dt); return; }
    if(me.ride && me.ride.boat){ me.move = mv = moveKind(); boatTick(dt, ix, iz); placeMeTail(mv, me.y, dt); return; }
    let nx = me.x + vx * dt, nz = me.z + vz * dt; const H = W.half - (me.ride ? 3.4 : 2); nx = Math.max(-H, Math.min(H, nx)); nz = Math.max(-H, Math.min(H, nz));
    if(SOLID && W.solids){   /* 🧱 3d-solid1: trunks and roots, rocks, logs, tent, table, jeep and animals all stop you; you slide along them */
      const ox = me.x, oz = me.z; me.r = me.ride ? 1.6 : 0.3; me.h = me.ride ? 1.8 : me.lie ? 0.45 : me.crouch ? 0.8 : 1.3; if(me.ride) me.y = W.h(me.x, me.z); me.own = me.ride ? R.jeep.g : me.A.root; for(const cr of R.out) if(cr.sol && !cr.h.visible) body(cr, false); SOLID.move(me, nx, nz); nx = me.x; nz = me.z; if(me.lie) [nx, nz] = roomFor(nx, nz); me.x = ox; me.z = oz;
      if(R.go && me.speed > 0 && Math.hypot(nx - ox, nz - oz) < me.speed * dt * 0.2){ R.goT = (R.goT || 0) + dt; if(R.goT > 0.5){ R.go = null; R.goT = 0; } } else R.goT = 0; }
    else { const body = me.ride ? 1.5 : 0.35; for(const tr of W.trees){ const dx = nx - tr.x, dz = nz - tr.z, d = Math.hypot(dx, dz), rr = tr.r + body; if(d < rr && d > 1e-4){ nx = tr.x + dx / d * rr; nz = tr.z + dz / d * rr; } }
    if(W.big){ const dx = nx - W.big.x, dz = nz - W.big.z, d = Math.hypot(dx, dz), rr = (W.big.r || 2.6) + 0.4; if(d < rr && d > 1e-4){ nx = W.big.x + dx / d * rr; nz = W.big.z + dz / d * rr; } } }
    if(W.wet && !me.ride && deep(nx, nz)){ if(!deep(nx, me.z)) nz = me.z; else if(!deep(me.x, nz)) nx = me.x; else { nx = me.x; nz = me.z; } if(R.go) R.go = null; if(R.t - (R.deepT || -9) > 7){ R.deepT = R.t; say('💧 Too deep to walk here. Use the stones, or stay in the pale water'); } }   /* 🏞️ cs-m2a: the dark water is the edge */
    me.x = nx; me.z = nz;
    if(me.ride) me.y = W.h(me.x, me.z); else { C.stand(me, dt); if(me.landT != null) me.landT += dt; }
    const A = me.A, gy = me.y;
    if(me.ride){ jeepTick(dt, vx, vz); placeMeTail(mv, gy, dt); return; }
    A.root.position.set(me.x, gy, me.z); A.baseY = gy;
    if(me.speed > 0.05) A.root.rotation.y += ang(Math.atan2(vx, vz) - A.root.rotation.y) * Math.min(1, dt * 10); else if(R.lens) A.root.rotation.y = me.yaw + Math.PI;
    if(R.lift) A.root.rotation.y += ang(me.yaw + Math.PI - A.root.rotation.y) * Math.min(1, dt * 14);
    poseMe(gy, dt);
    A.root.visible = !R.lens;
    placeMeTail(mv, gy, dt);
    jeepNear();
  }
  /* 🏞️ cs-m2a River & Pond: deeper than the knees = no walking (a stone or the pier under the feet is fine). A missed jump = a splash and out at the last dry place */
  const deep = (x, z) => W.wet(x, z) > W.river.wade && foot(x, z, R.me.y) < W.river.level - W.river.wade;
  function splash(dt){ const me = R.me; if(!W.wet || me.ride) return; const lv = W.river.level, over = foot(me.x, me.z, me.y) > lv - 0.05; me.dry = over; if(me.stance0 !== (W.wet(me.x, me.z) > 0.2 && !over)){ me.stance0 = !me.stance0; if(me.stance0 && me.lie) stance('stand'); }
    if(!deep(me.x, me.z)){ if(!me.fly){ me.safe = me.safe || {}; me.safe.x = me.x; me.safe.z = me.z; } return; }
    if(me.y > lv - 0.45 || !me.safe) return; if(FX && FX.splash) FX.splash([me.x, lv, me.z], 0.9); me.fly = null; me.landT = 9; me.x = me.safe.x; me.z = me.safe.z; me.y = foot(me.x, me.z, lv + 1.5); say('💦 Splash! Out again on the bank. Aim for the middle of the stone'); R.out.forEach(cr => { if(cr.state === 'out' && Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z) < 12) go(cr, 'away', 1, true); }); }
  /* 🎬 the low moves (squat, crouch walk, tummy, crawl) are the Avatar room's own (RoomMoves, Motion chat); standing, walking and running stay the kit's */
  const LOWKEY = {crouch: 'duck', crawl: 'belly'}, MB = {A: null, floor: 0};
  function poseMe(gy, dt){ const me = R.me, A = me.A, a = me.body, rm = window.RoomMoves, ry = A.root.rotation.y, key = LOWKEY[me.move];
    if(rm){ const G = key && rm.GAIT && rm.GAIT[key], v = G ? G.mps(1.27) : 0.5; if(me.speed > 0.05 && key) a.walkT += dt * me.speed / v; else a.walkT = me.speed > 0.05 ? 1 : 0; a.stay = R.lens; if(MB.A !== A) for(const k in MB) delete MB[k]; MB.A = A;
      /* a lying body follows the hill */
      const L = me.lie ? 1 : 0, k = Math.min(1, dt * 5), fx = Math.sin(ry), fz = Math.cos(ry), dz = (foot(me.x + fx * 0.55, me.z + fz * 0.55, me.y) - foot(me.x - fx * 0.55, me.z - fz * 0.55, me.y)) / 1.1, dx = (foot(me.x + fz * 0.3, me.z - fx * 0.3, me.y) - foot(me.x - fz * 0.3, me.z + fx * 0.3, me.y)) / 0.6;
      me.tx = (me.tx || 0) + (-Math.atan(dz) * L - (me.tx || 0)) * k; me.tz = (me.tz || 0) + (Math.atan(dx) * L - (me.tz || 0)) * k; A.root.rotation.order = 'YXZ'; A.root.rotation.x = me.tx; A.root.rotation.z = me.tz; MB.floor = gy - Math.abs(Math.sin(me.tx)) * 0.6 - Math.abs(Math.sin(me.tz)) * 0.15;
      const f = me.fly; if(f && f.kind === 'climb'){ a.jump = null; a.stance = 'crouch'; a.low = f.k > 0.86 ? 'walk' : 'crawl'; a.walkT += dt * 1.6; a.stay = true; A.root.rotation.x = -f.tilt; A.root.rotation.z = 0; MB.floor = gy; }
      else { a.stance = me.lie ? 'lie' : me.crouch ? 'crouch' : 'stand'; a.low = 'walk'; const J = rm.JUMP; let t = null; if(f) t = f.kind === 'fall' ? J.wind + J.air * Math.min(0.8, 0.5 + f.t) : f.t < f.wind ? f.t / f.wind * J.wind : J.wind + J.air * Math.min(0.99, (f.t - f.wind) / (f.T - f.wind)); else if(me.landT < J.land && !me.crouch && !me.lie && me.speed < 0.1) t = J.t1 + me.landT; a.jump = t == null ? null : {t}; if(a.jump) MB.floor = gy - (f ? rm.heightOf(t) / 106 : 0); }
      try{ rm.tick(a, dt); if(rm.pose3(MB, a, CH, T, dt)) return; }catch(e){ if(!me.oops){ me.oops = 1; console.warn('RoomMoves', e); } } }
    const pose = me.crouch || me.lie ? 'crouch' : R.lens ? 'look' : me.speed > 3.5 ? 'run' : me.speed > 0.05 ? 'walk' : 'idle'; try{ CH.poseAvatar(A, pose, R.t, dt); }catch(e){} }
  /* 🧱 a lying body is 1.2 m long: its head end and its foot end stay out of trunks and stones too */
  const END = {x: 0, z: 0, y: 0, r: 0.2, h: 0.4, own: null};
  function roomFor(x, z){ const me = R.me, ry = me.A.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry); for(const d of [0.5, -0.5]){ const ex = x + fx * d, ez = z + fz * d; END.x = x; END.z = z; END.y = foot(ex, ez, me.y); END.own = me.own; SOLID.move(END, ex, ez); x += END.x - ex; z += END.z - ez; } return [x, z]; }
  function placeMeTail(mv, gy, dt){ const me = R.me; splash(dt);
    const nr = mv === 'still' ? 0 : E.noiseR(mv, R.lvl); R.noise = nr;
    R.ring.position.set(me.x, gy + 0.06, me.z); const cur = R.ring.scale.x || 0.01, want = Math.max(0.01, nr); R.ring.scale.setScalar(cur + (want - cur) * Math.min(1, dt * 6)); R.ring.visible = nr > 0.3 && !R.lens;
    if(FX){ R.ring.visible = false; FX.ring([me.x, gy, me.z], R.ring.scale.x, R.ring.scale.x > 0.3 && nr > 0.3 && !R.lens); }   /* 🎇 vfx-12: same size, laid on the ground */
  }
  /* 👁️ cs-r11: sitting in the jeep or the boat the lens is at the seated explorer's eyes too */
  const _se = new T.Vector3(), seatEye = () => { const S = R.me.ride.boat ? R.boat : R.jeep; S.g.updateMatrixWorld(true); S.g.localToWorld(_se.copy(S.seat)); _se.y += R.me.eye - SIT + (R.me.ride.boat ? 0.082 : 0); return _se; };
  const eyeY = () => R.me.ride ? seatEye().y - R.me.y : R.me.lie ? R.me.eye * 0.37 : R.me.crouch ? R.me.eye * 0.67 : R.me.eye;
  function camRoam(dt){
    const me = R.me, gy = R.camY = me.ride || R.camY == null || dt >= 1 ? me.y : R.camY + (me.y - R.camY) * Math.min(1, dt * 7), d = me.ride ? (me.ride.boat ? 5.6 : 7.5) : me.lie ? 2.9 : me.crouch ? 3.4 : 4.4, cp = Math.cos(me.pitch * 0.6 - 0.32), sp = Math.sin(me.pitch * 0.6 - 0.32);
    let tx = me.x + Math.sin(me.yaw) * d * cp, tz = me.z + Math.cos(me.yaw) * d * cp; let ty = gy + 1.3 - sp * d + (me.lie ? -0.45 : me.crouch ? -0.3 : 0);
    ty = Math.max(ty, W.h(tx, tz) + 0.5); if(W.river) ty = Math.max(ty, W.river.level + 0.35);
    if(SOLID && W.solids){ const hy = gy + (me.ride ? (me.ride.boat ? 1.1 : 2) : me.lie ? 0.6 : me.crouch ? 0.9 : 1.3), q = ThreeSolid.camEase(R, SOLID.cam(me.x, hy, me.z, tx, ty, tz, 0.25), dt); tx = me.x + (tx - me.x) * q; ty = hy + (ty - hy) * q + (1 - q) * 0.45; tz = me.z + (tz - me.z) * q; }   /* 🎥 3d-solid1: never inside a trunk */
    const k = Math.min(1, dt * 8); cam.position.x += (tx - cam.position.x) * k; cam.position.y += (ty - cam.position.y) * k; cam.position.z += (tz - cam.position.z) * k;
    /* the camera sits BEHIND (+ yaw back) → look at the explorer's shoulder, a little ahead */
    const lx = me.x - Math.sin(me.yaw) * 2.2, lz = me.z - Math.cos(me.yaw) * 2.2;
    cam.lookAt(lx, gy + 1.15 + me.pitch * 2.2, lz); cam.near = 0.08; cam.fov = 55; cam.updateProjectionMatrix();
  }
  function camLens(){
    const me = R.me, Q = R.pole; lensNear(R.dt || 0); if(Q) cam.position.set(Q.x, W.river.level - Q.d, Q.z); else if(me.ride) cam.position.copy(seatEye()); else { const b = me.speed > 0.05 && !me.ride ? Math.sin((me.bob = (me.bob || 0) + (R.dt || 0) * (3.4 + me.speed * 2.4))) * 0.008 * Math.min(1.4, me.speed) : 0; cam.position.set(me.x, me.y + eyeY() + b, me.z); }
    cam.rotation.order = 'YXZ'; cam.rotation.set(me.pitch, me.yaw, 0); cam.fov = CAM.lens(R.zoom).fov / R.macro; cam.updateProjectionMatrix();
  }


  /* ================= 🚙 the safari jeep (pitch §0b: loud + fast · 🔑 engine off = quiet, photos from the seat) ================= */
  function jeepUp(){
    const J = W.jeep; let front = -1, seat = new T.Vector3(-0.42, 1.0, 0.25), wheels = [];
    const PR = window.ThreeProps && ThreeProps.make ? ThreeProps.make(K) : null;
    if(PR && PR.LIB && PR.LIB.has('cs-jeep1')){   /* 🧊 3d-cs2 pool jeep (front +z, 'seat' child = driver hip) replaces the World's box jeep */
      const m = PR.make('cs-jeep1', {}); while(J.children.length){ const c0 = J.children[0]; J.remove(c0); c0.traverse(x => { if(x.geometry) x.geometry.dispose(); }); } J.add(m); front = 1;
      const st = m.getObjectByName('seat'); if(st){ m.updateMatrixWorld(true); seat = J.worldToLocal(st.getWorldPosition(new T.Vector3())); }
      m.traverse(x => { if(/wheel/i.test(x.name || '')) wheels.push(x); }); }
    return {g: J, front, seat, wheels, near: false, spin: 0};
  }
  const onTrail = (x, z) => Math.abs(x - W.trailX(z)) < 3.2;
  /* ================= 🛶 the paddle boat + 🤿 the camera on a pole (cs-m2b) ================= */
  function boatUp(){ const g = W.river && W.river.boat; if(!g || !window.CreatursueBoat) return null; const at = (n, d) => { const p = g.getObjectByName(n); return p ? g.worldToLocal(p.getWorldPosition(new T.Vector3())) : new T.Vector3(...d); }; g.updateMatrixWorld(true);
    const b = {g, seat: at('seat', [0, 0.225, -0.95]), eye: at('eye', [0, 1, -0.9]), near: false, paddle: g.getObjectByName('paddle')}; b.home = b.paddle && {p: b.paddle.position.clone(), q: b.paddle.quaternion.clone()}; g.rotation.order = 'YXZ'; b.B = CreatursueBoat.make({W, S: SOLID && W.solids ? SOLID : null, g}); b.mp = window.MotionPaddle && MotionPaddle.make ? MotionPaddle.make(T, CH) : null; return b; }
  const STOPS = {lotus: '🪷 The lotus grows thick here. Stay on the open water', stones: '🪨 The stepping stones close the river here', edge: '🪵 The log boom closes the river here', fall: '💦 The waterfall pushes the boat back', shallow: '🛶 Too shallow for the boat. Paddle back a little'};
  function paddleHome(){ const b = R && R.boat; if(!b) return; if(b.mp) try{ b.mp.release(R.me.A); }catch(e){} if(b.paddle){ b.paddle.position.copy(b.home.p); b.paddle.quaternion.copy(b.home.q); b.paddle.visible = true; } }   /* the hands open, the paddle lies in the boat again */
  function boatGo(){ const me = R.me, b = R.boat;
    if(me.ride){ const p = b.B.shore(foot); if(!p){ say('🛶 Nowhere to step out here. Paddle to a bank, the sandbank or the pier'); return; }
      me.ride = null; me.x = p.x; me.z = p.z; me.y = p.y; me.fly = null; me.landT = 9; me.A.root.rotation.x = me.A.root.rotation.z = 0; hud.classList.remove('ride'); paddleHome(); if(p.y < W.river.level && FX && FX.splash) FX.splash([p.x, W.river.level, p.z], 0.6); rideBtn(null); b.near = false; say('🐾 Out of the boat. It waits for you here'); return; }
    stance('stand'); me.fly = null; R.go = null; me.ride = {boat: true}; hud.classList.add('ride'); me.x = b.g.position.x; me.z = b.g.position.z; me.y = W.river.level; me.yaw = b.g.rotation.y + Math.PI; b.B.v = 0; if(FX && FX.splash) FX.splash([me.x, me.y, me.z], 0.8); rideBtn('🛶', 'Get out');
    say('🛶 A few strokes, then let it glide: gliding is nearly silent'); }
  function boatTick(dt, ix, iz){ const me = R.me, b = R.boat, B = b.B, s = Math.sin(me.yaw), c = Math.cos(me.yaw), l = Math.hypot(ix, iz), m = l > 0.05 ? Math.min(1, l) * (IN.stick ? Math.max(0.35, IN.sm) : 1) * (R.lens ? 0.4 : 1) : 0;
    const r = B.step(dt, {x: ix * c + iz * s, z: -ix * s + iz * c, m}), g = b.g; if(R.pole) B.v = 0; me.speed = Math.abs(r.v); me.x = g.position.x; me.z = g.position.z; me.y = W.river.level;
    if(r.stop && m && STOPS[r.stop] && R.t - (R.stopT || -9) > 6){ R.stopT = R.t; say(STOPS[r.stop]); }
    g.updateMatrixWorld(true); const A = me.A, st = g.localToWorld(_v.copy(b.seat)); A.root.rotation.set(0, g.rotation.y, 0); A.root.position.set(st.x, st.y - SIT, st.z); A.baseY = st.y - SIT;
    upright(A); try{ CH.poseAvatar(A, 'sit', R.t, dt); }catch(e){}
    const cam3 = HANDS && (R.lift || HANDS.u > 0 || HANDS.busy); if(cam3 && !b.laid){ b.laid = true; paddleHome(); } else if(!cam3) b.laid = false;   /* the paddle lies in the boat while the hands hold the camera */
    if(b.mp && b.paddle && !cam3) try{ const f = b.mp.frame(A, b.paddle, {boat: g, ph: B.ph, k: r.k, turn: -r.turn, side: r.side, dt}); r.dip = f.wet && !b.wet; r.tip = f.tip; b.wet = f.wet; if(r.dip) HEAR.did('splash', 'water', {size: 0.2, often: true}); }catch(e){ if(!b.oops){ b.oops = 1; console.warn('MotionPaddle', e); } }
    A.root.visible = !R.lens; if(b.paddle) b.paddle.visible = !R.lens;
    if(FX && FX.boat) FX.boat(g, r, dt, W.river.level); }
  /* 🤿 the camera goes down on the long bamboo pole: stick up / down = raise and lower it, drag = look round. Nobody swims here */
  function poleNear(){ const me = R.me, U = W.under3; if(!U || R.lens) return; const p = me.fly || (!me.ride && !me.dry && W.wet(me.x, me.z) > 0) ? null : U.spot({x: me.x, z: me.z, yaw: me.yaw}, foot, SOLID && W.solids ? SOLID : null, R.boat && R.boat.g); R.dip = !me.ride || me.ride.boat ? p : null; const v = !!R.dip, e = q('.csp-pole'); if(e.__v !== v){ e.__v = v; e.classList.toggle('on', v); if(v && !R.poleSaid){ R.poleSaid = 1; say('🤿 Deep water! Dip the camera on its long pole and look below'); } } }
  function pole(){ if(!R || R.done || R.pole || R.lens || R.lift) return; poleNear(); if(!R.dip) return; const p = R.dip, me = R.me; if(me.crouch || me.lie) stance('stand'); if(R.boat && me.ride) R.boat.B.v = R.boat.B.w = 0;
    lens(true); if(!R.lens) return; zoomTo(1); R.pole = {x: p.x, z: p.z, x0: p.x, z0: p.z, d: -0.5, want: Math.min(0.75, p.deep - 0.35), deep: p.deep, wet: false}; me.pitch = -0.05; VF.say('Going down…', '', 'Stick up or down moves the camera, drag to look round'); }
  function poleTick(dt, ix, iz){ const Q = R.pole; Q.want = Math.max(0.22, Math.min(Math.min(1.7, Q.deep - 0.35), Q.want + iz * dt * 0.7)); Q.d += (Q.want - Q.d) * Math.min(1, dt * (Q.wet ? 5 : 2.4));
    if(ix){ const c = Math.cos(R.me.yaw), s = Math.sin(R.me.yaw), nx = Q.x + ix * c * dt * 0.5, nz = Q.z - ix * s * dt * 0.5; if(Math.hypot(nx - Q.x0, nz - Q.z0) < 0.9 && W.wet(nx, nz) > Q.d + 0.25 && !(SOLID && W.solids && SOLID.depth(nx, nz, 0.16, {y: W.river.level - Q.d - 0.2, h: 0.4, own: R.boat && R.boat.g}) > 0.01)){ Q.x = nx; Q.z = nz; Q.deep = W.wet(nx, nz); } }
    if(!Q.wet && Q.d > 0){ Q.wet = true; if(FX && FX.splash) FX.splash([Q.x, W.river.level, Q.z], 0.5); } }
  const SIT = 0.45, upright = A => { if(A.once && A.once.p === 'room.move') A.once = null; };   /* 🐞 cs-r11: a crouch or crawl that was still ending kept the driver standing in the seat */
  /* the one ride button: the jeep and the boat share it */
  function rideBtn(em, w){ const b = q('.csp-jeep'); b.classList.toggle('on', !!em); if(em){ b.firstElementChild.textContent = em; b.lastElementChild.textContent = w; } }
  function rides(){ const me = R.me; if(R.boat && !(me.ride && !me.ride.boat)){ const b = R.boat, n = !me.ride && !R.lens && !me.fly && b.B.near(me) < 1.5; if(!me.ride){ b.B.step(1 / 60, null); if(n !== b.near){ b.near = n; if(n || !(R.jeep && R.jeep.near)) rideBtn(n ? '🛶' : null, 'Get in'); } } } R.dipT = (R.dipT || 0) - 1 / 60; if(R.dipT < 0){ R.dipT = 0.25; poleNear(); } }
  function jeepNear(){ if(R.boat && R.boat.near) return; const J = R.jeep; if(!J) return; const d = Math.hypot(J.g.position.x - R.me.x, J.g.position.z - R.me.z), near = d < 4.2 && !R.lens;
    if(near !== J.near){ J.near = near; rideBtn(near ? '🚙' : null, 'Get in'); } }
  function jeepGo(){ if(!R || R.done || R.lens || R.lift) return; if(R.me.ride ? R.me.ride.boat : R.boat && R.boat.near) return boatGo(); if(!R.jeep) return; const me = R.me, J = R.jeep;
    if(me.ride){ HEAR.did('land', 'soft', {size: 0.3});   /* get out on the driver's side */
      const a = J.g.rotation.y, sx = Math.cos(a), sz = -Math.sin(a); me.x = J.g.position.x - sx * 1.6; me.z = J.g.position.z - sz * 1.6; me.ride = null; if(SOLID && W.solids){ const p = SOLID.free(me.x, me.z, 0.32, {y: W.h(me.x, me.z), max: 5}); if(p){ me.x = p.x; me.z = p.z; } } hud.classList.remove('ride');
      q('.csp-key').classList.remove('on'); q('.csp-jeep span').textContent = 'Get in'; J.near = true; say('🐾 Out on foot — slow and quiet now'); return; }
    if(!J.near) return; stance('stand'); HEAR.did('land', 'soft', {size: 0.3}); me.ride = {engine: true}; hud.classList.add('ride');
    me.x = J.g.position.x; me.z = J.g.position.z; me.yaw = J.g.rotation.y + (J.front < 0 ? 0 : Math.PI);
    q('.csp-jeep span').textContent = 'Get out'; q('.csp-key').classList.add('on'); q('.csp-key').classList.remove('off'); q('.csp-key span').textContent = 'Engine off';
    say('🚙 Vroom! Fast — but every animal hears you. 🔑 Engine off to sneak a photo');
  }
  function engine(){ if(!R || !R.me.ride || R.me.ride.boat || R.lens || R.lift) return; const r = R.me.ride; r.engine = !r.engine; const kb = q('.csp-key');
    kb.classList.toggle('off', !r.engine); q('.csp-key span').textContent = r.engine ? 'Engine off' : 'Engine on'; HEAR.did('open', 'metal', {size: 0.4, or: 'key'}); if(FX) FX.engine(R.jeep.g, r.engine, R.jeep.front);
    say(r.engine ? '🚙 Engine on — loud!' : '🔑 Engine off — quiet. Lift the 📷 camera from the seat'); }
  function jeepTick(dt, vx, vz){ const me = R.me, J = R.jeep, A = me.A, sp = Math.hypot(vx, vz), g = J.g;
    g.position.set(me.x, W.h(me.x, me.z), me.z);
    if(sp > 0.3){ const want = Math.atan2(vx, vz) + (J.front < 0 ? Math.PI : 0); g.rotation.y += ang(want - g.rotation.y) * Math.min(1, dt * 3); }
    if(FX) FX.jeep(g, sp, dt, J.front);
    J.spin += sp * dt / 0.42; J.wheels.forEach(w => { w.rotation.x = J.spin; });
    g.updateMatrixWorld(true); const st = g.localToWorld(J.seat.clone());
    A.root.position.set(st.x, st.y, st.z); A.root.rotation.y = g.rotation.y + (J.front < 0 ? Math.PI : 0); A.baseY = st.y - 0.075; upright(A);
    try{ CH.poseAvatar(A, 'sit', R.t, dt); }catch(e){} A.root.updateMatrixWorld(true); A.root.position.y += st.y + 0.02 - A.J.hip.getWorldPosition(_v).y; A.root.updateMatrixWorld(true);   /* 🐞 cs-r11: the hips sit ON the driver's seat (the explorer was sunk into it to the chest) */
    A.root.visible = !R.lens;
    if(R.lens) A.root.visible = false;
  }

  /* ================= 🐣 clues: 🧭 Guided = the needle points all the time + calls you can hear · 🐾 Tracker = a rustle now and then, the needle points for 3 seconds · 🌿 Wild = nothing ================= */
  const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  function clueTick(dt){
    const hints = R.L.hints; if(!hints || R.lens) return; R.clueT -= dt; if(R.clueT > 0) return; R.clueT = hints === 2 ? 9 + R.rnd() * 6 : 20 + R.rnd() * 10;
    const me = R.me, cands = R.out.filter(cr => cr.state === 'out' && Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z) < 45); if(!cands.length) return;
    const cr = cands[Math.floor(R.rnd() * cands.length)], dx = cr.h.position.x - me.x, dz = cr.h.position.z - me.z, dir = DIRS[((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8];
    if(!/trunk|perch|snag|stem|still|roost|pad|afloat|lurk|shoal|raft|egg|reach|channel|risen/.test(cr.spot && cr.spot.kind)) puff(cr); R.ping = {cr, t: 3};
    const how = hints === 2 ? 'call' : 'rustle';
    if(how === 'call') HEAR.calls(cr); else HEAR.moves(cr); if(how === 'call') say('🔊 You hear ' + (CALLS[cr.id] || 'something') + ' — from the ' + dir);
    else say('🍃 Something rustles to the ' + dir + '…');
    if(R.c.on && R.c.on.clue) R.c.on.clue({id: cr.id, how, dir});
  }
  const PUFF_M = new T.MeshBasicMaterial({color: 0x7FB34E, side: T.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false});
  function puff(cr){ if(FX) return FX.rustle([cr.h.position.x, cr.h.position.y, cr.h.position.z]); const g = new T.Group(); g.userData.csSkip = true; const p0 = cr.h.position;
    for(let k = 0; k < 9; k++){ const m = new T.Mesh(new T.PlaneGeometry(0.16, 0.09), PUFF_M); m.userData.csSkip = true; m.userData.v = [(R.rnd() - 0.5) * 1.4, 0.8 + R.rnd() * 1.2, (R.rnd() - 0.5) * 1.4]; m.rotation.set(R.rnd() * 3, R.rnd() * 3, 0); g.add(m); }
    g.position.set(p0.x, p0.y + 0.4, p0.z); scene.add(g); R.puffs.push({g, t: 0}); }
  function puffTick(dt){ for(let i = R.puffs.length - 1; i >= 0; i--){ const P2 = R.puffs[i]; P2.t += dt;
      P2.g.children.forEach(m => { const v = m.userData.v; m.position.x += v[0] * dt; m.position.y += (v[1] - P2.t * 2.2) * dt; m.position.z += v[2] * dt; m.rotation.x += dt * 4; });
      if(P2.t > 1.4){ scene.remove(P2.g); P2.g.traverse(x => { if(x.geometry) x.geometry.dispose(); }); R.puffs.splice(i, 1); } } }
  /* 📸 a small JPEG of a counted shot (for the book's "My photo" slot) — read right after a render, same task */
  function shot(){ try{ K.render(cam); const w = 200, h = Math.round(w * cv.height / Math.max(1, cv.width)), c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
      const sw = Math.min(cv.width, cv.height * 4 / 3), sh = sw * 3 / 4; c2.height = 150; c2.getContext('2d').drawImage(cv, (cv.width - sw) / 2, (cv.height - sh) / 2, sw, sh, 0, 0, 200, 150); void h; return c2.toDataURL('image/jpeg', 0.72); }catch(e){ return null; } }

  /* ================= 🐾 creatures: idle · trait shows · their own walks · leave when it is loud or after a photo · land somewhere else (paths = CreatursueMoves) ================= */
  /* how 'roam' = its own little trip · 'away' = from the player → false when there is no safe way */
  function go(cr, how, pace, scared){ const U = cr.g.userData, sp = U.speed || {}, G = M.GO[cr.id]; if(!cr.spot || !G) return false; body(cr, false);
    const slow = how === 'roam' && G.way === 'walk' ? Object.keys(sp).filter(a => /stalk|_walk$/.test(a)) : [], gait = slow.length && R.rnd() < 0.5 ? slow[Math.floor(R.rnd() * slow.length)] : null;   /* 🐅 now and then it stalks or takes its night walk instead of a plain walk */
    const act = sp.run ? 'run' : G.run || G.act, bolt = scared && G.bolt ? {act, v: G.bolt, base: Math.max(sp[act] || G.runBase || G.base, G.bolt / 3.4)} : null;   /* a clip never plays faster than 3.4 × */
    const tr = M.plan(cr.id, cr.spot, {how, bolt, gait: gait && {act: gait, v: sp[gait]}, from: how === 'away' ? R.me : null, boat: R.boat ? {x: R.boat.g.position.x, z: R.boat.g.position.z} : null, pace: R.L.pace * (pace || 1), taken: others(cr), base: sp[G.act], runBase: G.run && sp[G.run], hop: sp.hop, climb: sp.climb});
    if(!tr){ body(cr, grounded(cr.spot)); return false; }
    cr.trip = tr; cr.tt = 0; cr.state = 'go'; cr.away = how === 'away'; cr.act = 'idle'; cr.hold = 0; (cr.q0 || (cr.q0 = new T.Quaternion())).copy(cr.h.quaternion); if(tr.kind === 'walk' || (G.post && !cr.away && cr.spot.kind === 'risen')) body(cr, true); if(G.calls && how === 'roam' && cr.spot.kind === 'channel') say(cr.met ? '🐉 He comes up again…' : '🐉 The Phaya Naga rises! Keep your distance and hold still'), cr.met = true; if(FX) FX.go(cr); return true; }
  /* 🐘 a walking elephant waits when the explorer, the jeep or another elephant stands in its way */
  function blocked(cr){ if(!cr.sol) return false; const me = R.me, nose = cr.trip && cr.trip.lay && M.along(cr.trip.lay, OUTS(cr) + M.GO[cr.id].long), p = nose || cr.h.position; _f.set(nose ? nose.fx : 0, 0, nose ? nose.fz : 1); if(!nose) _f.applyQuaternion(cr.h.quaternion); const hit = (x, z, r) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < r && dx * _f.x + dz * _f.z > d * 0.2; };
    return hit(me.x, me.z, me.ride ? 4.6 : nose ? 1.2 : 2.9) || hit(R.jeep.g.position.x, R.jeep.g.position.z, 4.4) || R.out.some(o2 => o2 !== cr && o2.sol && hit(o2.h.position.x, o2.h.position.z, 3.6)); }
  function goTick(cr, dt){ const tr = cr.trip, U = cr.g.userData;
    if(tr.kind === 'walk' && blocked(cr)){ cr.hold += dt; cr.actT += dt; U.act('idle', cr.actT, dt); if(cr.hold > 4){ land(cr, hereOf(cr)); } return; }
    cr.hold = 0; cr.tt += dt; M.at(tr, cr.tt, OUT); const k = Math.min(1, cr.tt / 0.4); cr.h.position.copy(OUT.p); cr.h.quaternion.copy(OUT.q); if(k < 1) cr.h.quaternion.slerpQuaternions(cr.q0, OUT.q, k);   /* it always starts from the way it really sits */
    if(cr.act !== OUT.act){ cr.act = OUT.act; cr.actT = 0; } cr.actT += dt * OUT.k; U.act(cr.act === 'idle' && (tr.i || 0) < 2 ? rest(cr) : cr.act, cr.actT, dt); bodyAt(cr); if(FX) FX.move(cr, cr.act);
    if(tr.fade) fade(cr, Math.min(1, Math.max(0, (tr.T - cr.tt) / tr.fade)));
    if(!OUT.done) return; if(!tr.end){ cr.state = 'gone'; cr.h.visible = false; fade(cr, 1); cr.t = 0; cr.back = tr.fade ? 20 + R.rnd() * 20 : 6 + R.rnd() * 6; cr.spot = null; cr.trip = null; body(cr, false); return; } land(cr, tr.end); }
  /* 🌫️ a running big one melts into the forest: its own copy of each material, only while it fades (1 = solid) */
  function fade(cr, a){ if(a >= 1 ? cr.fa == null : cr.fa === a) return; cr.fa = a >= 1 ? null : a; cr.g.traverse(m => { if(!m.isMesh || !m.material || Array.isArray(m.material)) return; const u = m.userData; if(a >= 1){ if(u.solidM){ u.fadeM.dispose(); m.material = u.solidM; u.solidM = u.fadeM = null; m.castShadow = !!u.cs0; } return; }
      if(!u.solidM){ const s = u.solidM = m.material, c = u.fadeM = s.clone(); c.onBeforeCompile = s.onBeforeCompile; c.customProgramCacheKey = s.customProgramCacheKey; c.transparent = true; c.depthWrite = true; m.material = c; m.castShadow = false; } u.fadeM.opacity = a * a * (3 - 2 * a) * (u.solidM.opacity == null ? 1 : u.solidM.opacity); }); }
  function land(cr, s){ if(FX && cr.trip) FX.land(cr); cr.spot = s; cr.trip = null; cr.state = 'out'; cr.act = 'idle'; cr.actT = 0; cr.shot = false; cr.away = false; cr.next = 1.5 + R.rnd() * 5; cr.roam = roamIn(); cr.calm = R.L.scare === 'step' ? 6 : 2; body(cr, grounded(s)); }
  /* 📱 an animal past 75 m is lost in the mist: not drawn · its shadow counts only within 20 m */
  /* cs-m3b: … and a small one long before (a 7 cm fish 18 m away is not even three dots), counted through the lens */
  function thin(cr, d){ if(cr.far == null){ const b = new T.Box3().setFromObject(cr.g), s = b.getSize(_v).length(); cr.far = b.isEmpty() || !(s > 0) ? 75 : Math.max(16, Math.min(75, s * 130)); } const f = cr.far * (R.lens ? R.zoom * (R.macroTo > 1 ? 1.5 : 1) : 1), v = d < Math.min(75, f) + (cr.g.visible ? 3 : 0); if(v !== cr.g.visible) cr.g.visible = v; const s = d < (cr.shade ? 21 : 19); if(s !== cr.shade){ cr.shade = s; cr.g.traverse(x => { if(x.isMesh){ if(x.userData.cs0 === undefined) x.userData.cs0 = x.castShadow; x.castShadow = s && x.userData.cs0; } }); } }
  const duck = cr => { if(M.GO[cr.id].long) body(cr, false);   /* coiled up: no row of posts where its body lay */ cr.state = 'duck'; const D = M.GO[cr.id].duck; cr.act = D && cr.spot && D[cr.spot.kind] || 'hide'; cr.actT = 0; };
  const lasts = (cr, t) => M.GO[cr.id].shows && cr.g.userData.len ? Math.max(0.5, cr.g.userData.len(cr.act) - 0.05) || t : t;   /* a river animal plays its whole clip */
  /* 🤫 cs-m5a: the big river ones keep their distance, however quiet you are (nobody swims or paddles through them) */
  function apart(cr){ const G = M.GO[cr.id]; if(!G.keep || cr.state !== 'out' || !cr.spot || (G.deaf || []).includes(cr.spot.kind) || R.done) return; const c = R.pole ? cam.position : R.me, p = cr.h.position; if(Math.hypot(p.x - c.x, p.z - c.z) > G.keep + (R.me.ride && !R.pole ? 1.6 : 0) || (cr.apT || 0) > R.t) return; cr.apT = R.t + 3; if(go(cr, 'away', 1, true)) say(E.ALL[cr.id].em + ' Too close! It ' + GOES[cr.id]); }
  function creatures(dt){
    const me = R.me; R.planT -= dt;
    R.out.forEach(cr => { const U = cr.g.userData;
      cr.t += dt; if(cr.calm > 0) cr.calm -= dt;
      if(cr.state === 'gone'){ if(cr.t > cr.back){ const s = pickSpot(cr, false); if(s) place(cr, s); else cr.t = cr.back - 2; } return; }
      const d = cam.position.distanceTo(cr.h.position); if(U.lod) U.lod(R.lens ? d / R.zoom : d); thin(cr, d);
      if(cr.state === 'go') return goTick(cr, dt);
      if(cr.state === 'show'){ cr.actT += dt; U.act(cr.act === 'idle' ? rest(cr) : cr.act, cr.actT, dt); if(cr.actT > lasts(cr, 2.6) && !go(cr, 'away', 0.8)) duck(cr); return; }
      if(cr.state === 'duck'){ cr.actT += dt; U.act(cr.act, cr.act === 'hide' ? Math.min(cr.actT, 1.2) : cr.actT, dt); if(cr.actT > 3){ if(M.GO[cr.id].long) body(cr, true); cr.state = 'out'; cr.act = 'idle'; cr.actT = 0; cr.shot = false; cr.calm = 4; } return; }
      /* out: idle, and now and then a trait act on its own (a snap during it = 🎬 action shot) */
      if(cr.act !== 'idle'){ cr.actT += dt; U.act(cr.act, cr.actT, dt); if(cr.actT > lasts(cr, 2.2)){ cr.act = 'idle'; cr.actT = 0; cr.next = 5 + R.rnd() * 9; } return; }
      cr.actT += dt; U.act(rest(cr), cr.actT, dt); cr.next -= dt; cr.roam -= dt; const G = M.GO[cr.id];
      if(G.calls && cr.spot.kind === 'channel'){ if(FX) FX.fireballs(cr); if(!cr.met && !R.lit && R.t > 9){ R.lit = 1; say('🌀 Look over the river: lights are rising from the water…'); } if(d > G.calls) cr.roam = Math.max(cr.roam, 1.5); }   /* 🐉 he waits under his lights until you are near enough to see him come up */
      if(cr.next < 0){ const L = showsOf(cr); if(L.length){ cr.act = L[Math.floor(R.rnd() * L.length)]; cr.actT = 0; if(cr.act === 'flare') R.out.forEach(o2 => { if(o2 !== cr && o2.id === cr.id && o2.state === 'out' && o2.act === 'idle' && o2.h.position.distanceTo(cr.h.position) < 2.5){ o2.act = 'flare'; o2.actT = 0; } });   /* 🐠 two fighting fish show off to each other */ } else cr.next = 9; }
      else if(cr.roam < 0 && R.planT < 0 && !R.done){ R.planT = 0.3; if(d > 60 || !go(cr, 'roam')) cr.roam = 3 + R.rnd() * 5; }
    });
    R.out.forEach(snake);
    clueTick(dt); puffTick(dt);
    R.noiseT -= dt; if(R.noiseT > 0) return; R.noiseT = 0.25; keepTrees(); R.out.forEach(apart);
    const mv = me.move === 'still' ? null : me.move;
    if(!mv || R.done) return;
    R.out.forEach(cr => { const strolls = cr.state === 'go' && !cr.away && cr.trip.kind === 'walk'; if((cr.state !== 'out' && !strolls) || cr.calm > 0 || (cr.spot && (M.GO[cr.id].deaf || []).includes(cr.spot.kind))) return; const d = Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z), h = E.hears(cr.tier, d, mv, R.lvl);
      if(!h) return; if(R.c.on && R.c.on.noise) R.c.on.noise({id: cr.id, how: h, move: mv}); const nm = E.ALL[cr.id].em + ' ';
      if(strolls){ land(cr, hereOf(cr)); }
      const bolts = M.GO[cr.id].bolt; if(!go(cr, 'away', h === 'step' && !bolts ? 0.7 : 1, true)){ duck(cr); say(nm + 'heard you and keeps very still 🤫'); }
      else if(HEAR.moves(cr), cr.trip.fade) say(nm + 'heard you, ran off and is gone in the forest! It comes back later. Crouch or crawl, that is quieter 🤫');
      else say(h === 'step' ? nm + 'heard you and ' + GOES[cr.id] + '. Follow softly 🐾' : nm + 'heard you and ' + GOES[cr.id] + '! Crouch or crawl, that is quieter 🤫'); });
  }

  /* ================= 📷 lens: measure · snap ================= */
  /* 🐞 cs-r3: the ID pass has 8 colours (Camera IDC) — with 11 kinds out (up to ~22 animals) only the 8 closest to the middle of the lens go in, else two share a colour and a photo names the wrong animal */
  function seenList(){ cam.getWorldDirection(_f); const half = (cam.fov * Math.PI / 180) * 0.75;
    return R.out.filter(cr => cr.h.visible && cr.g.visible && cr.state !== 'gone').map(cr => { cr.g.getWorldPosition(_v).sub(cam.position); const d = _v.length(); return {cr, d, a: d < 2.5 ? 0 : Math.acos(Math.max(-1, Math.min(1, _v.dot(_f) / (d || 1))))}; })
      .filter(x => x.a < half + 0.35).sort((p, q) => p.a - q.a).slice(0, 8).map(x => ({id: x.cr.n, root: x.cr.g, cr: x.cr})); }
  function measure(){ const L2 = CAM.lens(R.zoom), list = seenList(); if(!list.length) return null;
    const ms = CAM.measure(cam, list, {range: L2.range}); const m = ms && ms[0]; if(!m) return null; const it = list.find(x => x.id === m.id) || list[m.i | 0]; m.cr = it ? it.cr : null;
    if(m.cr){ const sz = CreatursueCast.SIZE[m.cr.id]; m.minPct = sz === 'micro' ? 0.12 : sz === 'tiny' ? 0.3 : sz === 'small' ? 0.7 : 1; m.over = (E.ALL[m.cr.id] || {}).over; }   /* 🐞 cs-r3: true-size bugs (6 cm beetle, 7 mm firefly) pass at a smaller share of the frame — close + 4× still needed */
    return m; }
  /* 🔬 cs-m3a: the ring at 4× or more and a very small one (dragonfly, water strider) close in front: the close-up lens slides in by itself */
  const MACRO = {skimmer: 1.8, waterstrider: 3.6, bettafish: 1.8, waterbug: 1.8, fishingspider: 1.8, damselfly: 2.4, applesnail: 1.5, toad: 1.5};
  function closeUp(dt){ if(R.mt - dt <= 0){ let to = 1; if(R.zoom > 3.4){ cam.getWorldDirection(_f); for(const cr of R.out){ const k = MACRO[cr.id]; if(!k || !cr.h.visible || cr.state === 'gone') continue; _v.copy(cr.h.position).sub(cam.position); const d = _v.length(); if(d < (R.macroTo > 1 ? 3.4 : 3) && Math.acos(Math.min(1, _v.dot(_f) / d)) < (R.macroTo > 1 ? 0.14 : 0.1)) to = Math.max(to, k); } } if(R.zoom > 4) to = Math.max(1, to * 4 / R.zoom);   /* the long lens is already close */ if(to !== R.macroTo){ R.macroTo = to; VF.macro(to > 1); } }
    R.macro += (R.macroTo - R.macro) * Math.min(1, dt * 6); }
  function lensTick(dt){
    if(R.zGo){ const k = Math.log(R.zGo / R.zoom), go2 = R.zGo; if(Math.abs(k) < 0.012) zoomTo(go2); else { zoomTo(R.zoom * Math.exp(k * Math.min(1, dt * 9))); R.zGo = go2; } }   /* a tapped mark: the lens glides there */
    closeUp(dt); R.mt -= dt; if(R.mt > 0) return; R.mt = 0.12;
    const m = measure(); R.last = m;
    if(!m || !(m.shown > 0)){ VF.focus(0); if(FX) FX.focus(false); return; }
    const v = CAM.verdict(m, R.lvl); VF.focus(v.ok ? 1 : Math.min(0.85, m.shown)); if(FX) FX.focus(v.ok);
  }
  function snap(){
    if(!R || R.done || !R.lens) return;
    camLens(); const m = measure(), v = m ? CAM.verdict(m, R.lvl) : {ok: false, why: 'none'};
    if(FX) FX.snap(v.ok && !!m.cr); else VF.snapFx(); HEAR.did('photo', {v: 0.8, or: 'key'});
    if(!v.ok || !m.cr){ const w = SAYS[v.why] || SAYS.none; VF.say(w[0], 'no', w[1]); if(R.c.on && R.c.on.miss) R.c.on.miss({why: v.why}); return; }
    const cr = m.cr, sp = E.ALL[cr.id];
    if(cr.shot){ VF.say('You have this one!', 'ok', 'Let it move on, then try again'); return; }
    const moving = cr.state === 'go', action = moving || cr.act !== 'idle', stars = v.stars || E.photoStars(m, action), st = action ? 3 : stars;
    const res = E.photo(R.c.book, cr.id, {stars: st, action}); if(sp.forms) E.sighted(R.c.book, cr.id, CAST.formOf(cr.id));
    R.photos++; R.stars += st; if(action) R.actions++; R.seen[cr.id] = (R.seen[cr.id] || 0) + 1; cr.shot = true;
    /* it shows its next trait, then goes on its way; one that is already on the move just keeps going */
    const AL = showsOf(cr), tr = AL.length ? AL[(res.gauge - 1 + AL.length) % AL.length] : 'idle'; if(!moving){ cr.state = 'show'; cr.act = tr; cr.actT = 0; } else cr.away = true;
    page(cr.id);
    VF.say('Got it! ' + '⭐'.repeat(st) + (action ? ' 🎬' : ''), 'ok', res.full ? 'Tokay: the ' + sp.name + ' page is full — 🎯 fact challenge ready!' : 'Tokay: the page is redrawing… ' + res.gauge + '/' + res.spots);
    const LAND = [];   /* 🎇 vfx-12: what waits until the page lands on the counter */
    const pic = shot(); if(R.c.on && R.c.on.photo) R.c.on.photo({later: FX ? (f, words) => LAND.push([f, words]) : null, id: cr.id, stars: st, action, moving, gauge: res.gauge, spots: res.spots, full: res.full, tick: res.tick, trait: tr, trip: E.tripStars(R.photos), up: E.GOALS.includes(R.photos), pic});
    if(FX){ const c = new T.Box3().setFromObject(cr.g), s = c.getSize(new T.Vector3()); c.getCenter(_v); FX.photo({pic, stars: st, action, full: !!(res.full && res.tick), from: [_v.x, _v.y, _v.z], big: Math.max(0.25, Math.min(1.6, Math.max(s.x, s.y, s.z) * 0.5)), to: () => document.querySelector('#gbar .gb-cnt') || document.querySelector('#gbar'), arrive: cut => LAND.forEach(q => { if(!(cut && q[1])) q[0](); })}); }
  }
  /* 🏕️ the player goes back to camp: the only way a trip ends (photos are unlimited) */
  function finish(){ if(!R || R.done) return null; const n = E.tripStars(R.photos), sum = {cleared: n > 0, tripStars: n, photos: R.photos, stars: R.stars, actions: R.actions, t: R.t, seen: R.seen, level: R.lvl, size: R.size};
    lens(false); R.done = true; if(FX) FX.goal([R.me.x, W.h(R.me.x, R.me.z), R.me.z], R.photos); if(R.c.on && R.c.on.end) R.c.on.end(sum); return sum; }

  /* 📷 the camera on the strap: hangs, swings, goes up and down with the hands */
  function handsTick(dt){ if(!HANDS) return; const me = R.me; if(!R.lens && !R.lift && HANDS.u > 0) HANDS.u = Math.max(0, HANDS.u - dt / 0.6); try{ HANDS.frame(dt, {speed: me.ride ? 0 : me.speed, lap: !!me.ride, show: me.A.root.visible && !R.pole}); }catch(e){ if(!me.oopsH){ me.oopsH = 1; console.warn('[creatursue] camera in hand', e); } } }

  /* ================= 🔁 frame ================= */
  K.loop((rdt) => {
    if(SLEEP || !R) return; const dt = PAUSED ? 0 : Math.min(0.05, rdt) * (P.speed || 1); R.t += dt; R.dt = dt;
    if(dt > 0 && !R.done){ placeMe(dt); creatures(dt); } else if(dt > 0) creatures(dt);
    HEAR.tick(dt); handsTick(dt); if(R.lens) camLens(); else if(R.lift) camLift(dt); else camRoam(dt);
    R.chunkT -= dt; if(R.chunkT <= 0){ R.chunkT = 0.5; W.update(cam.position.x, cam.position.z); }
    if(!R.done) rides(); const under = W.under(scene, cam); if(W.under3){ W.under3.on(under); W.under3.step(R.t, cam); } if(W.air){ W.air.group.visible = !under; W.air.step(R.t, cam); } if(W.rw) W.rw.step(R.t);
    compass(); jumpHint(dt); if(FX) FX.frame(dt, {lens: R.lens, speed: R.done ? 0 : R.me.speed, ride: !!R.me.ride, under, dir: [Math.sin(R.me.A.root.rotation.y), 0, Math.cos(R.me.A.root.rotation.y)]});
    if(W.forest && W.forest.face){ cam.updateMatrixWorld(true); W.forest.face(cam); }
    K.render(cam);
    if(R.lens && !R.done && dt > 0) lensTick(dt);
  });
  function compass(){
    const me = R.me; q('.csp-rose').style.transform = 'rotate(' + (me.yaw * 180 / Math.PI) + 'deg)';
    const mvEl = q('.csp-move'), M = me.move, lab = {paddle: '🛶 Paddle', glide: '🛶 Gliding', drift: '🛶 Waiting', wade: '💦 Wade', still: R.me.lie ? '🤫 Lying still' : R.me.crouch ? '🤫 Crouching' : '🧍 Still', tiptoe: '🐾 Tiptoe', walk: '🚶 Walk', jump: '🦘 Jump', climb: '🧗 Climb', run: '🏃 Run', crouch: '🐾 Crouch walk', crawl: '🐛 Crawl'}[M] || M, leaves = M === 'run' ? '🍂🍂🍂🍂' : M === 'walk' ? '🍃🍃' : M === 'still' ? '' : M === 'crawl' ? '🤫' : '🍃';
    if(mvEl.__m !== lab){ mvEl.__m = lab; mvEl.innerHTML = lab + '<u>' + (leaves || '🤫') + '</u>'; }
    const clue = q('.csp-clue'); if(R.ping){ R.ping.t -= 1 / 60; if(R.ping.t <= 0) R.ping = null; }
    if(R.ping && R.ping.cr.h.visible){ const pc = R.ping.cr; clue.classList.remove('off'); const a0 = Math.atan2(pc.h.position.x - me.x, -(pc.h.position.z - me.z)) + me.yaw; clue.style.transform = 'rotate(' + (a0 * 180 / Math.PI) + 'deg)'; return; }
    if(R.L.hints !== 2){ clue.classList.add('off'); return; }
    let best = null, bd = 1e9; R.out.forEach(cr => { if(cr.state === 'gone') return; const d = Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z); if(d < bd){ bd = d; best = cr; } });
    if(!best){ clue.classList.add('off'); return; } clue.classList.remove('off');
    const a = Math.atan2(best.h.position.x - me.x, -(best.h.position.z - me.z)) + me.yaw; clue.style.transform = 'rotate(' + (a * 180 / Math.PI) + 'deg)';
  }
  K.onResize && K.onResize(() => {});

  const P = {K, VF, CH, fx: FX, cast: CAST, prep, trip, stop, jeep(){ return R && R.jeep ? {in: !!R.me.ride, engine: !!(R.me.ride && R.me.ride.engine), near: R.jeep.near, x: R.jeep.g.position.x, z: R.jeep.g.position.z} : null; }, jeepGo: () => jeepGo(), engine: () => engine(), pause(on){ PAUSED = !!on; }, state(){ if(!R) return null; return {t: R.t, photos: R.photos, trip: E.tripStars(R.photos), lens: R.lens, zoom: R.zoom, lift: !!R.lift, move: R.me.move, done: R.done, hints: R.L.hints,
      me: {x: R.me.x, z: R.me.z, yaw: R.me.yaw, crouch: R.me.crouch, lie: R.me.lie, ride: !!R.me.ride, eye: R.me.eye}, time: R.time, out: R.out.map(cr => ({id: cr.id, x: cr.h.position.x, y: cr.h.position.y, z: cr.h.position.z, state: cr.state, act: cr.act, way: cr.trip && cr.trip.kind, kind: cr.spot && cr.spot.kind}))}; },
    lens, finish, snap: () => snap(), zoom: zoomTo, crouch, lie, stance,
    test: {
      /* stand d m in front of a creature (out of its hide's face), look at it, lens up */
      lookAt(i, d, o){ o = o || {}; const cr = typeof i === 'number' ? R.out[i] : R.out.find(c2 => c2.id === i && c2.state === 'out'); if(!cr) return false;
        const s = cr.spot || {}, fx = s.fx != null ? s.fx : 0, fz = s.fz != null ? s.fz : 1, l = Math.hypot(fx, fz) || 1; d = d || 4;
        R.me.x = cr.h.position.x + fx / l * d; R.me.z = cr.h.position.z + fz / l * d; R.me.fly = null; R.me.y = W.h(R.me.x, R.me.z); stance(o.lie ? 'lie' : o.crouch ? 'crouch' : 'stand');
        const ey = R.me.y + eyeY(), ty = cr.h.position.y + (o.ty != null ? o.ty : 0.3);
        if(o.zoom) zoomTo(o.zoom); lens(true);   /* 🐞 cs-r3: lens up FIRST (raising it tilts +0.12) — then aim, so small true-size animals sit in the centre */
        R.me.yaw = Math.atan2(-(cr.h.position.x - R.me.x), -(cr.h.position.z - R.me.z)); R.me.pitch = Math.atan2(ty - ey, Math.hypot(cr.h.position.x - R.me.x, cr.h.position.z - R.me.z));
        camLens(); return true; },
      teleport(x, z, yaw){ R.me.x = x; R.me.z = z; if(yaw != null) R.me.yaw = yaw; },
      measure(){ camLens(); const m = measure(); return m ? Object.assign({}, m, {cr: m.cr ? m.cr.id : null, verdict: CAM.verdict(m, R.lvl)}) : null; },
      key(code, on){ KEYS[code] = on ? 1 : 0; }, speed(k){ P.speed = k; }, R: () => R, W: () => W, cam: () => cam, clue(){ if(R){ R.clueT = 0; clueTick(0.01); return R.ping ? R.ping.cr.id : null; } return null; },
      go(i, how){ const cr = typeof i === 'number' ? R.out[i] : R.out.find(c2 => c2.id === i && c2.state === 'out'); return cr ? go(cr, how === 'bolt' ? 'away' : how || 'away', 1, how === 'bolt') && cr.trip : null; }, moves: () => M, place: (i, s) => place(R.out[i], s), keep: () => R.keep, step(dt){ creatures(dt); }, jump, C: () => C, raise: on => raise(on), hands: () => HANDS, walk(dt){ R.t += dt; R.dt = dt; placeMe(dt); rides(); jumpHint(dt); handsTick(dt); if(R.lens){ if(R.zGo) zoomTo(R.zGo); closeUp(dt); camLens(); } else if(R.lift) camLift(dt); else camRoam(dt); compass(); }, boatGo: () => boatGo(), pole: () => pole(), dip: () => R.dip,
      toJeep(){ if(!R) return false; R.me.x = R.jeep.g.position.x + 2; R.me.z = R.jeep.g.position.z; jeepNear(); return R.jeep.near; }}};
  return P;
}
window.CreatursuePlay = {version: 'cs-r6', boot, HOME};
})();
