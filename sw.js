/* ---------- the desktop app's own copy of the game ----------
   Only launcher.html ever registers this, and only inside the Windows app (desktop/). It hands out what the launcher has fetched, and goes to the site for the rest.
   It never keeps anything itself: the launcher does that, a whole set of scripts at a time, so an old one and a new one are never mixed.
   Always from the site: the lines to other riders, version.json, files.json, the launcher, and anything asked for with no-cache. */
const KEEP='lm-game',CDN=/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),own=u.origin===location.origin,p=u.pathname;
  if(!own&&!CDN.test(r.url))return;
  if(own&&/^\/(ws|co-op|chat|hall|courier|version\.json|files\.json|sw\.js|app\/)/.test(p))return;
  if(own&&/^\/launcher/.test(p)){e.respondWith(fetch(r).catch(()=>caches.open(KEEP).then(c=>c.match('/launcher.html')).then(x=>x||Response.error())));return;}
  if(r.cache==='no-store'||r.cache==='no-cache'||r.cache==='reload')return;
  const k=own?(p==='/index.html'?'/':decodeURI(p)):r.url;
  e.respondWith(caches.open(KEEP).then(c=>c.match(k)).then(x=>x||fetch(r)));});
