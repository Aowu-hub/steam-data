
(function(){
'use strict';
if(window.CreatursueSwim) return;
const DEEP = 0.8, STAND = 0.56, AIR = 30, WARN = [10, 5], REST = 1.1, STEP = 0.35, RADIUS = 0.36, CHEST = 0.13;   /* metres · seconds · REST = how deep one tap takes you, STEP = how much deeper the next one · CHEST = how far the chest lies under the water while swimming */
const cl = (v, a, b) => v < a ? a : v > b ? b : v, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
function make(o){
  const {T, K, W, CH, solid, foot, fx, did, say} = o, lv = W.level, SW = window.MotionSwim ? MotionSwim.make(T, CH) : null, MD = !SW && window.MotionDive ? MotionDive.make(T, CH) : null, H = W.half - 2;
  const wet = (x, z) => W.wet ? W.wet(x, z) : -1, can = (x, z) => !!(SW || MD) && wet(x, z) > DEEP && !(W.closed && W.closed(x, z));
  const said = {}, ground = (x, z) => W.h(x, z);
  /* 🫧 the bubbles of a breath: up to the top, then gone */
  const N = 48, B = new Float32Array(N * 3).fill(-99), V = new Float32Array(N), g = new T.BufferGeometry(); let bn = 0; g.setAttribute('position', new T.BufferAttribute(B, 3)); const bm = new T.PointsMaterial({color: 0xE8FBFF, size: 0.045, transparent: true, opacity: 0.75, depthWrite: false, map: ball(T)}); bm.userData.look = false;
  const bubbles = new T.Points(g, bm); bubbles.frustumCulled = false; bubbles.name = 'swim-bubbles'; bubbles.userData.csSkip = true; bubbles.userData.look = false; bubbles.renderOrder = 5; bubbles.visible = false; W.root.add(bubbles);
  const puff = (p, n) => { for(let k = 0; k < n; k++){ const i = bn = (bn + 1) % N; B[i * 3] = p.x + (Math.random() - 0.5) * 0.09; B[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.05; B[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.09; V[i] = 0.35 + Math.random() * 0.35; } };
  const rise = dt => { let on = false; for(let i = 0; i < N; i++){ if(B[i * 3 + 1] < -50) continue; B[i * 3 + 1] += V[i] * dt; B[i * 3] += Math.sin(B[i * 3 + 1] * 14 + i) * 0.05 * dt; if(B[i * 3 + 1] > lv - 0.02) B[i * 3 + 1] = -99; else on = true; } bubbles.visible = on; if(on) g.attributes.position.needsUpdate = true; };
  function start(me, drop){ if(me.sw) return; me.fly = null; me.landT = 9; const s = me.sw = {y: drop ? cl(me.y + 0.45, lv - 1.1, lv - 0.2) : SW ? me.y + SW.chest(me.A) : lv - 0.2, surge: 1, held: false, stay: false, dived: false, goal: 0, air: AIR, rest: 0, v: 0, t: 0, step: 0, tired: false, bub: 0, mode: 'top'}; me.A.root.rotation.x = me.A.root.rotation.z = 0; if(CH.wearGoggles && !me.gog) try{ CH.wearGoggles(me.A, {}); me.gog = 1; }catch(e){ console.warn('[creatursue] goggles', e); }
    if(drop){ if(fx) fx.splash([me.x, lv, me.z], 1); } else did('splash', 'water', {size: 0.3});
    if(!said.first){ said.first = 1; say('🏊 You can swim here! Tap DIVE to look below. In real life, only swim with a grown-up'); } return s; }
  function stop(me){ if(!me.sw) return; if(SW) SW.release(me.A); else if(MD) MD.release(me.A); me.sw = null; me.y = foot(me.x, me.z, lv - 0.3); me.landT = 9; me.A.root.rotation.x = me.A.root.rotation.z = 0; me.A.root.position.set(me.x, me.y, me.z); me.A.baseY = me.y; }
  /* back on dry land the goggles come off after a little while; the last bubbles still rise */
  function land(me, dt){ if(bubbles.visible) rise(dt); if(!me.gog) return; me.gogT = wet(me.x, me.z) > 0 ? 0 : (me.gogT || 0) + dt; if(me.gogT > 5){ me.gog = 0; me.gogT = 0; try{ CH.wearGoggles(me.A, null); }catch(e){ console.warn('[creatursue] goggles', e); } } }
  function tick(me, dt, q){
    const s = me.sw, A = me.A, D = wet(me.x, me.z), under = s.y < lv - 0.45; s.t += dt;
    /* 💨 air: it runs down below, comes back quickly at the top, and never ends the walk */
    if(under) s.air = Math.max(0, s.air - dt); else s.air = Math.min(AIR, s.air + dt * 12);
    if(s.air <= 0 && !s.tired){ s.tired = true; s.stay = false; say('🫧 Time for air! Up you go'); } if(s.tired && !under && s.air > AIR * 0.35) s.tired = false;
    /* 🤿 one tap = down and stay there, the next tap or a long press = deeper. It ends with UP, with the last air, or where the water gets too shallow */
    const deepOk = D > (SW ? SW.DEEP : 1.15) || under, tap = q.down && !s.held; s.held = !!q.down;
    if(tap && !s.tired){ if(deepOk){ s.goal = under ? s.y - STEP : lv - REST; s.stay = true; s.dived = under; if(!said.stay){ said.stay = 1; say('🤿 You stay down now. Hold Deeper to sink, tap Up for air'); } } else if(!(s.t < (s.shT || 0))){ s.shT = s.t + 6; say('💧 Too shallow to dive here'); } }
    if(under) s.dived = true; else if(s.stay && (s.dived || !deepOk)) s.stay = false;
    const down = s.stay && !s.tired && deepOk; if(down && q.down && under) s.goal = Math.min(s.goal, s.y);
    const wade = s.mode === 'wade', want = q.mag > 0.05 ? (down || under ? 0.95 : wade ? (q.fast ? 1 : 0.7) : q.fast ? 1.6 : 0.75) * (q.slow ? 0.55 : 1) : 0;
    s.v += (want - s.v) * Math.min(1, dt * (want > s.v ? 2.2 : 1.6)); if(s.v < 0.02 && !want) s.v = 0; me.speed = s.v;
    if(q.mag > 0.05){ const l = Math.hypot(q.vx, q.vz) || 1, to = Math.atan2(q.vx / l, q.vz / l); A.root.rotation.y += ang(to - A.root.rotation.y) * Math.min(1, dt * (q.fast ? 3 : 4)); }
    /* the body glides on in the direction of the nose, so a turn is a curve, not a corner */
    const ry = A.root.rotation.y, go = s.v * s.surge * dt; let nx = me.x + Math.sin(ry) * go, nz = me.z + Math.cos(ry) * go; nx = cl(nx, W.river ? -W.half + 5 : -H, H); nz = cl(nz, -H, H);
    const bed = foot(me.x, me.z, Math.max(s.y - 0.1, lv - 3)), low = Math.max(W.h(me.x, me.z), bed) + 0.42;
    if(solid){ const y0 = me.y, ax = me.x, az = me.z, go = Math.max(Math.hypot(nx - ax, nz - az), 3 * dt); me.y = s.y - 0.24; me.h = 0.42; me.r = RADIUS; me.own = A.root; solid.move(me, nx, nz); nx = me.x; nz = me.z; me.y = y0; const d = Math.hypot(nx - ax, nz - az); if(d > go){ nx = ax + (nx - ax) * go / d; nz = az + (nz - az) * go / d; } }   /* sinking onto a branch: it glides off, no jump */
    me.x = nx; me.z = nz;
    /* 🪷 lily leaves and lotus: the swimmer goes round them at the top, and under them below */
    if(s.y > lv - 0.5) for(const p of W.soft || []){ const dx = me.x - p.x, dz = me.z - p.z, d = Math.hypot(dx, dz), r = p.r + 0.24; if(d < r && d > 1e-3){ const k = Math.min(r - d, 1.2 * dt + 0.004) / d; me.x += dx * k; me.z += dz * k; } }
    /* ⬇ down to the chosen depth and hover there, then a slow way up */
    let climb = 0; if(down){ climb = q.down ? -0.85 : cl((s.goal - s.y) * 1.6, -0.85, 0.62); if(climb < 0) climb *= cl((s.y - low) / 0.4, 0, 1); } else if(under) climb = s.tired ? 0.9 : 0.62;
    s.c = (s.c || 0) + (climb - (s.c || 0)) * Math.min(1, dt * 3); const pitch = s.v > 0.15 ? cl(Math.atan2(s.c, Math.max(0.5, s.v)) * 0.9, -0.95, 0.8) : 0;
    A.root.position.set(me.x, s.y, me.z); let r = null;
    if(SW){ try{ r = SW.frame(A, {dt, speed: s.v, water: lv, floor: ground, dive: down, pitch, climb: s.c}); }catch(e){ if(!me.oopsS){ me.oopsS = 1; console.warn('[creatursue] swim pose', e); } } }
    else { try{ r = MD.frame(A, {dt, speed: s.v, pitch, climb: s.c}); }catch(e){ if(!me.oopsS){ me.oopsS = 1; console.warn('[creatursue] swim pose', e); } } }
    if(SW && r && !String(r.own || '').includes('y')) s.y = r.y != null ? r.y : A.root.position.y;
    else { s.y += s.c * dt; if(!SW && !down && s.y > lv - 0.45){ const k = Math.min(1, dt * 4); s.y += (lv - CHEST + Math.sin(s.t * 1.7) * 0.012 - s.y) * k; } s.y = Math.min(Math.max(s.y, Math.min(low, lv - CHEST)), lv - CHEST + 0.02); if(!SW) A.root.position.y = s.y; }
    if(r && r.surge) s.surge = r.surge; s.mode = r && r.mode || (s.y < lv - 0.45 ? 'under' : 'top'); me.y = lv - 0.62;
    /* 💦 rings and drops where a hand goes in, a soft wake */
    if(r && r.splash) for(const e of r.splash) if(e.at && fx){ if(e.power > 0.45){ fx.splash([e.at.x, lv, e.at.z], 0.35 + e.power * 0.4); } else if(fx.ripple) fx.ripple(e.at.x, e.at.z, 0.25 + e.power * 0.5, 0.8); }
    if(s.y > lv - 0.45){ s.step += dt * (0.5 + s.v); if(s.step > (q.fast ? 0.5 : 0.8)){ s.step = 0; if(fx && fx.ripple) fx.ripple(me.x, me.z, 0.45 + s.v * 0.35, 0.8); if(!SW && s.v > 0.3) did('splash', 'water', {size: q.fast ? 0.35 : 0.12, often: true}); if(!SW && s.v > 1.1 && fx) fx.splash([me.x + Math.sin(ry) * 0.5, lv, me.z + Math.cos(ry) * 0.5], 0.4); } if(s.was){ s.was = false; if(fx) fx.splash([me.x, lv, me.z], 0.5); } }
    else { if(!s.was){ s.was = true; if(fx) fx.splash([me.x, lv, me.z], 0.7); } s.bub -= dt; if(s.bub < 0){ s.bub = r && r.breath && !r.breath.out && !SW ? 0.12 : 0.55 + Math.random() * 0.5; const m = r && r.mouth; if(m && !(r.breath && !r.breath.out && !SW)) puff(m, 3); } }
    rise(dt);
    if(s.y > lv - 0.45 && wet(me.x, me.z) < (SW ? SW.KNEE : STAND) && s.t > 0.4){ stop(me); return 'wade'; }
    return s.mode === 'wade' ? 'wade' : s.y < lv - 0.45 ? 'dive' : s.v < 0.12 ? 'float' : s.v > 1.1 ? 'crawlswim' : 'swim';
  }
  return {SW, can, start, stop, tick, land, lv, STAND, eye: me => me.sw.y + (me.sw.y > lv - 0.45 ? 0.3 : 0.2), air: me => me.sw ? me.sw.air / AIR : 1, up(me){ if(me.sw) me.sw.stay = false; },
    breath(me){ const s = me.sw; if(!s || s.air > AIR - 0.05) return null; const low = s.y < lv - 0.45; return {left: s.air, of: AIR, warn: !low ? 0 : s.air <= WARN[1] ? 2 : s.air <= WARN[0] ? 1 : 0, back: !low}; }, under: me => !!me.sw && me.sw.y < lv - 0.45,
    dispose(){ bubbles.removeFromParent(); g.dispose(); bm.map.dispose(); bm.dispose(); }};
}
function ball(T){ const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 3; x.beginPath(); x.arc(16, 16, 12, 0, 6.3); x.stroke(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(11, 11, 3.2, 0, 6.3); x.fill(); return new T.CanvasTexture(c); }
window.CreatursueSwim = {version: 'cs-r24', DEEP, STAND, AIR, WARN, REST, make};
})();
