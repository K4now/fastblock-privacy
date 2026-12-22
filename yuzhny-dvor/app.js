const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2}),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
let view='model',chosen=-1,sceneUI=null,scale=1,cx=48,cz=36
const notes=['Ангар для овец. Двенадцать секций и сквозной центральный проход. Вкладка «Ангар» показывает план и разрез.','Ангар для крупного рогатого скота. Для сравнения принят тот же габарит. Внутренние секции и оборудование нужно подбирать отдельно.','Открытая площадка у торца первого ангара. С восточной стороны показан выход к весовой.','Открытая площадка у второго ангара. С востока примыкает зона погрузки.','Склад у южного проезда. Размеры зависят от объёма запаса и способа подачи кормов.','Помещение для ветеринарного персонала. Подвод воды и питания показан на слое «Сети».','Помещения для персонала со стороны главного въезда.','Площадка под весы между загоном и восточным проездом. Предел взвешивания и модель весов уточняются.','Площадка для погрузки у восточного проезда. Для выбранной машины нужно проверить разворот и высоту рампы.','Прямая погрузка навоза в транспорт с выездом через западные ворота. Постоянное хранение на площадке в этом варианте не показано.']
const area=i=>objects[i][4]*objects[i][5],label=i=>objects[i][1]
$('list').innerHTML=objects.map(([n,t,x,y,w,h],i)=>'<button class="obj" data-id="'+i+'"><i>'+n+'</i>'+t+'<span>'+w+' × '+h+' м</span></button>').join('')
function choose(i,focus=true){
 chosen=i
 all('[data-id]').forEach(b=>b.classList.toggle('on',+b.dataset.id===i))
 let d=document.querySelector('.detail')
 if(i<0)d.innerHTML='<b>Два ангара и два открытых загона</b><p>Ангары занимают 864 м², загоны ещё 504 м². С юга расположен главный въезд, с запада предусмотрен отдельный выезд для вывоза навоза.</p>'
 else{let [n,t,x,z,w,h]=objects[i];d.innerHTML='<b>'+n+' · '+t+' &nbsp; '+w+' × '+h+' м · '+(w*h)+' м²</b><p>'+notes[i]+'</p>'
 if(focus){cx=x+w/2;cz=z+h/2;scale=Math.min(3.4,80/w)}}
 if(view==='plan')draw()
 if(view==='model'&&sceneUI)sceneUI.update(focus)
}
all('.obj').forEach((el,i)=>el.onclick=()=>{if(chosen===i)reset();else choose(i);if(innerWidth<=980)$('spatial').scrollIntoView({block:'start'})})
function switchView(k){
 view=k
 all('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.view===k);b.setAttribute('aria-pressed',b.dataset.view===k)})
 $('view3').hidden=k!=='model';$('land').hidden=!['plan','model'].includes(k)
 $('spatial').hidden=!['model','plan'].includes(k)
 for(let t of ['model','plan','shed','cost'])$(t).hidden=k!==t
 if(k==='plan')draw()
 if(k==='model'&&sceneUI)sceneUI.render()
}
all('nav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view))
function reset(){cx=48;cz=36;scale=1;points=[];if(measuring)$('result').textContent='Выберите две точки на плане';if(sceneUI)sceneUI.reset();choose(-1,false)}
function zoom(f){if(!f)return reset();if(view==='model')sceneUI?.zoom(f);else{scale=clamp(scale*f,1,7);if(scale===1){cx=48;cz=36}draw()}}
all('[data-zoom]').forEach(b=>b.onclick=()=>zoom(Number(b.dataset.zoom)))
function interact(el,move,tap){
 let pts=new Map(),length=()=>{let [a,b]=[...pts.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0},travel=0,hit=null
 el.onpointerdown=e=>{if(!pts.size){travel=0;hit=e.target.closest('[data-object]')}else travel=100;pts.set(e.pointerId,e);el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{let old=pts.get(e.pointerId);if(!old)return;let d=length();pts.set(e.pointerId,e)
 let x=e.x-old.x,z=e.y-old.y;travel+=Math.abs(x)+Math.abs(z)
 if(d>2)zoom(length()/d);else if(travel>3)move(x,z)}
 el.onpointerup=e=>{pts.delete(e.pointerId);if(travel<=4&&tap)tap(hit?+hit.dataset.object:-1,e)}
 el.onpointercancel=e=>pts.delete(e.pointerId)
 el.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaY)>0){e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))}},{passive:false})
}
const ink='#234b40',grey='#70867e',orange='#bf491d'
function rect(x,y,w,h,f='none',s=ink,sw=.23){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>'}
function line(x,y,a,b,c=grey,w=.16,d=''){return '<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'}
function txt(x,y,t,size=2.1,c=ink,ang=0){return '<text transform="translate('+x+' '+y+') rotate('+ang+')" font-size="'+size+'" fill="'+c+'" text-anchor="middle" dominant-baseline="central" font-weight="550">'+t+'</text>'}
function dim(vals,v,vert=false,size=2.1){
 let g=''
 vals.forEach((a,i)=>{g+=vert?line(v-.7,a+.6,v+.7,a-.6,ink,.2):line(a-.6,v+.7,a+.6,v-.7,ink,.2)
 if(!i)return
 let b=vals[i-1],m=(a+b)/2,t=String(a-b).replace('.',',')
 g+=vert?line(v,b,v,a)+txt(v-1.6,m,t,size,ink,-90):line(b,v,a,v)+txt(m,v-1.6,t,size)})
 return g
}
function poly(ps,c){return '<polyline points="'+ps.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width=".58" stroke-dasharray="1.5 .6" stroke-linejoin="round"/>'}
let measuring=false,points=[]
const routes=[[[84,72],[84,4.5],[10,4.5]],[[84,50],[10,50]],[[53,26.5],[0,26.5]]]
function draw(){
 let g=rect(0,0,96,72,'#e1eadb','none'),keys=[]
 for(let a=0;a<96;a+=6)g+=line(a,0,a,72,'#c3d3c4',.09)
 for(let a=0;a<72;a+=6)g+=line(0,a,96,a,'#c3d3c4',.09)
 for(let [x,z,w,h] of roads)g+=rect(x,z,w,h,'#cad2ce','none')
 for(let [x,z,a,b] of fences)g+=line(x,z,a,b,ink,.46)
 g+=dim([0,18,54,75,80,88,96],-3)+dim([0,96],-8)+dim([0,9,21,32,44,56,65,72],-3,true)+dim([0,72],-8,true)+dim([0,10,28,34,46,59,74,80,88,96],76)
 g+=txt(102,1,'С',2.8)+'<path d="M102 4l-2 8 2-1 2 1z" fill="'+ink+'"/>'+txt(84,80,'Въезд 8 м',2.2)+txt(8,32.4,'Выезд 5 м',2.2)
 g+=line(0,80,20,80,ink,.65)+line(10,80,20,80,grey,.65)+txt(0,83,'0')+txt(10,83,'10')+txt(20,83,'20 м')+txt(51,81,'Размеры в метрах',2.3)
 let pins=''
 objects.forEach(([n,t,x,z,w,h],i)=>{
 let a=x+w/2,b=z+h/2,c=chosen===i?orange:ink
 g+='<g data-object="'+i+'" style="cursor:pointer">'+rect(x,z,w,h,chosen===i?'#fbdfbf':i<2?'#fcfefb':i<4?'#ead6b0':i<7?'#b4cebf':'#f5f3ed',c,.37)
 if(i<2){for(let u=6;u<w;u+=6)g+=line(x+u,z,x+u,z+h,grey,.17,'1 .4')
 g+=rect(x,z+4.5,w,3,'#d9e8e5',grey,.18)+txt(x+7,b,'36 × 12',1.9)}
 if(i===2||i===3)for(let u=0;u<=9;u+=3)g+=line(x+u,z+12,x+u+12,z,'#c0ab85',.16)
 g+='</g>'
 pins+='<g style="cursor:pointer" data-object="'+i+'"><circle cx="'+a+'" cy="'+b+'" r="2.55" fill="'+c+'"/>'+txt(a,b,n,2.4,'white')+'</g>'})
 if($('traffic').checked){routes.forEach((r,i)=>g+=poly(r,i===2?'#b1442e':'#99600b'))
 for(let [x,z,rot,c] of [[84,61,0,'#99600b'],[84,20,0,'#99600b'],[40,50,-90,'#99600b'],[40,4.5,-90,'#99600b'],[29,26.5,-90,'#b1442e']])g+='<path d="M0 -1.6 L1.15 1.2 L-1.15 1.2Z" fill="'+c+'" transform="translate('+x+' '+z+') rotate('+rot+')"/>'
 keys.push(['#99600b','Подвоз'],['#b1442e','Вывоз навоза'])}
 if($('util').checked){nets.forEach((r,i)=>g+=poly(r,i<4?'#0068a3':'#9b3b90'))
 for(let z of [9,32])g+=poly([[21,z+1],[21,z+11],[14,z+11]],'#007e76')
 keys.push(['#0068a3','Вода'],['#9b3b90','Электричество'],['#007e76','Сбор стоков без точки сброса'])}
 $('keys').innerHTML=keys.map(([c,t])=>'<span><i style="border-color:'+c+'"></i>'+t+'</span>').join('')+($('util').checked?'<span>Трассы условны. Уклоны и подключения не рассчитаны.</span>':'')
 let w=124/scale,h=104/scale
 if(points.length){let [a,b]=points
 if(b)pins+=line(...a,...b,'#cf3922',.5/scale)
 for(let [x,z] of points)pins+='<circle cx="'+x+'" cy="'+z+'" r="'+1.2/scale+'" fill="#cf3922" stroke="white" stroke-width="'+.25/scale+'"/>'}
 $('drawing').innerHTML='<svg role="img" aria-label="Генплан с размерными цепочками" viewBox="'+[cx-w/2,cz-h/2,w,h].join(' ')+'">'+g+pins+'</svg>'
}
$('traffic').onchange=$('util').onchange=draw
interact($('drawing'),(x,z)=>{let r=$('drawing'),m=Math.min(r.clientWidth/124,r.clientHeight/104)*scale;cx=clamp(cx-x/m,0,96);cz=clamp(cz-z/m,0,72);draw()},(i,e)=>{
 if(!measuring){if(i>=0)choose(i);return}
 let svg=$('drawing').firstChild,p=svg.createSVGPoint()
 p.x=e.clientX;p.y=e.clientY;p=p.matrixTransform(svg.getScreenCTM().inverse())
 if(points.length===2)points=[]
 let corners=[[0,0],[96,0],[96,72],[0,72],[0,24],[0,29],[80,72],[88,72]]
 for(let [,,x,z,w,h] of objects)corners.push([x,z],[x+w,z],[x,z+h],[x+w,z+h])
 let radius=12/svg.getScreenCTM().a,hit=[p.x,p.y]
 for(let c of corners){let d=Math.hypot(p.x-c[0],p.y-c[1]);if(d<radius){hit=c;radius=d}}
 points.push(hit);let [a,b]=points
 $('result').textContent=b?'По прямой ≈ '+fmt(+Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(1))+' м':'Теперь выберите вторую точку'
 draw()
})
function sections(){
 let a=rect(0,0,36,12,'#fcfdfc',ink,.14)
 for(let x=6;x<36;x+=6)a+=line(x,0,x,12,grey,.09)
 a+=rect(0,4.5,36,3,'#bcd6c7',ink,.08)+txt(18,6,'Проход 3 м',1.24)+dim([0,6,12,18,24,30,36],-1,false,1.22)+dim([0,4.5,7.5,12],-1,true,1.15)+dim([0,36],15,false,1.2)
 for(let i=0;i<6;i++)a+=txt(i*6+3,2.25,'А'+(i+1),1.2)+txt(i*6+3,9.75,'Б'+(i+1),1.2)
 const sheet=g=>'<svg viewBox="-5 -5 44 22">'+g+'</svg>'
 $('floor').innerHTML=sheet(a)
 let b='<path d="M6 10V3Q18 -8 30 3V10Z" fill="#fcfdfc" stroke="'+ink+'" stroke-width=".2"/><path d="M6 3 Q18 -7 30 3" fill="none" stroke="'+grey+'" stroke-width=".14"/>'
 b+=rect(6,9.6,24,.55,'#99acaa')+line(2,10.2,34,10.2)+rect(15,4,6,5.5,'#c9ddce',grey,.09)+txt(18,6.6,'Проход',1.05)+txt(10.5,6.6,'Секция',1.05)+txt(25.5,6.6,'Секция',1.05)
 for(let x of [6,30])b+=line(x,10,x,13,ink,.35)+line(x-.7,12.6,x+.7,12.1,ink,.27)
 b+=txt(18,.4,'ПВХ-тент',1.1)+line(6,15,30,15)+txt(18,13.8,'12 м',1.2)+line(6,14.4,6,15.6)+line(30,14.4,30,15.6)
 $('cut').innerHTML=sheet(b)
}
function calcLoad(){let [n,t,g]=['heads','days','gap'].map(k=>$(k).valueAsNumber),k=Math.floor(365/(t+g));$('throughput').textContent=all('#load input').every(el=>el.value&&el.validity.valid)?'12 × '+n+' = '+fmt(12*n)+' голов за партию. За 365 дней при цикле '+(t+g)+' дн. получится '+k+' полных циклов, всего '+fmt(k*n*12)+' голов.':'Введите целые значения в допустимом диапазоне.'}
$('load').oninput=calcLoad;calcLoad();sections()
let floors=area(0)+area(1),perimeter=fences.reduce((s,[x,z,a,b])=>s+Math.hypot(a-x,b-z),0)
const items=[['Каркас и тент',floors,'м² пола',3800],['Дорожные плиты 6 × 2 м',floors/12,'шт.',22000],['Герметизация швов',480,'м',290],['Ограждение периметра',perimeter,'м',2150],['Монтаж каркасов и тентов',floors,'м² пола',850],['Доставка комплектов ангаров',2,'рейс.',55000]]
let comparison=false
function rows(){$('lines').innerHTML=items.map(([t,n,u,p],i)=>'<div class="row"><b>'+t+'</b><span>'+fmt(n)+' '+u+'</span><label><input id="p'+i+'" aria-label="Цена за единицу, '+t+'" type="number" step="any" min="0" max="1000000000" inputmode="decimal" value="'+(comparison?[4500,31000][i]??p:p)+'"> ₽/ед.</label><strong id="s'+i+'"></strong></div>').join('');total()}
function total(){let sum=0,ok=true;items.forEach(([t,n],i)=>{let el=$('p'+i),v=el.valueAsNumber,valid=el.validity.valid&&Number.isFinite(v);ok=ok&&valid;let cost=Math.round(n*v*100)/100;sum+=cost;$('s'+i).textContent=valid?fmt(cost)+' ₽':'Проверьте цену'});$('sum').textContent=ok?fmt(sum)+' ₽':'Нет цены';$('csv').disabled=!ok
 let diff=sum-items.reduce((s,[,n,,p])=>s+n*p,0)
 $('delta').textContent=ok&&Math.abs(diff)>.005?'Разница с исходным примером '+(diff>0?'+':'−')+fmt(Math.abs(diff))+' ₽':''
 return sum}
$('lines').oninput=total;$('restore').onclick=rows;rows()
$('csv').onclick=()=>{let lines=[['Южный двор. Только часть затрат. Цены для демонстрации'],[comparison?'Сценарий по каталогам с возможными правками':'Базовый сценарий с возможными правками'],['Позиция','Количество','Единица','Цена, руб.','Сумма, руб.'],...items.map(([t,n,u],i)=>{let v=$('p'+i).valueAsNumber;return [t,n,u,v,Math.round(v*n*100)/100]}),['Итого по выборке','','','',total().toFixed(2).replace('.',',')]]
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(r=>r.map(v=>typeof v==='number'?String(v).replace('.',','):v).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Dvor_smeta.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
choose(-1);switchView('model')
