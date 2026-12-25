
/* 🗣️ so-vo1 (🐙 Sortopus chat, 2026-12-26): Sortopus, the shopkeeper, says the signs, tips and warnings; the six friends say their own words.
   Aowu: "every character has a voice of its own with its story spline who what when where why".
   The voices = SPVoice.as in UiKitPlay (🔊 Sound chat) · lines = tools/cast/lines/<key>.txt · stories = tools/cast/cast.json. Not recorded yet, or Thai = silent.
   SoVoice.talk(text, rank)   the text as it stands on the screen. "Hermy: …" is said by Hermy, everything else by Sortopus. Each line once a visit.
                              rank 0 = only when nobody speaks · 1 = may cut a rank 0 line · 2 = its turn now (the friends at the Reopening)
   SoVoice.hush()             the words left the screen (pause, leave) · .line(text) = [who, what is really said] · .meet(keys) = fetch the lists early
   New or changed words?  node tests/sortopusvoice.test.mjs --write  → then tell the 🔊 Sound chat. */
window.SoVoice = (() => {
  const KEY = {'Hermy': 'hermy', 'Granny Mali': 'grannyMali', 'Uncle Kaeng': 'kaengShop', 'Bobo': 'bobo', 'Biscuit': 'biscuit', 'Zippo': 'zippo'};   /* 🐱 `mali` is the cat of WisLearn · another Uncle Kaeng lives in Avateer */
  const FRIEND = new RegExp('^(' + Object.keys(KEY).join('|') + ')(?: says| yawns| wags| beeps)?: (.+)$');
  const QUIET = /^(Home|Yes|Tidy)!$|^Slip \d|^Left side |sorted more this time/;   /* one-word cheers · the slip count · lines with a player's name: only read */
  const V = () => typeof SPVoice !== 'undefined' && SPVoice.as ? SPVoice : null, said = new Set(); let on = false, top = 0;
  const words = t => String(t || '').replace(/[“”]/g, '').replace(/\p{Extended_Pictographic}|[\uFE0F\u200D]/gu, '').replace(/^\s*\d+ (?:matches )?in a row! /, '').replace(/( Only) \d+ moves.*$/, '').replace(/ → /g, ' to ').replace(/ · /g, ', ').replace(/ — /g, ', ')
    .replace(/\b[A-Z]{2,}\b/g, w => w.toLowerCase()).replace(/\?!/g, '?').replace(/\s+/g, ' ').replace(/ ([.,!?])/g, '$1').trim().replace(/^[a-z]/, c => c.toUpperCase());
  function line(text){ const t = words(text); if(!t || QUIET.test(t) || /[\u0E00-\u0E7F]/.test(t)) return null; const m = t.match(FRIEND); return m ? [KEY[m[1]], m[2]] : ['sortopus', t]; }
  const busy = () => { const v = V(); return !!(on && v && v.casting && v.casting()); };
  function talk(text, rank){ const v = V(), L = line(text), r = rank || 0; if(!v || !L) return false; const id = L.join('|'); if(said.has(id) || (r < 2 && busy() && r <= top)) return false;
    if(!v.as(L[0], L[1])) return false; said.add(id); on = true; top = r; return true; }
  function hush(){ if(busy()) V().castStop(); on = false; top = 0; }
  return {talk, hush, line, busy, KEY, meet(keys){ const v = V(); if(v && v.meet) keys.forEach(k => v.meet(k)); }};
})();
