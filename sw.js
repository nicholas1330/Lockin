// Lock In : service worker. Marche hors ligne au gym ; va toujours chercher la dernière version quand il y a du réseau.
const V='lockin-sw-12', SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  // cache:'no-store' : contourne le cache HTTP de GitHub Pages (10 min) pour avoir la nouvelle version tout de suite
  e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(z=>z.put(r,c))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
