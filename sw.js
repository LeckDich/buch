const V='kochbuch-230bcc72f749',D=["./", "app.webmanifest", "buch.bin", "start.js", "symbol-180.png", "symbol-192.png", "symbol-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(D.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kochbuch-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 /* Spracherkennung liegt in einem eigenen Speicher, den sprache.js füllt, und bleibt bei neuen Fassungen erhalten */
 if(u.pathname.includes('/ohr-1/')){e.respondWith(caches.open('ohr-1').then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));return}
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
