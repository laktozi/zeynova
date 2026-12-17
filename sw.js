const cacheName='zeynova-pages-4.1.1'
const files=["./", "app.js", "app.webmanifest", "assets.js", "center.js", "content.js", "data.js", "icon192.png", "icon512.png", "index.html", "map.js", "play.js", "plus.js", "style.css", "sw.js", "v/0.mp4", "v/1.mp4", "v/10.mp4", "v/11.mp4", "v/12.mp4", "v/13.mp4", "v/14.mp4", "v/15.mp4", "v/16.mp4", "v/17.mp4", "v/18.mp4", "v/19.mp4", "v/2.mp4", "v/20.mp4", "v/21.mp4", "v/22.mp4", "v/23.mp4", "v/24.mp4", "v/25.mp4", "v/26.mp4", "v/27.mp4", "v/28.mp4", "v/29.mp4", "v/3.mp4", "v/30.mp4", "v/31.mp4", "v/32.mp4", "v/33.mp4", "v/34.mp4", "v/35.mp4", "v/36.mp4", "v/37.mp4", "v/38.mp4", "v/39.mp4", "v/4.mp4", "v/40.mp4", "v/41.mp4", "v/42.mp4", "v/43.mp4", "v/44.mp4", "v/45.mp4", "v/46.mp4", "v/5.mp4", "v/6.mp4", "v/7.mp4", "v/8.mp4", "v/9.mp4", "voice.js"]
// Only local, packaged resources are eligible. Keep this deployment's cache isolated.
const base=self.registration.scope
const prefix='piko:'+base+':'
const bucket=prefix+cacheName
const asset=p=>new URL(p,base).href
const types=[files.filter(p=>!p.endsWith('.mp3')&&!p.endsWith('.mp4')),files.filter(p=>p.endsWith('.mp3')),files.filter(p=>p.endsWith('.mp4'))]
const allowed=new Set(files.map(asset))
let task=null,requests=new Map()
async function obtain(cache,path){
 const key=asset(path)
 const hit=await cache.match(key)
 if(hit)return hit
 if(!requests.has(key)){
  const job=(async()=>{
   let response=await fetch(key,{cache:'no-cache',credentials:'same-origin',redirect:'error'})
   if(!response.ok||response.status!==200)throw Error('unavailable')
   try{await cache.put(key,response.clone())}catch{}
   return response
  })()
  requests.set(key,job)
  job.then(()=>requests.delete(key),()=>requests.delete(key))
 }
 return (await requests.get(key)).clone()
}
async function report(cache,busy){
 const loaded=(await cache.keys()).filter(r=>allowed.has(r.url)).length
 const clients=await self.clients.matchAll({type:'window'})
 for(const c of clients)c.postMessage({topic:'offline',loaded,total:files.length,busy})
 return loaded
}
async function hydrate(){
 const cache=await caches.open(bucket)
 if(await report(cache,true)<files.length){
  const known=new Set((await cache.keys()).map(r=>r.url))
  for(const group of types){
   const todo=group.filter(k=>!known.has(asset(k)))
   for(let i=0;i<todo.length;i+=4){
    const r=await Promise.allSettled(todo.slice(i,i+4).map(p=>obtain(cache,p)))
    if(r.every(v=>v.status==='rejected')&&self.navigator.onLine===false){await report(cache,false);return}
    await report(cache,true)
   }
  }
 }
 if(await report(cache,false)===files.length){
  for(const k of await caches.keys())if(k!==bucket&&(k.startsWith(prefix)||(base===self.location.origin+'/'&&/^piko-[123]\./.test(k))))await caches.delete(k)
 }
}
function fill(){if(!task)task=hydrate().finally(()=>{task=null});return task}
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(bucket)
 for(let n=0;n<types[0].length;n+=8)await cache.addAll(types[0].slice(n,n+8).map(p=>new Request(asset(p),{cache:'reload'})))
})())
self.onactivate=e=>e.waitUntil((async()=>{await self.clients.claim();await fill()})())
self.onmessage=e=>{
 if(e.data==='fill')e.waitUntil(fill())
 if(e.data==='status')e.waitUntil(caches.open(bucket).then(c=>report(c,!!task)))
}
self.onfetch=e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url);u.search=''
 if(!allowed.has(u.href))return
 e.respondWith(caches.open(bucket).then(cache=>obtain(cache,u.href)).catch(()=>new Response('',{status:503})))
}