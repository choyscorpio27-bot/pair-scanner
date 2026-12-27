// Lets the free app install and open without internet. It always tries the newest files first. Prices are never stored here.
const CACHE='fx-free-2',FILES=['./','app/','manifest.webmanifest','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('fx-free-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),root=new URL('./',self.location);
 if(e.request.method!=='GET'||u.pathname.endsWith('.mp4')||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const page=e.request.mode==='navigate',key=u.origin+u.pathname;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const net=fetch(page?u.href.split('#')[0]:e.request.url,{cache:'no-cache'}).then(async r=>{if(r.redirected)r=new Response(r.body,{status:r.status,headers:r.headers}); // Cloudflare sends terms.html to /terms, and a browser refuses a page marked as redirected
   if(r.ok)await c.put(key,r.clone());return r});
  const late=new Promise(r=>setTimeout(r,8000)).then(()=>c.match(key)).then(r=>r||net);
  try{return await Promise.race([net,late])}catch{return(await c.match(key))||Response.error()}
 })())});
