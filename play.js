
// Activity catalogue: school subject or game category, artwork, label, spoken instruction, rounds.
const labs={
 mark:[0,23,'Noktalama','İşareti boşluğa taşı.',4],
 story:[0,0,'Olay sırası','Önce olanı seç. Olayları sırayla kutulara taşı.',3],
 synonym:[0,12,'Eş anlam','Aynı anlamdaki sözcükleri eşleştir.',4],
 opposite:[0,11,'Zıt anlam','Zıt anlamlı sözcükleri eşleştir.',4],
 market:[1,17,'Minik Market','Ürün için tezgâha para koy.',4],
 tens:[1,24,'Onluk kutusu','On birliği kutuya taşı. Sonra bir onluk yap.',2],
 clock:[1,18,'Saat ustası','Kısa kolu ve uzun kolu çevir. İstenen saati göster.',3],
 frog:[1,15,'Zıp zıp say','Eksik sayıya dokun. Kurbağayı zıplat.',5],
 math:[1,1,'İşlem atölyesi','İşlemin sonucunu bul.',6],
 wheel:[2,19,'Takvim çarkı','Çarkı çevir. Gelen günün veya haftanın tarihini bul.',4],
 truth:[2,2,'Doğru mu?','Kartı oku. Doğruysa evet, değilse hayır seç.',4],
 blank:[2,23,'Eksik sözcük','Cümleyi tamamlayan sözcüğü boşluğa taşı.',4],
 listen:[3,3,'Dinle ve bul','Sözcüğü dinle. Resmine dokun.',5],
 match:[3,9,'Resimli kartlar','Sözcüğü doğru resme taşı.',4],
 drum:[4,21,'Ritmi yakala','Davulları dinle. Aynı sırayla çal.',4],
 race:[5,16,'Araba','Doğru cevabı seç. Arabanı bitişe ulaştır.',6],
 shoot:[5,26,'Şut Atma','Doğru cevaba şut çek.',5],
 memory:[6,0,'Hafıza Kartları','Aynı kartları bul.',1],
 maze:[6,15,'Labirent','Yoldan ayrılmadan yıldıza ulaş.',1],
 sudoku:[6,1,'Mini Sudoku','Her satır, sütun ve kutuda birden dörde kadar her sayı bir kez olsun.',1],
 rebus:[6,20,'Resfebe','Resimle harfleri birleştir. Sözcüğü bul.',4],
 stones:[7,24,'Üç Taş','Üç taşını yan yana getir. Sonra taşlarını komşu noktalara kaydır.',1],
 colors:[6,6,'Renk sırası','Renkleri sırayla hatırla.',1]
}
const titles=[...names.slice(0,5),'Yarış Oyunları','Dikkat & Zekâ Oyunları']
const range=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[rand(a.length)],between=(a,b)=>a+rand(b-a+1)
const block=(id,html)=>`<div class="${id}">${html}</div>`
function labCards(cat){
 return `<div class="labcards">${Object.entries(labs).filter(([k,v])=>v[0]===cat).map(([k,v])=>btn(pic(v[1])+v[2],['memory','colors'].includes(k)?`go('${k}')`:`go('play','${k}')`)).join('')}</div>`
}
pages.category=j=>layout(`<h1>${titles[j]}</h1>${labCards(j)}`,'Bir oyun seç.')
function labReport(){
 let saved=db.lab||[]
 return `<details><summary>Uygulamalı etkinlikler · ${saved.length} tur</summary><p>Son oturumda tüm adımları bağımsız tamamladıysa ayçiçeği, en az yarısında bağımsızsa çiçek, diğer durumlarda filiz görünür. Üç Taş, Dokuz Taş, Hafıza Kartları ve Renk sırası için sonuç ve tekrar sayısı gösterilir. Bu bölüm ders testlerinden bağımsızdır.</p>${Object.keys(labs).map(k=>{
 const a=saved.filter(x=>x.key===k),v=a[0];if(!v)return ''
 const meta=labs[k]
 return `<article><b>${titles[meta[0]]} · ${meta[2]}</b><p>${a.length} oturum · ${v.date}</p>${v.note||flowers[v.rank]+' '+badges[v.rank]+' · '+v.solo+'/'+v.total+' bağımsız'}<br>${v.helps} destek</article>`
 }).join('')||'Henüz oturum yok.'}</details>`
}
function mathQ(kind,k=1){
 let top=[20,50,100][k],a,b,q,n,tip
 switch(kind){
 case 0:n=between(1,top);q=`${Math.floor(n/10)} onluk ${n%10} birlik`;tip=`${n-n%10} + ${n%10}`;break
 case 1:n=between(3,top);a=between(1,n-1);q=`${a} + ${n-a}`;tip=`${n} − ${a} = ${n-a}`;break
 case 2:a=between(4,top);b=between(1,a);n=a-b;q=`${a} − ${b}`;tip=`${b} + ${n} = ${a}`;break
 case 3:a=between(2,k+3);b=between(1,6+2*k);n=a*b;q=`${a} × ${b}`;tip=Array(a).fill(b).join(' + ');break
 case 4:b=between(2,k+3);n=between(1,6+2*k);q=`${b*n} ÷ ${b}`;tip=`${b} × ${n} = ${b*n}`;break
 case 5:b=pick([2,3,4,5,10]);a=between(0,Math.floor(100/b)-4)*b;n=a+3*b;q=`${a} · ${a+b} · ${a+2*b} · ? · ${n+b}`;tip=`${a+2*b} ⟶ +${b} ⟶ ${n}`;break
 }
 let options=mix(range(17).map(i=>i+n-8).filter(v=>v>=0&&v<=100&&v!==n)).slice(0,k+1)
 return {q,a:String(n),choices:mix([n,...options]).map(String),tip}
}
function readParts(t){return clips[t]?[t]:String(t).replace(/([+])(?=\d)/g,'$1 ').split(/\s+/).filter(w=>clips[w])}
let S,drag
const levelsForLab=k=>[5,6,7].includes(labs[k][0])?'Oyun':'Etkinlik'
pages.play=k=>{
 const [cat,art,title,cue,total]=labs[k]
 S={k,cat,art,title,cue,total,n:0,solo:0,helps:0,plan:mix(range(6)),bank:{},done:false}
 newRound()
}
function newRound(){
 endDrag();serial++;S.selected=null;S.quick=null;S.lock=false;S.missed=false;S.state={};S.put=null;S.action=null
 const {title,cue,n,total}=S
 layout(`<section class="panel play"><header><small>${levelsForLab(S.k)} · ${n+1} / ${total}</small><h1>${title}</h1><progress max="${total}" value="${n}"></progress></header><div id="stage"></div>${feed()}</section>`,cue)
 activities[S.k]()
 scrollTo(0,0)
}
function deal(list){
 if(!S.deck?.length)S.deck=mix(list)
 return S.deck.pop()
}
function stage(html,...cue){
 const explain={mark:'İşareti boşluğa taşı.',story:'İlk olaydan başla.',opposite:'Zıt anlamını bul.',synonym:'Eş anlamını bul.',match:'Sözcüğü resme taşı.',maze:'Yıldıza ulaş.',sudoku:'Her satır, sütun ve kutuda 1, 2, 3, 4',drum:'Dinle ve aynısını çal.',clock:'Kolları çevir.',tens:'10 küpü kutuya taşı.',stones:'Üç taşını aynı çizgide buluştur.',rebus:'Resim ve harfleri birleştir.'}
 $('stage').innerHTML=(explain[S.k]?block('instruction',explain[S.k]):'')+html
 if(cue.length){window.currentCue=cue;speak(...cue)}
}
function hintLab(text,el,voice='Tekrar deneyelim!'){
 if(S.lock)return
 S.helps++;S.missed=true
 $('msg').textContent=text;$('msg').className='guide';speak(voice,...readParts(text))
 if(el){el.classList.add('retry');later(()=>el.classList.remove('retry'),1200)}
}
function good(el,text='Harikasın!'){
 if(el){el.classList.remove('retry');el.classList.add('yes')}
 $('msg').className='ok';$('msg').textContent=text;tone(680)
}
function pass(el,note=''){
 if(S.lock||S.done)return
 S.lock=true;good(el,note||'Harikasın!');celebrate();speak(note?'Bitti':'Harikasın!')
 if(!S.missed)S.solo++
 S.n++;document.querySelector('.play progress').value=S.n
 if(S.n<S.total){later(newRound,1550);return}
 S.done=true
 const rank=S.solo===S.total?2:S.solo*2>=S.total?1:0
 ;(db.lab??=[]).unshift({key:S.k,date:date(),solo:S.solo,total:S.total,rank,helps:S.helps,note})
 if(S.cat>=5)db.games.unshift([date(),S.title,S.helps,note])
 save()
 later(()=>layout(`<section class="panel finish">${pic(22)}<h2>${S.title}</h2><h1>${note||flowers[rank]+' '+badges[rank]}</h1><div class="row">${btn('↻ Tekrar','render(route)','primary')}${btn('‹ Geri','back()')}</div></section>`,note?'Bitti':badges[rank]),1750)
}
function token(v,html,extra=''){return `<button type="button" class="token ${extra}" data-piece="${v}" onclick="tapPiece(this)">${html}</button>`}
function target(v,html,extra=''){return `<button type="button" class="drop ${extra}" data-slot="${v}" onclick="tapSlot(this)">${html}</button>`}
function tapPiece(el){
 if(S.lock)return
 if(S.quick)return S.put(el.dataset.piece,S.quick,el)
 document.querySelectorAll('.token').forEach(b=>b.classList.remove('sel'))
 S.selected=el;el.classList.add('sel');tone(510)
}
function tapSlot(el){
 if(S.lock)return
 if(!S.selected?.isConnected){$('msg').textContent='Önce bir kart seç.';return}
 dropIt(S.selected,el)
}
function dropIt(from,to){
 if(!from?.isConnected||!to?.isConnected||S.lock)return
 S.selected=null;from.classList.remove('sel');S.put(from.dataset.piece,to.dataset.slot,from,to)
}
function endDrag(){
 drag?.ghost?.remove();drag=null
 document.querySelectorAll('.over').forEach(b=>b.classList.remove('over'))
}
document.addEventListener('pointerdown',e=>{
 let el=e.target.closest('#stage .token')
 if(!el||!e.isPrimary||e.button!==0||S.lock)return
 endDrag();el.setPointerCapture(e.pointerId);drag={el,x:e.clientX,y:e.clientY,id:e.pointerId}
})
function under(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]')}
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.ghost){
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
 let clone=drag.el.cloneNode(true);clone.removeAttribute('onclick');clone.classList.add('ghost');clone.style.width=drag.el.offsetWidth+'px';document.body.append(clone);drag.ghost=clone
 }
 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
 document.querySelectorAll('.over').forEach(b=>b.classList.remove('over'));under(e)?.classList.add('over')
})
document.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const {el,ghost}=drag;endDrag()
 if(ghost){let slot=under(e);const ignore=ev=>ev.stopImmediatePropagation();el.addEventListener('click',ignore,true);setTimeout(()=>el.removeEventListener('click',ignore,true),100);if(slot)dropIt(el,slot)}
})
document.addEventListener('pointercancel',endDrag)
function options(list,answer,tip,hit,format=x=>x){
 S.answer=String(answer);S.options=list
 S.action=(i,el)=>{
 if(S.lock)return
 if(String(list[i])!==S.answer)return hintLab(tip,el)
 if(hit)hit(el);else pass(el)
 }
 return block('opts',list.map((x,i)=>btn(format(x),`S.action(${i},this)`)).join(''))
}
function alternatives(bank,a){return mix([a,...mix(uniq(bank.filter(v=>v!==a))).slice(0,2)])}
const activities={}


const food=['apple','bread','milk','banana','cheese','water']
const foodTR=['Elma','Ekmek','Süt','Muz','Peynir','Su']
activities.market=()=>{
 const change=S.n%2===1,price=change?S.last:between(6+S.n*3,18+S.n*5),pay=price<20?20:50
 if(!change){S.last=price;S.product=deal(range(6))}
 const goal=change?pay-price:price,coins=[1,5,10,20,50],cash=[]
 S.quick='tray';S.answer=goal
 const cue=change?'Para üstünü tezgâha koy.':S.cue
 stage(`<div class="product">${pic(9+S.product)}<div>${foodTR[S.product]} · ${price} ₺<small>${change?`Ödenen ${pay} ₺ · Para üstü?`:'Fiyatı kadar öde'}</small></div></div>${target('tray','<div id="coins"></div><b id="sum">0 ₺</b>','tray')}<div class="wallet">${coins.map(v=>token(v,v+' ₺',v===1?'coin':'noteMoney')).join('')}</div><div class="row">${btn('↶ Geri al','S.undo()')}${btn(change?'Üstünü ver':'Öde','S.check(this)','primary')}</div>`,cue,...(change?[String(pay),'−']:[]),String(price),'lira')
 const total=()=>cash.reduce((x,y)=>x+y,0)
 function update(){$('coins').innerHTML=cash.map(x=>`<b class="${x===1?'coin':'noteMoney'}">${x} ₺</b>`).join('');$('sum').textContent=total()+' ₺'}
 S.put=(v)=>{if(total()+Number(v)>100||cash.length>=14)return hintLab('Daha büyük bir para seç ya da geri al.');cash.push(Number(v));tone(500);update()}
 S.undo=()=>{if(!S.lock){cash.pop();update()}}
 S.check=el=>{if(total()===goal)return pass(el)
 const diff=goal-total();hintLab((change?pay+' − '+price+' = '+goal+' ₺ · ':'')+(diff>0?diff+' ₺ daha ekle.':-diff+' ₺ fazla. Geri al.'),el)}
}
activities.tens=()=>{
 const count=deal(range(6).map(i=>10+i));let filled=0;S.quick='box'
 stage(`<h2>${count} birlik</h2>${target('box','<div class="slots">'+range(10).map(i=>`<span id="dot${i}"></span>`).join('')+'</div><span id="count">0 / 10</span>','tenbox')}<div class="pool">${range(count).map(i=>token(i,pic(24),'cube')).join('')}</div>${btn('1 onluk yap','S.check(this)','primary')}`,S.cue)
 document.querySelectorAll('.cube').forEach((el,j)=>el.setAttribute('aria-label','Küp '+(j+1)));S.put=(v,to,el)=>{if(filled>=10){$('msg').textContent='Şimdi 1 onluk yap.';return}
 el.disabled=true;el.classList.add('hidden');$('dot'+filled).innerHTML=pic(24);filled++;$('count').textContent=filled+' / 10';tone(310+filled*35)}
 S.check=el=>{if(filled!==10)return hintLab(`${10-filled} birlik daha taşı. ${filled} + ${10-filled} = 10`,el)
 document.querySelector('.tenbox').innerHTML=`<div class="bundle">${Array(10).fill('<span></span>').join('')}</div>1 onluk + ${count-10} birlik`;pass(el)}
}
activities.clock=()=>{
 const goal=deal(range(24).map(i=>i*30)),fmt=x=>String(Math.floor(x/60)||12).padStart(2,'0')+':'+String(x%60).padStart(2,'0')
 let h=(Math.floor(goal/60)+between(1,10))%12,m=goal%60?0:30,hand='h',dragId
 S.answer=goal
 stage(`<div class="timeGoal">${fmt(goal)}</div><div id="dial" aria-label="Saat kadranı">${range(12).map(i=>`<span style="left:${50+41*Math.sin(i*Math.PI/6)}%;top:${50-41*Math.cos(i*Math.PI/6)}%">${i||12}</span>`).join('')}<div class="hand" id="h"></div><div class="hand" id="m"></div><div class="pin"></div></div><div class="clocktools">${['h','m'].map((v,i)=>block('row',btn('−',`S.turn('${v}',-1)`)+btn(i?'Yelkovan':'Akrep',`S.select('${v}')`,'select'+v)+btn('+',`S.turn('${v}',1)`))).join('')}</div>${btn('Kontrol et','S.check(this)','primary')}`,S.cue,String(Math.floor(goal/60)||12),goal%60?'buçuk':'')
 function paint(){
 $('h').style.transform=`rotate(${h*30+m/2}deg)`;$('m').style.transform=`rotate(${m*6}deg)`
 for(let v of ['h','m'])document.querySelector('.select'+v).classList.toggle('sel',v===hand)
 }
 S.select=v=>{hand=v;paint()}
 S.turn=(v,d)=>{if(S.lock)return;hand=v;if(v==='h')h=(h+12+d)%12;else m=(m+60+d*5)%60;paint();tone(450)}
 function set(e){
 let r=$('dial').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
 if(Math.hypot(dx,dy)<16)return
 let t=(Math.atan2(dx,-dy)*6/Math.PI+12)%12
 if(hand==='m')m=(Math.round(t)%12)*5;else h=(Math.round(t-m/60+0.025)+12)%12
 paint()
 }
 const dial=$('dial')
 dial.onpointerdown=e=>{if(S.lock||!e.isPrimary)return;dragId=e.pointerId;if(e.target.classList.contains('hand'))hand=e.target.id;dial.setPointerCapture(dragId);set(e)}
 dial.onpointermove=e=>{if(e.pointerId===dragId)set(e)}
 dial.onlostpointercapture=()=>dragId=null
 S.check=el=>{if(h*60+m===goal)return pass(el)
 const mark=goal%60?6:12
 hintLab(`Kısa kol ${Math.floor(goal/60)||12}${mark===6?' ile '+((Math.floor(goal/60)+1)%12||12)+' arasında':''} · Uzun kol ${mark} üzerinde.`,el)}
 paint()
}
activities.frog=()=>{
 let {q,a,choices,tip}=mathQ(5,1);while(S.bank[q])({q,a,choices,tip}=mathQ(5,1));S.bank[q]=true
 let values=q.split(' · ')
 stage(`<div class="pond"><div id="frog">${pic(15)}</div>${values.map(v=>`<b>${v}</b>`).join('')}</div>`+options(choices,a,tip,el=>{
 $('frog').classList.add('jump');document.querySelectorAll('.pond b')[3].textContent=a;pass(el)
 }),S.cue,...readParts(q))
}
function arithmetic(){
 const q=mathQ(S.plan[S.n],S.k==='math'?2:1),{a,choices,tip}=q
 let scene=S.k==='race'?`<div class="track"><div id="car" style="left:${S.n*14}%">${pic(16)}</div></div>`:S.k==='shoot'?'<div class="goal"><span id="ball">⚽</span></div>':''
 stage(scene+block('task',q.q)+options(choices,a,tip,el=>{
 if($('car'))$('car').style.left=((S.n+1)*14)+'%'
 if($('ball'))$('ball').classList.add('goalIn')
 pass(el)
 }),S.cue,...readParts(q.q))
}
activities.race=activities.shoot=activities.math=arithmetic
function fill(sentence,choices,a,tip){
 const [before,after]=sentence.split('_');S.answer=a;S.quick='gap'
 stage(`<div class="sentence">${before}${target('gap','…')}${after||''}</div><div class="pieces">${mix(choices).map((v,i)=>token(v,v)).join('')}</div>`,S.cue,before.trim())
 S.put=(v,to,el)=>{if(v!==a)return hintLab(tip,el);document.querySelector('.drop').textContent=a;pass(el)}
}
const marks=[['Bugün günlerden ne_','?','Bir soru soruyor.'],['Yaşasın_','!','Sevinç bildiriyor.'],['Okula gittim_','.','Bir bilgi veriyor.'],['Çantamda kalem_ silgi ve kitap var.',',','Listeyi ayır.'],['Kaç yaşındasın_','?','Cevap bekliyor.'],['Eyvah_','!','Güçlü bir duygu.'],['Kitabımı bitirdim_','.','Cümle tamamlandı.']]
activities.mark=()=>{let [q,a,h]=deal(marks);fill(q,['.','?','!',','],a,h)}
const stories=[['Tohum ektim','Filiz çıktı','Çiçek açtı'],['Hamur yoğurdum','Ekmeği pişirdim','Ekmeği dilimledim'],['Uyandım','Giyindim','Okula gittim'],['Mektup yazdım','Zarfa koydum','Postaya verdim'],['Elmayı yıkadım','Elmayı soydum','Kabuğu attım']]
activities.story=()=>{
 let steps=deal(stories),n=0,order=mix(range(3));if(order.join('')==='012')order.reverse()
 S.answer=steps
 stage(`<div class="story">${range(3).map(i=>target(i,(i+1)+' · …')).join('')}</div><div class="pieces">${order.map(i=>token(i,steps[i])).join('')}</div>`,S.cue,...order.map(i=>steps[i]))
 S.put=(v,to,el,dest)=>{if(+v!==n||+to!==n)return hintLab(`${n+1}. kutu → ${steps[n]}`,el)
 dest.textContent=(n+1)+' · '+steps[n];el.disabled=dest.disabled=true;good(dest);if(++n===3)pass(dest)}
}
const opposite=[['uzun','kısa'],['büyük','küçük'],['açık','kapalı'],['hızlı','yavaş'],['sıcak','soğuk'],['gece','gündüz']]
const synonym=[['okul','mektep'],['öğretmen','muallim'],['cevap','yanıt'],['yıl','sene'],['beyaz','ak'],['siyah','kara'],['öykü','hikâye']]
function pairing(){
 const en=S.k==='match',pool=en?food.map((f,i)=>[f,i]):S.k==='opposite'?opposite:synonym
 let [q,a]=deal(pool),list=alternatives(pool.map(p=>p[1]),a)
 S.answer=a
 stage(block('pieces',token('word',q))+block('opts',list.map(v=>target(v,en?pic(v+9):v)).join('')),S.cue,q)
 if(en)document.querySelectorAll('.opts button').forEach((el,j)=>el.setAttribute('aria-label',foodTR[list[j]]));S.put=(v,to,el,dest)=>{if(String(a)!==to)return hintLab(q+' → '+(en?foodTR[a]:a),dest);pass(dest)}
}
activities.synonym=activities.opposite=activities.match=pairing
activities.listen=()=>{
 const i=deal(range(6)),arr=alternatives(range(6),i)
 stage(btn('◖))  '+(db.volume?'Dinle':food[i]),`speak('${food[i]}')`,'primary')+options(arr,i,food[i]+' → '+foodTR[i],null,v=>pic(9+v)),S.cue,food[i])
 if(!sound)$('msg').textContent=food[i];document.querySelectorAll('.opts button').forEach((el,j)=>el.setAttribute('aria-label',foodTR[arr[j]]))
}


const dates=[['Çocuk Bayramı','23 Nisan'],['Cumhuriyet Bayramı','29 Ekim'],['Atatürk Haftası','10–16 Kasım'],['Orman Haftası','21–26 Mart'],['Müzeler Haftası','18–24 Mayıs'],['Bilim ve Teknoloji Haftası','8–14 Mart'],['Zafer Bayramı','30 Ağustos'],['Gençlik ve Spor Bayramı','19 Mayıs']]
activities.wheel=()=>{
 const index=deal(range(8)),[title,a]=dates[index],choices=alternatives(dates.map(p=>p[1]),a)
 stage(`<div class="wheelbox"><div id="wheel">${range(8).map(i=>`<b style="transform:rotate(${45*i}deg) translateY(-87px)">${i+1}</b>`).join('')}</div></div><div id="wheelq">${btn('Çevir ↻','S.spin(this)','primary')}</div>`)
 S.spin=el=>{el.disabled=true;$('wheel').style.transform=`rotate(${1080-index*45}deg)`;range(8).forEach(i=>tone(320+i*40,i*.16))
 later(()=>{$('wheelq').innerHTML=`<h2>${index+1} · ${title}</h2>`+options(choices,a,`Takvim → ${a}`);window.currentCue=[title,...choices];repeatCue()},1600)}
}
const facts=[['Musluğu kapatmak suyu korur.',true,'Damlayan suyu düşün.'],['Şifremi herkese söylerim.',false,'Şifre özel bilgidir.'],['Söz almak için el kaldırırım.',true,'Herkesin konuşma sırası var.'],['Boş odada ışığı açık bırakırım.',false,'Elektriği koruyalım.'],['Ev adresim özel bilgidir.',true,'Adresini yabancılarla paylaşma.'],['Sırada arkadaşlarımı iterim.',false,'Sıramızı bekleyelim.']]
activities.truth=()=>{
 let [q,v,tip]=deal(facts)
 stage(block('task',q)+options(mix(['Evet','Hayır']),v?'Evet':'Hayır',tip),S.cue,q)
}
const blanks=[['Yön bulmak için _ kullanırım.','pusula'],['Lambayı kapatıp _ tasarrufu yaparım.','elektrik'],['Yemekten önce _ yıkarım.','ellerimi'],['Diş fırçalarken _ kapatırım.','musluğu'],['Hastaya _ derim.','geçmiş olsun'],['Yemek yiyene _ derim.','afiyet olsun']]
activities.blank=()=>{let [q,a]=deal(blanks);fill(q,alternatives(blanks.map(v=>v[1]),a),a,'Aradığın sözcük → '+a)}
activities.drum=()=>{
 let seqs=range(S.n+2).map(()=>rand(3)),n,playing=false
 S.answer=seqs
 stage(`<div class="drums">${['Bum','Tak','Tin'].map((s,i)=>btn(pic(21)+s,`S.hit(${i},this)`)).join('')}</div>${btn('↻ Dinle','S.again()')}`)
 let drums=document.querySelectorAll('.drums button')
 function beat(i){tone([185,370,740][i]);drums[i].classList.add('lit');later(()=>drums[i].classList.remove('lit'),350)}
 S.again=()=>{
 if(playing||S.lock)return
 playing=true;n=0;$('msg').textContent='Dinle…';seqs.forEach((v,i)=>later(()=>beat(v),500+i*680))
 later(()=>{playing=false;$('msg').textContent='Sıra sende!'},500+seqs.length*680)}
 S.hit=(i,el)=>{if(playing||S.lock)return;beat(i)
 if(seqs[n]!==i){hintLab('Bir kez daha dinle.',el);playing=true;later(()=>{playing=false;S.again()},1400);return}
 if(++n===seqs.length)pass(el)}
 playing=true;later(()=>{playing=false;S.again()},S.n?800:3900)
}
const rebuses=[['',9,'s','elmas','Elma + s'],['',14,'luk','suluk','Su + luk'],['',10,'çi','ekmekçi','Ekmek + çi'],['',11,'çü','sütçü','Süt + çü'],['',13,'ci','peynirci','Peynir + ci'],['',21,'cu','davulcu','Davul + cu'],['',23,'lik','kalemlik','Kalem + lik']]
activities.rebus=()=>{
 let [,img,suf,a,tip]=deal(rebuses)
 let arr=alternatives(['elmas','suluk','ekmekçi','sütçü','peynirci','davulcu','kalemlik'],a)
 stage(`<div class="product">${pic(img)} + ${suf}</div>`+options(arr,a,tip),S.cue,...arr)
}
activities.maze=()=>{
 let grid=Array(49).fill(false),pos=0
 function visit(v){
 grid[v]=true
 for(let d of mix([2,-2,14,-14])){
 let u=v+d
 if(u<0||u>=49||grid[u]||Math.abs(u%7-v%7)>2)continue
 grid[v+d/2]=true;visit(u)
 }}
 visit(0)
 stage(`<div class="maze">${grid.map((open,i)=>open?`<button id="cell${i}" aria-label="${Math.floor(i/7)+1}. satır ${i%7+1}. sütun" onclick="S.move(${i})"></button>`:'<span></span>').join('')}</div><div class="arrows">${[-1,-7,7,1].map((d,i)=>btn(['←','↑','↓','→'][i],`S.step(${d})`)).join('')}</div>`,S.cue)
 function draw(){$('cell'+pos).innerHTML=pic(15);$('cell'+pos).classList.add('here');if(pos!==48)$('cell48').innerHTML=pic(22)}
 S.step=d=>S.move(pos+d)
 S.grid=grid
 S.move=u=>{
 if(S.lock||u===pos)return
 if(!grid[u]||Math.abs(u%7-pos%7)+Math.abs(Math.floor(u/7)-Math.floor(pos/7))!==1){
 hintLab('Aydınlık yolda bir kare ilerle.',$('cell'+pos));return}
 let el=$('cell'+pos);el.innerHTML='';el.classList.remove('here');el.classList.add('visited')
 pos=u;draw();tone(420);if(u===48)pass($('cell48'))
 }
 draw()
}
document.addEventListener('keydown',e=>{
 if(route[0]!=='play'||S.k!=='maze'||$('pause').open)return
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
 if(d){e.preventDefault();S.step(d)}
})
activities.sudoku=()=>{
 const perm=()=>mix([0,2]).flatMap(i=>mix([i,i+1])),cols=perm(),digits=mix([1,2,3,4])
 const full=perm().flatMap(r=>cols.map(c=>digits[(r*2+Math.floor(r/2)+c)%4]))
 const holes=mix(range(4)).map((c,r)=>r*4+c)
 // One extra gap in a row with a uniquely determined partner column.
 for(let row of mix(range(4)).slice(0,2)){
 const free=range(4).filter(c=>!holes.includes(row*4+c)&&!holes.slice(4).some(x=>x%4===c)&&full[row*4+c]!==full[holes[row===0?1:0]])
 if(free.length){
 const candidate=row*4+pick(free),unresolved=new Set([...holes,candidate])
 while(unresolved.size){
 const available=[...unresolved].find(i=>range(16).filter(j=>unresolved.has(j)&&j%4===i%4).length===1||range(16).filter(j=>unresolved.has(j)&&Math.floor(j/4)===Math.floor(i/4)).length===1)
 if(available===undefined)break
 unresolved.delete(available)
 }
 if(!unresolved.size)holes.push(candidate)
 }
 }
 let active=holes[0],left=new Set(holes)
 S.full=full;S.left=left
 stage(block('sudoku',full.map((v,i)=>holes.includes(i)?target(i,'·','empty'):`<span>${v}</span>`).join(''))+block('pieces',digits.map(v=>token(v,v)).join('')),S.cue)
 let cells=document.querySelector('.sudoku').children
 S.focusCell=i=>{if(!left.has(i))return;active=i;for(let b of cells)b.classList.remove('sel');cells[i].classList.add('sel')}
 for(let i of left)cells[i].onclick=()=>S.focusCell(i)
 S.quick=String(active)
 S.put=(v,to,el,dest)=>{
 let i=dest?+to:active
 if(!left.has(i))return
 S.focusCell(i)
 if(+v!==full[i]){hintLab('Satıra, sütuna ve kalın çizgili kutuya bak. Buraya '+full[i]+' gelir.',el);return}
 cells[i].textContent=v;cells[i].disabled=true;good(cells[i]);left.delete(i)
 if(!left.size)pass(cells[i]);else S.focusCell([...left][0])
 }
 S.focusCell(active)
}
const lines3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
activities.stones=()=>{
 let board=Array(9).fill(0),sel=-1,bot=false,turn=0
 const win=(b,p)=>lines3.find(l=>l.every(i=>b[i]===p))
 function moves(b,p){
 let free=range(9).filter(i=>!b[i]),own=range(9).filter(i=>b[i]===p)
 if(own.length<3)return free.map(i=>[-1,i])
 return own.flatMap(i=>free.filter(j=>lines3.some(l=>l.includes(i)&&l.includes(j)&&Math.abs(l.indexOf(i)-l.indexOf(j))===1)).map(j=>[i,j]))
 }
 const play=(b,[from,to],p)=>{let c=b.slice();if(from!==-1)c[from]=0;c[to]=p;return c}
 stage(`<div class="legend">● Sen　<span>◆ Piko</span></div>${block('stones',range(9).map(i=>btn('·',`S.place(${i})`)).join(''))}<p id="turn"></p>`,S.cue)
 let cells=document.querySelector('.stones').children;S.board=()=>board
 function show(){
 board.forEach((p,i)=>{cells[i].className='p'+p+(sel===i?' sel':'');cells[i].textContent=['·','●','◆'][p];cells[i].setAttribute('aria-label',(i+1)+' '+['boş','sen','Piko'][p])})
 $('turn').textContent=bot?'Piko düşünüyor…':turn<6?'Boş yere taş koy.':sel<0?'Mavi taşını seç.':'Komşu boş noktayı seç.'
 }
 function move(m,p){
 board=play(board,m,p);turn++;sel=-1;bot=p===1;show();tone(p===1?580:390)
 let l=win(board,p)
 if(l){l.forEach(i=>cells[i].classList.add('yes'));return pass(null,p===1?'Üç taşı dizdin!':'Piko üç taşı dizdi.')}
 const available=moves(board,3-p)
 if(turn>=40||!available.length)return pass(null,'Berabere!')
 if(bot)later(()=>{
 const opts=mix(available),best=opts.find(m=>win(play(board,m,2),2))
 const safe=opts.filter(m=>{const b=play(board,m,2);return !moves(b,1).some(t=>win(play(b,t,1),1))})
 move(best||pick(safe.length&&rand(3)?safe:opts),2)
 },730)
 }
 S.place=i=>{
 if(bot||S.lock)return
 if(turn>=6&&board[i]===1){sel=i;show();return}
 const m=moves(board,1).find(([a,b])=>a===sel&&b===i)
 if(!m)return hintLab(turn<6?'Boş noktayı bul.':'Kendi taşını ve yanındaki boş noktayı seç.',cells[i])
 move(m,1)}
 show()
}


window.labsReady=true
