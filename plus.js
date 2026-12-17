
const mathOrder=[
 ['Cisimler ve Şekiller',8,29],['Sıvı Ölçme',30],['Doğal Sayılar',9],['Ritmik Sayma ve Örüntü',31],['Toplama',32],['Çıkarma',33],['Çarpma',34],['Bölme',35],['Eşitlik ve Problemler',36,10,11],['Kesirler',37],['Paralarımız',38],['Zaman Ölçme',12],['Uzunluk ve Kütle',39],['Yön Bulma ve Simetri',13,40],['Veri, Tablo ve Grafik',41,14]
]
const labPlus={
 sprint:[5,29,'Yarış','Büyük sayıyı seç. Roketi yıldızlara ulaştır.',5],
 cup:[5,7,'Futbol Yarışması','Eksik sayıyı bul. Takımını kupaya taşı.',5],
 tug:[5,27,'Halat Çekme','Küçük sayıyı seç. Halatı kendi tarafına çek.',5],
 logic:[6,54,'Mantık Bulmacaları','Diğerlerinden farklı olan resmi bul.',4],
 puzzle:[6,20,'Yapboz','İki parçaya dokun. Yerlerini değiştirerek resmi tamamla.',2],
 slide:[6,24,'Kaydır Diz','Boş kareye komşu sayıyı kaydır. Sayıları sıraya diz.',1],
 beads:[6,30,'Boncuk Dizme','Örüntüyü devam ettiren boncuğu seç.',4],
 robot:[7,25,'Robo ile Yönler','Okları kullan. Robotu anahtara götür.',3],
 nine:[7,31,'Dokuz Taş','Taşını boş noktaya koy. Üç taşı bir çizgide buluştur.',1],
 map:[7,32,'Şehir Bulma','Haritadaki işaretli şehri bul.',5]
}
Object.assign(labs,labPlus)
titles.push('Diğer Oyunlar')
pages.home=()=>{
 const ids=[1,0,2,3,4,5,6,7]
 layout(`<section class="hero">${pic()}<div><b>2. SINIF</b><h1>Neyi keşfedelim?</h1></div></section><div class="grid homegrid">${ids.map(i=>tile(i,i<5?`go('subject',${i})`:["go('games')","go('polls')","go('tests')"][i-5])).join('')}</div>`,'Neyi keşfedelim?')
 document.querySelectorAll('.tile').forEach((el,i)=>el.onfocus=()=>speak(names[ids[i]]))
}
const artMath=[1,49,24,15,9,10,11,13,51,50,17,18,52,55,22]
function topic(text,fn,i,icon){return btn(`${icon!=null?pic(icon):'<span>'+i+'</span>'}<strong>${text}</strong>›`,fn,'unit')}
pages.subject=s=>{
 const rows=s===1?mathOrder.map(([t,i,...rest],k)=>topic(t+(rank(i)>=0?' '+flowers[rank(i)]:''),rest.length?`go('topic',${k})`:`go('lesson',${i})`,k+1,artMath[k])):D.map((d,i)=>d.s===s&&i<42?topic(d.t+' '+(flowers[rank(i)]||(unit(i).seen?'✓':'')),`go('lesson',${i})`,D.slice(0,i+1).filter(x=>x.s===s).length):'').filter(Boolean)
 layout(`<h1>${names[s]}</h1><div class="panel subjects">${s===0?topic('Dil Bilgisi',"go('grammar')",0,56):''}<div class="topicgrid">${rows.join('')}</div>${s===2?topic('Belirli Gün ve Haftalar',"go('play','wheel')",0,19):''}${topic(s===3?'General Review':'Genel Değerlendirme',`go('quiz',-1,1,${s})`,0,7)}</div><h2>Uygulamalar</h2>${labCards(s)}`,names[s],'Bir konu seç.')
 document.querySelectorAll('.unit').forEach(b=>b.onfocus=()=>speak(b.querySelector('strong').textContent.replace(/[🌱🌷🌻✓]/gu,'').trim()))
}
pages.topic=k=>{let [t,...list]=mathOrder[k];layout(`<h1>${t}</h1><div class="panel">${list.map((i,j)=>topic(D[i].g,`go('lesson',${i})`,j+1)).join('')}</div>`,t,'Bir konu seç.')}
const oldLesson=pages.lesson
pages.lesson=i=>{
 oldLesson(i)
 let html='',link={7:'mark',9:'tens',12:'clock',31:'frog',38:'market',18:'wheel',27:'drum'}[i]||simFor[i]
 if(i<8)html=btn('Kitap ve şiir',`go('reading',${i})`,'primary')+' '+btn('Cümleyi kur',`go('sentence',${i})`)+' '+btn('Olay sırası',"go('play','story')")
 if(i>=21&&i<=26)html=btn('Dinle ve bul',`go('words',${i-21})`,'primary')
 const actions=document.querySelector('.panel .row')
 actions.insertAdjacentHTML('beforeend',btn('Yarış',`go('pickrace',${i})`,'raceBtn'))
 if(link)html+=btn(labs[link][2],`go('play','${link}')`)
 if(html)app.insertAdjacentHTML('beforeend',block('row',html))
}
function miniRecord(i,kind,n,total){
 const r=n===total?2:n*2>=total?1:0
 ;(db.extras??=[]).unshift({i,kind,n,total,r,date:date()});save()
 layout(`<div class="panel finish">${pic(22)}<h1>${flowers[r]} ${badges[r]}</h1><div class="row">${btn('↻ Tekrar','render(route)')}${btn('Oyna',`replace('levels',${i})`,'primary')}</div></div>`,badges[r])
}
function extraReport(){return `<details><summary>Okuma ve İngilizce · ${db.extras?.length||0}</summary><p>Tümü bağımsızsa ayçiçeği, en az yarısı bağımsızsa çiçek, diğer turlarda filiz.</p>${(db.extras||[]).map(v=>`<article>${v.date} · ${D[v.i].t} · ${v.kind} · ${flowers[v.r]} ${v.n}/${v.total} bağımsız</article>`).join('')}</details>`}
let mini
pages.reading=i=>{
 const [t,text,poem]=readings[i]
 layout(`<div class="panel reader"><h1>${t}</h1>${btn('▶ Öykü',`speak(...readings[${i}].slice(0,2))`)}<p>${text}</p>${btn('▶ Şiir',`speak(readings[${i}][2])`)}<p class="poem">${poem}</p>${btn('Anladım  ›',`go('mini',${i})`,'primary')}</div>`,t,text)
}
pages.words=i=>{
 layout(`<section class="panel"><h2>${D[i+21].t}</h2><div class="vocab">${english[i].map(([x,tr,v],j)=>btn(`${illustrate(v)}<b>${x}</b><small>${tr}</small>`,`speak(...english[${i}][${j}].slice(0,2))`)).join('')}</div><div class="row">${btn('Dinle ve bul  ›',`go('mini',${i+21})`,'primary')}${btn('Resimli eşleştirme',`go('wordmatch',${i})`)}</div></section>`,'Dinle ve seç.',...english[i].flatMap(v=>v.slice(0,2)))
}
function illustrate(v){return v===undefined?'':typeof v==='string'?`<span class="paint" style="background:${v}"></span>`:pic(v)}
pages.mini=i=>{
 let lang=i>=21,bank=lang?mix(english[i-21].slice(0,4)):range(3).map(j=>readings[i].slice(3+4*j,7+4*j))
 let n=0,solo=0
 function step(){
  if(n===bank.length)return miniRecord(i,lang?'Dinleme':'Okuduğunu anlama',solo,n)
  let [q,a,...rest]=bank[n],opts=lang?mix(english[i-21].slice(0,4)):mix([a,...rest]),miss=false,locked=false
  layout(`<section class="panel"><small>${n+1} / ${bank.length}</small>${lang?btn(db.volume?'▶ Dinle':q,'repeatCue()','primary'):`<h2>${q}</h2>`}<div class="vocab">${opts.map((v,j)=>btn(lang?illustrate(v[2]):v,`mini(${j},this)`)).join('')}</div>${feed()}${!lang?`<details><summary>Öyküye bak</summary>${readings[i][1]}</details>`:''}</section>`,...(lang?['Dinle ve seç.',q]:[q,...opts]))
  if(lang)document.querySelectorAll('.vocab button').forEach((el,j)=>el.setAttribute('aria-label',opts[j][1]))
  mini=(j,el)=>{if(locked)return
   if((lang?opts[j][1]:opts[j])!==a){miss=true;el.classList.add('retry');$('msg').textContent='Tekrar deneyelim! '+(lang?q+' → '+a:readings[i][1]);speak('Tekrar deneyelim!',lang?q:readings[i][1]);return}
   locked=true;if(!miss)solo++;good(el);celebrate();speak('Harikasın!');n++;later(step,1450)}
 }
 step()
}
function expandedQ(j,k,n){
 const op=({31:5,32:1,33:2,34:3,35:4,38:2})[j]
 if(op!=null){let r=mathQ(op,k);if(j===38){let [x,y]=r.q.split(' − ');r.q=`${x} ₺ verdim. Fiyat ${y} ₺. Para üstü?`;r.said=[x,'lira','−',y,'lira']}return r}
 if(j===36||j===41||j===30){
  const a=between(1,4+k*2),b=between(1,6+k*2),c=a+b
  const bank=Array.from({length:c+4},(_,i)=>String(i)).filter(v=>+v!==b)
  let q=`${a} + ? = ${c}`,tip=`${c} − ${a} = ${b}`,visual='',said=[String(a),'+','kaç','eşittir',String(c)]
  if(j===36&&n%2){q=`${c} taşım vardı. ${a} taş verdim. Kaç kaldı?`;said=[String(c),'taşım vardı',String(a),'taş verdim. Kaç kaldı?']}
  if(j===41||j===30){
   const water=j===30
   q=water?'Kaç bardak fazla?':'Oy farkı kaç?'
   visual=block('plot',[c,a].map((x,i)=>`<div>${pic(water?49:i?9:12)}<span style="width:${x/19*66}%"></span><b>${x}</b></div>`).join(''))
   said=[q,String(c),String(a)]
  }
  return {q,said,a:String(b),choices:mix([String(b),...mix(bank).slice(0,k+1)]),tip,visual}
 }
}


function competition(){
 const k=S.k,n=S.n
 let numbers=mix(range(99)).slice(0,3).map(v=>v+1)
 let q=k==='sprint'?'En büyük?':'En küçük?',a=k==='sprint'?Math.max(...numbers):Math.min(...numbers)
 let tip=numbers.slice().sort((x,y)=>x-y).join(' < ')
 if(k==='cup'){const r=expandedQ(36,1,0);q=r.q;a=r.a;numbers=r.choices;tip=r.tip}
 const scene=k==='cup'?block('cups',range(5).map(i=>`<span class="${i<n?'won':''}">${pic(26)}</span>`).join('')):`<div class="course ${k}">${k==='tug'?pic(8)+'<span></span>'+pic(25):pic(22)}<b id="runner" style="left:${k==='tug'?48-7*n:16*n}%">${pic(k==='tug'?27:29)}</b></div>`
 stage(scene+block('task',q)+options(numbers,a,tip,el=>{
 if(k==='cup')document.querySelectorAll('.cups span')[n].classList.add('won')
 else $('runner').style.left=(k==='tug'?48-7*(n+1):16*(n+1))+'%'
 pass(el)
 }),S.cue,...readParts(q),...numbers.map(String))
}
activities.cup=activities.sprint=activities.tug=competition
activities.logic=()=>{
 const groups=[[9,10,11,12,13,14],[45,46,47,55],[37,38,39,40],[23,35,0,52]]
 const selected=deal(range(4)),other=pick(groups.filter((_,i)=>i!==selected)),odd=pick(other)
 stage(block('task','Hangisi farklı?')+options(mix([...mix(groups[selected]).slice(0,3),odd]),odd,['Üçü yiyecek veya içecek.','Üçü hayvan.','Üçü vücudumuzun parçası.','Üçü okul eşyası.'][selected],null,v=>pic(v)),S.cue)
}
activities.beads=()=>{
 const beads=mix(['●','▲','◆','★']),cols=['#2858ba','#a44b10','#166a46','#8428ae'],pattern=[[0,1],[0,0,1],[0,1,2],[0,1,1,2]][S.n]
 const seq=range(pattern.length*2+1).map(i=>pattern[i%pattern.length]),a=seq.at(-1)
 const bead=i=>`<span class="bead" style="background:${cols[i]}">${beads[i]}</span>`
 let count=0
 function show(){
 const current=pattern[count%pattern.length]
 stage(block('necklace',seq.slice(0,-1).map(bead).join('')+pattern.slice(0,count).map(bead).join('')+' ?')+options(mix(range(4)),current,pattern.map(x=>beads[x]).join(' ')+' → '+beads[current],el=>{if(++count===pattern.length)pass(el);else{tone(550);show()}},bead),S.cue)
 }
 show()
}
activities.puzzle=()=>{
 let dim=2,img=deal([25,45,15,29,55,8]),parts=mix(range(4)),sel=-1
 if(parts.every((v,i)=>i===v))parts.reverse()
 stage(`<div class="puzzlewrap"><div class="jigsaw"></div>${pic(img)}</div>`,S.cue)
 const board=document.querySelector('.jigsaw')
 function paint(){board.innerHTML=parts.map((p,i)=>`<button aria-label="Parça ${i+1}" onclick="S.swap(${i})" class="${sel===i?'sel':''}"><span style="left:${-(p%dim)*100}%;top:${-Math.floor(p/dim)*100}%">${pic(img)}</span></button>`).join('')}
 S.swap=i=>{if(S.lock)return;if(sel===-1)sel=i;else{[parts[sel],parts[i]]=[parts[i],parts[sel]];sel=-1;tone(480)}paint()
 if(parts.every((v,i)=>i===v))pass(board);else board.children[i].focus({preventScroll:true})}
 S.parts=parts;paint()
}
const near=(a,b,d)=>Math.abs(a%d-b%d)+Math.abs(Math.floor(a/d)-Math.floor(b/d))===1
activities.slide=()=>{
 let cells=[1,2,3,4,5,6,7,8,0],historyMoves=[]
 function move(i){const p=cells.indexOf(0);[cells[i],cells[p]]=[cells[p],cells[i]]}
 do{
 for(let i=0;i<9;i++){
 let z=cells.indexOf(0),to=pick(range(9).filter(x=>near(z,x,3)&&historyMoves.at(-1)!==x))
 move(to);historyMoves.push(z)
 }}while(cells.join('')==='123456780')
 stage('<div class="sliding"></div>'+btn('↶ Bir adım','S.undo()'),S.cue)
 const b=document.querySelector('.sliding')
 function paint(){b.innerHTML=cells.map((v,i)=>v?btn(v,`S.slide(${i})`,v===i+1?'aligned':''):'<span></span>').join('')
 if(cells.join('')==='123456780')pass(b)}
 S.slide=i=>{if(S.lock)return;let z=cells.indexOf(0);if(!near(i,z,3))return hintLab('Boşluğun yanındaki taşı seç.',b.children[i])
 historyMoves.push(z);move(i);tone(490);paint()}
 S.undo=()=>{if(S.lock||!historyMoves.length)return;S.missed=true;S.helps++;move(historyMoves.pop());paint()}
 paint()
}
activities.robot=()=>{
 const path=pick([[0,1,2,6,10,11,15],[0,4,8,9,10,14,15],[0,1,5,9,13,14,15],[0,4,5,6,7,11,15]]),flip=rand(2)
 const road=path.map(v=>flip?v%4*4+Math.floor(v/4):v)
 let at=0
 stage('<div class="robotgrid"></div>'+block('arrows',[-1,-4,4,1].map((v,i)=>btn(['←','↑','↓','→'][i],`S.step(${v})`)).join('')),S.cue)
 const box=document.querySelector('.robotgrid')
 function paint(){box.innerHTML=range(16).map(i=>road.includes(i)?btn(i===at?pic(25):i===15?pic(54):'·',`S.step(${i-at})`):'<span></span>').join('')}
 S.road=road;S.step=d=>{if(S.lock)return
 if(!road.includes(at+d)||!near(at,at+d,4)){let next=road[road.indexOf(at)+1];return hintLab('Anahtara doğru '+({'1':'→','4':'↓'})[next-at],box.children[at])}
 at+=d;tone(440);paint();if(at===15)pass(box)}
 paint()
}
document.addEventListener('keydown',e=>{
 if(route[0]==='play'&&S.k==='robot'&&!$('pause').open){
 let n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];if(n){e.preventDefault();S.step(n)}}
})
const cities=[['İstanbul',28.97,41.01,'Boğazın iki yakasında.'],['İzmir',27.14,38.42,'Ege kıyısında.'],['Ankara',32.86,39.93,'Başkentimiz.'],['Rize',40.52,41.02,'Doğu Karadeniz’de çay bahçeleri.'],['Antalya',30.70,36.89,'Akdeniz kıyısında.'],['Van',43.38,38.5,'Doğuda büyük gölün kıyısında.'],['Samsun',36.33,41.29,'Orta Karadeniz kıyısında.'],['Gaziantep',37.38,37.07,'Güneydoğuda fıstığı ile ünlü.'],['Konya',32.49,37.87,'İç Anadolu’da geniş bir ova.'],['Erzurum',41.27,39.90,'Doğuda Palandöken Dağı.']]
activities.map=()=>{
 let [a,x,y,h]=deal(cities),list=alternatives(cities.map(c=>c[0]),a)
 let svg=`<svg class="country" viewBox="0 0 630 305" role="img" aria-label="Türkiye haritası"><path d="${coastline}" fill="#a9e1a1" stroke="#185c55" stroke-width="1.9"/><g transform="translate(${(x-25)*30},${(43-y)*39})"><circle r="17" fill="#ffffff"/><circle r="11" fill="#5139bf" stroke="#1a2459" stroke-width="3"/></g></svg>`
 stage(svg+block('clue',h)+options(list,a,'İlk harfi '+a[0]),S.cue,h,...list)
}


const millLines=[0,8,16].flatMap(r=>[0,2,4,6].map(x=>[r+x,r+x+1,r+(x+2)%8])).concat([1,3,5,7].map(x=>[x,x+8,x+16]))
const millPoints=[0,1,2].flatMap(r=>{let a=6+r*14,b=100-a;return [[a,a],[50,a],[b,a],[b,50],[b,b],[50,b],[a,b],[a,50]]})
function millEngine(){
 const cells=Array(24).fill(0),reserve=[0,9,9]
 const owns=p=>range(24).filter(i=>cells[i]===p)
 const adjacent=(u,v)=>millLines.some(l=>l.includes(u)&&l.includes(v)&&Math.abs(l.indexOf(u)-l.indexOf(v))===1)
 const mill=(pos,p)=>millLines.some(l=>l.includes(pos)&&l.every(i=>cells[i]===p))
 function legal(p){
 let free=owns(0),list=owns(p)
 return reserve[p]?free.map(i=>[-1,i]):list.flatMap(u=>free.filter(v=>list.length===3||adjacent(u,v)).map(v=>[u,v]))
 }
 function move([u,v],p){if(u<0)reserve[p]--;else cells[u]=0;cells[v]=p;return mill(v,p)}
 function targets(p){let could=owns(p).filter(x=>!mill(x,p));return could.length?could:owns(p)}
 function score([u,v]){
 if(u>=0)cells[u]=0
 cells[v]=2;const make=mill(v,2);cells[v]=1;const block=mill(v,1);cells[v]=0
 if(u>=0)cells[u]=2
 return (make?10:0)+(block?6:0)+Math.random()*3
 }
 return {cells,reserve,owns,legal,move,targets,score}
}
activities.nine=()=>{
 const engine=millEngine(),{cells,reserve,owns,legal,move,targets,score}=engine
 let sel=-1,take=false,bot=false,quiet=0
 const lines=millLines.map(l=>`<polyline points="${l.map(i=>millPoints[i].join(',')).join(' ')}" stroke="#476490" stroke-width="1.2" fill="none"/>`).join('')
 stage(`<div class="legend" id="counts"></div><div class="mills"><svg viewBox="0 0 100 100">${lines}</svg>${millPoints.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" onclick="S.point(${i})"></button>`).join('')}</div><p id="guide"></p>`,S.cue)
 const buttons=document.querySelectorAll('.mills button')
 function show(){
 $('counts').innerHTML=`● Sen · ${reserve[1]} <span>◆ Piko · ${reserve[2]}</span>`
 $('guide').textContent=bot?'Piko düşünüyor…':take?'Mor bir taşı al.':reserve[1]?'Boş noktaya taş koy.':sel<0?'Mavi taşını seç.':owns(1).length===3?'Boş bir noktaya uç.':'Bağlı bir noktaya ilerle.'
 let spots=take?targets(2):sel>=0?legal(1).filter(([u])=>u===sel).map(m=>m[1]):[]
 cells.forEach((p,i)=>{let b=buttons[i];b.textContent=['·','●','◆'][p];b.className='p'+p+(sel===i?' sel':spots.includes(i)?' available':'');b.setAttribute('aria-label',(i+1)+' '+['boş','sen','Piko'][p])})
 }
 function finish(p){
 bot=p===1;sel=-1;take=false;show()
 if(owns(3-p).length+reserve[3-p]<3||!legal(3-p).length)return pass(null,p===1?'Oyunu tamamladın!':'Piko bu turu aldı.')
 if(quiet>=80)return pass(null,'Berabere!')
 if(bot)later(()=>{
 let opt=legal(2).map(m=>[m,score(m)]).sort((a,b)=>b[1]-a[1])[0][0]
 quiet++
 if(move(opt,2)&&owns(1).length){cells[pick(targets(1))]=0;quiet=0}
 tone(330);finish(2)
 },740)
 }
 S.engine=engine
 S.point=i=>{
 if(bot||S.lock)return
 if(take){
 if(!targets(2).includes(i))return hintLab('Çerçeveli mor taşa dokun.',buttons[i])
 cells[i]=0;quiet=0;tone(810);return finish(1)
 }
 if(!reserve[1]&&cells[i]===1){sel=i;show();speak($('guide').textContent);return}
 const op=legal(1).find(([u,v])=>u===sel&&v===i)
 if(!op)return hintLab(reserve[1]?'Boş bir nokta seç.':'Önce mavi taşını seç. Sonra bağlantıyı izle.',buttons[i])
 quiet++;tone(500);sel=-1
 if(move(op,1)&&owns(2).length){take=true;good(null,'Üçlü yaptın!');speak('Mor bir taşı al.');celebrate();show()}else finish(1)
 }
 show()
}


const sentences=['Ece kalemini Ali’ye uzattı.','İpek şiir okudu.','Eren saksıya fasulye ekti.','Deniz kâğıda balık çizdi.','Ada dans etti.','Can üç çan bağladı.','Zeynep dedesini ziyaret etti.','Nehir herkesi dinledi.']
let wordStep
pages.sentence=i=>{
 const words=sentences[i].split(' ')
 let order=mix(range(words.length)),n=0,first=true,count=0
 if(order.every((x,k)=>x===k))order.reverse()
 layout(`<div class="panel"><h2>Cümleyi kur</h2><div class="task" id="line">…</div><div class="pieces">${order.map(j=>btn(words[j],`wordStep(${j},this)`)).join('')}</div>${feed()}</div>`,'Sözcükleri sırayla seç.',sentences[i])
 wordStep=(j,el)=>{
 if(j!==n){first=false;el.classList.add('retry');$('msg').textContent='Sıradaki sözcük → '+words[n];speak('Tekrar deneyelim!',sentences[i]);return}
 if(first)count++
 n++;first=true;el.disabled=true;good(el);$('line').textContent=words.slice(0,n).join(' ')
 if(n===words.length){celebrate();speak(sentences[i]);later(()=>miniRecord(i,'Cümle',count,n),2200)}
 }
}
let pairWord,pairPic
pages.wordmatch=i=>{
 const set=english[i].slice(0,4)
 let sel=-1,n=0,misses=new Set()
 layout(`<section class="panel"><h2>Resimli eşleştirme</h2><div class="pairgrid"><div>${mix(range(4)).map(j=>btn(set[j][0],`pairWord(${j},this)`)).join('')}</div><div>${mix(range(4)).map(j=>btn(illustrate(set[j][2]),`pairPic(${j},this)`)).join('')}</div></div>${feed()}</section>`,'Sözcüğü ve resmini seç.')
 let chosen
 pairWord=(j,el)=>{chosen?.classList.remove('sel');sel=j;chosen=el;el.classList.add('sel');speak(set[j][0])}
 pairPic=(j,el)=>{
 if(sel<0){speak('Sözcüğü ve resmini seç.');return}
 if(sel!==j){misses.add(sel);$('msg').textContent=set[sel][0]+' → '+set[sel][1];el.classList.add('retry');speak('Tekrar deneyelim!',set[sel][0],set[sel][1]);return}
 chosen.disabled=el.disabled=true;chosen.classList.remove('sel');good(el);good(chosen);sel=-1;celebrate();speak(set[j][0])
 if(++n===4)later(()=>miniRecord(i+21,'Resimli eşleştirme',4-misses.size,4),1450)
 }
}

