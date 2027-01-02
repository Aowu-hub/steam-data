
(function(){
'use strict';
const PI = Math.PI, HP = PI / 2, TAU = PI * 2;
const COL = {moss: '#6E8B4A', mossD: '#54703A', cream: '#F3E7CC', creamD: '#DCC9A2', grey: '#8B8E99', greyD: '#6E717D', red: '#C9443A', redD: '#9E332D', yel: '#EBC052', yarn: '#D8433A', steel: '#C9D2DA', brass: '#E0B24A', blue: '#3E6BA8', blueD: '#2C4F80', lilac: '#A48BCB', lilacD: '#8069A8', fur: '#B4B3BB', furD: '#96959F', furIn: '#E9B7BE', wool: '#7F838C', woolD: '#646872', white: '#F4F1EA', wood: '#C89258', woodD: '#96663A', skinR: '#E8877A', boot: '#7A5138', cuff: '#E8DAC0', navy: '#3B4763', dust: '#8C7B6E'};
const WHO = {
  hilde: {look: {skin: 1, hair: 4, hairColor: 9, outfit: 1}, col: {top: COL.moss, bottom: COL.grey, boot: COL.boot, bootCuff: COL.cuff, hairCol: '#E4E2DD'}, body: 'an-hilde', feet: 'boots', acc: 'an-glasses', head: 'none', hair: 'an-braidcrown', age: 'elder', s: 0.97},
  tinny: {look: {skin: 1, hair: 0, hairColor: 2, outfit: 0}, col: {top: COL.red, bottom: COL.navy, boot: '#3B3A44', bootCuff: COL.cuff, hairCol: '#A0612B'}, body: 'an-tinny', feet: 'boots', acc: 'an-cheeks', head: 'an-tallhat', hair: 'short', back: 'an-key', s: 0.94},
  puff: {look: {skin: 2, hair: 0, hairColor: 1, outfit: 3}, col: {top: '#D9CFE6', bottom: COL.lilac, boot: '#8A7A74', bootCuff: COL.fur, hairCol: '#6B4A33'}, body: 'an-puff', feet: 'boots', acc: 'an-dust', head: 'none', hair: 'an-hood', s: 0.9},
  gubbe: {look: {skin: 1, hair: 0, hairColor: 9, outfit: 0}, col: {top: COL.wool, bottom: COL.woolD, hairCol: COL.white}, body: 'an-gubbe', feet: 'an-clogs', acc: 'an-beard', head: 'an-nisse', hair: 'an-whitehair', age: 'elder', s: 0.75}};

const done = new WeakSet();
/* the clothes go into the kit's own wardrobe, so they bend, swing, get the ink line and the light far body like all others */
function wardrobe(ctx, CH){ if(done.has(CH)) return; done.add(CH);
  const T = ctx.K && ctx.K.T || ctx.T || window.THREE, SL = CH.SLOTS, {TOPS, BOTTOMS, HAIRDOS} = CH, V = (x, y) => new T.Vector2(x, y), V3 = (...a) => new T.Vector3(...a);
  const sph = (r, w, h, ...a) => new T.SphereGeometry(r, w || 10, h || 7, ...a), box = (x, y, z) => new T.BoxGeometry(x, y, z), cyl = (a, b, h, n, open) => new T.CylinderGeometry(a, b, h, n || 12, 1, !!open), tor = (R, r, a, b, arc) => new T.TorusGeometry(R, r, a || 5, b || 18, arc == null ? TAU : arc), cap = (r, l) => new T.CapsuleGeometry(r, l, 3, 8);
  const dense = (P, d) => { const o = [P[0]]; for(let i = 1; i < P.length; i++){ const [a, b] = P[i - 1], [x, y] = P[i], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / d)); for(let k = 1; k <= n; k++) o.push([a + (x - a) * k / n, b + (y - b) * k / n]); } return o; };
  const lathe = (P, n, d) => new T.LatheGeometry(dense(P, d || 0.03).map(p => V(...p)), n || 18);
  /* a piece of cloth on the front (or anywhere) of a round body: profile P bottom to top, from angle a to b (0 = front), with real thickness at its edge */
  const wrap = (P, a, b, n, d) => new T.LatheGeometry(dense(P, d || 0.03).map(p => V(...p)), n || 8, a, b - a);
  const pipe = (pts, r, n, m) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V3(...p))), n || 12, r, m || 5, false);
  /* round skin from rings [y, rx, rz, x, z]: bottom to top, closed at both ends */
  const loft = (R, n) => { const p = [], ix = []; n = n || 14; R.forEach(([y, rx, rz, x, z]) => { for(let i = 0; i <= n; i++){ const a = i / n * TAU; p.push((x || 0) + Math.sin(a) * rx, y, (z || 0) + Math.cos(a) * rz); } }); for(let j = 0; j < R.length - 1; j++) for(let i = 0; i < n; i++){ const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; ix.push(a, b, d, a, d, c); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const N = g.attributes.normal; for(let j = 0; j < R.length; j++){ const a = j * (n + 1), b = a + n, v = V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g; };
  const inside = g => { const I = g.index, N = g.attributes.normal; for(let i = 0; i < I.count; i += 3){ const a = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, a); } for(let i = 0; i < N.array.length; i++) N.array[i] *= -1; return g; };   /* the same shell, seen from inside */
  const on = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  const patch = (par, add, col, pos, rot, w, h, dir) => { add(par, sph(1, 8, 6), col, pos, rot, [w, h, 0.011]); const L = 4; for(let i = 0; i < L; i++) for(const s of [-1, 1]){ const g = new T.Group(); g.position.set(...pos); g.rotation.set(...rot); par.add(g); add(g, box(0.006, 0.016, 0.006), COL.cream, [(i - (L - 1) / 2) * w * 0.42, s * h * 0.86, 0.006]); } };

  /* ---------- 👵 Mormor Hilde ---------- */
  const SKIRT = [[0.325, -0.255], [0.33, -0.24], [0.3, -0.15], [0.252, -0.05], [0.212, 0.01], [0.186, 0.04], [0.18, 0.06]];
  if(CH.CLOTH) CH.CLOTH['an-hilde'] = Object.assign({}, CH.CLOTH.midi, {n: 24, legs: -0.1, pad: 0.02});   /* her skirt lies close on the legs when she sits */
  SL.body['an-hilde'] = {name: '🧶 Mormor Hilde', sleeve: 'top', arms: 1, skirt: 0.31, clothKey: 'an-hilde',
    build(G, add, C){ TOPS.cardigan.build(G, add, C, {}); const {body, chestIn, J} = G; for(const S of ['L', 'R']){ add(J['leg' + S], cap(0.074, 0.08), C.bottom, [0, -0.06, 0]); add(J['knee' + S], cap(0.066, 0.07), C.bottom, [0, -0.02, 0]); }   /* warm wool under the skirt, down to the boots */
      add(body, wrap([[0.199, 0.03], [0.2, 0.09], [0.197, 0.16], [0.19, 0.22], [0.184, 0.25]], -0.52, 0.52, 8, 0.2), COL.cream);                          /* the bib of the apron */
      add(body, wrap([[0.187, 0.232], [0.196, 0.236], [0.194, 0.256], [0.18, 0.26]], -0.53, 0.53, 8), COL.creamD);
      for(const s of [-1, 1]) add(chestIn, pipe([[s * 0.083, 0.09, 0.166], [s * 0.1, 0.14, 0.132], [s * 0.095, 0.178, 0.06], [s * 0.08, 0.18, -0.03], [s * 0.06, 0.13, -0.16]], 0.009, 12, 5), COL.creamD);   /* straps over the shoulders */
      add(body, lathe([[0.13, 0.03], [0.19, 0.026], [0.208, 0.031], [0.209, 0.052], [0.191, 0.058]], 20), COL.creamD);                                  /* the apron's band, tied at the back */
      for(const s of [-1, 1]){ add(body, sph(1, 8, 6), COL.creamD, [s * 0.036, 0.045, -0.208], [0, 0, s * 0.35], [0.038, 0.022, 0.014]); add(body, box(0.02, 0.1, 0.008), COL.creamD, [s * 0.022, -0.02, -0.226], [0.28, 0, s * 0.16]); }
      add(body, lathe([[0.12, -0.095], [0.194, -0.08], [0.199, -0.04], [0.192, 0.0], [0.188, 0.034]], 18, 0.2), C.bottom); add(body, wrap([[0.19, -0.083], [0.2, -0.078], [0.204, -0.04], [0.197, 0.0], [0.193, 0.034]], -0.6, 0.6, 8, 0.2), COL.cream);   /* a yoke under the waist: skirt and apron go on behind the opening when she bends */
      /* the pincushion on the bib, round like a tomato, with pins */
      add(body, sph(1, 12, 8), COL.red, [-0.05, 0.168, 0.199], [-0.1, -0.2, 0], [0.032, 0.028, 0.022]); for(const [x, y, c] of [[-0.062, 0.184, COL.yel], [-0.048, 0.19, COL.white], [-0.036, 0.181, COL.blue]]){ add(body, cyl(0.0016, 0.0016, 0.03, 4), COL.steel, [x, y, 0.216], [0.9, 0, (x + 0.049) * -14]); add(body, sph(0.0062, 6, 4), c, [x + (x + 0.049) * 0.3, y + 0.01, 0.228]); }
      /* her mended places: red on the left elbow, yellow on the right upper arm */
      patch(J.elbowL, add, COL.red, [0.048, 0.0, -0.028], [0, 2.0, 0], 0.036, 0.036); patch(J.armR, add, COL.yel, [-0.053, -0.065, 0.024], [0, -1.15, 0], 0.034, 0.032); },
    /* the apron is a part of the skirt's own cloth, so nothing can slide between the two: the front slices of the same skin in cream, a seam, one pocket */
    cloth(g, add, C){ const SK = [0.27, -0.25], [rH, yH] = SK, n = 32, ry = y => { const t = (0.04 - y) / (0.04 - yH); return 0.187 + (rH - 0.187) * Math.pow(Math.max(0, t), 0.8); }, Y = [0.06, 0.04, 0.0, -0.05, -0.075, -0.1, -0.15, -0.178, -0.192, -0.22, yH].map(y => [y > 0.05 ? 0.18 : ry(y), y]);
      const at = (i, j, k) => { const a = i / n * TAU, [r, y] = Y[j], w = r * k * (1 + 0.025 * Math.cos(a * 12) * Math.max(0, (0.04 - y) / 0.3)); return [Math.sin(a) * w, y, Math.cos(a) * w]; }, skin = (k, inn, col) => { const B = {}; const J2 = inn ? [0, 1, 2, 3, 6, 8, 10] : Y.map((_, j) => j); for(let e0 = 0; e0 < J2.length - 1; e0++) for(let i = 0; i < n; i++){ const j = J2[e0], jn = J2[e0 + 1], c = col(i < n / 2 ? i : i - n, j), L = B[c] = B[c] || {p: [], m: []}, q = [at(i, jn, k), at(i + 1, jn, k), at(i + 1, j, k), at(i, j, k)]; for(const e of inn ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]){ L.p.push(...q[e]); const h = Math.hypot(q[e][0], q[e][2]), s = inn ? -1 : 1; L.m.push(s * q[e][0] / h * 0.95, s * 0.31, s * q[e][2] / h * 0.95); } } for(const c in B){ const G2 = new T.BufferGeometry(); G2.setAttribute('position', new T.Float32BufferAttribute(B[c].p, 3)); G2.setAttribute('normal', new T.Float32BufferAttribute(B[c].m, 3)); add(g, G2, c); } };
      skin(1, false, (i, j) => i < -3 || i > 2 || j > 7 ? C.bottom : j === 7 ? COL.creamD : i > -1 && i < 2 && j > 2 && j < 6 ? (j === 3 ? COL.moss : COL.creamD) : COL.cream); skin(0.965, true, () => COL.greyD); return {yP: 0.04, rP: 0.187, yH, rH}; }};
  /* the braid lies round her head like a ring of bread; a darning needle with red yarn is stuck in it */
  HAIRDOS['an-braidcrown'] = {name: '👵 Braid round the head', fringe: 'none', noFringe: true, build(g, add, C){ HAIRDOS.short.build(g, add, C, {low: true});
    const q = new T.Group(); q.position.set(0, 0.17, -0.045); q.rotation.x = -0.3; g.add(q); const N = 17, R = 0.285; for(let i = 0; i < N; i++) for(const s of [-1, 1]){ const a = (i + (s > 0 ? 0.5 : 0)) / N * TAU; add(q, sph(1, 6, 4), C.hair, [Math.sin(a) * (R + s * 0.016), s * 0.014, Math.cos(a) * (R + s * 0.016)], [0, a + s * 0.5, -s * 0.42], [0.074, 0.038, 0.039], 'hair'); }
    const n0 = [0.1, -0.035, 0.305], n1 = [0.335, 0.135, 0.2];   /* the needle goes slanting through the braid, its eye outside */
    add(q, pipe([n0, [0.2175, 0.05, 0.2525], n1], 0.0065, 2, 6), COL.steel, null, null, null, 'metal'); add(q, tor(0.013, 0.0045, 4, 10), COL.steel, n1, [0, 0.5, 0], [0.8, 1.3, 1], 'metal');
    add(q, pipe([[0.335, 0.135, 0.2], [0.35, 0.1, 0.215], [0.325, 0.04, 0.19], [0.34, -0.03, 0.15], [0.335, -0.1, 0.11], [0.35, -0.18, 0.1]], 0.0085, 18, 5), COL.yarn); add(q, tor(0.02, 0.0075, 4, 10), COL.yarn, [0.338, 0.07, 0.205], [0, 0.9, 0.3]); }};

  SL.acc['an-glasses'] = {name: '👓 Round glasses', always: 1, build(g, add){ const F = '#A9793A'; for(const s of [-1, 1]){ add(g, tor(0.083, 0.0075, 5, 24), F, [s * 0.126, 0.02, 0.309], [0, s * 0.36, 0], null, 'metal'); add(g, tor(0.066, 0.0032, 4, 8, 0.8), '#FFFFFF', [s * 0.126, 0.02, 0.309], [0, s * 0.36, 0.35], [1, 1, 0.5], 'gloss'); add(g, box(0.009, 0.011, 0.27), F, [s * 0.262, 0.022, 0.142], [0, -s * 0.35, 0]); } add(g, tor(0.03, 0.007, 5, 10, PI), F, [0, 0.022, 0.331], null, [1, 0.6, 1], 'metal'); }};

  /* ---------- 🎩 Tinny ---------- */
  const JAC = [[0.213, -0.065], [0.215, -0.05], [0.196, 0.02], [0.184, 0.09], [0.173, 0.16], [0.165, 0.25], [0.152, 0.31], [0.11, 0.336], [0.06, 0.345]];
  const rJ = y => { for(let i = 1; i < JAC.length; i++) if(y <= JAC[i][1]){ const [a, b] = JAC[i - 1], [c, d] = JAC[i]; return a + (c - a) * (y - b) / (d - b || 1); } return 0.1; };
  SL.body['an-tinny'] = {name: '🎩 Tinny', sleeve: 'top', arms: 1, legs: 1,
    build(G, add, C){ const {body, chestIn, J} = G; BOTTOMS.pants.build(G, add, C, {}); add(body, lathe(JAC, 20), C.top); add(body, lathe([[0.2, -0.066], [0.222, -0.066], [0.222, -0.046], [0.212, -0.042]], 20), COL.cream);
      add(body, wrap(JAC.slice(1, 7).map(([r, y]) => [r + 0.005, y]), -0.5, 0.5, 8), COL.redD); for(const s of [-1, 1]) add(body, pipe([-0.04, 0.03, 0.1, 0.17, 0.24, 0.3].map(y => on(s * 0.5, rJ(y) + 0.005, y)), 0.006, 12, 5), COL.yel);
      for(const s of [-1, 1]) for(const y of [0.0, 0.065, 0.13, 0.195, 0.26]) add(body, sph(1, 10, 6), COL.brass, on(s * 0.33, rJ(y) + 0.008, y), [-0.1, s * 0.33, 0], [0.0165, 0.0165, 0.009], 'metal');
      add(chestIn, cyl(0.112, 0.118, 0.045, 18, true), COL.cream, [0, 0.178, 0]); add(chestIn, tor(0.112, 0.008), COL.yel, [0, 0.2, 0], [HP, 0, 0]);
      for(const S of ['L', 'R']){ const s = S === 'L' ? 1 : -1; SLEEVE(J, add, S, C.top); add(J['wrist' + S], cyl(0.061, 0.058, 0.045, 12), COL.cream, [0, 0.02, 0]); add(J['arm' + S], sph(1, 10, 6, 0, TAU, 0, HP), COL.yel, [s * 0.004, 0.012, 0], [0, 0, -s * 0.35], [0.078, 0.05, 0.074]); } }};
  function SLEEVE(J, add, S, col, k){ k = k || 1; const U = Math.abs(J['elbow' + S].position.y), F = Math.abs(J['wrist' + S].position.y); add(J['arm' + S], new T.CapsuleGeometry(0.059 * k, U - 0.05, 3, 12), col, [0, -U / 2 + 0.005, 0]); add(J['elbow' + S], sph(0.058 * k, 10, 7), col); add(J['elbow' + S], new T.CapsuleGeometry(0.056 * k, F - 0.07, 3, 12), col, [0, -F / 2 + 0.01, 0]); }
  SL.head['an-tallhat'] = {name: '🎩 Tall felt hat', buns: 'low', tuck: SL.head.cap.tuck, build(g, add){ const h = new T.Group(); h.position.set(0, 0.155, -0.035); h.rotation.set(-0.2, 0, 0.05); g.add(h);
    add(h, lathe([[0.3, -0.004], [0.395, -0.022], [0.42, -0.008], [0.408, 0.008], [0.355, 0.03], [0.345, 0.05]], 24, 0.05), COL.blue);
    add(h, loft([[0.02, 0.345, 0.352], [0.12, 0.322, 0.329, 0, -0.004], [0.2, 0.296, 0.304, 0.004, -0.012], [0.26, 0.283, 0.29, 0.012, -0.02], [0.3, 0.29, 0.296, 0.022, -0.026], [0.37, 0.278, 0.284, 0.034, -0.036], [0.45, 0.262, 0.266, 0.056, -0.05], [0.505, 0.236, 0.238, 0.07, -0.058], [0.545, 0.18, 0.182, 0.08, -0.064], [0.562, 0.1, 0.1, 0.085, -0.066], [0.556, 0.001, 0.001, 0.086, -0.066]], 20), COL.blue);
    add(h, loft([[0.032, 0.352, 0.359], [0.05, 0.356, 0.362], [0.1, 0.338, 0.346], [0.112, 0.325, 0.333]], 20), COL.cream); add(h, tor(0.346, 0.008, 4, 22), COL.yel, [0, 0.112, 0], [HP, 0, 0], [0.96, 0.98, 1]);
    const q = new T.Group(); q.position.set(0.11, 0.105, 0.342); q.rotation.set(-0.12, 0.32, 0); h.add(q); add(q, cyl(0.05, 0.05, 0.014, 14), COL.brass, null, [HP, 0, 0], null, 'metal'); for(let i = 0; i < 8; i++){ const a = i / 8 * TAU; add(q, box(0.02, 0.022, 0.013), COL.brass, [Math.sin(a) * 0.055, Math.cos(a) * 0.055, 0], [0, 0, -a], null, 'metal'); } add(q, sph(1, 8, 6), COL.red, [0, 0, 0.01], null, [0.02, 0.02, 0.01], 'gloss');   /* a little gear as badge */
    add(h, loft([[0, 0.001, 0.001, -0.15, 0.335], [0.03, 0.02, 0.009, -0.155, 0.338], [0.11, 0.034, 0.01, -0.175, 0.33], [0.2, 0.026, 0.008, -0.2, 0.318], [0.27, 0.001, 0.001, -0.225, 0.305]].map(([y, a, b, x, z]) => [y + 0.06, a, b, x, z]), 8), COL.cream); }};
  const cheeks = (g, add, r) => { for(const s of [-1, 1]) add(g, sph(1, 12, 6), COL.skinR, [s * 0.19, -0.092, 0.226], [0.18, s * 0.72, 0], [r, r * 0.92, 0.008]); };
  SL.acc['an-cheeks'] = {name: '🍎 Red cheeks', always: 1, build(g, add){ cheeks(g, add, 0.047); }};
  SL.back['an-key'] = {name: '🗝️ Wind-up key', build(g, add){ add(g, cyl(0.03, 0.036, 0.024, 12), COL.brass, [0, 0, -0.012], [HP, 0, 0], null, 'metal'); add(g, cyl(0.0115, 0.0115, 0.09, 8), COL.steel, [0, 0, -0.06], [HP, 0, 0], null, 'metal'); for(const s of [-1, 1]) add(g, tor(0.044, 0.014, 6, 16), COL.brass, [s * 0.05, 0, -0.112], null, [1, 1.12, 0.8], 'metal'); add(g, box(0.034, 0.034, 0.022), COL.brass, [0, 0, -0.11], null, null, 'metal'); }};

  /* ---------- 🐰 Puff ---------- */
  SL.body['an-puff'] = {name: '🧺 Puff', sleeve: 'top', arms: 1, legs: 1,
    build(G, add, C){ const {body, chestIn, J} = G, b = C.bottom, dk = COL.lilacD; add(body, lathe([[0.16, 0.06], [0.164, 0.09], [0.16, 0.16], [0.154, 0.25], [0.143, 0.31], [0.1, 0.336], [0.04, 0.342]], 18), C.top); for(const S of ['L', 'R']){ SLEEVE(J, add, S, C.top); add(J['wrist' + S], tor(0.05, 0.016, 5, 14), COL.lilacD, [0, 0.02, 0], [HP, 0, 0]); } BOTTOMS.overalls.build(G, add, C, {});
      add(chestIn, tor(0.12, 0.034, 6, 16), COL.fur, [0, 0.155, 0], [HP, 0, 0]);                                                         /* the hood's soft edge round the neck */
      const pocket = (par, pos, ry, w, h, col) => { const q = new T.Group(); q.position.set(...pos); q.rotation.y = ry; par.add(q); add(q, box(w, h, 0.03), col || dk, [0, 0, 0.004]); add(q, box(w + 0.01, 0.014, 0.036), b, [0, h / 2, 0.004]); return q; };
      /* on the bib: a big pocket with a wooden spoon, a cog and a ribbon end */
      let q = pocket(body, [0, 0.135, 0.176], 0, 0.13, 0.085, COL.lilacD); add(q, cap(0.006, 0.08), COL.wood, [-0.038, 0.075, 0], [0, 0, 0.16]); add(q, sph(1, 8, 6), COL.wood, [-0.048, 0.128, 0], [0, 0, 0.16], [0.018, 0.026, 0.01]); add(q, cyl(0.026, 0.026, 0.01, 8), COL.brass, [0.006, 0.058, 0.0], [HP, 0.2, 0], null, 'metal'); add(q, pipe([[0.036, 0.03, 0], [0.042, 0.075, 0.006], [0.058, 0.07, 0.014], [0.06, 0.03, 0.024]], 0.008, 8, 5), COL.red);
      /* on the legs: a rolled note, a carrot, a little mitten */
      q = pocket(J.legL, [0.084, -0.075, 0.022], 1.2, 0.082, 0.075); add(q, cyl(0.014, 0.014, 0.1, 8), COL.cream, [-0.016, 0.055, 0], [0, 0, 0.1]); add(q, cap(0.011, 0.05), COL.blue, [0.02, 0.052, 0], [0, 0, -0.15]);
      q = pocket(J.legR, [-0.084, -0.075, 0.022], -1.2, 0.082, 0.075, COL.yel); add(q, new T.ConeGeometry(0.018, 0.08, 8), '#E8863A', [0.004, 0.035, 0], [PI, 0, 0.1]); for(const s of [-1, 0, 1]) add(q, cap(0.005, 0.03), COL.moss, [0.004 + s * 0.008, 0.09, 0], [0, 0, -s * 0.5]);
      /* two at the back */
      for(const s of [-1, 1]){ q = pocket(body, [s * 0.082, -0.005, -0.18], PI + s * 0.42, 0.08, 0.062, s > 0 ? COL.yel : dk); if(s < 0){ add(q, cap(0.006, 0.07), COL.steel, [0.01, 0.055, 0], [0, 0, -0.12], null, 'metal'); add(q, tor(0.015, 0.005, 4, 10), COL.steel, [0.016, 0.105, 0], null, null, 'metal'); } }
      patch(J.kneeR, add, COL.red, [-0.01, -0.01, 0.078], [0, -0.1, 0], 0.036, 0.032); }};
  if(!CH.HAIR_SWING['an-ear']) try { CH.HAIR_SWING['an-ear'] = Object.assign({}, CH.HAIR_SWING.braid, {len: 0.56, g: 1.2, max: 0.42, fwd: 0.1, f: 1.2}); } catch(e){}
  HAIRDOS['an-hood'] = {name: '🐰 Hood with floppy ears', fringe: 'baby', long: true, build(g, add, C){ (HAIRDOS.buzz || HAIRDOS.short).build(g, add, C, {low: true});
    const h = new T.Group(); h.position.set(0, 0.012, -0.03); h.rotation.x = -0.12; g.add(h);
    add(h, sph(0.362, 22, 14, 0, TAU, 0, PI * 0.63), COL.fur, null, [-HP, 0, 0], [0.97, 1, 0.985]); add(h, inside(sph(0.35, 20, 7, 0, TAU, PI * 0.3, PI * 0.345)), COL.furD, null, [-HP, 0, 0], [0.97, 1, 0.985]);   /* the hood: a soft bowl from behind, open to the front */
    add(h, tor(0.318, 0.034, 7, 26), COL.fur, [0, 0, 0.15], null, [0.96, 0.995, 1]);
    for(const s of [-1, 1]){ const e = new T.Group(); e.position.set(s * 0.2, 0.318, -0.01); e.rotation.set(0.06, s * 0.3, s * 0.95); if(CH.HAIR_SWING['an-ear']) e.userData.swing = 'an-ear'; h.add(e);
      const cv = L => L.map(([y, a, b, z]) => [y, a, b, -s * 0.24 * (y / 0.56) ** 2, z || 0]);   /* each ear goes out from the top, then hangs */
      add(e, loft(cv([[-0.57, 0.001, 0.001], [-0.56, 0.045, 0.02], [-0.5, 0.086, 0.034], [-0.4, 0.1, 0.038], [-0.28, 0.092, 0.038], [-0.16, 0.07, 0.038], [-0.05, 0.054, 0.042], [0.02, 0.05, 0.046], [0.055, 0.026, 0.026], [0.062, 0.001, 0.001]]), 12), COL.fur);
      add(e, loft(cv([[-0.52, 0.001, 0.001, 0.024], [-0.5, 0.042, 0.012, 0.027], [-0.4, 0.064, 0.014, 0.0305], [-0.28, 0.06, 0.013, 0.0305], [-0.16, 0.04, 0.012, 0.032], [-0.07, 0.016, 0.01, 0.038], [-0.05, 0.001, 0.001, 0.039]]), 10), COL.furIn); }
    add(h, pipe([[0, 0.336, 0.09], [0, 0.366, -0.02], [0, 0.3, -0.215], [0, 0.14, -0.337], [0, -0.05, -0.36], [0, -0.2, -0.305]], 0.008, 18, 5), COL.furD);   /* the seam over the middle */
    for(const [x, y] of [[0.17, -0.06]]) patch(h, add, COL.lilac, [x, y, -0.312], [0, PI - 0.52, 0.2], 0.062, 0.056); }};
  SL.acc['an-dust'] = {name: '👃 Dusty nose', always: 1, build(g, add){ for(const [x, y, z, a, b] of [[0.0, -0.052, 0.303, 0.03, 0.02], [0.155, -0.1, 0.25, 0.036, 0.015], [-0.14, -0.088, 0.262, 0.02, 0.011], [-0.172, -0.118, 0.236, 0.024, 0.01]]) add(g, sph(1, 10, 6), COL.dust, [x, y, z], [0.15, Math.atan2(x, z) * 1.1, x * 1.6], [a, b, 0.006]); }};

  /* ---------- 🎅 Gubbe ---------- */
  const COAT = [[0.262, -0.185], [0.268, -0.17], [0.232, -0.05], [0.206, 0.04], [0.19, 0.12], [0.176, 0.22], [0.158, 0.3], [0.112, 0.338], [0.05, 0.346]];
  SL.body['an-gubbe'] = {name: '🧥 Gubbe', sleeve: 'top', arms: 1, legs: 1, skirt: 0.27,
    build(G, add, C){ const {body, chestIn, J} = G; BOTTOMS.pants.build(G, add, C, {}); add(body, lathe(COAT, 20), C.top); add(body, lathe([[0.255, -0.187], [0.276, -0.187], [0.276, -0.16], [0.264, -0.156]], 20), COL.woolD); add(body, lathe([[0.15, -0.02], [0.262, -0.183]].reverse(), 18, 0.06), COL.woolD);
      add(body, lathe([[0.205, 0.035], [0.216, 0.038], [0.213, 0.072], [0.2, 0.076]], 20), COL.woodD); add(body, box(0.05, 0.05, 0.012), COL.brass, [0.0, 0.055, 0.217], null, null, 'metal');
      add(chestIn, tor(0.118, 0.032, 6, 16), COL.red, [0, 0.158, 0], [HP, 0, 0]);
      for(const S of ['L', 'R']){ SLEEVE(J, add, S, C.top, 1.1); add(J['wrist' + S], cyl(0.066, 0.064, 0.04, 12), COL.woolD, [0, 0.02, 0]); } patch(body, add, COL.red, on(-0.62, 0.244, -0.07), [-0.2, -0.62, 0], 0.036, 0.036); }};
  SL.feet['an-clogs'] = {name: '👞 Wooden shoes', build(G, add, C){ for(const S of ['L', 'R']){ const f = G.fs[S], t = G.J['foot' + S]; add(f, lathe([[0.001, -0.06], [0.07, -0.06], [0.074, 0.0], [0.068, 0.05], [0.001, 0.052]], 12), COL.woolD); add(f, sph(1, 14, 9), COL.wood, [0, -0.058, -0.008], null, [0.084, 0.05, 0.086]); add(t, loft([[-0.056, 0.001, 0.001, 0, 0.005], [-0.056, 0.07, 0.1, 0, 0.005], [-0.02, 0.086, 0.118, 0, 0.01], [0.022, 0.076, 0.106, 0, 0.004], [0.05, 0.05, 0.07, 0, -0.01], [0.058, 0.001, 0.001, 0, -0.015]], 14), COL.wood); add(t, sph(1, 8, 6), COL.wood, [0, 0.0, 0.118], [-0.35, 0, 0], [0.042, 0.03, 0.036]); add(t, tor(0.07, 0.009, 4, 14, PI), COL.woodD, [0, 0.03, -0.012], [0.2, 0, 0], [1, 0.5, 1]); } }};
  HAIRDOS['an-whitehair'] = {name: '🎅 White hair', fringe: 'none', noFringe: true, build(g, add, C){ HAIRDOS.short.build(g, add, C, {low: true}); for(const s of [-1, 1]) add(g, loft([[-0.22, 0.001, 0.001, -s * 0.03, 0.02], [-0.19, 0.03, 0.05, -s * 0.02, 0.02], [-0.1, 0.034, 0.085, 0, 0.01], [0, 0.028, 0.075], [0.06, 0.001, 0.001]], 10), C.hair, [s * 0.282, 0.01, 0.015], null, null, 'hair'); }};
  SL.head['an-nisse'] = {name: '🔺 High red hat', buns: 'low', tuck: SL.head.cap.tuck, build(g, add){ const h = new T.Group(); h.position.set(0, 0.105, -0.03); h.rotation.set(-0.16, 0, 0); g.add(h);
    /* soft felt: it stands high, leans, and the tip falls to one side in two folds */
    add(h, loft([[-0.02, 0.352, 0.36], [0.05, 0.362, 0.37], [0.15, 0.335, 0.342, 0, -0.012], [0.235, 0.27, 0.276, 0.004, -0.03], [0.262, 0.262, 0.266, 0.008, -0.034], [0.34, 0.214, 0.218, 0.02, -0.05], [0.44, 0.158, 0.16, 0.045, -0.07], [0.462, 0.152, 0.154, 0.052, -0.074], [0.55, 0.108, 0.108, 0.088, -0.09], [0.63, 0.07, 0.07, 0.14, -0.105]], 18), COL.red);
    add(h, pipe([[0.128, 0.6, -0.1], [0.155, 0.665, -0.112], [0.21, 0.7, -0.12], [0.268, 0.68, -0.122], [0.3, 0.63, -0.12]], 0.06, 10, 10), COL.red); add(h, sph(0.06, 10, 7), COL.red, [0.3, 0.63, -0.12]); add(h, sph(0.042, 10, 7), COL.cream, [0.315, 0.575, -0.118]);
    add(h, tor(0.35, 0.034, 6, 24), COL.redD, [0, -0.008, 0], [HP, 0, 0], [1, 1.02, 1]); patch(h, add, COL.blue, [-0.17, 0.2, 0.236], [-0.5, -0.62, 0.1], 0.05, 0.046); }};
  SL.acc['an-beard'] = {name: '🎅 Beard, nose and brows', always: 1, build(g, add){ const W = COL.white;
    /* the beard: one full soft shape from ear to ear down to the belly, with locks on it */
    add(g, loft([[-0.645, 0.001, 0.001, 0.045, 0.27], [-0.615, 0.03, 0.022, 0.032, 0.27], [-0.53, 0.084, 0.04, 0.012, 0.268], [-0.43, 0.135, 0.052, 0, 0.262], [-0.34, 0.172, 0.06, 0, 0.25], [-0.265, 0.205, 0.085, 0, 0.212], [-0.2, 0.245, 0.135, 0, 0.155], [-0.14, 0.276, 0.17, 0, 0.115], [-0.09, 0.298, 0.18, 0, 0.1], [-0.05, 0.304, 0.17, 0, 0.09], [-0.03, 0.001, 0.001, 0, 0.1]], 18), W);
    for(const [x, y, z, l, r, w] of [[-0.085, -0.2, 0.27, 0.25, 0.2, 0.034], [0.09, -0.2, 0.27, 0.27, -0.18, 0.034], [0.0, -0.2, 0.284, 0.34, 0.03, 0.036], [-0.17, -0.17, 0.222, 0.17, 0.32, 0.03], [0.17, -0.17, 0.222, 0.17, -0.32, 0.03]]) add(g, loft([[-l, 0.001, 0.001, 0, 0.012], [-l * 0.86, w * 0.5, 0.012, 0, 0.012], [-l * 0.5, w, 0.022, 0, 0.018], [-l * 0.15, w * 0.8, 0.02, 0, 0.01], [0, 0.001, 0.001, 0, 0]], 8), W, [x, y, z], [0.02, x * 1.5, r]);
    for(const s of [-1, 1]) add(g, loft([[-0.05, 0.001, 0.001, 0.15, 0], [-0.045, 0.018, 0.02, 0.135, 0], [-0.005, 0.045, 0.034, 0.085, 0], [0.022, 0.03, 0.026, 0.03, 0], [0.03, 0.001, 0.001, 0.02, 0]].map(([y, a, b, x, z]) => [y - 0.115, a, b, x * s, 0.292 - x * 0.28]), 10), W);   /* moustache */
    add(g, sph(0.064, 14, 10), '#E59A86', [0, -0.062, 0.335], null, [1.08, 0.96, 0.92]);
    for(const s of [-1, 1]){ add(g, cap(0.024, 0.075), W, [s * 0.12, 0.105, 0.302], [0, s * 0.38, HP - s * 0.34], [1, 1, 0.8]); } cheeks(g, add, 0.036); }}; }

const AN = window.AN = {ids: Object.keys(WHO),
  look(id, ctx){ const w = WHO[id]; return w ? {look: Object.assign({}, w.look), col: Object.assign({}, w.col), preset: 'farmer', s: w.s, wear: A => AN.wear(id, ctx || {CH: null}, A)} : null; },
  wear(id, ctx, A){ const w = WHO[id], CH = ctx && ctx.CH; if(!w || !CH || !A) return null; wardrobe(ctx, CH); const C = A.C; for(const k in w.col) C[k === 'hairCol' ? 'hair' : k] = w.col[k];
    if(w.age) A.L.age = w.age; for(const s of ['body', 'feet', 'head', 'acc']) CH.setSlot(A, s, w[s] || 'none'); CH.setSlot(A, 'back', w.back || 'none'); CH.setSlot(A, 'charm', 'none'); CH.setHair(A, w.hair, {hl: 0});
    const key = w.back && A.gear.back ? A.gear.back.g : null; if(key){ key.position.y -= 0.045; key.scale.setScalar(1.45); }
    return A.an = {id, key, turn(t){ if(key) key.rotation.z = -t * 1.5; }}; }};
if(window.AvWorld && AvWorld.data) AvWorld.data('il4.folk3d', () => {});   /* 🧳 av-farm10a: loaded late by key, like every island module */
})();
