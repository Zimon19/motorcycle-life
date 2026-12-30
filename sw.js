/* Offline-Betrieb und Updates. VERSION und PRUEF setzt app.py beim Bauen. */
const VERSION='2026.12.30-2ffe92',PRUEF={"index.html": "5511f2edc1737b614037670f9fdbbb93bef7bdaa8a6517fc1a6dd9d0a588c0d0", "spiel.bin": "c482e5505e3ccdee08a2bf59a14e65e4a9409b8a4fd79509d0920e4fe190e28d", "three.min.js": "8a5f7249903b54d30f79f708699d2fed2d6a1d0741a4cd41377d1f01bb5a2271", "manifest.webmanifest": "92f39a341321e7c0b90cde370f1e4f2f479961d56120d9b4765d6ba2ec61c568", "icon-180.png": "558361b960e00f1e9c1599c77e33a0cc323b83d0ed45ae3b6dc0cad49b81bc10", "icon-192.png": "1eda9ef2df3b903597b7814a30e948e15d2817fbb8495a659c6d8aa644aa28bf", "icon-512.png": "15dd394fe6878db9201c4dc168cefc65f70b313a32c91cdd758d5238113b8370", "icon-maske-512.png": "f42dea2c12045745f0efe333f56411f0b562697397c8e4797b6111616037bb7c"},LAGER='owml-app-'+VERSION,START=new URL('index.html',self.registration.scope).href;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
/* Alles oder nichts: Passt eine Datei nicht zur Version (halb hochgeladen), bleibt die alte Version aktiv */
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const d=await Promise.all(Object.entries(PRUEF).map(async([n,h])=>{const u=new URL(n,self.registration.scope).href,r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error(n+' fehlt');const b=await r.arrayBuffer();/* Manche Hoster ergänzen die Seite, dort zählt deshalb nur die Versionsnummer */const passt=n==='index.html'?new TextDecoder().decode(b).includes("version:'"+VERSION+"'"):hex(await crypto.subtle.digest('SHA-256',b))===h;if(!passt)throw new Error(n+' passt nicht zur Version');return[u,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}})]}));
 const c=await caches.open(LAGER);for(const[u,r]of d)await c.put(u,r);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('owml-app-')&&k!==LAGER)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='version')e.source.postMessage({version:VERSION})});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 u.search=u.hash='';const ziel=u.href===self.registration.scope?START:u.href;
 /* Stimmen: einmal laden, dann im eigenen Lager behalten, auch über Updates hinweg */
 {const m=u.pathname.match(/\/(stimmen-[0-9a-f]+)-[ab]\.bin$/);if(m)return e.respondWith((async()=>{const c=await caches.open('owml-stimmen'),h=await c.match(u.href);if(h)return h;const r=await fetch(u.href);if(r.ok){for(const k of await c.keys())if(!k.url.includes(m[1]+'-'))await c.delete(k);await c.put(u.href,r.clone())}return r})())}
 e.respondWith((async()=>await(await caches.open(LAGER)).match(ziel)||fetch(e.request))())});
