
/* 🛕 av-3d3a-f: the ④-only view is retired — this door opens Avateer's one 3D world on ④ (same link options: &state · &tod · &sc · &lang · &meter …) */
const CURRENT_PLAYER = SP_TV[0]; window.SP_PAGE = SP_TV[1]; const WEB_APP_URL = SP_TV[2];
(function(){ const q = new URLSearchParams(location.search); q.set('page', 'avateer'); q.set('view', '3d'); if(!q.get('isle')) q.set('isle', 'temple'); const u = (WEB_APP_URL || '') + '?' + q.toString();
  try { UI.go(u, 'avateer'); } catch(e){ location.href = u; } })();
