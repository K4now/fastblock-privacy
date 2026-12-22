const finishes=[
 ['concrete_floor_02','Бетон','Rob Tuytel',0xbbbeb5,6],
 ['box_profile_metal_sheet','Профлист','Amal Kumar',0x45625d,4],
 ['gravel_ground_01','Щебень','Rob Tuytel',0xc3c5be,8],
 ['dirt_floor','Грунт','eye-candy.xyz',0xc9ae7c,7],
 ['grass_ground','Трава','Charlotte Baglioni',0xa3bc87,15]]
$('tiles').innerHTML=finishes.map(([file,title])=>'<a href="'+file+'.webp" download><img alt="" width="256" height="128" src="'+file+'.webp">'+title+'</a>').join('')
$('credits').innerHTML=finishes.map(([file,title,author])=>'<a href="https://polyhaven.com/a/'+file+'" target="_blank" rel="noopener">'+title+'</a> · '+author).join('<br>')
$('rule').onclick=()=>{measuring=!measuring;points=[];$('result').textContent='Выберите две точки на плане';$('rule').textContent=measuring?'Завершить замер':'Измерить расстояние';$('rule').classList.toggle('on',measuring);document.querySelector('.tip').textContent=measuring?'Коснитесь двух точек для замера':'Нажмите на объект, чтобы увеличить план';draw()}
let surface=new Set()
for(let [x,z,w,h] of roads)for(let a=x;a<x+w;a++)for(let b=z;b<z+h;b++)surface.add(a+100*b)
let built=[0,1,4,5,6].reduce((n,i)=>n+area(i),0),pens=area(2)+area(3)
let zoneData=[['Здания',built,'#235b4c'],['Загоны',pens,'#c37741'],['Проезды и площадки',surface.size,'#758c91'],['Остальная площадь',96*72-built-pens-surface.size,'#b4c8a9']]
for(let [t,n,c] of zoneData){let p=100*n/(96*72)
 $('bar').innerHTML+='<span style="background:'+c+';width:'+p+'%"></span>'
 $('zones').innerHTML+='<div><i style="background:'+c+'"></i>'+t+'<b>'+fmt(n)+' м²</b><span>'+fmt(+p.toFixed(1))+'%</span></div>'}
function scenario(other){
 comparison=other
 $('base').classList.toggle('selected',!other);$('ref').classList.toggle('selected',other)
 $('variant').textContent=other?'Изменены две ставки. За комплект ангара взята нижняя граница «Неоспецтента» в 4 500 ₽/м². За плиту взяты 31 000 ₽ из каталога Спасского завода ЖБИ на Дальнем Востоке. Остальные ставки условные. Это сравнение цен из разных регионов без доставки плит.':'Все шесть ставок условны. Доставка в примере относится только к комплектам двух ангаров. При переключении варианта цены возвращаются к исходным для него.'
 rows()
}
$('base').onclick=()=>scenario(false);$('ref').onclick=()=>scenario(true);scenario(false)
$('vector').onclick=()=>{
 let d=$('drawing').firstChild.cloneNode(true)
 d.setAttribute('xmlns','http://www.w3.org/2000/svg');d.setAttribute('viewBox','-17 -24 193 122');d.setAttribute('width','1930');d.setAttribute('height','1220');d.setAttribute('font-family','Arial, sans-serif')
 let content=rect(-17,-24,193,122,'#f8faf7','none')+txt(46,-17,'ЮЖНЫЙ ДВОР    /    ЭСКИЗНЫЙ ГЕНПЛАН',3.3)+d.innerHTML
 content+=txt(141,-17,'Условный участок  ·  6 912 м²',3)+txt(141,-7,'Экспликация',3)
 objects.forEach(([n,t,x,z,w,h],i)=>{let b=i*6.7;content+=line(112,b-3.3,172,b-3.3)+txt(115,b,n,2.2)+txt(132,b,t,2.2)+txt(154,b,w+' × '+h+' м',2)+txt(167,b,w*h+' м²',2)})
 let y=68
 for(let el of $('keys').querySelectorAll('span'))if(el.firstElementChild){content+=line(113,y,120,y,el.firstElementChild.style.borderColor,.7)+txt(145,y,el.textContent,2.2);y+=4}
 content+=txt(79,94,'Демонстрационный эскиз. Сети и пути движения условны. Для строительства не применяется.',2.35)
 d.innerHTML=content
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(d)],{type:'image/svg+xml;charset=utf-8'}));a.download='Dvor_plan.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
