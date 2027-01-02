// keeps the app on the phone so it opens at once; newer files are fetched in the background
// pictures come in packs (art5-7): a pack is opened once, then every picture is served on its own, only when it is needed
const C='rv1',V='2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const packs={};
const part=async(r,q)=>{const m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.get('range')||'');if(!r||!m)return r;const b=await r.blob(),a=+m[1],z=m[2]?Math.min(+m[2],b.size-1):b.size-1;
  return new Response(b.slice(a,z+1),{status:206,headers:{'content-type':r.headers.get('content-type')||'application/octet-stream','content-range':`bytes ${a}-${z}/${b.size}`,'accept-ranges':'bytes','content-length':String(z-a+1)}})};
const open9=(dir,n,h)=>packs[n+h]??=(async()=>{const c=await caches.open(C),r=await fetch(dir+`art${n}-${h}.json`);if(!r.ok)throw Error('pack');const j=await r.json();
  await Promise.all(Object.entries(j).map(async([k,d])=>{const i=d.indexOf(','),t=d.slice(5,i).split(';')[0],s=atob(d.slice(i+1)),u=new Uint8Array(s.length);for(let x=0;x<s.length;x++)u[x]=s.charCodeAt(x);
    await c.put(dir+`x${n}-${h}-${k}`,new Response(u,{headers:{'content-type':t,'content-length':String(u.length)}}))}));
  for(const k of await c.keys()){const p=new URL(k.url).pathname,m=/\/x(\d)-([0-9a-f]+)-\d+$/.exec(p);if((m&&m[1]===n&&m[2]!==h)||/\/art[123]-[0-9a-f]+\.js$/.test(p))await c.delete(k)}})().catch(e=>{delete packs[n+h];throw e});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET')return;
  const same=u.origin===location.origin,dir=u.origin+u.pathname.replace(/[^/]*$/,'');
  if(same&&u.pathname.endsWith('/x-ping'))return e.respondWith(new Response('ok',{headers:{'x-v':V}}));
  const x=same&&/\/x(\d)-([0-9a-f]+)-(\d+)$/.exec(u.pathname);
  if(x)return e.respondWith((async()=>{const c=await caches.open(C),k=u.origin+u.pathname;let r=await c.match(k);if(!r){try{await open9(dir,x[1],x[2]);r=await c.match(k);if(!r){delete packs[x[1]+x[2]];await open9(dir,x[1],x[2]);r=await c.match(k)}}catch{}}return r?part(r,q):Response.error()})());
  if(same&&/\/gift-[a-z]+-[0-9a-f]+\.mp4$/.test(u.pathname)){const g=q.headers.get('range')||'';return e.respondWith((async()=>{const c=await caches.open(C),k=u.origin+u.pathname,h=await c.match(k);if(h)return part(h,q);if(g&&g!=='bytes=0-')return fetch(q);const r=await fetch(k);if(r.status===200)e.waitUntil(c.put(k,r.clone()).catch(()=>{}));return r})())}
  if(same&&/\/art\d-[0-9a-f]+\.js$/.test(u.pathname))return e.respondWith(caches.open(C).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok){const n=u.pathname.match(/\/art(\d)/)[1];for(const k of await c.keys())if(n>'3'&&new URL(k.url).pathname.includes('/art'+n+'-'))await c.delete(k);await c.put(q,r.clone())}return r}));
  if(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))return e.respondWith(caches.open(C).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r}));
  if(q.mode!=='navigate')return;
  if(!same||!/\/(royal|owner)\.html$/.test(u.pathname))return e.respondWith(fetch(q));
  const key=u.origin+u.pathname,fresh=u.searchParams.has('v');
  const open=caches.open(C),old=open.then(c=>c.match(key));
  const net=open.then(async c=>{const r=await fetch(key,{cache:'no-cache'});if(r.ok&&!r.redirected)await c.put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(fresh?net.catch(async()=>(await old)||Response.error()):old.then(h=>h||net));
});
