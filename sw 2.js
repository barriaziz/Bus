// Keeps a copy of the app so it opens without internet. With internet, it fetches the newest version.
const NAME="taxi-or-bus-2",FILES=["./","icon.png"].map(f=>new Request(f,{cache:"reload"}));
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("taxi-or-bus")&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const page=e.request.mode==="navigate",key=page?"./":e.request;
 e.respondWith((async()=>{
  const c=await caches.open(NAME),old=await c.match(key);
  const net=fetch(e.request,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
  if(!old)return net;
  net.catch(()=>{});
  // slow or no signal: use the saved copy after 2 seconds
  return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(f=>setTimeout(()=>f(old),2000))]);
 })());
});
