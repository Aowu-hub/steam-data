
(function(){
const MAG = '<i class="m3-mag"><svg viewBox="0 0 20 20" fill="none" stroke="#3A2810" stroke-width="2.6" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.2" fill="#FFF9E8"/><path d="M12.6 12.6 17 17"/></svg></i>';
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');
const say = s => { s = Math.floor(s); const m = Math.floor(s / 60), r = s % 60, p = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return m ? p(m, 'minute') + (r ? ' ' + p(r, 'second') : '') : p(r, 'second'); };
function lights(E, lv, secs){ const p = E.par(lv), n = E.rating(lv, secs); return {n, until: n === 3 ? p : n === 2 ? Math.floor(p * 1.8) : 0}; }
/* the marks as they look on the map (drawMap in Maze3DView) */
const ic = s => '<svg viewBox="0 0 20 20">' + s + '</svg>', sq = (c, x) => ic('<rect x="3" y="3" width="14" height="14" fill="' + c + '"/>' + (x || ''));
const IC = {me: ic('<path d="M10 2 17 17 10 13.5 3 17Z" fill="#D63A2F" stroke="#FFF6E0"/>'), path: ic('<path d="M2 15H10V5H18" fill="none" stroke="#E26A2C" stroke-width="3" stroke-linejoin="round"/>'), fog: sq('#B39A6C'),
  tun: sq('rgba(62,142,65,.55)'), rock: sq('#7E7264'), spike: ic('<path d="M4 4 16 16M16 4 4 16" stroke="#7A7468" stroke-width="2.6"/>'), gate: ic('<path d="M2 10H18" stroke="#4A4F57" stroke-width="4.5"/>'),
  key: ic('<circle cx="10" cy="10" r="5.5" fill="#E0473A" stroke="#FFF6E0" stroke-width="1.5"/>'), door: sq('#E0473A'), brook: ic('<path d="M2 10H18" stroke="#E8D8B0" stroke-width="7"/><path d="M2 10H18" stroke="#3E8FC4" stroke-width="4.5"/>'),
  log: ic('<path d="M3 10H17" stroke="#7A4A22" stroke-width="6" stroke-linecap="round"/><path d="M4 9H16" stroke="#C08A52" stroke-width="1.8" stroke-linecap="round"/>'), crawl: ic('<path d="M3 17V11A7 7 0 0 1 17 11V17" fill="#3A2810" stroke="#A8743C" stroke-width="2.6"/>'),
  peek: ic('<path d="M6 2V18M14 2V18M6 6H14M6 10H14M6 14H14" stroke="#B7791F" stroke-width="2.2" fill="none"/>')};
function legend(lv, r, E){
  const s = c => r.seen.has(c), any = a => (a || []).some(x => s(x.c != null ? x.c : x)), out = [[IC.me, 'You'], [IC.path, 'Where you walked']], em = e => '<em>' + e + '</em>', add = (on, i, t) => { if(on) out.push([i, t]); };
  add(r.seen.size < lv.n * lv.n, IC.fog, 'Not seen yet'); add(1, em('🧭'), 'Start'); add(s(lv.goal), em('🚩'), 'Way out');
  add(any(lv.towers), em('🗼'), 'Tower to climb'); add(any(lv.stars), em('⭐'), 'Star'); add(any(lv.keys), IC.key, 'Key'); add(any(lv.doors), IC.door, 'Locked door'); add(any(lv.flags), em('⛳'), 'Flag to touch');
  add(any(lv.logs), IC.log, 'Jump over'); add(any(lv.crawls), IC.crawl, 'Crawl through'); add(any(lv.peeks), IC.peek, 'Climb and look'); add((lv.tunnels || []).some(t => t.cells.some(s)), IC.tun, 'Green tunnel');
  add((lv.brooks || []).some(b => s(b.a) || s(b.b)), IC.brook, 'Brook'); add(any(lv.boxes), em('🧩'), 'Lesson box'); add(any(lv.spikes), IC.spike, 'Spikes'); add(any(lv.gates), IC.gate, 'Gate'); add(any(lv.blocks), IC.rock, 'Rock');
  return out; }

function make(X){
  const {hud, E} = X, q = c => hud.querySelector(c), mapB = q('.m3-map'), watB = q('.m3-watch'); let on = '', cv = null;
  mapB.insertAdjacentHTML('beforeend', MAG); watB.insertAdjacentHTML('beforeend', MAG);
  [[mapB, 'Read the map'], [watB, 'Read the watch']].forEach(([b, t]) => { b.setAttribute('role', 'button'); b.setAttribute('aria-label', t); });
  const el = document.createElement('div'); el.className = 'm3-read'; hud.appendChild(el);
  const did = (...a) => { if(window.UISound && UISound.did) UISound.did(...a); };
  function size(){ const b = hud.getBoundingClientRect(), wide = b.width > b.height * 1.05; el.classList.toggle('wide', wide); return {w: b.width, h: b.height, wide}; }
  function mapHTML(){ const r = X.R(), lv = r.lv, z = size(), all = lv.n * lv.n, k = legend(lv, r, E), low = z.h < 430, two = z.wide && k.length > (low ? 9 : 14); el.classList.toggle('two', two);
    const px = Math.floor(z.wide ? Math.min(z.h - (low ? 108 : 150), z.w - (two ? 400 : 260), 760) : Math.min(z.w - 52, z.h - 170 - Math.ceil(k.length / 2.4) * 27, 640));
    el.innerHTML = '<div class="m3-rp"><button class="m3-rx" aria-label="Close">✕</button><div class="m3-rh">Keeper Tam’s map</div><div class="m3-rs">' + (r.seen.size >= all ? 'You saw the whole maze from the tower.' : 'I draw what you see: ' + r.seen.size + ' of ' + all + ' squares so far.') + '</div>'
      + '<div class="m3-rb"' + (z.wide ? '' : ' style="width:' + px + 'px"') + '><canvas></canvas><div class="m3-rk">' + k.map(x => '<span>' + x[0] + x[1] + '</span>').join('') + '</div></div></div>';
    cv = el.querySelector('canvas'); const d = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.height = Math.round(px * d); cv.style.width = cv.style.height = px + 'px'; X.draw(cv); }
  function sky(){ const w = X.wave(), lv = X.R().lv;
    if(!w) return ['🌤', 'The sky stays calm on this level.'];
    const ws = (w.ids || []).map(id => E.waveFor ? E.waveFor(id, lv.theme) : E.WAVE_BY[id]).filter(Boolean), i = ws.map(x => x.icon).join(''), nm = ws.map(x => x.name).join(' + ');
    if(ws.length && w.phase === 'warn') return [i, nm + ' in ' + Math.max(1, Math.ceil(w.dur - w.t)) + ' seconds! Run to a 🗼 tower.'];
    if(ws.length && w.phase === 'on') return [i, nm + ' is here now.'];
    if(ws.length && w.phase === 'drain') return [i, nm + ' is passing.'];
    return ['🌤', 'Calm sky now. When the siren sounds, run to a 🗼 tower.']; }
  function rows(){ const r = X.R(), ws = X.wait(), L = lights(E, r.lv, r.t - ws), at = L.until ? mmss(L.until + ws) : '';
    const s = sky(), dots = '<i class="li">' + [0, 1, 2].map(i => '<u' + (i < L.n ? '' : ' class="off"') + '></u>').join('') + '</i>';
    return '<p><i>⏱</i><span>You have walked for ' + say(r.t) + '.</span></p><p>' + dots + '<span>' + (L.n === 3 ? 'Get out before ' + at + ' for 3 stars.' : L.n === 2 ? 'Get out before ' + at + ' for 2 stars.' : 'No rush now. 1 star waits for you.') + '</span></p><p><i>' + s[0] + '</i><span>' + s[1] + '</span></p>'; }
  function watchHTML(){ size(); el.classList.remove('two');
    const tick = Array.from({length: 12}, (_, i) => '<path d="M100 27V' + (i % 3 ? 33 : 38) + '" stroke="#7A5A1E" stroke-width="' + (i % 3 ? 2.4 : 4) + '" stroke-linecap="round" transform="rotate(' + i * 30 + ' 100 100)"/>').join('');
    el.innerHTML = '<div class="m3-rp"><button class="m3-rx" aria-label="Close">✕</button><div class="m3-rh">Keeper Tam’s watch</div><div class="m3-rs">The maze holds still while you read. The clock does not!</div><div class="m3-rb"><div class="m3-rw"><svg viewBox="0 0 200 200">'
      + '<defs><radialGradient id="m3rf" cx=".42" cy=".32"><stop offset="0" stop-color="#FFFDF4"/><stop offset=".6" stop-color="#F6ECD2"/><stop offset="1" stop-color="#E0CB98"/></radialGradient></defs>'
      + '<rect x="90" y="-3" width="20" height="13" rx="4" fill="#C99A3E" stroke="#7A5A1E" stroke-width="2"/><circle cx="100" cy="100" r="92" fill="#7A5A1E"/><circle cx="100" cy="100" r="85" fill="none" stroke="#E9C36A" stroke-width="11"/><circle cx="100" cy="100" r="78" fill="url(#m3rf)"/>' + tick
      + '<g class="hand"><path d="M100 104V36" stroke="#D63A2F" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="#C99A3E" stroke="#7A5A1E" stroke-width="2"/></g>'
      + '<rect x="55" y="112" width="90" height="38" rx="9" fill="#FFFDF4" stroke="#C99A3E" stroke-width="2.5"/><text class="big" x="100" y="140" text-anchor="middle" font-family="SPThai,Fredoka,sans-serif" font-weight="700" font-size="29" fill="#3A2810"></text></svg></div><div class="m3-rl"></div></div></div>';
    face(); }
  function face(){ const t = X.R().t; el.querySelector('.big').textContent = mmss(t); el.querySelector('.hand').setAttribute('transform', 'rotate(' + (Math.floor(t) % 60) * 6 + ' 100 100)'); const h = rows(), l = el.querySelector('.m3-rl'); if(l.__h !== h){ l.__h = h; l.innerHTML = h; } }
  function open(k){ if(on === k) return close(); if(!X.live()) return; X.stopInput(); on = k; (k === 'map' ? mapHTML : watchHTML)(); el.classList.add('on'); if(k === 'map') did('open', 'paper', {size: 0.3}); else did('open', 'metal', {size: 0.3}); }
  function close(quiet){ if(!on) return; on = ''; cv = null; el.classList.remove('on'); el.innerHTML = ''; if(!quiet) did('slide', 'paper', {size: 0.3}); }
  mapB.onclick = () => open('map'); watB.onclick = () => open('watch'); el.onclick = () => close();
  addEventListener('resize', () => { if(on) (on === 'map' ? mapHTML : watchHTML)(); });
  addEventListener('keydown', e => { if(e.repeat || !X.awake()) return; if(e.code === 'KeyM') open('map'); else if(e.code === 'KeyT') open('watch'); else if(e.code === 'Escape' && on){ e.stopImmediatePropagation(); close(); } }, true);
  return {on: () => on, open, close, tick(){ if(on === 'watch') face(); }, legend: () => legend(X.R().lv, X.R(), E)};
}
window.Maze3DRead = {version: 'c3-mz9', make, lights, legend, mmss, say};
})();
