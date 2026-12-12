
window.NogSwipe = (() => {
  const CH = {hard: 1 / 3, extreme: 1 / 2, hardcore: 1};   /* chance a hole gets a raid (seeded per hole → the same for every player) */
  const BEAT = {hard: {rustle: 700, peek: 400, dash: 1400}, extreme: {rustle: 550, peek: 400, dash: 1100}, hardcore: {rustle: 450, peek: 400, dash: 900}};
  const BOTSHOO = {hard: 0.7, extreme: 0.55, hardcore: 0.4};   /* 🤖 robots shoo him this often (some miss — funny) */
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const raidOn = (seed, level, holeNo) => !!CH[level] && hash(seed | 0, (holeNo | 0) + 77) < CH[level];
  /* two hay bales by the green (Knot's old farm field): left + right of the green, a step past the fringe, never in sand */
  function spots(H){ const g = H.green, out = []; [-1, 1].forEach(s => { let q = {x: g.x + 1.5, y: g.y + s * (g.r + 3.4)};
    for(let k = 0; k < 6 && H.surf(q.x, q.y) === 'sand'; k++) q = {x: q.x, y: q.y + s * 1.5}; out.push(q); }); return out; }
  /* a worse DRY spot 7–13 m away: rough first, then fringe · never sand / water / deep / out / tee */
  function dropSpot(H, b, seed){ const R = r => hash(seed | 0, r), c = [];
    for(let i = 0; i < 24; i++){ const a = i / 24 * Math.PI * 2 + R(i) * 0.2, d = 7 + R(i + 40) * 6, q = {x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d}, s = H.surf(q.x, q.y);
      if(H.out(q.x, q.y) || !['rough', 'fringe'].includes(s)) continue; c.push({q, k: (s === 'rough' ? 0 : 10) + R(i + 90)}); }
    c.sort((u, v) => u.k - v.k); return c.length ? c[0].q : {x: b.x, y: b.y}; }
  /* ☀️ Swipe's hour: warm low sun, lavender bounce, an orange sky — ⚡ Hard+ holes */
  let D0 = null;
  function hour(K, wrap, on){ const T = K.T; if(!D0) D0 = {sc: K.sun.color.getHex(), si: K.sun.intensity, sp: K.sun.position.clone(), hc: K.hemi.color.getHex(), hg: K.hemi.groundColor.getHex(), hi: K.hemi.intensity};
    if(on){ K.sun.color.set(0xFFD0A0); K.sun.intensity = 2.45; K.sun.position.set(-12, 7, 6); K.hemi.color.set(0xF2EEFF); K.hemi.groundColor.set(0x9C8FB4); K.hemi.intensity = 1.15;
      wrap.style.background = 'linear-gradient(#F59A62 0%,#FFC98E 38%,#FFE9B8 58%,#9DBF6C 100%)'; wrap.classList.add('sw-hour');
      if(K.Bld && K.Bld.bake) try { K.Bld.bake(new T.Vector3(-0.72, 0.5, 0.48), 0xE6E0FF, 0xC8A8B8, {sunK: 0.46}); } catch(e){} }
    else { K.sun.color.setHex(D0.sc); K.sun.intensity = D0.si; K.sun.position.copy(D0.sp); K.hemi.color.setHex(D0.hc); K.hemi.groundColor.setHex(D0.hg); K.hemi.intensity = D0.hi;
      wrap.style.background = ''; wrap.classList.remove('sw-hour'); if(K.Bld && K.Bld.bake) try { K.Bld.bake(new T.Vector3(-0.42, 0.78, 0.46), 0xDDE7FF, 0xD8B89A, {sunK: 0.42}); } catch(e){} } }

  /* 🦝 the actor: 🧊 pool gf-swipe1 when 3DKit has it · until then Paintpult's pp-smudge1 stands in (look test only) */
  function actor(X){ const TP = window.ThreeProps; let o = null;
    if(TP) for(const code of ['gf-swipe1', 'pp-smudge1']) try { o = TP.make(X.K).make(code, {seed: 3, coat: false, putter: true}); if(o){ o.userData.code = code; break; } } catch(e){ o = null; }
    if(!o){ const T = X.T; o = new T.Group(); const m = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), new T.MeshLambertMaterial({color: 0x8E8A93})); m.position.y = 0.35; o.add(m); }
    const g = new X.T.Group(), real = o.userData.code === 'gf-swipe1', s0 = real ? 1 : 0.62; g.add(o); o.scale.setScalar(s0); g.userData.body = o; g.userData.s0 = s0; g.userData.fz = real;   /* gf-swipe1 faces +z · the stand-in faces +x */ g.userData.parts = {}; o.traverse(c => { if(c.name) g.userData.parts[c.name] = c; }); return g; }
  const ST = {ph: '', n: 0};   /* 🧪 tests + look pictures: the raid's beat now */
  const ss = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const face = (T, o, from, to) => { const dx = to.x - from.x, dz = to.z - from.z; if(Math.hypot(dx, dz) > 1e-3) o.rotation.y = o.userData.fz ? Math.atan2(dx, dz) : Math.atan2(-dz, dx); };
  function frame(fn, ms, X){ return new Promise(res => { const t0 = performance.now(), sp = X.speed || 1; const tick = () => { if(!X.ok()){ res(false); return; } const u = clamp((performance.now() - t0) * sp / ms, 0, 1); if(fn(u) === 'stop'){ res('stop'); return; } if(u >= 1) res(true); else requestAnimationFrame(tick); }; tick(); }); }
  function paw(X, at, rot){ const TP = window.ThreeProps; let m = null; try { m = TP && TP.make(X.K).make('pp-paw1', {seed: 1}); } catch(e){ m = null; }
    if(!m){ m = new X.T.Mesh(new X.T.CylinderGeometry(0.1, 0.1, 0.02, 10), new X.T.MeshBasicMaterial({color: 0x3A2F2A})); } m.position.copy(at); m.position.y = 0.1; m.rotation.y = rot; m.scale.setScalar(0.8); X.scene.add(m); return m; }

  /* the raid (pitch §2): ① rustle → ② peek → ③ dash (tap window) → ④a shoo | ④b grab · X from NogshotField · o {level, auto: 'shoo'|'grab'|null, bot} */
  async function raid(X, p, o){ const T = X.T, lvl = BEAT[o.level] ? o.level : 'hard', B = BEAT[lvl], b0 = X.ball(), sp = spots(X.H), seed = (X.H.seed | 0) * 7 + (o.holeNo | 0);
    const hide = sp.map(q => ({q, d: Math.hypot(q.x - b0.x, q.y - b0.y)})).sort((u, v) => u.d - v.d)[0].q, bale = X.bale(hide);
    const hv = X.v3(hide.x, hide.y), bv = X.v3(b0.x, b0.y), mid = hv.clone().lerp(bv, 0.5), tee = X.v3(X.H.tee ? X.H.tee.x : 0, X.H.tee ? X.H.tee.y : 0), back = tee.clone().sub(mid).setY(0).normalize();
    const side = new T.Vector3(-back.z, 0, back.x), toB = bv.clone().sub(hv).setY(0).normalize(), UP = new T.Vector3(0, 1, 0);
    /* 📷 portrait-safe framing: ①② a close look at the hay bale (from the ball's side) · ③④ from just behind the ball, looking back at Swipe as he comes (he runs AT the camera = easy to tap) */
    const camBale = () => X.cam(hv.clone().addScaledVector(toB, 5.2).addScaledVector(side, 0.8).addScaledVector(UP, 1.9), hv.clone().addScaledVector(UP, 0.45), true);   /* a cut to the bale */
    const camBall = q => { const g = Math.max(1.5, q.distanceTo(bv)); X.cam(bv.clone().addScaledVector(toB, 2.4 + g * 0.18).addScaledVector(side, 0.6).addScaledVector(UP, 1.25 + g * 0.08), q.clone().lerp(bv, 0.35).addScaledVector(UP, 0.3)); };
    camBale();
    const A = actor(X), body = A.userData.body, behind = hv.clone().addScaledVector(bv.clone().sub(hv).setY(0).normalize(), -0.9); A.position.copy(behind); A.position.y = 0; face(T, A, hv, bv); A.visible = false; X.scene.add(A); ST.A = A; ST.hv = hv; ST.bv = bv; ST.bale = bale;
    const ring = document.createElement('div'); ring.className = 'sw-ring'; ring.innerHTML = '<b>TAP!</b>'; X.wrap.appendChild(ring); const paws = [];
    const place = () => { const q = A.position.clone().add(new T.Vector3(0, 0.35, 0)), s = X.project(q); ring.style.left = s.x + 'px'; ring.style.top = s.y + 'px'; };
    let tapped = false, live = false, autoAt = o.auto === 'shoo' ? 0.45 : o.bot ? (hash(seed, 5) < (BOTSHOO[lvl] || 0.6) ? 0.3 + hash(seed, 6) * 0.5 : 9) : 9;
    const onTap = e => { if(!live || tapped) return; const r = X.wrap.getBoundingClientRect(), s = X.project(A.position.clone().add(new T.Vector3(0, 0.35, 0)));
      if(Math.hypot(e.clientX - r.left - s.x, e.clientY - r.top - s.y) <= 64){ tapped = true; e.stopPropagation(); e.preventDefault(); } };
    X.wrap.addEventListener('pointerdown', onTap, true);
    const done = r => { ST.ph = r ? 'done-' + r : ''; ST.last = r; live = false; ring.remove(); X.wrap.removeEventListener('pointerdown', onTap, true); setTimeout(() => { X.scene.remove(A); paws.forEach(m => X.scene.remove(m)); }, 1600 / (X.speed || 1)); return r; };
    /* ① rustle: the hay bale shakes, bits of hay pop */
    ST.n++; ST.ph = 'rustle'; X.noggy(''); if(X.quiet) X.quiet(); await frame(u => { if(bale){ bale.rotation.z = Math.sin(u * 40) * 0.06 * (1 - u * 0.3); bale.position.y = Math.abs(Math.sin(u * 30)) * 0.05; } }, B.rustle, X);
    if(bale){ bale.rotation.z = 0; bale.position.y = 0; } X.burst('grass', hv.clone().add(new T.Vector3(0, 0.8, 0)), 10); if(!X.ok()) return done(null);
    /* ② peek: two shining eyes + the mask slide out beside the bale */
    ST.ph = 'peek'; A.visible = true; const peekTo = hv.clone().addScaledVector(side, 0.9); X.noggy('Psst! Swipe!'); live = true; ring.classList.add('on'); ring.style.setProperty('--sp', '.6s');
    await frame(u => { A.position.lerpVectors(behind, peekTo, ss(u)); A.position.y = 0; body.rotation.z = Math.sin(u * 9) * 0.12; if(A.userData.parts.head) A.userData.parts.head.rotation.y = Math.sin(u * 7) * 0.5; place(); if(tapped) return 'stop'; }, B.peek, X);
    /* ③ dash on a paw-print line to the ball (the tap window stays open) */
    ST.ph = 'dash'; camBall(A.position); const from = A.position.clone(), to = bv.clone().addScaledVector(bv.clone().sub(from).setY(0).normalize(), -0.28); face(T, A, from, to); let lastPaw = from.clone(), pawS = 1;
    if(!tapped) await frame(u => { const k = ss(u) * 0.85 + u * 0.15; A.position.lerpVectors(from, to, Math.min(1, k)); camBall(A.position); A.position.y = Math.abs(Math.sin(u * 26)) * 0.08; if(A.userData.fz) body.rotation.x = 0.16 + Math.sin(u * 26) * 0.06; else body.rotation.z = -0.18 + Math.sin(u * 26) * 0.08;
      const P = A.userData.parts, tl = P.tail; if(tl) tl.rotation[A.userData.fz ? 'y' : 'x'] = Math.sin(u * 30) * 0.35; if(P.armL) P.armL.rotation.x = Math.sin(u * 26) * 0.7; if(P.armR) P.armR.rotation.x = -Math.sin(u * 26) * 0.7; if(P.head) P.head.rotation.z = Math.sin(u * 13) * 0.08;
      if(A.position.distanceTo(lastPaw) > 0.42){ const sd = new T.Vector3().subVectors(to, from).normalize(), nn = new T.Vector3(-sd.z, 0, sd.x); paws.push(paw(X, A.position.clone().addScaledVector(nn, 0.09 * pawS), Math.atan2(sd.x, sd.z))); pawS = -pawS; lastPaw.copy(A.position); }
      ring.style.setProperty('--sp', (0.6 - u * 0.4).toFixed(2) + 's'); place(); if(u >= autoAt) tapped = true; if(tapped) return 'stop'; }, B.dash, X);
    if(!X.ok()) return done(null);
    if(tapped){ /* ④a shoo: squash-jump "eek!", tumble, scurry back behind the bale */
      ST.ph = 'shoo'; live = false; ring.classList.remove('on'); X.pose('cheer'); X.say('🐾 Shooed!', 'Swipe ran off'); X.sound('shoo'); X.noggy('Ha! Off you go, Swipe!');
      const at = A.position.clone(); await frame(u => { const j = u < 0.3 ? u / 0.3 : 1; const s0 = A.userData.s0; body.scale.set(s0 * (1 + 0.25 * Math.sin(j * Math.PI)), s0 * (1 - 0.25 * Math.sin(j * Math.PI) + (u > 0.3 ? 0.2 * Math.sin((u - 0.3) / 0.7 * Math.PI) : 0)), s0);
        A.position.y = u > 0.3 ? Math.sin((u - 0.3) / 0.7 * Math.PI) * 0.7 : 0; const tb = u > 0.3 ? -(u - 0.3) / 0.7 * Math.PI * 2 : 0; if(A.userData.fz) body.rotation.x = tb; else body.rotation.z = tb; }, 500, X); body.rotation.z = 0; body.rotation.x = 0; body.scale.setScalar(A.userData.s0);
      face(T, A, at, behind); await frame(u => { A.position.lerpVectors(at, behind, ss(u)); A.position.y = Math.abs(Math.sin(u * 30)) * 0.06; }, 600, X); A.visible = false;
      return done('shoo'); }
    /* ④b grab: snatch, hold it up proudly, run to a worse dry spot, wash-splash, drop it, scamper home */
    ST.ph = 'grab'; live = false; ring.classList.remove('on'); const dz = dropSpot(X.H, b0, seed), dv = X.v3(dz.x, dz.y); ST.from = b0; ST.drop = dz; X.sound('grab'); X.noggy('Oh no — he grabbed it!');
    if(A.userData.fz) body.rotation.x = 0; const P2 = A.userData.parts; if(P2.armR) P2.armR.rotation.x = -2.6; if(P2.armL) P2.armL.rotation.x = 0;   /* ✋ the bare paw goes up with the ball, the gloved one keeps Knot’s putter */
    const hand = () => A.position.clone().add(new T.Vector3(0, A.userData.fz ? 0.86 : 0.95, 0));
    await frame(u => { if(!A.userData.fz) body.rotation.z = -0.3 * Math.sin(u * Math.PI); const h = hand(); X.ballAt(h.x, h.y * u + 0.08 * (1 - u), h.z); }, 450, X);
    await frame(u => { A.position.y = Math.abs(Math.sin(u * 12)) * 0.12; const h = hand(); X.ballAt(h.x, h.y, h.z); }, 500, X);
    ST.ph = 'run'; const p0 = A.position.clone(); p0.y = 0; face(T, A, p0, dv); const dd = dv.clone().sub(p0).setY(0), dl = dd.length(); dd.normalize(); const pp = new T.Vector3(-dd.z, 0, dd.x), cm = p0.clone().lerp(dv, 0.5);
    const camRun = q => X.cam(cm.clone().addScaledVector(pp, 6 + dl * 0.45).addScaledVector(dd, -1.5).addScaledVector(UP, 3 + dl * 0.12), q.clone().addScaledVector(UP, 0.3));   /* side-on: he runs across the screen */
    X.cam(cm.clone().addScaledVector(pp, 6 + dl * 0.45).addScaledVector(dd, -1.5).addScaledVector(UP, 3 + dl * 0.12), p0.clone().addScaledVector(UP, 0.3), true);
    await frame(u => { A.position.lerpVectors(p0, dv, ss(u)); camRun(A.position); A.position.y = Math.abs(Math.sin(u * 28)) * 0.08; const h = hand(); X.ballAt(h.x, h.y, h.z); }, 900 + p0.distanceTo(dv) * 40, X);
    X.burst('spark', dv.clone().add(new T.Vector3(0, 0.4, 0)), 14); X.setBall(dz.x, dz.y); X.noggy('He just wanted a look. Play it from there!');
    face(T, A, dv, behind); await frame(u => { A.position.lerpVectors(dv, behind, ss(u)); if(u < 0.5) camRun(A.position); A.position.y = Math.abs(Math.sin(u * 30)) * 0.06; }, 800, X); A.visible = false;
    p.ball = {x: dz.x, y: dz.y}; return done('grab'); }

  /* 🧺 HUD: a striped-tail tally — shooed (bright paws) + grabbed (grey paws) this round */
  const TAIL = '<svg viewBox="0 0 76 40"><path d="M4 30C14 10 40 4 70 12C62 22 40 34 4 30Z" fill="#B8B3BC" stroke="#23252B" stroke-width="3"/><path d="M22 14l6 16M38 9l5 19M54 9l3 15" stroke="#2A2233" stroke-width="7" stroke-linecap="round"/></svg>';
  const tally = T => '<div class="sw-tally" aria-label="Swipe shooed">' + TAIL + '<span>🐾 ' + (T.shoo || 0) + '</span>' + (T.grab ? '<span class="g">🐾 ' + T.grab + '</span>' : '') + '</div>';
  /* 🌳 Swipe's hollow willow log with flags poking out + one shining eye */
  const logSvg = '<svg viewBox="0 0 92 64"><path d="M6 50Q46 62 86 50L84 30Q46 20 8 30Z" fill="#8A6A48" stroke="#2E2219" stroke-width="3"/><ellipse cx="14" cy="40" rx="10" ry="12" fill="#2E2219"/><ellipse cx="14" cy="40" rx="6" ry="8" fill="#140E0A"/>' +
    '<circle cx="11" cy="38" r="2.2" fill="#FFF6C8"/><circle cx="17" cy="38" r="2.2" fill="#FFF6C8"/><path d="M30 34Q50 30 74 36" stroke="#6B4E33" stroke-width="2" fill="none"/>' +
    '<path d="M48 30V6" stroke="#EDEDED" stroke-width="2.4"/><path d="M48 7L62 11L48 15Z" fill="#E8524A" stroke="#2E2219" stroke-width="1.5"/><path d="M62 32V12" stroke="#EDEDED" stroke-width="2.4"/><path d="M62 13L74 16L62 20Z" fill="#FFD23F" stroke="#2E2219" stroke-width="1.5"/>' +
    '<circle cx="76" cy="44" r="4" fill="#F4F4F4" stroke="#2E2219" stroke-width="1.5"/><circle cx="34" cy="48" r="3.4" fill="#C9CED6" stroke="#2E2219" stroke-width="1.2"/></svg>';
  const FACE = '<svg class="face" viewBox="0 0 40 40"><circle cx="20" cy="22" r="15" fill="#9A96A0" stroke="#23252B" stroke-width="2.4"/><path d="M8 10l5 8M32 10l-5 8" stroke="#23252B" stroke-width="5" stroke-linecap="round"/><path d="M7 21Q20 14 33 21L31 26Q20 21 9 26Z" fill="#2A2233"/><circle cx="14" cy="22" r="2.6" fill="#fff"/><circle cx="26" cy="22" r="2.6" fill="#fff"/><ellipse cx="20" cy="30" rx="4" ry="3" fill="#E9E4DE"/><circle cx="20" cy="29" r="1.6" fill="#2A2233"/></svg>';
  const CAP = '<svg class="cap" viewBox="0 0 46 46"><path d="M23 2l4 4 5-2 2 5 5 1-1 5 4 4-4 4 1 5-5 1-2 5-5-2-4 4-4-4-5 2-2-5-5-1 1-5-4-4 4-4-1-5 5-1 2-5 5 2Z" fill="#D8A93A" stroke="#6B4A1A" stroke-width="2"/><circle cx="23" cy="23" r="11" fill="#E8524A" stroke="#6B1A14" stroke-width="2"/><text x="23" y="28" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF3C4" font-family="Fredoka,sans-serif">1st</text><path d="M23 2v-6" stroke="#8B8F94" stroke-width="2"/></svg>';
  const FLAG = '<svg viewBox="0 0 54 54"><path d="M14 50V6" stroke="#F4F4F4" stroke-width="3.4"/><path d="M15 7L44 15L15 24Z" fill="#E8524A" stroke="#23252B" stroke-width="2"/><text x="24" y="20" font-size="10" font-weight="800" fill="#fff" font-family="Fredoka,sans-serif">n</text><circle cx="14" cy="51" r="3" fill="#23252B"/></svg>';
  /* 🏁 the challenge scorecard: your strokes in pencil, his in muddy paw scrawl · win = a flag flies back · lose = a friendly "tomorrow?" */
  function card(o){ const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c])), win = o.you < o.swipe, tie = o.you === o.swipe;
    return '<div class="sw-card ' + (win ? 'win' : '') + '">' + CAP + '<div class="tt">🦝 Swipe’s challenge<small>Creek Willow · par ' + (o.par || 4) + '</small></div>' +
      '<div class="sw-row"><div>' + (o.avatar || '🙂') + '</div><div class="sw-who">' + esc(o.name || 'You') + '</div><div class="you">' + o.you + '</div></div>' +
      '<div class="sw-row"><div>' + FACE + '</div><div class="sw-who">Swipe</div><div class="his">' + o.swipe + '<i>🐾</i></div></div>' +
      (o.off ? '<div class="say">🔁 ' + o.off + ' extra putt' + (o.off === 1 ? '' : 's') + ' to break the tie</div>' : '') +
      '<div class="end">' + (win ? FLAG + '<div>He gives a flag back!<div class="say">Swipe: “Aww… you’re good. Play again tomorrow?”</div></div>' : tie ? '<div style="font-size:2rem">🔁</div><div>A tie!<div class="say">Swipe: “Again! Again! One more putt!”</div></div>' :
        '<div style="font-size:2rem">🕺</div><div>Swipe wins this time.<div class="say">Swipe: “Hee hee! Tomorrow, same place?”</div></div>') + '</div>' +
      (win && o.first ? '<div class="story">📜 Swipe tugs a red flag out of his stash log and hands it over, ears down. “You’re the first one who ever beat me! I… I just wanted somebody to play with. Bring back all 7 flags and I’ll give Grandpa Knot his putter back too.”</div>' : '') + '</div>'; }
  const panel = o => '<div class="sw-panel">' + logSvg + '<div><b>Swipe’s challenge</b><span>Beat Swipe on HIS hole, Creek Willow (par 4), and he gives a flag back.</span><div class="fl">🚩 Flags back: ' + ((o && o.beaten) || 0) + ' / 7</div></div></div>';
  /* 🌳 nog-r5b Swipe's challenge (pitch §4): Creek Willow = ONE fixed par 4 for everyone, drawn at 🐣 like the 🌟 Daily hole (each level keeps its own cup: 🌱 big · ⚡ small).
     It doglegs toward his creek: the creek runs behind the green (deep grass, out of play), his hollow willow stands on its bank, his stash log lies just past the green, mouth toward you.
     Swipe plays it as a 🤖 at YOUR level (E.bot(level)) with one cheeky one-handed swat of Knot's putter. No raids in his own challenge (he is busy playing). */
  const WILLOW = {seed: 5113, par: 4, world: 'meadow'};
  function willowSpots(H){ const g = H.green, deep = (x, y) => H.surf(x, y) === 'deep';
    let cx = g.x + g.r + 22; for(let k = 0; k < 30 && ![-9, -3, 3, 9].every(d => deep(cx, g.y + d)); k++) cx += 1.5;
    const creek = []; for(let i = -9; i <= 9; i++) creek.push({x: Math.round((cx + Math.sin(i * 0.8) * 1.4 - i * i * 0.1) * 10) / 10, y: Math.round((g.y + i * 6) * 10) / 10});
    let st = {x: g.x + g.r + 4.5, y: g.y - 3}; for(let k = 0; k < 8 && ['sand', 'green', 'fringe'].includes(H.surf(st.x, st.y)); k++) st = {x: st.x + 1, y: st.y - 1};
    /* rotations are three.js rotation.y: the willow's creek side (−x) faces the creek, its door (+z) faces the green line · the stash's mouth (+x) faces the tee */
    return {creek, willow: {x: cx - 4.5, y: g.y + 9, ry: -Math.PI / 2}, stash: {x: st.x, y: st.y, ry: -Math.PI / 2}}; }
  function willowHole(E, level){ const H = E.makeHole(WILLOW.seed, 'beginner', WILLOW.par), lv = E.LV[level]; if(lv && lv.cupR) H.cup.r = lv.cupR; H.willow = willowSpots(H); H.name = 'Creek Willow'; return H; }
  /* the putt-off on a tie ("Again! Again!"): the spot of YOUR last putt when it was on the green and not a tap-in, else a 3 m spot on the line from the green's front */
  function puttSpot(H, last){ if(last && H.surf(last.x, last.y) === 'green' && H.toCup(last) >= 1.2) return {x: last.x, y: last.y};
    const c = H.cup, a = Math.atan2(H.fair[H.fair.length - 2].y - c.y, H.fair[H.fair.length - 2].x - c.x); return {x: c.x + Math.cos(a) * 3, y: c.y + Math.sin(a) * 3}; }
  /* who won: fewer strokes · equal = a tie (putt-off) · a 🤖-carried ball (picked) counts its capped strokes as usual */
  const result = (you, swipe) => you < swipe ? 'win' : you > swipe ? 'lose' : 'tie';
  /* 🦝 Swipe as a golfer (Field): the same actor + a pose per beat · addr waggle → back (u = pull) wind-up → down swat → fin (free paw up) · cheer hop · sad tail droop */
  const golfer = (K, T) => actor({K, T});
  function pose(g, ph, u, t){ const P = g.userData.parts, b = g.userData.body; if(!P.armL) return;
    let arm = Math.sin(t * 1.6) * 0.05, armR = Math.sin(t * 1.6 + 1) * 0.08, lean = 0, hop = 0, head = 0, tail = Math.sin(t * 3) * 0.25;
    if(ph === 'addr'){ arm = Math.sin(t * 4) * 0.08; lean = 0.12; head = 0.25; }
    else if(ph === 'back'){ arm = 0.2 + clamp(u, 0, 1) * 1.1; armR = -0.4 * u; lean = 0.12; head = 0.25; }
    else if(ph === 'down'){ const k = Math.min(1, u / 0.22); arm = u < 0.22 ? 1.3 * (1 - k * k) : -1.1 * Math.min(1, (u - 0.22) / 0.3); lean = 0.12 - 0.12 * Math.min(1, u * 2); head = 0.25 - 0.3 * Math.min(1, u * 2); tail = Math.sin(u * 9) * 0.5; }
    else if(ph === 'fin'){ arm = -1.1; armR = -2.2; lean = -0.04; head = -0.1; tail = Math.sin(t * 8) * 0.4; }
    else if(ph === 'cheer'){ hop = Math.abs(Math.sin(t * 6)) * 0.14; arm = -2.4; armR = -2.6; tail = Math.sin(t * 14) * 0.6; }
    else if(ph === 'sad'){ arm = 0.1; head = 0.35; tail = -0.4; lean = 0.08; }
    P.armL.rotation.x = arm; if(P.armR) P.armR.rotation.x = armR; if(P.head) P.head.rotation.x = head; if(P.tail) P.tail.rotation.y = tail; b.rotation.x = lean; b.position.y = hop; }
  /* the setup chip line + Noggy's coach line by result */
  const sub = beaten => 'Beat Swipe on his hole · 🚩 ' + (beaten || 0) + '/7';
  return {ST, CH, BEAT, raidOn, spots, dropSpot, hour, raid, tally, card, panel, logSvg, WILLOW, willowSpots, willowHole, puttSpot, result, golfer, pose, sub, version: 'nog-r5b'};
})();
