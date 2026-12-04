
(function(){
'use strict';
const D = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, f1 = n => n.toFixed(1);
const P = (cx, cy, r, a) => [cx + r * Math.cos(a * D), cy - r * Math.sin(a * D)];
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = P(cx, cy, r, a0), [x1, y1] = P(cx, cy, r, a1); return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${f1(x1)} ${f1(y1)}`; };
const PC = 0.9, PW = 0.04, glow = () => '';
/* ================= 🎨 STEAM GAUGE MATERIAL (design direction · see plan §7e) — v4 FAST LAYERS
   Every gauge = 5 layers: ① drop shadow ② bezel ③ well ④ fill (ramp + gloss + meniscus) ⑤ light (sweet zone + needle glow).
   ⚡ PERF (Aowu 14:46 "laggy — optimise"): each shape returns LAYERS. Only d / t (the moving needle, fill, readout) are rebuilt per frame — with NO svg filters (fake glow = a wide soft stroke).
   u (under) · r (rune ring, spun by CSS) · z (sweet glow, pulsed by CSS) · o (over) are painted ONCE per phase into their own composited <svg>. ================= */
const hx = h => { h = h.replace('#', ''); if(h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, '0')).join(''); };
const shade = (c, t) => mix(c, t < 0 ? '#000000' : '#ffffff', Math.abs(t));
const RAMP = K => K.ramp || [shade(K.a, -0.35), K.a, mix(K.a, K.z, 0.55)];
const rampAt = (K, q) => { const R = RAMP(K); return q < 0.5 ? mix(R[0], R[1], q * 2) : mix(R[1], R[2], (q - 0.5) * 2); };
function skinDefs(K){ const R = RAMP(K), k = K.key;
  return `<linearGradient id="rm-${k}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${R[0]}"/><stop offset=".55" stop-color="${R[1]}"/><stop offset="1" stop-color="${R[2]}"/></linearGradient>
  <linearGradient id="rv-${k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${R[0]}"/><stop offset=".55" stop-color="${R[1]}"/><stop offset="1" stop-color="${R[2]}"/></linearGradient>
  <linearGradient id="rim-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(K.r, 0.55)}"/><stop offset=".48" stop-color="${K.r}"/><stop offset=".52" stop-color="${shade(K.r, -0.25)}"/><stop offset="1" stop-color="${shade(K.r, 0.2)}"/></linearGradient>
  <linearGradient id="well-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(K.bgIn, -0.45)}"/><stop offset=".35" stop-color="${shade(K.bgIn, -0.12)}"/><stop offset="1" stop-color="${K.bgIn}"/></linearGradient>
  <linearGradient id="nd-${k}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(K.n, 0.35)}"/><stop offset=".5" stop-color="${K.n}"/><stop offset="1" stop-color="${shade(K.n, -0.35)}"/></linearGradient>
  <radialGradient id="ball-${k}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${shade(K.n, 0.45)}"/><stop offset="1" stop-color="${shade(K.n, -0.35)}"/></radialGradient>
  <radialGradient id="cg-${k}"><stop offset="0" stop-color="${K.a}" stop-opacity=".9"/><stop offset="1" stop-color="${K.a}" stop-opacity="0"/></radialGradient>`; }
const GLOBAL_DEFS = `<linearGradient id="gl-v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".65"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="gl-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="hub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#D5DBE6"/><stop offset="1" stop-color="#4A5264"/></radialGradient>
  <radialGradient id="pearl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#E8ECF4"/><stop offset="1" stop-color="#8C96AA"/></radialGradient>
  <filter id="ds" x="-20%" y="-20%" width="140%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000" flood-opacity=".45"/></filter>
  <filter id="bloom" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
/* static blocks (filters allowed: painted once) */
const frameR = (K, x, y, w, h, r, pad = 6) => `<g filter="url(#ds)"><rect x="${x - pad}" y="${y - pad}" width="${w + pad * 2}" height="${h + pad * 2}" rx="${r + pad}" fill="url(#rim-${K.key})"/></g>
  <rect x="${x - pad + 0.5}" y="${y - pad + 0.5}" width="${w + pad * 2 - 1}" height="${h + pad * 2 - 1}" rx="${r + pad}" fill="none" stroke="#000" stroke-opacity=".35"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#well-${K.key})"/>`;
const frameArc = (K, cx, cy, r, a0, a1, w) => `<path d="${arc(cx, cy, r, a0, a1)}" stroke="#000" stroke-opacity=".5" stroke-width="${w + 14}" fill="none" stroke-linecap="round" filter="url(#ds)"/>
  <path d="${arc(cx, cy, r, a0, a1)}" stroke="url(#rim-${K.key})" stroke-width="${w + 11}" fill="none" stroke-linecap="round"/><path d="${arc(cx, cy, r, a0, a1)}" stroke="url(#well-${K.key})" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const sweetArc = (K, cx, cy, r, a0, a1, w) => `<path d="${arc(cx, cy, r, a0, a1)}" stroke="${K.z}" stroke-width="${w}" fill="none" filter="url(#bloom)"/>`;
/* dynamic blocks (NO filters: fake glow + fake shadow) */
const glo = (d, col, w, cap = 'round') => `<path d="${d}" stroke="${col}" stroke-width="${f1(w * 2.2)}" fill="none" opacity=".28" stroke-linecap="${cap}"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="${cap}"/>`;
const needle = (K, cx, cy, len, ang, w = 7) => { const pts = o => { const [tx, ty] = P(cx + o, cy + o * 1.5, len, ang), [lx, ly] = P(cx + o, cy + o * 1.5, w, ang + 90), [rx, ry] = P(cx + o, cy + o * 1.5, w, ang - 90), [bx, by] = P(cx + o, cy + o * 1.5, 14, ang + 180); return `M${f1(tx)} ${f1(ty)}L${f1(lx)} ${f1(ly)}L${f1(bx)} ${f1(by)}L${f1(rx)} ${f1(ry)}Z`; };
  return `<path d="${pts(2)}" fill="#000" opacity=".3"/><path d="${pts(0)}" fill="url(#nd-${K.key})" stroke="${shade(K.n, -0.5)}" stroke-width="1.2"/>`; };
const hubS = (cx, cy, w = 7) => `<circle cx="${cx}" cy="${cy + 2}" r="${w + 6}" fill="#000" opacity=".3"/><circle cx="${cx}" cy="${cy}" r="${w + 6}" fill="url(#hub)" stroke="#2A3040" stroke-width="1.5"/>`;
const diamond = (K, x, y, k = 1) => { const d = (dx, dy) => `M${f1(x + dx)} ${f1(y + dy - 15 * k)}L${f1(x + dx + 10 * k)} ${f1(y + dy)}L${f1(x + dx)} ${f1(y + dy + 15 * k)}L${f1(x + dx - 10 * k)} ${f1(y + dy)}Z`;
  return `<path d="${d(1.5, 2.5)}" fill="#000" opacity=".3"/><path d="${d(0, 0)}" fill="url(#nd-${K.key})" stroke="#fff" stroke-width="2.5"/>`; };
const readout = (K, s, x, y, size = 22, anchor = 'end') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${K.font}" font-size="${size}" fill="#fff" stroke="${K.ink2 || '#1A2030'}" stroke-width="4" paint-order="stroke">${Math.round(s.p * 100)}<tspan font-size="${size * 0.5}">%</tspan></text>`;
const L = () => ({u: '', r: '', d: '', z: '', o: '', t: ''});

/* ================= POWER SHAPES → layers ================= */
const PWR = {
  tower: (s, K) => { const x = 44, w = 56, y0 = 182, h = 146, fy = y0 - h * s.p, o = L(); let cr = '', br = '';
    for(let i = 0; i < 4; i++) cr += `<rect x="${x - 8 + i * 19.5}" y="${y0 - h - 22}" width="14" height="20" rx="2" fill="url(#rim-${K.key})" stroke="#000" stroke-opacity=".35"/>`;
    for(let r = 1; r < 8; r++) br += `<path d="M${x} ${y0 - 19 * r}h${w}" stroke="#000" stroke-opacity=".22"/><path d="M${x + (r % 2 ? 14 : 30)} ${y0 - 19 * r}v19" stroke="#000" stroke-opacity=".22"/>`;
    o.u = `<g filter="url(#ds)">${cr}</g>${frameR(K, x, y0 - h, w, h, 3, 8)}<line x1="${x + w + 22}" y1="${y0 + 2}" x2="${x + w + 22}" y2="${y0 - h - 30}" stroke="url(#rim-${K.key})" stroke-width="5" filter="url(#ds)"/><circle cx="${x + w + 22}" cy="${y0 - h - 32}" r="5" fill="${K.z}"/>`;
    o.d = `<rect x="${x}" y="${f1(fy)}" width="${w}" height="${f1(y0 - fy)}" fill="url(#rv-${K.key})"/><rect x="${x}" y="${f1(fy)}" width="${w}" height="2.5" fill="#fff" opacity=".7"/>
      <path d="M${x + w + 26} ${f1(fy - 12)}h40l-9 11 9 11h-40z" fill="#000" opacity=".3"/><path d="M${x + w + 24} ${f1(fy - 15)}h40l-9 11 9 11h-40z" fill="${K.b}" stroke="${shade(K.b, -0.4)}" stroke-width="2"/><path d="M${x + w + 24} ${f1(fy - 15)}h40l-3 4h-37z" fill="#fff" opacity=".35"/>`;
    o.z = `<rect x="${x - 8}" y="${f1(y0 - h * (PC + PW))}" width="${w + 16}" height="${f1(h * PW * 2)}" fill="${K.z}" filter="url(#bloom)"/>`;
    o.o = `<rect x="${x + 6}" y="${y0 - h + 4}" width="12" height="${h - 4}" fill="url(#gl-v)"/>${br}<path d="M${x + 18} ${y0}v-26a10 10 0 0 1 20 0v26z" fill="#1A1208" opacity=".85"/>`;
    o.t = readout(K, s, 304, 190); return o; },
  tube: (s, K) => { const x = 50, w = 40, y0 = 170, h = 138, fy = y0 - h * s.p, o = L(), bub = K.bubbles ? Array.from({length: 7}, (_, i) => { const ph = (s.t * 0.7 + i / 7) % 1; return `<circle cx="${x + 9 + (i * 7) % 24}" cy="${f1(y0 - ph * (y0 - fy))}" r="${1.5 + i % 3}" fill="#fff" opacity="${f1(0.7 * (1 - ph))}"/>`; }).join('') : '';
    let ticks = ''; for(let i = 1; i < 10; i++) ticks += `<path d="M${x + w + 8} ${f1(y0 - h * i / 10)}h${i % 5 ? 7 : 13}" stroke="${K.ink}" stroke-width="${i % 5 ? 1.5 : 3}" opacity=".75"/>`;
    o.u = `${K.bulb ? `<circle cx="${x + w / 2}" cy="${y0 + 10}" r="28" fill="url(#rim-${K.key})" filter="url(#ds)"/><circle cx="${x + w / 2}" cy="${y0 + 10}" r="21" fill="url(#rv-${K.key})"/><circle cx="${x + w / 2 - 7}" cy="${y0 + 3}" r="6" fill="#fff" opacity=".6"/>` : ''}${frameR(K, x, y0 - h, w, h + 4, w / 2, 7)}${ticks}`;
    o.d = `<clipPath id="tc${s.i}"><rect x="${x}" y="${y0 - h}" width="${w}" height="${h + 4}" rx="${w / 2}"/></clipPath><g clip-path="url(#tc${s.i})"><rect x="${x}" y="${f1(fy)}" width="${w}" height="${f1(y0 - fy + 6)}" fill="url(#rv-${K.key})"/>${bub}<ellipse cx="${x + w / 2}" cy="${f1(fy)}" rx="${w / 2}" ry="3.5" fill="#fff" opacity=".55"/></g>
      <path d="M${x + w + 28} ${f1(fy + 2)}l16 -10v20z" fill="#000" opacity=".3"/><path d="M${x + w + 26} ${f1(fy)}l16 -10v20z" fill="url(#nd-${K.key})" stroke="#fff" stroke-width="2"/>`;
    o.z = `<rect x="${x - 2}" y="${f1(y0 - h * (PC + PW))}" width="${w + 4}" height="${f1(h * PW * 2)}" rx="3" fill="${K.z}" filter="url(#bloom)" opacity=".85"/>`;
    o.o = `<rect x="${x + 5}" y="${y0 - h + 8}" width="11" height="${h - 14}" rx="5.5" fill="url(#gl-v)"/>`; o.t = readout(K, s, 304, 190); return o; },
  dial: (s, K) => { const cx = 160, cy = 140, r = 98, a = 180 - 180 * s.p, o = L(); let t = '', segU = '', segD = '';
    for(let i = 0; i < 20; i++){ const q0 = i / 20, q1 = (i + 1) / 20, d = arc(cx, cy, r - 4, 180 - 180 * q0 - 0.8, 180 - 180 * q1 + 0.8), col = rampAt(K, (q0 + q1) / 2);
      segU += `<path d="${d}" stroke="${col}" stroke-width="20" fill="none" opacity=".22"/>`; const k = clamp((s.p - q0) / (q1 - q0), 0, 1); if(k > 0) segD += `<path d="${d}" stroke="${col}" stroke-width="20" fill="none" opacity="${f1(0.35 + 0.65 * k)}"/>`; }
    for(let i = 0; i <= 40; i++){ const aa = 180 - i * 4.5, mj = i % 10 === 0, md = i % 5 === 0, [x0, y0] = P(cx, cy, r - (mj ? 30 : md ? 24 : 19), aa), [x1, y1] = P(cx, cy, r - 16, aa);
      t += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${K.ink}" stroke-width="${mj ? 3 : md ? 2 : 1}" opacity="${mj ? 1 : 0.7}"/>`;
      if(mj && K.nums){ const [lx, ly] = P(cx, cy, r - 42, aa); t += `<text x="${f1(lx)}" y="${f1(ly + 4)}" text-anchor="middle" font-family="${K.font}" font-size="10" fill="${K.ink}">${K.nums[i / 10]}</text>`; } }
    o.u = `${frameArc(K, cx, cy, r - 4, 180, 0, 26)}${K.red ? `<path d="${arc(cx, cy, r - 4, 180 - 180 * (PC + PW), 0.5)}" stroke="#E02020" stroke-width="26" fill="none" opacity=".35"/>` : ''}${segU}<path d="${arc(cx, cy, r + 4, 178, 2)}" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>`;
    o.d = segD; o.z = sweetArc(K, cx, cy, r - 4, 180 - 180 * (PC - PW), 180 - 180 * (PC + PW), 24); o.o = t;
    o.t = `${needle(K, cx, cy, r - 12, a)}${hubS(cx, cy)}<text x="${cx}" y="${cy + 40}" text-anchor="middle" font-family="${K.font}" font-size="24" fill="#fff" stroke="${K.ink2 || '#1A2030'}" stroke-width="4" paint-order="stroke">${Math.round(s.p * 100)}</text>`; return o; },
  swing: (s, K) => { const cx = 160, cy = 186, r = 134, ang = s.ph >= 1 ? 90 - 70 * s.a : 160 - 70 * s.p, [bx, by] = P(cx, cy, r, ang), lit = s.ph >= 1 ? 1 : s.p, o = L();
    o.u = `${frameArc(K, cx, cy, r, 160, 20, 24)}${s.ph >= 1 ? `<path d="${arc(cx, cy, r, 160, 20)}" stroke="url(#rm-${K.key})" stroke-width="18" fill="none" stroke-linecap="round" opacity=".45"/>` : ''}<path d="${arc(cx, cy, r + 6, 158, 22)}" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>`;
    o.d = s.ph < 1 && lit > 0.005 ? `<path d="${arc(cx, cy, r, 160, 160 - 140 * lit)}" stroke="url(#rm-${K.key})" stroke-width="18" fill="none" stroke-linecap="round"/>` : '';
    o.z = s.ph < 1 ? sweetArc(K, cx, cy, r, 160 - 70 * (PC - PW), 160 - 70 * (PC + PW), 22) : sweetArc(K, cx, cy, r, 55 + 70 * 0.04, 55 - 70 * 0.04, 26);
    o.t = (K.ball ? K.ball(bx, by) : `<circle cx="${f1(bx + 1.5)}" cy="${f1(by + 3)}" r="16" fill="#000" opacity=".3"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="16" fill="url(#pearl)" stroke="#5A6274" stroke-width="1.5"/>${[[-5, -4], [4, -6], [0, 3], [-7, 5], [7, 3]].map(([a, b]) => `<circle cx="${f1(bx + a)}" cy="${f1(by + b)}" r="1.6" fill="#9AA4B8"/>`).join('')}`)
      + (s.ph < 1 ? readout(K, s, 160, 120, 26, 'middle') : ''); return o; },
  /* cells: one smooth sweep (the last cell fades in by its share) — no per-cell filters, so the light runs evenly */
  cells: (s, K) => { const cx = 88, cy = 104, n = K.n24 || 24, o = L(); let gu = '', gd = '', gz = '';
    for(let i = 0; i < n; i++){ const a0 = 225 - i * (270 / n), a1 = a0 - 270 / n + 3, q = (i + 0.5) / n, k = clamp(s.p * n - i, 0, 1), sw = Math.abs(q - PC) <= PW + 0.02, col = rampAt(K, q);
      if(K.bulbs){ const [x, y] = P(cx, cy, 64, (a0 + a1) / 2); gu += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7.5" fill="${shade(K.bgIn, -0.2)}" stroke="#000" stroke-opacity=".4"/><circle cx="${f1(x - 2.5)}" cy="${f1(y - 2.5)}" r="2.2" fill="#fff" opacity=".25"/>`;
        if(k > 0) gd += `<circle cx="${f1(x)}" cy="${f1(y)}" r="13" fill="${col}" opacity="${f1(0.25 * k)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="7.5" fill="${col}" opacity="${f1(k)}"/><circle cx="${f1(x - 2.5)}" cy="${f1(y - 2.5)}" r="2.2" fill="#fff" opacity="${f1(0.8 * k)}"/>`;
        if(sw) gz += `<circle cx="${f1(x)}" cy="${f1(y)}" r="10" fill="none" stroke="${K.z}" stroke-width="2.5" filter="url(#bloom)"/>`; }
      else { const d = arc(cx, cy, 62, a0, a1); gu += `<path d="${d}" stroke="${shade(K.bgIn, -0.15)}" stroke-width="17" fill="none"/>`;
        if(k > 0) gd += `<path d="${d}" stroke="${col}" stroke-width="24" fill="none" opacity="${f1(0.22 * k)}"/><path d="${d}" stroke="${col}" stroke-width="17" fill="none" opacity="${f1(k)}"/>`;
        if(sw) gz += `<path d="${arc(cx, cy, 77, a0, a1)}" stroke="${K.z}" stroke-width="4" fill="none" filter="url(#bloom)"/>`; } }
    o.u = `<circle cx="${cx}" cy="${cy}" r="84" fill="url(#well-${K.key})" stroke="url(#rim-${K.key})" stroke-width="7" filter="url(#ds)"/>${gu}`;
    o.d = `${gd}<circle cx="${cx}" cy="${cy}" r="${f1(30 + 22 * s.p)}" fill="url(#cg-${K.key})" opacity="${f1(0.2 + 0.6 * s.p)}"/>`; o.z = gz; o.o = `<circle cx="${cx}" cy="${cy}" r="27" fill="url(#hub)" stroke="#2A3040" stroke-width="1.5"/>`;
    o.t = `<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-family="${K.font}" font-size="18" fill="#1A2030">${Math.round(s.p * 100)}</text>`; return o; },
  orbit: (s, K) => { const cx = 160, cy = 100, R = 78, gA = s.ph >= 1 ? 270 - 360 * s.a : 270 - 180 * s.p, [gx, gy] = P(cx, cy, s.ph >= 1 ? 42 : R, gA), sweetP = 270 - 180 * PC, o = L();
    let rs = ''; const g = [...(K.glyphs || 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ')];
    for(let i = 0; i < 24; i++){ const [x, y] = P(cx, cy, R + 14, i * 15); rs += `<text x="${f1(x)}" y="${f1(y + 4)}" text-anchor="middle" font-size="10" fill="${shade(K.r, 0.5)}" transform="rotate(${f1(-(i * 15) + 90)} ${f1(x)} ${f1(y)})">${g[i % g.length]}</text>`; }
    o.u = `<circle cx="${cx}" cy="${cy}" r="${R + 24}" fill="url(#rim-${K.key})" filter="url(#ds)"/><circle cx="${cx}" cy="${cy}" r="${R + 21}" fill="none" stroke="#000" stroke-opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${R + 6}" fill="url(#well-${K.key})"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="14"/>${s.ph >= 1 ? `<circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="11"/>` : ''}`;
    o.r = rs;
    o.d = s.ph < 1 && s.p > 0.005 ? glo(arc(cx, cy, R, 270, gA), K.a, 11) : '';
    o.z = s.ph < 1 ? sweetArc(K, cx, cy, R, sweetP + 180 * PW, sweetP - 180 * PW, 14) : sweetArc(K, cx, cy, 42, 90 + 360 * 0.04, 90 - 360 * 0.04, 13);
    o.o = `<circle cx="${cx}" cy="${cy}" r="30" fill="url(#rim-${K.key})" stroke="#000" stroke-opacity=".35" filter="url(#ds)"/>${K.core ? K.core(cx, cy) : `<circle cx="${cx}" cy="${cy}" r="14" fill="${K.a}" filter="url(#bloom)"/>`}`;
    o.t = (K.gem ? K.gem(gx, gy) : `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="17" fill="${K.n}" opacity=".3"/><path d="M${f1(gx)} ${f1(gy - 14)}l11 14-11 14-11-14z" fill="url(#nd-${K.key})" stroke="#fff" stroke-width="2.5"/>`) + (s.ph < 1 ? readout(K, s, 306, 192) : ''); return o; },
  slant: (s, K) => { const x0 = 36, w = 240, sk = 18, y = 50, fw = (w + sk) * s.p, o = L(), clip = `<clipPath id="sl${s.i}"><path d="M${x0 + sk} ${y}h${w}l-${sk} 34h-${w}z"/></clipPath>`;
    o.u = `<g filter="url(#ds)"><path d="M${x0 + sk - 6} ${y - 6}h${w + 12}l-${sk + 2} 46h-${w + 12}z" fill="${K.ink}"/></g><path d="M${x0 + sk} ${y}h${w}l-${sk} 34h-${w}z" fill="url(#well-${K.key})"/>`;
    o.d = `${clip}<g clip-path="url(#sl${s.i})"><rect x="${x0}" y="${y}" width="${f1(fw)}" height="34" fill="url(#rm-${K.key})"/><rect x="${x0}" y="${y}" width="${f1(fw)}" height="14" fill="url(#gl-h)"/></g>`;
    o.z = `<clipPath id="slz${s.i}"><path d="M${x0 + sk} ${y}h${w}l-${sk} 34h-${w}z"/></clipPath><g clip-path="url(#slz${s.i})"><rect x="${x0 + (w + sk) * (PC - PW)}" y="${y}" width="${(w + sk) * PW * 2}" height="34" fill="${K.z}" filter="url(#bloom)"/></g>`;
    o.o = `<clipPath id="slo${s.i}"><path d="M${x0 + sk} ${y}h${w}l-${sk} 34h-${w}z"/></clipPath><g clip-path="url(#slo${s.i})">${Array.from({length: 14}, (_, i) => `<path d="M${x0 + i * 22} ${y + 34}l14-34h7l-14 34z" fill="#fff" opacity=".2"/>`).join('')}</g>`;
    o.t = (K.pointer ? K.pointer(x0 + 9 + fw, y - 2) : diamond(K, x0 + 9 + fw, y - 14)) + readout(K, s, 300, 190, 28); return o; },
  fuse: (s, K) => { const pts = []; for(let i = 0; i <= 60; i++){ const t = i / 60; pts.push([30 + t * 250, 110 + Math.sin(t * Math.PI * 2.2) * 42]); }
    const path = a => a.map((q, i) => (i ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join(''), k = Math.round(s.p * 60), z0 = Math.round((PC - PW) * 60), z1 = Math.round((PC + PW) * 60), [hx2, hy2] = pts[k], th = K.thick || 10, o = L(), all = path(pts);
    o.u = `<path d="${all}" stroke="#000" stroke-opacity=".45" stroke-width="${th + 10}" fill="none" stroke-linecap="round" filter="url(#ds)"/><path d="${all}" stroke="url(#rim-${K.key})" stroke-width="${th + 6}" fill="none" stroke-linecap="round"/>
      <path d="${all}" stroke="url(#well-${K.key})" stroke-width="${th}" fill="none" stroke-linecap="round"/>${K.end ? K.end(pts[60][0], pts[60][1]) : ''}`;
    o.z = `<path d="${path(pts.slice(z0, z1 + 1))}" stroke="${K.z}" stroke-width="${th + 4}" fill="none" stroke-linecap="round" filter="url(#bloom)"/>`;
    o.d = k > 0 ? `<path d="${path(pts.slice(0, k + 1))}" stroke="url(#rm-${K.key})" stroke-width="${th - 2}" fill="none" stroke-linecap="round"/>` : '';
    o.t = (K.head ? K.head(hx2, hy2, s) : `<circle cx="${f1(hx2)}" cy="${f1(hy2)}" r="15" fill="${K.n}" opacity=".3"/><circle cx="${f1(hx2)}" cy="${f1(hy2)}" r="9" fill="${K.n}"/>`) + readout(K, s, 306, 192); return o; },
  eq: (s, K) => { const n = 12, x0 = 34, bw = 18, gap = 4, y0 = 172, h = 132, o = L(); o.u = frameR(K, x0 - 6, y0 - h - 8, n * (bw + gap) + 8, h + 14, 10, 6);
    for(let i = 0; i < n; i++){ const q = (i + 1) / n, on = q <= s.p + 0.0001, sw = Math.abs(q - PC) <= PW + 0.03, hh = h * (0.3 + 0.7 * q), jig = on ? Math.sin(s.t * 14 + i) * 4 : 0, x = x0 + i * (bw + gap);
      o.u += `<rect x="${x}" y="${f1(y0 - hh)}" width="${bw}" height="${f1(hh)}" rx="4" fill="#000" opacity=".3"/>`;
      if(on) o.d += `<rect x="${x - 3}" y="${f1(y0 - hh - jig - 3)}" width="${bw + 6}" height="${f1(hh + jig + 3)}" rx="6" fill="${sw ? K.z : rampAt(K, q)}" opacity=".25"/><rect x="${x}" y="${f1(y0 - hh - jig)}" width="${bw}" height="${f1(hh + jig)}" rx="4" fill="${sw ? K.z : rampAt(K, q)}"/><rect x="${x + 3}" y="${f1(y0 - hh - jig + 3)}" width="5" height="${f1(hh + jig - 6)}" rx="2.5" fill="#fff" opacity=".35"/>`;
      if(sw) o.z += `<rect x="${x - 2}" y="${f1(y0 - hh - 2)}" width="${bw + 4}" height="${f1(hh + 4)}" rx="5" fill="none" stroke="${K.z}" stroke-width="2.5" filter="url(#bloom)"/>`; }
    o.t = readout(K, s, 306, 192); return o; },
  stack: (s, K) => { const n = 10, y0 = 172, o = L(); o.u = K.card ? '' : `${frameR(K, 30, 18, 124, 166, 8, 8)}`;
    for(let i = 0; i < n; i++){ const q = (i + 1) / n, on = q <= s.p + 0.0001, sw = Math.abs(q - PC) <= PW + 0.03, y = y0 - i * 15.5;
      if(K.card) o.d += `<g transform="rotate(${on ? -6 + i * 1.4 : 0} 80 ${f1(y)})"><rect x="${50 + (on ? 0 : 60)}" y="${f1(y - 10)}" width="60" height="22" rx="4" fill="#000" opacity=".3"/><rect x="${48 + (on ? 0 : 60)}" y="${f1(y - 12)}" width="60" height="22" rx="4" fill="${on ? (sw ? K.z : '#fff') : shade(K.bgIn, 0.1)}" stroke="#1A1A1A" stroke-opacity="${on ? 1 : 0.3}" stroke-width="1.5"/>${on ? `<text x="56" y="${f1(y + 4)}" font-size="12" fill="${i % 2 ? '#C8102E' : '#1A1A1A'}">${'♠♥♣♦'[i % 4]}</text>` : ''}</g>`;
      else { o.u += `<line x1="34" y1="${f1(y)}" x2="150" y2="${f1(y)}" stroke="url(#rim-${K.key})" stroke-width="3"/>`; const bx = on ? 56 : 126;
        o.d += `<ellipse cx="${bx + 1.5}" cy="${f1(y + 2.5)}" rx="18" ry="7.5" fill="#000" opacity=".3"/><ellipse cx="${bx}" cy="${f1(y)}" rx="18" ry="7.5" fill="${on ? (sw ? K.z : rampAt(K, q)) : shade(K.bgIn, -0.1)}"/><ellipse cx="${bx - 5}" cy="${f1(y - 3)}" rx="7" ry="2.5" fill="#fff" opacity=".55"/>`; } }
    o.t = readout(K, s, 306, 192); return o; }};

/* ================= ACCURACY SHAPES → layers (track red ends → green middle) ================= */
const qTrack = (id, x0, w, y, h) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#E8412C"/><stop offset=".3" stop-color="#FFB13D"/><stop offset=".5" stop-color="#7ED957"/><stop offset=".7" stop-color="#FFB13D"/><stop offset="1" stop-color="#E8412C"/></linearGradient><rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#${id})" opacity=".55"/>`;
const ACC = {
  bar: (s, K, y) => { const x0 = 110, w = 190, o = L(); o.u = `${frameR(K, x0, y, w, 24, 12, 6)}${qTrack('qt' + s.i, x0, w, y, 24)}<rect x="${x0}" y="${y}" width="${w}" height="10" rx="5" fill="url(#gl-h)"/>${[0.25, 0.75].map(q => `<path d="M${x0 + w * q} ${y + 4}v16" stroke="#fff" opacity=".5"/>`).join('')}`;
    o.z = `<rect x="${f1(x0 + w * 0.46)}" y="${y}" width="${f1(w * 0.08)}" height="24" rx="3" fill="${K.z}" filter="url(#bloom)"/>`; o.t = diamond(K, x0 + w * s.a, y + 12); return o; },
  scroll: (s, K, y) => { const x0 = 104, w = 200, o = L(); o.u = `<g filter="url(#ds)"><rect x="${x0}" y="${y}" width="${w}" height="30" fill="${K.paper || '#F3DEB0'}"/></g><rect x="${x0}" y="${y}" width="${w}" height="30" fill="url(#gl-h)" opacity=".5"/><rect x="${x0}" y="${y + 26}" width="${w}" height="4" fill="#000" opacity=".12"/>
      ${[0, w].map(dx => `<ellipse cx="${x0 + dx}" cy="${y + 15}" rx="9" ry="18" fill="${K.paperD || '#C89B5A'}" stroke="${shade(K.paperD || '#C89B5A', -0.4)}" stroke-width="2"/><ellipse cx="${x0 + dx - 2}" cy="${y + 9}" rx="3" ry="6" fill="#fff" opacity=".35"/>`).join('')}`;
    o.z = `<rect x="${f1(x0 + w * 0.46)}" y="${y + 3}" width="${f1(w * 0.08)}" height="24" fill="${K.z}" filter="url(#bloom)"/>`;
    o.t = `<path d="M${f1(x0 + w * s.a + 2)} ${y - 8}v50" stroke="#000" opacity=".3" stroke-width="5" stroke-linecap="round"/><path d="M${f1(x0 + w * s.a)} ${y - 10}v50" stroke="${shade(K.n, -0.3)}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x0 + w * s.a)}" cy="${y - 12}" r="8" fill="url(#ball-${K.key})"/>`; return o; },
  laser: (s, K, y) => { const x0 = 150, w = 150, lx = x0 + w * s.a, o = L(); o.u = `<g filter="url(#ds)"><path d="M${x0 - 10} ${y - 4}h${w + 20}l-12 32h-${w + 20}z" fill="url(#rim-${K.key})"/></g><path d="M${x0 - 4} ${y}h${w + 8}l-8 24h-${w + 8}z" fill="url(#well-${K.key})"/>`;
    o.z = `<rect x="${f1(x0 + w * 0.46)}" y="${y + 3}" width="${f1(w * 0.08)}" height="18" fill="#fff" filter="url(#bloom)"/>`;
    o.t = `${lx - x0 > 1 ? glo(`M${x0} ${y + 12}H${f1(lx)}`, K.n, 6) : ''}${diamond(K, lx, y + 12, 0.9)}`; return o; },
  pendulum: (s, K, y) => { const cx = 230, cy = y + 120, a = 90 + (s.a - 0.5) * 100, [x, yy] = P(cx, cy, 100, a), o = L();
    o.u = `${frameArc(K, cx, cy, 100, 140, 40, 12)}`; o.z = sweetArc(K, cx, cy, 100, 94, 86, 14); o.o = `<g filter="url(#ds)"><path d="M${cx - 38} ${cy + 10}h76l-12 -30h-52z" fill="url(#rim-${K.key})"/></g>`;
    o.d = `<line x1="${cx + 2}" y1="${cy + 3}" x2="${f1(x + 2)}" y2="${f1(yy + 3)}" stroke="#000" opacity=".3" stroke-width="5" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${f1(x)}" y2="${f1(yy)}" stroke="url(#rim-${K.key})" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(yy)}" r="11" fill="url(#ball-${K.key})"/>`; return o; },
  rope: (s, K, y) => { const x0 = 104, w = 200, o = L(); let tw = ''; for(let i = 0; i < 20; i++) tw += `<path d="M${x0 + i * 10} ${y + 23}l8 -16" stroke="#000" stroke-opacity=".3" stroke-width="2"/>`;
    o.u = `<g filter="url(#ds)"><rect x="${x0}" y="${y + 6}" width="${w}" height="18" rx="9" fill="${K.paper || '#C9A26A'}"/></g><rect x="${x0}" y="${y + 6}" width="${w}" height="7" rx="3.5" fill="#fff" opacity=".3"/>${tw}`;
    o.z = `<rect x="${f1(x0 + w * 0.46)}" y="${y + 3}" width="${f1(w * 0.08)}" height="24" rx="4" fill="${K.z}" filter="url(#bloom)"/>`;
    o.t = `<circle cx="${f1(x0 + w * s.a + 1.5)}" cy="${y + 17}" r="13" fill="#000" opacity=".3"/><circle cx="${f1(x0 + w * s.a)}" cy="${y + 15}" r="13" fill="url(#ball-${K.key})"/>`; return o; }};

const pop = (K, g) => `<div style="font:${K.popW || 400} ${K.popS || 2.1}rem ${K.font};color:${g === 'MISS' ? '#C8CEDC' : K.pc[g]};background:linear-gradient(#fff 10%,${g === 'MISS' ? '#C8CEDC' : K.pc[g]} 55%,${g === 'MISS' ? '#8C96AA' : shade(K.pc[g], -0.25)});-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:${K.popStroke || 2.5}px ${K.ink2 || K.ink};text-shadow:0 4px 0 rgba(0,0,0,.3)${K.popGlow ? `,0 0 18px ${K.popGlow}` : ''};${K.popRot ? `transform:rotate(${K.popRot}deg)` : ''}">${(K.words || {})[g] || g}${g === 'PERFECT' && K.emo ? ' ' + K.emo : ''}</div>`;
const PCs = (p, g, o) => ({PERFECT: p, GREAT: g, GOOD: o, MISS: '#C8CEDC'});
const SKINS = [
 {key: 'royal', game: '🏰 Flingdom', name: 'Royal Siege', mood: 'medieval', font: "'Cinzel Decorative'", power: 'tower', acc: 'scroll', bg: 'linear-gradient(#2B3A6E,#46609E 60%,#5E7A3A 61%,#4A6A2C)',
  a: '#3D6FD8', b: '#C8102E', z: '#FFD23F', r: '#8C8C9A', bgIn: '#3A3A48', ink: '#2A2418', ink2: '#2A2418', n: '#C8102E', paper: '#F3DEB0', icon: '🛡️', proj: 'lance', emo: '👑', pc: PCs('#FFD23F', '#7FD1FF', '#E8E8F0'), popS: 1.8, popW: 900,
  words: {PERFECT: 'ROYAL!', GREAT: 'NOBLE!', GOOD: 'SQUIRE', MISS: 'PEASANT'}, d: 'Stone tower fills with royal blue and a red banner climbs the pole. Aim on a parchment scroll. Words: ROYAL / NOBLE / SQUIRE.',
  deco: () => `<path d="M220 26l24 -6v28l-24 6z" fill="#C8102E"/><line x1="220" y1="20" x2="220" y2="80" stroke="#2A2418" stroke-width="3"/><text x="262" y="66" font-size="30">🏰</text>`},
 {key: 'fairway', ramp: ['#2E6BFF', '#9FD3FF', '#FF5A3D'], game: '⛳ Nogshot', name: 'Fairway Arc', mood: 'sport', font: "'Luckiest Guy'", power: 'swing', acc: null, bg: 'linear-gradient(#8FD6FF,#D7F1FF 52%,#7CCB64 53%,#5FB34C)',
  a: '#3D8BFF', b: '#FF3B3B', z: '#FFE066', r: '#FFFFFF', bgIn: '#E8F6FF', ink: '#1F3B2A', n: '#FF3B3B', icon: '⛳', proj: 'ball', emo: '🏌️', pc: PCs('#FFC93C', '#43C57A', '#4AA3FF'), words: {PERFECT: 'PURE!', GREAT: 'SWEET!', GOOD: 'OK', MISS: 'SHANK'},
  d: 'Blue→red swing arc. The ball rides up for power, then swings into the gold impact zone. Words: PURE / SWEET / SHANK.', deco: () => `<path d="M286 40v60" stroke="#fff" stroke-width="3"/><path d="M288 40l22 8-22 8z" fill="#FF3B3B"/>`},
 {key: 'lantern', game: '💡 Taglight', name: 'Lantern Ring', mood: 'night', font: "'Righteous'", power: 'cells', acc: 'laser', bg: 'radial-gradient(circle at 30% 50%,#2A2A6E,#0A0A24 70%)', bulbs: true, n24: 18,
  a: '#FFE066', b: '#FF9A3D', z: '#FF5AF0', r: '#5A5A9E', bgIn: '#1A1A40', ink: '#FFF7D6', n: '#FFB13D', icon: '💡', proj: 'beam', emo: '✨', pc: PCs('#FFE066', '#FFB13D', '#9FD3FF'), popGlow: '#FFE066', ink2: '#3A2A00',
  words: {PERFECT: 'SPOTTED!', GREAT: 'BRIGHT!', GOOD: 'GLOW', MISS: 'DARK'}, d: 'A ring of little bulbs lights up one by one, then a torch beam sweeps for accuracy. Words: SPOTTED / BRIGHT / GLOW.'},
 {key: 'paint', game: '🎨 Paintpult', name: 'Paint Squeeze', mood: 'cute', font: "'Cherry Bomb One'", power: 'tube', acc: 'bar', bg: 'linear-gradient(135deg,#FFF6E8,#FFE3F1)',
  a: '#FF4FA3', b: '#3DB2FF', z: '#FFD23F', r: '#3A3A5A', bgIn: '#FFFFFF', ink: '#3A3A5A', n: '#3DB2FF', icon: '🎨', proj: 'blob', emo: '🎨', pc: PCs('#FF4FA3', '#3DB2FF', '#43C57A'),
  words: {PERFECT: 'SPLAT!', GREAT: 'SPLASH!', GOOD: 'DRIP', MISS: 'SMUDGE'}, d: 'A paint tube squeezes up, with drips and splats around it. Words: SPLAT / SPLASH / DRIP / SMUDGE.',
  deco: () => `<circle cx="250" cy="40" r="16" fill="#FFD23F"/><circle cx="270" cy="58" r="9" fill="#3DB2FF"/><circle cx="232" cy="62" r="6" fill="#43C57A"/><path d="M110 22q10 18 0 30" stroke="#FF4FA3" stroke-width="6" fill="none" stroke-linecap="round"/>`},
 {key: 'fuse', game: '💣 Flingfort', name: 'Cannon Fuse', mood: 'adventure', font: "'Bungee'", power: 'fuse', acc: 'rope', bg: 'linear-gradient(#5A3A22,#7A5232)', thick: 9,
  a: '#2A1A10', b: '#FF6A2A', z: '#FFD23F', r: '#D9B98A', bgIn: '#3A2414', ink: '#1A0F08', n: '#FF9A2A', icon: '💣', proj: 'ball', emo: '💥', pc: PCs('#FFD23F', '#FF9A2A', '#F3DEB0'), paper: '#C9A26A',
  words: {PERFECT: 'KABOOM!', GREAT: 'BOOM!', GOOD: 'POP', MISS: 'FIZZLE'}, d: 'A spark races along a wiggly fuse toward the bomb. Stop it on the gold part of the fuse. Aim on a rope. Words: KABOOM / BOOM / FIZZLE.',
  head: (x, y, s) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="16" fill="#FF9A2A" opacity=".3"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(7 + Math.sin(s.t * 30) * 2)}" fill="#FFE066"/>${[0, 1, 2, 3].map(i => `<path d="M${f1(x)} ${f1(y)}l${f1(Math.cos(s.t * 9 + i * 1.6) * 14)} ${f1(Math.sin(s.t * 9 + i * 1.6) * 14)}" stroke="#FFB13D" stroke-width="2"/>`).join('')}`,
  end: (x, y) => `<circle cx="${x + 18}" cy="${y}" r="20" fill="#1A1A1A"/><circle cx="${x + 11}" cy="${y - 7}" r="5" fill="#fff" opacity=".4"/>`},
 {key: 'rocket', decoAnim: 1, game: '🚀 BlasOff', name: 'Launch Fuel', mood: 'space', font: "'Orbitron'", power: 'tube', acc: 'laser', bg: 'radial-gradient(circle at 70% 20%,#3A2A7A,#0A0A24 70%)', bubbles: true,
  a: '#FF7A2E', b: '#FFE066', z: '#7CFFB2', r: '#C9D2E6', bgIn: '#14183A', ink: '#E8EEFF', n: '#7CFFB2', icon: '🚀', proj: 'rocket', emo: '🚀', pc: PCs('#7CFFB2', '#FFE066', '#9FD3FF'), popGlow: '#7CFFB2', ink2: '#0A0A24', popS: 1.7, popW: 900,
  words: {PERFECT: 'LIFT-OFF!', GREAT: 'ORBIT!', GOOD: 'HOVER', MISS: 'SPUTTER'}, d: 'A fuel tank bubbles up, then a targeting laser locks on. Words: LIFT-OFF / ORBIT / HOVER / SPUTTER.',
  deco: s => Array.from({length: 14}, (_, i) => `<circle cx="${(i * 73) % 320}" cy="${(i * 41) % 120}" r="1.5" fill="#fff" opacity="${f1(0.4 + 0.5 * Math.abs(Math.sin(s.t * 2 + i)))}"/>`).join('')},
 {key: 'scarab', game: '🔺 PyraDive', name: 'Scarab Sun', mood: 'ancient', font: "'Cinzel Decorative'", power: 'orbit', acc: 'scroll', bg: 'linear-gradient(#F7C66B,#E8A14A 55%,#D9A066 56%,#C88A50)', glyphs: '☥𓂀☉𓆣☥𓋹☉𓂀',
  a: '#1FA6A0', b: '#C8102E', z: '#FFF2A8', r: '#8A5A1A', bgIn: '#B57A3A', ink: '#3A2208', n: '#1FA6A0', icon: '🪲', proj: 'scarab', emo: '☀️', pc: PCs('#FFE066', '#1FA6A0', '#F3DEB0'), paper: '#EAD3A0', paperD: '#B88A4A',
  words: {PERFECT: 'PHARAOH!', GREAT: 'GOLDEN!', GOOD: 'SANDY', MISS: 'MUMMY'}, d: 'A sun disc ringed with hieroglyphs while a turquoise scarab orbits. Aim on papyrus. Words: PHARAOH / GOLDEN / SANDY / MUMMY.',
  gem: (x, y) => `<text x="${f1(x)}" y="${f1(y + 8)}" text-anchor="middle" font-size="22">🪲</text>`, core: (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="18" fill="#FFD23F" ${glow('#FFD23F')}/>`},
 {key: 'comic', ramp: ['#FF9A2A', '#FFD43B', '#FFF3A0'], game: '👋 SlaBrall · BrawlBuddies', name: 'Comic Burst', mood: 'loud', font: "'Bungee'", power: 'slant', acc: 'bar', bg: '#FFF3C4 radial-gradient(#F2C94C 1.4px,transparent 1.6px) 0 0/10px 10px',
  a: '#FFD43B', b: '#FF3B3B', z: '#FF3B3B', r: '#1A1A1A', bgIn: '#FFFFFF', ink: '#1A1A1A', n: '#1A1A1A', icon: '🥊', proj: 'glove', emo: '💥', pc: PCs('#FF3B3B', '#FFD43B', '#7CD3FF'), popRot: -6,
  words: {PERFECT: 'CRITICAL!', GREAT: 'WHAM!', GOOD: 'BAP', MISS: 'WHIFF'}, d: 'Slanted ink bar with a pointing glove. A hit explodes in comic letters. Words: CRITICAL / WHAM / BAP / WHIFF.',
  pointer: (x, y) => `<g transform="translate(${f1(x)} ${y})"><path d="M-12 -30h24v14l8 4v16h-40v-16l8-4z" fill="#fff" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round"/><path d="M0 0l-8 10h16z" fill="#1A1A1A"/></g>`},
 {key: 'beat', game: '🥁 BeatCorner', name: 'Beat Bars', mood: 'music', font: "'Righteous'", power: 'eq', acc: 'pendulum', bg: 'radial-gradient(circle at 50% 100%,#5A1E8A,#1A0A30 75%)',
  a: '#B57BFF', b: '#FF4FD8', z: '#2EF2FF', r: '#8A5CFF', bgIn: '#2A1648', ink: '#F4EAFF', n: '#FF4FD8', icon: '🎵', proj: 'note', emo: '🎶', pc: PCs('#2EF2FF', '#FF4FD8', '#B57BFF'), popGlow: '#FF4FD8', ink2: '#1A0A30',
  words: {PERFECT: 'ON BEAT!', GREAT: 'GROOVY!', GOOD: 'CLAP', MISS: 'OFF KEY'}, d: 'Equalizer bars bounce up to power, then a metronome swings for timing. Words: ON BEAT / GROOVY / CLAP / OFF KEY.'},
 {key: 'redline', ramp: ['#3A8BFF', '#E8EEF6', '#FF3030'], game: '🏎️ Turbo', name: 'Redline Tacho', mood: 'speed', font: "'Righteous'", power: 'dial', acc: 'laser', bg: 'linear-gradient(160deg,#1A1A1A,#3A3A3A)', red: true, nums: ['0', '2', '4', '6', '8'],
  a: '#FFFFFF', b: '#E02020', z: '#2EE66B', r: '#C9C9C9', bgIn: '#0A0A0A', ink: '#FFFFFF', n: '#FF3030', icon: '🏁', proj: 'car', emo: '🏁', pc: PCs('#2EE66B', '#FFD23F', '#9FD3FF'), ink2: '#000',
  words: {PERFECT: 'NITRO!', GREAT: 'TURBO!', GOOD: 'CRUISE', MISS: 'STALL'}, d: 'A car rev counter (×1000 rpm) with a red zone. Shift in the green, then nitro for accuracy. Words: NITRO / TURBO / CRUISE / STALL.'},
 {key: 'lab', game: '🔬 Sciencetory', name: 'Lab Flask', mood: 'science', font: "'Fredoka'", power: 'tube', acc: 'bar', bg: 'linear-gradient(#E8FFF6,#BFF2E0)', bubbles: true, bulb: true, popW: 700,
  a: '#2EE6A0', b: '#7B5FE0', z: '#FFD23F', r: '#3A5A6A', bgIn: '#F4FFFB', ink: '#1A3A4A', n: '#7B5FE0', icon: '🧪', proj: 'flask', emo: '⚗️', pc: PCs('#7B5FE0', '#2EB37A', '#3DB2FF'),
  words: {PERFECT: 'EUREKA!', GREAT: 'REACTION!', GOOD: 'FIZZ', MISS: 'OOPS'}, d: 'Bubbling test tube with a bulb at the bottom and beaker marks. Words: EUREKA / REACTION / FIZZ / OOPS.',
  deco: () => `<text x="250" y="60" font-size="30">⚗️</text><text x="200" y="40" font-family="SPThai,Fredoka" font-size="14" fill="#1A3A4A" opacity=".5">H₂O</text>`},
 {key: 'compass', game: '🌍 GeoScout', name: 'Compass Quest', mood: 'explore', font: "'MedievalSharp'", power: 'orbit', acc: 'scroll', bg: 'linear-gradient(#F4E4C0,#E4CC98)', glyphs: 'N·E·S·W·', dash: '2 6',
  a: '#1F7A8C', b: '#C8102E', z: '#FFB13D', r: '#5A3A1A', bgIn: '#E9D7A8', ink: '#3A2410', n: '#C8102E', icon: '🧭', proj: 'pin', emo: '🗺️', pc: PCs('#FFB13D', '#1F7A8C', '#8A5A2A'), paper: '#F8ECCB', paperD: '#C9A26A',
  words: {PERFECT: 'BULLSEYE!', GREAT: 'ON MAP!', GOOD: 'NEARBY', MISS: 'LOST'}, d: 'A compass rose with a red needle orbiting to North, and a treasure-map scroll for aim. Words: BULLSEYE / ON MAP / NEARBY / LOST.',
  core: (cx, cy) => `<path d="M${cx} ${cy - 30}l8 30-8 30-8-30z" fill="#C8102E"/><path d="M${cx - 30} ${cy}l30 -8 30 8-30 8z" fill="#3A2410" opacity=".6"/>`},
 {key: 'naga', game: '🐉 Avateer', name: 'Naga Gold', mood: 'thai', font: "'Cinzel Decorative'", power: 'orbit', acc: 'bar', bg: 'radial-gradient(circle at 50% 45%,#7A1A1A,#2A0808 75%)', glyphs: '❦✿', dash: '10 4',
  a: '#2EB37A', b: '#C8102E', z: '#FFE066', r: '#E8B13D', bgIn: '#4A0E0E', ink: '#FFE9A8', n: '#FFE066', icon: '🐉', proj: 'flame', emo: '🐉', pc: PCs('#FFE066', '#2EB37A', '#FFB3A8'), popGlow: '#E8B13D', ink2: '#3A0A00',
  words: {PERFECT: 'SUPERB!', GREAT: 'BLESSED!', GOOD: 'GOOD', MISS: 'MISS'}, d: 'Thai temple-gold ring with flower curls. A jade Naga pearl orbits. Words: SUPERB / BLESSED.',
  gem: (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="17" fill="#2EB37A" opacity=".3"/><circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#2EB37A" stroke="#FFE066" stroke-width="3"/>`, core: (cx, cy) => `<path d="M${cx} ${cy - 22}q14 12 0 22q-14 12 0 22" stroke="#E8B13D" stroke-width="5" fill="none"/>`},
 {key: 'cheer', ramp: ['#7B5FE0', '#FF3B8A', '#FFD23F'], game: '📣 CheerSquad', name: 'Hype Meter', mood: 'party', font: "'Pacifico'", power: 'swing', acc: 'bar', bg: 'linear-gradient(135deg,#FF8AC2,#FFC56B)',
  a: '#FF3B8A', b: '#7B5FE0', z: '#FFFFFF', r: '#FFFFFF', bgIn: '#FFE3F1', ink: '#5A1A3A', n: '#7B5FE0', icon: '📣', proj: 'pom', emo: '🎉', pc: PCs('#FFFFFF', '#FFE066', '#7B5FE0'), popS: 2, ink2: '#5A1A3A',
  words: {PERFECT: 'Amazing!', GREAT: 'Yay!', GOOD: 'Go!', MISS: 'Aww'}, d: 'A pom-pom swing arc with a crowd hype zone and a sparkly pom ball. Script words: Amazing! / Yay! / Go! / Aww.',
  ball: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})">${Array.from({length: 10}, (_, i) => `<path d="M0 0l${f1(Math.cos(i * 0.63) * 18)} ${f1(Math.sin(i * 0.63) * 18)}" stroke="${i % 2 ? '#FF3B8A' : '#FFE066'}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`},
 {key: 'candy', ramp: ['#B35CFF', '#FF7AC6', '#FFD6EF'], game: '🍬 SweetSwap', name: 'Candy Pop', mood: 'cute', font: "'Cherry Bomb One'", power: 'tube', acc: 'bar', bg: 'radial-gradient(circle at 30% 20%,#FFD6F2,#B98CFF 55%,#7E5BEF)',
  a: '#FF7AC6', b: '#FFB13D', z: '#FFE066', r: '#8A2BE2', bgIn: '#FFFFFF', ink: '#4A1A7A', n: '#FF7AC6', icon: '🍬', proj: 'candy', emo: '🍭', pc: PCs('#FFE066', '#FF7AC6', '#9FD3FF'),
  words: {PERFECT: 'SWEET!', GREAT: 'YUMMY!', GOOD: 'TASTY', MISS: 'SOUR'}, d: 'Glossy jelly tube and a candy stripe bar. Words: SWEET / YUMMY / TASTY / SOUR.'},
 {key: 'core', game: '🤖 CodeRobot', name: 'Energy Core', mood: 'sci-fi', font: "'Orbitron'", power: 'cells', acc: 'laser', bg: 'radial-gradient(circle at 30% 50%,#0D3A55,#06121F 70%)',
  a: '#2EF2FF', b: '#FF2E6E', z: '#FFC93C', r: '#0F3646', bgIn: '#0B2633', ink: '#BFFCFF', n: '#FF2E6E', icon: '🔋', proj: 'bolt', emo: '⚡', pc: PCs('#2EF2FF', '#7CFFB2', '#9FD3FF'), popGlow: '#2EF2FF', ink2: '#06121F', popS: 1.8, popW: 900,
  words: {PERFECT: '100%!', GREAT: 'ONLINE', GOOD: 'BOOT', MISS: 'ERROR'}, d: 'A reactor ring of 24 cells charges up and a laser bar locks on. Words: 100% / ONLINE / BOOT / ERROR.'},
 {key: 'abacus', ramp: ['#C8102E', '#FFB13D', '#7ED957'], game: '🧮 MathQuest', name: 'Abacus Beads', mood: 'learning', font: "'Fredoka'", power: 'stack', acc: 'bar', bg: 'linear-gradient(#FFF8E8,#FCE8C0)', popW: 700,
  a: '#FF6A3D', b: '#3DB2FF', z: '#43C57A', r: '#8A5A2A', bgIn: '#E8D8B8', ink: '#3A2410', n: '#3DB2FF', icon: '🔢', proj: 'num', emo: '➕', pc: PCs('#43C57A', '#3DB2FF', '#FF6A3D'),
  words: {PERFECT: '= 100!', GREAT: '= 90!', GOOD: '= 70', MISS: '≠'}, d: 'Wooden abacus beads slide over one by one. The 9th bead is the gold one. Words: = 100 / = 90 / ≠.'},
 {key: 'cards', game: '🃏 WisDeck', name: 'Card Fan', mood: 'cards', font: "'Righteous'", power: 'stack', acc: 'bar', bg: 'radial-gradient(circle at 50% 50%,#1E7A4A,#0E3A22 75%)', card: true,
  a: '#FFFFFF', b: '#C8102E', z: '#FFD23F', r: '#C9A24A', bgIn: '#155A36', ink: '#1A1A1A', n: '#C8102E', icon: '🃏', proj: 'card', emo: '🂡', pc: PCs('#FFD23F', '#FFFFFF', '#9FD3FF'), ink2: '#0E3A22', popS: 1.5,
  words: {PERFECT: 'ROYAL FLUSH!', GREAT: 'FULL HOUSE', GOOD: 'PAIR', MISS: 'BUST'}, d: 'Cards fan out on green felt. The 9th card is the gold one. Words: ROYAL FLUSH / FULL HOUSE / PAIR / BUST.'},
 {key: 'snake', game: '🐍 Snakize', name: 'Snake Track', mood: 'arcade', font: "'Press Start 2P'", power: 'fuse', acc: 'bar', bg: 'linear-gradient(#9BE584,#6FC45A)', thick: 16, popS: 1.1,
  a: '#2E8A3A', b: '#FFD23F', z: '#FF3B3B', r: '#C9F0B0', bgIn: '#B6EC9E', ink: '#1A3A14', n: '#FFD23F', icon: '🍎', proj: 'snake', emo: '🍎', pc: PCs('#FFD23F', '#FFFFFF', '#C9F0B0'),
  words: {PERFECT: 'CHOMP!', GREAT: 'YUM!', GOOD: 'NIBBLE', MISS: 'HISS'}, d: 'A snake slithers along the track and has to bite the red apple zone. Pixel words: CHOMP / YUM / NIBBLE / HISS.',
  head: (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="#2E8A3A" stroke="#1A3A14" stroke-width="2"/><circle cx="${f1(x + 4)}" cy="${f1(y - 3)}" r="2.5" fill="#fff"/><path d="M${f1(x + 10)} ${f1(y)}l7 -2m-7 2l7 2" stroke="#FF3B3B" stroke-width="2"/>`},
 {key: 'pinball', decoAnim: 1, game: '🎱 Pinball', name: 'Plunger', mood: 'arcade', font: "'Press Start 2P'", power: 'tube', acc: 'bar', bg: 'linear-gradient(160deg,#1A0A3A,#3A0A5A)', popS: 1.1,
  a: '#FF4FD8', b: '#2EF2FF', z: '#FFE066', r: '#C9D2E6', bgIn: '#140A2A', ink: '#F4EAFF', n: '#2EF2FF', icon: '⭐', proj: 'pin', emo: '🌟', pc: PCs('#FFE066', '#2EF2FF', '#FF4FD8'), popGlow: '#FF4FD8', ink2: '#1A0A3A',
  words: {PERFECT: 'JACKPOT!', GREAT: 'BONUS!', GOOD: 'TILT?', MISS: 'DRAIN'}, d: 'A chrome spring plunger pulls back while neon bumper lights flash. Pixel words: JACKPOT / BONUS / DRAIN.',
  deco: s => [0, 1, 2].map(i => `<circle cx="${210 + i * 34}" cy="40" r="12" fill="${Math.floor(s.t * 4 + i) % 3 === 0 ? '#FFE066' : '#3A2A5A'}" stroke="#FF4FD8" stroke-width="3"/>`).join('')},
 {key: 'spirit', game: '👻 Soul Bopper', name: 'Spirit Wisp', mood: 'spooky-cute', font: "'Creepster'", power: 'orbit', acc: 'bar', bg: 'radial-gradient(circle at 50% 40%,#2A1A5A,#0A0618 75%)', glyphs: '·°∘○◦', popS: 2.2,
  a: '#7CFFE0', b: '#B57BFF', z: '#FFE066', r: '#5A3A9E', bgIn: '#1A1036', ink: '#E8FFF8', n: '#7CFFE0', icon: '👻', proj: 'ghost', emo: '👻', pc: PCs('#7CFFE0', '#B57BFF', '#FFE066'), popGlow: '#7CFFE0', ink2: '#0A0618',
  words: {PERFECT: 'BOO-TIFUL!', GREAT: 'SPOOKY!', GOOD: 'EERIE', MISS: 'POOF'}, d: 'Ghost wisps circle a spirit lantern. Wobbly spooky letters: BOO-TIFUL / SPOOKY / EERIE / POOF.',
  gem: (x, y) => `<text x="${f1(x)}" y="${f1(y + 8)}" text-anchor="middle" font-size="22">👻</text>`},
 {key: 'stadium', ramp: ['#C8102E', '#FFB13D', '#7ED957'], game: '🏅 Flingfield', name: 'Stadium Gold', mood: 'sport', font: "'Bungee'", power: 'dial', acc: 'bar', bg: 'linear-gradient(#0E2A5C,#173E80 55%,#1F7A3A 56%,#2E9B4A)', nums: ['0', '25', '50', '75', '100'],
  a: '#FF4D4D', b: '#FFD23F', z: '#2EE66B', r: '#E0A500', bgIn: '#0B1A3A', ink: '#FFE9A8', n: '#FF3B3B', icon: '🏅', proj: 'javelin', emo: '🥇', pc: PCs('#FFD23F', '#C9D2E6', '#E8A15A'), ink2: '#3A2200',
  words: {PERFECT: 'GOLD!', GREAT: 'SILVER!', GOOD: 'BRONZE', MISS: 'FOUL'}, d: 'Broadcast speedometer with a gold bevel and ticks. Medal words: GOLD / SILVER / BRONZE / FOUL.'}];


/* ================= registry ================= */
const REG = {}, ORDER = [], DEFAULTS = {mood: 'custom', font: "'Fredoka'", ink2: '#1A2030', icon: '⭐', proj: 'ball', pc: PCs('#FFD23F', '#43C57A', '#4AA3FF'), words: {}};
let defsHost = null, cssDone = false;
function addSkin(K){ K = Object.assign({}, DEFAULTS, K); K.pc = Object.assign(PCs('#FFD23F', '#43C57A', '#4AA3FF'), K.pc || {}); if(!K.key) throw new Error('skin needs a key'); if(!REG[K.key]) ORDER.push(K.key); REG[K.key] = K;
  if(defsHost) defsHost.insertAdjacentHTML('beforeend', skinDefs(K)); return K; }
function addShape(name, fn, kind){ (kind === 'acc' ? ACC : PWR)[name] = fn; }
SKINS.forEach(addSkin);
const ACC_Y = K => K.power === 'slant' ? 120 : K.power === 'dial' ? 158 : K.power === 'eq' || K.power === 'fuse' ? 14 : K.power === 'orbit' ? 168 : 150;
function layers(key, s){ const K = REG[key] || REG.stadium; s = Object.assign({i: 0, p: 0, a: 0.5, ph: 0, t: 0}, s); const o = Object.assign({u: '', r: '', d: '', z: '', o: '', t: ''}, PWR[K.power](s, K));
  if(K.acc && s.ph >= 1){ const a = ACC[K.acc](s, K, K.acc === 'pendulum' ? 10 : ACC_Y(K)); for(const k in a) o[k] += a[k]; }
  if(K.deco){ if(K.decoAnim) o.d = K.deco(s) + o.d; else o.u = K.deco(s) + o.u; } return o; }
const defs = () => GLOBAL_DEFS + ORDER.map(k => skinDefs(REG[k])).join('');
const CSS = `.gk-L{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;} .gk-Lu,.gk-Lo{will-change:transform;}
  .gk-Lr{will-change:transform;transform-origin:50% 50%;animation:gk-rspin 40s linear infinite;} .gk-Lz{will-change:opacity;animation:gk-zpulse .9s ease-in-out infinite alternate;}
  @keyframes gk-zpulse{from{opacity:.65}to{opacity:1}} @keyframes gk-rspin{to{transform:rotate(360deg)}} @media (prefers-reduced-motion:reduce){.gk-Lr,.gk-Lz{animation:none}}`;
function ensureDOM(){ if(typeof document === 'undefined') return; if(!cssDone){ const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); cssDone = true; }
  if(!defsHost){ const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('width', 0); sv.setAttribute('height', 0); sv.style.position = 'absolute'; sv.setAttribute('aria-hidden', 'true');
    sv.innerHTML = '<defs>' + defs() + '</defs>'; document.body.appendChild(sv); defsHost = sv.firstChild; } }
let uid = 1;
function mount(el, key){ ensureDOM(); const id = 'gk' + (uid++), Ls = {}; ['u', 'r', 'd', 'z', 'o', 't'].forEach(l => { const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('viewBox', '0 0 320 200'); sv.setAttribute('class', 'gk-L gk-L' + l); el.appendChild(sv); Ls[l] = sv; });
  const G = {el, key, last: '', i: id, set(k){ G.key = k; G.last = ''; },
    draw(s){ const st = Object.assign({}, s, {i: id}), o = layers(G.key, st), k = G.key + '|' + (st.ph >= 1 ? 1 : 0);
      if(G.last !== k){ G.last = k; Ls.u.innerHTML = o.u; Ls.r.innerHTML = o.r; Ls.z.innerHTML = o.z; Ls.o.innerHTML = o.o; } Ls.d.innerHTML = o.d; Ls.t.innerHTML = o.t; },
    clear(){ for(const l in Ls) Ls[l].innerHTML = ''; G.last = ''; }, remove(){ for(const l in Ls) Ls[l].remove(); }};
  return G; }
const word = (key, g) => { const K = REG[key] || REG.stadium; return (K.words || {})[g] || g; };
window.GaugeKitSkins = {keys: () => ORDER.slice(), get: k => REG[k], addSkin, addShape, layers, mount, defs, popHTML: (key, g) => pop(REG[key] || REG.stadium, g), word, rampAt, shade, mix, PC, PW, version: 'fl-c1'};
})();
