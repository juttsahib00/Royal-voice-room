// keeps the app on the phone so it opens at once; newer files are fetched in the background
const C='rv1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET')return;
  if(u.origin===location.origin&&/\/art\d-[0-9a-f]+\.js$/.test(u.pathname))return e.respondWith(caches.open(C).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok)await c.put(q,r.clone());return r}));
  if(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))return e.respondWith(caches.open(C).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r}));
  if(q.mode!=='navigate')return;
  if(u.origin!==location.origin||!/\/(royal|owner)\.html$/.test(u.pathname))return e.respondWith(fetch(q));
  const key=u.origin+u.pathname,fresh=u.searchParams.has('v');
  const open=caches.open(C),old=open.then(c=>c.match(key));
  const net=open.then(async c=>{const r=await fetch(key,{cache:'no-cache'});if(r.ok&&!r.redirected)await c.put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(fresh?net.catch(async()=>(await old)||Response.error()):old.then(h=>h||net));
});
