const V="hub-6e1cca3216",A=["./", "index.html", "style.css", "app.js", "shell.js", "icon-512.png", "icon-180.png", "manifest.webmanifest", "../date/sinc.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hub-')&&x!==V&&x!=='hub-fonts').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.open('hub-fonts').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r})));
  if(u.origin!==location.origin)return;
  if(e.request.mode==='navigate')return e.respondWith(fetch(e.request).catch(()=>caches.match('./')));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
