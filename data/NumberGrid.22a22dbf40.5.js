
/* 🏡 COTTAGE (dg-3d look test → dg-3e roll out) START — 🔢 Digitinct dressed as 🏡 Grandma's Puzzle Cottage (pitch dg-3cp, Aowu 2026-12-11 "เน" = go on all 4 ⭐; look test OK Aowu 12:06 "ok").
   dg-3e: 🎮 play (🔢 wooden tray ring + tile box bar · 🧺 hedge + cottage corner, lantern-lit at sunset) · 🖼️ 🔢 result framed on Grandma's wall. No padding on play parts: the layout measures them.
   📖 Story Spine: weekends at Grandma's cottage · 🌱 she was a tile setter + quilt maker ("one of each in every row, column and patch — nothing doubled, nobody squashed")
   · ⏳ a weekend day: ☕ morning tea → 🏮 sunset lanterns · 🛠️ the setup page = Grandma's cupboard (top shelf tile boxes, bottom shelf folded quilts) · 📅 clears go in her photo album.
   Dress only: adds classes / small elements around the real setup + result; never changes a rule, a score or a click. Grandma Dot = an AvatarKit Avatar (silver bun, glasses, cardigan).
   Off switch: ?dress=off  (look-test before/after).   */
(function(){
  if(/[?&]dress=off\b/.test(location.search)) return;
  var DOT = {skin: 1, hair: 4, hairColor: 8, outfit: 14, outfitColor: 13, oc2: 19, acc: 1};
  var TIMES = [['☕', 'Morning tea', '#CDEBFF', '#FFF2C4', 18, 62], ['🧺', 'Late morning', '#A9DBFF', '#EAF7FF', 34, 38], ['🥪', 'Lunch', '#86CBFF', '#D8F0FF', 50, 26],
               ['🍋', 'Afternoon', '#8FC2EE', '#FFE7A8', 66, 40], ['🌇', 'Golden hour', '#FFB066', '#FFE3A6', 80, 64], ['🏮', 'Sunset lanterns', '#3A2A66', '#E46A3A', 90, 92]];
  var faceCache = '';
  function dotFace(){ if(faceCache) return faceCache; try{ faceCache = window.SpotsView && SpotsView.face ? SpotsView.face(DOT, 'Grandma Dot', 112) : ''; }catch(e){ faceCache = ''; } return faceCache; }
  function who(){ var e = document.getElementById('who-name'); return e && e.textContent ? e.textContent : 'love'; }
  function svgTrays(){ return '<svg viewBox="0 0 48 44" width="46" height="42" aria-hidden="true">' +
      [[30, '#B9773F'], [20, '#C98A4E'], [10, '#DDA266']].map(function(t, i){ var y = t[0]; return '<rect x="' + (4 + i * 2) + '" y="' + y + '" width="' + (40 - i * 4) + '" height="10" rx="2.5" fill="' + t[1] + '" stroke="#6E4220" stroke-width="1.4"/>'; }).join('') +
      ['#E86A6A', '#8DBF7A', '#E8B84A', '#7FB4D9'].map(function(c, i){ return '<rect x="' + (11 + i * 7) + '" y="12" width="5.5" height="5.5" rx="1.2" fill="' + c + '" stroke="#6E4220" stroke-width=".8"/>'; }).join('') + '</svg>'; }
  function svgQuilt(){ var p = ['#E86A6A', '#8DBF7A', '#E8B84A', '#7FB4D9', '#C99AE0', '#F3A0B8'], h = '';
    [[6, 28, 0], [8, 18, 2], [10, 8, 4]].forEach(function(r){ var x = r[0], y = r[1], w = 48 - x * 2;
      h += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="10" rx="3" fill="' + p[r[2]] + '" stroke="#6E4220" stroke-width="1.4"/>' +
           '<rect x="' + (x + w / 2) + '" y="' + y + '" width="' + (w / 2) + '" height="10" rx="3" fill="' + p[r[2] + 1] + '" stroke="#6E4220" stroke-width="1.4"/>' +
           '<path d="M' + (x + 3) + ' ' + (y + 2.6) + 'H' + (x + w - 3) + '" stroke="#fff" stroke-width="1" stroke-dasharray="2 2" opacity=".85"/>'; });
    return '<svg viewBox="0 0 48 44" width="46" height="42" aria-hidden="true">' + h + '</svg>'; }
  var WOOD = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .22' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .17 0 0 0 0 .06 0 0 0 -1.3 .78'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E\")";
  var HEDGE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='46'%3E%3Cpath d='M0 46V22q10-14 22-6 8-14 22-5 10-12 24-3 12-12 26-2 12-10 26 2V46Z' fill='%235E9A3E'/%3E%3Cpath d='M0 46V30q12-10 24-3 10-10 22-2 12-9 24 0 12-9 26 1 12-8 24 2V46Z' fill='%234C8433'/%3E%3Ccircle cx='18' cy='28' r='2.4' fill='%23F3A0B8'/%3E%3Ccircle cx='64' cy='24' r='2.4' fill='%23FFF2C4'/%3E%3Ccircle cx='98' cy='30' r='2.4' fill='%23F3A0B8'/%3E%3C/svg%3E\")";
  function cottage(lit){ var w = lit ? '%23FFD36B' : '%23BFE3FF'; return "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='112' height='96' viewBox='0 0 112 96'%3E%3Crect x='14' y='40' width='84' height='54' rx='3' fill='%23FFF1D6' stroke='%236E4220' stroke-width='2.5'/%3E%3Cpath d='M6 44 56 8l50 36Z' fill='%23C0563A' stroke='%236E4220' stroke-width='2.5' stroke-linejoin='round'/%3E%3Crect x='74' y='14' width='10' height='18' fill='%23A0612B' stroke='%236E4220' stroke-width='2'/%3E%3Crect x='24' y='52' width='20' height='18' rx='2' fill='" + w + "' stroke='%236E4220' stroke-width='2'/%3E%3Cpath d='M34 52v18M24 61h20' stroke='%236E4220' stroke-width='1.6'/%3E%3Crect x='60' y='58' width='22' height='36' rx='10' fill='%238A5530' stroke='%236E4220' stroke-width='2'/%3E%3Ccircle cx='77' cy='77' r='1.8' fill='%23E8B84A'/%3E" + (lit ? "%3Ctext x='92' y='40' font-size='14'%3E%F0%9F%8F%AE%3C/text%3E" : "") + "%3C/svg%3E\")"; }
  var COT = cottage(false), COTN = cottage(true);
  function css(){ if(document.getElementById('ck-css')) return; var s = document.createElement('style'); s.id = 'ck-css'; s.textContent = [
    /* the cottage wall: cream wallpaper with little sprigs */
    'html body.ck{background:#F6EBD6 !important;background-image:radial-gradient(circle at 12px 12px,rgba(140,170,110,.28) 2.2px,transparent 2.6px),radial-gradient(circle at 36px 34px,rgba(232,120,120,.22) 2px,transparent 2.4px) !important;background-size:48px 48px !important;}',
    'body.ck #scr-menu{color:#4A3426;}',
    'body.ck #scr-menu .title h1{color:#5A3A22;} body.ck #scr-menu .title p{color:#6E5440;}',
    'body.ck #scr-menu .who{background:#FFF9EC;border:2px dashed #D9B48A;color:#4A3426;}',
    /* 💌 Grandma's welcome note */
    '.ck-note{display:flex;gap:10px;align-items:center;max-width:420px;margin:10px auto 2px;padding:10px 14px 10px 10px;background:#FFFBEF;border-radius:4px 14px 6px 12px;box-shadow:0 3px 0 rgba(90,58,34,.12),0 8px 18px rgba(90,58,34,.12);transform:rotate(-1.2deg);position:relative;text-align:left;font:700 .9rem Nunito,SPThai,sans-serif;color:#4A3426;}',
    '.ck-note::before{content:"";position:absolute;top:-7px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FF9C9C,#C83B3B);box-shadow:0 2px 2px rgba(0,0,0,.3);}',
    '.ck-note img{width:58px;height:58px;border-radius:50%;flex:0 0 58px;border:3px solid #E8B84A;background:#fff;object-fit:cover;}',
    '.ck-note b{font-family:Fredoka,SPThai,sans-serif;color:#9A4E2A;} .ck-note .sg{display:block;margin-top:2px;font-size:.78rem;color:#8A6A50;}',
    /* 🗄️ the cupboard: oak frame, crown on top, feet below */
    '.ck-cupboard{position:relative;margin:26px auto 22px;max-width:1080px;padding:14px 12px 18px;border-radius:22px 22px 10px 10px;background:' + WOOD + ',linear-gradient(180deg,#D9A065,#C68A50);box-shadow:inset 0 0 0 3px rgba(255,230,190,.35),inset 0 -6px 0 rgba(0,0,0,.12),0 10px 0 #8A5530,0 18px 26px rgba(70,40,20,.25);}',
    '.ck-cupboard::before{content:"";position:absolute;left:-10px;right:-10px;top:-14px;height:20px;border-radius:12px 12px 4px 4px;background:' + WOOD + ',linear-gradient(180deg,#E2AC72,#B97B43);box-shadow:0 3px 0 #8A5530;}',
    '.ck-cupboard::after{content:"";position:absolute;left:14px;right:14px;bottom:-22px;height:14px;background:radial-gradient(ellipse at 10% 0,#7A4A26 0 9px,transparent 10px),radial-gradient(ellipse at 90% 0,#7A4A26 0 9px,transparent 10px);}',
    /* 🏷️ section heads = little paper labels tacked on the shelf */
    'body.ck .ck-cupboard .section-head{display:table;margin:14px auto 8px;padding:5px 14px 6px;background:#FFF8E6;color:#5A3A22;border-radius:5px;box-shadow:0 2px 0 rgba(80,45,20,.25);position:relative;font-size:1rem;transform:rotate(-.8deg);}',
    'body.ck .ck-cupboard .section-head:nth-of-type(2n){transform:rotate(.9deg);}',
    'body.ck .ck-cupboard .section-head::before{content:"";position:absolute;top:-5px;left:50%;margin-left:-4px;width:8px;height:8px;border-radius:50%;background:#B08A5A;box-shadow:inset -1px -1px 0 rgba(0,0,0,.3);}',
    'body.ck .ck-cupboard .section-head .mapnote{color:#8A6A50;}',
    'body.ck .ck-cupboard > .section-head:first-child{margin-top:4px;}',
    /* 📦 every compartment: dark wood back + a shelf board in front */
    'body.ck .ck-shelf{background:' + WOOD + ',linear-gradient(180deg,#7A4A28,#8E5A32) !important;border-radius:10px 10px 3px 3px;padding:10px 8px 12px !important;box-shadow:inset 0 6px 10px rgba(0,0,0,.35),0 10px 0 #C98F55,0 12px 0 #8A5530 !important;margin-bottom:18px !important;}',
    /* 🚪 mode row = two cupboard doors */
    'body.ck #mode-box .ui-mgroup{background:transparent !important;border:0 !important;box-shadow:none !important;padding:0 !important;}',
    'body.ck #mode-box .ui-mg-h{display:none;}',
    'body.ck #mode-box .ui-mbtn{padding-right:24px !important;background:linear-gradient(180deg,#E8B87E,#D49A5E) !important;border:3px solid #8A5530 !important;border-radius:10px !important;color:#4A3426 !important;box-shadow:inset 0 0 0 5px rgba(255,236,200,.35),0 4px 0 #6E4220 !important;position:relative;}',
    'body.ck #mode-box .ui-mbtn::before{content:"";position:absolute;right:8px;top:50%;width:9px;height:9px;margin-top:-4px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FFE9A6,#B8862A);box-shadow:0 1px 0 rgba(0,0,0,.35);}',
    'body.ck #mode-box .ui-mbtn.on{background:linear-gradient(180deg,#FFF6E2,#FBE6BF) !important;border-color:#E8B84A !important;box-shadow:inset 0 0 0 5px rgba(232,184,74,.35),0 0 0 3px #E8B84A,0 4px 0 #6E4220 !important;}',
    'body.ck #mode-box .ui-mbtn .my{color:#9A4E2A !important;} body.ck #mode-box .ui-mbtn .ms{color:#6E5440 !important;}',
    'body.ck #mode-box .ui-mbtn .mi svg{display:block;margin:auto;} body.ck #mode-box .ui-mbtn .mi{width:3rem !important;}',
    /* 🧰 picture sets = Grandma's tile boxes */
    'html body.ck section.screen .chip.chip, html body.ck section.screen .chip.chip.t-card{background:linear-gradient(180deg,#E7B57A 0 46%,#FFF6E2 46%) !important;color:#4A3426 !important;border:3px solid #8A5530 !important;border-radius:8px 8px 6px 6px !important;box-shadow:0 4px 0 #6E4220 !important;padding:6px 10px 6px !important;font-family:Fredoka,SPThai,sans-serif;}',
    'html body.ck section.screen .chip.chip .ic{display:block;margin:-2px auto 6px;padding:3px 4px 2px;background:#5E3A1E;border-radius:4px;box-shadow:inset 0 2px 3px rgba(0,0,0,.45);}',
    'html body.ck section.screen .chip.chip.on, html body.ck section.screen .chip.chip.on.t-card{background:linear-gradient(180deg,#F2C784 0 46%,#FFFBEF 46%) !important;border-color:#E8B84A !important;box-shadow:0 0 0 3px #E8B84A,0 4px 0 #6E4220 !important;color:#4A3426 !important;}',
    'html body.ck section.screen .chip.chip.on *{color:#4A3426 !important;} html body.ck section.screen .chip.chip .ic, html body.ck section.screen .chip.chip.on .ic{color:#FFE9B8 !important;}',
    'html body.ck section.screen .chip.chip.on::after{background:#8DBF7A;}',
    /* 🗺️ maps: 🔢 wooden trays · 🧺 lawn patches */
    'html body.ck .mapc{background:linear-gradient(180deg,#E9BC84,#D49C60) !important;border:3px solid #8A5530 !important;color:#4A3426 !important;border-radius:10px !important;box-shadow:inset 0 0 0 4px rgba(255,236,200,.3),0 4px 0 #6E4220 !important;}',
    'html body.ck .mapc .mini{padding:3px;background:#6E4220;border-radius:4px;box-shadow:inset 0 2px 3px rgba(0,0,0,.4);}',
    'html body.ck section.screen .mini i{background:#FFF6E2;} html body.ck section.screen .mini i.f{background:#E8A55A;} html body.ck section.screen .lvl .mini, html body.ck section.screen .mapc .mini{background:#8A5530;border-color:#8A5530;}',
    'html body.ck .mapc .x{background:#FFF6E2;color:#6E4220;}',
    'html body.ck .mapc.on{border-color:#E8B84A !important;box-shadow:0 0 0 3px #E8B84A,0 4px 0 #6E4220 !important;} html body.ck .mapc.on::after{background:#8DBF7A;color:#fff;}',
    'html body.ck.ck-spots .mapc{background:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.25),transparent 60%),linear-gradient(180deg,#9BD06E,#6FAE4B) !important;border-color:#4E7F34 !important;border-radius:22px 16px 20px 14px !important;box-shadow:0 4px 0 #3E6A28 !important;color:#24401A !important;}',
    'html body.ck.ck-spots .mapc .mini, html body.ck.ck-spots .mapc .sp-mini{background:transparent;box-shadow:none;}',
    'html body.ck.ck-spots .mapc.on{border-color:#E8B84A !important;box-shadow:0 0 0 3px #E8B84A,0 4px 0 #3E6A28 !important;}',
    /* 🕰️ levels = a time of day: sky on top, tag with the hour */
    'html body.ck .levels .lvl{background:#FFFBEF !important;border-color:#D9B48A !important;color:#4A3426;overflow:hidden;isolation:isolate;padding-top:62px !important;}',
    'html body.ck .levels .lvl > .ck-sky{position:absolute !important;z-index:-1;left:0;right:0;top:0;height:78px;background:linear-gradient(180deg,var(--s1),var(--s2));}',
    '.ck-sky::before{content:"";position:absolute;left:var(--sx);top:var(--sy);width:22px;height:22px;margin:-11px;border-radius:50%;background:var(--sun,#FFD54A);box-shadow:0 0 14px var(--sun,#FFD54A);}',
    '.ck-sky::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:14px;background:radial-gradient(ellipse at 20% 100%,#7FB55A 0 40%,transparent 41%),radial-gradient(ellipse at 70% 100%,#6FA74C 0 45%,transparent 46%),linear-gradient(180deg,transparent 60%,#7FB55A 60%);}',
    'html body.ck .levels .lvl .big{margin-top:-46px;filter:drop-shadow(0 2px 0 rgba(255,255,255,.7));}',
    '.ck-tag{display:inline-block;width:auto !important;margin:2px auto 0;padding:2px 9px;border-radius:999px;background:#FFF0CF;color:#7A4A26;font-weight:900;font-size:.72rem;border:1.5px solid #E2C08F;}',
    'html body.ck .levels .lvl .ck-hide{display:none !important;}',
    'html body.ck .levels .lvl.hardcore{background:linear-gradient(180deg,#3A2A66 0,#5E2E4E 30%,#2A1420 100%) !important;color:#FFECD9 !important;border-color:#FF7A4A !important;}',
    'html body.ck .levels .lvl.hardcore .ck-sky{opacity:.95;} html body.ck .levels .lvl.hardcore .ck-tag{background:#5A2A20;color:#FFD9A6;border-color:#FF9A5A;}',
    '.ck-lan{position:absolute;top:30px;font-size:16px;filter:drop-shadow(0 0 6px #FFB04A);} .ck-lan.l{left:10px;} .ck-lan.r{right:10px;top:40px;}',
    'html body.ck .levels .lvl.recommended::after{background:#8DBF7A;}',
    /* 📒 options = a page of Grandma's notebook */
    'body.ck .ck-cupboard .cs-chiprow.ck-book{background:repeating-linear-gradient(180deg,#FFFBEF 0 23px,#BFD9EE 23px 24px) !important;border-radius:4px 10px 10px 4px;box-shadow:inset 26px 0 0 #FFFBEF,inset 27px 0 0 #F2A0A0,0 3px 0 rgba(80,45,20,.25) !important;padding:12px 10px 12px 34px !important;}',
    /* 📌 today's picnic = Grandma's note pinned on the door */
    'html body.ck #sp-daily{background:#FFFBEF !important;border:0 !important;border-radius:4px 14px 6px 12px !important;box-shadow:0 3px 0 rgba(90,58,34,.15),0 8px 16px rgba(90,58,34,.15) !important;transform:rotate(.8deg);position:relative;color:#4A3426 !important;margin:16px 6px 18px !important;}',
    'html body.ck #sp-daily::before{content:"";position:absolute;top:-7px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#9CC8FF,#3B6FC8);box-shadow:0 2px 2px rgba(0,0,0,.3);}',
    'html body.ck #sp-daily .dh{color:#9A4E2A !important;font-family:Fredoka,SPThai,sans-serif;} html body.ck #sp-daily .df{color:#6E5440 !important;}',
    '.ck-dface{width:52px;height:52px;border-radius:50%;border:3px solid #E8B84A;background:#fff;display:block;}',
    /* 🎮 play: 🔢 the grid sits in Grandma's wooden tray, the picture bar = the tile box compartments · 🧺 the lawn gets the hedge + the cottage corner */
    'html body.ck.ck-play{background-color:#F6EBD6 !important;}',
    'body.ck.ck-pf #board{box-shadow:0 0 0 6px #C98F55,0 0 0 8px #6E4220,0 10px 0 2px #6E4220,0 14px 18px rgba(70,40,20,.3) !important;}',
    'body.ck.ck-pf #side-col{background:' + WOOD + ',linear-gradient(180deg,#E2AC72,#C98F55) !important;border-radius:16px;box-shadow:0 0 0 6px #D49A5E,0 5px 0 6px #8A5530;color:#4A3426;}',
    'body.ck.ck-pf #palette{background:' + WOOD + ',linear-gradient(180deg,#6E4220,#83512C);border-radius:10px;box-shadow:inset 0 4px 8px rgba(0,0,0,.4),0 0 0 4px #6E4220;}',
    'body.ck.ck-pf #palette .sym{background:#FFF8E8 !important;box-shadow:0 3px 0 #B97B43 !important;}',
    'body.ck.ck-pf #tip-line{color:#4A3426 !important;}',
    'body.ck.ck-ps #side-col{background:linear-gradient(180deg,rgba(255,251,239,.0),rgba(255,251,239,.85) 30%) !important;}',
    'body.ck.ck-ps .arena{background:' + HEDGE + ' left bottom/120px 46px repeat-x,' + COT + ' right 8px bottom 30px/112px 96px no-repeat;}',
    'body.ck.ck-ps.ck-sunset .arena{background:' + HEDGE + ' left bottom/120px 46px repeat-x,' + COTN + ' right 8px bottom 30px/112px 96px no-repeat,linear-gradient(180deg,#FFD7B0,#F7B4C0 60%,#E8A0B8);}',
    /* 🖼️ 🔢 result: the finished tray framed on Grandma's wall */
    '.ck-wall{width:100%;box-sizing:border-box;margin:2px 0 0;padding:20px 10px 12px;border-radius:8px;background:#F6EBD6;background-image:radial-gradient(circle at 10px 10px,rgba(140,170,110,.3) 2px,transparent 2.4px),radial-gradient(circle at 30px 28px,rgba(232,120,120,.25) 1.8px,transparent 2.2px);background-size:40px 40px;box-shadow:inset 0 0 0 1px rgba(90,58,34,.12);position:relative;}',
    '.ck-wall::before{content:"";position:absolute;top:6px;left:50%;width:9px;height:9px;margin-left:-4px;border-radius:50%;background:#8A6A50;}',
    '.ck-frame{display:inline-block;padding:9px;background:' + WOOD + ',linear-gradient(135deg,#E2AC72,#B97B43);border-radius:4px;box-shadow:inset 0 0 0 2px rgba(255,236,200,.35),0 6px 10px rgba(70,40,20,.3);transform:rotate(-1deg);position:relative;}',
    '.ck-frame::before{content:"";position:absolute;left:50%;top:-14px;width:46%;height:16px;margin-left:-23%;border:2px solid #8A6A50;border-bottom:0;border-radius:50% 50% 0 0/100% 100% 0 0;clip-path:polygon(0 0,100% 0,100% 100%,0 100%);}',
    '.ck-tray{display:grid;gap:0;background:#6E4220;border:2px solid #6E4220;}',
    '.ck-tray span{display:flex;align-items:center;justify-content:center;background:#FFF8E8;line-height:1;font-family:Fredoka,SPThai,sans-serif;font-weight:700;color:#4A3426;box-sizing:border-box;border:.5px solid #D9B48A;}',
    '.ck-tray span.g{background:#F3DEB8;}',
    '.ck-wcap{margin-top:8px;font:800 .8rem Fredoka,SPThai,sans-serif;color:#6E5440;}',
    /* 📸 result = Grandma's photo album page */
    'body.ck #result{background:rgba(70,40,20,.62) !important;}',
    'body.ck #result-card{background:#FFF8E8 !important;color:#4A3426 !important;background-image:repeating-linear-gradient(0deg,rgba(160,120,80,.05) 0 2px,transparent 2px 5px),repeating-linear-gradient(90deg,rgba(160,120,80,.04) 0 2px,transparent 2px 6px) !important;box-shadow:inset 22px 0 0 #8A5530,inset 25px 0 0 #E8B84A,0 18px 50px rgba(0,0,0,.35) !important;padding-left:40px !important;}',
    'body.ck #result-card h2.cheer{background:none !important;color:#9A4E2A !important;-webkit-text-fill-color:#9A4E2A;}',
    'body.ck #result-card .gf-r-stats span{background:#F3E2C4 !important;color:#4A3426 !important;}',
    'body.ck #result-card .gf-r-step{border-color:#C99A6A !important;background:#FFF2DA !important;color:#5A3A22 !important;}',
    'body.ck #result-card .gf-r-btns{background:linear-gradient(180deg,rgba(255,248,232,0),#FFF8E8 30%) !important;box-shadow:none !important;}',
    '.ck-page{position:relative;margin:4px auto 2px;padding:14px 14px 10px;background:#4E6B4A;border-radius:6px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.08),0 3px 0 rgba(0,0,0,.18);width:100%;box-sizing:border-box;}',
    '.ck-page .ck-ph{position:relative;display:inline-block;transform:rotate(-1.6deg);}',
    '.ck-page .dg-photo{margin:0 auto !important;border-radius:2px !important;padding:6px 6px 6px !important;box-shadow:0 4px 8px rgba(0,0,0,.3) !important;}',
    '.ck-page .ck-ph i{position:absolute;width:18px;height:18px;background:#2B1B12;} .ck-page .ck-ph i.a{left:-4px;top:-4px;clip-path:polygon(0 0,100% 0,0 100%);} .ck-page .ck-ph i.b{right:-4px;top:-4px;clip-path:polygon(0 0,100% 0,100% 100%);} .ck-page .ck-ph i.c{left:-4px;bottom:-4px;clip-path:polygon(0 0,0 100%,100% 100%);} .ck-page .ck-ph i.d{right:-4px;bottom:-4px;clip-path:polygon(100% 0,0 100%,100% 100%);}',
    '.ck-page .dg-photo-cap{color:#FFF6E2 !important;opacity:.95 !important;margin:8px 0 0 !important;font-family:Fredoka,SPThai,sans-serif !important;}',
    '.ck-album{font:700 .78rem Fredoka,SPThai,sans-serif;letter-spacing:.04em;color:#8A6A50;text-transform:uppercase;margin-bottom:-4px;}',
    '.ck-gnote{display:flex;gap:8px;align-items:center;text-align:left;background:#FFF0C2;border-radius:3px 10px 4px 10px;padding:7px 10px 7px 7px;transform:rotate(1.2deg);box-shadow:0 2px 0 rgba(90,58,34,.18);font:700 .85rem Nunito,SPThai,sans-serif;color:#4A3426;max-width:300px;margin:4px auto 0;}',
    '.ck-gnote img{width:42px;height:42px;border-radius:50%;border:2px solid #E8B84A;background:#fff;flex:0 0 42px;}',
    '@media (max-width:640px){ .ck-cupboard{padding:12px 7px 16px;margin:24px 2px 22px;} body.ck .ck-shelf{padding:8px 5px 10px !important;} html body.ck .levels .lvl{padding-top:58px !important;} body.ck #result-card{padding-left:24px !important;box-shadow:inset 12px 0 0 #8A5530,inset 15px 0 0 #E8B84A,0 18px 50px rgba(0,0,0,.35) !important;} }'
  ].join('\n'); document.head.appendChild(s); }

  function mode(){ var b = document.querySelector('#mode-box .ui-mbtn.on'); return b ? b.dataset.k : 'fill'; }
  function dressMenu(){
    var menu = document.getElementById('scr-menu'); if(!menu) return; css(); document.body.classList.add('ck');
    document.body.classList.toggle('ck-spots', mode() === 'spots');
    // 🗄️ wrap the setup (mode → start) in the cupboard once — the same nodes move, ids and clicks stay
    if(!menu.querySelector('.ck-cupboard')){ var first = document.getElementById('mode-head'), cb = document.createElement('div'); cb.className = 'ck-cupboard';
      menu.insertBefore(cb, first); var n = cb.nextSibling; while(n && !(n.tagName === 'TEMPLATE')){ var nx = n.nextSibling; cb.appendChild(n); n = nx; } }
    // 💌 welcome note (first visit + every visit in the look test)
    var t = menu.querySelector('.title'); if(t && !t.querySelector('.ck-note') && dotFace()){ var nt = document.createElement('div'); nt.className = 'ck-note';
      nt.innerHTML = '<img alt="" src="' + dotFace() + '"><div><b>Welcome, ' + UI.esc(who()) + '!</b> Tile trays on the top shelf, picnic quilts below. One of each in every row — nobody squashed! <span class="sg">♥ Grandma Dot</span></div>'; t.appendChild(nt); }
    else if(t){ var nb = t.querySelector('.ck-note b'); if(nb) nb.textContent = 'Welcome, ' + who() + '!'; }
    ['mode-box', 'theme-list', 'map-list', 'level-list'].forEach(function(id){ var e = document.getElementById(id); if(e) e.classList.add('ck-shelf'); });
    var cr = menu.querySelector('.cs-chiprow'); if(cr) cr.classList.add('ck-book');
    // 🚪 doors: 🔢 a stack of tile trays · 🧺 a folded quilt
    [['fill', svgTrays], ['spots', svgQuilt]].forEach(function(d){ var mi = document.querySelector('#mode-box .ui-mbtn[data-k="' + d[0] + '"] .mi'); if(mi && !mi.querySelector('svg')) mi.innerHTML = d[1](); });
    // 🕰️ a time of day on every level card
    document.querySelectorAll('#level-list .lvl').forEach(function(b){ if(b.querySelector('.ck-sky')) return; var i = +b.dataset.i || 0, T = TIMES[i] || TIMES[0];
      var sky = document.createElement('div'); sky.className = 'ck-sky'; sky.style.cssText = '--s1:' + T[2] + ';--s2:' + T[3] + ';--sx:' + T[4] + '%;--sy:' + T[5] + '%;' + (i === 5 ? '--sun:#FF8A4A;' : i === 4 ? '--sun:#FFB24A;' : '');
      b.insertBefore(sky, b.firstChild);
      if(i === 5){ ['l', 'r'].forEach(function(s){ var l = document.createElement('span'); l.className = 'ck-lan ' + s; l.textContent = '🏮'; b.appendChild(l); }); }
      b.querySelectorAll('.sub').forEach(function(s){ if(/Morning|Afternoon|Sunset picnic/.test(s.textContent) && !/🔒/.test(s.textContent)) s.classList.add('ck-hide'); });
      var tag = document.createElement('div'); tag.className = 'ck-tag'; tag.textContent = T[0] + ' ' + T[1]; var nm = b.querySelector('.nm'); if(nm) nm.parentNode.insertBefore(tag, nm.nextSibling); });
    // 📌 today's picnic = Grandma's note on the door
    var d = document.getElementById('sp-daily'); if(d && !d.querySelector('.ck-dface') && dotFace()){ var ic = d.firstElementChild; if(ic) ic.innerHTML = '<img class="ck-dface" alt="" src="' + dotFace() + '">';
      var dh = d.querySelector('.dh'); if(dh && !/Grandma/.test(dh.textContent)) dh.textContent = '📌 Grandma’s note · ' + dh.textContent; }
  }
  function dressPlay(){
    var sp = document.getElementById('scr-play'); if(!sp) return; css(); document.body.classList.add('ck');
    var on = !sp.classList.contains('hidden'), g = (typeof G !== 'undefined') ? G : null;
    document.body.classList.toggle('ck-play', on); document.body.classList.toggle('ck-pf', on && !!g && !g.spots); document.body.classList.toggle('ck-ps', on && !!g && !!g.spots);
    document.body.classList.toggle('ck-sunset', on && !!g && !!g.spots && g.L && g.L.time === 'sunset');
  }
  function dressFillResult(card, g){
    if(!card || card.querySelector('.ck-wall') || !g || g.spots || !g.sol || !card.querySelector('.gf-r-stars')) return;
    var T = (typeof THEMES !== 'undefined' && THEMES[g.theme]) || null; if(!T) return;
    var n = g.n, px = Math.max(16, Math.min(34, Math.floor(196 / n))), h = '';
    for(var i = 0; i < n * n; i++){ var v = g.v[i] || g.sol[i], r = (i / n) | 0, c = i % n, R = g.reg || [], b = [];
      if(r && R[i] !== R[i - n]) b.push('border-top:2px solid #6E4220'); if(c && R[i] !== R[i - 1]) b.push('border-left:2px solid #6E4220');
      h += '<span class="' + (g.given && g.given[i] ? 'g' : '') + '" style="width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px * .62) + 'px;' + b.join(';') + '">' + (T.syms[v - 1] || '') + '</span>'; }
    var w = document.createElement('div'); w.className = 'ck-wall';
    w.innerHTML = '<div class="ck-frame"><div class="ck-tray" style="grid-template-columns:repeat(' + n + ',' + px + 'px)">' + h + '</div></div><div class="ck-wcap">🖼️ On Grandma’s wall · ' + UI.esc((g.L && g.L.mapName) || (n + ' × ' + n)) + ' · ' + new Date().toLocaleDateString() + '</div>';
    var at = card.querySelector('.gf-r-btns'), cs = card.querySelector('.cs-faces'); card.insertBefore(w, cs || at);
    if(dotFace() && !card.querySelector('.ck-gnote')){ var gn = document.createElement('div'); gn.className = 'ck-gnote'; gn.innerHTML = '<img alt="" src="' + dotFace() + '"><div>Every tile in its own place. That one goes up on my wall, ' + UI.esc(who()) + '! <b>♥ Grandma</b></div>'; card.insertBefore(gn, w.nextSibling); }
  }
  function dressResult(){
    var card = document.getElementById('result-card'); if(!card || typeof G === 'undefined' || !G) return; if(!G.spots){ dressFillResult(card, G); return; } var ph = card.querySelector('.dg-photo'); if(!ph || card.querySelector('.ck-page')) return;
    var cap = card.querySelector('.dg-photo-cap'), pg = document.createElement('div'); pg.className = 'ck-page';
    var al = document.createElement('div'); al.className = 'ck-album'; al.textContent = '📖 Grandma’s photo album';
    card.insertBefore(al, ph); card.insertBefore(pg, ph); var w = document.createElement('div'); w.className = 'ck-ph'; w.innerHTML = '<i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i>'; w.insertBefore(ph, w.firstChild); pg.appendChild(w);
    if(cap){ cap.textContent = cap.textContent.replace('📸 Our picnic', '🧺 The family picnic').replace('📸 Today’s picnic', '🌟 Today’s picnic'); pg.appendChild(cap); }
    if(dotFace()){ var gn = document.createElement('div'); gn.className = 'ck-gnote'; gn.innerHTML = '<img alt="" src="' + dotFace() + '"><div>Everyone has their own spot and nobody is squashed. So proud of you, ' + UI.esc(who()) + '! <b>♥ Grandma</b></div>'; pg.parentNode.insertBefore(gn, pg.nextSibling); }
  }
  function go(){ css(); dressMenu();
    var mo = new MutationObserver(function(){ mo.disconnect(); try{ dressMenu(); dressPlay(); dressResult(); }catch(e){} watch(); });
    function watch(){ ['scr-menu', 'result-card'].forEach(function(id){ var e = document.getElementById(id); if(e) mo.observe(e, {childList: true, subtree: true}); });
      var sp = document.getElementById('scr-play'); if(sp) mo.observe(sp, {attributes: true, attributeFilter: ['class']}); }
    watch(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
/* 🏡 COTTAGE END */
