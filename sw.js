/* Offline-Nutzung: alle Programmdateien werden beim ersten Laden zwischengespeichert. Version erhöhen, wenn sich Dateien ändern. */
const V='rw-1';
const FILES=['./','index.html','manifest.webmanifest','css/app.css','js/data.js','js/kinds.js','js/layout.js','js/render.js','js/store.js','js/sample.js','js/ui.js','js/reader.js','js/ctl.js','js/export.js','js/app.js','js/views.js','js/work.js','js/red.js','js/boot.js','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>caches.match('index.html')))); });
