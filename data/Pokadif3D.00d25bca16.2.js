
/* 🧱🧊 WORLD PICTURES IN THE GAME (moved here from Pokadif.html in pk-8b) — two kinds share one flow: 🧱 'iso' = 2.5D islands (part Pokadif_iso → PKISO) and 🧊 'w3d' = 3D World (PK3D above).
   Same calls on both: kits · want(level, n, {still}) · has · take · paint · dress. 🎲 Mix: a flat picture, then often a world one (🧱 and 🧊 take turns, never two worlds in a row) — it is built in the
   background while the picture before it is played; not ready in time → a flat picture, no wait. House 🧱 / 🧊: every picture; one that isn't ready holds the clock and shows the building card.
   Kits come only when such a picture is on its way; a kit that can't load → 🎲 Mix pictures. */
const PK_ISO_PART = 'Pokadif_iso', PK_ISO_MODES = ['spot', 'blink', 'arcade', 'race'], PK_WORLDS = {iso: {name: '🧱 The 2.5D world', wait: '🧱 Building a 2.5D island…', bits: '🟥🟨🟦'}, w3d: {name: '🧊 The 3D world', wait: '🧊 Building a 3D place…', bits: '🌳🏠🐸'}};
const pkWorldOf = k => k === 'w3d' ? window.PK3D : window.PKISO, pkWorld = sc => sc.w3 ? window.PK3D : window.PKISO;   // the engine of a house / of a picture
function pkIsoMode(){ return PK_ISO_MODES.indexOf(G && G.mode ? G.mode : SET.mode) >= 0; }
function pkIsoN(){ return G && G.A ? G.A.n : 0; }
function pkIsoLoad(k){ if(pkWorldOf(k)) return Promise.resolve(true); if(typeof GameParts === 'undefined') return Promise.resolve(false); return GameParts.need(PK_ISO_PART).then(ok => !!(ok && window.PKISO)); }
function pkIsoPrefetch(k){ k = k || SET.house; if(!PK_WORLDS[k]) return; pkIsoLoad(k).then(ok => { if(ok) pkWorldOf(k).kits(); }); }
function pkIsoAhead(k){ if(!G) return; k = k || 'iso'; const G0 = G, lv = G.level, n = pkIsoN(); pkIsoLoad(k).then(ok => { if(ok && G === G0 && !G.over) pkWorldOf(k).want(lv, n).then(sc => { if(!sc && G === G0 && G.isoWant === k) G.isoWant = false; }); }); }
function pkIsoPick(theme){
  if(!G || !pkIsoMode() || G.mode === 'detective' || (theme !== 'mix' && !PK_WORLDS[theme])) return null;
  const n = pkIsoN(), take = k => { const E = pkWorldOf(k); return E ? E.take(G.level, n) : null; }; let sc = null;
  if(theme !== 'mix'){ sc = take(theme); if(!G.isoFail) pkIsoAhead(theme); G.isoLast = !!sc; return sc; }
  if(G.isoWant) sc = take(G.isoWant);
  if(sc) G.isoWant = false;
  else if(!G.isoWant && !G.isoLast && !G.isoFail && Math.random() < 0.5){ G.isoWant = G.isoKind = G.isoKind ? (G.isoKind === 'w3d' ? 'iso' : 'w3d') : Math.random() < 0.5 ? 'iso' : 'w3d'; pkIsoAhead(G.isoWant); }   // the NEXT picture will be a world one
  G.isoLast = !!sc; return sc; }
/* hold this picture until its world is built (clock stopped, "Building…" card) */
function pkIsoGate(fn){ const k = SET.house;
  if(!G || G.isoHold || !PK_WORLDS[k] || !pkIsoMode() || G.isoFail) return false;
  const n = pkIsoN(), E = () => pkWorldOf(k), up = () => !!(E() && E().ready()); if(E() && E().has(G.level, n)) return false;
  const G0 = G; G.isoHold = true; G.busy = true; pkIsoWaitCard(true, k);
  pkIsoLoad(k).then(ok => ok ? E().want(G0.level, n, {still: true}) : null).then(sc => sc || !up() ? sc : E().want(G0.level, n, {still: true})).then(sc => {   // a world that gave up → one more try · 🎬 pk-7m1: a quick STILL island (never a wait for a moving one)
    pkIsoWaitCard(false); if(G !== G0 || G.over) return;
    if(!sc && !up()){ G.isoFail = true; UISound.play('error'); UI.toast(PK_WORLDS[k].name + ' did not load — playing 🎲 Mix pictures instead', 'err'); }
    fn(); if(G === G0) G.isoHold = false; });
  return true; }
function pkIsoWaitCard(on, k){ let e = $('pkiso-wait'); if(!on){ if(e) e.remove(); return; } if(e) return; const bd = $('board') || document.body, w = PK_WORLDS[k || 'iso'];
  e = document.createElement('div'); e.id = 'pkiso-wait'; e.className = 'pkiso-wait'; e.setAttribute('role', 'status');
  e.innerHTML = '<div class="pw-bricks">' + Array.from(w.bits).map(b => '<i>' + b + '</i>').join('') + '</div><b>' + w.wait + '</b><span>houses · trees · little friends</span>'; bd.appendChild(e); }
