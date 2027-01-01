
(function(){
'use strict';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(str){ let h = 2166136261; for(const c of String(str)){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ⚪🟢🔵🟡🌀 tiers (pitch §2 "Random but fair") — spots = photos to fill the page gauge · weight = draw weight % · shy = how far they hear / see you */
const TIERS = {
  common:    {k: 'common',    em: '⚪', name: 'Common',    spots: 2, weight: 50, shy: 1},
  uncommon:  {k: 'uncommon',  em: '🟢', name: 'Uncommon',  spots: 3, weight: 27, shy: 1.3},
  rare:      {k: 'rare',      em: '🔵', name: 'Rare',      spots: 4, weight: 15, shy: 1.6},
  legendary: {k: 'legendary', em: '🟡', name: 'Legendary', spots: 5, weight: 6,  shy: 2},
  mystical:  {k: 'mystical',  em: '🌀', name: 'Mystical',  spots: 5, weight: 2,  shy: 2.5, legend: true}
};
/* 🗺️ sizes (pitch §2) — m = walkable side in metres · out = creatures out at once · pool = species in the draw · mult = score × */
const SIZES = {
  s:  {k: 's',  name: 'S',  m: 100, min: 5,  out: 8,  pool: 8,  mult: 1},
  m:  {k: 'm',  name: 'M',  m: 160, min: 10, out: 14, pool: 12, mult: 1.25},
  l:  {k: 'l',  name: 'L',  m: 240, min: 15, out: 20, pool: 16, mult: 1.5},
  xl: {k: 'xl', name: 'XL', m: 360, min: 25, out: 28, pool: 99, mult: 2}
};
/* 🎚️ the 3 ways to explore (cs-r6, Aowu 2026-12-23 16:33: no more Basic … Hardcore; photos are unlimited in all of them; the player always presses the shutter)
   show = % of the body that must show · hints 2 = the compass points all the time + calls, 1 = a rustle now and then, 0 = nothing · pace = how fast the animals move · roam = seconds [from, to] between two walks of their own
   · scare 'step' = a loud step makes it move on calmly, 'away' = it flees · all = every animal of the map is out, day and night ones together */
const LEVELS = [
  {k: 'guided',  em: '🧭', name: 'Guided Walk',     show: 25, hints: 2, pace: 0.6,  roam: [14, 20], scare: 'step', times: ['day', 'dusk'],          mult: 1, tapGo: true},
  {k: 'tracker', em: '🐾', name: 'Tracker',         show: 35, hints: 1, pace: 1,    roam: [8, 14],  scare: 'away', times: ['day', 'dusk', 'night'], mult: 1.5},
  {k: 'wild',    em: '🌿', name: 'Wild Rainforest', show: 35, hints: 0, pace: 1.25, roam: [6, 12],  scare: 'away', times: ['dusk', 'night'],        mult: 2.5, all: true}
];
const GOALS = [3, 6, 10];   /* ⭐ · ⭐⭐ · ⭐⭐⭐ = photos of one trip; the trip goes on as long as the player likes */
/* 📏 cs-r12 (Aowu 2026-12-25 20:56 "middle 5 - 6 · big maybe 2 - 3"): CREW = animals out at once [small, middle, big] · MIX = how the first kinds of a walk are shared out by size (o.bulk(id) → 0 small · 1 middle · 2 big) */
const CREW = {s: [9, 5, 2], m: [14, 6, 3]}, MIX = {s: {small: 4, big: 1}, m: {small: 6, big: 2}, wild: {small: 7, big: 2}};
/* 🔁 cs-r12 (20:56 "make it random too? so in one run can meet all"): seconds between two changes: a kind the player has met leaves unseen, a new one takes its place */
const TURN = [28, 24, 20];
/* 🎯 cs-r12: how far from the player each size lives [nearest, farthest, too far = it moves to a place nearer to you while nobody looks] */
const RING = {tiny: [4, 12, 18], small: [6, 20, 27], mid: [10, 26, 36], big: [16, 40, 60]};
const WILD = 14;   /* 🌿 kinds out at once in Wild Rainforest (cs-r9: more would be too much for a phone) */
const tripStars = n => GOALS.filter(g => n >= g).length;
/* 🔊 moves (pitch §0b + 🧍 body moves) — r = noise ring radius in metres (before the tier's shy ×) · see = how far you are seen · spd m/s */
const MOVES = {
  lie:     {k: 'lie',     em: '🛌', r: 0,  see: 3,  spd: 0},
  crawl:   {k: 'crawl',   em: '🐛', r: 0.8,see: 4,  spd: 0.5},
  crouch:  {k: 'crouch',  em: '🧎', r: 1.8,see: 6,  spd: 1},
  wade:    {k: 'wade',    em: '💦', r: 5,  see: 12, spd: 1.2},   /* 🏞️ cs-m2a: through knee-deep water */
  float:   {k: 'float',   em: '🏊', r: 1,  see: 7,  spd: 0},     /* 🏊 cs-r13a: treading water · a quiet stroke · a fast splashy one · below */
  swim:    {k: 'swim',    em: '🏊', r: 2.5,see: 9,  spd: 0.75},
  crawlswim: {k: 'crawlswim', em: '🏊', r: 10, see: 17, spd: 1.6},
  dive:    {k: 'dive',    em: '🤿', r: 0.8,see: 4,  spd: 0.95},
  tiptoe:  {k: 'tiptoe',  em: '🐾', r: 2.5,see: 9,  spd: 1.2},
  walk:    {k: 'walk',    em: '🚶', r: 4,  see: 14, spd: 2.2},
  run:     {k: 'run',     em: '🏃', r: 11, see: 18, spd: 5},
  jump:    {k: 'jump',    em: '🦘', r: 6,  see: 16, spd: 2.2},
  climb:   {k: 'climb',   em: '🧗', r: 2.5,see: 10, spd: 0},
  paddle:  {k: 'paddle',  em: '🛶', r: 4.5,  see: 12, spd: 2.4},   /* 🛶 cs-m2b: the blade splashes a little */
  glide:   {k: 'glide',   em: '🛶', r: 1.2,  see: 8, spd: 0},     /* the boat goes on by itself, nearly silent */
  drift:   {k: 'drift',   em: '🛶', r: 0,  see: 6, spd: 0},
  camel:   {k: 'camel',   em: '🐪', r: 5,  see: 14, spd: 3.62},   /* 🐪 cs-m7b: soft feet, no engine · standing still under you */
  chukudu: {k: 'chukudu', em: '🛴', r: 3.5, see: 14, spd: 6},   /* 🛴 cs-m9j: wooden wheels, no motor */
  beetle:  {k: 'beetle',  em: '🪲', r: 19, see: 23, spd: 10},   /* 🪲 cs-m10a: a steam car, it puffs · parked it is nearly silent */
  beetleStill: {k: 'beetleStill', em: '🪲', r: 2, see: 11, spd: 0},
  chukuduStill: {k: 'chukuduStill', em: '🛴', r: 1, see: 9, spd: 0},
  sled:    {k: 'sled',    em: '🛷', r: 13, see: 20, spd: 5.2},   /* 🛷 cs-w1: six dogs, everybody hears them · they stand still */
  sledStill: {k: 'sledStill', em: '🛷', r: 2.5, see: 11, spd: 0},
  camelStill: {k: 'camelStill', em: '🐪', r: 1, see: 9, spd: 0},
  jeepOff: {k: 'jeepOff', em: '🔑', r: 1,  see: 12, spd: 0},
  jeep:    {k: 'jeep',    em: '🚙', r: 22, see: 24, spd: 9}
};
/* 🌍 map types (pitch §3 · R1 = 🌴 Rainforest; 🏞️ River + 🌊 Ocean arrive in B2 / B3). night = only out at dusk / night · rain = more often in rain */
const MAPS = {
  river: {k: 'river', em: '🏞️', name: 'River & Pond', rides: ['foot', 'boat'], species: [
    {id: 'ricefrog', tier: 'common', em: '🐸', name: "Rice field frog", card: 'V-1_1_rice-frog'},
    {id: 'mudskipper', tier: 'common', em: '🐟', name: "Mudskipper", card: 'V-1_2_mudskipper'},
    {id: 'skimmer', tier: 'common', em: '🪰', name: "Scarlet skimmer", card: 'V-1_3_scarlet-skimmer'},
    {id: 'waterstrider', tier: 'common', em: '🦟', name: "Water strider", card: 'V-1_4_water-strider'},
    {id: 'kingfisher', tier: 'uncommon', em: '🐦', name: "Common kingfisher", card: 'V-1_5_common-kingfisher'},
    {id: 'bettafish', tier: 'uncommon', em: '🐠', name: "Siamese fighting fish", card: 'V-1_6_siamese-fighting-fish'},
    {id: 'watermonitor', tier: 'uncommon', em: '🦎', name: "Water monitor", card: 'V-1_7_water-monitor'},
    {id: 'ricecrab', tier: 'common', em: '🦀', name: "Rice field crab", card: 'V-1_8_rice-field-crab'},
    {id: 'waterbug', tier: 'uncommon', em: '🪲', name: "Giant water bug", card: 'V-1_9_giant-water-bug'},
    {id: 'otter', tier: 'rare', em: '🦦', name: "Smooth-coated otter", card: 'V-2_1_otter'},
    {id: 'featherback', tier: 'rare', em: '🐟', name: "Clown featherback", night: true, card: 'V-2_2_clown-featherback'},
    {id: 'crocodile', tier: 'rare', em: '🐊', name: "Siamese crocodile", card: 'V-2_3_siamese-crocodile'},
    {id: 'boxturtle', tier: 'rare', em: '🐢', name: "Amboina box turtle", card: 'V-2_4_amboina-box-turtle'},
    {id: 'fishowl', tier: 'uncommon', em: '🦉', name: "Brown fish owl", night: true, card: 'V-5_1_brown-fish-owl'},
    {id: 'nightheron', tier: 'common', em: '🐦', name: "Black-crowned night heron", night: true, card: 'V-5_2_black-crowned-night-heron'},
    {id: 'swampeel', tier: 'common', em: '🐍', name: "Asian swamp eel", night: true, card: 'V-5_3_asian-swamp-eel'},
    {id: 'snailturtle', tier: 'uncommon', em: '🐢', name: "Malayan snail-eating turtle", night: true, card: 'V-5_4_malayan-snail-eating-turtle'},
    {id: 'watersnake', tier: 'common', em: '🐍', name: "Puff-faced water snake", night: true, card: 'V-5_5_puff-faced-water-snake'},
    {id: 'walkingcatfish', tier: 'common', em: '🐟', name: "Walking catfish", rain: true, card: 'V-5_6_walking-catfish'},
    {id: 'pufferfish', tier: 'uncommon', em: '🐡', name: "Freshwater pufferfish", card: 'V-5_7_freshwater-pufferfish'},
    {id: 'fishingspider', tier: 'common', em: '🕷️', name: "Fishing spider", card: 'V-5_8_fishing-spider'},
    {id: 'darter', tier: 'uncommon', em: '🐦', name: "Oriental darter", card: 'V-5_9_oriental-darter'},
    {id: 'openbill', tier: 'uncommon', em: '🐦', name: "Asian openbill", card: 'V-3_1_asian-openbill'},
    {id: 'whistlingduck', tier: 'common', em: '🦆', name: "Lesser whistling duck", card: 'V-3_2_lesser-whistling-duck'},
    {id: 'archerfish', tier: 'uncommon', em: '🐟', name: "Banded archerfish", card: 'V-3_3_archerfish'},
    {id: 'climbingperch', tier: 'common', em: '🐟', name: "Climbing perch", card: 'V-3_4_climbing-perch'},
    {id: 'snakehead', tier: 'uncommon', em: '🐟', name: "Striped snakehead", card: 'V-3_5_striped-snakehead'},
    {id: 'riverprawn', tier: 'uncommon', em: '🦐', name: "Giant river prawn", card: 'V-3_6_giant-river-prawn'},
    {id: 'applesnail', tier: 'common', em: '🐌', name: "Golden apple snail", night: true, card: 'V-3_7_golden-apple-snail'},
    {id: 'toad', tier: 'common', em: '🐸', name: "Asian common toad", night: true, card: 'V-3_8_asian-common-toad'},
    {id: 'damselfly', tier: 'common', em: '🪰', name: "Blue damselfly", card: 'V-3_9_blue-damselfly'},
    {id: 'fishingcat', tier: 'rare', em: '🐈', name: "Fishing cat", card: 'V-4_1_fishing-cat'},
    {id: 'saruscrane', tier: 'rare', em: '🐦', name: "Sarus crane", card: 'V-4_2_sarus-crane'},
    {id: 'softshell', tier: 'rare', em: '🐢', name: "Cantor's giant softshell turtle", card: 'V-4_3_cantors-giant-softshell-turtle'},
    {id: 'tigerfish', tier: 'rare', em: '🐠', name: "Siamese tigerfish", card: 'V-4_4_siamese-tigerfish'},
    {id: 'hairynoseotter', tier: 'rare', em: '🦦', name: "Hairy-nosed otter", card: 'V-6_1_hairy-nosed-otter'},
    {id: 'wingedduck', tier: 'rare', em: '🦆', name: "White-winged duck", night: true, card: 'V-6_2_white-winged-duck'},
    {id: 'paintedterrapin', tier: 'rare', em: '🐢', name: "Painted terrapin", card: 'V-6_3_painted-terrapin'},
    {id: 'clawedotter', tier: 'rare', em: '🦦', name: "Asian small-clawed otter", card: 'V-6_4_asian-small-clawed-otter'},
    {id: 'macaque', tier: 'common', em: '🐒', name: "Crab-eating macaque", card: 'N-1_3_crab-eating-macaque'},   /* cs-r13e: six more by the river */
    {id: 'fiddlercrab', tier: 'common', em: '🦀', name: "Fiddler crab", card: 'N-1_1_fiddler-crab'},
    {id: 'mudsnake', tier: 'uncommon', em: '🐍', name: "Dog-faced water snake", night: true, card: 'N-1_9_dog-faced-water-snake'},
    {id: 'brahminykite', tier: 'rare', em: '🪶', name: "Brahminy kite", card: 'N-2_4_brahminy-kite'},
    {id: 'giantcarp', tier: 'legendary', em: '🐟', name: "Siamese giant carp", card: 'L-6_2_siamese-giant-carp'},
    {id: 'giantstingray', tier: 'legendary', em: '🥏', name: "Giant freshwater stingray", card: 'L-4_2_giant-freshwater-stingray'},
    {id: 'mekongcatfish', tier: 'legendary', em: '🐟', name: "Mekong giant catfish", card: 'L-2_1_mekong-giant-catfish'},   /* cs-m5a: the three river legends */
    {id: 'irrawaddydolphin', tier: 'legendary', em: '🐬', name: "Irrawaddy dolphin", over: 12, card: 'L-1_2_irrawaddy-dolphin'},
    {id: 'phayanaga', tier: 'mystical', em: '🐉', name: "Phaya Naga (legend)", night: true, forms: 4, card: 'M-1_1_phaya-naga'},
    {id: 'fireeel', tier: 'uncommon', em: '🐟', name: "Fire eel", card: 'V-7_1_fire-eel'},
    {id: 'frogmouthcatfish', tier: 'uncommon', em: '🐟', name: "Frogmouth catfish", card: 'V-7_2_frogmouth-catfish'},
    {id: 'glasscatfish', tier: 'uncommon', em: '🐟', name: "Glass catfish", card: 'V-7_3_glass-catfish'},
    {id: 'halfbeak', tier: 'common', em: '🐟', name: "Wrestling halfbeak", card: 'V-7_4_wrestling-halfbeak'},
    {id: 'croaker', tier: 'uncommon', em: '🐟', name: "Boeseman croaker", night: true, card: 'V-7_5_boeseman-croaker'},
    {id: 'threadfin', tier: 'uncommon', em: '🐟', name: "Paradise threadfin", card: 'V-7_6_paradise-threadfin'},
    {id: 'waterscorpion', tier: 'common', em: '🪲', name: "Water scorpion", card: 'V-7_7_water-scorpion'},
    {id: 'whirligig', tier: 'common', em: '🪲', name: "Whirligig beetle", card: 'V-7_8_whirligig-beetle'},
    {id: 'fanshrimp', tier: 'common', em: '🦐', name: "Fan shrimp", card: 'V-7_9_fan-shrimp'},
    {id: 'waterdragon', tier: 'uncommon', em: '🦎', name: "Asian water dragon", card: 'V-8_1_asian-water-dragon'},
    {id: 'crocnewt', tier: 'uncommon', em: '🦎', name: "Crocodile newt", card: 'V-8_2_crocodile-newt'},
    {id: 'caecilian', tier: 'common', em: '🪱', name: "Caecilian", card: 'V-8_3_caecilian'},
    {id: 'riverfrog', tier: 'uncommon', em: '🐸', name: "Giant river frog", night: true, card: 'V-8_4_giant-river-frog'},
    {id: 'jacana', tier: 'uncommon', em: '🐦', name: "Pheasant-tailed jacana", card: 'V-8_5_pheasant-tailed-jacana'},
    {id: 'paintedsnipe', tier: 'common', em: '🐦', name: "Greater painted-snipe", night: true, card: 'V-8_6_greater-painted-snipe'},
    {id: 'forktail', tier: 'common', em: '🐦', name: "White-crowned forktail", card: 'V-8_7_white-crowned-forktail'},
    {id: 'mongoose', tier: 'common', em: '🦡', name: "Crab-eating mongoose", card: 'V-8_8_crab-eating-mongoose'},
    {id: 'fishingbat', tier: 'common', em: '🦇', name: "Fishing bat", night: true, card: 'V-8_9_fishing-bat'},   /* cs-r19a: eighteen more, all common or uncommon */
    {id: 'arowana', tier: 'rare', em: '🐟', name: "Asian arowana", card: 'V-9_1_asian-arowana'},   /* cs-r19b: the rare ones */
    {id: 'narrowsoftshell', tier: 'rare', em: '🐢', name: "Narrow-headed softshell turtle", card: 'V-9_2_narrow-headed-softshell'},
    {id: 'falsegharial', tier: 'rare', em: '🐊', name: "False gharial", card: 'V-9_3_false-gharial'},
    {id: 'cavefish', tier: 'rare', em: '🐟', name: "Waterfall cave fish", card: 'V-9_4_waterfall-cave-fish'},
    {id: 'trunksnake', tier: 'rare', em: '🐍', name: "Elephant trunk snake", night: true, card: 'V-10_1_elephant-trunk-snake'},   /* cs-r19c: the last eight */
    {id: 'tentaclesnake', tier: 'rare', em: '🐍', name: "Tentacled snake", card: 'V-10_2_tentacled-snake'},
    {id: 'bigheadturtle', tier: 'rare', em: '🐢', name: "Big-headed turtle", night: true, card: 'V-10_3_big-headed-turtle'},
    {id: 'hairypuffer', tier: 'rare', em: '🐡', name: "Hairy puffer", card: 'V-10_4_hairy-puffer'},
    {id: 'finfoot', tier: 'rare', em: '🦆', name: "Masked finfoot", card: 'V-11_1_masked-finfoot'},
    {id: 'flatheadedcat', tier: 'rare', em: '🐈', name: "Flat-headed cat", night: true, card: 'V-11_2_flat-headed-cat'},
    {id: 'queencrab', tier: 'rare', em: '🦀', name: "Queen crab", rain: true, card: 'V-11_3_queen-crab'},
    {id: 'riverjelly', tier: 'rare', em: '🪼', name: "Freshwater jellyfish", card: 'V-11_4_freshwater-jellyfish'}
  ]},   /* 🏞️ map 2, open since cs-m4a: all 39 have their 3D model */
  rainforest: {k: 'rainforest', em: '🌴', name: 'Rainforest', rides: ['foot', 'jeep'], species: [
    {id: 'tokay',     tier: 'common',    em: '🦎', name: 'Tokay gecko', card: 'R-1_1_tokay-gecko'},
    {id: 'elephant',  tier: 'common',    em: '🐘', name: 'Asian elephant', card: 'R-1_2_asian-elephant'},
    {id: 'beetle',    tier: 'common',    em: '🪲', name: 'Siamese rhinoceros beetle', card: 'R-1_6_rhinoceros-beetle'},
    {id: 'atlasmoth', tier: 'common',    em: '🦋', name: 'Atlas moth', card: 'R-1_7_atlas-moth'},
    {id: 'firefly',   tier: 'common',    em: '✨', name: 'Firefly', night: true, card: 'R-1_9_firefly'},
    {id: 'hornbill',  tier: 'uncommon',  em: '🐦', name: 'Great hornbill', card: 'R-1_3_great-hornbill'},
    {id: 'gibbon',    tier: 'uncommon',  em: '🐒', name: 'Lar gibbon', card: 'R-1_4_lar-gibbon'},
    {id: 'flylizard', tier: 'uncommon',  em: '🦎', name: 'Flying lizard', card: 'R-1_5_flying-lizard'},
    {id: 'flyfrog',   tier: 'uncommon',  em: '🐸', name: "Wallace's flying frog", rain: true, card: 'R-1_8_flying-frog'},
    {id: 'stick',     tier: 'rare',      em: '🌿', name: 'Stick insect', card: 'R-2_1_stick-insect'},
    {id: 'loris',     tier: 'rare',      em: '🐵', name: 'Slow loris', night: true, card: 'R-2_2_slow-loris'},
    {id: 'pangolin',  tier: 'rare',      em: '🦔', name: 'Sunda pangolin', night: true, card: 'R-2_3_sunda-pangolin'},
    {id: 'tapir',     tier: 'rare',      em: '🐗', name: 'Malayan tapir', night: true, card: 'R-2_4_malayan-tapir'},
    {id: 'tiger',     tier: 'legendary', em: '🐯', name: 'Indochinese tiger', night: true, card: 'L-1_1_indochinese-tiger'},
    {id: 'sambar',    tier: 'common',    em: '🦌', name: 'Sambar deer', card: 'R-5_9_sambar-deer'},   /* cs-r9 group 1 */
    {id: 'muntjac',   tier: 'common',    em: '🦌', name: 'Red muntjac (barking deer)', card: 'R-3_4_red-muntjac'},
    {id: 'leopardcat',tier: 'uncommon',  em: '🐈', name: 'Leopard cat', night: true, card: 'R-5_4_leopard-cat'},
    {id: 'goldencat', tier: 'rare',      em: '🐱', name: 'Asian golden cat', card: 'R-6_4_asian-golden-cat'},
    {id: 'junglefowl', tier: 'common', em: '🐓', name: 'Red junglefowl', card: 'R-3_1_red-junglefowl'},   /* group 2 */
    {id: 'pitta', tier: 'common', em: '🐦', name: 'Banded pitta', card: 'R-3_7_banded-pitta'},
    {id: 'fireback', tier: 'rare', em: '🐓', name: 'Siamese fireback', card: 'R-6_2_siamese-fireback'},
    {id: 'peacockpheasant', tier: 'rare', em: '🦚', name: 'Malayan peacock-pheasant', card: 'R-6_3_malayan-peacock-pheasant'},
    {id: 'rhinohornbill', tier: 'rare', em: '🦜', name: 'Rhinoceros hornbill', card: 'R-6_1_rhinoceros-hornbill'},
    {id: 'scopsowl', tier: 'uncommon', em: '🦉', name: 'Collared scops owl', night: true, card: 'R-5_2_collared-scops-owl'},
    {id: 'colugo', tier: 'rare', em: '🦇', name: 'Colugo (Sunda flying lemur)', night: true, card: 'R-4_2_colugo'},   /* group 3 */
    {id: 'flysquirrel', tier: 'uncommon', em: '🐿️', name: 'Red giant flying squirrel', night: true, card: 'R-5_5_red-giant-flying-squirrel'},
    {id: 'giantsquirrel', tier: 'uncommon', em: '🐿️', name: 'Black giant squirrel', card: 'R-3_2_black-giant-squirrel'},
    {id: 'treeshrew', tier: 'uncommon', em: '🐿️', name: 'Northern treeshrew', card: 'R-3_3_northern-treeshrew'},
    {id: 'binturong', tier: 'rare', em: '🐻', name: 'Binturong (bearcat)', night: true, card: 'R-4_3_binturong'},
    {id: 'civet', tier: 'common', em: '🦝', name: 'Common palm civet', night: true, card: 'R-5_3_common-palm-civet'},
    {id: 'flyingfox', tier: 'common', em: '🦇', name: 'Lyle\'s flying fox', card: 'R-5_1_lyle-s-flying-fox'},
    {id: 'sunbear', tier: 'rare', em: '🐻', name: 'Malayan sun bear', night: true, card: 'R-4_4_malayan-sun-bear'},
    {id: 'python', tier: 'uncommon', em: '🐍', name: 'Reticulated python', card: 'R-3_9_reticulated-python'},   /* group 4 */
    {id: 'porcupine', tier: 'uncommon', em: '🦔', name: 'Malayan porcupine', night: true, card: 'R-5_6_malayan-porcupine'},
    {id: 'bullfrog', tier: 'common', em: '🐸', name: 'Banded bullfrog', night: true, rain: true, card: 'R-5_8_banded-bullfrog'},
    {id: 'orchidmantis', tier: 'rare', em: '🌸', name: 'Orchid mantis', card: 'R-4_1_orchid-mantis'},
    {id: 'lanternbug', tier: 'common', em: '🪲', name: 'Lantern bug', card: 'R-3_5_lantern-bug'},
    {id: 'weaverants', tier: 'common', em: '🐜', name: 'Weaver ants', card: 'R-3_8_weaver-ants'},
    {id: 'birdwing', tier: 'common', em: '🦋', name: 'Golden birdwing', card: 'R-3_6_golden-birdwing'},
    {id: 'hawkmoth', tier: 'common', em: '🦋', name: 'Oleander hawk moth', night: true, card: 'R-5_7_oleander-hawk-moth'},
    /* cs-r13d (Aowu 2026-12-25 "also add more animal too"): six more. danger = look from far only */
    {id: 'kingcobra', tier: 'rare', em: '🐍', name: 'King cobra', danger: true, card: 'D-1_1_king-cobra'}, {id: 'scorpion', tier: 'common', em: '🦂', name: 'Giant forest scorpion', night: true, danger: true, card: 'D-1_6_asian-forest-scorpion'}, {id: 'centipede', tier: 'common', em: '🐛', name: 'Giant centipede', night: true, danger: true, card: 'D-1_4_giant-centipede'},
    {id: 'leafmonkey', tier: 'rare', em: '🐒', name: 'Dusky leaf monkey', card: 'N-2_3_dusky-leaf-monkey'}, {id: 'gaur', tier: 'rare', em: '🐃', name: 'Gaur', card: 'L-4_1_gaur'}, {id: 'cloudedleopard', tier: 'rare', em: '🐆', name: 'Clouded leopard', night: true, card: 'L-3_2_clouded-leopard'},
    /* cs-r22a: twenty-four more (models 3d-jg1, rows in CreatursueJungle) */
    {id: 'blackleopard', tier: 'legendary', em: '🐆', name: 'Black leopard', night: true, card: 'L-6_1_black-leopard'}, {id: 'mousedeer', tier: 'uncommon', em: '🦌', name: 'Lesser mouse-deer', night: true, card: 'R-7_1_lesser-mouse-deer'}, {id: 'pitviper', tier: 'uncommon', em: '🐍', name: 'Malayan pit viper', night: true, danger: true, card: 'D-1_2_malayan-pit-viper'},
    {id: 'broadbill', tier: 'common', em: '🐦', name: 'Long-tailed broadbill', card: 'R-7_3_long-tailed-broadbill'}, {id: 'drongo', tier: 'uncommon', em: '🐦‍⬛', name: 'Racket-tailed drongo', card: 'R-7_4_racket-tailed-drongo'}, {id: 'millipede', tier: 'rare', em: '🐉', name: 'Pink dragon millipede', card: 'R-7_5_pink-dragon-millipede'}, {id: 'trilobite', tier: 'uncommon', em: '🪲', name: 'Trilobite beetle', card: 'R-7_6_trilobite-beetle'},
    {id: 'leafinsect', tier: 'uncommon', em: '🍃', name: 'Leaf insect', night: true, card: 'R-7_7_leaf-insect'}, {id: 'bluetarantula', tier: 'rare', em: '🕷️', name: 'Electric blue tarantula', night: true, card: 'R-7_8_electric-blue-tarantula'}, {id: 'hornedfrog', tier: 'uncommon', em: '🐸', name: 'Horned frog', night: true, card: 'R-7_9_horned-frog'}, {id: 'argus', tier: 'rare', em: '🪶', name: 'Great argus', card: 'R-8_1_great-argus-walking'},
    {id: 'peafowl', tier: 'rare', em: '🦚', name: 'Green peafowl', card: 'R-8_3_green-peafowl'}, {id: 'helmeted', tier: 'rare', em: '🐦', name: 'Helmeted hornbill', card: 'R-8_4_helmeted-hornbill'}, {id: 'serow', tier: 'rare', em: '🐐', name: 'Serow', card: 'R-9_1_serow'}, {id: 'banteng', tier: 'rare', em: '🐂', name: 'Banteng', card: 'R-9_2_banteng'}, {id: 'dhole', tier: 'rare', em: '🐕', name: 'Dhole', card: 'R-9_3_dhole'},
    {id: 'marbled', tier: 'rare', em: '🐈', name: 'Marbled cat', card: 'R-10_1_marbled-cat'}, {id: 'linsang', tier: 'uncommon', em: '🦝', name: 'Banded linsang', night: true, card: 'R-10_2_banded-linsang'}, {id: 'flyingsnake', tier: 'uncommon', em: '🐍', name: 'Flying snake', card: 'R-10_4_flying-snake'}, {id: 'frogmouth', tier: 'uncommon', em: '🦉', name: "Blyth's frogmouth", night: true, card: 'R-11_1_javan-frogmouth'},
    {id: 'kitti', tier: 'rare', em: '🦇', name: 'Bumblebee bat', night: true, card: 'R-11_3_bumblebee-bat'}, {id: 'stumptail', tier: 'uncommon', em: '🐒', name: 'Stump-tailed macaque', card: 'R-11_4_stump-tailed-macaque'}, {id: 'krait', tier: 'uncommon', em: '🐍', name: 'Banded krait', night: true, danger: true, card: 'D-1_3_banded-krait'}, {id: 'hornet', tier: 'uncommon', em: '🐝', name: 'Asian giant hornet', danger: true, card: 'D-1_5_asian-giant-hornet'},
    {id: 'asurapaksi',tier: 'mystical',  em: '🪽', name: 'Asurapaksi (legend)', pack: 'avateer-il1'}
  ]}
};
const ALL = {}; Object.values(MAPS).forEach(m => m.species.forEach(s => { ALL[s.id] = Object.assign({map: m.k}, s); }));
const species = type => (MAPS[type] || MAPS.rainforest).species;
const tierOf = id => ALL[id] ? TIERS[ALL[id].tier] : null;
const seedFor = (type, size, visit) => hash(type + '|' + size + '|' + (visit | 0));

/* 📖 the book = the save (pitch §8): per species gauge, traits seen, best stars, page done · pity = trips a needed species didn't show */
function newBook(){ return {v: 1, pages: {}, pity: {}, trips: 0, photos: 0, actionShots: 0}; }
function pageOf(book, id){ return book.pages[id] || (book.pages[id] = {g: 0, traits: 0, best: 0, done: false, challenge: false}); }
const needs = (book, id) => !(book.pages[id] && book.pages[id].done);

/* 🎲 o.only = the ids this round can show (cs-r2: the ones with a 3D model) · draw who is out this trip (pitch §2): weighted by tier + pity, one legend at most (legendary: M and bigger, Wild or 🌟 Daily · mystical: XL, or night + rain / 🌕, or Daily),
   M+ always ≥ 1 rare, night-only species only at dusk / night. The pity counter of every needed species that didn't show goes up; shown ones reset. */
function draw(book, o){
  o = o || {}; const type = o.type || 'rainforest', size = SIZES[o.size] || SIZES.s, R = rng(o.seed || seedFor(type, size.k, book.trips)), time = o.time || 'day';
  const dark = time === 'night' || time === 'dusk', wet = o.weather === 'rain', moon = o.weather === 'fullmoon';
  const legOK = size.k === 'm' || size.k === 'l' || size.k === 'xl' || !!o.daily, myOK = size.k === 'xl' || !!o.daily || (time === 'night' && (wet || moon));
  let pool = species(type).filter(s => (!o.only || o.only.includes(s.id)) && (!s.night || dark) && !(s.spring && dark) && !(s.aurora && time !== 'night') && !(s.sun && time === 'night') && (s.tier !== 'legendary' || legOK) && (s.tier !== 'mystical' || myOK || (!s.pack && legOK)));   /* cs-r21b: a story animal of the map (unicorn, Bennu, Nandi bear) comes like a legend, at its own time; pack = borrowed from another game, still rare */   /* ❄️ cs-w1: spring = not on a winter night · aurora = under the northern lights only */
  const W = s => TIERS[s.tier].weight * (needs(book, s.id) ? 1 + 0.6 * (book.pity[s.id] || 0) : 0.5) * (s.rain && wet ? 2 : 1);
  /* 🐉 cs-m5a: a legend with its own forms (Phaya Naga) may come on every night walk on the big map, at the latest on the third one until his page is done */
  const lord = (time === 'night' && size.k !== 's' && species(type).find(s => s.forms && (!o.only || o.only.includes(s.id)))) || null; pool = pool.filter(s => !s.forms);
  if(o.all) pool = species(type).filter(s => (!o.only || o.only.includes(s.id)) && s.tier !== 'mystical' && !(s.spring && dark));   /* 🌿 Wild Rainforest: anybody may be out, the tiger too */
  const pick = [], want = Math.min(o.all ? WILD : size.pool, pool.length);
  const take = list => { let sum = 0; list.forEach(s => sum += W(s)); let r = R() * sum; for(const s of list){ r -= W(s); if(r <= 0) return s; } return list[list.length - 1]; };
  /* 🟡🌀 cs-r12 (Aowu 2026-12-25 20:57 "keep them special but need to show up sometime too"): one legend a walk at most; on walks where one can live it comes at the latest on every third one (book.dry = walks without) */
  /* 🌅 cs-m7l: o.clock = the sun goes down during this walk: a legend of the night may be drawn by day too; it is not in ids but in `later`, the walk brings it at dusk (and only then its turn is over: book.dry) */
  const isLeg = s => s.tier === 'legendary' || s.tier === 'mystical', eve = o.clock && !dark && legOK ? species(type).filter(s => s.tier === 'legendary' && s.night && (!o.only || o.only.includes(s.id))) : [], legs = pool.filter(isLeg).concat(eve, lord ? [lord] : []); let later = null; pool = pool.filter(s => !isLeg(s));
  if(legs.length){ const naga = lord && R() < (needs(book, lord.id) ? 0.4 + 0.3 * (book.pity[lord.id] || 0) : 0.35), rest = legs.filter(s => s !== lord), who = naga ? lord : rest.length && R() < 0.3 + 0.35 * (book.dry || 0) ? take(rest) : null; if(who && eve.includes(who)){ later = who.id; book.dry = (book.dry || 0) + 1; } else if(who){ pick.push(who); book.dry = 0; } else book.dry = (book.dry || 0) + 1; }
  const B = o.bulk, mix = B && (o.all ? MIX.wild : MIX[size.k] || MIX.m), first = o.first && pool.find(s => s.id === o.first), num = b => pick.filter(p => B(p.id) === b).length;
  /* 📏 enough small ones, only a few big ones (when nothing else is left, anybody may come) */
  const fit = L => { if(!mix) return L; const small = mix.small - num(0) >= want - pick.length, big = num(2) >= mix.big, F = L.filter(s => small ? B(s.id) === 0 : !big || B(s.id) !== 2); return F.length ? F : L; };
  if(first) pick.push(first);
  if(size.k !== 's'){ const rares = pool.filter(s => s.tier === 'rare' && !pick.includes(s)); if(rares.length) pick.push(take(fit(rares))); }
  while(pick.length < want){ const left = pool.filter(s => !pick.includes(s)); if(!left.length) break; pick.push(take(fit(left))); }
  const ids = pick.map(s => s.id);
  species(type).forEach(s => { if(!needs(book, s.id) || (o.only && !o.only.includes(s.id)) || (s.forms && !lord)) return; if(ids.includes(s.id)) book.pity[s.id] = 0; else book.pity[s.id] = (book.pity[s.id] || 0) + 1; });
  book.trips++;
  return {ids, later, legendary: ids.filter(i => ALL[i].tier === 'legendary').length, mystical: ids.filter(i => ALL[i].tier === 'mystical').length, out: size.out};
}

/* 🔁 cs-r12: who else may come during this walk (never a legend, those are drawn at the start) · next = one of `list`: one that was not out yet on this walk first, rare ones less often, pages still open more often · came = it showed itself, its luck starts again */
function guests(o){ const dark = o.time === 'night' || o.time === 'dusk'; return species(o.type).filter(s => (!o.only || o.only.includes(s.id)) && s.tier !== 'legendary' && s.tier !== 'mystical' && (o.all || dark || !s.night) && !(s.sun && o.time === 'night') && !(s.spring && dark)).map(s => s.id); }   /* sun: true = sleeps at night (cs-m7c) */
function next(book, list, been, R){ const F = list.filter(id => !been.has(id)), L = F.length ? F : list; if(!L.length) return null; const w = id => TIERS[ALL[id].tier].weight * (needs(book, id) ? 1 + 0.6 * (book.pity[id] || 0) : 0.5); let r = R() * L.reduce((a, id) => a + w(id), 0); for(const id of L){ r -= w(id); if(r <= 0) return id; } return L[L.length - 1]; }
/* 🐊 cs-r19b: two big animals that share one small home (the bay behind the log line) take turns, a walk each: apart(seed) → the ones that stay away on this walk */
const SHARE = [['crocodile', 'falsegharial']], apart = seed => { const R = rng(hash('share' + seed)); return SHARE.map(p => p[R() < 0.5 ? 0 : 1]); };
const came = (book, id) => { if(book.pity[id]) book.pity[id] = 0; };

/* 📍 spawn spots (seeded, new each visit; base camp at the south edge stays clear) — zones: ground · tree (climb / canopy) · water edge */
function spots(type, size, seed){
  const S = SIZES[size] || SIZES.s, R = rng(seed), half = S.m / 2, n = Math.round(S.out * 4), out = [];
  for(let i = 0, tries = 0; out.length < n && tries < n * 30; tries++){
    const x = (R() * 2 - 1) * (half - 6), z = (R() * 2 - 1) * (half - 6);
    if(Math.hypot(x, z - (half - 14)) < 16) continue;                     // 🏕️ base camp (south) stays clear
    if(out.some(p => Math.hypot(p.x - x, p.z - z) < 6)) continue;          // spread out
    const r = R(); out.push({x: +x.toFixed(2), z: +z.toFixed(2), zone: r < 0.55 ? 'ground' : r < 0.85 ? 'tree' : 'water'}); i++;
  }
  return out;
}
/* 👀 in view: cam {x, z, yaw (radians, 0 = −z), fov (deg, horizontal), far} */
function inView(p, c){
  const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if(d > (c.far || 80)) return false; if(d < 2) return true;
  const a = Math.atan2(dx, -dz); let diff = Math.abs(((a - (c.yaw || 0)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  return diff < ((c.fov || 70) / 2 + 12) * Math.PI / 180;
}
/* 🫥 re-hide (pitch §2): a creature appears only in a ring around the player and NEVER inside the view */
function spawnSpot(list, cam, R, o){
  o = o || {}; const rmin = o.rmin || 18, rmax = o.rmax || 45, ok = list.filter(p => { const d = Math.hypot(p.x - cam.x, p.z - cam.z); return d >= rmin && d <= rmax && !inView(p, Object.assign({}, cam, {far: 999})); });
  return ok.length ? ok[Math.floor((R || Math.random)() * ok.length)] : null;
}
/* 🔊 noise (pitch §0b): ring = move radius × tier shy; 🧭 it moves on calmly ('step'), 🐾 🌿 it flees ('away') */
const noiseR = (move, level) => (MOVES[move] || MOVES.walk).r;
function hears(tier, dist, move, level){
  const T = TIERS[tier] || TIERS.common, L = LEVELS[clamp(level | 0, 0, 2)];
  if(dist > noiseR(move, level) * T.shy) return false;
  return L.scare;
}
/* 📷 does the photo count? (pitch §4) m.shown = part of the body showing (ID pass pixels ÷ full outline) · framePct = % of the frame · centred = inside the middle 80 %
   · inRange = within the lens · behind = blocked by a layer the camera can't see through (leaves · trunk · water surface from above) */
function passShot(m, level){
  const L = LEVELS[clamp(level | 0, 0, 2)], show = Math.min(L.show, (m && m.over) || 100);   /* cs-m5a: m.over = an animal that only ever looks out of the water a little (dolphin): that share is enough */
  if(m && m.behind && !(m.shown * 100 >= show)) return {ok: false, why: 'behind'};   /* its outline is in the frame but a layer covers it (leaves · trunk · water lid) */
  if(!m || !(m.shown > 0)) return {ok: false, why: 'none'};
  if(m.shown * 100 < show) return {ok: false, why: 'almost'};
  if((m.framePct || 0) < (m.minPct || 1)) return {ok: false, why: 'small'};   /* cs-r3: m.minPct = the animal's own floor (tiny 0.3 · small 0.7 · else 1) */   /* cs-r1b: 1 % of the frame (2 % cut out the true-size gecko / frog / beetle even at 4×) */
  if(m.centred === false) return {ok: false, why: 'edge'};
  if(m.inRange === false) return {ok: false, why: 'far'};
  return {ok: true, why: 'ok'};
}
function photoStars(m, action){ let s = 1; if(m.shown >= 0.7 && m.centred !== false) s++; if(action || (m.framePct >= 12 && m.shown >= 0.85)) s++; return clamp(s, 1, 3); }

/* 📖 a counted photo ticks the gauge (● ● ○ ○), shows one more trait; gauge full → 🎯 challenge → page done */
function photo(book, id, o){
  o = o || {}; const T = tierOf(id); if(!T) return null; const p = pageOf(book, id);
  book.photos++; if(o.action) book.actionShots++; p.best = Math.max(p.best, o.stars || 1);
  if(p.g >= T.spots) return {tick: false, gauge: p.g, full: true, trait: p.traits, spots: T.spots};
  p.g++; p.traits = Math.min(p.g, T.spots); if(p.g >= T.spots) p.challenge = true;
  return {tick: true, gauge: p.g, full: p.g >= T.spots, trait: p.traits, spots: T.spots};
}
/* 🦄 cs-w3: a row's `after` = the real animal behind a legend; the page waits until that one has a photo (gives its id, else null) */
function waitsFor(book, id){ const a = (ALL[id] || {}).after; return a && !((book.pages[a] || {}).g > 0) ? a : null; }
function challengeDone(book, id){ const p = pageOf(book, id), T = tierOf(id); if(!T || p.g < T.spots || waitsFor(book, id)) return false; p.done = true; p.challenge = false; book.pity[id] = 0; return true; }
/* 🐉 four sightings = four forms: each night you photograph him he shows one more the next time (1 → 3 → 7 → 9 heads) */
function formOf(book, id){ const n = (ALL[id] || {}).forms || 1, p = book && book.pages[id]; return Math.min(n, ((p && p.form) || 0) + 1); }
function sighted(book, id, form){ const p = pageOf(book, id); p.form = Math.max(p.form || 0, form | 0); return p.form; }
function pageState(book, id){ const p = book.pages[id], T = tierOf(id); return {g: p ? p.g : 0, spots: T ? T.spots : 0, done: !!(p && p.done), challenge: !!(p && p.challenge), best: p ? p.best : 0}; }
function score(o){ const S = SIZES[o.size] || SIZES.s, lv = clamp(o.level | 0, 0, 2), own = (MAPS[o.map] || {}).mult, M = own ? own[lv] : LEVELS[lv].mult; return Math.round(((o.photos | 0) * 10 + (o.stars | 0) * 5 + (o.pages | 0) * 100) * S.mult * M); }   /* 🪸 cs-m6o: o.map = a map with its own mult row (the ocean: only the watch differs) */

/* 🗺️ cs-camp1b (2026-12-26): the ONE list of map names, English + Thai. Start page, book, travel board read it; the test holds the loading trips, the welcome films and MAPS[…].name to it */
const NAMES = {rainforest: ['Rainforest', 'ป่าฝน'], river: ['River & Pond', 'แม่น้ำและบึง'], coral: ['Coral Ocean', 'ทะเลปะการัง'], desert: ['Desert Oasis', 'โอเอซิสกลางทะเลทราย'], winter: ['Arctic Canada', 'อาร์กติกแคนาดา'], volcano: ['Volcano Mountain', 'ภูเขาไฟ']};
const nameOf = (map, lang) => (NAMES[map] || [(MAPS[map] || {}).name || map, (MAPS[map] || {}).name || map])[lang === 'th' ? 1 : 0];

window.CreatursueEngine = {version: 'cs-r12', NAMES, nameOf, TIERS, SIZES, LEVELS, GOALS, tripStars, CREW, MIX, TURN, RING, guests, next, came, apart, MOVES, MAPS, ALL, species, tierOf, rng, hash, seedFor, newBook, draw, spots, inView, spawnSpot, noiseR, hears, passShot, photoStars, photo, challengeDone, pageState, waitsFor, formOf, sighted, score};
})();
