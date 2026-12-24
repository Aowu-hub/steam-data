
(function(){
'use strict';
const TK = (typeof window !== 'undefined' && window.ThrowKit) || (typeof globalThis !== 'undefined' && globalThis.ThrowKit);   /* node: the test loads ThrowKit.html first */
const D2R = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
/* ⛳ clubs (plan §2.2, re-tuned on fl-c1c ThrowKit 2026-12-05: carries 112 · 96 · 74 · 52 m, roll 25 · 18 · 11 · 4 % on fairway) — putter 6 → 3.6 m/s: a full putt rolls ≈ 12 m on a green */
const CLUBS = [
  {k: 'driver', em: '🚀', name: 'Driver', loft: 12, v: 52, spin: 0.6},
  {k: 'wood', em: '🪵', name: 'Wood', loft: 16, v: 42, spin: 0.8},
  {k: 'iron', em: '⚙️', name: 'Iron', loft: 24, v: 32, spin: 1.0},
  {k: 'wedge', em: '🥄', name: 'Wedge', loft: 40, v: 24, spin: 1.4},
  {k: 'putter', em: '⛳', name: 'Putter', loft: 0, v: 3.6, spin: 0}];
const CB = {}; CLUBS.forEach(c => CB[c.k] = c);
/* pull → speed: v = club.v · √pull, so the carry grows about in step with the pull (a half pull ≈ a half shot — kid-readable) */
const vOf = (c, pull) => c.v * Math.sqrt(clamp(pull, 0, 1));
/* 💥 r1c Power Shot (over-pull 100–115 %): +4.5 % club speed ≈ +8 % carry, the miss spreads 1.6× wider */
const POWER = {v: 1.045, miss: 1.6};
const vShot = (c, pull, power) => vOf(c, pull) * (typeof power === 'number' ? power : power ? POWER.v : 1);   /* nog-r2b: power may be the zone's speed factor */
/* 🔥 nog-r2b power zone (pitch "Nogshot — nog-r2p rounds, power + spin pitch.md" §4, replaces r1c's on/off): pull past 100 % → over 0…ZONE[level] (🌱 0 · 🐣 0.1 · 🔦+ 0.2)
   · carry grows smoothly: 120 % ≈ +10 % (PZ.carry per 1.0 over) · windows shrink to ×0.7 at the full zone (page: GaugeKit level up) · a Good / Miss release sprays up to ×1.5
   · ⭐ a PERFECT release at ≥ 110 % (🔦+) = 💥 POWER SHOT: +12 % carry in all · 🌀 side spin curves up to ×1.3 in the zone. PZ.v = speed exponent (carry ≈ v^1.75 on ThrowKit, node-tuned). */
const ZONE = {basic: 0, beginner: 0.1, intermediate: 0.2, hard: 0.2, extreme: 0.2, hardcore: 0.2};
const PZ = {carry: 0.5, shot: 0.12, at: 0.1, win: 0.7, miss: 1.5, side: 1.3, v: 1.75, full: 0.2};
const zoneOf = level => ZONE[level] != null ? ZONE[level] : PZ.full;
/* 🗂️ nog-r3a club perks (pitch nog-r3p §3: ≤ 8 %, always with a trade-off). E.bag({driver, wood, iron, wedge, putter}) is set by the Field at each player's turn
   (bots / no bag = null = the starter set, numbers unchanged). Every perk lives inside launchOf / powerOf / shoot / carry / rollOf, so plan() and the 🎯 aim WITH it.
   'good' lies = tee + fairway. blast: 💥 from 105 % · zone miss ×1.7 · eagle: carry ×1.04 good / ×0.92 rough · spin: spin ×1.3, same carry (v ×0.968 pays back the extra lift) (needle ×1.05 = Field)
   hay: sand speed loss halved (0.75 → 0.875) + sand spray 1.4 → 1.2 · carry ×0.97 good · sure: putt Perfect window ×1.25 (Field) · putts never over-pull (already) */
const PERK = {blast: {kind: 'driver', at: 0.05, miss: 1.7}, eagle: {kind: 'wood', good: 1.04, rough: 0.92}, spin: {kind: 'iron', spin: 1.3, needle: 1.05, v: 0.968},
  hay: {kind: 'wedge', sandV: 0.875, sandCtrl: 1.2, good: 0.97}, sure: {kind: 'putter', win: 1.25}};
let BAG = null, BAGK = '';
function bag(b){ const o = {}; let any = false; if(b && typeof b === 'object') for(const id in PERK){ const k = PERK[id].kind; if(b[k] === id){ o[k] = id; any = true; } }
  BAG = any ? o : null; BAGK = any ? Object.keys(o).map(k => o[k]).sort().join('+') : ''; return BAG; }
const perkOf = k => { const id = BAG && BAG[k]; return id ? Object.assign({id}, PERK[id]) : null; };
const pAt = k => { const p = perkOf(k || 'driver'); return p && p.at != null ? p.at : PZ.at; };   /* 💥 the Power Shot line for this club (Field flame zone uses it) */
const GOODLIE = {tee: 1, fairway: 1};
function perkV(k, lie){ const p = perkOf(k); if(!p) return 1; const cm = p.good && GOODLIE[lie || 'tee'] ? p.good : p.rough && lie === 'rough' ? p.rough : 1; let v = Math.pow(cm, 1 / PZ.v) * (p.v || 1);   /* 🌀 v: more backspin lifts the ball — the Spin Iron gives that back, so it doesn't fly farther */
  if(p.sandV && lie === 'sand') v *= p.sandV / ((TK.LIES.sand && TK.LIES.sand.v) || 0.75); return v; }
function powerOf(level, over, grade, club){ const z = zoneOf(level), o = clamp(+over || 0, 0, z), k = o / PZ.full, pk = club ? perkOf(club) : null, shot = !!(z >= PZ.full && o >= pAt(club) - 1e-9 && grade === 'P');
  const cm = shot ? 1 + Math.max(PZ.shot, PZ.carry * o) : 1 + PZ.carry * o;
  return {over: o, shot, carry: cm, v: Math.pow(cm, 1 / PZ.v), miss: 1 + (((pk && pk.miss) || PZ.miss) - 1) * k, side: 1 + (PZ.side - 1) * k, win: 1 - (1 - PZ.win) * k}; }
/* r1c callers sent power: true (≈ 115 %) — kept so old saves / probes still mean something */
const overOf = o => typeof o.over === 'number' ? o.over : o.power === true ? 0.15 : typeof o.power === 'number' && o.power > 0 && o.power < 1 ? o.power : 0;
/* 🟢 r1c green release (Aowu "a shot landing on the green should not just stop"): Nogshot's own green for full shots — a softer landing stop (soft 0.52, was ThrowKit green 0.7)
   + less backspin bite → iron rolls on 4–7 m · wedge 1–3 m · driver / wood run on (putts keep ThrowKit's green). REL = backspin kept on a green landing (r1d ball control can add it back) */
if(TK && TK.SURF && !TK.SURF.nogGreen) TK.SURF.nogGreen = Object.assign({}, TK.SURF.green, {e: 0.3, grab: 0.8, soft: 0.52});
const REL = {driver: 0.5, wood: 0.5, iron: 0.5, wedge: 0.3};
const BITE = 0.35;   /* 🌀 nog-r2b: extra green bite for a full ⬇️ backspin dot (0 = r1d) */
/* 🏞️ nog-r2a creek water: the ball stops where it lands / rolls in (Nogshot's own surface, ThrowKit untouched) */
if(TK && TK.SURF && !TK.SURF.nogWater) TK.SURF.nogWater = {e: 0, drag: 99, grab: 0, soft: 1};
/* 🎱 r1d ⑥ ball control (Aowu "WHERE you hit the ball"): ctl = {u, s} from the ball dot, −1…1 · u + = hit the TOP (topspin: flies a touch lower, rolls on) · u − = hit the BOTTOM (backspin: bites, stops or spins back)
   · s = curve (− left / hook · + right / slice). 🌱 = always the centre (no ctl). spinOf → ThrowKit's {back, side}. */
const CTL = {top: 1.5, bot: 0.9, side: 0.6, fly: 0.12};
/* flight: the dot only nudges the carry (top −4 % · bottom +3 %) + curves; the BIG change is on landing (roll / check) — kid-readable: the dot = what the ball does on the ground */
/* 🌀 nog-r2b spin by level (pitch §5): 🌱 none · 🐣 top / back only · 🔦+ the full dot (curve too) */
function ctlFor(level, ctl){ if(!ctl || level === 'basic') return null; const u = clamp(+ctl.u || 0, -1, 1), s = level === 'beginner' ? 0 : clamp(+ctl.s || 0, -1, 1); return (u || s) ? {u, s} : null; }
function spinOf(c, ctl){ const u = clamp((ctl && ctl.u) || 0, -1, 1), s = clamp((ctl && ctl.s) || 0, -1, 1); if(!c.spin) return 0;
  return (u || s) ? {back: c.spin * (1 - CTL.fly * u), side: s * CTL.side} : c.spin; }

/* 🏌️ r1e hit styles (Aowu 21:01 item 8 "the chibi body makes a normal golf swing hard → unique hitting styles"; pitch "Nogshot — nog-r1e hit styles pitch.md")
   Each style = its own launch (loft ±) · spin (roll on / stop) · speed (vm per club, tuned on ThrowKit so the CARRY stays readable) · miss size. run (0–1, 🏃 run-up speed) scales the style's speed bonus.
   🏃 runup: carry ≈ +4 % · low · rolls on → total driver ≈ +20 % · wood +14 % · iron +9 % · miss ×1.4   🦘 jump: high pop (apex ×1.8) · carry −5 % · stops (wedge checks / spins back) · miss ×0.85 */
const STYLES = [
  {k: 'classic', em: '🏌️', name: 'Classic', clubs: ['driver', 'wood', 'iron', 'wedge'], loft: 0, spin: 1, vm: {}, miss: 1, ctl: 'pull'},
  {k: 'runup', em: '🏃', name: 'Run-Up Smash', clubs: ['driver', 'wood', 'iron'], loft: -3, spin: 0.8, vm: {driver: 1.154, wood: 1.12, iron: 1.08}, miss: 1.4, ctl: 'run'},
  {k: 'jump', em: '🦘', name: 'Jump Chop', clubs: ['iron', 'wedge'], loft: 14, spin: 1.8, vm: {iron: 0.883, wedge: 1.083}, miss: 0.85, ctl: 'chop'},
  /* r1ef (pitch r1c §4 · r1e §📖 Origin: borrowed from the games the meadow kids already play) — tuned on ThrowKit, fairway, full pull:
     🌀 tornado (hammer-throw spin): curve ×2 → driver ≈ 27 m · iron ≈ 9 m sideways, the way you circled · swirl speed adds up to +6 % · miss ×1.2
     ⚾ bat (backyard baseball): line drive — carry ≈ 72 % · apex ≤ 45 % · skips + runs → total ≈ +6 % · flies under the wind
     🎱 cue (Grandpa's pool table): dead straight (no side spin, miss ×0.35) · short (total ≈ 46 %) — chips + bump-and-runs
     🏒 slap (hockey on the pond): a skimmer — carry ≈ 42 % · apex ≤ 25 % · slides on → total ≈ 94 % */
  {k: 'tornado', em: '🌀', name: 'Tornado Spin', clubs: ['driver', 'wood', 'iron'], loft: 2, spin: 1, vm: {driver: 1.06, wood: 1.05, iron: 1.04}, miss: 1.2, curve: 2.0, ctl: 'swirl'},
  {k: 'bat', em: '⚾', name: 'Bat Swing', clubs: ['driver', 'wood', 'iron'], loft: {driver: -6, wood: -5, iron: -20}, spin: {driver: 1.5, wood: 0.5, iron: 4}, vm: {driver: 0.95, wood: 1.03, iron: 0.87}, miss: 0.9, wind: 0.5, ctl: 'bat'},
  {k: 'cue', em: '🎱', name: 'Cue Poke', clubs: ['iron', 'wedge'], loft: -6, spin: 0.5, vm: {iron: 0.66, wedge: 0.66}, miss: 0.35, straight: true, ctl: 'pull'},
  {k: 'slap', em: '🏒', name: 'Slap Shot', clubs: ['iron', 'wedge'], loft: {iron: -18, wedge: -30}, spin: {iron: 3, wedge: 1.5}, vm: {iron: 0.82, wedge: 0.91}, miss: 1.1, ctl: 'slap'},
  /* 🍳☂️ nog-h2c (Aowu 2026-12-24 01:13 "frying pan · umbrella ok") Knot's broom corner:
     🍳 pan (Grandma's biggest pan): a high floppy lob, short, stops where it lands   ☂️ brolly (his rain umbrella): the ball carries a little parasol that opens at the top and it floats down (float) — the wind pushes it */
  {k: 'pan', em: '🍳', name: 'Frying Pan', clubs: ['iron', 'wedge'], loft: {iron: 32, wedge: 16}, spin: {iron: 1.2, wedge: 1.3}, vm: {iron: 0.86, wedge: 1}, miss: 1.15, ctl: 'pull'},
  {k: 'brolly', em: '☂️', name: 'Umbrella Float', clubs: ['wood', 'iron', 'wedge'], loft: {wood: 10, iron: 9, wedge: 2}, spin: 0.5, vm: {wood: 0.94, iron: 0.96, wedge: 0.98}, miss: 0.9, float: true, ctl: 'pull'}];
/* 🙌 nog-h2b moves the BALL'S SPOT asks for (NogshotMoves draws them) — never on the stamp row, the same for kids and robots:
     🌳 punch (under a tree's leaves): low under the branches, short, runs out   🌊 splash (the shallow edge of a pond, H.shallow): iron / wedge, pops out; run = how well you found your footing */
const SIT = [
  {k: 'punch', em: '🌳', name: 'Punch Out', clubs: ['driver', 'wood', 'iron', 'wedge'], loft: {driver: -1, wood: -5, iron: -13, wedge: -28}, spin: 0.4, vm: {driver: 0.66, wood: 0.73, iron: 0.86, wedge: 1.02}, miss: 0.7, straight: true, ctl: 'pull', sit: true},
  {k: 'splash', em: '🌊', name: 'Splash Shot', clubs: ['iron', 'wedge'], loft: {iron: 8, wedge: 4}, spin: 0.6, vm: {iron: 0.95, wedge: 1.02}, miss: 1, ctl: 'pull', sit: true}];
const per = (v, k, d) => v == null ? d : typeof v === 'object' ? (v[k] == null ? d : v[k]) : v;   /* r1ef: a style number, or a per-club map */
const SB = {}; STYLES.concat(SIT).forEach(t => SB[t.k] = t); TK.LIES.shallow = {v: 0.86, spin: 0.45, ctrl: 1.2};
/* 🌋 nog-h2c the wall putt (crater greens): a big putt climbs the quarry's bank, curls round and comes back down. The old quarry drains like a funnel: a ball that HAS climbed the wall and passes near the cup spirals in
   (fun = how near, metres, by level · pull + slow = the spiral) · E.shoot({club: 'putter', curl: 1}) */
const CURL = {v0: 5.5, v1: 11, r: 0.22, cap: 3.6, up: 0.9, fun: {basic: 2.2, beginner: 2.2, intermediate: 1.9, hard: 1.6, extreme: 1.4, hardcore: 1.2}, k: 9, slow: 1.7};
const curlCup = H => Object.assign({}, H.cup, {r: Math.max(H.cup.r, CURL.r), cap: CURL.cap, fun: CURL.fun[H.level] || 1.6});
const lieOf = (H, b) => H.shallow && H.shallow(b.x, b.y) ? 'shallow' : H.surf(b.x, b.y);
function sitOf(H, b){ if(!H || !b || !H.blocks) return null; const c = H._sit; if(c && c.x === b.x && c.y === b.y) return c.k; const l = lieOf(H, b); let k = null;
  if(l === 'shallow') k = 'splash'; else if(l !== 'green' && l !== 'fringe' && l !== 'tee' && H.blocks.some(t => t.k === 'tree' && t.tr > 0 && hyp(b.x - t.x, b.y - t.y) < t.r)) k = 'punch'; H._sit = {x: b.x, y: b.y, k}; return k; }
const eff = (H, b, s) => sitOf(H, b) || s;
const styleOf = (k, club) => { const t = SB[k]; return t && t.clubs.includes(club) ? t : SB.classic; };
function launchOf(c, pull, o){ o = o || {}; const t = styleOf(o.style, c.k), run = o.run == null ? 1 : clamp(o.run, 0, 1), vm = 1 + ((t.vm[c.k] || 1) - 1) * run, sp = spinOf(c, o.ctl);
  const pk = perkOf(c.k), sm = per(t.spin, c.k, 1) * ((pk && pk.spin) || 1), side = sp && typeof sp === 'object' ? (t.straight ? 0 : sp.side * (t.curve || 1) * (o.sideK || 1) * ((pk && pk.spin) || 1)) : 0;   /* r1ef */
  return {v: vShot(c, pull, o.power) * vm * perkV(c.k, o.lie), loft: c.loft + per(t.loft, c.k, 0), spin: typeof sp === 'object' && sp ? {back: sp.back * sm, side, float: t.float} : t.float ? {back: sp * sm, side: 0, float: true} : sp * sm}; }
const landSpin = (c, u) => c.spin * (u >= 0 ? 1 - CTL.top * u : 1 + CTL.bot * -u);
function rollOf(H, P, club, ctl, style){ ctl = ctlFor(H.level, ctl); const surf = (x, y) => { const k = H.surf(x, y); return k === 'green' ? (H.ice ? 'nogIce' : 'nogGreen') : k === 'water' ? 'nogWater' : k === 'wet' && H.gim && H.gim.wet(x, y) ? 'nogPuddle' : k; }, u = clamp((ctl && ctl.u) || 0, -1, 1);
  if(P.land && u && CB[club]) P = Object.assign({}, P, {land: Object.assign({}, P.land, {spin: landSpin(CB[club], u) * per(styleOf(style, club).spin, club, 1) * (((perkOf(club) || {}).spin) || 1)})});
  const rel = REL[club] == null ? null : REL[club] + (1 - REL[club]) * Math.max(0, -u) + BITE * Math.max(0, -u);   /* 🎱 a backspin dot gives the green bite back · nog-r2b 🌀 + BITE: a full backspin wedge visibly spins back */
  if(P.land && H.surf(P.land.x, P.land.y) === 'green' && rel != null) P = Object.assign({}, P, {land: Object.assign({}, P.land, {spin: (P.land.spin || 0) * rel})});
  return H.hAt ? hillRoll(H, P, surf, H.cup) : slopeRoll(H, P, surf, H.cup); }   /* nog-r2s-2: was TK.roll — the same steps + the green's tilt */
/* ⛳ nog-r2s-2 slopeRoll = ThrowKit's roll / rollOn / bounce copied step for step (off the green it gives the SAME numbers), plus on the green:
   ① a bounce leaves the TILTED surface (normal n = (sx / g, sy / g, 1)): the ball kicks downhill by the bounce's vertical speed × (1 + e) × n
   ② a rolling ball is pulled downhill every step (like puttRoll). ThrowKit itself is untouched. */
function slopeRoll(H, P, surf, cup){ const SURF = TK.SURF, G = 9.81, STEEP = 1.3, sl = (H.green && H.green.slope) || {x: 0, y: 0}, onG = k => k === 'green' || k === 'nogGreen' || k === 'nogIce';
  const pts = P.pts.slice(); if(!P.land) return {pts, stop: null, inCup: false, first: null, bounces: 0, checked: 0, plugged: false};
  const L = P.land, first = surf(L.x, L.y), S0 = SURF[first] || SURF.fairway;
  if(S0 === SURF.stick) return {pts, stop: {x: L.x, y: L.y, t: L.t}, inCup: false, first, bounces: 0, checked: 0, plugged: false};
  if(S0.plug && -L.vz > S0.plug){ pts.push({x: L.x, y: L.y, z: -0.03, t: L.t}); return {pts, stop: {x: L.x, y: L.y, t: L.t}, inCup: false, first, bounces: 0, checked: 0, plugged: true}; }
  const h0 = Math.hypot(L.vx, L.vy) || 1, s = {x: L.x, y: L.y, z: 0, vx: L.vx, vy: L.vy, vz: Math.min(-1e-6, L.vz), t: L.t, back: L.spin || 0, side: L.side || 0, bounces: 0}, x0 = L.x, y0 = L.y, ux0 = L.vx / h0, uy0 = L.vy / h0;
  const bounce = (S, tilt, key0) => { const vin = -s.vz, h = Math.hypot(s.vx, s.vy) || 1e-9, ux = s.vx / h, uy = s.vy / h, sn = -s.vz / Math.hypot(h, s.vz), keep = Math.max(0, 1 - 0.35 * S.grab - STEEP * sn * (S.soft != null ? S.soft : 0.6)),
      nh = h * keep - s.back * S.grab * 2 * (0.4 + sn), kick = s.side * S.grab * 0.8; s.vx = ux * nh - uy * kick; s.vy = uy * nh + ux * kick; s.back *= 0.4; s.side *= 0.4; const e = eOf(S, key0, vin); s.vz = vin * e; s.z = 0; s.bounces++; if(s.vz < 0.6) s.vz = 0;
      if(tilt){ const k = vin * (1 + e), q = slAt(H, s.x, s.y); s.vx += k * q.x / G; s.vy += k * q.y / G; } };
  const dt = 1 / 240; let far = 0, cur = 0, n = 0, inCup = false;
  for(let i = 0; i < 12000; i++){ const key = surf(s.x, s.y), S = SURF[key] || SURF.fairway, tilt = onG(key);
    if(s.z <= 0 && s.vz < 0) bounce(S, tilt, key);
    if(s.vz === 0 && s.z === 0){ const sp = Math.hypot(s.vx, s.vy); if(sp < 0.03) break; if(S === SURF.stick) break; const q = Math.max(0, sp - S.drag * dt) / sp; s.vx *= q; s.vy *= q; if(tilt){ const q = slAt(H, s.x, s.y); s.vx += q.x * dt; s.vy += q.y * dt; }
      if(cup && Math.hypot(s.x - cup.x, s.y - cup.y) < cup.r && sp < cup.cap){ s.x = cup.x; s.y = cup.y; s.z = -0.06; inCup = true; pts.push({x: s.x, y: s.y, z: s.z, t: s.t}); break; } }
    else { s.vz -= G * dt; s.z = Math.max(0, s.z + s.vz * dt); if(s.z === 0 && s.vz > 0) s.vz = 0; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt; cur = (s.x - x0) * ux0 + (s.y - y0) * uy0; if(cur > far) far = cur; if(++n % 8 === 0) pts.push({x: s.x, y: s.y, z: s.z, t: s.t}); }
  pts.push({x: s.x, y: s.y, z: s.z, t: s.t}); return {pts, stop: {x: s.x, y: s.y, t: s.t}, inCup, bounces: s.bounces, checked: Math.max(0, far - cur), plugged: false, first}; }
/* 🌳 nog-h1a things in the way (H.blocks from NogshotCourse): trees {k:'tree', x, y, r (canopy), tr (trunk), h0 (canopy bottom), h1 (top)} · walls {k:'wall', a, b, w, h, h0 = open below (the mill's door)} (hedge · fence · windmill tower)
   the flight is checked point by point: into the leaves = it drops under the tree (keeps a little speed) · into a trunk / wall = it clacks back. ThrowKit itself is untouched. */
function blockHit(H, P){ const B = H.blocks, lerp = (a, b, t) => a + (b - a) * t; if(!B || !B.length || !P || !P.pts || P.pts.length < 2) return null; const pts = P.pts, p0 = pts[0], mine = B.filter(b => b.k === 'tree' && hyp(p0.x - b.x, p0.y - b.y) < b.r + 0.5);   /* a ball under a tree punches out under its branches */
  for(let i = 1; i < pts.length; i++){ const q = pts[i]; if(q.z <= 0.02 && i > 2) break;
    for(const b of B){ let hit = null; if(mine.length && mine.indexOf(b) >= 0) continue;
      if(b.k === 'tree'){ const d = hyp(q.x - b.x, q.y - b.y); if(q.z > b.h0 && q.z < b.h1 && d < (b.cone ? b.r * (b.h1 - q.z) / (b.h1 - b.h0) : b.r)) hit = 'leaves'; else if(d < b.tr + 0.04 && q.z <= b.h0 + 0.2) hit = 'trunk'; }
      else if(b.k === 'wall' && q.z < b.h && !(q.z < b.h0)){ const dx = b.b.x - b.a.x, dy = b.b.y - b.a.y, L = dx * dx + dy * dy || 1, t = clamp(((q.x - b.a.x) * dx + (q.y - b.a.y) * dy) / L, 0, 1); if(hyp(q.x - b.a.x - t * dx, q.y - b.a.y - t * dy) < b.w / 2) hit = 'wall'; }
      if(!hit) continue;
      const p0 = pts[i - 1], dt = (q.t - p0.t) || 1 / 60, vx = (q.x - p0.x) / dt, vy = (q.y - p0.y) / dt, keep = pts.slice(0, i), z0 = p0.z, tf = Math.sqrt(2 * Math.max(0, z0) / 9.81), k = hit === 'leaves' ? 0.12 : -0.3;
      const lx = p0.x + vx * k * tf * 0.5, ly = p0.y + vy * k * tf * 0.5; for(let j = 1; j <= 6; j++){ const f = j / 6; keep.push({x: lerp(p0.x, lx, f), y: lerp(p0.y, ly, f), z: z0 * (1 - f * f), t: p0.t + tf * f}); }
      return {k: hit, at: {x: p0.x, y: p0.y, z: z0}, P: Object.assign({}, P, {pts: keep, land: {x: lx, y: ly, t: p0.t + tf, vx: vx * k, vy: vy * k, vz: -Math.max(1.5, tf * 9.81), spin: 0, side: 0}})}; } }
  return null; }
const MEMO = {};
function carry(k, pull, lie, style){ pull = pull == null ? 1 : pull; const ice = k === 'putter' && api.on && api.on.ice ? 'nogIce' : 'green', key = (ice === 'green' ? '' : 'ice') + k + ':' + pull.toFixed(3) + ':' + (lie || 'tee') + ':' + (style || '') + ':' + BAGK; if(MEMO[key] != null) return MEMO[key]; const c = CB[k];
  if(c.k === 'putter') return (MEMO[key] = TK.putt(0, 0, vOf(c, pull), 0, () => ice).stop.x);
  const Lo = launchOf(c, pull, {style, lie: lie || 'tee'}), P = floatDown(null, TK.path(TK.launch(0, 0, 0, Lo.v, Lo.loft, 0, 'ball', Lo.spin, lie || 'tee')), Lo.spin); return (MEMO[key] = P.land ? P.land.x : 0); }
/* 🎚️ levels — r1 plays 🌱 🐣 🔦 (⚡ 🌋 💀 = 🔒 until r2+) · wind m/s range · green size · cup size (kid-generous) · guide arc */
const LEVELS = ['basic', 'beginner', 'intermediate', 'hard', 'extreme', 'hardcore'];
const LV = {
  basic:        {live: true, wind: [0, 0], len: [65, 90], gr: [12, 14], fw: [22, 26], bunk: 1, cupR: 0.22, guided: true, retake: 1, sandOut: true, mult: 1, len4: [145, 170], len5: [225, 250], creek: false},
  beginner:     {live: true, wind: [0, 2], len: [75, 105], gr: [10, 13], fw: [18, 22], bunk: 1, cupR: 0.16, guided: false, retake: 0, sandOut: false, mult: 1, len4: [150, 195], len5: [235, 275], creek: false},
  intermediate: {live: true, wind: [1, 4], len: [85, 120], gr: [8, 12], fw: [16, 20], bunk: 2, cupR: 0.12, guided: false, retake: 0, sandOut: false, mult: 1, len4: [160, 215], len5: [245, 300], creek: true},
  hard:         {live: true, wind: [2, 5], len: [90, 120], gr: [8, 10], fw: [14, 18], bunk: 2, cupR: 0.1, mult: 1, len4: [170, 215], len5: [255, 300], creek: true},
  extreme:      {live: false, wind: [3, 6], len: [95, 120], gr: [8, 9], fw: [13, 16], bunk: 2, cupR: 0.09, mult: 1, len4: [175, 220], len5: [260, 300], creek: true},
  hardcore:     {live: false, wind: [4, 7], len: [100, 120], gr: [8, 8], fw: [12, 14], bunk: 2, cupR: 0.08, mult: 3, len4: [180, 225], len5: [265, 305], creek: true}};
const GOAL = {basic: 'Finish the hole', beginner: 'Par or better ⭐⭐⭐', intermediate: 'Par or better ⭐⭐⭐', hard: 'Par in the wind', extreme: 'Par on a tiny green', hardcore: 'Birdie, no help'};
const live = k => !!(LV[k] && LV[k].live);
const CAP = 9;   /* 9 strokes and still not in → Noggy carries it to the cup (finished, 1 ⭐) */
const capOf = par => (par || 3) + 6;   /* ⛳ nog-r2a: par 3 = 9 (as before) · par 4 = 10 · par 5 = 11 */

/* ---------- ⛳ the hole (par 3, 65–120 m, tee → fairway with 0–1 bend → green + cup · bunkers beside the green · rough · deep grass out of play) ---------- */
function segD(px, py, a, b){ const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = clamp(((px - a.x) * dx + (py - a.y) * dy) / L, 0, 1); return hyp(px - a.x - t * dx, py - a.y - t * dy); }
function lineD(px, py, pts){ let d = 1e9; for(let i = 1; i < pts.length; i++) d = Math.min(d, segD(px, py, pts[i - 1], pts[i])); return d; }
function makeHole(seed, level, par){ level = LV[level] ? level : 'basic'; const L0 = LV[level], r = TK.rng((seed | 0) * 7919 + LEVELS.indexOf(level) * 104729 + 17), rr = (a, b) => a + (b - a) * r();
  par = par || 3; if(par > 3) return longHole(seed, level, par, L0, r, rr);
  const len = Math.round(rr(L0.len[0], L0.len[1])), bend = r() < 0.65 ? rr(-14, 14) : 0, gy = clamp(bend * 0.6 + rr(-6, 6), -16, 16), gr = rr(L0.gr[0], L0.gr[1]), fw = rr(L0.fw[0], L0.fw[1]);
  const fair = [{x: 0, y: 0}, {x: len * 0.55, y: bend}, {x: len, y: gy}], green = {x: len, y: gy, r: gr};
  const ca = r() * Math.PI * 2, cd = Math.sqrt(r()) * gr * 0.5, cup = {x: green.x + Math.cos(ca) * cd, y: green.y + Math.sin(ca) * cd, r: L0.cupR, cap: 1.6};
  const inDir = Math.atan2(gy - bend, len * 0.45), bunkers = [];   /* the approach direction into the green */
  const nb = L0.bunk === 2 ? 1 + (r() < 0.6 ? 1 : 0) : 1; let side = r() < 0.5 ? -1 : 1;
  for(let i = 0; i < nb; i++){ const br = rr(2.4, 3.4), a = inDir + side * rr(65, 115) * D2R, d = gr + 1.9 + br; bunkers.push({x: green.x + Math.cos(a) * d, y: green.y + Math.sin(a) * d, r: br}); side = -side; }
  const wsp = rr(L0.wind[0], L0.wind[1]), w = TK.wind(seed * 31 + 7, wsp);
  const bounds = {x0: -14, x1: len + 30, y0: -48, y1: 48};
  const H = {seed, level, par, len, tee: {x: 0, y: 0}, fair, fw, green, cup, bunkers, wind: {x: w.x, y: w.y, speed: wsp, dirDeg: w.dirDeg}, bounds};
  return finishHole(H, L0); }
/* the hole's ground (surf · out · toCup) + the r2s sloped green — shared by par 3 and the nog-r2a par 4 / 5 holes */
function finishHole(H, L0){ const {seed, level, green, bunkers, fair, fw, bounds, cup} = H, gr = green.r, ck = H.creek;
  H.surf = (x, y) => { const dg = hyp(x - green.x, y - green.y); if(dg < gr) return 'green'; if(dg < gr + 1.6) return 'fringe';
    for(const b of bunkers) if(hyp(x - b.x, y - b.y) < b.r) return 'sand';
    if(x > -3 && x < 3 && Math.abs(y) < 2.5) return 'tee';
    if(ck && Math.abs(x - ck.x) < ck.w / 2 && lineD(x, y, fair) < fw / 2 + 22) return 'water';   /* 🏞️ nog-r2a creek across the par 5 */
    const d = lineD(x, y, fair); if(d < fw / 2) return 'fairway';
    if(d < fw / 2 + 22 && x > bounds.x0 && x < bounds.x1) return 'rough'; return 'deep'; };
  H.out = (x, y) => H.surf(x, y) === 'deep' || x < bounds.x0 || x > bounds.x1 || y < bounds.y0 || y > bounds.y1;
  H.toCup = b => hyp(cup.x - b.x, cup.y - b.y);
  /* ⛳ nog-r2s: every green leans one way (the rain runs off it) — its own seeded stream, so the hole itself is unchanged · gentle on 🌱, stronger by level (m/s² of downhill pull on a rolling ball) */
  { const rs = TK.rng((seed | 0) * 48271 + LEVELS.indexOf(level) * 7 + 3), lo = SLOPE[level] || SLOPE.basic, a = rs() * Math.PI * 2, m = lo[0] + (lo[1] - lo[0]) * rs();
    green.slope = {x: Math.cos(a) * m, y: Math.sin(a) * m, m, dirDeg: a / D2R, word: m < SLOPEW[0] ? 'GENTLE' : m < SLOPEW[1] ? 'MEDIUM' : 'STRONG'}; }
  return H; }
/* ⛳ nog-r2a par 4 / 5 (pitch "Nogshot — nog-r2p rounds, power + spin pitch.md" §2): the farm holes — par 4 bends round the hay bales (1 bend), par 5 follows the farm track (S-bend)
   + 🏞️ a creek across on 🔦+ (go over or lay up). Own seeded draws from the same stream; par 3 is untouched. len = the walk along the fairway. */
function longHole(seed, level, par, L0, r, rr){ const five = par >= 5, Lr = five ? L0.len5 : L0.len4, target = rr(Lr[0], Lr[1]), soft = level === 'basic', sd = r() < 0.5 ? -1 : 1;
  const big = soft ? [4, 12] : [8, 22];
  let pts = five ? [{x: 0, y: 0}, {x: 0.38, y: sd * rr(big[0], big[1])}, {x: 0.72, y: -sd * rr(big[0], big[1]) * 0.8}, {x: 1, y: 0}] : [{x: 0, y: 0}, {x: rr(0.55, 0.68), y: sd * rr(big[0], big[1])}, {x: 1, y: 0}];
  pts[pts.length - 1].y = clamp(pts[pts.length - 2].y + (r() < 0.5 ? -1 : 1) * rr(soft ? 2 : 5, soft ? 8 : 16), -34, 34);
  /* scale x so the walk along the fairway = the drawn length */
  let X = target; for(let k = 0; k < 4; k++){ let w = 0; for(let i = 1; i < pts.length; i++) w += hyp((pts[i].x - pts[i - 1].x) * X, pts[i].y - pts[i - 1].y); X *= target / w; }
  const fair = pts.map(p => ({x: Math.round(p.x * X * 10) / 10, y: Math.round(p.y * 10) / 10})), G = fair[fair.length - 1], gr = rr(L0.gr[0], L0.gr[1]), fw = rr(L0.fw[0], L0.fw[1]) + (five ? 2 : 1);
  let len = 0; for(let i = 1; i < fair.length; i++) len += hyp(fair[i].x - fair[i - 1].x, fair[i].y - fair[i - 1].y); len = Math.round(len);
  const green = {x: G.x, y: G.y, r: gr}, ca = r() * Math.PI * 2, cd = Math.sqrt(r()) * gr * 0.5, cup = {x: green.x + Math.cos(ca) * cd, y: green.y + Math.sin(ca) * cd, r: L0.cupR, cap: 1.6};
  const pv = fair[fair.length - 2], inDir = Math.atan2(G.y - pv.y, G.x - pv.x), bunkers = []; let side = r() < 0.5 ? -1 : 1;
  const nb = L0.bunk === 2 ? 1 + (r() < 0.6 ? 1 : 0) : 1;
  for(let i = 0; i < nb; i++){ const br = rr(2.4, 3.4), a = inDir + side * rr(65, 115) * D2R, d = gr + 1.9 + br; bunkers.push({x: green.x + Math.cos(a) * d, y: green.y + Math.sin(a) * d, r: br}); side = -side; }
  /* 🏖️ a fairway bunker on the OUTSIDE of the first bend (🐣+), half in the fairway edge — the landing zone asks "how far?" */
  if(!soft){ const b = fair[1], a0 = fair[0], c = fair[2], out = Math.sign(b.y - (a0.y + c.y) / 2) || 1, br = rr(3, 4.2); bunkers.push({x: b.x + rr(-6, 6), y: b.y + out * (fw / 2 + br * 0.45), r: br, fair: true}); }
  let creek = null;
  if(five && L0.creek){ const w = rr(4, 6), cx = green.x - gr - rr(26, 40); creek = {x: Math.round(cx * 10) / 10, w: Math.round(w * 10) / 10}; }
  const wsp = rr(L0.wind[0], L0.wind[1]), wd = TK.wind(seed * 31 + 7, wsp), ys = fair.map(p => p.y);
  const bounds = {x0: -14, x1: green.x + 30, y0: Math.min(...ys) - 48, y1: Math.max(...ys) + 48};
  const H = {seed, level, par, len, tee: {x: 0, y: 0}, fair, fw, green, cup, bunkers, creek, wind: {x: wd.x, y: wd.y, speed: wsp, dirDeg: wd.dirDeg}, bounds};
  return finishHole(H, L0); }
/* ⛳ nog-h1a green kinds: the pull on a ball at (x, y) — a plain tilted green = green.slope everywhere; a course green may add its own shape (dome · bowl · tier · split · ridge) via green.slopeAt */
const slAt = (H, x, y) => { const g = H.green; if(!g) return {x: 0, y: 0}; return g.slopeAt ? g.slopeAt(x, y) : g.slope || {x: 0, y: 0}; };
/* 🏌️ nog-h1a real bounce (Aowu 2026-12-19 15:37 "real world math … floor hardness vs grass soften the bounce"): the bounce-up speed = impact speed × e, and e FALLS as the ball hits harder
   (Penner's green fit e = 0.510 − 0.0375 v + 0.000903 v², v = the downward speed in m/s, v < 20) × how firm the ground is. The R&A ball–turf study (R04) measured e ≈ 0.20–0.45 for a driver landing
   on fairways, 0.14–0.30 for a 5 iron, 0.08–0.24 for a sand wedge → fairway ≈ 2 × the green fit, sand and long grass swallow the ball. Rolling drag per surface stays ThrowKit's (green 0.55 m/s² ≈ a Stimp 9–10 ft green).
   A golf ball's weight (45.9 g) cancels out of a bounce on firm ground — it matters in the air (ThrowKit's flight drag). */
const EFIRM = {green: 1, nogGreen: 1, nogIce: 1.1, snow: 0.05, fringe: 1.35, fairway: 2, tee: 2, rough: 0.8, deep: 0.4, sand: 0.3, wet: 0.55, hard: 3, ice: 2.4};
const eOf = (S, key, v) => { const f = EFIRM[key]; if(f == null) return S.e; const vv = Math.min(20, Math.max(0, v)); return clamp((0.510 - 0.0375 * vv + 0.000903 * vv * vv) * f, 0.02, 0.62); };
const SLOPE = {basic: [0.05, 0.09], beginner: [0.07, 0.13], intermediate: [0.11, 0.19], hard: [0.15, 0.24], extreme: [0.18, 0.28], hardcore: [0.22, 0.32]}, SLOPEW = [0.1, 0.18];
/* ⛳ nog-r2s putt roll on a sloped green: ThrowKit's ground roll (same drag per surface, same cup catch) + the green's downhill pull each step (ThrowKit untouched) */
function puttRoll(H, x, y, v, dirDeg, cup){ const d = (dirDeg || 0) * D2R, sl = (H.green && H.green.slope) || {x: 0, y: 0}, dt = 1 / 240, pts = [{x, y, z: 0, t: 0}], s = {x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v, t: 0}; let n = 0, inCup = false, still = 0, up = false;
  for(let i = 0; i < 12000; i++){ const k = H.surf(s.x, s.y), S = (k === 'green' && H.ice && TK.SURF.nogIce) || TK.SURF[k] || TK.SURF.fairway, sp = Math.hypot(s.vx, s.vy), hp = H.hGrad && k !== 'green' ? hillPull(H, s.x, s.y) : null; if((sp < 0.03 && !(hp && hyp(hp.x, hp.y) > S.drag && ++still < 480)) || S === TK.SURF.stick) break;
    const q = Math.max(0, sp - S.drag * dt) / (sp || 1e-9); s.vx *= q; s.vy *= q; if(hp){ s.vx += hp.x * dt; s.vy += hp.y * dt; } if(k === 'green'){ const g = slAt(H, s.x, s.y); s.vx += g.x * dt; s.vy += g.y * dt; }
    if(cup && cup.fun){ const cx = cup.x - s.x, cy = cup.y - s.y, cd = hyp(cx, cy) || 1e-6; if(!up && H.hAt(s.x, s.y) > CURL.up) up = true; if(up && cd < cup.fun){ const f = CURL.k * dt / cd, w = Math.max(0, 1 - CURL.slow * dt); s.vx = (s.vx + cx * f) * w; s.vy = (s.vy + cy * f) * w; } }
    if(cup && (!cup.fun || up) && hyp(s.x - cup.x, s.y - cup.y) < cup.r && sp < cup.cap){ s.x = cup.x; s.y = cup.y; inCup = true; pts.push({x: s.x, y: s.y, z: -0.06, t: s.t}); break; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt; if(++n % 8 === 0) pts.push({x: s.x, y: s.y, z: 0, t: s.t}); }
  if(!inCup) pts.push({x: s.x, y: s.y, z: 0, t: s.t}); return {pts, stop: {x: s.x, y: s.y, t: s.t}, inCup, bounces: 0, checked: 0, plugged: false, first: H.surf(x, y)}; }

/* ---------- 🏌️ club pick ---------- */
function suggest(dist, lie){ if(lie === 'green' || (lie === 'fringe' && dist <= 10) || (dist <= 4 && lie !== 'shallow')) return 'putter';
  if(lie === 'sand' && dist <= 55) return 'wedge'; if(lie === 'shallow') return dist <= carry('wedge', 1, lie, 'splash') ? 'wedge' : 'iron';
  for(const k of ['wedge', 'iron', 'wood', 'driver']) if(carry(k, 1, lie === 'tee' ? 'tee' : 'fairway') >= dist * 0.96) return k; return 'driver'; }

/* ---------- ⛰️ nog-h1b real hills ----------
   A hill hole (NogshotCourse crater · terraces · snail · switchback · dome) carries H.hAt(x, y) = ground height in metres (≥ 0) + H.hGrad(x, y) = its slope. Flat holes have neither → every line below falls back to the old code, number for number.
   📏 z in every path / roll point stays "height ABOVE THE GROUND right there" — so trees, bounces, tracer and shadows need no change; the Field adds the ground height when it draws. */
const DOWN = 9.81 * 5 / 7;   /* a rolling ball gains 5/7 of g · sin(slope): the rest turns into spin */
function hillPull(H, x, y){ const g = H.hGrad(x, y), k = -DOWN / Math.sqrt(1 + g.x * g.x + g.y * g.y); return {x: g.x * k, y: g.y * k}; }
/* the flight: ThrowKit's own path, launched from the ball's height; it lands where it first meets the ground. The lie tilts the shot (uphill lie = higher, downhill = lower), like real golf. */
function flyPath(H, ball, v, loft, dir, spin, lie){ const env = {wind: H.wind}; if(!H.hAt) return floatDown(H, TK.path(TK.launch(ball.x, ball.y, 0, v, loft, dir, 'ball', spin, lie), env), spin);
  const g = H.hGrad(ball.x, ball.y), a = dir * D2R, tilt = clamp(Math.atan(g.x * Math.cos(a) + g.y * Math.sin(a)) / D2R, -9, 16), L = TK.launch(ball.x, ball.y, H.hAt(ball.x, ball.y), v, Math.max(3, loft + tilt), dir, 'ball', spin, lie); return overHill(H, L, env, 0, spin); }
/* ☂️ nog-h2c: from the top of its arc the parasol opens → it sinks at FLOAT.sink and drifts slower and slower, pushed by the wind · no umbrella (spin.float) = the path as it was */
const FLOAT = {sink: 3.4, drift: 3.2, ease: 0.9, wind: 0.45};
function floatDown(H, P, spin){ if(!spin || !spin.float || !P || P.pts.length < 4) return P; const A = P.pts; let i = 0; while(i < A.length - 1 && A[i + 1].z >= A[i].z) i++; if(i < 2) return P;
  const out = A.slice(0, i + 1), w = H && H.wind, gl = H && H.hAt ? (x, y) => H.hAt(x, y) - 14 : () => 0, dt = 1 / 30, q = Object.assign({}, A[i]), p = A[i - 1], d0 = (q.t - p.t) || dt; let vx = (q.x - p.x) / d0, vy = (q.y - p.y) / d0, vz = 0; const wx = w ? (w.x || 0) * FLOAT.wind : 0, wy = w ? (w.y || 0) * FLOAT.wind : 0, h0 = Math.hypot(vx, vy) || 1, ux = vx / h0, uy = vy / h0, k = 1 - Math.exp(-dt / FLOAT.ease);
  for(let n = 0; n < 900; n++){ vx += (ux * FLOAT.drift + wx - vx) * k; vy += (uy * FLOAT.drift + wy - vy) * k; vz += (-FLOAT.sink - vz) * k * 1.6; const z = q.z + vz * dt, g = gl(q.x + vx * dt, q.y + vy * dt), f = z < g ? (q.z - g) / ((q.z - z) || 1) : 1; q.x += vx * dt * f; q.y += vy * dt * f; q.z = z < g ? g : z; q.t += dt * f; out.push({x: q.x, y: q.y, z: q.z, t: q.t}); if(f < 1) break; }
  return Object.assign({}, P, {pts: out, open: A[i].t, land: Object.assign({}, P.land, {x: q.x, y: q.y, z: q.z, t: q.t, vx, vy, vz, spin: 0, side: 0})}); }
/* 🐄 nog-h2: a ball knocked on by something that moves flies on from where it is (s = {x, y, z above the ground, vx, vy, vz, spin}) */
function flyFrom(H, s){ const env = {wind: H.wind}, L = {kind: 'ball', spin: s.spin || 0, side: 0, lie: '', x: s.x, y: s.y, z: s.z + (H.hAt ? H.hAt(s.x, s.y) : 0), vx: s.vx, vy: s.vy, vz: s.vz}; return H.hAt ? overHill(H, L, env, s.z) : TK.path(L, env); }
function overHill(H, L, env, z0, fl){ const P = floatDown(H, TK.path(L, env), fl), A = P.pts, out = [{x: L.x, y: L.y, z: z0, t: 0}]; let apex = 0;
  for(let i = 1; i < A.length; i++){ const q = A[i], p = A[i - 1], z = q.z - H.hAt(q.x, q.y);
    if(z <= 0){ const zp = out[i - 1].z, dt = (q.t - p.t) || 1e-3, at = f => ({x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, z: p.z + (q.z - p.z) * f}); let lo = 0, hi = 1; if(zp <= 0) hi = 0; else for(let k = 0; k < 9; k++){ const m = (lo + hi) / 2, c = at(m); if(c.z > H.hAt(c.x, c.y)) lo = m; else hi = m; }
      const c = at(hi), t = p.t + dt * hi, land = {x: c.x, y: c.y, z: 0, t, vx: (q.x - p.x) / dt, vy: (q.y - p.y) / dt, vz: (q.z - p.z) / dt - 9 * dt * (hi - 0.5), spin: L.spin, side: L.side};
      out.push({x: c.x, y: c.y, z: 0, t}); return {pts: out, land, apex, open: P.open}; }
    if(z > apex) apex = z; out.push({x: q.x, y: q.y, z, t: q.t}); }
  return {pts: out, land: P.land ? Object.assign({}, P.land) : null, apex}; }
/* bounce + roll on the hills: the same bounce rule as slopeRoll, measured against the TILTED ground (a ball on a bank kicks downhill, a ball into a wall stops) · rolling = drag against the downhill pull, and a fast ball flies off a crest */
function hillRoll(H, P, surf, cup){ const SURF = TK.SURF, G = 9.81, STEEP = 1.3, onG = k => k === 'green' || k === 'nogGreen' || k === 'nogIce', pts = P.pts.slice(), none = {inCup: false, bounces: 0, checked: 0, plugged: false}; if(!P.land) return Object.assign({pts, stop: null, first: null}, none);
  const L = P.land, first = surf(L.x, L.y), S0 = SURF[first] || SURF.fairway, end = {x: L.x, y: L.y, t: L.t}; if(S0 === SURF.stick) return Object.assign({pts, stop: end, first}, none);
  const g0 = H.hGrad(L.x, L.y), n0 = Math.sqrt(1 + g0.x * g0.x + g0.y * g0.y), hit = -(L.vz - g0.x * L.vx - g0.y * L.vy) / n0;
  if(S0.plug && hit > S0.plug){ pts.push({x: L.x, y: L.y, z: -0.03, t: L.t}); return Object.assign({pts, stop: end, first}, none, {plugged: true}); }
  const s = {x: L.x, y: L.y, z: H.hAt(L.x, L.y), vx: L.vx, vy: L.vy, vz: L.vz, t: L.t, back: L.spin || 0, side: L.side || 0, bounces: 0, air: true}, h0 = Math.hypot(L.vx, L.vy) || 1, ux0 = L.vx / h0, uy0 = L.vy / h0, dt = 1 / 240; let far = 0, cur = 0, n = 0, inCup = false, rate = null, still = 0;
  const bounce = (S, key) => { const g = H.hGrad(s.x, s.y), nl = Math.sqrt(1 + g.x * g.x + g.y * g.y), nx = -g.x / nl, ny = -g.y / nl, nz = 1 / nl, vn = s.vx * nx + s.vy * ny + s.vz * nz; if(vn >= 0) return;
      const vin = -vn, tx = s.vx + vin * nx, ty = s.vy + vin * ny, tz = s.vz + vin * nz, h = Math.hypot(tx, ty, tz) || 1e-9, ux = tx / h, uy = ty / h, uz = tz / h, sn = vin / Math.hypot(h, vin), keep = Math.max(0, 1 - 0.35 * S.grab - STEEP * sn * (S.soft != null ? S.soft : 0.6)),
        nh = h * keep - s.back * S.grab * 2 * (0.4 + sn), kick = s.side * S.grab * 0.8, wx = ny * uz - nz * uy, wy = nz * ux - nx * uz, wz = nx * uy - ny * ux; let up = vin * eOf(S, key, vin); s.back *= 0.4; s.side *= 0.4; s.bounces++; if(up < 0.6) up = 0;
      s.vx = ux * nh + wx * kick + nx * up; s.vy = uy * nh + wy * kick + ny * up; s.vz = uz * nh + wz * kick + nz * up;
      if(onG(key)){ const k = vin * (1 + up / vin), q = slAt(H, s.x, s.y); s.vx += k * q.x / G; s.vy += k * q.y / G; } s.air = up > 0; rate = null; };
  for(let i = 0; i < 12000; i++){ const key = surf(s.x, s.y), S = SURF[key] || SURF.fairway, grn = onG(key);
    if(s.air){ s.vz -= G * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const h = H.hAt(s.x, s.y); if(s.z <= h){ s.z = h; const k2 = surf(s.x, s.y); bounce(SURF[k2] || SURF.fairway, k2); } }
    else { if(S === SURF.stick) break; const sp = Math.hypot(s.vx, s.vy), p = grn ? slAt(H, s.x, s.y) : hillPull(H, s.x, s.y), pm = Math.hypot(p.x, p.y);
      if(sp < 0.03 && (grn || pm <= S.drag || ++still > 480)) break;
      if(sp < 0.03){ const k = (pm - S.drag) / pm * dt + 0.03 / pm; s.vx = p.x * k; s.vy = p.y * k; }   /* the bank is steeper than the grass can hold: it starts to roll */
      else { const q = Math.max(0, sp - S.drag * dt) / sp; s.vx = s.vx * q + p.x * dt; s.vy = s.vy * q + p.y * dt; }
      if(cup && Math.hypot(s.x - cup.x, s.y - cup.y) < cup.r && sp < cup.cap){ s.x = cup.x; s.y = cup.y; inCup = true; pts.push({x: s.x, y: s.y, z: -0.06, t: s.t + dt}); break; }
      s.x += s.vx * dt; s.y += s.vy * dt; const g = H.hGrad(s.x, s.y), r1 = g.x * s.vx + g.y * s.vy; s.z = H.hAt(s.x, s.y);
      if(!grn && rate != null && (r1 - rate) / dt < -G * 1.15 && sp > 2){ s.air = true; s.vz = rate; rate = null; } else { rate = r1; s.vz = r1; } }
    s.t += dt; cur = (s.x - L.x) * ux0 + (s.y - L.y) * uy0; if(cur > far) far = cur; if(++n % 8 === 0) pts.push({x: s.x, y: s.y, z: Math.max(0, s.z - H.hAt(s.x, s.y)), t: s.t}); }
  if(!inCup) pts.push({x: s.x, y: s.y, z: 0, t: s.t}); return {pts, stop: {x: s.x, y: s.y, t: s.t}, inCup, bounces: s.bounces, checked: Math.max(0, far - cur), plugged: false, first}; }
/* ⛰️ "plays like": uphill plays longer, downhill shorter (flat = the plain distance) */
function plays(H, a, b){ const d = hyp(b.x - a.x, b.y - a.y); return H.hAt ? Math.max(1, d + (H.hAt(b.x, b.y) - H.hAt(a.x, a.y)) * 1.1) : d; }
/* how far a full pull of this club carries from here, that way (hills change it) */
function reachOf(H, ball, k, aim, lie, style, ctl){ const st = sitOf(H, ball); if(st){ style = st; lie = lieOf(H, ball); } if(!H.hAt) return carry(k, 1, lie, style); const l = landOf(H, ball, CB[k], 1, aim, ctl, style); return hyp(l.x - ball.x, l.y - ball.y); }

/* ---------- 💥 one shot ---------- */
const SIDE = {P: 0, G: 3, g: 7, M: 14}, PSIDE = {P: 0, G: 1.5, g: 3.5, M: 7};
/* 🌳 nog-h2b: a trunk stands on a little mound of roots — a ball that stops right beside it rolls on down to 1.75 m, so the golfer always has room to stand (and never stands in the trunk) */
const ROOTS = 1.75;
function offRoots(H, R, stop){ if(!H.blocks) return; const t = H.blocks.find(q => q.k === 'tree' && q.tr > 0 && hyp(stop.x - q.x, stop.y - q.y) < ROOTS + q.tr); if(!t) return; const d = hyp(stop.x - t.x, stop.y - t.y), a0 = d > 0.05 ? Math.atan2(stop.y - t.y, stop.x - t.x) : 0;
  for(let i = 0; i < 9; i++){ const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.6, x = t.x + Math.cos(a) * (ROOTS + t.tr), y = t.y + Math.sin(a) * (ROOTS + t.tr), g = H.surf(x, y); if(g === 'water' || g === 'sand' || H.out(x, y) || H.blocks.some(q => q !== t && hyp(x - q.x, y - q.y) < (q.k === 'tree' ? ROOTS + q.tr : (q.r || 0.6) + 0.5))) continue;
    if(R.pts && R.pts.length){ const l = R.pts[R.pts.length - 1], T = 0.55 + d * 0.1; for(let k = 1; k <= 8; k++){ const u = k / 8, e = 1 - (1 - u) * (1 - u); R.pts.push(Object.assign({}, l, {x: stop.x + (x - stop.x) * e, y: stop.y + (y - stop.y) * e, t: l.t + T * u})); } }
    stop.x = x; stop.y = y; if(R.stop) R.stop = Object.assign({}, R.stop, {x, y}); return; } }
function shoot(H, ball, o){ const c = CB[o.club] || CB.iron, lie = lieOf(H, ball), L = TK.LIES[lie] || TK.LIES.fairway, g = o.grade || 'P', sg = (o.err || 0) < 0 ? -1 : 1;
  const pw = powerOf(H.level, c.k === 'putter' ? 0 : overOf(o), g, c.k), pk = perkOf(c.k);   /* 🔥 nog-r2b */
  o = Object.assign({}, o, {lie, style: eff(H, ball, o.style), power: pw.over > 0 ? pw.v : false, sideK: pw.side, ctl: c.k === 'putter' ? null : ctlFor(H.level, o.ctl)});
  const sideErr = (c.k === 'putter' ? PSIDE[g] : SIDE[g] * (pk && pk.sandCtrl && lie === 'sand' ? pk.sandCtrl : (L.ctrl || 1)) * pw.miss * styleOf(o.style, c.k).miss) * (g === 'P' ? 0 : sg), dir = (o.aim || 0) + sideErr, cup = H.cup;
  let P, R, gim = null;
  if(c.k === 'putter'){ R = puttRoll(H, ball.x, ball.y, o.curl ? CURL.v0 + (CURL.v1 - CURL.v0) * o.pull : vOf(c, o.pull), dir, o.curl ? curlCup(H) : cup);   /* nog-r2s: rolls down the green's slope */ P = {pts: [{x: ball.x, y: ball.y, z: 0, t: 0}], land: null, apex: 0}; }
  else { const Lo = launchOf(c, o.pull, o), loft = Lo.loft - (g === 'M' ? Math.min(6, Math.max(0, Lo.loft - 3)) : 0);   /* r1ef: a miss never drives a low-loft stamp (⚾ 🏒) into the ground */ P = flyPath(H, ball, Lo.v, loft, dir, Lo.spin, lie); const bk = blockHit(H, P); if(bk) P = bk.P; R = rollOf(H, P, c.k, o.ctl, o.style); if(bk) R.block = bk.k;
    if(o.clk != null && H.gim){ const m = H.gim.run({P, R}, o.clk, {still: o.still, fly: s => flyFrom(H, s), block: p => blockHit(H, p), roll: p => rollOf(H, p, c.k, null, null)}); if(m.ev.length || m.moved){ if(R.block && !m.R.block) m.R.block = R.block; P = m.P; R = m.R; gim = m.ev.length ? m.ev : gim; } } }   /* 🐄💦 nog-h2: only a real shot (clk = the hole's clock) meets what moves; aiming and robots' plans don't */
  let stop = R.stop ? {x: R.stop.x, y: R.stop.y} : {x: ball.x, y: ball.y}; const wet = !R.inCup && H.surf(stop.x, stop.y) === 'water', shallow = wet && !!H.shallow && H.shallow(stop.x, stop.y), water = wet && !shallow, out = !R.inCup && (water || H.out(stop.x, stop.y));
  /* 🏞️ nog-r2a: in the creek = +1, drop on the bank you hit from (on the fairway line) */
  const drop = water ? dropOf(H, ball, stop) : null;
  let sand = !R.inCup && H.surf(stop.x, stop.y) === 'sand';
  if(sand && LV[H.level].sandOut){ const gx = H.green.x - stop.x, gy = H.green.y - stop.y, gl = hyp(gx, gy) || 1; for(let i = 0; i < 40 && H.surf(stop.x, stop.y) === 'sand'; i++){ stop.x += gx / gl * 0.5; stop.y += gy / gl * 0.5; } sand = 'out'; }   /* 🌱 the ball hops out of the sand */
  if(!R.inCup && !out && !shallow) offRoots(H, R, stop);
  const free = water && LV[H.level].retake ? true : false;   /* 🦆 nog-h1a: on 🌱 a duck paddles the ball back — no stroke */
  const res = {P, R, stop, inCup: !!R.inCup, lie, out, water, drop, free, block: R.block || null, sand, side: sideErr, dir, club: c.k, power: pw.over > 0, over: pw.over, pshot: pw.shot, ctl: o.ctl || null, style: c.k === 'putter' ? 'classic' : styleOf(o.style, c.k).k}; if(shallow) res.shallow = true; if(gim) res.gim = gim; return res; }

function fairY(H, x){ const f = H.fair; for(let i = 1; i < f.length; i++) if(x <= f[i].x || i === f.length - 1){ const a = f[i - 1], b = f[i], t = clamp((x - a.x) / ((b.x - a.x) || 1), 0, 1); return a.y + (b.y - a.y) * t; } return 0; }
function dropOf(H, ball, stop){ if(H.dropAt) return H.dropAt(ball, stop); const ck = H.creek; if(!ck) return {x: ball.x, y: ball.y}; const x = ball.x < ck.x ? ck.x - ck.w / 2 - 2.5 : ck.x + ck.w / 2 + 2.5; return {x, y: fairY(H, x)}; }
/* 🌀 nog-r2b readable spin: what the ball does AFTER it lands, for the 🎯 drop marker — '+9 m roll' · 'STOPS' · '↩ spins back 2 m' (a clean shot, this hole's wind + slope) */
function spinWord(H, ball, club, pull, aim, ctl, style, over){ const c = CB[club]; if(!c || c.k === 'putter') return null;
  const s = shoot(H, ball, {club, pull, aim, grade: 'P', ctl, style, over}), L = s.P.land; if(!L || s.water || s.R.inCup) return null;
  const u = {x: Math.cos(s.dir * D2R), y: Math.sin(s.dir * D2R)}, roll = (s.stop.x - L.x) * u.x + (s.stop.y - L.y) * u.y;
  return roll < -0.4 ? {k: 'back', m: -roll, w: '↩ spins back ' + Math.max(1, Math.round(-roll)) + ' m'} : roll < 1.5 ? {k: 'stop', m: roll, w: 'STOPS'} : {k: 'roll', m: roll, w: '+' + Math.round(roll) + ' m roll'}; }
/* ---------- 🎯 aiming helpers (bisection on the real physics, this hole's wind) ---------- */
const dirTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R;
function landOf(H, ball, c, pull, aim, ctl, style){ ctl = ctlFor(H.level, ctl); style = eff(H, ball, style); const lie = lieOf(H, ball), Lo = launchOf(c, pull, {ctl, style, lie}), P = flyPath(H, ball, Lo.v, Lo.loft, aim, Lo.spin, lie); return P.land || {x: ball.x, y: ball.y}; }
function plan(H, ball, target, club, ctl, style){ const c = CB[club] || CB.iron, dist = hyp(target.x - ball.x, target.y - ball.y); let aim = dirTo(ball, target), pull = 1, land = null;
  const hl = !!H.hAt; for(let pass = 0; pass < (hl ? 2 : 3); pass++){ let lo = 0.02, hi = 1;
    for(let i = 0; i < (hl ? 14 : 22); i++){ const m = (lo + hi) / 2, l = landOf(H, ball, c, m, aim, ctl, style), d = (l.x - ball.x) * Math.cos(aim * D2R) + (l.y - ball.y) * Math.sin(aim * D2R); if(d < dist) lo = m; else hi = m; }
    pull = (lo + hi) / 2; land = landOf(H, ball, c, pull, aim, ctl, style); const e = dirTo(ball, land) - dirTo(ball, target); aim -= e; }
  return {pull, aim, land}; }
function puttFor(H, ball){ const c = CB.putter, a0 = dirTo(ball, H.cup), cd = H.toCup(ball), T = {x: H.cup.x + Math.cos(a0 * D2R) * 0.35, y: H.cup.y + Math.sin(a0 * D2R) * 0.35}, d = cd + 0.35; let aim = a0, pull = 0.5;
  /* nog-r2s: read the break — strength so the ball stops 0.35 m past the cup, then turn the aim by how far the slope bent it (5 passes) */
  for(let pass = 0; pass < 5; pass++){ let lo = 0, hi = 1;
    for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2, st = puttRoll(H, ball.x, ball.y, vOf(c, m), aim, null).stop; if(hyp(st.x - ball.x, st.y - ball.y) < d) lo = m; else hi = m; }
    pull = (lo + hi) / 2; const pts = puttRoll(H, ball.x, ball.y, vOf(c, pull), aim, null).pts; let best = pts[0], bd = 1e9; for(const q of pts){ const dd = hyp(q.x - H.cup.x, q.y - H.cup.y); if(dd < bd){ bd = dd; best = q; } }
    let e = dirTo(ball, best) - a0; e = ((e + 540) % 360) - 180; if(Math.abs(e) < 0.03) break; aim -= e; }   /* the line must pass over the cup (closest point of the roll), not just stop beside it */
  return {pull, aim, brk: aim - a0}; }
/* 🌱 the marker placed for you: the landing spot that rolls on to the cup (2 roll-back corrections), never past the club's reach */
/* ⛳ nog-r2a lay-up: when the cup is out of reach (par 4 / 5), the spot to play to = the farthest point ON the fairway line that the ball can reach
   (carry + roll), never cutting through the deep grass, never into / just short of the creek unless it carries over. null = go for the green. */
const ROLLS = {driver: 0.22, wood: 0.18, iron: 0.13, wedge: 0.04};   /* nog-h1a: re-measured with the real bounce (fairway, full pull) */
const totalOf = (k, lie, style) => carry(k, 1, lie, style) * (1 + (ROLLS[k] || 0));
function layup(H, ball, style, force){ style = eff(H, ball, style); if(H.layAt) return H.layAt(ball, style, force, {carry, totalOf, shoot, plan, botCtl, plays: H.hAt ? plays : null}); const lie0 = H.surf(ball.x, ball.y), lie = lie0 === 'tee' ? 'tee' : 'fairway', ks = lie0 === 'sand' ? ['wedge'] : ['driver', 'wood', 'iron', 'wedge'];
  if(H.par <= 3 || lie0 === 'green' || lie0 === 'fringe') return null;
  const reach = Math.max(...ks.map(k => carry(k, 1, lie, style))); if(H.toCup(ball) <= reach * 1.02 && !force) return null;
  const R = Math.max(...ks.map(k => totalOf(k, lie, style))) * 0.94, ck = H.creek, f = H.fair; let best = null;
  for(let x = ball.x + 8; x <= H.green.x - H.green.r; x += 2){ const p = {x, y: fairY(H, x)}, d = hyp(p.x - ball.x, p.y - ball.y); if(d > R) break;
    let ok = true; for(let t = 0.1; t < 1 && ok; t += 0.1){ const q = {x: ball.x + (p.x - ball.x) * t, y: ball.y + (p.y - ball.y) * t}; if(lineD(q.x, q.y, f) > H.fw / 2 + 6) ok = false; }
    for(const b of H.bunkers) if(hyp(p.x - b.x, p.y - b.y) < b.r + 4) ok = false;
    if(ck){ const near = ck.x - ck.w / 2, farX = ck.x + ck.w / 2; if(ball.x < near && p.x > near - 10){ if(p.x < farX + 8) ok = false; else if(farX + 6 - ball.x > reach * 0.92) ok = false; } }
    if(ok) best = {x: p.x, y: p.y, d}; }
  if(!best) return null;
  let k = ks[ks.length - 1]; for(const c of ks.slice().reverse()) if(totalOf(c, lie, style) >= best.d * 0.98){ k = c; break; } else k = ks[0];
  return {x: best.x, y: best.y, club: k}; }
/* ⛰️ on hills one roll can run away down a bank, so the plain "aim shorter by the roll" steps are not enough: try a few landing spots along the line and keep the one that comes to rest nearest the goal */
function hillTarget(H, ball, k, ctl, style, goal, t0){ const a = dirTo(ball, goal) * D2R, c = Math.cos(a), s = Math.sin(a), C = [t0, goal].concat([-4, -8, -13, -19, 4, 8].map(o => ({x: goal.x + c * o, y: goal.y + s * o}))); let best = null;
  const tryT = t => { if((t.x - ball.x) * c + (t.y - ball.y) * s < 3) return; const p = plan(H, ball, t, k, ctl, style), r = shoot(H, ball, {club: k, pull: p.pull, aim: p.aim, grade: 'P', style, ctl}), ls = r.inCup ? null : H.surf(r.stop.x, r.stop.y), v = r.inCup ? 0 : hyp(r.stop.x - goal.x, r.stop.y - goal.y) + (r.out || r.water ? 80 : 0) + (r.block ? 15 : 0) + (ls === 'sand' ? 8 : ls === 'rough' ? 3 : 0); if(!best || v < best.v) best = {v, t: {x: t.x, y: t.y}, stop: r.stop}; };
  C.forEach(tryT); for(let i = 0; i < 2 && best && best.v > 1.5; i++){ const b = best; tryT({x: b.t.x + (goal.x - b.stop.x) * 0.5, y: b.t.y + (goal.y - b.stop.y) * 0.5}); }
  return best ? best.t : t0; }
function bestTarget(H, ball, club, style, ctl){ const lie = lieOf(H, ball); style = eff(H, ball, style); let lay = layup(H, ball, style);
  if(!lay && H.layAt && !club && lie !== 'green'){ const k0 = suggest(plays(H, ball, H.cup), lie); if(k0 !== 'putter'){ const p0 = plan(H, ball, H.cup, k0, ctl, style), s0 = shoot(H, ball, {club: k0, pull: p0.pull, aim: p0.aim, grade: 'P', style, ctl}); if(s0.water || s0.out || s0.block || (H.lineOk && !H.lineOk(ball, H.cup))) lay = layup(H, ball, style, true); } }   /* nog-h1a: a pond / tree / hedge on the straight line → play the safe way */
  const k = club || (lay ? lay.club : suggest(plays(H, ball, H.cup), lie));
  if(k === 'putter') return {x: H.cup.x, y: H.cup.y, club: k};
  const goal = lay || H.cup; let t = {x: goal.x, y: goal.y};
  if(lay){ for(let i = 0; i < 3; i++){ const p = plan(H, ball, t, k, ctl, style), s = shoot(H, ball, {club: k, pull: p.pull, aim: p.aim, grade: 'P', style, ctl});
      t = {x: t.x + (goal.x - s.stop.x) * 0.85, y: t.y + (goal.y - s.stop.y) * 0.85}; } }
  else
  for(let i = 0; i < 3; i++){ const p = plan(H, ball, t, k, ctl, style), s = shoot(H, ball, {club: k, pull: p.pull, aim: p.aim, grade: 'P', style, ctl}); if(s.inCup) break;
    t = {x: t.x + (H.cup.x - s.stop.x) * 0.85, y: t.y + (H.cup.y - s.stop.y) * 0.85}; }
  if(H.hAt) t = hillTarget(H, ball, k, ctl, style, goal, t);
  const reach = reachOf(H, ball, k, dirTo(ball, t), lie === 'tee' ? 'tee' : 'fairway', style, ctl) * 0.98, d = hyp(t.x - ball.x, t.y - ball.y);
  if(d > reach){ t = {x: ball.x + (t.x - ball.x) * reach / d, y: ball.y + (t.y - ball.y) * reach / d}; }
  return {x: t.x, y: t.y, club: k}; }
function careful(H, ball){ const lie = lieOf(H, ball); let lay = layup(H, ball), k = lay ? lay.club : suggest(plays(H, ball, H.cup), lie);
  if(!lay && k !== 'putter' && lie !== 'green'){ const c0 = botCtl(H, k, null), t0 = bestTarget(H, ball, k, null, c0), p0 = plan(H, ball, t0, k, c0), s0 = shoot(H, ball, {club: k, pull: p0.pull, aim: p0.aim, grade: 'P', ctl: c0});
    if(s0.water || s0.out || s0.block || (H.lineOk && !H.lineOk(ball, H.cup))){ const l2 = layup(H, ball, null, true); if(l2){ lay = l2; k = l2.club; } } }   /* nog-h1a: the straight shot would splash / run out / hit a tree → the safe way */
  if(k === 'putter'){ const p = puttFor(H, ball); return {club: k, pull: p.pull, aim: p.aim, grade: 'P', err: 0}; }
  const ctl = botCtl(H, k, lay), t = bestTarget(H, ball, k, null, ctl), p = plan(H, ball, t, k, ctl); return {club: k, pull: p.pull, aim: p.aim, grade: 'P', err: 0, target: t, ctl}; }
/* 🌀 nog-r2b 🤖 spin on 🔦+: ⬇️ backspin into the green (wedge / iron) · ⬆️ topspin on a long fairway lay-up (wood / driver, never toward a creek) */
function botCtl(H, k, lay){ if(['basic', 'beginner'].includes(H.level)) return null;
  if(!lay && (k === 'wedge' || k === 'iron')) return {u: -1, s: 0}; if(lay && !H.creek && (k === 'wood' || k === 'driver')) return {u: 1, s: 0}; return null; }
/* 🤖 Robo-Caddie: aims like the careful bot, presses like GaugeKit's bot at this level, pulls a little off */
const BOTP = {basic: [0.2, 0.35, 0.3], beginner: [0.3, 0.35, 0.25], intermediate: [0.4, 0.35, 0.18], hard: [0.55, 0.3, 0.12], extreme: [0.62, 0.26, 0.09], hardcore: [0.7, 0.22, 0.07]};
function bot(level, seed){ const r = TK.rng((seed | 0) * 13 + 5), B = BOTP[level] || BOTP.basic;
  const press = () => { const x = r(); return x < B[0] ? 'P' : x < B[0] + B[1] ? 'G' : x < B[0] + B[1] + B[2] ? 'g' : 'M'; };
  return {press, shot(H, ball){ const s = careful(H, ball), g = press(), off = {P: 0.04, G: 0.1, g: 0.18, M: 0.28}[g];
    return Object.assign(s, {grade: g, err: r() < 0.5 ? -0.1 : 0.1, pull: clamp(s.pull * (1 + (r() * 2 - 1) * off), 0.05, 1)}); }}; }

/* ---------- 📋 whole hole, no screen (tests · fairPar) ---------- */
function play(H, who){ let ball = {x: H.tee.x, y: H.tee.y}, n = 0; const cap = capOf(H.par);
  while(n < cap){ const s = who(H, ball, n); const res = shoot(H, ball, s); n++; if(res.inCup) return n; if(res.drop){ ball = res.drop; if(!res.free) n++; } else if(!res.out) ball = res.stop; }
  return cap + 1; }
function fairPar(H, tries){ const out = []; for(let i = 0; i < (tries || 20); i++) out.push(play(H, careful)); out.sort((a, b) => a - b); return out[out.length >> 1]; }
function order(players, H){ const left = players.filter(p => !p.done); if(!left.length) return null; return left.slice().sort((a, b) => H.toCup(b.ball) - H.toCup(a.ball) || a.seat - b.seat)[0]; }

/* ---------- 🏁 scoring ---------- */
function sticker(n, par){ if(n === 1) return {em: '🎯', name: 'Hole in one!'}; const d = n - par;
  return d <= -3 ? {em: '🦢', name: 'Albatross!'} : d === -2 ? {em: '🦅', name: 'Eagle!'} : d === -1 ? {em: '🐦', name: 'Birdie!'} : d === 0 ? {em: '⛳', name: 'Par'} :
    d === 1 ? {em: '🟡', name: 'Bogey'} : d === 2 ? {em: '🟠', name: 'Double bogey'} : {em: '🔵', name: '+' + d}; }
const score = (n, par, level) => Math.max(0, par + 3 - n) * 10 * ((LV[level] || {}).mult || 1);
const stars = (n, par, finished) => n <= par ? 3 : n <= par + 2 ? 2 : finished ? 1 : 0;
/* feats sent with saveLevelResult (GameData FEAT_DEFS nogshot) */
/* feats: one hole {strokes, par} or a round {holes: [{strokes, par}], loop} (nog-r2a + eagles · loops) */
const feats = rec => { const hs = rec.holes || [{strokes: rec.strokes, par: rec.par}];
  return {holes: hs.length, pars: hs.filter(h => h.strokes <= h.par).length, birdies: hs.filter(h => h.strokes < h.par).length, aces: hs.filter(h => h.strokes === 1).length,
    eagles: hs.filter(h => h.strokes <= h.par - 2).length, loops: rec.loop ? 1 : 0, longPutt: Math.round(rec.longPutt || 0), bestSwings: rec.perfects || 0, powerShots: rec.powerShots || 0, backspinGreens: rec.backspinGreens || 0, swipeShoos: rec.swipeShoos || 0, pondHops: (rec.deeds || {}).hops || 0, braveWays: (rec.deeds || {}).brave || 0, goldApples: (rec.deeds || {}).apples || 0, cowBonks: (rec.deeds || {}).cows || 0}; };   /* nog-r2b 🔥 + 🌀 · nog-r5a 🦝 */
/* 🗺️ nog-r2a rounds: ⛳ 1 hole (par 3 · 4 · 5) · ⚡ 3 holes (3 · 4 · 5 = par 12) · 🏆 the Meadow Loop 9 holes (par 35, the SAME 9 holes every time on a level = fair records) */
const ROUNDS = {'3': [3, 4, 5], '9': [3, 4, 5, 3, 4, 3, 5, 4, 4]};
const LOOP_SEEDS = [4101, 4213, 4327, 4441, 4553, 4667, 4783, 4889, 4999];
function round(kind, seed){ const pars = ROUNDS[kind] || [3]; return pars.map((par, i) => ({par, seed: kind === '9' ? LOOP_SEEDS[i] : (seed | 0) + i * 37})); }
const roundPar = list => list.reduce((a, h) => a + h.par, 0);
const roundStars = (n, par, holes, finished) => n <= par ? 3 : n <= par + holes ? 2 : finished ? 1 : 0;

const api = {CURL, FLOAT, floatDown, SIT, sitOf, lieOf, CLUBS, CB, vOf, vShot, POWER, REL, rollOf, carry, LEVELS, LV, GOAL, live, CAP, capOf, makeHole, layup, totalOf, fairY, dropOf, ROUNDS, LOOP_SEEDS, round, roundPar, roundStars, suggest, shoot, plan, puttFor, puttRoll, slopeRoll, SLOPE, bestTarget, careful, bot, play, fairPar, order, sticker, score, stars, feats, dirTo, SIDE, PSIDE, spinOf, CTL, STYLES, SB, styleOf, launchOf, per, ZONE, PZ, zoneOf, powerOf, overOf, ctlFor, botCtl, spinWord, PERK, bag, perkOf, pAt, perkV, slAt, blockHit, flyPath, flyFrom, plays, reachOf, hillPull, version: 'nog-h2a'};
if(typeof window !== 'undefined') window.NogshotEngine = api; if(typeof module !== 'undefined') module.exports = api;
})();
