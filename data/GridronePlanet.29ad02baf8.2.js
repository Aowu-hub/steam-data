
(function(){
const SEL = '#8b5cf6';   /* 🎯 violet ring, picked against the sea + sand (like 🧊 K.selFor) */
const CAP = '🌐 Latitude lines are <b>rings</b> — smaller near the poles. Longitude lines all <b>meet at the poles</b>.<br>Drag to spin · tap a place (or pinch in) to fly there.';
let g = null;
const K = () => window.GlobeKit;
/* ⏳ 3d-load2: three.js here → true. Its two files are the two parts of the number. The address of the second one comes from the page's own import map */
let have = false, waiting = null;
const why = k => Object.assign(new Error('planet: ' + k), {[k]: true});
function coreUrl(){ try { const u = JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports.three, c = u.replace('three.module', 'three.core'); return c === u ? '' : c; } catch(e){ return ''; } }
function hold3d(on){ try { if(G && typeof setPaused === 'function') setPaused(on, 'load3d'); } catch(e){} }   /* G = the page's own mission (a top-level let) */
function ready(){ if(have) return Promise.resolve(); if(waiting) return waiting;
  const L = window.ThreeLoad, core = coreUrl(), all = import('three'), first = core ? import(core).catch(() => {}) : null; let j = null, over = false; hold3d(true);
  return waiting = new Promise((ok, no) => {
    const end = e => { if(over) return; over = true; clearTimeout(t); waiting = null; hold3d(false); if(e) no(e); else ok(); };
    const t = setTimeout(() => { if(over || !L) return; j = L.open({kind: ['🛸'], back: () => end(why('back')), backSay: '◀ Back to the map'}); if(first) L.part(j, 'core', first); L.part(j, 'three', all); }, 250);
    all.then(async () => { have = true; if(over) return; clearTimeout(t); if(j) await L.done(j); end(); }, () => { if(j) L.close(j); end(why('net')); }); }); }
(function(){ const k = K(), open0 = k && k.open; if(!open0 || !window.ThreeLoad) return; k.open = o => k.isOpen() || !hasGL() ? open0(o) : ready().then(() => open0(o)); })();   /* on this page only: the shared GlobeKit file stays as it is */
function hasGL(){ return !!(window.WebGLRenderingContext); }
function moonNote(o){ const N = (o.moon && o.moon.note) || {}; if(g) g.caption('<b>' + (N.n || '🚀 Moon Base') + '</b> — ' + (N.fact || '') + (N.mira ? '<br><i>“' + N.mira + '”</i>' : ''), 'gd-planet-cap moon'); }
function open(o){ if(!K()) return Promise.reject(new Error('no GlobeKit'));
  return K().open({host: o.host, tex: o.tex, cLat: o.cLat, cLon: o.cLon, span: o.span, start: 'flat', cls: 'gd-planet', capClass: 'gd-planet-cap', caption: CAP, sel: SEL,
      movers: o.movers, pins: o.pins, pinTap: false,
      moon: o.moon && o.moon.tex ? {tex: o.moon.tex, onTap: () => moonNote(o)} : null,   /* 🚀 gd-r4b: the 🧳 Moon Base */
      onTap: (lat, lon) => { if(o.onPick) o.onPick(lat, lon); K().close(Math.max(-80, Math.min(80, lat)), lon); },   /* tap a place = Pip flies there */
      onZoomIn: () => K().close(), onClose: (lat, lon) => { g = null; if(o.onClose) o.onClose(lat, lon); }})
    .then(x => { if(!x) throw new Error('no WebGL'); g = x; return x; }); }
window.GridronePlanet = {open, close: (lat, lon) => K() && K().close(lat, lon), isOpen: () => !!(K() && K().isOpen()), state: () => K() ? K().state() : null,
  hold: k => K() && K().hold(k), front: () => K() && K().front(), pickAt: (x, y) => K() && K().pickAt(x, y), moon: () => K() ? K().moonPos() : null, moonTap: () => K() && K().moonTap(),
  SEL, VERSION: '3d-load2'};
})();
