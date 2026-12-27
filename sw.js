// Lets the site install as an app. Always tries the newest files first and
// keeps a copy only for when there is no internet. Prices are never stored here.
const CACHE='pair-scanner-2',FILES=['./','news.json','manifest.webmanifest','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pair-scanner-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),root=new URL('./',self.location);
 if(e.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname)||u.pathname.startsWith(root.pathname+'free/')&&!u.pathname.endsWith('.woff2'))return; // the free app has its own copy
 const page=e.request.mode==='navigate',key=page?root.href:u.origin+u.pathname;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const net=fetch(page?u.href.split('#')[0]:e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok&&(!page||u.pathname===root.pathname))await c.put(key,r.clone());return r});
  const late=new Promise(r=>setTimeout(r,8000)).then(()=>c.match(key)).then(r=>r||net); // very slow internet: use the saved copy
  try{return await Promise.race([net,late])}catch{return(await c.match(key))||Response.error()}
 })())});
