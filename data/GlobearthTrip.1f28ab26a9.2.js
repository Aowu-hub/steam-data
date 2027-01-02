
window.GlobearthTrip = (function(){
'use strict';
const STR = {
en: {trip: 'Passport Trip', tHi: 'My friends all over the world sent me postcards. But the rain washed their names off! Will you fly with me and find them?', tGo: 'Open the first card', tWho: 'Who sent this card?', tFly: 'Fly there', tPick: 'Pick a country first',
  tNo: 'This is {n}', tNo2: 'Here we say “{h}” We did not send that card. Look at it again!', tAnimal: 'Our famous animal: {x}.', tMark: 'Come and see: {x}.', tCont: 'We live in {x}.', tFlag: '{n}! Which flag is ours?', tStamp: 'Stamped! {n} says “{h}”', tHear: 'Say hello', tNext: 'Next card', tPass: 'My passport', tEnd: 'Every friend is found!', tKm: 'We flew {km} km together.', tBook: 'To the finish', tLeft: 'Card', tOops: 'Look at the colours once more.', tVisas: 'countries', tEmpty: 'Play Passport Trip. Every friend you find puts a stamp in here!'},
th: {trip: 'ทริปพาสปอร์ต', tHi: 'เพื่อน ๆ ทั่วโลกส่งโปสการ์ดมาหาเรา แต่ฝนทำชื่อเลือนหมดเลย! บินไปตามหาเพื่อนด้วยกันไหม?', tGo: 'เปิดใบแรก', tWho: 'ใครส่งโปสการ์ดใบนี้?', tFly: 'บินไปเลย', tPick: 'เลือกประเทศก่อนนะ',
  tNo: 'ที่นี่คือ{n}', tNo2: 'ที่นี่เราทักกันว่า “{h}” เราไม่ได้ส่งใบนั้นนะ ลองดูอีกที!', tAnimal: 'สัตว์เด่นของเรา: {x}', tMark: 'แวะมาดู: {x}', tCont: 'เราอยู่ทวีป{x}', tFlag: '{n}! ธงของเราคือผืนไหน?', tStamp: 'ประทับตราแล้ว! {n}ทักว่า “{h}”', tHear: 'ฟังคำทักทาย', tNext: 'ใบต่อไป', tPass: 'พาสปอร์ตของฉัน', tEnd: 'เจอเพื่อนครบทุกคนแล้ว!', tKm: 'เราบินด้วยกันมา {km} กม.', tBook: 'ไปหน้าสรุป', tLeft: 'ใบที่', tOops: 'ลองดูสีของธงอีกทีนะ', tVisas: 'ประเทศ', tEmpty: 'เล่นทริปพาสปอร์ตสิ เจอเพื่อนหนึ่งคน ได้ตราประทับหนึ่งดวง!'}};
/* the passport: this game's own little picture (button, card, bar) */
const ICON = '<svg class="tp-ic" viewBox="0 0 40 48" aria-hidden="true"><path d="M7 3h23a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" fill="#a52a3c" stroke="#2b1a0c" stroke-width="3" stroke-linejoin="round"/><path d="M9.5 4.5v39" stroke="#6f1826" stroke-width="2.6"/><g fill="none" stroke="#ffd56b" stroke-width="2.3" stroke-linecap="round"><circle cx="22" cy="19" r="8.6"/><path d="M13.4 19h17.2M22 10.4c-5.2 5-5.2 12.2 0 17.2M22 10.4c5.2 5 5.2 12.2 0 17.2M16 35h12"/></g></svg>';
const HOME = 'TH', ASK = [4, 5, 5, 6, 6, 6], OPTS = [3, 4, 5, 5, 5, 5];
/* well-known countries first; from Hard on every country of the world may have written */
const POOL = ['JP CN IN EG KE ZA AU BR PE MX US CA GB FR IT ES GR NO IS TR ID VN MG', 'KR NP MY PH MN DE NL CH SE FI PT IE PL AR CL CO CR CU JM MA TZ ET NG GH NZ SG KH JO SA', 'LA MM BD LK PK BT KZ UZ IR AT BE CZ HU DK RO UA RU HR BO EC VE PY UY PA GT DZ TN LY SD UG RW ZM ZW NA BW SN CM CD FJ PG DO'].map(s => s.split(' '));
/* two of the cards say the country's name themselves: these words take their place */
const OWN = {CN: ['Nǐ hǎo! Here a very long stone wall climbs over the mountains.', 'หนีห่าว! ที่นี่มีกำแพงหินยาวมากทอดข้ามภูเขา'], KW: ['Marhaba! Here tall towers with blue dots look over the sea.', 'มัรฮะบา! ที่นี่หอคอยลายจุดสีฟ้ามองออกไปยังทะเล']};
/* flags that look almost the same never stand side by side */
const TWINS = ['RO TD MD AD', 'ID MC PL SG', 'IE CI IT', 'NL LU PY HR', 'SN ML GN CM', 'AU NZ FJ TV', 'VE CO EC', 'NO IS DK FO', 'SI SK RU RS', 'JO PS SD KW AE', 'EG YE IQ SY', 'IN NE', 'HN SV NI GT', 'LV AT', 'TR TN', 'BH QA', 'BE DE', 'FR NL', 'CU PR', 'JP BD PW', 'SE FI', 'HU BG IR TJ', 'AR UY', 'MX IT'].map(s => s.split(' '));
const near = (a, b) => TWINS.some(t => t.includes(a) && t.includes(b));
const says = (c, w) => w[0].toLowerCase().includes(c.en.toLowerCase().slice(0, 4)) || w[1].includes(c.th);
const post = c => OWN[c.cc] || c.learn.post;
/* the clues of a card, easiest to see last; a clue that says the country's name is left out */
function clues(c){ const o = [{k: 'post', w: post(c)}]; if(!says(c, c.learn.animal)) o.push({k: 'animal', w: c.learn.animal}); if(!says(c, c.learn.landmark)) o.push({k: 'mark', w: c.learn.landmark}); o.push({k: 'cont'}); return o; }
function pool(all, lv){ const ok = all.filter(c => c.cc !== HOME && c.learn && c.learn.post && c.lat != null); if(lv > 2) return ok; const S = new Set(POOL.slice(0, lv + 1).flat()); return ok.filter(c => S.has(c.cc)); }
const shuffle = (a, r) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* one trip: new friends first, not two stops on the same continent in a row; the other names lie far away on Basic and close by from Intermediate on */
function make(all, lv, r, have){ have = have || {}; const P = pool(all, lv), Q = shuffle(P, r).sort((a, b) => (have[a.cc] ? 1 : 0) - (have[b.cc] ? 1 : 0)), out = [], n = ASK[lv];
  while(out.length < n && Q.length){ const last = out[out.length - 1]; let i = Q.findIndex(c => !last || c.cont !== last.cont); if(i < 0) i = 0; out.push(Q.splice(i, 1)[0]); }
  return out.map(c => { const rest = shuffle(P.filter(x => x.cc !== c.cc), r), same = rest.filter(x => x.cont === c.cont), far = rest.filter(x => x.cont !== c.cont), o = [c], need = OPTS[lv];
    if(lv === 0){ for(const x of far) if(o.length < need && !o.some(y => y.cont === x.cont)) o.push(x); } else o.push(...same.slice(0, lv === 1 ? 1 : need - 1)); for(const x of far) if(o.length < need) o.push(x);
    const f = [c]; for(const x of shuffle(rest, r)) if(f.length < 3 && !f.some(y => near(x.cc, y.cc))) f.push(x);
    return {cc: c.cc, opts: shuffle(o, r).map(x => x.cc), flags: shuffle(f, r).map(x => x.cc)}; }); }
return {STR, ICON, HOME, ASK, OPTS, POOL, TWINS, near, post, clues, pool, make};
})();
