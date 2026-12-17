
const $=id=>document.getElementById(id),app=$('app'),names=['Türkçe','Matematik','Hayat Bilgisi','İngilizce','Müzik','İlave Oyunlar','Anketler','Değerlendirmeler'],levels=['Kolay','Orta','Zor'],badges=['Harika Başladın','Gelişiyorsun','Ustalaştın'],flowers=['🌱','🌷','🌻'],ded='Zeynep KARAFAZLIOĞLU için sevgiyle hazırlandı.',key='piko1'
const palette=['#ffd5ca','#ffe7a8','#b9f0d9','#c5dfff','#e5d1ff','#b6f1f3','#ffdbeb','#ffedb4'],edge=['#ecaa98','#efc362','#79d1af','#90b8ed','#c0a1e7','#72ccce','#e8a1c1','#eac453']
let db={units:{},poll:[],games:[],tests:[],volume:.8},localOK=true
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{localOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{localOK=false}}
save()
const pic=(i=8)=>`<img alt="" src="${zeynovaMedia[i+'.webp']}">`,btn=(s,fn,c='')=>`<button class="${c}" onclick="${fn}">${s}</button>`
const ico=(path)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const icon=(title,path,fn)=>`<button class="round" aria-label="${title}" onclick="${fn}">${ico(path)}</button>`
const rand=n=>Math.floor(Math.random()*n),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const date=()=>new Date().toLocaleDateString('tr-TR'),uniq=a=>[...new Set(a)]
let ctx,sound,source,seq=0,url,route=['splash'],openGate=false,lockTimer,serial=0,elapsed=0
async function media(path){const r=await fetch(zeynovaMedia[path] || path);if(!r.ok)throw Error('Medya henüz hazır değil');return r.blob()}
function enable(){
 if(!window.AudioContext)return;if(!ctx){try{ctx=new AudioContext({sampleRate:22050})}catch{ctx=new AudioContext()};sound=audioChunk(0)}
 if(ctx.state==='suspended')ctx.resume()
}
function stop(){seq++;if(source){source.onended=null;try{source.stop()}catch{}source=null}}
async function speak(...words){
 stop();if(!db.volume||!ctx||document.hidden||($('pause').open&&!words[0]?.startsWith('Bugünkü görev')))return
 const token=seq
 async function next(){
 if(token!==seq||!words.length)return
 const c=clips[words.shift()];if(!c)return next()
 const buf=await audioChunk(c[2]);if(token!==seq)return
 if(!buf){if($('msg'))$('msg').textContent=currentCue.join(' ');return}
 source=ctx.createBufferSource();source.buffer=buf
 const gain=ctx.createGain();gain.gain.value=db.volume;source.connect(gain).connect(ctx.destination);source.onended=next;source.start(0,c[0],c[1])}
 next()
}
const sounds=new Map()
function audioChunk(i){
 if(!sounds.has(i)){
 if(sounds.size>=4)sounds.delete(sounds.keys().next().value)
 sounds.set(i,media('a'+i+'.mp3').then(b=>b.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>{sounds.delete(i);return null}))
 }
 return sounds.get(i)
}
function tone(f,t=0){if(!ctx||!db.volume||document.hidden||$('pause').open)return;let o=ctx.createOscillator(),g=ctx.createGain(),a=ctx.currentTime+t;o.frequency.value=f;g.gain.setValueAtTime(.12*db.volume,a);g.gain.exponentialRampToValueAtTime(.0001,a+.32);o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+.34)}
function celebrate(){
 ;[523,659,784,1046].forEach((x,i)=>tone(x,i*.105))
 let owl=document.querySelector('.feedback img');owl?.classList.add('win')
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 for(let i=0;i<30;i++){let z=document.createElement('i');z.style.cssText=`left:${rand(99)}%;background:hsl(${rand(360)} 90% 56%);animation-delay:${Math.random()*.35}s`;document.body.append(z);setTimeout(()=>z.remove(),1900)}
}
function later(fn,t){let id=serial
 function tick(){if(serial!==id)return;if(document.hidden||$('pause').open)setTimeout(tick,250);else fn()}
 setTimeout(tick,t)}
function cleanup(){if(window.centerReady){clearInterval(readTimer);readStart=0;sheet=null;}if(window.labsReady)endDrag();document.querySelectorAll('body>i').forEach(el=>el.remove());serial++;stop();$('film')?.pause();if(url)URL.revokeObjectURL(url);url=null}
function go(...r){history.pushState(r,'');render(r)}
function replace(...r){history.replaceState(r,'');render(r)}
function home(){replace('home')}
function back(){if(route[0]==='home'||route[0]==='splash')return false;history.back();return true}
onpopstate=e=>render(e.state||['home'])
function render(r){
 cleanup();route=r;clearTimeout(lockTimer)
 if(r[0]!=='parent')openGate=false
 if(r[0]==='parent'&&!openGate)return replace('gate')
 pages[r[0]](...r.slice(1));scrollTo(0,0)
}
function layout(content,...cue){
 app.innerHTML=`<nav>${route[0]!=='home'?icon('Geri','M20 12H4m7-7-7 7 7 7','back()'):''}<button class="brand" aria-label="2. Sınıf Zeynova ana sayfa" onclick="home()">${pic()}<span class="wordmark"><small>2. Sınıf</small>Zeynova</span></button>${icon('Yönergeyi dinle','M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8M19 5q7 7 0 14','repeatCue()')}${icon('Ebeveyn kilidi','M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',"go('gate')")}</nav>${content}`
 window.currentCue=cue;speak(...cue)
 document.querySelectorAll('.labcards button,.categories button').forEach(el=>el.onfocus=()=>speak(el.textContent.trim()))
 
 if(route[0]==='home')document.querySelectorAll('.tile').forEach((el,n)=>el.onfocus=()=>speak(names[n]))
}
function repeatCue(){enable();if($('film')&&!$('film').paused)$('film').pause();speak(...currentCue)}
function tile(i,fn,detail=''){return btn(pic(i)+names[i]+detail,fn,'tile').replace('<button',`<button style="--c:${palette[i]};--b:${edge[i]}"`)}
const unit=i=>db.units[i]??={trials:[[],[],[]],seen:false}
function rank(i){
 const a=unit(i).trials.map(l=>l.at(-1))
 if(!a.some(Boolean))return -1
 return a[2]?.solo>=5?2:a[1]?.solo>=4||a[2]?.solo>=4?1:0
}
function label(i){return rank(i)<0?'':flowers[rank(i)]+' '+badges[rank(i)]}
const pages={
 splash(){app.innerHTML=`<section class="splash">${pic()}<h1 class="ztitle"><span>2. Sınıf</span> Zeynova</h1><p>♡<br>${ded}</p>${btn('Başla  ▶',"enable();home();speak('2. Sınıf Zeynova','Neyi keşfedelim?')",'primary')}</section>`},
 async lesson(i){
 const d=D[i],id=serial
 layout(`<div class="panel"><h2>${d.g}</h2><video id="film" playsinline preload="metadata" disablepictureinpicture controlslist="nodownload noremoteplayback" controls></video><div class="row">${btn('▶ İzle',"playFilm()")}${btn('Oyna  ›',`go('levels',${i})`,'primary')}</div><div id="watched">${unit(i).seen?'✓ İzledin':'1 dk 12 sn'}</div></div>`,d.g,'Önce izle, sonra oyna.')
 const film=$('film');film.volume=db.volume;film.muted=!db.volume
 film.onerror=()=>{if(id===serial)$('watched').textContent=d.h};film.onplay=stop;film.onvolumechange=()=>{if(!db.volume)film.muted=true;else if(film.volume>db.volume+.001)film.volume=db.volume};film.onended=()=>{unit(i).seen=true;save();$('watched').textContent='✓ İzledin';speak('Bir seviye seç.')}
 try{const b=await media('v/'+i+'.mp4');if(id!==serial)return;film.src=url=URL.createObjectURL(b);if(film.dataset.want)playFilm()}catch{if(id===serial)$('watched').textContent=d.h}
 },
 levels(i,mode=null){layout(`<div class="panel">${pic().replace('img','img width="110"')}<h2>${D[i].g}</h2>${levels.map((l,k)=>btn(`<span>${'★'.repeat(k+1)}</span><strong>${l}</strong>${unit(i).trials[k].length?'✓':'›'}`,`go('quiz',${i},${k},null,${mode})`,'unit')).join('')}${label(i)}</div>`,'Bir seviye seç.',...levels)},
 tests(){layout(`<h1>Değerlendirmeler</h1>${btn('Karışık tekrar',"go('quiz',-1,1,-1)",'primary')}<div class="grid">${names.slice(0,5).map((x,i)=>tile(i,`go('quiz',-1,1,${i})`)).join('')}</div>`,'Dersi seç.','Karışık tekrar')},
 quiz(i,k,s,m=null){startQuiz(i,k,s,m)},
 polls(){layout(`<h1>Anketler</h1><div class="panel">${polls.map(([q],i)=>btn(`<span>${['😊','📚','🎮'][i]}</span><strong>${q}</strong>›`,`go('poll',${i})`,'unit')).join('')}</div>`,'Bir anket seç.',...polls.map(p=>p[0]))},
 poll(i){let [q,arr,em]=polls[i];layout(`<div class="panel"><h2>${q}</h2><div class="answers">${arr.map((a,j)=>btn(`<span class="symbol">${em[j]}</span>${a}`,`vote(${i},${j})`)).join('')}</div></div>`,q,...arr)},
 memory,colors,gate,parent:parentPage
}
function playFilm(){let v=$('film');if(!v.src){v.dataset.want=1;return}v.play().catch(()=>{$('watched').textContent=D[route[1]].h})}
const polls=[['Nasıl hissediyorsun?',['Mutlu','Sakin','Üzgün','Kızgın','Yorgun'],['😄','😌','😢','😠','😴']],['En sevdiğin ders hangisi?',names.slice(0,5),['📕','🔢','🌍','💬','🎵']],['Bugünkü oyunlar nasıldı?',['Çok güzel','Güzel','Biraz zor'],['🤩','🙂','🤔']]]
function vote(i,j){db.poll.unshift([date(),i,j]);save();layout(`<div class="splash">${pic(6)}<h2>Teşekkürler!</h2>${btn('Tamam','back()','primary')}</div>`,'Teşekkürler!')}


let run
function startQuiz(i,k,s,m=null){run=buildQuiz(i,k,s);run.mode=m;question()}
function buildQuiz(i,k,s){
 const seen=new Set()
 const pool=D.map((_,j)=>j).filter(j=>s===-1||D[j].s===s)
 let order=s===-1?mix(names.slice(0,5).map((_,a)=>mix(pool.filter(j=>D[j].s===a))[0]).concat(mix(pool)[0])):mix(pool)
 const pairs=i<0?null:mix(D[i].p).slice(0,6)
 return {i,k,s,n:0,solo:0,items:[],questions:Array.from({length:6},(_,n)=>{
 const j=i<0?order[n%order.length]:i,d=D[j],p=pairs?pairs[n]:mix(d.p)[0],rev=k===2||(k===1&&n%2===1),x=+rev,y=1-x
 if([9,10,11].includes(j)){
  const kind=j===9?0:j===10?1+(n%2):3+(n%2)
  let generated
  do{generated=mathQ(kind,k)}while(seen.has(generated.q))
  seen.add(generated.q)
  return {j,...generated}
 }
 let extra=expandedQ(j,k,n)
 if(extra){
 const keyOf=e=>e.q+(e.visual||'')
 for(let z=0;z<40&&seen.has(keyOf(extra));z++)extra=expandedQ(j,k,n)
 seen.add(keyOf(extra));return {j,...extra}
 }
 const others=uniq(d.p.filter(a=>a[x]!==p[x]&&a[y]!==p[y]).map(a=>a[y]))
 const choices=mix([p[y],...mix(others).slice(0,k+1)])
 return {j,q:p[x],a:p[y],choices}
 })}
}
function feed(){return `<div class="feedback">${pic()}<div id="msg" role="status"></div></div>`}
function question(){
 const {n,questions,i,k}=run,{j,q,choices}=questions[n]
 run.miss=false;run.busy=false
 layout(`<div class="panel"><small>${i<0?names[D[j].s]:levels[k]} · ${n+1} / 6</small><progress value="${n}" max="6"></progress>${raceScene(run.mode,n)}<h2>${D[j].g}</h2><div class="prompt">${q}${questions[n].visual||""}</div><div class="answers">${choices.map((a,b)=>btn(a,`answer(${b},this)`)).join('')}</div>${feed()}${btn('💡 İpucu','hint()')}</div>`,D[j].g,...(questions[n].said||readParts(q)),'Eşini bul.',...choices)
}
function hint(){
 if(run.busy)return
 let {j,q,a}=run.questions[run.n]
 run.miss=true;$('msg').textContent=(run.questions[run.n].tip||D[j].h)+'  '+q+' ↔ '+a;speak('İpucu',D[j].h,...readParts(q),a)
}
function answer(b,el){
 if(run.busy)return
 const {j,q,a,choices}=run.questions[run.n]
 if(choices[b]!==a){
 el.disabled=true;el.classList.add("retry")
 if(run.miss){hint();return}
 run.miss=true;$('msg').textContent='Tekrar deneyelim! '+(run.questions[run.n].tip||D[j].h);speak('Tekrar deneyelim!',D[j].h);return
 }
 run.busy=true;advanceRace();el.classList.add('yes')
 run.items.push([j,!run.miss]);if(!run.miss)run.solo++
 $('msg').textContent='Harikasın!';speak('Harikasın!');celebrate()
 if(++run.n===6){
 const {i,k,solo,items,s}=run
 if(run.mode!=null)(db.races??=[]).unshift({date:date(),m:run.mode,i,k,solo})
 if(i<0)db.tests.unshift({date:date(),solo,items,s})
 else unit(i).trials[k].push({date:date(),solo})
 save();later(result,1400)
 }else{
 $('msg').innerHTML='Harikasın!<br>'+q+' ↔ '+a
 const next=document.querySelector('.feedback').nextElementSibling
 next.textContent='Sonraki  ›';next.className='primary';next.onclick=()=>{serial++;question()};next.focus({preventScroll:true})
 later(()=>speak(...readParts(q),a,'Sonraki'),1450)
 }
}
function result(){
 const {i,k,solo}=run,r=i<0?(solo>=5?2:solo>=4?1:0):rank(i)
 layout(`<div class="panel">${pic(7).replace('img','img width="135"')}<h1>${flowers[r]} ${badges[r]}</h1><div class="row">${btn('↻ Tekrar','render(route)')}${i>=0&&k<2?btn(levels[k+1]+'  ›',`replace('quiz',${i},${k+1},null,${run.mode})`,solo>=4?'primary':''):''}${btn('⌂ Ana sayfa','home()')}</div></div>`,badges[r],i>=0&&k<2&&solo>=4?levels[k+1]:'Tekrar')
}
let cards,first,busy,found,moves,order,pos,helps
function memory(){
 let chosen=mix(range(25)).slice(0,4);cards=mix([...chosen,...chosen]);first=null;busy=false;found=moves=0
 layout(`<div class="panel"><h2>Aynı kartları bul.</h2><div class="board">${cards.map((_,i)=>btn('?',`flip(${i},this)`)).join('')}</div>${feed()}</div>`,'Aynı kartları bul.')
}
function flip(i,el){
 if(busy||el===first?.el)return
 el.innerHTML=pic(cards[i]);tone(440)
 if(!first){first={i,el};return}
 busy=true;moves++
 let pair=first;first=null
 if(cards[i]===cards[pair.i]){
 el.disabled=pair.el.disabled=true;el.classList.add("yes");pair.el.classList.add("yes");celebrate();$('msg').textContent='Harikasın!';busy=false
 if(++found===4){busy=true;gameDone('Hafıza',moves-4)}
 }else{
 $('msg').textContent='Tekrar deneyelim!';speak('Tekrar deneyelim!');el.classList.add('retry');pair.el.classList.add('retry');later(()=>{el.classList.remove('retry');pair.el.classList.remove('retry');el.textContent=pair.el.textContent='?';busy=false},1000)
 }
}
const hues=['Mavi','Sarı','Yeşil','Pembe']
function colors(){
 order=[rand(4),rand(4)];helps=0
 layout(`<div class="panel"><h2>Renk sırası</h2><div class="answers">${hues.map((x,i)=>`<button style="background:${palette[[3,1,2,6][i]]}" id="c${i}" onclick="chooseColor(${i})">${['●','▲','■','♥'][i]} ${x}</button>`).join('')}</div>${feed()}${btn('↻ Tekrar','if(!busy){helps++;shine()}')}</div>`)
 shine()
}
function shine(){
 busy=true;pos=0;$('msg').textContent='Sırayı izle.';speak('Sırayı izle.')
 order.forEach((v,n)=>later(()=>{tone(300+v*130);$('c'+v).classList.add('lit');later(()=>$('c'+v).classList.remove('lit'),620)},1600+950*n))
 later(()=>{busy=false;$('msg').textContent='Sıra sende!';speak('Bir sonraki rengi seç.')},1600+order.length*950)
}
function chooseColor(i){
 if(busy)return
 tone(300+i*130)
 if(order[pos++]!==i){$('c'+i).classList.add('retry');later(()=>$('c'+i).classList.remove('retry'),1200);busy=true;helps++;$('msg').textContent='Tekrar deneyelim!';speak('Tekrar deneyelim!');later(shine,1600);return}
 $('c'+i).classList.add('yes');later(()=>$('c'+i).classList.remove('yes'),450);if(pos===order.length){busy=true;celebrate();$('msg').textContent='Harikasın!'
 if(order.length===5)gameDone('Renk sırası',helps)
 else{order.push(rand(4));later(shine,1200)}}
}
function gameDone(name,h){const id=name==='Hafıza'?'memory':'colors';(db.lab??=[]).unshift({date:date(),key:id,note:'Tamamlandı',helps:h});db.games.unshift([date(),name,h]);save();later(()=>layout(`<section class="panel"><h1>🌟 Harikasın!</h1>${btn('↻ Tekrar','render(route)')} ${btn('Oyunlar','back()')}</section>`,'Harikasın!'),1400)}
let solution
function gate(){
 let a=6+rand(7),b=6+rand(7);solution=a*b
 layout(`<div class="panel"><h2>Ebeveyn kilidi</h2><form onsubmit="unlock(event)"><label for="pin">${a} × ${b} = </label><input id="pin" inputmode="numeric" required pattern="[0-9]{1,3}" maxlength="3" autocomplete="off" size="4"><div class="row"><button class="primary">Aç</button></div></form></div>`)
}
function unlock(e){e.preventDefault();if(+ $('pin').value===solution){openGate=true;replace('parent')}else gate()}
function parentPage(){
 lockTimer=setTimeout(home,180000)
 const rows=D.map((d,i)=>({d,i,r:rank(i),a:unit(i).trials})),list=f=>rows.filter(f).map(({d})=>d.g).join(' · ')||'Henüz veri yok'
 const summary=rows.map(({d,i,a})=>`<article><b>${d.t}</b><br>${d.g}<p>${unit(i).seen?'✓ Video sonuna ulaştı':'Video tamamlanmadı'} · ${label(i)||'Etkinlik bekliyor'}</p>${a.map((v,k)=>levels[k]+' · '+(v.length?`${v.length} tur · Son turda ${v.at(-1).solo}/6 bağımsız · ${v.at(-1).date}`:'Başlamadı')).join('<br>')}</article>`)
 layout(`<h1>Veli paneli</h1>${btn('Kilitle','home()')}<section class="panel">${localOK?'':'<p>Kayıt alanı kapalı. İlerleme kalıcı olmayabilir.</p>'}
 <article><b>Güçlü yönler</b><p>${list(x=>x.a.some(v=>v.at(-1)?.solo>=5))}</p><b>Birlikte çalışalım</b><p>${list(x=>x.a.some(v=>v.at(-1)?.solo<4))}</p></article>
 <details open><summary>Gelişim · ${rows.filter(x=>x.r>=0).length} / 47 beceri</summary>${badges.map((x,r)=>flowers[r]+' '+x+' · '+rows.filter(z=>z.r===r).length).join('<br>')}<p>İlk turdan sonra filiz görünür. Orta veya zor seviyede son turda en az dört bağımsız eşleşme bir çiçek, zor seviyede en az beş eşleşme ayçiçeği getirir. İpucu veya tekrar kullanılan cevaplar destekli sayılır.</p><p>Her düzeyin son turu ayrı incelenir. Beş bağımsız yanıt güçlü yön, dörtten azı destek önerisi oluşturur. Aynı beceri farklı düzeylerde iki listede de görünebilir.</p></details>
 ${names.slice(0,5).map((n,s)=>`<details><summary>${n} · ${rows.filter(x=>x.d.s===s&&x.r>=0).length} / ${D.filter(d=>d.s===s).length}</summary>${summary.filter((x,i)=>D[i].s===s).join('')}</details>`).join('')}
 <details><summary>Anketler</summary>${db.poll.map(([dt,i,j])=>`<p>${dt} · ${polls[i][0]} ${polls[i][1][j]}</p>`).join('')||'Henüz yanıt yok.'}</details>
 ${topicRows()}${labReport()}${extraReport()}
 <details><summary>İlave Oyunlar</summary>${db.games.map(([dt,n,h,note])=>`<p>${dt} · ${n} · ${note||"Tamamlandı"} · ${h} tekrar / destek</p>`).join('')||'Henüz oyun yok.'}</details>
 <details><summary>Değerlendirmeler</summary><p>Bağımsız eşleşmeler için 0–3 filiz, 4 çiçek, 5–6 ayçiçeği.</p>${db.tests.map(x=>`<article>${x.date} · ${names[x.s]||'Karışık'} · ${flowers[x.solo>=5?2:x.solo>=4?1:0]} ${x.solo}/6 bağımsız<p>${x.items.map(([j,ok])=>(ok?'✓ ':'Destekle · ')+D[j].g).join('<br>')}</p></article>`).join('')||'Henüz kayıt yok.'}</details>
 ${classroom()}${offlinePanel()}
 <details><summary>Ayarlar</summary><label>Ses · Sessiz <input type="range" min="0" max="100" value="${db.volume*100}" oninput="db.volume=this.value/100;save()" onchange="tone(523)"> Açık</label><p>${btn('Kayıtları temizle',"this.hidden=true;$('erase').hidden=false")}</p><div id="erase" hidden>Bu cihazdaki tüm Zeynova verileri silinsin mi? ${btn('Evet, sil',"localStorage.removeItem(key);location.reload()")}</div></details>
 <details><summary>Hakkında</summary><p class="note">${ded}</p>2. Sınıf Zeynova · 4.1<br>İkinci sınıf için beş ders, 28 tema, 47 odak becerisi. Matematik 3. tema iki kitapta devam eder. Bu bağımsız çalışma tüm kazanımları ölçmez.</details>
 <details><summary>Gizlilik</summary><p>Hesap, reklam, ödeme ve takip yok. İlerleme, seçimler, yerel tarih ve ses ayarı yalnız bu cihazın uygulama veya tarayıcı alanında tutulur. Başka bir yere gönderilmez. Aynı cihazı kullananlar ortak kaydı görür. Ayarlardan veya cihaz verilerini temizleyerek silebilirsiniz. Uygulamayı kaldırmak Android kayıtlarını siler. Web sürümü dosyaları sağlayan sunucu bağlantı bilgilerini işleyebilir.</p></details></section>`)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();$('film')?.pause();if(openGate)home()}})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pause').open&&route[0]!=='home')back()})
function resume(){$('pause').close();elapsed=0;stop()}
$('pause').oncancel=()=>{elapsed=0}
setInterval(()=>{if(!document.hidden&&!$('pause').open&&!['gate','parent','splash'].includes(route[0])&&++elapsed>=720){$('film')?.pause();$('pause').showModal();speak('Bugünkü görevlerin tamamlandı! Biraz dinlenelim.')}},1000)
replace('splash')
if('serviceWorker'in navigator&&location.protocol.startsWith('http')&&location.hostname!=='appassets.androidplatform.net')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active?.postMessage('fill')).catch(()=>{})

addEventListener('click',()=>{if(matchMedia('(display-mode: standalone) and (max-width: 599px)').matches)screen.orientation?.lock?.('portrait').catch(()=>{})},{once:true})
