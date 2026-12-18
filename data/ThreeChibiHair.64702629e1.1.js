
/* ================= 💇 3d-av4 SCULPTED HAIR (🧊 3DKit chat, Aowu 2026-12-19 03:05 Bangkok "use better coding not simple circle" · 03:07 "hair is what make a model pretty on its own, do one very good job and other follow") =================
   ThreeChibi calls window.ThreeChibiHair(H) once per make(K) with its own pieces (H = {T, col3, SS, q}) → {HAIRDOS, FRINGES, FRINGE_KEYS, KEYS}.
   Lives here (ThreeChibi is ~285 KB) · Code.gs INCLUDE_ALSO_ brings it with every include('ThreeChibi') · without it the old hairdos stay as they are.
   Head space: skull = ball r 0.3 at the origin · face = +z · up = +y (same as every HAIRDOS build).
   🧱 SHELL = ONE smooth lofted surface laid over the skull, columns = meridians that fan out from the crown whorl (the way hair grows):
      hug the skull with volume → from the widest point FALL straight down (bob bell: bulge + tuck) → roll under at the hem (a thick rounded edge, never a paper edge).
      Every column has the SAME row count but its own length (hairline at the face, chin at the sides) → the face opening is one clean curve, no stair steps.
      The parting = the seam column (split normals + a soft dip + darker colour) · locks = soft ridges + matching tips + colour (root shade, shine band, darker grooves).
   🎀 FRINGE = its own add-on slot (look.fringe, Aowu 03:12 "the fringe has many types and add on to other hair style"): a lofted PANEL (closed lens section,
      thin at the root so it grows out of the hair, rounded tip) or a few lofted locks · mixes with every hairdo · 'none' = no fringe at all.
   📐 budget (3d-av3 TW_BUDGET): hairdo + fringe ≤ 1 600 △ on a Tripo head (q() = LGQ → the low counts) · chibi ≤ 4 000. */
window.ThreeChibiHair = function(H){ const {T, col3, q, strand} = H;
const SK = 0.3, V = (x, y, z) => new T.Vector3(x, y, z), cl = (a, b, x) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ss = (e0, e1, x) => { const t = cl(0, 1, (x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const sdir = (az, el) => { const s = Math.sin(el); return V(s * Math.sin(az), Math.cos(el), s * Math.cos(az)); };   /* el = 0 at the top, π/2 at the equator · az = 0 → face */
const geoOf = (P, Cc, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('col', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const pushC = (Cc, c, k) => Cc.push(Math.min(1, c.x * k), Math.min(1, c.y * k), Math.min(1, c.z * k));

/* ---------- 🧱 the shell ----------
   S = {whorl [az, el] · part (rad from the face meridian, + = kid's left/screen right) · c/r chibi cols/rows · cq/rq Tripo · thick(u, f) (u 0 whorl → 1 widest, f = column's face angle)
        end(f) = y where the column stops (f = |azimuth| of the column's widest point: 0 face … π back) · bulge · tuck · roll · locks {n, a, tip} · dip (parting depth) · shine [t0, t1] · top = path fraction for colour} */
/* 🧐 3d-av5: the Tripo skull is not a ball → a hairline hugged thinner than ~2 cm lets the forehead poke through in a zigzag (the ragged buzz edge) */
const HUG0 = () => q() ? 0.02 : 0.006;   /* chibi: 6 mm, else the close shells z-fight the forehead */
function shell(g, add, C, S){ const Q = q(), NC = Q ? S.cq : S.c, NR = Q ? S.rq : S.r, base = col3(C.hair);
  if(S.lump && !S.cells) S.cells = cells(S.ncell || 40);
  const D = sdir(...S.whorl).normalize(), F = V(0, 0, 1).addScaledVector(D, -D.z).normalize(), R = V().crossVectors(D, F).normalize();
  if(R.x < 0) R.negate();
  const P = [], Cc = [], I = [], L = Object.assign({n: 0}, S.locks), rows = NR + 2; if(Q && L.nq) L.n = L.nq;
  for(let j = 0; j <= NC; j++){ const phi = S.part + j / NC * Math.PI * 2, t = F.clone().multiplyScalar(Math.cos(phi)).addScaledVector(R, Math.sin(phi));
    const dp = Math.min(j, NC - j) / NC * Math.PI * 2;   /* angle to the parting */
    const rid = L.n ? Math.pow(0.5 + 0.5 * Math.cos(L.n * (phi - S.part)), 0.8) : 1;   /* 1 = lock middle · 0 = groove between locks */
    /* 1) hug: march from the whorl; find the widest point (most distance from the head's up axis) */
    const th0 = V(t.x, 0, t.z).normalize(), path = []; let wid = -9, wi = 0;
    for(let k = 0; k <= 90; k++){ const th = k / 90 * Math.PI * 0.98, d = D.clone().multiplyScalar(Math.cos(th)).addScaledVector(t, Math.sin(th));
      const u = th / 1.6, lp = S.lump ? S.lump * lumpAt(S.cells, d) : 0, thk = S.thick(Math.min(1, u), 0, d) - (S.dip || 0) * Math.exp(-dp * dp / 0.02) * (1 - ss(0.5, 1, u)) + (L.a || 0) * (rid - 0.5) * ss(0.1, 0.5, u);
      const p = d.clone().multiplyScalar(SK + thk), w = p.x * th0.x + (p.z + 0.02) * th0.z; path.push(d.multiplyScalar(SK + thk + lp));   /* how far out along the column's own heading (curl lumps don't count: they'd stop the march early) */
      if(w > wid + 1e-5){ wid = w; wi = k; } else if(k > wi + 3) break; }
    path.length = wi + 1; const W = path[wi], f = Math.abs(Math.atan2(W.x, W.z));
    const yE = S.end(f) + (L.tip || 0) * (rid - 1) * ss(0.7, 1.4, f), face = 1 - ss(0.45, 0.9, f);   /* lock tips only at the hem · face = 1 on the hairline columns */
    /* 2) fall: straight down from the widest point with a bell (bulge) and a tuck at the hem */
    const fall = W.y - yE; if(fall > 0.01) for(let k = 1; k <= 24; k++){ const s = k / 24, kx = 1 + (S.bulge || 0) * Math.sin(Math.PI * s) - (S.tuck || 0) * s * s;
      path.push(V(W.x * kx, W.y - fall * s, (W.z + 0.02) * kx - 0.02)); }
    /* cut where y drops under the end line (the hairline for face columns, the hem for the rest) */
    let cut = path.length - 1; for(let k = 1; k < path.length; k++) if(path[k].y <= yE){ const a = path[k - 1], b = path[k], s = (a.y - yE) / Math.max(1e-6, a.y - b.y); path[k] = a.clone().lerp(b, s); cut = k; break; }
    path.length = cut + 1;
    const len = [0]; for(let k = 1; k < path.length; k++) len.push(len[k - 1] + path[k].distanceTo(path[k - 1]));
    const Ltot = len[len.length - 1], at = s => { let k = 1; while(k < len.length - 1 && len[k] < s) k++; const a = len[k - 1], b = len[k]; return path[k - 1].clone().lerp(path[k], b > a ? (s - a) / (b - a) : 0); };
    for(let i = 0; i < NR; i++){ const s = i === 0 ? 0 : Ltot * (1 - Math.pow(1 - i / (NR - 1), 1.25)); const p = i === 0 ? path[0].clone() : at(s);
      if(face > 0){ const r0 = p.length(), k = 1 - 0.6 * face * ss(0.55, 1, i / (NR - 1)); if(r0 > SK) p.setLength(SK + Math.max(Math.min(r0 - SK, HUG0()), (r0 - SK) * k)); }   /* the hairline hugs the forehead (hair grows out of it) */
      P.push(p.x, p.y, p.z);
      const tt = i / (NR - 1), sh = (tt < 0.15 ? 0.86 + 0.14 * tt / 0.15 : 1) * (0.84 + 0.16 * rid) * (tt > S.shine[0] && tt < S.shine[1] ? 1 + 0.16 * Math.sin(Math.PI * (tt - S.shine[0]) / (S.shine[1] - S.shine[0])) * rid : 1) * (1 - 0.22 * Math.exp(-dp * dp / 0.004) * (1 - tt));
      pushC(Cc, base, sh); }
    /* 3) roll under: two rows curl in toward the head (a thick soft hem) */
    const E = at(Ltot), E0 = at(Math.max(0, Ltot - 0.02)), dir = E.clone().sub(E0).normalize(), inw = V(-E.x, 0, -(E.z + 0.02)).normalize(), fallen = fall > 0.01 && E.y < W.y - 0.02;
    if(!fallen) inw.copy(E).negate().normalize();
    if(!fallen && face > 0) E.setLength(SK + Math.max(Math.min(E.length() - SK, HUG0()), (E.length() - SK) * (1 - 0.6 * face)));
    const r = S.rollIn && !fallen ? Math.max(0.01, E.length() - SK - HUG0()) : (S.roll || 0.03) * (fallen ? 1 : 0.35);   /* rollIn (thick curl shells): the hem curls all the way back to the skull, no dark inside rim (🧐 mc-9) */
    for(const [a, b, k] of [[0.55, 0.35, 0.8], [1, -0.1, 0.62]]){ const p = E.clone().addScaledVector(inw, r * a).addScaledVector(dir, r * b * (fallen ? 1 : S.rollIn ? 0.2 : 0.6)); if(fallen) p.y += r * (a > 0.6 ? 0.55 : 0.05); P.push(p.x, p.y, p.z); pushC(Cc, base, k * (0.9 + 0.1 * rid)); } }
  /* the whorl point closes the top */
  const pole = P.length / 3, p0 = D.clone().multiplyScalar(SK + S.thick(0, 0, D) + (S.lump ? S.lump * lumpAt(S.cells, D) : 0)); P.push(p0.x, p0.y, p0.z); pushC(Cc, base, 0.86);
  for(let j = 0; j < NC; j++){ const a = j * rows, b = (j + 1) * rows; I.push(pole, a, b);
    for(let i = 0; i < rows - 1; i++) I.push(a + i, a + i + 1, b + i, a + i + 1, b + i + 1, b + i); }
  add(g, geoOf(P, Cc, I), C.hair, null, null, null, 'hair'); }

/* ---------- 🎀 fringe panel ----------
   F = {nu/nv chibi · nuq/nvq Tripo · root(u) → [az, el] · tip(u) → [az, el] · ease (sweep happens late: the hair falls, then turns) · offR (above the skull at the root, = inside the hair) · offT (at the tip)
        lift (puff in the middle) · depth (lens thickness) · locks {n, groove, point (tip length per lock), sharp}} */
function panel(g, add, C, F){ const Q = q(), nu = Q ? F.nuq : F.nu, nv = Q ? F.nvq : F.nv, base = col3(C.hair), P = [], Cc = [], I = [], ring = nu * 2, L = F.locks || {n: 1, groove: 0, point: 0};
  const lockT = u => { const x = (u * L.n) % 1; return L.sharp ? 1 - Math.abs(x - 0.5) * 2 : Math.sin(Math.PI * x); };   /* 1 = a lock's middle */
  const pt = (u, v) => { const [a0, e0] = F.root(u), [a1, e1tip] = F.tip(u), e1 = e1tip + (Q ? (F.tq == null ? 0.04 : F.tq) : 0) + (L.point || 0) * (lockT(u) - 0.5) * 2, ve = Math.pow(v, F.ease || 1);
    const d = sdir(mix(a0, a1, ve), mix(e0, e1, v)); return d.multiplyScalar(SK + mix(F.offR, F.offT, v) + (F.lift || 0) * Math.sin(Math.PI * Math.min(1, v * 1.15))); };
  for(let i = 0; i <= nv; i++){ const v = i / nv, dv = (v < 0.25 ? ss(0, 0.25, v) : 1) * (v > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.86) / 0.14, 2))) : 1);
    const row = [];
    for(let k = 0; k <= nu; k++){ const u = k / nu, p = pt(u, v), lt = lockT(u), lens = Math.pow(Math.sin(Math.PI * u), 0.45) * dv * F.depth * (1 - (L.groove || 0) * (1 - lt));
      const n = p.clone().normalize(); row.push([p, n, lens, lt]); }
    for(let k = 0; k <= nu; k++){ const [p, n, lens, lt] = row[k]; const o = p.clone().addScaledVector(n, lens); P.push(o.x, o.y, o.z);
      pushC(Cc, base, (v < 0.2 ? 0.86 + 0.7 * v : 1) * (0.86 + 0.14 * lt) * (v > 0.3 && v < 0.55 ? 1 + 0.12 * lt * Math.sin(Math.PI * (v - 0.3) / 0.25) : 1)); }
    for(let k = nu - 1; k >= 1; k--){ const [p] = row[k]; P.push(p.x, p.y, p.z); pushC(Cc, base, 0.66); } }
  /* mirrored panels (root runs the other way) would turn inside out → pick the winding from the panel's own outward side */
  const m0 = Math.floor(nv / 2) * ring + Math.floor(nu / 2), pa = V(P[m0 * 3], P[m0 * 3 + 1], P[m0 * 3 + 2]), pb = V(P[(m0 + 1) * 3], P[(m0 + 1) * 3 + 1], P[(m0 + 1) * 3 + 2]), pc = V(P[(m0 + ring) * 3], P[(m0 + ring) * 3 + 1], P[(m0 + ring) * 3 + 2]);
  const flip = V().crossVectors(pb.clone().sub(pa), pc.clone().sub(pa)).dot(pa) < 0;
  for(let i = 0; i < nv; i++) for(let k = 0; k < ring; k++){ const a = i * ring + k, b = i * ring + (k + 1) % ring, c = a + ring, d = b + ring; if(flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
  add(g, geoOf(P, Cc, I), C.hair, null, null, null, 'hair'); }

/* ---------- 🪢 tube: a lofted round lock along a Catmull-Rom path (locs · cornrows · braids)
   o = {r(t) radius · sides/segs chibi · sq/gq Tripo · lobes (3 = a plait: 3 twisted strands in one section) · twist (turns along it) · bump (bead / weave rhythm) · cap (rounded end) · shade(t)} */
function tube(g, add, C, pts, o){ const Q = q(), ns = Q ? (o.sq || 5) : (o.sides || 8), nm = Q ? (o.gq || 8) : (o.segs || 16), cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), base = col3(o.hex || C.hair);
  const P = [], Cc = [], I = [], fr = cv.computeFrenetFrames(nm, false), lob = o.lobes || 0;
  for(let i = 0; i <= nm; i++){ const t = i / nm, p = cv.getPointAt(t), N = fr.normals[i], B = fr.binormals[i], r0 = (typeof o.r === 'function' ? o.r(t) : o.r) * (o.bump ? 1 + o.bump * Math.abs(Math.sin(Math.PI * t * (o.beads || 6))) - o.bump * 0.5 : 1);
    for(let j = 0; j < ns; j++){ const a = j / ns * Math.PI * 2, tw = (o.twist || 0) * Math.PI * 2 * t, r = r0 * (lob ? 1 + 0.22 * Math.cos(lob * a + tw) : 1);
      P.push(p.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, p.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, p.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r);
      pushC(Cc, base, (o.shade ? o.shade(t) : 1) * (lob ? 0.88 + 0.12 * Math.cos(lob * a + tw) : 0.94 + 0.06 * Math.cos(a))); } }
  for(let i = 0; i < nm; i++) for(let j = 0; j < ns; j++){ const a = i * ns + j, b = i * ns + (j + 1) % ns; I.push(a, a + ns, b, b, a + ns, b + ns); }
  for(const [end, ring] of [[0, 0], [1, nm]]){ const p = cv.getPointAt(end), tg = cv.getTangentAt(end).multiplyScalar(end ? 1 : -1), c = P.length / 3, rr = typeof o.r === 'function' ? o.r(end) : o.r;
    p.addScaledVector(tg, rr * (end && o.cap !== false ? 0.8 : 0.3)); P.push(p.x, p.y, p.z); pushC(Cc, base, 0.9);
    for(let j = 0; j < ns; j++){ const a = ring * ns + j, b = ring * ns + (j + 1) % ns; if(end) I.push(a, c, b); else I.push(a, b, c); } }
  /* outward winding check (same as the panel) */
  const m = Math.floor(nm / 2) * ns, A0 = V(P[m * 3], P[m * 3 + 1], P[m * 3 + 2]), cen = cv.getPointAt(Math.floor(nm / 2) / nm), A1 = V(P[(m + 1) * 3], P[(m + 1) * 3 + 1], P[(m + 1) * 3 + 2]), A2 = V(P[(m + ns) * 3], P[(m + ns) * 3 + 1], P[(m + ns) * 3 + 2]);
  if(V().crossVectors(A1.sub(A0), A2.sub(A0)).dot(A0.clone().sub(cen)) > 0) for(let k = 0; k < I.length; k += 3){ const x = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = x; }
  return add(g, geoOf(P, Cc, I), o.hex || C.hair, null, null, null, o.kind || 'hair'); }
/* ---------- 🎐 curtain: a hanging lens slab (long hair down the back), built in a strand's own space (top at the origin, hangs down -y) ---------- */
function curtain(g, add, C, o){ const Q = q(), nu = Q ? (o.nuq || 9) : (o.nu || 16), nv = Q ? (o.nvq || 6) : (o.nv || 10), base = col3(C.hair), P = [], Cc = [], I = [], ring = nu * 2;
  for(let i = 0; i <= nv; i++){ const v = i / nv, w = o.w * (1 + (o.flare || 0) * v), dv = (v > 0.85 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.85) / 0.15, 2))) : 1) * (v < 0.1 ? 0.6 + 4 * v : 1);
    const row = []; for(let k = 0; k <= nu; k++){ const u = k / nu, a = (u - 0.5) * o.arc, x = Math.sin(a) * o.R * w / o.w, z = -(Math.cos(a) - 1) * o.R * 0.6 - (o.lean || 0) * v, y = -o.len * v - (o.tips || 0) * (o.locks ? Math.abs(Math.sin(Math.PI * u * o.locks)) : 0) * ss(0.8, 1, v);
      const n = V(Math.sin(a), 0, -Math.cos(a)).normalize(), lt = o.locks ? Math.sin(Math.PI * ((u * o.locks) % 1)) : 1; row.push([V(x, y, z), n, Math.pow(Math.sin(Math.PI * u), 0.4) * o.depth * dv * (1 - 0.35 * (1 - lt)), lt]); }
    for(let k = 0; k <= nu; k++){ const [p, n, d, lt] = row[k], q2 = p.clone().addScaledVector(n, d / 2); P.push(q2.x, q2.y, q2.z); pushC(Cc, base, (0.86 + 0.14 * lt) * (v > 0.12 && v < 0.32 ? 1 + 0.12 * lt : 1)); }
    for(let k = nu - 1; k >= 1; k--){ const [p, n, d] = row[k], q2 = p.clone().addScaledVector(n, -d / 2); P.push(q2.x, q2.y, q2.z); pushC(Cc, base, 0.7); } }
  for(let i = 0; i < nv; i++) for(let k = 0; k < ring; k++){ const a = i * ring + k, b = i * ring + (k + 1) % ring, c = a + ring, d = b + ring; I.push(a, c, b, b, c, d); }
  const m0 = Math.floor(nv / 2) * ring + Math.floor(nu / 2), pa = V(P[m0 * 3], P[m0 * 3 + 1], P[m0 * 3 + 2]), pb = V(P[(m0 + 1) * 3], P[(m0 + 1) * 3 + 1], P[(m0 + 1) * 3 + 2]), pc = V(P[(m0 + ring) * 3], P[(m0 + ring) * 3 + 1], P[(m0 + ring) * 3 + 2]);
  if(V().crossVectors(pb.sub(pa), pc.sub(pa)).z < 0) for(let k = 0; k < I.length; k += 3){ const x = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = x; }   /* outer side faces back (-z) */
  add(g, geoOf(P, Cc, I), C.hair, null, null, null, 'hair'); }
/* ---------- 🫧 curl cells: points on a sphere (golden spiral) · lumpAt(cells, dir) = 1 in a curl's middle → 0 in the groove between two curls (round bumps, never spikes) ---------- */
const GA = Math.PI * (3 - Math.sqrt(5));
const cells = n => { const out = []; for(let i = 0; i < n; i++){ const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * GA * 1.0003 + 0.7; out.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); } return out; };
const lumpAt = (CE, d) => { let m = -2, m2 = -2; for(const c of CE){ const k = c.x * d.x + c.y * d.y + c.z * d.z; if(k > m){ m2 = m; m = k; } else if(k > m2) m2 = k; } return Math.sqrt(cl(0, 1, (m - m2) * CE.length * 0.16)); };
/* ---------- 🧁 cloud: a closed round volume with curl bumps (puffs · afro core) — own lat-long sphere, the seam shares its vertices (no crease line) ----------
   o = {r · w/h chibi · wq/hq Tripo · n curls · a bump depth (× r) · scl [x,y,z]} */
function cloud(g, add, C, pos, o){ const Q = q(), w = Q ? (o.wq || 12) : (o.w || 22), h = Q ? (o.hq || 8) : (o.h || 14), base = col3(C.hair), CE = cells(o.n || 14), P = [], Cc = [], I = [], a = o.a || 0.12, sc = o.scl || [1, 1, 1];
  const put = d => { const b = lumpAt(CE, d), r = o.r * (1 - a + a * b); P.push(d.x * r * sc[0], d.y * r * sc[1], d.z * r * sc[2]); pushC(Cc, base, (0.74 + 0.26 * b) * (0.92 + 0.08 * d.y)); };
  put(V(0, 1, 0)); for(let i = 1; i < h; i++){ const el = i / h * Math.PI; for(let j = 0; j < w; j++) put(sdir(j / w * Math.PI * 2, el)); } put(V(0, -1, 0));
  const last = P.length / 3 - 1, at = (i, j) => 1 + (i - 1) * w + (j % w);
  for(let j = 0; j < w; j++){ I.push(0, at(1, j), at(1, j + 1)); I.push(last, at(h - 1, j + 1), at(h - 1, j)); }
  for(let i = 1; i < h - 1; i++) for(let j = 0; j < w; j++) I.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1));
  return add(g, geoOf(P, Cc, I), C.hair, pos, o.rot || null, null, 'hair'); }
/* ---------- 🍥 coil: a bun = one lock wound into a dome (a cinnamon roll from the outside in), built in its own group: y = away from the head ---------- */
function coil(g, add, C, pos, rot, o){ const b = new T.Group(); b.position.set(...pos); if(o.up) b.quaternion.setFromUnitVectors(V(0, 1, 0), o.up.clone().normalize()); else if(rot) b.rotation.set(...rot); g.add(b); const N = 28, pts = [];
  for(let k = 0; k <= N; k++){ const t = k / N, an = t * (o.turns || 2.2) * Math.PI * 2, rr = o.R * (1 - 0.78 * t); pts.push(V(Math.cos(an) * rr, o.h * Math.sin(Math.PI / 2 * Math.min(1, t * 1.4)), Math.sin(an) * rr)); }
  tube(b, add, C, pts, {r: t => o.r * (1 - 0.35 * t), sides: o.sides || 8, segs: o.segs || 32, sq: o.sq || 6, gq: o.gq || 15, lobes: 0, cap: true, shade: t => 0.88 + 0.12 * t});
  return b; }
/* ---------- ➰ ringlet: a springy spiral curl hanging from a root (curly · rainbow · the curl fringe) ---------- */
function ringlet(g, add, C, p0, o){ const pts = [], N = o.n || 14, down = o.dir || V(0, -1, 0), side = V().crossVectors(down, V(0, 0, 1)); if(side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); const fw = V().crossVectors(side, down).normalize();
  for(let k = 0; k <= N; k++){ const t = k / N, an = (o.ph || 0) + t * o.turns * Math.PI * 2, rr = o.R * (0.4 + 0.6 * ss(0, 0.25, t)) * (1 - 0.3 * t);
    pts.push(p0.clone().addScaledVector(down, o.len * t).addScaledVector(side, Math.cos(an) * rr).addScaledVector(fw, Math.sin(an) * rr * (o.flat || 1))); }
  return tube(g, add, C, pts, {r: t => o.r * (1 - 0.4 * t), sides: o.sides || 6, segs: o.segs || 18, sq: o.sq || 4, gq: o.gq || 10, cap: true, shade: t => 0.9 + 0.1 * Math.sin(Math.PI * t)}); }
const tieRing = (g, add, pos, rot, r) => add(g, new T.TorusGeometry(r, 0.016, q() ? 5 : 8, q() ? 12 : 18), '#FF4D6D', pos, rot || null, null, 'gloss');
const hairline = (front, side, back) => f => front + (side - front) * ss(0.45, 1.35, f) + (back - side) * ss(1.5, 2.7, f);   /* end-line for close-cut shells: forehead · above the ear · nape */

/* ---------- 🎀 fringe types (one row each on the 3d-av4 fringe sheet) ---------- */
const PART = 0.32;   /* the side parting most hairdos share (kid's left) — a fringe sweeps away from it */
const FRINGES = {
  none:    {name: '— No fringe', build(){}},
  side:    {name: '💁 Side sweep', build(g, add, C){ panel(g, add, C, {nu: 18, nv: 9, nuq: 11, nvq: 6, ease: 1.6, offR: 0.03, offT: 0.02, lift: 0.032, depth: 0.03,
    root: u => [PART + 0.05 - u * 0.62, 0.42 + u * 0.12], tip: u => [0.52 - u * 1.54, 1.06 + 0.36 * Math.pow(u, 0.7) - 0.14 * Math.pow(u, 5)], locks: {n: 3, groove: 0.5, point: 0.07}}); }},
  blunt:   {name: '✂️ Straight bangs', build(g, add, C){ panel(g, add, C, {nu: 18, nv: 8, nuq: 12, nvq: 5, ease: 1, offR: 0.03, offT: 0.02, lift: 0.01, depth: 0.028,
    root: u => [0.75 - u * 1.5, 0.5], tip: u => [0.84 - u * 1.68, 1.42 - 0.12 * Math.pow(Math.abs(u - 0.5) * 2, 3)], locks: {n: 5, groove: 0.25, point: 0}}); }},
  curtain: {name: '🪟 Curtain', build(g, add, C){ for(const s of [-1, 1]) panel(g, add, C, {nu: 12, nv: 9, nuq: 7, nvq: 6, ease: 1.5, offR: 0.03, offT: 0.02, lift: 0.03, depth: 0.03,
    root: u => [s * (0.03 + u * 0.55), 0.4 + u * 0.12], tip: u => [s * (0.22 + u * 0.95), 1.2 + u * 0.32], locks: {n: 2, groove: 0.3, point: 0.04}}); }},
  wispy:   {name: '🌾 Wispy', build(g, add, C){ const N = q() ? 5 : 6; for(let i = 0; i < N; i++){ const c = (i - (N - 1) / 2) / ((N - 1) / 2), w = 0.2;
    panel(g, add, C, {nu: 5, nv: 8, nuq: 4, nvq: 5, ease: 1.3, offR: 0.03, offT: 0.02, lift: 0.01, depth: 0.018,
      root: u => [c * 0.6 + (u - 0.5) * w + 0.05, 0.5], tip: u => [c * 0.72 + (u - 0.5) * w * 0.5 - 0.06, 1.36 - 0.05 * Math.abs(c) - 0.05 * (i % 2)], locks: {n: 1, groove: 0, point: 0.05, sharp: true}}); } }},
  baby:    {name: '🍼 Baby bangs', build(g, add, C){ panel(g, add, C, {nu: 16, nv: 6, nuq: 11, nvq: 4, ease: 1, offR: 0.03, offT: 0.022, lift: 0.006, depth: 0.024,
    root: u => [0.7 - u * 1.4, 0.48], tip: u => [0.76 - u * 1.52, 1.06 - 0.04 * Math.pow(Math.abs(u - 0.5) * 2, 2)], locks: {n: 6, groove: 0.3, point: 0.025}}); }},
  swoop:   {name: '🌊 Swoop', build(g, add, C){ panel(g, add, C, {nu: 14, nv: 10, nuq: 9, nvq: 7, ease: 2.4, offR: 0.03, offT: 0.028, lift: 0.06, depth: 0.045,
    root: u => [PART + 0.1 - u * 0.7, 0.36 + u * 0.1], tip: u => [0.1 - u * 1.25, 1.05 + 0.3 * Math.pow(u, 1.3)], locks: {n: 2, groove: 0.25, point: 0.04}}); }},
  spiky:   {name: '⚡ Spiky', build(g, add, C){ panel(g, add, C, {nu: 20, nv: 8, nuq: 12, nvq: 5, ease: 1.2, offR: 0.03, offT: 0.024, lift: 0.012, depth: 0.03,
    root: u => [0.7 - u * 1.4, 0.48], tip: u => [0.8 - u * 1.6, 1.3], locks: {n: 5, groove: 0.5, point: 0.1, sharp: true}}); }},
  /* ➰ curls (3d-av5): a row of springy ringlets along the hairline — the curly + afro default (Model Check mc-6b: smooth panels looked pasted on curls) */
  curl:    {name: '➰ Curls', build(g, add, C){ const N = q() ? 5 : 6;   /* round spiral rosettes (a curl seen end-on), overlapping along the hairline */
    for(let i = 0; i < N; i++){ const c = (i - (N - 1) / 2) / ((N - 1) / 2), d = sdir(c * 0.78, 0.8 + 0.16 * c * c + 0.04 * (i % 2));
      coil(g, add, C, d.clone().multiplyScalar(SK + 0.05).toArray(), null, {up: d, R: 0.044, h: 0.022, r: 0.018, turns: 1.7, sides: 5, segs: 16, sq: 4, gq: 9}); } }}};
const FRINGE_KEYS = Object.keys(FRINGES);

/* ---------- 💇 hairdos (wave A, one very good bob first — the rest follow its tools) ---------- */
const HAIRDOS = {
  bob: {name: '💇 Bob', fringe: 'side', puff: 0.1, build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.42], part: PART, c: 64, r: 20, cq: 34, rq: 13,
    thick: u => 0.028 + 0.03 * ss(0.15, 0.95, u), end: f => mix(0.2 + 0.02 * ss(0, 0.6, f), o.low ? -0.12 : -0.17, ss(0.5, 1.05, f)) + 0.04 * ss(2.2, 3.1, f),
    bulge: 0.04, tuck: 0.09, roll: 0.03, dip: 0.012, locks: {n: 16, nq: 9, a: 0.01, tip: 0.014}, shine: [0.22, 0.42]}); }},
  /* ✂️ buzz / crew cut: a close velvet shell, soft hairline, no fall */
  buzz: {name: '✂️ Buzz', fringe: 'none', build(g, add, C){ shell(g, add, C, {whorl: [Math.PI, 0.5], part: PART, c: 44, r: 12, cq: 26, rq: 8,
    thick: u => (q() ? 0.024 : 0.011) + 0.004 * (1 - u), end: hairline(0.17, 0.03, -0.12), roll: 0.012, dip: 0, locks: {n: 0}, shine: [0.15, 0.3]}); }},
  /* 🥣 bowl cut: a round helmet, straight all round at the brow and over the ears */
  bowl: {name: '🥣 Bowl', fringe: 'none', puff: 0.12, build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.3], part: 0, c: 60, r: 18, cq: 34, rq: 12,
    thick: u => 0.035 + 0.035 * ss(0.1, 0.9, u), end: f => (o.low ? 0.03 : 0.08) - 0.06 * ss(0.5, 1.2, f) - 0.05 * ss(1.6, 2.8, f), bulge: 0.05, tuck: 0.05, roll: 0.035, dip: 0, locks: {n: 22, nq: 13, a: 0.007, tip: 0.008}, shine: [0.2, 0.38]}); }},
  /* 🌾 cornrows: a close shell + raised woven rows from the hairline back to the nape */
  cornrows: {name: '🌾 Cornrows', fringe: 'none', build(g, add, C){ shell(g, add, C, {whorl: [Math.PI, 0.6], part: 0, c: 40, r: 10, cq: 24, rq: 7,
    thick: () => q() ? 0.022 : 0.013, end: hairline(0.165, 0.02, -0.14), roll: 0.008, dip: 0, locks: {n: 0}, shine: [0.2, 0.3]});
    const N = q() ? 6 : 8;
    for(let i = 0; i < N; i++){ const x = (i - (N - 1) / 2) / ((N - 1) / 2) * 0.78, pts = [];
      for(let k = 0; k <= 10; k++){ const a = mix(0.86 + 0.55 * x * x, Math.PI + 0.5 - 0.15 * x * x, k / 10), s2 = Math.sqrt(1 - x * x * 0.85), d = V(x, Math.sin(a) * s2, Math.cos(a) * s2).normalize(); pts.push(d.multiplyScalar(SK + (q() ? 0.03 : 0.025))); }
      tube(g, add, C, pts, {r: t => 0.017 * (0.8 + 0.2 * ss(0, 0.08, t)) * (1 - 0.25 * t), cap: true, sides: 6, segs: 20, sq: 4, gq: 13, bump: 0.22, beads: 9, shade: t => 0.95 + 0.05 * (1 - t)}); } }},   /* 🧐 3d-av5: rows start round + full (a thin start read as spikes at the crown) */
  /* 🌀 locs: a close shell + rope locs that fall to the chin, the front ones swept to the sides (face stays clear) */
  locs: {name: '🌀 Locs', fringe: 'none', build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.45], part: 0, c: 34, r: 9, cq: 22, rq: 7,
    thick: () => q() ? 0.024 : 0.012, end: hairline(0.165, 0.02, -0.12), roll: 0.01, dip: 0, locks: {n: 0}, shine: [0.2, 0.3]});
    const N = q() ? 10 : 13, GA = Math.PI * (3 - Math.sqrt(5)), yEnd = o.low ? -0.15 : -0.24;
    for(let i = 0; i < N; i++){ const az0 = i * GA, a1 = Math.atan2(Math.sin(az0), Math.cos(az0)), az = Math.sign(a1 || 1) * (1.05 + (Math.PI - 1.05) * Math.abs(a1) / Math.PI), front = false, el = 0.3 + 0.95 * Math.sqrt((i + 0.5) / N);   /* roots on the sides + back only: the face stays clear */
      const azF = az, d0 = sdir(az, el), p0 = d0.clone().multiplyScalar(SK + 0.028), p1 = sdir(mix(az, azF, 0.5), Math.max(el, 0.9) + 0.15).multiplyScalar(SK + 0.05);
      const p2 = sdir(azF, 1.55).multiplyScalar(SK + 0.07), p3 = V(p2.x * 1.05, mix(p2.y, yEnd, 0.6), p2.z * 1.05), p4 = V(p2.x, yEnd + 0.03 * (i % 3), p2.z);
      tube(g, add, C, [p0, p1, p2, p3, p4], {r: t => 0.024 * (1 - 0.2 * t), sides: 6, segs: 13, sq: 5, gq: 7, lobes: 0, bump: 0.18, beads: 5}); } }},
  /* 🪢 side braid: hair smoothed back, one plait over the shoulder (3 twisted strands, swings) */
  sidebraid: {name: '🪢 Side braid', fringe: 'side', long: true, build(g, add, C){ shell(g, add, C, {whorl: [Math.PI, 0.35], part: PART, c: 56, r: 16, cq: 30, rq: 10,
    thick: u => 0.025 + 0.015 * ss(0.2, 0.9, u), end: hairline(0.2, -0.02, -0.16), bulge: 0.02, tuck: 0.05, roll: 0.02, dip: 0.01, locks: {n: 14, nq: 8, a: 0.007, tip: 0}, shine: [0.2, 0.4]});
    const b = strand(g, [0.25, -0.05, 0.05], 'braid', null, [-0.42, 0, 0.05]), pts = []; for(let k = 0; k <= 6; k++) pts.push(V(0.008 * Math.sin(k), -0.066 * k, 0));   /* 🧐 mc-7: hangs exactly like the old braids (0 points into the chest at idle) */
    tube(b, add, C, pts, {r: t => 0.055 * (1 - 0.35 * t), sides: 12, segs: 24, sq: 9, gq: 12, lobes: 3, twist: 2.6, cap: false});
    tube(b, add, C, [V(0, -0.395, 0), V(0, -0.415, 0)], {r: 0.032, sides: 10, segs: 2, sq: 7, gq: 2, hex: '#FF4D6D', kind: 'gloss'});   /* the tie */
    tube(b, add, C, [V(0, -0.405, 0), V(0.008, -0.45, 0), V(0, -0.49, 0)], {r: t => 0.035 * (1 - 0.8 * t) + 0.004, sides: 8, segs: 6, sq: 6, gq: 4}); }},   /* the soft tuft */
  /* 👘 hime cut: long straight hair, cheek-length side locks, straight bangs (the back sheet swings) */
  hime: {name: '👘 Hime', fringe: 'blunt', long: true, build(g, add, C){ shell(g, add, C, {whorl: [Math.PI, 0.4], part: 0, c: 54, r: 18, cq: 32, rq: 11,
    thick: u => 0.026 + 0.022 * ss(0.15, 0.95, u), end: f => 0.18 - 0.42 * ss(0.45, 0.75, f) + 0.12 * ss(1.4, 2.0, f), bulge: 0.01, tuck: 0.0, roll: 0.022, dip: 0.006, locks: {n: 18, nq: 10, a: 0.008, tip: 0.006}, shine: [0.2, 0.4]});
    curtain(strand(g, [0, -0.02, -0.2], 'long'), add, C, {w: 0.5, R: 0.32, arc: 2.1, len: 0.48, depth: 0.05, flare: 0.06, lean: 0.14, locks: 7, tips: 0.02, nu: 18, nv: 10, nuq: 10, nvq: 6}); }}};
/* ---------- 🔁 3d-av5: the 13 OLD hairdos rebuilt with the same tools (same keys, same swing strands at the old anchors) ----------
   Held until Aowu says OK: REDO_ON = false → the old look stays live. CHIBI_HAIR_REDO (window) = true|false overrides it on one page (look sheets, games trying it). */
const REDO_ON = false;
const PULL = (front, side, back, o) => Object.assign({part: Math.PI, dip: 0, c: 48, r: 12, cq: 26, rq: 8, thick: u => 0.024 + 0.012 * ss(0.2, 0.9, u), end: hairline(front, side, back), bulge: 0.01, tuck: 0.03, roll: 0.018,
  locks: {n: 16, nq: 9, a: 0.006, tip: 0}, shine: [0.18, 0.36]}, o);   /* a smooth pulled-back shell (puffs · buns · braids · tails) */
const REDO = {
  /* ✂️ short: a soft crop — volume on top, tapered over the ears, neat nape */
  short: {name: '✂️ Short', fringe: 'side', puff: 0.06, build(g, add, C){ shell(g, add, C, {whorl: [Math.PI, 0.45], part: PART, c: 52, r: 14, cq: 28, rq: 9,
    thick: u => 0.034 + 0.022 * (1 - ss(0.4, 1, u)), end: hairline(0.18, 0.0, -0.13), bulge: 0.0, tuck: 0.02, roll: 0.018, dip: 0.01, locks: {n: 18, nq: 10, a: 0.009, tip: 0.012}, shine: [0.2, 0.38]}); }},
  /* 💁 long: a smooth top to the cheeks, a lock framing each cheek + a long sheet down the back (both swing) */
  long: {name: '💁 Long', fringe: 'side', long: true, puff: 0.06, build(g, add, C){ shell(g, add, C, {whorl: [Math.PI, 0.4], part: PART, c: 56, r: 16, cq: 30, rq: 10,
    thick: u => 0.026 + 0.02 * ss(0.15, 0.95, u), end: f => 0.19 - 0.33 * ss(0.4, 0.8, f) + 0.05 * ss(1.3, 2.2, f), bulge: 0.02, tuck: 0.02, roll: 0.02, dip: 0.008, locks: {n: 16, nq: 9, a: 0.008, tip: 0.008}, shine: [0.2, 0.4]});
    curtain(strand(g, [0, 0.02, -0.17], 'long'), add, C, {w: 0.5, R: 0.33, arc: 2.1, len: 0.52, depth: 0.05, flare: 0.06, lean: 0.15, locks: 7, tips: 0.025, nu: 14, nv: 10, nuq: 9, nvq: 6});
    for(const s of [-1, 1]){ const b = strand(g, [s * 0.27, 0.06, 0.05], 'cheek'), pts = []; for(let k = 0; k <= 5; k++) pts.push(V(s * 0.012 * Math.sin(k * 0.6), -0.062 * k, 0.012 * k - 0.002 * k * k));
      tube(b, add, C, pts, {r: t => 0.046 * (1 - 0.55 * t * t), sides: 8, segs: 12, sq: 6, gq: 6, lobes: 2, twist: 0.15, cap: true}); } }},
  /* 🧁 puffs: hair pulled up into two round curl puffs + ties */
  puffs: {name: '🧁 Puffs', fringe: 'baby', build(g, add, C, o){ shell(g, add, C, PULL(0.19, -0.01, -0.14, {whorl: [Math.PI, 0.2], part: 0}));
    for(const s of [-1, 1]){ const y = o.low ? 0.06 : 0.17; cloud(g, add, C, [s * 0.32, y, -0.06], {r: o.low ? 0.14 : 0.165, n: 16, a: 0.16, w: 20, h: 13, wq: 11, hq: 8});
      tieRing(g, add, [s * 0.215, y - 0.01, -0.05], [0, s * Math.PI / 2, 0], 0.06); } }},
  /* ⚡ spiky: short sides + tapered spikes fanning up and back from the crown (folded back under a brim) */
  spiky: {name: '⚡ Spiky', fringe: 'spiky', build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.5], part: PART, c: 44, r: 11, cq: 24, rq: 7,
    thick: u => 0.03 + 0.012 * (1 - u), end: hairline(0.19, 0.03, -0.12), roll: 0.014, dip: 0, locks: {n: 14, nq: 8, a: 0.008, tip: 0.01}, shine: [0.18, 0.34]});
    const N = q() ? 7 : 9, k = o.low ? 0.4 : 1;
    for(let i = 0; i < N; i++){ const c = (i - (N - 1) / 2) / ((N - 1) / 2), az = Math.PI + c * 1.1, el = 0.35 + 0.55 * Math.abs(c) + (i % 2) * 0.12;
      const p0 = sdir(az, el).multiplyScalar(SK + 0.028), out = sdir(az, el - 0.55 * k).multiplyScalar(SK + 0.03 + 0.15 * k), tip = sdir(az, el + 0.25 - 0.5 * k).multiplyScalar(SK + 0.04 + (0.2 - 0.03 * Math.abs(c)) * k);
      tube(g, add, C, [p0, p0.clone().lerp(out, 0.5).multiplyScalar(1.02), tip], {r: t => 0.055 * Math.pow(1 - t, 0.9) + 0.004, sides: 6, segs: 7, sq: 4, gq: 4, cap: true}); } }},
  /* 🍩 bun: hair swept up to the crown + one wound bun + a tie (at the back under a brim) */
  bun: {name: '🍩 Bun', fringe: 'side', build(g, add, C, o){ shell(g, add, C, PULL(0.19, -0.02, -0.15, {whorl: [Math.PI, 0.25], part: PART}));
    const p = o.low ? [0, 0.07, -0.29] : [0, 0.285, -0.08], r = o.low ? [-Math.PI / 2, 0, 0] : [-0.25, 0, 0];
    coil(g, add, C, p, r, {R: 0.115, h: 0.1, r: 0.05, turns: 2.1}); tieRing(g, add, p, o.low ? [0, 0, 0] : [Math.PI / 2 - 0.25, 0, 0], 0.075); }},
  /* ➰ curly: a bumpy curl cap + springy ringlets round the sides and back (+ the curl fringe) */
  curly: {name: '➰ Curly', fringe: 'curl', puff: 0.1, build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.45], part: 0, c: 40, r: 12, cq: 22, rq: 7,
    thick: u => 0.04 + 0.02 * ss(0.1, 0.8, u), lump: 0.07, ncell: 18, rollIn: true, end: hairline(0.2, 0.02, -0.08), roll: 0.03, dip: 0, locks: {n: 0}, shine: [0.15, 0.3]});
    cloud(g, add, C, [0, o.low ? 0.1 : 0.13, -0.06], {r: 0.3, scl: o.low ? [1.12, 0.6, 1.08] : [1.12, 0.82, 1.08], n: 14, a: 0.22, w: 18, h: 12, wq: 12, hq: 8});   /* 🧐 mc-9: the crown puff = curly's own volume back */
    const N = q() ? 5 : 7;
    for(let i = 0; i < N; i++){ const c = (i + 0.5) / N, az = Math.PI * (0.42 + 1.16 * c), el = 1.38 + 0.1 * (i % 2);
      ringlet(g, add, C, sdir(az, el).multiplyScalar(SK + 0.05), {dir: V(0, -1, 0).addScaledVector(sdir(az, Math.PI / 2), 0.25).normalize(), len: (o.low ? 0.16 : 0.2) + 0.04 * (i % 3) / 2, R: 0.03, r: 0.026, turns: 2, ph: i * 2.1, n: 16, segs: 16, gq: 11, sides: 6, sq: 4}); } }},
  /* 🦔 mohawk: buzzed sides + a tall crest of flat tapered spikes front to back (flat under a brim) */
  mohawk: {name: '🦔 Mohawk', fringe: 'none', build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.5], part: 0, c: 40, r: 10, cq: 24, rq: 7,
    thick: u => (q() ? 0.024 : 0.011) + 0.003 * (1 - u), end: hairline(0.17, 0.02, -0.12), roll: 0.012, dip: 0, locks: {n: 0}, shine: [0.15, 0.3]});
    const cr = new T.Group(); cr.scale.set(0.42, 1, 1); g.add(cr); const N = q() ? 6 : 7, h0 = o.low ? 0.06 : 0.22;
    for(let i = 0; i < N; i++){ const a = 0.6 - i / (N - 1) * 2.2, h = h0 * (1 - 0.35 * Math.abs(i - 2) / N), p0 = V(0, Math.cos(a), Math.sin(a)).multiplyScalar(SK - 0.01), dir = V(0, Math.cos(a - 0.35), Math.sin(a - 0.35));
      tube(cr, add, C, [p0, p0.clone().addScaledVector(dir, h * 0.55 + 0.04), p0.clone().addScaledVector(dir, h + 0.05).add(V(0, 0, -0.04))], {r: t => 0.085 * Math.pow(1 - t, 0.8) + 0.005, sides: 7, segs: 8, sq: 5, gq: 5, cap: true}); } }},
  /* 🪢 braids: middle part, smoothed back, a plait from behind each ear over the shoulders (old braid anchors → they swing the same) */
  braids: {name: '🪢 Braids', fringe: 'curtain', long: true, build(g, add, C){ shell(g, add, C, PULL(0.2, -0.03, -0.16, {whorl: [Math.PI, 0.35], part: 0, c: 44, r: 14, cq: 26, rq: 9}));
    for(const s of [-1, 1]){ const b = strand(g, [s * 0.25, -0.05, 0.05], 'braid', null, [-0.42, 0, s * 0.05]), pts = []; for(let k = 0; k <= 6; k++) pts.push(V(s * 0.008 * Math.sin(k), -0.066 * k, 0));
      tube(b, add, C, pts, {r: t => 0.05 * (1 - 0.35 * t), sides: 12, segs: 24, sq: 7, gq: 10, lobes: 3, twist: 2.6, cap: false});
      tube(b, add, C, [V(0, -0.395, 0), V(0, -0.415, 0)], {r: 0.03, sides: 10, segs: 2, sq: 6, gq: 2, hex: '#FF4D6D', kind: 'gloss'});
      tube(b, add, C, [V(0, -0.405, 0), V(s * 0.008, -0.45, 0), V(0, -0.49, 0)], {r: t => 0.033 * (1 - 0.8 * t) + 0.004, sides: 8, segs: 6, sq: 5, gq: 3}); } }},
  /* 🎀 ponytail: everything pulled back to a scrunchie + a thick tail with lock ridges (swings from the tie) */
  ponytail: {name: '🎀 Ponytail', fringe: 'side', long: true, build(g, add, C, o){ const y = o.low ? 0.02 : 0.18;
    shell(g, add, C, PULL(0.2, -0.02, -0.15, {whorl: [Math.PI, 0.3], part: 0, c: 50, r: 13, cq: 26, rq: 9}));
    tieRing(g, add, [0, y, -0.315], [0.5, 0, 0], 0.05);
    tube(strand(g, [0, y - 0.04, -0.37], 'pony', [0, -0.92, -0.3]), add, C, [V(0, 0.02, 0.01), V(0, -0.1, -0.02), V(0, -0.25, -0.01), V(0, -0.38, 0.02), V(0, -0.47, 0.03)],
      {r: t => 0.06 * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.3 + 0.1))) * (1 - 0.6 * ss(0.6, 1, t)) + 0.006, sides: 12, segs: 18, sq: 8, gq: 9, lobes: 5, twist: 0.35, cap: true}); }},
  /* 🎀 pigtails: middle part, a tie by each ear + a tail on each side (swing) */
  pigtails: {name: '🎀 Pigtails', fringe: 'blunt', long: true, build(g, add, C){ shell(g, add, C, PULL(0.2, -0.02, -0.15, {whorl: [Math.PI, 0.3], part: 0, c: 50, r: 13, cq: 26, rq: 9}));
    for(const s of [-1, 1]){ tieRing(g, add, [s * 0.305, 0.06, -0.06], [0, s * Math.PI / 2, 0], 0.045);
      tube(strand(g, [s * 0.36, 0.0, -0.06], 'pig', [s * 0.35, -0.94, 0]), add, C, [V(0, 0.03, 0), V(0, -0.08, 0), V(s * 0.01, -0.2, 0.01), V(0, -0.33, 0.02), V(0, -0.38, 0.02)],
        {r: t => 0.052 * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.3 + 0.1))) * (1 - 0.6 * ss(0.6, 1, t)) + 0.005, sides: 10, segs: 14, sq: 7, gq: 7, lobes: 4, twist: 0.3, cap: true}); } }},
  /* 🐼 space buns: middle part + two wound buns on top (sideways under a brim) */
  spacebuns: {name: '🐼 Space buns', fringe: 'wispy', build(g, add, C, o){ shell(g, add, C, PULL(0.2, -0.02, -0.15, {whorl: [Math.PI, 0.3], part: 0}));
    for(const s of [-1, 1]){ const p = o.low ? [s * 0.3, 0.1, -0.1] : [s * 0.18, 0.29, -0.04], r = o.low ? [0, 0, -s * Math.PI / 2] : [0, 0, -s * 0.55];
      coil(g, add, C, p, r, {R: 0.095, h: 0.085, r: 0.042, turns: 2}); tieRing(g, add, p, o.low ? [0, s * Math.PI / 2, 0] : [Math.PI / 2, -s * 0.55, 0], 0.062); } }},
  /* 🌀 afro: one big round curl cloud behind + above the face (bumpy curl surface) + a curl-bumped hairline shell (squashes under a brim) + the curl fringe */
  afro: {name: '🌀 Afro', fringe: 'curl', puff: 0.2, hatUp: {crown: 0.14, ngob: 0.1}, build(g, add, C, o){ shell(g, add, C, {whorl: [Math.PI, 0.45], part: 0, c: 40, r: 10, cq: 22, rq: 7,
    thick: u => 0.05, lump: 0.05, ncell: 20, rollIn: true, end: hairline(0.21, 0.08, -0.1), roll: 0.03, dip: 0, locks: {n: 0}, shine: [0.12, 0.3]});
    cloud(g, add, C, [0, o.low ? 0.01 : 0.1, -0.17], {r: 0.42, scl: o.low ? [1.08, 0.74, 1.02] : [1.06, 0.95, 1.02], n: 26, a: 0.15, w: 30, h: 20, wq: 18, hq: 12}); }},
  /* 🌈 rainbow: the curly build painted in rainbow stripes (paintHair, key 'rainbow') */
  rainbow: {name: '🌈 Rainbow', fringe: 'curl', puff: 0.1, build(g, add, C, o){ REDO.curly.build(g, add, C, o); }}};
return {HAIRDOS, FRINGES, FRINGE_KEYS, KEYS: Object.keys(HAIRDOS), REDO, REDO_ON, shell, panel, PART}; };
