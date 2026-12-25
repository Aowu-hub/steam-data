
window.BoxVoice = (() => {
  const said = {}; let on = '', wait = 0;
  const V = () => typeof SPVoice !== 'undefined' && SPVoice.as ? SPVoice : null;
  const TOOL = {'🪝': 'lock pick', '⚙️': 'gear', '🪛': 'screwdriver', '🪞': 'mirror', '🗝️': 'key half'};
  /* what is on the screen but does not sound like a word: signs, keyboard keys, counts that change (they are only read) */
  const OUT = [[/<[^>]+>/g, ''], [/^🐭 Pip: /, ''], [/^\*yawn\* …/, ''], [/^Huh\? Oh! Click-click/, 'Oh, click-click'], [/ \(💡 again = the answer\)$/, ''], [/ \(move \d+ of \d+\)$/, ''], [/ \([^()]*💻[^()]*\)/g, ''], [/ \(the picture: [^)]*\)/, ''],
    [/That (🪝|⚙️|🪛|🪞|🗝️) does/, (m, i) => 'That ' + TOOL[i] + ' does'], [/the 🔑 on/, 'the key on'], [/^🧰 Tap [^A-Za-z]*(.+?) on Tock's rack/, (m, x) => 'Tap the ' + x.toLowerCase() + ' on Tock\'s rack'], [/each 🐒 for/, 'each monkey for'], [/\(look at the ⭐\)/, '(look at the star)'], [/to the 💎$/, 'to the crystal'], [/a cross \+ head/, 'a cross head'], [/a flat — head/, 'a flat head'], [/↻ from ▲/, 'from the top'],
    [/Lock \d+ left a brass/, 'Another lock left a brass'], [/The map was on lock \d+/, 'The map was on another lock'], [/^🔗 Lock \d+ says .* — remember/, 'Remember'], [/ \d+ locks are still open — on/, ' On'], [/ — find number \d+$/, ''], [/ (?:— )?⭐ par \d+ taps!?$/, ''],
    /* a tip = the move; what the counters show stays on the screen */
    [/ \((?:left \d|to make |\d+ taps? to go|from the handle|\d+ minutes|[^()]*, want \d|[^()]* at the top\)$|every line must)[^()]*\)?/g, ''], [/(next star) of .+$/, '$1'], [/(glowing key — the \S+ one) \([A-D]\)/, '$1'], [/(wobbling (?:pipe|cell|die)) \d+ times/, '$1'], [/ — step \d+ of Rusty's walk/, ''], [/line is not \d+\./, 'line is not right.'],
    [/ — the keyhole is seen/, '. The keyhole is seen'], [/ — tooth = what/, '. The tooth is what'],
    [/Tok, tok-toook, tok! /, ''], [/“Shh… listen/, 'Listen'], [/friends\? Maybe!/, 'friends, maybe!'], [/!” said /g, ', said '], [/^…to a/, 'To a'], [/12 \(o'clock\)/, '12 o\'clock'], [/ ↔ /g, ' and '], [/ = /g, ' is '], [/ → /g, ', '], [/ · ([a-z])/g, (m, c) => '. ' + c.toUpperCase()]];
  const QUIET = /\bPip\b|winks at you|^📜 The tag says|, then pass!$| — your lock, |jackpot!$|hears the tune again|the dial to \D/;   /* the storyteller's lines, a child's name, a sum */
  function words(t){ t = String(t || ''); OUT.forEach(r => { t = t.replace(r[0], r[1]); });
    return t.replace(/\p{Extended_Pictographic}|[\uFE0F↻↺▶◀“”]/gu, '').replace(/\b[A-Z]{2,}\b/g, w => w === 'UV' ? w : w.toLowerCase()).replace(/\s+/g, ' ').replace(/ ([.,!?])/g, '$1').trim().replace(/^([A-Z][a-z]+(?:-[a-z]+)*)! (?:(The|You|Another|Only)\b)?/, (m, a, b) => a + ', ' + (b || '').toLowerCase()); }
  const LONG = typeof BX_NOTE_LEN === 'number' ? BX_NOTE_LEN : 44, note = t => String(t || '').length > LONG;
  /* is it Pip who says this? his own "🐭 Pip: …", and the long tips that land on his note card */
  function pips(t, rank){ t = String(t || ''); return /^🐭 Pip: /.test(t) || (note(t) && rank !== 'big' && !QUIET.test(t)); }
  const busy = () => { const v = V(); return !!(on && v && v.casting && v.casting()); };
  function talk(who, t){ const v = V(), w = words(t); if(!v || !w || said[who + w]) return false; if(!v.as(who, w)) return false; said[who + w] = true; on = who; return true; }
  function hush(){ clearTimeout(wait); const v = V(); if(on && v && v.castStop) v.castStop(); on = ''; }
  return {words, pips, hush,
    heard(t, rank){ if(!pips(t, rank) || (typeof bxThaiFirst === 'function' && bxThaiFirst())) return false;
      if(busy()){ if(!note(t)) return false; hush(); }   /* a new note takes the old one's place, a small line never cuts in */
      return talk('pipMouse', t); },
    diary(card){ const p = card && card.querySelector('.bx-diary p:not(.th)'); if(!p) return; hush(); wait = setTimeout(() => { if(p.isConnected) talk('toymaker', p.textContent); }, 1800); },   /* after the win tune */
    meet(){ const v = V(); if(v && v.meet) ['pipMouse', 'toymaker'].forEach(k => v.meet(k)); }};
})();
