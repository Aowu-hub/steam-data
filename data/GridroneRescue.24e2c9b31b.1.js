
GameParts.css('GridroneRescue', "/* 🛟 gd-r5a sea + gd-r5b ⛰️ land / ⛏️ underground rescue events — Mira's old rescue station: the red-dotted 📻 telegram tape, the HQ-board call, the Rescue Log shelf, the red-ruled log page + ring-buoy SAVED stamp (pitch gd-r4ep §6) */\n.gr-tape{position:absolute;z-index:7;left:50%;top:36px;transform:translateX(-50%) rotate(-1deg);background:#f6efd9;border:2px solid #2b2116;border-left:10px dotted #c43b31;border-right:10px dotted #c43b31;\n padding:5px 14px;font:800 15px Fredoka,sans-serif;color:#2b2116;box-shadow:0 4px 0 rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;gap:2px;width:max-content;max-width:min(560px,calc(100% - 150px));cursor:pointer;animation:gr-in .5s cubic-bezier(.2,.9,.3,1.3) both;}\n.gr-tape .gr-tw{display:flex;gap:8px;align-items:center;white-space:nowrap}\n.gr-tape b{color:#c43b31;letter-spacing:2px}\n.gr-tape small{font:700 13px/1.25 Nunito,sans-serif;color:#5b4528;text-align:center}\n.gr-tape .gr-lay{background:#203a43;color:#9ff7c8;border-radius:8px;padding:1px 7px;font-size:12px;letter-spacing:0}\n.gr-tape.mini{padding:3px 10px;max-width:none;transform:translateX(-50%) rotate(-1deg) scale(.86);transform-origin:top center}\n.gr-tape.mini small,.gr-tape.mini .gr-learn{display:none}\n.gr-learn{border:0;background:none;min-height:32px;padding:4px 6px;font:700 13px Fredoka,sans-serif;color:#1b5f7a;cursor:pointer}\n@keyframes gr-in{from{transform:translate(-50%,-70px) rotate(-1deg)}}\nbody.gd-thumbs .gr-tape{max-width:calc(100% - 300px);font-size:14px}\nbody.gd-thumbs.gr-tape-on #gd-mira{visibility:hidden}\nbody.gd-planet-on .gr-tape,body.gd-planet-on .gr-shelf,body.gd-planet-on .gr-call{visibility:hidden}\n@media (max-width:600px){.gr-tape{left:44px;transform:rotate(-1deg);max-width:calc(100% - 124px);top:34px;padding:4px 10px;animation-name:gr-in2}.gr-tape.mini{transform:rotate(-1deg) scale(.86);transform-origin:top left}.gr-tape small{font-size:12.5px}}\n@keyframes gr-in2{from{transform:translateY(-70px) rotate(-1deg)}}\nbody.gd-thumbs .gr-shelf{right:auto;left:144px;top:36px}\nbody.gd-thumbs .gr-call{right:auto;left:144px;top:124px}\n.gr-shelf{position:absolute;z-index:3;right:8px;top:138px;background:linear-gradient(90deg,#c43b31 0 8px,#f6efd9 8px);border:2px solid #2b2116;border-radius:6px 12px 12px 6px;padding:3px 9px 3px 14px;\n font:800 .85rem Nunito,sans-serif;color:#2b2116;box-shadow:0 3px 0 rgba(0,0,0,.25);cursor:pointer;min-height:30px}\n.gr-shelf b{font-family:Fredoka,sans-serif}\n.gr-shelf.ring{animation:gr-bell .9s ease}\n@keyframes gr-bell{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg) scale(1.15)}40%{transform:rotate(10deg) scale(1.15)}60%{transform:rotate(-6deg)}80%{transform:rotate(3deg)}}\n.gr-call{position:absolute;z-index:6;right:8px;top:176px;display:flex;flex-direction:column;align-items:center;background:#f6efd9;border:2px solid #2b2116;border-left:7px dotted #c43b31;border-radius:10px;\n padding:4px 10px;font:800 14px Fredoka,sans-serif;color:#2b2116;box-shadow:0 3px 0 rgba(0,0,0,.25);cursor:pointer;min-height:44px;animation:gr-blink 1s ease-in-out infinite}\n.gr-call b{color:#c43b31;letter-spacing:1px} .gr-call small{font:700 11px Nunito,sans-serif;color:#5b4528}\n@keyframes gr-blink{50%{box-shadow:0 3px 0 rgba(0,0,0,.25),0 0 0 6px rgba(196,59,49,.35)}}\n.gr-ov{position:fixed;inset:0;z-index:9000;background:rgba(20,16,30,.42);display:flex;align-items:center;justify-content:center;padding:10px 10px max(10px,var(--home-b, 0px))}\n.gr-log{width:min(560px,100%);max-height:100%;overflow:hidden;background:#fbf6e8;border:3px solid #2b2116;border-radius:6px;box-shadow:0 8px 0 rgba(0,0,0,.25);font:700 14px Nunito,sans-serif;color:#2b2116;\n background-image:repeating-linear-gradient(#fbf6e8 0 25px,#d6e4ef 25px 26px);position:relative;padding:12px 16px 12px 46px}\n.gr-log:before{content:'';position:absolute;left:30px;top:0;bottom:0;width:2px;background:#e58f8a}\n.gr-log .hd{display:flex;align-items:center;gap:8px;font:800 18px Fredoka,sans-serif;padding-right:96px} .gr-log .hd span{margin-left:auto;font:700 12px Nunito,sans-serif;color:#7a5a2a}\n.gr-log table{width:calc(100% - 96px);border-collapse:collapse;margin:6px 0;font-size:13px} .gr-log td{padding:3px 4px;border-bottom:1px dashed #b9a57a;vertical-align:top} .gr-log td:first-child{color:#7a5a2a;width:84px;white-space:nowrap}\n.gr-beats{display:flex;gap:6px;margin:8px 0} .gr-beats div{flex:1;background:#fff;border:2px solid #2b2116;border-radius:10px;text-align:center;padding:4px 2px;font:700 11px/1.15 Nunito,sans-serif}\n.gr-beats b{display:block;font-size:26px;line-height:1.2}\n.gr-log.live .gr-beats div{animation:gr-pop .35s cubic-bezier(.2,.9,.3,1.4) both}\n@keyframes gr-pop{from{transform:scale(.3);opacity:0}}\n.gr-thx{font:600 14px/1.3 Fredoka,sans-serif;font-style:italic;text-align:center;margin:2px 0} .gr-thx em{display:inline-block;font:800 12px Nunito,sans-serif;font-style:normal;color:#c43b31;margin-left:4px}\n.gr-stamp{position:absolute;right:14px;top:40px;width:86px;height:86px;border-radius:50%;border:6px solid #c43b31;background:repeating-conic-gradient(#fff 0 45deg,#c43b31 45deg 90deg);display:flex;align-items:center;justify-content:center;transform:rotate(-14deg);box-shadow:0 3px 0 rgba(0,0,0,.25)}\n.gr-log.live .gr-stamp{animation:gr-stamp .5s .9s cubic-bezier(.3,1.6,.5,1) both}\n@keyframes gr-stamp{from{transform:rotate(-30deg) scale(2.2);opacity:0}}\n.gr-stamp i{font-style:normal;background:#fbf6e8;border:2px solid #2b2116;border-radius:50%;width:46px;height:46px;display:flex;align-items:center;justify-content:center;font:900 11px/1 Fredoka,sans-serif;color:#c43b31;text-align:center}\n.gr-btns{display:flex;gap:8px;justify-content:center;margin-top:8px}\n.gr-btn{border:2px solid #2b2116;border-radius:14px;padding:8px 16px;font:800 15px Nunito,sans-serif;color:#2b2116;background:linear-gradient(#ffcf5a,#e8b04b);min-height:44px;box-shadow:0 3px 0 rgba(0,0,0,.25);cursor:pointer}\n@media (max-width:480px){.gr-log{padding:10px 10px 10px 36px}.gr-log:before{left:22px}.gr-log .hd{font-size:16px;padding-right:70px}.gr-log table{width:100%;font-size:12px}.gr-log td:first-child{width:70px}.gr-stamp{width:64px;height:64px;top:10px;right:8px}.gr-stamp i{width:34px;height:34px;font-size:9px}.gr-beats{gap:4px}.gr-beats div{font-size:10px}.gr-beats b{font-size:21px}}\n@media (max-height:520px){.gr-log{padding:6px 12px 6px 42px;font-size:12px}.gr-log .hd{font-size:16px}.gr-log table{margin:2px 0;font-size:11.5px}.gr-log td{padding:1px 4px}.gr-beats{margin:4px 0}.gr-beats b{font-size:20px}.gr-stamp{width:64px;height:64px;top:28px}.gr-stamp i{width:34px;height:34px;font-size:9px}.gr-btns{margin-top:2px}.gr-btn{min-height:38px;padding:4px 12px}}\n/* ⛰️ ⛏️ gd-r5b: the tape's place badge — green hills for land, cave-brown for underground */\n.gr-tape .gr-lay.land{background:#3d5a2a;color:#e6f7b0}\n.gr-tape .gr-lay.under{background:#4a3426;color:#ffd79a}\n/* ☁️ gd-r5c sky badge + the 💌 postcard line on the log page */\n.gr-lay.sky{background:#2f5f8f;color:#e3f3ff}\n.gr-thx em.gr-pc{color:#3b6fb0;margin:3px 0 0}\n");
/* 🛟 GridroneRescue — 🛸 Gridrone gd-r5a 🌊 sea rescue events (pitch Drive "Gridrone — gd-r4ep Pop-up rescue events pitch.md", Aowu 2026-12-12 10:47 "ok" = every ⭐ pick).
   Story: before it was a map shop, Mira's lighthouse was a rescue station. Now and then the 📻 radio crackles "PAN-PAN!" (= we need help, nobody is badly hurt): a boat tipped over,
   a raft adrift, someone stuck on a tiny island, a 🍾 bottle with a note. Pip finds them, you radio the spot, the rescue plays (3–5 beats), and Mira writes a page in her red 🛟 Rescue Log.
   Rules (events, spots, drift, clocks, hints, bottles) live in GridroneEngine (CI tests/gridronerescue.test.mjs). Bottles float through 💌 GridronePost (drop · note btn) when it is here.
   Timing (pick 1): first call after 20 s, then one every 1½–2 min, one at a time, never during a note / card / the planet. Calm modes (🗺️ 🔗 🧭, pick 2): an optional 📻 on the HQ board.
   Missed (pick 5): the lifeboat always gets them — no loss, no bonus. 🔥 💀 = the red ring (the R2 🆘 raft became the 🛶 raft event: +150 before it runs out).
   gd-r5b ⛰️ ⛏️ (Aowu 2026-12-12 11:39 go): land calls (a kid goat on a cliff · lost in the corn maze · Pudding in the mud · hikers in fog …) sit on an island — and underground calls show only
   surface clues (dust + a 🔦 at the cave mouth, 📢 tap-tap rings above the friends, the tunnel as a ghost line): you radio THE CAVE MOUTH. 🔥 💀: two mouths, only the fresh-dust one is open.
   gd-r5c ☁️ 💌 (Aowu 2026-12-12 13:26 go): sky calls (a hot-air balloon blown off course · a kite with a note · Glowl lost in the aurora · the Moon Base tether …) float HIGH UP —
   you radio THEIR SHADOW on the ground (the point right under them). 🔥 💀: a cloud's shadow is a look-alike · 💀: the wind moves it. Every rescue sends a 💌 thank-you postcard
   that arrives the NEXT day in the 📬 rack's 🌍 From the world hole (GridronePost.mail, this device only).
   gd-r6b 🧭 (Aowu 2026-12-12 06:01 go): in 🧭 Expedition your scout goes HERSELF — a right call hands the rescue to GridronePlaces.rescue(ev, done): she rows the Inkpot /
   walks in boots there, Pip flags 2–3 rescue orders in 📷 Pip's eye (ENG.rescueGo), then the 🛟 log page says “Saved by <scout>”. New calls wait while she is busy.
   API (window.GridroneRescue): start() · tick() · resolve(call, t0) → true when a rescue took the call · draw(t) · bonus() · rows() · stats() · left() · book() (the shelf → the last log page) · state() (tests) · spawn(id, at?) (tests).
   Uses the page's globals (G, V, g, scr, emo, mira, act, setPaused, callLabel, cx, cy, RL, RT, view, S, PICK, UISound, MAPS, ENG) — it is a part of Gridrone.html. */
window.UISound && UISound.need && UISound.need(['sky']);
(function(){
const T = ENG.RESCUE_T, C = {ink: '#2b2116', red: '#c43b31', soft: '#3b82c4', sand: '#ecd59a', hull: '#9a5b34'};
const $id = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const LAND = () => G.world.land || ENG.landTest(G.world.islands || [], MAPS.shapeOf);
const CALM = () => !!(G && (G.trail || G.exp));
const SCOUT = () => !!(G && G.exp && G.exp.h && window.GridronePlaces && GridronePlaces.rescue);   /* 🧭 gd-r6b: the scout goes herself */
const scoutBusy = () => SCOUT() && !(GridronePlaces.free && GridronePlaces.free());
const placeOf = (lat, lon, where) => { const p = window.GridronePost && GridronePost.placeOf ? GridronePost.placeOf(G.world.id, lat, lon) : ''; if(where && where !== 'sea') return !p || /^(on land|open sea|on Mira)/.test(p) ? 'on the island' : p.replace(' (at sea)', '');
  return /^near /.test(p) ? p.replace(' (at sea)', '') : 'out on the open sea'; };   /* 🌊 always at sea · ⛰️ ⛏️ the island's name (gd-r5b) */
const BOOK_KEY = () => 'sp_gridrone_rescue:' + (S.player || '');
function bookRead(){ try{ return JSON.parse(localStorage.getItem(BOOK_KEY()) || 'null') || {n: 0, log: []}; }catch(e){ return {n: 0, log: []}; } }
function bookWrite(b){ try{ localStorage.setItem(BOOK_KEY(), JSON.stringify(b)); }catch(e){} }

/* ---- start: one queue of calls per round (same seed = same calls) ---- */
function start(){ left(); if(!G || PICK.mode === 'post') return; const R = ENG.rng(G.seed * 3 + 17);
  G.rq = {seq: ENG.eventPick(G.seed, G.world.id, 16), i: 0, next: T.first + R() * 8, ev: null, offer: null, n: 0, red: 0, lost: 0, bottles: 0, sosBottle: false, R, last: null};
  shelf(); if(window.GridronePost && GridronePost.news && GridronePost.news() && !start.told){ start.told = 1; setTimeout(() => { if(G && !G.over) mira('📻 Mira: Ooh — a 💌 postcard came for you! It\'s in the 📬 letter rack.', 'good'); }, 2500); } }
function nextGap(){ const q = G.rq; q.next = G.t + T.gap[0] + q.R() * (T.gap[1] - T.gap[0]); }
function busyNow(){ return G.paused || G.over || G.planet || G.busy || ['gt-note', 'gt-dim', 'gg-note', 'gp-ov', 'ge-log', 'ge-ord', 'ge-dim', 'gr-ov'].some(id => $id(id)); }
function tick(){ const q = G && G.rq; if(!q || G.over || G.planet) return; const ev = q.ev;
  if(ev && ev.mv) ev.p = ev.mv.at(G.t);
  if(ev && ev.state === 'live' && G.t >= ev.end) lifeboat(ev);
  if(ev && ev.state === 'saving' && G.t >= ev.sv.end) saved(ev);
  if(q.offer && G.t >= q.offer.end){ offerGone(); mira('📻 Mira: The lifeboat took that call — everyone is fine. 🛟', 'hint'); nextGap(); }
  if(!q.ev && !q.offer && G.t >= q.next && !busyNow() && !q.mapB && mapWant() >= 0) return mapBottle();   /* 🗺️ gd-r6a: on 🗺️ Trail the first bottle holds half a treasure map */
  if(!q.ev && !q.offer && G.t >= q.next && !busyNow() && !scoutBusy()){ const id = q.seq[q.i++ % q.seq.length];
    if(CALM()) offer(id); else spawn(id); } }

/* ---- a call comes in ---- */
function avoidList(){ const a = [{lat: G.world.hq.lat, lon: G.world.hq.lon}]; G.movers.forEach(m => { if(!m.gone) a.push(m.p); }); if(G.rq.last) a.push(G.rq.last);
  if(G.post && G.post.drops) G.post.drops.forEach(d => { if(!d.found) a.push(d.b); }); return a; }
function spotFor(seed, extra, E, top){ const land = LAND(), box = top ? Object.assign({}, G.world.box, {lat1: G.world.box.lat1 - top}) : G.world.box;   /* ☁️ top = room left above for the thing in the sky (gd-r5c) */
  if(E && E.place === 'sky' && E.over === 'sea'){ const o = {avoid: avoidList().concat(extra || []), far: 7, r: 1.2, margin: 4}; return ENG.seaSpot(seed, box, land, o) || ENG.seaSpot(seed + 1, box, land, Object.assign(o, {far: 3})); }
  if(E && E.place !== 'sea'){ const I = E.isle && (G.world.islands || []).find(i => i.name === E.isle), near = E.near || (I ? {lat: I.lat, lon: I.lon, r: I.r * 0.8} : null), r = E.place === 'under' ? 0.6 : 0.8;   /* ⛰️ ⛏️ on its island (gd-r5b) */
    const o = {avoid: avoidList().concat(extra || []), far: near ? 2 : 7, r, near};
    return ENG.landSpot(seed, box, land, o) || ENG.landSpot(seed + 1, box, land, Object.assign(o, {far: 0})) || ENG.landSpot(seed + 2, box, land, {r, far: 4, avoid: o.avoid}); }
  const o = {avoid: avoidList().concat(extra || []), far: 7, r: 1.8, margin: 4};
  return ENG.seaSpot(seed, box, land, o) || ENG.seaSpot(seed + 1, box, land, Object.assign(o, {far: 4, r: 1.2})); }
function spawn(id, at){ if(!G || !G.rq) return null; const q = G.rq; q.ev = null; if(id === 'bottle') return bottle();
  const E = ENG.rescueOf(G.world.id, id); if(!E) return null; const seed = G.seed * 31 + q.i * 17 + G.spawned;
  const SZ = szNow(), hMin = E.place === 'sky' ? 1.9 * SZ / Math.max(1, V.s) : 0;   /* ☁️ the thing floats at least ~2 icons above its shadow on screen */
  at = at || spotFor(seed, null, E, hMin && !E.isle && !E.near ? hMin + 1 : 0); if(!at){ nextGap(); return null; }   /* an island's own sky call stays over its island */
  let lift = null; if(E.place === 'sky'){ const h0 = ENG.skyLift(G.L), h = Math.max(h0, Math.min(hMin, h0 * 2)); lift = {lat: h, lon: h * 0.22};   /* up (north) above its shadow — the chart is drawn past the page edge, so even Aurora North has room */
    if(E.id === 'glowl') G.movers.forEach(m => { if(m.kind === 'glowl' && !m.gone){ m.gone = G.t; G.movers.push(newMover()); } }); }   /* 🦉 Glowl is up in the aurora, not flying the chart (gd-r5c) */
  let deep = null, decoy = null; if(E.place === 'under'){ const M = ENG.caveMouths(seed, at, LAND(), G.L.sos ? 2 : 1, 3) || ENG.caveMouths(seed, at, LAND(), 1, 3); if(!M){ nextGap(); return null; } deep = at; at = M[0]; decoy = M[1] || null; }   /* ⛏️ you radio the cave mouth (gd-r5b) */
  if(lift && G.L.sos) for(let k = 0; k < 6 && !decoy; k++){ const c = ENG.cloudSpot(seed + k * 101, at, G.world.box, Math.max(3, (G.L.step || 5) * 1.3, Math.hypot(lift.lat, lift.lon) * 0.8));   /* ☁️ 🔥 💀 a cloud's shadow nearby, in another square */
    if(c && !ENG.check(G.grid, c, ENG.cellOf(G.grid, at.lat, at.lon)).ok && !ENG.check(G.grid, c, ENG.cellOf(G.grid, at.lat + lift.lat, at.lon + lift.lon)).ok) decoy = c; }
  let mv = null; if(lift && G.L.ahead){ const P = ENG.windPath(seed, at, Object.assign({}, G.world.box, {lat1: G.world.box.lat1 - lift.lat - 1}), 5); if(P) mv = ENG.mover('raft', seed, {path: P, sway: 0.2}, {speed: G.L.speed}); }   /* 💨 💀 the wind moves it */
  if(E.look === 'drift'){ const P = ENG.driftPath(seed, at, G.world.box, LAND(), G.L.step === 1 ? 5 : 7); if(P) mv = ENG.mover('raft', seed, {path: P, sway: 0.25}, {speed: G.L.speed}); }
  const clk = ENG.rescueClock(G.L), place = placeOf(at.lat, at.lon, E.place === 'sky' ? (E.over === 'sea' ? 'sea' : 'land') : E.place), hint = ENG.rescueHint(G.L, G.grid, at, G.world.hq, place);
  const ev = q.ev = {id, E, at, mv, p: mv ? mv.at(G.t) : {lat: at.lat, lon: at.lon}, t0: G.t, end: G.t + clk.secs, clk, place, hint, state: 'live', deep, decoy, lift};
  const A = window.GridroneDaily, sig = sigOf(ev, seed, A);   /* 🔦 💡 gd-r7b */
  q.last = {lat: at.lat, lon: at.lon}; snd('radio', 'whoosh', {v: .5}); act('spot', 0.2); if(ev.blink && A.beep) setTimeout(() => A.beep('sos'), 600);
  tape(ENG.RESCUE_PLACES[E.place] || '🌊 SEA', 'PAN-PAN · PAN-PAN', E.call + (lift ? ' ☁️ Radio its SHADOW on the ' + (E.over === 'sea' ? 'sea' : 'ground') + ' — right under it!' + (mv ? ' 💨 The wind moves it: where will the shadow be?' : '') : '') + (E.place === 'under' ? ' ⛏️ Radio the cave mouth' + (decoy ? ' with fresh dust' : '') + ' — the way in!' : '') + (hint ? ' 📍 ' + hint[0].toUpperCase() + hint.slice(1) + '.' : '') + sig + (clk.ring === 'red' ? ' ⏱ Before the red ring runs out!' : ''), E.place, ev.lamp && 'wisbinary');
  return ev; }
/* 🔦 gd-r7b (pitch gd-r7p §4 ③): 🌙 lantern night — too dark to see them, a light blinks SOS in Morse (💀: + a fisherman's lamp blinking O K, in another square) ·
   💡 (§4 ②) ⛰️ cliff + fog calls on number grids: fog hides them, the team's cliff lamp board shows the square in binary lamps (🌿 steps 4 lamps · degrees 7 + 8 lamps) */
function sigOf(ev, seed, A){ const E = ev.E, at = ev.at; if(!A || !A.blinkOn) return '';
  if(G.L.sky === 'night' && /^(stranded|lost|cliff|fog)$/.test(E.look) && !ev.mv){ ev.blink = 'sos'; if(G.L.decoys){ const d = spotFor(seed + 77, [at], E); if(d && !ENG.check(G.grid, d, ENG.cellOf(G.grid, at.lat, at.lon)).ok) ev.dud = d; }
    return ' 🔦 Too dark to see them! Find the light that blinks SOS ' + A.showM(A.morseOf('sos')) + (ev.dud ? ' — not the fisherman\'s lamp blinking O K.' : '.'); }
  if(/^(cliff|fog)$/.test(E.look) && G.grid.kind !== 'letters'){ const c = ENG.cellOf(G.grid, at.lat, at.lon), n = G.grid.kind === 'steps' ? [4, 4] : [7, 8];
    ev.lamp = [[c.a < 0 ? 'S' : 'N', Math.abs(c.a), n[0]], [c.b < 0 ? 'W' : 'E', Math.abs(c.b), n[1]]];
    return ' 💡 Fog! The team lit the cliff lamp board: add the numbers over the lit lamps' + (G.grid.kind === 'steps' ? ' (steps)' : ' (degrees)') + '.'; }
  return ''; }
function glow(x, y, r, on){ g.fillStyle = on ? '#fff6c8' : 'rgba(84,66,44,.95)'; if(on){ const gr = g.createRadialGradient(x, y, 0, x, y, r * 4); gr.addColorStop(0, 'rgba(255,240,170,.85)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); g.fillStyle = '#fffbe6'; }
  g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
function blinkDraw(x, y, sz, w, t){ const A = window.GridroneDaily; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + sz * 0.15); g.lineTo(x, y - sz * 0.35); g.stroke(); glow(x, y - sz * 0.45, Math.max(4, sz * 0.12), A.blinkOn(w, t)); }
function board(ev, x, y, sz){ const L = ev.lamp, r = Math.max(5, sz * 0.12), st = r * 3, n = Math.max(L[0][2], L[1][2]), w = st * (n + 1.2), h = st * 2.9, x0 = x - w / 2, x1 = x0 + w, y0 = y - sz * 1.3 - h;
  g.fillStyle = '#5b3a22'; g.fillRect(x - r * 0.5, y0 + h, r, sz * 0.9); g.fillStyle = '#2b2116'; g.strokeStyle = '#c99a5b'; g.lineWidth = 2.5; g.beginPath(); g.rect(x0, y0, w, h); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f2d9a0'; g.font = '700 ' + Math.round(Math.max(8, r * 1.3)) + 'px system-ui';
  for(let k = 0; k < n; k++) g.fillText(String(1 << (n - 1 - k)), x1 - st * (n - k) + st * 0.35, y0 + st * 0.5);
  g.font = '800 ' + Math.round(r * 2) + 'px system-ui'; L.forEach(([ch, v, bits], i) => { const yy = y0 + st * (1.35 + i * 1.05), b = (v >>> 0).toString(2).padStart(bits, '0'); g.fillStyle = '#f2d9a0'; g.fillText(ch, x0 + st * 0.55, yy);
    [...b].forEach((c, k) => glow(x1 - st * (bits - k) + st * 0.35, yy, r, c === '1')); }); }
function fogOver(x, y, sz, t){ for(let i = 0; i < 7; i++) puff(x + Math.cos(i * 0.9 + t * 0.2) * sz * 0.55, y + Math.sin(i * 1.3) * sz * 0.3, sz * 0.48, '#eef1f2', 0.92); }
/* 🍾 a story bottle on the sea (via 💌 GridronePost): the first one on a sheet with a 🏝️ call is a 🆘 (→ 🛸 Fly there → the stranded call), the rest say 👋 hello */
function bottle(){ const q = G.rq; if(!(window.GridronePost && GridronePost.drop)){ nextGap(); return null; }
  const isle = ENG.rescueList(G.world.id).find(e => e.look === 'stranded'), sos = !!isle && !q.sosBottle, seed = G.seed * 37 + q.i * 13;
  const at = spotFor(seed); if(!at){ nextGap(); return null; } q.bottles++;
  let b, opts = {label: callLabel(ENG.cellOf(G.grid, at.lat, at.lon))};
  if(sos){ q.sosBottle = true; const to = spotFor(seed + 7, [at]); if(!to){ nextGap(); return null; } const lab = G.L.grid !== 'letters' && window.GridroneGuide && GridroneGuide.nearLine ? 'the island ' + GridroneGuide.nearLine(to, G.world.islands, G.world.hq, G.L.step || 10).replace(/^It is /, '').replace(/\.$/, '') : callLabel(ENG.cellOf(G.grid, to.lat, to.lon));   /* 🧭 gd-fb2 */
    b = {from: ENG.BOTTLES.sos.from, icon: ENG.BOTTLES.sos.icon, text: ENG.BOTTLES.sos.text.replace('{at}', lab), lat: at.lat, lon: at.lon, rescue: true};
    opts.btn = {label: '🛸 Fly there', go: () => { if(!G || !G.rq) return; const ev = spawn(isle.id, to); if(ev){ ev.fromBottle = true; flyTo(to); } }}; }
  else { const H = ENG.BOTTLES.hello[G.world.id] || ENG.BOTTLES.hello.play, h = H[(q.bottles + G.seed) % H.length];
    b = {from: h.from, icon: h.icon, text: h.text, lat: at.lat, lon: at.lon};
    opts.btn = {label: '👋 Hello back!', go: () => { if(G) mira('📻 Mira: A pen pal! I keep every bottle note in a tin by the lamp. 📜', 'good'); }}; }
  opts.onFound = () => { if(G && G.rq){ G.rq.found = (G.rq.found || 0) + 1; nextGap(); } };
  GridronePost.drop(b, opts); q.last = at; did('splash', 'water', {size: .2, or: 'whoosh'});
  tape('🌊 SEA', '🍾 A BOTTLE!', 'Something bobs on the waves' + (G.L.grid === 'letters' ? ' near square ' + opts.label : '') + '… radio its spot and Pip fishes it up.');
  nextGap(); return {bottle: true, b}; }
/* 🗺️ gd-r6a half a treasure map (pitch gd-r4ep §3): once a hunt a bottle bobs up with a torn map piece → GridroneTrail.mapGot() shows the square of the next X */
function mapWant(){ return window.GridroneTrail && GridroneTrail.mapWant && window.GridronePost && GridronePost.drop ? GridroneTrail.mapWant() : -1; }
function mapBottle(){ const q = G.rq, k = mapWant(), s = G.trail.steps[k], seed = G.seed * 41 + k * 19; q.mapB = true;
  const at = spotFor(seed, [{lat: s.lat, lon: s.lon}]); if(!at){ nextGap(); return null; }
  const b = {from: ENG.BOTTLES.map.from, icon: ENG.BOTTLES.map.icon, text: ENG.BOTTLES.map.text, lat: at.lat, lon: at.lon}, opts = {label: callLabel(ENG.cellOf(G.grid, at.lat, at.lon))};
  opts.btn = {label: '🗺️ Unroll the map', go: () => { if(G && window.GridroneTrail) GridroneTrail.mapGot(); }};
  opts.onFound = () => { if(G && G.rq){ G.rq.found = (G.rq.found || 0) + 1; nextGap(); } tapeOff(); };
  GridronePost.drop(b, opts); q.last = at; did('splash', 'water', {size: .2, or: 'whoosh'});
  tape('🌊 SEA', '🍾 A BOTTLE!', 'An old bottle bobs on the waves — something rolled up inside looks like a map! Radio its spot and Pip fishes it up.');
  nextGap(); return {bottle: true, map: true, b}; }
function flyTo(q){ const p = {lat: q.lat + 70 / V.s, lon: q.lon}, a = {lat: V.cLat, lon: V.cLon}, t0 = performance.now(), dLo = ENG.lonDiff(a.lon, p.lon);   /* Pip stops just north of it (never on top) */
  const step = () => { if(!G) return; const k = Math.min(1, (performance.now() - t0) / 900), e = k * k * (3 - 2 * k); V.cLat = a.lat + (p.lat - a.lat) * e; V.cLon = a.lon + dLo * e; G.fly = {x: dLo > 0 ? 9 : -9, y: 0, t: G.t}; clampView(); if(k < 1) requestAnimationFrame(step); };
  UISound.play('whoosh'); step(); }

/* ---- 📻 calm modes: an optional call on the HQ board (no loss if you leave it) ---- */
function offer(id){ const q = G.rq; q.offer = {id, end: G.t + T.offer}; offerGone(true);
  const b = document.createElement('button'); b.id = 'gr-call'; b.className = 'gr-call'; b.type = 'button'; b.innerHTML = '📻 <b>PAN-PAN!</b><small>tap to help</small>';
  b.onclick = e => { e.stopPropagation(); UISound.play('tap'); const o = G && G.rq && G.rq.offer; offerGone(); if(o) spawn(o.id); }; $id('stage').appendChild(b); snd('radio', 'whoosh', {v: .5}); }
function offerGone(keep){ const b = $id('gr-call'); if(b) b.remove(); if(!keep && G && G.rq) G.rq.offer = null; }

/* ---- the tape under the top bar: full for 7 s, then a small chip (tap = read it again) ---- */
let tapeT = 0;
function tape(badge, head, line, where, learn){ tapeOff(); const d = document.createElement('div'); d.id = 'gr-tape'; d.className = 'gr-tape';
  d.innerHTML = '<span class="gr-tw">📻 <b>' + esc(head) + '</b><span class="gr-lay ' + esc(where || 'sea') + '">' + esc(badge) + '</span></span><small>' + esc(line) + '</small>';
  d.onclick = e => { e.stopPropagation(); d.classList.remove('mini'); document.body.classList.add('gr-tape-on'); clearTimeout(tapeT); tapeT = setTimeout(mini, 6000); };
  if(learn){ const l = document.createElement('button'); l.type = 'button'; l.className = 'gr-learn'; l.innerHTML = '📚 New to lamp numbers? <u>Learn it in WisLearn</u> ›'; l.onclick = e => { e.stopPropagation(); askLearn(learn); }; d.appendChild(l); }
  $id('stage').appendChild(d); document.body.classList.add('gr-tape-on'); clearTimeout(tapeT); tapeT = setTimeout(mini, learn ? 10000 : 7000); if(window.GridroneVoice) GridroneVoice.read('pipDrone', line, true); }   /* 🗣️ gd-vo1: Pip caught the call on the radio */
/* 📚 wd2-lc: the 💡 lamp lesson lives in 🃏 WisLearn. A flight is not saved when you leave it → hold the clock and ask first */
function askLearn(k){ setPaused(true, 'learn'); UI.confirm({icon: '💡', title: 'Learn lamp numbers now?', body: 'Mira will teach you in WisLearn. This flight stops here and is not saved.', okText: '📚 Go and learn', cancelText: '🛸 Keep flying'}).then(ok => { if(ok) goLearn(k); else setPaused(false, 'learn'); }); }
function mini(){ const d = $id('gr-tape'); document.body.classList.remove('gr-tape-on'); if(!d) return; if(!(G && G.rq && G.rq.ev && G.rq.ev.state === 'live')) return tapeOff(); d.classList.add('mini'); }
function tapeOff(){ clearTimeout(tapeT); const d = $id('gr-tape'); if(d) d.remove(); document.body.classList.remove('gr-tape-on'); }

/* ---- 📡 the call: a rescue takes it when it is the event's square (💀 the drifting raft: where it WILL be) ---- */
function resolve(call, t0){ const q = G && G.rq, ev = q && q.ev; if(!ev || ev.state !== 'live') return false; const L = G.L;
  const mv = ev.mv || {at: () => ev.at}, ok = ev.mv && L.ahead ? ENG.hitAt(G.grid, mv, call, t0, {ahead: L.ahead, slack: L.slack || 0}).ok : ENG.check(G.grid, ev.p, call).ok;
  if(!ok){ const near = ev.dud && ENG.check(G.grid, ev.dud, call).ok ? 'dud' : ev.decoy && ENG.check(G.grid, drifted(ev, ev.decoy), call).ok ? 'old' : ev.deep && ENG.check(G.grid, ev.deep, call).ok ? 'deep' : ev.lift && ENG.check(G.grid, skyOf(ev), call).ok ? 'up' : '';   /* ⛏️ a look-again, kindly (gd-r5b) */
    if(!near) return false; G.wrong++; G.streak = 0; UISound.play('tap');
    if(near === 'dud'){ mira('📻 Mira: That lamp blinks – – – · – · – = O K: a fisherman saying all is well. Find the light blinking SOS · · · – – – · · · 🔦', 'hint'); return true; }
    if(ev.lift){ mira(near === 'old' ? '📻 Mira: That shadow belongs to a cloud ☁️ — look for the shadow with the ' + skyWord(ev) + ' shape!' : '📻 Mira: That\'s up in the sky! The crew on the ground needs the SHADOW — the spot right under it. 🎯', 'hint'); return true; }
    mira(near === 'old' ? '📻 Mira: That cave mouth is old — cobwebs, no fresh dust. Find the one where the dust puffs up! 🔦' : '📻 Mira: That\'s where the tapping is — right above them! The rescuers need the WAY IN: radio the cave mouth. ⛏️', 'hint'); return true; }
  if(SCOUT()) return scoutGo(ev, call, t0);
  const red = ev.clk.ring === 'red'; ev.state = 'saving'; ev.fast = red; ev.call = call; ev.sv = {t: G.t, end: G.t + 1.4 + (ev.E.beats.length - 1) * 0.75 + 0.8};
  q.n++; if(red){ q.red++; G.sosSaved++; } tapeOff();
  UISound.play('success'); act('cheer', 0.2);
  mira('📻 Mira: Copy, ' + callLabel(call) + '! ' + ev.E.by[0].toUpperCase() + ev.E.by.slice(1) + (/ \+ |crew|divers|rangers/.test(ev.E.by) ? ' are' : ' is') + ' on the way!' + (red ? ' Before the ring ran out — +150!' : ''), 'good');
  $id('gd-hq').classList.add('bump'); setTimeout(() => { const h = $id('gd-hq'); if(h) h.classList.remove('bump'); }, 260);
  return true; }
/* 🧭 gd-r6b: a right call in Expedition → the scout sets off herself (the call stops drifting: it waits for her) */
function scoutGo(ev, call, t0){ const q = G.rq, nm = (G.me && G.me.name) || 'Your scout';
  if(!GridronePlaces.free()){ mira('📻 Mira: Good spot! But ' + nm + ' is busy — radio it again a little later. 🛟', 'hint'); return true; }
  if(ev.mv){ ev.p = ev.mv.at(t0 + (G.L.ahead || 0)); ev.mv = null; }
  const red = ev.clk.ring === 'red'; ev.state = 'scout'; ev.fast = red; ev.call = call; q.n++; if(red){ q.red++; G.sosSaved++; } tapeOff();
  if(!GridronePlaces.rescue(ev, go => scoutSaved(ev, go))){ ev.state = 'saving'; ev.sv = {t: G.t, end: G.t + 1.4 + (ev.E.beats.length - 1) * 0.75 + 0.8}; return true; }   /* no scout free after all: the crew goes */
  const land = ev.E.place !== 'sea' && !(ev.E.place === 'sky' && ev.E.over === 'sea');
  UISound.play('success'); act('cheer', 0.2);
  mira('📻 Mira: Copy, ' + callLabel(call) + '! ' + nm + ' is on the way — ' + (land ? 'boots on' : 'into my old Inkpot') + '! Fly ahead and scout, Pip.' + (red ? ' Before the ring ran out — +150!' : ''), 'good');
  $id('gd-hq').classList.add('bump'); setTimeout(() => { const h = $id('gd-hq'); if(h) h.classList.remove('bump'); }, 260);
  return true; }
function scoutBeats(ev, go){ const land = ev.E.place !== 'sea' && !(ev.E.place === 'sky' && ev.E.over === 'sea');
  return [['📻', 'call it in'], [land ? '🥾' : '🚣', land ? 'walk there' : 'row there']].concat((go || []).map(k => [ENG.ORDERS[k].ic, ENG.ORDERS[k].w.toLowerCase()])).concat([['👋', 'wave!']]); }
function scoutSaved(ev, go){ if(!G || !G.rq || G.rq.ev !== ev) return; ev.byScout = (G.me && G.me.name) || 'your scout'; ev.go = go; ev.beats = scoutBeats(ev, go); saved(ev); }
function saved(ev){ const q = G.rq; ev.state = 'gone'; q.ev = null; nextGap();
  G.bubbles.push({lat: ev.p.lat - 2.5, lon: ev.p.lon, text: '🛟 ' + ev.E.thanks, t: G.t});
  const B = bookRead(); B.n = (B.n || 0) + 1; B.log = [{id: ev.id, w: G.world.id, d: Date.now(), place: ev.place, call: callLabel(ev.call), fast: !!ev.fast, by: S.player, sc: ev.byScout || undefined, go: ev.go || undefined}].concat(B.log || []).slice(0, 30); bookWrite(B);
  card(ev); shelf(true); page(ev, B.n, true); }
function lifeboat(ev){ const q = G.rq; ev.state = 'gone'; q.ev = null; q.lost++; if(ev.clk.ring === 'red') G.sosLost++; nextGap(); tapeOff();
  const crew = ev.E.place === 'sea' ? 'lifeboat' : ev.E.place === 'sky' ? 'ground crew' : 'rescue team';   /* ⛰️ ⛏️ the rescue team walks there (gd-r5b) */
  G.bubbles.push({lat: ev.p.lat, lon: ev.p.lon, text: '🛟 The ' + crew + ' got them!', t: G.t});
  mira('📻 Mira: The ' + crew + ' reached ' + ev.E.who + ' — they\'re fine. Next time radio sooner! 🛟', 'hint'); }

/* ---- 🛟 a page of Mira's Rescue Log (red-ruled paper · Time / Place / Who / Saved by · the beats · the SAVED stamp) ---- */
function when(d){ const x = new Date(d), h = x.getHours(), m = String(x.getMinutes()).padStart(2, '0'); return h + ':' + m + ' · ' + (h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'); }
function page(ev, n, live){ if(G) setPaused(true, 'rescue'); const o = $id('gr-ov'); if(o) o.remove(); const E = ev.E, d = document.createElement('div'); d.id = 'gr-ov'; d.className = 'gr-ov';
  const where = (ENG.RESCUE_PLACES[E.place] ? ENG.RESCUE_PLACES[E.place].split(' ')[0] + ' ' : '') + (ev.place ? ev.place + ' · ' : '') + (ev.callTxt || callLabel(ev.call));
  d.innerHTML = '<div class="gr-log' + (live ? ' live' : '') + '"><div class="hd">🛟 Mira\'s Rescue Log <span>page ' + n + '</span></div><div class="gr-stamp"><i>SAVED<br>#' + n + '</i></div><table>' +
    [['🕒 Time', when(ev.d || Date.now())], ['📍 Place', where], ['🙋 Who', E.who], ['🛟 Saved by', (ev.byScout ? '🧭 ' + ev.byScout + ' (your scout)' + (E.place === 'sea' || E.over === 'sea' ? ' in the Inkpot' : '') : E.by) + (ev.byName || S.player ? ' · radioed by ' + esc(ev.byName || S.player) : '')]].map(r => '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>').join('') + '</table>' +
    '<div class="gr-beats">' + (ev.beats || E.beats).map((b, i) => '<div style="animation-delay:' + (live ? 0.25 + i * 0.22 : 0) + 's"><b>' + b[0] + '</b>' + esc(b[1]) + '</div>').join('') + '</div>' +
    '<div class="gr-thx">' + esc(ev.byScout ? '🧭 All safe — thank you, ' + ev.byScout + '!' : E.thanks) + (ev.fast ? ' <em>⏱ before the ring ran out · +150</em>' : '') + (live && ev.card ? '<br><em class="gr-pc">💌 A thank-you postcard comes tomorrow — look in the 📬 rack!</em>' : '') + '</div><div class="gr-btns"><button type="button" class="gr-btn" id="gr-back">📻 Back to the radio</button></div></div>';
  document.body.appendChild(d); if(live){ UISound.play('success'); setTimeout(() => { if($id('gr-ov') === d) UISound.play('pop'); }, 900); }
  d.querySelector('#gr-back').onclick = e => { e.stopPropagation(); UISound.play('tap'); d.remove(); if(G) setPaused(false, 'rescue'); }; return d; }
/* the shelf on the HQ wall: the log's spine with the count — tap = the last page */
function shelf(ring){ let s = $id('gr-shelf'); if(!G || !G.rq){ if(s) s.remove(); return; } const B = bookRead();
  if(!s){ s = document.createElement('button'); s.id = 'gr-shelf'; s.className = 'gr-shelf'; s.type = 'button'; s.onclick = e => { e.stopPropagation(); UISound.play('tap'); book(); }; $id('stage').appendChild(s); }
  s.innerHTML = '🛟 <b>' + (B.n || 0) + '</b>'; s.title = "Mira's Rescue Log"; if(ring){ s.classList.remove('ring'); void s.offsetWidth; s.classList.add('ring'); } }
function book(){ const B = bookRead(), x = (B.log || [])[0]; if(!x){ mira('📻 Mira: My Rescue Log is still half empty. Keep an ear on the radio — PAN-PAN! 🛟'); return null; }
  const E = ENG.rescueOf(x.w, x.id); if(!E) return null; return page({E, place: x.place, callTxt: x.call, d: x.d, fast: x.fast, byName: x.by, byScout: x.sc, beats: x.sc ? scoutBeats({E}, x.go) : null}, B.n, false); }

/* ---- ✏️ the events on the chart ---- */
function ring(x, y, r, k, col){ g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0, k) * 6.283); g.stroke(); }
function ripples(x, y, sz, t){ g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; for(let i = 1; i < 4; i++){ const f = (t * 0.6 + i / 3) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.ellipse(x, y + sz * 0.12, sz * (0.5 + f * 0.7), sz * 0.18 * (1 + f), 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
const LOOK = {
  tipped(e, x, y, sz, t, b){ ripples(x, y, sz, t); g.fillStyle = C.hull; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y + 4 + b, sz * 0.62, sz * 0.26, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#6d3d20'; g.beginPath(); g.moveTo(x - sz * 0.5, y + b - 2); g.lineTo(x + sz * 0.5, y + b - 2); g.stroke();
    g.strokeStyle = '#f4efe2'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + sz * 0.55, y + sz * 0.15); g.lineTo(x + sz * 1.05, y + sz * 0.32); g.stroke();   /* the mast lies flat on the water */
    riders(e, x, y - sz * 0.22 + b, sz); emo(g, '🎒', x + sz * 0.95 + Math.sin(t) * 3, y + sz * 0.45, Math.round(sz * 0.3)); },
  stalled(e, x, y, sz, t, b){ emo(g, e.E.icon, x, y + b, Math.round(sz * 0.95)); for(let i = 0; i < 3; i++){ const f = (t * 0.5 + i / 3) % 1; g.globalAlpha = 0.55 * (1 - f); g.fillStyle = '#9aa0a6'; g.beginPath(); g.arc(x - sz * 0.45 - f * 6, y - sz * 0.2 - f * sz * 1.1, 3 + f * 8, 0, 7); g.fill(); } g.globalAlpha = 1;   /* a grey puff: the engine coughed */
    riders(e, x + sz * 0.1, y - sz * 0.45 + b, sz * 0.8); emo(g, '🔧', x + sz * 0.6, y - sz * 0.55, Math.round(sz * 0.3)); },
  drift(e, x, y, sz, t, b){ if(e.mv && e.state === 'live'){ const a = e.mv.at(G.t + 2.5), [x2, y2] = scr(a.lat, a.lon);   /* the current: a dotted arrow = where it is going */
      if(Math.hypot(x2 - x, y2 - y) > 6){ g.setLineDash([5, 6]); g.lineDashOffset = -t * 18; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]);
        const an = Math.atan2(y2 - y, x2 - x); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x2 + Math.cos(an) * 8, y2 + Math.sin(an) * 8); g.lineTo(x2 + Math.cos(an + 2.5) * 8, y2 + Math.sin(an + 2.5) * 8); g.lineTo(x2 + Math.cos(an - 2.5) * 8, y2 + Math.sin(an - 2.5) * 8); g.fill(); } }
    ripples(x, y, sz * 0.8, t); emo(g, e.E.icon, x, y + b, Math.round(sz * 0.9)); riders(e, x, y - sz * 0.32 + b, sz * 0.85); },
  stranded(e, x, y, sz, t){ g.fillStyle = 'rgba(108,195,198,.85)'; g.beginPath(); g.ellipse(x, y, sz * 1.15, sz * 0.62, 0, 0, 7); g.fill();
    g.fillStyle = C.sand; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, sz * 0.9, sz * 0.45, 0, 0, 7); g.fill(); g.stroke();
    g.font = '900 ' + Math.round(sz * 0.36) + 'px Fredoka, sans-serif'; g.fillStyle = '#7a4a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOS', x - sz * 0.32, y + sz * 0.12);
    emo(g, '🌴', x + sz * 0.5, y - sz * 0.3, Math.round(sz * 0.62)); riders(e, x + sz * 0.05, y - sz * 0.12 - Math.abs(Math.sin(t * 5)) * 3, sz * 0.9);
    if(e.state === 'live') for(let i = 0; i < 4; i++){ const f = (t * 0.4 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - f); g.fillStyle = '#ddd'; g.beginPath(); g.arc(x - sz * 0.75 + Math.sin(f * 6 + i) * 6, y - sz * 0.25 - f * sz * 1.5, 4 + f * 9, 0, 7); g.fill(); } g.globalAlpha = 1; },
  net(e, x, y, sz, t, b){ ripples(x, y, sz, t); emo(g, e.E.icon, x, y + b, Math.round(sz * 0.8));
    if(e.state === 'live'){ g.strokeStyle = 'rgba(70,60,40,.85)'; g.lineWidth = 1.5; const r = sz * 0.5; for(let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(x - r, y + i * r * 0.32 + b); g.lineTo(x + r, y + i * r * 0.32 + b + Math.sin(t * 2 + i) * 2); g.stroke(); g.beginPath(); g.moveTo(x + i * r * 0.32, y - r + b); g.lineTo(x + i * r * 0.32 + Math.sin(t + i) * 2, y + r + b); g.stroke(); }
      ['🔴', '🟠'].forEach((f, i) => emo(g, f, x + (i ? 1 : -1) * sz * 0.62, y - sz * 0.42 + Math.sin(t * 2 + i) * 2, Math.round(sz * 0.22))); } }};   /* the net's floats */
/* ⛰️ ⛏️ gd-r5b: the land + underground looks */
const ROCK = {paint: ['#b48a6a', '#7a5238'], lava: ['#5b3a36', '#2e1a18'], sand: ['#e2c27a', '#a8863e'], lime: ['#cfc9b8', '#8d8676']};
function puff(x, y, r, col, a){ g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }
Object.assign(LOOK, {
  cliff(e, x, y, sz, t, b){ const bl = e.E.id === 'petal';   /* a rock cliff with a little ledge on top (🌸 Cherry Mountain: pink blossom) */
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y + sz * 0.46, sz * 0.8, sz * 0.16, 0, 0, 7); g.fill();
    g.fillStyle = bl ? '#b49ea0' : '#9b8f7f'; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - sz * 0.72, y + sz * 0.46); g.lineTo(x - sz * 0.5, y - sz * 0.1); g.lineTo(x - sz * 0.22, y - sz * 0.48);
    g.lineTo(x + sz * 0.26, y - sz * 0.52); g.lineTo(x + sz * 0.42, y - sz * 0.12); g.lineTo(x + sz * 0.74, y + sz * 0.46); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(43,33,22,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - sz * 0.3, y - sz * 0.05); g.lineTo(x - sz * 0.05, y + sz * 0.2); g.moveTo(x + sz * 0.2, y - sz * 0.1); g.lineTo(x + sz * 0.36, y + sz * 0.3); g.stroke();
    if(bl) for(let i = 0; i < 6; i++) puff(x - sz * 0.5 + i * sz * 0.2, y - sz * 0.05 + (i % 2) * sz * 0.25, sz * 0.07, '#f4a7c3', 0.95);
    else emo(g, '🌿', x - sz * 0.55, y + sz * 0.3, Math.round(sz * 0.3));
    if(e.state === 'live'){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; for(let i = 0; i < 3; i++){ const f = (t * 0.7 + i / 3) % 1, wx = x - sz * 1.1 + f * sz * 2.2, wy = y - sz * (0.75 + i * 0.18);   /* wind */
      g.globalAlpha = Math.sin(f * 3.14); g.beginPath(); g.moveTo(wx - sz * 0.25, wy); g.quadraticCurveTo(wx, wy - sz * 0.08, wx + sz * 0.25, wy); g.stroke(); } g.globalAlpha = 1;
      if(bl) for(let i = 0; i < 3; i++){ const f = (t * 0.5 + i / 3) % 1; emo(g, '🌸', x - sz * 0.2 + f * sz * 1.2, y - sz * 0.7 + Math.sin(f * 9 + i) * 5 + f * sz * 0.5, Math.round(sz * 0.2)); } }
    riders(e, x + sz * 0.02, y - sz * 0.66 + (e.state === 'live' ? -Math.abs(Math.sin(t * 4)) * 2 : 0), sz * 0.95); },
  lost(e, x, y, sz, t){ const w = sz * 1.5, x0 = x - w / 2, y0 = y - w / 2;   /* 🌽 a corn maze field: the kid's red scarf waves above the corn */
    g.fillStyle = '#e8c45a'; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.roundRect ? g.roundRect(x0, y0, w, w, 8) : g.rect(x0, y0, w, w); g.fill(); g.stroke();
    g.strokeStyle = '#6f9a2e'; g.lineWidth = Math.max(3, sz * 0.09); g.lineCap = 'round'; const k = w / 6, L = [[1, 1, 5, 1], [1, 1, 1, 4], [3, 1, 3, 3], [1, 5, 4, 5], [5, 2, 5, 5], [2, 3, 4, 3], [2, 3, 2, 4]];
    g.beginPath(); L.forEach(a => { g.moveTo(x0 + a[0] * k, y0 + a[1] * k); g.lineTo(x0 + a[2] * k, y0 + a[3] * k); }); g.stroke(); g.lineCap = 'butt';
    emo(g, '🌽', x0 + w - sz * 0.05, y0 + sz * 0.08, Math.round(sz * 0.3));
    riders(e, x + k * 0.5, y + k * 0.3, sz * 0.9); if(e.state === 'live'){ const sw = Math.sin(t * 6); emo(g, '🧣', x + k * 0.5 + sw * 6, y - k * 0.9 - Math.abs(sw) * 3, Math.round(sz * 0.34)); } },
  mud(e, x, y, sz, t){ g.fillStyle = '#6e4a2b'; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y + sz * 0.15, sz * 0.85, sz * 0.36, 0, 0, 7); g.fill(); g.stroke();   /* a muddy ditch: the elephant is in up to its tummy */
    g.fillStyle = '#8b6136'; g.beginPath(); g.ellipse(x - sz * 0.1, y + sz * 0.1, sz * 0.6, sz * 0.2, 0, 0, 7); g.fill();
    const up = e.state === 'saving' && G.t - e.sv.t > 1.4 + 2 * 0.75 ? 1 : 0;
    if(!(e.state === 'saving' && G.t - e.sv.t > 1.4 + (e.E.beats.length - 2) * 0.75)){ g.save(); g.beginPath(); g.rect(x - sz, y - sz * 1.4, sz * 2, sz * (1.5 + up * 0.5)); g.clip(); emo(g, e.E.icon, x, y - sz * 0.05 - up * sz * 0.2 + Math.sin(t * 3) * 1.5, Math.round(sz * 0.9)); g.restore(); }
    if(e.state === 'live') for(let i = 0; i < 3; i++){ const f = (t * 0.8 + i / 3) % 1; g.strokeStyle = 'rgba(60,38,20,' + (1 - f) + ')'; g.lineWidth = 1.5; g.beginPath(); g.arc(x - sz * 0.55 + i * sz * 0.5, y + sz * 0.22 - f * 4, 2 + f * 4, 0, 7); g.stroke(); }
    if(e.E.icon === '🐘' && e.state === 'live') emo(g, '🐘', x + sz * 1.0, y - sz * 0.2, Math.round(sz * 0.55)); },   /* mum (🌍) / a worried friend watching (🧳) */
  fog(e, x, y, sz, t){ g.fillStyle = '#7d8f6a'; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - sz * 0.95, y + sz * 0.45); g.lineTo(x - sz * 0.1, y - sz * 0.7); g.lineTo(x + sz * 0.25, y - sz * 0.3);   /* a mountain in thick fog */
    g.lineTo(x + sz * 0.45, y - sz * 0.5); g.lineTo(x + sz * 1.0, y + sz * 0.45); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - sz * 0.1, y - sz * 0.7); g.lineTo(x - sz * 0.3, y - sz * 0.42); g.lineTo(x - sz * 0.1, y - sz * 0.48); g.lineTo(x + sz * 0.08, y - sz * 0.4); g.closePath(); g.fill();
    riders(e, x + sz * 0.1, y - sz * 0.05, sz * 0.85);
    if(e.state === 'live'){ for(let i = 0; i < 6; i++){ const f = (t * 0.12 + i / 6) % 1; puff(x - sz * 1.2 + f * sz * 2.4, y - sz * 0.15 + Math.sin(i * 2.1) * sz * 0.3, sz * (0.28 + (i % 3) * 0.06), '#f2f4f6', 0.62 * Math.sin(f * 3.14)); }
      if((t * 1.3) % 2 < 0.8) emo(g, '🎶', x + sz * 0.55, y - sz * 0.6, Math.round(sz * 0.3)); } },   /* the whistle: peep-peep */
  cave(e, x, y, sz, t){ /* drawn by caveDraw (needs the mouths + the friends' spot) */ }});
/* ⛏️ a cave mouth: a rock mound with a dark arch — the open one puffs fresh dust + a 🔦 blinks inside, the old one has a cobweb */
function mouth(x, y, sz, rock, open, t, live){ const R = ROCK[rock] || ROCK.lime;
  g.fillStyle = R[0]; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y + sz * 0.12, sz * 0.62, sz * 0.4, 0, Math.PI * 0.98, Math.PI * 2.02); g.lineTo(x + sz * 0.62, y + sz * 0.3); g.lineTo(x - sz * 0.62, y + sz * 0.3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#1b130e'; g.beginPath(); g.ellipse(x, y + sz * 0.3, sz * 0.3, sz * 0.36, 0, Math.PI, 0); g.closePath(); g.fill();
  if(rock === 'paint'){ ['#e2483d', '#3b82c4', '#f2c230'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.ellipse(x - sz * 0.42 + i * sz * 0.38, y - sz * 0.05 + (i % 2) * 6, sz * 0.08, sz * 0.13, 0, 0, 7); g.fill(); }); }
  if(rock === 'lava'){ g.strokeStyle = '#ff8a3d'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - sz * 0.45, y + sz * 0.1); g.lineTo(x - sz * 0.32, y - sz * 0.08); g.moveTo(x + sz * 0.38, y + sz * 0.15); g.lineTo(x + sz * 0.5, y); g.stroke(); }
  if(open){ if(live) for(let i = 0; i < 4; i++){ const f = (t * 0.55 + i / 4) % 1; puff(x + Math.sin(i * 2.3 + f * 3) * sz * 0.22, y + sz * 0.15 - f * sz * 0.9, sz * (0.08 + f * 0.16), rock === 'lava' ? '#a38f86' : '#d9c39a', 0.75 * (1 - f)); }
    g.globalAlpha = live ? 0.35 + 0.65 * Math.max(0, Math.sin(t * 5)) : 1; emo(g, '🔦', x, y + sz * 0.17, Math.round(sz * 0.26)); g.globalAlpha = 1; }
  else { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; for(let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(x, y + sz * 0.02); g.lineTo(x + Math.cos(Math.PI + i * 1.05) * sz * 0.3, y + sz * 0.3 + Math.sin(Math.PI + i * 1.05) * sz * 0.3); g.stroke(); }
    for(let r = 0.1; r < 0.3; r += 0.09){ g.beginPath(); g.arc(x, y + sz * 0.3, sz * r, Math.PI, 0); g.stroke(); } } }
function caveDraw(ev, x, y, sz, t){ const [dx, dy] = scr(ev.deep.lat, ev.deep.lon), live = ev.state === 'live', rock = ev.E.rock;
  const ghost = (ax, ay) => { g.setLineDash([3, 8]); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,248,225,.55)'; g.lineWidth = Math.max(9, sz * 0.26); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + dx) / 2 + (dy - ay) * 0.15, (ay + dy) / 2 - (dx - ax) * 0.15, dx, dy); g.stroke(); g.strokeStyle = 'rgba(40,26,14,.5)'; g.lineWidth = Math.max(5, sz * 0.14); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + dx) / 2 + (dy - ay) * 0.15, (ay + dy) / 2 - (dx - ax) * 0.15, dx, dy); g.stroke(); g.setLineDash([]); g.lineCap = 'butt'; };
  ghost(x, y); let d2 = null; if(ev.decoy){ d2 = scr(ev.decoy.lat, ev.decoy.lon); ghost(d2[0], d2[1]); }
  if(live){ for(let i = 0; i < 3; i++){ const f = (t * 0.9 + i / 3) % 1; g.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - f)) + ')'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(dx, dy, sz * (0.15 + f * 0.6), sz * (0.08 + f * 0.3), 0, 0, 7); g.stroke(); }   /* 📢 tap-tap rings */
    if((t * 2) % 1 < 0.55){ g.font = 'italic 900 ' + Math.round(Math.max(11, sz * 0.24)) + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(43,33,22,.85)'; g.fillStyle = '#fff'; g.strokeText('tap-tap!', dx, dy - sz * 0.42); g.fillText('tap-tap!', dx, dy - sz * 0.42); } }
  if(d2) mouth(d2[0], d2[1], sz * 0.92, rock, false, t, live);
  mouth(x, y, sz, rock, true, t, live); riders(ev, x, y - sz * 0.25, sz * 0.9); }
/* ☁️ gd-r5c: the sky looks — the thing floats high up, its shadow lies right under it (that is the spot to radio) */
const drifted = (ev, p) => ev.mv ? {lat: p.lat + ev.p.lat - ev.at.lat, lon: ENG.wrapLon(p.lon + ENG.lonDiff(ev.at.lon, ev.p.lon))} : p;   /* 💨 the cloud rides the same wind */
const skyOf = ev => ({lat: ev.p.lat + ev.lift.lat, lon: ENG.wrapLon(ev.p.lon + ev.lift.lon)});
const skyWord = ev => ({balloon: 'round balloon', kite: 'diamond kite', aurora: 'owl', tether: 'astronaut'})[ev.E.look] || 'right';
function shade(x, y, sz, look, a){ g.save(); g.globalAlpha = a; g.fillStyle = '#16232b'; g.translate(x, y); g.scale(1, 0.55); g.beginPath();   /* the shadow keeps the thing's shape, squashed on the ground */
  if(look === 'balloon'){ g.arc(0, -sz * 0.18, sz * 0.36, 0, 7); g.rect(-sz * 0.1, sz * 0.18, sz * 0.2, sz * 0.14); }
  else if(look === 'kite'){ g.moveTo(0, -sz * 0.42); g.lineTo(sz * 0.3, 0); g.lineTo(0, sz * 0.42); g.lineTo(-sz * 0.3, 0); g.closePath(); }
  else if(look === 'cloud'){ [[-0.3, 0.05, 0.26], [0, -0.08, 0.32], [0.3, 0.04, 0.24]].forEach(c => { g.moveTo(c[0] * sz + c[2] * sz, c[1] * sz); g.arc(c[0] * sz, c[1] * sz, c[2] * sz, 0, 7); }); }
  else { g.ellipse(0, 0, sz * 0.36, sz * 0.26, 0, 0, 7); g.moveTo(-sz * 0.2, 0); g.ellipse(-sz * 0.36, -sz * 0.05, sz * 0.18, sz * 0.08, -0.3, 0, 7); g.ellipse(sz * 0.36, -sz * 0.05, sz * 0.18, sz * 0.08, 0.3, 0, 7); }
  g.fill(); g.restore(); }
function cloud(x, y, sz, a){ g.save(); g.globalAlpha = a; g.fillStyle = '#fbfcfd'; g.strokeStyle = 'rgba(43,33,22,.55)'; g.lineWidth = 2; g.beginPath();
  [[-0.32, 0.06, 0.26], [0, -0.1, 0.34], [0.32, 0.05, 0.25]].forEach(c => { g.moveTo(x + c[0] * sz + c[2] * sz, y + c[1] * sz); g.arc(x + c[0] * sz, y + c[1] * sz, c[2] * sz, 0, 7); }); g.fill(); g.stroke(); g.restore(); }
function balloon(e, x, y, sz, t){ const H = e.E.hue || ['#e2483d', '#f2c230'], R = sz * 0.46, by = y + R * 1.35;
  g.strokeStyle = '#6d4a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - R * 0.55, y + R * 0.7); g.lineTo(x - R * 0.28, by); g.moveTo(x + R * 0.55, y + R * 0.7); g.lineTo(x + R * 0.28, by); g.stroke();
  g.save(); g.beginPath(); g.moveTo(x - R * 0.5, y + R * 0.78); g.bezierCurveTo(x - R * 1.25, y + R * 0.1, x - R * 1.1, y - R * 1.1, x, y - R * 1.05); g.bezierCurveTo(x + R * 1.1, y - R * 1.1, x + R * 1.25, y + R * 0.1, x + R * 0.5, y + R * 0.78); g.closePath();
  g.fillStyle = H[0]; g.fill(); g.clip(); g.fillStyle = H[1]; for(let i = -2; i <= 2; i += 2) { g.beginPath(); g.ellipse(x + i * R * 0.36, y - R * 0.1, R * 0.17, R * 1.2, 0, 0, 7); g.fill(); } g.restore();
  g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - R * 0.5, y + R * 0.78); g.bezierCurveTo(x - R * 1.25, y + R * 0.1, x - R * 1.1, y - R * 1.1, x, y - R * 1.05); g.bezierCurveTo(x + R * 1.1, y - R * 1.1, x + R * 1.25, y + R * 0.1, x + R * 0.5, y + R * 0.78); g.closePath(); g.stroke();
  e.E.ride.forEach((r, i) => emo(g, r, x + (i - (e.E.ride.length - 1) / 2) * R * 0.5, by - R * 0.08, Math.round(sz * 0.3)));
  g.fillStyle = '#a8743f'; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.rect(x - R * 0.34, by, R * 0.68, R * 0.42); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(43,33,22,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - R * 0.34, by + R * 0.21); g.lineTo(x + R * 0.34, by + R * 0.21); g.stroke(); }
function kite(e, x, y, sz, t){ const H = e.E.hue || ['#3b82c4', '#f2c230'], k = sz * 0.4, sw = Math.sin(t * 2.4) * 0.18; g.save(); g.translate(x, y); g.rotate(sw);
  const P = [[0, -k * 1.1], [k * 0.8, -k * 0.15], [0, k * 1.1], [-k * 0.8, -k * 0.15]];
  if(e.E.id === 'chula'){ g.fillStyle = H[0]; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); for(let i = 0; i < 10; i++){ const r = i % 2 ? k * 0.45 : k * 1.1, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();   /* ⭐ a Thai chula star kite */
    g.fillStyle = H[1]; g.beginPath(); g.arc(0, 0, k * 0.28, 0, 7); g.fill(); }
  else { [[0, 1, H[0]], [1, 2, H[1]], [2, 3, H[0]], [3, 0, H[1]]].forEach(q => { g.fillStyle = q[2]; g.beginPath(); g.moveTo(0, 0); g.lineTo(P[q[0]][0], P[q[0]][1]); g.lineTo(P[q[1]][0], P[q[1]][1]); g.closePath(); g.fill(); });
    g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[2][0], P[2][1]); g.moveTo(P[1][0], P[1][1]); g.lineTo(P[3][0], P[3][1]); g.stroke(); }
  g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, k * 1.1); for(let i = 1; i <= 8; i++) g.lineTo(Math.sin(t * 4 + i) * k * 0.25, k * 1.1 + i * k * 0.2); g.stroke();   /* the tail */
  ['#e2483d', '#f2c230', '#3b9a5a'].forEach((c, i) => { const ty = k * 1.1 + (i * 2 + 2) * k * 0.2, tx = Math.sin(t * 4 + i * 2 + 2) * k * 0.25; g.fillStyle = c; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - k * 0.2, ty - k * 0.1); g.lineTo(tx - k * 0.2, ty + k * 0.1); g.lineTo(tx + k * 0.2, ty - k * 0.1); g.lineTo(tx + k * 0.2, ty + k * 0.1); g.closePath(); g.fill(); });
  emo(g, '📜', Math.sin(t * 4 + 9) * k * 0.25, k * 2.95, Math.round(sz * 0.26));   /* the note tied on */
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(k * 0.9, k * 0.8 + Math.sin(t * 3) * 4, k * 1.3, k * 1.7); g.stroke();   /* the broken string */
  g.restore(); }
function aurora(e, x, y, sz, t, live){ g.save(); g.lineCap = 'round'; [['rgba(98,232,160,', 0], ['rgba(150,120,240,', 1.7], ['rgba(98,210,232,', 3.1]].forEach((c, i) => {   /* the dancing aurora ribbons */
    g.strokeStyle = c[0] + (live ? 0.55 : 0.3) + ')'; g.lineWidth = sz * (0.22 - i * 0.04); g.beginPath();
    for(let k = 0; k <= 12; k++){ const px = x - sz * 1.2 + k * sz * 0.2, py = y - sz * (0.15 + i * 0.22) + Math.sin(t * 1.4 + k * 0.7 + c[1]) * sz * 0.14; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); });
  g.restore(); const wob = live ? Math.sin(t * 3) * sz * 0.18 : 0; emo(g, '🦉', x + wob, y, Math.round(sz * 0.62)); if(live && (t * 1.2) % 2 < 1) emo(g, '❓', x + wob + sz * 0.38, y - sz * 0.34, Math.round(sz * 0.26)); }
function tether(e, x, y, sz, t, live){ const r = live ? Math.sin(t * 1.3) * 0.25 : 0; for(let i = 0; i < 4; i++){ const f = (t * 0.4 + i / 4) % 1; g.globalAlpha = Math.sin(f * 3.14); emo(g, '✨', x + Math.cos(i * 1.7) * sz * 0.7, y + Math.sin(i * 2.3) * sz * 0.5, Math.round(sz * 0.18)); } g.globalAlpha = 1;
  g.strokeStyle = '#f4efe2'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + sz * 0.1, y + sz * 0.15); for(let k = 1; k <= 10; k++) g.lineTo(x + sz * 0.1 + k * sz * 0.08, y + sz * 0.15 + Math.sin(t * 3 + k * 0.8) * sz * 0.1 + k * sz * 0.05); g.stroke();   /* the loose tether */
  g.strokeStyle = C.ink; g.lineWidth = 1; g.stroke(); g.save(); g.translate(x, y); g.rotate(r); emo(g, '🧑‍🚀', 0, 0, Math.round(sz * 0.6)); g.restore(); }
function skyDraw(ev, x, y, sz, t){ const live = ev.state === 'live', s0 = skyOf(ev), [ux, uy] = scr(s0.lat, s0.lon), look = ev.E.look;
  let k = 0; if(ev.state === 'saving'){ const dt = G.t - ev.sv.t; k = Math.max(0, Math.min(1, (dt - 1.4) / Math.max(0.5, (ev.E.beats.length - 1.5) * 0.75))); k = k * k * (3 - 2 * k); }   /* 🛬 guided down onto its shadow */
  const sx = ux + (x - ux) * k, sy = uy + (y - uy) * k - (k > 0.98 ? 0 : 0);
  if(ev.decoy && live){ const d = drifted(ev, ev.decoy), [cx2, cy2] = scr(d.lat, d.lon), [cu, cv] = scr(d.lat + ev.lift.lat, ENG.wrapLon(d.lon + ev.lift.lon)); shade(cx2, cy2, sz * 1.35, 'cloud', 0.4); cloud(cu, cv, sz * 1.4, 0.97); }   /* ☁️ the look-alike */
  shade(x, y, sz * (1 - k * 0.35), look, 0.44 + k * 0.1);
  if(live && !G.L.sos){ g.setLineDash([3, 6]); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ux, uy + sz * 0.45); g.lineTo(x, y); g.stroke(); g.setLineDash([]);   /* 🌱 🌿 ⭐ the dotted line down + the tag */
    g.font = '800 ' + Math.round(Math.max(11, sz * 0.24)) + 'px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineWidth = 3; g.strokeStyle = 'rgba(43,33,22,.85)'; g.fillStyle = '#fff'; g.strokeText('🎯 call the shadow', x, y + sz * 0.42); g.fillText('🎯 call the shadow', x, y + sz * 0.42); }
  if(live && ev.mv){ const a = ev.mv.at(G.t + 2.5), [x2, y2] = scr(a.lat, a.lon); if(Math.hypot(x2 - x, y2 - y) > 6){ g.setLineDash([5, 6]); g.lineDashOffset = -t * 18; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ux, uy); g.lineTo(ux + x2 - x, uy + y2 - y); g.stroke(); g.setLineDash([]); emo(g, '💨', ux - (x2 - x) * 0.3, uy - (y2 - y) * 0.3 - sz * 0.5, Math.round(sz * 0.3)); } }   /* 💨 the wind (drawn up in the sky) */
  if(look === 'balloon') balloon(ev, sx, sy, sz, t); else if(look === 'kite') kite(ev, sx, sy, sz, t); else if(look === 'aurora') aurora(ev, sx, sy, sz, t, live); else tether(ev, sx, sy, sz, t, live);
  if(live) emo(g, '🆘', ux + sz * 0.72, uy - sz * 0.62, Math.round(sz * 0.34)); }
/* 💌 every rescue sends a thank-you postcard — it comes TOMORROW into the 📬 rack (GridronePost.mail, this device only) */
function card(ev){ const P = ENG.postcardOf(ev.id); if(!P || !(window.GridronePost && GridronePost.mail)) return; const now = Date.now();
  ev.card = GridronePost.mail({id: 'thx-' + ev.id + '-' + now.toString(36), card: true, from: P.from, pic: P.pic, text: P.text, icon: ev.E.icon, place: ev.place, w: G.world.id, sent: now, at: ENG.nextDay(now)}); }
function riders(e, x, y, sz){ const R = e.E.ride, n = R.length, out = e.state === 'saving' && G.t - e.sv.t > 1.4 + (e.E.beats.length - 2) * 0.75;
  if(e.E.place === 'under' ? !out : out) return;   /* 🌊 ⛰️ they climbed into the boat / went with the team · ⛏️ they only come out of the cave mouth at the end */
  R.forEach((r, i) => emo(g, r, x + (i - (n - 1) / 2) * sz * 0.42, y, Math.round(sz * 0.42))); }
function szNow(){ return Math.max(34, Math.min(62, V.s * 2.6)); }
function draw(t){ const q = G && G.rq, ev = q && q.ev; if(!ev) return; const sz = szNow(), [x, y] = scr(ev.p.lat, ev.p.lon), b = Math.sin(t * 2.2) * 2;
  const on = x > RL - sz && x < V.w + sz && y > RT - sz && y < V.h - (V.radioH || 0) + sz;
  if(on){ if(ev.lift) skyDraw(ev, x, y, sz, t); else if(ev.deep) caveDraw(ev, x, y, sz, t); else (LOOK[ev.E.look] || LOOK.tipped)(ev, x, y, sz, t, b);
    if(ev.state === 'live' && ev.blink){ const gr = g.createRadialGradient(x, y, sz * 0.9, x, y, sz * 1.5); gr.addColorStop(0, 'rgba(8,12,34,.97)'); gr.addColorStop(1, 'rgba(8,12,34,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, sz * 1.5, 0, 7); g.fill(); blinkDraw(x, y, sz, ev.blink, t); }   /* 🔦 gd-r7b */
    if(ev.state === 'live' && ev.lamp){ fogOver(x, y, sz, t); board(ev, x, y, sz); }   /* 💡 gd-r7b */
    if(ev.state === 'live'){ const k = (ev.end - G.t) / ev.clk.secs; if(ev.clk.ring) ring(x, y, sz * 0.95, k, ev.clk.ring === 'red' ? C.red : C.soft); if(!ev.lift && !ev.blink) emo(g, '🆘', x + sz * 0.78, y - sz * 0.78, Math.round(sz * 0.38)); }
    if(ev.state === 'saving') beats(ev, x, y, sz, t, !!ev.lift); }
  if(ev.dud && ev.state === 'live'){ const [ux, uy] = scr(ev.dud.lat, ev.dud.lon), gr = g.createRadialGradient(ux, uy, sz * 0.9, ux, uy, sz * 1.5); gr.addColorStop(0, 'rgba(8,12,34,.97)'); gr.addColorStop(1, 'rgba(8,12,34,0)'); g.fillStyle = gr; g.beginPath(); g.arc(ux, uy, sz * 1.5, 0, 7); g.fill(); blinkDraw(ux, uy, sz, 'ok', t); if(ev.clk.ring) ring(ux, uy, sz * 0.95, (ev.end - G.t) / ev.clk.secs, ev.clk.ring === 'red' ? C.red : C.soft); }   /* 🔦 the fisherman's O K lamp */
  if(!on && ev.state === 'live' && (G.L.grid !== 'deg' || G.L.id === 'medium')) edge(x, y, t);   /* 🌱 🌿 ⭐ an arrow at the edge points to the call — 🔥 💀: find it */ }
function edge(x, y, t){ const x0 = RL + 26, x1 = V.w - 26, y0 = RT + 26, y1 = V.h - (V.radioH || 0) - 26, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, an = Math.atan2(y - my, x - mx);
  const k = Math.min(Math.abs((x1 - mx) / (Math.cos(an) || 1e-6)), Math.abs((y1 - my) / (Math.sin(an) || 1e-6))), ex = mx + Math.cos(an) * k, ey = my + Math.sin(an) * k, p = 1 + Math.sin(t * 5) * 0.08;
  g.save(); g.translate(ex, ey); g.rotate(an); g.scale(p, p); g.fillStyle = C.red; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -12); g.lineTo(-3, 0); g.lineTo(-8, 12); g.closePath(); g.stroke(); g.fill(); g.restore();
  emo(g, '🆘', ex - Math.cos(an) * 26, ey - Math.sin(an) * 26, 20); }
/* 🎭 the rescue beats on the chart: the rescuer comes from HQ (1.4 s), then each beat pops above the spot */
function beats(ev, x, y, sz, t, low){ const E = ev.E, dt = G.t - ev.sv.t, [hx, hy] = scr(G.world.hq.lat, G.world.hq.lon), go = Math.min(1, dt / 1.4), e = go * go * (3 - 2 * go);
  const rx = hx + (x - sz * 0.9 - hx) * e, ry = hy + (y + sz * 0.1 - hy) * e, who = E.beats[1][0];
  if(go < 1){ g.setLineDash([3, 6]); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(rx, ry); g.stroke(); g.setLineDash([]); }
  emo(g, who, rx, ry + Math.sin(t * 6) * 1.5, Math.round(sz * 0.7));
  const k = Math.floor((dt - 1.4) / 0.75) + 2; if(dt < 1.4) return;
  const i = Math.min(E.beats.length - 1, k), B = E.beats[i], f = Math.min(1, ((dt - 1.4) % 0.75) / 0.25);
  g.globalAlpha = 1; const w = sz * 1.9, by = low ? y + sz * 1.05 : y - sz * 1.35;   /* ☁️ under the shadow: the sky thing is above */ g.fillStyle = '#fffaf0'; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(x - w / 2, by - sz * 0.42, w, sz * 0.84, 12) : g.rect(x - w / 2, by - sz * 0.42, w, sz * 0.84); g.fill(); g.stroke();
  emo(g, B[0], x - w / 2 + sz * 0.42, by, Math.round(sz * 0.5 * (0.7 + 0.3 * f))); g.font = '800 ' + Math.round(Math.max(11, sz * 0.24)) + 'px Nunito, sans-serif'; g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(B[1], x - w / 2 + sz * 0.8, by + 1, w - sz * 0.9); g.fillStyle = '#b9a57a'; for(let j = 0; j < E.beats.length; j++){ g.beginPath(); g.arc(x - (E.beats.length - 1) * 5 + j * 10, by + sz * 0.56, j <= i ? 3.4 : 2.2, 0, 7); g.fillStyle = j <= i ? C.red : '#b9a57a'; g.fill(); } }

/* ---- score + result + save ---- */
function bonus(){ const q = G && G.rq; return q ? 100 * (q.n - q.red) : 0; }   /* 🔥 💀 rescues pay +150 through G.sosSaved (scoreNow) */
function rows(){ const q = G && G.rq; return q && (q.n || q.lost) ? [['🛟', q.n + (q.n === 1 ? ' rescue' : ' rescues')]] : []; }
function stats(){ const q = G && G.rq; return q && q.n ? {rescues: q.n} : {}; }
/* 🛫 gd-r9c: the hunt turned to another chart page — a rescue under way still ends in the log, the old page's calls stay with its lifeboat, new ones come in here */
function turn(){ const q = G && G.rq; if(!q) return; if(!(q.ev && q.ev.state === 'saving')){ tapeOff(); q.ev = null; } offerGone(); q.last = null; q.seq = ENG.eventPick(G.seed + q.i + 101, G.world.id, 16); q.i = 0; nextGap(); }
function left(){ tapeOff(); offerGone(); ['gr-ov', 'gr-shelf'].forEach(id => { const e = $id(id); if(e) e.remove(); }); }
function state(){ const q = G && G.rq; return q ? {seq: q.seq.slice(0, 6), i: q.i, next: q.next, n: q.n, red: q.red, lost: q.lost, offer: q.offer && q.offer.id, ev: q.ev ? {id: q.ev.id, state: q.ev.state, at: q.ev.at, p: q.ev.p, drift: !!q.ev.mv, end: q.ev.end, ring: q.ev.clk.ring, hint: q.ev.hint, place: q.ev.place, blink: q.ev.blink, dud: q.ev.dud, lamp: q.ev.lamp} : null, book: bookRead().n} : null; }
window.GridroneRescue = {start, tick, resolve, draw, bonus, rows, stats, left, turn, book, state, spawn, mapBottle, VERSION: 'gd-r7b'};
})();
GameParts.loaded('GridroneRescue', 'gd-r7b');
