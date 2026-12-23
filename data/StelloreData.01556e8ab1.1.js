
(function(){
'use strict';
if(typeof window !== 'undefined' && window.StelloreData) return;
/* 🪨 the 7 rocks: the FIRST rock of a world gives its type · glow = what a rock does for the pieces right beside it while it is still a rock */
const ROCKS = {
  tek: {name: 'Tektite', em: '🌑', type: 'atk', col: '#7FB79A', glow: 'dmg'}, hyd: {name: 'Metallic Hydrogen', em: '🌀', type: 'mag', col: '#F0E3A8', glow: 'speed'},
  oli: {name: 'Olivine', em: '🟢', type: 'dot', col: '#A8D84A', glow: 'sure'}, ice: {name: 'Comet Ice', em: '🧊', type: 'slow', col: '#C4E8F6', glow: 'chill'},
  neu: {name: 'Neutronium', em: '⚫', type: 'aura', col: '#8B8C9C', glow: 'reach'}, qua: {name: 'Quasicrystal', em: '🔮', type: 'skill', col: '#C9B6EA', glow: 'cast'},
  cho: {name: 'Chondrule', em: '🟠', type: 'sup', col: '#D9A273', glow: 'guard'}};
const TYPES = {atk: {em: '⚔️', name: 'Attack', col: '#7FB79A'}, mag: {em: '✨', name: 'Magic', col: '#F0E3A8'}, dot: {em: '🦠', name: 'Drain', col: '#A8D84A'}, slow: {em: '❄️', name: 'Slow', col: '#9FD8F4'}, aura: {em: '🌀', name: 'Aura', col: '#B6B8D0'}, skill: {em: '🎯', name: 'Skill', col: '#C9A6FF'}, sup: {em: '🛰️', name: 'Support', col: '#F2B27E'}, copy: {em: '❓', name: 'Mystery', col: '#FFFFFF'}};
const GRADES = [null, {name: 'Dust', v: 10}, {name: 'Pebble', v: 20}, {name: 'Chunk', v: 40}, {name: 'Ingot', v: 80}, {name: 'Star-forged', v: 160}, {name: 'Cosmic', v: 320}];
const JOIN = {rock: 1, world: 1.5, star: 2, neb: 2.5, gal: 3.5};   /* all rocks inside added × this */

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
  enceladus: ['Enceladus', 'skill', 'qua tek ice', 'single', 'tap: one huge ice jet on one target · long recharge'],
  triton: ['Triton', 'skill', 'qua hyd ice', 'area', 'tap: freezes an area for a moment · medium recharge', 1],
  io: ['Io', 'skill', 'qua hyd cho', 'area', 'tap: a volcano burst in an area · medium recharge'],
  haumea: ['Haumea', 'skill', 'qua oli cho', 'quick', 'tap: a small burst, ready again very fast'],
  miranda: ['Miranda', 'skill', 'qua tek neu', 'gather', 'tap: pulls a crowd into one spot · long recharge'],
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
  twinkle: {em: '✨', names: ['Twinkle', 'Twin Twinkle', 'Star Cluster'], w: 1, sp: 1, trick: 'comes in big groups', misses: 'its million sisters'},
  comet: {em: '☄️', names: ['Comet Kid', 'Comet Racer', 'Comet Captain'], w: 0.9, sp: 1.4, trick: 'runs fast: Slow helps', misses: 'the long way round the Sun'},
  moonlet: {em: '🌑', names: ['Moonlet', 'Crater Moon', 'Supermoon'], w: 1.6, sp: 0.9, shell: 1, trick: 'crater shell: Attack does half, use Magic', misses: 'its big planet to look at'},
  meteor: {em: '🌠', names: ['Meteorling', 'Fireball', 'Bolide'], w: 0.42, sp: 0.5, n: 'fly', land: ['6', '5', '5'], trick: 'flies over your maze, then lands and walks', misses: 'its shower friends'},
  ring: {em: '🪐', names: ['Ringling', 'Double Ring', 'Ring Master'], w: 1.4, sp: 1, shield: [2, 3, 5], trick: 'its ring shields friends: Magic does half', misses: 'spinning, always spinning'},
  nebby: {em: '🌫️', names: ['Nebby', 'Fog Nebby', 'Star Nursery'], w: 1.1, sp: 1, split: ['twinkle', [3, 3, 5], 0.15], trick: 'baby Twinkles jump out of it', misses: 'its cosy fog'},
  aurora: {em: '🌌', names: ['Aurora Ray', 'Aurora Dancer', 'Aurora Storm'], w: 0.5, sp: 0.5, n: 'fly', dodge: 0.25, trick: 'flies, and 1 plain shot in 4 misses', misses: 'dancing at the poles'},
  eclipsy: {em: '🌗', names: ['Eclipsy', 'Half Eclipse', 'Total Eclipse'], w: 1.2, sp: 1.1, dark: [2, 4, 6], trick: 'cannot be seen in petals 2, 4 and 6', misses: 'its best friend the Moon'},
  rubble: {em: '🪨', names: ['Rubble', 'Boulder', 'Dwarf Planet'], w: 3.4, sp: 0.7, n: 'big', split: ['pebble', [4, 5, 6], 0.09], trick: 'breaks into quick pebbles', misses: 'being one big pile'},
  sail: {em: '⛵', names: ['Solar Sail', 'Solar Glider', 'Solar Fleet'], w: 0.5, sp: 0.5, n: 'fly', trick: 'sails high over your maze', misses: 'a warm tailwind of light'},
  pup: {em: '🧲', names: ['Pulsar Pup', 'Pulsar', 'Fast Pulsar'], w: 2, sp: 1, n: 'big', pulse: [4, 3, 2.5], trick: 'every few seconds its friends hop ahead', misses: 'someone to blink back'},
  blink: {em: '🕳️', names: ['Blink', 'Black Hole', 'Big Gulp'], w: 2.5, sp: 0.9, n: 'big', gulp: [3, 2.5, 2], trick: 'swallows a shot every few seconds: use Drain', misses: 'being hugged without pulling'},
  pebble: {em: '🪨', names: ['Pebble', 'Pebble', 'Pebble'], w: 0.5, sp: 1.2, trick: '', misses: 'its pile'},
  boss: {em: '👑', names: ['Boss', 'Boss', 'Boss'], w: 1, sp: 0.7, trick: '', misses: 'home'}};
/* 🎬 15 rounds, three times: I → II → III · a string = the main Astroling · 46–49 = the farewell parade */
const ORDER = ['twinkle', 'comet', 'moonlet', 'meteor', '*', 'ring', 'nebby', 'aurora', 'eclipsy', '*', 'rubble', 'sail', 'pup', 'blink', '*'];
const PARADE = {46: ['comet', 'eclipsy', 'twinkle'], 47: ['moonlet', 'ring', 'rubble'], 48: ['blink', 'pup', 'nebby', 'aurora'], 49: ['twinkle', 'comet', 'moonlet', 'ring', 'nebby', 'eclipsy', 'rubble', 'meteor']};
const BOSSES = {5: ['🔮', 'Orb Keeper Flare'], 10: ['🪨', 'Big Rubble'], 15: ['🔮', 'Orb Keeper Geyser'], 20: ['🌫️', 'Mama Nebby'], 25: ['🔮', 'Orb Keeper Quake'], 30: ['☄️', 'Comet Queen'], 35: ['🔮', 'Orb Keeper Sprite'], 40: ['🕳️', 'Hungry Hole'], 45: ['🧲', 'Magnetar'], 50: ['🌟', 'Nova']};
/* who comes instead on the gentle levels (no flyers there; 🌱 only 4 kinds) */
const SWAP = [{meteor: 'comet', aurora: 'comet', sail: 'comet', ring: 'moonlet', nebby: 'twinkle', eclipsy: 'comet', pup: 'moonlet', blink: 'rubble'}, {meteor: 'comet', aurora: 'comet', sail: 'comet'}, {}, {}, {}, {}];

/* 🎚️ 6 levels: only how much calm the Astrolings need (lo rounds 1–25 → hi round 50) and how many charges the Core has */
const LEVELS = [{k: 0, name: 'Basic', em: '🌱', lo: 0.24, hi: 0.6, core: 20, guard: 4}, {k: 1, name: 'Junior', em: '🐣', lo: 0.34, hi: 0.9, core: 15, guard: 4}, {k: 2, name: 'Intermediate', em: '🔦', lo: 0.45, hi: 1.3, core: 12},
  {k: 3, name: 'Hard', em: '⚡', lo: 0.5, hi: 1.45, core: 10}, {k: 4, name: 'Extreme', em: '🌋', lo: 0.5, hi: 1.6, core: 6}, {k: 5, name: 'Hardcore', em: '💀', lo: 0.4, hi: 1.7, core: 1}];
/* 🔨 crack luck: [up to round, chance of Dust, Pebble, Chunk, Ingot, Star-forged] */
const LUCK = [[3, 100, 0, 0, 0, 0], [7, 80, 20, 0, 0, 0], [12, 60, 30, 10, 0, 0], [18, 45, 33, 17, 5, 0], [25, 32, 33, 23, 10, 2], [32, 22, 30, 28, 15, 5], [40, 14, 25, 32, 20, 9], [99, 8, 20, 32, 26, 14]];
const PRICE = {swap: 15, recrack: 30};

const API = {ROCKS, TYPES, GRADES, JOIN, WORLDS, STARS, NEBULAE, GALAXIES, MAP, ASTROS, ORDER, PARADE, BOSSES, SWAP, LEVELS, LUCK, PRICE, ROUNDS: 50, CRACK: 5, KEEP: 2, MIASMA: 180};
if(typeof window !== 'undefined') window.StelloreData = API;
})();
