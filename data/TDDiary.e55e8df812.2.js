
(function(){
  'use strict';
  const D = document.getElementById('scr-diary'), $i = id => document.getElementById(id); if(!D) return;
  const el = (t, c, h) => { const e = document.createElement(t); e.className = c; if(h) e.innerHTML = h; return e; };
  const book = el('div', 'tdd-book'), l = el('div', 'tdd-left'), r = el('div', 'tdd-right'), pic = el('div', 'tdd-pic', '<canvas width="1040" height="650" aria-hidden="true"></canvas><i></i><i></i><i></i><i></i>'), cv = pic.firstChild;
  D.prepend(book); book.append(l, r); l.append(pic, $i('lesson')); r.append($i('diary'), $i('diary-btns'));
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  let now = {}, on = false, job = 0;
  // openDiary tells us which page it is (before the screen shows)
  const open0 = window.openDiary; if(typeof open0 !== 'function') return;
  window.openDiary = function(ch, lvl, when){ now = {ch, when}; const back = open0.apply(this, arguments); look(); return back; };
  const place = () => { const P = (window.TDPLACE || {})[S.book], B = (window.TDPAGES || {})[S.book], n = P && spot(P); return B && P[n] ? {open: B.open, leaf: B.leaf, pic: P[n]} : null; };
  function words(){
    const h = D.querySelector('.dh'), t = D.querySelector('.dt'); if(!h || !t || h.dataset.tdd) return; h.dataset.tdd = 1;
    const s = h.textContent.replace(/^📔\s*/, ''), m = s.match(/^Chapter (\d): (.*)$/), e = s.match(/^The end of chapter (\d)$/); h.textContent = '';
    if(m || e){ h.append(el('small', '')); h.firstChild.textContent = 'Chapter ' + ROMAN[+(m || e)[1]]; h.append(m ? m[2] : BOOK(S.book).chapters[e[1] - 1].title); if(e) h.firstChild.textContent = 'The end of chapter ' + ROMAN[+e[1]]; } else { const q = s.replace(/^[^A-Za-z0-9"“]+/, '').split(' — '); if(q[1]){ h.append(el('small', '')); h.firstChild.textContent = q[1][0].toUpperCase() + q[1].slice(1); } h.append(q[0]); }
    D.style.setProperty('--hand', Math.max(1.42, Math.min(1.75, 1.75 - (t.textContent.length - 250) / 480)));   // a long day is written smaller
    const lines = t.textContent.split('\n'); t.textContent = '';
    lines.forEach(x => { const p = el('p', ''); x.split(/(\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200D\uFE0F]*)/u).forEach((w, i) => { if(!w) return; if(i % 2){ const q = el('span', 'em'); q.textContent = w; p.append(q); } else p.append(w); }); if(/^\W*THE END\W*$/.test(x)){ p.className = 'fin'; p.textContent = 'The End'; } t.append(p); });
    const lh = D.querySelector('.lh'); if(lh) lh.textContent = lh.textContent.replace(/^💡\s*/, '').replace('? · ', '? ');
  }
  /* ✂️ the picture: a paper-cut place (B.place) with the heroes glued in as cut-outs: YOUR dragon and princess as strong as you built them, the chapter's guests, and you */
  const mk = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; return c; };
  let A, E, M;
  function glue(g, paint, edge, lift){   // one cut-out: paint → warm tone → cream edge → soft shadow
    A = A || mk(); E = E || mk(); const a = A.getContext('2d'), e = E.getContext('2d'), W = cv.width, H = cv.height;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, W, H); a.save(); try { paint(a); } catch(x){ console.warn(x); } a.restore();
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = 1; a.fillStyle = 'rgba(150,92,40,.15)'; a.fillRect(0, 0, W, H);
    // the paper edge follows only what is solid: a soft glow or a shadow stays a glow
    M = M || mk(); const m = M.getContext('2d', {willReadFrequently: true}); m.clearRect(0, 0, W, H); m.drawImage(A, 0, 0); const px = m.getImageData(0, 0, W, H), d = px.data; for(let i = 3; i < d.length; i += 4) d[i] = d[i] > 176 ? 255 : 0; m.putImageData(px, 0, 0);
    e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, W, H); for(let i = 0; i < 20; i++) e.drawImage(M, Math.cos(i * Math.PI / 10) * edge, Math.sin(i * Math.PI / 10) * edge);
    e.globalCompositeOperation = 'source-in'; e.fillStyle = '#F4E7C8'; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'source-over';
    g.save(); g.shadowColor = 'rgba(8,16,12,.6)'; g.shadowBlur = lift || 12; g.shadowOffsetX = 5; g.shadowOffsetY = 8; g.drawImage(E, 0, 0); g.restore(); g.drawImage(A, 0, 0);
  }
  const HI = {armR: -2.4, armL: 2.2}, tilt = (a, x, y, r, f) => { a.translate(x, y); a.rotate(r); f(a); };
  const say = (g, s, x, y, px) => glue(g, a => emo(a, s, x, y, px), 4);
  const SCENES = {
    draprincess(g, ch, when){
      const jail = ch === 'jail', end = when === 'ending', out = when === 'outro', Rd = atScale(150, () => readerSet()), ground = 560, t = .4;
      const H0 = jail ? scHeroes(S.jail ? S.jail.ch : 1, 'built') : end ? scHeroes('ending', 'best') : scHeroes(ch, out ? 'built' : 'story');
      const man = (type, v, x, feet, h, act, flip, prop) => glue(g, a => { const K = diaryChar(type, v, Math.round(h * .8), h); paintChar(a, K, act === 'walk' ? K.walk[(v * 3 + 2) % 8] : act ? K.act(act)[2] : K.still, x, feet, h, flip); if(prop) emo(a, prop[0], x + prop[1], feet - prop[2], prop[3]); }, 5);
      const dragon = (x, feet, pose, k) => glue(g, a => scDragon(a, {dS: H0.dS, dC: H0.dC, x, feet, k: SC_DK[H0.dS] * 1.95 * (k || 1), t, dir: -1, noShadow: true, pose}), 5, 18);
      const tower = act => glue(g, a => scHeroGroup(a, {x: 520, feet: ground + 26, s: H0.pS >= 5 ? 80 : 92, pk: 1.25, pS: H0.pS, pC: H0.pC, t, pAct: act, jail: jail, form: end ? 2 : undefined}), 6, 16);
      const you = x => glue(g, a => paintChar(a, Rd, Rd.act('cheer')[1], x || 905, ground + 34, 205, true), 5), up = {1: [742, 330], 2: [776, 452]}[H0.dS] || [786, 405];
      if(jail && !out){ tower('shy'); say(g, '🔔', 372, 150, 62); say(g, '🔔', 668, 150, 62);
        glue(g, a => { const x0 = 690, x1 = 880, y0 = 250, y1 = 520, bar = x => a.fillRect(x - 5, y0, 10, y1 - y0); a.fillStyle = 'rgba(70,62,96,.8)'; a.fillRect(x0, y0, x1 - x0, y1 - y0); scDragon(a, {dS: H0.dS, dC: H0.dC, x: 785, feet: y1 - 12, k: SC_DK[H0.dS] * (H0.dS < 3 ? 1.6 : 1.1), t, dir: -1, noShadow: true, pose: {hy: 5, ha: .5, lean: .12, wing: .55, tail: -.1, rise: -((TDDragon.STAGES[H0.dS] || {}).fly || 0) * 14}});
          a.fillStyle = '#2E2A3A'; for(let i = 0; i < 7; i++) bar(x0 + i * (x1 - x0) / 6); a.fillRect(x0 - 12, y0 - 12, x1 - x0 + 24, 18); a.fillRect(x0 - 12, y1 - 6, x1 - x0 + 24, 18); a.lineWidth = 11; a.strokeStyle = '#2E2A3A'; a.beginPath(); a.moveTo(x0 - 8, y0 - 8); a.quadraticCurveTo(785, y0 - 80, x1 + 8, y0 - 8); a.stroke(); emo(a, '🔒', x1, 400, 50); }, 5, 16);
        say(g, '🎀', 740, 300, 54); man('kn', 1, 335, ground, 195, 'walk'); man('groom', 0, 205, ground + 22, 225, 'walk', false, ['💍', 62, 110, 52]); you(925); return; }
      if(jail){ glue(g, a => { const c = scCastle(a, 500, 578, 1.62, t); TDPrincess.draw(a, H0.pS || 1, H0.pC, c.x, c.y, (H0.pS >= 5 ? .88 : 1) * 1.75, t, {act: 'cheer'}); a.drawImage(c.front, 0, 0); }, 6, 16);
        glue(g, a => { const o = scDragon(a, {dS: H0.dS, dC: H0.dC, x: 830, feet: 410, k: SC_DK[H0.dS] * 1.5, t, dir: -1, noShadow: true, pose: scDPose('breath', .345, 1)}); scFlame(a, o, [560, 540], 80, H0.dS >= 3 ? H0.dC : 'A', .22, t); }, 5, 16);
        say(g, '💥', 500, 530, 120); man('groom', 0, 190, ground + 20, 215, 'dizzy'); say(g, '🎂', 215, ground - 4, 96); you(905); return; }
      tower(out || end ? 'cheer' : null); dragon(up[0], up[1], out ? scDPose('roar', .55, 2) : scDPose('wing', .4, 1.4), H0.dS > 3 ? .92 : 1); if(out || end) say(g, '❤️', 640, 118, 58);
      if(end){ man('kn', 0, 180, ground + 16, 215); man('pr', 1, 352, ground + 18, 215, null, true); say(g, '🫖', 266, ground - 14, 66); say(g, '☕', 222, ground - 96, 38); say(g, '☕', 312, ground - 96, 38); }
      else if(out){ const [b, oops] = DIARY_OOPS[ch]; man(b, 0, 235, ground + 10, 240, 'dizzy'); say(g, '💫', 235, ground - 236, 62); say(g, oops, 358, ground - 36, 74); }
      else { const [b, c] = DIARY_CAST[ch], x = {2: '👼', 3: '👼', 4: '🐭', 5: '👑', 6: '💘'}[ch], F = TD.SUITORS[c].front, big = b.startsWith('boss'); man(c, 1, 335, ground - 4, 190, 'walk', false, F && [F, 76, 36, 70]); man(b, 0, 205, ground + 22, big ? 250 : 225, 'walk', false, [TD.SUITORS[b].prop || '💐', 66, 112, 56]); if(x) ch === 4 ? say(g, x, 405, ground + 40, 48) : say(g, x, 190, 210, 84); }
      you();
    },
    farmer(g, ch, when){
      const jail = ch === 'jail', end = when === 'ending', out = when === 'outro', n = jail ? 0 : ch, H = window.FD2 && FD2.playHeroes ? FD2.playHeroes() : {fS: 1, gS: 1}, t = .4, y = 590;
      const fS = end ? Math.max(3, H.fS) : jail ? Math.max(1, H.fS) : Math.max(out ? (n === 1 ? 2 : 3) : n === 1 ? 1 : 2, H.fS), gS = end ? Math.max(3, H.gS) : Math.max(out || n > 1 ? 2 : 1, H.gS);
      const man = (x, k, pose, feet) => glue(g, a => TDFarmer.draw(a, fS, H.fC || null, x, feet || y, (k || 1) * 2.75, t, {dir: 1, pose: pose || HI}), 5), goat = (x, k, feet, o) => glue(g, a => TDGoat.draw(a, gS, H.gC || null, x, feet || y + 8, (k || 1) * 3.3, t, Object.assign({dir: -1}, o)), 5);
      const col = (kd, x, k, o, feet) => glue(g, a => FCOL.draw(a, kd, x, feet || y, (k || 1) * 2.55, t, Object.assign({dir: -1}, o)), 5), rot = (kd, x, yy, r, k) => glue(g, a => tilt(a, x, yy, r, q => FCOL.draw(q, kd, 0, 0, (k || 1) * 2.4, t, {dir: -1, pose: {armR: -2.4, armL: -2.4}})), 5);
      if(jail && !out){ glue(g, a => FD2.fd3cScale(a, 720, 560, 2.5, t, {pk: 1}), 5, 16); col('ms', 875, 1, {pose: {armR: -1.8}}); glue(g, a => FD2.fd3cTruck(a, 470, y, 2.7, t, {dir: 1, n: 8, goat: true, gS, gC: H.gC, lights: true}), 5, 16); man(215, 1, {armR: -2.6, armL: -2.4}); return; }
      if(jail){ glue(g, a => FD2.fd3cScale(a, 540, 575, 3.5, t, {crack: true, giant: true}), 5, 16); say(g, '💥', 540, 235, 110); glue(g, a => tilt(a, 800, y, -.25, q => TDGoat.draw(q, gS, H.gC || null, 0, 0, 3.3, t, {dir: -1, pose: {mouth: 1, rise: 6}})), 5); man(235, 1, {armR: -2.8, armL: -2.8}); return; }
      if(end){ [['#E5484D', ['pumpkin', 'corn', 'pepper']], ['#22A867', ['corn', 'pumpkin', 'corn']], ['#3A86FF', ['pepper', 'pumpkin', 'pepper']]].forEach(([c, veg], i) => glue(g, a => fd3bStall(a, 215 + i * 175, 500 - (i % 2) * 14, 3.1, t, {col: c, veg}), 5)); man(330, .95); goat(520, .95); say(g, '🧀', 590, 548, 52); col('lord', 760, 1); say(g, '🧺', 680, 560, 64); return; }
      if(!out){ if(n === 6) glue(g, a => fd3bTractor(a, 300, y, 2.9, t, {dir: 1, rider: true, smoke: true}), 5, 16); else if(n === 5) col('lw', 265, 1.25, {dir: 1}, 560); else col(['', 'co', 'um', 'tr', 'bk'][n], n === 4 ? 320 : 225, 1.12, {dir: 1}); man(n === 6 ? 640 : 610); goat(n === 1 ? 480 : 770); return; }
      if(n === 1){ col('co', 250, 1.05, {dir: 1, pose: {armR: .6, armL: .6}}); say(g, '💤', 320, 340, 62); say(g, '📄', 340, 590, 54); say(g, '📄', 190, 612, 44); }
      if(n === 2){ rot('um', 330, 330, -.35, .85); say(g, '💨', 210, 300, 78); }
      if(n === 3){ col('tr', 190, 1, {dir: -1, pose: {armR: -2.4, armL: -2.4}}); say(g, '👜', 320, 580, 66); say(g, '💨', 285, 470, 54); }
      if(n === 4){ rot('bk', 300, 575, .3, 1); say(g, '💦', 400, 540, 76); say(g, '🔔', 850, 500, 50); }
      if(n === 5){ glue(g, a => { a.save(); a.beginPath(); a.rect(0, 0, cv.width, 560); a.clip(); FCOL.draw(a, 'lw', 265, 655, 3, t, {dir: 1, pose: {armR: -2.4, armL: -2.4}}); a.restore(); a.fillStyle = '#21152F'; a.beginPath(); a.ellipse(265, 562, 105, 22, 0, 0, 7); a.fill(); a.save(); a.beginPath(); a.rect(0, 0, cv.width, 562); a.clip(); FCOL.draw(a, 'lw', 265, 655, 3, t, {dir: 1, pose: {armR: -2.4, armL: -2.4}}); a.restore(); }, 5); say(g, '📄', 850, 560, 48); }
      if(n === 6){ col('lord', 280, 1.12, {dir: 1}); say(g, '🍅', 372, 470, 54); }
      man(610, 1, {armR: -2.8, armL: 2.6}); goat(775);
    },
    night(g, ch, when){   // 🐱🏮 nm-1a: the same paper people as in play. Before = customers · after = full, happy ghosts
      const N = window.TDPaperNight; if(!N) return; const r = (typeof saveRow === 'function' && saveRow().last) || {}, out = when !== 'intro', fS = r.farmer ? FD.stageOf(r.farmer.t || 0) : 1, gS = r.goat ? FD.stageOf(r.goat.t || 0) : 1, y = 596;
      const man = (v, x, feet, k, food) => glue(g, a => { a.translate(x, feet); a.scale(k, k); N.person(a, k, v, .12 + v * .3, food ? {food} : {}); }, 5), gh = (ty, x, yy, s, i) => glue(g, a => N.ghost(a, ty, x, yy, s, .3 + i, {id: i, v: i, f: 1, mood: 'happy', dir: i % 2 ? -1 : 1}), 5, 16);
      if(out && ch === 5){ gh('monsoon', 250, 600, 128, 0); gh('puddle', 430, 320, 120, 1); gh('puddle', 865, 330, 105, 2); gh('muncher', 860, 565, 130, 3); say(g, '🌈', 400, 420, 60); } else if(ch === 5){ man(3, 190, y, 2.7, 'moo'); man(1, 315, y + 12, 2.7); man(4, 860, y, 2.7, 'tea'); gh('puddle', 430, 300, 120, 0); say(g, '☔', 800, 330, 60); } else if(out && ch === 4){ gh('thief', 250, 590, 150, 0); gh('shade', 430, 320, 120, 1); gh('shade', 865, 330, 105, 2); gh('muncher', 860, 565, 130, 3); say(g, '🏮', 335, 400, 56); } else if(ch === 4){ man(3, 190, y, 2.7, 'moo'); man(0, 315, y + 12, 2.7); man(4, 860, y, 2.7, 'tea'); gh('shade', 430, 300, 120, 0); } else if(out && ch === 3){ gh('wraith', 245, 588, 118, 0); gh('slurp', 410, 290, 125, 0); gh('slurp', 865, 320, 115, 2); gh('muncher', 860, 565, 130, 3); } else if(ch === 3){ man(4, 190, y, 2.7, 'moo'); man(2, 315, y + 12, 2.7); man(5, 860, y, 2.7, 'tea'); gh('slurp', 430, 290, 125, 0); } else if(out && ch === 2){ gh('spook', 245, 575, 185, 0); gh('candy', 420, 300, 125, 1); gh('candy', 860, 330, 115, 2); gh('muncher', 860, 560, 130, 3); say(g, '🍬', 345, 400, 50); } else if(out){ gh('belly', 250, 560, 190, 0); gh('sniffy', 420, 300, 120, 1); gh('muncher', 850, 520, 135, 2); say(g, '💤', 335, 400, 56); } else if(ch === 2){ man(5, 190, y, 2.7, 'krok'); man(0, 315, y + 12, 2.7, 'tea'); man(3, 860, y, 2.7, 'krok'); gh('candy', 440, 300, 110, 0); } else { man(2, 190, y, 2.7, 'moo'); man(1, 315, y + 12, 2.7); man(4, 860, y, 2.7, 'tea'); }
      glue(g, a => N.you(a, fS, null, 520, y + 14, 3, .3, {dir: 1}), 5); glue(g, a => N.cat(a, gS, r.goat ? r.goat.m || null : null, 690, y + 18, 4.4, .3, {live: false, dir: -1}), 5); if(out) say(g, '🐾', 690, 330, 54);
    },
    coral(g, ch, when){
      const C = window.CP; if(!C) return; const jail = ch === 'jail', end = when === 'ending', out = when === 'outro', n = jail ? 0 : ch, H = window.CPB && CPB.playHeroes ? CPB.playHeroes() : {fS: 1, gS: 1}, t = .4, y = 590;
      const st = v => end ? Math.max(3, v) : jail ? Math.max(2, v) : n === 1 && !out ? 1 : Math.max(out && n > 1 ? 3 : 2, v), fS = st(H.fS), gS = st(H.gS), fC = H.fC || (end ? 'A' : null), gC = H.gC || (end ? 'A' : null);
      const you = (x, yy, pose, k) => glue(g, a => C.ranger(a, fS, fC, x, yy || y, 2.5 * (k || 1), t, {dir: 1, pose: pose || HI}), 5), octo = (x, yy, o, k) => glue(g, a => C.octo(a, gS, gC, x, yy || y + 8, 3.1 * (k || 1), t, Object.assign({dir: -1, act: out || end ? 1 : 0}, o)), 5);
      const bot = (kd, x, yy, k, o) => glue(g, a => C.bot(a, kd, x, yy, k, t, Object.assign({dir: 1, clean: out || end}, o)), 5, 16), fish = (x, yy, m) => { for(let i = 0; i < m; i++) glue(g, a => i % 3 === 2 ? C.clown(a, x + (i % 3) * 62, yy + (i % 2) * 40 + (i > 2 ? 62 : 0), 3.6, -1) : C.fish(a, x + (i % 3) * 62, yy + (i % 2) * 40 + (i > 2 ? 62 : 0), 3.4, i % 2 ? 1 : -1, ['#FFD23F', '#4CC9F0', '#FF7FA8'][i % 3]), 3, 8); };
      if(jail){ const B = CBE.BINS; glue(g, a => CPB.mountain(a, 745, 580, out ? 2.5 : 2.55, t, {clean: out, f: 1, arms: out ? 0 : .5}), 5, 16); B.forEach((b, i) => glue(g, a => CPB.bin(a, b, 395 + i * 84, 570, 74, 92, t, {open: !out && i === 1 ? .8 : 0}), 4));
        you(185, y, out ? {armR: -2.5, armL: -2.4} : {armR: .2, armL: -1.6}, 1.02); octo(290, y + 14, {dir: 1, act: 0, pose: out ? {up: .9, mouth: 1} : {up: .6}}, .85); if(!out) [['pbottle', 560], ['jar', 620], ['tin', 680]].forEach(([k, x], i) => glue(g, a => CPB.thing(a, k, x, 588 - (i % 2) * 12, 2, {crawl: i, face: 1}), 4)); else fish(410, 330, 5); return; }
      if(end){ bot('spill', 765, 300, 2.3, {dir: -1}); bot('gyre', 200, 550, 2); bot('shark', 290, 330, 1.8); you(440); octo(590); bot('titan', 800, 592, 1.7, {dir: -1}); fish(500, 330, 5); return; }
      if(!out){
        if(n === 1){ bot('bag', 262, 350, 3.6); bot('can', 215, 590, 3.9); you(385, y); octo(705); }
        if(n === 2){ bot('kraken', 285, 570, 4); you(560); octo(720); fish(640, 330, 3); }
        if(n === 3){ bot('ray', 290, 330, 3.4); you(520); octo(690); glue(g, a => [0, 62].forEach(d => { C.ELL(a, 800 + d, 300, 15, 20, '#FFE45C', '#1E2A3A', 4); C.ELL(a, 800 + d, 300, 4.5, 12, '#1E2A3A'); }), 3); }
        if(n === 4){ bot('titan', 275, 590, 2.6); you(520, y, {armR: .2, armL: .4}); octo(650, 0, {pose: {out: .7}}); }
        if(n === 5){ bot('gyre', 300, 565, 3.1); [['can', 190, 190], ['bottle', 430, 170], ['duck', 330, 120], ['bag', 500, 260]].forEach(([k, x, yy], i) => glue(g, a => C.junk(a, x, yy, 4.4, k, i, true), 4)); you(600); octo(750); }
        if(n === 6){ bot('spill', 300, 330, 2.9); [0, 1].forEach(i => glue(g, a => C.drum(a, 200 + i * 105, 590 + i * 10, 2.9, t, {leak: i === 1}), 4)); you(560); octo(720); } }
      else { const B = [0, ['shark', 235, 350, 2.5], ['kraken', 270, 575, 3.8], ['ray', 290, 330, 3.3], ['titan', 275, 590, 2.5], ['gyre', 290, 565, 3], ['spill', 300, 330, 2.8]][n]; bot(B[0], B[1], B[2], B[3]); you(n === 1 ? 400 : 540); octo(710); if(n === 5) glue(g, a => C.junk(a, 430, 250, 5.2, 'duck', 0, true), 4); fish(660, n === 4 ? 200 : 300, 5); }
    }
  };
  // which place a page shows: 1–6 the chapters · 7 the last page · 8 the loss chapter · 9 "I OBJECT!!" (book 1)
  const spot = P => now.when === 'ending' ? 7 : now.ch === 'jail' ? (now.when === 'outro' && P[9] ? 9 : 8) : now.ch === 6 && now.when === 'outro' && S.book === 'coral' ? 7 : now.ch;
  function picture(){
    const B = place(), my = ++job, key = now, g = cv.getContext('2d'), im = new Image(); if(!B || !SCENES[S.book]) return;
    im.onload = () => { if(my !== job) return; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, 0, 0, cv.width, cv.height); SCENES[S.book](g, key.ch, key.when);  }; im.src = B.pic;
  }
  function look(){
    const o = !D.classList.contains('hidden') && !!place() && !!SCENES[S.book];
    if(o){ const B = place(); book.style.setProperty('--open', 'url(' + B.open + ')'); book.style.setProperty('--leaf', 'url(' + B.leaf + ')'); words(); picture(); r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; }
    if(o === on) return; on = o; document.body.classList.toggle('tdd', o); const bg = $i('tdl-bg'); if(o && bg && bg.parentNode !== document.body) document.body.prepend(bg);
  }
  new MutationObserver(() => { if(D.classList.contains('hidden') && on) look(); }).observe(D, {attributes: true, attributeFilter: ['class']});
})();
