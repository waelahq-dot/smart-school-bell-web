const CACHE='ibn-hayyan-pwa-v1';
const ROOT=new URL('./',self.location.href).href;
const APP=new URL('index.html',ROOT).href;
const ASSETS=[ROOT,APP,new URL('manifest.webmanifest',ROOT).href,new URL('bell-icon.svg',ROOT).href];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ibn-hayyan-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(req,{cache:'no-cache'});if(res.ok){await c.put(APP,res.clone());return res;} }catch{}return (await c.match(APP))||(await c.match(ROOT))||Response.error();})());
 }else if(ASSETS.includes(u.href)){
  event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(req))||fetch(req);})());
 }
});
