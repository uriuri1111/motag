/* מותג – שירות רקע לאפליקציה: טעינה מהירה ועבודה גם בלי רשת. דף הניהול לא נשמר. */
const V='motag-26',CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('motag-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/manage-|\.bkconf|backup\//.test(u.pathname))return;                  // הניהול – תמיד מהרשת
  const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!same&&!font)return;                                                    // הזמנות, GitHub וכו' – לא נוגעים
  if(same&&(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname))){    // הדף – קודם מהרשת (כדי לקבל עדכונים)
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c));return res}).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));   // תמונות, פונטים – מהמטמון
});
