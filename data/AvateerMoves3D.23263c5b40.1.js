
/* 🎞 AvMove3D — Avateer Animation chat (av-anim1): body moves for the 3D Avateer world, called by the 🧳 game AFTER CH.poseAvatar / CH.petPose each frame.
   Story: Grandma Noi taught you to row her old เรือพาย facing the bow, the Thai way: push the handles, lean in, the blades dig and the boat slides on.
   AvMove3D.make(T) → M
   M.grip(A, side 'L'|'R', worldPoint, {pole, roll}) = two-bone reach: shoulder + elbow bend so the fist closes on the point (elbow toward the pole)
   M.row(A, boat, {ph, k, turn, dt}) = one rowing frame: oars (oarL / oarR extras) + body lean + both fists on the handles. ph = the stroke clock (radians, keeps growing) · k 0–1 = how hard · turn −1…1 = one oar works more
       stroke beats: ① catch (blades drop in, chest forward a bit) · ② DRIVE (push the handles, lean in, blades sweep to the stern) · ③ release (wrists roll, blades flick out) · ④ recover (hands back to the chest, blades skim) · rest (k≈0) = oars flat, hands still on them
   🎣 av-anim2: M.castNet(A, net, ph, o) แห throw · M.poleBend(pole, k, o) bamboo pole top third bends · M.trapSet / M.trapLift(A, trap, u, o) ไซ · av-anim3: M.liftNet(A, yo, ph, o) ยอ · M.plunge(A, sum, ph, o) สุ่ม (full notes at each function)
   🌸 av-anim5 (Island 2 terraces): M.stoneLift / M.stoneFit (heavy 2-hand stone into the wall notch) · M.paddyWade (knee-deep) · M.tamo (scoop net) · M.washi (paper screen rock) · Pudding M.pudStone / M.pudSplash / M.pudLantern / M.pudRaft (+ M.trunkCurl / M.trunkTip) — notes at each function
   M.pudSwim(P, t, dt, {v}) = 🐘 Pudding's swim on the trunklet DRIVER (instead of petPose 'walk' in the water): trunk up like a snorkel, dog-paddle legs, ears flat, tail rudder */
window.AvMove3D = {make(T){
  const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), V4 = new T.Vector3(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), Q3 = new T.Quaternion(), E1 = new T.Euler();
  const wp = (o, v) => o.getWorldPosition(v);
  /* turn joint j by a WORLD rotation q */
  const turnW = (j, q) => { j.parent.getWorldQuaternion(Q2); j.getWorldQuaternion(Q3); Q3.premultiply(q); j.quaternion.copy(Q2.invert().multiply(Q3)); j.updateMatrixWorld(true); };
  function grip(A, s, P, o){ o = o || {}; const J = A.J, sh = J['arm' + s], el = J['elbow' + s], wr = J['wrist' + s], hd = J['hand' + s];
    if(o.wrist) wr.rotation.set(o.wrist[0], o.wrist[1], o.wrist[2]);
    sh.updateMatrixWorld(true); const S = wp(sh, new T.Vector3()), E = wp(el, new T.Vector3()), H = wp(hd, new T.Vector3());
    const a = S.distanceTo(E), b = E.distanceTo(H), d = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, S.distanceTo(P)));
    /* ① elbow: bisection on the hinge (x) so |S-H| = d */
    let lo = -2.5, hi = 0; for(let i = 0; i < 16; i++){ const m = (lo + hi) / 2; el.rotation.x = m; el.updateMatrixWorld(true); const dd = S.distanceTo(wp(hd, V1)); if(dd > d) hi = m; else lo = m; }
    el.rotation.x = (lo + hi) / 2; el.updateMatrixWorld(true);
    /* ② shoulder: aim S→H at S→P */
    wp(hd, V1).sub(S).normalize(); V2.copy(P).sub(S).normalize(); Q1.setFromUnitVectors(V1, V2); turnW(sh, Q1);
    /* ③ twist round S→P so the elbow points to the pole */
    if(o.pole){ const ax = V2; wp(el, V3).sub(S); V3.addScaledVector(ax, -V3.dot(ax)); V4.copy(o.pole).sub(S); V4.addScaledVector(ax, -V4.dot(ax));
      if(V3.lengthSq() > 1e-8 && V4.lengthSq() > 1e-8){ V3.normalize(); V4.normalize(); let ang = Math.acos(Math.max(-1, Math.min(1, V3.dot(V4)))); if(V3.clone().cross(V4).dot(ax) < 0) ang = -ang; Q1.setFromAxisAngle(ax, ang); turnW(sh, Q1); } }
    return wp(hd, V1).distanceTo(P); }
  /* 🚣 the stroke curve: u 0–1 over one stroke · drive 0–0.45 (blade in) · release 0.45–0.55 · recover 0.55–1 */
  const sm = x => x * x * (3 - 2 * x);
  function stroke(u){ let sw, dip;   /* sw −1 = handles at the chest (catch) · +1 = arms out (finish) · dip 1 = blade in the water */
    if(u < 0.45){ sw = -1 + 2 * sm(u / 0.45); dip = 1; } else if(u < 0.55){ sw = 1; dip = 1 - sm((u - 0.45) / 0.1); } else { sw = 1 - 2 * sm((u - 0.55) / 0.45); dip = u > 0.92 ? sm((u - 0.92) / 0.08) : 0; }
    return {sw, dip, drive: u < 0.45 ? Math.sin(u / 0.45 * Math.PI) : 0}; }
  /* the oar is rebuilt each frame from 3 turns about its oarlock (the pool's oarL had its tilt mirrored: blade up, handle down → never read q0):
     yaw = round the pin (b: + = handle back to the chest) · tilt = handle up / blade down · roll = feather (blade flat on the way back) */
  const QY = new T.Quaternion(), QZ = new T.Quaternion(), QX = new T.Quaternion(), AX = new T.Vector3(0, 1, 0), AZ = new T.Vector3(0, 0, 1), AXX = new T.Vector3(1, 0, 0);
  function setOar(oar, sd, b, tilt, roll){ QY.setFromAxisAngle(AX, sd * (Math.PI / 2 + b)); QZ.setFromAxisAngle(AZ, tilt); QX.setFromAxisAngle(AXX, sd * roll); oar.quaternion.copy(QY).multiply(QZ).multiply(QX); }
  function row(A, boat, o){ const k = Math.max(0, Math.min(1, o.k == null ? 1 : o.k)), tn = Math.max(-1, Math.min(1, o.turn || 0));
    if(!boat.userData.oars){ boat.userData.oars = {}; boat.traverse(x => { if(x.name === 'oarL' || x.name === 'oarR') boat.userData.oars[x.name] = x; }); }
    const OA = boat.userData.oars, u = ((o.ph / (Math.PI * 2)) % 1 + 1) % 1, st = stroke(u), res = {u, sw: st.sw, dip: st.dip};
    for(const [n, sd] of [['oarL', -1], ['oarR', 1]]){ const oar = OA[n]; if(!oar) continue;
      const kk = k * Math.max(0, Math.min(1.5, 1 + (sd < 0 ? -tn : tn) * 0.9));   /* turning: the outside oar works harder, the inside one rests */
      const sw = st.sw * Math.min(1, kk), dip = kk > 0.05 ? st.dip : 1;
      setOar(oar, sd, 0.12 - sw * 0.22, 0.4 + dip * 0.17, (1 - dip) * 1.25 * Math.min(1, kk)); }
    boat.updateMatrixWorld(true);
    /* body: lean INTO the push, sit back up on the way back · if a fist can't reach (short chibi arms, low handles on recovery) lean a little more and try again */
    const J = A.J, lean = (st.sw + 1) / 2 * k;
    J.legL.rotation.set(-1.2, 0, 0.42); J.legR.rotation.set(-1.2, 0, -0.42); J.kneeL.rotation.x = J.kneeR.rotation.x = 0.95; J.ankleL.rotation.x = J.ankleR.rotation.x = -0.5;   /* knees apart so the handles pass between them, feet down on the floorboards */
    const P2 = {}; for(const [n, s] of [['oarL', 'L'], ['oarR', 'R']]) if(OA[n]) P2[s] = OA[n].localToWorld(new T.Vector3(0.38, 0, 0));
    for(let tr = 0, more = 0; tr < 6; tr++, more += 0.07){
      J.body.rotation.x = 0.2 + lean * 0.22 + more; J.chest.rotation.x = 0.1 + lean * 0.08 + st.drive * 0.05 * k + more * 0.5; J.head.rotation.x = -0.22 - lean * 0.22 - more * 1.2; J.head.rotation.y = -tn * 0.25;
      J.body.updateMatrixWorld(true); let worst = 0;
      for(const s of ['L', 'R']){ const P = P2[s]; if(!P) continue; const sh = wp(J['arm' + s], new T.Vector3()), side = sh.clone().sub(wp(J.chest, V4)); side.y = 0; side.normalize();
        res[s] = +grip(A, s, P, {pole: sh.clone().addScaledVector(side, 0.35).add(new T.Vector3(0, -0.3, 0)), wrist: [0.3, 0, 0]}).toFixed(3); worst = Math.max(worst, res[s]); }
      res.lean = +(0.2 + lean * 0.22 + more).toFixed(2); if(worst < 0.015) break; }
    return res; }
  /* 🐘 Pudding swims: trunk raised like a snorkel, a slow dog paddle, ears flat back, body nose-up, tail as a rudder */
  function pudSwim(P, t, dt, o){ o = o || {}; const v = Math.min(1, o.v || 0), sn = Math.sin, J = P.J, ph = t * (4 + v * 3);
    const tgt = {body: [-0.32, sn(t * 1.3) * 0.05, sn(ph) * 0.05], head: [-0.25 + sn(ph * 2) * 0.03, 0, 0], earL: [0, -0.05 - 0.1 * (0.5 + sn(t * 2) * 0.5), 0], earR: [0, 0.05 + 0.1 * (0.5 + sn(t * 2 + 1) * 0.5), 0], tail: [0.6, 0, sn(t * 3) * 0.5]};
    for(let i = 1; i <= 4; i++) tgt['trunk' + i] = [-(o.gain ? 1 / o.gain : 1) * [0, 0.3, 0.35, 0.35, 0.3][i] + sn(t * 2.2 - i * 0.5) * 0.08, 0, 0];   /* up and curling back: the snorkel */
    for(const [n, sg, f] of [['FL', 1, 1], ['FR', -1, 1], ['BL', -1, -1], ['BR', 1, -1]]){ const s = sn(ph + (f < 0 ? 0.8 : 0)) * sg;
      tgt['leg' + n] = [f > 0 ? -0.5 - s * 0.55 : 0.45 + s * 0.35, 0, 0]; tgt['knee' + n] = [f > 0 ? -Math.max(0, -s) * 0.8 : Math.max(0, s) * 0.6, 0, 0]; }
    const k = 1 - Math.exp(-dt * 10); P.names.forEach(n => { const r = J[n].rotation, g = tgt[n] || [0, 0, 0]; r.x += (g[0] - r.x) * k; r.y += (g[1] - r.y) * k; r.z += (g[2] - r.z) * k; }); }
  /* 🐘 after PUD.sync(): lift the .glb trunk in WORLD space (the Tripo bones' own axes differ from the trunklet's) · B = {trunk1…trunk4: bone} · holder = Pudding's group (faces +z) */
  const SIDE = new T.Vector3(), QS = new T.Quaternion();
  function pudSnorkel(B, holder, t, o){ o = o || {}; const k = o.k == null ? 1 : o.k, sg = o.sign || 1; holder.updateMatrixWorld(true); SIDE.set(1, 0, 0).transformDirection(holder.matrixWorld);
    [0.15, 0.75, 0.85, 0.75].forEach((a, i) => { const b = B['trunk' + (i + 1)]; if(!b) return; QS.setFromAxisAngle(SIDE, -sg * k * (a + Math.sin(t * 2.2 - i * 0.6) * 0.06)); turnW(b, QS); }); }
  /* ================= 🎣 av-anim2 (Aowu 10:14 "Go, all ⭐ picks"): Island 1 Thai fishing moves — Grandma Noi's tool page ================= */
  const W1 = new T.Vector3(), W2 = new T.Vector3(), W3 = new T.Vector3(), M4 = new T.Matrix4(), M5 = new T.Matrix4(), QW = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), DN = new T.Vector3(0, -1, 0);
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u, seg = (u, a, b) => cl((u - a) / (b - a), 0, 1), eo = x => 1 - (1 - x) * (1 - x);
  /* remember every vertex of a prop in the prop's OWN space (geometry cloned once, so the pool's shared geometry is never bent) */
  function verts(root){ root.updateMatrixWorld(true); M5.copy(root.matrixWorld).invert(); const L = [];
    root.traverse(m => { if(!(m.isMesh || m.isLine || m.isPoints) || !m.geometry || !m.geometry.attributes.position) return; if(!m.userData.avOwn){ m.geometry = m.geometry.clone(); m.userData.avOwn = 1; }
      const toR = new T.Matrix4().multiplyMatrices(M5, m.matrixWorld), fromR = toR.clone().invert(), pa = m.geometry.attributes.position, base = new Float32Array(pa.count * 3);
      for(let i = 0; i < pa.count; i++){ W1.fromBufferAttribute(pa, i).applyMatrix4(toR); base[i * 3] = W1.x; base[i * 3 + 1] = W1.y; base[i * 3 + 2] = W1.z; }
      L.push({m, base, fromR}); }); return L; }
  function write(L, fn){ for(const e of L){ const pa = e.m.geometry.attributes.position, B = e.base; for(let i = 0; i < pa.count; i++){ fn(B[i * 3], B[i * 3 + 1], B[i * 3 + 2], W1); W1.applyMatrix4(e.fromR); pa.setXYZ(i, W1.x, W1.y, W1.z); }
    pa.needsUpdate = true; e.m.geometry.computeBoundingSphere(); } }
  /* put o at a WORLD position + WORLD quaternion whatever its parent is */
  function placeW(o, P, Q){ M4.compose(P, Q, o.scale); if(o.parent){ o.parent.updateMatrixWorld(true); M4.premultiply(M5.copy(o.parent.matrixWorld).invert()); } M4.decompose(o.position, o.quaternion, W3); o.updateMatrixWorld(true); }
  /* 🎋 M.poleBend(pole, k, {to, t, shake, part, max}) — the bamboo เบ็ด: only the TOP THIRD bends (bamboo is stiff at the butt, springy at the tip)
     k 0 = straight · ~0.3 = a nibble · 1 = a big fish pulling · to = world point it bends toward (the float / the fish) · shake 0–1 = a live fish tugs (needs t)
     the pole stands up its own +y (tip = info.tip like fm-rod1 / fm-pole1) · returns the bent TIP in world space (hang the line there) */
  function poleBend(pole, k, o){ o = o || {}; let D = pole.userData.avBend; const inf = pole.userData.info || {};
    if(!D){ const L0 = verts(pole); let top = 0; L0.forEach(e => { for(let i = 1; i < e.base.length; i += 3) top = Math.max(top, e.base[i]); }); D = pole.userData.avBend = {L: (inf.tip && inf.tip[1]) || top, list: L0, key: ''}; }
    const t = o.t || 0, kk = cl(k + (o.shake ? o.shake * (Math.sin(t * 23) * 0.12 + Math.sin(t * 9.7) * 0.08) : 0), 0, 1.4);
    let dx = 0, dz = 1; if(o.to){ pole.updateMatrixWorld(true); W2.copy(o.to); pole.worldToLocal(W2); const h = Math.hypot(W2.x, W2.z); if(h > 1e-4){ dx = W2.x / h; dz = W2.z / h; } }
    const y0 = D.L * (1 - (o.part || 1 / 3)), Ls = D.L - y0, c = kk * (o.max || 1.25) / Ls;
    const bend = (y, out) => { if(y <= y0){ out.set(0, y, 0); return; } const s = y - y0; if(c < 1e-5){ out.set(0, y, 0); return; } const a = c * s, off = (1 - Math.cos(a)) / c; out.set(dx * off, y0 + Math.sin(a) / c, dz * off); };
    const key = kk.toFixed(3) + dx.toFixed(2) + dz.toFixed(2);
    if(key !== D.key){ D.key = key; write(D.list, (x, y, z, out) => { bend(y, out); out.x += x; out.z += z; }); }
    bend(D.L, W2); return pole.localToWorld(W2.clone()); }
  /* rope = a sagging line between two world points (the hand line of the แห) — lives beside the net */
  function ropeLine(net, A, B, sag){ let r = net.userData.avRope; if(!r){ const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(16 * 3), 3));
      r = new T.Line(g, new T.LineBasicMaterial({color: '#E9DFC4'})); r.name = 'haeRope'; r.frustumCulled = false; net.userData.avRope = r; }
    if(r.parent !== net.parent && net.parent) net.parent.add(r); r.visible = !!A; if(!A) return; const pa = r.geometry.attributes.position; if(r.parent){ r.parent.updateMatrixWorld(true); M5.copy(r.parent.matrixWorld).invert(); } else M5.identity();
    for(let i = 0; i < 16; i++){ const u = i / 15; W1.lerpVectors(A, B, u); W1.y -= Math.sin(u * Math.PI) * sag; W1.applyMatrix4(M5); pa.setXYZ(i, W1.x, W1.y, W1.z); } pa.needsUpdate = true; }
  /* 🕸️ the แห cast net — ONE open model (fm-hae1: apex ring at its origin, skirt down −y, info.r) bent by (distance from the apex, angle round it):
     cone half-angle a (0.1 = hangs in a bundle · 1.5 = flat open circle) · pinch = the lead line drawn shut (a bag) · spin = turns round its axis in the air · flut = flutter */
  function netShape(net, a, pinch, spin, flut, t, lf){ lf = lf || 1; let D = net.userData.avNet; const inf = net.userData.info || {};
    if(!D){ const L0 = verts(net); let R = inf.r || 0; L0.forEach(e => { e.pol = new Float32Array(e.base.length); for(let i = 0; i < e.base.length; i += 3){ const x = e.base[i], y = e.base[i + 1], z = e.base[i + 2], d = Math.hypot(x, y, z); e.pol[i] = d; e.pol[i + 1] = Math.atan2(z, x); e.pol[i + 2] = d > 1e-5 ? Math.acos(cl(-y / d, -1, 1)) : 0; if(!inf.r) R = Math.max(R, d); } });
      D = net.userData.avNet = {list: L0, R}; }
    const R = D.R, a0 = cl(a, 0.05, 1.62);
    for(const e of D.list){ const pa = e.m.geometry.attributes.position, P = e.pol;
      for(let i = 0, j = 0; j < pa.count; i += 3, j++){ const d = P[i] * lf, r = P[i] / R, ph = P[i + 1] + spin, own = P[i + 2];
        /* the model's own cone angle sets the near-apex bulge; the new cone: a, a little dome near the rim when open, closed at the lead line by pinch */
        let aa = a0 * (0.75 + 0.25 * Math.min(1, own / 1.2)) + (a0 > 1 ? -0.18 * r * r : 0.12 * r) * Math.min(1, a0); const sk = r > 0.6 ? (r - 0.6) / 0.4 : 0; aa *= 1 - pinch * sk * sk * 0.85;
        const ro = d * Math.sin(aa) * (1 + flut * Math.sin(ph * 6 + t * 9 + r * 3) * 0.06 * r), yy = -d * Math.cos(aa) + flut * Math.sin(ph * 5 - t * 7) * 0.04 * r * R;
        W1.set(Math.cos(ph) * ro, yy, Math.sin(ph) * ro).applyMatrix4(e.fromR); pa.setXYZ(j, W1.x, W1.y, W1.z); }
      pa.needsUpdate = true; e.m.geometry.computeBoundingSphere(); }
    return R; }
  /* (lf < 1 = the net gathered shorter: held over the forearm) */
  /* hero-local → world (hero faces +z, right hand = −x) */
  const HL = (A, x, y, z, v) => A.root.localToWorld((v || new T.Vector3()).set(x, y, z));
  function body0(A){ if(A.avB) return A.avB; A.root.updateMatrixWorld(true); const iv = M4.copy(A.root.matrixWorld).invert(), s = wp(A.J.armL, new T.Vector3()).applyMatrix4(iv), h = wp(A.J.hip, new T.Vector3()).applyMatrix4(iv);
    return A.avB = {sy: s.y, sx: Math.abs(s.x), sz: s.z, hy: h.y}; }
  function hands(A, L, R, oL, oR){ const J = A.J, sh = side => { const S = wp(J['arm' + side], new T.Vector3()); return S.add(HL(A, side === 'L' ? 0.45 : -0.45, -0.3, -0.15, W3).sub(A.root.getWorldPosition(W2))); };
    const res = {}; if(L) res.L = +grip(A, 'L', L, {pole: sh('L'), wrist: oL || [0.2, 0, 0]}).toFixed(3); if(R) res.R = +grip(A, 'R', R, {pole: sh('R'), wrist: oR || [0.2, 0, 0]}).toFixed(3); return res; }
  const NET = {pick: 0.5, fling: 0.55, fly: 0.75, sink: 1.1, haul: 2.4};   /* seconds per beat (the game turns its clock into ph = beat + t / NET[beat]) */
  const spinA = h => h < 1 ? 3 * h + 2 * h * h : 5 + 7 * (h - 1);   /* turn speed builds up: 1 s held ≈ 0.8 turn · 1.6 s ≈ 1.5 turns · 2 s ≈ 2 turns */
  /* 🎯 M.castNet(A, net, ph, {face, at, water, hold, t, CH, dt}) — throwing the แห the Thai river way
     ph = beat clock: 0–1 pick up (net folded over the left forearm, ring + hand line in the right fist) · 1–2 ✋ HOLD = turn on the spot, the net flares out (any ph in 1–2; o.hold = seconds held)
          2–3 fling (finish the turn to face, underhand swing, let go at 2.6) · 3–4 fly (opens to a circle) · 4–5 sink (lead line drops, the net settles into a cone) · 5–6 haul (hand over hand, the bag closes, lifted out at the end)
     face = yaw to throw toward · at = world point where the net lands (its centre) · water = water y (default at.y) · hold = the last hold time (keep passing it after release)
     the game owns A.root.position; castNet sets A.root.rotation.y. Call after CH.poseAvatar(A, 'idle') — or pass o.CH and it poses itself.
     returns {beat, out (net has left the hands), land (just touched the water), yaw, apex, bag (world point inside the closed bag: put the catch there), turns} */
  function castNet(A, net, ph, o){ o = o || {}; const t = o.t || 0; if(o.CH) o.CH.poseAvatar(A, 'idle', t, o.dt || 1 / 60);
    const J = A.J, b = body0(A), beat = Math.floor(cl(ph, 0, 5.999)), u = cl(ph - beat, 0, 1), face = o.face || 0, at = o.at || HL(A, 0, 0, 2.4), wy = o.water == null ? at.y : o.water;
    const hold = o.hold || 0, a1 = spinA(hold), goal = Math.ceil((a1 + 0.7) / (Math.PI * 2)) * Math.PI * 2, res = {beat, out: beat >= 3 || (beat === 2 && u >= 0.6), turns: +(a1 / (Math.PI * 2)).toFixed(2)};
    /* ① the turn: yaw = face + how far round we've come (the last turn ends exactly facing the water) */
    let ang = 0; if(beat === 1) ang = spinA(hold) - goal; else if(beat === 2) ang = (a1 + (goal - a1) * eo(seg(u, 0, 0.6))) - goal;
    if(beat >= 1) A.root.rotation.y = face + ang; A.root.updateMatrixWorld(true); res.yaw = A.root.rotation.y;
    const sy = b.sy, sx = b.sx, sz = b.sz, spd = beat === 1 ? Math.min(1, hold / 1.2) : beat === 2 ? 1 - seg(u, 0.6, 1) : 0;
    /* feet: little stepping-round steps while turning · knees soft, a low wide stance to throw */
    const step = beat === 1 ? Math.sin(hold * 9) : 0; J.legL.rotation.set(-0.15 - Math.max(0, step) * 0.5, 0, 0.12); J.legR.rotation.set(-0.15 - Math.max(0, -step) * 0.5, 0, -0.12); J.kneeL.rotation.x = 0.3 + Math.max(0, step) * 0.6; J.kneeR.rotation.x = 0.3 + Math.max(0, -step) * 0.6;
    let lean = 0.08, twist = 0, Lh, Rh, apex = new T.Vector3(), axis = DN.clone(), a = 0.12, pinch = 0, spin = 0, flut = 0.3, rope = null, sag = 0.05;
    if(beat === 0){ /* pick up: lift the bundle from the hip to the chest */ const k = eo(u); Rh = HL(A, -0.06, mix(sy - 0.32, sy - 0.12, k), sz + mix(0.1, 0.2, k)); Lh = HL(A, 0.1, sy - 0.18, sz + 0.2); apex.copy(Rh); a = 0.2; lean = 0.05 + k * 0.05; }
    else if(beat === 1 || (beat === 2 && u < 0.6)){
      /* ✋ turning: arms out front, the net swings out behind the turn and opens like a skirt */
      const w = beat === 2 ? seg(u, 0, 0.6) : 0, back = beat === 2 ? Math.sin(Math.min(1, w / 0.5) * Math.PI / 2) * (1 - seg(w, 0.55, 1)) : 0, fwd = beat === 2 ? seg(w, 0.55, 1) : 0;
      /* the fling = one underhand swing: down + back past the right hip (wind-up) → forward + up (let go) */
      Rh = HL(A, mix(-0.08, -0.2, back) + fwd * 0.05, sy - 0.12 - back * 0.16 + fwd * 0.16, sz + mix(0.24, -0.1, back) + fwd * 0.14);
      Lh = HL(A, mix(0.12, -0.02, back) + fwd * 0.02, sy - 0.14 - back * 0.1 + fwd * 0.14, sz + mix(0.22, 0.02, back) + fwd * 0.14);
      apex.lerpVectors(Rh, Lh, 0.35); twist = -back * 0.55 + fwd * 0.3; lean = 0.12 + back * 0.12 - fwd * 0.05;
      a = 0.12 + spd * 0.95 + fwd * 0.3; flut = 0.4 + spd * 0.6;
      /* centrifugal: the bundle's axis tips out away from the turn and trails behind it */
      HL(A, 0.25, 0, -0.7 - spd * 0.3, W2).sub(A.root.getWorldPosition(W3)).normalize(); axis.copy(DN).lerp(W2, spd * 0.6 + back * 0.4).normalize();
      if(fwd > 0){ HL(A, 0, 0.35, 1, W2).sub(A.root.getWorldPosition(W3)).normalize(); axis.lerp(W2.negate(), fwd * 0.3).normalize(); }
      spin = beat === 1 ? hold * 2 : a1 * 0.4 + w; }
    else if(beat === 2){ /* follow-through: arms up and out toward the throw, the hand line runs out of the left fist */ const k = eo(seg(u, 0.6, 1));
      Rh = HL(A, -0.04, sy - 0.0 + k * 0.04, sz + 0.28); Lh = HL(A, 0.06, sy - 0.06, sz + 0.24); lean = 0.08 + k * 0.06; twist = 0.3 * (1 - k); }
    else if(beat === 3 || beat === 4){ /* watch it fly, then hold the line while it sinks */ const k = beat === 3 ? 1 : 1 - eo(u) * 0.4;
      Rh = HL(A, -0.05, sy - 0.08 - (beat === 4 ? u * 0.05 : 0), sz + 0.24 * k + 0.04); Lh = HL(A, 0.06, sy - 0.12, sz + 0.22); lean = 0.1 - (beat === 4 ? 0.06 * u : 0); }
    else { /* haul: hand over hand — each fist reaches out, closes on the line, pulls back to the hip; the other reaches past it */
      const n = 4, c = u < 0.84 ? (u / 0.84) * n : n, f = c % 1, LR = Math.floor(c) % 2;
      const reach = x => HL(A, x, sy - 0.08, sz + 0.27), pull = x => HL(A, x * 2.2, sy - 0.28, sz + 0.02);
      const pr = f < 0.55 ? eo(f / 0.55) : 1 - eo((f - 0.55) / 0.45);   /* the pulling fist: reach → pull back · the other: pulled back → reaches in */
      const P1 = reach(0), P2 = pull(0.06); const pm = new T.Vector3().lerpVectors(P1, P2, pr), qm = new T.Vector3().lerpVectors(P2, P1, pr);
      if(u >= 0.84){ const k = eo(seg(u, 0.84, 1)); Rh = HL(A, -0.06, sy - 0.1 + k * 0.12, sz + 0.24); Lh = HL(A, 0.08, sy - 0.2, sz + 0.12); lean = 0.04 - k * 0.1; }
      else { Rh = LR ? pm.clone().setX(pm.x) : qm.clone(); Lh = LR ? qm.clone() : pm.clone(); Rh.add(HL(A, -0.07, 0, 0, W2).sub(A.root.getWorldPosition(W3))); Lh.add(HL(A, 0.07, 0, 0, W2).sub(A.root.getWorldPosition(W3))); lean = 0.1 + Math.sin(c * Math.PI * 2) * 0.05; } }
    J.body.rotation.x = lean; J.body.rotation.y = twist * 0.5; J.chest.rotation.x = lean * 0.5; J.chest.rotation.y = twist * 0.5; J.head.rotation.x = -lean * 0.8; J.head.rotation.y = -twist * 0.6; A.root.updateMatrixWorld(true);
    Object.assign(res, hands(A, Lh, Rh));
    /* the net: in the hands (beat 0–2a) · flying · on / under the water · hauled in */
    const hand = wp(J.handR, new T.Vector3()), lh = wp(J.handL, new T.Vector3()), R = netShape.R || (net.userData.avNet ? net.userData.avNet.R : 1.2);
    let lf = 1; if(!res.out){ if(beat <= 1 || beat === 2) apex.copy(hand).lerp(lh, 0.35); rope = [lh, apex]; sag = 0.02;
      /* held: the net is gathered over the forearm, so it never hangs into the ground (a real แห is longer than a chibi is tall) */ const Rn0 = net.userData.avNet ? net.userData.avNet.R : (net.userData.info || {}).r || 1.2, gy = o.ground == null ? A.root.position.y : o.ground, dn = Math.max(0.05, Math.cos(Math.max(0, Math.acos(cl(-axis.y, -1, 1)) - a * 1.1)));   /* the lowest edge of the cone (its axis tips out while turning) */ lf = Math.min(1, Math.max(0.25, (apex.y - gy - 0.05) / Math.max(0.05, Rn0 * dn))); }
    else if(beat === 2 || beat === 3){ /* the throw: a low arc from the hands to the landing point, opening to a full circle, turning on its axis */
      const s = beat === 2 ? seg(u, 0.6, 1) * 0.18 : 0.18 + u * 0.82, from = HL(A, -0.05, sy, sz + 0.4), top = at.clone().setY(wy + 0.06);
      apex.lerpVectors(from, top, eo(s)); apex.y += Math.sin(s * Math.PI) * (0.55 + from.distanceTo(top) * 0.18) - (1 - s) * 0; a = mix(0.55, 1.5, sm(seg(s, 0.12, 0.7))); flut = 0.8 * (1 - s) + 0.2; spin = a1 * 0.4 + 0.6 + s * 2.2;
      axis.copy(DN); res.land = beat === 3 && u > 0.97; rope = [lh, apex]; sag = 0.25 * (1 - s) + 0.08; }
    else if(beat === 4){ /* sinking: the lead weights pull the rim down first, the net closes into a cone over the fish */ const k = eo(u);
      apex.copy(at).setY(wy + 0.06 - k * 0.18); a = mix(1.5, 0.78, k); flut = 0.25 * (1 - k) + 0.05; spin = a1 * 0.4 + 2.8; rope = [lh, apex]; sag = 0.18 - k * 0.12; }
    else { /* haul: the rim drags along the bottom and closes (the bag), the net comes in with each pull, out of the water at the end */
      const n = 4, c = u < 0.84 ? (u / 0.84) * n : n, stepK = (Math.floor(c) + eo(Math.min(1, (c % 1) / 0.55))) / n, near = HL(A, 0, 0, 0.55).setY(wy - 0.12);
      apex.lerpVectors(at.clone().setY(wy - 0.12), near, cl(stepK, 0, 1)); a = mix(0.78, 0.22, cl(stepK * 1.2, 0, 1)); pinch = cl(stepK * 1.5, 0, 1); flut = 0.08; spin = a1 * 0.4 + 2.8;
      if(u >= 0.84){ const k = eo(seg(u, 0.84, 1)), Rn = net.userData.avNet ? net.userData.avNet.R : 1, ga = new T.Vector3(); apex.lerp(hand, k); a = mix(0.22, 0.16, k);
        /* out of the water: the full bag swings up onto the bank in front of the feet (the catch spills there: res.bag) */ const h = Math.max(0.05, apex.y - (o.ground == null ? A.root.position.y : o.ground)), fl = Math.sqrt(Math.max(0.01, Rn * Rn * 0.8 - h * h)); HL(A, 0.05, 0, 0.3 + fl * 0.85, ga).setY(apex.y - h); axis.lerp(ga.sub(apex).normalize(), k).normalize(); } rope = u >= 0.84 ? null : [hand, apex]; sag = 0.03; }
    QW.setFromUnitVectors(DN, axis); placeW(net, apex, QW); netShape(net, a, pinch, spin, flut, t, lf); ropeLine(net, rope && rope[0], rope && rope[1], sag);
    const Rn = net.userData.avNet.R; res.ax = axis; res.apex = apex; res.bag = apex.clone().addScaledVector(axis, Rn * Math.cos(a) * 0.85); res.open = +a.toFixed(2); return res; }
  /* 🧺 the ไซ trap (fm-trap1, lying along its z, mouth = info.mouth): M.trapSet(A, trap, u, o) at dusk · M.trapLift(A, trap, u, o) the next play-day
     u 0–1 over the beat (≈ 2.4 s set · 3 s lift) · o = {at: world point on the stream bed, yaw: the trap's yaw (mouth upstream), water, t, CH, dt}
     set: carry it at the knees → crouch → lower it into the stream → push it snug → let go → stand · lift: crouch, grab → lift out (water pours) → 3 shakes (something inside!) → hold it up proud
     with o.CH it calls CH.poseAvatar(A, 'crouch' | 'idle') itself · returns {crouch 0–1, held, drip 0–1 (water pouring out: splash / drops), shake 0–1 (rattle sound)} */
  function trapBeat(A, trap, u, o, lift){ o = o || {}; const t = o.t || 0, J = A.J, b = body0(A), sy = b.sy, sz = b.sz;
    const cr = lift ? (u < 0.45 ? eo(seg(u, 0, 0.18)) * (1 - seg(u, 0.32, 0.45)) : 0) : (u < 0.8 ? eo(seg(u, 0.08, 0.3)) : 1 - eo(seg(u, 0.8, 1)));
    if(o.CH) o.CH.poseAvatar(A, cr > 0.4 ? 'crouch' : 'idle', t, o.dt || 1 / 60);
    trap.updateMatrixWorld(true); let Bx = trap.userData.avBox; if(!Bx){ const r0 = trap.quaternion.clone(), p0 = trap.position.clone(), s0 = trap.scale.clone(), par = trap.parent; trap.removeFromParent(); trap.position.set(0, 0, 0); trap.quaternion.identity(); trap.updateMatrixWorld(true);
      Bx = trap.userData.avBox = new T.Box3().setFromObject(trap); trap.position.copy(p0); trap.quaternion.copy(r0); if(par) par.add(trap); trap.updateMatrixWorld(true); }
    const len = (Bx.max.z - Bx.min.z), top = Bx.max.y, at = o.at || HL(A, 0, 0, 0.45), yaw = o.yaw == null ? A.root.rotation.y + Math.PI / 2 : o.yaw, wy = o.water == null ? at.y + top * 0.6 : o.water;
    const carry = HL(A, 0, Math.max(sy - 0.5, 0.06) - top * 0.5, sz + 0.3), hy = sy - (cr * 0.24), res = {crouch: +cr.toFixed(2), held: true, drip: 0, shake: 0};
    let P = new T.Vector3(), rx = 0, rz = 0, k;
    if(!lift){ if(u < 0.3) P.copy(carry); else if(u < 0.62){ k = eo(seg(u, 0.3, 0.62)); P.lerpVectors(carry, at, k); rx = Math.sin(k * Math.PI) * 0.15; }
      else { P.copy(at); P.addScaledVector(HL(A, 0, 0, 1, W2).sub(A.root.getWorldPosition(W3)).setY(0).normalize(), -0.04 * (1 - eo(seg(u, 0.62, 0.72)))); res.held = u < 0.74; } }
    else { if(u < 0.3) P.copy(at); else if(u < 0.45){ k = eo(seg(u, 0.3, 0.45)); P.lerpVectors(at, carry, k); res.drip = 1; }
      else { P.copy(carry); P.y += eo(seg(u, 0.82, 1)) * 0.14; if(u < 0.8){ const s = seg(u, 0.45, 0.8), w = Math.sin(s * Math.PI * 6); rz = w * 0.28; rx = w * 0.12; P.y += Math.abs(w) * 0.03; res.shake = +(Math.abs(w) * (1 - s * 0.3)).toFixed(2); res.drip = +(1 - s).toFixed(2); } }
      res.held = u >= 0.12; }
    P.y = Math.max(P.y, at.y); QW.setFromEuler(E1.set(rx, yaw, rz, 'YXZ')); placeW(trap, P, QW);
    /* hands: both on the top rim near each end (info.grip if 🧊 gives it) */
    const gi = (trap.userData.info || {}).grip, gl = gi ? gi[0] : [0, top * 0.92, len * 0.28], gr = gi ? gi[1] : [0, top * 0.92, -len * 0.28];
    let Lp = trap.localToWorld(new T.Vector3(...gl)), Rp = trap.localToWorld(new T.Vector3(...gr)); if(Lp.distanceTo(HL(A, 0.3, sy, 0, W2)) > Rp.distanceTo(W2)){ const s = Lp; Lp = Rp; Rp = s; }
    if(!res.held){ Lp = HL(A, 0.14, hy - 0.28, sz + 0.1); Rp = HL(A, -0.14, hy - 0.28, sz + 0.1); }
    /* short chibi arms: lean further over the water until both fists close on the rim (≤ 8 tries, like row) */
    for(let tr = 0, more = 0; tr < 8; tr++, more += 0.1){ const lean = 0.12 + cr * 0.35 + (res.held && P.distanceTo(carry) > 0.05 ? 0.2 : 0) + more; J.body.rotation.x = lean; J.chest.rotation.x = lean * 0.4; J.head.rotation.x = -lean * 0.6; J.body.rotation.y = J.chest.rotation.y = 0; A.root.updateMatrixWorld(true);
      Object.assign(res, hands(A, Lp, Rp)); res.lean = +lean.toFixed(2); if(!res.held || Math.max(res.L, res.R) < 0.015) break; }
    return res; }
  const trapSet = (A, trap, u, o) => trapBeat(A, trap, u, o, false), trapLift = (A, trap, u, o) => trapBeat(A, trap, u, o, true);
  /* ================= 🎣 av-anim3 (Aowu 10:57 "Go now"): ยอ lift net + สุ่ม plunge basket (for 🧳 av-farm3f) ================= */
  /* sag a square net hung under the ยอ's crossed bows: vertices drop toward the middle (the catch + water weigh it down) · net = the yo's child named 'net' (or the whole yo) */
  function netSag(net, sag){ let D = net.userData.avSag; if(!D){ const L0 = verts(net); let R = 0; L0.forEach(e => { for(let i = 0; i < e.base.length; i += 3) R = Math.max(R, Math.hypot(e.base[i], e.base[i + 2])); }); D = net.userData.avSag = {list: L0, R, k: -1}; }
    if(Math.abs(D.k - sag) < 1e-4) return; D.k = sag; write(D.list, (x, y, z, out) => { const r = Math.min(1, Math.max(Math.abs(x), Math.abs(z)) / D.R * 1.15); out.set(x, y - sag * (1 - r * r), z); }); }
  /* 🕸️ M.liftNet(A, yo, ph, {face, water, t, CH, dt}) — the ยอ: a square net on two crossed bamboo bows at the tip of a long pole (fm-yo1: pole butt at its origin toward info.tip (3d-pr19 leans it {lean}), the bows = child info.head kept level, net = child 'net' under them, info.len / drop)
     ph: 0–1 lower it (tip dips into the water in front) · 1–2 ✋ wait (any ph in 1–2: the pole rests, a little bob with o.t; watch the bubbles) · 2–3 ✋ LIFT (lean back + heave, the net rises, water pours, it sags with the catch) · 3–4 swing it in to the bank (reach the catch)
     o.face = yaw toward the water · returns {beat, inWater, drip 0–1, tip (world), netAt (world: middle of the net = put the catch here), L, R} */
  function liftNet(A, yo, ph, o){ o = o || {}; const t = o.t || 0; if(o.CH) o.CH.poseAvatar(A, 'idle', t, o.dt || 1 / 60);
    const J = A.J, b = body0(A), beat = Math.floor(cl(ph, 0, 3.999)), u = cl(ph - beat, 0, 1), inf = yo.userData.info || {}, len = inf.len || 2.2, wy = o.water == null ? A.root.position.y - 0.15 : o.water;
    if(o.face != null){ A.root.rotation.y = o.face; } A.root.updateMatrixWorld(true);
    /* pitch of the pole: + = tip up · the tip has to reach the water: sin(pitch) · len ≈ water − butt */
    const butt = HL(A, 0.03, b.sy - 0.24, b.sz + 0.06), down = Math.asin(cl((wy - 0.12 - butt.y) / len, -0.9, 0.2)), up = 0.75, side = 0;
    let pitch, yaw = 0, lean = 0.1, sag = 0, res = {beat, inWater: false, drip: 0};
    if(beat === 0){ const k = sm(u); pitch = mix(up, down, k); lean = 0.1 + k * 0.12; }
    else if(beat === 1){ pitch = down + Math.sin(t * 1.7) * 0.015; lean = 0.2; res.inWater = true; }
    else if(beat === 2){ const k = eo(seg(u, 0.1, 0.8)); pitch = mix(down, up * 0.9, k) - (u < 0.1 ? u * 0.4 : 0); lean = mix(0.22, -0.2, k); sag = 0.06 + 0.1 * k; res.drip = +(u > 0.3 ? 1 - seg(u, 0.6, 1) * 0.7 : 0).toFixed(2); res.inWater = u < 0.35; }
    else { /* swing it round to the bank beside you and set it down: the catch lies in the net on the grass */ const k = sm(u), gy = o.ground == null ? A.root.position.y : o.ground, rest = Math.asin(cl((gy + (inf.drop || 0.25) + 0.2 - butt.y) / len, -0.6, 0.6));
      pitch = mix(up * 0.9, rest, k) + Math.sin(k * Math.PI) * 0.25; yaw = k * 1.25; lean = -0.2 + k * 0.3; sag = 0.16 - k * 0.04; res.drip = +(0.3 * (1 - k)).toFixed(2); }
    /* the pole: butt in the fists, aimed along (yaw, pitch) in the hero's frame · hands: right at the butt, left a forearm up the pole */
    const dir = HL(A, Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch), W1).sub(A.root.getWorldPosition(W2)).normalize().clone();
    /* 🧊 fm-yo1 (3d-pr19): the pole leans toward +z in the model (info.tip), the bows 'head' hang level from the tip → turn the model so ITS pole axis lies along dir */
    const tipL = inf.tip ? new T.Vector3(...inf.tip) : new T.Vector3(0, len, 0), ax = tipL.clone().normalize(); QW.setFromUnitVectors(ax, dir); const bp = butt.clone().addScaledVector(dir, -0.18); placeW(yo, bp, QW);
    J.body.rotation.x = lean; J.chest.rotation.x = lean * 0.5; J.body.rotation.y = J.chest.rotation.y = yaw * 0.3; J.head.rotation.x = -lean * 0.6 - (beat === 1 ? 0.2 : 0); J.head.rotation.y = yaw * 0.4; A.root.updateMatrixWorld(true);
    const R = bp.clone().addScaledVector(dir, 0.12), L = bp.clone().addScaledVector(dir, 0.27);
    Object.assign(res, hands(A, L, R, [0.2, 0, 0], [0.2, 0, 0])); if(res.L > 0.015){ J.chest.rotation.y += 0.25; A.root.updateMatrixWorld(true); Object.assign(res, hands(A, L, R, [0.2, 0, 0], [0.2, 0, 0])); }
    /* the bows stay level (only turned with the hero), tipping a little while the water pours out */
    const hd = inf.head && yo.getObjectByName(inf.head); if(hd){ hd.getWorldPosition(W3); placeW(hd, W3.clone(), QW.setFromEuler(E1.set(res.drip * 0.18, A.root.rotation.y + yaw, 0, 'YXZ'))); }
    const nt = yo.getObjectByName('net'); if(nt) netSag(nt, sag);
    res.tip = yo.localToWorld(tipL.clone()); res.netAt = res.tip.clone(); res.netAt.y -= (inf.drop || 0.25) + sag; return res; }
  /* 🧺 M.plunge(A, sum, ph, {at, water, t, CH, dt}) — the สุ่ม plunge basket in the paddy shallows (fm-sum1: a bamboo bell, open at the bottom AND a hand hole on top · origin = bottom centre, info.h, info.top = hole radius)
     ph: 0–1 lift it high over the ripple · 1–2 PLUNGE (down hard into the mud at `at`, splash on r.land) · 2–3 press + wiggle so it seals · 3–4 ✋ reach in through the top hole and feel around (r.feel = the touch game is on; o.feel 0–1 moves the hand round inside) · 4–5 lift the catch out of the hole (r.hand = hold the fish here)
     the hero wades: stand ≈ 0.35 m behind `at` facing it · returns {beat, land, feel, hand (world), L, R} */
  function plunge(A, sum, ph, o){ o = o || {}; const t = o.t || 0, beat = Math.floor(cl(ph, 0, 4.999)); if(o.CH) o.CH.poseAvatar(A, beat === 3 ? 'crouch' : 'idle', t, o.dt || 1 / 60);   /* feeling inside: squat down by the basket (with o.CH; else pose 'crouch' yourself on beat 3) */
    const J = A.J, b = body0(A), u = cl(ph - beat, 0, 1), inf = sum.userData.info || {}, h = inf.h || 0.55, tr = inf.top || 0.07;
    A.root.updateMatrixWorld(true); const at = o.at || HL(A, 0, 0, 0.35), hi = at.clone(); hi.y += Math.max(0.12, b.sy + 0.12 - h);
    let P = at.clone(), wob = 0, lean = 0.15, one = false, res = {beat, land: false, feel: false};
    if(beat === 0){ const k = sm(u); P.lerpVectors(HL(A, 0, 0.05, b.sz + 0.32), hi, k); lean = 0.05 - k * 0.08; }
    else if(beat === 1){ const k = seg(u, 0.15, 0.45); P.lerpVectors(hi, at, k * k); if(u < 0.15) P.y += sm(u / 0.15) * 0.05; lean = mix(-0.03, 0.38, eo(k)); res.land = u >= 0.45 && u < 0.6; P.y -= u > 0.45 ? Math.sin(seg(u, 0.45, 0.7) * Math.PI) * 0.025 : 0; }
    else if(beat === 2){ wob = Math.sin(u * Math.PI * 6) * 0.08 * (1 - u); P.y -= 0.02 * Math.sin(u * Math.PI); lean = 0.38; }
    else { lean = 0.45; one = true; res.feel = beat === 3; }
    P.y = Math.max(P.y, at.y - 0.03); QW.setFromEuler(E1.set(wob * 0.5, 0, wob, 'YXZ')); placeW(sum, P, QW);
    /* hands: both on the top rim (a forearm apart), or one in the hole */
    const rim = (a, k) => sum.localToWorld(new T.Vector3(Math.cos(a) * (tr + 0.025) * k, h, Math.sin(a) * (tr + 0.025) * k));
    const yawS = A.root.rotation.y; let Lp = rim(-yawS, 1), Rp = rim(Math.PI - yawS, 1);   /* hero's left = local +x → world angle −yaw */
    if(one){ const f = o.feel == null ? (Math.sin(t * 3) * 0.5 + 0.5) : o.feel, ang = f * Math.PI * 2;
      const inY = beat === 3 ? h - 0.08 - Math.sin(t * 5) * 0.03 : mix(h - 0.08, h + 0.18, eo(u)), rr = beat === 3 ? 0.04 : 0.02;
      Rp = sum.localToWorld(new T.Vector3(Math.cos(ang) * rr, inY, Math.sin(ang) * rr)); res.hand = Rp.clone(); Lp = rim(-yawS, 1.3); }
    for(let tr2 = 0, more = 0; tr2 < 5; tr2++, more += 0.1){ const ln = lean + more; J.body.rotation.x = ln; J.chest.rotation.x = ln * 0.45; J.head.rotation.x = -ln * 0.6; J.body.rotation.y = J.chest.rotation.y = 0; A.root.updateMatrixWorld(true);
      Object.assign(res, hands(A, Lp, Rp)); res.lean = +ln.toFixed(2); if(Math.max(res.L, res.R) < 0.015) break; }
    return res; }
  /* ================= 🧭 av-anim4 (for 🧳 av-farm5p Island 1 quests, Aowu "Go, all ⭐"): 🔍 look + sketch · 🥭 mango pole · 🍌 cut a bunch · 🪢 tie a line · 🦀 crab trap set / lift ================= */
  /* every move = a beat clock ph (beat + 0–1 inside it), seconds per beat in M.BEATS[name] (the game turns its clock into ph) · o.CH poses the body itself (else pose 'idle' / 'crouch' / 'sit' first) · props are optional (missing = the body still plays) */
  const BEATS = {look: [0.7, 0.6, 1.4, 1.6, 0.8], poke: [0.8, 1.0, 0.7, 1.0, 1.0], cut: [0.7, 0.6, 0.9, 0.8, 0.9], tie: [0.6, 1.6, 1.1, 0.9, 0.9], crabSet: [0.8, 0.8, 0.9, 1.2, 0.8], crabLift: [0.8, 0.8, 0.8, 0.9, 1.1]};
  const E2 = new T.Euler(), MB = new T.Matrix4(), BX = new T.Vector3(), BY = new T.Vector3(), BZ = new T.Vector3();
  const bt = (ph, n) => { const b = Math.floor(cl(ph, 0, n - 1e-3)); return [b, cl(ph - b, 0, 1)]; };
  const pz = (A, o, name) => { if(o.CH) o.CH.poseAvatar(A, name, o.t || 0, o.dt || 1 / 60); };
  /* hero frame (world): f = forward, l = the hero's left, u = up */
  const frame = A => { A.root.updateMatrixWorld(true); const r = A.root.getWorldPosition(new T.Vector3()); return {r, f: HL(A, 0, 0, 1).sub(r).normalize(), l: HL(A, 1, 0, 0).sub(r).normalize()}; };
  /* a quaternion whose local +y lies along y and local +z leans toward zHint */
  function aimQ(y, zHint, q){ BY.copy(y).normalize(); BX.crossVectors(BY, zHint); if(BX.lengthSq() < 1e-6) BX.set(1, 0, 0).cross(BY); BX.normalize(); BZ.crossVectors(BX, BY).normalize(); return (q || QW).setFromRotationMatrix(MB.makeBasis(BX, BY, BZ)); }
  /* body lean (x fwd, y turn, z side) then reach both fists; lean more (≤ 6 tries) until both close (≤ 1.5 cm) */
  function reachB(A, Lp, Rp, b, oL, oR, more){ const J = A.J, res = {}; for(let k = 0; k < 6; k++){ const m = more ? k * more : 0;
      J.body.rotation.x = b[0] + m; J.chest.rotation.x = (b[0] + m) * 0.45 + (b[3] || 0); J.body.rotation.y = b[1] * 0.4; J.chest.rotation.y = b[1] * 0.6; J.body.rotation.z = b[2] || 0; J.head.rotation.x = b[4] == null ? -(b[0] + m) * 0.55 : b[4]; J.head.rotation.y = b[5] || 0;
      A.root.updateMatrixWorld(true); Object.assign(res, hands(A, Lp, Rp, oL, oR)); res.lean = +(b[0] + m).toFixed(2); if(!more || Math.max(res.L || 0, res.R || 0) < 0.015) break; } return res; }
  const OPEN = [0.2, 0, 0];
  /* between the eyes (world): the head joint is the neck; the face is ≈ 0.17 up, 0.2 forward in the head's frame */
  const eyeW = A => { const h = A.J.head; h.updateMatrixWorld(true); h.getWorldScale(W3); return h.localToWorld(new T.Vector3(0, 0.17 / W3.y, 0.2 / W3.z)); };
  /* 🪢 M.rope(mesh, pts, r) — a rattan / nylon line through world points: mesh = any T.Mesh (its geometry is replaced: a tube, 5 sides) or a T.Line (points only) · the game makes one mesh per line and keeps it */
  function rope(mesh, pts, r){ if(!mesh || !pts || pts.length < 2) return; let P = pts; if(mesh.parent){ mesh.parent.updateMatrixWorld(true); M5.copy(mesh.parent.matrixWorld).invert(); P = pts.map(p => p.clone().applyMatrix4(M5)); }
    mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1); mesh.updateMatrixWorld(true);
    if(mesh.isLine){ mesh.geometry.setFromPoints(P); return; }
    const c = new T.CatmullRomCurve3(P, false, 'centripetal'), n = Math.min(96, Math.max(8, Math.round(c.getLength() * 40))); if(mesh.geometry) mesh.geometry.dispose(); mesh.geometry = new T.TubeGeometry(c, n, r || 0.006, 5, false); mesh.frustumCulled = false; }
  const sagPts = (a, b, sag, n) => { const L = []; n = n || 8; for(let i = 0; i <= n; i++){ const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * sag; L.push(p); } return L; };

  /* 🔍 M.look(A, {mag, book, pencil}, ph, {at, t, CH, dt}) — look & sketch, never catch: Grandma's magnifier + the bug journal
     at = the bug (world) · ph: 0 sneak down (slow, quiet crouch) · 1 lens up to the eye · 2 PEER (r.peer: close-up / the bug's page) · 3 put the lens in the belt, journal out, SKETCH (r.sketch 0–1 = the page colours in) · 4 hold the page up, proud nod
     props (all optional): mag = origin at the handle end, lens up its +y (info.lens = lens centre, default [0, 0.13, 0]), lens faces ±z · book = open journal, origin = spine middle, pages up +y, spine along z (info.w half width, default 0.09) · pencil = origin at the tip, body up +y
     the book is hidden before beat 3 (book.visible) · returns {beat, peer, sketch, done, lensAt, pageAt, L, R} */
  function look(A, P, ph, o){ P = P || {}; o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5), down = beat === 0 ? u > 0.35 : beat < 4 || u < 0.55; pz(A, o, down ? 'crouch' : 'idle');
    const J = A.J, b = body0(A), F = frame(A), at = o.at || HL(A, 0, 0.05, 0.42), res = {beat, peer: beat === 2, sketch: beat === 3 ? +sm(seg(u, 0.25, 0.92)).toFixed(2) : beat > 3 ? 1 : 0, done: beat === 4};
    const crouchK = beat === 0 ? sm(seg(u, 0.2, 1)) : beat === 4 ? 1 - sm(seg(u, 0.4, 0.9)) : 1;
    /* the eye: head joint + a little forward · the lens sits a third of the way to the bug */
    const lensK = beat === 1 ? sm(u) : beat === 2 ? 1 : beat === 3 ? 1 - sm(seg(u, 0, 0.25)) : 0;
    const lean = [0.12 + crouchK * 0.18 + lensK * 0.2, 0, 0, 0, null, 0];
    if(beat === 2){ lean[4] = 0.25 + Math.sin(u * Math.PI * 2) * 0.06; lean[5] = Math.sin(u * Math.PI * 1.5) * 0.18; }   /* tilt the head: look from one side, then the other */
    if(beat === 0){ lean[4] = 0.2 * u; }
    J.body.rotation.x = lean[0]; J.chest.rotation.x = lean[0] * 0.45; A.root.updateMatrixWorld(true);
    const eye = eyeW(A), toBug = at.clone().sub(eye), hd = F.f.clone().multiplyScalar(-0.8).add(new T.Vector3(0, 0.6, 0)).normalize();   /* hd = from the lens back up the handle to the fist */
    const lensAt = at.clone().add(new T.Vector3(0, 0.13 + (beat === 2 ? Math.sin(t * 2.3) * 0.015 : 0), 0)).addScaledVector(F.f, -0.03).addScaledVector(F.l, beat === 2 ? Math.sin(u * Math.PI * 1.5) * 0.02 : 0);   /* the lens hovers over the bug */
    const mag = P.mag, mi = mag && mag.userData.info || {}, lensL = mi.lens ? mi.lens[1] : 0.17;
    let Lp, Rp; const knee = HL(A, 0.13, b.hy - 0.08, b.sz + 0.2);
    /* the lens hand */
    const restMag = HL(A, -0.17, b.hy + 0.02, 0.04), gripUse = lensAt.clone().addScaledVector(hd, lensL);
    if(lensK > 0){ const hold = HL(A, -0.12, b.sy - 0.1, b.sz + 0.12); Rp = hold.lerp(gripUse, lensK); if(mag){ mag.visible = true; placeW(mag, Rp, aimQ(hd.clone().negate().lerp(new T.Vector3(0, 1, 0), 1 - lensK).normalize(), new T.Vector3(0, 1, 0).lerp(F.f.clone().negate(), 1 - lensK))); } res.lensAt = lensK >= 1 ? lensAt : null; }
    else if(mag){ placeW(mag, restMag, aimQ(new T.Vector3(0, -1, 0), F.f)); }   /* tucked in the belt, lens down */
    /* the journal + pencil */
    const book = P.book, bi = book && book.userData.info || {}, bw = bi.w || 0.09, bookOn = beat >= 3 && !(beat === 3 && u < 0.18);
    if(book) book.visible = bookOn;
    if(bookOn){ const up = beat === 4 ? sm(seg(u, 0, 0.4)) : 0, C = HL(A, 0.03, b.sy - 0.16 + up * 0.1, b.sz + 0.2 + up * 0.04);
      const nrm = eye.clone().sub(C).normalize().lerp(F.f, up * 0.9).normalize(), bq = aimQ(nrm, new T.Vector3(0, 1, 0)).clone(); if(book) placeW(book, C, bq);
      const L0 = new T.Vector3(bw * 0.95, 0, 0).applyQuaternion(bq); Lp = C.clone().add(L0);   /* left fist on the outer edge of the left page */
      const ink = beat === 3 && u > 0.22 && u < 0.94, sp = Math.sin(t * 11) * 0.022, sq = Math.cos(t * 7.3) * 0.028;
      const tipL = new T.Vector3(-bw * 0.5 + (ink ? sp : 0), 0.006, ink ? sq : 0.01).applyQuaternion(bq).add(C), lift = ink ? 0 : 0.025 + (beat === 4 ? 0.02 : 0);
      tipL.addScaledVector(nrm, lift); res.pageAt = C.clone();
      const pdir = nrm.clone().multiplyScalar(0.8).add(F.l.clone().multiplyScalar(-0.45)).add(new T.Vector3(0, 0.3, 0)).normalize();
      if(P.pencil){ P.pencil.visible = !(beat === 4 && u > 0.25); placeW(P.pencil, tipL, aimQ(pdir, F.f.clone().negate())); }
      if(beat === 4){ Rp = C.clone().add(new T.Vector3(-bw * 0.95, 0, 0).applyQuaternion(bq)); } else Rp = tipL.clone().addScaledVector(pdir, 0.07);
      lean[0] = mix(lean[0], 0.05, up); lean[4] = 0.15 - up * 0.25 + (beat === 4 ? Math.sin(seg(u, 0.45, 1) * Math.PI * 2) * 0.12 : 0);   /* nod, nod */ }
    else if(P.pencil) P.pencil.visible = false;
    if(!Lp) Lp = beat === 0 ? HL(A, 0.18, b.hy - 0.02 - crouchK * 0.05, b.sz + 0.1) : knee;   /* free hand: on the knee (balance) */
    if(!Rp) Rp = restMag.clone().add(new T.Vector3(0, 0.02, 0));
    Object.assign(res, reachB(A, Lp, Rp, lean, OPEN, OPEN, lensK > 0 ? 0.08 : 0)); return res; }

  /* 🥭 M.poke(A, pole, ph, {at, t, CH, dt}) — ตะกร้อสอยมะม่วง, the long bamboo mango picker with a little basket at the tip
     at = the mango (world) · ph: 0 raise the pole (fists one over the other) · 1 aim (look up, the basket creeps under the fruit) · 2 HOOK + tug (r.drop at 0.55: the mango falls into the basket, a green one: the game skips the drop)
     3 lower the pole forward (the basket swings down in front) · 4 draw it in through the hands, the left hand takes the mango out and shows it (r.hand = hold the mango there)
     pole = origin at the butt, up +y, info.len (default 2.6), info.basket = basket middle (default [0, len − 0.08, 0.05]) · stand ≈ len − 0.6 m from the tree, the fruit ≤ len + 0.9 m up
     returns {beat, drop, basketAt, hand, tip, L, R} */
  function poke(A, pole, ph, o){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5); pz(A, o, 'idle');
    const J = A.J, b = body0(A), F = frame(A), inf = pole && pole.userData.info || {}, len = inf.len || 2.6, bk = inf.basket ? new T.Vector3(...inf.basket) : new T.Vector3(0, len - 0.08, 0.05);
    const at = o.at || HL(A, 0, 2.6, 1.0), res = {beat, drop: beat === 2 && u >= 0.55 || beat > 2};
    const G = HL(A, 0.0, b.sy - 0.12, b.sz + 0.16);   /* the lower (right) fist */
    const aimD = at.clone().sub(G).normalize(), low = F.f.clone().multiplyScalar(Math.cos(0.2)).add(new T.Vector3(0, Math.sin(0.2), 0)).normalize(), down = F.f.clone().multiplyScalar(Math.cos(-0.25)).add(new T.Vector3(0, Math.sin(-0.25), 0)).normalize();
    const reachA = cl(bk.y - at.distanceTo(G) + 0.04, 0.2, len - 0.5);   /* how far up the pole the right fist holds so the basket lands right under the fruit */
    let dir, s = 0.45, roll = 0, lean = [0.02, 0, 0, 0, -0.35, 0];
    if(beat === 0){ const k = sm(u); dir = low.clone().lerp(aimD, k).normalize(); s = mix(0.45, reachA, k); lean[4] = -0.35 * k; }
    else if(beat === 1){ dir = aimD.clone(); dir.x += Math.sin(t * 3.1) * 0.012 * (1 - u); dir.z += Math.cos(t * 2.3) * 0.012 * (1 - u); dir.normalize(); s = reachA + (1 - sm(u)) * 0.06; lean = [-0.12, 0, 0, 0, -0.55, 0]; }
    else if(beat === 2){ const tug = Math.sin(seg(u, 0.15, 0.6) * Math.PI) * 0.07, tw = Math.sin(seg(u, 0.05, 0.55) * Math.PI * 2) * 0.45; dir = aimD.clone(); s = reachA + tug; roll = tw; lean = [-0.16 - tug, 0, 0, 0, -0.6, 0]; }
    else if(beat === 3){ const k = sm(u); dir = aimD.clone().lerp(down, k).normalize(); s = reachA; lean = [mix(-0.15, 0.1, k), 0, 0, 0, mix(-0.55, 0.25, k), 0]; }
    else { const k = sm(seg(u, 0, 0.45)), level = F.f.clone().add(new T.Vector3(0, -0.04, 0)).normalize(); dir = down.clone().lerp(level, k).normalize(); s = mix(reachA, bk.y - 0.36, k); lean = [0.1, 0, 0, 0, 0.3, 0]; }
    if(o.ground != null){ /* never push the butt into the ground */ }
    const butt = G.clone().addScaledVector(dir, -s), q = aimQ(dir, F.f.clone().negate().add(new T.Vector3(0, 0.0001, 0))).clone(); if(roll) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), roll));
    if(pole) placeW(pole, butt, q);
    const basketAt = bk.clone().applyQuaternion(q).add(butt); res.basketAt = basketAt; res.tip = new T.Vector3(0, len, 0).applyQuaternion(q).add(butt);
    let Rp = G.clone().addScaledVector(dir, -0.02), Lp = G.clone().addScaledVector(dir, 0.1);
    if(beat === 4 && u > 0.45){ const k = sm(seg(u, 0.45, 0.7)), sh = sm(seg(u, 0.72, 0.95)); const show = HL(A, 0.12, b.sy + 0.12, b.sz + 0.16); Lp = Lp.lerp(basketAt.clone().add(new T.Vector3(0, 0.04, 0)), k); if(sh > 0) Lp.lerp(show, sh); res.hand = Lp.clone(); lean[4] = mix(0.3, -0.1, sh); }
    Object.assign(res, reachB(A, Lp, Rp, lean, OPEN, OPEN)); return res; }

  /* 🍌 M.cut(A, {knife, bunch}, ph, {at, t, CH, dt}) — one plant, one bunch: hold the stalk, two chops with the มีดพร้า, catch the heavy bunch, hug it home
     at = where the bunch's stalk meets the plant (world, ≈ shoulder − 4 cm: lower keeps the knife well under the chin) · ph: 0 reach up, the left hand grabs the stalk · 1 wind the knife up over the right shoulder · 2 CHOP, CHOP (r.hit at 0.3 + 0.75, r.cut on the 2nd)
     3 the bunch drops into both arms (r.heavy: a knee dip / thud) · 4 hug it up, lean back proud (r.carry)
     knife = origin at the grip, blade up +y, edge +z (info.len, default 0.32) · bunch = origin at the cut end of the stalk, hangs down −y (info.h, default 0.45 · info.r, default 0.13)
     before r.cut the game keeps the bunch on the plant (the move only places it after the cut) · returns {beat, hit, cut, heavy, carry, L, R} */
  function cut(A, P, ph, o){ P = P || {}; o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5); pz(A, o, 'idle');
    const J = A.J, b = body0(A), F = frame(A), at = o.at || HL(A, 0.04, b.sy - 0.04, b.sz + 0.27), kn = P.knife, ki = kn && kn.userData.info || {}, kl = ki.len || 0.32, bu = P.bunch, bi = bu && bu.userData.info || {}, bh = bi.h || 0.45, br = bi.r || 0.13;
    const res = {beat, hit: beat === 2 && ((u > 0.3 && u < 0.38) || (u > 0.75 && u < 0.83)), cut: beat > 2 || (beat === 2 && u >= 0.75), heavy: beat === 3 && u > 0.15 && u < 0.4, carry: beat === 4};
    const stalk = at.clone().add(new T.Vector3(0, -0.07, 0)), wind = HL(A, -0.34, b.sy - 0.04, b.sz + 0.06), hitP = at.clone().addScaledVector(F.l, -0.05).add(new T.Vector3(0, -0.02, 0));
    const kdirW = F.l.clone().multiplyScalar(-0.7).add(new T.Vector3(0, 0.6, 0)).addScaledVector(F.f, 0.2).normalize(), kdirH = F.l.clone().multiplyScalar(0.55).addScaledVector(F.f, 0.85).normalize();   /* up-back at the wind · across the stalk at the hit */
    const handAtHit = hitP.clone().addScaledVector(kdirH, -kl * 0.62);
    let Lp, Rp, kd, lean = [0.05, 0, 0, 0, -0.3, 0];
    if(beat === 0){ const k = sm(u); Lp = HL(A, 0.15, b.sy - 0.2, b.sz + 0.1).lerp(stalk, k); Rp = HL(A, -0.17, b.hy + 0.02, 0.06); kd = new T.Vector3(0, -1, 0).addScaledVector(F.f, 0.4).normalize(); lean[4] = -0.3 * k; }
    else if(beat === 1){ const k = sm(u); Lp = stalk.clone(); Rp = HL(A, -0.17, b.hy + 0.02, 0.06).lerp(wind, k); kd = new T.Vector3(0, -1, 0).addScaledVector(F.f, 0.4).normalize().lerp(kdirW, k).normalize(); lean = [0.05 - k * 0.08, -0.35 * k, 0, 0, -0.3, 0.2 * k]; }
    else if(beat === 2){ /* two swings: wind → hit → back half way → hit */ const sw = u < 0.3 ? sm(u / 0.3) : u < 0.38 ? 1 : u < 0.6 ? 1 - sm((u - 0.38) / 0.22) * 0.7 : u < 0.75 ? 0.3 + sm((u - 0.6) / 0.15) * 0.7 : 1;
      Lp = stalk.clone(); Rp = wind.clone().lerp(handAtHit, sw).addScaledVector(F.f, Math.sin(sw * Math.PI) * 0.06); Rp.y -= Math.sin(sw * Math.PI) * 0.07;   /* swing low + out: the blade never passes the chin */ kd = kdirW.clone().lerp(kdirH, sw).normalize(); lean = [0.05 + sw * 0.12, mix(-0.35, 0.3, sw), 0, 0, -0.28, mix(0.2, -0.05, sw)]; }
    else { /* caught: the bunch in both arms, hugged at the chest */ const k = beat === 3 ? sm(seg(u, 0, 0.3)) : 1, dip = beat === 3 ? Math.sin(seg(u, 0.1, 0.6) * Math.PI) * 0.06 : 0, up = beat === 4 ? sm(seg(u, 0, 0.5)) : 0, bob = beat === 4 ? Math.sin(seg(u, 0.5, 1) * Math.PI * 2) * 0.012 : 0;
      const hug = HL(A, 0, b.sy + 0.1 + up * 0.05 + bob - dip, b.sz + br * 0.75), C = stalk.clone().add(new T.Vector3(0, -0.02, 0)).lerp(hug, k);
      if(bu){ bu.visible = true; placeW(bu, C, QW.setFromEuler(E2.set(-0.25 * k - up * 0.1, A.root.rotation.y, 0, 'YXZ'))); }
      const mid = new T.Vector3(0, -bh * 0.45, 0).applyQuaternion(QW).add(C); Lp = mid.clone().addScaledVector(F.l, br * 0.95).addScaledVector(F.f, -0.04); Rp = mid.clone().addScaledVector(F.l, -br * 0.95).addScaledVector(F.f, -0.04);
      kd = new T.Vector3(0, -1, 0).addScaledVector(F.f, 0.5).normalize(); lean = [mix(0.12, -0.12, up) + dip, 0, 0, 0, mix(0.15, -0.12, up), 0]; }
    if(bu && !res.cut){ placeW(bu, at, QW.setFromEuler(E2.set(0, A.root.rotation.y, 0, 'YXZ'))); }   /* still on the plant */
    Object.assign(res, reachB(A, Lp, Rp, lean, OPEN, [0, 0, 0], 0.08));
    if(kn){ const h = J.handR.getWorldPosition(new T.Vector3()); placeW(kn, h, aimQ(kd, F.f.clone().negate().lerp(new T.Vector3(0, 1, 0), beat === 2 ? 0 : 0.5))); }
    return res; }

  /* 🪢 M.tie(A, line, ph, {at, r, to, t, CH, dt}) — tie a rattan line round a tree (L3 the red-ant bridges): wrap · knot · tug · look along it
     at = trunk centre at tie height (world) · r = trunk radius (default 0.12) · to = the far tree's tie point (world) · stand ≈ r + 0.28 m from the trunk, facing it
     ph: 0 hold the end to the trunk · 1 WRAP (right hand passes it round the right side, the left takes it round the left) · 2 KNOT (2 loops, pull tight ×2 = r.tight)
     3 tug test (lean back, 2 pulls) · 4 let go, the line runs taut to the next tree, look along it (r.done) · line = the game's T.Mesh (tube) or T.Line, rebuilt by M.rope · returns {beat, wrap 0–1, tight, done, L, R} */
  function tie(A, line, ph, o){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5); pz(A, o, 'idle');
    const J = A.J, b = body0(A), F = frame(A), r = (o.r || 0.12) + 0.012, at = o.at || HL(A, 0, b.sy - 0.12, (o.r || 0.12) + 0.28), to = o.to || at.clone().addScaledVector(F.l, 2.5);
    const res = {beat, wrap: beat === 1 ? +sm(u).toFixed(2) : beat > 1 ? 1 : 0, tight: beat === 2 && ((u > 0.55 && u < 0.65) || (u > 0.85 && u < 0.95)), done: beat === 4};
    /* the ring round the trunk: angle 0 = the side facing the hero, + = round the hero's right */
    const fr = A.root.getWorldPosition(new T.Vector3()).sub(at).setY(0).normalize(), rr = fr.clone().cross(new T.Vector3(0, 1, 0)).normalize();   /* rr = toward the hero's right … check sign below */
    const sideR = F.l.clone().negate(); if(rr.dot(sideR) < 0) rr.negate();
    const ring = (a, dy, rad) => at.clone().addScaledVector(fr, Math.cos(a) * (rad || r)).addScaledVector(rr, Math.sin(a) * (rad || r)).add(new T.Vector3(0, dy || 0, 0));
    const W = beat === 0 ? 0 : beat === 1 ? sm(u) * Math.PI * 2 : Math.PI * 2, out = 0.05;
    const knot = ring(0.12, 0.0, r + 0.012), pts = [];
    let Lp, Rp, lean = [0.06, 0, 0, 0, -0.1, 0];
    const coil = HL(A, 0.16, b.hy + 0.06, b.sz + 0.1);
    if(beat === 0){ const k = sm(u); Rp = HL(A, -0.12, b.sy - 0.2, b.sz + 0.12).lerp(ring(0.15, 0, r + out), k); Lp = HL(A, 0.14, b.sy - 0.18, b.sz + 0.1).lerp(ring(-0.25, 0, r + out), k);
      pts.push(Rp.clone(), Rp.clone().lerp(Lp, 0.5).add(new T.Vector3(0, -0.06, 0)), Lp.clone(), coil); }
    else if(beat === 1){ /* the line: tail end held under the left thumb, then round and round */ for(let a = 0; a <= W + 1e-3; a += 0.35) pts.push(ring(a, -a * 0.006)); const cur = ring(W, -W * 0.006, r + 0.01);
      const reachR = W < Math.PI ? ring(Math.min(W, 1.75), 0, r + out) : ring(1.75, 0, r + out), reachL = W >= Math.PI ? ring(Math.max(W, 2 * Math.PI - 1.75), 0, r + out) : ring(-0.25, 0, r + out);
      Rp = W < Math.PI * 1.05 ? reachR : ring(0.4, 0, r + out); Lp = W >= Math.PI ? reachL : ring(-0.25, 0, r + out); pts.push(cur, (W < Math.PI ? Rp : Lp).clone(), coil);
      lean = [0.12, W < Math.PI ? 0.25 : -0.25, 0, 0, -0.1, W < Math.PI ? -0.3 : 0.3]; }
    else { for(let a = 0; a <= Math.PI * 2; a += 0.35) pts.push(ring(a, -a * 0.006)); pts.push(knot);
      if(beat === 2){ /* two little loops, then pull the ends apart — twice */ const lp = seg(u, 0, 0.5), pull = u < 0.5 ? 0 : Math.max(Math.sin(seg(u, 0.5, 0.7) * Math.PI), Math.sin(seg(u, 0.78, 0.98) * Math.PI));
        const c = knot.clone().addScaledVector(fr, out), sp = 0.035 + pull * 0.08, a = lp * Math.PI * 4; Rp = c.clone().addScaledVector(rr, sp).add(new T.Vector3(0, Math.sin(a) * 0.03 * (u < 0.5), 0)).addScaledVector(fr, Math.cos(a) * 0.02 * (u < 0.5));
        Lp = c.clone().addScaledVector(rr, -sp).add(new T.Vector3(0, -Math.sin(a) * 0.03 * (u < 0.5), 0)); pts.push(Rp.clone()); pts.unshift(Lp.clone()); pts.push(coil); lean = [0.1 - pull * 0.08, 0, 0, 0, 0.05, 0]; }
      else { /* the long end runs to the next tree */ const dirTo = to.clone().sub(knot).normalize(), tug = beat === 3 ? Math.max(Math.sin(seg(u, 0.1, 0.45) * Math.PI), Math.sin(seg(u, 0.55, 0.9) * Math.PI)) : 0;
        if(beat === 3){ const h1 = knot.clone().addScaledVector(dirTo, 0.2).addScaledVector(fr, 0.08 + tug * 0.06), h2 = h1.clone().addScaledVector(dirTo, 0.12); h1.y -= 0.02; h2.y -= 0.03;
          Rp = h1; Lp = h2; if(Rp.distanceTo(HL(A, -0.2, b.sy, 0)) > Lp.distanceTo(HL(A, -0.2, b.sy, 0))){ const s = Rp; Rp = Lp; Lp = s; }
          pts.push(h1.clone(), h2.clone(), ...sagPts(h2, to, 0.25 - tug * 0.12, 8).slice(1)); lean = [-0.08 - tug * 0.18, 0, 0, 0, -0.05, 0]; }
        else { const k = sm(seg(u, 0, 0.4)); pts.push(...sagPts(knot, to, 0.03, 10).slice(1)); const look = Math.atan2(dirTo.dot(F.l), Math.max(0.2, dirTo.dot(F.f)));
          Rp = HL(A, -0.17, b.hy + 0.03, 0.05).lerp(knot.clone().addScaledVector(dirTo, 0.35).add(new T.Vector3(0, 0.05, 0)), k * 0.85); Lp = HL(A, 0.17, b.hy + 0.03, 0.05);
          lean = [-0.05, look * 0.3 * k, 0, 0, -0.2 * k, look * 0.6 * k]; } }
      if(beat === 2) pts.splice(0, 0); }
    if(line) rope(line, pts, o.rad || 0.007);
    Object.assign(res, reachB(A, Lp, Rp, lean, OPEN, OPEN, beat === 1 ? 0 : 0.04)); return res; }

  /* 🦀 M.crabSet / M.crabLift(A, trap, ph, {side, edge, water, depth, line, float, t, CH, dt}) — the ลอบปู from Grandma's rowboat (sit pose: o.CH poses 'sit')
     side = +1 over the hero's left gunwale, −1 the right · edge = world point on that gunwale beside the hip (default: from the hero) · water = sea y · depth = how deep it sits (default 1.0)
     trap = fm-crabtrap1 (long along its x, info.rope = the top rope ring) · line = the game's rope mesh (M.rope) · float = the game's float (a small red buoy, origin = middle)
     set ph: 0 lift it onto the lap · 1 swing it over the side · 2 lower it in, let go (r.splash at 0.55) · 3 pay out the rope hand over hand (r.sink 0–1) · 4 toss the float out (r.floatAt = where it lands)
     lift ph: 0 lean over, grab the float + rope · 1 · 2 · 3 = three hand-over-hand PULLS (r.pull 1–3, the trap rises a third each; r.surface on the 3rd = splash, r.drip) · 4 heave it over the gunwale onto the lap and peek in (r.peek → haul card)
     returns {beat, splash, sink, pull, surface, drip, peek, floatAt, trapAt, L, R} */
  function crabBeat(A, trap, ph, o, lift){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5); pz(A, o, 'sit');
    const J = A.J, F = frame(A), sd = o.side || 1, side = F.l.clone().multiplyScalar(sd), UPV = new T.Vector3(0, 1, 0), depth = o.depth || 1.0;
    const hip0 = J.hip.getWorldPosition(new T.Vector3()), gun = o.edge ? o.edge.clone() : hip0.clone().addScaledVector(side, 0.5).add(new T.Vector3(0, 0.2, 0)), wy = o.water == null ? gun.y - 0.38 : o.water;
    const ti = trap && trap.userData.info || {}, rop = new T.Vector3(...(ti.rope || [0.29, 0.22, 0])), RR = rop.y - 0.008, res = {beat, splash: false, sink: 0, pull: 0, surface: false, drip: 0, peek: false};
    /* how far the body goes over the side (0 = on the seat, 1 = slid to the gunwale + leaning out) */
    let ov = 1, C, yaw = A.root.rotation.y, rz = 0, held = true, floatP = null, Lp, Rp, chestX = 0.25;
    const lapC = () => hip0.clone().addScaledVector(F.f, 0.25).add(new T.Vector3(0, -0.03, 0)), outC = gun.clone().addScaledVector(side, RR + 0.04);
    const over = outC.clone().setY(gun.y + 0.03), atSurf = outC.clone().setY(wy - RR * 0.7), bed = outC.clone().setY(wy - depth), floatSet = gun.clone().addScaledVector(side, 0.85).setY(wy + 0.02), floatNear = gun.clone().addScaledVector(side, 0.08).addScaledVector(F.f, 0.12).setY(wy + 0.03);
    if(!lift){
      if(beat === 0){ const k = sm(u); ov = 0.15 * k; C = lapC().add(new T.Vector3(0, -0.1 * (1 - k), 0)); yaw += Math.PI / 2; chestX = 0.3 * (1 - k) + 0.1; }
      else if(beat === 1){ const k = sm(u); ov = mix(0.15, 1, k); C = lapC().lerp(over, k); C.y = mix(lapC().y, over.y, k * k * k); C.addScaledVector(F.f, Math.sin(k * Math.PI) * 0.06); yaw += Math.PI / 2 * (1 - k); }
      else if(beat === 2){ const k = sm(seg(u, 0, 0.5)); C = over.clone(); C.y -= k * 0.12; held = u < 0.55; if(!held){ const f = seg(u, 0.55, 0.8); C.y = mix(over.y - 0.12, wy - RR * 0.7, f * f); } res.splash = u >= 0.75 && u < 0.88; }
      else { const k = beat === 3 ? seg(u, 0, 1) : 1; C = atSurf.clone().lerp(bed, eo(k)); res.sink = +k.toFixed(2); held = false; ov = beat === 4 ? mix(1, 0.4, sm(seg(u, 0, 0.3))) : 0.8; }
    } else {
      if(beat === 0){ C = bed.clone(); held = false; }
      else if(beat <= 3){ const pk = sm(seg(u, 0.1, 0.75)); C = bed.clone().lerp(atSurf, mix((beat - 1) / 3, beat / 3, pk)); res.pull = beat; held = false; ov = 0.8;
        if(beat === 3 && u >= 0.7){ res.surface = u < 0.85; res.drip = 1; } }
      else { const k = sm(seg(u, 0.05, 0.45)), k2 = sm(seg(u, 0.45, 0.75)); C = atSurf.clone().lerp(over, k).lerp(lapC(), k2); C.y += Math.sin(seg(u, 0.4, 0.8) * Math.PI) * 0.06; res.drip = +(1 - seg(u, 0, 0.6)).toFixed(2); res.peek = u > 0.78;
        yaw += Math.PI / 2 * k2; ov = mix(1, 0.1, k2); rz = Math.sin(seg(u, 0.8, 1) * Math.PI) * 0.12; chestX = mix(0.15, 0.18, seg(u, 0.75, 1)); held = true; }
    }
    /* slide along the thwart toward the side (the game puts A.root back next frame) */
    if(ov > 0){ A.root.position.addScaledVector(side, 0.14 * ov); A.root.updateMatrixWorld(true); }
    const Q = new T.Quaternion().setFromEuler(E2.set(0, yaw, rz, 'YXZ')); if(trap) placeW(trap, C, Q);
    const ringW = rop.clone().applyQuaternion(Q).add(C), hip = J.hip.getWorldPosition(new T.Vector3());
    const hi = hip.clone().addScaledVector(side, 0.1).addScaledVector(F.f, 0.24).add(new T.Vector3(0, 0.1, 0)), lo = gun.clone().addScaledVector(side, -0.12).addScaledVector(F.f, 0.08).add(new T.Vector3(0, 0.05, 0)), brace = gun.clone().addScaledVector(side, -0.04).addScaledVector(F.f, 0.12).add(new T.Vector3(0, 0.03, 0));
    const OI = (out, inn) => sd > 0 ? [out, inn] : [inn, out];   /* [L, R] from (outer fist, inner fist) */
    if(held){ const tw = side.clone().negate(); const g = [0.17, -0.17].map(x => new T.Vector3(x, RR * 0.92, 0).applyQuaternion(Q).add(C).addScaledVector(tw, ov > 0.5 ? RR * 0.45 : 0)); [Lp, Rp] = g;
      if(Lp.distanceTo(hip.clone().addScaledVector(F.l, 0.2)) > Rp.distanceTo(hip.clone().addScaledVector(F.l, 0.2))) [Lp, Rp] = [Rp, Lp];
      if(ov > 0.5){ /* over the side: the OUTER fist holds the top ring, the inner one braces on the gunwale */ const top = new T.Vector3(0, RR + 0.03, 0).applyQuaternion(Q).add(C); [Lp, Rp] = OI(top, brace); } }
    else { /* hand over hand at the gunwale: one fist high by the chest, the other low at the gunwale; they swap each pull */
      let phs = !lift ? (beat === 3 ? u * 2 : beat === 2 ? 0 : 2) : (beat === 0 ? 0 : (beat - 1) + sm(seg(u, 0.1, 0.75)));
      const s1 = phs % 1, even = Math.floor(phs) % 2 === 0, mv = lift ? lo.clone().lerp(hi, sm(s1)) : hi.clone().lerp(lo, sm(s1)), back = lift ? hi.clone().lerp(lo, sm(s1)) : lo.clone().lerp(hi, sm(s1));
      mv.addScaledVector(F.f, 0.05); back.addScaledVector(F.f, -0.05); back.addScaledVector(side, -0.04 * Math.sin(s1 * Math.PI)); [Lp, Rp] = even ? [mv, back] : [back, mv];
      if(lift && beat === 0){ const k = sm(seg(u, 0, 0.5)), k2 = sm(seg(u, 0.55, 1)); ov = mix(0.5, 1, k); floatP = floatNear.clone().lerp(hi, k2); if(u > 0.55) floatP.y += Math.sin(k2 * Math.PI) * 0.05;
        [Lp, Rp] = OI(hi.clone().lerp(floatNear.clone().add(new T.Vector3(0, 0.05, 0)), k).lerp(hi, k2), brace.clone().lerp(lo, k2)); chestX = 0.35 + k * 0.2; }
      else if(!lift && beat === 4){ const k = seg(u, 0.25, 0.75), wind = sm(seg(u, 0, 0.25)), th = hi.clone().addScaledVector(side, -0.06 * wind).addScaledVector(F.f, 0.04 * wind).lerp(hi.clone().addScaledVector(side, 0.26).add(new T.Vector3(0, 0.08, 0)), sm(seg(u, 0.2, 0.45)));
        [Lp, Rp] = OI(th, brace); floatP = u < 0.3 ? th.clone() : th.clone().lerp(floatSet, eo(k)); if(u >= 0.3 && k < 1) floatP.y += Math.sin(k * Math.PI) * 0.3; if(k >= 1) floatP.y = wy + 0.02 + Math.sin(t * 2.2) * 0.008; res.floatAt = floatSet.clone(); }
      else if(!lift && beat === 3) floatP = hip.clone().addScaledVector(F.f, 0.22).add(new T.Vector3(0, -0.05, 0));
    }
    if(o.float){ const fl = o.float; let P2 = floatP; if(!P2) P2 = lift ? (beat === 0 ? floatNear : hip.clone().addScaledVector(F.f, 0.25).addScaledVector(side, -0.1).add(new T.Vector3(0, -0.1, 0))) : (beat < 3 ? null : floatSet);
      fl.visible = !!P2; if(P2) placeW(fl, P2, QW.identity()); }
    if(o.line){ const pile = hip.clone().addScaledVector(F.f, 0.25).addScaledVector(side, -0.12).add(new T.Vector3(0, -0.12, 0)); let pts;
      if(held && !(lift && beat === 4 && u > 0.5)) pts = [ringW, ringW.clone().lerp(pile, 0.5).add(new T.Vector3(0, 0.05, 0)), pile];
      else if(held) pts = [ringW, pile];
      else { const lowH = Lp.distanceTo(gun) < Rp.distanceTo(gun) ? Lp : Rp, highH = lowH === Lp ? Rp : Lp, lip = gun.clone().addScaledVector(side, 0.03).add(new T.Vector3(0, 0.01, 0));
        pts = [ringW, ...sagPts(ringW, lip, 0, 3).slice(1, -1), lip, lowH.clone(), highH.clone(), floatP && !lift ? floatP.clone() : pile]; }
      rope(o.line, pts, o.rad || 0.005); }
    /* the body: turn to the side, lean out over the gunwale (more when ov is high) */
    const b = [chestX + 0.1 * ov, sd * 0.7 * Math.min(1, ov * 1.5), -sd * 0.22 * ov, 0, 0.3 + 0.1 * ov, sd * 0.3 * ov];
    res.trapAt = C.clone(); Object.assign(res, reachB(A, Lp, Rp, b, OPEN, OPEN, lift && beat === 0 ? 0.02 : 0.05)); return res; }
  const crabSet = (A, trap, ph, o) => crabBeat(A, trap, ph, o, false), crabLift = (A, trap, ph, o) => crabBeat(A, trap, ph, o, true);
  /* ================= 🌸 av-anim5 (for 🧳 av-farm6b+ Island 2 Cherry Mountain terraces, pitch av-farm6p §10): 🪨 stone lift + fit · 🌾 paddy wade · 🥅 tamo sweep · 📜 washi scoop · 🐘 Pudding stone / splash / lantern / raft ================= */
  /* same rules as av-anim4: a beat clock ph (beat + 0–1 inside it), seconds per beat in M.BEATS[name] · o.CH poses the body itself (else pose it first) · props are optional · returns {beat, …story events, L, R} */
  Object.assign(BEATS, {stoneLift: [0.8, 1.1, 0.8, 0.6, 1.0], stoneFit: [0.9, 0.8, 1.3, 0.9, 1.0], tamo: [0.8, 1.4, 0.6, 1.0, 1.0], washi: [0.8, 1.0, 1.8, 1.1, 1.0],
    pudStone: [0.9, 1.1, 0.8, 1.1, 1.1], pudSplash: [0.6, 0.7, 0.9, 0.8, 1.0]});
  const shake = (t, a) => Math.sin(t * 37) * a + Math.sin(t * 23 + 1) * a * 0.6;   /* the strain tremble */
  /* a rock / box ON the ground: origin = bottom centre (pool props stand on y 0) · info.r = half width (default 0.12) · info.h = height (default 0.2) */
  const stoneSz = s => { const i = s && s.userData.info || {}; return {r: i.r || 0.12, h: i.h || 0.2}; };
  /* hug point in front of the belly (hero-local), heavy things ride low */
  const hugL = (A, b, r) => HL(A, 0, b.hy + (b.sy - b.hy) * 0.28, b.sz + r + 0.09);
  /* the floor under the hero (world y): poseAvatar lifts / drops the root to keep the feet on A.baseY, so root y ≠ floor while crouched */
  const floorW = A => { const p = A.root.getWorldPosition(new T.Vector3()); p.y = A.baseY || 0; if(A.root.parent){ A.root.parent.updateMatrixWorld(true); W3.set(0, p.y, 0).applyMatrix4(A.root.parent.matrixWorld); p.y = W3.y; } return p.y; };

  /* 🪨 M.stoneLift(A, stone, ph, {at, t, CH, dt}) — mend the terrace wall: lift a heavy stone with BOTH hands, the safe way (bend the knees, back straight, hug it close)
     at = where the stone lies (world, its bottom centre; default 0.34 m in front) · the game walks the root while ph sits in beat 4 (carry)
     ph: 0 squat down, both palms on its sides · 1 HEAVE (r.strain: knees push, it trembles up to the knees) · 2 rise, hug it at the belly, lean back a little · 3 hitch it up (r.hitch) · 4 carry (loop this beat while walking: heavy sway)
     returns {beat, strain, held, stoneAt (its bottom centre), L, R} */
  function stoneLift(A, stone, ph, o){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5), J = A.J, b = body0(A), F = frame(A), S = stoneSz(stone);
    const down = beat === 0 ? u > 0.15 : beat === 1; pz(A, o, down ? 'crouch' : 'idle');
    const at = o.at ? o.at.clone() : HL(A, 0, 0, b.sz + S.r + 0.03).setY(floorW(A)), res = {beat, strain: beat === 1, held: beat >= 2 || beat === 1 && u > 0.3};
    const hug = hugL(A, b, S.r), knee = at.clone().setY(at.y + 0.2).lerp(hug, 0.25);
    let C, lean, yawS = 0;   /* C = the stone's bottom centre */
    if(beat === 0){ C = at.clone(); lean = [0.35 * sm(u), 0, 0, 0.1, 0.25]; }
    else if(beat === 1){ const k = sm(seg(u, 0.25, 1)); C = at.clone().lerp(knee.clone().setY(at.y + 0.17), k); C.y += k > 0 && k < 1 ? Math.abs(shake(t, 0.006)) : 0; lean = [mix(0.35, 0.15, k), 0, shake(t, 0.03), 0.1, 0.25]; }
    else if(beat === 2){ const k = sm(u); C = knee.clone().lerp(hug.clone().setY(hug.y - S.h * 0.5), k); lean = [mix(0.15, -0.1, k), 0, 0, 0, mix(0.25, 0.05, k)]; }
    else if(beat === 3){ const k = Math.sin(u * Math.PI); C = hug.clone().setY(hug.y - S.h * 0.5 + k * 0.05); lean = [-0.1 - k * 0.04, 0, 0, 0, 0.05]; res.hitch = u > 0.3 && u < 0.6; }
    else { const sw = Math.sin(t * 4.2); C = hug.clone().setY(hug.y - S.h * 0.5 + Math.abs(sw) * 0.01); lean = [-0.1, 0, sw * 0.05, 0, 0.02]; yawS = sw * 0.04; }
    if(stone){ stone.visible = true; placeW(stone, C, QW.setFromEuler(E2.set(0, A.root.rotation.y + yawS, beat === 1 ? shake(t, 0.03) : 0))); }
    /* palms on the sides, a little under the middle once it is lifted (fingers under) */
    const mid = C.clone().setY(C.y + S.h * (res.held ? 0.38 : 0.5)), side = F.l.clone().multiplyScalar(S.r + 0.012);
    const Lp = mid.clone().add(side), Rp = mid.clone().sub(side); res.stoneAt = C.clone();
    Object.assign(res, reachB(A, Lp, Rp, lean, [0.1, 0, 0], [0.1, 0, 0], 0.08)); return res; }

  /* 🪨 M.stoneFit(A, stone, ph, {at, t, CH, dt}) — the stone goes back into its notch in the wall (call after stoneLift: the stone starts in the hug)
     at = the notch (world: where the stone's bottom centre sits when it is in) — stand ≈ 0.35–0.45 m in front, facing the wall · notch height 0–0.7 m
     ph: 0 raise it over the notch lip · 1 lower it in (r.thud at the end) · 2 PUSH + wiggle it home (r.fit 0–1, rocks left-right less each time) · 3 pat-pat on top (r.pat 1, 2) · 4 step back, dust off the hands, proud (r.done)
     returns {beat, thud, fit, pat, done, stoneAt, L, R} */
  function stoneFit(A, stone, ph, o){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5), b = body0(A), F = frame(A), S = stoneSz(stone);
    const at = o.at ? o.at.clone() : HL(A, 0, 0.42, b.sz + S.r + 0.2), lowN = at.y < b.hy - 0.05; pz(A, o, lowN && beat < 3 ? 'crouch' : 'idle');
    const res = {beat, thud: beat === 1 && u > 0.78 && u < 0.95, fit: beat < 2 ? 0 : beat === 2 ? +sm(u).toFixed(2) : 1, pat: 0, done: beat === 4 && u > 0.6};
    const hug = hugL(A, b, S.r).setY(hugL(A, b, S.r).y - S.h * 0.5), lip = at.clone().addScaledVector(F.f, -S.r * 0.75).setY(at.y + 0.04), over = lip.clone().setY(Math.max(lip.y + 0.06, hug.y));
    const reach = cl((at.y - b.hy) * 0.6, -0.1, 0.3);   /* lean in more for a high notch */
    let C = at.clone(), yaw = 0, lean = [0.2, 0, 0, 0, 0.15], Lp, Rp, hand = 'sides';
    if(beat === 0){ const k = sm(u); C = hug.clone().lerp(over, k); lean = [mix(-0.1, 0.25 + reach, k), 0, 0, 0, 0.1]; }
    else if(beat === 1){ const k = sm(seg(u, 0, 0.8)); C = over.clone().lerp(lip, k); C.y += k >= 1 ? -Math.sin(seg(u, 0.8, 1) * Math.PI) * 0.006 : 0; lean = [0.2 + reach, 0, 0, 0, -0.05]; }
    else if(beat === 2){ const k = sm(u), w = Math.sin(u * Math.PI * 6) * (1 - k); C = lip.clone().lerp(at, k); yaw = w * 0.14; lean = [0.35 + reach, w * 0.25, w * 0.04, 0.05, 0.1]; hand = 'push'; res.rock = +w.toFixed(2); }
    else if(beat === 3){ const pp = u < 0.5 ? u * 2 : (u - 0.5) * 2, up = Math.max(0, Math.sin(pp * Math.PI)); res.pat = up < 0.15 && pp > 0.5 ? (u < 0.5 ? 1 : 2) : 0; hand = 'pat'; lean = [0.2 + reach * 0.6, -0.1, 0, 0, -0.1, 0.12];   /* chin up: the face stays clear of the patting hand */
      Rp = at.clone().setY(at.y + S.h * 0.7).addScaledVector(F.f, -S.r - 0.012 - up * 0.07).addScaledVector(F.l, -S.r * 0.4); }   /* pat-pat on its front face, near the top */
    else { const k = sm(seg(u, 0, 0.35)), rub = Math.sin(t * 16) * 0.03 * seg(u, 0.25, 0.85); A.root.position.addScaledVector(F.f, -0.12 * k); A.root.updateMatrixWorld(true);
      const Hc = HL(A, 0, b.hy + 0.06, b.sz + 0.16); Lp = Hc.clone().addScaledVector(F.l, 0.035 + rub); Rp = Hc.clone().addScaledVector(F.l, -0.035 + rub).add(new T.Vector3(0, 0.02, 0)); lean = [0.05 - 0.1 * seg(u, 0.6, 1), 0, 0, -0.05, -0.15 * seg(u, 0.6, 1)]; hand = 'dust'; }
    if(stone){ stone.visible = true; placeW(stone, C, QW.setFromEuler(E2.set(0, A.root.rotation.y + yaw, 0))); }
    const mid = C.clone().setY(C.y + S.h * 0.45), side = F.l.clone().multiplyScalar(S.r + 0.012).applyAxisAngle(UP, yaw);
    if(hand === 'sides'){ Lp = mid.clone().add(side); Rp = mid.clone().sub(side); }
    else if(hand === 'push'){ /* both palms flat on the face toward you, pushing it home */ const face = C.clone().addScaledVector(F.f, -S.r - 0.01).setY(C.y + S.h * 0.55); Lp = face.clone().addScaledVector(F.l, S.r * 0.55); Rp = face.clone().addScaledVector(F.l, -S.r * 0.55); }
    else if(hand === 'pat'){ Lp = C.clone().addScaledVector(F.f, -S.r - 0.01).setY(C.y + S.h * 0.35).addScaledVector(F.l, S.r * 0.5); }   /* the left palm keeps it pressed in */
    res.stoneAt = C.clone(); Object.assign(res, reachB(A, Lp, Rp, lean, hand === 'push' || hand === 'pat' ? [0.6, 0, 0] : [0.1, 0, 0], hand === 'push' ? [0.6, 0, 0] : hand === 'pat' ? [0.5, 0, 0] : [0.1, 0, 0], 0.06)); return res; }

  /* 🌾 M.paddyWade(A, ph, {k, sink, t, CH, dt}) — knee-deep in the flooded paddy: slow high steps (lift the foot OUT of the mud, set it down carefully), arms a little out for balance
     ph = the stride clock in radians (keeps growing; 2π = two steps — the game adds ≈ 3.2 rad a second while walking, less for slower) · k 0–1 = how deep (1 = knee-deep: highest steps, widest arms; 0 = a normal walk)
     sink = metres the feet sink into the mud (the game's water stays where it is; default 0.04 × k)
     returns {step (counts up each time a foot is set down — splash ring there), pull (the foot coming out: drips), foot (world point of that foot), L, R} */
  function paddyWade(A, ph, o){ o = o || {}; const k = o.k == null ? 1 : cl(o.k, 0, 1), J = A.J; pz(A, Object.assign({}, o, {t: ph / 6.2}), 'walk');
    A.root.updateMatrixWorld(true); const low0 = Math.min(J.ankleL.getWorldPosition(W1).y, J.ankleR.getWorldPosition(W2).y);
    for(const [S2, sg] of [['L', 1], ['R', -1]]){ const sw = Math.sin(ph) * sg, swing = Math.max(0, Math.sin(ph - 1.25) * sg);
      J['leg' + S2].rotation.x = mix(J['leg' + S2].rotation.x, sw * 0.3 - swing * 1.0, k); J['knee' + S2].rotation.x = mix(J['knee' + S2].rotation.x, 0.1 + swing * 1.75, k);
      J['ankle' + S2].rotation.x = mix(J['ankle' + S2].rotation.x, swing * 0.35, k);   /* toes hang down as the foot comes up out of the mud */
      J['arm' + S2].rotation.x = mix(J['arm' + S2].rotation.x, -sw * 0.25, k); J['arm' + S2].rotation.z = mix(J['arm' + S2].rotation.z, sg * 0.55, k); J['elbow' + S2].rotation.x = mix(J['elbow' + S2].rotation.x, -0.55, k); }
    J.body.rotation.z = Math.sin(ph) * 0.07 * k; J.body.rotation.x = 0.1 * k; J.chest.rotation.y = -Math.sin(ph) * 0.08 * k; J.head.rotation.z = -Math.sin(ph) * 0.05 * k; J.head.rotation.x = 0.12 * k;   /* weight goes over the planted foot, eyes on the mud */
    A.root.updateMatrixWorld(true); const low1 = Math.min(J.ankleL.getWorldPosition(W1).y, J.ankleR.getWorldPosition(W2).y);
    A.root.position.y += low0 - low1 - (o.sink == null ? 0.04 * k : o.sink); A.root.updateMatrixWorld(true);   /* keep the planted foot where it was (the high knee would lift the body) */
    const st = Math.floor((ph - 1.25) / Math.PI), pul = Math.floor((ph - 1.25 - Math.PI * 0.08) / Math.PI), sd = ((st % 2) + 2) % 2 ? 'R' : 'L';
    return {step: st, pull: pul, foot: J['foot' + sd].getWorldPosition(new T.Vector3()), side: sd}; }

  /* 🥅 M.tamo(A, net, ph, {at, flow, bucket, water, t, CH, dt}) — the tamo scoop net (たも網) in the falls stream: hold still downstream, then one smooth sweep — take one, leave two
     net = origin at the handle butt, handle up +y, info.len = butt → hoop centre (default 1.05), info.r = hoop radius (0.14), the hoop's mouth faces its local +z
     at = where the hoop waits in the water (world, its centre; default 0.75 m ahead, 0.15 under the water) · flow = world direction the water runs (default toward you) · bucket = world point of the bucket mouth (default by the left foot) · water = surface y
     ph: 0 lower the net in (mouth against the current) · 1 WAIT, still (r.wait — the fish swims in here) · 2 SWEEP up and toward you (r.scoop at 0.45: the catch is in) · 3 lift out dripping, tilt it to peek (r.drip 1→0, r.peek) · 4 tip it into the bucket (r.tip at 0.55: the fish drops)
     returns {beat, wait, scoop, drip, peek, tip, hoopAt, L, R} */
  function tamo(A, net, ph, o){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5), b = body0(A), F = frame(A), inf = net && net.userData.info || {}, len = inf.len || 1.05;
    const at = o.at ? o.at.clone() : HL(A, 0.05, -0.15, 0.72), wy = o.water == null ? at.y + 0.15 : o.water, flow = (o.flow ? o.flow.clone() : F.f.clone().negate()).setY(0).normalize();
    const crouch = beat >= 1 && beat <= 2 || beat === 0 && u > 0.4; pz(A, o, crouch ? 'crouch' : 'idle');
    const res = {beat, wait: beat === 1, scoop: beat === 2 && u >= 0.45 || beat > 2 && beat < 4 || beat === 4 && u < 0.55, drip: beat === 3 ? +(1 - u).toFixed(2) : beat === 2 && u > 0.6 ? 1 : 0, peek: beat === 3 && u > 0.45, tip: beat === 4 && u >= 0.55};
    const bucket = o.bucket ? o.bucket.clone() : HL(A, 0.32, 0.28, 0.2), rest = HL(A, -0.12, b.sy + 0.35, 0.55), up = HL(A, 0, b.sy - 0.1, 0.6), peekAt = HL(A, 0.06, b.sy - 0.08, 0.5);
    let H, mouth;   /* hoop centre (world) + the way the mouth faces */
    if(beat === 0){ const k = sm(u); H = rest.clone().lerp(at, k); H.y += Math.sin(k * Math.PI) * 0.08; mouth = new T.Vector3(0, 1, 0).lerp(flow.clone().negate(), k).normalize(); }
    else if(beat === 1){ H = at.clone().addScaledVector(flow, Math.sin(t * 1.7) * 0.012); H.y += Math.sin(t * 2.3) * 0.006; mouth = flow.clone().negate(); }
    else if(beat === 2){ const k = eo(seg(u, 0.05, 0.85)); H = at.clone().lerp(up, k); H.addScaledVector(flow, -Math.sin(k * Math.PI) * 0.12); H.y = Math.max(H.y, mix(at.y, up.y, k * k)); mouth = flow.clone().negate().lerp(new T.Vector3(0, 1, 0), sm(seg(u, 0.25, 0.75))).normalize(); }
    else if(beat === 3){ const k = sm(seg(u, 0, 0.5)); H = up.clone().lerp(peekAt, k); H.y += Math.sin(t * 9) * 0.004 * (1 - u); mouth = new T.Vector3(0, 1, 0).lerp(F.f.clone().negate(), 0.45 * k).normalize(); }
    else { const k = sm(seg(u, 0, 0.5)), f = sm(seg(u, 0.4, 0.7)), back = sm(seg(u, 0.75, 1)); H = peekAt.clone().lerp(bucket.clone().add(new T.Vector3(0, 0.22, 0)), k).lerp(rest, back); mouth = new T.Vector3(0, 1, 0).lerp(new T.Vector3(0, -1, 0).addScaledVector(F.f, 0.3), f * (1 - back)).normalize(); if(mouth.lengthSq() < 0.01) mouth.copy(F.f); }
    /* the handle runs from the fists to the hoop: the right fist near the butt, the left one a third up (the fists slide so the hoop lands right where it should) */
    const G0 = wp(A.J.hip, new T.Vector3()).addScaledVector(F.l, -0.12).addScaledVector(F.f, 0.13), Y = H.clone().sub(G0).normalize(), butt = H.clone().addScaledVector(Y, -len);
    const GL = wp(A.J.armL, new T.Vector3()).addScaledVector(F.f, 0.1).add(new T.Vector3(0, -0.16, 0)), sL = cl(W1.copy(GL).sub(butt).dot(Y), 0.25, len - 0.33), sR = cl(W1.copy(G0).sub(butt).dot(Y), 0.03, sL - 0.2);   /* the fists slide along the handle to where the arms are (choke up when the hoop comes close) */
    const Rp = butt.clone().addScaledVector(Y, sR), Lp = butt.clone().addScaledVector(Y, sL);   /* the rear fist rides at the right hip (🕵 pc: never sunk into the tummy) */
    if(net){ net.visible = true; placeW(net, butt, aimQ(Y, mouth)); }
    res.hoopAt = H.clone(); res.wet = H.y < wy;
    const lean = [crouch ? 0.3 : 0.12, 0, 0, 0.05, beat === 3 && u > 0.4 ? 0.2 : crouch ? 0.15 : 0.05, beat === 4 ? 0.3 * Math.sin(u * Math.PI) : beat === 3 ? -0.2 * sm(u) : 0];
    Object.assign(res, reachB(A, Lp, Rp, lean, OPEN, OPEN, 0.09)); return res; }

  /* 📜 M.washi(A, screen, ph, {at, t, CH, dt}) — making washi paper (紙漉き): the bamboo screen (sukiketa) dipped in the pulp vat, then the signature rock side to side
     screen = origin at its middle, flat in its local xz, info.w = half width along x (default 0.2: the hands hold the two x ends), info.d = half depth along z (0.14)
     at = the pulp surface middle (world; default 0.42 m ahead at hip height) — the vat's rim must be below the hands
     ph: 0 hold it level over the vat · 1 DIP far edge first, scoop, come up level (r.dip) · 2 ROCK side to side ×3 (r.rock −1…1, r.sheet 0→0.6: the pulp spreads even) · 3 rock front-back, the water drains (r.drain, r.sheet → 1) · 4 lift it up and show the wet sheet (r.done)
     returns {beat, dip, rock, sheet, drain, drip, done, screenAt, L, R} */
  function washi(A, scr, ph, o){ o = o || {}; const t = o.t || 0, [beat, u] = bt(ph, 5), b = body0(A), F = frame(A), inf = scr && scr.userData.info || {}, w = inf.w || 0.2, d = inf.d || 0.14; pz(A, o, 'idle');
    const at = o.at ? o.at.clone() : HL(A, 0, b.hy + 0.08, b.sz + d + 0.2), res = {beat, dip: beat === 1 && u > 0.25 && u < 0.7, rock: 0, sheet: beat < 2 ? 0 : beat === 2 ? +(0.6 * sm(u)).toFixed(2) : beat === 3 ? +(0.6 + 0.4 * sm(u)).toFixed(2) : 1, drain: beat === 3, drip: beat === 3 ? 1 : beat === 4 ? +(1 - u).toFixed(2) : 0, done: beat === 4 && u > 0.5};
    let C = at.clone().setY(at.y + 0.12), pitch = 0, roll = 0, slide = 0;   /* pitch > 0 = the far edge goes down · roll > 0 = the left end goes down */
    if(beat === 0){ C.y += Math.sin(t * 2) * 0.004; pitch = 0.05; }
    else if(beat === 1){ const a = sm(seg(u, 0, 0.3)), dn = Math.sin(seg(u, 0.15, 0.85) * Math.PI), lv = sm(seg(u, 0.45, 0.85)); pitch = mix(0.05, 0.55, a) * (1 - lv); C.y = at.y + 0.12 - dn * 0.15; C.addScaledVector(F.f, dn * 0.04); }
    else if(beat === 2){ const r = Math.sin(u * Math.PI * 6) * (0.4 + 0.6 * Math.sin(Math.min(1, u * 1.4) * Math.PI / 2)); roll = r * 0.13; slide = r * 0.035; C.y = at.y + 0.035; res.rock = +r.toFixed(2); }
    else if(beat === 3){ const r = Math.sin(u * Math.PI * 4) * (1 - u * 0.6); pitch = r * 0.1; C.y = at.y + 0.035 + sm(u) * 0.08; C.addScaledVector(F.f, r * 0.025); }
    else { const k = sm(seg(u, 0, 0.6)); C = at.clone().setY(at.y + 0.115).lerp(HL(A, 0, b.sy - 0.02, b.sz + d + 0.14), k); pitch = -0.55 * k; }   /* tip it toward the face: here is my sheet */
    C.addScaledVector(F.l, slide);
    const q = QW.setFromEuler(E2.set(pitch, A.root.rotation.y, roll, 'YXZ')).clone(); if(scr){ scr.visible = true; placeW(scr, C, q); }
    const X = new T.Vector3(1, 0, 0).applyQuaternion(q), Z = new T.Vector3(0, 0, 1).applyQuaternion(q);   /* screen +x = the hero's left */
    const Lp = C.clone().addScaledVector(X, w + 0.01).addScaledVector(Z, -d * 0.45), Rp = C.clone().addScaledVector(X, -w - 0.01).addScaledVector(Z, -d * 0.45);
    const lean = [0.15 + (beat === 1 ? 0.1 : 0), 0, roll * 0.5, 0.05, -0.05 - (beat === 4 ? 0.12 * sm(u) : 0), 0]; res.screenAt = C.clone();
    Object.assign(res, reachB(A, Lp, Rp, lean, [0.15, 0, 0], [0.15, 0, 0], 0.06)); return res; }

  /* ================= 🐘 Pudding (driver = the trunklet P; with the Tripo .glb pass o.B = PUD.bones() + o.hold = Pudding's group and call AFTER PUD.sync) =================
     the trunk is bent bone by bone (a[i] radians each, + = curl UP / toward her forehead, − = down / under) — on the .glb in WORLD space about her side axis (the Tripo bones' own axes differ), on the trunklet on its own joints
     the tip = past the last trunk bone; things held in the trunk sit there */
  const SIDE2 = new T.Vector3();
  function trunkCurl(P, o, a){ const B = o.B; if(B && B.trunk1 && o.hold){ o.hold.updateMatrixWorld(true); SIDE2.set(1, 0, 0).transformDirection(o.hold.matrixWorld);
      for(let i = 0; i < 4; i++){ const bn = B['trunk' + (i + 1)]; if(!bn) continue; QS.setFromAxisAngle(SIDE2, -a[i]); turnW(bn, QS); } }
    else for(let i = 0; i < 4; i++){ const j = P.J['trunk' + (i + 1)]; if(j){ j.rotation.x = -a[i]; j.updateMatrixWorld(true); } } }
  function trunkTip(P, o, v){ const B = o.B && o.B.trunk4 ? o.B : null, j4 = B ? B.trunk4 : P.J.trunk4, j3 = B ? B.trunk3 : P.J.trunk3; j4.updateMatrixWorld(true);
    const p4 = j4.getWorldPosition(v || new T.Vector3()), p3 = j3.getWorldPosition(W3); return p4.addScaledVector(p4.clone().sub(p3), B ? 0.9 : 0.7); }
  /* ease the driver's body joints toward targets {joint: [x, y, z]} (left after CH.petPose, which grounds her) */
  const pjoin = (P, tg, dt) => { const k = 1 - Math.exp(-(dt || 1 / 60) * 14); for(const n in tg){ const r = P.J[n] && P.J[n].rotation; if(!r) continue; const g = tg[n]; r.x += (g[0] - r.x) * k; r.y += (g[1] - r.y) * k; r.z += (g[2] - r.z) * k; } };
  const pz2 = (P, o, name) => { if(o.CH) o.CH.petPose(P, name, o.t || 0, o.dt || 1 / 60); };
  /* the point in front of her that her root faces (+z), world */
  const PL = (P, o, x, y, z) => (o.hold || P.root).localToWorld(new T.Vector3(x, y, z));

  /* 🐘🪨 M.pudStone(P, stone, ph, {from, at, B, hold, t, CH, dt}) — Pudding helps mend the wall: the trunk wraps a stone, lifts it, carries it, sets it in the notch, then pats it home with the trunk tip
     from = where the stone lies (world bottom centre; default just in front of her) · at = the notch (world; default ahead at her chest height) · stone = same contract as stoneLift (origin = bottom centre)
     ph: 0 sniff + wrap (trunk down and around it) · 1 LIFT (r.strain: back legs brace, body leans back, the stone rises under the curl) · 2 carry (loop this beat while she walks)
         3 reach + set it in (r.thud at 0.8) · 4 two trunk pats on the stone (r.nudge 1, 2), then trunk up, a proud toot (r.toot at 0.75)
     returns {beat, strain, thud, nudge, toot, tip, stoneAt} */
  function pudStone(P, stone, ph, o){ o = o || {}; const t = o.t || 0, dt = o.dt || 1 / 60, [beat, u] = bt(ph, 5), S = stoneSz(stone); pz2(P, o, 'idle');
    const res = {beat, strain: beat === 1, thud: beat === 3 && u > 0.78 && u < 0.92, nudge: 0, toot: beat === 4 && u > 0.72 && u < 0.85};
    let a, tg = {}, C = null;
    if(beat === 0){ const k = sm(u); a = [-0.5 * k - 0.2, -0.3 * k, 0.15 * k, 0.6 * k]; tg = {head: [0.3 * k, 0, 0], body: [0.08 * k, 0, 0], earL: [0, -0.3, 0], earR: [0, 0.3, 0]}; }
    else if(beat === 1){ const k = sm(seg(u, 0.1, 1)), s = shake(t, 0.02); a = [mix(-0.7, 0.25, k), mix(-0.3, 0.45, k), mix(0.15, 0.7, k), mix(0.6, 1.1, k)]; tg = {head: [mix(0.3, -0.15, k) + s, 0, 0], body: [-0.12 * k, 0, s * 0.5], legBL: [0.25 * k, 0, 0], legBR: [0.25 * k, 0, 0], kneeBL: [0.35 * k, 0, 0], kneeBR: [0.35 * k, 0, 0], earL: [0, -0.5, 0], earR: [0, 0.5, 0], tail: [0.4 * k, 0, 0]}; }
    else if(beat === 2){ const sw = Math.sin(t * 3.4) * 0.04; a = [0.25, 0.45 + sw, 0.7, 1.1]; tg = {head: [-0.15, sw, 0], body: [-0.08, 0, 0], earL: [0, -0.4, 0], earR: [0, 0.4, 0]}; }
    else if(beat === 3){ const k = sm(seg(u, 0, 0.8)); a = [mix(0.25, 0.5, k), mix(0.45, 0.45, k), mix(0.7, 0.25, k), mix(1.1, 0.15, k)]; tg = {head: [mix(-0.15, 0.05, k), 0, 0], body: [0.06 * k, 0, 0], earL: [0, -0.4, 0], earR: [0, 0.4, 0]}; }   /* the trunk straightens out forward to the notch */
    else { const pp = seg(u, 0, 0.6) * 2, nd = Math.max(0, Math.sin((pp % 1) * Math.PI)) * (u < 0.6 ? 1 : 0), up = sm(seg(u, 0.55, 0.8)); res.nudge = nd > 0.9 ? (pp < 1 ? 1 : 2) : 0;
      a = [mix(0.5, 0.55, up), mix(0.45, 0.65, up), mix(0.25 + 0.35 * nd, 0.7, up), mix(0.15 + 0.5 * nd, 0.6, up)]; tg = {head: [0.08 * nd - 0.2 * up, 0, 0], body: [0.05 * nd, 0, 0], earL: [0, -0.3 - 0.6 * up, 0], earR: [0, 0.3 + 0.6 * up, 0], tail: [0.3 * up, 0, Math.sin(t * 9) * 0.4 * up]}; }
    pjoin(P, tg, dt); (o.hold || P.root).updateMatrixWorld(true); trunkCurl(P, o, a);
    const tip = trunkTip(P, o), from = o.from ? o.from.clone() : PL(P, o, 0, 0, 0.62), at = o.at ? o.at.clone() : PL(P, o, 0, 0.3, 0.72);
    const held = tip.clone().setY(tip.y - S.h * 0.75);   /* the curl cradles it from below */
    if(beat === 0) C = from.clone();
    else if(beat === 1) C = from.clone().lerp(held, sm(seg(u, 0.2, 1)));
    else if(beat === 2) C = held;
    else if(beat === 3){ const k = sm(seg(u, 0, 0.8)); C = held.clone().lerp(at, k); }
    else C = at.clone();
    if(stone){ stone.visible = true; placeW(stone, C, QW.setFromEuler(E2.set(0, (o.hold || P.root).rotation.y, beat === 1 ? shake(t, 0.02) : 0))); }
    res.tip = tip; res.stoneAt = C.clone(); return res; }

  /* 🐘💦 M.pudSplash(P, ph, {water, B, hold, t, CH, dt}) — Pudding in a flooded paddy: stomp-stomp (front feet), a trunk dunk, a FOUNTAIN over her own back, then the happy ear-flap shake
     water = the water y (world; default her knee height) · loops cleanly beat 4 → 0
     ph: 0 front-left stomp (r.stomp 'L' at 0.6) · 1 front-right stomp (r.stomp 'R') · 2 trunk dunk + suck, then the FOUNTAIN up and back over her (r.fountain 0–1, r.spout = the tip, aim up) · 3 rain on her back, eyes shut, wiggle (r.rain) · 4 ear flap + tail wag + little hop (r.hop, r.lift = metres up)
     returns {beat, stomp, foot, fountain, spout, rain, hop} */
  function pudSplash(P, ph, o){ o = o || {}; const t = o.t || 0, dt = o.dt || 1 / 60, [beat, u] = bt(ph, 5); pz2(P, o, 'idle');
    const res = {beat, stomp: null, fountain: 0, rain: beat === 3, hop: beat === 4 && u > 0.35 && u < 0.6}; let a = [0.1, 0.15, 0.2, 0.2], tg = {};
    if(beat <= 1){ const n = beat ? 'FR' : 'FL', up = Math.sin(seg(u, 0, 0.6) * Math.PI); tg['leg' + n] = [-1.15 * up, 0, 0]; tg['knee' + n] = [-1.3 * up, 0, 0]; tg.body = [-0.18 * up, 0, (beat ? 1 : -1) * 0.1 * up]; tg.head = [-0.1 * up, 0, 0];
      tg.earL = [0, -0.25 - 0.3 * up, 0]; tg.earR = [0, 0.25 + 0.3 * up, 0]; a = [0.2 + up * 0.4, 0.25 + up * 0.2, 0.2, 0.2]; if(u >= 0.6 && u < 0.75){ res.stomp = beat ? 'R' : 'L'; res.foot = P.J['knee' + n].getWorldPosition(new T.Vector3()).setY(o.water == null ? P.J['knee' + n].getWorldPosition(W3).y : o.water); } }
    else if(beat === 2){ const dk = sm(seg(u, 0, 0.3)) * (1 - sm(seg(u, 0.35, 0.55))), fu = sm(seg(u, 0.4, 0.75)); a = [mix(-0.6 * dk, 0.9, fu), mix(-0.3 * dk, 0.9, fu), mix(0.1, 0.8, fu), mix(0.2, 0.5, fu)];
      tg = {head: [0.3 * dk - 0.35 * fu, 0, 0], body: [0.08 * dk - 0.12 * fu, 0, 0], earL: [0, -0.3, 0], earR: [0, 0.3, 0]}; res.fountain = +(u > 0.55 ? sm(seg(u, 0.55, 0.8)) : 0).toFixed(2); }
    else if(beat === 3){ const w = Math.sin(t * 14) * 0.08; a = [0.9, 0.9, 0.8, 0.5 + w]; tg = {head: [-0.3, 0, w], body: [-0.1, 0, w * 0.6], earL: [0, -0.15, 0], earR: [0, 0.15, 0], tail: [0.5, 0, w * 4]}; res.fountain = +(1 - sm(u)).toFixed(2); }
    else { const fl = Math.sin(t * 16); a = [0.3, 0.4, 0.4, 0.35]; tg = {head: [-0.05, Math.sin(t * 7) * 0.12, 0], earL: [0, -0.4 - fl * 0.5, 0], earR: [0, 0.4 + fl * 0.5, 0], tail: [0.4, 0, Math.sin(t * 12) * 0.6], body: [0, 0, Math.sin(t * 8) * 0.05]};
      res.lift = res.hop ? +(Math.sin(seg(u, 0.35, 0.6) * Math.PI) * 0.05).toFixed(3) : 0; if(o.CH) P.root.position.y = (P.gY || 0) + res.lift; }   /* the hop (without o.CH: add r.lift to her y yourself) */
    pjoin(P, tg, dt); (o.hold || P.root).updateMatrixWorld(true); trunkCurl(P, o, a); if(res.fountain > 0) res.spout = trunkTip(P, o);
    return res; }

  /* 🐘🏮 M.pudLantern(P, lantern, t, {k, v, B, hold, dt}) — lantern night: Pudding carries a paper lantern hanging from her raised trunk tip (an S-curve: up, then forward)
     lantern = origin at its hanging ring, the body hangs down −y · k 0–1 = raise / lower (0 = trunk down, the lantern sits on the ground in front) · v = her walk speed (m/s: the lantern swings more)
     loop every frame (after CH.petPose 'idle' / 'walk' + PUD.sync) · returns {tip, ring (world point of the ring), swing} */
  function pudLantern(P, lan, t, o){ o = o || {}; const k = o.k == null ? 1 : cl(o.k, 0, 1), v = Math.min(1.5, o.v || 0), bob = Math.sin(t * 2.1) * 0.04;
    const a = [mix(-0.2, 0.7, k), mix(-0.1, 0.8, k) + bob, mix(0.1, -0.1, k), mix(0.2, -0.45, k) - bob];   /* up from the face, then the tip bends forward: a shepherd's crook */
    pjoin(P, {head: [-0.12 * k, 0, 0], earL: [0, -0.35, 0], earR: [0, 0.35, 0]}, o.dt); (o.hold || P.root).updateMatrixWorld(true); trunkCurl(P, o, a);
    const tip = trunkTip(P, o), sw = (Math.sin(t * 2.6) * 0.08 + Math.sin(t * 1.3) * 0.04) * (0.4 + v);
    if(lan){ lan.visible = true; const g = k < 0.15 ? PL(P, o, 0, 0, 0.6).setY(PL(P, o, 0, 0, 0).y + (lan.userData.info && lan.userData.info.h || 0.22)) : tip; const yaw = (o.hold || P.root).rotation.y;
      placeW(lan, k < 0.15 ? g.lerp(tip, k / 0.15) : tip, QW.setFromEuler(E2.set(sw, yaw, Math.sin(t * 1.9) * 0.06 * (0.4 + v), 'YXZ'))); }
    return {tip, ring: tip.clone(), swing: +sw.toFixed(3)}; }

  /* 🐘🛶 M.pudRaft(P, raft, t, {u, B, hold, CH, dt}) — Pudding rides Grandma Noi's raft (fm-raft1) to Cherry Mountain: she sits on the deck near the bow, trunk up sniffing the new air, ears flapping in the wind
     raft = fm-raft1 (bow +x, info.deck = deck height) · u = the arrival glide 0–1 (≥ 0.8 she stands up, trunk high, excited; at 1 r.hop = she jumps to the pier) · o.hold = her group: moved onto the deck (the game skips its own follow while riding)
     returns {at (world deck spot), stand, hop} */
  function pudRaft(P, raft, t, o){ o = o || {}; const u = o.u == null ? 0 : cl(o.u, 0, 1), dt = o.dt || 1 / 60, stand = u >= 0.8, H = o.hold || P.root;
    pz2(P, o, stand ? 'idle' : 'sit'); const res = {stand, hop: u >= 1};
    if(raft){ raft.updateMatrixWorld(true); const inf = raft.userData.info || {}, deck = inf.deck == null ? 0.2 : inf.deck; const px = inf.pud ? inf.pud[0] : 0.9, at = raft.localToWorld(new T.Vector3(px, deck, 0.05));   /* ❄️ av-farm10a: info.pud = Pudding's own seat (the reed boat: behind the mast) */
      if(H.parent){ H.parent.updateMatrixWorld(true); M5.copy(H.parent.matrixWorld).invert(); at.applyMatrix4(M5); }
      H.position.copy(at); raft.getWorldQuaternion(Q1); E1.setFromQuaternion(Q1, 'YXZ'); H.rotation.y = E1.y + Math.PI / 2;   /* face the bow (+x) */
      res.at = raft.localToWorld(new T.Vector3(px, deck, 0.05)); }
    const look = stand ? Math.sin(t * 5) * 0.25 : Math.sin(t * 0.7) * 0.45 * (u > 0.4 ? 1 : 0.5), wind = Math.sin(t * 9) * 0.25, ex = stand ? 0.4 : 0;
    pjoin(P, {head: [-0.15 - ex * 0.3, look, 0], earL: [0, -0.55 - wind - ex, 0], earR: [0, 0.55 + wind * 0.8 + ex, 0], tail: [0.2, 0, Math.sin(t * (stand ? 12 : 3)) * 0.4]}, dt); H.updateMatrixWorld(true);
    const sn = Math.sin(t * 2.4) * 0.12;   /* sniff, sniff: the tip wiggles up into the wind */
    trunkCurl(P, o, [0.6 + ex * 0.2, 0.7 + ex * 0.2, 0.55 + sn, 0.35 - sn]); return res; }
  return {grip, row, stroke, pudSwim, pudSnorkel, poleBend, castNet, netShape, NET, spinA, trapSet, trapLift, liftNet, netSag, plunge, BEATS, rope, look, poke, cut, tie, crabSet, crabLift,
    stoneLift, stoneFit, paddyWade, tamo, washi, pudStone, pudSplash, pudLantern, pudRaft, trunkCurl, trunkTip}; }};
