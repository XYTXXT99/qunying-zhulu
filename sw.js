'use strict';
const cacheName='qunying-zhulu-v1.0.1';
const files=['./','index.html','style.css','campaign.js','engine.js','events.js','battle.js','pieces.js','seal.svg','manifest.webmanifest',...['brush.woff2','icon-192.png','icon-512.png','bosses.webp','hills.webp','river.webp','generals.webp','tap.mp3','hit.mp3','win.mp3','pass.mp3'].map(x=>'assets/'+x)];
const paths=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('qunying-zhulu-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const url=new URL(r.url);url.search='';
 if(!paths.has(url.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const res=await cache.match(url.href);
  if(!res)return fetch(r);
  const m=r.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
  if(m&&url.pathname.endsWith('.mp3')){
   const data=await res.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],data.byteLength-1):data.byteLength-1;
   if(start>end)return new Response(null,{status:416});
   return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength}})
  }
  return res
 })())
})
