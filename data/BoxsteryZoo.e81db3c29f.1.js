
/* ---------- 🔊 the Zoo's own sounds (Boxstery's sfx() looks here when its own table has no such name) ---------- */
const ZOO_SFX = (() => { const t = (hz, s, o) => { try{ UISound.tone(hz, s, o); }catch(e){} }, nz = (s, o) => { try{ UISound.noise(s, o); }catch(e){} }, bell = (n, o) => { try{ UISound.note(n, 0.5, Object.assign({instrument: 'bell', gain: 0.22}, o)); }catch(e){} };
  return {
    tslide: () => { nz(0.09, {gain: 0.2, from: 1600, to: 500}); t(210, 0.06, {type: 'triangle', gain: 0.28, delay: 0.08}); },   // 🧩 a wood tile slides + clacks
    tiles: () => ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => bell(n, {delay: i * 0.08})),   // the picture is whole
    rclick: () => { t(2400, 0.012, {type: 'square', gain: 0.07}); t(900, 0.03, {type: 'triangle', gain: 0.12, delay: 0.01}); },   // 🔄 a ring clicks a notch
    rings: () => { [0, 0.06, 0.12].forEach((d, i) => t(1200 + i * 400, 0.05, {type: 'sine', gain: 0.12, delay: d})); bell('G6', {delay: 0.2}); },
    lamp: k => { t(k ? 520 : 300, 0.09, {type: 'sine', gain: 0.24, slide: k ? 760 : 200}); t(1800, 0.015, {type: 'square', gain: 0.05}); },   // 💡 on = up-bloop · off = down
    lamps: () => ['E6', 'G6', 'B6', 'E7'].forEach((n, i) => bell(n, {delay: i * 0.07, gain: 0.16})),
    firefly: () => [0, 0.11, 0.2, 0.31].forEach((d, i) => t(2600 + i * 300, 0.04, {type: 'sine', gain: 0.07, delay: d})),
    ctick: () => t(3100, 0.01, {type: 'square', gain: 0.07}),   // 🕰️ a hand moves a notch
    clock: () => { t(880, 0.16, {type: 'sine', gain: 0.3}); t(698, 0.3, {type: 'sine', gain: 0.3, delay: 0.2}); },   // cu-ckoo!
    cuckoo: () => { t(880, 0.14, {type: 'sine', gain: 0.26}); t(698, 0.26, {type: 'sine', gain: 0.26, delay: 0.18}); },
    wput: () => { t(160, 0.1, {type: 'triangle', gain: 0.4}); t(1400, 0.02, {type: 'square', gain: 0.06}); },   // ⚖️ a brass weight thunks down
    scale: () => { bell('A6', {gain: 0.2}); bell('E7', {delay: 0.12, gain: 0.14}); },   // level — ding
    mclick: () => { t(3400, 0.02, {type: 'square', gain: 0.1}); t(1700, 0.05, {type: 'triangle', gain: 0.14, delay: 0.02}); },   // 🧲 the pin jumps to the magnet
    mnear: () => t(2200 + Math.random() * 400, 0.008, {type: 'square', gain: 0.035}),   // something metal stirs under the wood
    mdrop: () => { t(260, 0.14, {type: 'triangle', gain: 0.3, slide: 120}); },
    magnet: () => { t(640, 0.12, {type: 'sine', gain: 0.3, slide: 200}); t(130, 0.22, {type: 'triangle', gain: 0.36, delay: 0.1}); }   // the pin plunks into the hole
  }; })();
window.ZOO_SFX = ZOO_SFX;   // 🐞 pb-zoo2b: Boxstery's sfx() reads window.ZOO_SFX — a top-level const is not a window property, so the Zoo's own sounds never played (they fell back to the press click)

/* ---------- 🎨 pictures drawn in code (🐱 🚀 🐟 🏠) — the tiles cut one up, the rings spin one ---------- */
const ZOO_PIC = ['🐱 cat', '🚀 rocket', '🐟 fish', '🏠 house', '🐘 Ellie', '🪲 Lumi', '🐦 Coo', '🦔 Magna', '🐌 Swirl', '🐭 Pip', '🦫 Bram', '🦎 Kami', '🦉 Hoot', '🪶 Tap', '🐢 Shelly', '🦝 Rolo', '🦋 Flutter', '🐝 Buzz', '🐊 Snap', '🦊 Rusty'];   // 📖 pb-zoo2a: 4 … 9 = the maker friends (ENG.ZPIC) · pb-zoo2b 10 … 15
function zooPic(g, k, S, wink){ if(k >= 100 && window.thPicDraw) return thPicDraw(g, k, S, wink);   /* 🍂❄️🌸☀️ pb-r3a seasonal stickers */ const u = S / 256, O = '#3A2418'; g.save(); g.scale(u, u); g.lineJoin = 'round'; g.lineCap = 'round';
  const P = () => g.beginPath(), fill = c => { g.fillStyle = c; g.fill(); }, line = w => { g.lineWidth = w || 7; g.strokeStyle = O; g.stroke(); };
  const ell = (x, y, rx, ry) => { P(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }, poly = pts => { P(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const eye = (x, y, r, shut) => { if(shut){ P(); g.arc(x, y - 2, r, Math.PI * 0.15, Math.PI * 0.85); line(6); } else { ell(x, y, r, r * 1.1); fill('#FFFFFF'); line(5); ell(x + r * 0.2, y + r * 0.15, r * 0.5, r * 0.55); fill(O); ell(x + r * 0.35, y - r * 0.2, r * 0.18, r * 0.18); fill('#FFFFFF'); } };
  if(k === 0){   // 🐱 an orange cat on a sky
    g.fillStyle = '#8FD3FF'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7CC36A'; g.fillRect(0, 206, 256, 50); [[30, 40], [210, 30], [228, 90]].forEach(([x, y]) => { ell(x, y, 22, 12); fill('#FFFFFF'); });
    poly([[56, 112], [66, 30], [118, 84]]); fill('#FF9F43'); line(); poly([[200, 112], [190, 30], [138, 84]]); fill('#FF9F43'); line(); poly([[72, 92], [74, 52], [102, 80]]); fill('#FFC8D2');
    ell(128, 146, 92, 78); fill('#FF9F43'); line(); [[112, 76, 116, 96], [128, 72, 128, 94], [144, 76, 140, 96]].forEach(([a, b, c, d]) => { P(); g.moveTo(a, b); g.lineTo(c, d); line(6); });
    eye(94, 136, 15, false); eye(162, 136, 15, wink); poly([[118, 160], [138, 160], [128, 172]]); fill('#FF6F91'); line(4);
    P(); g.arc(116, 176, 12, 0, Math.PI * 0.9); line(5); P(); g.arc(140, 176, 12, Math.PI * 0.1, Math.PI); line(5);
    [[-1, 160], [-1, 176], [1, 160], [1, 176]].forEach(([s, y]) => { P(); g.moveTo(128 + s * 34, y); g.lineTo(128 + s * 84, y + (y - 168) * 0.6); line(4); }); }
  else if(k === 1){   // 🚀 a rocket in space
    g.fillStyle = '#1D2B5A'; g.fillRect(0, 0, 256, 256); [[20, 30], [60, 80], [230, 40], [200, 120], [30, 180], [90, 230], [240, 210], [160, 20], [110, 60]].forEach(([x, y], i) => { ell(x, y, i % 3 ? 3 : 5, i % 3 ? 3 : 5); fill('#FFF3B0'); });
    ell(40, 226, 46, 30); fill('#A66BFF'); line(5); P(); g.ellipse(40, 226, 70, 12, -0.3, 0, Math.PI * 2); line(5);
    poly([[128, 196], [96, 210], [104, 238], [128, 222], [152, 238], [160, 210]]); fill('#FFC845'); poly([[128, 200], [114, 214], [128, 246], [142, 214]]); fill('#FF6B35');
    P(); g.moveTo(128, 26); g.bezierCurveTo(176, 70, 170, 160, 158, 198); g.lineTo(98, 198); g.bezierCurveTo(86, 160, 80, 70, 128, 26); fill('#F4F1EA'); line();
    P(); g.moveTo(128, 26); g.bezierCurveTo(150, 44, 160, 60, 164, 76); g.lineTo(92, 76); g.bezierCurveTo(96, 60, 106, 44, 128, 26); fill('#E5484D'); line();
    poly([[98, 150], [62, 200], [98, 196]]); fill('#E5484D'); line(); poly([[158, 150], [194, 200], [158, 196]]); fill('#E5484D'); line();
    ell(128, 118, 24, 24); fill('#6EC6FF'); line(); if(wink){ poly([[128, 102], [133, 113], [145, 118], [133, 123], [128, 134], [123, 123], [111, 118], [123, 113]]); fill('#FFFFFF'); } else { ell(120, 112, 7, 7); fill('#FFFFFF'); } }
  else if(k === 2){   // 🐟 a fish under the sea
    g.fillStyle = '#2EC4B6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#F2D59A'; g.fillRect(0, 214, 256, 42); [[44, 214], [210, 214]].forEach(([x, y]) => { P(); g.moveTo(x, y); g.quadraticCurveTo(x - 18, y - 40, x + 6, y - 70); line(8); });
    [[200, 60, 10], [214, 34, 7], [226, 12, 5]].forEach(([x, y, r]) => { ell(x, y, r, r); g.lineWidth = 4; g.strokeStyle = '#E8FFFF'; g.stroke(); });
    poly([[196, 128], [244, 88], [244, 168]]); fill('#FF9F43'); line(); ell(122, 128, 86, 58); fill('#FFD23F'); line();
    [128, 158].forEach(x => { P(); g.moveTo(x, 76); g.quadraticCurveTo(x + 14, 128, x, 180); g.lineWidth = 12; g.strokeStyle = '#3E8EF7'; g.stroke(); });
    poly([[110, 74], [136, 40], [150, 76]]); fill('#FF9F43'); line(5); eye(76, 116, 15, wink); P(); g.arc(56, 146, 10, -0.2, Math.PI * 0.7); line(5); }
  else if(k === 3){   // 🏠 a house on a hill with a sun
    g.fillStyle = '#BDE7FF'; g.fillRect(0, 0, 256, 256); ell(128, 300, 220, 110); fill('#7CC36A'); line(5);
    ell(210, 48, 30, 30); fill('#FFD23F'); line(5); for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4; P(); g.moveTo(210 + Math.cos(a) * 38, 48 + Math.sin(a) * 38); g.lineTo(210 + Math.cos(a) * 50, 48 + Math.sin(a) * 50); line(5); }
    eye(200, 44, 5, false); if(wink){ P(); g.moveTo(214, 44); g.lineTo(224, 44); line(4); } else eye(220, 44, 5, false); P(); g.arc(210, 54, 8, 0.2, Math.PI - 0.2); line(4);
    g.fillStyle = '#7A4E24'; g.fillRect(28, 130, 16, 70); ell(36, 118, 30, 34); fill('#3FBF6F'); line(5);
    P(); g.rect(84, 120, 112, 96); fill('#F7C873'); line(); poly([[70, 124], [140, 62], [210, 124]]); fill('#E5484D'); line();
    P(); g.rect(124, 162, 32, 54); fill('#8A5A2B'); line(5); ell(150, 190, 3, 3); fill(O); P(); g.rect(96, 142, 22, 22); fill('#6EC6FF'); line(4); P(); g.rect(164, 142, 22, 22); fill('#6EC6FF'); line(4); }
  else if(k === 4){   // 🐘 Ellie the elephant (the ⚖️ scale's maker) — she balances a brass weight on her trunk
    g.fillStyle = '#FFE3A3'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#9BD46A'; g.fillRect(0, 210, 256, 46); [[34, 40], [222, 54]].forEach(([x, y]) => { ell(x, y, 24, 12); fill('#FFFFFF'); });
    ell(52, 118, 46, 60); fill('#8FA9C9'); line(); ell(58, 120, 28, 40); fill('#F7B6C8'); ell(204, 118, 46, 60); fill('#8FA9C9'); line(); ell(198, 120, 28, 40); fill('#F7B6C8');
    ell(128, 116, 70, 66); fill('#A9C1DD'); line();
    P(); g.moveTo(112, 150); g.bezierCurveTo(104, 196, 120, 226, 150, 222); g.bezierCurveTo(168, 218, 170, 198, 156, 196); g.bezierCurveTo(146, 196, 142, 206, 136, 200); g.bezierCurveTo(130, 190, 140, 168, 144, 150); g.closePath(); fill('#A9C1DD'); line();
    [[100, 162], [156, 162]].forEach(([x, y], i) => { P(); g.moveTo(x, y); g.quadraticCurveTo(x + (i ? 10 : -10), y + 20, x + (i ? 4 : -4), y + 30); g.lineWidth = 11; g.strokeStyle = O; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#FFFBEA'; g.stroke(); });
    P(); g.rect(150, 166, 34, 28); fill('#C9A055'); line(5); P(); g.rect(160, 158, 14, 9); fill('#9C6E1E'); line(4);
    eye(100, 108, 14, false); eye(156, 108, 14, wink); ell(84, 136, 11, 7); fill('#FF9FB4'); ell(172, 136, 11, 7); fill('#FF9FB4'); }
  else if(k === 5){   // 🪲 Lumi the firefly (the 💡 lamps' maker) — a round bug with a big glowing tail on a night sky
    g.fillStyle = '#1B2350'; g.fillRect(0, 0, 256, 256); [[24, 30], [70, 210], [222, 36], [236, 170], [40, 140], [190, 228], [150, 24]].forEach(([x, y], i) => { ell(x, y, i % 2 ? 3 : 4, i % 2 ? 3 : 4); fill('#FFF3B0'); });
    const gr = g.createRadialGradient(128, 176, 6, 128, 176, 96); gr.addColorStop(0, 'rgba(255,245,150,1)'); gr.addColorStop(0.45, 'rgba(255,225,90,.55)'); gr.addColorStop(1, 'rgba(255,225,90,0)'); g.fillStyle = gr; g.fillRect(0, 60, 256, 196);
    ell(76, 120, 40, 24); fill('rgba(220,240,255,.85)'); line(5); ell(180, 120, 40, 24); fill('rgba(220,240,255,.85)'); line(5);
    ell(128, 172, 46, 46); fill('#FFF59A'); line(); ell(128, 112, 50, 40); fill('#5B4A8A'); line();
    ell(128, 70, 40, 34); fill('#8A78D2'); line(); [[-1], [1]].forEach(([s]) => { P(); g.moveTo(128 + s * 14, 40); g.quadraticCurveTo(128 + s * 30, 10, 128 + s * 46, 16); line(5); ell(128 + s * 46, 16, 7, 7); fill('#FFF59A'); line(4); });
    eye(112, 70, 11, false); eye(144, 70, 11, wink); P(); g.arc(128, 84, 8, 0.2, Math.PI - 0.2); g.lineWidth = 4; g.strokeStyle = '#FFF59A'; g.stroke(); }
  else if(k === 6){   // 🐦 Coo the cuckoo (the 🕰️ clock's maker) — out of her little clock door
    g.fillStyle = '#B9733A'; g.fillRect(0, 0, 256, 256); for(let i = 0; i < 6; i++){ P(); g.moveTo(0, 20 + i * 44); g.lineTo(256, 20 + i * 44); g.lineWidth = 3; g.strokeStyle = '#9A5C2A'; g.stroke(); }
    P(); g.moveTo(54, 236); g.lineTo(54, 104); g.arc(128, 104, 74, Math.PI, 0); g.lineTo(202, 236); g.closePath(); fill('#3A2418'); P(); g.moveTo(54, 236); g.lineTo(54, 104); g.arc(128, 104, 74, Math.PI, 0); g.lineTo(202, 236); line();
    P(); g.rect(40, 200, 176, 18); fill('#E8B04A'); line(5);
    poly([[100, 150], [64, 190], [110, 178]]); fill('#FF8A3D'); line(5); ell(128, 150, 50, 46); fill('#FFD23F'); line(); ell(146, 160, 24, 18); fill('#FFB52E'); line(5);
    ell(128, 92, 40, 36); fill('#FFD23F'); line(); poly([[160, 92], [196, 100], [160, 108]]); fill('#FF8A3D'); line(5); P(); g.moveTo(112, 58); g.quadraticCurveTo(118, 40, 132, 52); line(5);
    eye(118, 86, 12, false); eye(146, 86, 10, wink); ell(108, 104, 8, 5); fill('#FF9FB4');
    [[116, 196], [140, 196]].forEach(([x, y]) => { P(); g.moveTo(x, y - 4); g.lineTo(x, y + 6); line(5); }); }
  else if(k === 7){   // 🦔 Magna the mole (the 🧲 magnet's maker) — pink nose, digging paws, a red magnet
    g.fillStyle = '#C99A5B'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8FD3FF'; g.fillRect(0, 0, 256, 54); g.fillStyle = '#7CC36A'; g.fillRect(0, 48, 256, 12);
    [[40, 110, 18], [210, 200, 14], [36, 214, 10], [222, 100, 9]].forEach(([x, y, r]) => { ell(x, y, r, r * 0.7); fill('#A97B42'); });
    ell(128, 158, 86, 82); fill('#6B5A4E'); line(); ell(128, 182, 50, 44); fill('#8C7A6B');
    ell(128, 132, 22, 16); fill('#FF8FB0'); line(5); ell(122, 128, 5, 4); fill('#FFFFFF');
    eye(98, 104, 9, false); eye(158, 104, 9, wink);
    [[-1], [1]].forEach(([s]) => { ell(128 + s * 66, 196, 22, 16); fill('#FF8FB0'); line(5); for(let j = -1; j <= 1; j++){ P(); g.moveTo(128 + s * 66 + j * 9, 206); g.lineTo(128 + s * 66 + j * 9, 216); line(4); } });
    P(); g.moveTo(104, 214); g.lineTo(104, 176); g.arc(128, 176, 24, Math.PI, 0); g.lineTo(152, 214); g.lineTo(138, 214); g.lineTo(138, 176); g.arc(128, 176, 10, 0, Math.PI, true); g.lineTo(118, 214); g.closePath(); fill('#E5484D'); line(5);
    P(); g.rect(104, 206, 14, 10); fill('#DDE3EA'); line(4); P(); g.rect(138, 206, 14, 10); fill('#DDE3EA'); line(4); }
  else if(k === 8){   // 🐌 Swirl the snail (the 🔄 rings' maker) — her shell IS a ring puzzle
    g.fillStyle = '#C8F0B0'; g.fillRect(0, 0, 256, 256); P(); g.moveTo(-10, 250); g.quadraticCurveTo(128, 150, 266, 236); g.lineTo(266, 266); g.lineTo(-10, 266); fill('#5FB34A'); line(5);
    P(); g.moveTo(30, 212); g.bezierCurveTo(40, 170, 120, 176, 214, 190); g.bezierCurveTo(240, 194, 244, 214, 220, 218); g.lineTo(40, 222); g.closePath(); fill('#F6E08A'); line();
    [[-1, 200], [1, 222]].forEach(([s, x]) => { P(); g.moveTo(x, 186); g.lineTo(x + s * 4, 140); line(6); ell(x + s * 4, 136, 9, 9); fill('#F6E08A'); line(5); });
    ell(120, 118, 84, 80); fill('#FF9F6B'); line();
    P(); for(let a = 0; a < Math.PI * 5.2; a += 0.08){ const rr = 6 + a * 4.6; g.lineTo(120 + Math.cos(a) * rr, 118 + Math.sin(a) * rr); } g.lineWidth = 9; g.strokeStyle = '#C8553D'; g.stroke(); g.lineWidth = 5; g.strokeStyle = O; g.stroke();
    eye(198, 132, 6, false); eye(226, 134, 6, wink); P(); g.arc(214, 168, 8, 0.3, Math.PI - 0.3); line(4); }
  else if(k === 9){   // 🐭 Pip the box-mouse (our friend) — big ears, a key on his tail
    g.fillStyle = '#F3D9F7'; g.fillRect(0, 0, 256, 256); [[30, 30], [226, 228], [220, 30], [34, 222]].forEach(([x, y]) => { poly([[x, y - 10], [x + 3, y - 3], [x + 10, y], [x + 3, y + 3], [x, y + 10], [x - 3, y + 3], [x - 10, y], [x - 3, y - 3]]); fill('#FFFFFF'); });
    P(); g.moveTo(176, 200); g.bezierCurveTo(240, 210, 236, 150, 210, 150); g.bezierCurveTo(190, 150, 192, 176, 210, 172); g.lineWidth = 7; g.strokeStyle = O; g.stroke();
    ell(214, 160, 9, 9); fill('#FFC845'); line(4);
    ell(60, 76, 48, 48); fill('#B8B8C8'); line(); ell(60, 76, 30, 30); fill('#FFB6C9'); ell(196, 76, 48, 48); fill('#B8B8C8'); line(); ell(196, 76, 30, 30); fill('#FFB6C9');
    ell(128, 140, 76, 70); fill('#CFCFDC'); line(); ell(128, 176, 38, 26); fill('#EDEDF4');
    eye(100, 128, 16, false); eye(156, 128, 16, wink); ell(128, 162, 12, 9); fill('#FF6F91'); line(4);
    [[-1, 166], [-1, 178], [1, 166], [1, 178]].forEach(([s, y]) => { P(); g.moveTo(128 + s * 22, y); g.lineTo(128 + s * 70, y + (y - 172) * 0.8); line(3); });
    P(); g.arc(120, 180, 8, 0.1, Math.PI * 0.9); line(4); P(); g.arc(136, 180, 8, 0.1, Math.PI * 0.9); line(4); }
  else if(k === 10){   // 🦫 Bram the beaver (the 🚰 pipes' maker) — buck teeth, a flat tail, a little water-wheel
    g.fillStyle = '#BFE8FF'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4FA8E8'; g.fillRect(0, 196, 256, 60); [[20, 214], [80, 228], [150, 210], [214, 230]].forEach(([x, y]) => { P(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 8, x + 28, y); g.lineWidth = 4; g.strokeStyle = '#E8F8FF'; g.stroke(); });
    ell(206, 150, 30, 30); fill('#B07A3E'); line(5); for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4; P(); g.moveTo(206, 150); g.lineTo(206 + Math.cos(a) * 40, 150 + Math.sin(a) * 40); line(6); }
    P(); g.ellipse(64, 196, 40, 18, -0.3, 0, Math.PI * 2); fill('#6B4A2A'); line(5); for(let i = -2; i <= 2; i++){ P(); g.moveTo(44 + i * 8, 186); g.lineTo(84 + i * 8, 206); g.lineWidth = 2; g.strokeStyle = '#4A3018'; g.stroke(); }
    ell(66, 86, 20, 20); fill('#8A5A2B'); line(5); ell(170, 86, 20, 20); fill('#8A5A2B'); line(5);
    ell(118, 140, 76, 72); fill('#A0693A'); line(); ell(118, 160, 42, 32); fill('#D9B48A');
    eye(92, 124, 13, false); eye(144, 124, 13, wink); ell(118, 148, 14, 10); fill('#3A2418');
    P(); g.rect(106, 162, 11, 18); fill('#FFFFFF'); line(4); P(); g.rect(119, 162, 11, 18); fill('#FFFFFF'); line(4); }
  else if(k === 11){   // 🦎 Kami the chameleon (the 🎨 paint's maker) — half of her turns a new colour, a curly tail, a paint drop
    g.fillStyle = '#FFF3D6'; g.fillRect(0, 0, 256, 256); [['#E5484D', 30, 40], ['#FFD23F', 226, 44], ['#2F6BEA', 34, 220]].forEach(([c, x, y]) => { P(); g.moveTo(x, y - 16); g.quadraticCurveTo(x + 14, y + 4, x, y + 12); g.quadraticCurveTo(x - 14, y + 4, x, y - 16); fill(c); line(4); });
    P(); g.moveTo(20, 196); g.lineTo(236, 196); g.lineWidth = 10; g.strokeStyle = '#8A5A2B'; g.stroke();
    P(); g.moveTo(170, 170); g.bezierCurveTo(236, 170, 236, 100, 200, 104); g.bezierCurveTo(176, 108, 184, 140, 204, 132); g.lineWidth = 16; g.strokeStyle = O; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#3FBF6F'; g.stroke();
    const gr = g.createLinearGradient(60, 0, 190, 0); gr.addColorStop(0, '#3FBF6F'); gr.addColorStop(0.55, '#3FBF6F'); gr.addColorStop(0.6, '#A66BFF'); gr.addColorStop(1, '#A66BFF');
    P(); g.ellipse(120, 150, 72, 42, 0, 0, Math.PI * 2); g.fillStyle = gr; g.fill(); line();
    [80, 112, 150].forEach(x => { P(); g.moveTo(x, 190); g.lineTo(x - 4, 196); line(5); });
    P(); g.moveTo(60, 120); g.quadraticCurveTo(40, 80, 84, 74); g.quadraticCurveTo(112, 76, 110, 112); g.closePath(); fill('#3FBF6F'); line();
    ell(76, 104, 20, 20); fill('#FFFFFF'); line(5); if(wink){ P(); g.moveTo(64, 106); g.lineTo(88, 106); line(5); } else { ell(80, 104, 9, 9); fill(O); }
    P(); g.arc(56, 122, 10, 0.2, Math.PI * 0.9); line(4); }
  else if(k === 12){   // 🦉 Hoot the owl (the ⭐ stars' maker) — round eyes, a moon, a tiny constellation
    g.fillStyle = '#1B2350'; g.fillRect(0, 0, 256, 256); ell(206, 52, 26, 26); fill('#FFF3B0'); ell(218, 44, 22, 22); fill('#1B2350');
    const st = [[30, 40], [58, 24], [86, 44], [64, 70]]; P(); st.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = 2; g.strokeStyle = 'rgba(255,240,170,.7)'; g.stroke(); st.forEach(([x, y]) => { ell(x, y, 4, 4); fill('#FFF3B0'); });
    P(); g.moveTo(40, 232); g.lineTo(216, 232); g.lineWidth = 12; g.strokeStyle = '#7A4E24'; g.stroke();
    poly([[78, 74], [92, 40], [110, 70]]); fill('#9C6E3E'); line(5); poly([[178, 74], [164, 40], [146, 70]]); fill('#9C6E3E'); line(5);
    ell(128, 148, 76, 86); fill('#9C6E3E'); line(); ell(128, 178, 46, 46); fill('#E8D3A8');
    for(let i = 0; i < 3; i++) for(let j = 0; j < 2; j++){ P(); g.arc(110 + j * 36 - (i % 2) * 18 + 18, 160 + i * 16, 8, 0.2, Math.PI - 0.2); g.lineWidth = 3; g.strokeStyle = '#B88A55'; g.stroke(); }
    ell(98, 116, 28, 28); fill('#FFFFFF'); line(5); ell(158, 116, 28, 28); fill('#FFFFFF'); line(5); ell(100, 118, 13, 13); fill(O);
    if(wink){ P(); g.moveTo(140, 118); g.lineTo(176, 118); line(5); } else { ell(160, 118, 13, 13); fill(O); }
    poly([[120, 136], [136, 136], [128, 152]]); fill('#FFB52E'); line(4); [[100, 226], [156, 226]].forEach(([x, y]) => { P(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); line(6); }); }
  else if(k === 13){   // 🪶 Tap the woodpecker (the 🤜 knock code's maker) — a red cap, pecking a tree trunk
    g.fillStyle = '#D6F2C2'; g.fillRect(0, 0, 256, 256); P(); g.rect(150, 0, 70, 256); fill('#8A5A2B'); line(); for(let i = 0; i < 6; i++){ P(); g.moveTo(160 + (i % 2) * 20, 20 + i * 40); g.quadraticCurveTo(180, 30 + i * 40, 200 + (i % 2) * 10, 22 + i * 40); g.lineWidth = 3; g.strokeStyle = '#6B4420'; g.stroke(); }
    [[146, 96], [140, 110], [146, 124]].forEach(([x, y]) => { P(); g.moveTo(x, y); g.lineTo(x - 10, y - 2); g.lineWidth = 3; g.strokeStyle = O; g.stroke(); });   // tok-tok lines
    P(); g.moveTo(60, 210); g.lineTo(80, 150); g.lineTo(100, 214); g.closePath(); fill('#3A3A44'); line(5);
    ell(86, 150, 44, 56); fill('#33333D'); line(); ell(96, 160, 26, 38); fill('#FFFFFF');
    ell(96, 86, 36, 34); fill('#33333D'); line(); P(); g.moveTo(70, 62); g.quadraticCurveTo(96, 34, 122, 62); g.quadraticCurveTo(96, 70, 70, 62); fill('#E5484D'); line(5);
    poly([[126, 84], [150, 92], [126, 98]]); fill('#FFC845'); line(4); ell(102, 96, 12, 7); fill('#FFFFFF'); eye(104, 82, 9, wink); }
  else if(k === 14){   // 🐢 Shelly the turtle (the 🫧 bubble level's maker) — a hexagon shell, a little spirit level on it
    g.fillStyle = '#CFF0E8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#9BD46A'; g.fillRect(0, 210, 256, 46);
    [[60, 206], [176, 206]].forEach(([x, y]) => { ell(x, y, 18, 12); fill('#7CC36A'); line(5); }); ell(214, 166, 30, 26); fill('#7CC36A'); line(); eye(212, 158, 8, false); eye(232, 160, 7, wink); P(); g.arc(222, 172, 8, 0.3, Math.PI - 0.3); line(4);
    P(); g.moveTo(30, 186); g.bezierCurveTo(30, 70, 200, 70, 200, 186); g.closePath(); fill('#3FA36A'); line();
    for(let i = 0; i < 3; i++){ const x = 70 + i * 46, y = 146; poly([[x - 20, y], [x - 10, y - 18], [x + 10, y - 18], [x + 20, y], [x + 10, y + 18], [x - 10, y + 18]]); fill('#5CC48A'); line(4); }
    P(); g.rect(64, 100, 100, 18); fill('#E8FFF6'); line(4); P(); g.rect(106, 100, 16, 18); fill('#9BE37A'); ell(114, 109, 8, 6); fill('#FFFFFF'); line(2); }
  else if(k >= 16 && window.zoo3Pic) zoo3Pic(g, k, wink, {P, fill, line, ell, poly, eye, O});   // 🦓 pb-zoo2c portraits 16 … 19 (BoxsteryZoo3)
  else {   // 🦝 Rolo the raccoon (the 🎲 dice's maker) — a mask, a striped tail, two dice
    g.fillStyle = '#FDE6C8'; g.fillRect(0, 0, 256, 256);
    P(); g.moveTo(188, 216); g.bezierCurveTo(250, 200, 250, 120, 214, 110); g.lineWidth = 26; g.strokeStyle = O; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#9C9AA6'; g.stroke();
    [[228, 190], [238, 158], [230, 128]].forEach(([x, y]) => { ell(x, y, 10, 6); fill('#3A3A44'); });
    poly([[68, 82], [74, 30], [112, 70]]); fill('#8E8C98'); line(5); poly([[188, 82], [182, 30], [144, 70]]); fill('#8E8C98'); line(5);
    ell(128, 134, 84, 72); fill('#A9A7B3'); line(); P(); g.moveTo(52, 120); g.quadraticCurveTo(128, 90, 204, 120); g.quadraticCurveTo(190, 150, 128, 140); g.quadraticCurveTo(66, 150, 52, 120); fill('#3A3A44');
    eye(98, 122, 12, false); eye(158, 122, 12, wink); ell(128, 160, 34, 22); fill('#F4F1EA'); ell(128, 154, 10, 8); fill(O);
    [[70, 214, 5], [124, 220, 3]].forEach(([x, y, v]) => { P(); g.rect(x - 22, y - 22, 44, 44); fill('#FFFFFF'); line(5); const D = {3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]}[v]; D.forEach(([a, b]) => { ell(x + a * 11, y + b * 11, 5, 5); fill(O); }); }); }
  g.restore(); }
const ZOO_PICS = {};
function zooPicCanvas(k, wink, S){ const key = k + (wink ? 'w' : '') + (S || 256); if(ZOO_PICS[key]) return ZOO_PICS[key]; const c = document.createElement('canvas'); c.width = c.height = S || 256; zooPic(c.getContext('2d'), k, c.width, wink); return (ZOO_PICS[key] = c); }
function zooTexOf(canvas){ const t = new K.T.CanvasTexture(canvas); t.colorSpace = K.T.SRGBColorSpace; return t; }

/* ---------- 🧱 small builders ---------- */
function zMk(P, name, b, parent, outline){ const m = b.mesh(K.TOON, outline !== false), h = new K.T.Group(); h.add(m); if(name){ h.userData.part = name; h.userData.lockId = P.l.id; P.parts[name] = h; } (parent || P.zoo.grp).add(h); return h; }
function zBasic(geo, color, o){ const m = new K.T.Mesh(geo, new K.T.MeshBasicMaterial(Object.assign({color}, o || {}))); m.userData.keepGeo = true; return m; }
function zPlane(w, h, tex, o){ return new K.T.Mesh(new K.T.PlaneGeometry(w, h), new K.T.MeshBasicMaterial(Object.assign({map: tex, transparent: true}, o || {}))); }
function zGlowTex(){ return ZOO_PICS.glow || (ZOO_PICS.glow = sgTex((g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,170,1)'); gr.addColorStop(0.35, 'rgba(255,220,90,.55)'); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, 64, 64)); }
function zGlow(sz){ const m = zPlane(sz, sz, zGlowTex(), {depthWrite: false, blending: K.T.AdditiveBlending, opacity: 0}); m.raycast = () => {}; return m; }
function zTag(P, name, obj){ obj.userData.part = name; obj.userData.lockId = P.l.id; P.parts[name] = obj; return obj; }
const zLerp = (a, b, k) => a + (b - a) * k;

/* ---------- 🔐 the build (called from makeLock) ---------- */
const RING_EDGE = {2: [0.92, 0.6, 0.3], 3: [0.92, 0.7, 0.48, 0.26]};
const SCALE_PIV = 0.42, SCALE_ARM = 0.66, SCALE_HANG = 0.36;   // ⚖️ (× r) the pivot height · half the beam · how low the pans hang
function buildZoo(P, base, mk, pinKnob){ const {T, Bld, G: GE, M: MX} = K, l = P.l, r = l.r, m = l.mod, z = l.zp, S = r * 1.56, c = S / 3;
  const Z = P.zoo = {kind: m, grp: new T.Group(), sk: 0, st: null, sel: 0, pend: 0, solvedT: 0, hk: '', hint: null, twist: m === 'rings'}; P.rise.add(Z.grp);
  const cellXY = i => [((i % 3) - 1) * c, (1 - Math.floor(i / 3)) * c];
  if(m === 'tiles'){   // 🧩 a recessed tray · 8 wood tiles each carrying a piece of the picture · a gap bottom-right when whole
    if(BQ.on){ bqTray(base, S + 0.05, S + 0.05, '#24140C', 1); } else { base.add(GE.box, '#24140C', MX(0, 0, 0.02, 0, 0, 0, S + 0.05, S + 0.05, 0.03)); base.add(GE.box, WOOD.brassD, MX(0, S / 2 + 0.03, 0.04, 0, 0, 0, S + 0.1, 0.03, 0.05)); base.add(GE.box, WOOD.brassD, MX(0, -S / 2 - 0.03, 0.04, 0, 0, 0, S + 0.1, 0.03, 0.05)); }
    const pic = zooPicCanvas(z.pic, false), num = !G || (G.L.tier || 0) <= 2; Z.tile = {};
    for(let v = 1; v <= 8; v++){ const b = new Bld(); if(BQ.on) bqBlock(b, c * 0.95, c * 0.95, 0.05, 0.014, bqWood('#E8D3A8', {sun: 0}), 0, 0, 0.055); else b.add(GE.box, '#E8D3A8', MX(0, 0, 0.055, 0, 0, 0, c * 0.95, c * 0.95, 0.05)); const h = zMk(P, 'zt' + v, b, null, true);
      const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 96; const g2 = cv2.getContext('2d'), sx = ((v - 1) % 3) * 256 / 3, sy = Math.floor((v - 1) / 3) * 256 / 3; g2.drawImage(pic, sx, sy, 256 / 3, 256 / 3, 0, 0, 96, 96);
      if(v === z.glue){ g2.fillStyle = 'rgba(255,190,60,.45)'; g2.fillRect(0, 0, 96, 96); g2.strokeStyle = '#E8A020'; g2.lineWidth = 9; g2.strokeRect(4.5, 4.5, 87, 87); [[8, 8], [88, 8], [8, 88], [88, 88]].forEach(([a, b2]) => { g2.fillStyle = '#E8A020'; g2.beginPath(); g2.arc(a, b2, 13, 0, 7); g2.fill(); g2.fillStyle = 'rgba(255,255,255,.7)'; g2.beginPath(); g2.arc(a - 4, b2 - 4, 4, 0, 7); g2.fill(); }); g2.font = '26px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('🐾', 48, 50); }   // 🐱 pb-zoo2d Mitten's GLUE: amber drops + her paw print
      if(num){ g2.fillStyle = 'rgba(255,255,255,.8)'; g2.beginPath(); g2.arc(14, 14, 11, 0, 7); g2.fill(); g2.fillStyle = '#4A2A18'; g2.font = '700 16px Fredoka, sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(String(v), 14, 15); }   // 🔦 small numbers help the first time
      const pl = zPlane(c * 0.9, c * 0.9, zooTexOf(cv2), {transparent: false}); pl.position.z = 0.082; h.add(pl); Z.tile[v] = h; }
    Z.whole = zPlane(S * 0.98, S * 0.98, zooTexOf(pic), {opacity: 0, depthWrite: false}); Z.whole.position.z = 0.09; Z.whole.raycast = () => {}; Z.grp.add(Z.whole);
    Z.wink = zooTexOf(zooPicCanvas(z.pic, true)); Z.cellXY = cellXY; }
  else if(m === 'rings'){   // 🔄 2–3 rings + a fixed middle, all cut from ONE drawing (+ a trail of stars from the middle to the rim) · a ▲ at the top
    const E = RING_EDGE[z.n], RM = E[0] * r, cvs = document.createElement('canvas'); cvs.width = cvs.height = 256; const g2 = cvs.getContext('2d');
    g2.save(); g2.beginPath(); g2.arc(128, 128, 128, 0, 7); g2.clip(); g2.drawImage(zooPicCanvas(z.pic, false), 0, 0); g2.restore();
    for(let i = 1; i <= 6; i++){ const d = i * 20, a = -Math.PI / 3; g2.fillStyle = i % 2 ? '#FFD23F' : '#FF6F91'; g2.strokeStyle = '#3A2418'; g2.lineWidth = 3; g2.beginPath();
      for(let q = 0; q < 10; q++){ const aa = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 5 : 11; g2.lineTo(128 + Math.cos(a) * d + Math.cos(aa) * rr, 128 + Math.sin(a) * d + Math.sin(aa) * rr); } g2.closePath(); g2.fill(); g2.stroke(); }
    const tex = zooTexOf(cvs), uvFix = geo => { const p = geo.attributes.position, uv = geo.attributes.uv; for(let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / RM + 1) / 2, (p.getY(i) / RM + 1) / 2); uv.needsUpdate = true; return geo; };
    if(BQ.on){ base.add(GE.cyl8, '#24140C', MX(0, 0, 0.02, Math.PI / 2, 0, 0, RM * 2, 0.03, RM * 2)); base.paintV(bqTurn([[RM * 0.98, 0], [RM * 1.09, 0], [RM * 1.1, 0.025], [RM * 1.05, 0.045], [RM * 0.99, 0.04]], 28), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, 0, 0.02)); [0.25, 0.75, 1.25, 1.75].forEach(t => bqScrew(base, Math.cos(t * Math.PI) * RM * 1.045, Math.sin(t * Math.PI) * RM * 1.045, 0.062, 0.034, t * 3)); } else base.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.02, Math.PI / 2, 0, 0, RM * 2.12, 0.04, RM * 2.12)); base.add(GE.prism, WOOD.cream, MX(0, RM + 0.035, 0.06, 0, 0, Math.PI, 0.09, 0.07, 0.03));
    Z.ring = []; Z.rm = []; Z.ang = []; Z.res = 0;
    for(let j = 0; j < z.n; j++){ const h = new T.Group(); zTag(P, 'zr' + j, h); const mesh = new T.Mesh(uvFix(new T.RingGeometry(E[j + 1] * r + 0.004, E[j] * r - 0.004, 48, 1)), new T.MeshBasicMaterial({map: tex}));
      mesh.position.z = 0.05 + j * 0.004; h.add(mesh); const sel = zBasic(new T.RingGeometry(E[j] * r - 0.016, E[j] * r - 0.004, 48, 1), 0xFFE36A, {transparent: true, opacity: 0, depthWrite: false}); sel.position.z = 0.062; sel.raycast = () => {}; h.add(sel); h.userData.sel = sel;
      const mk2 = new T.Object3D(); mk2.position.set(0, (E[j] + E[j + 1]) / 2 * r, 0.06); h.add(mk2); Z.rm.push(mk2); Z.grp.add(h); Z.ring.push(h); Z.ang.push(z.start[j] * Math.PI / 4); }
    const mid = new T.Mesh(uvFix(new T.CircleGeometry(E[z.n] * r, 32)), new T.MeshBasicMaterial({map: tex})); mid.position.z = 0.05; Z.grp.add(mid);
    for(let j = 1; j < E.length; j++){ const ln = zBasic(new T.RingGeometry(E[j] * r - 0.005, E[j] * r + 0.005, 48, 1), 0x3A2418); ln.position.z = 0.068; ln.raycast = () => {}; Z.grp.add(ln); } }
  else if(m === 'lamps'){   // 💡 3 × 3 lamps in brass cups — some start dark
    base.add(GE.box, '#24140C', MX(0, 0, 0.02, 0, 0, 0, S + 0.04, S + 0.04, 0.03)); if(BQ.on) bqRim(base, 0, 0, S + 0.06, S + 0.06, 0.035); Z.lamp = []; Z.pop = [];
    if(z.diag){ const xp = zPlane(S, S, sgTex((g, w) => { const q = w / 3; g.strokeStyle = '#FFD86B'; g.lineWidth = w * 0.025; g.setLineDash([w * 0.03, w * 0.03]); for(let a = 0; a < 2; a++) for(let b2 = 0; b2 < 2; b2++){ g.beginPath(); g.moveTo(q * (a + 0.5), q * (b2 + 0.5)); g.lineTo(q * (a + 1.5), q * (b2 + 1.5)); g.moveTo(q * (a + 1.5), q * (b2 + 0.5)); g.lineTo(q * (a + 0.5), q * (b2 + 1.5)); g.stroke(); } }, 192, 192), {depthWrite: false}); xp.position.z = 0.038; xp.raycast = () => {}; Z.grp.add(xp); }   // 🪲 pb-zoo2d Lumi's twist: gold dashes join the DIAGONAL neighbours
    for(let i = 0; i < 9; i++){ const [x, y] = cellXY(i), b = new Bld(); if(BQ.on) bqCup(b, c * 0.41, 0, 0, 0.03, WOOD.brassD, 8); else b.add(GE.cyl8, WOOD.brassD, MX(0, 0, 0.045, Math.PI / 2, 0, 0, c * 0.82, 0.04, c * 0.82)); const h = zMk(P, 'zl' + i, b, null, true); h.position.set(x, y, 0);
      const d = zBasic(GE.ico1, 0x3A2A1E); d.scale.set(c * 0.56, c * 0.56, c * 0.36); d.position.z = 0.075; h.add(d); const gl = zGlow(c * 1.5); gl.position.z = 0.1; h.add(gl); Z.lamp.push({h, d, gl, k: 0, broken: i === z.broken}); Z.pop.push(0);
      if(i === z.broken){ const cr = zPlane(c * 0.6, c * 0.6, sgTex((g, w) => { g.strokeStyle = '#1A120C'; g.lineWidth = w * 0.06; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.3, w * 0.12); g.lineTo(w * 0.52, w * 0.42); g.lineTo(w * 0.38, w * 0.55); g.lineTo(w * 0.66, w * 0.9); g.moveTo(w * 0.52, w * 0.42); g.lineTo(w * 0.8, w * 0.36); g.stroke(); }, 64, 64), {depthWrite: false});
        cr.position.z = 0.135; cr.raycast = () => {}; h.add(cr); d.rotation.z = 0.35; } }   // 💡 pb-zoo2a the broken lamp: grey, cracked, a bit crooked
    const ff = new T.Group(), fb = zBasic(GE.ico1, 0xFFF59A); fb.scale.setScalar(0.05); ff.add(fb); const fg = zGlow(0.3); fg.material.opacity = 0.9; ff.add(fg); ff.visible = false; Z.grp.add(ff); Z.fly = ff; Z.flyT = -1; }
  else if(m === 'clock'){   // 🕰️ a cuckoo-clock house: roof · a little door · a face with 12 numbers · the hour + minute hands
    const R = r * 0.66, cy = -r * 0.16; Z.R = R; Z.cy = cy;
    if(BQ.on){ bqBlock(base, r * 1.62, r * 1.5, 0.035, 0.014, bqWood('#8A5A2B', {sun: 0}), 0, -r * 0.08, 0.025); base.paintV(bqTurn([[R * 0.96, 0], [R * 1.08, 0], [R * 1.09, 0.02], [R * 1.04, 0.04], [R * 0.98, 0.035]], 24), bqBrass(WOOD.brass, {n: BQZ}), MX(0, cy, 0.035)); } else base.add(GE.box, '#8A5A2B', MX(0, -r * 0.08, 0.025, 0, 0, 0, r * 1.62, r * 1.5, 0.035)); base.add(GE.prism, '#C0392B', MX(0, r * 0.62, 0.035, 0, 0, 0, r * 1.9, r * 0.42, 0.05));
    base.add(GE.box, '#24140C', MX(0, r * 0.7, 0.05, 0, 0, 0, r * 0.26, r * 0.22, 0.02));
    [[-1, 1], [1, 1]].forEach(([s]) => base.add(GE.cone4, '#3FBF6F', MX(s * r * 0.66, r * 0.5, 0.06, 0, 0, 0, 0.06, 0.08, 0.03)));
    const face = zPlane(R * 2, R * 2, sgTex((g, w) => { const C = w / 2; g.fillStyle = '#FFF6E0'; g.beginPath(); g.arc(C, C, C - 4, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#9C6E1E'; g.stroke();
      for(let i = 0; i < 60; i++){ const a = i / 60 * Math.PI * 2, L = i % 5 ? 8 : 16; g.lineWidth = i % 5 ? 2 : 5; g.strokeStyle = '#4A2A18'; g.beginPath(); g.moveTo(C + Math.sin(a) * (C - 12), C - Math.cos(a) * (C - 12)); g.lineTo(C + Math.sin(a) * (C - 12 - L), C - Math.cos(a) * (C - 12 - L)); g.stroke(); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; for(let h = 1; h <= 12; h++){ const a = h / 12 * Math.PI * 2; g.fillStyle = h % 3 ? '#4A2A18' : '#E5484D'; g.font = '800 ' + (h % 3 ? 30 : 36) + 'px SPThai,Fredoka,sans-serif'; g.fillText(String(h), C + Math.sin(a) * C * 0.68, C - Math.cos(a) * C * 0.68 + 2); } }, 256, 256), {transparent: true});
    face.position.set(0, cy, 0.05); Z.grp.add(face); Z.face = face;
    const hand = (name, L, wd, col, zz) => { const b = new Bld(); b.add(GE.box, col, MX(0, L * 0.42, 0, 0, 0, 0, wd, L, 0.016)); b.add(GE.prism, col, MX(0, L * 0.95, 0, 0, 0, 0, wd * 2.2, wd * 2.2, 0.016));
      const h = zMk(P, name, b, null, true); h.position.set(0, cy, zz); const tip = new T.Object3D(); tip.position.y = L * 0.8; h.add(tip); h.userData.tip = tip; return h; };
    Z.hr = hand('zhr', R * 0.5, R * 0.1, '#3A2418', 0.065); Z.min = hand('zmin', R * 0.78, R * 0.065, '#C0392B', 0.075);
    const cap = new Bld(); if(BQ.on) cap.paintV(bqTurn([[0, 0], [R * 0.08, 0], [R * 0.075, 0.012], [R * 0.04, 0.022], [0, 0.024]], 10), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0.076)); else cap.add(GE.cyl8, WOOD.brass, MX(0, 0, 0.085, Math.PI / 2, 0, 0, R * 0.14, 0.02, R * 0.14)); zMk(P, null, cap, null, false).position.y = cy;
    const dg = new T.Group(); dg.position.set(-r * 0.13, r * 0.7, 0.062); Z.grp.add(dg); const db = new Bld(); db.add(GE.box, '#E8B04A', MX(r * 0.13, 0, 0, 0, 0, 0, r * 0.26, r * 0.22, 0.015)); const dm = db.mesh(K.TOON, true); dg.add(dm); Z.door = dg;
    const bird = new Bld(); bird.add(GE.ico1, '#FFD23F', MX(0, 0, 0, 0, 0, 0, r * 0.2, r * 0.16, r * 0.16)); bird.add(GE.ico1, '#FFD23F', MX(0, r * 0.1, r * 0.02, 0, 0, 0, r * 0.12, r * 0.12, r * 0.12));
    bird.add(GE.cone4, '#FF8A3D', MX(r * 0.08, r * 0.1, r * 0.06, 0, 0, -Math.PI / 2, r * 0.05, r * 0.08, r * 0.05)); bird.add(GE.ico1, '#3A2418', MX(r * 0.03, r * 0.13, r * 0.075, 0, 0, 0, r * 0.025, r * 0.025, r * 0.02));
    const bm = bird.mesh(K.TOON, true); Z.bird = new T.Group(); Z.bird.add(bm); Z.bird.position.set(0, r * 0.7, 0.03); Z.bird.visible = false; Z.grp.add(Z.bird); Z.cuck = 0; Z.ma = 0; Z.ha = 0; }
  else if(m === 'scale'){   // ⚖️ a post · a beam · two hanging pans · the load on the left · brass weights in a row below
    const py = SCALE_PIV * r, think = l.think && l.think.kind === 'weigh'; Z.py = py;
    if(BQ.on){ /* ✨ pb-q1c */ const Hp = py + r * 0.84, rp = r * 0.035; bqBlock(base, r * 0.7, r * 0.11, 0.05, 0.018, bqWood('#6E4424', {sun: 0}), 0, -r * 0.84, 0.03); [-1, 1].forEach(sx => bqScrew(base, sx * r * 0.27, -r * 0.84, 0.055, 0.03, sx)); base.paintV(bqUp([[rp * 1.9, 0], [rp * 1.9, rp * 0.6], [rp * 1.1, rp * 1.4], [rp, Hp * 0.5], [rp * 1.15, Hp * 0.86], [rp * 1.6, Hp * 0.93], [0, Hp]], 8), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, -r * 0.84, 0.04)); } else { base.add(GE.box, '#8A5A2B', MX(0, -r * 0.84, 0.03, 0, 0, 0, r * 0.7, r * 0.1, 0.05)); base.add(GE.box, WOOD.brassD, MX(0, (py - r * 0.84) / 2, 0.04, 0, 0, 0, r * 0.07, py + r * 0.84, 0.03)); }
    if(BQ.on){ bqBlock(base, r * 1.84, r * 0.3, 0.02, 0.008, bqWood('#24140C', {sun: 0}), 0, -r * 0.64, 0.02); base.paintV(bqBev(r * 1.8, 0.02, 0.03, 0.008), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, -r * 0.79, 0.035)); } else { base.add(GE.box, '#24140C', MX(0, -r * 0.64, 0.02, 0, 0, 0, r * 1.84, r * 0.3, 0.015)); }
    const bb = new Bld(); if(BQ.on){ const A2 = SCALE_ARM * r; bb.paintV(bqBev(A2 * 2 + 0.04, r * 0.055, 0.035, 0.012), bqBrass(WOOD.brass, {n: BQZ, rub: x => Math.max(0, 1 - Math.abs(x) / (A2 * 0.4))}), MX(0, 0, 0)); bb.paintV(GE.cone4, bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, r * 0.065, 0, 0, 0, 0, r * 0.1, r * 0.12, 0.03)); [-1, 1].forEach(sx => bb.paintV(GE.box, bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(sx * A2, 0, 0.012, 0, 0, Math.PI / 4, 0.028, 0.028, 0.03))); bqCup(bb, r * 0.07, 0, 0, 0.016, WOOD.brassD, 8); bqCap(bb, WOOD.cream, r * 0.045, 0.022, 0, 0, 0.02, 8); } else { bb.add(GE.box, WOOD.brass, MX(0, 0, 0, 0, 0, 0, SCALE_ARM * 2 * r + 0.04, r * 0.05, 0.03)); bb.add(GE.cone4, WOOD.brassD, MX(0, r * 0.06, 0, 0, 0, 0, r * 0.1, r * 0.12, 0.03)); bb.add(GE.cyl8, WOOD.cream, MX(0, 0, 0.02, Math.PI / 2, 0, 0, r * 0.07, 0.02, r * 0.07)); }
    Z.beam = zMk(P, null, bb, null, true); Z.beam.position.set(0, py, 0.07); Z.ba = 0; Z.bv = 0;
    const pan = () => { const b = new Bld(); if(BQ.on){ const R = r * 0.33; b.paintV(bqUp([[0, -r * 0.035], [R * 0.45, -r * 0.035], [R * 0.85, -r * 0.005], [R, r * 0.035], [R * 0.93, r * 0.04], [R * 0.8, r * 0.01], [0, -r * 0.015]], 10), bqBrass(WOOD.brass, {n: [0, 1, 0.4]}), MX(0, 0, 0, 0, 0, 0, 1, 1, 0.35)); b.paintV(GE.box, bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(0, SCALE_HANG * r, 0, 0, 0, Math.PI / 4, 0.03, 0.03, 0.03)); } else { b.add(GE.box, WOOD.brassD, MX(0, 0, 0, 0, 0, 0, r * 0.66, r * 0.04, 0.05)); b.add(GE.box, WOOD.brass, MX(0, r * 0.03, 0, 0, 0, 0, r * 0.62, r * 0.02, 0.06)); }
      [-1, 1].forEach(s => b.add(GE.box, '#9C8A6A', MX(s * r * 0.17, SCALE_HANG * r / 2, 0, 0, 0, s * 0.43, 0.006, SCALE_HANG * r * 1.02, 0.006))); return zMk(P, null, b, null, true); };
    Z.panL = pan(); Z.panR = pan(); Z.load = new T.Group(); Z.panL.add(Z.load);
    if(think){ const pl = zPlane(r * 0.42, r * 0.42, sgTex((g, w) => { g.font = (w * 0.72) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['🐘', '🦛', '🦏'][l.think.q.big], w / 2, w * 0.52);
        g.fillStyle = '#2EC4B6'; g.beginPath(); g.arc(w * 0.82, w * 0.2, w * 0.17, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.font = '800 ' + (w * 0.24) + 'px Fredoka,sans-serif'; g.fillText('?', w * 0.82, w * 0.21); }, 128, 128)); pl.position.set(0, r * 0.23, 0.05); Z.load.add(pl); }
    else { const n = z.a || 1, lab = l.hunt ? '?' : String(z.a ? z.b : z.load);   /* 🔗 pb-zoo2d a hunt / 2-step: the crate says ? */ for(let i = 0; i < n; i++){ const b = new Bld(); if(BQ.on){ bqBlock(b, r * 0.2, r * 0.2, r * 0.16, 0.012, bqWood('#B07A3E', {sun: 0}), 0, 0, 0); b.add(GE.box, '#8A5A2B', MX(0, 0, r * 0.081, 0, 0, Math.PI / 4, r * 0.025, r * 0.26, 0.004)); [[1, 1], [-1, -1]].forEach(([a, c2]) => b.paintV(bqHead(0.025), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(a * r * 0.075, c2 * r * 0.075, r * 0.08))); } else { b.add(GE.box, '#B07A3E', MX(0, 0, 0, 0, 0, 0, r * 0.2, r * 0.2, r * 0.16)); b.add(GE.box, '#8A5A2B', MX(0, 0, r * 0.081, 0, 0, Math.PI / 4, r * 0.025, r * 0.26, 0.004)); }
        const cr = zMk(P, null, b, Z.load, true); cr.position.set((i - (n - 1) / 2) * r * 0.21, r * 0.12, 0); const lb = zPlane(r * 0.15, r * 0.15, numTex(lab)); lb.position.z = r * 0.09; cr.add(lb); } }
    Z.w = z.w.map((w, j) => { const b = new Bld(), hh = r * (0.14 + w * 0.01); if(BQ.on){ const rw = r * 0.095; b.paintV(bqUp([[0, 0], [rw, 0], [rw * 1.03, hh * 0.12], [rw * 0.96, hh * 0.7], [rw * 0.5, hh * 0.97], [rw * 0.3, hh + r * 0.02], [rw * 0.42, hh + r * 0.05], [0, hh + r * 0.06]], 8), bqBrass('#C9A055', {n: [0, 0.3, 1]}), MX(0, 0, 0)); b.paintV(GE.cyl8, bqEnamel(WOOD.cream), MX(0, hh / 2, rw * 0.9, Math.PI / 2, 0, 0, r * 0.17, 0.02, r * 0.17)); } else { b.add(GE.box, '#C9A055', MX(0, hh / 2, 0, 0, 0, 0, r * 0.2, hh, r * 0.14)); b.add(GE.box, WOOD.brassD, MX(0, hh + r * 0.025, 0, 0, 0, 0, r * 0.08, r * 0.05, r * 0.05)); }
      const h = zMk(P, 'zw' + j, b, null, true); const lb = zPlane(r * 0.14, r * 0.14, numTex(String(w))); lb.position.set(0, hh / 2, BQ.on ? r * 0.095 + 0.016 : r * 0.075); if(BQ.on) lb.scale.setScalar(0.85); h.add(lb); const home = [(j - (z.w.length - 1) / 2) * r * 0.36, -r * 0.74];
      h.position.set(home[0], home[1], 0.06); return {h, home, at: home.slice(), w}; });
    Z.dragJ = -1; }
  else if(m === 'magnet'){   // 🧲 a wood panel (the pin hides under it) · a brass hole · 🔦+ a wood ridge · a red horseshoe magnet
    if(BQ.on){ bqBlock(base, r * 1.84, r * 1.84, 0.03, 0.01, bqWood('#C99A5B', {sun: 0}), 0, 0, 0.025); bqRim(base, 0, 0, r * 1.86, r * 1.86, 0.03); } else base.add(GE.box, '#C99A5B', MX(0, 0, 0.025, 0, 0, 0, r * 1.84, r * 1.84, 0.03)); for(let i = 0; i < 7; i++) base.add(GE.box, '#B5864A', MX(0, (i - 3) * r * 0.26, 0.042, 0, 0, 0, r * 1.8, 0.006, 0.004));   // wood grain
    if(BQ.on) bqCup(base, r * 0.17, z.hole[0] * r, z.hole[1] * r, 0.035, WOOD.brassD, 10); else base.add(GE.cyl8, WOOD.brassD, MX(z.hole[0] * r, z.hole[1] * r, 0.045, Math.PI / 2, 0, 0, r * 0.3, 0.02, r * 0.3)); base.add(GE.cyl8, '#120A05', MX(z.hole[0] * r, z.hole[1] * r, 0.05, Math.PI / 2, 0, 0, r * 0.19, 0.02, r * 0.19));
    if(z.wall){ if(BQ.on) bqBlock(base, r * 0.09, (z.wall.y1 - z.wall.y0) * r, 0.05, 0.016, bqWood('#8A5A2B', {sun: 0}), z.wall.x * r, (z.wall.y0 + z.wall.y1) / 2 * r, 0.06); else base.add(GE.box, '#8A5A2B', MX(z.wall.x * r, (z.wall.y0 + z.wall.y1) / 2 * r, 0.06, 0, 0, 0, r * 0.09, (z.wall.y1 - z.wall.y0) * r, 0.05)); }
    const mb = new Bld(); [-1, 1].forEach(s => { if(BQ.on){ bqBlock(mb, r * 0.075, r * 0.21, 0.05, 0.014, bqEnamel('#E5484D'), s * r * 0.09, r * 0.02, 0); bqBlock(mb, r * 0.075, r * 0.055, 0.05, 0.012, bqEnamel('#DDE3EA'), s * r * 0.09, -r * 0.105, 0); } else { mb.add(GE.box, '#E5484D', MX(s * r * 0.09, r * 0.02, 0, 0, 0, 0, r * 0.07, r * 0.2, 0.05)); mb.add(GE.box, '#DDE3EA', MX(s * r * 0.09, -r * 0.1, 0, 0, 0, 0, r * 0.07, r * 0.05, 0.05)); } });
    if(BQ.on) bqBlock(mb, r * 0.255, r * 0.075, 0.05, 0.018, bqEnamel('#E5484D'), 0, r * 0.12, 0); else mb.add(GE.box, '#E5484D', MX(0, r * 0.12, 0, 0, 0, 0, r * 0.25, r * 0.07, 0.05)); Z.mag = zMk(P, 'zmag', mb, null, true);
    const pb = new Bld(); if(BQ.on) pb.paintV(bqTurn([[0, -0.01], [r * 0.065, -0.01], [r * 0.068, 0.004], [r * 0.045, 0.012], [r * 0.03, 0.022], [0, 0.024]], 10), bqEnamel('#B8C2CC'), MX(0, 0, 0)); else { pb.add(GE.cyl8, '#B8C2CC', MX(0, 0, 0, Math.PI / 2, 0, 0, r * 0.13, 0.02, r * 0.13)); pb.add(GE.cyl8, '#7A848E', MX(0, 0, 0.012, Math.PI / 2, 0, 0, r * 0.06, 0.01, r * 0.06)); }
    Z.pinM = zMk(P, null, pb, null, true); Z.pinM.visible = false; Z.pinMark = new T.Object3D(); Z.grp.add(Z.pinMark); Z.goal = new T.Object3D(); Z.grp.add(Z.goal); Z.vel = []; }
  else if(ZOO2_HAS[m]) zoo2Build(P, base);   // 🦓 pb-zoo2b
  pinKnob(0, '#FFC845'); zooReset(P); }

/* ---------- 🔁 state: a fresh puzzle (start · after a reset / re-lock) ---------- */
function zooReset(P){ const Z = P.zoo, z = P.l.zp, m = Z.kind, r = P.l.r; Z.pend = 0; Z.hk = ''; Z.solvedT = 0; if(ZOO2_HAS[m]){ zoo2Reset(P); return; }
  if(m === 'tiles'){ Z.st = z.start.slice(); Z.n = 0; } else if(m === 'rings'){ Z.st = z.start.slice(); Z.res = 0; Z.dj = -1; Z.sel = 0; } else if(m === 'lamps'){ Z.st = z.start; Z.flyT = -1; } else if(m === 'clock'){ Z.st = z.start; Z.drag = null; Z.cuck = 0; }
  else if(m === 'scale'){ Z.st = 0; Z.dragJ = -1; } else if(m === 'magnet'){ const gy = z.wall ? (z.wall.y0 > -0.5 ? -0.72 : 0.72) : -0.72; Z.st = {mag: [0, gy], pin: z.pin.slice(), found: false, carry: false, inHole: false}; Z.vel = []; Z.near = 0; } }
function zooDone(P){ const Z = P.zoo, z = P.l.zp, s = Z.st; if(ZOO2_HAS[Z.kind]) return zoo2Done(P); switch(Z.kind){
  case 'tiles': return ENG.tilesDone(s); case 'rings': return s.every(x => !x); case 'lamps': return s === ENG.lampGoal(z.broken != null ? z.broken : -1); case 'clock': return ((s % 720) + 720) % 720 === z.want;
  case 'scale': return ENG.scaleSum(z, s) === z.load; case 'magnet': return s.inHole; } return false; }
// after every change: solved → the move (a short beat later, so the last tile / weight / hand is seen landing)
function zooCheck(P, wait){ const Z = P.zoo; if(P.pose.zz || !lockActive(P.l.id) || Z.pend || !zooDone(P)) return; Z.pend = 1;
  setTimeout(() => { Z.pend = 0; if(!P.pose.zz && lockActive(P.l.id) && zooDone(P)){ Z.solvedT = performance.now(); move(P.l.id, {v: Z.kind}); } }, wait == null ? 380 : wait); }
function zooLive(P){ return P && P.zoo && !P.pose.zz && lockActive(P.l.id); }

/* ---------- 👆 fingers ---------- */
function zooPod(P, loc){ const Z = P.zoo, r = P.l.r, m = Z.kind; if(P.pose.zz) return null; const S = r * 1.56, c = S / 3; if(ZOO2_HAS[m]) return zoo2Pod(P, loc);
  if(m === 'tiles' || m === 'lamps'){ const col = Math.max(0, Math.min(2, Math.round(loc.x / c + 1))), row = Math.max(0, Math.min(2, Math.round(1 - loc.y / c))), i = row * 3 + col;
    if(m === 'lamps') return 'zl' + i; const v = Z.st[i]; return v ? 'zt' + v : null; }
  if(m === 'rings'){ const E = RING_EDGE[P.l.zp.n], d = Math.hypot(loc.x, loc.y) / r; for(let j = 0; j < E.length - 1; j++) if(d <= E[j] + 0.06 && d > E[j + 1]) return 'zr' + j; return null; }
  if(m === 'clock'){ const dx = loc.x, dy = loc.y - Z.cy; if(Math.hypot(dx, dy) > Z.R * 1.15) return null; const a = Math.atan2(dx, dy), am = -Z.min.rotation.z, ah = -Z.hr.rotation.z, df = (x, y) => Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y)));
    if(df(ah, am) < 0.3) return Math.hypot(dx, dy) < Z.R * 0.45 ? 'zhr' : 'zmin';   // 🐞 pb-zoo2b hands on top of each other (12:00 · 1:05 …): near the middle = the SHORT hand, out at the rim = the long one (the hour hand used to be ungrabbable)
    return df(a, ah) + 0.15 < df(a, am) && Math.hypot(dx, dy) < Z.R * 0.75 ? 'zhr' : 'zmin'; }
  if(m === 'scale'){ let b = -1, bd = r * 0.3; Z.w.forEach((q, j) => { const p = q.h.position, d = Math.hypot(loc.x - p.x, loc.y - (p.y + r * 0.08)); if(d < bd){ bd = d; b = j; } }); return b >= 0 ? 'zw' + b : null; }
  if(m === 'magnet') return 'zmag';
  return null; }
function zooDecide(P, part){ const m = P.zoo.kind; if(P.pose.zz) return 'orbit'; if(ZOO2_HAS[m]) return zoo2Decide(P, part); if(m === 'lamps') return 'orbit'; return 'zoo'; }   // 💡 a drag from a lamp turns the box · everything else is worked by the finger
function zooTap(P, h){ const Z = P.zoo; if(!Z || !/^z/.test(h.part) || P.pose.zz) return false; const id = P.l.id, m = Z.kind, z = P.l.zp; act('look');
  if(m === 'tiles'){ const v = Number(h.part.slice(2)), i = Z.st.indexOf(v), t = ENG.tilesTap(Z.st, i, z.glue); if(v === z.glue){ Z.tw = v; P.wob = 0.35; sfx('nope'); say('🐱 Mitten GLUED that tile — it never moves. Think round it!', 'small'); return true; } if(t){ Z.st = t; Z.n = (Z.n || 0) + 1; sfx('tslide'); zooCheck(P); } else { Z.tw = v; P.wob = 0.35; sfx('nope'); say('🧩 Only a tile NEXT TO the gap can slide', 'small'); } return true; }
  if(m === 'lamps'){ const i = Number(h.part.slice(2)); if(i === z.broken){ P.wob = 0.35; Z.pop[i] = 0.5; sfx('nope'); say('💡 That lamp is broken — it never lights. Think round it!', 'small'); return true; }
    Z.st = ENG.lampPressB(Z.st, i, z.broken != null ? z.broken : -1, z.diag); Z.pop[i] = 1; (z.diag ? ENG.XB3 : ENG.NB3)[i].forEach(j => { Z.pop[j] = Math.max(Z.pop[j], 0.6); }); sfx('lamp', Z.st >> i & 1); zooCheck(P, 450); return true; }
  if(m === 'scale'){ zooWeigh(P, Number(h.part.slice(2))); return true; }
  if(m === 'rings'){ Z.sel = Number(h.part.slice(2)); P.wob = 0.2; say('🔄 Drag round on the ring (or ✌️ twist · 💻 Q / E) to turn it', 'small'); return true; }
  if(m === 'clock'){ P.wob = 0.3; say(h.part === 'zhr' ? '🕰️ Drag the SHORT hand round to the hour' : '🕰️ Drag the LONG hand round to the minutes', 'small'); return true; }
  if(m === 'magnet'){ P.wob = 0.3; say(Z.st.found ? '🧲 Drag the magnet — the pin follows it to the hole' : '🧲 Drag the magnet slowly over the wood… listen for the CLICK', 'small'); return true; }
  if(ZOO2_HAS[m]) return zoo2Tap(P, h);   // 🦓 pb-zoo2b
  return false; }
function zooWeigh(P, j){ const Z = P.zoo; Z.st ^= 1 << j; sfx('wput'); P.zoo.w[j].hop = 1; zooCheck(P, 650); }
// a drag: 🧩 a swipe = a tap · 🔄 round the middle = turn the ring · 🕰️ a hand follows the finger · ⚖️ carry a weight · 🧲 the magnet follows the finger
function zooDrag(P, p){ const Z = P.zoo; if(!zooLive(P)) return; const m = Z.kind, r = P.l.r; if(ZOO2_HAS[m]){ zoo2Drag(P, p); return; }
  if(m === 'rings'){ const j = p.zj != null ? p.zj : (p.zj = Number(p.hit.part.slice(2))), c = p.c0 || (p.c0 = screenOf(P.g)), s = faceToCam(P) >= 0 ? 1 : -1, a = Math.atan2(-(p.y - c.y), p.x - c.x);
    if(p.la == null){ p.la = Math.atan2(-(p.y0 - c.y), p.x0 - c.x); } let d = a - p.la; if(d > Math.PI) d -= Math.PI * 2; if(d < -Math.PI) d += Math.PI * 2; p.la = a; Z.sel = j; zooSpin(P, j, d * s); return; }
  if(m === 'clock'){ const q = localAt(P, p.x, p.y); if(!q) return; const th = ((Math.atan2(q.x, q.y - Z.cy) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), hand = p.hit.part === 'zhr' ? 'hr' : 'min';   // measured ON the clock face (a box side can sit turned on screen)
    zooClockTo(P, hand, th); return; }
  if(m === 'scale'){ const j = Number(p.hit.part.slice(2)), q = localAt(P, p.x, p.y); if(!q) return; Z.dragJ = j; Z.dragAt = [q.x, q.y - r * 0.08]; return; }
  if(m === 'magnet'){ const q = localAt(P, p.x, p.y); if(!q) return; const now = performance.now(), M = Z.st.mag, nx = Math.max(-0.88, Math.min(0.88, q.x / r)), ny = Math.max(-0.88, Math.min(0.88, q.y / r));
    Z.vel.push([now, nx, ny]); while(Z.vel.length > 2 && now - Z.vel[0][0] > 180) Z.vel.shift(); M[0] = nx; M[1] = ny; return; }
  if(m === 'tiles'){ p.swipe = 1; } }
function zooDragEnd(P, p){ const Z = P.zoo; if(!Z) return; const m = Z.kind; if(ZOO2_HAS[m]){ zoo2DragEnd(P, p); return; }
  if(m === 'rings'){ Z.res = 0; Z.dj = -1; zooCheck(P, 120); return; }
  if(m === 'clock'){ if(Z.drag){ Z.drag = null; sfx('ctick'); } zooCheck(P, 250); return; }
  if(m === 'scale'){ const j = Z.dragJ; Z.dragJ = -1; if(j < 0 || !zooLive(P)) return; const on = Z.st >> j & 1, at = Z.dragAt || Z.w[j].home, pr = Z.panR.position, toPan = Math.hypot(at[0] - pr.x, at[1] - pr.y) < Math.hypot(at[0] - Z.w[j].home[0], at[1] - Z.w[j].home[1]);
    if(toPan !== !!on) zooWeigh(P, j); else Z.w[j].hop = 0.5; return; }
  if(m === 'magnet'){ Z.vel = []; return; }
  if(m === 'tiles' && zooLive(P)) zooTap(P, p.hit); }
// 🔄 turn ring j by d radians (CCW +): every 45° = one notch (the state) · the rest shows as a little extra turn
function zooSpin(P, j, d){ const Z = P.zoo, step = Math.PI / 4; Z.dj = j; Z.res += d;
  while(Z.res > step / 2){ Z.res -= step; Z.st = ENG.ringTurn(P.l.zp, Z.st, j, 1); sfx('rclick'); } while(Z.res < -step / 2){ Z.res += step; Z.st = ENG.ringTurn(P.l.zp, Z.st, j, -1); sfx('rclick'); } }
function zooTwist(P, da){ const Z = P.zoo; if(!zooLive(P)) return; const s = faceToCam(P) >= 0 ? 1 : -1; zooSpin(P, Z.sel, -da * s); }
function zooTwistEnd(P){ const Z = P.zoo; if(Z.pinchEnd){ Z.pinchEnd(); return; }   /* 📷 pb-mix2 */ Z.res = 0; Z.dj = -1; zooCheck(P, 120); }
function zooKey(P, dir){ const Z = P.zoo; if(!zooLive(P)) return false; if(ZOO2_HAS[Z.kind]) return zoo2Key(P, dir);
  if(Z.kind === 'rings'){ Z.st = ENG.ringTurn(P.l.zp, Z.st, Z.sel, dir); sfx('rclick'); zooCheck(P, 200); return true; }
  if(Z.kind === 'clock'){ Z.st = ((Z.st + dir * P.l.zp.snap) % 720 + 720) % 720; sfx('ctick'); zooCheck(P, 400); return true; }
  return false; }
// 🕰️ a real clock: the minute hand drags the hour hand along (past 12 → the next hour) · the hour hand jumps whole hours
function zooClockTo(P, hand, th){ const Z = P.zoo, sn = P.l.zp.snap, T = ((Z.st % 720) + 720) % 720, h = Math.floor(T / 60), mm = T % 60; Z.drag = {hand, th};
  let n = T; if(hand === 'min'){ const m2 = (Math.round(th / (Math.PI * 2) * 60 / sn) * sn) % 60; let h2 = h; if(mm >= 45 && m2 < 15) h2++; else if(mm < 15 && m2 >= 45) h2--; n = ((h2 * 60 + m2) % 720 + 720) % 720; }
  else { const h2 = ((Math.round(th / (Math.PI * 2) * 12 - mm / 60) % 12) + 12) % 12; n = h2 * 60 + mm; }
  if(n !== T){ Z.st = n; sfx('ctick'); } }

/* ---------- 🎞️ every frame ---------- */
// (isAct: the page's 'is this lock active' flag — act() stays the chibi's acts)
function zooAnim(P, dt, t, isAct, wob){ const Z = P.zoo, l = P.l, r = l.r, m = Z.kind, z = l.zp, e = 1 - Math.exp(-dt * 14), live = zooLive(P);
  const sinkTo = P.pose.zz && l.steps.length > 1 && performance.now() - (Z.solvedT || 0) > 1500 ? 1 : 0; Z.sk += (sinkTo - Z.sk) * (1 - Math.exp(-dt * 7));   // more moves after → the puzzle sinks, the pin rises
  Z.grp.position.z = -Z.sk * 0.06; Z.grp.scale.z = Math.max(0.05, 1 - Z.sk); Z.grp.visible = Z.sk < 0.95;
  const hintOn = G && G.hintOn && live, hv = hintOn ? zooHintNow(P) : null;
  if(ZOO2_HAS[m]){ zoo2Anim(P, dt, t, live, hv, e); return; }   // 🦓 pb-zoo2b
  if(m === 'tiles'){ for(let v = 1; v <= 8; v++){ const h = Z.tile[v], i = Z.st.indexOf(v), [x, y] = Z.cellXY(i); h.position.x = zLerp(h.position.x, x, e); h.position.y = zLerp(h.position.y, y, e);
      h.rotation.z = Z.tw === v ? wob * 0.4 : 0; h.position.z = hv === i ? 0.01 + Math.sin(t * 8) * 0.006 : 0; }
    const sol = P.pose.zz || ENG.tilesDone(Z.st); Z.whole.material.opacity = zLerp(Z.whole.material.opacity, sol ? 1 : 0, 1 - Math.exp(-dt * 5));
    if(sol && Z.solvedT){ const k = (performance.now() - Z.solvedT) / 1000, w = (k > 0.5 && k < 0.75) || (k > 1.0 && k < 1.2); const want = w ? Z.wink : Z.whole.userData.tex0 || (Z.whole.userData.tex0 = Z.whole.material.map); if(Z.whole.material.map !== want){ Z.whole.material.map = want; } } }
  else if(m === 'rings'){ Z.ring.forEach((h, j) => { const dragging = Z.dj === j || (z.link && Z.dj === j - 1 && Z.dj >= 0), tg = Z.st[j] * Math.PI / 4 + (dragging ? Z.res : 0);
      let a = Z.ang[j]; let d = tg - a; d = Math.atan2(Math.sin(d), Math.cos(d)); Z.ang[j] = a + d * (dragging ? 0.7 : e); h.rotation.z = Z.ang[j] + (j === Z.sel ? wob * 0.3 : 0);
      h.userData.sel.material.opacity = live ? (j === Z.sel ? 0.55 + Math.sin(t * 5) * 0.25 : hv && hv.j === j ? 0.6 : 0) : 0; }); }
  else if(m === 'lamps'){ Z.lamp.forEach((L, i) => { if(L.broken){ L.d.material.color.setRGB(0.32, 0.32, 0.36); L.gl.material.opacity = 0; Z.pop[i] = Math.max(0, Z.pop[i] - dt * 3); return; } const on = Z.st >> i & 1; L.k += ((on ? 1 : 0) - L.k) * (1 - Math.exp(-dt * 12)); Z.pop[i] = Math.max(0, Z.pop[i] - dt * 3);
      L.d.material.color.setRGB(zLerp(0.23, 1, L.k), zLerp(0.16, 0.89, L.k), zLerp(0.12, 0.42, L.k)); L.gl.material.opacity = L.k * (0.55 + Math.sin(t * 3 + i) * 0.1) + (hv === i ? 0.4 + Math.sin(t * 9) * 0.3 : 0);
      const s = 1 + Z.pop[i] * 0.25; L.d.scale.set(P.l.r * 1.56 / 3 * 0.56 * s, P.l.r * 1.56 / 3 * 0.56 * s, P.l.r * 1.56 / 3 * 0.36 * s); });
    if(Z.flyT >= 0){ Z.flyT += dt; const k = Z.flyT, f = Z.fly; f.visible = k < 3; f.position.set(Math.sin(k * 5) * r * 0.5 * (1 - k / 3), -r * 0.2 + k * r * 0.7, 0.12 + k * 0.25); f.children[1].material.opacity = 0.6 + Math.sin(k * 30) * 0.35; f.scale.setScalar(1 - Math.max(0, k - 2.4)); } }
  else if(m === 'clock'){ const T = ((Z.st % 720) + 720) % 720, D = Z.drag;
    const mT = D && D.hand === 'min' ? D.th : (T % 60) / 60 * Math.PI * 2, hT = D && D.hand === 'hr' ? D.th : ((T / 60) % 12) / 12 * Math.PI * 2, ang = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
    Z.ma = ang(Z.ma, mT); Z.ha = ang(Z.ha, hT); const em = D ? 0.7 : e; Z.min.rotation.z = -(Z.min.userData.a = zLerp(Z.min.userData.a || 0, Z.ma, em)); Z.hr.rotation.z = -(Z.hr.userData.a = zLerp(Z.hr.userData.a || 0, Z.ha, em));
    if(hv && !D){ (hv.hand === 'min' ? Z.min : Z.hr).rotation.z += Math.sin(t * 9) * 0.04; }
    const ck = Z.solvedT && performance.now() - Z.solvedT < 2600 ? 1 : 0; Z.cuck += (ck - Z.cuck) * (1 - Math.exp(-dt * 9)); Z.door.rotation.y = -Z.cuck * 1.6; Z.bird.visible = Z.cuck > 0.05; Z.bird.position.z = 0.03 + Z.cuck * r * 0.3; Z.bird.rotation.z = Math.sin(t * 14) * 0.15 * Z.cuck; }
  else if(m === 'scale'){ const L = z.load, Rr = ENG.scaleSum(z, Z.st), tg = Math.max(-0.3, Math.min(0.3, (L - Rr) * 0.07)), py = Z.py, A = SCALE_ARM * r, Hh = SCALE_HANG * r;
    Z.bv += ((tg - Z.ba) * 90 - Z.bv * 9) * Math.min(dt, 1 / 30); Z.ba += Z.bv * Math.min(dt, 1 / 30); Z.beam.rotation.z = Z.ba;
    Z.panL.position.set(-A * Math.cos(Z.ba), py - A * Math.sin(Z.ba) - Hh, 0.07); Z.panR.position.set(A * Math.cos(Z.ba), py + A * Math.sin(Z.ba) - Hh, 0.07);
    let k = 0; Z.w.forEach((q, j) => { let to = q.home; if(Z.st >> j & 1){ const n = k++; to = [Z.panR.position.x + ((n % 3) - 1) * r * 0.21, Z.panR.position.y + r * 0.03 + Math.floor(n / 3) * r * 0.22]; }
      if(Z.dragJ === j && Z.dragAt) to = Z.dragAt; q.hop = Math.max(0, (q.hop || 0) - dt * 2.5); const p = q.h.position; p.x = zLerp(p.x, to[0], Z.dragJ === j ? 0.6 : e); p.y = zLerp(p.y, to[1], Z.dragJ === j ? 0.6 : e) + Math.sin(q.hop * Math.PI) * r * 0.04;
      p.z = 0.06 + (Z.dragJ === j ? 0.05 : 0) + (hv && hv.j === j ? 0.012 + Math.sin(t * 9) * 0.01 : 0); }); }
  else if(m === 'magnet'){ const s = Z.st, M = s.mag, now = performance.now(); Z.mag.position.set(zLerp(Z.mag.position.x, M[0] * r, 0.7), zLerp(Z.mag.position.y, M[1] * r, 0.7), 0.1 + (Z.near > 0 ? Math.sin(t * 60) * 0.004 : 0));
    if(live && !s.inHole){ const dm = Math.hypot(M[0] - s.pin[0], M[1] - s.pin[1]); let sp = 0; if(Z.vel.length > 1){ const a = Z.vel[0], b = Z.vel[Z.vel.length - 1]; if(b[0] - a[0] > 40) sp = Math.hypot(b[1] - a[1], b[2] - a[2]) / ((b[0] - a[0]) / 1000); }
      if(!s.carry && dm < 0.2){ s.carry = true; if(!s.found){ s.found = true; say('Click! 🧲 You found the hidden pin — now take it to the hole', 'good'); act('cheer'); burst(Z.mag, 6, 0.03); try{ navigator.vibrate && navigator.vibrate(35); }catch(x){} } sfx('mclick'); }
      Z.near = !s.found && dm < 0.42 ? 1 : 0; if(Z.near && (!Z.nearT || now - Z.nearT > 220)){ Z.nearT = now; sfx('mnear'); }
      if(s.carry){ const nx = zLerp(s.pin[0], M[0], 1 - Math.exp(-dt * 12)), ny = zLerp(s.pin[1], M[1], 1 - Math.exp(-dt * 12)), W2 = z.wall;
        const blocked = W2 && Math.sign(nx - W2.x) !== Math.sign(s.pin[0] - W2.x) && ny > W2.y0 - 0.1 && ny < W2.y1 + 0.1;
        if(blocked) s.pin[1] = ny; else { s.pin[0] = nx; s.pin[1] = ny; }
        if(Math.hypot(M[0] - s.pin[0], M[1] - s.pin[1]) > 0.34){ s.carry = false; sfx('mdrop'); P.wob = 0.4; say(blocked ? '🧲 The pin is stuck at the wood ridge — go round its end' : '🧲 It slipped off — catch it again', 'small'); }
        else if(z.slow && sp > 2.4){ s.carry = false; sfx('mdrop'); P.wob = 0.4; say('🐢 Too fast — the pin fell off! Slowly…', 'small'); }
        if(s.carry && Math.hypot(s.pin[0] - z.hole[0], s.pin[1] - z.hole[1]) < 0.14){ s.pin = z.hole.slice(); s.inHole = true; s.carry = false; zooCheck(P, 200); } } }
    Z.pinM.visible = s.found; Z.pinM.position.set(s.pin[0] * r, s.pin[1] * r, s.inHole ? 0.03 : 0.065); Z.pinMark.position.set(s.pin[0] * r, s.pin[1] * r, 0.08);
    const W2 = z.wall, crosses = W2 && Math.sign(s.pin[0] - W2.x) !== Math.sign(z.hole[0] - W2.x), gy = W2 ? (W2.y0 > -0.5 ? W2.y0 - 0.25 : W2.y1 + 0.25) : 0;   // the 👆 goal: round the ridge's end first, then the hole
    Z.goal.position.set((crosses ? W2.x : z.hole[0]) * r, (crosses ? gy : z.hole[1]) * r, 0.08); } }

/* ---------- 💡 hints · 👆 the hand · words ---------- */
function zooHintNow(P){ const Z = P.zoo, z = P.l.zp, key = JSON.stringify(Z.st) + '|' + (W.held || '');   /* 🐞 pb-fix1: the tool in your hand counts too (the hand kept pointing at the 🔑 on the rack after you took it → a tap put it back) */ if(Z.kind === 'bubble') return (Z.hint = zoo2Hint(P)); if(Z.hk === key) return Z.hint; Z.hk = key; let h = null; if(ZOO2_HAS[Z.kind]) return (Z.hint = zoo2Hint(P));   // 🫧 the bubble's hint follows the box every frame
  switch(Z.kind){ case 'tiles': h = ENG.tilesHint(Z.st, z.glue); break; case 'rings': h = ENG.ringsHint(z, Z.st); break; case 'lamps': h = ENG.lampsHint(Z.st, z.broken != null ? z.broken : -1, z.diag).i; break;
    case 'clock': h = ENG.clockHint(z, Z.st); break; case 'scale': h = ENG.scaleHint(z, Z.st); break; case 'magnet': h = Z.st.found ? 'go' : 'find'; }
  return (Z.hint = h); }
function zooPartFor(P, n){ const Z = P.zoo; if(!Z || n.v !== Z.kind || P.pose.zz) return null; const h = zooHintNow(P); if(h == null) return null; if(ZOO2_HAS[Z.kind]) return zoo2PartFor(P, h);
  switch(Z.kind){ case 'tiles': return Z.tile[Z.st[h]]; case 'rings': return Z.rm[h.j]; case 'lamps': return Z.lamp[h].h; case 'clock': return (h.hand === 'min' ? Z.min : Z.hr).userData.tip;
    case 'scale': return Z.w[h.j].h; case 'magnet': return Z.st.found ? (Z.st.carry ? Z.goal : Z.pinMark) : Z.pinMark; } return null; }
const ZOO_CORNER = ['top-left', 'top-middle', 'top-right', 'middle-left', 'middle', 'middle-right', 'bottom-left', 'bottom-middle', 'bottom-right'];
function zooTip(P, n){ const Z = P.zoo; if(!Z || n.v !== Z.kind || P.pose.zz) return null; const z = P.l.zp, h = zooHintNow(P); if(ZOO2_HAS[Z.kind]) return zoo2Tip(P, h);
  if(Z.kind === 'tiles') return '🧩 Tap the wobbling tile — it slides into the gap (the picture: ' + ZOO_PIC[z.pic] + ')';
  if(Z.kind === 'rings' && h) return '🔄 Turn the ' + (z.n === 2 ? ['outer', 'inner'] : ['outer', 'middle', 'inner'])[h.j] + ' ring ' + (h.d < 0 ? 'clockwise ↻' : 'anticlockwise ↺') + ' till the drawing lines up' + (z.link ? ' (it drags the ring inside — outer first!)' : '');
  if(Z.kind === 'lamps'){ const q = ENG.lampsHint(Z.st, z.broken != null ? z.broken : -1, z.diag); return '💡 Tap the ' + ZOO_CORNER[q.i] + ' lamp (' + q.n + ' tap' + (q.n > 1 ? 's' : '') + ' to go)'; }
  if(Z.kind === 'clock' && h) return h.hand === 'min' ? '🕰️ Turn the LONG hand to ' + (h.to ? 'the ' + h.to / 5 + ' (' + h.to + ' minutes)' : 'the 12 (o\'clock)') : '🕰️ Now the SHORT hand to the ' + h.to;
  if(Z.kind === 'scale' && h) return '⚖️ ' + (h.on ? 'Put the ' + z.w[h.j] + ' on the pan' : 'Take the ' + z.w[h.j] + ' off the pan') + ' (left ' + z.load + ' · right ' + ENG.scaleSum(z, Z.st) + ')';
  if(Z.kind === 'magnet') return Z.st.found ? (z.wall ? '🧲 Take the pin round the END of the wood ridge to the hole' : '🧲 Slide the pin to the hole') + (z.slow ? ' — slowly 🐢' : '') : '🧲 Sweep the magnet over the wood — the pin hides where the hand points';
  return null; }
function zooCard(A){ const c = zooCard0(A); if(!c || !window.makerChip) return c; const P = W.locks[A.id], z = A.zp, paint = (A.mod === 'tiles' || A.mod === 'rings') && z.pic !== ENG.MAKERS[A.mod].pic ? ' · she painted ' + ENG.ZPIC[z.pic] : '';   // 📖 pb-zoo2a every Zoo card says who made it
  return {k: c.k, h: c.h.replace(/<\/div>$/, makerChip(A.mod, paint) + '</div>')}; }
function zooCard0(A){ const P = W.locks[A.id], Z = P && P.zoo, z = A.zp; if(!Z || P.pose.zz) return null; if(A.hunt && ENG.thinking(A) && window.huntCard) return huntCard(A);   /* 🔗 pb-zoo2d the answer is somewhere else */ if(ZOO2_HAS[Z.kind]) return zoo2Card(A, Z); const img = k => '<img class="zpic" src="' + zooPicCanvas(k, false, 96).toDataURL() + '" alt="">';
  if(Z.kind === 'clock' && z.mirror) return {k: 'cm' + z.want, h: '<div class="tk zk"><img class="zpic" src="' + (Z.cardImg || (Z.cardImg = clockCardImg(z))) + '" alt=""><span><b>🪞 Coo\'s MIRROR clock</b><small>This is the time IN A MIRROR — set the REAL time (flip it in your head)</small></span></div>'};   // 🐦 pb-zoo2d 💀
  if(Z.kind === 'clock') return {k: 'c' + z.want, h: '<div class="tk"><b>🕰️ ' + ENG.clockSay(z.want, z.words) + '</b><small>Set the clock to this time — then the cuckoo comes out</small></div>'};
  if(Z.kind === 'tiles'){ const n = Z.n || 0, par = z.par || 0; return {k: 't' + z.pic + '.' + n, h: '<div class="tk zk">' + img(z.pic) + '<span><b>🧩 Make the picture' + (par ? '<span class="par' + (n > par ? ' over' : '') + '">⭐ ' + par + ' slides</span>' : '') + '</b><small>' + (n ? 'Slides: ' + n + (n > par ? ' — no fail, keep going!' : '') : (z.glue ? '🐱 Mitten GLUED one tile — it never moves · ' : 'Tap a tile next to the gap · ') + 'think first: can you do it in ' + par + '?') + '</small></span></div>'}; }
  if(Z.kind === 'rings') return {k: 'r' + z.pic, h: '<div class="tk zk">' + img(z.pic) + '<span><b>🔄 Line it up</b><small>Turn the rings till the drawing is whole (the ⭐ trail too)</small></span></div>'};
  if(Z.kind === 'lamps') return {k: 'l', h: '<div class="tk"><b>💡 ALL lamps on</b><small>Each tap flips that lamp AND its ' + (z.diag ? 'DIAGONAL neighbours ✕ (Lumi\'s twist — follow the gold dashes)' : 'neighbours') + (z.broken >= 0 ? ' · the cracked one is broken — it never lights, think round it!' : '') + '</small></div>'};
  if(Z.kind === 'scale' && !(A.think && A.think.kind === 'weigh')) return {k: 's', h: '<div class="tk"><b>⚖️ Make it level</b><small>' + (z.a ? 'Left: ' + z.a + ' crates of ' + z.b + ' — how much is that?' : 'Left: ' + z.load + ' — put weights that make ' + z.load) + '</small></div>'};
  if(Z.kind === 'magnet') return {k: 'm', h: '<div class="tk"><b>🧲 A pin hides under the wood</b><small>Sweep the magnet' + (z.slow ? ' SLOWLY' : '') + ' — a click = found! Then to the hole</small></div>'};
  return null; }

/* ---------- 📣 events · 🎬 the "aha" (on the puzzle move itself — more moves may follow) ---------- */
function zooEvent(e, P){ const Z = P.zoo; if(!Z) return;
  if((e.type === 'reset' || e.type === 'relock') && !P.pose.zz){ zooReset(P); }
  if(e.type === 'step' && e.v === Z.kind){ Z.solvedT = Z.solvedT || performance.now(); const m = Z.kind; burst(P.g, 8, 0.04);
    if(m === 'lamps'){ Z.flyT = 0; setTimeout(() => sfx('firefly'), 250); say('A firefly flies out! ✨', 'small'); }
    else if(m === 'clock'){ const n = Math.min(3, Math.floor(P.l.zp.want / 60) || 3); for(let i = 1; i < n; i++) setTimeout(() => sfx('cuckoo'), i * 520); say('Cuckoo! 🐦 ' + ENG.clockSay(P.l.zp.want, P.l.zp.words), 'small'); }
    else if(m === 'tiles'){ const n = Z.n || 0, par = P.l.zp.par || 0; say(n && n <= par ? '⭐ Par! ' + n + ' slides — Mitten purrs 😺' : ZOO_PIC[P.l.zp.pic] + ' winks at you 😉' + (par ? ' (' + n + ' slides · ⭐ par ' + par + ')' : ''), 'small'); }
    else if(m === 'rings') say('It lines up! 🔄', 'small'); else if(m === 'scale') say('Level! ⚖️', 'small'); else if(m === 'magnet') say('Plunk! The pin drops in 🧲', 'small');
    else if(ZOO2_HAS[m]) zoo2Event(P);   // 🦓 pb-zoo2b
    const mk = ENG.MAKERS[m], fin = P.l.fin; if(mk && (fin === 'auto' || P.l.own)) setTimeout(() => { if(G && !G.M.over) say(mk.a + ' ' + mk.how, 'good'); }, 1100); } }   // 📖 pb-zoo2a the maker's own finish
function zooFlourish(P){ burst(P.zoo.grp.visible ? P.g : P.parts.knob || P.g, 10, 0.05); }

/* ---------- 🧪 tests: the next real gesture in screen pixels (the harness drives the mouse / fingers with it) ---------- */
function zooPlan(id){ const P = W.locks[id]; if(!zooLive(P)) return null; const Z = P.zoo, z = P.l.zp, r = P.l.r, T = K.T, h = zooHintNow(P), sc = v => screenOf(P.g, v), V = (x, y) => new T.Vector3(x, y, 0.1); if(h == null || zooDone(P)) return null;
  if(ZOO2_HAS[Z.kind]) return zoo2Plan(P, h);   // 🦓 pb-zoo2b (+ {hold, ms} a long knock · {wait} hold the bubble still)
  if(Z.kind === 'tiles'){ const c = sc(new T.Vector3(Z.cellXY(h)[0], Z.cellXY(h)[1], 0.09)); return {tap: [c.x, c.y]}; }
  if(Z.kind === 'lamps'){ const c = screenOf(Z.lamp[h].h, new T.Vector3(0, 0, 0.08)); return {tap: [c.x, c.y]}; }
  if(Z.kind === 'scale'){ const c = screenOf(Z.w[h.j].h, new T.Vector3(0, r * 0.08, 0.08)); return {tap: [c.x, c.y]}; }
  if(Z.kind === 'rings'){ const E = RING_EDGE[z.n], rr = (E[h.j] + E[h.j + 1]) / 2 * r, k = h.d < 0 ? Z.st[h.j] : 8 - Z.st[h.j], pts = [];   // the whole way round in one drag (CCW = +)
    const a0 = Math.PI / 2 + 0.3, sweep = h.d * k * Math.PI / 4; for(let s = 0; s <= 24; s++){ const a = a0 + sweep * s / 24, q = sc(new T.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0.06)); pts.push([q.x, q.y]); } return {drag: pts, ring: h.j}; }
  if(Z.kind === 'clock'){ const hand = h.hand === 'min' ? Z.min : Z.hr, L = hand === Z.min ? Z.R * 0.62 : Z.R * 0.4, th0 = -hand.rotation.z, th1 = h.hand === 'min' ? h.to / 60 * Math.PI * 2 : (h.to % 12 + ((Z.st % 60) / 60)) / 12 * Math.PI * 2;
    let d = Math.atan2(Math.sin(th1 - th0), Math.cos(th1 - th0)); const pts = []; for(let s = 0; s <= 20; s++){ const a = th0 + d * s / 20, q = sc(new T.Vector3(Math.sin(a) * L, Z.cy + Math.cos(a) * L, 0.08)); pts.push([q.x, q.y]); } return {drag: pts}; }
  if(Z.kind === 'magnet'){ const s = Z.st, way = [s.mag.slice(), s.pin.slice()], W2 = z.wall; if(W2 && Math.sign(s.pin[0] - W2.x) !== Math.sign(z.hole[0] - W2.x)){ const gy = W2.y0 > -0.5 ? W2.y0 - 0.25 : W2.y1 + 0.25; way.push([s.pin[0], gy], [z.hole[0], gy]); } way.push(z.hole.slice());
    const pts = []; for(let i = 1; i < way.length; i++){ const a = way[i - 1], b = way[i], n = Math.max(4, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05)); for(let q = i === 1 ? 0 : 1; q <= n; q++){ const p = sc(V((a[0] + (b[0] - a[0]) * q / n) * r, (a[1] + (b[1] - a[1]) * q / n) * r)); pts.push([p.x, p.y]); } } return {drag: pts, slow: true}; }
  return null; }

/* ================= 🦓 pb-zoo2b — Puzzle Zoo batch 2 (pitch §9h D): 🚰 pipes 🦫 · 🎨 paint 🦎 · ⭐ stars 🦉 · 🤜 rhythm 🪶 · 🫧 bubble 🐢 · 🎲 dice 🦝 =================
   The batch-1 hooks above hand these kinds to the zoo2* functions below (same contract: build · reset · done · pod · decide · tap · drag · anim · hint · card · event · plan). */
const ZOO2_SFX = (() => { const t = (hz, s, o) => { try{ UISound.tone(hz, s, o); }catch(e){} }, nz = (s, o) => { try{ UISound.noise(s, o); }catch(e){} }, bell = (n, o) => { try{ UISound.note(n, 0.5, Object.assign({instrument: 'bell', gain: 0.2}, o)); }catch(e){} };
  return {
    pturn: () => { t(520, 0.04, {type: 'square', gain: 0.06}); t(240, 0.08, {type: 'triangle', gain: 0.22, delay: 0.03}); },   // 🚰 a pipe tile clunks round
    pipes: () => { nz(0.7, {gain: 0.16, from: 900, to: 300}); [0, 0.15, 0.3].forEach((d, i) => t(330 + i * 110, 0.08, {type: 'sine', gain: 0.16, delay: 0.25 + d})); },   // whoosh + the wheel turns
    drip: () => { t(1300, 0.05, {type: 'sine', gain: 0.18, slide: 600}); },   // 🎨 a paint drop
    tipout: () => { nz(0.25, {gain: 0.18, from: 700, to: 200}); },
    paint: () => ['C6', 'E6', 'G6', 'B6'].forEach((n, i) => bell(n, {delay: i * 0.06, gain: 0.16})),
    starpick: () => t(1900, 0.05, {type: 'sine', gain: 0.1}),   // ⭐ touch a star
    starline: () => { t(1400, 0.06, {type: 'sine', gain: 0.14}); t(2100, 0.1, {type: 'sine', gain: 0.1, delay: 0.06}); },
    stars: () => { t(392, 0.22, {type: 'sine', gain: 0.24}); t(330, 0.36, {type: 'sine', gain: 0.24, delay: 0.3}); ['E6', 'G6', 'C7'].forEach((n, i) => bell(n, {delay: 0.7 + i * 0.08, gain: 0.12})); },   // hoo-hoo + twinkle
    knS: () => { t(420, 0.05, {type: 'triangle', gain: 0.4}); nz(0.03, {gain: 0.12, from: 2000, to: 800}); },   // 🤜 a short tok
    knL: () => { t(200, 0.42, {type: 'triangle', gain: 0.34, slide: 150}); nz(0.35, {gain: 0.08, from: 600, to: 200}); },   // a long toooc
    rhythm: () => { for(let i = 0; i < 8; i++) t(640 + (i % 2) * 90, 0.03, {type: 'triangle', gain: 0.24, delay: i * 0.055}); },   // the woodpecker answers: rat-a-tat-tat
    bub: () => t(880 + Math.random() * 300, 0.03, {type: 'sine', gain: 0.05}),   // 🫧 the bubble wobbles
    bubin: () => t(1046, 0.08, {type: 'sine', gain: 0.12}),
    bubble: () => { bell('G6', {gain: 0.18}); bell('D7', {delay: 0.12, gain: 0.12}); },
    droll: () => { nz(0.08, {gain: 0.14, from: 3000, to: 1200}); t(300, 0.05, {type: 'square', gain: 0.06, delay: 0.06}); },   // 🎲 a die clatters round
    dice: () => [0, 0.07, 0.14, 0.21, 0.28].forEach((d, i) => t(1800 + i * 200, 0.04, {type: 'square', gain: 0.05, delay: d}))   // jackpot coins
  }; })();
Object.assign(ZOO_SFX, ZOO2_SFX);
const ZOO2_HAS = {pipes: 1, paint: 1, stars: 1, rhythm: 1, bubble: 1, dice: 1};
const KNOCK_LONG = 0.33;   // 🤜 a press this long (s) = a LONG knock

// 🚰 one texture per pipe shape (drawn white → the material colour tints it: brass dry · blue wet)
function pipeTex(b){ const key = 'pipe' + b; return ZOO_PICS[key] || (ZOO_PICS[key] = sgTex((g, w) => { const C = w / 2, arm = (dx, dy) => { g.beginPath(); g.moveTo(C, C); g.lineTo(C + dx * C, C + dy * C); g.stroke(); };
  g.lineCap = 'butt'; const dirs = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]].filter(d => b & d[2]);
  g.strokeStyle = '#3A2418'; g.lineWidth = w * 0.42; dirs.forEach(d => arm(d[0], d[1])); g.beginPath(); g.arc(C, C, w * 0.21, 0, 7); g.fillStyle = '#3A2418'; g.fill();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = w * 0.3; dirs.forEach(d => arm(d[0], d[1])); g.beginPath(); g.arc(C, C, w * 0.15, 0, 7); g.fillStyle = '#FFFFFF'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = w * 0.05; dirs.forEach(d => { g.beginPath(); g.moveTo(C + d[0] * C * 0.86 - d[1] * w * 0.2, C + d[1] * C * 0.86 - d[0] * w * 0.2); g.lineTo(C + d[0] * C * 0.86 + d[1] * w * 0.2, C + d[1] * C * 0.86 + d[0] * w * 0.2); g.strokeStyle = '#3A2418'; g.lineWidth = w * 0.06; g.stroke(); }); }, 64, 64)); }
function dieTex(v){ const key = 'die' + v; return ZOO_PICS[key] || (ZOO_PICS[key] = sgTex((g, w) => { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, w, w); g.strokeStyle = '#3A2418'; g.lineWidth = w * 0.06; g.strokeRect(w * 0.03, w * 0.03, w * 0.94, w * 0.94);
  const D = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]}[v];
  D.forEach(([a, b]) => { g.beginPath(); g.arc(w / 2 + a * w * 0.26, w / 2 + b * w * 0.26, w * 0.09, 0, 7); g.fillStyle = v === 1 ? '#E5484D' : '#3A2418'; g.fill(); }); }, 64, 64)); }
function starTex(){ return ZOO_PICS.star || (ZOO_PICS.star = sgTex((g, w) => { const C = w / 2; const gr = g.createRadialGradient(C, C, 0, C, C, C); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(0.25, 'rgba(255,240,150,.9)'); gr.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.fillStyle = '#FFFBE0'; g.beginPath(); for(let q = 0; q < 10; q++){ const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? C * 0.16 : C * 0.42; g.lineTo(C + Math.cos(a) * rr, C + Math.sin(a) * rr); } g.closePath(); g.fill(); }, 64, 64)); }
function kamiTex(){ return ZOO_PICS.kami || (ZOO_PICS.kami = sgTex((g, w) => { const s = w / 128; g.save(); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';   // 🦎 a white chameleon (its material colour = the colour to make)
  g.strokeStyle = '#3A2418'; g.lineWidth = 6; g.fillStyle = '#FFFFFF';
  g.beginPath(); g.moveTo(92, 80); g.bezierCurveTo(124, 80, 124, 44, 104, 46); g.bezierCurveTo(92, 48, 96, 64, 106, 60); g.lineWidth = 10; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#FFFFFF'; g.stroke(); g.strokeStyle = '#3A2418'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(62, 76, 38, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(30, 66); g.quadraticCurveTo(18, 40, 42, 38); g.quadraticCurveTo(58, 40, 56, 60); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(38, 54, 9, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); g.stroke(); g.beginPath(); g.arc(40, 54, 4, 0, 7); g.fillStyle = '#3A2418'; g.fill();
  [44, 64, 82].forEach(x => { g.beginPath(); g.moveTo(x, 96); g.lineTo(x - 2, 104); g.stroke(); }); g.restore(); }, 128, 128)); }
function zMat(c){ return new K.T.MeshBasicMaterial({color: c}); }
function zLine(color, w){ const m = new K.T.Mesh(new K.T.PlaneGeometry(1, w), new K.T.MeshBasicMaterial({color, transparent: true, opacity: 1, depthWrite: false})); m.userData.keepGeo = true; m.raycast = () => {}; return m; }
function zLineSet(m, a, b, z){ const dx = b[0] - a[0], dy = b[1] - a[1]; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); m.scale.x = Math.max(0.001, Math.hypot(dx, dy)); m.rotation.z = Math.atan2(dy, dx); }

/* ---------- 🔐 build ---------- */
function zoo2Build(P, base){ const {T, Bld, G: GE, M: MX} = K, l = P.l, r = l.r, m = l.mod, z = l.zp, Z = P.zoo, S = r * 1.56; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Build(P, base);   // 🦓 pb-zoo2c batch 3 → BoxsteryZoo3
  if(m === 'pipes'){   // 🚰 a dark tray · n × n pipe tiles · a brass tap (left) · a water-wheel (right)
    const n = z.n, c = S / n; Z.c = c; Z.cellXY = i => [((i % n) - (n - 1) / 2) * c, ((n - 1) / 2 - Math.floor(i / n)) * c];
    if(BQ.on) bqTray(base, S + 0.04, S + 0.04, '#24140C', 1); else base.add(GE.box, '#24140C', MX(0, 0, 0.02, 0, 0, 0, S + 0.04, S + 0.04, 0.03));
    Z.tile = []; Z.rot = []; Z.wet = []; for(let i = 0; i < n * n; i++){ const [x, y] = Z.cellXY(i), b = new Bld(); if(BQ.on) bqBlock(b, c * 0.94, c * 0.94, 0.04, 0.012, bqWood('#6B4A2A', {sun: 0}), 0, 0, 0.05); else b.add(GE.box, '#6B4A2A', MX(0, 0, 0.05, 0, 0, 0, c * 0.94, c * 0.94, 0.04)); const h = zMk(P, 'zp' + i, b, null, true); h.position.set(x, y, 0);
      const pm = new T.Mesh(new T.PlaneGeometry(c * 0.94, c * 0.94), new T.MeshBasicMaterial({map: pipeTex(z.b[i]), transparent: true, color: 0xC9A055})); pm.position.z = 0.073; h.add(pm); h.userData.pipe = pm; Z.tile.push(h); Z.rot.push(0); Z.wet.push(0); }
    const tapY = Z.cellXY(z.rs * n)[1], whY = Z.cellXY(z.re * n + n - 1)[1];
    if(BQ.on){ bqBlock(base, c * 0.34, c * 0.3, 0.05, 0.016, bqBrass(WOOD.brassD, {n: BQZ}), -S / 2 - c * 0.16, tapY, 0.06); bqBlock(base, c * 0.08, c * 0.2, 0.04, 0.012, bqBrass(WOOD.brass, {n: BQZ, pat: 0}), -S / 2 - c * 0.24, tapY + c * 0.22, 0.08); } else { base.add(GE.box, WOOD.brassD, MX(-S / 2 - c * 0.16, tapY, 0.06, 0, 0, 0, c * 0.34, c * 0.3, 0.05)); base.add(GE.box, WOOD.brass, MX(-S / 2 - c * 0.24, tapY + c * 0.22, 0.08, 0, 0, 0, c * 0.08, c * 0.2, 0.04)); }
    if(BQ.on) bqBlock(base, c * 0.3, c * 0.07, 0.04, 0.014, bqEnamel('#E5484D'), -S / 2 - c * 0.24, tapY + c * 0.33, 0.08); else base.add(GE.box, '#E5484D', MX(-S / 2 - c * 0.24, tapY + c * 0.33, 0.08, 0, 0, 0, c * 0.3, c * 0.07, 0.04));   // the tap's red handle
    const wb = new Bld(); wb.add(GE.cyl8, '#B07A3E', MX(0, 0, 0, Math.PI / 2, 0, 0, c * 0.5, 0.03, c * 0.5)); for(let i = 0; i < 6; i++){ const a = i * Math.PI / 3; wb.add(GE.box, '#8A5A2B', MX(Math.cos(a) * c * 0.3, Math.sin(a) * c * 0.3, 0.01, 0, 0, a, c * 0.2, c * 0.06, 0.04)); }
    if(BQ.on) wb.paintV(bqTurn([[0, 0], [c * 0.07, 0], [c * 0.068, 0.02], [c * 0.04, 0.035], [0, 0.038]], 8), bqBrass(WOOD.brass, {n: BQZ, pat: 0}), MX(0, 0, 0.012)); else wb.add(GE.cyl8, WOOD.brass, MX(0, 0, 0.025, Math.PI / 2, 0, 0, c * 0.12, 0.02, c * 0.12)); Z.wheel = zMk(P, null, wb, null, true); Z.wheel.position.set(S / 2 + c * 0.18, whY, 0.07); Z.wa = 0;
    Z.spout = zGlow(c * 0.7); Z.spout.position.set(-S / 2 - c * 0.02, tapY, 0.1); Z.spout.material.color.setHex(0x6FD0FF); Z.grp.add(Z.spout); }
  else if(m === 'paint'){   // 🎨 Kami (in the colour to make) · a bowl · 3–4 paint pots · drop dots
    const K2 = zPlane(r * 0.62, r * 0.62, kamiTex(), {depthWrite: false}); K2.material.color.setRGB(...ENG.rybRgb(z.want)); K2.position.set(-r * 0.36, r * 0.5, 0.07); K2.raycast = () => {}; Z.grp.add(K2); Z.kami = K2;
    const q = zPlane(r * 0.26, r * 0.26, numTex('?')); q.position.set(r * 0.12, r * 0.6, 0.07); q.raycast = () => {}; Z.grp.add(q); Z.q = q;
    if(BQ.on) bqTray(base, S + 0.04, S + 0.04, '#F3E3C3'); else base.add(GE.box, '#F3E3C3', MX(0, 0, 0.02, 0, 0, 0, S + 0.04, S + 0.04, 0.03));
    const bb = new Bld(); if(BQ.on){ const R = r * 0.39; bb.paintV(bqTurn([[0, -0.03], [R * 0.8, -0.03], [R * 0.97, 0.0], [R * 1.02, 0.03], [R * 0.95, 0.034], [R * 0.84, 0.01], [0, 0.0]], 16), bqEnamel('#DDE3EA'), MX(0, 0, 0)); } else { bb.add(GE.cyl8, '#DDE3EA', MX(0, 0, 0, Math.PI / 2, 0, 0, r * 0.78, 0.06, r * 0.78)); bb.add(GE.cyl8, '#9AA6B2', MX(0, 0, 0.02, Math.PI / 2, 0, 0, r * 0.66, 0.03, r * 0.66)); }
    Z.bowl = zMk(P, 'zb', bb, null, true); Z.bowl.position.set(r * 0.2, -r * 0.02, 0.05);
    Z.mix = new T.Mesh(new T.CircleGeometry(r * 0.31, 24), zMat(0xEEE6D6)); Z.mix.position.z = 0.045; Z.mix.scale.setScalar(0.01); Z.bowl.add(Z.mix);
    Z.pot = z.pots.map((k, j) => { const b = new Bld(), x = (j - (z.pots.length - 1) / 2) * r * 0.4; if(BQ.on){ const rp = r * 0.15; b.paintV(bqTurn([[0, -0.035], [rp, -0.035], [rp * 1.04, 0], [rp, 0.035], [rp * 0.92, 0.04], [rp * 0.86, 0.03], [0, 0.03]], 10), bqEnamel('#F4F1EA'), MX(0, 0, 0)); b.paintV(GE.cyl8, bqEnamel(ENG.PAINTS[k].c), MX(0, 0, 0.035, Math.PI / 2, 0, 0, rp * 1.7, 0.012, rp * 1.7)); } else { b.add(GE.cyl8, '#F4F1EA', MX(0, 0, 0, Math.PI / 2, 0, 0, r * 0.3, 0.07, r * 0.3)); b.add(GE.cyl8, ENG.PAINTS[k].c, MX(0, 0, 0.04, Math.PI / 2, 0, 0, r * 0.24, 0.02, r * 0.24)); }
      const h = zMk(P, 'zq' + j, b, null, true); h.position.set(x, -r * 0.62, 0.05); return {h, k, x}; });
    Z.dot = []; for(let i = 0; i < z.cap; i++){ const d = new T.Mesh(new T.CircleGeometry(r * 0.05, 12), zMat(0x8A7A66)); d.position.set(r * 0.2 + (i - (z.cap - 1) / 2) * r * 0.14, -r * 0.34, 0.06); d.raycast = () => {}; Z.grp.add(d); Z.dot.push(d); }
    Z.drop = new T.Mesh(new T.CircleGeometry(r * 0.06, 12), zMat(0xffffff)); Z.drop.visible = false; Z.drop.raycast = () => {}; Z.grp.add(Z.drop); Z.dropT = -1; }
  else if(m === 'stars'){   // ⭐ a night-sky disc · the stars (the constellation + a few decoys) · the lines you draw
    const R = r * 0.92, sky = zPlane(R * 2, R * 2, sgTex((g, w) => { const C = w / 2, gr = g.createRadialGradient(C, C * 0.8, 0, C, C, C); gr.addColorStop(0, '#2C3A78'); gr.addColorStop(1, '#141B3C'); g.fillStyle = gr; g.beginPath(); g.arc(C, C, C - 3, 0, 7); g.fill();
      g.lineWidth = 6; g.strokeStyle = '#9C6E1E'; g.stroke(); for(let i = 0; i < 40; i++){ const a = i * 2.39, d = (i * 37 % 100) / 100 * C * 0.9; g.fillStyle = 'rgba(255,255,255,' + (0.15 + (i % 3) * 0.1) + ')'; g.fillRect(C + Math.cos(a) * d, C + Math.sin(a) * d, 2, 2); } }, 256, 256), {transparent: true});
    sky.position.z = 0.045; Z.grp.add(sky); if(BQ.on){ base.paintV(bqTurn([[R * 0.97, 0], [R * 1.07, 0], [R * 1.08, 0.025], [R * 1.03, 0.05], [R * 0.98, 0.045]], 28), bqBrass(WOOD.brassD, {n: BQZ}), MX(0, 0, 0.02)); [0.25, 0.75, 1.25, 1.75].forEach(t => bqScrew(base, Math.cos(t * Math.PI) * R * 1.02, Math.sin(t * Math.PI) * R * 1.02, 0.065, 0.036, t * 3)); } Z.SR = r * 0.78; Z.at = z.s.map(p => [p[0] * Z.SR, p[1] * Z.SR]);
    Z.star = Z.at.map(([x, y], i) => { const h = zPlane(r * 0.3, r * 0.3, starTex(), {depthWrite: false}); h.position.set(x, y, 0.07); zTag(P, 'zs' + i, h); Z.grp.add(h); return h; });
    Z.line = z.e.map(([a, b]) => { const L = zLine(0xFFD23F, r * 0.035); zLineSet(L, Z.at[a], Z.at[b], 0.06); L.visible = false; Z.grp.add(L); return L; });
    Z.temp = zLine(0xFFF3B0, r * 0.025); Z.temp.visible = false; Z.grp.add(Z.temp); Z.bad = zLine(0xE5484D, r * 0.03); Z.bad.material.opacity = 0; Z.grp.add(Z.bad); Z.badT = 0; Z.pick = -1; Z.tw = []; }
  else if(m === 'rhythm'){   // 🤜 a tree-stump knock pad · Tap the woodpecker on a branch (tap him = hear it again) · beads (● short · ▬ long)
    if(BQ.on) bqTray(base, S + 0.04, S + 0.04, '#CFE8B8'); else base.add(GE.box, '#CFE8B8', MX(0, 0, 0.02, 0, 0, 0, S + 0.04, S + 0.04, 0.03));
    const pb = new Bld(); if(BQ.on){ const R = r * 0.46; pb.paintV(bqTurn([[R * 0.86, -0.035], [R * 1.02, -0.035], [R * 0.98, 0.0], [R * 1.01, 0.03], [R * 0.95, 0.045], [R * 0.86, 0.045]], 14), bqWood('#7A4E24', {sun: 0}), MX(0, 0, 0)); pb.paintV(GE.cyl8, bqWood('#E8C48A', {sun: 0}), MX(0, 0, 0.04, Math.PI / 2, 0, 0, r * 0.8, 0.02, r * 0.8)); } else { pb.add(GE.cyl8, '#8A5A2B', MX(0, 0, 0, Math.PI / 2, 0, 0, r * 0.92, 0.07, r * 0.92)); pb.add(GE.cyl8, '#E8C48A', MX(0, 0, 0.04, Math.PI / 2, 0, 0, r * 0.8, 0.02, r * 0.8)); }
    [0.58, 0.38, 0.18].forEach((k, i) => { pb.add(GE.cyl8, '#8A5A2B', MX(0, 0, 0.05 + i * 0.002, Math.PI / 2, 0, 0, r * k * 1.4, 0.02, r * k * 1.4)); pb.add(GE.cyl8, '#E8C48A', MX(0, 0, 0.051 + i * 0.002, Math.PI / 2, 0, 0, r * k * 1.4 - 0.025, 0.02, r * k * 1.4 - 0.025)); });   // tree rings
    Z.pad = zMk(P, 'zk', pb, null, true); Z.pad.position.set(-r * 0.08, -r * 0.02, 0.04); Z.padZ = 0; Z.flash = zGlow(r * 1.1); Z.flash.position.set(-r * 0.08, -r * 0.02, 0.12); Z.grp.add(Z.flash);
    const bird = new Bld(); bird.add(GE.ico1, '#33333D', MX(0, 0, 0, 0, 0, 0, r * 0.2, r * 0.3, r * 0.16)); bird.add(GE.ico1, '#FFFFFF', MX(r * 0.04, -r * 0.03, r * 0.06, 0, 0, 0, r * 0.11, r * 0.18, r * 0.06));
    const head = new Bld(); head.add(GE.ico1, '#33333D', MX(0, 0, 0, 0, 0, 0, r * 0.17, r * 0.16, r * 0.15)); head.add(GE.ico1, '#E5484D', MX(-r * 0.02, r * 0.07, 0, 0, 0, 0, r * 0.14, r * 0.07, r * 0.12));
    head.add(GE.cone4, '#FFC845', MX(-r * 0.12, -r * 0.01, 0, 0, 0, Math.PI / 2, r * 0.05, r * 0.14, r * 0.05)); head.add(GE.ico1, '#FFFFFF', MX(-r * 0.03, r * 0.01, r * 0.07, 0, 0, 0, r * 0.045, r * 0.045, r * 0.02));
    Z.bird = zMk(P, 'zw', bird, null, true); Z.bird.position.set(r * 0.66, r * 0.42, 0.1); Z.head = zMk(P, 'zw', head, Z.bird, true); Z.head.position.set(-r * 0.02, r * 0.18, 0); Z.peck = 0;
    if(BQ.on){ bqBlock(base, r * 0.5, r * 0.065, 0.035, 0.014, bqWood('#7A4E24', {sun: 0}), r * 0.6, r * 0.24, 0.05, 0.2); } else { base.add(GE.box, '#7A4E24', MX(r * 0.6, r * 0.24, 0.05, 0, 0, 0.2, r * 0.5, r * 0.06, 0.03)); }
    const nb = z.beats.length; Z.bead = z.beats.map((v, i) => { const show = z.show && !P.l.hunt, w = show && v ? r * 0.26 : r * 0.13, b = new T.Mesh(new T.PlaneGeometry(w, r * 0.13), zMat(0x8A7A66)); b.userData.keepGeo = true;
      b.position.set((i - (nb - 1) / 2) * r * 0.3, -r * 0.82, 0.07); b.raycast = () => {}; Z.grp.add(b); return b; });
    Z.ring = zGlow(r * 0.6); Z.ring.position.set(-r * 0.08, -r * 0.02, 0.13); Z.ring.material.color.setHex(0xFF8A3D); Z.grp.add(Z.ring); Z.play = null; Z.heard = false; }
  else if(m === 'bubble'){   // 🫧 a brass plate · a glass vial at an angle · the green band · the bubble · 🐢 hold dots
    if(BQ.on) bqTray(base, S + 0.04, S + 0.04, '#3FA36A'); else base.add(GE.box, '#3FA36A', MX(0, 0, 0.02, 0, 0, 0, S + 0.04, S + 0.04, 0.03));
    for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) base.add(GE.box, '#5CC48A', MX((i - 1) * S / 3, (j - 1) * S / 3, 0.04, 0, 0, Math.PI / 4, S / 3 * 0.42, S / 3 * 0.42, 0.01));   // 🐢 Shelly's shell pattern
    const L = r * 1.5, v = new T.Group(); v.rotation.z = z.ang; v.position.z = 0.05; Z.grp.add(v); Z.vial = v; Z.L = L; zTag(P, 'zv', v);
    const vb = new Bld(); if(BQ.on){ bqBlock(vb, L + 0.05, r * 0.32, 0.04, 0.016, bqBrass(WOOD.brassD, {n: BQZ}), 0, 0, 0); bqBlock(vb, L, r * 0.22, 0.02, 0.008, bqEnamel('#DFF6FF'), 0, 0, 0.025); [-1, 1].forEach(sx => { vb.paintV(bqRodX([[0, 0], [r * 0.13, 0], [r * 0.14, 0.03], [r * 0.1, 0.05], [0, 0.055]], 8), bqBrass(WOOD.brass, {n: [sx, 0, 0], pat: 0}), MX(sx * (L / 2 + 0.02), 0, 0, 0, sx < 0 ? Math.PI : 0, 0)); }); } else { vb.add(GE.box, WOOD.brassD, MX(0, 0, 0, 0, 0, 0, L + 0.05, r * 0.32, 0.04)); vb.add(GE.box, '#DFF6FF', MX(0, 0, 0.025, 0, 0, 0, L, r * 0.22, 0.02)); } const vm = vb.mesh(K.TOON, true); v.add(vm);
    const bandX = z.mark * L / 2 * 0.86, bw = Math.max(z.tol * L * 0.86, r * 0.14); Z.bandX = bandX;
    const band = new T.Mesh(new T.PlaneGeometry(bw, r * 0.22), new T.MeshBasicMaterial({color: 0x3FBF6F, transparent: true, opacity: 0.55, depthWrite: false})); band.position.set(bandX, 0, 0.04); band.raycast = () => {}; v.add(band);
    [-1, 1].forEach(s => { const t2 = zBasic(new T.PlaneGeometry(0.008, r * 0.26), 0x24524A); t2.position.set(bandX + s * bw / 2, 0, 0.042); t2.raycast = () => {}; v.add(t2); });
    Z.bub = new T.Mesh(new T.CircleGeometry(r * 0.085, 18), new T.MeshBasicMaterial({color: 0xFFFFFF, transparent: true, opacity: 0.95})); Z.bub.scale.set(1.5, 1, 1); Z.bub.position.z = 0.046; Z.bub.raycast = () => {}; v.add(Z.bub); Z.bx = 0; Z.bv = 0;
    Z.hd = []; const nd = z.hold * 4; for(let i = 0; i < nd; i++){ const d = new T.Mesh(new T.CircleGeometry(r * 0.04, 10), zMat(0x24524A)); d.position.set((i - (nd - 1) / 2) * r * 0.11, -r * 0.72, 0.06); d.raycast = () => {}; Z.grp.add(d); Z.hd.push(d); } }
  else if(m === 'dice'){   // 🎲 2–3 dice wheels on brass axles · the goal plate above · the sum / product under them
    if(BQ.on) bqTray(base, S + 0.04, S + 0.04, '#2B5A3A'); else base.add(GE.box, '#2B5A3A', MX(0, 0, 0.02, 0, 0, 0, S + 0.04, S + 0.04, 0.03));   // a green games table
    const n = z.n, sp = n === 3 ? r * 0.5 : r * 0.62, ds = r * (n === 3 ? 0.4 : 0.46); Z.ds = ds;
    Z.die = []; for(let j = 0; j < n; j++){ const x = (j - (n - 1) / 2) * sp; if(BQ.on) base.paintV(bqRodX([[0, 0], [0.026, 0], [0.026, 0.02], [0.014, 0.03], [0.014, ds * 1.15 - 0.03], [0.026, ds * 1.15 - 0.02], [0.026, ds * 1.15], [0, ds * 1.15]], 6), bqBrass(WOOD.brassD, {n: BQZ, pat: 0}), MX(x - ds * 0.575, 0, 0.05)); else base.add(GE.box, WOOD.brassD, MX(x, 0, 0.05, 0, 0, 0, ds * 1.15, 0.03, 0.02));
      const b = new Bld(); if(BQ.on) bqBlock(b, ds, ds, ds, ds * 0.08, bqEnamel('#F4F1EA'), 0, 0, 0); else b.add(GE.box, '#F4F1EA', MX(0, 0, 0, 0, 0, 0, ds, ds, ds)); const h = zMk(P, 'zd' + j, b, null, true); h.position.set(x, r * 0.02, ds / 2 + 0.03);
      const f = new T.Mesh(new T.PlaneGeometry(ds * 0.94, ds * 0.94), new T.MeshBasicMaterial({map: dieTex(z.start[j])})); f.position.z = ds / 2 + 0.002; h.add(f); Z.die.push({h, f, spin: 0, v: z.start[j]}); }
    Z.goal = zPlane(r * 1.3, r * 0.34, null, {}); Z.goal.position.set(0, r * 0.6, 0.07); Z.goal.raycast = () => {}; Z.grp.add(Z.goal);
    Z.sum = zPlane(r * 1.3, r * 0.3, null, {}); Z.sum.position.set(0, -r * 0.6, 0.07); Z.sum.raycast = () => {}; Z.grp.add(Z.sum); Z.sel = 0; Z.sumK = ''; }
}
function diceSign(z, st, live){ const op = z.op === 'sum' ? ' + ' : ' × ', v = ENG.diceVal(z, st); return st.join(op) + ' = ' + v; }
function zoo2Label(mesh, text, bg, fg){ const old = mesh.material.map; mesh.material.map = sgTex((g, w, h) => { g.fillStyle = bg; const rr = h * 0.4; g.beginPath(); g.moveTo(rr, 2); g.lineTo(w - rr, 2); g.quadraticCurveTo(w - 2, 2, w - 2, rr); g.lineTo(w - 2, h - rr); g.quadraticCurveTo(w - 2, h - 2, w - rr, h - 2); g.lineTo(rr, h - 2); g.quadraticCurveTo(2, h - 2, 2, h - rr); g.lineTo(2, rr); g.quadraticCurveTo(2, 2, rr, 2); g.fill();
  g.lineWidth = 4; g.strokeStyle = '#3A2418'; g.stroke(); g.fillStyle = fg; g.font = '800 ' + Math.round(h * 0.56) + 'px Fredoka,SPThai,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h * 0.54); }, 256, 64); mesh.material.needsUpdate = true; if(old && old.dispose) old.dispose(); }

/* ---------- 🔁 state ---------- */
function zoo2Reset(P){ const Z = P.zoo, z = P.l.zp, m = Z.kind; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Reset(P);
  if(m === 'pipes'){ Z.st = z.start.slice(); Z.n = 0; if(Z.rot) Z.rot = Z.rot.map(() => 0); } else if(m === 'paint'){ Z.st = [0, 0, 0, 0]; Z.order = []; } else if(m === 'stars'){ Z.st = 0; Z.pick = -1; } else if(m === 'rhythm'){ Z.st = 0; }
  else if(m === 'bubble'){ Z.st = {ok: false}; Z.holdT = 0; Z.armed = false; Z.turn0 = null; } else if(m === 'dice'){ Z.st = z.start.slice(); Z.n = 0; if(Z.die) Z.die.forEach((d, j) => { d.v = Z.st[j]; d.f.material.map = dieTex(d.v); }); } }
function zoo2Done(P){ const Z = P.zoo, z = P.l.zp, s = Z.st; if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3Done(P); switch(Z.kind){
  case 'pipes': return ENG.pipesFlow(z, s).done; case 'paint': return ENG.paintDone(z, s); case 'stars': return ENG.starsDone(z, s); case 'rhythm': return s >= z.beats.length; case 'bubble': return !!s.ok; case 'dice': return ENG.diceVal(z, s) === z.want; } return false; }

/* ---------- 👆 fingers ---------- */
function zoo2Pod(P, loc){ const Z = P.zoo, r = P.l.r, z = P.l.zp, m = Z.kind, near = (list, max) => { let b = -1, bd = max; list.forEach((p, j) => { const d = Math.hypot(loc.x - p[0], loc.y - p[1]); if(d < bd){ bd = d; b = j; } }); return b; };
  if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Pod(P, loc);
  if(m === 'pipes'){ const n = z.n, col = Math.max(0, Math.min(n - 1, Math.round(loc.x / Z.c + (n - 1) / 2))), row = Math.max(0, Math.min(n - 1, Math.round((n - 1) / 2 - loc.y / Z.c))); return 'zp' + (row * n + col); }
  if(m === 'paint'){ const j = near(Z.pot.map(q => [q.h.position.x, q.h.position.y]), r * 0.24); if(j >= 0) return 'zq' + j; if(Math.hypot(loc.x - Z.bowl.position.x, loc.y - Z.bowl.position.y) < r * 0.46) return 'zb'; return null; }
  if(m === 'stars'){ const j = near(Z.at, r * 0.2); return j >= 0 ? 'zs' + j : 'zsky'; }
  if(m === 'rhythm'){ if(Math.hypot(loc.x - Z.bird.position.x, loc.y - (Z.bird.position.y + r * 0.08)) < r * 0.26) return 'zw'; return 'zk'; }
  if(m === 'bubble') return 'zv';
  if(m === 'dice'){ const j = near(Z.die.map(d => [d.h.position.x, d.h.position.y]), r * 0.4); return j >= 0 ? 'zd' + j : null; }
  return null; }
function zoo2Decide(P, part){ const m = P.zoo.kind; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Decide(P, part); if(m === 'bubble') return 'roll'; if(m === 'stars') return /^zs\d/.test(part) ? 'zoo' : 'orbit'; if(m === 'rhythm') return part === 'zk' ? 'zoo' : 'orbit'; return 'orbit'; }   // 🫧 circle = roll the box · ⭐ drag star → star · 🤜 a wiggly knock still counts
function zoo2Tap(P, h){ const Z = P.zoo, z = P.l.zp, m = Z.kind, r = P.l.r; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Tap(P, h);
  if(m === 'pipes'){ const i = Number(h.part.slice(2)); Z.st = Z.st.slice(); Z.st[i] = (Z.st[i] + 1) % 4; Z.rot[i]++; Z.n++; sfx('pturn'); zooCheck(P, 520); return true; }
  if(m === 'paint'){ if(h.part === 'zb'){ if(Z.st.some(v => v)){ Z.st = [0, 0, 0, 0]; Z.order = []; sfx('tipout'); P.wob = 0.3; say('🎨 Tipped out — a clean bowl', 'small'); } else say('🎨 Tap a paint pot to drop its paint in the bowl', 'small'); return true; }
    const q = Z.pot[Number(h.part.slice(2))], s2 = ENG.paintAdd(z, Z.st, q.k); if(!s2){ P.wob = 0.35; sfx('nope'); say('🎨 The bowl is full — not quite Kami\'s colour. Tap the bowl to tip it out', 'small'); return true; }
    Z.st = s2; Z.order.push(q.k); Z.dropT = 0; Z.dropFrom = [q.h.position.x, q.h.position.y]; Z.drop.material.color.set(ENG.PAINTS[q.k].c); q.hop = 1; sfx('drip');
    if(Z.order.length >= z.cap && !ENG.paintDone(z, Z.st)) setTimeout(() => { if(zooLive(P)) say('🎨 Hmm, not quite ' + (z.named ? z.name : 'Kami\'s colour') + ' — tap the bowl to tip it out and try again', 'small'); }, 600);
    zooCheck(P, 700); return true; }
  if(m === 'stars'){ if(!/^zs\d/.test(h.part)){ say('⭐ Drag from one star to another to draw a line', 'small'); return true; } const i = Number(h.part.slice(2));
    if(Z.pick < 0 || Z.pick === i){ Z.pick = Z.pick === i ? -1 : i; sfx('starpick'); Z.tw[i] = 1; return true; } const a = Z.pick; Z.pick = -1; zoo2Link(P, a, i); return true; }
  if(m === 'rhythm'){ if(h.part === 'zw'){ if(P.l.hunt && ENG.thinking(P.l) && !(window.huntSeen && huntSeen(P.l))){ P.wob = 0.3; sfx('nope'); say('🪶 Tap painted the code on another side — find it first!', 'small'); return true; } zoo2Play(P); return true; }   /* 🔗 pb-zoo2d */ zoo2Knock(P, (h.dur || 0) / 1000 >= KNOCK_LONG); return true; }
  if(m === 'bubble'){ P.wob = 0.25; say('🫧 Circle your finger round the level to roll the whole box (💻 Q / E) — the bubble floats UP', 'small'); return true; }
  if(m === 'dice'){ const j = Number(h.part.slice(2)); Z.sel = j; zoo2Die(P, j, 1); return true; }
  return false; }
function zoo2Die(P, j, d){ const Z = P.zoo; Z.st = Z.st.slice(); Z.st[j] = ((Z.st[j] - 1 + d) % 6 + 6) % 6 + 1; Z.n++; Z.die[j].spin = 1; Z.die[j].swap = Z.st[j]; sfx('droll'); zooCheck(P, 700); }
function zoo2Link(P, a, b){ const Z = P.zoo, z = P.l.zp, j = ENG.starsLink(z, Z.st, a, b);
  if(j >= 0){ if(!(Z.st >> j & 1)){ Z.st |= 1 << j; Z.line[j].visible = true; Z.line[j].userData.pop = 1; Z.tw[a] = Z.tw[b] = 1; sfx('starline'); zooCheck(P, 500); } return; }
  zLineSet(Z.bad, Z.at[a], Z.at[b], 0.062); Z.badT = 1; sfx('nope'); P.wob = 0.25; say('⭐ That line is not in ' + z.name + ' — look at the card', 'small'); }
function zoo2Knock(P, long){ const Z = P.zoo, z = P.l.zp; Z.play = null; Z.padHit = 1; Z.padLong = long ? 1 : 0; sfx(long ? 'knL' : 'knS');
  const s2 = ENG.rhythmKnock(z, Z.st, long); if(s2 > Z.st){ Z.st = s2; zooCheck(P, 450); return; }
  const had = Z.st; Z.st = 0; Z.wrongT = 1; P.wob = 0.35; setTimeout(() => sfx('nope'), 120); say('🪶 Oops — that one was ' + (z.beats[had] ? 'LONG (press and hold)' : 'SHORT (a quick tap)') + '. Listen again…', 'small'); setTimeout(() => { if(zooLive(P) && !(P.l.hunt && ENG.thinking(P.l) && !(window.huntSeen && huntSeen(P.l)))) zoo2Play(P); }, 900); }
function zoo2Play(P){ const Z = P.zoo, z = P.l.zp; let at = 0; Z.play = {t: -0.25, list: z.beats.map(v => { const q = {at, long: v, done: false}; at += v ? 0.78 : 0.42; return q; })}; Z.heard = true; act('look'); }
function zoo2Drag(P, p){ const Z = P.zoo, m = Z.kind; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Drag(P, p);
  if(m === 'stars'){ const a = p.za != null ? p.za : (p.za = Number(p.hit.part.slice(2))), q = localAt(P, p.x, p.y); if(!q) return; Z.temp.visible = true; zLineSet(Z.temp, Z.at[a], [q.x, q.y], 0.064); Z.tw[a] = 1; p.zend = [q.x, q.y]; return; } }
function zoo2DragEnd(P, p){ const Z = P.zoo, m = Z.kind, r = P.l.r; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3DragEnd(P, p);
  if(m === 'stars'){ Z.temp.visible = false; if(!zooLive(P) || p.za == null || !p.zend) return; let b = -1, bd = r * 0.24; Z.at.forEach((s, j) => { const d = Math.hypot(s[0] - p.zend[0], s[1] - p.zend[1]); if(d < bd && j !== p.za){ bd = d; b = j; } });
    if(b >= 0){ Z.pick = -1; zoo2Link(P, p.za, b); } return; }
  if(m === 'rhythm' && zooLive(P) && p.hit && p.hit.part === 'zk') zoo2Knock(P, (performance.now() - p.t0) / 1000 >= KNOCK_LONG); }
function zoo2Key(P, dir){ const Z = P.zoo; if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3Key(P, dir); if(Z.kind === 'dice'){ zoo2Die(P, Z.sel || 0, dir); return true; } if(Z.kind === 'bubble'){ rollBox(dir * 0.07); return true; } return false; }   // 💻 Q / E on the last die you touched · 🫧 Q / E roll the box in SMALL steps (the green band is narrow)

/* ---------- 🎞️ every frame ---------- */
function zoo2Anim(P, dt, t, live, hv, e){ const Z = P.zoo, l = P.l, r = l.r, m = Z.kind, z = l.zp; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Anim(P, dt, t, live, hv, e);
  if(m === 'pipes'){ const fl = ENG.pipesFlow(z, Z.st), sol = fl.done && (P.pose.zz || Z.solvedT);
    Z.tile.forEach((h, i) => { const tg = -Z.rot[i] * Math.PI / 2 - (z.start[i] || 0) * Math.PI / 2; h.rotation.z = zLerp(h.rotation.z, tg, e) + (hv && hv.i === i ? Math.sin(t * 9) * 0.08 : 0);
      Z.wet[i] = zLerp(Z.wet[i], fl.wet[i] ? 1 : 0, 1 - Math.exp(-dt * 6)); h.userData.pipe.material.color.setRGB(zLerp(0.79, 0.24, Z.wet[i]), zLerp(0.63, 0.66, Z.wet[i]), zLerp(0.33, 0.96, Z.wet[i])); });
    Z.spout.material.opacity = 0.35 + Math.sin(t * 6) * 0.15; Z.wa += dt * (sol ? 9 : fl.done ? 4 : 0); Z.wheel.rotation.z = -Z.wa; }
  else if(m === 'paint'){ const rgb = ENG.rybRgb(Z.st), tot = Z.st.reduce((a, b) => a + b, 0); Z.mix.material.color.setRGB(...rgb); Z.mix.scale.setScalar(zLerp(Z.mix.scale.x, tot ? 1 : 0.01, e));
    Z.dot.forEach((d, i) => d.material.color.set(i < Z.order.length ? ENG.PAINTS[Z.order[i]].c : '#8A7A66'));
    if(Z.dropT >= 0){ Z.dropT += dt * 2.6; const k = Math.min(1, Z.dropT), a = Z.dropFrom, b = [Z.bowl.position.x, Z.bowl.position.y]; Z.drop.visible = k < 1; Z.drop.position.set(zLerp(a[0], b[0], k), zLerp(a[1], b[1], k) + Math.sin(k * Math.PI) * r * 0.35, 0.12); if(k >= 1) Z.dropT = -1; }
    Z.pot.forEach((q, j) => { q.hop = Math.max(0, (q.hop || 0) - dt * 3); q.h.position.z = 0.05 + Math.sin((q.hop || 0) * Math.PI) * 0.03 + (hv && !hv.tip && hv.k === q.k ? 0.01 + Math.sin(t * 9) * 0.008 : 0); });
    Z.bowl.position.z = 0.05 + (hv && hv.tip ? 0.01 + Math.sin(t * 9) * 0.008 : 0);
    const done = P.pose.zz || (Z.solvedT && ENG.paintDone(z, Z.st)); Z.q.visible = !done; Z.kami.scale.setScalar(done ? 1 + Math.sin(t * 6) * 0.05 : 1); }
  else if(m === 'stars'){ Z.star.forEach((s, i) => { Z.tw[i] = Math.max(0, (Z.tw[i] || 0) - dt * 2); const k = 1 + (Z.pick === i ? 0.35 + Math.sin(t * 8) * 0.1 : 0) + Z.tw[i] * 0.3 + (hv && (hv.a === i) ? 0.25 + Math.sin(t * 9) * 0.15 : 0) + Math.sin(t * 2 + i * 1.7) * 0.05; s.scale.setScalar(k); });
    Z.line.forEach(L => { L.userData.pop = Math.max(0, (L.userData.pop || 0) - dt * 2); L.scale.y = 1 + L.userData.pop * 1.5; L.material.color.setHex(Z.solvedT || P.pose.zz ? (Math.sin(t * 6) > 0 ? 0xFFF3B0 : 0xFFD23F) : 0xFFD23F); });
    Z.badT = Math.max(0, Z.badT - dt * 1.4); Z.bad.material.opacity = Z.badT; Z.bad.visible = Z.badT > 0.01; }
  else if(m === 'rhythm'){ if(live && !Z.heard && !G.paused && !ENG.thinking(P.l)) zoo2Play(P);   // 🪶 the woodpecker plays it the first time the lock is the active one
    if(Z.play){ const Q = Z.play; Q.t += dt; Q.list.forEach(x => { if(!x.done && Q.t >= x.at){ x.done = true; Z.peck = x.long ? 0.7 : 0.25; Z.padHit = 1; Z.padLong = x.long; sfx(x.long ? 'knL' : 'knS'); } }); if(Q.t > Q.list[Q.list.length - 1].at + 1) Z.play = null; }
    Z.peck = Math.max(0, Z.peck - dt); Z.head.rotation.z = Z.peck > 0 ? 0.6 : (Z.solvedT ? Math.sin(t * 40) * 0.3 : 0);
    let held = 0; PT.forEach(q => { if(q.hit && q.hit.id === l.id && q.hit.part === 'zk' && (!q.mode || q.mode === 'zoo')) held = (performance.now() - q.t0) / 1000; });   // 👆 a finger resting on the stump: it sinks in, the ring grows (long = orange)
    Z.padHit = Math.max(0, (Z.padHit || 0) - dt * 4); Z.pad.position.z = 0.04 - Math.min(0.02, held * 0.06 + Z.padHit * 0.015);
    Z.ring.material.opacity = held ? Math.min(1, held / KNOCK_LONG) * 0.9 : 0; Z.ring.scale.setScalar(0.6 + Math.min(1, held / KNOCK_LONG) * 0.8); Z.flash.material.opacity = Z.padHit * (Z.padLong ? 0.9 : 0.5);
    Z.wrongT = Math.max(0, (Z.wrongT || 0) - dt * 2);
    Z.bead.forEach((b, i) => { const on = i < Z.st || P.pose.zz, v = z.beats[i]; b.material.color.setHex(Z.wrongT > 0 ? 0xE5484D : on ? (v ? 0xFF8A3D : 0xFFD23F) : (hv && hv.i === i ? (Math.sin(t * 9) > 0 ? 0xFFF3B0 : 0x8A7A66) : 0x8A7A66));
      if(on && !z.show) b.scale.x = zLerp(b.scale.x, v ? 2 : 1, e); }); }
  else if(m === 'bubble'){ const g = gravIn(P), x0 = ENG.bubbleAt(z, g.x, g.y), sx = z.lazy ? 3 : 9;
    Z.bv += ((x0 - Z.bx) * sx * sx - Z.bv * sx * (z.lazy ? 0.8 : 1.6)) * Math.min(dt, 1 / 30); Z.bx += Z.bv * Math.min(dt, 1 / 30); Z.bx = Math.max(-1, Math.min(1, Z.bx));
    Z.bub.position.x = Z.bx * Z.L / 2 * 0.86; const inBand = Math.abs(Z.bx - z.mark) < z.tol;
    if(live && !Z.st.ok){ if(Z.turn0 == null) Z.turn0 = G.turned || 0; if(!inBand || (G.turned || 0) > Z.turn0 + 8) Z.armed = true;   // a box that was already level when the lock woke up must be rolled first
      if(inBand && Z.armed){ if(!Z.holdT) sfx('bubin'); Z.holdT += dt; if(Math.floor(Z.holdT * 4) !== Math.floor((Z.holdT - dt) * 4)) sfx('bub'); } else Z.holdT = Math.max(0, Z.holdT - dt * 2);
      if(Z.holdT >= z.hold){ Z.st = {ok: true}; zooCheck(P, 80); } }
    Z.hd.forEach((d, i) => d.material.color.setHex(P.pose.zz || Z.st.ok || i < Z.holdT * 4 ? 0x9BE37A : 0x24524A)); Z.bub.material.color.setHex(inBand ? 0xEFFFF0 : 0xFFFFFF);
    Z.vial.position.z = 0.05 + (hv != null && live ? 0.006 + Math.sin(t * 6) * 0.004 : 0); }
  else if(m === 'dice'){ Z.die.forEach((d, j) => { if(d.spin > 0){ const k0 = d.spin; d.spin = Math.max(0, d.spin - dt * 3.2); if(k0 > 0.5 && d.spin <= 0.5){ d.v = d.swap; d.f.material.map = dieTex(d.v); } }
      d.h.rotation.x = d.spin * Math.PI * 2; d.h.position.z = Z.ds / 2 + 0.03 + Math.sin(d.spin * Math.PI) * 0.05 + (hv && hv.j === j ? 0.01 + Math.sin(t * 9) * 0.008 : 0); });
    const sec = ENG.thinking(P.l), key = Z.st.join() + (P.pose.zz ? '!' : '') + (sec ? '?' : ''); if(Z.sumK !== key){ Z.sumK = key; const ok = ENG.diceVal(z, Z.st) === z.want;
      zoo2Label(Z.goal, (z.op === 'sum' ? '🎲 + 🎲' + (z.n === 3 ? ' + 🎲' : '') : '🎲 × 🎲' + (z.n === 3 ? ' × 🎲' : '')) + ' = ' + (sec ? '?' : z.want), '#FFC845', '#3A2418');
      zoo2Label(Z.sum, diceSign(z, Z.st), ok ? '#9BE37A' : '#F4F1EA', '#3A2418'); } } }

/* ---------- 💡 hints · 👆 the hand · words ---------- */
function zoo2Hint(P){ const Z = P.zoo, z = P.l.zp, s = Z.st; if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3Hint(P); switch(Z.kind){
  case 'pipes': return ENG.pipesHint(z, s); case 'paint': return ENG.paintHint(z, s); case 'stars': return ENG.starsHint(z, s); case 'rhythm': return ENG.rhythmHint(z, s);
  case 'bubble': { if(s.ok) return null; const g = gravIn(P), d = ENG.bubbleNeed(z, g.x, g.y), sg = faceToCam(P) >= 0 ? 1 : -1; return {roll: -d * sg, d, hold: Math.abs(ENG.bubbleAt(z, g.x, g.y) - z.mark) < z.tol * 0.7}; }
  case 'dice': return ENG.diceHint(z, s); } return null; }
function zoo2PartFor(P, h){ const Z = P.zoo; if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3PartFor(P, h); switch(Z.kind){
  case 'pipes': return Z.tile[h.i]; case 'paint': return h.tip ? Z.bowl : Z.pot.find(q => q.k === h.k).h; case 'stars': return Z.star[h.a]; case 'rhythm': return Z.pad; case 'bubble': return Z.bub; case 'dice': return Z.die[h.j].h; } return null; }
function zoo2Tip(P, h){ const Z = P.zoo, z = P.l.zp; if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3Tip(P, h); if(!h) return null;
  if(Z.kind === 'pipes') return '🚰 Tap the wobbling pipe' + (h.n > 1 ? ' ' + h.n + ' times' : '') + ' — follow the water from the tap to the wheel';
  if(Z.kind === 'paint') return h.tip ? '🎨 Too much of one paint — tap the bowl to tip it out' : '🎨 Add a drop of ' + ENG.PAINTS[h.k].k + (z.named ? ' (to make ' + z.name + ')' : '');
  if(Z.kind === 'stars') return '⭐ Drag from the twinkling star to the next star of ' + z.name;
  if(Z.kind === 'rhythm') return h.long ? '🤜 Next: a LONG knock — press and HOLD the stump' : '🤜 Next: a SHORT knock — a quick tap';
  if(Z.kind === 'bubble') return h.hold ? '🫧 Hold still — the bubble is in the green!' : '🫧 Roll the box ' + (h.roll > 0 ? 'anticlockwise ↺' : 'clockwise ↻') + ' till the bubble sits in the green band (it floats UP)';
  if(Z.kind === 'dice') return '🎲 Tap the wobbling die' + (h.n > 1 ? ' ' + h.n + ' times' : '') + ' (' + diceSign(z, Z.st) + ', want ' + z.want + ')';
  return null; }
function starCardImg(z){ return sgTex((g, w) => { g.fillStyle = '#1B2350'; g.fillRect(0, 0, w, w); const k = w * 0.4, X = p => z.turned ? [w / 2 - p[1] * k, w / 2 - p[0] * k] : [w / 2 + p[0] * k, w / 2 - p[1] * k];
  g.strokeStyle = '#FFD23F'; g.lineWidth = 3; z.e.forEach(([a, b]) => { const p = X(z.s[a]), q = X(z.s[b]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); });
  z.s.slice(0, z.real).forEach(p => { const q = X(p); g.beginPath(); g.arc(q[0], q[1], 4.5, 0, 7); g.fillStyle = '#FFFBE0'; g.fill(); }); }, 96, 96).image.toDataURL(); }
function zoo2Card(A, Z){ const z = A.zp, s = Z.st; if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3Card(A, Z);
  if(Z.kind === 'pipes'){ const n = Z.n || 0, par = z.par; return {k: 'p' + n, h: '<div class="tk"><b>🚰 Water to the wheel<span class="par' + (n > par ? ' over' : '') + '">⭐ ' + par + ' taps</span></b><small>' + (n ? 'Taps: ' + n + (n > par ? ' — no fail, keep going!' : '') : 'Tap a pipe to turn it · think first: which pipes are wrong?') + '</small></div>'}; }
  if(Z.kind === 'paint'){ const c = ENG.rybRgb(z.want).map(v => Math.round(v * 255)).join(','); return {k: 'c' + s.join(''), h: '<div class="tk"><b>🎨 <i class="sw" style="display:inline-block;width:1.1em;height:1.1em;border-radius:50%;vertical-align:-0.2em;border:2px solid #3A2418;background:rgb(' + c + ')"></i> '
    + (z.named ? 'Make ' + z.name + ' <small style="display:inline">(' + z.th + ')</small>' : 'Make Kami\'s colour') + '</b><small>' + z.cap + ' drops · ' + (z.named ? 'which paints mix into it?' : 'no name this time — look at her and think!') + '</small></div>'}; }
  if(Z.kind === 'stars') return {k: 's' + z.k, h: '<div class="tk zk"><img class="zpic" src="' + (Z.cardImg || (Z.cardImg = starCardImg(z))) + '" alt=""><span><b>⭐ ' + z.name + '</b><small>' + z.th + ' · drag star to star' + (z.turned ? ' · the sky has TURNED ↻ — find the same shape' : '') + '</small></span></div>'};
  if(Z.kind === 'rhythm') return {k: 'r' + (z.show ? '' : 'h'), h: '<div class="tk"><b>🤜 ' + (z.show ? z.beats.map(v => v ? '▬' : '●').join(' ') : '👂 Listen…') + '</b><small>' + (z.show ? '● a quick tap · ▬ press and HOLD · ' : z.beats.length + ' knocks · ') + 'tap the 🪶 woodpecker to hear it again</small></div>'};
  if(Z.kind === 'bubble') return {k: 'b', h: '<div class="tk"><b>🫧 Bubble in the green</b><small>Roll the whole box (circle your finger) · hold it there ' + z.hold + ' s' + (z.mark ? ' · the green is NOT in the middle!' : '') + '</small></div>'};
  if(Z.kind === 'dice') return {k: 'd' + (Z.n || 0), h: '<div class="tk"><b>🎲 ' + (z.op === 'sum' ? 'Add up to ' : 'Multiply to ') + z.want + '<span class="par' + ((Z.n || 0) > z.par ? ' over' : '') + '">⭐ ' + z.par + ' taps</span></b><small>A tap rolls a die on by one' + (z.op === 'sum' ? '' : ' · × means "lots of"') + '</small></div>'};
  return null; }
function zoo2Event(P){ const Z = P.zoo, z = P.l.zp, m = Z.kind; if(window.ZOO3_HAS && ZOO3_HAS[m]) return zoo3Event(P);
  if(m === 'pipes') say('Whoosh! 🚰 The water reaches the wheel' + (Z.n <= z.par ? ' — ⭐ par ' + Z.n + ' taps!' : ''), 'small');
  else if(m === 'paint'){ say('🦎 Kami turns ' + z.name + '! (' + z.th + ')', 'small'); }
  else if(m === 'stars') say('Hoo-hoo! 🦉 You drew ' + z.name, 'small'); else if(m === 'rhythm') say('Rat-a-tat-tat! 🪶 Tap knocks back', 'small');
  else if(m === 'bubble') say('Level! 🐢 Slow and steady', 'small'); else if(m === 'dice') say('🎲 ' + diceSign(z, Z.st) + ' — jackpot!', 'small'); }
function zoo2Plan(P, h){ const Z = P.zoo, z = P.l.zp, r = P.l.r, T = K.T, sc = (o, v) => screenOf(o, v || new T.Vector3(0, 0, 0.1)); if(window.ZOO3_HAS && ZOO3_HAS[Z.kind]) return zoo3Plan(P, h);
  if(Z.kind === 'pipes'){ const c = sc(Z.tile[h.i]); return {tap: [c.x, c.y]}; }
  if(Z.kind === 'paint'){ const c = sc(h.tip ? Z.bowl : Z.pot.find(q => q.k === h.k).h); return {tap: [c.x, c.y]}; }
  if(Z.kind === 'stars'){ const a = sc(Z.star[h.a]), b = sc(Z.star[h.b]), pts = []; for(let s = 0; s <= 12; s++) pts.push([a.x + (b.x - a.x) * s / 12, a.y + (b.y - a.y) * s / 12]); return {drag: pts}; }
  if(Z.kind === 'rhythm'){ const c = sc(Z.pad, new T.Vector3(-r * 0.25, -r * 0.2, 0.08)); return h.long ? {hold: [c.x, c.y], ms: 650} : {tap: [c.x, c.y]}; }
  if(Z.kind === 'bubble'){ if(h.hold || Math.abs(h.d) < z.tol * 0.35) return {wait: 400}; const o = screenOf(P.g), e2 = screenOf(P.g, new T.Vector3(r * 0.55, 0, 0)), rad = Math.max(34, Math.hypot(e2.x - o.x, e2.y - o.y)), a0 = Math.PI / 2 + 0.25, pts = [];
    const ang = Math.sign(h.roll) * Math.min(Math.abs(h.roll), 0.5), back = -Math.sign(h.roll) * 0.3;   // a small roll: swing back first, then through (a finger must travel > 9 px before it rolls — the roll counts from where it started)
    for(let s = 0; s <= 4; s++){ const a = a0 + back * s / 4; pts.push([o.x + Math.cos(a) * rad, o.y - Math.sin(a) * rad]); } for(let s = 1; s <= 10; s++){ const a = a0 + back + (ang - back) * s / 10; pts.push([o.x + Math.cos(a) * rad, o.y - Math.sin(a) * rad]); } return {drag: pts}; }
  if(Z.kind === 'dice'){ const c = sc(Z.die[h.j].h, new T.Vector3(0, 0, Z.ds / 2 + 0.01)); return {tap: [c.x, c.y]}; }
  return null; }
