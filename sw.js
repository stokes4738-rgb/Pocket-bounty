/* Pocket Bounty PWA - service worker */
const VERSION = 'v1.0.0';
const STATIC_CACHE = `pb-static-${VERSION}`;
const STATIC_ASSETS = ['icon.png'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(STATIC_CACHE).then(c=>c.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>{
    if(!k.includes(VERSION)) return caches.delete(k);
  }))));
  self.clients.claim();
});
self.addEventListener('fetch', e=>{
  const url = new URL(e.request.url);
  if(url.origin!==location.origin) return;
  if(STATIC_ASSETS.some(path=>url.pathname.endsWith(path))){
    e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
  } else {
    e.respondWith(caches.open(STATIC_CACHE).then(async c=>{
      const cached = await c.match(e.request);
      const fresh = fetch(e.request).then(res=>{c.put(e.request,res.clone());return res;}).catch(()=>cached);
      return cached||fresh;
    }));
  }
});
