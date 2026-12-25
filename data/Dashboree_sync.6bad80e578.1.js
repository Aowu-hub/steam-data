
(function(){
'use strict';
if(window.DBS) return;
const DT = 1 / 60, TICK = 60 / 1000, GONE = '\u0001-', INF = '\u0001+I', NINF = '\u0001-I', NAN = '\u0001N';
const AHEAD = 36, MARGIN = 3, LEAD = 18, BURST = 48;   // ticks: how far past the last picture a friend's phone goes · spare time for a press · longest lead · most ticks in one frame
/* what never travels: the drawing's own notes, and big things that never change after the start */
const SKIP = {events: 1, was: 1, acc: 1, key: 1, seed0: 1, bk: 1}, STILL = {maze: ['segs', 'near', 'adj', 'gof', 'best', 'ents'], tower: ['crates']};
const skipOf = S => Object.assign({}, SKIP, Object.fromEntries((STILL[S.key] || []).map(k => [k, 1])));
const isObj = v => v !== null && typeof v === 'object', typed = v => ArrayBuffer.isView(v), isSet = v => Object.prototype.toString.call(v) === '[object Set]', list = v => Array.isArray(v) || typed(v);
const num = v => Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : v === Infinity ? INF : v === -Infinity ? NINF : NAN;
const val = v => v === INF ? Infinity : v === NINF ? -Infinity : v === NAN ? NaN : v;

/* ---------- pack: only what differs from the start ---------- */
function full(v){
  if(typeof v === 'number') return num(v);
  if(!isObj(v)) return v;
  if(isSet(v)) return {$S: [...v].map(full)};
  if(typed(v)) return {$T: Array.from(v)};
  if(Array.isArray(v)) return Array.from(v, x => x === undefined ? GONE : full(x));
  const o = {}; for(const k in v) if(typeof v[k] !== 'function' && v[k] !== undefined) o[k] = full(v[k]);
  return o; }
function pack(v, b, skip){   // → undefined = the same as at the start
  if(typeof v === 'function') return undefined;
  if(typeof v === 'number'){ const n = num(v); return typeof b === 'number' && num(b) === n ? undefined : n; }
  if(v === undefined) return b === undefined ? undefined : GONE;
  if(!isObj(v)) return v === b ? undefined : v;
  if(!isObj(b) || list(v) !== list(b) || isSet(v) !== isSet(b)) return full(v);
  if(isSet(v)) return v.size === b.size && [...v].every(x => b.has(x)) ? undefined : full(v);
  const d = {}; let n = 0;
  if(list(v)){ for(let i = 0; i < v.length; i++){ const x = i < b.length ? pack(v[i], b[i]) : v[i] === undefined ? GONE : full(v[i]); if(x !== undefined){ d[i] = x; n++; } } return n || v.length !== b.length ? {'#': v.length, d} : undefined; }
  for(const k in v){ if(skip && skip[k]) continue; const x = pack(v[k], b[k]); if(x !== undefined){ d[k] = x; n++; } }
  for(const k in b) if(!(k in v) && !(skip && skip[k])){ d[k] = GONE; n++; }
  return n ? d : undefined; }

/* ---------- put: a picture into the station on this phone. The same objects stay (the 3D view holds on to them), one object is never used for two places ---------- */
let used = null;
const keep = (t, ok) => { if(!isObj(t) || used.has(t) || !ok(t)) return null; used.add(t); return t; };
const plain = t => !list(t) && !isSet(t), arr = t => Array.isArray(t);
function byId(t, d){ const m = new Map(); if(t && d.length && isObj(d[0]) && d[0].id != null) t.forEach(x => { if(isObj(x) && x.id != null) m.set(x.id, x); }); return m; }
function fromFull(t, d){
  if(!isObj(d)) return d === GONE ? undefined : val(d);
  if(d.$S){ const s = keep(t, isSet) || new Set(); s.clear(); d.$S.forEach(x => s.add(val(x))); return s; }
  if(d.$T){ const a = keep(t, x => typed(x) && x.length === d.$T.length) || d.$T.slice(); for(let i = 0; i < d.$T.length; i++) a[i] = val(d.$T[i]); return a; }
  if(Array.isArray(d)){ const a = keep(t, arr) || [], m = byId(a, d), old = a.slice(); a.length = d.length; for(let i = 0; i < d.length; i++) a[i] = fromFull(m.size ? m.get(d[i].id) : old[i], d[i]); return a; }
  const o = keep(t, plain) || {}; for(const k in o) if(!(k in d) && typeof o[k] !== 'function') delete o[k]; for(const k in d) o[k] = fromFull(o[k], d[k]); return o; }
function put(t, b, d, skip){
  if(d === GONE) return undefined;
  if(d !== undefined && !isObj(d)) return val(d);
  if(!isObj(b) || isSet(b)) return d !== undefined ? fromFull(t, d) : isSet(b) ? (() => { const s = keep(t, isSet) || new Set(); s.clear(); b.forEach(x => s.add(x)); return s; })() : b;
  if(list(b)){ if(d !== undefined && !('#' in d)) return fromFull(t, d); const n = d ? d['#'] : b.length, D = d ? d.d : {}, T = typed(b);
    const a = keep(t, T ? x => typed(x) && x.length === n : arr) || (T ? new b.constructor(n) : []), old = T ? a : a.slice(); if(!T) a.length = n;
    for(let i = 0; i < n; i++) a[i] = i < b.length ? put(old[i], b[i], D[i]) : fromFull(old[i], D[i]); return a; }
  if(Array.isArray(d) || d && (d.$S || d.$T)) return fromFull(t, d);
  const o = keep(t, plain) || {}, D = d || {};
  for(const k in o) if(!(k in b) && !(k in D) && !(skip && skip[k]) && typeof o[k] !== 'function') delete o[k];
  for(const k in b){ if(skip && skip[k]) continue; const x = put(o[k], b[k], D[k]); if(D[k] === GONE) delete o[k]; else o[k] = x; }
  for(const k in D) if(!(k in b)) o[k] = fromFull(o[k], D[k]);
  return o; }
function copy(v){ if(!isObj(v)) return v; if(isSet(v)) return new Set(v); if(typed(v)) return v.slice(); if(Array.isArray(v)) return v.map(copy); const o = {}; for(const k in v) if(typeof v[k] !== 'function') o[k] = copy(v[k]); return o; }
const base = S => { const sk = skipOf(S), o = {}; for(const k in S) if(!sk[k] && typeof S[k] !== 'function') o[k] = copy(S[k]); return o; };
const dice = S => [S.R && S.R.at ? S.R.at() : 0, S.tR && S.tR.at ? S.tR.at() : 0];
const picture = (S, B) => ({R: dice(S), p: pack(S, B, skipOf(S)) || {}});
function show(S, B, d){ used = new Set(); put(S, B, d.p, skipOf(S)); used = null; if(S.R && S.R.at) S.R.at(d.R[0]); if(S.tR && S.tR.at) S.tR.at(d.R[1]); S.events = []; S.was = null; S.acc = 0; }

/* ---------- one press: a stick, a button, or the 🧭 maze's flower lock ---------- */
const RAW = {};   // the stations' own input(), kept while a friend's phone listens in
const rawIn = k => RAW[k] || DBE.ST[k].input;
const FLAGS = ['jump', 'slide', 'hop', 'act', 'cross', 'help'];
function clean(o){ const r = {}, f = v => Number.isFinite(v) ? DBE.clamp(v, -1, 1) : 0; if(!isObj(o)) return r;
  ['mx', 'mz', 'sx', 'sy'].forEach(k => { if(k in o) r[k] = f(o[k]); }); FLAGS.forEach(k => { if(o[k]) r[k] = true; });
  if('adir' in o) r.adir = Array.isArray(o.adir) ? [+o.adir[0] || 0, +o.adir[1] || 0] : null;
  if('aim' in o) r.aim = typeof o.aim === 'boolean' ? o.aim : o.aim | 0; if('grab' in o) r.grab = !!o.grab; if(o.tap) r.tap = o.tap === 'R' ? 'R' : 'L'; if(o.lane) r.lane = o.lane > 0 ? 1 : -1;
  if('tease' in o) r.tease = o.tease | 0; if('read' in o) r.read = !!o.read; if(Array.isArray(o.lock)) r.lock = [o.lock[0] | 0, o.lock[1] | 0]; return r; }
function act(S, i, o){ const P = S.run[i]; if(!P) return;
  if('read' in o){ if(S.key !== 'maze') return; if(!o.read) P.solving = 0; else { const k = DBE.ST.maze.lockNear(S, i); if(k >= 0){ P.solving = 1e9; P.ix = P.iz = 0; S.events.push({type: 'solve', i, k}); } } return; }
  if(o.lock){ if(S.key === 'maze' && DBE.ST.maze.lockNear(S, i) === o.lock[0]) (RAW.unlock || DBE.ST.maze.unlock)(S, i, o.lock[0], o.lock[1]); return; }
  if('tease' in o){ if(DBE.canTease(S, i)) DBE.tease(S, i, o.tease); return; }
  rawIn(S.key)(S, i, o); }
function tick(S){ DBE.mark(S); DBE.tick(S, DT); }

/* ================= THE HOST'S STATION ================= */
function host(S){ const H = {S, n: 0, base: base(S), q: {}, got: {}};   // q = presses waiting for their tick · got = the last press used, per runner
  S.feed = () => { for(const i in H.q){ const L = H.q[i]; while(L.length && (L[0].k <= H.n || L[0].k > H.n + 90)){ const e = L.shift(); H.got[i] = e.q; if(!S.bots[i]) act(S, +i, e.o); } } H.n++; };   // called by DBE.step before every tick
  H.press = (i, L) => { if(!Array.isArray(L)) return; const Q = H.q[i] = H.q[i] || []; L.forEach(e => { if(!isObj(e) || !(e.q > (Q.length ? Q[Q.length - 1].q : H.got[i] || 0))) return; Q.push({q: e.q, k: e.k | 0, o: clean(e.o)}); }); };
  H.fresh = i => { H.q[i] = []; H.got[i] = 0; };   // that phone starts counting its presses again
  H.picture = () => Object.assign({n: H.n}, picture(S, H.base));
  return H; }

/* ================= A FRIEND'S STATION ================= */
function friend(S, me){ const F = {S, me, n: 0, base: base(S), log: [], q: 0, done: 0, pic: null, last: -1, off: null, rtt: 0, busy: false, err: []};
  F.press = o => { o = clean(o); const e = {q: ++F.q, k: F.n, o}; F.log.push(e); if(F.log.length > 240) F.log.shift(); F.done = F.q; const n0 = S.events.length; act(S, me, o); return S.events.splice(n0); };   // → what it did at once (the sound of my own jump does not wait for the host)
  F.take = (d, now) => { if(d.n <= F.last && !d.again) return; F.ack = d.ak || 0; const at = d.n - now * TICK;   // off = the host's tick at my time 0, by the fastest trip so far
    F.off = F.off == null || d.again || Math.abs(at - F.off) > 45 ? at : at > F.off ? at : F.off + (at - F.off) * 0.08; F.last = d.n; F.pic = d; F.at = now; };
  F.trip = ms => { F.rtt = !F.rtt ? ms : ms > F.rtt ? F.rtt + (ms - F.rtt) * 0.5 : F.rtt + (ms - F.rtt) * 0.08; };
  const want = now => F.off == null ? null : Math.min(F.off + now * TICK + Math.min(LEAD, F.rtt * TICK + MARGIN), F.last + AHEAD);
  const run = to => { let g = 0; while(F.n < to && g++ < BURST && !S.over){ for(const e of F.log) if(e.q > F.done && e.k <= F.n){ F.done = e.q; act(S, me, e.o); } tick(S); F.n++; S.events = []; } if(F.n < to) F.n = S.over ? to : F.n; };
  F.frame = (now, dt, where) => { let w = want(now); if(w == null){ F.free = F.last < 0 ? (F.free || 0) + dt * 60 : F.n; w = Math.min(F.free, F.last < 0 ? AHEAD : F.n); }   // no picture yet: the first moments run by themselves
    const to = Math.floor(w); if(to > F.n) run(to);
    if(F.pic){ const d = F.pic, was = where ? where() : null; F.pic = null; F.log = F.log.filter(e => e.q > (d.ak || 0)); show(S, F.base, d); F.n = d.n; F.done = d.ak || 0; run(Math.max(to, d.n));
      for(const e of F.log) if(e.q > F.done && e.k <= F.n){ F.done = e.q; act(S, me, e.o); } S.events = [];
      if(was){ const is = where(); is.forEach((p, i) => { const E = F.err[i] || (F.err[i] = [0, 0, 0]), a = was[i]; for(let c = 0; c < 3; c++) E[c] += a[c] - p[c]; if(!(Math.hypot(E[0], E[1], E[2]) < 1.4)) E[0] = E[1] = E[2] = 0; }); } }
    S.acc = DBE.clamp(w - F.n, 0, 0.999) * DT; const k = Math.exp(-dt * 11); F.err.forEach(E => { E[0] *= k; E[1] *= k; E[2] *= k; }); };
  F.stale = now => F.off != null && now - F.at > 700;
  return F; }

window.DBS = {V: 'lk-db2', pack, put, base, copy, picture, show, act, clean, host, friend, RAW, skipOf, tick};
if(window.GameParts) GameParts.loaded('Dashboree_sync', 'lk-db2');
})();
