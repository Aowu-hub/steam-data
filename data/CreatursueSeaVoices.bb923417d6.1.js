
(function(){
'use strict';
if(window.CreatursueSeaVoices) return;
const VOICE = {
  /* 🪸 coral garden + reef */
  clownfish: {s: ['reef.pop', 0.8], reach: 13, say: 'A clownfish pops its teeth', clip: 'dart'},
  parrotfish: {own: true, reach: 18, say: 'A beak bites the rock', clip: 'scrape_coral'},   /* CreatursueGarden plays the bite itself, at every hit of the beak: here only the waves and the words */
  moorishidol: {s: ['reef.drum', 0.8], reach: 15, say: 'A striped fish drums'},
  seaurchin: {s: ['reef.scrape', 0.7], reach: 11, say: 'An urchin scrapes a rock', clip: 'graze'},
  soldierfish: {s: ['reef.grunt', 0.85], reach: 15, say: 'A red fish grunts', clip: 'grunt'},
  spinylobster: {s: ['reef.rasp', 0.9], reach: 16, say: 'A lobster rasps its feelers', clip: 'wave_antennae'},
  mantisshrimp: {s: ['reef.rumble', 0.9], reach: 14, say: 'A mantis shrimp rumbles', clip: 'rumble'},
  /* 🌿 seagrass */
  seahorse: {s: ['reef.click', 0.65], reach: 10, say: 'A seahorse clicks', clip: 'suck_food'},
  greenturtle: {s: ['reef.groan', 0.95], reach: 26, say: 'A turtle rumbles'},
  /* 🏖️ beach */
  ghostcrab: {s: ['reef.crabrasp', 0.7], reach: 14, say: 'A ghost crab rasps', clip: 'pop_eyes', air: true},
  hermitcrab: {s: ['reef.crabchirp', 0.65], reach: 12, say: 'A hermit crab chirps', clip: 'peek', air: true}
};
/* a turtle's breath at the surface: heard over and under the water */
const BREATH = {greenturtle: 'breathe'};
const HUSH = ['glowwhale', 'whaleshark', 'dugong', 'suvannamaccha', 'ribbonray', 'seacucumber', 'seakrait', 'seasparkle', 'bluestar', 'giantclam', 'cleanerwrasse', 'moonjelly', 'moray', 'lionfish', 'pufferfish', 'whitespotpuffer', 'nudibranch', 'dayoctopus', 'frogfish', 'cuttlefish',
  'basketstar', 'decoratorcrab', 'bambooshark', 'spanishdancer', 'featherstar', 'porcelaincrab', 'reefmanta', 'blacktipshark', 'hawksbill', 'eagleray', 'zebrashark', 'harlequinshrimp', 'ghostpipefish',
  'razorfish', 'gardeneel', 'longhorncowfish', 'flyinggurnard', 'seamoth', 'watchmangoby', 'leafsheep', 'flyingfish', 'sharksucker', 'oceansunfish', 'ribboneel',
  'christmastreeworm', 'seapen', 'tigercowrie', 'stonefish', 'seabunny', 'upsidedownjelly', 'bobtailsquid', 'horseshoecrab', 'bluebutton', 'blueringoctopus', 'coconutoctopus', 'paintpotcuttlefish', 'bowmouthguitarfish', 'papernautilus', 'finlessporpoise', 'boxjellyfish', 'bluedragon', 'spoonbilledsandpiper', 'pinkdolphin'];   /* 🐑 cs-r21b · 🌲 cs-r21d (the two dolphins and the sandpiper do call; until we have real recordings of them they stay silent: never a made-up voice) */
const GAP = [7, 11], HUSH_GAP = [4, 7], CRACKLE = [3.5, 7], SEE = 8, TWICE = 2, WAIT = 45;   /* seconds between calls · between the bubbles of the silent ones · between the crackles of the snapping shrimp · m · how often the words come for one kind · s: a kind that waited so long calls next */
const need = () => UISound.need(['reef']);

function make(X){
  const CV = window.CreatursueVoices, U = window.UISound && UISound.sfx ? UISound : null, WAVE = CV.waver(X.hud, () => X.LESSON && X.LESSON.on ? 0.05 : X.hud.clientHeight < 600 ? 0.12 : 0.24), rr = a => a[0] + Math.random() * (a[1] - a[0]); let callT = 5, hushT = 4, crackT = 2, quietT = 0, last = '', told = false, puff = null, heard = {}, since = {}, own = new Map();
  const wet = () => X.R.mode === 'swim' || !!(X.R.mode === 'boat' && X.R.glass), motor = () => X.R.mode === 'boat' && X.R.me.noise > 0.05, met = id => Object.keys(X.R.shots).some(k => k.indexOf(id) === 0);
  /* where it is round the kid: the picture's own direction, so left on the screen is left in the ear */
  const at = b => { const R = X.R; return R ? CV.ear(b, {x: R.me.x, z: R.me.z, yaw: R.yaw}, b.y - R.me.y) : null; }, far = b => { const m = X.R.me; return Math.hypot(b.x - m.x, b.y - m.y, b.z - m.z); };
  /* sound does not cross the surface here: crabs are heard on the beach, fish under water */
  const hears = b => { const c = VOICE[b.id]; return !!c && !b.gone && (!c.own || b.act === c.clip) && (c.air ? X.R.mode === 'walk' : wet()) && far(b) < c.reach; };
  function play(code, v, rate, where, delay){ if(!U) return; if(U.surround) U.surround(); if(!U.sfx(code, {v, rate, at: where, delay})) need(); }
  function lesson(){ const L = X.LESSON, W = X.W.lesson, m = X.R.me; return !!(L && L.on && X.R.mode === 'swim' && W && Math.hypot(m.x - W.x, m.z - W.z) < 14); }   /* 🛟 the float lesson is quiet */
  const word = t => { if(X.say) X.say(t, 40); };   /* on the diver's slate, when it is empty (cs-m6g) */
  function speak(b){ const R = X.R, c = VOICE[b.id], n = heard[b.id] = (heard[b.id] || 0) + 1; if(c.s) play(c.s[0], c.s[1], c.s[2], () => at(b)); quietT = 2.6; last = b.id; since[b.id] = R.t; R.ping = {cr: b, t: R.t}; if(!R.lens) WAVE.show(() => X.R && at(b));
    if(R.lens) return; if(wet() && !told){ told = true; heard[b.id] = n - 1; return word('👂 Water hides where a sound is. Follow the waves!'); } if(n > TWICE) return;
    word('🔊 ' + c.say + ' ' + CV.side(at(b))); }
  function pick(){ const L = X.R.out.filter(hears); if(!L.length) return null; const M = L.filter(b => b.id !== last), P = M.length ? M : L, kinds = {}; L.forEach(b => { if(since[b.id] === undefined) since[b.id] = X.R.t; });
    const late = P.filter(b => X.R.t - since[b.id] > WAIT).sort((a, b) => since[a.id] - since[b.id] || far(a) - far(b))[0]; if(late) return late; P.forEach(b => { kinds[b.id] = (kinds[b.id] || 0) + 1; });
    const w = P.map(b => (met(b.id) ? 1 : 3) * (b.act === VOICE[b.id].clip ? 3 : 1) / (4 + far(b)) / kinds[b.id]); let k = Math.random() * w.reduce((a, b) => a + b, 0); for(let i = 0; i < P.length; i++){ k -= w[i]; if(k <= 0) return P[i]; } return P[P.length - 1]; }   /* a family of eight counts as one */
  /* 👀 a silent one near you lets a few bubbles go, best one in front of you */
  function hush(){ if(!wet() || X.R.lean) return null; const L = X.R.out.filter(b => !b.gone && b.y < -0.6 && !VOICE[b.id] && far(b) < SEE); if(!L.length) return null; const score = b => { const a = at(b), d = Math.hypot(a[0], a[2]) || 1; return a[2] / d - d / SEE + (met(b.id) ? 0 : 0.6) + Math.random() * 0.6; }, b = L.map(q => [score(q), q]).sort((p, q) => q[0] - p[0])[0][1];
    X.W.air(b.x, b.y + 0.12, b.z, 9, 0.3, 2.4); puff = {b, t: 0.5}; return b.id; }
  /* an animal that makes its sound by itself (its clip starts) is heard at that moment */
  function clips(){ const R = X.R; for(const b of R.out){ const c = VOICE[b.id], br = BREATH[b.id], was = own.get(b); if(was === b.act) continue; own.set(b, b.act); if(was === undefined || b.gone) continue;
      if(br === b.act){ if(far(b) < 22) play('reef.breath', 0.8, 1, () => at(b), 1.1); continue; } if(!c || c.clip !== b.act || quietT > 0 || !hears(b) || far(b) > c.reach * 0.7) continue; if(R.t < (b.voiceT || 0)) continue; b.voiceT = R.t + 9; speak(b); callT = Math.max(callT, 4); } }
  function tick(dt){ const R = X.R; if(!R || !(dt > 0)) return; if(R.lens) WAVE.off(); else WAVE.tick(dt); if(quietT > 0) quietT -= dt; if(puff && (puff.t -= dt) <= 0){ const b = puff.b; puff = null; X.W.air(b.x, b.y + 0.15, b.z, 7, 0.35, 2.4); } if(motor() || lesson()){ callT = Math.max(callT, 2.5); return; } clips();
    if((hushT -= dt) <= 0){ hushT = rr(HUSH_GAP); hush(); }
    /* 🦐 the crackle of a healthy reef, all round you: thousands of snapping shrimp that nobody sees */
    if((crackT -= dt) <= 0){ crackT = rr(CRACKLE); if(R.mode === 'swim' && quietT <= 0){ const a = Math.random() * 6.283, d = 7 + Math.random() * 9; play('reef.crackle', 0.4, 1, [Math.sin(a) * d, -1, Math.cos(a) * d]); } }
    if((callT -= dt) > 0) return; const b = pick(); if(b) speak(b); callT = b ? rr(GAP) : 2; }
  return {open(){ callT = 5; hushT = 4; crackT = 2; quietT = 0; last = ''; told = false; puff = null; heard = {}; since = {}; own = new Map(); WAVE.off(); if(U){ need(); if(U.surround) U.surround(); } }, off(){ WAVE.off(); }, tick, at, hush, calling: () => quietT > 0, song(b){ /* 🎵 cs-r23: the glowing whale sings (a real humpback), everybody else listens */ play('reef.whale', 0.95, 1, () => at(b)); quietT = 9; callT = Math.max(callT, 13); hushT = Math.max(hushT, 11); }, now(){ const b = X.R && pick(); if(!b) return null; speak(b); callT = rr(GAP); return b.id; }};
}
window.CreatursueSeaVoices = {version: 'cs-r23', make, VOICE, BREATH, HUSH, GAP};
})();
