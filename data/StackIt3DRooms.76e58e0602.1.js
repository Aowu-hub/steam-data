
(function(){
'use strict';
function make(K){
  const {T, scene, Bld, G, M} = K, E = window.StackIt3DEngine;
  const COL = (a, b, k) => new T.Color(a).lerp(new T.Color(b), Math.max(0, Math.min(1, k)));
  const hash = (x, z) => { const s = Math.sin(x * 12.99 + z * 78.23) * 43758.5; return s - Math.floor(s); };
  const md = (v, m) => ((v % m) + m) % m;
  /* 🪵 c3-st7b (3DKit 3d-tex1): true when this device shows the kit's surface pictures → the painted brick joints step back (the brick picture has its own) */
  const TEX = () => !!(K.SURF && K.SURF.on && K.LOOK.preset !== 'low');
  let RM = null;
  /* 💡 c3-st9: a lamp's warm pool painted into walls + floor (free on every phone) + ONE real lamp light on the blocks */
  const glowPaint = (at, reach, lo, up, warm, k0) => (c, x, y, z) => { const k = Math.max(0, 1 - Math.hypot(x - at[0], (y - at[1]) * 0.8, z - at[2]) / reach); return c.multiplyScalar(lo + up * k).lerp(new T.Color(warm), k0 * k); };
  function lampAt(grp, at, col, I){ const l = new T.PointLight(col, I, 7, 1.5); l.position.set(...at); grp.add(l); return l; }
  function dayMesh(day, grp){ const m = day.mesh(new T.MeshBasicMaterial({vertexColors: true, toneMapped: false}), false); K.shadeCast(m, false); K.ink(m, false); grp.add(m); return m; }   /* ☀️ the daylight in the picked way out (drawn bright, no shading) */
  /* 🌊 the foam line where the water (or the hot rim where the lava) meets the walls: one soft wavy strip all round */
  function shore(grp, RW, RD, col, op){ const N = 48, pos = [], out = [], ix = [], C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for(let e = 0; e < 4; e++) for(let i = 0; i < N; i++){ const a = C4[e], b = C4[(e + 1) % 4], t = i / N, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; out.push([x, z]); }
    out.forEach(([x, z]) => pos.push(x * RW / 2, 0, z * RD / 2, x * RW / 2, 0, z * RD / 2)); const n = out.length; for(let i = 0; i < n; i++){ const a = i * 2, b = ((i + 1) % n) * 2; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({color: col, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, toneMapped: false})); m.renderOrder = 5; m.frustumCulled = false; m.raycast = () => {}; K.ink(m, false); K.shadeCast(m, false); grp.add(m);
    return (t, y, on) => { m.visible = on; if(!on) return; m.position.y = y; const P = g.attributes.position; for(let i = 0; i < n; i++){ const [x, z] = out[i], w = 0.055 + 0.03 * Math.sin(i * 0.9 + t * 1.3) + 0.022 * Math.sin(i * 2.3 - t * 1.9); P.setXYZ(i * 2 + 1, x * (RW / 2 - w), 0, z * (RD / 2 - w)); } P.needsUpdate = true; }; }
  function build(p){ if(RM){ scene.remove(RM.grp); RM.grp.traverse(x => { if(x.geometry && !x.geometry.userData.keep) x.geometry.dispose(); }); }
    const G0 = new T.Group(); scene.add(G0); const r = (p.roomId === 'cave' ? cave : p.roomId === 'pyramid' ? pyramid : workshop)(p, G0);
    const ex = p.exit, way = wayOut(ex, r, p, G0), sign = way.arrow;
    const J = jobs(p, G0); K.shade(); RM = Object.assign({grp: G0, sign, job: J.set, jobs: J.list}, r); const tk = r.tick; RM.tick = (t, lvl, calm, won, at) => { way.tick(t, won); tk(t, lvl, calm, won, at); J.tick(t); }; return RM; }

  /* 🌟 c3-st9 the picked way out: daylight pouring in over its sill (halo on the wall + a beam down to the floor) and a fat gold arrow that bounces over it */
  function glowMesh(geo, op){ const m = new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, side: T.DoubleSide, toneMapped: false}));   /* adds light only, never touches the see-through canvas behind the walls (plain Additive drew a dark square there) */ m.raycast = () => {}; K.ink(m, false); K.shadeCast(m, false); m.renderOrder = 2; return m; }
  function fade(geo, fn){ const P = geo.attributes.position, c = new Float32Array(P.count * 3), W = new T.Color('#FFD890'); for(let i = 0; i < P.count; i++){ const k = Math.max(0, fn(P.getX(i), P.getY(i), i)); c[i * 3] = W.r * k; c[i * 3 + 1] = W.g * k; c[i * 3 + 2] = W.b * k; } geo.setAttribute('color', new T.BufferAttribute(c, 3)); return geo; }
  function wayOut(ex, r, p, G0){ const g = new T.Group(), side = ex.ox ? Math.sign(ex.ox) : 0, S = Math.sin; g.position.set(side ? side * p.room.w / 2 : ex.x, ex.y, side ? ex.z : -p.room.d / 2); g.rotation.y = side ? -side * Math.PI / 2 : 0; G0.add(g);
    const halo = glowMesh(fade(new T.PlaneGeometry(3, 2.8, 16, 16), (x, y) => { const q = Math.max(0, 1 - Math.hypot(x / 1.5, y / 1.4)); const d = Math.max(Math.abs(x) - 0.55, Math.abs(y + 0.0) - 0.6); return d < -0.06 ? 0.12 : q * q * 1.1; }), 0.6); halo.position.set(0, 0.5, 0.09); g.add(halo);
    /* the beam: a soft sheet of light from the opening down into the room */
    const bg = new T.PlaneGeometry(1, 1, 12, 12), P = bg.attributes.position, UV = []; for(let i = 0; i < P.count; i++){ const u = P.getX(i) * 2, t = 0.5 - P.getY(i); UV.push([u, t]); P.setXYZ(i, u * (0.5 + t * 0.55), 0.95 - t * (ex.y + 0.9), 0.12 + t * 1.9); }
    const beam = glowMesh(fade(bg, (x, y, i) => { const [u, t] = UV[i]; return (1 - u * u) * (1 - u * u) * Math.min(1, t * 4) * (1 - t); }), 0.5); g.add(beam);
    /* the arrow: fat and rounded, with a dark edge so it reads on every wall */
    const ag = (d, b) => { const s = new T.Shape(); [[-0.095, 0.32], [0.095, 0.32], [0.095, 0.02], [0.23, 0.02], [0, -0.25], [-0.23, 0.02], [-0.095, 0.02]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const e = new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: Math.min(b, 0.04), bevelSegments: 3}); e.translate(0, 0, -d / 2); return e; };
    const arrow = new T.Group(); [['#FFD23F', 0.08, 0.03, 0.05], ['#6E3A12', 0.02, 0.07, 0.035]].forEach(([c, d, b, z]) => { const m = new T.Mesh(ag(d, b), new T.MeshBasicMaterial({color: c, toneMapped: false})); m.position.z = z; m.raycast = () => {}; K.ink(m, false); K.shadeCast(m, false); arrow.add(m); });
    const y0 = (r.signY || 1.3) + 0.12; arrow.position.set(0, y0, 0.45); g.add(arrow);
    return {arrow, tick(t, won){ arrow.visible = !won; arrow.position.y = y0 + Math.abs(S(t * 2.6)) * 0.14; arrow.rotation.y = 0.16 - g.rotation.y + S(t * 1.3) * 0.35; halo.material.opacity = 0.52 + 0.14 * S(t * 2.1); beam.material.opacity = 0.62 + 0.1 * S(t * 1.4 + 1); }}; }

  /* ---------- 🛁 the Flooded Workshop (c3-st1, moved here unchanged) ---------- */
  function workshop(p, G0){
    const room = p.room, RW = room.w, RD = room.d, RH = room.h, ex = p.exit, grp = G0;
    const floor = new Bld().surf('stone'), walls = new Bld(), props = new Bld();
    const LAMP = [-0.3, 3.0, 0.1], lit = glowPaint(LAMP, 4.6, 0.82, 0.3, '#FFD6A4', 0.1);
    floor.paintV(new T.BoxGeometry(1, 1, 1, 24, 1, 24), (x, y, z) => { const pz = Math.floor((x + 9) / 0.42); return lit(COL('#8E8A86', '#A19B94', hash(pz, Math.floor(z * 1.1 + pz * 3.1))).offsetHSL(0, 0, ((x + 9) % 0.42) < 0.02 ? -0.12 : 0), x, y, z); }, M(0, -0.1, 0, 0, 0, 0, RW + 0.4, 0.2, RD + 0.4));
    const md = (v, m) => ((v % m) + m) % m, tex = TEX(), brick = (x, y, z) => { const r = Math.floor(y / 0.22), u = x + z + 9 + (r % 2) * 0.2; if(tex) return COL('#A8968C', '#BCAA9E', 0.5 + 0.3 * Math.sin(x * 1.3 + z * 1.1 + y * 0.9)); return (md(y, 0.22) < 0.03 || md(u, 0.4) < 0.03) ? new T.Color('#DCCFBE') : COL('#B08E7C', '#C4A490', hash(r, Math.floor(u / 0.4))); };
    walls.surf('brick'); walls.paintV(new T.BoxGeometry(1, 1, 1, 60, 40, 1), (x, y, z) => lit(brick(x, y, z), x, y, z), M(0, RH / 2, -RD / 2 - 0.1, 0, 0, 0, RW + 0.4, RH, 0.2));
    walls.paintV(new T.BoxGeometry(1, 1, 1, 1, 40, 60), (x, y, z) => lit(brick(z, y, x), x, y, z), M(-RW / 2 - 0.1, RH / 2, 0, 0, 0, 0, 0.2, RH, RD + 0.4));
    walls.paintV(new T.BoxGeometry(1, 1, 1, 1, 3, 60), (x, y, z) => brick(z, y, x), M(RW / 2 + 0.1, 0.3, 0, 0, 0, 0, 0.2, 0.6, RD + 0.4));
    const wood = (x, y, z) => COL('#7A5232', '#93663F', 0.5 + 0.5 * Math.sin(x * 9 + y * 2));
    /* 🪚 workbench + 🧺 blue cupboard + 🫙 jar shelf + the burst 🔧 pipe + the bulb */
    const bf = room.fixed[0], cf = room.fixed[1];
    props.paintV(G.box, wood, M(bf.x, bf.y - 0.04, bf.z, 0, 0, 0, bf.hx * 2, 0.08, bf.hz * 2)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => props.add(G.box, '#5E3E26', M(bf.x + a * (bf.hx - 0.1), (bf.y - 0.08) / 2, bf.z + c * (bf.hz - 0.08), 0, 0, 0, 0.08, bf.y - 0.08, 0.08)));
    props.add(G.box, '#5E3E26', M(bf.x, 0.25, bf.z, 0, 0, 0, bf.hx * 2 - 0.1, 0.05, bf.hz * 2 - 0.1)); props.add(G.box, '#9AA3AD', M(bf.x + 0.8, bf.y + 0.06, bf.z - 0.1, 0, 0.3, 0, 0.3, 0.12, 0.12));
    props.paintV(G.box, (x, y) => COL('#5C7FA0', '#6E93B4', 0.5 + 0.3 * Math.sin(y * 14)), M(cf.x, cf.y / 2, cf.z, 0, 0, 0, cf.hx * 2, cf.y, cf.hz * 2));   /* 🧺 Grandma's old blue cupboard: 2 doors, knobs, a wood top, a dark plinth */
    const fx = cf.x - cf.hx - 0.012; [-1, 1].forEach(sd => { props.add(G.box, '#7FA3C4', M(fx, cf.y * 0.52, cf.z + sd * cf.hz * 0.48, 0, 0, 0, 0.02, cf.y * 0.74, cf.hz * 0.84)); props.add(G.cyl8, '#E8D9B8', M(fx - 0.03, cf.y * 0.55, cf.z + sd * 0.07, 0, 0, Math.PI / 2, 0.06, 0.04, 0.06)); });
    props.add(G.box, '#3E4E60', M(cf.x, 0.06, cf.z, 0, 0, 0, cf.hx * 2 + 0.02, 0.12, cf.hz * 2 + 0.02)); props.paintV(G.box, wood, M(cf.x, cf.y + 0.03, cf.z, 0, 0, 0, cf.hx * 2 + 0.08, 0.06, cf.hz * 2 + 0.08));
    props.add(G.box, '#6E4A2E', M(-RW / 2 + 0.2, 2.9, 0.4, 0, 0, 0, 0.4, 0.06, 1.6)); [['#D8574A', 0], ['#4F8FD8', 0.35], ['#F2C94C', 0.7]].forEach(([c, z]) => props.add(G.cyl8, c, M(-RW / 2 + 0.2, 3.05, z, 0, 0, 0, 0.2, 0.24, 0.2)));
    const PIPE = '#9AA3AD', px = -RW / 2 + 0.08; props.add(G.cyl8, PIPE, M(px, 3.1, -1.2, 0, 0, 0, 0.12, 2.0, 0.12)); props.add(G.cyl8, PIPE, M(px, 1.05, -1.2, 0, 0, 0, 0.12, 1.4, 0.12)); props.add(G.cyl8, '#B5552E', M(px, 1.9, -1.2, 0, 0, 0, 0.18, 0.12, 0.18));
    /* 💡 the lamp: enamel shade, warm bulb, real light on the blocks */
    props.add(G.cyl8, '#3A3A40', M(LAMP[0], RH - 0.3, LAMP[2] - 1.2, 0, 0, 0, 0.02, 0.6, 0.02)); props.surf('enamel').add(new T.CylinderGeometry(0.07, 0.3, 0.2, 18, 1), '#2F7F6E', M(LAMP[0], RH - 0.62, LAMP[2] - 1.2)); props.surf('auto');
    const bulb = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), new T.MeshBasicMaterial({color: '#FFF0BE', toneMapped: false})); bulb.position.set(LAMP[0], RH - 0.74, LAMP[2] - 1.2); K.ink(bulb, false); K.shadeCast(bulb, false); grp.add(bulb);
    lampAt(grp, LAMP, '#FFD09A', 6);
    /* 🚪 the two ways out: the high window + the stair-door ledge (the picked one glows) */
    const day = new Bld();
    room.exits.forEach(x0 => { const on = x0.id === ex.id, y = on ? ex.y : x0.y;
      props.add(G.box, '#6E4A2E', M(x0.x, y - 0.05, x0.z, 0, 0, 0, x0.hx * 2 + 0.1, 0.1, x0.hz * 2 + 0.1));
      if(x0.id === 'window'){ if(on) day.paintV(new T.PlaneGeometry(1, 1, 1, 8), (x, yy) => COL('#FFDf9A', '#7CC4EE', (yy - y - 0.15) / 0.8), M(x0.x, y + 0.5, -RD / 2 + 0.035, 0, 0, 0, 1.1, 0.9, 1)); else props.add(G.box, '#3B5B7A', M(x0.x, y + 0.5, -RD / 2 + 0.01, 0, 0, 0, 1.1, 0.9, 0.04));
        [[-0.58, 0.5, 0.08, 1.0], [0.58, 0.5, 0.08, 1.0], [0, 0.98, 1.24, 0.08], [0, 0.5, 0.05, 0.9]].forEach(([x, yy, w, h]) => props.add(G.box, '#F2EAD8', M(x0.x + x, y + yy, -RD / 2 + 0.05, 0, 0, 0, w, h, 0.08))); }
      else { if(on){ /* the door stands open, daylight behind it */ day.paintV(new T.PlaneGeometry(1, 1, 1, 8), (x, yy) => COL('#F7C766', '#FFE9B4', (yy - y) / 1.1), M(x0.x, y + 0.58, -RD / 2 + 0.02, 0, 0, 0, 0.76, 1.16, 1)); [[-0.42, 0.6, 0.08, 1.28], [0.42, 0.6, 0.08, 1.28], [0, 1.22, 0.92, 0.08]].forEach(([x, yy, w, h]) => props.add(G.box, '#F2EAD8', M(x0.x + x, y + yy, -RD / 2 + 0.05, 0, 0, 0, w, h, 0.1)));
          props.add(G.box, '#8A5E3A', M(x0.x - 0.42 + 0.1, y + 0.58, -RD / 2 + 0.4, 0, -1.3, 0, 0.72, 1.14, 0.05)); props.add(new T.SphereGeometry(0.04, 8, 6), '#E9C36A', M(x0.x - 0.2, y + 0.55, -RD / 2 + 0.66)); }
        else { props.add(G.box, '#6E4A2E', M(x0.x, y + 0.6, -RD / 2 + 0.03, 0, 0, 0, 0.8, 1.2, 0.05)); props.add(new T.SphereGeometry(0.04, 8, 6), '#E9C36A', M(x0.x + 0.28, y + 0.55, -RD / 2 + 0.07)); }
        for(let i = 0; i < 3; i++) props.add(G.box, '#6E4A2E', M(x0.x + 0.2 - i * 0.25, y - 0.32 - i * 0.02, x0.z + 0.05, 0, 0, 0, 0.06, 0.5, 0.06)); } });
    const fm = floor.mesh(), wm = walls.mesh(), pm = props.mesh(); dayMesh(day, grp); grp.add(fm, wm, pm); K.shadeCast(wm, false);
    /* 💧 the spray from the burst joint */
    const SP = new Bld(); for(let i = 0; i < 9; i++){ const t = i / 8; SP.add(new T.SphereGeometry(0.05 + t * 0.03, 6, 4), '#BFE6F5', M(px + 0.12 + t * 0.9, 1.9 - t * t * 1.6, -1.2 + (i % 3 - 1) * 0.08, 0, 0, 0, 1, 1.6, 1)); }
    const spray = SP.mesh(new T.MeshBasicMaterial({vertexColors: true}), false); grp.add(spray);
    const drip = new T.Mesh(new T.SphereGeometry(0.045, 6, 4), new T.MeshBasicMaterial({color: '#BFE6F5'})); drip.scale.y = 1.5; drip.position.set(px + 0.1, 1.85, -1.2); K.ink(drip, false); grp.add(drip);   /* 💧 c3-st1b: before the burst the old joint only drips */
    /* 🌊 the water (a see-through block that rises + a rippled top) */
    const wat = new T.Mesh(new T.BoxGeometry(RW, 1, RD), new T.MeshBasicMaterial({color: '#4FA3C7', transparent: true, opacity: 0.5, depthWrite: false})); wat.renderOrder = 3; K.ink(wat, false); grp.add(wat);
    const sb = new Bld(); sb.paintV(new T.PlaneGeometry(RW, RD, 20, 20), (x, y, z) => COL('#9FD7EA', '#D6F0F7', 0.5 + 0.5 * Math.sin(x * 5 + Math.sin(z * 3) * 2)), M(0, 0, 0, -Math.PI / 2, 0, 0));
    const surf = sb.mesh(new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false}), false); surf.renderOrder = 4; grp.add(surf); const foam = shore(grp, RW, RD, '#FFFFFF', 0.8);

    return {signY: p.exit.id === 'window' ? 1.25 : 1.45, burst: [px + 0.15, 1.9, -1.2], old: [spray], tick(t, wl, calm, won){ foam(t, wl + 0.012 + Math.sin(t * 1.3) * 0.006, wl > 0.01); wat.visible = surf.visible = wl > 0.01; wat.scale.y = Math.max(0.001, wl); wat.position.y = wl / 2; surf.position.y = wl + 0.004 + Math.sin(t * 1.3) * 0.006;
      spray.visible = !won && calm <= 0; drip.visible = calm > 0; if(calm > 0){ const f = (t * 1.3) % 1; drip.position.y = 1.85 - f * f * 1.8; } }}; }

  /* shared bits for the two tales: a rough rock / sandstone wall pen, the high exit sills */
  function shell(p, floorPaint, wallPaint, o){ o = o || {}; const room = p.room, RW = room.w, RD = room.d, RH = room.h, floor = new Bld().surf('stone'), walls = new Bld().surf('stone');   /* 🪵 basalt + sandstone: the auto pick read sand colour as planks */
    const L = o.lit || (c => c), F0 = floorPaint, W0 = wallPaint; floorPaint = (x, y, z, nx, ny) => L(F0(x, y, z, nx, ny), x, y, z); wallPaint = (x, y, z, nx, ny) => L(W0(x, y, z, nx, ny), x, y, z);
    floor.paintV(new T.BoxGeometry(1, 1, 1, 24, 1, 24), floorPaint, M(0, -0.1, 0, 0, 0, 0, RW + 0.4, 0.2, RD + 0.4));
    walls.paintV(new T.BoxGeometry(1, 1, 1, 60, 40, 1), wallPaint, M(0, RH / 2, -RD / 2 - 0.1, 0, 0, 0, RW + 0.4, RH, 0.2));
    walls.paintV(new T.BoxGeometry(1, 1, 1, 1, 40, 60), (x, y, z, nx, ny) => L(W0(z, y, x, nx, ny), x, y, z), M(-RW / 2 - 0.1, RH / 2, 0, 0, 0, 0, 0.2, RH, RD + 0.4));
    walls.paintV(new T.BoxGeometry(1, 1, 1, 1, 3, 60), (x, y, z, nx, ny) => L(W0(z, y, x, nx, ny), x, y, z), M(RW / 2 + 0.1, 0.3, 0, 0, 0, 0, 0.2, 0.6, RD + 0.4));
    return {floor, walls, RW, RD, RH}; }
  /* a sill for every way out (the picked one is a little lighter) */
  function sills(p, props, col, colOn){ props.surf('stone'); p.room.exits.forEach(x0 => { const on = x0.id === p.exit.id, y = on ? p.exit.y : x0.y; props.add(G.box, on ? colOn : col, M(x0.x, y - 0.06, x0.z, 0, 0, 0, x0.hx * 2 + 0.12, 0.12, x0.hz * 2 + 0.12)); }); props.surf('auto'); }
  function fixedBlocks(p, props, paint){ props.surf('stone'); p.room.fixed.forEach(f => props.paintV(new T.BoxGeometry(1, 1, 1, 4, 3, 2), paint, M(f.x, f.y / 2, f.z, 0, 0, 0, f.hx * 2, f.y, f.hz * 2))); props.surf('auto'); }
  /* a flat danger surface (lava / water) as a painted plane + a body under it */
  function surfaceOf(RW, RD, paint, op){ const sb = new Bld(); sb.paintV(new T.PlaneGeometry(RW, RD, 20, 20), paint, M(0, 0, 0, -Math.PI / 2, 0, 0));
    const m = sb.mesh(new T.MeshBasicMaterial(Object.assign({vertexColors: true}, op || {})), false); return m; }

  /* ---------- 🌋 the Lava Cave (Grandpa Bo's first tale): basalt walls, crystal glow, a glowing crack that breaks open, lava that cools blocks into stone ---------- */
  function cave(p, G0){ const grp = G0, room = p.room, ex = p.exit;
    const rockP = (a, b) => (x, y, z, nx, ny) => { const n = hash(Math.floor(x * 3 + y * 1.3), Math.floor(z * 3 - y * 2)), c = COL(a, b, n * 0.7 + 0.3 * hash(Math.floor(x * 11), Math.floor(y * 11 + z * 11)));
      if(hash(Math.floor(x * 7 + 1), Math.floor(y * 9 + z * 7)) > 0.93) c.offsetHSL(0, 0, -0.1); return c; };
    const crackOn = (x, z) => { const v = Math.sin(x * 2.1 + Math.sin(z * 1.7) * 1.8) * Math.cos(z * 1.3 - x * 0.4); return Math.abs(v) < 0.05; };
    /* 🌋 c3-st9: dusky violet rock (the dark basalt blocks stand out on it), lantern light from above, lava glow from the crack below */
    const LAMP = [0.1, 2.6, 0.4], lamp0 = glowPaint(LAMP, 4.4, 0.8, 0.34, '#FFC890', 0.14), lava = glowPaint([0.4, 0, 1.1], 2.2, 1, 0.12, '#FF8A4A', 0.42); lampAt(grp, LAMP, '#FFBE84', 7);
    const S = shell(p, (x, y, z) => crackOn(x, z) ? new T.Color('#FF7A3A') : rockP('#7E7894', '#928CA8')(x, y, z), rockP('#5E5878', '#746E90'), {lit: (c, x, y, z) => lava(lamp0(c, x, y, z), x, y, z)});
    const {RW, RD, RH} = S, props = new Bld();
    /* stalactites hanging off the rim */
    const R0 = E.rng(p.seed ^ 0xCAFE);
    for(let i = 0; i < 9; i++){ const x = -RW / 2 + 0.3 + R0() * (RW - 0.6), l = 0.3 + R0() * 0.5; props.surf('stone').paintV(new T.ConeGeometry(0.08 + R0() * 0.06, l, 6), rockP('#5E5550', '#7A6E66'), M(x, RH - l / 2, -RD / 2 + 0.08, Math.PI, 0, 0)); }
    props.surf('auto');
    /* 💎 crystal clusters glowing in the corners (one glow mesh) */
    const glow = new Bld(); [[-RW / 2 + 0.2, 0.15, -RD / 2 + 0.25, '#5FD8E8'], [-RW / 2 + 0.15, 3.0, 0.9, '#B58CF0'], [RW / 2 - 0.4, 3.4, -RD / 2 + 0.15, '#5FD8E8'], [-0.3, 2.9, -RD / 2 + 0.1, '#B58CF0']].forEach(([x, y, z, c]) => {
      for(let i = 0; i < 4; i++) glow.add(new T.CylinderGeometry(0.035, 0.05, 0.22 + i * 0.06, 6), c, M(x + (i - 1.5) * 0.06, y + 0.1, z + (i % 2) * 0.05, (i - 1.5) * 0.25, 0, (i - 1.5) * 0.3)); });
    const gm = glow.mesh(new T.MeshBasicMaterial({vertexColors: true}), false); grp.add(gm);
    fixedBlocks(p, props, rockP('#6A6076', '#827890')); sills(p, props, '#5A5468', '#A89CB4'); const day = new Bld();
    room.exits.forEach(x0 => { const on = x0.id === ex.id, y = on ? ex.y : x0.y;
      if(x0.id === 'crack'){ /* a jagged slit of daylight in the back wall */ for(let i = 0; i < 6; i++){ const h = (on ? 1.25 : 0.7) - Math.abs(i - 2.5) * (on ? 0.22 : 0.14); (on ? day : props.surf('none')).add(G.box, on ? (i % 5 ? '#FFE9B4' : '#F7C766') : '#2A2438', M(x0.x - 0.4 + i * 0.16, y + (on ? 0 : 0.2) + h / 2, -RD / 2 + 0.012, 0, 0, (i % 2 ? 0.08 : -0.08), 0.17, h, 0.02)); props.surf('auto'); } }
      else if(x0.id === 'ladder'){ /* Grandpa Bo's miner's ladder: rails + rungs from the sill up out of the cave */ [-0.22, 0.22].forEach(dx => props.add(G.box, '#7A5232', M(x0.x + dx, (y + RH) / 2 + 0.2, -RD / 2 + 0.08, 0, 0, 0, 0.06, RH - y + 0.4, 0.06)));
        for(let yy = y + 0.25; yy < RH + 0.3; yy += 0.3) props.add(G.box, '#93663F', M(x0.x, yy, -RD / 2 + 0.08, 0, 0, 0, 0.44, 0.045, 0.05)); }
      else if(x0.id === 'ledge'){ /* a rock column on the right with a tunnel mouth (the way out over the lava pit) */ props.surf('stone').paintV(new T.BoxGeometry(1, 1, 1, 2, 8, 4), rockP('#5E5878', '#746E90'), M(RW / 2 + 0.25, RH / 2, x0.z, 0, 0, 0, 0.5, RH, x0.hz * 2 + 0.6)); props.surf('auto');
        (on ? day : props.surf('none')).add(G.box, on ? '#FFDC96' : '#2A2438', M(RW / 2 - 0.005, y + 0.45, x0.z, 0, 0, 0, 0.02, 0.8, x0.hz * 1.6)); props.surf('auto'); } });
    dayMesh(day, grp);
    /* 🔦 a miner's lantern on the rock shelf (sepia light for the tale) */
    const f0 = room.fixed[0]; props.add(G.box, '#3A3A40', M(f0.x + 0.9, f0.y + 0.12, f0.z, 0, 0, 0, 0.16, 0.24, 0.16)); const lamp = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshBasicMaterial({color: '#FFD27A'})); lamp.position.set(f0.x + 0.9, f0.y + 0.13, f0.z); K.ink(lamp, false); grp.add(lamp);
    const fm = S.floor.mesh(), wm = S.walls.mesh(), pm = props.mesh(); grp.add(fm, wm, pm); K.shadeCast(wm, false);
    /* 🔥 the vent: before the calm runs out the floor crack glows + puffs; then the lava creeps up */
    const vent = new T.Mesh(new T.CircleGeometry(0.35, 12), new T.MeshBasicMaterial({color: '#FF8A3A', transparent: true, opacity: 0.8, depthWrite: false})); vent.rotation.x = -Math.PI / 2; vent.position.set(0.4, 0.012, 1.1); K.ink(vent, false); grp.add(vent);
    const puff = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), new T.MeshBasicMaterial({color: '#7A6E66', transparent: true, opacity: 0.6, depthWrite: false})); K.ink(puff, false); grp.add(puff); const rim = shore(grp, RW, RD, '#FFD25A', 0.85);
    const lav = new T.Mesh(new T.BoxGeometry(RW, 1, RD), new T.MeshBasicMaterial({color: '#B8321A'})); K.ink(lav, false); grp.add(lav);
    const surf = surfaceOf(RW, RD, (x, y, z) => { const v = Math.sin(x * 4 + Math.sin(z * 3) * 2) * Math.cos(z * 3.3 - x); return v > 0.55 ? new T.Color('#3A2420') : v > 0.2 ? new T.Color('#E8572E') : COL('#FFB347', '#FF7A2E', 0.5 + 0.5 * v); }); grp.add(surf);
    return {signY: ex.id === 'ledge' ? 1.1 : 1.35, burst: [0.4, 0.05, 1.1], old: [puff], tick(t, wl, calm){ const on = wl > 0.012; rim(t, wl + 0.012, on); lav.visible = surf.visible = on; lav.scale.y = Math.max(0.001, wl); lav.position.y = wl / 2; surf.position.y = wl + 0.004 + Math.sin(t * 0.9) * 0.004; surf.rotation.z = Math.sin(t * 0.2) * 0.02;
      vent.visible = !on; vent.material.opacity = 0.5 + 0.4 * Math.abs(Math.sin(t * (calm > 0 && calm < 5 ? 9 : 3))); const f = (t * 0.7) % 1; puff.visible = !on; puff.position.set(0.4, 0.1 + f * 1.4, 1.1); puff.scale.setScalar(0.6 + f * 2); puff.material.opacity = 0.55 * (1 - f); }}; }

  /* ---------- 🏜️ the Sand Pyramid (Grandpa Bo's second tale): sandstone, a hieroglyph band, torches, a sunbeam, sand pouring from the roof into a slope ---------- */
  function pyramid(p, G0){ const grp = G0, room = p.room, ex = p.exit;
    const glyph = (u, y) => { const gx = Math.floor(u / 0.14), gy = Math.floor((y - 1.55) / 0.07); return hash(gx * 3.1, gy * 7.7) > 0.62 ? (hash(gx, gy) > 0.7 ? '#2F6FBE' : '#6E3A22') : null; };
    const sand = (u, y) => { if(y > 1.52 && y < 1.92){ if(Math.abs(y - 1.54) < 0.02 || Math.abs(y - 1.9) < 0.02) return new T.Color('#9A6A3E'); const g = glyph(u, y); if(g) return new T.Color(g); }
      const r = Math.floor(y / 0.4), w = u + 9 + (r % 2) * 0.4; return (md(y, 0.4) < 0.025 || md(w, 0.8) < 0.025) ? new T.Color('#96826E') : COL('#C2AE98', '#B29E88', hash(r, Math.floor(w / 0.8))); };
    /* 🏜️ c3-st9: a cool pale tomb (the gold sandstone + clay blocks stand out on it), warm torch light in the middle */
    const LAMP = [-0.2, 2.8, 0], day = new Bld(); lampAt(grp, LAMP, '#FFCC88', 6);
    const S = shell(p, (x, y, z) => (md(x + 9, 0.6) < 0.02 || md(z + 9, 0.6) < 0.02) ? new T.Color('#A08C78') : COL('#CDBDA8', '#DCCDB8', hash(Math.floor((x + 9) / 0.6), Math.floor((z + 9) / 0.6))), (x, y, z) => sand(x + z, y), {lit: glowPaint(LAMP, 4.6, 0.84, 0.26, '#FFDCA0', 0.14)});
    const {RW, RD, RH} = S, props = new Bld(), stoneP = (x, y, z) => COL('#B49E88', '#A48E78', 0.5 + 0.5 * Math.sin(y * 40 + hash(Math.floor(x * 4), Math.floor(z * 4)) * 2));
    fixedBlocks(p, props, stoneP); sills(p, props, '#A48E78', '#E6D6BC');
    /* 🔥 two torches on the back wall */
    const fl = new Bld(); [-1.6, 0.9].forEach(x => { props.add(G.box, '#5E3E26', M(x, 2.0, -RD / 2 + 0.08, 0.4, 0, 0, 0.06, 0.4, 0.06)); fl.add(new T.ConeGeometry(0.07, 0.2, 6), '#FFB347', M(x, 2.32, -RD / 2 + 0.16)); fl.add(new T.ConeGeometry(0.04, 0.12, 6), '#FFF0A0', M(x, 2.3, -RD / 2 + 0.17)); });
    const flm = fl.mesh(new T.MeshBasicMaterial({vertexColors: true}), false); grp.add(flm);
    room.exits.forEach(x0 => { const on = x0.id === ex.id, y = on ? ex.y : x0.y;
      if(x0.id === 'shaft'){ (on ? day : props.surf('none')).add(G.box, on ? '#FFE6AC' : '#5A4A40', M(x0.x, (y + RH) / 2 + 0.2, -RD / 2 + 0.012, 0, 0, 0, 1.0, RH - y + 0.4, 0.02)); props.surf('auto'); }
      else if(x0.id === 'door'){ (on ? day : props.surf('none')).add(G.box, on ? '#FFE0A0' : '#5A4A40', M(-RW / 2 + 0.012, y + 0.6, x0.z, 0, 0, 0, 0.02, 1.1, 0.8)); props.surf('auto'); props.add(G.box, '#B08A5A', M(-RW / 2 + 0.05, y + 1.2, x0.z, 0, 0, 0, 0.1, 0.14, 1.0)); }
      else if(x0.id === 'roof'){ props.surf('stone').paintV(G.box, stoneP, M(x0.x - (on ? 1.2 : 0), RH + 0.05, x0.z + 0.2, 0, 0, on ? 0.12 : 0, 1.1, 0.16, 0.9)); props.surf('auto'); props.add(G.box, '#B08A5A', M(x0.x + 0.6, y + 0.4, -RD / 2 + 0.1, 0, 0, 0.6, 0.08, 0.9, 0.08)); } });
    const fm = S.floor.mesh(), wm = S.walls.mesh(), pm = props.mesh(); grp.add(fm, wm, pm); K.shadeCast(wm, false);
    dayMesh(day, grp);
    /* ☀️ the sunbeam from the shaft (soft, see-through) */
    const sx = room.exits[0], beam = new T.Mesh(new T.BoxGeometry(0.9, 3.2, 0.5), new T.MeshBasicMaterial({color: '#FFF1C0', transparent: true, opacity: 0.08, depthWrite: false})); beam.position.set(sx.x + 0.3, RH - 1.1, -RD / 2 + 0.6); beam.rotation.set(0.35, 0, 0.2); beam.renderOrder = 2; beam.visible = ex.id !== 'shaft'; K.ink(beam, false); grp.add(beam);
    /* ⏳ the sand: a heightfield that follows E.dangerAt (a cone under the pour) + the falling stream */
    const pr = room.pour, sb = new Bld().surf('none'); sb.paintV(new T.PlaneGeometry(RW, RD, 24, 24), (x, y, z) => COL('#E8C88A', '#D9B36A', 0.5 + 0.5 * Math.sin(x * 7 + Math.sin(z * 5) * 2)), M(0, 0, 0, -Math.PI / 2, 0, 0));
    const sm = sb.mesh(); grp.add(sm); const SP = sm.geometry.attributes.position;
    const stream = new T.Mesh(new T.CylinderGeometry(0.11, 0.17, 1, 10), new T.MeshBasicMaterial({color: '#E2C080', transparent: true, opacity: 0.85, depthWrite: false})); stream.renderOrder = 2; K.ink(stream, false); grp.add(stream);
    /* the broken stone spout in the left wall the sand pours from (one Bld, part of the room) */
    const sp = new Bld().surf('stone'); sp.paintV(G.box, stoneP, M(-RW / 2 + 0.25, RH - 0.25, pr.z, 0, 0, -0.15, 0.7, 0.3, 0.55)); sp.add(G.box, '#3A2A1A', M(pr.x, RH - 0.39, pr.z, 0, 0, 0, 0.3, 0.02, 0.3)); const spm = sp.mesh(); grp.add(spm);
    let last = -1;
    return {signY: ex.id === 'door' ? 1.4 : 1.25, burst: [pr.x, RH - 0.55, pr.z], old: [stream], tick(t, wl, calm, won, at){ const on = wl > 0.012 || calm <= 0;
      if(Math.abs(wl - last) > 0.002 || last < 0){ last = wl; let hi = 0; for(let i = 0; i < SP.count; i++){ const y = Math.max(0, at(SP.getX(i), SP.getZ(i))); SP.setY(i, y); hi = Math.max(hi, y); } SP.needsUpdate = true; sm.geometry.computeVertexNormals(); sm.geometry.computeBoundingSphere(); sm.visible = hi > 0.012; }
      const top = Math.max(0, at(pr.x, pr.z)), th = calm > 0 ? 0.35 : 1; stream.visible = !won; stream.scale.set(th, RH - 0.4 - top, th); stream.position.set(pr.x + Math.sin(t * 20) * 0.003, (RH - 0.4 + top) / 2, pr.z); }}; }

  /* ---------- 🛠️ c3-st3b the side-job props: every job in E.QUESTS gets a small 3D thing at its spot (on a wall or the floor) with ONE moving part
     set(id, st, k): 'up' = the job is open (gold ring pulses + the part wiggles) · 'work' k 0–1 = the kid is doing it (the part follows) · 'done' = the part plays its fix · 'fail' = a shake · 'off' = back to rest ---------- */
  function jobs(p, G0){ const room = p.room, RW = room.w, RD = room.d, list = {}, QS = (E.QUESTS || {})[p.roomId] || [];
    const MET = '#9AA3AD', RED = '#D8473A', WOOD = '#7A5232', WOOD2 = '#93663F', STONE = '#C9A066', STONE2 = '#A8824E', GOLD = '#F2C94C', BLUE = '#5FB4E8';
    const tor = (r, t) => new T.TorusGeometry(r, t, 6, 18), sph = (r) => new T.SphereGeometry(r, 8, 6);
    /* each builder draws in WALL space: x along the wall, y up, +z out into the room (floor jobs: z = toward the camera); returns {part (pivot group), anim(part, f, k, t)} */
    const B = {
      valve: (b, pb) => { b.add(G.cyl8, MET, M(0, 0, 0.11, Math.PI / 2, 0, 0, 0.06, 0.2, 0.06)); pb.add(tor(0.13, 0.022), RED, M(0, 0, 0)); [0, 1, 2].forEach(i => pb.add(G.box, RED, M(0, 0, 0, 0, 0, i * Math.PI / 3, 0.26, 0.025, 0.025))); pb.add(G.cyl8, '#5A5A66', M(0, 0, 0, Math.PI / 2, 0, 0, 0.06, 0.05, 0.06));
        return {at: [0, 0, 0.23], anim: (P, f, k, t) => { P.rotation.z = -(k * Math.PI * 2 + f * Math.PI * 3); }}; },
      crack: (b, pb) => { for(let i = 0; i < 5; i++) b.add(G.box, '#2A2420', M(-0.28 + i * 0.14, (i % 2 ? 0.05 : -0.05), 0.012, 0, 0, i % 2 ? -0.6 : 0.6, 0.17, 0.025, 0.01)); [-0.18, 0.02, 0.2].forEach(x => pb.add(G.box, '#C9CED6', M(x, 0, 0.022, 0, 0, 0.25, 0.08, 0.2, 0.008)));
        const sp = new Bld(); [[-0.05, 0.08], [0.08, -0.02], [0.16, 0.1]].forEach(([x, y]) => sp.add(sph(0.03), BLUE, M(x, y, 0.08))); const spm = sp.mesh(new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.85}), false);
        return {at: [0, 0, 0], extra: spm, anim: (P, f, k, t, st) => { P.scale.y = Math.max(0.001, f || k); P.visible = f > 0 || k > 0; spm.visible = f < 1; spm.position.z = 0.04 + ((t * 1.7) % 1) * 0.3; spm.position.y = -((t * 1.7) % 1) * 0.35; }}; },
      bucket: (b, pb) => { pb.add(new T.CylinderGeometry(0.16, 0.12, 0.3, 12, 1, true), '#8FA1B0', M(0, 0.15, 0)); pb.add(new T.CircleGeometry(0.12, 12), '#6E7F8E', M(0, 0.005, 0, -Math.PI / 2, 0, 0)); pb.add(tor(0.16, 0.012), '#6E7F8E', M(0, 0.3, 0, Math.PI / 2, 0, 0)); pb.add(tor(0.15, 0.008), '#5A5A66', M(0, 0.3, 0, 0, 0, 0, 1, 1.3, 1));
        return {at: [0, 0, 0], anim: (P, f, k, t) => { const w = f > 0 && f < 1 ? Math.sin(f * Math.PI) : k * 0.3; P.rotation.z = -w * 1.4; P.position.y = w * 0.12; }}; },
      vent: (b, pb) => { [[0.42, 0, 0.1, 0.12], [0.55, 0, -0.08, 0.09], [0.36, 0, -0.16, 0.08]].forEach(([x, y, z, r]) => b.add(new T.DodecahedronGeometry(r, 0), '#5E5550', M(x, r * 0.7, z))); pb.add(new T.DodecahedronGeometry(0.1, 0), '#7A6E66', M(0, 0, 0));
        return {at: [0, 0, 0], anim: (P, f, k) => { const g = f > 0 ? Math.min(1, f * 1.4) : 0; P.position.set(0.42 - g * 0.42, 0.25 + Math.sin(g * Math.PI) * 0.4 - g * 0.3 + k * 0.1, 0.1 - g * 0.1); P.visible = f < 0.75; P.rotation.x = g * 6; }}; },
      bellows: (b, pb) => { b.add(G.box, WOOD, M(0, -0.16, 0.2, 0, 0, 0, 0.52, 0.05, 0.34)); b.add(G.cyl8, '#5A5A66', M(0.34, -0.1, 0.2, 0, 0, Math.PI / 2, 0.06, 0.2, 0.06)); [-0.2, 0.2].forEach(x => b.add(G.box, '#5E3E26', M(x, -0.36, 0.2, 0, 0, 0, 0.06, 0.36, 0.06)));
        pb.add(G.box, '#A0643C', M(0, 0.07, 0, 0, 0, 0, 0.46, 0.14, 0.3)); [-0.1, 0, 0.1].forEach(x => pb.add(G.box, '#7A4A2A', M(x, 0.07, 0, 0, 0, 0, 0.012, 0.145, 0.305))); pb.add(G.box, WOOD2, M(0, 0.16, 0, 0, 0, 0, 0.52, 0.04, 0.34)); pb.add(G.box, '#3A3A40', M(-0.14, 0.27, 0, 0, 0, 0, 0.04, 0.2, 0.04)); pb.add(G.box, '#3A3A40', M(-0.06, 0.37, 0, 0, 0, 0, 0.2, 0.035, 0.035)); pb.add(sph(0.045), RED, M(0.04, 0.37, 0));
        return {at: [0, -0.14, 0.2], anim: (P, f, k) => { const s = f > 0 && f < 1 ? 0.5 + 0.5 * Math.cos(f * Math.PI * 8) : 1 - k * 0.3; P.scale.y = 0.5 + s * 0.5; }}; },
      trickle: (b, pb) => { b.add(G.box, STONE2, M(0, 0.08, 0.1, 0, 0, 0, 0.5, 0.06, 0.2)); b.add(G.box, '#8A7E74', M(0.32, -0.06, 0.05, 0, 0, -0.6, 0.3, 0.05, 0.08)); b.add(G.box, '#8A7E74', M(-0.32, 0.2, 0.05, 0, 0, -0.6, 0.3, 0.05, 0.08)); b.add(G.box, '#8A7E74', M(0.4, 0.08, 0.05, 0, 0, 0, 0.3, 0.05, 0.08)); b.add(sph(0.04), BLUE, M(0, 0.13, 0.12));
        const wv = new T.Mesh(new T.BoxGeometry(0.06, 1, 0.06), new T.MeshBasicMaterial({color: '#7FD0F5', transparent: true, opacity: 0.85})); wv.position.y = -0.5; K.ink(wv, false);
        return {at: [0.45, -0.1, 0.06], part: wv, anim: (P, f, k) => { const g = f > 0 ? Math.min(1, f * 2) : 0; P.visible = g > 0; P.scale.y = Math.max(0.001, g * 2.3); }}; },
      levers: (b, pb, parts) => { b.add(G.box, STONE2, M(0, 0, 0.03, 0, 0, 0, 0.8, 0.36, 0.06)); [0, 1, 2, 3].forEach(i => { b.add(G.box, '#2A1E14', M(-0.3 + i * 0.2, 0, 0.065, 0, 0, 0, 0.05, 0.24, 0.01)); b.add(G.box, '#F2E2B8', M(-0.3 + i * 0.2, -0.16, 0.065, 0, 0, 0, 0.06, 0.06, 0.01)); });
        for(let i = 0; i < 4; i++){ const pi = new Bld(); pi.add(G.cyl8, WOOD, M(0, 0.1, 0, 0, 0, 0, 0.035, 0.2, 0.035)); pi.add(sph(0.045), i === 0 ? RED : GOLD, M(0, 0.21, 0)); parts.push(pi); }
        return {at: [0, 0, 0.08], many: (i) => [-0.3 + i * 0.2, 0, 0], anim: (P, f, k) => { P.children.forEach((c, i) => { const on = f > 0 ? Math.min(1, Math.max(0, f * 5 - i)) : (k * 4 > i ? 1 : 0); c.rotation.x = 0.35 + on * 2.2; }); }}; },
      funnel: (b, pb) => { b.add(G.cyl8, STONE2, M(0, 0, 0.04, Math.PI / 2, 0, 0, 0.22, 0.08, 0.22)); pb.add(new T.CylinderGeometry(0.24, 0.24, 0.07, 12), '#E6CC96', M(0, 0, 0, Math.PI / 2, 0, 0)); [0, 1, 2, 3].forEach(i => pb.add(G.box, '#6E3A22', M(Math.cos(i * Math.PI / 2) * 0.13, Math.sin(i * Math.PI / 2) * 0.13, 0.035, 0, 0, i * Math.PI / 2, 0.08, 0.04, 0.01))); pb.add(G.cyl8, '#5E3E26', M(0.13, 0, 0.08, Math.PI / 2, 0, 0, 0.035, 0.1, 0.035));
        return {at: [0, 0, 0.1], anim: (P, f, k) => { P.rotation.set(-0.55, 0, -(k + f) * Math.PI * 1.5); }}; },
      glyph: (b, pb) => { b.add(G.box, '#E2C894', M(0, 0, 0.03, 0, 0, 0, 0.6, 0.5, 0.06)); b.add(G.box, '#2A1E14', M(0, 0.04, 0.062, 0, 0, 0, 0.2, 0.2, 0.005)); [-0.2, 0.2].forEach(x => b.add(G.box, '#2F6FBE', M(x, 0.04, 0.062, 0, 0, 0, 0.06, 0.2, 0.005))); b.add(G.box, '#6E3A22', M(0, -0.17, 0.062, 0, 0, 0, 0.44, 0.03, 0.005));
        pb.add(G.box, GOLD, M(0, 0, 0, 0, 0, 0, 0.18, 0.18, 0.05)); pb.add(new T.SphereGeometry(0.06, 8, 6), '#2F8F6E', M(0, 0, 0.03, 0, 0, 0, 1, 1.25, 0.4)); [-1, 1].forEach(s => pb.add(G.box, '#2F8F6E', M(s * 0.05, 0, 0.03, 0, 0, s * 0.6, 0.06, 0.012, 0.01)));
        return {at: [0, 0.04, 0.09], anim: (P, f, k) => { P.visible = f > 0; const g = Math.min(1, f * 2); P.position.z = 0.09 + (1 - g) * 0.5; P.scale.setScalar(0.4 + g * 0.6); }}; }};
    QS.forEach(q => { const mk = B[q.id]; if(!mk) return; const [x, y, z] = q.at, onL = x < -RW / 2 + 0.4, onB = !onL && z < -RD / 2 + 0.4, floor = !onL && !onB;
      const g = new T.Group(); if(onL){ g.position.set(-RW / 2, y - 0.18, z); g.rotation.y = Math.PI / 2; } else if(onB){ g.position.set(x, y - 0.18, -RD / 2); } else g.position.set(x, 0, z);
      const b = new Bld(), pb = new Bld(), parts = [], r = mk(b, pb, parts), P = new T.Group(); P.position.set(r.at[0], r.at[1], r.at[2]);
      if(r.part) P.add(r.part); else if(parts.length) parts.forEach((pi, i) => { const m = pi.mesh(); const w = r.many(i); m.position.set(w[0], w[1], w[2]); P.add(m); }); else P.add(pb.mesh());
      g.add(b.mesh(), P); if(r.extra){ r.extra.position.set(0, 0, 0); g.add(r.extra); K.ink(r.extra, false); }
      /* ✨ the gold job ring (pulses while the job is open) */
      const ring = new T.Mesh(new T.RingGeometry(0.3, 0.36, 28), new T.MeshBasicMaterial({color: '#FFD84A', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide})); ring.renderOrder = 3; K.ink(ring, false);
      if(floor){ ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; } else ring.position.z = 0.03; ring.visible = false; g.add(ring);
      G0.add(g); list[q.id] = {g, P, ring, anim: r.anim, st: 'off', k: 0, f: 0, t0: 0}; r.anim(P, 0, 0, 0, 'off'); });
    let now = 0;
    function set(id, st, k){ if(id == null){ Object.keys(list).forEach(i => set(i, 'off')); return; } const j = list[id]; if(!j) return; if(st === 'work'){ j.k = k || 0; return; } j.st = st; j.t0 = now; if(st === 'off' || st === 'up'){ j.k = 0; j.f = 0; } }
    function tick(t){ now = t; for(const id in list){ const j = list[id], dt = t - j.t0;
      if(j.st === 'done') j.f = Math.min(1, dt / 1.6); if(j.st === 'up' || j.st === 'work'){ j.ring.visible = true; j.ring.material.opacity = 0.45 + 0.4 * Math.sin(t * 5); j.ring.scale.setScalar(1 + 0.08 * Math.sin(t * 5)); }
      else if(j.st === 'done' && dt < 1.6){ j.ring.visible = true; j.ring.material.opacity = 0.9 * (1 - dt / 1.6); j.ring.scale.setScalar(1 + dt * 0.8); j.ring.material.color.set('#9BE07A'); }
      else j.ring.visible = false;
      j.anim(j.P, j.f, j.st === 'up' ? 0.08 + 0.06 * Math.sin(t * 6) : j.k, t, j.st);
      if(j.st === 'fail' && dt < 0.6) j.P.position.x = (j.P.userData.x0 == null ? (j.P.userData.x0 = j.P.position.x) : j.P.userData.x0) + Math.sin(dt * 40) * 0.02 * (1 - dt / 0.6); } }
    return {set, tick, list}; }

  const BG = {workshop: 'radial-gradient(110% 70% at 50% 42%,#B58A62 0%,#7E5B41 48%,#4A3426 100%)', cave: 'radial-gradient(110% 70% at 50% 46%,#6E4A62 0%,#46324E 50%,#2A2036 100%)', pyramid: 'radial-gradient(110% 70% at 50% 42%,#C79A62 0%,#8A6644 50%,#543C2A 100%)'};
  return {build, bg: id => BG[id] || BG.workshop, gauge: id => (E.DANGERS[(E.ROOMS[id] || {}).danger || 'water'] || E.DANGERS.water).col};
}
window.StackIt3DRooms = {version: 'c3-st3b', make};
})();
