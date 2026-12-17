
// Shared race presentation for each lesson. Existing quiz progress stays under its original unit ID.
const modes=['sprint','race','shoot','cup','tug']
const hubNames=['Yarış Oyunları','Dikkat ve Zekâ Oyunları','Diğer Oyunlar']
pages.games=()=>{
 layout(`<h1>İlave Oyunlar</h1><section class="centers">${hubNames.map((name,i)=>btn(pic([16,20,25][i])+`<strong>${name}</strong><small>${Object.values(labs).filter(a=>a[0]===i+5).length} oyun</small>`,`go('category',${i+5})`)).join('')}</section>`,'Bir oyun seç.',...hubNames)
}
pages.grammar=()=>layout(`<h1>Dil Bilgisi</h1><div class="panel">${[42,43,44,45,46].map((j,i)=>topic(D[j].t+' '+(flowers[rank(j)]||''),`go('lesson',${j})`,i+1,[23,0,3,56,6][i])).join('')}${topic('Zıt anlam',"go('play','opposite')",0,11)}${topic('Noktalama',"go('play','mark')",0,23)}</div>`,'Dil Bilgisi','Bir konu seç.')
pages.pickrace=i=>layout(`<h1>${D[i].g}</h1><div class="labcards">${modes.map((m,num)=>btn(pic(labs[m][1])+labs[m][2],`go('levels',${i},${num})`)).join('')}</div>`,'Bir yarış seç.',...modes.map(m=>labs[m][2]))
function raceScene(m,n){
 if(m==null)return ''
 const id=modes[m]
 if(id==='cup')return block('cups raceMini',range(6).map(i=>`<span class="${i<n?'won':''}">${pic(26)}</span>`).join(''))
 if(id==='shoot')return `<div class="goal raceMini"><span id="ball">${pic(26)}</span></div>`
 if(id==='race')return `<div class="track raceMini"><div id="car" style="left:${n*14}%">${pic(16)}</div></div>`
 return `<div class="course raceMini ${id}">${id==='tug'?pic(8)+'<span></span>'+pic(25):pic(22)}<b id="runner" style="left:${id==='tug'?48-6*n:14*n}%">${pic(id==='tug'?27:29)}</b></div>`
}
function advanceRace(){
 if(run.mode==null)return
 const round=run.n+1
 if($('car'))$('car').style.left=round*14+'%'
 if($('ball'))$('ball').classList.add('goalIn')
 if($('runner'))$('runner').style.left=(run.mode===4?48-6*round:14*round)+'%'
 document.querySelectorAll('.cups span')[run.n]?.classList.add('won')
}
function topicRows(){
 return (db.races||[]).length?`<details><summary>Konu yarışları · ${db.races.length}</summary>${db.races.map(x=>`<article>${x.date} · ${names[D[x.i].s]} · ${D[x.i].t}<p>${labs[modes[x.m]][2]} · ${levels[x.k]} · ${x.solo}/6 bağımsız</p></article>`).join('')}</details>`:''
}
// New hands-on activities. Hints count as support only in the current step.
Object.assign(labs,{
 pour:[1,49,'Sürahiyi doldur','Hedefe ulaşana kadar birer bardak su ekle.',4],
 balance:[1,51,'Denge terazisi','İki kefeyi eşitle. Sağa ağırlık ekle veya çıkar.',4],
 part:[1,50,'Dilimleri seç','İstenen kadar dilimi boya. Sonra kontrol et.',4],
 syllable:[0,56,'Hece treni','Hecelere sırayla dokun ve sözcüğü oluştur.',4]
})
const simFor={30:'pour',36:'balance',37:'part',43:'syllable',44:'synonym',3:'syllable',31:'frog',32:'math',33:'math',34:'math',35:'math',40:'robot'}
activities.pour=()=>{
 const goal=deal([2,3,4,5,6,7,8]),start=rand(goal)
 let value=start
 S.goal=goal;S.value=()=>value
 stage(`<div class="simcap">${pic(49)} ${goal} bardak</div><div class="jug">${range(8).map(i=>`<div>${8-i}</div>`).join('')}</div><div class="row">${btn('− 1','S.add(-1)')}${btn('+ 1','S.add(1)')}${btn('Kontrol et','S.check(this)','primary')}</div>`,S.cue,String(goal),'bardak')
 const paint=()=>document.querySelectorAll('.jug>div').forEach((el,i)=>el.classList.toggle('liquid',8-i<=value))
 S.add=d=>{if(!S.lock&&value+d>=0&&value+d<=8){value+=d;tone(300+value*60);paint()}}
 S.check=el=>value===goal?pass(el):hintLab(value<goal?'Bir bardak daha ekle.':'Bir bardak azalt.',el)
 paint()
}
activities.balance=()=>{
 let goal=deal([6,7,8,9,10,11,12,13,14,15]),left=between(1,goal-1),right=between(0,goal-1)
 S.goal=goal;S.value=()=>right
 stage(`<div class="scale"><div id="beam"><div>${left} + ${goal-left}</div><div id="weight"></div></div></div><h2 id="equation"></h2><div class="row">${[-1,1,2,5].map(v=>btn((v>0?'+ ':'− ')+Math.abs(v),`S.add(${v})`)).join('')}</div>${btn('Kontrol et','S.check(this)','primary')}`,S.cue,String(left),'+',String(goal-left))
 function paint(){
 $('weight').textContent=right;$('beam').style.transform=`rotate(${Math.sign(right-goal)*10}deg)`
 $('equation').textContent=`${left} + ${goal-left}  ${goal===right?'=':goal>right?'>':'<'}  ${right}`
 }
 S.add=d=>{if(!S.lock&&right+d>=0&&right+d<=20){right+=d;tone(330+right*12);paint()}}
 S.check=el=>right===goal?pass(el):hintLab(right<goal?'Sağ kefeye ekle.':'Sağ kefeden çıkar.',el)
 paint()
}
activities.part=()=>{
 const [goal,title]=deal([[1,'Bir çeyrek'],[2,'Bir yarım'],[4,'Bir bütün'],[2,'İki çeyrek']])
 const chosen=new Set();S.goal=goal
 stage(`<div class="simcap">${pic(50)} ${title}</div><div class="pie">${range(4).map(i=>`<button aria-label="Dilim ${i+1}" aria-pressed="false" onclick="S.toggle(${i},this)"></button>`).join('')}</div>${btn('Kontrol et','S.check(this)','primary')}`,S.cue,title)
 S.toggle=(i,el)=>{if(S.lock)return;chosen.has(i)?chosen.delete(i):chosen.add(i);el.setAttribute('aria-pressed',chosen.has(i));tone(400+chosen.size*100)}
 S.check=el=>chosen.size===goal?pass(el):hintLab(`${goal} dilim seç. Şimdi ${chosen.size} dilim boyalı.`,el,'Dört eş parçaya bak.')
}
activities.syllable=()=>{
 const [word,parts]=deal(D[43].p),list=parts.split('-')
 let shuffled=mix(list),n=0
 if(shuffled.join('')===list.join(''))shuffled.reverse()
 S.order=list
 stage(`<div class="task">${word}</div><div class="train">${list.map(()=>'<span>…</span>').join('')}</div><div class="pieces">${shuffled.map(p=>btn(p,`S.choose(this)`)).join('')}</div>`,S.cue,word)
 S.choose=el=>{
 if(S.lock)return
 if(el.textContent!==list[n])return hintLab('Sıradaki hece → '+list[n],el,parts)
 good(el);el.disabled=true;document.querySelectorAll('.train span')[n].textContent=list[n];n++
 if(n===list.length)pass(el)
 }
}


// No camera, microphone, downloads or server calls in classroom tools.
function classroom(){
 return `<details id="classTools"><summary>Öğretmen araçları</summary><div class="row">${btn('Çalışma kâğıdı',"teacherTool('paper')")}${btn('Çizim tahtası',"teacherTool('draw')")}${btn('Okuma süresi',"teacherTool('read')")}</div><div id="classContent"></div></details>`
}
let sheet,readStart=0,readerId=0,readTimer
function teacherTool(id){
 if(!openGate||route[0]!=='parent')return
 clearInterval(readTimer);readStart=0
 const pane=$('classContent')
 if(id==='paper'){
 pane.innerHTML=`<label>Konu <select id="lessonPick" onchange="makeSheet()">${D.map((v,i)=>`<option value="${i}">${names[v.s]} · ${v.g}</option>`).join('')}</select></label><div class="row">${btn('Yeni sorular','makeSheet()')}${btn('Yanıtları göster','showSheet()')}${location.hostname!=='appassets.androidplatform.net'?btn('Yazdır','window.print()'):''}</div><div id="paperBody"></div>`
 makeSheet()
 }else if(id==='draw'){
 pane.innerHTML=`<div class="row">${btn('Mavi',"pen='#2043a6'")}${btn('Yeşil',"pen='#136b48'")}${btn('Silgi',"pen='white'")}${btn('Temizle',"clearBoard()")}</div><canvas id="chalk" width="1200" height="690" aria-label="Geçici çizim alanı"></canvas>`
 const c=$('chalk'),ctx=c.getContext('2d');let pid
 const point=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{if(!e.isPrimary)return;c.setPointerCapture(pid=e.pointerId);ctx.beginPath();ctx.moveTo(...point(e))}
 c.onpointermove=e=>{if(e.pointerId!==pid)return;ctx.lineTo(...point(e));ctx.lineCap='round';ctx.strokeStyle=pen;ctx.lineWidth=pen==='white'?42:7;ctx.stroke()}
 c.onlostpointercapture=()=>pid=null
 }else{
 pane.innerHTML=`<label>Öykü <select onchange="readerId=+this.value;teacherTool('read')">${readings.map((r,i)=>`<option value="${i}" ${i===readerId?'selected':''}>${r[0]}</option>`).join('')}</select></label><article class="reader"><p>${readings[readerId][1]}</p></article><div class="row">${btn('Başlat','timeRead()')}${btn('Bitir','timeRead(true)')}</div><output id="readerClock">0 sn</output><p>Süre elle ölçülür. Mikrofon kullanılmaz ve sonuç saklanmaz.</p>`
 }
}
let pen='#2043a6'
function clearBoard(){if(openGate)$('chalk')?.getContext('2d').clearRect(0,0,1200,690)}
function timeRead(end=false){
 if(!openGate)return
 const out=$('readerClock')
 if(!end){clearInterval(readTimer);readStart=performance.now();out.textContent='0 sn';readTimer=setInterval(()=>out.textContent=Math.floor((performance.now()-readStart)/1000)+' sn',500)}
 else if(readStart){clearInterval(readTimer);const sec=Math.max(1,Math.round((performance.now()-readStart)/1000));out.textContent=sec+' sn · '+readings[readerId][1].split(/\s+/).length+' sözcük';readStart=0}
}
function makeSheet(){
 if(!openGate)return
 const i=+$('lessonPick').value
 sheet=buildQuiz(i,1).questions
 $('paperBody').innerHTML=`<h2>2. Sınıf Zeynova · ${D[i].g}</h2>${sheet.map((v,n)=>`<article><b>${n+1}. ${v.q}</b>${v.visual||''}<p>${v.choices.map(x=>'○ '+x).join('　')}</p></article>`).join('')}<p id="keys" hidden>${sheet.map((v,n)=>n+1+'. '+v.a).join(' · ')}</p>`
}
function showSheet(){if(openGate&&$('keys'))$('keys').hidden=!$('keys').hidden}
function relock(){
 if(openGate&&route[0]==='parent'){clearTimeout(lockTimer);lockTimer=setTimeout(home,180000)}
}
for(let event of ['pointerdown','keydown'])document.addEventListener(event,relock)
function offlinePanel(){
 if(location.protocol==='file:'||location.hostname==='appassets.androidplatform.net')return '<details><summary>Çevrimdışı kullanım</summary>Medya bu pakette yerel olarak saklanır.</details>'
 return `<details ontoggle="if(this.open)offlineState()"><summary>Çevrimdışı kullanım</summary><p id="offlineText">Hazırlanıyor…</p>${btn('Eksikleri tamamla',"offlineState('fill')")}</details>`
}
async function offlineState(kind='status'){
 if(!openGate||!$('offlineText'))return
 if(!navigator.serviceWorker?.controller){$('offlineText').textContent='Bu tarayıcıda çevrimdışı kurulum henüz hazır değil.';return}
 navigator.serviceWorker.controller.postMessage(kind)
}
navigator.serviceWorker?.addEventListener('message',e=>{
 const d=e.data
 if(d?.topic!=='offline'||!openGate||!$('offlineText'))return
 $('offlineText').textContent=d.loaded===d.total?'Tüm dosyalar çevrimdışı hazır.':`${d.loaded} / ${d.total} dosya hazır. ${d.busy?'İndirme sürüyor.':'Bağlantıyı ve depolama alanını kontrol edin.'}`
})
addEventListener('online',()=>navigator.serviceWorker?.controller?.postMessage('fill'))


document.addEventListener('focusin',e=>{
 const b=e.target.closest('button')
 if(!b||openGate||!b.matches(':focus-visible')||b.onfocus||b.closest('.answers,.opts,.vocab,.pairgrid')||b.classList.contains('primary')&&run?.busy)return
 const title=(b.querySelector('strong')||b).textContent.replace(/[▶↻›‹✓🌱🌷🌻]/gu,'').trim()
 if(clips[title])speak(title)
})
window.centerReady=true
