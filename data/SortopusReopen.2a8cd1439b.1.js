
(function(){
const SPOTS = [[-0.7, 0.78], [0, 0.78], [0.7, 0.78], [-0.7, 0.075], [0, 0.075], [0.7, 0.075]];   /* cubby floors of so-memshelf1 (x, y) — top row first, like the journey */
const SOUV = {sea: 'so-shell1', laundry: 'so-yarn1', market: 'so-sign1', toys: 'so-drum1', home: 'so-bone1', space: 'so-bolt1'};

// 🗂️ FAMILY so START — 🐙 Sortopus souvenirs + the Memory Shelf (driftwood, Tide Pool Shop) — 📨 for 🧊 3DKit to adopt into ThreeProps.html
if(window.ThreeProps && !ThreeProps.FAM.so){ ThreeProps.FAM.so = '🐙 Sortopus souvenirs';
ThreeProps.RECIPES.push(P => {
  const {bev, lathe, rod, tube, lash, wear, tone} = P;
  /* 🐚 Hermy's spare shell — a turban shell standing on its mouth side, 3 whorls, painted bands, a pale lip */
  P.add('so-shell1', {name: 'Hermy\'s spare shell (turban shell)', tags: 'shell hermit crab beach sea souvenir sortopus', kind: 'small', size: [0.3, 0.3, 0.34], story: 'the hermit crab moves house all the time — this one is for your shelf', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, prof = [[0, 0], [0.11, 0], [0.145, 0.035], [0.15, 0.08], [0.125, 0.12], [0.13, 0.15], [0.115, 0.185], [0.085, 0.21], [0.09, 0.235], [0.065, 0.27], [0.035, 0.31], [0.012, 0.335], [0, 0.34]];
    b.paintV(lathe(prof, 16, 2), wear('#F0C58A', {foot: 0.05, top: 0.15, bands: [[0.1, 0.14, '#D98447'], [0.2, 0.235, '#D98447'], [0.29, 0.31, '#C9733E']]}), x.M());
    b.paintV(new T.SphereGeometry(0.07, 12, 8), wear('#F6DDB4', {foot: 0, top: 0.1}), x.M(0.0, 0.055, 0.115, 0, 0, 0, 1.2, 0.75, 0.55)); });
  /* 🧶 Moji's yarn ball — a round ball with 5 wraps going different ways + a loose strand the cat pulled out */
  P.add('so-yarn1', {name: 'Moji\'s yarn ball (wraps + loose strand)', tags: 'yarn ball wool cat laundry souvenir sortopus', kind: 'small', size: [0.36, 0.3, 0.29], story: 'Granny Mali\'s cat Moji played with it on laundry day', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, C = '#C2547E', R0 = 0.14;
    b.paintV(new T.SphereGeometry(R0, 18, 12), wear(C, {foot: 0.12, top: 0.18}), x.M(0, R0, 0));
    [[0, 0, 0], [1.2, 0.3, 0], [0.4, 1.1, 0.6], [-0.9, 0.2, 1.3], [1.57, 0.9, 0.2]].forEach(([rx, ry, rz], i) => b.paintV(new T.TorusGeometry(R0 * 0.98, 0.011, 4, 26), wear(tone(C, i % 2 ? -0.07 : 0.05), {foot: 0, top: 0.12}), x.M(0, R0, 0, rx, ry, rz)));
    b.paintV(tube([[0.1, 0.06, 0.08], [0.17, 0.012, 0.11], [0.22, 0.012, 0.02], [0.21, 0.012, -0.06]], 0.012, 12, 5), wear(C, {foot: 0, top: 0.1}), x.M()); });
  /* 🪧 Nok's painted sign — a little board on a stick in a sand mound, painted by a kid: sun · hill · 3 colour stripes */
  P.add('so-sign1', {name: 'Nok\'s painted sign (board on a stick)', tags: 'sign board painted kid market souvenir sortopus', kind: 'small', size: [0.36, 0.14, 0.53], story: 'Nok painted it for Uncle Kaeng\'s market opening', by: 'sortopus sort-b4c'}, x => {
    const {b, T, pal} = x;
    b.paintV(P.mound(0.07, 0.04, 10), wear('#D8BE8C', {foot: 0, top: 0.1}), x.M());
    b.paintV(rod(0.36, 0.018, 8), wear(pal.woodDry, {foot: 0.1, top: 0.1}), x.M(0, 0.0, 0));
    b.paintV(bev(0.36, 0.24, 0.035, 0.012), wear('#E9DDBF', {foot: 0, top: 0.1}), x.M(0, 0.41, 0.012));
    b.add(new T.CylinderGeometry(0.045, 0.045, 0.012, 14), '#E2B23A', x.M(-0.1, 0.46, 0.034, Math.PI / 2, 0, 0));   /* the sun */
    b.add(new T.CylinderGeometry(0.11, 0.11, 0.012, 16, 1, false, 0, Math.PI), '#6E9A45', x.M(0.06, 0.33, 0.034, Math.PI / 2, 0, Math.PI / 2));   /* a hill (half disc) */
    ['#B5473A', '#3E6E8E', '#C9A43A'].forEach((c, i) => b.add(new T.BoxGeometry(0.13, 0.018, 0.008), c, x.M(0.09, 0.5 - i * 0.03, 0.034, 0, 0, (i - 1) * 0.12)));   /* 3 kid paint strokes, a bit crooked */
    b.paintV(lash(0.02, 2, 0.008), wear(pal.rope, {foot: 0, top: 0}), x.M(0, 0.3, 0)); });
  /* 🥁 Tik's drum — a round wooden drum, cream skin, rim rings, zig-zag cords, two sticks resting on top */
  P.add('so-drum1', {name: 'Tik\'s toy drum (with 2 sticks)', tags: 'drum toy music sticks toy room souvenir sortopus', kind: 'small', size: [0.31, 0.31, 0.25], story: 'Tik drums Bobo to sleep in the toy room', by: 'sortopus sort-b4c'}, x => {
    const {b, T, pal} = x, H = 0.2;
    b.paintV(lathe([[0, 0], [0.12, 0], [0.135, 0.02], [0.142, 0.1], [0.135, 0.18], [0.13, H], [0, H]], 18, 2), wear('#B5473A', {foot: 0.08, top: 0.1}), x.M());
    b.add(new T.CylinderGeometry(0.131, 0.131, 0.012, 20), '#E9DDBF', x.M(0, H + 0.004, 0));
    [0.012, H - 0.004].forEach(y => b.add(new T.TorusGeometry(0.136, 0.012, 4, 22), '#D9AE3A', x.M(0, y, 0, Math.PI / 2, 0, 0)));
    const z = []; for(let i = 0; i <= 12; i++){ const a = i / 12 * Math.PI * 2, y = i % 2 ? 0.03 : H - 0.03; z.push([Math.cos(a) * 0.145, y, Math.sin(a) * 0.145]); } b.add(tube(z, 0.006, 48, 4), '#EDE3CC', x.M());
    [[0.05, 0.5], [-0.04, -0.4]].forEach(([dz, ry]) => b.paintV(rod(0.26, 0.012, 6, 0.8), wear(pal.woodDry, {foot: 0, top: 0.15}), x.M(-0.12, H + 0.022, dz, 0, ry, -Math.PI / 2 + 0.06))); });
  /* 🦴 Biscuit's bone — a chunky chew bone lying down (rod + 4 knobs) */
  P.add('so-bone1', {name: 'Biscuit\'s chew bone', tags: 'bone dog puppy chew moving day souvenir sortopus', kind: 'small', size: [0.38, 0.17, 0.1], story: 'Biscuit the puppy carried it to the new house', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, C = '#E3D3B0';
    b.paintV(rod(0.26, 0.032, 10), wear(C, {foot: 0, top: 0.15}), x.M(-0.13, 0.045, 0, 0, 0, -Math.PI / 2));
    [[-0.145, -0.035], [-0.145, 0.035], [0.145, -0.035], [0.145, 0.035]].forEach(([px, pz]) => b.paintV(new T.SphereGeometry(0.047, 12, 8), wear(tone(C, -0.02), {foot: 0, top: 0.2}), x.M(px, 0.047, pz))); });
  /* 🔩 Zippo's spare bolt — standing on its hex head, threads, a nut halfway up, one yellow paint dab (the dock's colour) */
  P.add('so-bolt1', {name: 'Zippo\'s spare bolt + nut', tags: 'bolt nut metal robot space dock souvenir sortopus', kind: 'small', size: [0.16, 0.15, 0.3], story: 'Zippo the robot keeps a spare bolt for Captain Dao\'s rocket', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, ST = '#8E99A6';
    b.paintV(new T.CylinderGeometry(0.075, 0.08, 0.055, 6), wear(ST, {foot: 0.2, top: 0.25}), x.M(0, 0.0275, 0));
    b.paintV(rod(0.24, 0.03, 10), wear(tone(ST, 0.05), {foot: 0, top: 0.2}), x.M(0, 0.05, 0));
    for(let i = 0; i < 6; i++) b.add(new T.TorusGeometry(0.031, 0.006, 3, 12), tone(ST, -0.06), x.M(0, 0.17 + i * 0.018, 0, Math.PI / 2, 0, 0));
    b.paintV(new T.CylinderGeometry(0.052, 0.052, 0.04, 6), wear('#7D8894', {foot: 0, top: 0.2}), x.M(0, 0.12, 0, 0, 0.3, 0));
    b.add(new T.SphereGeometry(0.022, 8, 6), '#D9B23A', x.M(0.055, 0.035, 0.03, 0, 0, 0, 1, 0.5, 1)); });
  /* 🗄️ the Memory Shelf — driftwood the storm washed up, 3 × 2 cubbies, rope-lashed corners, a paper name tag under each cubby */
  P.add('so-memshelf1', {name: 'Memory Shelf (driftwood, 3 × 2 cubbies)', tags: 'shelf cubby driftwood beach shop memory souvenir sortopus set', kind: 'set', size: [2.2, 0.48, 1.56], story: 'built from storm driftwood; one cubby per friend of the journey', by: 'sortopus sort-b4c'}, x => {
    const {b, V, pal} = x, W = 2.2, D = 0.48, H = 1.56, DW = '#9C8B76', DW2 = '#8A7A66';
    [-1, 1].forEach(s => b.paintV(bev(0.1, H, D, 0.03), wear(tone(DW, V.tone() * 0.5), {foot: 0.15, top: 0.25, story: 'tide', storyH: 0.25}), x.M(s * (W / 2 - 0.05), H / 2, 0, 0, 0, V.lean() * 0.3)));
    [[0.035, 0.07], [0.74, 0.07], [H - 0.04, 0.08]].forEach(([y, t], i) => b.paintV(bev(W, t, D, 0.025), wear(tone(i % 2 ? DW2 : DW, V.tone() * 0.4), {foot: 0, top: 0.3, story: i ? null : 'tide', storyH: 0.08}), x.M(0, y, 0)));
    [0.075, 0.775].forEach(y => [-0.35, 0.35].forEach(dx => b.paintV(bev(0.06, 0.665, D - 0.04, 0.02), wear(DW2, {foot: 0, top: 0.2}), x.M(dx, y + 0.3325, -0.01))));
    b.paintV(bev(W - 0.1, H - 0.06, 0.03, 0.01), wear(tone(DW2, -0.06), {foot: 0.1, top: 0}), x.M(0, H / 2, -D / 2 + 0.02));
    [-1, 1].forEach(s => [0.74, H - 0.04].forEach(y => b.paintV(lash(0.06, 2, 0.016), wear(pal.rope, {foot: 0, top: 0}), x.M(s * (W / 2 - 0.05), y, 0, 0, 0, Math.PI / 2))));
    [0.0, 0.705].forEach(y => [-0.7, 0, 0.7].forEach(dx => b.add(new x.T.BoxGeometry(0.22, 0.06, 0.01), '#E9DDBF', x.M(dx, y + 0.035, D / 2 + 0.006)))); });
});
}
// 🗂️ FAMILY so END

/* ================= 🎉 the cinematic ================= */
let C = null;   /* {ctx, o, PR, grp, shelf, souv[], stand[], star, rib[], t, done…} */
const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3), back = k => { k = Math.min(1, Math.max(0, k)); const s = 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
/* where everything stands: wide screens spread out · a tall phone pulls the shelf + helpers in close so they stay big */
const LAY = {wide: {shelf: [2.75, -1.2, -0.32], av: [-2.75, -1.25], hm: [-1.15, -1.0], st: [-3.0, -2.2, -1.4, 1.4, 2.2, 3.0], sc: 1.15},
  tall: {shelf: [1.5, 0.5, -0.22], av: [-1.7, 0.2], hm: [-0.45, 0.9], st: [-2.9, -2.1, -1.3, 1.3, 2.1, 2.9], sc: 1.1}};
const T_SOUV = 1.4, T_EACH = 1.5, T_STAR = T_SOUV + 6 * T_EACH + 0.3, T_DONE = T_STAR + 3.2;
function standTex(T, icon, col){ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = col; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2B2D42'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.fill();
  g.font = '130px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(icon, 128, 138);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace || t.colorSpace; return t; }
function start(ctx, o){ stop(); const {K, T, scene} = ctx; o = o || {}; const PR = ctx.PR || (window.ThreeProps ? ThreeProps.make(K) : null);
  const grp = new T.Group(); grp.name = 'reopen'; scene.add(grp);
  C = {ctx, o, PR, grp, t: 0, souv: [], stand: [], fired: {}, asp: 0};
  /* 🗄️ the Memory Shelf, front right, turned a little toward the camera */
  const shelf = PR ? PR.make('so-memshelf1', {seed: 4}) : new T.Group(); grp.add(shelf); C.shelf = shelf;
  /* the 6 friends (paper standees on the counter, the stop's colour) + their souvenir, waiting off to the side */
  const list = (o.stops || []).slice(0, 6);
  list.forEach((s, i) => {
    const st = new T.Group(), disc = new T.Mesh(new T.CircleGeometry(0.42, 32), new T.MeshBasicMaterial({map: standTex(T, s.friendIcon || '🙂', s.col || '#FFE6A8'), transparent: true, alphaTest: 0.05}));
    disc.position.y = 0.95; st.add(disc); const stick = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.6, 6), new T.MeshLambertMaterial({color: '#8A6448'})); stick.position.y = 0.3; st.add(stick);
    st.scale.setScalar(0.001); grp.add(st); C.stand.push(st);
    const code = SOUV[s.k] || 'so-shell1', g = PR ? PR.make(code, {seed: i + 1, size: 1.45}) : new T.Mesh(new T.SphereGeometry(0.2), new T.MeshLambertMaterial({color: '#FFD02E'}));
    g.visible = false; g.userData.home = new T.Vector3(); g.userData.from = new T.Vector3(); g.userData.s0 = g.scale.x; grp.add(g); C.souv.push(g); });
  /* 🎀 the ribbon across the shop front (a big bow in the middle) — Sortopus cuts it at the end */
  C.rib = [-1, 1].map(s => { const m = new T.Mesh(new T.BoxGeometry(4.3, 0.16, 0.04), new T.MeshLambertMaterial({color: '#C8323C'})); const p = new T.Group(); p.position.set(s * 4.4, 1.45, -4.85); m.position.x = -s * 2.15; p.add(m); grp.add(p); return p; });
  { const bow = new T.Group(); [-1, 1].forEach(s => { const l = new T.Mesh(new T.TorusGeometry(0.16, 0.06, 6, 14), new T.MeshLambertMaterial({color: '#C8323C'})); l.position.x = s * 0.17; l.scale.set(1, 0.7, 0.6); bow.add(l); });
    bow.add(new T.Mesh(new T.SphereGeometry(0.08, 10, 8), new T.MeshLambertMaterial({color: '#A82830'}))); bow.position.set(0, 1.45, -4.8); grp.add(bow); C.bow = bow; }
  /* 🎏 bunting along the awning edge */
  { const cols = ['#C8323C', '#E2B23A', '#3E8E6E', '#3E6E8E', '#C2547E', '#E9DDBF']; const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.38, 0], 3)); tri.computeVertexNormals();
    for(let k = 0; k < 18; k++){ const f = k / 17, x = -4.3 + f * 8.6, y = 2.95 - Math.sin(f * Math.PI) * 0.35; const m = new T.Mesh(tri, new T.MeshBasicMaterial({color: cols[k % cols.length], side: T.DoubleSide})); m.position.set(x, y, -4.6); m.userData.k = k; grp.add(m); (C.bunt = C.bunt || []).push(m); }
    const line = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(9)].map((_, k) => new T.Vector3(-4.4 + k * 1.1, 2.95 - Math.sin(k / 8 * Math.PI) * 0.35, -4.6))), 32, 0.015, 4, false), new T.MeshBasicMaterial({color: '#6B4C37'})); grp.add(line); }
  /* ⭐ the big gold star stamp (drops onto the awning) */
  { const s = new T.Shape(); for(let k = 0; k < 10; k++){ const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.34 : 0.78; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const g = new T.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2}); g.translate(0, 0, -0.08);
    C.star = new T.Mesh(g, new T.MeshLambertMaterial({color: '#E9B92E', emissive: '#5A3A00', emissiveIntensity: 0.25})); C.star.position.set(0, 9, -5.0); C.star.visible = false; grp.add(C.star); }
  if(K.ink) K.ink(grp, true);
  if(ctx.HERMY) ctx.HERMY.rotation.y = 0.2;
  fit(); return C; }
/* camera: a 3/4 front view that keeps the shelf, the counter, the standees, the star and both helpers on screen (portrait backs off) */
function fit(){ if(!C) return; const {T, wrap} = C.ctx, cam = C.ctx.cam, r = wrap.getBoundingClientRect(), w = r.width || 1, h = r.height || 1, tall = w / h < 0.85, L = C.lay = tall ? LAY.tall : LAY.wide;
  cam.aspect = w / h; cam.fov = tall ? 46 : 38; cam.updateProjectionMatrix(); C.asp = w / h;
  /* lay out: shelf · souvenir homes (cubby floors) + where each one flies from (its friend's standee) · standees on the counter */
  const sh = C.shelf; sh.position.set(L.shelf[0], 0, L.shelf[1]); sh.rotation.y = L.shelf[2]; sh.scale.setScalar(L.sc); sh.updateMatrixWorld(true);
  C.stand.forEach((st, i) => st.position.set(L.st[i], 0.97, -5.05));
  C.souv.forEach((g, i) => { const sp = SPOTS[i], u = g.userData; u.home.set(sp[0], sp[1] + 0.01, 0.02).applyMatrix4(sh.matrixWorld); u.from.copy(C.stand[i].position).add(new T.Vector3(0, 1.2, 0)); g.scale.setScalar(u.s0 * L.sc); if(u.landed) g.position.copy(u.home); });
  const pts = [[L.st[0] - 0.5, 2.5, -5.1], [L.st[5] + 0.5, 2.5, -5.1], [0, 4.5, -5.0], [0, 0.4, -4.4], [L.shelf[0] + 1.25 * L.sc, 1.7 * L.sc, L.shelf[1]], [L.shelf[0] + 1.2 * L.sc, 0, L.shelf[1] + 0.6], [L.shelf[0] - 1.3 * L.sc, 0, L.shelf[1] + 0.6],
    [L.av[0] - 0.5, 2.0, L.av[1]], [L.av[0] - 0.4, 0, L.av[1] + 0.5], [L.hm[0], 0, L.hm[1] + 0.6]].map(p => new T.Vector3(p[0], p[1], p[2]));
  const el = (tall ? 32 : 22) * Math.PI / 180, dir = new T.Vector3(0, Math.sin(el), Math.cos(el)), c = new T.Vector3(0, 1.4, (L.av[1] - 5) / 2), v = new T.Vector3(), up = new T.Vector3(), topN = 1 - 2 * Math.min(0.22, 80 / h), botN = -0.96;
  const aim = (d, off) => { cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld(); up.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(up, off); cam.updateMatrixWorld(); };
  const span = () => { let top = -9, bot = 9, ok = true; pts.forEach(p => { v.copy(p).project(cam); if(v.x < -0.95 || v.x > 0.95 || v.z > 1) ok = false; top = Math.max(top, v.y); bot = Math.min(bot, v.y); }); return {top, bot, ok}; };
  let off = 0, d = 20; for(let pass = 0; pass < 3; pass++){ let lo = 3, hi = 80; for(let k = 0; k < 26; k++){ const m = (lo + hi) / 2; aim(m, off); const q = span(); if(q.ok && q.top < topN && q.bot > botN) hi = m; else lo = m; }
    d = hi; aim(d, off); const q = span(); off += (((q.top + q.bot) / 2) - ((topN + botN) / 2)) * Math.tan(cam.fov * Math.PI / 360) * d; }
  aim(d, off); }
function tick(dt){ if(!C) return; const {ctx, o} = C; C.t += dt; const t = C.t, wrapR = ctx.wrap.getBoundingClientRect(); if(Math.abs((wrapR.width / (wrapR.height || 1)) - C.asp) > 0.01) fit();
  const fire = (k, d) => { if(C.fired[k]) return; C.fired[k] = 1; try { o.on && o.on(k.replace(/\d+$/, ''), d); } catch(e){} };
  const L = C.lay || LAY.wide; if(ctx.HERMY){ const H = ctx.HERMY, U = H.userData; H.visible = true; H.position.set(L.hm[0], Math.abs(Math.sin(t * 3)) * 0.03, L.hm[1]);
    (U.claws || []).forEach(c => { const cl = t > T_STAR; c.rotation.x = cl ? -0.9 : -0.25 + Math.sin(t * 2 + c.userData.k) * 0.15; c.rotation.y = -c.userData.k * (cl ? 0.35 + Math.sin(t * 12) * 0.3 : 0.35); if(c.userData.jaw) c.userData.jaw.rotation.x = cl ? Math.max(0, Math.sin(t * 12)) * 0.6 : 0; }); }
  ctx.place(L);
  C.stand.forEach((st, i) => { const t0 = T_SOUV + i * T_EACH - 0.5; st.scale.setScalar(Math.max(0.001, back((t - t0) / 0.45))); st.rotation.z = t > t0 ? Math.sin((t - t0) * 3) * 0.06 : 0; st.children[0].lookAt(ctx.cam.position.x, st.position.y + 0.95, ctx.cam.position.z); });
  C.souv.forEach((g, i) => { const t0 = T_SOUV + i * T_EACH, k = (t - t0) / 0.95, u = g.userData; if(k < 0){ g.visible = false; return; } g.visible = true;
    if(k < 1){ const e = ease(k); g.position.lerpVectors(u.from, u.home, e); g.position.y += Math.sin(Math.min(1, k) * Math.PI) * 1.6; g.rotation.y = (1 - e) * Math.PI * 2; }
    else { g.position.copy(u.home); g.rotation.y = Math.sin(t * 1.2 + i) * 0.12; if(!u.landed){ u.landed = 1; ctx.burst(u.home.clone().add(new ctx.T.Vector3(0, 0.3, 0.2)), 8, '#FFF2A8'); ctx.octo('happy', 0.8); ctx.av('nod', 0.5); fire('souv' + i, {i}); } } });
  (C.bunt || []).forEach(m => { m.rotation.x = Math.sin(t * 4 + m.userData.k) * 0.25; });
  /* ✂️ the ribbon is cut · ⭐ the stamp drops onto the awning and bounces · confetti */
  if(t > T_STAR){ const k = (t - T_STAR); C.rib.forEach((p, s) => { p.rotation.z = (s ? 1 : -1) * Math.min(1.35, k * 2.2); }); C.bow.position.y = Math.max(0.12, 1.45 - k * k * 4.9); C.bow.rotation.z = k * 2;
    C.star.visible = true; const yk = Math.min(1, k / 0.7); C.star.position.y = 4.25 + (1 - back(yk)) * 4.8; C.star.rotation.y = Math.sin(t * 1.4) * 0.25; C.star.scale.setScalar(1 + Math.max(0, 0.25 - Math.abs(k - 0.7)) * 1.2);
    if(!C.fired.star){ ctx.octo('juggle', 2.6); ctx.av('jump', 1.4); }
    if(k > 0.7 && !C.fired.boom){ C.fired.boom = 1; ['#FFD02E', '#FF7FB8', '#5FC9C0', '#FFFFFF'].forEach((col, j) => ctx.burst(new ctx.T.Vector3(-3 + j * 2, 3.6, -4.2), 10, col)); ctx.burst(new ctx.T.Vector3(0, 4.3, -4.7), 12, '#FFF2A8'); }
    fire('star', {}); }
  if(t > T_DONE) fire('done', {}); }
function stop(){ if(!C) return; const {ctx} = C; ctx.scene.remove(C.grp); C.grp.traverse(n => { if(n.geometry) n.geometry.dispose(); }); if(ctx.HERMY) ctx.HERMY.visible = false; C = null; }
window.SortopusReopen = {version: 'sort-b4c', start, tick, stop, fit, SOUV, SPOTS, T_DONE, state: () => C ? {t: +C.t.toFixed(2), landed: C.souv.filter(g => g.userData.landed).length, star: !!C.fired.star, done: !!C.fired.done} : null};
})();
