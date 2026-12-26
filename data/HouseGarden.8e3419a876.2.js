
(function(){
  'use strict';
  const {BY} = HouseBadge, {rect, path, ring, star, line, pic} = HouseBadge.kit, {sew, rope, lantern} = HouseArt.kit, H = 460, NIGHT = {night: 1};
  const flower = (x, y, c, r) => path('M' + x + ' ' + y + 'V' + (y + r * 3), 'none', ' stroke="#2F7A35" stroke-width="' + (r * .7).toFixed(1) + '"') + [0, 72, 144, 216, 288].map(a => ring((x + Math.sin(a / 57.3) * r).toFixed(1), (y - Math.cos(a / 57.3) * r).toFixed(1), r * .72, c)).join('') + ring(x, y, r * .6, '#FFD54A');
  const tuft = (x, y, c) => path('M' + (x - 7) + ' ' + y + 'L' + (x - 4) + ' ' + (y - 8) + 'L' + x + ' ' + (y - 2) + 'L' + (x + 4) + ' ' + (y - 10) + 'L' + (x + 7) + ' ' + y + 'Z', c);

  /* ---------- the street: a small lawn and the fence in front of the feet ---------- */
  const FLOWERS = {albahorn: '#C6A2FF', vulpemist: '#F58A3C', igniswing: '#FF6B5E', undatide: '#8FD4FF'};
  function front(k){ let s = path('M4 58C-2 26 30 8 80 8H220C270 8 302 26 296 58Z', '#7CCB5B', line(2.6)) + path('M' + (BY[k].cx - 26) + ' 9H' + (BY[k].cx + 26) + 'L176 60H124Z', '#F0D9A6', ' stroke="#C9A567" stroke-width="2"');
    [22, 48, 250, 276].forEach((x, i) => { s += flower(x, 24 + (i % 2) * 7, FLOWERS[k], 4.2); }); return pic(s + tuft(72, 32, '#4F9F3B') + tuft(228, 30, '#4F9F3B'), 300, 64); }
  function fence(k){ const c = BY[k].c; let s = rect(4, 38, 292, 6, c[0], line(1.8)) + rect(4, 51, 292, 6, c[0], line(1.8));
    for(let i = 0; i < 17; i++){ const x = 5 + i * 17.4; s += path('M' + x.toFixed(1) + ' 63V37L' + (x + 5.8).toFixed(1) + ' 30L' + (x + 11.6).toFixed(1) + ' 37V63Z', i % 4 === 1 ? c[2] : '#FFFCF3', line(1.8)); } return pic(s, 300, 64); }
  // door = where the open door is (0..1) when somebody stands in it: nobody stands in front of them
  function spots(n, small, door){
    if(door == null){ n = Math.min(n, small ? 3 : 4); return [[], [.5], [.3, .7], [.17, .5, .83], [.12, .37, .63, .88]][n]; }
    const l = [.13, .74, .92].map(x => door < .5 ? x : 1 - x); return small ? (n > 1 ? [l[0], door < .5 ? .8 : .2] : [door < .5 ? .8 : .2]) : l.slice(0, n);
  }

  /* ---------- the street: a place for everybody ---------- */
  const {WIN, ROOF, BUSY} = HouseArt, K1 = HouseArt.kit;
  // the ride of each house, in house units (300 × 306): box, where the feet are, how you hold on
  const RIDE = {
    albahorn: {box: [0, 92, 112, 146], feet: [60, 199], dir: -1, pose: {armL: 1, armR: 1.25, legL: .75, legR: .35, eyes: 'happy'}, tag: 'left:50%;bottom:-9px;transform:translateX(-50%)', back: () => K1.rideUnicorn(6, 142, .88, line)},
    vulpemist: {box: [191, 112, 100, 146], feet: [241, 233], dir: -1, pose: {armL: 2.7, armR: 2.55, legL: 1, legR: .75, eyes: 'happy', mouth: 'open'}, tag: 'right:0;top:9%', back: () => K1.tyre(line)},
    igniswing: {box: [-14, 70, 76, 228], feet: [25, 276], dir: 1, tag: 'left:8%', back: () => { let l = path('M15 296V74M37 296V74', 'none', ' stroke="#2A1E3A" stroke-width="7" stroke-linecap="round"'); for(let y = 90; y < 292; y += 17) l += path('M14 ' + y + 'H38', 'none', ' stroke="#2A1E3A" stroke-width="7"') + path('M15 ' + y + 'H37', 'none', ' stroke="#EBCB92" stroke-width="3.4"'); return l + path('M15 296V74M37 296V74', 'none', ' stroke="#C98A4B" stroke-width="3.4" stroke-linecap="round"'); },
      move(t){ t %= 11; if(t < 6){ const s = Math.sin(t * 7); return {y: 152 * t / 6, pose: {armL: 2.2 + s * .55, armR: 2.2 - s * .55, legL: .35 + s * .4, legR: .35 - s * .4, eyes: 'open'}}; } if(t < 8.6) return {y: 152, pose: {armL: 2.6 + Math.sin(t * 13) * .4, armR: 1.5, eyes: 'happy', mouth: 'open'}}; const v = Math.min(1, (t - 8.6) / 1.1); return {y: 152 * (1 - v * v), pose: {armL: 1.6, armR: 1.6, legL: .4, legR: .2, mouth: v < 1 ? 'open' : 'smile', eyes: 'happy', sy: v === 1 ? 1 - .1 * Math.max(0, 1 - (t - 9.7) * 5) : 1.04}}; }},
    undatide: {box: [218, 70, 84, 228], feet: [261, 188], dir: -1, tag: 'right:0', front: () => path('M222 284C218 268 234 262 240 271 246 259 268 259 274 271 284 262 300 268 295 284Z', '#FFFFFF', line(2.2)),
      move(t){ t %= 6.4; if(t < 2.4) return {y: 0, pose: {armL: 2.6 + Math.sin(t * 12) * .4, armR: .4, legL: .8, legR: .6, eyes: 'happy'}}; if(t < 3.7){ const v = (t - 2.4) / 1.3; return {y: -100 * v * v, pose: {armL: 2.9, armR: 2.9, legL: 1, legR: .8, eyes: 'happy', mouth: 'open', sy: 1.04}}; } if(t < 5.6) return {y: -100 + Math.abs(Math.sin((t - 3.7) * 5)) * 7 * Math.max(0, 1 - (t - 3.7)), pose: {armL: 2.7, armR: 2.7, legL: 1, legR: .8, eyes: 'happy', mouth: 'open'}}; const v = (t - 5.6) / .8; return {y: -100 * (1 - v), hide: Math.sin(v * Math.PI), pose: {armL: 2.2, armR: 1.4, eyes: 'open'}}; }}
  };
  // who gets which place. up + home = most active first. Everybody gets one until the house is really full.
  function share(up, home, small, door){
    const G = spots(9, small, door).length, F = small ? 2 : 3, r = {gd: [], ride: '', rf: [], win: [], more: 0}, rest = [];
    up.forEach((n, i) => { if(i === 1 && !r.ride) r.ride = n; else if(r.gd.length < G && r.gd.length <= r.rf.length + 1) r.gd.push(n); else if(r.rf.length < F) r.rf.push(n); else if(r.gd.length < G) r.gd.push(n); else rest.push(n); });
    rest.concat(home).forEach(n => { if(r.win.length < 6) r.win.push(n); else if(r.rf.length < F) r.rf.push(n); else if(r.gd.length < G) r.gd.push(n); else r.more++; });
    if(r.more && r.gd.length > 1){ r.gd.pop(); r.more++; } return r;   // the last garden place holds the board
  }
  const draw1 = (cv, av, dir, pose, k) => { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); try { drawAvatar(g, {name: '', av, dir, walkT: 0}, cv.width / 2, cv.height - 8, (k || 1.4) * cv.width / 140, {t: 1, still: true, noShadow: true, pose}); } catch(e){} };
  const off = av => { const a = Object.assign({}, av); if(a.eq) a.eq = Object.assign({}, a.eq, {ride: 0}); return a; };   // nobody rides two things at once, nobody sleeps on a ride-on
  let RIDERS = [], RT = 0;
  function place(art, h, o){
    const up = o.up, S = share(up, o.home, o.small, o.last ? h.cx / 300 : null), at = spots(S.gd.length + (S.more ? 1 : 0), o.small, o.last ? h.cx / 300 : null), mk = (t, c, i) => { const e = document.createElement(t); e.className = c; if(t === 'button') e.type = 'button'; e.innerHTML = i || ''; art.appendChild(e); return e; }, on = n => up.indexOf(n) >= 0, lab = n => '<b>' + (on(n) ? '<i class="hs-on"></i>' : '') + '<span></span></b>';
    const wire = (b, n, say) => { b.dataset.name = n; b.dataset.sound = 'pop'; b.setAttribute('aria-label', n + (on(n) ? ', online' : ', asleep') + (say || '') + '. Pick this player'); b.querySelector('b span').textContent = n; b.onclick = () => o.pick(n); if(n === o.sel) b.classList.add('sel'); };
    const stand = (n, cls, l, t, i) => { const b = mk('button', 'hs-up ' + cls + (on(n) ? o.was[n] ? '' : ' new' : ' hs-off'), '<canvas width="140" height="176" aria-hidden="true"></canvas>' + lab(n) + (on(n) ? '' : '<span class="hs-zz" aria-hidden="true">z</span>')); b.style.cssText = 'left:' + l + '%;top:' + t + '%;--d:' + -(i * .9 + h.cx % 7).toFixed(1) + 's'; wire(b, n); if(on(n)) o.body(b.firstChild, n); else { b.classList.replace('hs-up', 'hs-upz'); b.classList.add('hs-up'); b.dataset.still = 1; draw1(b.firstChild, off(o.av(n)), 1, {eyes: 'closed', armL: .1, armR: .1}); } };
    S.gd.forEach((n, i) => stand(n, 'gd', (at[i] * 100).toFixed(1), i % 2 ? 108 : 106.5, i));
    const rs = S.rf.length === 1 ? [0] : S.rf.length === 2 ? [1, 2] : [0, 1, 2]; S.rf.forEach((n, i) => { const s = ROOF[rs[i]]; stand(n, 'rf' + (S.rf.length > 2 && !rs[i] ? ' mid' : ''), ((h.cx + s[0] * (o.small ? .82 : 1)) / 3).toFixed(1), ((s[1] + 16) / 3.06).toFixed(1), i + 2); });
    S.win.forEach((n, i) => { const w = mk('div', 'hs-w' + (on(n) ? ' on' : ''), '<canvas width="84" height="84" aria-hidden="true"></canvas>'); w.style.cssText = 'left:' + ((h.cx + WIN[i][0]) / 3).toFixed(2) + '%;top:' + (WIN[i][1] / 3.06).toFixed(2) + '%;width:10%;aspect-ratio:1'; o.face(w.firstChild, n); });
    if(S.more){ const m = mk('div', 'hs-more', '<i class="hs-on"></i>+' + S.more); if(up.length < S.more) m.firstChild.remove(); m.style.left = at[at.length - 1] * 100 + '%'; }
    BUSY[h.k] = S.ride ? 1 : 0;
    if(S.ride){ const Q = RIDE[h.k], [x, y, w, ht] = Q.box, b = mk('button', 'hs-ride ' + h.k, '<div></div>' + lab(S.ride)), d = b.firstChild, cv = document.createElement('canvas'), lay = f => { const i = document.createElement('i'); i.className = 'bg'; i.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + Q.box.join(' ') + '">' + f() + '</svg>') + '")'; return i; };
      b.style.cssText = 'left:' + x / 3 + '%;top:' + y / 3.06 + '%;width:' + w / 3 + '%;height:' + ht / 3.06 + '%'; cv.width = 140; cv.height = 176; const cw = o.small ? 74 : 68, ch = cw * 176 / 140, top = f => ((Q.feet[1] - f + 4 - ch - y) / ht * 100).toFixed(2) + '%';
      cv.style.cssText = 'width:' + cw / w * 100 + '%;left:' + (Q.feet[0] - cw / 2 - x) / w * 100 + '%;top:' + top(0); if(Q.back) d.appendChild(lay(Q.back)); d.appendChild(cv); if(Q.front) d.appendChild(lay(Q.front)); wire(b, S.ride, {albahorn: ', riding the unicorn', vulpemist: ', on the tyre swing', igniswing: ', climbing the chimney', undatide: ', on the water slide'}[h.k]);
      const tag = b.querySelector('b'), av = off(o.av(S.ride)); tag.style.cssText = Q.tag;
      const step = t => { const m = Q.move(t); cv.style.top = top(m.y); cv.style.opacity = m.hide ? 1 - m.hide : 1; tag.style.top = 'calc(' + top(m.y) + ' - 6px)'; draw1(cv, av, Q.dir, m.pose, 1.25); };
      if(Q.move){ step(6.5); RIDERS.push({b, step}); } else draw1(cv, av, Q.dir, Q.pose, 1.25); }
  }
  // the climber and the slider move by themselves, ~14 pictures a second, only while the street is in view
  function ride(box){ clearTimeout(RT); RIDERS = RIDERS.filter(r => box.contains(r.b)); if(!RIDERS.length || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const go = () => { RIDERS = RIDERS.filter(r => r.b.isConnected); if(!RIDERS.length) return; if(!document.hidden && !document.querySelector('.hs-hall')) RIDERS.forEach((r, i) => { const q = r.b.getBoundingClientRect(); if(q.bottom > 0 && q.top < innerHeight) r.step(performance.now() / 1000 + i * 2); }); RT = setTimeout(go, 70); }; go(); }

  /* ---------- the whole garden: 460 high, as wide as it needs ---------- */
  const SKY = {day: ['#8FD6FF', '#DDF5FF', '#93D36B', '#6DB84C'], dawn: ['#FFC9B0', '#FFEFD6', '#A5D178', '#79B656'], dusk: ['#7B6CC4', '#FFB98C', '#7FAE5A', '#5C8F45'], night: ['#27306B', '#5B6AB5', '#4C7F55', '#386645']};
  const sky = () => { const e = document.querySelector('[data-sky]'), s = e && e.getAttribute('data-sky'); return SKY[s] ? s : s === 'sunset' || s === 'evening' ? 'dusk' : s === 'morning' || s === 'sunrise' ? 'dawn' : 'day'; };
  // a tree in the colours of its garden: L = its three leaf colours
  const tree = (L, x, y, k, patch) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + path('M-58 30C-86 22-84-20-56-26-54-62-8-70 8-48 34-66 70-42 62-12 86 0 78 36 48 36 30 50-34 52-58 30Z', L[0], line(3 / k)) + path('M-44-8C-44-34-16-46 2-34-14-34-32-24-34-4Z', L[1]) + path('M18 18C36 20 50 8 50-6 60 6 52 26 32 26Z', L[2], ' opacity=".7"') + sew(-14, 14, 22, 16, 12, patch, line) + '</g>';
  const trunk = (x, y, h) => path('M' + (x - 13) + ' ' + y + 'C' + (x - 7) + ' ' + (y - h * .4) + ' ' + (x - 9) + ' ' + (y - h * .7) + ' ' + (x - 11) + ' ' + (y - h) + 'H' + (x + 11) + 'C' + (x + 9) + ' ' + (y - h * .7) + ' ' + (x + 7) + ' ' + (y - h * .4) + ' ' + (x + 15) + ' ' + y + 'Z', '#8A5630', line(3)) + path('M' + (x - 1) + ' ' + (y - h * .8) + 'V' + (y - h * .35), 'none', ' stroke="#5E3A20" stroke-width="3" opacity=".55" stroke-linecap="round"');
  const at = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ')">' + s + '</g>', leaf = (x, y, a, c) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + path('M0-9C8-5 8 5 0 10-8 5-8-5 0-9Z', c, line(1.5)) + path('M0-5V9', 'none', ' stroke="#2A1E3A" stroke-width="1" opacity=".5"') + '</g>';
  // two posts for a hammock (at x 18 and 196, ground at y 176) and the frame of the swing (its ropes hang at x 88 and 132, y 24)
  const beam = (d, c) => path(d, 'none', ' stroke="#2A1E3A" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"') + path(d, 'none', ' stroke="' + c + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"');
  const bricks = (x, y, w, h) => { let s = rect(x, y, w, h, '#C9604A', line(2.8)); for(let j = 1, i = 0; j < h / 13; j++, i++) s += path('M' + x + ' ' + (y + j * 13) + 'H' + (x + w) + 'M' + (x + w * (i % 2 ? .35 : .65)) + ' ' + (y + j * 13) + 'V' + Math.min(y + h, y + j * 13 + 13), 'none', ' stroke="#98402F" stroke-width="2"'); return s; };
  const shell = (x, y, k, c) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + path('M0 14C-6 14-8 10-7 7-20 4-20-14 0-16 20-14 20 4 7 7 8 10 6 14 0 14Z', c, line(2 / k)) + path('M0 7V-13M-3 7-11-9M3 7 11-9', 'none', ' stroke="#2A1E3A" stroke-width="1.6" opacity=".45"') + '</g>';
  const starOf = (x, y, r) => star(x, y, r, '#FFD54A', line(1.8));
  /* the three nap places, sewn from what the house has. P = {cloth, dark, posts, heap(), rug, quilt, patch, pillow} · w = width, y = ground, back + top = [svg, x, y, w, h], body = how the sleeper lies, tag = height of the name */
  const naps = P => ({
    hammock: {w: 214, y: 306, move: 'hg-rock', still: [at(40, 70, P.posts), -40, -240, 294, 250],
      back: [path('M20 14C60 46 154 46 194 14L186 40C140 74 74 74 28 40Z', P.dark, line(2.6)), 0, -112, 214, 90], body: {x: 92, y: -78, rot: -64},
      top: [path('M20 14C44 44 62 56 78 58 96 40 150 36 194 14 180 62 146 84 107 84 68 84 34 62 20 14Z', P.cloth, line(2.6)) + path('M78 58C100 62 150 52 182 34', 'none', ' stroke="#FFFCF3" stroke-width="2.4" stroke-dasharray="5 4"') + (P.net || '') + sew(128, 66, 22, 16, -8, P.patch, line) + rope('M10 6 24 17', 3) + rope('M204 6 190 17', 3), 0, -112, 214, 90], tag: 2, z: [66, -150]},
    blanket: {w: 168, y: 330, move: 'hg-breath', back: [path('M12 40 40 8H158L140 44Z', P.rug[0], line(2.6)) + path('M34 40 58 8M64 41 84 8M94 42 110 8M122 43 136 8M22 28H149M31 18H154', 'none', ' stroke="' + P.rug[1] + '" stroke-width="4" opacity=".75"') + (P.pillow || path('M22 22C20 8 58 4 62 16 64 30 26 36 22 22Z', '#CFEBFF', line(2.4))), 0, -40, 168, 52], body: {x: 82, y: -34, rot: -84},
      top: [path('M66 24C78 6 126 4 144 20 156 32 152 46 146 48H72C62 42 62 32 66 24Z', P.quilt, line(2.6)) + path('M70 30C90 20 128 20 150 32', 'none', ' stroke="#FFFCF3" stroke-width="4"') + sew(112, 36, 18, 14, 10, P.patch, line), 0, -50, 168, 56], tag: 12, z: [38, -66]},
    heap: {w: 132, y: 318, move: 'hg-breath', back: P.heapBack ? [P.heapBack, 0, -56, 132, 66] : null, body: {x: 66, y: -60, rot: 9}, top: [P.heap, 0, -56, 132, 66], tag: 12, z: [92, -128]}
  });
  const pile = (c, item, n) => { let s = path('M4 62C2 40 24 20 44 24 54 12 80 12 88 24 112 20 130 42 128 62Z', c, line(2.6)); for(let i = 0; i < n; i++){ const x = 14 + (i * 37) % 106, y = 32 + (i * 23) % 26; if(Math.abs(x - 66) / 56 + (56 - y) / 42 < 1) s += item(x, y, i); } return s; };
  const LEAF = ['#E8752E', '#FFA94D', '#F6B73C', '#D2552B'], FEATH = ['#D2304A', '#F59A2E', '#FFC53D', '#E8752E'], AUTUMN = ['#E8752E', '#FFA94D', '#C95A1E'], BLOSSOM = ['#C6A2FF', '#E2CFFF', '#9A78DB'], MAPLE = ['#D2304A', '#F0705A', '#971C31'], GREEN = ['#2FA98C', '#7FD8BD', '#1E7E69'];
  const stripes = (x, y, h) => { let s = rect(x - 7, y, 14, h, '#FFC53D'); for(let j = 0; j < Math.floor(h / 15); j++) s += path('M' + (x - 7) + ' ' + (y + 12 + j * 15) + 'L' + (x + 7) + ' ' + (y + 3 + j * 15) + 'V' + (y + 8 + j * 15) + 'L' + (x - 7) + ' ' + (y + 17 + j * 15) + 'Z', '#FFFCF3'); return s + rect(x - 7, y, 14, h, 'none', line(2.6)) + ring(x, y - 3, 8, '#FFFCF3', line(2.4)); };
  const canopy = (x0, x1, y, a, b) => { const n = Math.round((x1 - x0) / 20), w = (x1 - x0) / n; let s = path('M' + x0 + ' ' + y + 'C' + (x0 + 26) + ' ' + (y - 34) + ' ' + (x1 - 26) + ' ' + (y - 34) + ' ' + x1 + ' ' + y + 'Z', b, line(2.8)); for(let i = 0; i < n; i++) s += path('M' + (x0 + i * w).toFixed(1) + ' ' + (y - 2) + 'V' + (y + 6) + 'C' + (x0 + i * w + 3).toFixed(1) + ' ' + (y + 19) + ' ' + (x0 + (i + 1) * w - 3).toFixed(1) + ' ' + (y + 19) + ' ' + (x0 + (i + 1) * w).toFixed(1) + ' ' + (y + 6) + 'V' + (y - 2) + 'Z', i % 2 ? a : '#FFFCF3', line(2)); return s; };
  // the ground of every garden: far hills, a row behind (back), the lawn, the path from the door, small things in the grass (bit)
  function ground(W, C, posts, D){
    let s = path('M0 190C' + W * .2 + ' 140 ' + W * .34 + ' 176 ' + W * .5 + ' 160S' + W * .8 + ' 140 ' + W + ' 182V260H0Z', D.hill || C[2], ' opacity=".55"') + D.back(W);
    s += path('M0 226C' + W * .3 + ' 214 ' + W * .6 + ' 232 ' + W + ' 220V460H0Z', C[2], line(2.8)) + path('M0 366C' + W * .3 + ' 350 ' + W * .7 + ' 372 ' + W + ' 356V460H0Z', C[3], ' opacity=".55"');
    const d = D.door; s += path('M' + (d + 23) + ' 262C' + (d + 17) + ' 320 ' + (d + 71) + ' 344 ' + (d + 181) + ' 352H' + W + 'V392H' + (d + 161) + 'C' + (d + 41) + ' 384 ' + (d - 29) + ' 340 ' + (d - 23) + ' 262Z', D.path[0], ' stroke="' + D.path[1] + '" stroke-width="2.6"');
    for(let x = 30, i = 0; x < W; x += 47, i++) s += i % 3 === 0 ? flower(x, 420 + i * 13 % 22, D.flowers[i % 2], 5) : i % 3 === 1 ? tuft(x, 250 + i * 31 % 80, '#3F8F3A') : D.bit(x, 402 + i * 17 % 50, i);
    for(const x of posts) s += path('M' + x + ' 344V268', 'none', ' stroke="#2A1E3A" stroke-width="9" stroke-linecap="round"') + path('M' + x + ' 344V268', 'none', ' stroke="#A9793C" stroke-width="4.6" stroke-linecap="round"') + D.lamp(x, 274);
    return s;
  }
  const bushes = (W, cols) => { let s = ''; for(let x = -20, i = 0; x < W + 40; x += 62, i++) s += path('M' + (x - 34) + ' 232C' + (x - 42) + ' ' + (180 - i * 29 % 34) + ' ' + (x + 42) + ' ' + (180 - i * 29 % 34) + ' ' + (x + 34) + ' 232Z', cols[i * 3 % cols.length], line(2.4)); return s; };
  const lamp = (x, y) => lantern(x, y, .8, line), ORDER = ['hammock', 'heap', 'blanket'];
  const swingTree = (L, patch) => trunk(30, 176, 160) + beam('M28 30C70 14 120 14 158 24', '#8A5630') + tree(L, 36, 4, .95, patch);
  const LAND = {
    // the old merry-go-round lent its poles, its cloth and its ticket stars; the wood behind is in blossom
    albahorn: {naps: naps({cloth: '#8E7BEA', dark: '#5E4DB8', patch: '#FFD54A', posts: stripes(18, 34, 142) + stripes(196, 34, 142) + canopy(-6, 220, 32, '#8794B5', '#C3CDE2') + starOf(107, 6, 12), rug: ['#FFFCF3', '#8794B5'], quilt: '#C6A2FF',
        heap: pile('#FFFCF3', (x, y, i) => i % 2 ? starOf(x, y, 5) : ring(x, y, 7, ['#E2CFFF', '#CFE2FF', '#FFE1EA'][i % 3], line(1.5)), 22)}),
      swing: stripes(30, 24, 152) + beam('M30 24H150', '#C98A4B') + canopy(4, 170, 14, '#C6A2FF', '#8794B5') + starOf(87, -12, 12), seat: '#8E7BEA', glow: ['#FFE27A', '#E0A21E'],
      ground: {door: 165, path: ['#F4E8CF', '#CBB78C'], flowers: ['#C6A2FF', '#FFFCF3'], lamp, back: W => bushes(W, ['#B79AE8', '#D9C6F7', '#8FC98A', '#A98AE0']), bit: (x, y, i) => i % 2 ? starOf(x, y, 7) : leaf(x, y, i * 50, '#E2CFFF')}},
    // the tree house: hammocks between the trees, a heap of raked leaves, fox lights at night
    vulpemist: {naps: naps({cloth: '#25A871', dark: '#137A4E', patch: '#FFD54A', posts: trunk(18, 176, 150) + trunk(196, 176, 150) + tree(AUTUMN, 24, 30, .74, '#FFD54A') + tree(AUTUMN, 192, 22, .82, '#FFD54A'), rug: ['#FFFCF3', '#E0552F'], quilt: '#E0552F',
        heap: pile('#E8752E', (x, y, i) => leaf(x, y, (i * 71) % 360, LEAF[i % 4]), 26)}),
      swing: swingTree(AUTUMN, '#FFD54A'), seat: '#C98A4B', glow: ['#6FDCFF', '#2A6FA8'],
      ground: {door: 121, path: ['#F0D9A6', '#C9A567'], flowers: ['#FFF6E0', '#F58A3C'], lamp, back: W => bushes(W, ['#2F9A5C', '#3FAE6B', '#D9812F', '#2A8A52']), bit: (x, y, i) => leaf(x, y, i * 50, LEAF[i % 4])}},
    // the fair's brick oven: brick pillars with a small fire on top, a warm heap of the phoenix's feathers
    igniswing: {naps: naps({cloth: '#D2304A', dark: '#971C31', patch: '#FFC53D', posts: [18, 196].map(x => path('M' + (x - 9) + ' 26C' + (x - 16) + ' 10 ' + (x - 4) + ' 4 ' + x + ' -10C' + (x + 4) + ' 2 ' + (x + 16) + ' 10 ' + (x + 9) + ' 26Z', '#FF9A3D', line(2.4)) + path('M' + (x - 4) + ' 26C' + (x - 7) + ' 18 ' + x + ' 14 ' + x + ' 6 ' + (x + 5) + ' 14 ' + (x + 7) + ' 20 ' + (x + 4) + ' 26Z', '#FFE27A') + bricks(x - 12, 34, 24, 142) + rect(x - 17, 25, 34, 11, '#FFE3B8', line(2.4))).join(''), rug: ['#FFE3B8', '#D2304A'], quilt: '#F59A2E',
        heap: pile('#E8752E', (x, y, i) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + (i * 71) % 360 + ')">' + path('M-7-9H7C8 0 4 8 0 12-4 8-8 0-7-9Z', FEATH[i % 4], line(1.5)) + path('M0-6V9', 'none', ' stroke="#2A1E3A" stroke-width="1" opacity=".5"') + '</g>', 26)}),
      swing: bricks(18, 30, 26, 146) + beam('M30 24H152', '#A9603A') + path('M44 74 84 28', 'none', line(9)) + path('M44 74 84 28', 'none', ' stroke="#A9603A" stroke-width="5"') + rect(10, 18, 42, 13, '#FFE3B8', line(2.6)) + path('M20 18C10-4 24-8 30-28 36-10 50-2 40 18Z', '#FF9A3D', line(2.4)) + path('M26 18C22 8 30 2 31-8 37 4 38 10 35 18Z', '#FFE27A'), seat: '#D2304A', glow: ['#FFB057', '#C9501E'],
      ground: {door: 165, path: ['#E9B48C', '#B87650'], flowers: ['#FFC53D', '#FF6B5E'], lamp: (x, y) => rect(x - 9, y - 8, 18, 10, '#6B3E1E', line(2)) + path('M' + (x - 7) + ' ' + (y - 8) + 'C' + (x - 12) + ' ' + (y - 20) + ' ' + (x - 2) + ' ' + (y - 24) + ' ' + x + ' ' + (y - 34) + 'C' + (x + 3) + ' ' + (y - 24) + ' ' + (x + 12) + ' ' + (y - 20) + ' ' + (x + 7) + ' ' + (y - 8) + 'Z', '#FF9A3D', line(2)), back: W => bushes(W, ['#C94A3E', '#E98A3A', '#8DB04E', '#B53A40']), bit: (x, y, i) => leaf(x, y, i * 50, FEATH[i % 4])}},
    // the turned boat by the slide: a fishing net to sleep in, a tub full of foam, the sea behind the lawn
    undatide: {naps: naps({cloth: '#7DB9F5', dark: '#2150AE', patch: '#FFC7D6', posts: [18, 196].map(x => rect(x - 11, 30, 22, 146, '#A9793C', ' rx="6"' + line(2.8)) + path('M' + (x - 11) + ' 132H' + (x + 11) + 'V176H' + (x - 11) + 'Z', '#2150AE', line(2.4)) + rope('M' + (x - 11) + ' 64H' + (x + 11) + 'M' + (x - 11) + ' 72H' + (x + 11), 4) + ring(x, 25, 14, '#FFFCF3', line(2.6)) + ring(x - 4, 20, 4, '#CFE2FF')).join(''), rug: ['#E3EEFF', '#3A78E0'], quilt: '#FFC7D6', pillow: shell(42, 20, 1.15, '#FFE1EA'),
        net: path('M40 38 70 78M58 50 92 82M84 54 118 84M108 46 144 74M134 40 166 58M160 32 180 42M54 70 84 52M76 80 116 44M104 84 150 34M136 76 180 26', 'none', ' stroke="#FFFCF3" stroke-width="2" opacity=".75"'),
        heapBack: path('M6 26H126L118 62H14Z', '#7F97BF', line(2.6)), heap: path('M4 32C0 18 18 10 28 18 36 6 56 6 64 16 76 6 96 8 102 18 116 10 132 20 126 32Z', '#FFFFFF', line(2.4)) + path('M6 30H126L116 63H16Z', '#C98A4B', line(2.6)) + path('M9 40H123M13 53H119', 'none', ' stroke="#8F98A8" stroke-width="4"') + [[30, 24, 5], [58, 22, 6], [92, 24, 5], [110, 26, 4]].map(r => ring(r[0], r[1], r[2], '#E3F4FF', ' stroke="#8FBDF2" stroke-width="1.6"')).join('')}),
      swing: beam('M30 176V-34', '#A9793C') + beam('M30 24H156', '#A9793C') + path('M38-30C74-26 92-8 96 14H38Z', '#FFFCF3', line(2.6)) + path('M38-12H82M38 2H92', 'none', ' stroke="#3A78E0" stroke-width="5"') + path('M30-36 8-28 30-20Z', '#FFC7D6', line(2.4)) + rope('M20 60H40M20 68H40', 4), seat: '#3A78E0', glow: ['#C9F3FF', '#5C9BD6'],
      ground: {door: 121, hill: '#8FBDF2', path: ['#F7E7BF', '#D2B780'], flowers: ['#8FD4FF', '#FFC7D6'], lamp, back: W => { let s = rect(-4, 176, W + 8, 60, '#5FA8E8', line(2.4)); for(let x = 10, i = 0; x < W; x += 74, i++) s += path('M' + x + ' ' + (190 + i * 11 % 24) + 'q10-7 20 0t20 0', 'none', ' stroke="#D9F0FF" stroke-width="3" stroke-linecap="round"'); for(let x = 470; x < W; x += 420) s += path('M' + x + ' 178H' + (x + 54) + 'L' + (x + 44) + ' 194H' + (x + 10) + 'Z', '#E0552F', line(2.4)) + path('M' + (x + 26) + ' 176V128L' + (x + 56) + ' 170H' + (x + 26), '#FFFCF3', line(2.4)); return s; }, bit: (x, y, i) => i % 2 ? shell(x, y, .6, '#FFC7D6') : ring(x, y, 5, '#FFFFFF', line(1.8))}}
  };
  const has = k => !!LAND[k];

  const box = (e, l, t, w, h) => { e.style.left = l + 'px'; e.style.top = t + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; return e; };
  const art = (s, x, y, w, h, z, cls) => { const e = box(document.createElement('i'), x, y, w, h); e.style.backgroundImage = pic(s, w, h); if(z != null) e.style.zIndex = z; if(cls) e.className = cls; return e; };
  const SY = 300, CW = 210, CH = 264, KW = 82, KH = KW * CH / CW;   // one person: canvas pixels and size in the garden
  const awake = av => { const a = Object.assign({}, av); if(a.eq) a.eq = Object.assign({}, a.eq, {ride: 0}); return a; };   // nobody sleeps on a ride-on

  function fill(room, k, o){
    const L = LAND[k], C = SKY[sky()], night = NIGHT[sky()], view = room.querySelector('.hg-view'), vh = view.clientHeight || 460, K = vh / H, vw = view.clientWidth / K, up = o.all.filter(o.on), nap = o.all.filter(n => !o.on(n)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const swinger = up.length > 1 ? up[1] : '', walkers = up.filter(n => n !== swinger), plan = []; let x = 312, i = 0;
    const put = (kind, name, w) => { plan.push({kind, name, x, w}); x += w + 16; };
    if(swinger) put('swing', swinger, 176);   // up + nap = most active first, so they are closest to the house
    nap.forEach(n => { const kind = ORDER[i++ % 3]; put(kind, n, L.naps[kind].w); });
    const W = Math.ceil(Math.max(vw, x + 14, walkers.length * 112 + 60)), extra = plan.length ? (W - 14 - x) / plan.length : 0; plan.forEach((p, j) => { p.x += Math.max(0, extra) * (j + .5); });   // a wide screen: spread them out
    const scroll = document.createElement('div'), size = document.createElement('div'), land = document.createElement('div'); scroll.className = 'hg-scroll'; size.className = 'hg-size'; land.className = 'hg-land'; land.dataset.sky = sky();
    size.style.width = W * K + 'px'; land.style.width = W + 'px'; land.style.transform = 'scale(' + K + ')'; land.style.setProperty('--k', K); size.appendChild(land); scroll.appendChild(size); view.appendChild(scroll);
    land.style.background = 'linear-gradient(' + C[0] + ',' + C[1] + ' 52%)';
    let far = ''; if(night) for(let j = 0; j < W / 22; j++) far += ring((j * 97) % W, 8 + (j * 53) % 130, 1 + j % 3 * .5, '#FFF6D0'); else for(let j = 0; j < W / 260; j++) far += path('M0 26C-14 26-14 8 2 8 4-6 26-8 32 4 46-4 60 8 54 18 64 26 54 32 46 30H4Z', '#fff', ' opacity=".9" transform="translate(' + (300 + j * 270) + ' ' + (22 + j * 37 % 46) + ')"');
    land.append(art(far, 0, 0, W, 200), art(ground(W, C, plan.filter((p, j) => j % 2 === 0).map(p => Math.round(p.x + p.w + 8)), L.ground), 0, 0, W, H, 0, 'hg-set'));
    const hs = box(document.createElement('i'), 14, 268 - 296 * .86, 300 * .86, 306 * .86); hs.className = 'hg-home'; hs.style.backgroundImage = HouseArt.picture(k, true, o.all.length, true); hs.style.zIndex = 262; land.appendChild(hs);
    for(let j = 0; j < 3 + W / 300; j++) if(night || sky() === 'dusk'){ const f = art(ring(20, 25, 18, L.glow[0], ' opacity=".28"') + path('M21 4C22 12 33 17 30 28 28 37 12 37 10 28 9 22 13 20 13 14 17 16 18 18 18 20 21 16 22 10 21 4Z', L.glow[0], ' stroke="' + L.glow[1] + '" stroke-width="1.6" stroke-linejoin="round"') + path('M20 20C25 25 25 33 20 33 15 33 14 28 17 25 18 27 19 27 20 20Z', '#fff'), 60 + (j * 211) % (W - 90), 150 + (j * 67) % 90, 40, 44, 450, 'hg-fox'); f.style.animationDelay = -j * 1.7 + 's'; land.appendChild(f); }   // small lights of the house's friend

    const people = [], ctx = cv => { cv.width = CW; cv.height = CH; return cv.getContext('2d'); };
    const kid = (name, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hg-kid' + (name === o.sel ? ' sel' : '') + (cls ? ' ' + cls : ''); b.dataset.name = name; b.dataset.sound = 'pop'; b.onclick = () => o.pick(name); return b; };
    const tag = (name, on, y) => { const t = document.createElement('span'); t.className = 'hg-tag'; t.style.top = y + 'px'; t.innerHTML = o.tag(name, on); return t; };
    const high = (t, x, name) => { t.style.left = x + 'px'; t.style.zIndex = 440; t.onclick = () => o.pick(name); if(name === o.sel) t.classList.add('sel'); return t; };   // names of the back row stay readable when somebody walks past
    const who = name => ({name: '', av: o.av(name), dir: 1});
    const place = () => ({k: 2.15, base: CH - 12, cx: CW / 2});   // everybody the same size
    plan.forEach(p => {
      if(p.kind === 'swing'){
        land.appendChild(art(at(50, 90, L.swing), p.x - 50, SY - 266, 240, 276, SY - 1, 'hg-set'));
        const b = box(kid(p.name), p.x + 62, SY - 156, 96, 156), s = document.createElement('div'), cv = document.createElement('canvas'), av = awake(o.av(p.name)), g = ctx(cv), f = place(av); b.style.zIndex = SY; b.setAttribute('aria-label', p.name + ', online, on the swing. Pick this player');
        s.className = 'hg-swing'; s.style.cssText = 'position:absolute;inset:0;pointer-events:none'; box(cv, 48 - KW * .46, 34, KW * .92, KH * .92);
        s.append(art(rope('M26 0V118', 3.4) + rope('M70 0V118', 3.4), 0, 0, 96, 130), cv, art(rect(14, 114, 68, 10, L.seat, ' rx="4"' + line(2.4)), 0, 0, 96, 130)); s.querySelectorAll('i').forEach(e => { e.style.position = 'absolute'; e.style.display = 'block'; }); b.append(s); land.append(b, high(tag(p.name, 1, SY - 6), p.x + 110, p.name));
        people.push({x: p.x + 110, draw(t){ const v = Math.sin(t * 2.42); g.clearRect(0, 0, CW, CH); drawAvatar(g, {name: '', av, dir: 1, walkT: 0}, f.cx, f.base, f.k, {t, still: true, noShadow: true, pose: {armL: 2.5, armR: 2.5, legL: .75 + v * .45, legR: .55 + v * .45, eyes: 'happy', mouth: Math.abs(v) > .6 ? 'open' : 'smile'}}); }});
        return;
      }
      const N = L.naps[p.kind], b = box(kid(p.name, 'hg-nap'), p.x, N.y - 112, N.w, 128), m = document.createElement('div'), cv = document.createElement('canvas'), g = ctx(cv), av = awake(o.av(p.name)), f = place(av); b.style.zIndex = N.y; b.setAttribute('aria-label', p.name + ', asleep. Pick this player');
      if(N.still) land.appendChild(art(N.still[0], p.x + N.still[1], N.y + N.still[2], N.still[3], N.still[4], N.y - 1, 'hg-set'));
      try { drawAvatar(g, {name: '', av, dir: 1, walkT: 0}, f.cx, f.base, f.k, {t: 1, still: true, noShadow: true, pose: {eyes: 'closed', mouth: 'smile', armL: .1, armR: .1}}); } catch(e){}
      box(cv, N.body.x - KW / 2, 112 + N.body.y - KH / 2, KW, KH); cv.style.transform = 'rotate(' + N.body.rot + 'deg)';
      m.style.cssText = 'position:absolute;inset:0;pointer-events:none;animation-delay:' + (-i * .9 - p.x % 3) + 's'; m.className = N.move; const lay = a => { const e = art(a[0], a[1], 112 + a[2], a[3], a[4]); e.style.position = 'absolute'; e.style.display = 'block'; return e; };
      if(N.back) m.appendChild(lay(N.back)); m.append(cv, lay(N.top)); b.append(m); land.appendChild(high(tag(p.name, 0, N.y + N.tag), p.x + N.w / 2, p.name));
      for(let j = 0; j < 2; j++){ const z = document.createElement('span'); z.className = 'hg-z'; z.textContent = 'z'; z.style.left = N.z[0] + 'px'; z.style.top = 112 + N.z[1] + 'px'; b.appendChild(z); }
      land.appendChild(b);
    });
    // everybody awake has a piece of the path: walk, stop, show an act, walk on
    walkers.forEach((name, j) => {
      const w = who(name), y = [388, 420, 400][j % 3], own = Math.min(126, (W - 40) / walkers.length), x0 = 20 + own * j + KW / 2 * .6, x1 = Math.max(x0 + 20, 20 + own * (j + 1) - KW / 2 * .6), acts = [Acting.sig(w.av), Acting.pick('happy', {who: name})].filter(Boolean), b = box(kid(name), 0, y - KH, KW, KH + 14), cv = document.createElement('canvas'), g = ctx(cv); let f; try { f = Acting.fit(w, acts, CW, CH, {ride: 'keep', pad: 8}); } catch(e){ const q = place(w.av); f = {x: q.cx, y: q.base, k: q.k}; }
      box(cv, 0, 0, KW, KH); b.style.zIndex = y; b.append(cv, tag(name, 1, KH - 3)); b.setAttribute('aria-label', name + ', online. Pick this player'); land.appendChild(b);
      const S = {x: (x0 + x1) / 2, dir: j % 2 ? -1 : 1, mode: 'act', from: -1 - j * .7, n: j};
      people.push({get x(){ return S.x; }, draw(t, dt){
        if(S.mode === 'walk'){ S.x += S.dir * 27 * dt; if(S.x > x1 || S.x < x0){ S.x = Math.max(x0, Math.min(x1, S.x)); S.dir *= -1; S.mode = 'act'; S.from = t; S.n++; } } else if(t - S.from > 2.6){ S.mode = 'walk'; S.from = t; }
        b.style.left = S.x - KW / 2 + 'px'; g.clearRect(0, 0, CW, CH); w.dir = S.dir;
        if(S.mode === 'act' && acts.length && !calm) Acting.draw(g, w, f.x, f.y, f.k, acts[S.n % acts.length], {t: Math.max(0, t - S.from), ride: 'keep'}); else drawAvatar(g, {name: '', av: w.av, dir: S.dir, walkT: S.mode === 'walk' ? t - S.from + .01 : 0}, f.x, f.y, f.k, {t, pose: {eyes: 'happy'}}); }});
    });
    // two boards at the edges say how many friends are further on
    const go = (cls, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hg-go ' + cls; b.dataset.sound = 'nav'; b.onclick = () => scroll.scrollBy({left: d * scroll.clientWidth * .8, behavior: calm ? 'auto' : 'smooth'}); view.appendChild(b); return b; }, lb = go('l', -1), rb = go('r', 1), spotsX = plan.map(p => p.x + p.w / 2);
    const boards = () => { const a = scroll.scrollLeft / K, z = a + vw, wx = people.map(p => p.x).concat(plan.filter(p => p.kind !== 'swing').map(p => p.x + p.w / 2)), l = wx.filter(v => v < a).length, r = wx.filter(v => v > z).length; lb.hidden = a < 8; rb.hidden = z > W - 8; lb.textContent = '◀' + (l ? ' ' + l : ''); rb.textContent = (r ? r + ' ' : '') + '▶'; lb.setAttribute('aria-label', 'Back, ' + l + ' more friends'); rb.setAttribute('aria-label', 'Further, ' + r + ' more friends'); };
    scroll.addEventListener('scroll', boards, {passive: true}); scroll.addEventListener('wheel', e => { if(!e.deltaX && W > vw + 1){ scroll.scrollLeft += e.deltaY; e.preventDefault(); } }, {passive: false}); boards();
    // one finger moves the garden (the browser's own swipe); a mouse holds and pulls it, and it rolls on a little
    let pull = null, roll = 0; scroll.addEventListener('pointerdown', e => { cancelAnimationFrame(roll); if(e.pointerType === 'mouse' && e.button === 0) pull = {x: e.clientX, s: scroll.scrollLeft, v: 0, l: e.clientX, far: false}; });
    const drag = e => { if(!pull) return; if(!land.isConnected || !(e.buttons & 1)){ drop(); return; } const d = e.clientX - pull.x; if(Math.abs(d) > 6 && !pull.far){ pull.far = true; scroll.classList.add('drag'); } if(pull.far) scroll.scrollLeft = pull.s - d; pull.v = pull.v * .6 + (e.clientX - pull.l) * .4; pull.l = e.clientX; };
    const drop = () => { if(!pull) return; let v = -pull.v; const far = pull.far; pull = null; scroll.classList.remove('drag'); if(!far) return; const stopClick = c => { c.stopPropagation(); c.preventDefault(); }; scroll.addEventListener('click', stopClick, {capture: true, once: true}); setTimeout(() => scroll.removeEventListener('click', stopClick, true), 60); const on = () => { v *= .93; if(Math.abs(v) < .4 || !land.isConnected) return; scroll.scrollLeft += v; roll = requestAnimationFrame(on); }; if(!calm) on(); };
    addEventListener('pointermove', drag); addEventListener('pointerup', drop); addEventListener('pointercancel', drop); scroll.addEventListener('dragstart', e => e.preventDefault());
    let raf = 0, was = 0, t = 0;
    const frame = (now, all) => { const dt = Math.min(.1, was ? (now - was) / 1000 : 0); was = now; t += dt; const a = scroll.scrollLeft / K - 60, z = a + vw + 120; people.forEach(p => { if(all || p.x > a && p.x < z) try { p.draw(t, dt); } catch(e){} }); };
    const loop = now => { if(!land.isConnected) return; if(!document.hidden && now - was > 38) frame(now); raf = requestAnimationFrame(loop); };   // ~25 pictures a second is enough, and only for who you can see
    frame(performance.now(), true); if(!calm) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); cancelAnimationFrame(roll); removeEventListener('pointermove', drag); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); };
  }
  window.HouseGarden = {front, fence, spots, share, place, ride, has, fill, LAND, ground, RIDE};
})();
