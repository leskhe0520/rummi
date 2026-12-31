// 새 판이 있으면 받아 오고, 인터넷이 없으면 저장해 둔 것으로 연다. 글꼴도 한 번 받으면 남겨 둔다
const C='rumi-1',OWN=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(OWN)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x.startsWith('rumi-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))return e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok||x.type=='opaque'){const c=x.clone();caches.open(C).then(k=>k.put(r,c))}return x})));
  if(u.origin!=location.origin||!u.pathname.startsWith(new URL('./',location).pathname))return;
  const key=r.mode=='navigate'?new URL('./',location).href:r;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);const net=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(key,x.clone());return x});if(!old)return net;
    return Promise.race([net,new Promise(s=>setTimeout(()=>s(old),3500))]).catch(()=>old)})())});
