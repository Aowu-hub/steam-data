
/* 🎞 AvMove3D — Avateer Animation chat (av-anim1): body moves for the 3D Avateer world, called by the 🧳 game AFTER CH.poseAvatar / CH.petPose each frame.
   Story: Grandma Noi taught you to row her old เรือพาย facing the bow, the Thai way: push the handles, lean in, the blades dig and the boat slides on.
   AvMove3D.make(T) → M
   M.grip(A, side 'L'|'R', worldPoint, {pole, roll}) = two-bone reach: shoulder + elbow bend so the fist closes on the point (elbow toward the pole)
   M.row(A, boat, {ph, k, turn, dt}) = one rowing frame: oars (oarL / oarR extras) + body lean + both fists on the handles. ph = the stroke clock (radians, keeps growing) · k 0–1 = how hard · turn −1…1 = one oar works more
       stroke beats: ① catch (blades drop in, chest forward a bit) · ② DRIVE (push the handles, lean in, blades sweep to the stern) · ③ release (wrists roll, blades flick out) · ④ recover (hands back to the chest, blades skim) · rest (k≈0) = oars flat, hands still on them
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
  return {grip, row, stroke, pudSwim, pudSnorkel}; }};
