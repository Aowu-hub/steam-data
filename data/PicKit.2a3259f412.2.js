
const CURRENT_PLAYER = SP_TV[0]; window.SP_PAGE = SP_TV[1];
try { UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true}); } catch(e){}
const $ = id => document.getElementById(id), P = window.PicPool;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const FROM = {device: '💾 device', site: '🌐 site', jsdelivr: '🪞 backup', server: '📄 server', page: '🧩 page', none: '—'};
const SRC_NAME = {iw: '🖼️ ImaWord', iwc: '🖼️ ImaWord clue', gd: '🛸 Gridrone', gs: '🛸 stamps', av: '🧳 Avateer'};
const FILES = P.files(), RES = {};
let SRC = 'all', RUNNING = false, T0 = 0, T1 = 0;
$('back').textContent = UI.backLabel ? UI.backLabel() : '◀ Back';
$('back').onclick = () => { UI.back ? UI.back() : history.back(); };
function device(){ const ua = navigator.userAgent, b = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /iPad/.test(ua) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : 'Other';
  return innerWidth + '×' + innerHeight + ' · ' + os + ' · ' + b + (window.OfflineApp ? ' · 📲 offline app' : ''); }
function head(){
  $('dev').innerHTML = '📱 ' + esc(device()) + '<br>🖼️ ' + P.size() + ' pictures in ' + FILES.length + ' files · kit ' + esc(P.VERSION) + ' · 💾 device copy: <b>' + (P.cache.on() ? 'on' : 'off') + '</b>';
  $('a-cache').textContent = P.cache.on() ? '💾 Device copy: on — turn off' : '💾 Device copy: off — turn on';
}
function srcOf(f){ return f.srcs[0]; }
function chips(){
  const S = {}; FILES.forEach(f => f.srcs.forEach(s => { S[s] = (S[s] || 0) + f.codes.filter(c => c.indexOf(s + ':') === 0).length; }));
  $('chips').innerHTML = ['all'].concat(Object.keys(S)).map(s => '<button class="chip' + (s === SRC ? ' on' : '') + '" data-s="' + s + '" data-sound="tap">' + (s === 'all' ? '🗂️ All ' + P.size() : esc(SRC_NAME[s] || ('🃏 ' + s)) + ' ' + S[s]) + '</button>').join('');
  $('chips').querySelectorAll('.chip').forEach(b => b.onclick = () => { SRC = b.dataset.s; chips(); rows(); });
}
function shown(){ return FILES.filter(f => SRC === 'all' || f.srcs.indexOf(SRC) >= 0); }
function rowHtml(f){ const r = RES[f.file];
  const st = !r ? '⏳' : r.state === 'failed' ? '❌' : r.missing.length ? '⚠️' : '✅', cls = !r ? '' : r.state === 'failed' ? ' bad' : r.missing.length ? ' part' : '';
  return '<div class="row' + cls + '" id="r-' + esc(f.file) + '"><button type="button" data-f="' + esc(f.file) + '" data-sound="tap"><span class="st">' + st + '</span>'
    + '<span class="nm">' + esc(f.file) + '<small>' + f.srcs.map(s => esc(SRC_NAME[s] || s)).join(' · ') + (r && r.err ? ' · ' + esc(r.err) : '') + '</small></span>'
    + '<span class="ct">' + (r ? r.ok + ' / ' + r.n : f.codes.length) + '</span><span class="fr">' + (r ? esc(FROM[r.from] || r.from) + ' · ' + (r.ms / 1000).toFixed(1) + ' s' : '') + '</span></button><div class="pics"></div></div>'; }
function rows(){ $('rows').innerHTML = shown().map(rowHtml).join(''); $('rows').querySelectorAll('.row > button').forEach(b => b.onclick = () => openRow(b.dataset.f)); }
function paintRow(file){ const el = $('r-' + file); if(!el) return; const open = el.classList.contains('open'); el.outerHTML = rowHtml(FILES.find(f => f.file === file));
  const nb = $('r-' + file); nb.querySelector('button').onclick = () => openRow(file); if(open) openRow(file, true); }
function openRow(file, keep){ const el = $('r-' + file); if(!el) return; if(!keep && el.classList.contains('open')){ el.classList.remove('open'); return; }
  el.classList.add('open'); const f = FILES.find(x => x.file === file), box = el.querySelector('.pics');
  box.innerHTML = f.codes.map(c => '<div class="pic" data-c="' + esc(c) + '"><span class="no">⏳</span>' + esc(c.split(':')[1]) + '</div>').join('');
  f.codes.forEach(c => P.url(c).then(u => { const d = box.querySelector('[data-c="' + CSS.escape(c) + '"]'); if(!d) return;
    d.firstChild.outerHTML = u ? '<img src="' + u + '" alt="" loading="lazy">' : '<span class="no">❌</span>'; })); }
function summary(){
  const done = Object.values(RES), n = done.reduce((t, r) => t + r.n, 0), okN = done.reduce((t, r) => t + r.ok, 0), bad = done.filter(r => r.state === 'failed').length;
  const from = {}; done.forEach(r => { from[r.from] = (from[r.from] || 0) + 1; });
  $('bar').style.width = Math.round(100 * done.length / FILES.length) + '%';
  $('sum').innerHTML = '<span class="big">' + (okN === n && done.length === FILES.length ? '✅' : RUNNING ? '🩺' : '⚠️') + '</span>'
    + '<span>' + okN + ' / ' + n + ' pictures</span><span>📁 ' + done.length + ' / ' + FILES.length + ' files</span>'
    + (bad ? '<span style="color:var(--bad)">❌ ' + bad + ' files failed</span>' : '')
    + '<span style="font-size:.85rem;color:var(--soft)">' + Object.keys(from).map(k => (FROM[k] || k) + ' ' + from[k]).join(' · ') + (T1 ? ' · ⏱️ ' + ((T1 - T0) / 1000).toFixed(1) + ' s' : '') + '</span>';
  const miss = done.flatMap(r => r.missing);
  $('miss').textContent = miss.length ? '❌ Missing on this device (' + miss.length + '): ' + miss.slice(0, 200).join(' ') + (miss.length > 200 ? ' …' : '') : '';
}
async function runAll(fresh){
  if(RUNNING) return; RUNNING = true; T0 = Date.now(); T1 = 0; Object.keys(RES).forEach(k => delete RES[k]);
  ['a-run', 'a-fresh', 'a-send'].forEach(id => $(id).disabled = true); rows(); summary();
  const list = FILES.slice(); let i = 0;
  const lane = async () => { while(i < list.length){ const f = list[i++]; RES[f.file] = await P.check(f.file, {fresh: !!fresh}); paintRow(f.file); summary(); } };
  await Promise.all([lane(), lane(), lane(), lane()]);
  RUNNING = false; T1 = Date.now(); summary(); ['a-run', 'a-fresh', 'a-send'].forEach(id => $(id).disabled = false);
  window.UISound && UISound.play && UISound.play(Object.values(RES).every(r => !r.missing.length) ? 'success' : 'error');
}
function report(){
  const done = Object.values(RES), n = done.reduce((t, r) => t + r.n, 0), okN = done.reduce((t, r) => t + r.ok, 0);
  const from = {}; done.forEach(r => { from[r.from] = (from[r.from] || 0) + 1; });
  const badF = done.filter(r => r.state === 'failed' || r.missing.length).map(r => r.file + ' ' + r.ok + '/' + r.n + (r.err ? ' (' + r.err + ')' : ''));
  return ('🩺 Picture check (pk-0) · ' + okN + '/' + n + ' pictures · ' + done.length + '/' + FILES.length + ' files · ' + ((T1 - T0) / 1000).toFixed(1) + ' s · ' + Object.keys(from).map(k => k + ' ' + from[k]).join(' ') + ' · device copy ' + (P.cache.on() ? 'on' : 'off')
    + (badF.length ? '\n❌ ' + badF.join('\n❌ ') : '\n✅ every picture arrived')
    + (done.some(r => r.missing.length) ? '\nMissing: ' + done.flatMap(r => r.missing).slice(0, 60).join(' ') : '')).slice(0, 1000);
}
$('a-run').onclick = () => runAll(false);
$('a-fresh').onclick = () => runAll(true);
$('a-cache').onclick = () => { P.cache.off(P.cache.on()); head(); UI.toast(P.cache.on() ? '💾 Device copy on' : '💾 Device copy off (every check downloads)', 'ok'); };
$('a-clear').onclick = () => P.cache.clear().then(() => UI.toast('🧹 Device copy cleared — the next check downloads every file', 'ok'));
$('a-send').onclick = e => {
  const cid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  UI.call('sendFeedback', [{player: CURRENT_PLAYER && CURRENT_PLAYER.indexOf('<?') < 0 ? CURRENT_PLAYER : '', kind: 'bug', mood: -1, text: report(), page: 'PicKit', game: 'pickit', level: 'pk-0', device: device(), cid}],
    {btn: e.currentTarget, kind: 'feedback', stuck: '📨 It\'s probably sent'}).then(() => UI.toast('📤 Sent to Aowu — thank you!', 'ok')).catch(() => {});
};
head(); chips(); rows();
if(/[?&]run=1/.test(location.search)) runAll(false);   // ?page=pickit&run=1 starts at once (tests / a quick check)
