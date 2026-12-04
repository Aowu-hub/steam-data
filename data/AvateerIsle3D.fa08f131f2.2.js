
const CURRENT_PLAYER = SP_TV[0]; window.SP_PAGE = SP_TV[1]; const WEB_APP_URL = SP_TV[2];
try { UI.applyTheme(UI.cachedTheme(CURRENT_PLAYER), {kitOnly: true}); } catch(e){}
try { UI.navBar(document.getElementById('back-btn'), {}); } catch(e){}
(function navRoom(){ const n = document.getElementById('back-btn-nav'), app = document.getElementById('v3-app'); if(!n) return; const fix = getComputedStyle(n).position === 'fixed';
  document.getElementById('v3-top').style.setProperty('--nav-w', fix ? Math.ceil(n.getBoundingClientRect().right - app.getBoundingClientRect().left + 6) + 'px' : '0px'); })();
AvWorld.need(['3d.view']).then(() => Av3D.start({player: CURRENT_PLAYER, webAppUrl: WEB_APP_URL})).catch(e => { console.error('🧳 3D', e); try { UI.toast('😢 3D could not start'); } catch(x){} });
