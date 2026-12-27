const PREFIX='frenzy-bbq-site-',VERSION=PREFIX+'c4472fb41d85';
const home=new URL('./',self.registration.scope).href;
const files=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./install/'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  await c.addAll(files.map(f=>new Request(new URL(f,home),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(x=>x.startsWith(PREFIX)&&x!==VERSION).map(x=>caches.delete(x)));
  await clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||!url.href.startsWith(home))return;
 url.search='';url.hash='';
 if(url.href===home+'BBQ-iPad.mobileconfig'){
   // Pages serves .mobileconfig as a generic binary. Keep the original bytes and indicate the Apple file type.
   e.respondWith((async()=>{
     const raw=await fetch(e.request);
     if(!raw.ok)return raw;
     return new Response(await raw.arrayBuffer(),{headers:{
       'Content-Type':'application/x-apple-aspen-config',
       'Content-Disposition':'inline; filename="BBQ-iPad.mobileconfig"',
       'Cache-Control':'no-store'
     }});
   })());
   return;
 }
 const key=url.href===home+'index.html'?home:url.href;
 if(!files.some(f=>new URL(f,home).href===key))return;
 e.respondWith((async()=>{const c=await caches.open(VERSION);return await c.match(key)||fetch(e.request)})());
});