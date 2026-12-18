
(function(){
const SEL = '#8b5cf6';   /* 🎯 violet ring, picked against the sea + sand (like 🧊 K.selFor) */
const CAP = '🌐 Latitude lines are <b>rings</b> — smaller near the poles. Longitude lines all <b>meet at the poles</b>.<br>Drag to spin · tap a place (or pinch in) to fly there.';
let g = null;
const K = () => window.GlobeKit;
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
  SEL, VERSION: 'gk-0c'};
})();
