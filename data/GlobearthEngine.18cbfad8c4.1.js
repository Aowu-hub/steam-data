
(function(){
'use strict';
const VERSION = 'ge-r0', D = Math.PI / 180;
const LEVELS = [{k: 'basic', name: 'Basic', em: '🌱'}, {k: 'junior', name: 'Junior', em: '🐣'}, {k: 'intermediate', name: 'Intermediate', em: '🔦'}, {k: 'hard', name: 'Hard', em: '⚡'}, {k: 'extreme', name: 'Extreme', em: '🌋'}, {k: 'hardcore', name: 'Hardcore', em: '💀'}];
const metres = g => g >= 128 ? (g - 128) / 127 * 6400 : -(127 - g) / 127 * 8000;
function km(a, b, c, d){ const p = a * D, q = c * D, s = Math.sin((q - p) / 2), t = Math.sin((d - b) * D / 2), h = Math.min(1, Math.max(0, s * s + Math.cos(p) * Math.cos(q) * t * t)); return 2 * 6371 * Math.asin(Math.sqrt(h)); }
const temp = (lat, elev) => 27 - 0.0074 * lat * lat - Math.max(0, elev) * 0.0065;
function biome(lat, elev, rain){ const t = temp(lat, elev), A = Math.abs(lat), dry = A <= 40 ? 0.2 : A >= 60 ? 0.12 : 0.2 - 0.08 * (A - 40) / 20;
  if(t < -14) return 'ice'; if(t < -6) return 'tundra';
  if(t >= 15) return rain >= 0.66 ? 'rainforest' : rain >= 0.3 ? 'savanna' : rain >= 0.2 ? 'grassland' : 'desert';
  if(t >= 4) return rain >= 0.36 ? 'temperate_forest' : rain >= 0.15 ? 'grassland' : 'desert';
  return rain < dry ? 'desert' : 'cold_forest'; }
const rank = k => LEVELS.findIndex(l => l.k === k);
const atLevel = (places, level, mode) => { const r = typeof level === 'number' ? level : rank(level); return places.filter(p => rank(p.level) <= r && (!mode || p.modes.includes(mode))); };
window.GlobearthEngine = {VERSION, LEVELS, metres, km, temp, biome, atLevel};
})();
