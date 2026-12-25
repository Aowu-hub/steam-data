
(function(){
'use strict';
if(typeof window !== 'undefined' && window.StelloreData) return;
/* 🪨 the 7 rocks: the FIRST rock of a world gives its type · glow = what a rock does for the pieces right beside it while it is still a rock */
/* col = the stone itself · lit = its light on the map and on its buttons (st-r6: 7 colours far apart, so nobody mixes two rocks up) */
const ROCKS = {
  tek: {name: 'Tektite', em: '🌑', type: 'atk', col: '#7FB79A', lit: '#12E8B0', glow: 'dmg'}, hyd: {name: 'Metallic Hydrogen', em: '🌀', type: 'mag', col: '#F0E3A8', lit: '#FFE14A', glow: 'speed'},
  oli: {name: 'Olivine', em: '🟢', type: 'dot', col: '#A8D84A', lit: '#8CFF1F', glow: 'sure'}, ice: {name: 'Comet Ice', em: '🧊', type: 'slow', col: '#C4E8F6', lit: '#3FA9FF', glow: 'chill'},
  neu: {name: 'Neutronium', em: '⚫', type: 'aura', col: '#8B8C9C', lit: '#FF3B30', glow: 'reach'}, qua: {name: 'Quasicrystal', em: '🔮', type: 'skill', col: '#C9B6EA', lit: '#B14DFF', glow: 'cast'},
  cho: {name: 'Chondrule', em: '🟠', type: 'sup', col: '#D9A273', lit: '#FF8A1F', glow: 'guard'}};
const TYPES = {atk: {em: '⚔️', name: 'Attack', col: '#7FB79A', box: '#FF7464'}, mag: {em: '✨', name: 'Magic', col: '#F0E3A8', box: '#FFD34A'}, dot: {em: '🦠', name: 'Drain', col: '#A8D84A', box: '#8FE04A'}, slow: {em: '❄️', name: 'Slow', col: '#9FD8F4', box: '#62CCFF'}, aura: {em: '🌀', name: 'Aura', col: '#B6B8D0', box: '#3FE3C2'}, skill: {em: '🎯', name: 'Skill', col: '#C9A6FF', box: '#FF86DC'}, sup: {em: '🛰️', name: 'Support', col: '#F2B27E', box: '#FFA04A'}, copy: {em: '❓', name: 'Mystery', col: '#FFFFFF', box: '#E8ECFF'}};
const GRADES = [null, {name: 'Dust', v: 10}, {name: 'Pebble', v: 20}, {name: 'Chunk', v: 40}, {name: 'Ingot', v: 80}, {name: 'Star-forged', v: 160}, {name: 'Cosmic', v: 320}];
const JOIN = {rock: 1, world: 1.5, star: 2, neb: 2.5, gal: 3.5, form: 4.5};   /* all rocks inside added × this */

/* 🪐 36 worlds: id: [name, type, first rock + 2 more, job, what it does, 🐣 Junior starter] — every set of 3 different rocks is exactly one world */
const WORLDS = {
  mars: ['Mars', 'atk', 'tek hyd oli', 'multi', '3 shots at 3 different targets'],
  mimas: ['Mimas', 'atk', 'tek hyd neu', 'short', 'very strong, but only right next to it', 1],
  rhea: ['Rhea', 'atk', 'tek ice neu', 'long', 'reaches very far, slow heavy shots'],
  hyperion: ['Hyperion', 'atk', 'tek ice cho', 'splash', 'bursts and hits everyone around the target'],
  iapetus: ['Iapetus', 'atk', 'tek oli qua', 'single', 'one strong shot, sometimes double'],
  jupiter: ['Jupiter', 'mag', 'hyd oli neu', 'storm', 'a small storm sits on one spot and keeps zapping'],
  earth: ['Earth', 'mag', 'hyd oli cho', 'burst', 'a wave of light hits everyone near it', 1],
  mercury: ['Mercury', 'mag', 'hyd tek cho', 'beam', 'a thin beam through a whole line'],
  venus: ['Venus', 'mag', 'hyd tek qua', 'melt', 'one target, stronger the longer it holds'],
  neptune: ['Neptune', 'mag', 'hyd ice neu', 'chain', 'zaps jump to 3 more'],
  vesta: ['Vesta', 'dot', 'oli neu cho', 'dust', 'leaves a dust patch that drains whoever walks or flies through'],
  psyche: ['Psyche', 'dot', 'oli neu qua', 'heavy', 'drains slowly but very strongly, best on big ones', 1],
  eros: ['Eros', 'dot', 'oli hyd qua', 'jump', 'the drain jumps to the next one when its Astroling goes home'],
  ceres: ['Ceres', 'dot', 'oli hyd ice', 'wet', 'drains, and makes them wet: Magic does more to them'],
  bennu: ['Bennu', 'dot', 'oli tek cho', 'scatter', 'throws pebbles: a small drain on many'],
  eris: ['Eris', 'slow', 'ice tek hyd', 'line', 'a cold beam slows a whole line'],
  makemake: ['Makemake', 'slow', 'ice tek oli', 'sticky', 'the slow lasts longer', 1],
  deimos: ['Deimos', 'slow', 'ice oli qua', 'lucky', 'small slow, but sometimes stops them for 1 s'],
  charon: ['Charon', 'slow', 'ice neu qua', 'heavy', 'strong slow on one target, pulls flyers low'],
  apophis: ['Apophis', 'slow', 'ice hyd cho', 'wide', 'slows everyone in a big circle'],
  saturn: ['Saturn', 'aura', 'neu qua cho', 'luck', 'towers near it get lucky more often'],
  uranus: ['Uranus', 'aura', 'neu ice cho', 'chill', 'Astrolings near it walk slower', 1],
  europa: ['Europa', 'aura', 'neu oli ice', 'deep', 'drains near it last longer'],
  titan: ['Titan', 'aura', 'neu tek oli', 'reach', 'towers near it reach further'],
  ganymede: ['Ganymede', 'aura', 'neu hyd qua', 'speed', 'towers near it shoot faster'],
  enceladus: ['Enceladus', 'skill', 'qua tek ice', 'single', 'by itself: one huge ice jet on one target · long recharge'],
  triton: ['Triton', 'skill', 'qua hyd ice', 'area', 'by itself: freezes an area for a moment · medium recharge', 1],
  io: ['Io', 'skill', 'qua hyd cho', 'area', 'by itself: a volcano burst in an area · medium recharge'],
  haumea: ['Haumea', 'skill', 'qua oli cho', 'quick', 'by itself: a small burst, ready again very fast'],
  miranda: ['Miranda', 'skill', 'qua tek neu', 'gather', 'by itself: pulls a crowd into one spot · long recharge'],
  pluto: ['Pluto', 'sup', 'cho ice qua', 'hold', 'holds one Astroling in place for 2 s'],
  ryugu: ['Ryugu', 'sup', 'cho tek qua', 'gift', 'one rock in the next crack is 1 grade better', 1],
  phobos: ['Phobos', 'sup', 'cho tek neu', 'push', 'pushes the first Astroling 2 squares back'],
  callisto: ['Callisto', 'sup', 'cho hyd neu', 'buff', 'makes the strongest tower near it stronger'],
  moon: ['The Moon', 'sup', 'cho oli ice', 'light', 'shows hidden ones, more stardust from everyone near it'],
  planetnine: ['Planet Nine', 'copy', '', 'copy', 'copies the strongest world next to it']
};
/* ⭐ 12 stars = 3 fixed worlds, every world in exactly one star · 🌫️ 6 nebulae = 2 fixed stars + any world · 🌌 6 galaxies = its nebula + 1 fixed star + any 2 worlds (all their rocks Ingot or better) */
const STARS = {
  vega: ['Vega', 'makemake triton vesta'],
  altair: ['Altair', 'callisto apophis iapetus'],
  antares: ['Antares', 'rhea ganymede bennu'],
  spica: ['Spica', 'europa eros ryugu'],
  betelgeuse: ['Betelgeuse', 'moon neptune miranda'],
  rigel: ['Rigel', 'hyperion io jupiter'],
  sirius: ['Sirius', 'venus uranus psyche'],
  sun: ['The Sun', 'earth enceladus planetnine'],
  arcturus: ['Arcturus', 'deimos phobos mimas'],
  aldebaran: ['Aldebaran', 'ceres titan pluto'],
  polaris: ['Polaris', 'mercury haumea charon'],
  capella: ['Capella', 'mars eris saturn']
};
const NEBULAE = {   /* pow = the cloud helps every rock, world and star within 8 squares */
  ring: ['Ring Nebula', 'vega altair', {ring: 6}, '❄️ every 6 s a ring pulse: slow, hold, push, in turn'],
  veil: ['Veil Nebula', 'antares spica', {sure: 1}, '🎯 shots from its cloud never miss and go through shells and shields'],
  crab: ['Crab Nebula', 'betelgeuse rigel', {dmg: 0.4}, '💥 every tower in its cloud is 40 % stronger'],
  helix: ['Helix Nebula', 'sirius sun', {reach: 3}, '🔭 every tower in its cloud reaches 3 squares further'],
  butterfly: ['Butterfly Nebula', 'arcturus aldebaran', {guard: 1}, '🛡️ bad effects on the towers in its cloud are blocked'],
  catseye: ['Cat\'s Eye Nebula', 'polaris capella', {speed: 0.3}, '⚡ every tower in its cloud is 30 % faster']
};
const GALAXIES = {
  andromeda: ['Andromeda', 'ring', 'antares', 'every Astroling on the map walks slower'],
  triangulum: ['Triangulum', 'veil', 'betelgeuse', 'every Astroling sent home drops more stardust'],
  sombrero: ['Sombrero', 'crab', 'sirius', 'the first 3 touches of the Core each night bounce off'],
  milkyway: ['Milky Way', 'helix', 'arcturus', 'tunes every Astroling on the map a little, all the time'],
  pinwheel: ['Pinwheel', 'butterfly', 'polaris', 'all your towers shoot faster'],
  whirlpool: ['Whirlpool', 'catseye', 'vega', 'every 20 s it swirls everyone back to their last post']
};

/* 🃏 st-r15 (Aowu 2026-12-24 08:44 "if pop only nebula > galaxy? so some 6 skill"): each Nebula puts one night card into the player's hand; in its Galaxy the same card is stronger. Pairs are [Nebula, Galaxy].
   cd = seconds until it is ready again · aim: 1 = tap a place on the map · r = squares · t = seconds · m = strength of the hit · six = the team card, for a player who has made all six Nebulae in any games: once every `every` nights */
const CARDS = {
  ring: {name: 'Deep Freeze', em: '❄️', c: '#8FE8FF', cd: 40, r: [8, 11], t: [2.5, 3.5], say: 'freezes everyone in its cloud', up: 'a wider cloud that holds them longer'},
  veil: {name: 'Shell Breaker', em: '🎯', c: '#FFB0EC', cd: 35, t: [0, 8], more: 0.25, say: 'breaks every shell and shield on the map', up: 'for 8 seconds they also take 25 % more light'},
  crab: {name: 'Big Blast', em: '💥', c: '#FF9A3A', cd: 40, aim: 1, r: [3, 4.5], m: 12, say: 'one big blast where you tap', up: 'a much wider blast'},
  helix: {name: 'Long Beam', em: '🔭', c: '#7FB8FF', cd: 40, aim: 1, r: [1.2, 2], m: 8, say: 'one long beam across the map, through the place you tap', up: 'a much wider beam'},
  butterfly: {name: 'Wake Up', em: '🛡️', c: '#B6F05A', cd: 35, t: [8, 14], say: 'wakes sleeping towers and guards all of them', up: 'the guard stays longer'},
  catseye: {name: 'Double Time', em: '⚡', c: '#FFD95A', cd: 45, t: [5, 8], say: 'all towers shoot twice as fast for a short time', up: 'it lasts longer'},
  six: {name: 'Six Clouds', em: '🌌', c: '#E2C2FF', every: 5, t: [2, 2], fast: 5, say: 'all six help at once: freeze, open, wake up and shoot fast', up: ''}
};

/* 🌸 the Star Flower, 38 × 42: # = open ground (every square can be built on) · 0 gate · 1–6 magnet posts · F First Light · 7 the Core */
const MAP = {w: 38, h: 42, rows: [
  '.................####.................',
  '...............########...............',
  '..............##########..............',
  '.............#####33#####.............',
  '.............#####33#####.............',
  '............##############............',
  '............##############............',
  '.....#####..##############..#####.....',
  '...################################...',
  '..##################################..',
  '.####################################.',
  '.##11############################55##.',
  '###11############################55###',
  '######################################',
  '######################################',
  '######################################',
  '######################################',
  '.####################################.',
  '..##################################..',
  '...################################...',
  '...00#############FF#############77...',
  '...00#############FF#############77...',
  '...################################...',
  '..##################################..',
  '.####################################.',
  '######################################',
  '######################################',
  '######################################',
  '######################################',
  '###44############################22###',
  '.##44############################22##.',
  '.####################################.',
  '..##################################..',
  '...################################...',
  '.....#####..##############..#####.....',
  '............##############............',
  '............##############............',
  '............######66######............',
  '.............#####66#####.............',
  '..............##########..............',
  '...............########...............',
  '.................####.................'
], stops: ['0', '1', 'F', '2', '3', '4', 'F', '5', '6', 'F', '7'],
  /* 📐 Prisma's chalk plan: 204 walls in building order, two letters a wall (x, y in base 36, then !?$@*%) */
  plan: '4i3i5i6i7i8i9j9kalblcldkdjehdifhghhiijjjkilhmhnhoijmkllkojokimnlhnmmrnqoqpqqqrpsotsnumtnvnwnxnynntmtltktjsishtgtftetdtcsbrgobpbqbocnfnendnmjnnooopoqnrlrmrkqjpknlompiphqgrqlqmqkqjqiqhpgofnfmflfkfjgighfgfffefdfcgbham9n9o9p9q9r9satbucvdvevfvgvhvivjvkvlvmvnvovpvqurtss9haf9gbecdddedfdgdhdidjdkdldmdndodpdqerfsgukujuiuhuluguftesdrcqbpbobnbmblbkbjbibhbgbfbebdbcbbbac9d8e7fhlgkfjelpmfrerdqfpbibjshsisjsksldpsrsqsp7g'};

/* ✨ 12 Astrolings, 3 evolutions each. w = how much calm one needs (Twinkle 1) · sp = × 6 squares a second · n: small, big (a third as many), fly */
const ASTROS = {
  twinkle: {em: '✨', el: 'light', names: ['Twinkle', 'Twin Twinkle', 'Star Cluster'], w: 1, sp: 1, trick: 'comes in big groups', misses: 'its million sisters'},
  comet: {em: '☄️', el: 'water', names: ['Comet Kid', 'Comet Racer', 'Comet Captain'], w: 0.9, sp: 1.4, trick: 'runs fast: Slow helps', misses: 'the long way round the Sun'},
  moonlet: {em: '🌑', el: 'earth', names: ['Moonlet', 'Crater Moon', 'Supermoon'], w: 1.6, sp: 0.9, shell: 1, trick: 'crater shell: Attack does half, use Magic', misses: 'its big planet to look at'},
  meteor: {em: '🌠', el: 'fire', names: ['Meteorling', 'Fireball', 'Bolide'], w: 0.42, sp: 0.5, n: 'fly', land: ['6', '5', '5'], trick: 'flies over your maze, then lands and walks', misses: 'its shower friends'},
  ring: {em: '🪐', el: 'water', names: ['Ringling', 'Double Ring', 'Ring Master'], w: 1.4, sp: 1, shield: [2, 3, 5], trick: 'its ring shields friends: Magic does half', misses: 'spinning, always spinning'},
  nebby: {em: '🌫️', el: 'air', names: ['Nebby', 'Fog Nebby', 'Star Nursery'], w: 1.1, sp: 1, split: ['twinkle', [3, 3, 5], 0.15], trick: 'baby Twinkles jump out of it', misses: 'its cosy fog'},
  aurora: {em: '🌌', el: 'spark', names: ['Aurora Ray', 'Aurora Dancer', 'Aurora Storm'], w: 0.5, sp: 0.5, n: 'fly', dodge: 0.25, trick: 'flies, and 1 plain shot in 4 misses', misses: 'dancing at the poles'},
  eclipsy: {em: '🌗', el: 'air', names: ['Eclipsy', 'Half Eclipse', 'Total Eclipse'], w: 1.2, sp: 1.1, dark: [2, 4, 6], trick: 'cannot be seen in petals 2, 4 and 6', misses: 'its best friend the Moon'},
  rubble: {em: '🪨', el: 'earth', names: ['Rubble', 'Boulder', 'Dwarf Planet'], w: 3.4, sp: 0.7, n: 'big', split: ['pebble', [4, 5, 6], 0.09], trick: 'breaks into quick pebbles', misses: 'being one big pile'},
  sail: {em: '⛵', el: 'light', names: ['Solar Sail', 'Solar Glider', 'Solar Fleet'], w: 0.5, sp: 0.5, n: 'fly', trick: 'sails high over your maze', misses: 'a warm tailwind of light'},
  pup: {em: '🧲', el: 'spark', names: ['Pulsar Pup', 'Pulsar', 'Fast Pulsar'], w: 2, sp: 1, n: 'big', pulse: [4, 3, 2.5], trick: 'every few seconds its friends hop ahead', misses: 'someone to blink back'},
  blink: {em: '🕳️', el: 'fire', names: ['Blink', 'Black Hole', 'Big Gulp'], w: 2.5, sp: 0.9, n: 'big', gulp: [3, 2.5, 2], trick: 'swallows a shot every few seconds: use Drain', misses: 'being hugged without pulling'},
  pebble: {em: '🪨', el: 'earth', names: ['Pebble', 'Pebble', 'Pebble'], w: 0.5, sp: 1.2, trick: '', misses: 'its pile'},
  boss: {em: '👑', names: ['Boss', 'Boss', 'Boss'], w: 1, sp: 0.7, trick: '', misses: 'home'}};
/* 🎬 15 rounds, three times: I → II → III · a string = the main Astroling · 46–49 = the farewell parade */
const ORDER = ['twinkle', 'comet', 'moonlet', 'meteor', '*', 'ring', 'nebby', 'aurora', 'eclipsy', '*', 'rubble', 'sail', 'pup', 'blink', '*'];
const PARADE = {46: ['comet', 'eclipsy', 'twinkle'], 47: ['moonlet', 'ring', 'rubble'], 48: ['blink', 'pup', 'nebby', 'aurora'], 49: ['twinkle', 'comet', 'moonlet', 'ring', 'nebby', 'eclipsy', 'rubble', 'meteor']};
const BOSSES = {5: ['🔮', 'Orb Keeper Flare'], 10: ['🪨', 'Big Rubble'], 15: ['🔮', 'Orb Keeper Geyser'], 20: ['🌫️', 'Mama Nebby'], 25: ['🔮', 'Orb Keeper Quake'], 30: ['☄️', 'Comet Queen'], 35: ['🔮', 'Orb Keeper Sprite'], 40: ['🕳️', 'Hungry Hole'], 45: ['🧲', 'Magnetar'], 50: ['🌟', 'Nova']};
/* who comes instead on the gentle levels (no flyers there; 🌱 only 4 kinds) */
const SWAP = [{meteor: 'comet', aurora: 'comet', sail: 'comet', ring: 'moonlet', nebby: 'twinkle', eclipsy: 'comet', pup: 'moonlet', blink: 'rubble'}, {meteor: 'comet', aurora: 'comet', sail: 'comet'}, {}, {}, {}, {}];

/* 🎚️ 6 levels: only how much calm the Astrolings need (lo rounds 1–25 → hi round 50) and how many charges the Core has */
const LEVELS = [{k: 0, name: 'Basic', em: '🌱', lo: 0.24, hi: 0.6, core: 20, guard: 4}, {k: 1, name: 'Junior', em: '🐣', lo: 0.34, hi: 0.9, core: 15, guard: 4}, {k: 2, name: 'Intermediate', em: '🔦', lo: 0.45, hi: 2.5, core: 12},
  {k: 3, name: 'Hard', em: '⚡', lo: 0.5, hi: 2.9, core: 10}, {k: 4, name: 'Extreme', em: '🌋', lo: 0.5, hi: 2.8, core: 6}, {k: 5, name: 'Hardcore', em: '💀', lo: 0.4, hi: 3, core: 1}];
/* 🔨 crack luck: [up to round, chance of Dust, Pebble, Chunk, Ingot, Star-forged] */
const LUCK = [[3, 100, 0, 0, 0, 0], [7, 80, 20, 0, 0, 0], [12, 60, 30, 10, 0, 0], [18, 45, 33, 17, 5, 0], [25, 32, 33, 23, 10, 2], [32, 22, 30, 28, 15, 5], [40, 14, 25, 32, 20, 9], [99, 8, 20, 32, 26, 14]];
const PRICE = {swap: 15, recrack: 30};

/* 🪤 st-r1: traps lie ON the road, 1 square each (st-r2, Aowu 2026-12-23), bought with stardust between waves (from Intermediate up). A trap opens when you have made ONE of its 2 worlds in this game; three of the same kind and size merge into 1 stronger (st-r13).
   w = its worlds · star = the real star behind it · cd = seconds until it works again · top = how high one stands on it (m) · m = its share of the strength S · c = its two colours · on = built */
const TRAPS = {
  dust: {name: 'Dust Ring', em: '💫', star: 'vega', w: 'venus uranus', cd: 0, top: 0.07, m: 1.5, c: ['#E8CFA0', '#A8CCFF'], say: 'everyone inside wades slowly through warm star dust', more: 'star dust sticks to it: 2 ✨ for everyone who walks through', on: 1},
  spin: {name: 'Spin Pad', em: '🌀', star: 'altair', w: 'earth enceladus', cd: 4, top: 0.13, m: 0.6, c: ['#63C6FF', '#F4FBFF'], say: 'spins them round and throws them 3 squares back', more: 'they land so dizzy that they walk at half speed for a while', on: 1},
  ember: {name: 'Ember Field', em: '🔥', star: 'antares', w: 'deimos mimas', cd: 0, top: 0.1, m: 0.92, c: ['#FF5A2A', '#FFC04A'], say: 'glowing embers warm their feet, and it goes on for 2 seconds after', more: 'the embers jump to everyone close by and glow for 5 seconds', on: 1},
  beam: {name: 'Twin Beam', em: '✖️', star: 'spica', w: 'ceres titan', cd: 1.6, top: 0.1, m: 0.75, c: ['#7FA8FF', '#FF9AD0'], say: 'two beams of light cross and touch everyone between them', more: 'the light jumps on to 2 more who are near', on: 1},
  soot: {name: 'Soot Cloud', em: '🌫️', star: 'betelgeuse', w: 'mercury haumea', cd: 6, top: 0.1, m: 0.3, c: ['#5A4A5E', '#FF8A5A'], say: 'a soft dark cloud: they lose their way and stand still', more: 'the cloud also covers the squares around it', on: 1},
  blaze: {name: 'Blue Blaze', em: '💙', star: 'rigel', w: 'eris mars', cd: 9, top: 0.1, m: 1.5, c: ['#4A8CFF', '#EAF6FF'], say: 'one very strong flash, then it has to fill up again', more: 'a second flash follows right after the first', on: 1},
  pup: {name: 'Pup Snare', em: '🐾', star: 'sirius', w: 'triton makemake', cd: 5, top: 0.1, m: 0.56, c: ['#BFE6FF', '#FFE27A'], say: 'a little star jumps out and holds the fastest one', more: 'two little stars jump out and hold the two fastest', on: 1},
  gate: {name: 'Flare Gate', em: '⛩️', star: 'sun', w: 'callisto apophis', cd: 0, top: 0.1, m: 1, c: ['#FFB52E', '#FFF3C2'], say: 'a gate of light: everyone who walks through is touched', more: 'crusts and shields melt away in it', on: 1},
  stream: {name: 'Star Stream', em: '🌊', star: 'arcturus', w: 'ganymede rhea', cd: 1.7, top: 0.1, m: 0.3, c: ['#3FD9C8', '#FFD98A'], say: 'a stream that carries them slowly back', more: 'the water is icy: they stay slow after it', on: 1},
  bull: {name: "Bull's Eye", em: '🎯', star: 'aldebaran', w: 'europa ryugu', cd: 0, top: 0.1, m: 1.2, c: ['#FF6A5A', '#FFF1D6'], say: 'marks them: the next light that lands counts double', more: 'the mark counts for the next two lights', on: 1},
  compass: {name: 'Compass Trap', em: '🧭', star: 'polaris', w: 'moon miranda', cd: 7, top: 0.1, m: 0.3, c: ['#FFD23E', '#4A5FC8'], say: 'turns them round: they walk back for 2 seconds', more: 'it also turns those on the squares around it', on: 1},
  goat: {name: 'Goat Bounce', em: '🐐', star: 'capella', w: 'io hyperion', cd: 3, top: 0.13, m: 0.7, c: ['#8FE06A', '#FFF3C2'], say: 'bounces walkers up and brings flyers down low', more: 'when they land, everyone close by feels it too', on: 1}};
/* 🪤 st-r13 (Aowu 2026-12-24 09:21 "trap can merge into stronger ones when land 3 of the same"): 3 of the same kind and size become 1 stronger. lv = small 1 · big 3 · special 5 (the 3D models' sizes), special ones have a second trick (`more`).
   price = the first of a kind, more = what each next one of that kind costs on top · max = small ones in one special, more of a kind there never are · S = strength (a Dust rock is 10) · coin = ✨ a walker leaves in a special Dust Ring · near = how far the special ones reach (squares) */
const TRAP = {from: 2, price: 90, more: 30, max: 9, need: 3, size: {1: 'Small', 3: 'Big', 5: 'Special'}, worth: {1: 1, 3: 3, 5: 9}, coin: 2, near: 1.6, S: [0, 60, 170, 440, 1100, 2500], move: 15, back: 0.5};
/* 👑 one trick a boss, always shown before it happens (tell = seconds of warning). It can make towers sleepy, never break them. k = what it does · r = how far (squares) · t = how long (s) */
const TRICKS = {
  'Orb Keeper Flare': {k: 'sleep', em: '🔥', first: 3, every: 8, tell: 1.15, r: 7, t: 3, c: ['#FF7A28', '#FFE0A0'], say: 'It breathes in, then puffs: the nearest tower gets sleepy for 3 seconds'},
  'Big Rubble': {k: 'split', em: '🪨', first: 4, every: 15, tell: 1.2, r: 0, t: 5, n: 3, share: 0.03, c: ['#C8A078', '#F0E0C8'], say: 'It falls into pieces. Send the little ones home before they roll back!'},
  'Orb Keeper Geyser': {k: 'jet', em: '💧', first: 3.5, every: 9, tell: 1.1, r: 5, t: 1, c: ['#4AB8FF', '#E8FAFF'], say: 'A water jet carries it 5 squares ahead: look for the ring where it lands'},
  'Mama Nebby': {k: 'babies', em: '🌫️', first: 4, every: 10, tell: 1.2, r: 0, t: 1, n: 3, share: 0.03, max: 9, c: ['#C79AE8', '#FFE6FA'], say: 'It makes 3 baby Twinkles'},
  'Orb Keeper Quake': {k: 'shake', em: '🪨', first: 3.5, every: 9, tell: 1.2, r: 5, t: 1.8, c: ['#D99A4A', '#FFE2A8'], say: 'It stamps: every tower inside the ring stops for a moment'},
  'Comet Queen': {k: 'haste', em: '☄️', first: 3, every: 9, tell: 1, r: 9, t: 3.5, f: 1.45, c: ['#8FE4FF', '#FFFFFF'], say: 'Its ice tail makes everyone near it slide faster'},
  'Orb Keeper Sprite': {k: 'blink', em: '⚡', first: 3, every: 8, tell: 0.9, r: 4, t: 0.7, c: ['#FF5A7A', '#C8E0FF'], say: 'It blinks 4 squares ahead: look for the ring'},
  'Orb Keeper Redspot': {k: 'eat', em: '🌬️', first: 3.5, every: 9, tell: 1.1, r: 3.6, t: 2.2, wind: 1, c: ['#FF9A6A', '#8AF0C8'], say: 'A spinning wind bends every shot near it away. Beams, drains and traps still work'},
  'Orb Keeper Glint': {k: 'bright', em: '☀️', first: 3.5, every: 9, tell: 1.2, r: 6, t: 3, c: ['#FFF6C0', '#FFFFFF'], say: 'So bright that the towers near it work at half speed'},
  'Hungry Hole': {k: 'eat', em: '🕳️', first: 3.5, every: 9, tell: 1.1, r: 3.2, t: 2.6, c: ['#A050FF', '#FFC86A'], say: 'It opens wide and swallows every shot near it. Beams, drains and traps still work'},
  Magnetar: {k: 'magnet', em: '🧲', first: 3.5, every: 9, tell: 1.2, r: 7, t: 2, n: 3, f: 1.8, c: ['#FF4A6A', '#5A8CFF'], say: 'It pulls the others along, and 3 metal towers get sleepy'},
  Nova: {k: 'bright', em: '🌟', first: 3.5, every: 9, tell: 1.3, r: 9, t: 3.5, c: ['#FFE27A', '#FFFFFF'], say: 'So bright that the towers near it blink and work at half speed'},
  /* 🌌 st-r19, the Guardians. drink: share = how much of its calm one whole sip takes back, cut = what every hit takes off the sip · reach: near = its ring on the way, r = the ring while it reaches, slow = [at the gate, at the Core] */
  Sagi: {k: 'drink', em: '🌌', first: 4, every: 10, tell: 1.2, r: 0, t: 3, share: 0.12, cut: 0.12, c: ['#FFC23E', '#8A5CFF'], say: 'It drinks its calm back. Every hit while it drinks makes the sip smaller!'},
  Andra: {k: 'reach', em: '🌌', first: 5, every: 11, tell: 1.2, r: 8, near: 5, t: 3.5, slow: [0.1, 0.55], c: ['#FF9A4A', '#8FD8FF'], say: 'The closer it comes, the slower the towers near it work. Help it home early, far from the Core!'},
  /* weak = how much of the light its empty middle feels · star = the towers its circling star looks at (half a corner, one round in `turn` seconds) · n = stardust it borrows each time, back = what it adds when it is home */
  Hollow: {k: 'steal', em: '🌌', first: 5, every: 9, tell: 1.2, r: 0, t: 1.2, n: 8, max: 40, back: 20, weak: 0.5, star: 1.6, half: 1.05, turn: 7, c: ['#6FB8FF', '#C8ECFF'], say: 'Its middle is empty: half of your light is lost. The towers its little star looks at hit best!'},
  Brim: {k: 'turn', em: '🌌', first: 7, every: 9, tell: 1.4, r: 0, t: 3.5, c: ['#FF5A4A', '#FFB08A'], say: 'Its ring stops plain shots from the front. Shoot from behind, or use beams, drains and traps!'},
  Whizz: {k: 'whirl', em: '🌌', first: 5, every: 10, tell: 1.2, r: 7, near: 4, t: 3.5, f: 1.35, c: ['#4FE08A', '#D0FFC8'], say: 'Everybody near it walks faster. Slow it down, or help the others home first!'},
  /* big = its part of the calm, the little one has the rest · rest = how long the first one waits for its friend · wake = how calm it still is when the friend comes too late */
  Duo: {k: 'dance', em: '🌌', first: 6, every: 9, tell: 1.2, r: 4, t: 0.7, big: 0.62, rest: 10, wake: 0.5, c: ['#B07AF0', '#F0D0FF'], say: 'Two friends! Help both home within 10 seconds, or the first one wakes up again.'},
  /* 🌠 st-r20, the Cosmos. lamp: r = how far its light reaches, t = seconds for one whole turn, nap = how long a tower sleeps after the light touched it · peek: t = how long it can be seen when it peeks out, show = how long splash, a trap or Light keeps it visible */
  Beacon: {k: 'lamp', em: '🔆', first: 5, every: 11, tell: 1.4, r: 9, t: 6, nap: 3, c: ['#FF6A6A', '#FFD0C0'], say: 'Its lamp turns round once. A tower in the light gets sleepy for 3 seconds. Keep strong towers on two sides!'},
  Umbra: {k: 'peek', em: '👀', first: 3, every: 8, tell: 1, r: 0, t: 3, show: 2.5, c: ['#4FF0AE', '#D8FFEC'], say: 'You only see the light bend. It peeks out for a moment; splash, traps and Light keep it in sight!'},
  /* st-r21. brick: n = stones on each of the two sides (one hit from that side takes one), weak = what still comes through · hungry: a light counts whole when it comes together with n - 1 others within `win` seconds, more = how many while its mouth is wide open · change: right = extra for the matching element, gift = its calm for each colour matched the first time, all = extra once all 6 are lit · tie: n crystals, gem = calm of one next to its own */
  Rampa: {k: 'brick', em: '🧱', first: 4, every: 11, tell: 1.3, r: 0, t: 7, n: 3, weak: 0.2, daze: 1.5, c: ['#FF9A4A', '#FFD9A8'], say: 'It builds a wall round itself. Hit it from two sides, and the wall falls down!'},
  Nil: {k: 'hungry', em: '🌀', first: 5, every: 10, tell: 1.2, r: 0, t: 4, win: 0.8, n: 2, more: 4, weak: 0.25, c: ['#5FB8E8', '#D0F0FF'], say: 'It swallows a light that comes alone. Let many towers shine on it together!'},
  Omni: {k: 'change', em: '🌈', first: 5, every: 6, tell: 1, r: 0, t: 1, right: 1.25, gift: 0.04, all: 1.5, c: ['#FFC23E', '#FFF0B0'], say: 'It goes through all 6 elements. Use the element that beats it, and that colour stays lit!', plain: 'It goes through all 6 colours. Every light helps it, so keep shining!'},
  Strand: {k: 'tie', em: '🕸️', first: 5, every: 9, tell: 1.3, r: 9, t: 3, n: 4, gem: 0.08, c: ['#B07AF0', '#F0D0FF'], say: 'Four crystals hold it. Calm them first: every crystal that is left ties up a tower for 3 seconds!'}};
/* 🌌 st-r19 the Galaxy Guardians (Drive `Stellore — bosses.md` §4 + `cosmic forms.md` §3, Aowu 2026-12-24 16:09). A galaxy you make wakes its Guardian, and it walks in the next night that has no boss of its own. Each one turns your galaxy's own power around.
   pair = the two grade VI rocks its cosmic form will need (Olivine fits every pair) · title = what you are called after you helped it home · up = [the galaxy's power before, once awake] · on = built */
const GUARDS = {
  milkyway: {name: 'Sagi', who: 'the quiet black hole', pair: ['hyd', 'neu'], title: 'Friend of Sagi', up: [0.004, 0.006], more: 'it tunes everyone half as much again', on: 1},
  andromeda: {name: 'Andra', who: 'the one who is coming closer', pair: ['cho', 'ice'], title: 'Friend of Andra', up: [0.82, 0.76], more: 'every Astroling walks slower still', on: 1},
  triangulum: {name: 'Hollow', who: 'the one with an empty middle', pair: ['ice', 'hyd'], title: 'Friend of Hollow', up: [1.5, 1.8], more: 'even more stardust', on: 1},
  sombrero: {name: 'Brim', who: 'the great ring', pair: ['neu', 'tek'], title: 'Friend of Brim', up: [3, 4], more: '4 touches of the Core bounce off', on: 1},
  pinwheel: {name: 'Whizz', who: 'the lopsided spinner', pair: ['tek', 'qua'], title: 'Friend of Whizz', up: [0.25, 0.32], more: 'your towers shoot faster still', on: 1},
  whirlpool: {name: 'Duo', who: 'the big and the little dancer', pair: ['qua', 'cho'], title: 'Friend of Duo', up: [20, 16], more: 'it swirls them back every 16 s', on: 1}},
  /* share = its calm next to the whole night's · joker = the rock that fits every pair · g = the grade of the gift rocks · core / dust = the helper card */
  /* 🌠 st-r20 (Drive `Stellore — cosmic forms.md` §4 + §5): a galaxy + its pair of Cosmic rocks (GUARDS pair, Olivine fits every place) = a cosmic form, one in a game. It keeps all the galaxy had. The next free night the board floats in open space and its Cosmos comes alone.
     gal = its galaxy · m = strength, turn = seconds for a round (quasar) · r = how wide the ring round the Core is, back = squares (halo) · who = its Cosmos · c = its colours · sky = the new sky you win · on = built
     st-r21: m + n = how much of a hit goes along the threads, and to how many (web) · at = squares before the Core, t = how long the wall stands (wall) · every / r / t = the pull (void) · half = the share of each Nebula (universe) */
  FORMS = {
  quasar: {name: 'Quasar', gal: 'sombrero', em: '🔆', turn: 12, m: 0.25, say: 'a beam of light turns over the whole map, once in 12 seconds', who: 'Beacon', is: 'the lost lighthouse', c: ['#FF6A6A', '#FFD0C0'], sky: 'Lighthouse Sky', on: 1},
  halo: {name: 'Dark Halo', gal: 'pinwheel', em: '💫', r: 7, back: 20, say: 'an unseen ring lies round the Core: it turns every Astroling back once', who: 'Umbra', is: 'the one nobody sees', c: ['#4FF0AE', '#D8FFEC'], sky: 'Shadow Sky', on: 1},
  web: {name: 'Cosmic Web', gal: 'whirlpool', em: '🕸️', m: 0.25, n: 2, win: 1.5, say: 'threads join all your towers: a hit from one also reaches, at a quarter, those the others shine on', who: 'Strand', is: 'the tied one', c: ['#B07AF0', '#F0D0FF'], sky: 'Thread Sky', on: 1},
  wall: {name: 'Cosmic Wall', gal: 'andromeda', em: '🧱', at: 5, t: 6, say: 'once a night a wall of light closes the road: everybody at it walks the last lap again', who: 'Rampa', is: 'the great builder', c: ['#FF9A4A', '#FFD9A8'], sky: 'Amber Sky', on: 1},
  void: {name: 'Cosmic Void', gal: 'triangulum', em: '🕳️', first: 6, every: 20, r: 6, t: 2, say: 'every 20 seconds it pulls a wide circle of Astrolings into one spot for 2 seconds', who: 'Nil', is: 'the lonely one', c: ['#5FB8E8', '#D0F0FF'], sky: 'Quiet Sky', on: 1},
  universe: {name: 'Universe', gal: 'milkyway', em: '♾️', half: 0.5, say: 'the help of all six Nebulae, at half strength, on the whole map', who: 'Omni', is: 'the one who is everything', c: ['#FFC23E', '#FFF0B0'], sky: 'Golden Sky', on: 1}},
  COSMO = {share: 1.5, em: '🌠'},
  GUARD = {share: 0.34, em: '🌌', joker: 'oli', g: 6, core: 5, dust: 200};

/* 🔮 st-r2: the 6 elements (Drive `Stellore — elements.md`, Aowu's OK 2026-12-22 22:44). The rocks decide WHAT a tower does, the element WHICH Astrolings it is good against + a small extra on every hit.
   beats = the element it calms best · c = its two colours · x = the extra, for kids */
const ELEMS = {
  fire: {name: 'Heat', em: '🔥', beats: 'earth', c: ['#FF7A28', '#FFD27A'], x: 'keeps warming for 3 seconds'},
  water: {name: 'Water', em: '💧', beats: 'fire', c: ['#3FA8FF', '#D8F4FF'], x: 'makes them wet: a little slower, and sparks jump between wet ones'},
  earth: {name: 'Earth', em: '🪨', beats: 'spark', c: ['#A3AE4E', '#FFE2A8'], x: 'cracks shells'},
  air: {name: 'Air', em: '🌬️', beats: 'light', c: ['#8AF0C8', '#F0FFFA'], x: 'full hits on flyers, and a tiny push back'},
  spark: {name: 'Spark', em: '⚡', beats: 'water', c: ['#FFE24A', '#D8A0FF'], x: 'jumps to 1 more'},
  light: {name: 'Light', em: '☀️', beats: 'air', c: ['#FFF6C0', '#FFD23E'], x: 'shows hidden ones, reaches 1 square further'}};
/* ⚖️ the Calm Wheel by level: [right element, wrong element] · null = no elements there · places = how many orbs a tower can hold · level = +25 % for each more orb of the same element */
const WHEEL = [null, [1.25, 1], [1.5, 0.75], [2, 0.5], [2, 0.5], [2, 0.5]], ORB = {places: {world: 1, star: 2, neb: 2, gal: 3}, lv: 0.25, max: 3, dust: 60, gifts: [10, 20, 30, 40], turn: 0.75},
  /* 🎁 st-r16: the big boss of night n leaves one rock of grade g, of the kind you choose. It stays without using one of your two keeps */
  FORGED = {n: 20, g: 5};
/* 🔮 which Keeper brings which element, and who the big bosses are kin to */
const KEEPERS = {fire: 'Orb Keeper Flare', water: 'Orb Keeper Geyser', earth: 'Orb Keeper Quake', air: 'Orb Keeper Redspot', spark: 'Orb Keeper Sprite', light: 'Orb Keeper Glint'},
  BOSS_EL = {'Big Rubble': 'earth', 'Mama Nebby': 'air', 'Comet Queen': 'water', 'Hungry Hole': 'fire', Magnetar: 'spark', Nova: 'light'}; for(const e in KEEPERS) BOSS_EL[KEEPERS[e]] = e;
/* ⚗️ two different orbs in one tower = a reaction on top of its job. cd = seconds between · m = its share of the tower's strength · a = how wide (squares)
   k: zone (a patch on the road for t seconds) · strike (once, on everyone in it) · split (n of them) · chain (jumps n times) · line (a long beam) · grow (stronger the longer it holds one) · near (helps the towers beside it, all the time) */
const REACT = {
  'fire+water': {name: 'Steam', em: '♨️', k: 'zone', cd: 6, a: 1.8, t: 3, m: 0.25, s: 0.35, say: 'a warm cloud on the road: everyone in it walks slower'},
  'earth+fire': {name: 'Magma', em: '🌋', k: 'zone', cd: 6, a: 1.5, t: 4, m: 0.6, say: 'a hot patch on the road'},
  'air+fire': {name: 'Updraft', em: '🎈', k: 'strike', cd: 5, a: 2.2, m: 0.5, fly: 1, say: 'warm air: flyers come down low, and it helps them twice as much'},
  'fire+light': {name: 'Sun Lens', em: '🔆', k: 'grow', cd: 1, a: 0, m: 0.5, say: 'one bright spot that grows as long as it holds the same one'},
  'fire+spark': {name: 'Plasma', em: '🟣', k: 'strike', cd: 3, a: 1.2, m: 0.55, any: 1, say: 'a ball that is right for every element'},
  'earth+water': {name: 'Mud', em: '🟫', k: 'zone', cd: 7, a: 2, t: 4, m: 0.05, s: 0.5, say: 'a big puddle of mud: very slow'},
  'air+water': {name: 'Rain Cloud', em: '🌧️', k: 'zone', cd: 6, a: 2.6, t: 4, m: 0.25, s: 0.2, wet: 1, say: 'rain on a wide patch: everyone gets wet'},
  'light+water': {name: 'Rainbow Prism', em: '🌈', k: 'split', cd: 2.5, n: 7, m: 0.14, say: 'one beam splits into 7'},
  'spark+water': {name: 'Conductor', em: '🔌', k: 'chain', cd: 3, n: 5, m: 0.2, wet: 1, say: 'jumps through a crowd, and further when they are wet'},
  'air+earth': {name: 'Sandstorm', em: '🏜️', k: 'strike', cd: 8, a: 1.8, m: 0.2, turn: 1, say: 'they lose the road and walk back for 1 second'},
  'earth+light': {name: 'Crystal Grow', em: '💎', k: 'near', a: 1.5, dmg: 0.2, say: 'the towers beside it get 20 % stronger'},
  'earth+spark': {name: 'Magnet', em: '🧲', k: 'strike', cd: 5, a: 2.5, m: 0.3, strip: 1, say: 'pulls shells and shields off'},
  'air+light': {name: 'Mirage', em: '🫥', k: 'strike', cd: 11, a: 2.5, m: 0.1, back: 3, say: 'a post that is not there: they walk 3 squares back'},
  'air+spark': {name: 'Lightning', em: '🌩️', k: 'strike', cd: 3.5, a: 1.4, m: 0.7, rnd: 1, say: 'big strikes, you never know where'},
  'light+spark': {name: 'Laser', em: '🔦', k: 'line', cd: 3, a: 4, m: 0.45, say: 'one long straight beam'}};
/* 🌠 st-r16: a galaxy holds 3 orbs. These three sets are legends: one new reaction instead of the pairs. Any other three = their pairs take turns, each comes back after ORB.turn × its cd.
   roll = goes along the road towards them, v squares a second · fan = n straight beams, half = how wide it opens · quake = a strike that leaves a hot patch for t seconds */
const TRIPLE = {
  'fire+spark+water': {name: 'Steam Engine', em: '🚂', k: 'roll', cd: 9, a: 1.5, t: 6, v: 3.5, m: 0.5, s: 0.45, wet: 1, say: 'your three orbs drive down the road like a train: everyone it meets gets warm, wet and slow'},
  'light+spark+water': {name: 'Prism Cannon', em: '🎇', k: 'fan', cd: 4, a: 4, n: 7, half: 0.65, m: 0.5, say: '7 long beams in 7 colours open like a fan'},
  'air+earth+fire': {name: 'Volcano', em: '🗻', k: 'quake', cd: 7, a: 2.4, t: 4, m: 0.7, fly: 1, back: 1.5, say: 'a warm mountain pops up: it pushes them back, brings flyers low and leaves a hot patch'}};

/* 🌈 st-r8: Cosmic Weather (Drive `Stellore — bosses.md` §6c, Aowu's OK 2026-12-22 22:38 + 2026-12-24 00:49). A Keeper leaves you its orb, so its element is loose in the sky: until the next Keeper every Astroling carries a little of it.
   key = the Keeper's element · pic = its chalk sign · k = the number that does it · say = for kids · c = its sky (deep, light) · the element that beats it hits `calm` stronger
   SKY by level: [how strong, how many weathers stay together]. The same Keeper again = one step stronger (step 2 = ×1.5, step 3 = ×2) */
const SKIES = {
  fire: {pic: 'M7 20c-2.500-3 2.500-5 0-8s2.500-5 0-8M12.500 20c-2.500-3 2.500-5 0-8s2.500-5 0-8M18 20c-2.500-3 2.500-5 0-8s2.500-5 0-8', name: 'Heat Wave', em: '🌡️', k: 0.1, say: 'they walk 10 % faster', c: ['#5A1E12', '#FF8A3A']},
  water: {pic: 'M7 15a4 4 0 0 1-.500-8 5.500 5.500 0 0 1 10.500-1 4.500 4.500 0 0 1 .500 9M8 18l-1 3M12.500 17l-1 4M17 18l-1 3', name: 'Star Rain', em: '🌧️', k: 0.25, say: 'they are slippery: slowing them works a quarter less', c: ['#0E2A52', '#5FC0FF']},
  earth: {pic: 'M4 17l2-5 5-1 3 4-2 4-6 .500zM14 8l3-3 3 2-.500 4-4 .500zM18.500 16v.100M8 6v.100M17 20v.100', name: 'Stone Dust', em: '🪨', k: 3, say: 'a crust of dust takes the first 3 hits', c: ['#3B2A16', '#DDB26E']},
  air: {pic: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2', name: 'Big Wind', em: '🌪️', k: 0.1, say: '1 plain shot in 10 is blown away', c: ['#0F3A34', '#9AF2D2']},
  spark: {pic: 'M7 13a4 4 0 0 1-.500-8 5.500 5.500 0 0 1 10.500-1 4.500 4.500 0 0 1 .500 9M13 10l-3 5h4l-3 6', name: 'Spark Storm', em: '🌩️', k: 2, say: 'half calm, they blink 2 squares ahead, once', c: ['#2C1650', '#D8A0FF']},
  light: {pic: 'M12 8a4 4 0 1 0 .100 0M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19', name: 'Bright Haze', em: '🌟', k: 0.08, say: 'a thin shield of light that comes back once', c: ['#4B3A6B', '#FFEFC4']}};
const SKY = {calm: 0.25, step: 0.5, max: 3, by: [[0, 1], [0.5, 1], [1, 1], [1, 2], [1, 6], [1, 6]]};

/* 🎓 st-r9 Star School (Aowu 2026-12-22 22:51): a big boss you help home teaches the next Astrolings one skill. Only the good students learn it (they wear a little cap); flyers, bosses and babies never go to school.
   GRADE by level: [how many of them learn, from which night one can know 2 skills, only these skills] · no Astroling is ever quicker than TOP squares a second, the violet mist aside */
const SCHOOL = {10: 'roll', 20: 'sister', 30: 'trail', 40: 'swallow', 45: 'pull'};
/* ease = a student needs this share of the calm: the time it wins on the road is given back, so a lesson makes a night different, not longer */
const SKILLS = {
  roll: {name: 'Roll', em: '🎳', by: 'Big Rubble', c: '#E2B36B', ease: 0.84, beat: [3, 6, 4], k: 4 / 3, say: 'walks for 3 seconds, rolls quickly for 6, then rests for 4'},
  sister: {name: 'Call a sister', em: '👯', by: 'Mama Nebby', c: '#F0B8FF', ease: 0.9, share: 0.15, out: 1, say: 'calls one baby Twinkle when it is half calm'},
  trail: {name: 'Ice trail', em: '❄️', by: 'Comet Queen', c: '#9CE4FF', ease: 0.94, at: [0.22, 0.6], t: 3, len: 5, k: 1.25, say: 'leaves ice behind it twice on the way, and the others slide on it'},
  swallow: {name: 'Swallow', em: '🕳️', by: 'Hungry Hole', c: '#FF9A5A', ease: 0.96, say: 'swallows the first trap it steps on, so that trap does nothing to it'},
  pull: {name: 'Pull', em: '🧲', by: 'Magnetar', c: '#8FA8FF', ease: 0.94, at: 0.4, t: 3, n: 2, r: 9, k: 1.4, say: 'takes 2 friends along for 3 seconds, once'}};
const GRADE = {by: [[0.1, 99, ['roll']], [0.25, 99], [0.5, 99], [0.5, 31], [0.67, 21], [0.67, 21]], top: 9, dust: 1.25};

/* ⭐ st-r11: the player's own star skills (Aowu 2026-12-24 "passive skill is ok"). Every level gives its best 1–3 stars, 18 in all; step 1, 2, 3 of a skill cost 1, 2, 3 stars. They work by themselves, never on Hardcore */
const MINE = {
  core: {name: 'Warm Core', c: '#FF9A6A', v: [0, 1, 2, 3], say: v => '+' + v + ' light' + (v > 1 ? 's' : '') + ' in the Core', tip: 'The Core starts with more lights.'},
  dust: {name: 'Full Pockets', c: '#FFD34A', v: [0, 30, 60, 100], say: v => v + ' stardust at the start', tip: 'You start with stardust in your pockets.'},
  look: {name: 'Second Look', c: '#7FD0FF', v: [0, 1, 2, 4], say: v => v + ' free New rocks', tip: 'Some of your New rocks cost nothing.'},
  spark: {name: 'Quick Spark', c: '#FF86DC', v: [0, 0.1, 0.2, 0.3], say: v => 'ready ' + Math.round(v * 100) + ' % sooner', tip: 'Your night cards and your skill moons are ready again sooner.'},
  trap: {name: 'Trap Friend', c: '#8FE04A', v: [0, 0.1, 0.2, 0.3], say: v => 'traps cost ' + Math.round(v * 100) + ' % less', tip: 'Traps cost less stardust. Traps come from Intermediate up.'},
  teach: {name: 'Good Teacher', c: '#C9A6FF', v: [0, 0.25, 0.5, 1], say: v => '+' + Math.round(v * 100) + ' % stardust from caps', tip: 'Astrolings with a school cap leave more stardust.'},
  dew: {name: 'First Light Drop', c: '#FFF0B8', v: [0, 0.02, 0.04, 0.06], say: v => Math.round(v * 100) + ' % chance', tip: 'When someone walks past First Light, a drop of light may fall. Towers near it, and Stars in line with it, get twice as strong for 8 seconds.'},
  luck: {name: 'Lucky Crack', c: '#FF9FA8', v: [0, 0.2, 0.35, 0.5], say: v => Math.round(v * 100) + ' % a try', tip: 'A button on every new rock. Pay stardust, and the rock may turn one grade better, up to Star-forged. One try a rock.'},
  pick: {name: 'My Rock', c: '#6FE0C8', v: [0, 0.2, 0.35, 0.5], say: v => Math.round(v * 100) + ' % a try', tip: 'A button on every new rock. Pay stardust, and the rock may turn into the kind you choose here. One try a rock.'}}, MINE_COST = [0, 1, 3, 6],
  /* 🌅 First Light Drop: t = seconds, dmg = how much stronger (1 = twice), r = squares round First Light; star towers in its rows and columns get it from anywhere */
  DEW = {t: 8, dmg: 1, r: 4},
  /* 🔨 Lucky Crack and My Rock are paid by the player, one try a rock: price = base + night */
  CHARM = {base: 8, night: 1};
/* 🏠 st-r14: every Cosmos gate is the home of one big boss, the parent of 2 kinds (Aowu 2026-12-24 09:32 + 09:35 "Yes, build it"). A child that walks through its own parent's gate gets help, and so do its brothers and sisters close by; then the gate rests.
   k = what the help does · v = how much of it (see homes() in the engine) · say = for kids · c = the gate's colour. Each child is helped once a night.
   HOMES: rest = seconds until the gate can help again · near = squares · by level = how strong (0 = no help there) */
const HOME = {
  1: {by: 'Magnetar', em: '🧲', kids: ['pup', 'aurora'], k: 'hop', v: 2, c: '#FF5A66', say: 'hop 2 squares ahead'},
  2: {by: 'Mama Nebby', em: '🌫️', kids: ['nebby', 'eclipsy'], k: 'fog', v: 2, c: '#2FC48A', say: 'hide in fog for 2 seconds'},
  3: {by: 'Hungry Hole', em: '🕳️', kids: ['blink', 'meteor'], k: 'gulp', v: 2, c: '#B07AF0', say: 'swallow the next 2 shots'},
  4: {by: 'Big Rubble', em: '🪨', kids: ['moonlet', 'rubble'], k: 'crust', v: 3, c: '#F5822A', say: 'get a stone crust that takes 3 hits'},
  5: {by: 'Comet Queen', em: '☄️', kids: ['comet', 'ring'], k: 'run', v: 0.25, t: 4, c: '#4DB8FF', say: 'run 25 % faster for 4 seconds'},
  6: {by: 'Nova', em: '🌟', kids: ['twinkle', 'sail'], k: 'haze', v: 0.12, c: '#FFCB2E', say: 'get a thin shield of light'}}, HOMES = {rest: 20, near: 3, by: [0, 0.5, 1, 1, 1, 1]};
/* 🌑 st-r22 the two secrets (Aowu's plan 2026-12-24 15:47 "ok"). NINE: when all six Guardians are home (over many games) Planet Nine plays hide and seek on ordinary nights: t = seconds it peeks out, rest = seconds between two peeks, need = hellos until it comes out, dust = its present.
   FIRST: when all six Cosmos are home, First Light walks the road alone on the next free night. Towers do not shine on it, they light the road: v = squares a second on lit road, slow = how it feels its way in the dark after `wait` seconds, r = how far a tap lights the road, cool = seconds between two taps, reach = how far a tower lights at least */
const NINE = {first: 5, t: 9, rest: 5, need: 3, dust: 300, em: '🌑', name: 'Planet Nine', c: ['#8C9BFF', '#DDE4FF']},
  FIRST = {v: 9, slow: 1.6, wait: 5, r: 4, cool: 0.8, reach: 4, em: '🌅', name: 'First Light', sky: 'First Sky', c: ['#FFE08A', '#FFFFFF']};
const API = {NINE, FIRST, FORMS, COSMO, GUARDS, GUARD, CARDS, HOME, HOMES, MINE, MINE_COST, DEW, CHARM, SCHOOL, SKILLS, GRADE, SKIES, SKY, ELEMS, WHEEL, ORB, FORGED, KEEPERS, BOSS_EL, REACT, TRIPLE, TRAPS, TRAP, TRICKS, ROCKS, TYPES, GRADES, JOIN, WORLDS, STARS, NEBULAE, GALAXIES, MAP, ASTROS, ORDER, PARADE, BOSSES, SWAP, LEVELS, LUCK, PRICE, ROUNDS: 50, CRACK: 5, KEEP: 2, MIASMA: 180};
if(typeof window !== 'undefined') window.StelloreData = API;
})();
