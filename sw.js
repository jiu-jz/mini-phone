// 迷你手机：网页版优先，离线兜底（保证你覆盖上传后手机上能立刻看到新版）
const V='mp-v3';
const SHELL=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function toCache(req){return fetch(req).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(req,cp)).catch(()=>{});return r})}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  const page=(req.mode==='navigate')||u.pathname.endsWith('/')||u.pathname.endsWith('.html');
  if(page){
    // 页面：先取线上最新版，取不到再用缓存（这样你覆盖上传后，刷新就能看到新版）
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(req,cp)).catch(()=>{});return r})
      .catch(()=>caches.match(req,{ignoreSearch:true}).then(h=>h||caches.match('./index.html',{ignoreSearch:true}))));
    return;
  }
  // 图标等其他资源：缓存优先，省流量
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||toCache(req).catch(()=>caches.match('./index.html',{ignoreSearch:true}))));
});
