function model(){
 const T=THREE,host=$('canvas'),s=new T.Scene(),camera=new T.OrthographicCamera(-60,60,55,-55,.1,600),gl=renderer3()
 gl.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true
 host.append(gl.domElement)
 let sun=new T.DirectionalLight(0xfff1de,2.1)
 sun.position.set(-5,87,72);sun.target.position.set(48,0,36);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-72,right:72,top:69,bottom:-69,near:1,far:220});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.035
 s.add(sun,sun.target,new T.HemisphereLight(0xf8fdff,0xd1d2c2,1.96))
 const roof=new T.Group();s.add(roof)
 let seed=217,rand=()=>((seed=seed*16807%2147483647)/2147483647),cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(.5,0),round=new T.SphereGeometry(.5,9,7),mats={},groups={},dummy=new T.Object3D()
 const metal=0x45625e,cream=0xeee9da,sage=0x7d9e8d,dark=0x273c39,white=0xfaf8ed,amber=0xde6628
 function mat(c){return mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.89})}
 function put(x,y,z,w,h,d,c,geo=cube,r=0,parent=s){
 let k=[geo.id,c,parent.id].join('_')
 let o=groups[k]??={parent,geo,c,ms:[]}
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(r,0,0);dummy.updateMatrix();o.ms.push(dummy.matrix.clone())}
 function rail(x,z,a,b,h=1.6){
 let w=a-x,d=b-z,n=Math.ceil(Math.hypot(w,d)/3)
 for(let i=0;i<=n;i++)put(x+w*i/n,h/2,z+d*i/n,.13,h,.13,metal)
 for(let y of [.34,.65,.95])put((x+a)/2,h*y,(z+b)/2,Math.abs(w)||.09,.1,Math.abs(d)||.09,metal)}
 put(48,-1.23,36,98,1.92,74,0x899f90)
 put(48,-.22,36,98,.44,74,0xa3bc87)
 for(let [x,z,w,h] of roads){put(x+w/2,.045,z+h/2,w,.09,h,0xc3c5be)
 for(let a=6;a<w;a+=6)put(x+a,.096,z+h/2,.05,.01,h,0x939f98)
 for(let b=5;b<h;b+=5)put(x+w/2,.096,z+b,w,.01,.05,0x939f98)}
 for(let q of fences)rail(...q,1.85)
 for(let [x,z] of [[80,72],[88,72],[0,24],[0,29]]){put(x,1.4,z,.45,2.8,.45,dark);put(x,2.9,z,.49,.3,.49,amber)}
 for(let i=0;i<42;i++){
 let x=i<18?90+rand()*4:i<30?3+rand()*3:3+rand()*4,z=i<18?3+(i*3.8):i<30?32+(i-18)*3.2:1+(i-30)*1.8
 let h=2+rand()*3.5;put(x,h*.32,z,.3,h*.64,.3,0x795b43);put(x,h*.75,z,h*.78,h*.94,h*.76,[0x548057,0x709454,0x376b54][i%3],stone)}
 for(let i=0;i<2;i++){
 let [n,t,x,z,w,d]=objects[i],a=x+w/2,b=z+6
 for(let j=0;j<6;j++)for(let k=0;k<6;k++)put(x+3+j*6,.12,z+1+2*k,5.94,.24,1.94,0xbbbeb5)
 for(let r of [z,z+12]){
 put(a,1,r,36,1.8,.15,sage);put(a,3.33,r,36,.52,.15,cream)
 for(let j=0;j<=12;j++)put(x+3*j,1.91,r,.15,3.66,.19,metal)}
 for(let r of [x,x+36]){
 for(let p of [b-3.75,b+3.75]){put(r,1.89,p,.18,3.55,4.5,cream);put(r+.12,1,p,.12,1.7,4.5,sage)}
 put(r,3.43,b,.26,.41,12.1,metal)}
 for(let j=0;j<=6;j++){rail(x+6*j,z,x+6*j,z+4.5);rail(x+6*j,z+7.5,x+6*j,z+12)}
 for(let p of [z+4.5,z+7.5]){rail(x,p,x+36,p);put(a,.56,p,35.8,.6,.35,0x827558)}
 let shape=new T.Shape();shape.moveTo(-6.14,0);shape.quadraticCurveTo(0,5.6,6.14,0);shape.lineTo(-6.14,0)
 let shell=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:36.4,bevelEnabled:false,curveSegments:26}),mat(white));shell.rotation.y=Math.PI/2;shell.position.set(x-.2,3.59,b);shell.castShadow=shell.receiveShadow=true;roof.add(shell)
 for(let k=0;k<=6;k++)for(let j=0;j<16;j++){
 let f=v=>3.64+2.8*(1-(v/8-1)**2),dy=f(j+1)-f(j)
 put(x+k*6,(f(j)+f(j+1))/2,b-6.14+(j+.5)*.7675,.115,.09,Math.hypot(.7675,dy)+.01,0xabc0b9,cube,-Math.atan2(dy,.7675),roof)}
 put(a,6.44,b,34,.16,.48,0xc1cfcc,cube,0,roof)
 let x0=x+w
 put(x0+10.5,.07,b,21,.14,12,0xc9ae7c)
 rail(x0,z,75,z);rail(x0,z+12,75,z+12);rail(75,z,75,b-1.6);rail(75,b+1.6,75,z+12)
 for(let j=0;j<(i?11:21);j++){
 let px=56+rand()*16,pz=z+1.5+rand()*9,l=i?1.65:1,c=i?[0x985732,0x704638,0x503b31][j%3]:white,dir=j%2===0?1:-1
 put(px,.16+.75*l,pz,1.4*l,.77*l,.72*l,c,round);put(px+.71*dir*l,.15+.98*l,pz,.53*l,.57*l,.53*l,i?cream:dark,round)
 for(let q of [-1,1])for(let u of [-1,1])put(px+q*.4*l,.14+.32*l,pz+.21*u*l,.115*l,.64*l,.12*l,dark)}}
 for(let i of [4,5,6]){
 let [n,t,x,z,w,d]=objects[i],h=i===4?4.1:3.1,a=x+w/2,b=z+d/2
 put(a,h/2,b,w,h,d,i===4?0x8b9b8a:cream);put(a,h+.1,b,w+.45,.29,d+.38,0x45625d)
 for(let j=0;j<=w;j++)put(x+j,h+.26,b,.06,.12,d+.42,0x739085)
 for(let p of [z-.025,z+d+.025]){put(x+2,1.3,p,i===4?3.5:1.55,2.6,.15,i===4?dark:amber)
 for(let j=5;j<w-1;j+=3){put(x+j,1.75,p,2,1.28,.13,dark);put(x+j,1.74,p,1.76,1.06,.16,0x74a3ae)}}
 put(x+w+.065,1.78,b,.15,1.35,d*.56,dark)}
 for(let z of [11,34]){put(77.5,.24,z+4,5,.3,8,0x898e89);rail(75,z,80,z);rail(75,z+8,80,z+8)}
 function truck(x,z){
 put(x,.76,z,2.56,.36,7.8,dark);put(x,1.91,z+2.85,2.6,2.3,2.1,amber);put(x,2.48,z+3.92,2.32,.82,.055,dark);put(x,1.91,z-1.1,2.65,2.52,5.5,cream)
 for(let u of [-1,1]){put(x+1.32*u,2.49,z+2.9,.05,.85,1.45,dark);for(let v of [-2.7,-1.5,2.9])put(x+1.19*u,.65,z+v,.53,1.21,1.21,0x273335,round)}}
 truck(84,39)
 put(11,1,26.5,5,1.8,2.7,0xcf6725);put(11.8,2.1,26.5,2,1.8,2.45,dark)
 for(let p of [25.2,27.8])for(let x of [9.5,12.5])put(x,.78,p,1.48,1.48,.68,dark,round)
 const pathA=new T.Group(),pathB=new T.Group()
 s.add(pathA,pathB);pathA.visible=pathB.visible=false
 for(let [i,pts] of routes.entries()){
 let parent=i===2?pathB:pathA,color=i===2?0xd33c17:0xd9860c
 for(let j=1;j<pts.length;j++){
 let [x,z]=pts[j-1],[u,v]=pts[j],len=Math.hypot(u-x,v-z)
 for(let b=1;b<len;b+=3)put(x+(u-x)*b/len,.22,z+(v-z)*b/len,u===x?.72:2,.09,v===z?.72:2,color,cube,0,parent)
 }}
 for(let [x,z] of [[78,56],[88.8,29],[9,9],[56,54],[16,45],[57,8],[77,65]]){
 put(x,2.7,z,.14,5.4,.14,metal);put(x,5.45,z,.34,.15,1.08,dark);put(x,5.35,z,.29,.08,.97,0xffddb5)}
 for(let j=0;j<4;j++)for(let k=0;k<2;k++){
 put(11+j*1.6,.68+k*1.13,54.1,1.48,1.11,1.4,0xcba368)
 for(let dx of [-.4,.4])put(11+j*1.6+dx,.69+k*1.13,54.1,.07,1.14,1.43,0x927752)}
 for(let x of [15.8,55.6])for(let b of [15,38])for(let z of [b-1.6,b+1.6]){
 put(x,1.35,z,.13,2.7,.13,metal);put(x,2.67,z,.16,.12,.16,amber)}
 for(let i=0;i<4;i++){put(84,.116,66+i*1.3,6,.035,.54,white)}
 for(let x of [80.8,87.2])for(let z of [10,17,33,40,61]){
 put(x,.66,z,.26,1.2,.26,amber);put(x,.91,z,.265,.27,.265,white)}
 for(let {parent,geo,c,ms} of Object.values(groups)){
 let mesh=new T.InstancedMesh(geo,mat(c),ms.length);ms.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)}
 let angle=.41,elev=.80,mag=1,end=new T.Vector3(48,1,36),showNumbers=true
 let marks=objects.map(([n,t,x,z,w,d],i)=>{
 let el=document.createElement('button');el.className='pin';el.innerText=n;el.setAttribute('aria-label',t);el.dataset.id=i;el.onclick=()=>i===chosen?reset():choose(i);$('marks').append(el)
 return [el,new T.Vector3(x+w/2,i<2?6.6:i>=4&&i<7?4.4:2.4,z+d/2)]})
 function loadFinish([src,name,author,color,size]){
 let img=new Image()
 img.onload=()=>{
 let cn=document.createElement('canvas');cn.width=cn.height=512
 let ctx=cn.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,512,512)
 let im=ctx.getImageData(0,0,512,512),p=im.data,mean=0
 for(let j=0;j<p.length;j+=4)mean+=(p[j]+2*p[j+1]+p[j+2])/4
 mean/=512*512
 let tone=new Uint8Array(512*512)
 for(let j=0;j<p.length;j+=4){
 let diff=((p[j]+2*p[j+1]+p[j+2])/4-mean)*(src.includes('metal')?1.8:1)
 let shade=clamp(224+diff,137,255);p[j]=p[j+1]=p[j+2]=shade;tone[j/4]=shade}
 ctx.putImageData(im,0,0)
 let m=mat(color),tex=new T.CanvasTexture(cn);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 m.map=tex;m.needsUpdate=true;m.userData.pattern={tone,size}
 m.userData.original=color
 m.color.setHex(color).multiplyScalar(1.25)
 m.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv = (instanceMatrix * vec4(position,1.0)).xz / '+size+'.0;')}
 m.customProgramCacheKey=()=>src
 render()
 }
 img.src=src+'.webp'
 }
 function render(){
 let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 if(gl.domElement.clientWidth!==w||gl.domElement.clientHeight!==h)gl.setSize(w,h)
 let width=Math.max(132,111*w/h)/mag,height=width*h/w
 Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
 camera.position.set(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev)).multiplyScalar(180).add(end)
 camera.lookAt(end);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 gl.render(s,camera)
 marks.forEach(([el,p],i)=>{let v=p.clone();if(i<2&&!roof.visible)v.y=1
 v.project(camera);el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%';el.hidden=!showNumbers||(chosen!==-1&&chosen!==i&&mag>1.45)})}
 function zoom3(f){mag=clamp(mag*f,.72,5.5);render()}
 function update(focus){if(chosen>=0&&focus){pathA.visible=pathB.visible=false;activeCam(-1);$("hint").textContent="Потяните для поворота";let [n,t,x,z,w,d]=objects[chosen];mag=Math.min(3.55,89/w);end.set(x+w/2,1.6,z+d/2)}render()}
 let cams=all('.cameras button')
 function activeCam(i){cams.forEach((b,j)=>b.classList.toggle('on',i===j))}
 function selectCam(i){
 let [a,e,m,x,y,z]=[[.41,.80,1,48,1,36],[.48,.37,2.16,71,2,54],[.59,.94,2.77,36,1.3,15],[.17,1.12,1.04,48,1,36],[-.81,.59,1.91,24,1,26.5]][i]
 angle=a;elev=e;mag=m;end.set(x,y,z);activeCam(i)
 roof.visible=i!==2;pathA.visible=i===3;pathB.visible=i===4
 showNumbers=i===0;$('labels').classList.toggle('on',showNumbers)
 $('roof').textContent=roof.visible?'Снять крыши':'Вернуть крыши';$('roof').classList.toggle('on',!roof.visible)
 $('hint').textContent=['Потяните для поворота','Южный въезд · 8 м','Секции первого ангара','Охра · подвоз','Красный · вывоз'][i]
 gl.shadowMap.needsUpdate=true
 choose(-1,false);cx=48;cz=36;scale=1
 const summaries=[null,['Главный въезд','С юга грузовая машина попадает на продольный проезд шириной 8 м. Справа по ходу проезда расположена зелёная полоса, слева бытовой блок.'],['Внутри ангара для овец','Сверху видны два ряда секций и проход. Размеры и расчёт вместимости приведены на вкладке «Ангар».'],['Подвоз кормов','Золотистый пунктир показывает путь от южных ворот к складу и вдоль северного ангара. Для реальной машины нужно проверить повороты и обратный путь.'],['Вывоз без хранения на участке','Красная линия ведёт от межкорпусного проезда к воротам шириной 5 м. Место прямой погрузки обозначено на генплане номером 10.']]
 if(i)document.querySelector('.detail').innerHTML='<b>'+summaries[i][0]+'</b><p>'+summaries[i][1]+'</p>'
 render()
 }
 cams.forEach((b,i)=>b.onclick=()=>selectCam(i))
 function home(){selectCam(0)}
 $('labels').classList.add('on');$('labels').onclick=()=>{showNumbers=!showNumbers;$('labels').classList.toggle('on',showNumbers);render()}
 $('roof').onclick=()=>{roof.visible=!roof.visible;$('roof').textContent=roof.visible?'Снять крыши':'Вернуть крыши';$('roof').classList.toggle('on',!roof.visible);gl.shadowMap.needsUpdate=true;render()}
 interact(host,(dx,dy)=>{angle-=dx*.009;elev=clamp(elev+dy*.008,.22,1.51);render()})
 $('snap').onclick=()=>{
 let cn=document.createElement('canvas'),sw=host.clientWidth,sh=host.clientHeight
 let div=sw/sh
 cn.width=1400;cn.height=Math.round(1400/div)+122
 let ctx=cn.getContext('2d')
 ctx.fillStyle='#e2eae4';ctx.fillRect(0,0,cn.width,cn.height)
 gl.render(s,camera)
 ctx.drawImage(gl.domElement,0,0,cn.width,cn.height-122)
 ctx.fillStyle='#183c33';ctx.fillRect(0,cn.height-122,cn.width,122)
 ctx.fillStyle='#ffffff';ctx.font='bold 34px Arial';ctx.fillText('Южный двор    /    Карантинная площадка',38,cn.height-71)
 ctx.font='25px Arial';ctx.fillText('Демонстрационный макет    ·    96 × 72 м    ·    Условный участок',38,cn.height-28)
 let a=document.createElement('a');a.download='Dvor-3D.png';a.href=cn.toDataURL();a.click()
 }
 sceneUI={render,zoom:zoom3,reset:home,update};new ResizeObserver(render).observe(host);render();finishes.forEach(loadFinish)
}
function fallback(){
 document.querySelector('[data-view=model]').hidden=true;switchView('plan')
 $('keys').insertAdjacentHTML('beforebegin','<p>3D недоступно в этом браузере. Попробуйте открыть ссылку в Safari или Chrome.</p>')}
try{model()}catch(err){console.error(err);fallback()}
