
/* 🎯 av-mark1 — Avateer's own circle and path line in the 3D world, drawn by the shared set (MarkKit, 🎇 VFX chat). Before this, the 3D world showed no circle at all: the old one was only painted on the 2.5D map.
   Each island wears its own craft, the same one everywhere on that island:
     🌿 Island 1  a leafy garland with jasmine buds (Grandma Noi's garden)   🌸 Island 2  a ring of cherry petals, and the petal trail from Hana's map
     const M = AvMarks.make({T, scene, isle, TX, TZ, hAt, sea})
     M.reach({x, y, r, who} | null)   the thing the ✋ button would use now (map cells; r = metres)
     M.walk(path, i, {x, y})          the way you tapped: petals lie still on the ground and you walk them up · null = gone
     M.tap(x, y, ok)                  ok = the end of the way · false = no way there (a quiet red circle)
     M.quiet(true)                    talks and scenes: everything hides · M.step(dt) every frame · M.info() for tests
   Cost: 1 draw for each mark that shows, at most 4. */
window.AvMarks = (() => {
const STYLE = {il1: {ring: 'vine', line: 'vine', col: '#F2A900', w: 0.34}, il2: {ring: 'petals', line: 'petals', col: '#FF5795', w: 0.36}}, NO = '#E2432F';
const GAP = 0.3, FAR = 22;   /* metres between two points of the way · the longest way that is drawn */
function make(o){ const MK = window.MarkKit; if(!MK || !MK.three) return null;
  const {T, scene, TX, TZ, hAt} = o, S = STYLE[o.isle] || STYLE.il1, sea = o.sea == null ? -9 : o.sea, M = MK.three(T, scene);
  const near = M.ring(S.ring, {col: S.col, r: 0.5, on: 'light', bold: 1.9}), end = M.ring(S.ring, {col: S.col, r: 0.36, calm: true, on: 'light', bold: 1.9}), no = M.ring('plain', {col: NO, r: 0.36, on: 'light', bold: 1.9}), way = M.line(S.line, {col: S.col, w: S.w, calm: true, on: 'light', fade: [0, 0.1], max: 128});
  const h = (x, y) => Math.max(hAt(x, y), sea + 0.02);
  /* a circle lies on the ground: it leans with a slope, and on a step it lies on the higher side */
  function lay(R, x, y, r){ const d = r / o.S, a = h(x + d, y), b = h(x - d, y), c = h(x, y + d), e = h(x, y - d), m = h(x, y), hi = Math.max(a, b, c, e, m), lo = Math.min(a, b, c, e, m);
    if(hi - lo < 0.5 * r && Math.abs(a + b - 2 * m) < 0.05 && Math.abs(c + e - 2 * m) < 0.05){ R.tilt(b - a, 2 * r, e - c); R.at(TX(x), m + 0.02, TZ(y)); } else { R.tilt(0, 1, 0); R.at(TX(x), (hi - m < 0.3 ? hi : m) + 0.02, TZ(y)); } }
  let key = null, kx = 0, ky = 0, kr = 0, path = null, pts = [], from = -1, hush = false, noT = 0, want = false, going = false;
  /* the way once, as points on the ground from its END back to you: the petals keep their place while you walk */
  function cut(p){ pts = []; const q = p.slice().reverse(); let L = 0; for(let i = 0; i < q.length - 1; i++){ const A = q[i], B = q[i + 1], dx = (B.x - A.x) * o.S, dy = (B.y - A.y) * o.S, d = Math.hypot(dx, dy), n = Math.max(1, Math.round(d / GAP)); for(let k = 0; k < n; k++) pts.push({x: A.x + (B.x - A.x) * k / n, y: A.y + (B.y - A.y) * k / n, i: q.length - 1 - i, d: L + d * k / n}); L += d; } const Z = q[q.length - 1]; pts.push({x: Z.x, y: Z.y, i: 0, d: L}); pts.forEach(v => { v.h = h(v.x, v.y); }); }
  const api = {style: S, kit: M,
    reach(t){ want = !!t; if(!t){ near.show(false); key = null; return; } const r = t.r || 0.5, same = key === t.who; if(!same){ near.show(false); key = t.who; } if(!same || Math.hypot(t.x - kx, t.y - ky) > 0.02 || r !== kr){ kx = t.x; ky = t.y; kr = near.r = r; lay(near, kx, ky, r); } if(!hush) near.show(); },
    walk(p, i, me){ if(!p || p.length < 2){ if(path){ path = null; from = -1; going = false; way.show(false); end.show(false); } return; }
      if(p !== path){ path = p; from = -1; cut(p); const e = pts[0]; end.show(false); lay(end, e.x, e.y, end.r); going = true; no.show(false); noT = 0; }
      let n = pts.length - 1; while(n > 0 && pts[n].i < i) n--;   /* the part you have walked is gone */ let best = n, bd = 1e9; for(let k = n; k >= 0 && pts[k].i <= i + 1; k--){ const d = Math.hypot(pts[k].x - me.x, pts[k].y - me.y); if(d < bd){ bd = d; best = k; } }
      if(best !== from){ from = best; let a = 0; while(a < best && (pts[a].d < end.r * 1.25 || pts[best].d - pts[a].d > FAR)) a++; const q = pts.slice(a, best); if(q.length > 1) way.path(q.map(v => [TX(v.x), v.h + 0.03, TZ(v.y)])); going = q.length > 3; }
      if(!hush){ way.show(going); end.show(); } },
    tap(x, y, ok){ if(ok !== false) return; lay(no, x, y, no.r); no.show(false); if(!hush) no.show(); noT = 0.9; },
    quiet(v){ v = !!v; if(v === hush) return; hush = v; if(v) [near, end, no, way].forEach(m => m.show(false)); },
    step(dt){ if(noT > 0 && (noT -= dt) <= 0) no.show(false); M.step(dt); },
    info: () => ({ring: S.ring, line: S.line, reach: want ? key : null, walking: !!path, left: path ? from : 0, hush, no: noT > 0, seen: [near, end, no, way].map(m => m.obj.visible)}), dispose(){ M.dispose(); }};
  return api; }
return {make, STYLE, version: 'av-mark1'};
})();
