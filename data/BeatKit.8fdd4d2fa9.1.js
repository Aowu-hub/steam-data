
window.BeatKit = (function(){
  'use strict';
  const cl = (x, a, b) => x < a ? a : x > b ? b : x;
  function open(o){
    const real = Math.max(0.05, o.real || 0.6), G = Math.max(0.001, o.game || 0.3), r = Math.min(1, G / real), hang = Math.max(Math.min(r, cl(o.hang == null ? 0.08 : o.hang, 0, 1)), 2 * r - 1), v0 = Math.max(hang, 2 * r - hang), R = r < 1 ? real : G,
      perfect = o.perfect || 0.09, good = o.good || 0.2, late = o.late == null ? 0.35 : o.late;
    const speed = u => v0 + (Math.min(hang, v0) - v0) * cl(u, 0, 1);
    const W = {real: R, u: 0, at: -R, scale: speed(0), hit: false, over: false, done: false, tapped: null, wait: !!o.wait, held: 0,
      step(dt){
        W.hit = false; if(W.done){ W.scale = 1; return dt; }
        const t0 = W.at, t1 = t0 + dt; let g;
        if(t0 < 0){ const a = Math.min(t1, 0) - t0; g = a * speed((t0 + a / 2 + R) / R); W.scale = speed((Math.min(t1, 0) + R) / R); W.at = t1;
          if(t1 >= 0){ if(W.tapped){ W.hit = W.done = true; W.scale = 1; } else if(W.wait) W.at = 0; } }
        else if(W.tapped){ W.hit = W.done = true; W.scale = 1; g = 0; }
        else if(W.wait){ W.scale = 0; g = 0; W.held += dt; }
        else { W.at = t1; W.scale = hang * 0.5; g = dt * W.scale; if(t1 > late){ W.over = W.done = true; W.scale = 1; } }
        W.u = 1 + W.at / R; return g; },
      tap(){ if(W.done || W.tapped) return W.tapped; const off = W.at + W.held, a = Math.abs(off), T = W.tapped = {off, grade: a <= perfect ? 'perfect' : a <= good || W.held ? 'good' : off < 0 ? 'early' : 'late'}; return T; },
      close(){ W.done = true; W.scale = 1; }};
    return W;
  }
  function land(aim, tap, o){ o = o || {}; const rnd = o.rnd || Math.random, g = tap ? tap.grade : 'late', good = o.good == null ? 0.6 : o.good, wild = o.wild == null ? 1.6 : o.wild; let along = 0, side = 0, power = 1;
    if(g === 'good'){ const a = rnd() * Math.PI * 2, d = good * (0.35 + 0.65 * rnd()); along = Math.cos(a) * d; side = Math.sin(a) * d; power = 0.9; }
    else if(g !== 'perfect'){ const k = 0.55 + 0.45 * rnd(); along = (g === 'early' ? 1 : -1) * wild * k; side = (rnd() * 2 - 1) * wild * 0.4; power = 0.78; }
    return {along, side, power}; }
  const ringK = u => u <= 1 ? 1 + 2 * (1 - Math.max(0, u)) : Math.max(0.55, 1 - (u - 1) * 0.6);
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } };
  function draw(g, x, y, r, W, o){ o = o || {}; const sq = o.sq || 1, w = o.w || Math.max(2, r * 0.16), ring = (q, c, lw) => { g.beginPath(); g.ellipse(x, y, q, q * sq, 0, 0, Math.PI * 2); g.strokeStyle = 'rgba(30,12,30,.45)'; g.lineWidth = lw * 1.8; g.stroke(); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
    ring(r, o.still || '#FFFFFF', w); if(!W.done) ring(r * ringK(W.u), o.col || '#FF5A1F', w * 1.15); }
  function three(T, o){ o = o || {}; const R = o.r || 0.3, obj = new T.Group(), mk = (c, w, op) => { const m = new T.Mesh(new T.RingGeometry(1 - w, 1 + w, 56), new T.MeshBasicMaterial({color: c, transparent: true, opacity: op, depthTest: false, depthWrite: false, side: T.DoubleSide, toneMapped: false})); m.renderOrder = 60; m.frustumCulled = false; m.userData.noSolid = true; m.material.userData.look = false; return m; };
    const dark = mk('#2A0F22', 0.17, 0.5), still = mk(o.still || '#FFFFFF', 0.1, 1), dark2 = mk('#2A0F22', 0.13, 0.5), fire = mk(o.col || '#FF5A1F', 0.085, 1); dark.renderOrder = 58; dark2.renderOrder = 59; obj.add(dark, still, dark2, fire); obj.visible = false; obj.userData.noSolid = true;
    const col0 = new T.Color(o.col || '#FF5A1F'), hot = new T.Color(o.hot || '#FFE27A'), Z = new T.Vector3(0, 0, 1);
    return {obj, show(W, pos, size){ obj.visible = true; if(pos) obj.position.copy(pos); const s = (size || 1) * R, k = ringK(W.u); still.scale.setScalar(s); dark.scale.setScalar(s); fire.scale.setScalar(s * k); dark2.scale.setScalar(s * k);
        const near = Math.max(0, 1 - Math.abs(W.at) / 0.14); fire.material.color.copy(col0).lerp(hot, near); if(near > 0 && !calm()) still.scale.multiplyScalar(1 + near * 0.12); const a = cl(W.u * 8, 0, 1); fire.material.opacity = a; still.material.opacity = 0.95 * a; dark.material.opacity = dark2.material.opacity = 0.5 * a; },
      face(cam){ obj.quaternion.copy(cam.quaternion); }, plane(n){ obj.quaternion.setFromUnitVectors(Z, n); }, hide(){ obj.visible = false; }, dispose(){ obj.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); }}; }
  return {VERSION: 'pd3-0', open, land, ringK, draw, three};
})();
