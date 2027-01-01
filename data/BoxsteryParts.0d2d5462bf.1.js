
/* ---------- 🔐 one lock = a group on its side (local x = side's right, y = up, z = out) · moving parts carry userData.part ---------- */
/* 🔮 pb-gl1 the disc palette: brass by default, a theme's own (Glass Tech = chrome + neon) when its THEMES entry has disc */
const BX_BRASS = {face: '#F6E7C8', edge: '#9C6E1E', ink: '#4A2A18', hi: '#FCEBB8', mid: '#E2B65A', lo: '#A8771F', rim: '#7A5214', dark: '#3A2418', shine: 'rgba(255,246,214,.8)', red: '#7A2A18', key: '#B8873F', keyIn: '#F3E2BC'};
function bxDisc(){ const T = window.TH_DISC && TH_DISC(); return T || BX_BRASS; }
function numTex(txt){ const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), D = bxDisc();
  g.fillStyle = D.face; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = D.edge; g.stroke();
  g.fillStyle = D.ink; if(D.glow){ g.shadowColor = D.glow; g.shadowBlur = 8; } g.font = '700 54px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 48, 52);
  const t = new K.T.CanvasTexture(c); t.colorSpace = K.T.SRGBColorSpace; return t; }

/* ---------- ✨ pb-q1a QUALITY locks — the brass basics (helpers bq* live in Boxstery.html; BQ.on = not 🪶 Low, not ?bxq=0). Same part names + pivots as the plain locks, so every move / test is unchanged. ---------- */
function bqLock(l, r, base, mk, P){ const m = l.mod;
  if(m === 'slider' || m === 'bolt'){ bqSlider(l, r, base, mk, m === 'bolt'); return true; }
  if(m === 'dial' || m === 'safe'){ bqDial(l, r, base, mk, m === 'safe'); return true; }
  if(m === 'button'){ bqButton(r, base, mk); return true; }
  if(m === 'knob'){ bqKnob(r, base, mk); return true; }
  if(m === 'switch'){ bqSwitch(r, base, mk); return true; }
  if(m === 'levers'){ bqLevers(l, r, base, mk, P); return true; }   /* ✨ pb-q1b */
  if(m === 'gears'){ bqGears(l, r, base, mk, P); return true; }
  return false; }
const BQZ = [0, 0, 1];
/* ↔️ slider / 🔩 bolt: dark slot · 2 bevelled rails worn bright in the middle where the knob runs, a screw at each rail end · end stops · ✅ gem in a brass cup · arrow plate · knob = ribbed block (slider) or hex nut on a stem (bolt) */
function bqSlider(l, r, base, mk, bolt){ const {T, Bld, G: GE, M: MX} = K, w = r * 1.5, rub = x => Math.max(0, 1 - Math.abs(x) / (w * 0.5));
  base.add(GE.box, '#1E100A', MX(0, 0, 0.015, 0, 0, 0, w + 0.06, r * 0.36, 0.03));
  [-1, 1].forEach(s => { base.paintV(bqBev(w + 0.12, 0.06, 0.05, 0.016), bqBrass(WOOD.brass, {n: BQZ, rub}), MX(0, s * r * 0.26, 0.04));
    [-1, 1].forEach(e => bqScrew(base, e * (w * 0.5 + 0.02), s * r * 0.26, 0.066, 0.042, 0.4 + s * e)); });
  [-1, 1].forEach(e => base.paintV(bqBev(0.05, r * 0.4, 0.07, 0.015), bqBrass(WOOD.brassD, {n: BQZ}), MX(e * (w * 0.5 + 0.075), 0, 0.04)));
  base.paintV(bqTurn([[0, 0], [0.065, 0], [0.06, 0.03], [0, 0.035]]), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(w * 0.5 + 0.05, 0, 0.03));
  base.add(GE.ico1, '#3FBF6F', MX(w * 0.5 + 0.05, 0, 0.075, 0, 0, 0, 0.075, 0.075, 0.045));
  const ar = new T.Shape(); ar.moveTo(-0.07, 0.03); ar.lineTo(0.03, 0.03); ar.lineTo(0.03, 0.06); ar.lineTo(0.08, 0); ar.lineTo(0.03, -0.06); ar.lineTo(0.03, -0.03); ar.lineTo(-0.07, -0.03); ar.lineTo(-0.07, 0.03);
  base.paintV(new T.ExtrudeGeometry(ar, {depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1}), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(w * 0.25, -r * 0.5, 0.03));
  const b = new Bld();
  if(!bolt){ const k = r * 0.44; b.paintV(bqBev(k, k, 0.11, 0.03), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0.085));
    [-1, 0, 1].forEach(i => b.paintV(bqBev(0.022, k * 0.78, 0.03, 0.009), bqBrass('#C08E33', {n: BQZ, pat: 0}), MX(i * k * 0.26, 0, 0.145)));
    b.add(GE.box, WOOD.cream, MX(0, 0, 0.162, 0, 0, 0, k * 0.08, k * 0.66, 0.012)); mk('slider', b); }
  else { b.paintV(bqTurn([[0, 0], [0.045, 0], [0.042, 0.1], [0, 0.1]]), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, 0, 0.02));
    b.paintV(bqTurn([[0, 0], [r * 0.32, 0], [r * 0.32, 0.07], [r * 0.24, 0.085], [0, 0.085]], 6), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0.1));   /* 6 sides = a hex nut */
    b.add(GE.box, WOOD.cream, MX(0, r * 0.1, 0.188, 0, 0, 0, 0.04, r * 0.3, 0.012)); mk('knob', b); } }
/* 🎡 dial / 🔒 safe: lathe-turned bezel (raised lip) with one engraved tick per gem · 4 screws · cream enamel pointer on a brass mount · the turning plate: knurled rim (16 grooves), every gem in its own brass cup · hub with a screw slot (dial) or the domed red push button (safe) */
function bqDial(l, r, base, mk, safe){ const {T, Bld, G: GE, M: MX} = K, N = ENG.GEMS.length;
  base.paintV(bqTurn([[0, 0], [r * 0.98, 0], [r * 1.0, 0.03], [r * 0.97, 0.07], [r * 0.91, 0.075], [r * 0.86, 0.05], [r * 0.84, 0.02], [0, 0.02]], 20), bqBrass(WOOD.brass, {n: BQZ}), MX(0, 0, 0));
  for(let i = 0; i < N; i++){ const a = i / N * Math.PI * 2; base.add(GE.box, '#5A3A12', MX(-Math.sin(a) * r * 0.935, Math.cos(a) * r * 0.935, 0.072, 0, 0, a, 0.016, r * 0.07, 0.012)); }
  [0.25, 0.75, 1.25, 1.75].forEach(t => { const a = t * Math.PI; bqScrew(base, Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, 0.01, 0.045, a); });
  const pt = new T.Shape(); pt.moveTo(-0.075, 0.05); pt.lineTo(0.075, 0.05); pt.lineTo(0, -0.07); pt.lineTo(-0.075, 0.05);
  base.paintV(new T.ExtrudeGeometry(pt, {depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 1}), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, r * 1.02, 0.07));
  base.add(GE.prism, WOOD.cream, MX(0, r * 1.0, 0.105, 0, 0, Math.PI, 0.1, 0.09, 0.02));   /* the pointer keeps its bright cream enamel = reads at a glance */
  const b = new Bld(), R = r * 0.8;
  b.paintV(bqTurn([[0, 0.03], [R * 0.97, 0.03], [R, 0.06], [R * 0.98, 0.1], [R * 0.9, 0.105], [0, 0.1]], 16), bqBrass('#B8873F', {n: BQZ, pat: 0.93}), MX(0, 0, 0));
  for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2; b.add(GE.box, '#7A5216', MX(Math.cos(a) * R * 0.985, Math.sin(a) * R * 0.985, 0.068, 0, 0, a, 0.024, 0.018, 0.05)); }   /* knurl grooves cut INTO the rim */
  ENG.GEMS.forEach((c, i) => { const a = i / N * Math.PI * 2, x = -Math.sin(a) * r * 0.58, y = Math.cos(a) * r * 0.58;   /* 🐞 pb-r0b: -sin, the same gem order as the plain dial */
    b.paintV(bqTurn([[0.045, 0], [0.074, 0], [0.072, 0.03], [0.05, 0.025]], 6), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(x, y, 0.1));
    b.add(GE.ico1, c, MX(x, y, 0.125, 0, 0, 0, 0.11, 0.11, 0.065)); });
  if(!safe){ b.paintV(bqTurn([[0, 0], [r * 0.2, 0], [r * 0.21, 0.02], [r * 0.15, 0.05], [0, 0.058]], 10), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0.1));
    b.add(GE.box, '#3A2410', MX(0, 0, 0.156, 0, 0, 0.5, r * 0.26, 0.018, 0.01)); }
  mk('dial', b);
  if(safe){ const c = new Bld(); c.paintV(bqTurn([[0, 0], [r * 0.3, 0], [r * 0.3, 0.03], [r * 0.26, 0.05], [r * 0.2, 0.05]], 12), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, 0, 0.1));
    c.paintV(bqTurn([[0, 0], [r * 0.22, 0], [r * 0.23, 0.04], [r * 0.16, 0.08], [0, 0.09]], 12), bqEnamel(WOOD.red), MX(0, 0, 0.1)); mk('button', c); } }
/* 🔘 button: ringed brass bezel with 3 screws · domed red enamel cap with a soft sheen */
function bqButton(r, base, mk){ const {Bld, M: MX} = K;
  base.paintV(bqTurn([[0, 0], [r * 0.6, 0], [r * 0.62, 0.03], [r * 0.57, 0.06], [r * 0.48, 0.06], [r * 0.46, 0.03], [0, 0.03]], 16), bqBrass(WOOD.brass, {n: BQZ}), MX(0, 0, 0));
  [0.5, 1.83, 3.17].forEach(a => bqScrew(base, Math.cos(a + 1) * r * 0.53, Math.sin(a + 1) * r * 0.53, 0.05, 0.04, a));
  const b = new Bld(); b.paintV(bqTurn([[0, 0], [r * 0.41, 0], [r * 0.42, 0.06], [r * 0.37, 0.11], [r * 0.2, 0.135], [0, 0.14]], 14), bqEnamel(WOOD.red), MX(0, 0, 0.03)); mk('button', b); }
/* 🎛 knob: turned bezel with 4 cream enamel dots in brass cups · fluted brass cap (8 grooves) with a domed top + cream line */
function bqKnob(r, base, mk){ const {Bld, G: GE, M: MX} = K;
  base.paintV(bqTurn([[0, 0], [r * 0.65, 0], [r * 0.66, 0.025], [r * 0.6, 0.045], [0, 0.045]], 16), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, 0, 0));
  for(let i = 0; i < 4; i++){ const a = i * Math.PI / 2, x = Math.sin(a) * r * 0.55, y = Math.cos(a) * r * 0.55;
    base.paintV(bqTurn([[0.025, 0], [0.042, 0], [0.04, 0.025], [0.028, 0.02]], 6), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(x, y, 0.04)); base.add(GE.ico1, WOOD.cream, MX(x, y, 0.06, 0, 0, 0, 0.05, 0.05, 0.03)); }
  const b = new Bld(), R = r * 0.375;
  b.paintV(bqTurn([[0, 0], [0.045, 0], [0.045, 0.1], [0, 0.1]], 8), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, 0, 0.03));
  b.paintV(bqTurn([[0, 0], [R, 0], [R * 1.02, 0.07], [R * 0.85, 0.1], [0, 0.11]], 16), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0.115));
  for(let i = 0; i < 8; i++){ const a = (i + 0.5) / 8 * Math.PI * 2; b.add(GE.box, '#7A5216', MX(Math.cos(a) * R * 0.99, Math.sin(a) * R * 0.99, 0.15, 0, 0, a, 0.022, 0.03, 0.06)); }
  b.add(GE.box, WOOD.cream, MX(0, r * 0.15, 0.228, 0, 0, 0, 0.045, r * 0.38, 0.012)); mk('knob', b); }
/* 🎚 switch: soft-bevel brass plate with 4 screws, dark slot · green / red gems in cups · toggle = turned rod + cream ball */
function bqSwitch(r, base, mk){ const {T, Bld, G: GE, M: MX} = K;
  base.paintV(bqBev(r * 0.7, r * 0.95, 0.05, 0.02), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, 0, 0.03));
  base.add(GE.box, '#1E100A', MX(0, 0, 0.056, 0, 0, 0, r * 0.22, r * 0.62, 0.02));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => bqScrew(base, a * r * 0.27, c * r * 0.39, 0.055, 0.04, a * c));
  [[-1, '#3FBF6F'], [1, '#E5484D']].forEach(([s, col]) => { base.paintV(bqTurn([[0.03, 0], [0.05, 0], [0.048, 0.025], [0.034, 0.02]], 6), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, s * r * 0.78, 0.04)); base.add(GE.ico1, col, MX(0, s * r * 0.78, 0.06, 0, 0, 0, 0.07, 0.07, 0.04)); });
  const b = new Bld(); b.paintV(W.PR.rod(r * 0.62, 0.03, 8, 0.8), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0, Math.PI / 2, 0, 0));
  b.paintV(new T.SphereGeometry(0.08, 12, 8), bqEnamel(WOOD.cream), MX(0, 0, r * 0.68));
  const h = mk('switch', b); h.position.z = 0.06; }


/* ✨ pb-q1b shared bits for the rest of the locks: a soft-bevel brass rim with corner rivets · a turned brass cup / bezel · a turned enamel cap (buttons) · a bevelled painted block */
function bqRim(b, cx, cy, w, h, z, col){ const {M: MX} = K, t = 0.04;
  [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [w / 2, 0, t, h - t], [-w / 2, 0, t, h - t]].forEach(([dx, dy, sx, sy]) => b.paintV(bqBev(sx, sy, 0.045, 0.014), bqBrass(col || WOOD.brassD, {n: BQZ}), MX(cx + dx, cy + dy, z)));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => b.paintV(bqHead(0.05), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(cx + a * w / 2, cy + c * h / 2, z + 0.022))); }
function bqCup(b, rad, x, y, z, col, seg){ b.paintV(bqTurn([[rad * 0.72, 0], [rad, 0], [rad * 0.98, 0.03], [rad * 0.88, 0.045], [rad * 0.76, 0.04]], seg || 12), bqBrass(col || WOOD.brassD, {n: BQZ}), K.M(x, y, z)); }
function bqCap(b, col, rad, hgt, x, y, z, seg){ b.paintV(bqTurn([[0, 0], [rad, 0], [rad * 1.02, hgt * 0.45], [rad * 0.86, hgt * 0.85], [rad * 0.45, hgt], [0, hgt]], seg || 12), bqEnamel(col), K.M(x, y, z)); }
function bqBlock(b, w, h, d, r, paint, x, y, z, rz){ b.paintV(bqBev(w, h, d, r), paint, K.M(x, y, z, 0, 0, rz || 0)); }

/* ✨ pb-q1c shared bits: an upright turned piece (lathe on the y axis: posts, weights, dishes) · a turned rod lying along x (vise screws, axles) */
function bqUp(prof, seg){ return W.PR.lathe(prof, seg || 8, 1); }
function bqRodX(prof, seg){ const g = W.PR.lathe(prof, seg || 6, 1); g.rotateZ(-Math.PI / 2); return g; }

/* ✨ pb-q1c a Zoo tray: the painted board (soft bevel, the same colour) inside a brass rim with corner rivets */
function bqTray(base, w, h, col, wood){ bqBlock(base, w, h, 0.03, 0.01, wood ? bqWood(col, {sun: 0}) : bqEnamel(col), 0, 0, 0.02); bqRim(base, 0, 0, w + 0.02, h + 0.02, 0.03); }
/* ---------- ✨ pb-q1b QUALITY locks round 2 (same rules as pb-q1a: same part names + pivots + P.* fields → every move / test unchanged) ---------- */
/* 🎚️ levers: a soft-bevel brass plate with 4 screws · each lever in its own slot with two cheek plates + a cross pin (the pivot you can see) · lever = tapered brass rod + cream enamel ball · the lamps sit in turned brass bezels (the lamp itself = the same glowing mesh) */
function bqLevers(l, r, base, mk, P){ const {T, Bld, G: GE, M: MX} = K, n = ENG.LEVERS, want = ENG.wantLevers(l), sp = r * 0.45, pw = sp * n + 0.06, ph = r * 1.2;
  base.paintV(bqBev(pw, ph, 0.04, 0.018), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, -r * 0.12, 0.02));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => bqScrew(base, a * (pw / 2 - 0.045), -r * 0.12 + c * (ph / 2 - 0.045), 0.04, 0.036, a * c * 0.7));
  P.lamps = []; P.blink = []; P.dip = [];
  for(let j = 0; j < n; j++){ const x = (j - (n - 1) / 2) * sp;
    base.add(GE.box, '#1E100A', MX(x, -r * 0.12, 0.042, 0, 0, 0, r * 0.11, r * 0.72, 0.012));
    [-1, 1].forEach(s => base.paintV(GE.box, bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(x + s * r * 0.085, -r * 0.12, 0.06, 0, 0, 0, 0.022, 0.07, 0.05)));
    base.paintV(GE.cyl8, bqBrass(WOOD.brass, {n: [0, 1, 0], pat: 0}), MX(x, -r * 0.12, 0.05, 0, 0, Math.PI / 2, 0.032, r * 0.2, 0.032));
    base.paintV(bqTurn([[r * 0.145, 0], [r * 0.195, 0], [r * 0.185, 0.04], [r * 0.15, 0.04]], 8), bqBrass(WOOD.brass, {n: BQZ}), MX(x, r * 0.62, 0.02));
    base.add(GE.cyl8, '#24160E', MX(x, r * 0.62, 0.03, Math.PI / 2, 0, 0, r * 0.3, 0.02, r * 0.3));   /* a dark socket ring round the lamp = its glow never blends into the brass */
    const b = new Bld(); b.paintV(W.PR.rod(r * 0.5, 0.02, 6, 0.75), bqBrass(WOOD.brass, {n: [0, 0, 1], pat: 0}), MX(0, 0, 0, Math.PI / 2, 0, 0));
    b.paintV(GE.ico1, bqEnamel(WOOD.cream), MX(0, 0, r * 0.55, 0, 0, 0, 0.11, 0.11, 0.11));
    const h = mk('lever' + j, b); h.position.set(x, -r * 0.12, 0.05);
    const lm = new T.Mesh(GE.ico1, new T.MeshBasicMaterial({color: 0x3A2A1E})); lm.userData.keepGeo = true; lm.scale.set(r * 0.22, r * 0.22, 0.06); lm.position.set(x, r * 0.62, 0.06); P.rise.add(lm);
    P.lamps.push({m: lm, want: (want >> j) & 1}); P.blink.push(0); P.dip.push(0); } }
/* ⚙️ gear shape: real cut teeth (flank · flat tip · flank · root), no bevel (phone △: the toon line + painted polish carry the edge) · spokes = optional window holes */
function bqGearGeo(R, teeth, holes){ const {T} = K, p = Math.PI * 2 / teeth, Rr = R * 0.8, Rt = R * 1.01, s = new T.Shape(), at = (a, rr) => [Math.sin(a) * rr, Math.cos(a) * rr];
  for(let i = 0; i < teeth; i++){ const a = i * p; [[a - p * 0.3, Rr], [a - p * 0.15, Rt], [a + p * 0.15, Rt], [a + p * 0.3, Rr]].forEach(([q, rr], k) => { const [x, y] = at(q, rr); if(!i && !k) s.moveTo(x, y); else s.lineTo(x, y); }); }
  s.closePath();
  if(holes) for(let h = 0; h < holes; h++){ const a0 = (h + 0.5) / holes * Math.PI * 2, w = Math.PI * 2 / holes * 0.32, hp = new T.Path(), r0 = R * 0.3, r1 = R * 0.62;
    [[-w * 1.2, r0], [w * 1.2, r0], [w, r1], [w * 0.35, r1 * 1.02], [-w * 0.35, r1 * 1.02], [-w, r1]].forEach(([d, rr], k) => { const [x, y] = at(a0 + d, rr); if(!k) hp.moveTo(x, y); else hp.lineTo(x, y); }); hp.closePath(); s.holes.push(hp); }
  return new T.ExtrudeGeometry(s, {depth: 0.045, bevelEnabled: false, curveSegments: 1}); }
/* ⚙️ gears: a dark walnut movement board (soft bevel, 4 brass screws) so the brass reads · cut-tooth gears (the big one with 4 spoke windows) in three brass tones · turned hub + screw slot · crank = bevel arm + turned red handle · the big gear's cream arrow · gems in brass cups */
function bqGears(l, r, base, mk, P){ const {Bld, G: GE, M: MX} = K, R1 = r * 0.21, R2 = r * 0.26, R3 = r * 0.42, AT = {crank: [-0.619 * r, -0.156 * r], gearM: [-0.196 * r, -0.363 * r], gearB: [0.28 * r, 0.12 * r]}; P.gr = {R1, R2, R3, AT};
  const pw = r * 1.78; base.paintV(bqBev(pw, pw, 0.03, 0.014), bqWood('#3A2216', {sun: 0}), MX(0, 0, 0.015));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => bqScrew(base, a * (pw / 2 - 0.05), c * (pw / 2 - 0.05), 0.03, 0.036, a * c));
  const gear = (R, teeth, col, holes) => { const b = new Bld(); b.paintV(bqGearGeo(R, teeth, holes), bqBrass(col, {n: BQZ, pat: 0.9}), MX(0, 0, 0.043));
    b.paintV(bqTurn([[0, 0], [R * 0.34, 0], [R * 0.35, 0.015], [R * 0.28, 0.03], [0, 0.034]], 8), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, 0, 0.088));
    b.add(GE.box, '#3A2410', MX(0, 0, 0.122, 0, 0, 0.5, R * 0.42, 0.016, 0.008)); return b; };
  const cb = gear(R1, 8, WOOD.brass); cb.paintV(bqBev(0.05, R1 * 1.25, 0.025, 0.01), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, R1 * 0.6, 0.11));
  cb.paintV(bqTurn([[0, 0], [0.04, 0], [0.046, 0.05], [0.04, 0.1], [0.044, 0.13], [0, 0.14]], 10), bqEnamel(WOOD.red), MX(0, R1 * 1.12, 0.115));
  mk('crank', cb).position.set(...AT.crank, 0); mk('gearM', gear(R2, 10, '#B8873F')).position.set(...AT.gearM, 0);
  const bb = gear(R3, 16, '#C9A055', 4); bb.add(GE.box, WOOD.cream, MX(0, R3 * 0.4, 0.105, 0, 0, 0, 0.04, R3 * 0.78, 0.016)); bb.add(GE.prism, WOOD.cream, MX(0, R3 * 0.84, 0.105, 0, 0, 0, 0.1, 0.1, 0.016));
  mk('gearB', bb).position.set(...AT.gearB, 0);
  const cr = l.steps.filter(x => x.v === 'crank'); cr.forEach((x, j) => { const a = x.k * Math.PI / 2, gx = AT.gearB[0] + Math.sin(a) * R3 * 1.16, gy = AT.gearB[1] + Math.cos(a) * R3 * 1.16;
    base.paintV(bqTurn([[0.035, 0], [0.058, 0], [0.056, 0.025], [0.04, 0.02]], 6), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(gx, gy, 0.03));
    base.add(GE.ico1, ORD_COL[j], MX(gx, gy, 0.06, 0, 0, 0, 0.085, 0.085, 0.05)); });
  cr.forEach((x, j) => base.add(GE.ico1, ORD_COL[j], MX((j - (cr.length - 1) / 2) * 0.13, -r - 0.155, 0.05, 0, 0, 0, 0.1, 0.1, 0.06))); P.cq = 0; }
function makeLock(l, parent){
  const {T, Bld, G: GE, M: MX} = K, r = l.r, g = new T.Group(), f = ENG.FACES[l.face];
  g.matrixAutoUpdate = true; g.position.set(...(f.c || f.n)).add(new T.Vector3(...f.u).multiplyScalar(l.u)).add(new T.Vector3(...f.v).multiplyScalar(l.v));
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...f.u), new T.Vector3(...f.v), new T.Vector3(...f.n)));
  g.userData.lock = l.id; parent.add(g);
  const P = {g, l, parts: {}, pose: Object.assign({press: 0}, ENG.pose(l)), now: {out: 0, rot: 0, dial: 0, slid: 0, flip: 0, press: 0, rise: 0, cover: 1, pop: 0, fr: 0, hk: 0, lv: [0, 0, 0, 0]}, drag: null, wob: 0, mx: 0, mv: 0};
  const pinKnob = (x, cap) => { const b = new Bld(), f = l.fin;   // 🔁 pb-zoo2a: the lock's finisher decides the shape (🔑 key · 💎 gem · 🔩 bolt — BoxsteryStory) · else the ⬆️ pin
    if(f && f !== 'pull' && f !== 'auto' && window.finKnob) finKnob(b, f, r, l.mod === 'lamps' ? '#FFE36A' : l.mod === 'clock' ? '#E3B54A' : cap);
    else { b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.07, Math.PI / 2, 0, 0, 0.08, 0.14, 0.08)); b.add(GE.cyl8, cap, MX(0, 0, 0.16, Math.PI / 2, 0, 0, r * 0.4, 0.09, r * 0.4));
      b.add(GE.box, WOOD.cream, MX(0, r * 0.08, 0.21, 0, 0, 0, 0.04, r * 0.22, 0.02)); }
    const h = mk('knob', b); h.position.x = x; h.userData.x0 = x; h.visible = false; return h; };   // ✊ / ✌️ the pin that pops out (pull · turn · push it after)
  const base = new Bld(), mk = (name, b, outline) => { const m = b.mesh(K.TOON, outline); m.userData.part = name; m.userData.lockId = l.id; const h = new T.Group(); h.add(m); h.userData.part = name; h.userData.lockId = l.id; P.parts[name] = h; P.rise.add(h); return h; };
  P.rise = new T.Group(); g.add(P.rise);
  const gemRow = (ks, y) => ks.forEach((k, i) => base.add(GE.ico1, k < 0 ? '#F6E7C8' : ENG.GEMS[k], MX((i - (ks.length - 1) / 2) * 0.13, y, 0.05, 0, 0, 0, 0.1, 0.1, 0.06)));
  const turns = l.steps.filter(s => s.v === 'turn' && s.k !== undefined).map(s => s.k);
  const colRow = (cols, y) => cols.forEach((c, i) => base.add(GE.ico1, c, MX((i - (cols.length - 1) / 2) * 0.13, y, 0.05, 0, 0, 0, 0.1, 0.1, 0.06)));   // ⚙️ the order of the gear's gems
  if(BQ.on && bqLock(l, r, base, mk, P)){ /* ✨ pb-q1a + pb-q1b quality parts (P: the builders fill P.lamps / P.gr like the plain ones) */ }
  else if(l.mod === 'button'){ base.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.02, Math.PI / 2, 0, 0, r * 1.15, 0.05, r * 1.15));
    const b = new Bld(); b.add(GE.cyl8, WOOD.red, MX(0, 0, 0.085, Math.PI / 2, 0, 0, r * 0.82, 0.1, r * 0.82)); b.add(GE.cyl8, '#E8735F', MX(0, 0, 0.14, Math.PI / 2, 0, 0, r * 0.6, 0.02, r * 0.6)); mk('button', b); }
  else if(l.mod === 'switch'){ base.add(GE.box, WOOD.brassD, MX(0, 0, 0.03, 0, 0, 0, r * 0.7, r * 0.95, 0.05)); base.add(GE.box, '#24140C', MX(0, 0, 0.055, 0, 0, 0, r * 0.22, r * 0.62, 0.02));
    base.add(GE.ico1, '#3FBF6F', MX(0, -r * 0.78, 0.06, 0, 0, 0, 0.07, 0.07, 0.04)); base.add(GE.ico1, '#E5484D', MX(0, r * 0.78, 0.06, 0, 0, 0, 0.07, 0.07, 0.04));
    const b = new Bld(); b.add(GE.box, WOOD.brass, MX(0, 0, r * 0.32, 0, 0, 0, 0.06, 0.06, r * 0.64)); b.add(GE.ico1, WOOD.cream, MX(0, 0, r * 0.68, 0, 0, 0, 0.16, 0.16, 0.16));
    const h = mk('switch', b); h.position.z = 0.06; }
  else if(l.mod === 'slider' || l.mod === 'bolt'){ const w = r * 1.5; base.add(GE.box, '#24140C', MX(0, 0, 0.02, 0, 0, 0, w + 0.06, r * 0.36, 0.03)); base.add(GE.box, WOOD.brassD, MX(0, r * 0.25, 0.04, 0, 0, 0, w + 0.1, 0.04, 0.05));
    base.add(GE.box, WOOD.brassD, MX(0, -r * 0.25, 0.04, 0, 0, 0, w + 0.1, 0.04, 0.05)); base.add(GE.ico1, '#3FBF6F', MX(w * 0.5 + 0.05, 0, 0.05, 0, 0, 0, 0.08, 0.08, 0.05));
    base.add(GE.prism, WOOD.brass, MX(w * 0.25, -r * 0.48, 0.05, 0, 0, -Math.PI / 2, 0.1, 0.12, 0.03));
    const b = new Bld();
    if(l.mod === 'slider'){ b.add(GE.box, WOOD.brass, MX(0, 0, 0.08, 0, 0, 0, r * 0.42, r * 0.42, 0.12)); b.add(GE.box, WOOD.cream, MX(0, 0, 0.145, 0, 0, 0, r * 0.1, r * 0.3, 0.02)); mk('slider', b); }
    else { b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.06, Math.PI / 2, 0, 0, 0.08, 0.12, 0.08)); b.add(GE.cyl8, WOOD.brass, MX(0, 0, 0.14, Math.PI / 2, 0, 0, r * 0.6, 0.08, r * 0.6));
      b.add(GE.box, WOOD.cream, MX(0, r * 0.12, 0.185, 0, 0, 0, 0.04, r * 0.3, 0.02)); mk('knob', b); } }
  else if(l.mod === 'dial' || l.mod === 'safe'){ base.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.02, Math.PI / 2, 0, 0, r * 1.9, 0.04, r * 1.9));
    base.add(GE.prism, WOOD.cream, MX(0, r * 0.98, 0.06, 0, 0, Math.PI, 0.13, 0.12, 0.04));
    const b = new Bld(); b.add(GE.cyl8, '#B8873F', MX(0, 0, 0.06, Math.PI / 2, 0, 0, r * 1.62, 0.07, r * 1.62));
    ENG.GEMS.forEach((c, i) => { const a = i / ENG.GEMS.length * Math.PI * 2; b.add(GE.ico1, c, MX(-Math.sin(a) * r * 0.58,   /* 🐞 pb-r0b: was +sin → a correct turn put the MIRROR gem under the pointer */ Math.cos(a) * r * 0.58, 0.11, 0, 0, 0, 0.12, 0.12, 0.08)); });
    if(l.mod === 'dial') b.add(GE.cyl8, WOOD.brass, MX(0, 0, 0.11, Math.PI / 2, 0, 0, r * 0.4, 0.05, r * 0.4));
    mk('dial', b);
    if(l.mod === 'safe'){ const c = new Bld(); c.add(GE.cyl8, WOOD.red, MX(0, 0, 0.13, Math.PI / 2, 0, 0, r * 0.48, 0.07, r * 0.48)); c.add(GE.cyl8, '#E8735F', MX(0, 0, 0.17, Math.PI / 2, 0, 0, r * 0.32, 0.02, r * 0.32)); mk('button', c); } }
  else if(l.mod === 'knob'){ base.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.02, Math.PI / 2, 0, 0, r * 1.3, 0.04, r * 1.3));
    for(let i = 0; i < 4; i++){ const a = i * Math.PI / 2; base.add(GE.ico1, WOOD.cream, MX(Math.sin(a) * r * 0.55, Math.cos(a) * r * 0.55, 0.05, 0, 0, 0, 0.05, 0.05, 0.03)); }
    const b = new Bld(); b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.07, Math.PI / 2, 0, 0, 0.09, 0.14, 0.09)); b.add(GE.cyl8, WOOD.brass, MX(0, 0, 0.16, Math.PI / 2, 0, 0, r * 0.75, 0.09, r * 0.75));
    b.add(GE.box, WOOD.cream, MX(0, r * 0.15, 0.21, 0, 0, 0, 0.045, r * 0.38, 0.02)); mk('knob', b); }
  else if(l.mod === 'plate'){   // ✊ pressure plate (left) + the pin hole (right): hold 1 s → the plate sinks, a pin pops out
    base.add(GE.box, '#24140C', MX(-r * 0.22, 0, 0.02, 0, 0, 0, r * 1.12, r * 1.12, 0.03)); base.add(GE.cyl8, '#120A05', MX(r * 0.66, 0, 0.025, Math.PI / 2, 0, 0, r * 0.34, 0.03, r * 0.34));
    if(BQ.on){ bqCup(base, r * 0.24, r * 0.66, 0, 0.005); bqRim(base, -r * 0.22, 0, r * 1.12, r * 1.12, 0.03); } else { base.add(GE.cyl8, WOOD.brassD, MX(r * 0.66, 0, 0.02, Math.PI / 2, 0, 0, r * 0.46, 0.025, r * 0.46)); }
    const b = new Bld(); if(BQ.on) bqBlock(b, r * 0.95, r * 0.95, 0.09, 0.025, bqBrass(WOOD.brass, {n: BQZ, rub: (x, y) => Math.max(0, 1 - Math.hypot(x, y) / (r * 0.5))}), 0, 0, 0.07); else b.add(GE.box, WOOD.brass, MX(0, 0, 0.07, 0, 0, 0, r * 0.95, r * 0.95, 0.09));
    for(let i = -1; i <= 1; i++) for(let j = -1; j <= 1; j++){ if(BQ.on) b.paintV(GE.box, bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(i * r * 0.28, j * r * 0.28, 0.12, 0, 0, Math.PI / 4, r * 0.13, r * 0.13, 0.025)); else b.add(GE.box, WOOD.brassD, MX(i * r * 0.28, j * r * 0.28, 0.12, 0, 0, Math.PI / 4, r * 0.13, r * 0.13, 0.02)); }
    mk('plate', b).position.x = -r * 0.22; pinKnob(r * 0.66, WOOD.red); }
  else if(l.mod === 'twin'){   // ✌️ a red + a blue button far apart — press BOTH together → the middle knob rises
    if(BQ.on){ bqBlock(base, r * 1.5, 0.05, 0.03, 0.012, bqBrass(WOOD.brassD, {n: BQZ}), 0, 0, 0.03); base.add(GE.cyl8, '#120A05', MX(0, 0, 0.035, Math.PI / 2, 0, 0, r * 0.4, 0.03, r * 0.4)); } else { base.add(GE.box, WOOD.brassD, MX(0, 0, 0.03, 0, 0, 0, r * 1.5, 0.05, 0.03)); base.add(GE.cyl8, '#120A05', MX(0, 0, 0.035, Math.PI / 2, 0, 0, r * 0.4, 0.03, r * 0.4)); }
    [-1, 1].forEach((sx, i) => { if(BQ.on){ bqCup(base, r * 0.34, sx * r * 0.64, 0, 0); [0.6, 2.7, 4.8].forEach(a => bqScrew(base, sx * r * 0.64 + Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0.02, 0.036, a)); } else base.add(GE.cyl8, WOOD.brassD, MX(sx * r * 0.64, 0, 0.02, Math.PI / 2, 0, 0, r * 0.66, 0.05, r * 0.66));
      for(let d = 0; d < 2; d++) base.add(GE.ico1, WOOD.cream, MX(sx * r * 0.64 + (d - 0.5) * r * 0.14, -r * 0.5, 0.05, 0, 0, 0, 0.045, 0.045, 0.03));   // ✌️ two dots under each = "two fingers"
      const b = new Bld(); if(BQ.on) bqCap(b, i ? '#3E8EF7' : WOOD.red, r * 0.25, 0.12, 0, 0, 0.035); else { b.add(GE.cyl8, i ? '#3E8EF7' : WOOD.red, MX(0, 0, 0.085, Math.PI / 2, 0, 0, r * 0.5, 0.1, r * 0.5)); b.add(GE.cyl8, i ? '#8DBEFF' : '#E8735F', MX(0, 0, 0.14, Math.PI / 2, 0, 0, r * 0.34, 0.02, r * 0.34)); }
      mk(i ? 'twinB' : 'twinA', b).position.x = sx * r * 0.64; });
    P.tw = {twinA: 0, twinB: 0}; pinKnob(0, '#3FBF6F'); }
  else if(l.mod === 'drawer'){   // 🧰 secret drawer: its front is mosaic like the side · knock (hollow rattle → a handle shows) → pull it out → the front drops: a button / a gem inside
    const w = r * 1.55, hg = r * 1.15, d = r * 0.95, pal = FACE_PAL[l.face % 6];   /* 🔷🛢💎 pb-r4d up to 13 sides */
    base.add(GE.box, '#120A05', MX(0, 0, 0.006, 0, 0, 0, w + 0.05, hg + 0.05, 0.02));
    const dw = new T.Group(); dw.userData.part = 'drawer'; dw.userData.lockId = l.id; P.rise.add(dw); P.parts.drawer = dw;
    const body = new Bld(), th = 0.03, zc = 0.04 - d / 2;   // an OPEN tray (back + 4 sides) — the button inside must be touchable
    body.add(GE.box, '#2B1A10', MX(0, 0, 0.04 - d + th / 2, 0, 0, 0, w - 0.01, hg - 0.01, th)); body.add(GE.box, WOOD.dark, MX(0, hg / 2 - th / 2, zc, 0, 0, 0, w - 0.01, th, d)); body.add(GE.box, WOOD.dark, MX(0, -hg / 2 + th / 2, zc, 0, 0, 0, w - 0.01, th, d));
    body.add(GE.box, WOOD.dark, MX(w / 2 - th / 2, 0, zc, 0, 0, 0, th, hg - 0.01, d)); body.add(GE.box, WOOD.dark, MX(-w / 2 + th / 2, 0, zc, 0, 0, 0, th, hg - 0.01, d));
    if(BQ.on) body.paintV(GE.box, bqWood(WOOD.dark, {sun: 0}), MX(0, hg / 2 - th / 2 - 0.001, zc, 0, 0, 0, w - 0.012, th + 0.002, d + 0.002));   // ✨ pb-q1b: the top wall gets the wood grain (the one you see when it slides out)
    const bm2 = body.mesh(K.TOON, false); bm2.userData.part = 'drawer'; bm2.userData.lockId = l.id; dw.add(bm2);
    const fr = new Bld(); for(let i = 0; i < 3; i++) for(let j = 0; j < 2; j++) fr.add(GE.box, BQ.on ? W.PR.tone(pal[(i + j * 2) % 3], (bqHash(i, j, l.face) - 0.5) * 0.08) : pal[(i + j * 2) % 3], MX((i - 1) * w / 3, hg / 2 + (j - 0.5) * hg / 2, 0.035, 0, 0, 0, w / 3 * 0.94, hg / 2 * 0.92, 0.05), 0.04);
    const fm = fr.mesh(K.TOON, true); fm.userData.part = 'drawer'; fm.userData.lockId = l.id; P.front = new T.Group(); P.front.position.set(0, -hg / 2, 0.04); P.front.add(fm); fm.position.z = -0.035; dw.add(P.front);
    const hd = new Bld(); if(BQ.on){ hd.paintV(W.PR.rod(w * 0.44, 0.022, 8), bqBrass(WOOD.brass, {n: [0, 1, 0], pat: 0}), MX(-w * 0.22, 0, 0.045, 0, 0, -Math.PI / 2)); [-1, 1].forEach(s => { hd.paintV(bqTurn([[0, 0], [0.035, 0], [0.03, 0.015], [0.02, 0.03], [0.022, 0.045], [0, 0.045]], 8), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(s * w * 0.18, 0, 0)); }); }
    else { hd.add(GE.box, WOOD.brass, MX(0, 0, 0.03, 0, 0, 0, w * 0.4, 0.05, 0.04)); hd.add(GE.box, WOOD.brassD, MX(-w * 0.18, 0, 0.012, 0, 0, 0, 0.05, 0.05, 0.03)); hd.add(GE.box, WOOD.brassD, MX(w * 0.18, 0, 0.012, 0, 0, 0, 0.05, 0.05, 0.03)); }
    P.handle = hd.mesh(K.TOON, true); P.handle.userData.part = 'drawer'; P.handle.userData.lockId = l.id; P.handle.position.set(0, hg * 0.72, 0.04); P.handle.scale.setScalar(0.01); P.front.add(P.handle);
    if(l.steps.some(x => x.v === 'press')){ const b = new Bld(); if(BQ.on){ bqCup(b, r * 0.38, 0, 0, -0.05, WOOD.brass); bqCap(b, WOOD.red, r * 0.3, 0.11, 0, 0, -0.05); } else { b.add(GE.cyl8, WOOD.red, MX(0, 0, 0.0, Math.PI / 2, 0, 0, r * 0.62, 0.1, r * 0.62)); b.add(GE.cyl8, '#E8735F', MX(0, 0, 0.055, Math.PI / 2, 0, 0, r * 0.44, 0.02, r * 0.44)); }
      const h = mk('button', b); dw.add(h); h.position.set(0, 0, -0.06); P.btnZ = -0.06; }
    else { const gm = new T.Mesh(GE.oct, new T.MeshBasicMaterial({color: 0x7FE3FF})); gm.userData.keepGeo = true; gm.scale.set(0.12, 0.17, 0.12); gm.position.set(0, 0, -0.08); dw.add(gm); P.gem = gm; } }
  else if(l.mod === 'levers'){   // 🎚️ 4 levers + 4 lamps: flip every lever whose lamp glows (any order) · a wrong one blinks red
    const n = ENG.LEVERS, want = ENG.wantLevers(l), sp = r * 0.45; base.add(GE.box, WOOD.brassD, MX(0, -r * 0.12, 0.02, 0, 0, 0, sp * n + 0.04, r * 1.15, 0.03));
    P.lamps = []; P.blink = []; P.dip = [];
    for(let j = 0; j < n; j++){ const x = (j - (n - 1) / 2) * sp; base.add(GE.box, '#24140C', MX(x, -r * 0.12, 0.04, 0, 0, 0, r * 0.11, r * 0.72, 0.02));
      base.add(GE.cyl8, '#3A2A1E', MX(x, r * 0.62, 0.035, Math.PI / 2, 0, 0, r * 0.3, 0.03, r * 0.3));
      const b = new Bld(); b.add(GE.box, WOOD.brass, MX(0, 0, r * 0.26, 0, 0, 0, 0.04, 0.04, r * 0.52)); b.add(GE.ico1, WOOD.cream, MX(0, 0, r * 0.55, 0, 0, 0, 0.1, 0.1, 0.1));
      const h = mk('lever' + j, b); h.position.set(x, -r * 0.12, 0.05);
      const lm = new T.Mesh(GE.ico1, new T.MeshBasicMaterial({color: 0x3A2A1E})); lm.userData.keepGeo = true; lm.scale.set(r * 0.22, r * 0.22, 0.06); lm.position.set(x, r * 0.62, 0.06); P.rise.add(lm);
      P.lamps.push({m: lm, want: (want >> j) & 1}); P.blink.push(0); P.dip.push(0); } }
  else if(l.mod === 'tilt'){   // 🌀 a glass maze: turn the WHOLE box and the marble rolls (real gravity) · in the hole → the maze sinks, a knob rises
    const Mz = l.maze, n = Mz.n, S = r * 1.56, c = S / n, X = i => -S / 2 + c * (i + 0.5); P.mz = {n, c, S, X};
    const b = new Bld(); b.add(GE.box, '#2E4256', MX(0, 0, 0.03, 0, 0, 0, S + 0.04, S + 0.04, 0.03));
    if(BQ.on) bqRim(b, 0, 0, S, S, 0.075, WOOD.brass); else [[0, S / 2, S + 0.06, 0.04], [0, -S / 2, S + 0.06, 0.04], [S / 2, 0, 0.04, S + 0.06], [-S / 2, 0, 0.04, S + 0.06]].forEach(([x, y, sx, sy]) => b.add(GE.box, WOOD.brass, MX(x, y, 0.075, 0, 0, 0, sx, sy, 0.08)));
    for(let x = 0; x < n; x++) for(let y = 0; y < n; y++){
      if(x < n - 1 && Mz.r[x][y]) b.add(GE.box, '#D8E6F0', MX(-S / 2 + c * (x + 1), X(y), 0.075, 0, 0, 0, 0.03, c + 0.03, 0.08));
      if(y < n - 1 && Mz.u[x][y]) b.add(GE.box, '#D8E6F0', MX(X(x), -S / 2 + c * (y + 1), 0.075, 0, 0, 0, c + 0.03, 0.03, 0.08)); }
    if(BQ.on) bqCup(b, c * 0.4, X(Mz.hole[0]), X(Mz.hole[1]), 0.04, WOOD.brass, 10); else b.add(GE.cyl8, WOOD.brass, MX(X(Mz.hole[0]), X(Mz.hole[1]), 0.046, Math.PI / 2, 0, 0, c * 0.78, 0.01, c * 0.78)); b.add(GE.cyl8, '#05080C', MX(X(Mz.hole[0]), X(Mz.hole[1]), 0.05, Math.PI / 2, 0, 0, c * 0.58, 0.01, c * 0.58));
    b.add(GE.ico1, '#FFC845', MX(X(Mz.start[0]) - c * 0.3, X(Mz.start[1]) + c * 0.3, 0.05, 0, 0, 0, 0.04, 0.04, 0.02));   // a tiny star = where the marble starts
    const mz = mk('maze', b), mb = new Bld(); mb.add(GE.ico1, '#E9EEF4', MX(0, 0, 0, 0, 0, 0, c * 0.5, c * 0.5, c * 0.5)); mb.add(GE.ico1, '#FFFFFF', MX(-c * 0.08, c * 0.08, c * 0.18, 0, 0, 0, c * 0.14, c * 0.14, c * 0.08));
    P.marble = mb.mesh(K.TOON, true); P.marble.userData.part = 'maze'; P.marble.userData.lockId = l.id; mz.add(P.marble);
    marbleHome(P); pinKnob(0, '#7FD0FF'); }
  else if(l.mod === 'gears'){   // ⚙️ crank → small gear → middle gear → BIG gear (½ the speed): its arrow points at each gem in turn · the big one lifts the latch
    const R1 = r * 0.21, R2 = r * 0.26, R3 = r * 0.42, AT = {crank: [-0.619 * r, -0.156 * r], gearM: [-0.196 * r, -0.363 * r], gearB: [0.28 * r, 0.12 * r]}; P.gr = {R1, R2, R3, AT};
    const gear = (R, teeth, col, name) => { const b = new Bld(); b.add(GE.cyl8, col, MX(0, 0, 0.065, Math.PI / 2, 0, 0, R * 1.62, 0.045, R * 1.62));
      for(let i = 0; i < teeth; i++){ const a = i / teeth * Math.PI * 2; b.add(GE.box, col, MX(Math.sin(a) * R * 0.88, Math.cos(a) * R * 0.88, 0.065, 0, 0, -a, Math.max(0.03, R * 0.2), R * 0.26, 0.045)); }
      b.add(GE.cyl8, WOOD.dark, MX(0, 0, 0.09, Math.PI / 2, 0, 0, R * 0.4, 0.02, R * 0.4)); return b; };
    Object.keys(AT).forEach(k => base.add(GE.cyl8, '#24140C', MX(AT[k][0], AT[k][1], 0.03, Math.PI / 2, 0, 0, 0.05, 0.05, 0.05)));
    const cb = gear(R1, 8, WOOD.brass, 'crank'); cb.add(GE.box, WOOD.dark, MX(0, R1 * 0.55, 0.11, 0, 0, 0, 0.04, R1 * 1.15, 0.025)); cb.add(GE.cyl8, WOOD.red, MX(0, R1 * 1.1, 0.17, Math.PI / 2, 0, 0, 0.075, 0.13, 0.075));
    mk('crank', cb).position.set(...AT.crank, 0); mk('gearM', gear(R2, 10, '#B8873F')).position.set(...AT.gearM, 0);
    const bb = gear(R3, 16, '#C9A055'); bb.add(GE.box, WOOD.cream, MX(0, R3 * 0.4, 0.1, 0, 0, 0, 0.04, R3 * 0.78, 0.02)); bb.add(GE.prism, WOOD.cream, MX(0, R3 * 0.84, 0.1, 0, 0, 0, 0.1, 0.1, 0.02));
    mk('gearB', bb).position.set(...AT.gearB, 0);
    const cr = l.steps.filter(x => x.v === 'crank'); cr.forEach((x, j) => { const a = x.k * Math.PI / 2; base.add(GE.ico1, ORD_COL[j], MX(AT.gearB[0] + Math.sin(a) * R3 * 1.16, AT.gearB[1] + Math.cos(a) * R3 * 1.16, 0.06, 0, 0, 0, 0.085, 0.085, 0.05)); });
    colRow(cr.map((x, j) => ORD_COL[j]), -r - 0.155); P.cq = 0; }
  else if(l.mod === 'chime'){   // 🎵 5 bars (pentatonic, low → high) + ▶ to hear the tune again — tap it back
    const sp = r * 0.3; P.fl = [0, 0, 0, 0, 0];
    [0.24, -0.5].forEach(y => { if(BQ.on){ bqBlock(base, sp * 5.1, 0.04, 0.035, 0.012, bqWood(WOOD.dark, {sun: 0}), 0, y * r, 0.035); [-1, 1].forEach(e => bqScrew(base, e * sp * 2.45, y * r, 0.05, 0.034, e)); } else base.add(GE.box, WOOD.dark, MX(0, y * r, 0.035, 0, 0, 0, sp * 5.1, 0.035, 0.03)); });
    CHIME_COL.forEach((col, j) => { const L = r * (1.15 - j * 0.1), b = new Bld(); if(BQ.on){ bqBlock(b, sp * 0.78, L, 0.05, 0.018, bqEnamel(col), 0, 0, 0.075); [-1, 1].forEach(q => b.paintV(bqHead(0.04), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, q * L * 0.3, 0.098))); }
      else { b.add(GE.box, col, MX(0, 0, 0.075, 0, 0, 0, sp * 0.78, L, 0.05)); [-1, 1].forEach(q => b.add(GE.ico1, '#EDE3CC', MX(0, q * L * 0.3, 0.105, 0, 0, 0, 0.035, 0.035, 0.02))); }
      const h = mk('bar' + j, b); h.position.set((j - 2) * sp, -0.12 * r, 0);
      const f = new T.Mesh(GE.box, new T.MeshBasicMaterial({color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending})); f.userData.keepGeo = true; f.scale.set(sp * 0.84, L + 0.03, 0.01); f.position.z = 0.105; h.add(f); h.userData.fl = f; });
    const pb = new Bld(); if(BQ.on){ bqCup(pb, r * 0.22, 0, 0, 0.0, WOOD.brass, 10); bqCap(pb, '#2F9E5A', r * 0.17, 0.08, 0, 0, 0.01, 10); } else pb.add(GE.cyl8, '#2F9E5A', MX(0, 0, 0.06, Math.PI / 2, 0, 0, r * 0.36, 0.06, r * 0.36)); pb.add(GE.prism, WOOD.cream, MX(0.01, 0, 0.1, 0, 0, -Math.PI / 2, 0.11, 0.11, 0.02));
    mk('play', pb).position.set(-0.68 * r, 0.72 * r, 0); P.tune = null; P.heard = false; }
  else if(l.mod === 'light'){   // 🔦 a lamp · mirror spots · a crystal eye: turn the mirrors until the beam hits the eye (🌋 then press the lit eye)
    const Lt = l.light, n = Lt.n, S = r * 1.5, c = S / n, X = i => -S / 2 + c * (i + 0.5); P.lt = {c, X, S};
    base.add(GE.box, '#1B2330', MX(0, 0, 0.025, 0, 0, 0, S, S, 0.02)); if(BQ.on) bqRim(base, 0, 0, S + 0.02, S + 0.02, 0.03);
    for(let x = 0; x < n; x++) for(let y = 0; y < n; y++) base.add(GE.ico1, '#3A4A5E', MX(X(x), X(y), 0.04, 0, 0, 0, 0.03, 0.03, 0.01));
    const lx = -S / 2 - 0.1, ly = X(Lt.ly); if(BQ.on) base.paintV(W.PR.lathe([[0, 0], [0.07, 0], [0.075, 0.03], [0.06, 0.1], [0.075, 0.15], [0, 0.15]], 8, 1), bqBrass(WOOD.brassD, {n: [-1, 0, 0], pat: 0.9}), MX(lx - 0.075, ly, 0.07, 0, 0, -Math.PI / 2)); else base.add(GE.cyl8, WOOD.brassD, MX(lx, ly, 0.07, 0, 0, Math.PI / 2, 0.13, 0.15, 0.13)); base.add(GE.ico1, '#FFE680', MX(lx + 0.08, ly, 0.07, 0, 0, 0, 0.08, 0.08, 0.08));
    P.mr = Lt.mirrors.map((q, j) => { const b = new Bld(); if(BQ.on){ bqCup(b, c * 0.36, 0, 0, 0.02, WOOD.brassD, 8); b.add(GE.box, '#CFE8FF', MX(0, 0, 0.1, 0, 0, 0, c * 0.8, 0.04, 0.1)); bqBlock(b, c * 0.84, 0.024, 0.11, 0.008, bqBrass(WOOD.brass, {n: [0, -1, 0], pat: 0}), 0, -0.03, 0.1); }
      else { b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.04, Math.PI / 2, 0, 0, c * 0.72, 0.03, c * 0.72)); b.add(GE.box, '#CFE8FF', MX(0, 0, 0.1, 0, 0, 0, c * 0.8, 0.04, 0.1)); b.add(GE.box, '#8A6A3A', MX(0, -0.03, 0.1, 0, 0, 0, c * 0.82, 0.02, 0.11)); }
      const h = mk('mir' + j, b); h.position.set(X(q.x), X(q.y), 0); h.rotation.z = mirAng(l, j, 0); return h.rotation.z; });
    const e = Lt.eye, ex = X(e[0]) + e[2] * (c * 0.5 + 0.1), ey = X(e[1]) + e[3] * (c * 0.5 + 0.1), eb = new Bld(); if(BQ.on) bqCup(eb, 0.1, 0, 0, 0.015, WOOD.brass, 10); else eb.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.04, Math.PI / 2, 0, 0, 0.2, 0.05, 0.2));
    const eh = mk('button', eb); eh.position.set(ex, ey, 0); P.eye = new T.Mesh(GE.oct, new T.MeshBasicMaterial({color: 0x24525A})); P.eye.userData.keepGeo = true; P.eye.scale.set(0.13, 0.17, 0.1); P.eye.position.z = 0.11; eh.add(P.eye); P.eyeAt = [ex, ey]; P.btnZ = 0;
    P.ray = K.instanced(GE.box, new T.MeshBasicMaterial({color: 0xFFE680, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending}), 12, false); P.ray.userData.keepGeo = true; P.ray.count = 0; P.rise.add(P.ray); }
  else if(SIGHT[l.mod]) buildSight(P, base, mk);
  else if(ENG.G2[l.mod]) buildG2(P, base, mk, pinKnob);
  else if(ENG.ZOO && (ENG.ZOO[l.mod] || (ENG.ITEMK && ENG.ITEMK[l.mod]))) buildZoo(P, base, mk, pinKnob);   /* 🎒 pb-r2 tool locks too */   // 🦓 pb-zoo1 Puzzle Zoo (BoxsteryZoo.html)   // ✋ pb-r1e: 🤏 clamp · 🤏 spring · 🔄 jar · ✌️ panel (below)   // 🔬 pb-r1d-a: 🟣 uv · 🔴 laser · 🌡️ thermo (below)
  if(turns.length) gemRow(turns.map((k, i) => !i && l.think && l.think.kind === 'sum' ? -1 : k), -r - 0.155);   // 🧠 pb-r1e: the sum's gem = ?
  if(l.think) buildThink(P, mk);   // 🧠 pb-r1e (below)   // the gems a dial / safe wants, in order (under the pod)
  buildMoment(P);
  const bm = base.mesh(K.TOON, false); P.rise.add(bm);
  // 🛡️ the cover: two brass halves + the order number; slides open when the lock before it opens
  const CM = window.TH_METAL && TH_METAL(), CB = CM ? CM.base : WOOD.brass, CG = CM ? CM.pat : WOOD.brassD;   /* 🔮 pb-gl1 chrome halves + neon grooves on Glass Tech */
  const half = new Bld(); half.add(GE.box, CB, MX(0, 0, 0, 0, 0, 0, r + 0.04, r * 2 + 0.08, 0.035)); half.add(GE.box, CG, MX(0, r * 0.55, 0.02, 0, 0, 0, r * 0.7, 0.025, 0.01)); half.add(GE.box, CG, MX(0, -r * 0.55, 0.02, 0, 0, 0, r * 0.7, 0.025, 0.01));
  const hg = half.geo(); P.cov = [-1, 1].map(s => { const m = new T.Mesh(hg, K.TOON); m.add(new T.Mesh(hg, K.outFor(K.TOON))); m.position.set(s * (r + 0.04) / 2, 0, 0.05); m.userData.part = 'cover'; m.userData.lockId = l.id; g.add(m); return m; });
  P.num = new T.Mesh(new T.CircleGeometry(r * 0.5, 24), new T.MeshBasicMaterial({map: window.clueTex ? clueTex(l) : numTex(String(l.id + 1)), transparent: true}));   /* 🔢 pb-r1c */ P.num.position.z = 0.072; P.num.userData.part = 'cover'; P.num.userData.lockId = l.id; g.add(P.num);
  P.rise.scale.set(1, 1, 0.01); P.rise.visible = false;
  const hitPad = new T.Mesh(new T.PlaneGeometry(r * 2 + 0.16, r * 2 + 0.16), W.padMat || (W.padMat = new T.MeshBasicMaterial({visible: false}))); hitPad.position.z = 0.02; g.add(hitPad);   // the whole plate is touchable (never drawn)
  W.parts.push(g); return P;
}
// 🎬 pb-r1a: every lock has an OPEN MOMENT in its top-right corner — a latch flips · a spring pin pops · a tiny door swings (a gem glows) · a spring jumps — each with its own sound
const MOMENT = {button: 'pin', switch: 'latch', slider: 'latch', dial: 'door', safe: 'door', knob: 'spring', bolt: 'latch', plate: 'pin', twin: 'spring', drawer: 'latch', levers: 'door',
  tilt: 'pin', gears: 'latch', chime: 'door', light: 'spring', uv: 'door', laser: 'latch', thermo: 'spring', clamp: 'pin', spring: 'spring', jar: 'door', panel: 'latch',
  tiles: 'door', rings: 'spring', lamps: 'pin', clock: 'latch', scale: 'pin', magnet: 'latch', pipes: 'latch', paint: 'door', stars: 'spring', rhythm: 'pin', bubble: 'latch', dice: 'door', wing: 'spring', comb: 'door', cutter: 'latch', paws: 'door'};   // 🦓 pb-zoo1 + pb-zoo2b + pb-zoo2c   // pb-r1d-a: 🟣 a door (a gem glows) · 🔴 a latch · 🌡️ a spring   // pb-r1b: + each new lock's own flourish (🌀 plop · ⚙️ the big gear lifts the latch · 🎵 a run up the bars · 🔦 the eye flashes)
// ⚙️ 🎵 🔦 pb-r1b helpers
const ORD_COL = ['#FFC845', '#A66BFF', '#3E8EF7', '#3FBF6F'];   // ⚙️ 1st · 2nd · 3rd · 4th gem
const CHIME_COL = ['#E5484D', '#FF8A3D', '#FFC845', '#3FBF6F', '#3E8EF7'], CHIME_ICON = ['🟥', '🟧', '🟨', '🟩', '🟦'];
function mirAng(l, j, mask){ const q = l.light.mirrors[j], on = (mask >> j) & 1, t = q.want ? (on ? q.t : 1 - q.t) : (on ? 1 - q.t : q.t); return t === 0 ? Math.PI / 4 : -Math.PI / 4; }
function marbleHome(P){ const s = P.l.maze.start; P.mb = {cx: s[0], cy: s[1], tx: null, ty: null, f: 0, v: 0, drop: null}; if(P.marble){ P.marble.scale.setScalar(1); P.marble.visible = true; } }
function gravIn(P){ const {T} = K; return new T.Vector3(0, -1, 0).applyQuaternion(P.g.getWorldQuaternion(new T.Quaternion()).invert()); }   // world "down" in the lock's own frame
// 🌀 the marble: rolls cell to cell the way gravity pulls (the stronger tilt first, else the other) · can roll back mid-way · in the hole = the move
function marbleTick(P, dt, act){ const mb = P.mb, Mz = P.l.maze, z = P.mz; if(!mb || !P.marble) return;
  if(P.pose.tilted){ P.marble.visible = false; return; }
  if(mb.drop != null){ mb.drop += dt; const k = Math.min(1, mb.drop / 0.35); P.marble.scale.setScalar(1 - k * 0.7); P.marble.position.z = 0.09 - k * 0.1;
    if(k >= 1 && !mb.sent){ mb.sent = true; move(P.l.id, {v: 'tilt'}); } return; }
  const g = act ? gravIn(P) : null, ax = g ? Math.abs(g.x) : 0, ay = g ? Math.abs(g.y) : 0, want = [];
  if(g && Math.max(ax, ay) > 0.22){ const sx = Math.sign(g.x), sy = Math.sign(g.y); if(ax >= ay){ want.push([sx, 0]); if(ay > 0.22) want.push([0, sy]); } else { want.push([0, sy]); if(ax > 0.22) want.push([sx, 0]); } }
  if(mb.tx == null && act && mb.cx === Mz.hole[0] && mb.cy === Mz.hole[1]){ mb.drop = 0; mb.sent = false; sfx('plop'); return; }   // resting on the hole (it got there while the lock was still covered)
  if(mb.tx == null){ const d = want.find(w => ENG.mazeOpen(Mz, mb.cx, mb.cy, w[0], w[1]));
    if(d){ mb.tx = mb.cx + d[0]; mb.ty = mb.cy + d[1]; mb.f = 0; } else if(mb.v > 1.2){ sfx('bump'); P.wob = 0.25; mb.v = 0; } else mb.v = 0; }
  if(mb.tx != null){ const dx = mb.tx - mb.cx, dy = mb.ty - mb.cy;
    if(want.length && want[0][0] === -dx && want[0][1] === -dy){ [mb.cx, mb.tx] = [mb.tx, mb.cx]; [mb.cy, mb.ty] = [mb.ty, mb.cy]; mb.f = 1 - mb.f; mb.v *= 0.4; }
    mb.v = Math.min(4.2, Math.max(1.4, mb.v + dt * 12 * Math.max(ax, ay))); mb.f += mb.v * dt;
    if(mb.f >= 1){ mb.cx = mb.tx; mb.cy = mb.ty; mb.tx = mb.ty = null; mb.f = 0; sfx('roll');
      if(mb.cx === Mz.hole[0] && mb.cy === Mz.hole[1] && act){ mb.drop = 0; mb.sent = false; sfx('plop'); } } }
  const x = mb.tx == null ? mb.cx : mb.cx + (mb.tx - mb.cx) * mb.f, y = mb.ty == null ? mb.cy : mb.cy + (mb.ty - mb.cy) * mb.f;
  P.marble.position.set(z.X(x), z.X(y), 0.09); P.marble.rotation.set(-y * 2.2, x * 2.2, 0); }
// 🌀 which way the marble must go next + how far to roll the box (screen, CCW +) to make gravity pull it there — the 💡 hint, the 👆 hand and the tests use it
function tiltNeed(id){ const P = W.locks[id]; if(!P || !P.mb) return null; const mb = P.mb, cx = mb.tx == null ? mb.cx : mb.tx, cy = mb.ty == null ? mb.cy : mb.ty, d = ENG.mazeStep(P.l.maze, cx, cy); if(!d) return null;
  const g = gravIn(P), ag = Math.atan2(g.y, g.x), at = Math.atan2(d[1], d[0]), s = faceToCam(P) >= 0 ? 1 : -1; let roll = -(at - ag) * s; while(roll > Math.PI) roll -= Math.PI * 2; while(roll < -Math.PI) roll += Math.PI * 2;
  const a = screenOf(P.g), b = screenOf(P.g, new K.T.Vector3(d[0] * 0.3, d[1] * 0.3, 0)), sx = b.x - a.x, sy = b.y - a.y;
  return {dir: d, roll, arrow: Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? '➡️' : '⬅️') : (sy > 0 ? '⬇️' : '⬆️')}; }
function rollBox(da){ const {T} = K; if(!W.box || !da) return; W.focusQ = null; W.qv = {x: 0, y: 0}; const c = new T.Vector3(); W.box.getWorldPosition(c);
  W.box.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(W.cam.position.clone().sub(c).normalize(), da)); if(G) G.turned = (G.turned || 0) + Math.abs(da) * 60; }
// ⚙️ the crank's angle (CCW +) → the big gear turns ½ as far, same way (2 meshes) · the big gear's quarter q (clockwise) = rotation −q·90°
function crankQ(A){ return ((Math.round(-A / 2 / (Math.PI / 2)) % 4) + 4) % 4; }
// 🎵 the tune: each bar flashes + sings, one after another (so a kid with the sound off can SEE it too)
function playTune(P){ const ks = P.l.steps.filter(x => x.v === 'chime').map(x => x.k); P.tune = {t: -0.25, list: ks.map((k, i) => ({k, at: i * 0.5, done: false}))}; P.heard = true; act('look'); }
function tuneTick(P, dt){ const T2 = P.tune; if(!T2) return; T2.t += dt; T2.list.forEach(x => { if(!x.done && T2.t >= x.at){ x.done = true; P.fl[x.k] = 1; sfx('note', x.k); } }); if(T2.t > T2.list.length * 0.5 + 0.4) P.tune = null; }
function beamTick(P, t){ const {T} = K, L = P.lt, bm = ENG.beam(P.l, P.pose.mir), m = new T.Matrix4(), q = new T.Quaternion(), pts = bm.pts.map(p => [L.X(p[0]), L.X(p[1])]);
  if(bm.hit) pts[pts.length - 1] = P.eyeAt.slice(); let n = 0;
  for(let i = 0; i < pts.length - 1 && n < 12; i++){ const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy); if(len < 1e-3) continue;
    P.ray.setMatrixAt(n++, m.compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.1), q.setFromAxisAngle(new T.Vector3(0, 0, 1), Math.atan2(dy, dx)), new T.Vector3(len + 0.03, 0.035 + Math.sin(t * 9) * 0.006, 0.02))); }
  P.ray.count = n; P.ray.instanceMatrix.needsUpdate = true; P.lit = bm.hit; P.eye.material.color.setHex(bm.hit ? (Math.sin(t * 6) > -0.2 ? 0x8FFFF4 : 0x4FE0D0) : 0x24525A); }
function buildMoment(P){ const {T, Bld, G: GE, M: MX} = K, r = P.l.r, kind = MOMENT[P.l.mod] || 'latch', g = new T.Group(), hold = new T.Group(); P.momK = kind;
  g.position.set(r * 0.8, r * 0.8, 0.03); g.add(hold); P.rise.add(g); P.mom = hold; const b = new Bld();
  if(kind === 'latch'){ g.position.set(r * 0.84, r * 0.5, 0.03); b.add(GE.box, WOOD.brass, MX(0, r * 0.2, 0.01, 0, 0, 0, 0.055, r * 0.4, 0.03)); b.add(GE.box, WOOD.brass, MX(0, r * 0.4, 0.04, 0, 0, 0, 0.055, 0.04, 0.07)); b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.01, 0, 0, Math.PI / 2, 0.05, 0.08, 0.05)); }
  else if(kind === 'pin'){ b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.0, Math.PI / 2, 0, 0, 0.05, 0.16, 0.05)); b.add(GE.ico1, '#FFC845', MX(0, 0, 0.09, 0, 0, 0, 0.09, 0.09, 0.09));
    const hole = new Bld(); hole.add(GE.cyl8, '#120A05', MX(0, 0, -0.025, Math.PI / 2, 0, 0, 0.1, 0.01, 0.1)); g.add(hole.mesh(K.TOON, false)); }
  else if(kind === 'door'){ const dd = r * 0.32; const bk = new Bld(); bk.add(GE.box, '#120A05', MX(0, 0, -0.02, 0, 0, 0, dd, dd, 0.01)); g.add(bk.mesh(K.TOON, false));
    const gm = new T.Mesh(GE.oct, new T.MeshBasicMaterial({color: 0x7FFFE8})); gm.userData.keepGeo = true; gm.scale.set(dd * 0.4, dd * 0.55, 0.03); gm.position.z = -0.01; g.add(gm); P.momGem = gm; gm.visible = false;
    hold.position.x = -dd / 2; b.add(GE.box, WOOD.brass, MX(dd / 2, 0, 0, 0, 0, 0, dd, dd, 0.025)); b.add(GE.ico1, WOOD.brassD, MX(dd * 0.85, 0, 0.02, 0, 0, 0, 0.035, 0.035, 0.03)); }
  else { const c = new Bld(); for(let i = 0; i < 4; i++) c.add(GE.cyl8, '#C9CED6', MX(0, 0, i * 0.03, Math.PI / 2, 0, 0, 0.09, 0.012, 0.09)); P.coil = c.mesh(K.TOON, false); g.add(P.coil);
    b.add(GE.cyl8, WOOD.brass, MX(0, 0, 0.02, Math.PI / 2, 0, 0, 0.12, 0.03, 0.12)); b.add(GE.ico1, '#FFC845', MX(0, 0, 0.05, 0, 0, 0, 0.06, 0.06, 0.05)); }
  hold.add(b.mesh(K.TOON, true)); }
function momentTick(P, dt){ const d = Math.min(dt, 1 / 30), tg = P.l.open ? 1 : 0; P.mv += ((tg - P.mx) * 260 - P.mv * 16) * d; P.mx += P.mv * d; const x = P.mx, h = P.mom; if(!h) return;
  if(P.momK === 'latch') h.rotation.x = x * 1.9;
  else if(P.momK === 'pin'){ h.position.z = -0.08 + x * 0.17; h.visible = x > 0.03; }   // hidden until the lock opens
  else if(P.momK === 'door'){ h.rotation.y = -x * 1.9; if(P.momGem) P.momGem.visible = x > 0.08; }
  else { h.position.z = x * 0.16; if(P.coil) P.coil.scale.z = 0.3 + Math.max(0, x) * 2.2; } }

/* ---------- 🔬 pb-r1d-a Secret Sight (Aowu 2026-12-04 17:41: "also make use of ultraviolet light, laser infrared, thermo or more") ----------
   Three locks that hide their answer from your eyes until you use the right "science sight":
   🟣 uv     — a dark panel of 4 keys · sweep the UV torch over it → invisible-ink numbers glow on the keys → press them 1 → 2 → 3 …
   🔴 laser  — 4 buttons, invisible infrared beams cross all but ONE · put on the 🥽 goggles (green night vision) → press the button with no beam · the beams move every time
   🌡️ thermo — a thief pressed some keys · switch on the heat camera → warm fingerprints glow · the COOLEST was pressed first → press coolest → hottest
   Each: its own build · its own sounds · a screen tint while the sight is on (violet · night-vision green · thermal) · its own open flourish. */
const SIGHT = {uv: {v: 'ink', on: 'shone', dev: 'torch', tint: 'uv'}, laser: {v: 'gap', on: 'gog', dev: 'goggles', tint: 'nv'}, thermo: {v: 'warm', on: 'heat', dev: 'cam', tint: 'th'}};
const SIGHT_SYM = ['star', 'moon', 'heart', 'diamond'], SIGHT_ABC = ['A', 'B', 'C', 'D'];
function sgTex(draw, w, h){ const c = document.createElement('canvas'); c.width = w || 128; c.height = h || 128; draw(c.getContext('2d'), c.width, c.height); const t = new K.T.CanvasTexture(c); t.colorSpace = K.T.SRGBColorSpace; return t; }
function sgShape(g, kind, x, y, s){ g.beginPath();
  if(kind === 'star'){ for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  else if(kind === 'moon'){ g.arc(x, y, s, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + s * 0.45, y - s * 0.25, s * 0.85, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over'; }
  else if(kind === 'heart'){ g.moveTo(x, y + s * 0.85); g.bezierCurveTo(x - s * 1.3, y - s * 0.1, x - s * 0.55, y - s * 1.05, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.55, y - s * 1.05, x + s * 1.3, y - s * 0.1, x, y + s * 0.85); g.fill(); }
  else { g.moveTo(x, y - s); g.lineTo(x + s * 0.75, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.75, y); g.closePath(); g.fill(); } }
function sgPlane(w, h, tex, color, add){ const {T} = K, m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: tex || null, color: color == null ? 0xFFFFFF : color, transparent: true, opacity: 0, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending}));
  m.raycast = () => {}; return m; }   // glows + washes never catch a finger (the key under them does)
// 🌡️ the heat-camera palette: cold navy → purple → red → orange → yellow → white-hot
const HEAT_STOPS = [[0, 0x16105A], [0.35, 0x7A1FA8], [0.55, 0xE0402A], [0.75, 0xFF9A1F], [0.9, 0xFFE45A], [1, 0xFFFFFF]];
function heatCol(h, out){ const C = K.T.Color; let a = HEAT_STOPS[0], b = HEAT_STOPS[HEAT_STOPS.length - 1]; for(let i = 0; i < HEAT_STOPS.length - 1; i++) if(h >= HEAT_STOPS[i][0] && h <= HEAT_STOPS[i + 1][0]){ a = HEAT_STOPS[i]; b = HEAT_STOPS[i + 1]; break; }
  const k = (h - a[0]) / Math.max(1e-6, b[0] - a[0]); return (out || new C()).set(a[1]).lerp(new C(b[1]), Math.max(0, Math.min(1, k))); }
function sightKeys(l){ const r = l.r;   // where the 4 keys sit (lock-local)
  if(l.mod === 'laser') return {x: [0, 1, 2, 3].map(j => (j - 1.5) * 0.4 * r), y: [0, 1, 2, 3].map(() => -0.1 * r), kr: 0.15 * r};
  if(l.mod === 'thermo') return {x: [-0.42, 0.2, -0.42, 0.2].map(v => v * r), y: [0.1, 0.1, -0.52, -0.52].map(v => v * r), kr: 0.24 * r};
  return {x: [-0.34, 0.36, -0.34, 0.36].map(v => v * r), y: [0.16, 0.16, -0.52, -0.52].map(v => v * r), kr: 0.23 * r}; }
function buildSight(P, base, mk){ const {T, Bld, G: GE, M: MX} = K, l = P.l, r = l.r, m = l.mod, Kp = sightKeys(l);
  P.sg = {kind: m, keys: Kp, kp: [0, 0, 0, 0], flash: [0, 0, 0, 0], glow: [0, 0, 0, 0], seen: 0, devK: 0, wash: 0, alarm: 0, view: 0, beamK: [1, 1, 1, 1], cool: 0};
  const S = P.sg, devAt = m === 'uv' ? [-0.6 * r, 0.6 * r] : [-0.78 * r, 0.78 * r]; S.home = devAt;
  // the panel (each sight its own dark colour) + a brass rim
  const pc = m === 'uv' ? '#1D1530' : m === 'laser' ? '#171C22' : '#1B2029', pw = r * 1.66, ph = r * 1.36, py = -0.17 * r;
  base.add(GE.box, pc, MX(0, py, 0.025, 0, 0, 0, pw, ph, 0.02));
  if(BQ.on) bqRim(base, 0, py, pw + 0.01, ph + 0.01, 0.045); else [[0, py + ph / 2, pw + 0.05, 0.035], [0, py - ph / 2, pw + 0.05, 0.035], [pw / 2, py, 0.035, ph + 0.05], [-pw / 2, py, 0.035, ph + 0.05]].forEach(([x, y, sx, sy]) => base.add(GE.box, WOOD.brassD, MX(x, y, 0.045, 0, 0, 0, sx, sy, 0.04)));
  S.washM = sgPlane(pw, ph, null, m === 'uv' ? 0x8A4DFF : m === 'laser' ? 0x2CFF6A : 0x2A2AA0, true); S.washM.position.set(0, py, 0.04); P.rise.add(S.washM);
  // the 4 keys
  S.key = [0, 1, 2, 3].map(j => { const b = new Bld(), kr = Kp.kr, cap = m === 'laser' ? '#8E2A24' : m === 'uv' ? '#3B3352' : '#D9D2C2';   // 🟣 dark keys: the ink shows best on them
    base.add(GE.cyl8, '#0D0A12', MX(Kp.x[j], Kp.y[j], 0.04, Math.PI / 2, 0, 0, kr * 2.25, 0.03, kr * 2.25));
    if(BQ.on){ bqCup(b, kr * 1.05, 0, 0, 0.03, WOOD.brassD, 9); b.add(GE.cyl8, cap, MX(0, 0, 0.085, Math.PI / 2, 0, 0, kr * 1.75, 0.05, kr * 1.75)); b.paintV(bqTurn([[kr * 0.86, 0], [kr * 0.9, 0], [kr * 0.9, 0.012], [kr * 0.82, 0.014]], 9), bqEnamel(cap), MX(0, 0, 0.098)); }   /* a turned lip on the key cap · the face picture stays flat on top */
    else { b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.05, Math.PI / 2, 0, 0, kr * 2.1, 0.04, kr * 2.1)); b.add(GE.cyl8, cap, MX(0, 0, 0.085, Math.PI / 2, 0, 0, kr * 1.75, 0.05, kr * 1.75)); }
    const h = mk('key' + j, b); h.position.set(Kp.x[j], Kp.y[j], 0);
    if(m !== 'laser'){ const tx = sgTex((g, w) => { g.fillStyle = m === 'uv' ? '#9C8CC4' : '#3A3226';
        if(m === 'uv') sgShape(g, SIGHT_SYM[j], w / 2, w / 2, w * 0.3); else { g.font = '800 76px Fredoka, SPThai, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SIGHT_ABC[j], w / 2, w / 2 + 4); } });
      const f = new T.Mesh(new T.CircleGeometry(kr * 0.78, 24), new T.MeshBasicMaterial({map: tx, transparent: true})); f.position.z = 0.112; h.add(f); }
    const ring = new T.Mesh(new T.RingGeometry(kr * 0.95, kr * 1.12, 28), new T.MeshBasicMaterial({color: 0x5CFF8A, transparent: true, opacity: 0, depthWrite: false})); ring.position.z = 0.115; h.add(ring); h.userData.ring = ring;
    return h; });
  if(m === 'uv'){   // 🟣 secret ink: a glowing number on each inked key (hidden until the UV light is on it) + the torch
    const ink = ENG.inkOf(l); S.ink = ink;
    S.inkM = [0, 1, 2, 3].map(j => { if(!ink[j]) return null; const tx = sgTex((g, w) => { g.fillStyle = 'rgba(18,10,34,.88)'; g.beginPath(); g.arc(w / 2, w / 2, w * 0.36, 0, Math.PI * 2); g.fill();   // fluorescent ink (glows yellow-green under UV) over the symbol
        g.font = '900 150px Fredoka, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.shadowColor = '#B6FF3A'; g.shadowBlur = 30; g.lineWidth = 16; g.strokeStyle = '#7CFF2A'; g.strokeText(String(ink[j]), w / 2, w / 2 + 10);
        g.shadowBlur = 0; g.fillStyle = '#F2FFC8'; g.fillText(String(ink[j]), w / 2, w / 2 + 10); }, 256, 256);   // fluorescent ink (glows yellow-green under UV)
      const q = sgPlane(Kp.kr * 2.2, Kp.kr * 2.2, tx, 0xFFFFFF, false); q.position.z = 0.135; S.key[j].add(q); return q; });
    const tb = new Bld(); tb.add(GE.cyl8, '#3B3F48', MX(-0.07, 0.07, 0.17, 0, 0, Math.PI / 4, 0.07, 0.2, 0.07)); tb.add(GE.cyl8, '#5A2E9A', MX(0, 0, 0.17, 0, 0, Math.PI / 4, 0.1, 0.07, 0.1));
    tb.add(GE.cyl8, '#C8A6FF', MX(0.03, -0.03, 0.17, 0, 0, Math.PI / 4, 0.075, 0.02, 0.075)); tb.add(GE.box, '#E3C44A', MX(-0.1, 0.1, 0.205, 0, 0, Math.PI / 4, 0.035, 0.05, 0.02));
    const th = mk('torch', tb); th.children[0].position.set(-0.09, 0.09, 0); th.position.set(...devAt, 0); S.dev = th; sightGrip(th, 'torch', l.id, -0.05, 0.05, 0.17);   // the lens points at the light spot from up-left (the glow stays in view)
    S.spot = sgPlane(Kp.kr * 3.2, Kp.kr * 3.2, sgTex((g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(200,150,255,1)'); gr.addColorStop(0.55, 'rgba(140,80,255,.55)'); gr.addColorStop(1, 'rgba(90,40,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }), 0xFFFFFF, true);
    S.spot.position.set(...devAt, 0.118); P.rise.add(S.spot); S.at = devAt.slice(); }
  else if(m === 'laser'){   // 🔴 an emitter over every button + a catcher under it · the beams only show through the 🥽 goggles
    S.beam = [0, 1, 2, 3].map(j => { const x = Kp.x[j], top = 0.5 * r, bot = -0.74 * r;
      if(BQ.on) [top + 0.03, bot - 0.03].forEach(y => { base.paintV(GE.box, bqBrass('#5A626C', {n: BQZ, pat: 0}), MX(x, y, 0.06, 0, 0, 0, 0.075, 0.065, 0.06)); }); else { base.add(GE.box, '#3A4048', MX(x, top + 0.03, 0.06, 0, 0, 0, 0.07, 0.06, 0.06)); base.add(GE.box, '#3A4048', MX(x, bot - 0.03, 0.06, 0, 0, 0, 0.07, 0.06, 0.06)); }
      const led = new T.Mesh(GE.ico1, new T.MeshBasicMaterial({color: 0x4A0F0F})); led.userData.keepGeo = true; led.scale.set(0.028, 0.028, 0.02); led.position.set(x, top, 0.1); led.raycast = () => {}; P.rise.add(led);
      const bm = sgPlane(0.022, top - bot, null, 0xFF2A2A, true); bm.position.set(x, (top + bot) / 2, 0.15); P.rise.add(bm);
      const halo = sgPlane(0.08, top - bot, sgTex((g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,40,40,0)'); gr.addColorStop(0.5, 'rgba(255,60,60,.8)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 32, 8), 0xFFFFFF, true);
      halo.position.set(x, (top + bot) / 2, 0.145); P.rise.add(halo); return {bm, halo, led}; });
    const gb = new Bld(); [-1, 1].forEach(s => { gb.add(GE.cyl8, '#2B2F36', MX(s * 0.075, 0, 0.13, Math.PI / 2, 0, 0, 0.12, 0.06, 0.12)); gb.add(GE.cyl8, '#3CFF7A', MX(s * 0.075, 0, 0.165, Math.PI / 2, 0, 0, 0.085, 0.015, 0.085)); });
    gb.add(GE.box, '#2B2F36', MX(0, 0.01, 0.13, 0, 0, 0, 0.06, 0.03, 0.04)); gb.add(GE.box, '#C9453A', MX(0, 0.07, 0.11, 0, 0, 0, 0.26, 0.025, 0.02));
    const gh = mk('goggles', gb); gh.position.set(...devAt, 0); S.dev = gh; sightGrip(gh, 'goggles', l.id, 0, 0.02, 0.17); }
  else {   // 🌡️ the heat camera + a hot/cold scale bar + a warm smudge on each key the thief pressed
    const heat = ENG.heatOf(l); S.heatV = heat;
    const cb = new Bld(); cb.add(GE.box, '#2A2E36', MX(0, 0, 0.12, 0, 0, 0, 0.2, 0.15, 0.1)); cb.add(GE.cyl8, '#11141A', MX(0.03, 0, 0.18, Math.PI / 2, 0, 0, 0.1, 0.04, 0.1)); cb.add(GE.cyl8, '#FF6A2A', MX(0.03, 0, 0.2, Math.PI / 2, 0, 0, 0.06, 0.01, 0.06));
    cb.add(GE.box, '#FFC845', MX(-0.06, 0.09, 0.15, 0, 0, 0, 0.05, 0.03, 0.03)); const ch = mk('cam', cb); ch.position.set(...devAt, 0); S.dev = ch; sightGrip(ch, 'cam', l.id, 0, 0, 0.16);
    const bar = new T.Mesh(new T.PlaneGeometry(0.07, r * 1.1), new T.MeshBasicMaterial({map: sgTex((g, w, h) => { for(let y = 0; y < h; y++){ g.fillStyle = '#' + heatCol(1 - y / h).getHexString(); g.fillRect(0, y, w, 1); } }, 8, 64)}));
    bar.position.set(0.72 * r, -0.2 * r, 0.05); bar.raycast = () => {}; P.rise.add(bar); S.bar = bar;
    const smudge = sgTex((g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 3; for(let i = 1; i < 6; i++){ g.beginPath(); g.ellipse(w / 2 + 4, w / 2 + 6, i * 8, i * 10, 0.3, 0, Math.PI * 2); g.stroke(); } });   // a fingerprint
    S.heatM = [0, 1, 2, 3].map(j => { const q = sgPlane(Kp.kr * 2.6, Kp.kr * 2.6, smudge, 0xFFFFFF, false); q.position.z = 0.122; S.key[j].add(q); return q; }); }
}
// 🐞 pb-r1d-b (Aowu 📱 21:22): the devices were tiny + half off the lock's plate → a finger on the torch handle turned the WHOLE box. A never-drawn grip disc (finger size) rides with each device.
function sightGrip(h, part, id, x, y, rad){ const {T} = K, m = new T.Mesh(new T.CircleGeometry(rad, 16), W.padMat || (W.padMat = new T.MeshBasicMaterial({visible: false}))); m.position.set(x, y, 0.22); m.userData.part = part; m.userData.lockId = id; h.add(m); h.userData.grip = m; }   // hidden once the sight is on (it must never cover a key)
// a finger on the lock's plate → which key it is near (small fingers miss small keys) · or the sight device while it is still off
function sightPod(P, loc){ const S = P.sg, Kp = S.keys, on = P.pose[SIGHT[P.l.mod].on]; let best = -1, bd = 1e9;
  for(let j = 0; j < 4; j++){ const d = Math.hypot(loc.x - Kp.x[j], loc.y - Kp.y[j]); if(d < bd){ bd = d; best = j; } }
  if(bd < Kp.kr * 1.6) return 'key' + best;
  if(!on && Math.hypot(loc.x - S.dev.position.x + 0.05, loc.y - S.dev.position.y - 0.05) < P.l.r * 0.55) return SIGHT[P.l.mod].dev;
  return null; }
function sightMain(P){ return P.pose[SIGHT[P.l.mod].on] ? null : SIGHT[P.l.mod].dev; }
function sightPartFor(P, n){ const z = P.parts; if(n.v === 'shine') return z.torch; if(n.v === 'goggles') return z.goggles; if(n.v === 'heat') return z.cam;
  if(n.v === 'ink' || n.v === 'gap' || n.v === 'warm') return z['key' + n.k]; return null; }
function sightTap(P, h){ const id = P.l.id, Sd = SIGHT[P.l.mod];
  if(h.part === 'torch'){ if(!P.pose.shone){ P.wob = 0.4; showMoveTip(id, 'shine', true); } return true; }
  if(h.part === 'goggles' || h.part === 'cam'){ if(!P.pose[Sd.on]) move(id, {v: h.part === 'goggles' ? 'goggles' : 'heat'}); return true; }
  const m = /^key(\d)/.exec(h.part); if(!m) return false; const j = Number(m[1]);
  if(Sd.v !== 'gap' && (P.pose.keys >> j) & 1){ P.wob = 0.3; P.wobJ = j; return true; }   // a key already right stays right (🟣 🌡️ each key once) · 🐞 pb-r1e: a 🔴 laser safe button can be safe AGAIN later (was: the tap was eaten → stuck)
  P.sg.kp[j] = 0.16; move(id, {v: Sd.v, k: j}); return true; }
// 🟣 the sweep: the torch follows the finger over the panel · every key it passes shows its ink · all 4 seen = the move
function localAt(P, x, y){ const {T} = K, r = cv.getBoundingClientRect(), p = new T.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
  W.ray.setFromCamera(p, W.cam); const n = new T.Vector3(0, 0, 1).applyQuaternion(P.g.getWorldQuaternion(new T.Quaternion())), o = P.g.localToWorld(new T.Vector3(0, 0, 0.13));
  const hit = W.ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n, o), new T.Vector3()); return hit ? P.g.worldToLocal(hit) : null; }
function sightSweep(P, p){ const S = P.sg, r = P.l.r, q = localAt(P, p.x, p.y); if(!q || P.pose.shone) return; S.drag = true;
  S.at = [Math.max(-r * 0.92, Math.min(r * 0.92, q.x)), Math.max(-r * 0.92, Math.min(r * 0.92, q.y))];
  if(!S.hum || performance.now() - S.hum > 260){ S.hum = performance.now(); sfx('uvhum'); }
  for(let j = 0; j < 4; j++) if(Math.hypot(S.at[0] - S.keys.x[j], S.at[1] - S.keys.y[j]) < S.keys.kr * 1.35 && !((S.seen >> j) & 1)){ S.seen |= 1 << j; if(S.ink[j]) sfx('inkglow', j); }
  if(S.seen === 15 && lockActive(P.l.id)){ S.drag = false; move(P.l.id, {v: 'shine'}); } }
function sightSweepEnd(P){ const S = P.sg; S.drag = false; if(!P.pose.shone){ P.wob = 0.3; if(S.seen) say('🟣 Keep sweeping — light up ALL 4 keys!', 'small'); else showMoveTip(P.l.id, 'shine', true); } }
// the path a finger takes for the sweep (torch → every key) — the 👆 hand + the tests
function sightPath(id){ const P = W.locks[id]; if(!P || !P.sg) return null; const {T} = K, S = P.sg, pts = [screenOf(P.parts.torch.children[0], new T.Vector3(0, 0, 0.17))];
  [0, 1, 3, 2, 0].forEach(j => pts.push(screenOf(P.g, new T.Vector3(S.keys.x[j], S.keys.y[j], 0.13)))); return pts; }
// every frame: the sight device · glows · beams · heat · the screen tint
function sightAnim(P, dt, t, act, wob){ const S = P.sg, l = P.l, pz = P.parts, e = 1 - Math.exp(-dt * 9), Sd = SIGHT[l.mod], on = !!P.pose[Sd.on] && !l.open;
  S.view += ((on ? 1 : 0) - S.view) * e; S.alarm = Math.max(0, S.alarm - dt * 1.6); if(S.dev.userData.grip) S.dev.userData.grip.visible = !P.pose[Sd.on] && !l.open;
  S.key.forEach((h, j) => { S.kp[j] = Math.max(0, S.kp[j] - dt); S.flash[j] = Math.max(0, S.flash[j] - dt * 1.8); const done = (P.pose.keys >> j) & 1;
    h.position.z = -(S.kp[j] > 0 ? 0.035 : 0) - (done ? 0.012 : 0); h.rotation.z = j === P.wobJ ? wob * 0.4 : 0; h.userData.ring.material.opacity = done ? 0.95 : S.flash[j] > 0 ? (Math.sin(t * 30) > 0 ? 0.9 : 0) : 0;
    h.userData.ring.material.color.setHex(done ? 0x5CFF8A : 0xFF4040); });
  if(l.mod === 'uv'){ const home = S.home, park = P.pose.shone || l.open; if(!S.drag){ S.at[0] += (home[0] - S.at[0]) * e; S.at[1] += (home[1] - S.at[1]) * e; if(!park) S.seen = 0; }   // let go before all 4 = sweep again
    pz.torch.position.set(S.at[0], S.at[1], 0.0); pz.torch.rotation.z = wob * 0.4 + (S.drag ? Math.sin(t * 7) * 0.06 : 0); S.spot.position.set(S.at[0], S.at[1], 0.118);
    S.spot.material.opacity = S.drag ? 0.75 + Math.sin(t * 20) * 0.08 : 0; S.washM.material.opacity = S.view * (0.16 + Math.sin(t * 3) * 0.03);
    S.inkM.forEach((q, j) => { if(!q) return; const near = S.drag ? Math.max(0, 1 - Math.hypot(S.at[0] - S.keys.x[j], S.at[1] - S.keys.y[j]) / (S.keys.kr * 2.2)) : 0, tg = l.open ? 0 : Math.max(near, S.view * 0.95);
      S.glow[j] += (tg - S.glow[j]) * (1 - Math.exp(-dt * 14)); q.material.opacity = S.glow[j] * (0.85 + Math.sin(t * 5 + j) * 0.15) * ((P.pose.keys >> j) & 1 ? 0.45 : 1); }); }
  else if(l.mod === 'laser'){ const bmd = ENG.beamed(l); pz.goggles.visible = !P.pose.gog || l.open; pz.goggles.position.z = (P.pose.gog ? 0.1 : 0) + Math.sin(t * 2) * 0.006; pz.goggles.rotation.z = wob * 0.4;
    S.washM.material.opacity = S.view * 0.13 + S.alarm * 0.25; if(S.alarm > 0) S.washM.material.color.setHex(Math.sin(t * 24) > 0 ? 0xFF2020 : 0x2CFF6A); else S.washM.material.color.setHex(0x2CFF6A);
    S.beam.forEach((B, j) => { const want = bmd[j] && !l.open ? 1 : 0; S.beamK[j] += (want - S.beamK[j]) * (1 - Math.exp(-dt * 7)); const vis = Math.max(S.view, S.alarm) * S.beamK[j];
      B.bm.material.opacity = vis * (0.9 + Math.sin(t * 40 + j) * 0.1); B.halo.material.opacity = vis * 0.55; B.bm.scale.y = B.halo.scale.y = Math.max(0.01, S.beamK[j]);
      B.led.material.color.setHex(want ? (S.view > 0.5 ? 0xFF3030 : 0x5A1414) : 0x1A1A1A); }); }
  else { S.washM.material.opacity = S.view * 0.28; S.cool = Math.max(0, S.cool - dt * 0.5);
    S.heatM.forEach((q, j) => { const hv = S.heatV[j], done = (P.pose.keys >> j) & 1, tg = l.open ? 0 : S.view * (hv > 0 ? (done ? 0.25 : 1) : 0.35);
      S.glow[j] += (tg - S.glow[j]) * e; heatCol(hv > 0 ? hv * (1 - S.cool) : 0.06, q.material.color); q.material.opacity = S.glow[j] * (hv > 0 ? 0.92 + Math.sin(t * 3 + j) * 0.08 : 0.6); });
    if(pz.cam){ pz.cam.rotation.z = wob * 0.4; pz.cam.position.z = S.view * 0.03; } S.bar.material.opacity = 1; }
  if(act && on && faceToCam(P) > 0.5) sightTint(Sd.tint); }
// the screen tint while a sight is on (a violet glow · green night vision with scan lines · thermal) — set every frame by the active lock, cleared by the loop
let SIGHT_TINT = '', SIGHT_SEEN = 0;
function sightTint(k){ SIGHT_TINT = k; SIGHT_SEEN = performance.now(); }
function sightTintTick(){ const el = $('bx-sight'); if(!el) return; const k = performance.now() - SIGHT_SEEN < 120 && G && !G.ending ? SIGHT_TINT : ''; if(el.dataset.k !== k){ el.dataset.k = k; el.className = k ? 'on ' + k : ''; } }
function sightEvent(e, P){ const m = P.l.mod, S = P.sg;
  if(e.type === 'step'){ if(e.v === 'shine') say('🟣 Secret ink! Press the keys 1 → 2 → 3…', 'small');
    if(e.v === 'goggles'){ say('🥽 Night vision! Press the button with NO red beam', 'small'); act('look'); }
    if(e.v === 'heat'){ say('🌡️ Warm fingerprints! The coolest one was pressed first', 'small'); act('look'); }
    if(e.v === 'gap' && e.i < e.of) sfx('beamshift'); }
  if(e.type === 'nope' || e.type === 'reset'){ if(e.k !== undefined && e.k >= 0 && e.k < 4) S.flash[e.k] = 0.9;
    if(m === 'laser' && e.v === 'gap'){ S.alarm = 1; sfx('alarm'); say('🚨 Beep! A beam crosses that one', 'small'); }
    else if(m === 'thermo' && e.v === 'warm') say('❄️ Not that one — find the COOLEST glow first', 'small');
    else if(m === 'uv' && e.v === 'ink') say(P.pose.shone ? '🔢 Follow the glowing numbers: 1, 2, 3…' : '🟣 Nothing to see yet — sweep the UV torch first', 'small');
    else if(SIGHT[m] && e.v !== SIGHT[m].v && !P.pose[SIGHT[m].on]) say({uv: '🟣 Sweep the UV torch first', laser: '🥽 Put the goggles on first', thermo: '🌡️ Switch the heat camera on first'}[m], 'small'); }
  if(e.type === 'reset' || e.type === 'relock'){ S.seen = 0; } }
function sightFlourish(P){ const m = P.l.mod, S = P.sg;
  if(m === 'uv'){ sfx('shine'); S.key.forEach((h, j) => setTimeout(() => burst(h, 3, 0.035), j * 90)); }
  else if(m === 'laser'){ sfx('powerdown'); burst(P.g, 8, 0.04); }
  else { sfx('hiss'); S.cool = 1; burst(P.g, 10, 0.05); } }
function sightTip(P, n){ const Kp = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
  if(n.v === 'ink'){ const j = P.l.steps.slice(0, P.l.step + 1).filter(x => x.v === 'ink').length; return '🔢 Press the key with the glowing ' + j + (P.pose.shone ? '' : ' (sweep the UV torch first)'); }
  if(n.v === 'gap') return '🔴 Press the button with NO red beam — it is button ' + (n.k + 1) + ' from the left';
  if(n.v === 'warm') return '🔥 Press the coolest glowing key — the ' + Kp[n.k] + ' one (' + SIGHT_ABC[n.k] + ')';
  if(n.v === 'shine') return '🟣 Drag the UV torch over all 4 keys';
  return null; }
/* ---------- ✋ pb-r1e 2-finger locks + 🧠 think locks (Aowu 📱 18:30 2026-12-04, pitch §9g) — born here ----------
   ✋ 🤏 clamp (pinch OUT: spread the jaws) · 🤏 spring catch (pinch IN: squeeze the tabs, the red bar lifts) · 🔄 jar lid (2-finger twist, the lid comes off) · ✌️ heavy panel (2-finger drag; one finger only wobbles it)
      → each frees a pin knob (pull · turn · push after) · 💻 Shift + drag (spread / squeeze / twist) · Alt + drag (heave) · Q / E (twist) · ⚙️ "One-finger moves" = any drag does it · a 🖐️ coach shows the fingers the first time
   🧠 a mini puzzle decides WHICH: 🔢 sum (dial numbers) · 🧩 what comes next (signs on the lever lamps, the lamps stay dark) · 🕵️ logic clue (🔴 two buttons have no beam) ·
      👀 odd one out (4 drawer tiles, one mirrored) · 🗺️ map (4 studs, one hides the button — the map is on the lock BEFORE) · the card sits top-left (#bx-think) · 1st 💡 = what kind of puzzle, 2nd = the answer */
const G2_TIP = {spread: '🤏 Two fingers on the clamp — spread them APART', squeeze: '🤏 Two fingers on the spring catch — squeeze them TOGETHER', twist: '🔄 Two fingers on the jar lid — twist them round', heave: '✌️ Too heavy for one finger — drag the panel with TWO'};
const G2_KEY = {spread: '💻 Shift + drag outward', squeeze: '💻 Shift + drag inward', twist: '💻 Q / E', heave: '💻 Alt + drag'};
const TK_SIGN = ['●', '▲', '■', '◆'], TK_SIGN_COL = ['#E5484D', '#3E8EF7', '#3FBF6F', '#FFC845'], TK_SIGN_NAME = ['red circle', 'blue triangle', 'green square', 'yellow diamond'];
const TK_CORNER = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
function tkPlane(w, h, tex){ const {T} = K, m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false})); return m; }
function buildG2(P, base, mk, pinKnob){ const {Bld, G: GE, M: MX} = K, l = P.l, r = l.r, m = l.mod;
  base.add(GE.cyl8, '#120A05', MX(0, 0, 0.025, Math.PI / 2, 0, 0, r * 0.34, 0.03, r * 0.34));   // the pin hole
  if(m === 'clamp'){ if(BQ.on){ /* ✨ pb-q1c */ bqBlock(base, r * 1.75, r * 0.7, 0.03, 0.01, bqWood('#3A2216', {sun: 0}), 0, 0, 0.02); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => bqScrew(base, a * r * 0.8, c * r * 0.27, 0.035, 0.036, a * c)); const L = r * 1.5, th = []; for(let k = 0; k <= 14; k++) th.push([k % 2 ? 0.024 : 0.03, -L / 2 + k * L / 14]); th.unshift([0, -L / 2]); th.push([0, L / 2]); base.paintV(bqRodX(th, 6), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, -r * 0.22, 0.06)); base.paintV(bqRodX([[0, 0], [0.045, 0], [0.05, 0.03], [0.03, 0.05], [0.03, 0.09], [0, 0.1]], 8), bqBrass(WOOD.brass, {n: BQZ}), MX(L / 2, -r * 0.22, 0.06)); base.paintV(GE.cyl8, bqEnamel(WOOD.red), MX(L / 2 + 0.07, -r * 0.22, 0.06, 0, 0, 0, 0.024, r * 0.3, 0.024)); [-1, 1].forEach(sy => bqCap(base, WOOD.red, 0.03, 0.03, L / 2 + 0.07, -r * 0.22 + sy * r * 0.15, 0.045, 8)); } else base.add(GE.box, '#24140C', MX(0, 0, 0.02, 0, 0, 0, r * 1.75, r * 0.7, 0.03));
    [-1, 1].forEach(s => base.add(GE.prism, WOOD.cream, MX(s * r * 0.86, -r * 0.5, 0.05, 0, 0, -s * Math.PI / 2, 0.09, 0.1, 0.02)));   // ⟵ ⟶ spread
    P.g2p = [-1, 1].map(s => { const b = new Bld(); if(BQ.on){ bqBlock(b, r * 0.22, r * 0.95, 0.12, 0.022, bqBrass(WOOD.brass, {n: BQZ, rub: (x, y) => Math.max(0, 1 - Math.abs(y) / (r * 0.3))}), s * r * 0.08, 0, 0.08); [-1, 1].forEach(q => { bqBlock(b, r * 0.18, r * 0.13, 0.1, 0.012, bqBrass('#8E8A82', {n: BQZ, pat: 0}), -s * r * 0.04, q * r * 0.4, 0.1); for(let k = 0; k < 3; k++) b.add(GE.box, '#3A3630', MX(-s * r * 0.13, q * r * 0.4 + (k - 1) * r * 0.035, 0.12, 0, 0, 0, 0.01, 0.012, 0.06)); bqScrew(b, s * r * 0.1, q * r * 0.33, 0.142, 0.032, q); }); for(let i = -1; i <= 1; i++) b.add(GE.box, '#5A3A16', MX(s * r * 0.12, i * r * 0.12, 0.141, 0, 0, 0, 0.02, r * 0.08, 0.006)); } else { b.add(GE.box, WOOD.brass, MX(s * r * 0.08, 0, 0.08, 0, 0, 0, r * 0.22, r * 0.95, 0.12));
      [-1, 1].forEach(q => b.add(GE.box, WOOD.brassD, MX(-s * r * 0.04, q * r * 0.4, 0.1, 0, 0, 0, r * 0.18, r * 0.13, 0.1)));   // the jaws' teeth
      for(let i = -1; i <= 1; i++) b.add(GE.box, WOOD.dark, MX(s * r * 0.14, i * r * 0.18, 0.145, 0, 0, 0, 0.025, r * 0.1, 0.01)); }   // grip lines
      const h = mk(s < 0 ? 'clamp' : 'clampR', b); h.position.x = s * r * 0.2; return h; }); }
  else if(m === 'spring'){ if(BQ.on){ bqBlock(base, r * 1.8, r * 0.55, 0.03, 0.01, bqWood('#3A2216', {sun: 0}), 0, 0, 0.02); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, c]) => bqScrew(base, a * r * 0.83, c * r * 0.2, 0.035, 0.034, a * c)); } else base.add(GE.box, '#24140C', MX(0, 0, 0.02, 0, 0, 0, r * 1.8, r * 0.55, 0.03));
    [-1, 1].forEach(s => base.add(GE.prism, WOOD.cream, MX(s * r * 0.3, -r * 0.44, 0.05, 0, 0, s * Math.PI / 2, 0.09, 0.1, 0.02)));   // ⟶ ⟵ squeeze
    const bar = new Bld(); if(BQ.on){ bqBlock(bar, r * 0.9, r * 0.17, 0.06, 0.02, bqEnamel(WOOD.red), 0, 0, 0.1); [-1, 1].forEach(sx => bqScrew(bar, sx * r * 0.36, 0, 0.13, 0.03, sx)); } else { bar.add(GE.box, WOOD.red, MX(0, 0, 0.1, 0, 0, 0, r * 0.9, r * 0.17, 0.06)); bar.add(GE.box, '#E8735F', MX(0, 0, 0.135, 0, 0, 0, r * 0.7, r * 0.06, 0.01)); } P.g2bar = mk('catchbar', bar);
    P.g2p = [-1, 1].map(s => { const b = new Bld(); if(BQ.on){ bqBlock(b, r * 0.26, r * 0.66, 0.1, 0.022, bqBrass(WOOD.brass, {n: BQZ, rub: (x, y) => Math.max(0, 1 - Math.hypot(x, y) / (r * 0.2))}), 0, 0, 0.09); bqCap(b, WOOD.cream, 0.035, 0.02, 0, 0, 0.14, 10); } else { b.add(GE.box, WOOD.brass, MX(0, 0, 0.09, 0, 0, 0, r * 0.26, r * 0.66, 0.1)); b.add(GE.ico1, WOOD.cream, MX(0, 0, 0.15, 0, 0, 0, 0.07, 0.07, 0.04)); }
      if(BQ.on){ const L2 = r * 0.24, cp = [[0, 0]]; for(let k = 0; k <= 8; k++) cp.push([k % 2 ? 0.014 : 0.026, k * L2 / 8]); cp.push([0, L2]); b.paintV(bqRodX(cp, 6), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(s < 0 ? r * 0.13 : -r * 0.13 - L2, 0, 0.09)); } else for(let i = 0; i < 3; i++) b.add(GE.cyl8, WOOD.brassD, MX(-s * r * (0.19 + i * 0.07), 0, 0.09, 0, 0, Math.PI / 2, 0.04, r * 0.05, 0.04));   // the coil
      const h = mk(s < 0 ? 'spring' : 'springR', b); h.position.x = s * r * 0.64; return h; }); }
  else if(m === 'jar'){ if(BQ.on){ base.paintV(bqTurn([[r * 0.8, 0], [r * 0.97, 0], [r * 0.98, 0.025], [r * 0.93, 0.045], [r * 0.85, 0.04]], 24), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, 0, 0.0)); base.add(GE.cyl8, '#24140C', MX(0, 0, 0.015, Math.PI / 2, 0, 0, r * 1.7, 0.02, r * 1.7)); } else base.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.02, Math.PI / 2, 0, 0, r * 1.9, 0.04, r * 1.9));
    const b = new Bld(); if(BQ.on){ const R = r * 0.81; b.paintV(bqTurn([[0, 0.025], [R, 0.025], [R * 1.015, 0.06], [R * 0.99, 0.125], [R * 0.88, 0.14], [R * 0.72, 0.145], [0, 0.15]], 20), bqEnamel('#3E8EF7'), MX(0, 0, 0)); b.paintV(GE.cyl8, bqEnamel('#8DBEFF'), MX(0, 0, 0.148, Math.PI / 2, 0, 0, r * 1.1, 0.01, r * 1.1)); } else { b.add(GE.cyl8, '#3E8EF7', MX(0, 0, 0.08, Math.PI / 2, 0, 0, r * 1.62, 0.11, r * 1.62)); b.add(GE.cyl8, '#8DBEFF', MX(0, 0, 0.14, Math.PI / 2, 0, 0, r * 1.15, 0.02, r * 1.15)); }
    for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; b.add(GE.box, '#2B6CC4', MX(Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.8, 0.08, 0, 0, -a, 0.045, r * 0.13, 0.12)); }   // grip ridges
    [-1, 1].forEach(s => b.add(GE.ico1, WOOD.cream, MX(s * r * 0.3, r * 0.2, 0.16, 0, 0, 0, 0.06, 0.06, 0.02)));   // two finger dots
    P.g2p = [mk('jar', b)]; }
  else if(m === 'panel'){ P.g2dir = l.u > 0.1 ? -1 : 1;   // a pocket door: it slides into a slot at the plate's edge (never over a neighbour lock)
    base.add(GE.box, '#24140C', MX(0, 0, 0.015, 0, 0, 0, r * 1.9, r * 1.34, 0.02)); [-1, 1].forEach(s => base.add(GE.box, '#0C0703', MX(s * r * 0.93, 0, 0.03, 0, 0, 0, r * 0.07, r * 1.3, 0.05)));
    const b = new Bld(); if(BQ.on){ bqBlock(b, r * 1.4, r * 1.24, 0.12, 0.03, bqEnamel('#5E6670'), 0, 0, 0.09); bqBlock(b, r * 1.18, r * 1.02, 0.02, 0.008, bqEnamel('#7B8591'), 0, 0, 0.155); } else { b.add(GE.box, '#5E6670', MX(0, 0, 0.09, 0, 0, 0, r * 1.4, r * 1.24, 0.12)); b.add(GE.box, '#7B8591', MX(0, 0, 0.155, 0, 0, 0, r * 1.18, r * 1.02, 0.02)); }
    for(let i = 0; i < 4; i++){ if(BQ.on) b.paintV(bqHead(0.055), bqEnamel('#3A4048'), MX((i % 2 ? 1 : -1) * r * 0.54, (i < 2 ? 1 : -1) * r * 0.48, 0.163)); else b.add(GE.ico1, '#3A4048', MX((i % 2 ? 1 : -1) * r * 0.54, (i < 2 ? 1 : -1) * r * 0.48, 0.17, 0, 0, 0, 0.05, 0.05, 0.03)); }   // rivets
    [-1, 1].forEach(s => b.add(GE.ico1, WOOD.cream, MX(s * r * 0.13, 0, 0.17, 0, 0, 0, 0.06, 0.06, 0.02)));   // ✌️ two dots = two fingers
    b.add(GE.prism, WOOD.cream, MX(P.g2dir * r * 0.42, 0, 0.17, 0, 0, -P.g2dir * Math.PI / 2, 0.08, 0.09, 0.02));
    P.g2p = [mk('panel', b)]; }
  pinKnob(0, m === 'jar' ? '#3E8EF7' : WOOD.red); P.g2dir = P.g2dir || 1; }
function g2Anim(P, dt, t, act, wob){ const l = P.l, r = l.r, m = l.mod, n = P.now, D = P.drag, done = P.pose.g2 ? 1 : 0, e = 1 - Math.exp(-dt * 12);
  const tg = done || (D && D.g2 != null ? D.g2 : 0); n.g2 = (n.g2 || 0) + (tg - (n.g2 || 0)) * (D && D.g2 != null ? 0.6 : e); n.g2b = (n.g2b || 0) + (done - (n.g2b || 0)) * (1 - Math.exp(-dt * 6));
  const x = n.g2, hv = P.heavy > 0 ? Math.sin(t * 50) * 0.025 * P.heavy : 0; P.heavy = Math.max(0, (P.heavy || 0) - dt * 2);
  if(m === 'clamp') P.g2p.forEach((h, i) => { h.position.x = (i ? 1 : -1) * (r * 0.2 + x * r * 0.44); h.rotation.z = wob * 0.2; });
  else if(m === 'spring'){ P.g2p.forEach((h, i) => { h.position.x = (i ? 1 : -1) * (r * 0.64 - x * r * 0.3); h.scale.x = 1 - x * 0.3; }); const b = P.g2bar; b.position.y = n.g2b * r * 0.62; b.position.z = n.g2b * 0.06; b.rotation.z = wob * 0.2 + n.g2b * 0.25; }
  else if(m === 'jar'){ const h = P.g2p[0]; h.rotation.z = x * Math.PI * 1.3 * (P.g2dir || 1) + wob * 0.2; h.position.z = n.g2b * 0.3; h.scale.setScalar(Math.max(0.02, 1 - n.g2b * 0.95)); h.visible = n.g2b < 0.95; }
  else if(m === 'panel'){ const h = P.g2p[0], d = P.g2dir || 1; h.position.x = d * x * r * 0.62 + hv + wob * 0.05; h.scale.x = 1 - 0.78 * x; h.position.z = -x * 0.04; }
  if(act && !P.coachT && n.rise > 0.9 && !done && faceToCam(P) > 0.6){ P.coachT = 1; g2Coach(P); } }
// 🖐️ the first time a kind shows up: two finger dots show the move over the lock (+ the words) · again after a miss
let BX_COACH = null; const BX_COACHED = {};
function g2Coach(P, again){ const v = ENG.G2[P.l.mod]; if(!v || (!again && BX_COACHED[v])) return; BX_COACHED[v] = 1; BX_COACH = {P, v, until: performance.now() + 3000};
  const coarse = matchMedia && matchMedia('(pointer: coarse)').matches; say(G2_TIP[v] + (coarse ? '' : ' (' + G2_KEY[v] + ')'), 'small'); }
function coachTick(){ const el = $('bx-coach'); if(!el) return; const C = BX_COACH, on = C && performance.now() < C.until && G && !G.M.over && !C.P.pose.g2;
  if(!on){ if(!el.classList.contains('hidden')) el.className = 'hidden'; if(C && !on) BX_COACH = null; return; }
  const at = screenOf(C.P.g, new K.T.Vector3(0, 0, 0.15)), r = $('stage').getBoundingClientRect(); el.style.left = (at.x - r.left) + 'px'; el.style.top = (at.y - r.top) + 'px';
  if(el.className !== C.v){ el.className = C.v; el.querySelector('b').textContent = {spread: '🤏 spread', squeeze: '🤏 squeeze', twist: '🔄 twist', heave: '✌️ drag'}[C.v]; } }
function g2Tip(P, wrong){ const v = ENG.G2[P.l.mod]; P.wob = 0.5;
  if(wrong === 'in') say('🤏 The other way — spread your fingers APART', 'small'); else if(wrong === 'out') say('🤏 The other way — squeeze them TOGETHER', 'small'); else g2Coach(P, true); }
// the 2-finger move: two fingers down, the first (or the second) ON a 2-finger lock → spread · squeeze · twist · drag is measured (no camera zoom meanwhile)
let G2S = null;
function g2Lock(h){ if(!h || !lockActive(h.id)) return null; const P = W.locks[h.id]; return P && ((ENG.G2[P.l.mod] && !P.pose.g2) || (P.zoo && P.zoo.twist && !P.pose.zz)) ? P : null; }   // 🦓 + 🔄 rings (✌️ twist)
function g2Geo(a, b){ return {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, ang: Math.atan2(b.y - a.y, b.x - a.x), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2}; }
function g2Start(a, b, P){ const g = g2Geo(a, b); if(P.zoo){ const h = a.hit || b.hit; if(h && /^zr\d/.test(h.part)) P.zoo.sel = Number(h.part.slice(2)); }
  G2S = {P, v: ENG.G2[P.l.mod] || 'zoo', g0: g, la: g.ang, acc: 0, done: false, wrong: ''}; P.drag = {g2: 0}; G.idle = 0; hideHand(); BX_COACH = null; }
function g2Set(S, P, p){ P.drag = Object.assign(P.drag || {}, {g2: Math.max(0, Math.min(1, p))}); if(p >= 1 && !S.done){ S.done = true; P.drag = null; move(P.l.id, {v: S.v}); } }
function g2Move(a, b){ const S = G2S; if(!S || S.done) return; const g = g2Geo(a, b), P = S.P; let da = g.ang - S.la; if(da > Math.PI) da -= Math.PI * 2; if(da < -Math.PI) da += Math.PI * 2; S.la = g.ang; S.acc += da; if(S.v === 'zoo'){ if(P.zoo.pinch) P.zoo.pinch(g.d / S.g0.d, S); else zooTwist(P, da); return; }   // 🦓 🔄 twist = turn the chosen ring
  const ratio = g.d / S.g0.d, ax = trackAxis(P), along = (g.cx - S.g0.cx) * ax.x + (g.cy - S.g0.cy) * ax.y; let p = 0;
  if(S.v === 'spread'){ p = (ratio - 1) / 0.45; if(ratio < 0.8) S.wrong = 'in'; }
  else if(S.v === 'squeeze'){ p = (1 - ratio) / 0.38; if(ratio > 1.25) S.wrong = 'out'; }
  else if(S.v === 'twist'){ p = Math.abs(S.acc) / 1.1; P.g2dir = S.acc > 0 ? -1 : 1; }
  else { p = Math.abs(along) / (ax.px * P.l.r * 0.85); if(Math.abs(along) > 6) P.g2dir = along < 0 ? -1 : 1; }
  g2Set(S, P, p); }
function g2End(){ const S = G2S; G2S = null; if(!S) return; S.P.drag = null; if(S.v === 'zoo'){ zooTwistEnd(S.P); return; } if(!S.done) g2Tip(S.P, S.wrong); }
// one finger on a 2-finger lock: 💻 Shift / Alt + drag (or ⚙️ one-finger moves) does it · else the panel only wobbles and the coach shows the fingers
function g2One(p){ const P = W.locks[p.hit.id]; if(!P || P.pose.g2 || !lockActive(P.l.id)) return; const v = ENG.G2[P.l.mod], c = p.c0 || (p.c0 = screenOf(P.g)), S = p.g2s || (p.g2s = {P, v, done: false});
  if(!p.g2m && !PICK.easy){ if(v === 'heave') P.heavy = 1; P.drag = {g2: Math.min(0.08, Math.hypot(p.x - p.x0, p.y - p.y0) / 600)}; return; }
  if(PICK.easy && !p.g2m){ g2Set(S, P, Math.hypot(p.x - p.x0, p.y - p.y0) / 90); return; }   // ⚙️ any drag
  const r0 = Math.hypot(p.x0 - c.x, p.y0 - c.y), r1 = Math.hypot(p.x - c.x, p.y - c.y), ax = trackAxis(P), a = Math.atan2(p.y - c.y, p.x - c.x);
  if(p.la == null){ p.la = Math.atan2(p.y0 - c.y, p.x0 - c.x); p.acc = 0; } let d = a - p.la; if(d > Math.PI) d -= Math.PI * 2; if(d < -Math.PI) d += Math.PI * 2; p.la = a; p.acc += d;
  let q = 0; if(v === 'spread') q = (r1 - r0) / Math.max(22, Math.min(70, ax.px * P.l.r));   /* pb-book1: the same for a small lock */ else if(v === 'squeeze') q = (r0 - r1) / Math.max(12, Math.min(40, r0 * 0.7));   /* 🐞 pb-fix1: on a small screen the lock is smaller than 40 px */  else if(v === 'twist'){ q = Math.abs(p.acc) / 1.1; P.g2dir = p.acc > 0 ? -1 : 1; }
  else { const al = (p.x - p.x0) * ax.x + (p.y - p.y0) * ax.y; q = Math.abs(al) / (ax.px * P.l.r * 0.85); if(Math.abs(al) > 6) P.g2dir = al < 0 ? -1 : 1; }
  g2Set(S, P, q); }
function g2OneEnd(p){ const P = W.locks[p.hit.id]; if(!P) return; P.drag = null; if(!(p.g2s && p.g2s.done)) g2Tip(P); }
function g2Key(dir){ const A = G && G.M.locks[G.M.active], P = A && W.locks[A.id]; if(P && P.zoo) return zooKey(P, dir);   // 🦓 🔄 a ring notch · 🕰️ the minute hand
  if(!P || P.l.mod !== 'jar' || P.pose.g2) return false;   // 💻 Q / E = twist the jar lid (2 presses)
  P.kt = (P.kt || 0) + 0.55; P.g2dir = dir; const S = {P, v: 'twist', done: false}; g2Set(S, P, P.kt); if(S.done) P.kt = 0; else sfx('turn'); return true; }
// 🧠 think locks: the 3D bits (dial numbers · lamp signs · drawer tiles · map studs)
function tileTex(pat, flip){ return sgTex((g, w, h) => { g.fillStyle = '#E8D3A8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7A4E24'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    if(flip){ g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = '#4A2A18'; g.strokeStyle = '#4A2A18'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    if(pat === 0){ g.moveTo(40, 104); g.lineTo(40, 24); g.stroke(); g.beginPath(); g.moveTo(44, 24); g.lineTo(100, 42); g.lineTo(44, 62); g.closePath(); g.fill(); }   // a flag
    else if(pat === 1){ g.fillRect(34, 26, 26, 62); g.fillRect(34, 80, 66, 22); g.beginPath(); g.arc(86, 40, 11, 0, 7); g.fill(); }   // a boot + a ball
    else { g.moveTo(26, 96); g.lineTo(84, 38); g.stroke(); g.beginPath(); g.moveTo(98, 24); g.lineTo(96, 66); g.lineTo(56, 28); g.closePath(); g.fill(); g.beginPath(); g.arc(34, 46, 10, 0, 7); g.fill(); } }); }   // an arrow + a dot
function buildThink(P, mk){ const {T, Bld, G: GE, M: MX} = K, l = P.l, r = l.r, Tk = l.think; if(!Tk) return;
  if(Tk.kind === 'sum' && P.parts.dial){ ENG.GEMS.forEach((c, i) => { const a = i / ENG.GEMS.length * Math.PI * 2, pl = tkPlane(0.09, 0.09, numTex(String(i + 1))), rr = r * 0.58 + 0.095;   // 1 … 6 beside the gems (they turn with the dial)
      pl.position.set(-Math.sin(a) * rr, Math.cos(a) * rr, 0.135); pl.rotation.z = 0; P.parts.dial.add(pl); });
    const n = l.steps.filter(s => s.v === 'turn' && s.k !== undefined).length, q = tkPlane(0.1, 0.1, numTex('?')); q.position.set((0 - (n - 1) / 2) * 0.13, -r - 0.155, 0.1); P.rise.add(q); }
  else if(Tk.kind === 'next' && P.lamps){ P.lamps.forEach((L2, j) => { L2.want = 0; const s = Tk.sym[j], pl = tkPlane(r * 0.3, r * 0.3, sgTex((g, w) => { g.fillStyle = TK_SIGN_COL[s]; g.strokeStyle = '#FFF6DE'; g.lineWidth = 8; tkShape(g, s, w / 2, w / 2, w * 0.36); g.fill(); g.stroke(); }));
      pl.position.set(L2.m.position.x, L2.m.position.y, 0.1); P.rise.add(pl); }); }
  else if(Tk.kind === 'odd' && P.front){ const w = r * 1.55, hg = r * 1.15, odd = l.steps[Tk.at[0]].k; P.tiles = [];
    for(let j = 0; j < 4; j++){ const pl = tkPlane(w * 0.2, w * 0.2, tileTex(Tk.pat, j === odd)); pl.material.transparent = false; pl.position.set((j - 1.5) * w * 0.235, hg * 0.36, 0.035); pl.userData.part = 'tile' + j; pl.userData.lockId = l.id; P.front.add(pl); P.tiles.push(pl); } }
  else if(Tk.kind === 'map'){ const bt = P.parts.button; if(bt){ bt.visible = false; delete P.parts.button; } P.studP = [0, 0, 0, 0];
    for(let j = 0; j < 4; j++){ const b = new Bld(); b.add(GE.cyl8, WOOD.dark, MX(0, 0, 0.05, Math.PI / 2, 0, 0, r * 0.42, 0.07, r * 0.42)); b.add(GE.cyl8, '#B8873F', MX(0, 0, 0.09, Math.PI / 2, 0, 0, r * 0.3, 0.02, r * 0.3));
      const h = mk('stud' + j, b); h.position.set((j % 2 ? 1 : -1) * r * 0.42, (j < 2 ? 1 : -1) * r * 0.42, 0); } } }
function thinkPod(P, loc){ const Tk = P.l.think; if(!Tk) return null;   // a finger on the plate → the nearest stud / tile
  if(Tk.kind === 'map'){ let b = 0, bd = 1e9; for(let j = 0; j < 4; j++){ const d = Math.hypot(loc.x - (j % 2 ? 1 : -1) * P.l.r * 0.42, loc.y - (j < 2 ? 1 : -1) * P.l.r * 0.42); if(d < bd){ bd = d; b = j; } } return 'stud' + b; }
  if(Tk.kind === 'odd' && !P.pose.knocked && P.tiles){ const w = P.l.r * 1.55, hg = P.l.r * 1.15; let b = -1, bd = w * 0.16; for(let j = 0; j < 4; j++){ const d = Math.hypot(loc.x - (j - 1.5) * w * 0.235, loc.y - (hg * 0.36 - hg / 2)); if(d < bd){ bd = d; b = j; } } return b >= 0 ? 'tile' + b : null; }
  return null; }
function thinkAnim(P, dt){ if(!P.studP) return; for(let j = 0; j < 4; j++){ const h = P.parts['stud' + j]; P.studP[j] = Math.max(0, P.studP[j] - dt); h.position.z = -(P.studP[j] > 0 || (P.l.open && P.l.steps[0].k === j) ? 0.05 : 0); } }
function thinkTap(P, h){ const id = P.l.id, Tk = P.l.think; if(!Tk) return false;
  let m = /^stud(\d)/.exec(h.part); if(m){ P.studP[Number(m[1])] = 0.16; move(id, {v: 'press', k: Number(m[1])}); return true; }
  m = /^tile(\d)/.exec(h.part); if(m){ if(!P.pose.knocked){ P.knockT = 1; move(id, {v: 'knock', k: Number(m[1])}); } else { P.wob = 0.4; showMoveTip(id, 'pull', true); } return true; }
  if(Tk.kind === 'odd' && h.part === 'drawer' && !P.pose.knocked){ P.wob = 0.3; say('👀 Knock the tile that looks different', 'small'); return true; }
  return false; }
function thinkPartFor(P, n){ const Tk = P.l.think; if(!Tk) return null; if(n.v === 'press' && n.k !== undefined && P.parts['stud' + n.k]) return P.parts['stud' + n.k]; if(n.v === 'knock' && n.k !== undefined && P.tiles) return P.tiles[n.k]; return null; }
// 🧠 the words: the card · the 1st 💡 (what kind of puzzle) · the answer (2nd 💡, a tip once the answer is out)
const LOGIC_WORD = {left: j => 'It is LEFT of ' + ENG.LOGIC_ABC[j], right: j => 'It is RIGHT of ' + ENG.LOGIC_ABC[j], next: j => 'It is NEXT TO ' + ENG.LOGIC_ABC[j], end: () => 'It is at an END', mid: () => 'It is in the MIDDLE', not: j => 'It is NOT ' + ENG.LOGIC_ABC[j]};
function tkShape(g, s, x, y, z){ g.beginPath(); if(s === 0) g.arc(x, y, z, 0, Math.PI * 2); else if(s === 1){ g.moveTo(x, y - z); g.lineTo(x + z * 0.95, y + z * 0.75); g.lineTo(x - z * 0.95, y + z * 0.75); g.closePath(); }
  else if(s === 2) g.rect(x - z * 0.8, y - z * 0.8, z * 1.6, z * 1.6); else { g.moveTo(x, y - z); g.lineTo(x + z * 0.8, y); g.lineTo(x, y + z); g.lineTo(x - z * 0.8, y); g.closePath(); } }   // ● ▲ ■ ◆
function tkSign(s){ return '<i style="color:' + TK_SIGN_COL[s] + '">' + TK_SIGN[s] + '</i>'; }
function thinkCard(A){ const Tk = A.think, q = Tk.q;
  if(Tk.kind === 'sum'){ const side = x => q.pic ? '<i class="ap">' + '🍎'.repeat(x) + '</i>' : x; return '<div class="tk"><b>' + side(q.a) + ' ' + q.op + ' ' + side(q.b) + ' = ?</b><small>🔢 Turn the dial to the answer</small></div>'; }
  if(Tk.kind === 'next') return '<div class="tk"><b>' + Tk.seq.map(tkSign).join(' ') + ' ' + '<i class="qm">?</i> '.repeat(Tk.n) + '</b><small>🧩 What comes next? Flip the lever' + (Tk.n > 1 ? 's' : '') + ' with ' + (Tk.n > 1 ? 'those signs' : 'that sign') + '</small></div>';
  if(Tk.kind === 'logic') return '<div class="tk"><b>🕵️ ' + LOGIC_WORD[Tk.clue[0]](Tk.clue[1]) + '</b><small>🥽 Two buttons have no beam — the clue says which</small></div>';
  if(Tk.kind === 'odd') return '<div class="tk"><b>👀 Odd one out</b><small>One tile is flipped like in a mirror — knock THAT one</small></div>';
  if(Tk.kind === 'weigh'){ const an = ['🐘', '🦛', '🦏'][q.big]; return '<div class="tk"><b>' + an + ' = ' + '🐒'.repeat(q.n) + (q.c ? ' + ' + '🍎'.repeat(q.c) : '') + '</b><small>🐒 = ' + q.w + (q.c ? ' · 🍎 = 1' : '') + ' — how heavy is the ' + an + '? ⚖️ Make it level</small></div>'; }   // 🦓 pb-zoo1
  if(Tk.kind === 'map') return '<div class="tk"><b>🗺️ Secret stud</b><small>The map on lock ' + A.id + ' showed where the button hides</small></div>';
  return ''; }
function mapCard(mf, peek){ let g = ''; for(let j = 0; j < 4; j++) g += '<span' + (j === mf.k ? ' class="on">⭐' : '>') + '</span>';
  return '<div class="tk map' + (peek ? ' peek' : '') + '"><span class="grid">' + g + '</span><small>🗺️ Lock ' + (mf.lock + 1) + '\'s secret button' + (peek ? ' (peek!)' : ' — remember it!') + '</small></div>'; }
function thinkTick(){ const el = $('bx-think'); if(el){ let key = '', html = '';
    if(G && !G.M.over && !G.ending){ const A = G.M.locks[G.M.active], pv = A && G.M.locks[A.id - 1];
      if(window.clueCard){ const cc = clueCard(A); if(cc){ key += cc.k; html += cc.h; } }   // 🔢 pb-r1c Tock's order clue
      if(A && A.think && !A.open){ key += A.think.kind + A.id; html += thinkCard(A); }
      if(A && A.mapFor){ key += 'm' + A.id; html += mapCard(A.mapFor, false); }
      if(A && !A.open && window.zooCard){ const zc = zooCard(A); if(zc){ key += 'z' + A.id + zc.k; html += zc.h; } }   // 🦓 pb-zoo1 the puzzle's card
      if(A && !A.open && window.finCard){ const fc = finCard(A); if(fc){ key += fc.k; html += fc.h; } }   // 🔁 pb-zoo2a the finisher's card (🐦 "Coo drops a key — turn it!")
      if(A && A.think && A.think.kind === 'map' && pv && pv.mapFor && (G.mapPeek || 0) > performance.now()){ key += 'pk'; html += mapCard(pv.mapFor, true); } }
    if(window.bxNoteCard){ const nc = bxNoteCard(); if(nc){ key = nc.k + key; html = nc.h + html; } }   /* 📝 pb-r4b 🐭 Pip's note (a long tip) on top */
    if(window.bxThaiKey) key += bxThaiKey();   /* 🇹🇭 pb-r4b */
    if(el.dataset.k !== key){ el.dataset.k = key; el.innerHTML = html; el.className = html ? '' : 'hidden'; if(html && window.bxThaiCards) bxThaiCards(el); } }
  coachTick(); if(window.huntTick) huntTick(); if(window.clueTick) clueTick(); }   // 🔢 pb-r1c key plate seen · trail tags pop   // 🔗 pb-zoo2d plaques seen · brass tags pop
function thinkHintWord(P){ if(P.l.hunt && !P.l.step && window.huntHint) return huntHint(P);   // 🔗 pb-zoo2d
  const Tk = P.l.think;
  return {sum: '🧠 A sum! Count it up, then turn the dial till that NUMBER is at the top', next: '🧠 The signs repeat — say them out loud. Which sign comes next?',
    logic: '🧠 Put on the 🥽 goggles — two buttons have no beam. The clue card tells you which one', odd: '🧠 Look closely at the 4 tiles — one is flipped the other way. Knock it!',
    map: '🧠 The map was on lock ' + P.l.id + ' — here it is again (look at the ⭐)', weigh: '🧠 Swap each 🐒 for its number and add them up — that is how heavy the big animal is'}[Tk.kind]; }
function thinkTip(n){ const P = W.locks[n.lock], l = P && P.l, Tk = l && l.think; if(l && l.hunt && !l.step && ENG.thinking(l) && window.huntTip) return huntTip(P);   // 🔗 pb-zoo2d if(!Tk || !Tk.at.includes(l.step)) return null;
  if(ENG.thinking(l)) return {sum: '🔢 Solve the sum on the card first', next: '🧩 Work out what comes next on the card', logic: '🕵️ Read the clue card — which button?', odd: '👀 Find the flipped tile', map: '🗺️ Which stud did the map show?', weigh: '⚖️ Work out how heavy the big animal is (the card)'}[Tk.kind];
  if(n.k === undefined) return null;   /* 🐞 pb-r4b: a think lock's own finisher (no k) said "Press the undefined stud" — the plain move words fit it */
  if(n.v === 'turn') return '🔄 Turn the dial to ' + (n.k + 1) + ' (' + ENG.GEM_ICONS[n.k] + ' at the top)';
  if(n.v === 'lever') return '🎚️ Flip the lever with the ' + TK_SIGN_NAME[Tk.sym[n.k]] + ' ' + TK_SIGN[Tk.sym[n.k]];
  if(n.v === 'knock') return '🤜 Knock tile ' + (n.k + 1) + ' from the left — it is flipped';
  if(n.v === 'press') return '👆 Press the ' + TK_CORNER[n.k] + ' stud';
  return null; }
