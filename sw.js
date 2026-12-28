// Network first, so updates arrive; saved copy of the app files only if offline. API and data are never cached.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open('bhq').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});
