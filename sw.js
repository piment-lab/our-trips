/* Durip offline cache */
var V='durip-v2';
var CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return Promise.all(CORE.map(function(u){return c.add(new Request(u,{mode:u.indexOf('http')===0?'no-cors':'same-origin'})).catch(function(){})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.pathname.indexOf('/poikatsu/')>=0)return;
  if(u.hostname.indexOf('googleapis.com')>=0||u.hostname.indexOf('firebaseio')>=0)return; /* Firestore handles its own offline data */
  if(u.pathname.slice(-12)==='version.json')return;
  if(r.mode==='navigate'||(u.origin===location.origin&&/\.html?$|\/$/.test(u.pathname))){
    /* open instantly from cache, refresh the cache in the background (the page itself reloads when a new build exists) */
    var net=fetch(r).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(V).then(function(k){k.put(r,c)})}return res});
    e.waitUntil(net.catch(function(){}));
    e.respondWith(caches.match(r).then(function(m){
      if(m)return m;
      return net.catch(function(){return caches.match('index.html')});
    }));
    return;
  }
  if(u.origin===location.origin||/gstatic\.com|unpkg\.com/.test(u.hostname)){
    e.respondWith(caches.match(r).then(function(m){
      var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var c=res.clone();caches.open(V).then(function(k){k.put(r,c)})}return res}).catch(function(){return m});
      return m||net;
    }));
  }
});
