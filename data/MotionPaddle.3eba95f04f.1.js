
window.MotionPaddle = {VERSION: 'mo-65', make(T, CH){
  const V = (x, y, z) => new T.Vector3(x, y, z), cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
  const LEN = 1.42, R = 0.0175, SWAP = 1, LAP = 0.7, TOP = 0.059;   // TOP = how far below the paddle's end the upper fist holds
  /* ---------- the stroke, in seat space (seat = 0, its height included), blade on the side sd ----------
     c 0–1 over one stroke: pull 0–0.46 · lift 0.46–0.56 · forward 0.56–0.9 · drop 0.9–1. The shaft leans out over the edge all the time, so it never touches the hull. */
  const f0 = c => c < 0.46 ? lerp(0.78, -0.62, sm(c / 0.46) * 0.6 + c / 0.46 * 0.4) : c < 0.56 ? lerp(-0.62, -0.68, sm((c - 0.46) / 0.1)) : c < 0.9 ? lerp(-0.68, 0.82, sm((c - 0.56) / 0.34)) : lerp(0.82, 0.78, (c - 0.9) / 0.1);
  const v0 = c => c < 0.42 ? 1 : c < 0.56 ? 1 - 0.467 * sm((c - 0.42) / 0.14) : c < 0.88 ? 0.533 : lerp(0.533, 1, sm((c - 0.88) / 0.12));
  function strokeAt(c, k, sd){ const f = f0(c) * (0.55 + 0.45 * k), v = v0(c), air = 1 - (v - 0.533) / 0.467, fp = Math.max(0, f);
    return {H: V(sd * (lerp(0.057, -0.092, air) - 0.063 * fp), 0.423 + 0.015 * air + 0.011 * fp, 0.277 - f * 0.03), dir: V(sd * (1.155 - 0.033 * air + 0.339 * fp), -v, f).normalize(), N: V(0, air * 0.9, 1 - air * 0.75).normalize(), a: TOP, b: TOP + 0.219, f, v}; }
  const restAt = sd => ({H: V(-sd * 0.36, 0.215, 0.2), dir: V(sd, 0.03, 0.02).normalize(), N: V(0, 1, 0), a: 0.26, b: 0.56, f: 0.1, v: 0});
  const mix = (p, q, k) => ({H: p.H.clone().lerp(q.H, k), dir: p.dir.clone().lerp(q.dir, k).normalize(), N: p.N.clone().lerp(q.N, k).normalize(), a: lerp(p.a, q.a, k), b: lerp(p.b, q.b, k), f: lerp(p.f, q.f, k), v: lerp(p.v, q.v, k)});
  /* over the bow: the blade draws half a circle in front, high enough for the boat's nose */
  const arcAt = (e, sd) => { const a = e * Math.PI, up = Math.sin(a); return {H: V(-sd * 0.053 * Math.cos(a), 0.321 + 0.024 * up, 0.212 + 0.024 * up), dir: V(sd * Math.cos(a), 0.13 + up * 0.144, up * 0.95).normalize(), N: V(0, 1, 0), a: TOP, b: TOP + 0.204 - up * 0.16, f: up * 0.48, v: 0}; };
  const paddlePose = (P, seat, q, p) => { const y = P.dir.clone().negate(), z = P.N.clone().addScaledVector(y, -P.N.dot(y)).normalize(), x = V().crossVectors(y, z); q.setFromRotationMatrix(M.makeBasis(x, y, z)); p.copy(P.H).add(seat).addScaledVector(P.dir, -TOP); };
  /* when the blade's end passes the water (seat 0.225 m above it, k = 1) → the clock is shifted so that ph 0 = in */
  const M = new T.Matrix4(), dipAt = c => { const P = strokeAt(c, 1, 1); return -(P.H.y + 0.225 + P.dir.y * (LEN - TOP)); }, cross = (a, b) => { for(let i = 0; i < 40; i++){ const m = (a + b) / 2; if((dipAt(m) > 0) === (dipAt(b) > 0)) b = m; else a = m; } return b; };
  const C0 = cross(0.86, 1), OUT = (cross(0.3, 0.6) - C0 + 1) % 1 * TAU;

  /* ---------- arms: the handle centre of the closed fist (grip socket) goes to P, the fist turns with the shaft ---------- */
  const A1 = V(), A2 = V(), A3 = V(), A4 = V(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), Q3 = new T.Quaternion(), wp = (o, v) => o.getWorldPosition(v || V());
  const turnW = (j, q) => { j.parent.getWorldQuaternion(Q2); j.getWorldQuaternion(Q3); Q3.premultiply(q); j.quaternion.copy(Q2.invert().multiply(Q3)); j.updateMatrixWorld(true); };
  const hold = (A, s) => (A._grip && A._grip[s] && A._grip[s].so) || A.J['hand' + s];
  function reach(A, s, P, up, pole){ const J = A.J, sh = J['arm' + s], el = J['elbow' + s], wr = J['wrist' + s], so = hold(A, s); wr.rotation.set(0, 0, 0); el.rotation.set(-0.8, 0, 0);
    for(let n = 0; n < 5; n++){ sh.updateMatrixWorld(true); const S = wp(sh), D = S.distanceTo(P); let lo = -2.5, hi = -0.03;
      for(let i = 0; i < 14; i++){ const m = (lo + hi) / 2; el.rotation.x = m; el.updateMatrixWorld(true); if(S.distanceTo(wp(so, A1)) > D) hi = m; else lo = m; }
      Q1.setFromUnitVectors(wp(so, A1).sub(S).normalize(), A2.copy(P).sub(S).normalize()); turnW(sh, Q1);
      { const ax = A2.copy(P).sub(S).normalize(); wp(el, A3).sub(S); A3.addScaledVector(ax, -A3.dot(ax)); A4.copy(pole).addScaledVector(ax, -pole.dot(ax)); if(A3.lengthSq() > 1e-8 && A4.lengthSq() > 1e-8){ A3.normalize(); A4.normalize(); let g = Math.acos(cl(A3.dot(A4), -1, 1)); if(A1.crossVectors(A3, A4).dot(ax) < 0) g = -g; Q1.setFromAxisAngle(ax, g); turnW(sh, Q1); } }
      if(n < 4){ wr.quaternion.identity(); wr.updateMatrixWorld(true); const y = A3.set(0, 1, 0).transformDirection(so.matrixWorld), g = Math.min(1.15, y.angleTo(up)); A1.crossVectors(y, up); if(A1.lengthSq() > 1e-8){ Q1.setFromAxisAngle(A1.normalize(), g); turnW(wr, Q1); } } }
    return wp(so, A1).distanceTo(P); }

  const ST = new WeakMap();
  function release(A){ const S = ST.get(A); if(!S) return; ST.delete(A); if(S.fist && CH) ['L', 'R'].forEach(s => CH.grip(A, s, null)); }
  function frame(A, paddle, o){ let S = ST.get(A); const dt = o.dt || 0, want = o.side < 0 ? -1 : 1;
    if(!S){ S = {side: want, next: want, u: 1, k: cl(o.k || 0, 0, 1), w: o.k > 0.05 || o.k == null ? 1 : 0, turn: 0, fist: !!(CH && CH.grip)}; ST.set(A, S); if(S.fist) ['L', 'R'].forEach(s => CH.grip(A, s, {r: R})); }
    S.k += (cl(o.k == null ? 1 : o.k, 0, 1) - S.k) * (1 - Math.exp(-dt * 3.5)); S.w = cl(S.w + (o.k > 0.05 || o.k == null ? dt : -dt) / LAP, 0, 1); S.turn += (cl(o.turn || 0, -1, 1) - S.turn) * (1 - Math.exp(-dt * 4));
    if(S.u >= 1 && want !== S.side){ S.u = 0; S.next = want; } if(S.u < 1) S.u = Math.min(1, S.u + dt / SWAP); if(S.u >= 1) S.side = S.next;
    const boat = o.boat, u = ((o.ph / TAU) % 1 + 1) % 1, c = (u + C0) % 1, w = sm(S.w), hop = w * (1 - w) * 4, base = sd => { const P = mix(restAt(sd), strokeAt(c, S.k, sd), w); P.H.y += hop * 0.05; P.dir.y += hop * 0.45; P.dir.normalize(); return P; }, e = S.u;   // hop: from the water to the lap and back the blade is lifted over the edge
    /* the paddle */
    let P, sd = S.side, swapA = 0; if(e < 1){ const arc = arcAt(sm((e - 0.164) / 0.672), S.side); P = e < 0.5 ? mix(base(S.side), arc, sm(e / 0.3)) : mix(arc, base(S.next), sm((e - 0.7) / 0.3)); if(e >= 0.5) sd = S.next; } else P = base(sd);
    const seatO = boat.getObjectByName(o.seat || 'seat'), seat = seatO ? seatO.position.clone() : V(0, 0.225, -0.95); paddlePose(P, seat, paddle.quaternion, paddle.position); boat.updateMatrixWorld(true);
    /* legs: feet on the floor boards, knees apart · hips on the seat */
    const J = A.J, set = (n, x, y, z) => J[n].rotation.set(x, y || 0, z || 0), f = P.f, lift = w;
    set('legL', -1.38, 0, 0.2); set('legR', -1.38, 0, -0.2); set('kneeL', 0.98); set('kneeR', 0.98); set('ankleL', 0.3); set('ankleR', 0.3); set('footL', 0); set('footR', 0);
    { const root = A.root; root.updateMatrixWorld(true); const d = boat.localToWorld(seat.clone().add(V(0, 0.082, 0))).sub(wp(J.hip)); if(root.parent){ Q1.copy(root.parent.getWorldQuaternion(Q2)).invert(); d.applyQuaternion(Q1).divide(root.parent.getWorldScale(A4)); } root.position.add(d); }
    /* the body works: turn to the blade, reach into the catch, sit up on the way out, a small push with every pull */
    const push = c < 0.46 ? Math.sin(c / 0.46 * Math.PI) * S.k * (e < 1 ? 0 : 1) : 0, bw = e < 1 ? Math.cos(sm((e - 0.12) / 0.76) * Math.PI) * S.side : sd, yaw = -bw * (f * 0.369 + 0.093) * lift, res = {u, swap: e < 1 ? e : 0, free: ''};
    /* hands: the arm on the blade's side holds low, the other one near the top. While the blade swings over the bow they change places: the top hand lets go, passes, and holds again below */
    const old = S.side > 0 ? 'L' : 'R', oth = old === 'L' ? 'R' : 'L', at = {}, off = {L: 0, R: 0};   // old = the low hand before the change
    if(e < 1){ const g = sm((e - 0.289) / 0.412), h = sm((e - 0.305) / 0.405); at[old] = lerp(P.b, P.a, g); at[oth] = lerp(P.a, P.b, h); const go1 = Math.sin(cl((e - 0.37) / 0.377, 0, 1) * Math.PI); off[oth] = go1 * 0.055; if(go1 > 0.02) res.free = oth; } else { at[old] = P.b; at[oth] = P.a; }
    const up = V(0, 1, 0).transformDirection(paddle.matrixWorld), out = V(1, 0, 0).transformDirection(boat.matrixWorld), sky = V(0, 1, 0).transformDirection(boat.matrixWorld);
    set('body', -0.009 + f * 0.06 * lift + push * 0.05, yaw * 0.55, -bw * 0.22 * lift); set('chest', -0.009 + f * 0.06 * lift, yaw * 0.6, -bw * 0.04 * lift); set('head', -0.018 - f * 0.06 * lift, -yaw - S.turn * 0.4, bw * 0.127 * lift); J.body.updateMatrixWorld(true);
    for(const s of ['L', 'R']){ const sx = s === 'L' ? 1 : -1, G = paddle.localToWorld(V(0, -at[s], 0)).addScaledVector(out, sx * off[s]).addScaledVector(sky, off[s] * 0.6); res[s] = reach(A, s, G, up, out.clone().multiplyScalar(sx * 0.8).addScaledVector(sky, -1)); }
    res.tip = V(0, -LEN, 0).applyQuaternion(paddle.quaternion).add(paddle.position); res.dip = Math.max(0, -res.tip.y); res.wet = res.dip > 0; return res; }
  return {frame, release, IN: 0, OUT, SWAP, LEN};
}};
