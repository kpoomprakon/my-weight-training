// network-first: ได้เวอร์ชันใหม่เมื่อมีเน็ต และใช้ที่เก็บไว้เมื่อไม่มีเน็ต
const PRE='workout-',CACHE=PRE+'v3';
const ASSETS=['./','./index.html','./app.css','./exercises.js','./app.js','./manifest.webmanifest','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(c=>fetch(e.request,{cache:'no-cache'}).then(r=>{
    if(!r.ok)return c.match(e.request,{ignoreSearch:true}).then(x=>x||r);
    c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request,{ignoreSearch:true}).then(x=>x||c.match('./index.html')))));
});
