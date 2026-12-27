// Réseau d'abord pour l'application, copie locale d'abord pour les sons.
const V='fr-b2-1',BASE=['./','index.html','style.css','correction.js','app.js','dictees.js','exercices.js','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fr-b2-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range'))return;
  const garde=x=>{if(x.status===200){const c=x.clone();e.waitUntil(caches.open(V).then(k=>k.put(r,c)))}return x};
  e.respondWith(r.url.endsWith('.mp3')?caches.match(r).then(x=>x||fetch(r).then(garde)):fetch(r).then(garde).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||Response.error())))});
