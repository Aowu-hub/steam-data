
(function(){
'use strict';
const hyp = Math.hypot, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/* what each throw toy sounds like when it touches something: [code, loudness, pitch] */
const TIP = {'🥊': ['pillow.hit', 0.65, 0.95], '🪠': ['bubble.pop', 0.6, 0.8], '🧽': ['land.soft', 0.6, 1.15], '🎨': ['splat', 0.5, 1.1], '❄️': ['step.snow', 0.6, 1], '💧': ['water.small', 0.7, 0.95], '🫧': ['bubble.pop', 0.5, 1.25]};
/* one step on each ground: [code, loudness, pitch] */
const STEP = {grass: ['step.grass', 0.3, 1], wood: ['step.wood', 0.3, 1.1], stone: ['step.stone', 0.35, 1.1], soft: ['step.soft', 0.45, 1], water: ['water.small', 0.22, 1.2], hoof: ['step.grass', 0.5, 0.85]};
const HEAR = 26;   /* metres: past this you hear nothing */
const ground = (z, h) => h > 0.5 ? 'wood' : /Stone|Gate/.test(z) ? 'stone' : /Boardwalk/.test(z) ? 'wood' : /Sand|Home|Hut|Pool|Middle|Pocket/.test(z) ? 'soft' : 'grass';

function make({wild, duck, ear}){
  const U = window.UISound, mate = k => k[0] === 'c' && k.length > 1;
  try { UISound.need && UISound.need(['body', 'box', 'toon', 'step', 'wood', 'stone', 'toy', 'win', 'party']); } catch(e){}
  const old = k => { try { if(U && k) U.play(k); } catch(e){} };
  const play = (l, or, o) => { if(!U) return; if(!U.sfx) return old(or); try { U.sfx(l[0], Object.assign({v: l[1], rate: l[2] || 1, or}, o)); } catch(e){} };
  /* how loud and from which side something at x, z is heard */
  const at = (x, z) => { const m = ear(), dx = x - m.x, dz = z - m.z, d = hyp(dx, dz), k = clamp(1 - d / HEAR, 0, 1); return {d, k: k * k, pan: d < 1 ? 0 : clamp((-dx * Math.cos(m.yaw) + dz * Math.sin(m.yaw)) / d, -1, 1) * 0.7}; };
  /* the kit plays one code only once in 120 ms, so what I do comes first: mine waits a blink if a robot's just played, a robot's stays out for 150 ms after mine */
  const LAST = {}, now = () => performance.now();
  const mine = (l, or, o) => { const t = LAST[l[0]], w = t && !t.me ? clamp(121 - (now() - t.t), 0, 121) / 1000 : 0; LAST[l[0]] = {t: now() + w * 1000, me: true}; play(l, or, w ? Object.assign({delay: w}, o) : o); };
  const from = (l, x, z, or, o) => { const q = at(x, z), t = LAST[l[0]]; if(q.k <= 0.04 || t && t.me && now() - t.t < 150 || o && o.reach < q.d) return; if(!t || now() - t.t >= 120) LAST[l[0]] = {t: now(), me: false}; play([l[0], l[1] * q.k, l[2]], q.k > 0.4 ? or : null, {pan: q.pan}); };
  const near = (l, st, k, or, o) => k === 'c' ? mine(l, or) : st.B[k] && from(l, st.B[k].x, st.B[k].z, or, o);
  /* a toy meets a runner: on me = full, from me = never under 0.4 (it is what I aimed for), the rest by distance */
  const bonk = (st, by, tip, on, or) => { const l = TIP[tip], v = st.B[on]; if(!l || !v) return; if(on === 'c') return mine(l, or); if(by !== 'c') return from(l, v.x, v.z, or); const q = at(v.x, v.z); mine([l[0], Math.max(Math.min(l[1], 0.4), l[1] * q.k), l[2]], or, {pan: q.pan}); };
  const good = delay => { if(U && U.sfx) play(['ui.good', 0.8], 'success', {delay}); else old('success'); };

  let gig = 0, seen = 0, dry = 0;   /* 👀 the lamp finds me: at most every 5 s */
  function event(st, e){ const [k, a, b, c] = e, me = a === 'c';
    if(k === 'shot') near(['swing.arm', me ? 0.5 : 0.3, 1.1], st, a, 'pop', {reach: 8});
    else if(k === 'hit') bonk(st, a, b, c, 'tick');
    else if(k === 'tag'){ bonk(st, a, b, c); if(c === 'c') play(['power.down', 0.5, 1], 'error', {delay: 0.08}); else if(me) good(0.12); else if(mate(a)) play(['glass.note', 0.5], 'coin', {delay: 0.1}); }   /* 😵 your light goes out · 💡 a kind "well done" */
    else if(k === 'relight'){ if(me) play(['power.up', 0.5, 1]); }
    else if(k === 'fly'){ if(me) play(duck ? ['squeak', 0.4, 1] : ['slide.up', 0.35, 1], 'whoosh'); }
    else if(k === 'charged') play(a[0] === 'c' ? ['star.arcade', 0.6] : ['soft.string', 0.4], 'coin');
    else if(k === 'kick') near(['glass.tap', 0.9, 0.85], st, a, 'whoosh');
    else if(k === 'pop') from(['confetti', 0.9, 1], b, c, 'boom');
    else if(k === 'round') play(['star.arcade', 0.6], 'coin');
    else if(k === 'round-end'){ if(b === 'time') me ? good(0) : play(['soft.string', 0.5], 'error'); }
    else if(k === 'refill'){ if(me) play(['wood.tap', 0.7, 1.25], 'coin'); }
    /* moving about: only your own */
    else if(k === 'jump'){ if(me) play(['step.soft', 0.7, 1.15], 'tick'); }
    else if(k === 'splash'){ if(b === undefined) near(st.B[a] && st.B[a].wet ? ['water.splash', me ? 0.6 : 0.4, 1] : ['water.small', 0.5, 1.1], st, a, me ? 'pop' : null); }   /* b = a 💧 balloon burst: land() plays that one */
    else if(k === 'dive'){ if(me) play(['water.small', 0.7, 0.8], 'whoosh'); }
    else if(k === 'up'){ if(me) play(['water.small', 0.6, 1.2], 'pop'); }
    else if(k === 'climb'){ if(me){ play(['step.wood', 0.6, 1], 'tick'); play(['step.wood', 0.5, 1.1], null, {delay: 0.28}); play(['step.wood', 0.5, 1.05], null, {delay: 0.56}); } }
    else if(k === 'camo'){ if(me) play(wild ? ['step.grass', 0.8, 0.9] : ['box.tap', 0.8, 0.95], 'coin'); }
    else if(k === 'pipe'){ if(me) play(st.B.c.burrow ? ['dig', 0.7, 1] : ['cloth', 0.7, 1]); }
    else if(k === 'push') near(['wood.creak', 0.5, 1], st, a, me ? 'tick' : null);
    /* 🙈 Hide & Seek */
    else if(k === 'go') good(0);
    else if(k === 'freeze'){ const v = st.B[b]; if(v) near(['glass.tap', 0.8, 0.9], st, b, 'tick'); if(b === 'c') play(['soft.string', 0.5], 'error', {delay: 0.15}); else if(me) good(0.12); }
    else if(k === 'thaw'){ if(me || b === 'c') good(0); else play(['glass.note', 0.4], 'coin'); }
    else if(k === 'spotted'){ if(me && !(seen > st.t && seen < st.t + 5.1)){ seen = st.t + 5; play(['ui.bump', 0.8], 'tick'); } }
    else if(k === 'help') play(['ui.ask', 0.7], 'coin');
    else if(k === 'empty'){ if(!(dry > st.t && dry < st.t + 1.6)){ dry = st.t + 1.5; play(['ui.no', 0.5], 'error'); } }   /* the pouch is empty: at most every 1.5 s */
    else if(k === 'giggle'){ if(st.B[a] && !(st.t < gig && st.t > gig - 8.1)) gig = st.t + 8, from(['squeak', 0.45, 1.2], st.B[a].x, st.B[a].z, 'pop'); } }

  const land = s => { if(s.barrel) from(['glass.tap', 0.6, 1], s.x1, s.z1); else if(!s.hit && TIP[s.tip]) from(TIP[s.tip], s.x1, s.z1); };   /* a toy that met a runner already sounded with its hit */

  const W = {x: null, z: 0, d: 0, air: false};
  function walk(st, g){ const m = st.B.c, fly = m.dim || m.pipe > 0 || m.dive, air = m.air > 0 || (m.jy || 0) > 0.05 || !!m.climb; if(W.x == null || fly){ W.x = m.x; W.z = m.z; W.d = 0; W.air = air; return; }
    const d = hyp(m.x - W.x, m.z - W.z); W.x = m.x; W.z = m.z; const on = m.wet ? 'water' : m.ride ? 'hoof' : ground(g.zoneAt(m.x, m.z) || '', m.h);
    if(W.air && !air && !m.wet){ play(['land.soft', 0.5, 1]); W.d = 0; }
    W.air = air; if(air || d > 1) return; W.d += m.crouch ? d * 0.6 : d; if(W.d < (on === 'water' ? 1.7 : on === 'hoof' ? 1.5 : 1.15)) return; W.d = 0; const l = STEP[on]; play([l[0], l[1] * (m.crouch ? 0.5 : 1), l[2]]); }
  return {event, land, walk, at, reset(){ W.x = null; }}; }

window.TaglightSound = {make, ground, TIP, STEP, version: 'tg-r2d'};
})();
