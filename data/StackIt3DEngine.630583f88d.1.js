
(function(){
'use strict';
const STEP = 0.52, JUMP = 0.6, DROP = 1.7, MIN_W = 0.22;   /* the Avatar's climbing rules (pitch §3): one step ≤ a crate high (c3-st3e: 0.46 → 0.52 so she climbs onto a 50 cm crate) · a gap ≤ one jump · a drop down ≤ 1.7 m · a foothold ≥ 22 cm */
/* 🧱 levels = the 2D Stack It names; each brings new block groups (pitch §5). rise = how fast the water climbs (m a minute) · calm = seconds the old pipe only drips before it bursts (Aowu 12-19 01:24: water came too fast at first · c3-st3e Aowu 12:49 "setup time needs to increase" → 90/75/60/45/35/25 s) · blocks = how many lie in the room */
const LEVELS = [
  {name: 'Basic', emoji: '🌱', groups: ['stack', 'wedge'], blocks: 22, rise: 0.22, calm: 90, start: 0.01, quests: 0, blurb: 'Slow water · crates, planks and ramps'},
  {name: 'Junior', emoji: '🐣', groups: ['stack', 'wedge', 'helper'], blocks: 28, rise: 0.30, calm: 75, start: 0.01, quests: 0, blurb: '+ step-ladders, arches and bridge planks'},
  {name: 'Intermediate', emoji: '🔦', groups: ['stack', 'wedge', 'helper', 'trick'], blocks: 32, rise: 0.38, calm: 60, start: 0.01, quests: 1, blurb: '+ tricky round things · a leak to fix'},
  {name: 'Hard', emoji: '⚡', groups: ['stack', 'wedge', 'helper', 'trick', 'special'], blocks: 36, rise: 0.46, calm: 45, start: 0.01, quests: 2, blurb: '+ foam, iron and ice'},
  {name: 'Extreme', emoji: '🌋', groups: ['stack', 'wedge', 'helper', 'trick', 'special'], blocks: 36, rise: 0.56, calm: 35, start: 0.01, quests: 2, fewGood: true, blurb: 'Fewer good blocks · faster water'},
  {name: 'Hardcore', emoji: '💀', groups: ['stack', 'wedge', 'helper', 'trick', 'special'], blocks: 34, rise: 0.66, calm: 25, start: 0.01, quests: 2, fewGood: true, hardcore: true, blurb: 'One try · the fastest leak'}];
const GROUPS = {stack: '✅ Stack well', wedge: '📐 Ramps', helper: '🧗 Climb helpers', trick: '⚠️ Tricky', special: '🔬 Special stuff'};
/* 🏠 the rooms (pitch §2). w × d floor, h tall; exits = where the way out can be (one is picked per escape) */
const ROOMS = {
  workshop: {name: 'The Flooded Workshop', th: 'ห้องช่างน้ำท่วม', icon: '🛁', danger: 'water', ready: true, w: 5, d: 5, h: 4.2,
    exits: [{id: 'window', name: 'the high window', x: 1.3, z: -2.25, y: 2.3, hx: 0.6, hz: 0.2}, {id: 'shelf', name: 'the stair-door ledge', x: -1.9, z: -2.2, y: 2.1, hx: 0.5, hz: 0.25}],
    fixed: [{id: 'bench', x: -0.8, z: -2.15, y: 0.9, hx: 1.3, hz: 0.35}, {id: 'cupboard', x: 2.05, z: -1.1, y: 1.8, hx: 0.45, hz: 0.45}]},
  /* 🌋 c3-st3: Grandpa Bo's first tale (long ago) — lava creeps up from a glowing crack; a block the lava touches turns to stone (stuck, still climbable) · 🧊 ice melts */
  cave: {name: 'The Lava Cave', th: 'ถ้ำลาวา', short: ['Cave', 'ถ้ำ'], icon: '🌋', danger: 'lava', ready: true, w: 5, d: 5, h: 4.4, tale: true,
    exits: [{id: 'crack', name: 'the crack in the roof', x: 1.2, z: -2.2, y: 2.4, hx: 0.55, hz: 0.25}, {id: 'ladder', name: 'the old miner’s ladder', x: -1.85, z: -2.2, y: 2.2, hx: 0.5, hz: 0.25},
      {id: 'ledge', name: 'the ledge over the lava pit', x: 2.2, z: 0.2, y: 2.2, hx: 0.25, hz: 0.6, ox: 0.4, oz: 0}],
    fixed: [{id: 'rock', x: -0.7, z: -2.15, y: 0.8, hx: 1.3, hz: 0.35}, {id: 'pillar', x: 2.05, z: -1.3, y: 1.6, hx: 0.45, hz: 0.45}]},
  /* 🏜️ c3-st3: Grandpa Bo's second tale — sand pours from a hole in the roof and piles in a slope; buried blocks are held still (dig one out) · sandbags squash flat */
  pyramid: {name: 'The Sand Pyramid', th: 'พีระมิดทราย', short: ['Pyramid', 'พีระมิด'], icon: '🏜️', danger: 'sand', ready: true, w: 5, d: 5, h: 4.6, tale: true, pour: {x: -1.85, z: 0.9},
    exits: [{id: 'shaft', name: 'the shaft of light', x: 0.1, z: -2.2, y: 2.5, hx: 0.6, hz: 0.25}, {id: 'door', name: 'the door over the pit', x: -2.2, z: -0.5, y: 2.1, hx: 0.25, hz: 0.55, ox: -0.4, oz: 0},
      {id: 'roof', name: 'the roof stone', x: 1.6, z: -2.2, y: 2.5, hx: 0.5, hz: 0.25}],
    fixed: [{id: 'step', x: -0.9, z: -2.15, y: 0.9, hx: 1.1, hz: 0.35}, {id: 'plinth', x: 2.05, z: -1.25, y: 1.5, hx: 0.45, hz: 0.45}]}};
ROOMS.workshop.short = ['Workshop', 'ห้องช่าง'];
/* ⚠️ how each danger meets the Avatar (c3-st3 plan): step = climb to a dry top when the danger is this close to your feet (m) · fail = it is this far up you → rope (💀 Hardcore: the end) */
const DANGERS = {water: {icon: '💧', step: -0.02, fail: 0.75, word: ['water', 'น้ำ'], col: '#4FA3C7'}, lava: {icon: '🔥', step: -0.18, fail: 0.02, word: ['lava', 'ลาวา'], col: '#E8572E'},
  sand: {icon: '⏳', step: 0.3, fail: 0.6, word: ['sand', 'ทราย'], col: '#D9B36A'}};
const LAVA_START = -0.6;   /* 🌋 the lava first fills the crack under the floor (≈ 1.5 min at Hard before it reaches your feet) */
const STONE_SECS = 2, MELT_SECS = 3, MELT_NEAR = 0.4, DIG_SECS = 2, SAND_PEAK = 0.5, SAND_SPREAD = 2.4, HC_FALL = 0.6;
/* 📦 block kinds: shape + size (m) + group + the workshop's own thing for it (pitch §5: name tag = "story thing (shape)", no faces). tops = walkable faces (local, +y up) */
const KINDS = {
  crate:  {shape: 'box', s: [0.5, 0.5, 0.5], g: 'stack', ws: ['Crate', 'ลังไม้'], sh: ['cube', 'ลูกบาศก์'], icon: '📦'},
  brick:  {shape: 'box', s: [0.8, 0.4, 0.4], g: 'stack', ws: ['Toolbox', 'กล่องเครื่องมือ'], sh: ['cuboid', 'ทรงสี่เหลี่ยม'], icon: '🧰'},
  plank:  {shape: 'box', s: [1.6, 0.1, 0.35], g: 'stack', ws: ['Plank', 'แผ่นไม้'], sh: ['long plank', 'แผ่นยาว'], icon: '🪵'},
  slab:   {shape: 'box', s: [0.8, 0.2, 0.8], g: 'stack', ws: ['Drawer', 'ลิ้นชัก'], sh: ['flat slab', 'แผ่นแบน'], icon: '🗄️'},
  tin:    {shape: 'cyl', s: [0.22, 0.45], n: 10, g: 'stack', ws: ['Paint tin', 'ถังสี'], sh: ['cylinder', 'ทรงกระบอก'], icon: '🪣'},
  hex:    {shape: 'cyl', s: [0.3, 0.4], n: 6, g: 'stack', ws: ['Bolt box', 'กล่องน็อต'], sh: ['hexagon prism', 'ปริซึมหกเหลี่ยม'], icon: '🔩'},
  tri:    {shape: 'tri', s: [0.7, 0.35, 0.45], g: 'stack', ws: ['Roof piece', 'ชิ้นหลังคา'], sh: ['triangle prism', 'ปริซึมสามเหลี่ยม'], icon: '🔺'},
  table:  {shape: 'table', s: [0.9, 0.5, 0.45], g: 'stack', ws: ['Sawhorse', 'ม้านั่งเลื่อย'], sh: ['table', 'โต๊ะ'], icon: '🪚'},
  wedge:  {shape: 'wedge', s: [0.9, 0.45, 0.5], g: 'wedge', ws: ['Ramp board', 'ไม้ลาด'], sh: ['wedge', 'ลิ่ม'], icon: '📐'},
  stairs: {shape: 'stairs', s: [0.9, 0.6, 0.5], g: 'helper', ws: ['Step-stool', 'บันไดเตี้ย'], sh: ['3-step stairs', 'บันได 3 ขั้น'], icon: '🪜'},
  arch:   {shape: 'arch', s: [1.0, 0.5, 0.4], g: 'helper', ws: ['Old door frame', 'กรอบประตู'], sh: ['arch', 'ซุ้มโค้ง'], icon: '🌉'},
  lblock: {shape: 'lblock', s: [0.8, 0.8, 0.4], g: 'helper', ws: ['Corner shelf', 'ชั้นมุม'], sh: ['L-block', 'ตัวแอล'], icon: '📐'},
  bridge: {shape: 'box', s: [2.0, 0.08, 0.42], g: 'helper', ws: ['Ironing board', 'โต๊ะรีดผ้า'], sh: ['bridge plank', 'ไม้สะพาน'], icon: '🌉'},
  ball:   {shape: 'sphere', s: [0.22], g: 'trick', ws: ['Beach ball', 'ลูกบอล'], sh: ['sphere', 'ทรงกลม'], icon: '⚽'},
  tyre:   {shape: 'cyl', s: [0.36, 0.2], n: 12, g: 'trick', ws: ['Tyre', 'ยางรถ'], sh: ['ring', 'วงแหวน'], icon: '🛞'},
  cone:   {shape: 'cone', s: [0.25, 0.5], n: 8, g: 'trick', ws: ['Traffic cone', 'กรวยจราจร'], sh: ['cone', 'กรวย'], icon: '🔺'},
  foam:   {shape: 'box', s: [0.6, 0.3, 0.6], g: 'special', mat: 'foam', ws: ['Foam float', 'โฟมลอยน้ำ'], sh: ['cuboid', 'ทรงสี่เหลี่ยม'], icon: '🟡'},
  anvil:  {shape: 'box', s: [0.5, 0.35, 0.3], g: 'special', mat: 'iron', ws: ['Anvil', 'ทั่งเหล็ก'], sh: ['cuboid', 'ทรงสี่เหลี่ยม'], icon: '⚒️'},
  ice:    {shape: 'box', s: [0.5, 0.4, 0.5], g: 'special', mat: 'ice', rooms: ['cave', 'workshop'], ws: ['Freezer ice', 'ก้อนน้ำแข็ง'], sh: ['cuboid', 'ทรงสี่เหลี่ยม'], icon: '🧊'},   /* 🧊 c3-st3: melts near the lava · c3-st4: in the workshop too (slippery, floats low) */
  /* ⚠️ c3-st4 the pitch's other tricky things (§5, 🔦 Intermediate): real cannon-es shapes, so each one misbehaves the way the real thing does */
  pyramid:{shape: 'pyr', s: [0.5, 0.45], g: 'trick', ws: ['Pyramid paperweight', 'ที่ทับกระดาษพีระมิด'], sh: ['pyramid', 'พีระมิด'], icon: '🔺'},   /* stands on its base, nothing stacks on its point; on its tip it falls */
  egg:    {shape: 'egg', s: [0.17, 0.23], g: 'trick', mat: 'shell', ws: ['Rugby ball', 'ลูกรักบี้'], sh: ['egg', 'ทรงไข่'], icon: '🥚'},   /* rolls in wobbly circles, never stays */
  dome:   {shape: 'dome', s: [0.3], g: 'trick', ws: ['Wooden bowl', 'ชามไม้'], sh: ['dome', 'ทรงโดม'], icon: '🥣'},   /* round side down = a rocking step (its weight sits low, so it rocks back) · flat side down = nothing to stand on */
  log:    {shape: 'cyl', s: [0.16, 0.9], n: 12, g: 'trick', ws: ['Firewood log', 'ท่อนฟืน'], sh: ['long cylinder', 'ทรงกระบอกยาว'], icon: '🪵'},   /* lying down it rolls away · stood on its end it is a tall step */
  seesaw: {shape: 'seesaw', s: [1.6, 0.08, 0.35], r: 0.09, g: 'trick', ws: ['Seesaw board', 'ไม้กระดก'], sh: ['seesaw plank', 'ไม้กระดก'], icon: '⚖️'},   /* a plank on a roller: it tips to one end (a ramp!) and flips when something lands on the high end */
  /* 🔬 c3-st4 the pitch's special stuff (§5, ⚡ Hard): what each is MADE of changes how it behaves */
  sticky: {shape: 'box', s: [0.45, 0.4, 0.45], g: 'special', mat: 'sticky', ws: ['Glue box', 'กล่องกาว'], sh: ['sticky cube', 'ลูกบาศก์เหนียว'], icon: '🍯'},   /* glues to what it rests against (blocks or walls) · lift it to pull it free */
  magnet: {shape: 'box', s: [0.4, 0.28, 0.32], g: 'special', mat: 'magnet', ws: ['Big magnet', 'แม่เหล็กใหญ่'], sh: ['magnet block', 'แท่งแม่เหล็ก'], icon: '🧲'},   /* pulls iron things (never wood, stone or bronze) and clicks onto them */
  spring: {shape: 'cyl', s: [0.24, 0.36], n: 10, g: 'special', mat: 'spring', ws: ['Bed spring', 'สปริงเตียง'], sh: ['spring', 'สปริง'], icon: '🌀'},   /* things bounce off it · the Avatar boings up higher from its top */
  balloon:{shape: 'sphere', s: [0.24], g: 'special', mat: 'air', ws: ['Party balloon', 'ลูกโป่ง'], sh: ['sphere', 'ทรงกลม'], icon: '🎈'},   /* lighter than air: floats up to the ceiling · pops under something heavy or on lava */
  cushion:{shape: 'box', s: [0.6, 0.24, 0.6], g: 'special', mat: 'cushion', ws: ['Sofa cushion', 'เบาะโซฟา'], sh: ['soft cuboid', 'ทรงสี่เหลี่ยมนิ่ม'], icon: '🛋️'},   /* soft: no bounce, things sink in · the Avatar may jump down further onto it (💀 a drop onto it never counts as a fall) */
  sandbag:{shape: 'box', s: [0.6, 0.22, 0.42], g: 'stack', mat: 'sack', rooms: ['pyramid'], ws: ['Sandbag', 'กระสอบทราย'], sh: ['soft cuboid', 'ทรงสี่เหลี่ยมนิ่ม'], icon: '🎒'}};   /* 🎒 c3-st3: squashes flat where you put it */
/* rho = kg/m³ (with the room's game weights) · f = grip · e = bounce · float = bobs up in water (foam high, ice low) · soft = sinks in (cushion) · iron = a magnet pulls it · lift = rises in air */
const MATS = {wood: {rho: 600, f: 0.6}, paint: {rho: 700, f: 0.6}, iron: {rho: 3000, f: 0.5, iron: true}, foam: {rho: 120, f: 0.7, float: true}, ice: {rho: 900, f: 0.03, float: true}, rubber: {rho: 1100, f: 0.9}, cloth: {rho: 350, f: 0.8},
  rock: {rho: 1500, f: 0.75}, glass: {rho: 1300, f: 0.2}, sack: {rho: 1100, f: 1.0},
  shell: {rho: 1050, f: 0.35, e: 0.25}, bronze: {rho: 3000, f: 0.5}, sticky: {rho: 700, f: 1.2, sticky: true}, magnet: {rho: 1500, f: 0.6, magnet: true}, spring: {rho: 900, f: 0.7, e: 0.85},
  air: {rho: 2, f: 0.5, e: 0.5, float: true, lift: true}, cushion: {rho: 150, f: 0.95, e: 0, soft: true}};
const SPRING_UP = 0.45, CUSHION_DROP = 0.8, MAGNET_R = 0.9, GLUE_MAX = 3, BALLOON_POP = 4;   /* 🌀 extra boing height (m) · 🛋️ extra safe drop · 🧲 pull reach · 🍯 most glue spots per block · 🎈 kg on top that pops it */
/* 🌋🏜️ c3-st3: the same shapes, dressed as each room's own things (pitch §5; name tag = "story thing (shape)"). mat = what it is made of there (changes the grip + weight) */
const ROOM_WS = {
  cave: {crate: ['Basalt block', 'ก้อนหินบะซอลต์', 'rock'], brick: ['Basalt brick', 'อิฐบะซอลต์', 'rock'], plank: ['Mine plank', 'ไม้เหมือง'], slab: ['Obsidian slab', 'แผ่นหินออบซิเดียน', 'glass'],
    tin: ['Crystal pillar', 'เสาคริสตัล', 'glass'], hex: ['Basalt column', 'เสาบะซอลต์', 'rock'], tri: ['Rock wedge', 'ลิ่มหิน', 'rock'], table: ['Miner’s trestle', 'ขาตั้งคนงานเหมือง'],
    wedge: ['Rock ramp', 'ทางลาดหิน', 'rock'], stairs: ['Carved rock steps', 'ขั้นบันไดหิน', 'rock'], arch: ['Rock arch', 'ซุ้มหิน', 'rock'], lblock: ['Rock ledge', 'หิ้งหิน', 'rock'],
    bridge: ['Rope bridge piece', 'ชิ้นสะพานเชือก'], ball: ['Lava-bubble stone', 'หินฟองลาวา', 'rock'], tyre: ['Mine-cart wheel', 'ล้อรถเหมือง', 'iron'], cone: ['Stalagmite', 'หินงอก', 'rock'],
    foam: ['Pumice', 'หินพัมมิซ'], anvil: ['Iron ore lump', 'ก้อนแร่เหล็ก', 'iron'], ice: ['Cave-ice', 'ก้อนน้ำแข็งถ้ำ', 'ice'],
    pyramid: ['Crystal point', 'ยอดคริสตัล', 'glass'], egg: ['Geode', 'หินจีโอด', 'rock'], dome: ['Mushroom cap', 'หมวกเห็ดยักษ์'], log: ['Mine prop log', 'ซุงค้ำเหมือง'], seesaw: ['Mine lever beam', 'คานงัดเหมือง'],
    sticky: ['Tar lump', 'ก้อนยางมะตอย'], magnet: ['Lodestone', 'หินแม่เหล็ก'], spring: ['Mine-cart spring', 'สปริงรถเหมือง'], balloon: ['Gas bubble', 'ฟองก๊าซ'], cushion: ['Moss cushion', 'เบาะมอส']},
  pyramid: {crate: ['Sandstone block', 'ก้อนหินทราย', 'rock'], brick: ['Carved brick', 'อิฐแกะสลัก', 'rock'], plank: ['Reed mat', 'เสื่อกก'], slab: ['Stone lid', 'ฝาหิน', 'rock'],
    tin: ['Clay jar', 'โอ่งดินเผา', 'paint'], hex: ['Pillar stump', 'ตอเสา', 'rock'], tri: ['Pyramid piece', 'ชิ้นพีระมิด', 'rock'], table: ['Offering table', 'โต๊ะถวาย'],
    wedge: ['Stone ramp', 'ทางลาดหิน', 'rock'], stairs: ['Stone stairs', 'บันไดหิน', 'rock'], arch: ['Temple arch', 'ซุ้มวิหาร', 'rock'], lblock: ['Corner stone', 'หินมุม', 'rock'],
    bridge: ['Reed raft', 'แพกก'], ball: ['Scarab ball', 'ลูกด้วงเต่า'], tyre: ['Clay ring', 'วงแหวนดินเผา', 'paint'], cone: ['Obelisk tip', 'ยอดเสาโอเบลิสก์', 'rock'],
    foam: ['Reed bundle', 'มัดต้นกก'], anvil: ['Bronze block', 'ก้อนสำริด', 'bronze'], sandbag: ['Sandbag', 'กระสอบทราย', 'sack'],
    pyramid: ['Capstone', 'หินยอดพีระมิด', 'rock'], egg: ['Ostrich egg', 'ไข่นกกระจอกเทศ'], dome: ['Clay dome lid', 'ฝาโดมดินเผา', 'paint'], log: ['Palm log', 'ซุงต้นปาล์ม'], seesaw: ['Stone lever', 'คานหิน'],
    sticky: ['Honey jar', 'โถน้ำผึ้ง'], magnet: ['Lodestone', 'หินแม่เหล็ก'], spring: ['Reed coil', 'ขดกก'], balloon: ['Sky lantern', 'โคมลอย'], cushion: ['Silk cushion', 'เบาะไหม']}};   /* c3-st4: bronze is NOT magnetic (the lodestone finds no iron here) */

function rng(seed){ let a = (seed >>> 0) || 1; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function kindsFor(i, room){ const L = LEVELS[clamp(i | 0, 0, 5)], r = room || 'workshop'; return Object.keys(KINDS).filter(k => L.groups.indexOf(KINDS[k].g) >= 0 && (!KINDS[k].rooms || KINDS[k].rooms.indexOf(r) >= 0)); }
function matOf(k, room){ const W = room && ROOM_WS[room] && ROOM_WS[room][k]; if(W && W[2]) return W[2]; return KINDS[k].mat || (k === 'tyre' ? 'rubber' : k === 'tin' ? 'paint' : k === 'ball' ? 'rubber' : k === 'cone' ? 'rubber' : k === 'bridge' ? 'cloth' : 'wood'); }
function nameOf(k, room, lang){ const K = KINDS[k], th = lang === 'th'; if(!K) return ''; const ws = (ROOM_WS[room] && ROOM_WS[room][k]) || K.ws; return (th ? ws[1] : ws[0]) + ' (' + (th ? K.sh[1] : K.sh[0]) + ')'; }
function volOf(k){ const K = KINDS[k], s = K.s;
  if(K.shape === 'pyr') return s[0] * s[0] * s[1] / 3; if(K.shape === 'egg') return 4 / 3 * Math.PI * s[0] * s[0] * s[1]; if(K.shape === 'dome') return 2 / 3 * Math.PI * Math.pow(s[0], 3);
  if(K.shape === 'seesaw') return s[0] * s[1] * s[2] + Math.PI * K.r * K.r * s[2] * 0.9;
  return K.shape === 'box' ? s[0] * s[1] * s[2] : K.shape === 'cyl' ? Math.PI * s[0] * s[0] * s[1] * 0.95 : K.shape === 'cone' ? Math.PI * s[0] * s[0] * s[1] / 3 : K.shape === 'sphere' ? 4 / 3 * Math.PI * Math.pow(s[0], 3) :
    K.shape === 'tri' || K.shape === 'wedge' ? s[0] * s[1] * s[2] / 2 : K.shape === 'stairs' ? s[0] * s[1] * s[2] * 2 / 3 : K.shape === 'arch' ? s[0] * s[1] * s[2] * 0.55 : K.shape === 'lblock' ? s[0] * s[1] * s[2] * 0.5 : s[0] * s[2] * 0.08 + 4 * 0.07 * 0.07 * s[1]; }
function massOf(k, room){ return volOf(k) * MATS[matOf(k, room)].rho; }

/* 🧹 the messy room (pitch §3): a seeded mix of the level's kinds — piles in corners, things on the bench + cupboard, a few leaning on walls, the rest scattered.
   Every room holds enough to climb: at least STEP-able height in total (the test checks a greedy staircase fits). */
function plan(i, o){ o = o || {}; if(o.free) return freePlan(o); const lvl = clamp(i | 0, 0, 5), L = LEVELS[lvl], seed = (o.seed >>> 0) || 1, R = rng(seed), roomId = o.room || 'workshop', room = ROOMS[roomId];
  const ex0 = room.exits[o.exit != null ? o.exit : Math.floor(R() * room.exits.length)], exit = Object.assign({}, ex0, {y: +(ex0.y - (lvl === 0 ? 0.5 : 0)).toFixed(2)});   /* 🌱 Basic: the way out sits lower (a shorter climb) */
  const kinds = kindsFor(lvl, roomId), good = kinds.filter(k => ['stack', 'wedge', 'helper'].indexOf(KINDS[k].g) >= 0);
  const list = []; const must = ['crate', 'crate', 'crate', 'crate', 'crate', 'brick', 'brick', 'brick', 'slab', 'plank', 'wedge'].concat(kinds.indexOf('stairs') >= 0 ? ['stairs', 'bridge'] : [])
    .concat(roomId === 'cave' && kinds.indexOf('ice') >= 0 ? ['ice', 'ice'] : []).concat(kinds.indexOf('sandbag') >= 0 ? ['sandbag', 'sandbag', 'sandbag'] : []);   /* 🧊🎒 c3-st3: each tale's own special things always show up */
  bagOf(lvl, roomId, seed).forEach(k => must.push(k));
  must.forEach(k => list.push(k)); while(list.length < L.blocks){ const pool = L.fewGood && R() < 0.45 ? kinds : (R() < 0.8 ? good : kinds); list.push(pool[Math.floor(R() * pool.length)]); }
  if(list.indexOf('magnet') >= 0 && list.indexOf('anvil') < 0) list[list.length - 1] = 'anvil';   /* 🧲 c3-st4: a magnet never comes without iron to pull (the pyramid's is bronze: a lesson, not a dud) */
  const hw = room.w / 2 - 0.4, hd = room.d / 2 - 0.4, blocks = [];
  list.forEach((k, id) => { const sp = R(); let x, z, y;
    if(sp < 0.25){ const c = Math.floor(R() * 2); x = c ? -hw + R() * 0.8 : hw - 0.9 - R() * 0.6; z = hd - R() * 0.8; y = 0.4 + id * 0.1; }        /* a pile in a front corner */
    else if(sp < 0.38){ const f = room.fixed[0]; x = f.x + (R() - 0.5) * f.hx * 1.6; z = f.z; y = f.y + 0.4 + R() * 0.4; }                         /* on the workbench (cave: rock shelf · pyramid: stone step) */
    else if(sp < 0.45){ const f = room.fixed[1]; x = f.x; z = f.z; y = f.y + 0.4 + R() * 0.3; }                                                  /* on the cupboard */
    else if(sp < 0.55){ x = -hw + 0.15; z = -1 + R() * 2.2; y = 0.6 + R() * 0.4; }                                                              /* leaning on the left wall */
    else { x = (R() - 0.5) * 2 * hw * 0.85; z = -0.9 + R() * (hd + 0.8); y = 0.5 + R() * 0.9; }                                                 /* scattered on the floor */
    blocks.push({id, k, m: matOf(k, roomId), x: +x.toFixed(3), y: +y.toFixed(3), z: +z.toFixed(3), rx: +(R() * 6.283).toFixed(3), ry: +(R() * 6.283).toFixed(3), rz: +(R() * 6.283).toFixed(3)}); });
  const danger = room.danger || 'water', rise = L.rise * (danger === 'lava' ? 0.85 : 1);   /* 🌋 lava is slower than water but never wades */
  const water = {start: danger === 'lava' ? LAVA_START : L.start, calm: L.calm || 0, rise, max: exit.y - 0.15 - (danger === 'sand' ? SAND_PEAK : 0) - (danger === 'lava' ? 0.2 : 0)};
  return {lvl, L, roomId, room, danger, D: DANGERS[danger], exit, blocks, water, seed, version: 'c3-st4'}; }
/* 🧪 c3-st7 Free Build (pitch §7 · ng-fb2 §E++ "no danger, every block type, change the room and the exit spot, build anything and let the Avatar climb it"):
   the danger sleeps under the floor, the room holds one of EVERY thing its story has + extra good builders, no quests, no clock. o.exit = which way out (index) ·
   o.keep = blocks carried over from the build so far ({k, x, y, z, q}) when the kid moves the way out or climbs again. */
const FREE = {name: 'Free Build', emoji: '🧪', groups: ['stack', 'wedge', 'helper', 'trick', 'special'], blocks: 0, rise: 0, calm: 0, start: -0.6, quests: 0, free: true, blurb: 'No water · every block · pick the way out'};
const FREE_EXTRA = ['crate', 'crate', 'crate', 'crate', 'crate', 'brick', 'brick', 'slab', 'plank', 'wedge'];
const FREE_START = ['crate', 'crate', 'crate', 'crate', 'brick', 'brick', 'slab', 'plank', 'wedge', 'stairs', 'tri', 'hex', 'sandbag'];   /* out on the floor at the start; everything else waits in the 🧰 toy box */
function freeKinds(roomId){ const ks = kindsFor(5, roomId); return ks.concat(FREE_EXTRA.filter(k => ks.indexOf(k) >= 0)); }
function freePlan(o){ const roomId = ROOMS[o.room] ? o.room : 'workshop', room = ROOMS[roomId], seed = (o.seed >>> 0) || 1, ei = clamp(o.exit | 0, 0, room.exits.length - 1), exit = Object.assign({}, room.exits[ei]);
  const all = freeKinds(roomId), blocks = [], hw = room.w / 2 - 0.45, hd = room.d / 2 - 0.45, BOX = {x: 0, y: -5, z: 0};
  const take = (list, k) => { const i = list.indexOf(k); if(i < 0) return false; list.splice(i, 1); return true; };
  const rest = all.slice(), out = [];
  if(o.keep) o.keep.forEach(b => { if(take(rest, b.k)) out.push({k: b.k, x: +(+b.x).toFixed(3), y: +(+b.y).toFixed(3), z: +(+b.z).toFixed(3), q: b.q ? b.q.map(v => +(+v).toFixed(4)) : null}); });
  else { const foot = k => { const K = KINDS[k], s = K.s, rnd = ['cyl', 'sphere', 'cone', 'egg', 'dome'].indexOf(K.shape) >= 0; return rnd ? [s[0] * 2, s[0] * 2] : [s[0], s.length > 2 ? s[2] : s[0]]; };
    let x = -hw - 0.2, z = hd + 0.1, rowD = 0;   /* 🧰 the starter things tipped out in two tidy rows at the front */
    FREE_START.forEach(k => { if(!take(rest, k)) return; const [fw, fd] = foot(k); if(x + fw > hw + 0.25){ x = -hw - 0.2; z -= rowD + 0.12; rowD = 0; } const K = KINDS[k], h = K.s[1] || 0.4;
      out.push({k, x: +(x + fw / 2).toFixed(3), y: +(h / 2 + 0.03).toFixed(3), z: +(z - fd / 2).toFixed(3), q: null}); x += fw + 0.1; rowD = Math.max(rowD, fd); }); }
  out.forEach(b => blocks.push(Object.assign({id: blocks.length, m: matOf(b.k, roomId), rx: 0, ry: 0, rz: 0}, b)));
  rest.forEach(k => blocks.push({id: blocks.length, k, m: matOf(k, roomId), x: BOX.x, y: BOX.y, z: BOX.z, rx: 0, ry: 0, rz: 0, box: true}));
  const danger = room.danger || 'water', water = {start: FREE.start, calm: 0, rise: 0, max: FREE.start};
  return {lvl: 5, L: FREE, free: true, exitIndex: ei, roomId, room, danger, D: DANGERS[danger], exit, blocks, water, seed, version: 'c3-st7'}; }
/* ⚠️🔬 c3-st4 every 🔦+ room shows a few tricky things and every ⚡+ room a few special ones (own seeded draw, so older rooms keep their layout) · a 🧲 magnet brings iron to pull */
function bagOf(lvl, roomId, seed){ const R = rng(((seed >>> 0) ^ 0xC3540) >>> 0), kinds = kindsFor(lvl, roomId), out = [];
  const pick = (g, n) => { const pool = kinds.filter(k => KINDS[k].g === g && TRICKS.concat(SPECIALS).indexOf(k) >= 0); for(let i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]); };
  if(lvl >= 2) pick('trick', lvl >= 4 ? 4 : 3); if(lvl >= 3) pick('special', 3);
  if(out.indexOf('magnet') >= 0 && out.indexOf('anvil') < 0) out.push('anvil'); return out; }
const TRICKS = ['ball', 'tyre', 'cone', 'pyramid', 'egg', 'dome', 'log', 'seesaw'], SPECIALS = ['foam', 'anvil', 'ice', 'sticky', 'magnet', 'spring', 'balloon', 'cushion'];
function waterAt(p, secs){ return Math.min(p.water.max, p.water.start + p.water.rise * Math.max(0, secs - (p.water.calm || 0)) / 60); }   /* 💧 c3-st1b: drip first, then the burst (lava + sand use the same clock: the base level) */
/* ⏳ c3-st3 the danger's height at a spot: water + lava are flat; sand piles in a cone under the pour (angle of repose), on top of the even layer */
function dangerAt(p, secs, x, z){ const base = waterAt(p, secs); if(p.danger !== 'sand' || x == null) return base;
  const pr = p.room.pour, d = Math.hypot(x - pr.x, z - pr.z), grow = Math.min(1, Math.max(0, secs - (p.water.calm || 0)) / 25);
  return base + SAND_PEAK * grow * Math.max(0, 1 - d / SAND_SPREAD); }
/* 🩹 c3-st3 side jobs (pitch §4 + c3-st3 plan): from 🔦 Intermediate, a job pops at the room's edge; done right = the danger PAUSES (s by level), ⚡ Hard + up: done wrong = it rises 1.5× for 8 s.
   type: spin (turn the right way ×3) · dots (tap 1-2-3-4 in order) · tap (tap when the ring is full ×4) · pick (1 of 3). at = where the paper tag sits (m). */
const QUESTS = {
  workshop: [{id: 'valve', icon: '🔧', name: ['Turn the valve', 'หมุนวาล์ว'], type: 'spin', dir: 1, hint: 'Righty-tighty: turn it ⟳ to shut the water', at: [-2.35, 1.9, -1.2], act: 'bend'},
    {id: 'crack', icon: '🩹', name: ['Tape the crack', 'แปะรอยร้าว'], type: 'dots', hint: 'Tape along the crack: tap 1, 2, 3, 4', at: [0.4, 1.3, -2.4], act: 'wave'},
    {id: 'bucket', icon: '🪣', name: ['Bail with the bucket', 'ตักน้ำออก'], type: 'tap', hint: 'Tip it out when the bucket is full', at: [-1.9, 0.6, 1.9], act: 'bend'}],
  cave: [{id: 'vent', icon: '🪨', name: ['Drop a stone in the vent', 'ทิ้งหินลงปล่อง'], type: 'tap', hint: 'Drop it in just as the vent puffs', at: [0.4, 0.6, 1.1], act: 'kick'},
    {id: 'bellows', icon: '💨', name: ['Crank the cooling bellows', 'หมุนเครื่องเป่าลม'], type: 'spin', dir: -1, hint: 'Crank it ⟲ to blow cool air on the lava', at: [-2.35, 1.1, 0.4], act: 'bend'},
    {id: 'trickle', icon: '💧', name: ['Send the trickle to the lava', 'ส่งน้ำไปที่ลาวา'], type: 'pick', hint: 'Water runs downhill. Which channel?', at: [-0.2, 2.5, -2.4], act: 'look',
      opts: [['↘', 'down to the lava', 1], ['↗', 'up the rock', 0], ['➡', 'flat along the wall', 0]], why: 'Water flows down. It hisses on the lava and cools it into rock!'}],
  pyramid: [{id: 'levers', icon: '🕹️', name: ['Pull the levers in order', 'ดึงคันโยกตามลำดับ'], type: 'dots', hint: 'Grandpa Bo’s order: tap 1, 2, 3, 4', at: [-0.6, 1.3, -2.4], act: 'bend'},
    {id: 'funnel', icon: '⏳', name: ['Close the sand funnel', 'ปิดกรวยทราย'], type: 'spin', dir: 1, hint: 'Turn the stone wheel ⟳ to close it', at: [-2.3, 2.6, 0.2], act: 'wave'},
    {id: 'glyph', icon: '👁️', name: ['Match the picture tile', 'จับคู่ภาพอักษร'], type: 'pick', hint: 'Find the same picture as on the door', at: [-2.4, 1.7, -1.4], act: 'look',
      opts: [['🪲', 'scarab', 1], ['🐍', 'snake', 0], ['🦅', 'falcon', 0]], why: 'The scarab stone fits the door, so the sand stops for a while!'}]};
const QUEST_PAUSE = [0, 0, 15, 12, 10, 8], QUEST_FAST = 1.5, QUEST_FAST_SECS = 8, QUEST_LIFE = 25;
/* which jobs + when they pop (seeded): the first a little after the danger starts, the next 30 s later */
function questPlan(p){ const n = p.L.quests || 0, list = (QUESTS[p.roomId] || []).slice(), R = rng((p.seed ^ 0x51ED) >>> 0), out = [];
  for(let i = 0; i < n && list.length; i++){ const q = list.splice(Math.floor(R() * list.length), 1)[0]; out.push({id: q.id, at: (p.water.calm || 0) + 10 + i * 30, pause: QUEST_PAUSE[p.lvl], worse: p.lvl >= 3}); }
  return out; }
/* 🌋 does the lava touch a block whose bottom is at y? · 🧊 is an ice block close enough to melt? · 🏜️ is a block buried (sand over most of it) / half out (dig it)? */
const lavaTouch = (lava, bottom) => lava > bottom + 0.02;
const meltNear = (lava, bottom) => lava > bottom - MELT_NEAR;
function buried(sand, bottom, top){ if(sand < bottom - 0.03) return ''; const h = Math.max(0.01, top - bottom), f = (sand - bottom) / h; return f >= 1 ? 'deep' : f >= 0.55 ? 'held' : 'rest'; }   /* rest = sits on the sand (it grips: no sliding), held = dig it out, deep = lost */
function calmLeft(p, secs){ return Math.max(0, (p.water.calm || 0) - secs); }

/* ✨ walkable tops: for a kind at world pos + quat, every face that points up (≤ 25° tilt) and is big enough to stand on → a rect (world AABB of the face). Rounded things give none. */
const UPCOS = 0.9;
function qrot(q, v){ const x = v[0], y = v[1], z = v[2], qx = q[0], qy = q[1], qz = q[2], qw = q[3]; const ix = qw * x + qy * z - qz * y, iy = qw * y + qz * x - qx * z, iz = qw * z + qx * y - qy * x, iw = -qx * x - qy * y - qz * z;
  return [ix * qw + iw * -qx + iy * -qz - iz * -qy, iy * qw + iw * -qy + iz * -qx - ix * -qz, iz * qw + iw * -qz + ix * -qy - iy * -qx]; }
function boxFaces(cx, cy, cz, sx, sy, sz){ const h = [sx / 2, sy / 2, sz / 2], F = [];
  for(let a = 0; a < 3; a++) for(const sg of [-1, 1]){ const n = [0, 0, 0]; n[a] = sg; const c = [cx, cy, cz]; c[a] += sg * h[a]; const u = (a + 1) % 3, v = (a + 2) % 3; const e1 = [0, 0, 0], e2 = [0, 0, 0]; e1[u] = h[u]; e2[v] = h[v]; F.push({n, c, e1, e2}); }
  return F; }
function facesOf(k){ const K = KINDS[k], s = K.s, F = [];
  if(K.shape === 'box') return boxFaces(0, 0, 0, s[0], s[1], s[2]);
  if(K.shape === 'cyl'){ const r = s[0] * (K.n === 6 ? 0.87 : 0.72); F.push({n: [0, 1, 0], c: [0, s[1] / 2, 0], e1: [r, 0, 0], e2: [0, 0, r]}, {n: [0, -1, 0], c: [0, -s[1] / 2, 0], e1: [r, 0, 0], e2: [0, 0, r]});
    if(K.n === 6) for(let i = 0; i < 6; i++){ const a = (i + 0.5) / 6 * Math.PI * 2, n = [Math.cos(a), 0, Math.sin(a)], ap = s[0] * 0.866; F.push({n, c: [n[0] * ap, 0, n[2] * ap], e1: [0, s[1] / 2, 0], e2: [-n[2] * s[0] / 2, 0, n[0] * s[0] / 2]}); }
    return F; }
  if(K.shape === 'tri'){ const [w, h, d] = s; F.push({n: [0, -1, 0], c: [0, -h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, d / 2]}); return F; }
  if(K.shape === 'wedge'){ const [w, h, d] = s; F.push({n: [0, -1, 0], c: [0, -h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, d / 2]}, {n: [1, 0, 0], c: [w / 2, 0, 0], e1: [0, h / 2, 0], e2: [0, 0, d / 2]});
    /* the slope: walkable as two steps (low half · high half) while the wedge stands on its base */
    F.push({n: [0, 1, 0], c: [-w / 8, -h / 2 + h * 0.375, 0], e1: [w / 4, 0, 0], e2: [0, 0, d / 2], slope: 1}, {n: [0, 1, 0], c: [w * 3 / 8 - 0.02, h / 2 - h * 0.125, 0], e1: [w / 8, 0, 0], e2: [0, 0, d / 2], slope: 1}); return F; }
  if(K.shape === 'stairs'){ const [w, h, d] = s, sw = w / 3, sh = h / 3; for(let i = 0; i < 3; i++) F.push({n: [0, 1, 0], c: [-w / 2 + sw * (i + 0.5), -h / 2 + sh * (i + 1), 0], e1: [sw / 2, 0, 0], e2: [0, 0, d / 2]});
    F.push({n: [0, -1, 0], c: [0, -h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, d / 2]}); return F; }
  if(K.shape === 'table'){ const [w, h] = s; F.push({n: [0, 1, 0], c: [0, h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, 0.13]}); return F; }   /* the sawhorse's top beam is 26 cm wide */
  if(K.shape === 'arch'){ const [w, h, d] = s; F.push({n: [0, 1, 0], c: [0, h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, d / 2]}); return F; }
  if(K.shape === 'lblock'){ const [w, h, d] = s; F.push({n: [0, 1, 0], c: [-w / 4, h / 2, 0], e1: [w / 4, 0, 0], e2: [0, 0, d / 2]}, {n: [0, 1, 0], c: [w / 4, 0, 0], e1: [w / 4, 0, 0], e2: [0, 0, d / 2]},
    {n: [0, -1, 0], c: [0, -h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, d / 2]}, {n: [1, 0, 0], c: [w / 2, -h / 4, 0], e1: [0, h / 4, 0], e2: [0, 0, d / 2]}, {n: [-1, 0, 0], c: [-w / 2, 0, 0], e1: [0, h / 2, 0], e2: [0, 0, d / 2]}); return F; }
  if(K.shape === 'pyr'){ const [a, h] = s, y0 = -h / 4; F.push({n: [0, -1, 0], c: [0, y0, 0], e1: [a / 2, 0, 0], e2: [0, 0, a / 2]}); return F; }   /* c3-st4: origin = the real balance point (h/4 up) · only its base is flat */
  if(K.shape === 'dome'){ const r = s[0], y0 = -3 * r / 8; F.push({n: [0, -1, 0], c: [0, y0, 0], e1: [r * 0.7, 0, 0], e2: [0, 0, r * 0.7]}); return F; }   /* balance point 3r/8 above the flat face */
  if(K.shape === 'seesaw'){ const [w, h, d] = s; F.push({n: [0, 1, 0], c: [0, h / 2, 0], e1: [w / 2, 0, 0], e2: [0, 0, d / 2]}); return F; }   /* the board's top: flat = a step · tipped = a ramp */
  return F; }   /* sphere / cone / egg: nothing to stand on */
/* 🪜 c3-st3d (Aowu 12-19 12:41 "the avatar won't climb" — he leaned planks as ramps): a LONG top face (≥ 60 cm along the slope) tilted up to 38° is a ramp → stepping stones every ~30 cm along it */
const RAMPCOS = 0.788, RAMP_MIN = 0.3, RAMP_SEG = 0.3;
function rampOf(n, c, a, b, pos, id, k){ const sA = Math.abs(a[1]) >= Math.abs(b[1]), sl = sA ? a : b, ot = sA ? b : a, L = Math.hypot(sl[0], sl[1], sl[2]);
  if(L < RAMP_MIN || Math.hypot(ot[0], ot[2]) * 2 < MIN_W) return [];
  const N = Math.max(2, Math.ceil(L * 2 / RAMP_SEG)), out = [];
  for(let i = 0; i < N; i++){ const t = -1 + (2 * i + 1) / N, cx = c[0] + sl[0] * t, cy = c[1] + sl[1] * t, cz = c[2] + sl[2] * t;
    out.push({x: pos[0] + cx, z: pos[2] + cz, y: pos[1] + cy + Math.abs(sl[1]) / N, hx: Math.max(0.05, Math.abs(sl[0]) / N + Math.abs(ot[0])), hz: Math.max(0.05, Math.abs(sl[2]) / N + Math.abs(ot[2])), id: id == null ? -1 : id, k, ramp: true}); }
  return out; }
function topsOf(k, pos, quat, id){ const out = [];
  facesOf(k).forEach(f => { const n = qrot(quat, f.n); if(n[1] < RAMPCOS) return; const c = qrot(quat, f.c), a = qrot(quat, f.e1), b = qrot(quat, f.e2);
    if(n[1] < UPCOS){ out.push(...rampOf(n, c, a, b, pos, id, k)); return; }
    const hx = Math.abs(a[0]) + Math.abs(b[0]), hz = Math.abs(a[2]) + Math.abs(b[2]); if(Math.min(hx, hz) * 2 < MIN_W) return;
    out.push({x: pos[0] + c[0], z: pos[2] + c[2], y: pos[1] + c[1] + (Math.abs(a[1]) + Math.abs(b[1])) * 0.5, hx, hz, id: id == null ? -1 : id, k}); });
  return out; }
/* gap between two rects on the floor plan (0 when they overlap) */
function gap(a, b){ const dx = Math.max(0, Math.abs(a.x - b.x) - a.hx - b.hx), dz = Math.max(0, Math.abs(a.z - b.z) - a.hz - b.hz); return Math.hypot(dx, dz); }
function canStep(a, b){ const dy = b.y - a.y, up = STEP + (a.k === 'spring' && !a.ramp ? SPRING_UP : 0), down = DROP + (b.k === 'cushion' ? CUSHION_DROP : 0); if(dy > up || dy < -down) return false;   /* 🌀🛋️ c3-st4 */ const g = gap(a, b); if(g > JUMP) return false;
  /* a higher top you only reach by its edge must not sit under something (simple: not more than one jump away when also climbing) */
  return !(dy > up * 0.6 && g > JUMP * 0.6); }
/* 🧱 c3-st7 (Aowu 12-23 "recheck Avatar logic for path finder"): the SOLID parts of a block as upright boxes, so the path-finder never climbs through one.
   A leaned block is cut into short slices (one big box would wrongly fill the air beside it) · arch + sawhorse are open underneath */
const HEAD = 0.95, BODY = 0.14, CELL = 0.2;   /* room her body needs above a foothold (m) · her half width on the floor · floor grid */
function partsOf(k){ const K = KINDS[k], s = K.s, B = (x, y, z, w, h, d) => ({c: [x, y, z], h: [w / 2, h / 2, d / 2]});
  if(K.shape === 'cyl') return [B(0, 0, 0, s[0] * 1.7, s[1], s[0] * 1.7)];
  if(K.shape === 'sphere' || K.shape === 'egg'){ const h = s[1] || s[0]; return [B(0, 0, 0, s[0] * 1.4, h * 1.8, s[0] * 1.4)]; }
  if(K.shape === 'cone') return [B(0, -s[1] / 4, 0, s[0] * 1.5, s[1] / 2, s[0] * 1.5), B(0, s[1] / 4, 0, s[0] * 0.6, s[1] / 2, s[0] * 0.6)];
  if(K.shape === 'pyr') return [B(0, 0, 0, s[0] * 0.7, s[1] * 0.5, s[0] * 0.7)];
  if(K.shape === 'dome') return [B(0, 0, 0, s[0] * 1.4, s[0] * 0.75, s[0] * 1.4)];
  const [w, h, d] = s;
  if(K.shape === 'stairs') return [0, 1, 2].map(i => B(-w / 2 + w / 3 * (i + 0.5), -h / 2 + h / 6 * (i + 1), 0, w / 3, h / 3 * (i + 1), d));
  if(K.shape === 'wedge') return [0, 1, 2].map(i => B(-w / 2 + w / 3 * (i + 0.5), -h / 2 + h / 6 * (i + 0.5), 0, w / 3, h / 3 * (i + 0.5), d));
  if(K.shape === 'tri') return [B(0, -h / 4, 0, w * 0.75, h / 2, d), B(0, h / 4, 0, w * 0.25, h / 2, d)];
  if(K.shape === 'lblock') return [B(-w / 4, 0, 0, w / 2, h, d), B(w / 4, -h / 4, 0, w / 2, h / 2, d)];
  if(K.shape === 'table') return [B(0, h / 2 - 0.06, 0, w, 0.12, 0.26)];
  if(K.shape === 'arch') return [B(0, h / 2 - 0.07, 0, w, 0.14, d), B(-w * 0.41, 0, 0, w * 0.18, h, d), B(w * 0.41, 0, 0, w * 0.18, h, d)];
  return [B(0, 0, 0, w, h, d)]; }
function solidsOf(k, pos, quat, id){ const X = [qrot(quat, [1, 0, 0]), qrot(quat, [0, 1, 0]), qrot(quat, [0, 0, 1])], square = X.every(v => Math.max(Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])) > 0.985), out = [];
  partsOf(k).forEach(p => { const L = p.h[0] >= p.h[1] && p.h[0] >= p.h[2] ? 0 : p.h[1] >= p.h[2] ? 1 : 2, n = square ? 1 : Math.max(1, Math.ceil(p.h[L] * 2 / 0.2));
    for(let i = 0; i < n; i++){ const c = p.c.slice(), h = p.h.slice(); h[L] = p.h[L] / n; c[L] += -p.h[L] + h[L] * (2 * i + 1); const w = qrot(quat, c), e = [0, 1, 2].map(a => Math.abs(X[0][a]) * h[0] + Math.abs(X[1][a]) * h[1] + Math.abs(X[2][a]) * h[2]), m = square ? 1 : 0.85;
      const hx = Math.max(0.01, e[0] * m - 0.02), hz = Math.max(0.01, e[2] * m - 0.02); out.push({x0: pos[0] + w[0] - hx, x1: pos[0] + w[0] + hx, y0: pos[1] + w[1] - e[1], y1: pos[1] + w[1] + e[1], z0: pos[2] + w[2] - hz, z1: pos[2] + w[2] + hz, id: id == null ? -1 : id}); } });
  return out; }
const fixedSolid = f => ({x0: f.x - f.hx + 0.02, x1: f.x + f.hx - 0.02, y0: 0, y1: f.y, z0: f.z - f.hz + 0.02, z1: f.z + f.hz - 0.02, id: 'f-' + f.id});
/* 👣 the parts of each top she can really stand on: whatever sits on it (or hangs lower than her head) is cut away; a strip thinner than a foothold is gone */
function openTops(tops, solids){ const out = [];
  tops.forEach(t => { let L = [[t.x - t.hx, t.x + t.hx, t.z - t.hz, t.z + t.hz]], cut = false;
    solids.forEach(s => { if(s.id === t.id || s.y0 > t.y + HEAD || s.y1 < t.y + 0.06) return; const nx = [];
      L.forEach(r => { if(s.x1 <= r[0] || s.x0 >= r[1] || s.z1 <= r[2] || s.z0 >= r[3]){ nx.push(r); return; } cut = true;
        [[r[0], s.x0, r[2], r[3]], [s.x1, r[1], r[2], r[3]], [r[0], r[1], r[2], s.z0], [r[0], r[1], s.z1, r[3]]].forEach(q => { if(q[1] - q[0] >= MIN_W - 0.03 && q[3] - q[2] >= MIN_W - 0.03) nx.push(q); }); });
      L = nx.filter((r, i) => !nx.some((q, j) => j !== i && q[0] <= r[0] && q[1] >= r[1] && q[2] <= r[2] && q[3] >= r[3] && (j < i || q[0] < r[0] || q[1] > r[1] || q[2] < r[2] || q[3] > r[3]))); });
    if(!cut) out.push(t); else L.forEach(r => out.push(Object.assign({}, t, {x: (r[0] + r[1]) / 2, z: (r[2] + r[3]) / 2, hx: (r[1] - r[0]) / 2, hz: (r[3] - r[2]) / 2}))); });
  return out; }
/* 🚶 the open floor as a grid (flat things under 12 cm are stepped over) · wet(x, z) = too deep to walk there */
function floorCells(solids, room, wet){ const nx = Math.floor((room.w - 0.4) / CELL) + 1, nz = Math.floor((room.d - 0.4) / CELL) + 1, x0 = -(nx - 1) * CELL / 2, z0 = -(nz - 1) * CELL / 2, S = solids.filter(s => s.y0 < HEAD && s.y1 > 0.12), at = new Array(nx * nz).fill(null), list = [];
  for(let j = 0; j < nz; j++) for(let i = 0; i < nx; i++){ const x = x0 + i * CELL, z = z0 + j * CELL; if(S.some(s => x > s.x0 - BODY && x < s.x1 + BODY && z > s.z0 - BODY && z < s.z1 + BODY) || (wet && wet(x, z))) continue;
    const c = {x, z, y: 0, hx: CELL / 2, hz: CELL / 2, id: -1, floor: true, i, j}; at[j * nx + i] = c; list.push(c); }
  return {list, nx, nz, x0, z0, get: (i, j) => i < 0 || j < 0 || i >= nx || j >= nz ? null : at[j * nx + i]}; }
function seesFloor(F, a, b){ const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (CELL / 2)); for(let k = 1; k < n; k++){ const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n; if(!F.get(Math.round((x - F.x0) / CELL), Math.round((z - F.z0) / CELL))) return false; } return true; }
const near1 = (v, c, h) => Math.max(c - h, Math.min(c + h, v));
/* the hop from a to b is open: nothing taller than both sides stands in the gap */
function clearHop(a, b, solids){ if(!solids) return true; const mid = (p, ph, q, qh) => { const lo = Math.max(p - ph, q - qh), hi = Math.min(p + ph, q + qh); return lo <= hi ? [(lo + hi) / 2, (lo + hi) / 2] : [near1(q, p, ph), near1(p, q, qh)]; };
  const X = mid(a.x, a.hx, b.x, b.hx), Z = mid(a.z, a.hz, b.z, b.hz); if(Math.hypot(X[1] - X[0], Z[1] - Z[0]) < 0.05) return true; const y = Math.max(a.y, b.y);
  for(let k = 0; k <= 6; k++){ const x = X[0] + (X[1] - X[0]) * k / 6, z = Z[0] + (Z[1] - Z[0]) * k / 6; if(solids.some(s => s.id !== a.id && s.id !== b.id && s.y1 > y + 0.3 && s.y0 < y + HEAD && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1)) return false; }
  return true; }
/* 🧭 the route: from the Avatar's top (or the floor spot) up to the exit sill, fewest hops first. A top under water (more than ankle deep) can still be crossed but not stood on at the end.
   o.solids = nothing in the way of a hop · o.floor = floorCells(): she walks over the floor to steps anywhere in the room (without it: only what is next to her) */
function route(tops, o){ const from = o.from, exit = o.exit, water = o.water || 0, S = o.solids, F = o.floor, all = tops.slice(), T = all.length;
  const sill = {x: exit.x, z: exit.z, y: exit.y, hx: exit.hx, hz: exit.hz, id: -2, exit: true};
  let st = all.findIndex(t => sameTop(t, from)); if(st < 0){ st = all.length; all.push(from); }
  const C0 = all.length; if(F) F.list.forEach((c, i) => { c.n = C0 + i; all.push(c); });
  const N = all.length, prev = new Array(N).fill(-1), D = new Array(N).fill(Infinity), done = new Array(N).fill(false), H = []; let best = st, end = -1;
  const push = (d, i) => { let k = H.length; H.push([d, i]); while(k){ const p = (k - 1) >> 1; if(H[p][0] <= H[k][0]) break; const x = H[p]; H[p] = H[k]; H[k] = x; k = p; } };
  const pop = () => { const r = H[0], l = H.pop(); if(H.length){ H[0] = l; let k = 0; for(;;){ let m = k, a = 2 * k + 1; if(a < H.length && H[a][0] < H[m][0]) m = a; if(a + 1 < H.length && H[a + 1][0] < H[m][0]) m = a + 1; if(m === k) break; const x = H[m]; H[m] = H[k]; H[k] = x; k = m; } } return r; };
  const relax = (i, j, w) => { if(!done[j] && D[i] + w < D[j]){ D[j] = D[i] + w; prev[j] = i; push(D[j], j); } };
  D[st] = 0; push(0, st);
  while(H.length){ const i = pop()[1]; if(done[i]) continue; done[i] = true; const a = all[i], cell = i >= C0;
    if(!cell && score1(a, sill) > score1(all[best], sill)) best = i;
    if(canStep(a, sill) && clearHop(a, sill, S)){ end = i; break; }
    for(let j = 0; j < T; j++) if(!done[j] && canStep(a, all[j]) && clearHop(a, all[j], S)) relax(i, j, 1 + 0.01 * Math.hypot(all[j].x - a.x, all[j].z - a.z));
    if(!F) continue;
    if(cell){ for(let dj = -1; dj <= 1; dj++) for(let di = -1; di <= 1; di++){ if(!di && !dj) continue; const c = F.get(a.i + di, a.j + dj); if(!c || (di && dj && !(F.get(a.i + di, a.j) && F.get(a.i, a.j + dj)))) continue; relax(i, c.n, 0.05 * Math.hypot(di, dj)); } }
    else if(a.floor) F.list.forEach(c => { const d = Math.hypot(c.x - a.x, c.z - a.z); if(d < 0.5) relax(i, c.n, 0.25 * d); });
    else F.list.forEach(c => { if(Math.abs(c.x - a.x) < a.hx + JUMP && Math.abs(c.z - a.z) < a.hz + JUMP && canStep(a, c) && clearHop(a, c, S)) relax(i, c.n, 1.2); }); }
  let path = []; for(let i = end >= 0 ? end : best; i >= 0; i = prev[i]) path.unshift(all[i]);
  if(F){ const P = []; path.forEach(t => { while(t.floor && P.length > 1 && P[P.length - 1].floor && P[P.length - 2].floor && seesFloor(F, P[P.length - 2], t)) P.pop(); P.push(t); }); path = P; }   /* straight walks, no grid zig-zag */
  if(end >= 0) path.push(sill);
  const reach = all[best]; return {ok: end >= 0, path, reach, best: reach, dry: reach ? reach.y > water + 0.05 : false}; }
/* 👟 the route as real moves: walk to the near edge, hop the gap, land just inside the next top (never one long flight from middle to middle) */
function movesOf(path, at){ const out = []; let p = {x: at.x, z: at.z}; const spot = (t, q) => t.ramp || t.floor ? {x: t.x, z: t.z} : {x: near1(q.x, t.x, Math.max(0, t.hx - 0.13)), z: near1(q.z, t.z, Math.max(0, t.hz - 0.13))};
  for(let i = 0; i < path.length; i++){ const t = path[i], nx = path[i + 1]; if(t.exit) break;
    if(i){ const l = spot(t, p); out.push({x: l.x, y: t.y, z: l.z, t}); p = l; }
    if(nx && !t.ramp && !t.floor){ const q = spot(t, {x: near1(p.x, nx.x, nx.hx), z: near1(p.z, nx.z, nx.hz)}); if(Math.hypot(q.x - p.x, q.z - p.z) > 0.15){ out.push({x: q.x, y: t.y, z: q.z, t, walk: true}); p = q; } } }
  return out; }
function walkLen(path){ let d = 0; for(let i = 1; i < path.length; i++) if(path[i].floor && path[i - 1].floor) d += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z); return d; }
const sameTop = (a, b) => a === b || (b && a.id === b.id && Math.abs(a.y - b.y) < 0.05 && Math.abs(a.x - b.x) < 0.05 && Math.abs(a.z - b.z) < 0.05);
const score1 = (a, sill) => a.y * 2 - gap(a, sill) * 0.5;
const FLOOR = (x, z) => ({x, z, y: 0, hx: 0.3, hz: 0.3, id: -1, floor: true});

/* 🏁 score (pitch §3): time left + water height left + fewer blocks moved; rating 1–3 by time */
function par(p){ return Math.round((p.exit.y / 0.45) * 22 + 30); }
function rating(p, secs){ const P = par(p); return secs <= P ? 3 : secs <= P * 1.6 ? 2 : 1; }
function score(p, r){ const left = Math.max(0, p.water.max - (r.water || 0)), P = par(p);
  return (Math.max(50, Math.round(200 + Math.max(0, P * 2 - r.secs) * 4 + left * 150 - (r.used || 0) * 5)) + (r.bonus || 0)) * (p.L.hardcore ? 3 : 1); }   /* 🏅 c3-st5 r.bonus = designs + challenge (bonus()) */
/* ===== 🏅 c3-st5 Grandpa Bo's stamps: design badges + ⭐ challenge cards (pitch §7 · ng-fb2 §E++ "many ways to climb", Aowu 12-16 21:51)
   designsOf(info) reads the escape as it stands at the win: info = {path: route tops (E.route), blocks: [{id, k, x, y, z, bot, top, hx, hz, ax: long axis (world, unit), tilt: long axis° from flat}],
   glues: [[idA, idB | 'wall']], pulled: blocks pulled out from under a pile}. Pure + node-tested (tests/stackit3d.test.mjs). Each design teaches a real structure's name + its 🔬 idea. */
const DESIGNS = [
  {id: 'pyramid', icon: '🔺', name: ['Pyramid steps', 'บันไดพีระมิด'], how: ['A wide bottom row, each row on top smaller', 'แถวล่างกว้าง แถวบนเล็กลงเรื่อย ๆ'], why: ['A wide base is steady: the weight spreads out', 'ฐานกว้างมั่นคง น้ำหนักกระจายออก']},
  {id: 'spiral', icon: '🌀', name: ['Spiral stairs', 'บันไดเวียน'], how: ['Steps that wind around and around as they climb', 'ขั้นบันไดวนรอบตัวขณะไต่ขึ้น'], why: ['Winding saves floor space: lighthouses do it', 'วนขึ้นประหยัดพื้นที่ เหมือนประภาคาร']},
  {id: 'zigzag', icon: '🪜', name: ['Zig-zag ramps', 'ทางลาดซิกแซก'], how: ['Two ramps that turn back the other way', 'ทางลาดสองอันที่เลี้ยวกลับอีกทาง'], why: ['A ramp is a simple machine: less push, longer way', 'ทางลาดเป็นเครื่องกลอย่างง่าย ออกแรงน้อย ทางยาวขึ้น']},
  {id: 'bridge', icon: '🌉', name: ['Bridge', 'สะพาน'], how: ['A long plank or arch with empty space under it', 'แผ่นไม้ยาวหรือซุ้มโค้งที่ใต้ล่างโล่ง'], why: ['A bridge carries you over a gap; arches push the weight to the sides', 'สะพานพาข้ามช่องว่าง ซุ้มโค้งส่งน้ำหนักไปด้านข้าง']},
  {id: 'ziggurat', icon: '🏯', name: ['Step tower', 'หอขั้นบันได'], how: ['Three wide flat terraces, turning as you go up', 'ลานกว้างแบนสามชั้น เลี้ยวขณะขึ้น'], why: ['Terraces: wide floors you can stand on safely', 'ลานขั้นบันได: พื้นกว้างยืนได้ปลอดภัย']},
  {id: 'stones', icon: '🪨', name: ['Stepping stones', 'หินก้าวกระโดด'], how: ['Three hops across gaps between separate blocks', 'กระโดดข้ามช่องว่างระหว่างก้อนที่แยกกันสามครั้ง'], why: ['How far can you jump? Gaps must be shorter', 'กระโดดได้ไกลแค่ไหน ช่องว่างต้องสั้นกว่านั้น']},
  {id: 'wall', icon: '🧗', name: ['Climbing wall', 'ผนังปีนป่าย'], how: ['A glue box stuck up on the wall as a step', 'กล่องกาวติดบนผนังเป็นขั้นบันได'], why: ['Grip: glue holds against gravity', 'แรงยึด: กาวต้านแรงโน้มถ่วง']},
  {id: 'cards', icon: '🃏', name: ['Card house', 'บ้านไพ่'], how: ['Two planks leaning on each other like a tent', 'แผ่นไม้สองแผ่นพิงกันเหมือนเต็นท์'], why: ['Two pushes against each other balance out', 'แรงผลักสองแรงสวนกันจึงสมดุล']},
  {id: 'lever', icon: '⚖️', name: ['Lever lift', 'คานยก'], how: ['An anvil on one end of the seesaw lifts the other end', 'ทั่งบนปลายข้างหนึ่งของไม้กระดกยกอีกปลาย'], why: ['A lever: a heavy push on one side lifts the other', 'คานดีดคานงัด: กดหนักข้างหนึ่ง อีกข้างยกขึ้น']},
  {id: 'balloon', icon: '🎈', name: ['Balloon lift', 'ลูกโป่งยก'], how: ['A balloon stuck to a step on your way out', 'ลูกโป่งติดกับขั้นบันไดบนทางออก'], why: ['A balloon is lighter than air, so it pulls up', 'ลูกโป่งลอยเพราะเบากว่าอากาศ จึงดึงขึ้น']},
  {id: 'jenga', icon: '🪵', name: ['Jenga pull', 'ดึงเจงก้า'], how: ['Pull a block out from under a pile and still escape', 'ดึงก้อนออกจากใต้กอง แล้วยังหนีออกได้'], why: ['Friction holds a pile together, until it doesn’t!', 'แรงเสียดทานยึดกองไว้ จนกว่าจะไม่ไหว']}];
const DESIGN_BONUS = 60, DESIGN_MAX = 3, CARD_BONUS = 150;   /* 🏅 +60 a design (3 at most) · ⭐ a challenge done +150 (before the 💀 ×3) */
const isBlk = t => t && !t.floor && !t.exit && typeof t.id === 'number' && t.id >= 0;
const wrapA = a => { while(a > Math.PI) a -= 2 * Math.PI; while(a < -Math.PI) a += 2 * Math.PI; return a; };
function designsOf(info){ const out = [], path = (info.path || []).filter(t => !t.exit), blk = info.blocks || [], by = {}; blk.forEach(b => { by[b.id] = b; });
  const climb = path.filter(t => !t.floor), rid = [...new Set(climb.filter(isBlk).map(t => t.id))];
  /* 🔺 the blocks under your route: ≥ 3 rows, each row on top sits inside a wider row */
  const touch = (a, b) => Math.abs(a.x - b.x) < a.hx + b.hx + 0.03 && Math.abs(a.z - b.z) < a.hz + b.hz + 0.03 && a.bot < b.top + 0.03 && b.bot < a.top + 0.03;
  const near = blk.filter(b => rid.indexOf(b.id) >= 0), rows = []; for(let i = 0; i < near.length; i++) blk.forEach(b => { if(near.indexOf(b) < 0 && touch(near[i], b)) near.push(b); });   /* the whole pile your route stands on */
  near.slice().sort((a, b) => a.bot - b.bot).forEach(b => { const r = rows.find(r => Math.abs(r.bot - b.bot) < 0.12); if(r) r.l.push(b); else rows.push({bot: b.bot, l: [b]}); });
  const box = l => l.reduce((a, b) => [Math.min(a[0], b.x - b.hx), Math.max(a[1], b.x + b.hx), Math.min(a[2], b.z - b.hz), Math.max(a[3], b.z + b.hz)], [1e9, -1e9, 1e9, -1e9]);
  for(let i = 0; i + 2 < rows.length; i++){ const R3 = rows.slice(i, i + 3); if(R3[0].bot > 0.15 || R3[0].l.length < 2) continue; const bx = R3.map(r => box(r.l)), ar = bx.map(q => (q[1] - q[0]) * (q[3] - q[2]));
    if(R3[0].l.length >= R3[1].l.length && R3[1].l.length >= R3[2].l.length && R3[0].l.length > R3[2].l.length && ar[0] > ar[1] * 1.15 && ar[1] > ar[2] * 1.05
      && [1, 2].every(j => { const lx = bx[j - 1][1] - bx[j - 1][0] >= bx[j - 1][3] - bx[j - 1][2], a = lx ? 0 : 2, b = lx ? 2 : 0;   /* smaller on BOTH ends of the long side (a one-sided staircase is no pyramid) */
        return bx[j][a] > bx[j - 1][a] + 0.15 && bx[j][a + 1] < bx[j - 1][a + 1] - 0.15 && bx[j][b] > bx[j - 1][b] - 0.1 && bx[j][b + 1] < bx[j - 1][b + 1] + 0.1; })){ out.push('pyramid'); break; } }
  /* 🌀 the climb winds ≥ 250° around its middle while it rises */
  const spots = climb.filter((t, i) => !i || Math.hypot(t.x - climb[i - 1].x, t.z - climb[i - 1].z) > 0.12);   /* a tower climbed straight up = one spot */
  if(spots.length >= 5){ const cx = spots.reduce((a, t) => a + t.x, 0) / spots.length, cz = spots.reduce((a, t) => a + t.z, 0) / spots.length; let sw = 0, ok = true, sg = 0;
    for(let i = 1; i < spots.length; i++){ const a = spots[i - 1], b = spots[i]; if(Math.hypot(b.x - cx, b.z - cz) < 0.15 || Math.hypot(a.x - cx, a.z - cz) < 0.15){ ok = false; break; }
      const d = wrapA(Math.atan2(b.z - cz, b.x - cx) - Math.atan2(a.z - cz, a.x - cx)); if(Math.abs(d) > Math.PI * 0.6 || (sg && d * sg < -0.2)){ ok = false; break; } if(Math.abs(d) > 0.2) sg = Math.sign(d); sw += d; }   /* every step turns the same way, never across the middle */
    if(ok && Math.abs(sw) >= 1.4 * Math.PI && climb[climb.length - 1].y - climb[0].y >= 0.8) out.push('spiral'); }
  /* 🪜 two ramps that switch back */
  const rmp = []; climb.forEach(t => { if(!t.ramp) return; const r = rmp[rmp.length - 1]; if(r && r.id === t.id) r.l.push(t); else rmp.push({id: t.id, l: [t]}); });
  const dirs = rmp.filter(r => r.l.length >= 2).map(r => { const a = r.l[0], b = r.l[r.l.length - 1], d = Math.hypot(b.x - a.x, b.z - a.z) || 1; return [(b.x - a.x) / d, (b.z - a.z) / d]; });
  for(let i = 1; i < dirs.length; i++) if(dirs[i][0] * dirs[i - 1][0] + dirs[i][1] * dirs[i - 1][1] < -0.3){ out.push('zigzag'); break; }
  /* 🌉 a long deck high up with nothing under its middle */
  if(climb.some(t => isBlk(t) && !t.ramp && ['bridge', 'plank', 'arch', 'seesaw'].indexOf(t.k) >= 0 && t.y >= 0.4 && (t.k === 'arch' || Math.max(t.hx, t.hz) * 2 >= 1.2)
    && !blk.some(b => b.id !== t.id && Math.abs(b.x - t.x) < b.hx && Math.abs(b.z - t.z) < b.hz && b.top < t.y - 0.05))) out.push('bridge');
  /* 🏯 three wide terraces at different heights + a turn */
  const ter = []; climb.forEach(t => { if(isBlk(t) && !t.ramp && Math.min(t.hx, t.hz) * 2 >= 0.58 && !ter.some(q => Math.abs(q.y - t.y) < 0.25)) ter.push(t); });
  if(ter.length >= 3){ let turn = false; for(let i = 2; i < climb.length; i++){ const a = climb[i - 2], b = climb[i - 1], c = climb[i], u = Math.atan2(b.z - a.z, b.x - a.x), v = Math.atan2(c.z - b.z, c.x - b.x);
      if(Math.hypot(b.x - a.x, b.z - a.z) > 0.1 && Math.hypot(c.x - b.x, c.z - b.z) > 0.1 && Math.abs(wrapA(v - u)) > Math.PI / 3) turn = true; } if(turn) out.push('ziggurat'); }
  /* 🪨 three level-ish hops over gaps between different blocks */
  let hops = 0; for(let i = 1; i < climb.length; i++){ const a = climb[i - 1], b = climb[i]; if(isBlk(a) && isBlk(b) && a.id !== b.id && gap(a, b) >= 0.15 && Math.abs(b.y - a.y) <= 0.3) hops++; } if(hops >= 3) out.push('stones');
  const gl = info.glues || [];
  /* 🧗 a glue box stuck on the wall, up off the floor, that you stand on */
  if(rid.some(id => by[id] && by[id].k === 'sticky' && by[id].bot >= 0.3 && gl.some(g => g[0] === id && g[1] === 'wall'))) out.push('wall');
  /* 🃏 two planks leaning on each other (high ends together, sloping opposite ways), one of them part of your climb or under it */
  const lean = blk.filter(b => ['plank', 'bridge', 'seesaw'].indexOf(b.k) >= 0 && b.tilt >= 15 && b.tilt <= 75 && b.ax), hiEnd = b => { const s = b.ax[1] >= 0 ? 1 : -1, h = b.len / 2; return [b.x + b.ax[0] * h * s, b.y + b.ax[1] * h * s, b.z + b.ax[2] * h * s, b.ax[0] * s, b.ax[2] * s]; };
  for(let i = 0; i < lean.length && out.indexOf('cards') < 0; i++) for(let j = i + 1; j < lean.length; j++){ const a = hiEnd(lean[i]), b = hiEnd(lean[j]);
    if(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.4 && a[3] * b[3] + a[4] * b[4] < -0.3 && (rid.indexOf(lean[i].id) >= 0 || rid.indexOf(lean[j].id) >= 0 || near.indexOf(lean[i]) >= 0 || near.indexOf(lean[j]) >= 0)){ out.push('cards'); break; } }
  /* ⚖️ an anvil sits on a tipped seesaw that is part of your way out */
  if(rid.some(id => { const s = by[id]; return s && s.k === 'seesaw' && s.tilt >= 4 && blk.some(b => (b.k === 'anvil' || E_MATS_IRON(b.k)) && b.y > s.y && Math.hypot(b.x - s.x, b.z - s.z) < s.len / 2 + 0.1 && Math.hypot(b.x - s.x, b.z - s.z) > 0.25); })) out.push('lever');
  /* 🎈 a balloon stuck to (or touching) a block of your way out */
  if(blk.some(b => b.k === 'balloon' && (gl.some(g => (g[0] === b.id && rid.indexOf(g[1]) >= 0) || (g[1] === b.id && rid.indexOf(g[0]) >= 0)) || rid.some(id => by[id] && Math.hypot(by[id].x - b.x, by[id].y - b.y, by[id].z - b.z) < Math.max(by[id].hx, by[id].hz) + 0.35)))) out.push('balloon');
  if((info.pulled || 0) > 0) out.push('jenga');
  return out; }
function E_MATS_IRON(k){ const m = KINDS[k] && KINDS[k].mat; return !!(m && MATS[m] && MATS[m].iron); }
const designBy = id => DESIGNS.find(d => d.id === id);
/* ⭐ Grandpa Bo's challenge cards: one card offered per escape (🌱 Basic: every other room), seeded by the room; taking it is up to you, no loss if you miss */
const CHALLENGES = [
  {id: 'few', icon: '🧱', min: 0, text: n => ['Escape moving only ' + n + ' things', 'หนีออกโดยย้ายของแค่ ' + n + ' ชิ้น'], n: p => [7, 8, 9, 10, 10, 11][p.lvl], met: (s, c) => s.used <= c.n},
  {id: 'dry', icon: '🩴', min: 0, text: () => ['Escape before the danger reaches your knees', 'หนีออกก่อนอันตรายถึงเข่า'], met: s => s.water <= 0.35},
  {id: 'fast', icon: '⏱', min: 0, text: n => ['Escape in ' + Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'), 'หนีออกภายใน ' + Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')], n: p => Math.round(par(p) * 1.2 + (p.water.calm || 0) * 0.5), met: (s, c) => s.secs <= c.n},
  {id: 'pyramid', icon: '🔺', min: 0, design: true},
  {id: 'spiral', icon: '🌀', min: 0, design: true},
  {id: 'zigzag', icon: '🪜', min: 0, design: true},
  {id: 'bridge', icon: '🌉', min: 0, design: true},
  {id: 'stones', icon: '🪨', min: 1, design: true},
  {id: 'ziggurat', icon: '🏯', min: 1, design: true},
  {id: 'tricky', icon: '⚠️', min: 2, text: () => ['Use a tricky thing as a step', 'ใช้ของแปลก ๆ เป็นขั้นบันได'], met: (s, c, info) => (info.path || []).some(t => isBlk(t) && KINDS[t.k] && KINDS[t.k].g === 'trick')},
  {id: 'lever', icon: '⚖️', min: 3, design: true, need: ['seesaw', 'anvil']},
  {id: 'wall', icon: '🧗', min: 3, design: true, need: ['sticky']}];
function challengeFor(p){ const R = rng(((p.seed >>> 0) ^ 0xCA4D5) >>> 0); if(p.lvl === 0 && R() < 0.5) return null;
  const ks = p.blocks.map(b => b.k), list = CHALLENGES.filter(c => c.min <= p.lvl && (!c.need || c.need.every(k => ks.indexOf(k) >= 0))), c = list[Math.floor(R() * list.length)], n = c.n ? c.n(p) : 0, d = c.design && designBy(c.id);
  const text = d ? ['Escape with ' + (/s$/i.test(d.name[0]) ? '' : /^[aeiou]/i.test(d.name[0]) ? 'an ' : 'a ') + d.icon + ' ' + d.name[0].toLowerCase(), 'หนีออกด้วย' + d.icon + ' ' + d.name[1]] : c.text(n);
  return {id: c.id, icon: c.icon, n, text, design: !!c.design, how: d ? d.how : null}; }
function challengeMet(card, sum, info){ if(!card) return false; const c = CHALLENGES.find(x => x.id === card.id); if(!c) return false;
  if(c.design) return (sum.designs || designsOf(info || {})).indexOf(c.id) >= 0; return !!c.met(sum, card, info || {}); }
function bonus(designs, card){ return Math.min(DESIGN_MAX, (designs || []).length) * DESIGN_BONUS + (card ? CARD_BONUS : 0); }
/* 🧪 a plan is fair when the room holds enough to build a staircase to the exit (usable heights ≥ 1.6 × the exit: the bench + cupboard carry the rest) and every block starts inside the room */
function check(p){ const pr = [], room = p.room;
  p.blocks.forEach(b => { if(Math.abs(b.x) > room.w / 2 || Math.abs(b.z) > room.d / 2) pr.push('block ' + b.id + ' outside the room'); if(!KINDS[b.k]) pr.push('unknown kind ' + b.k); });
  const kinds = kindsFor(p.lvl, p.roomId); p.blocks.forEach(b => { if(kinds.indexOf(b.k) < 0) pr.push('kind ' + b.k + ' not on level ' + p.lvl); });
  const steps = p.blocks.filter(b => ['crate', 'brick', 'slab', 'stairs', 'table', 'lblock', 'foam', 'sandbag', 'ice', 'sticky', 'cushion'].indexOf(b.k) >= 0).reduce((a, b) => a + Math.min(KINDS[b.k].s[1] || 0.4, 0.6), 0);
  if(steps < p.exit.y * 1.6) pr.push('not enough to climb: ' + steps.toFixed(2) + ' m of steps for a ' + p.exit.y + ' m exit');
  if(p.water.max >= p.exit.y) pr.push('water would reach the exit');
  return pr; }

window.StackIt3DEngine = {version: 'c3-st7', FREE, FREE_EXTRA, FREE_START, freeKinds, freePlan, DESIGNS, DESIGN_BONUS, DESIGN_MAX, CARD_BONUS, CHALLENGES, designsOf, designBy, challengeFor, challengeMet, bonus, SPRING_UP, CUSHION_DROP, MAGNET_R, GLUE_MAX, BALLOON_POP, TRICKS, SPECIALS, bagOf, STEP, JUMP, DROP, MIN_W, LEVELS, GROUPS, ROOMS, KINDS, MATS, ROOM_WS, DANGERS, STONE_SECS, MELT_SECS, DIG_SECS, SAND_PEAK, HC_FALL, QUESTS, QUEST_PAUSE, QUEST_FAST, QUEST_FAST_SECS, QUEST_LIFE, questPlan, rng, kindsFor, matOf, nameOf, volOf, massOf, plan, waterAt, dangerAt, lavaTouch, meltNear, buried, calmLeft, qrot, facesOf, topsOf, gap, canStep, HEAD, solidsOf, fixedSolid, openTops, floorCells, clearHop, movesOf, walkLen, route, FLOOR, par, rating, score, check};
})();
