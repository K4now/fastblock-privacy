function raster(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let buf,depth,pixels,W,H,batches,frame=0,last=0,pattern,inv
 function setSize(w,h){let r=Math.min(2,Math.sqrt(2100000/(w*h)))
 W=canvas.width=Math.floor(w*r);H=canvas.height=Math.floor(h*r)
 canvas.style.width=w+'px';canvas.style.height=h+'px';buf=ctx.createImageData(W,H);pixels=new Uint32Array(buf.data.buffer);depth=new Float32Array(W*H)}
 function collect(s){
 let arr=[]
 s.updateMatrixWorld()
 s.traverse(mesh=>{
 if(!mesh.isMesh)return
 let g=mesh.geometry,p=g.attributes.position,q=g.index,count=mesh.isInstancedMesh?mesh.count:1
 let points=new Float32Array(p.count*count*3),faces=[],mat=new THREE.Matrix4(),v=new THREE.Vector3(),a=new THREE.Vector3(),b=a.clone(),c=a.clone(),sun=new THREE.Vector3(-.5,.84,.35).normalize(),rgb=mesh.material.color.getHex()
 for(let n=0;n<count;n++){
 if(mesh.isInstancedMesh){mesh.getMatrixAt(n,mat);mat.premultiply(mesh.matrixWorld)}else mat.copy(mesh.matrixWorld)
 const k=n*p.count*3
 for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(mat).toArray(points,k+i*3)
 for(let i=0;i<(q?q.count:p.count);i+=3){
 let u=k+3*(q?q.getX(i):i),w=k+3*(q?q.getX(i+1):i+1),t=k+3*(q?q.getX(i+2):i+2)
 a.fromArray(points,u);b.fromArray(points,w).sub(a);c.fromArray(points,t).sub(a);b.cross(c).normalize()
 let l=.65+.11*b.y+.33*Math.max(0,b.dot(sun)),cl=x=>Math.min(255,Math.round((x&255)*l))
 faces.push(u,w,t,cl(rgb>>16)|(cl(rgb>>8)<<8)|(cl(rgb)<<16)|0xff000000)
 }}
 arr.push({mesh,points,faces:new Int32Array(faces),projected:new Float32Array(points.length)})
 })
 return arr
 }
 function tri(ax,ay,az,bx,by,bz,cx,cy,cz,color,shadow){
 const x1=bx-ax,y1=by-ay,x2=cx-ax,y2=cy-ay,det=x1*y2-x2*y1
 if(det>=-.00001)return
 let top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
 if(top>bottom||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>=W)return
 let dx=((bz-az)*y2-(cz-az)*y1)/det,dy=((cz-az)*x1-(bz-az)*x2)/det
 let ia=x1/y1,ib=x2/y2,ic=(cx-bx)/(cy-by)
 for(let y=top;y<=bottom;y++){
 let s1=y>=ay,s2=y>=by,s3=y>=cy
 if(s1===s2&&s2===s3)continue
 let x=(s1!==s2)?ax+(y-ay)*ia:ax+(y-ay)*ib
 let end=(s2!==s3)?bx+(y-by)*ic:ax+(y-ay)*ib
 let left=Math.max(0,Math.ceil(Math.min(x,end))),right=Math.min(W-1,Math.floor(Math.max(x,end)))
 let z=az+(left-ax)*dx+(y-ay)*dy
 for(let j=y*W+left,limit=y*W+right;j<=limit;j++,z+=dx)if(z<depth[j]){
 if(shadow){if(depth[j]-z>.00086||pixels[j]>>>24===254)continue
 let old=pixels[j];pixels[j]=(((old&0xfcfcfc)>>>2)*3)|0xfe000000}
 else{depth[j]=z
 if(!pattern)pixels[j]=color
 else{
 let sx=(j%W)*2/W-1,sy=1-y*2/H,sc=512/pattern.size
 let u=(inv[0]*sx+inv[4]*sy+inv[8]*z+inv[12])*sc,v=(inv[2]*sx+inv[6]*sy+inv[10]*z+inv[14])*sc
 let l=pattern.tone[((v&511)*512)+(u&511)]/224
 pixels[j]=((color&255)*l)|((((color>>8)&255)*l)<<8)|((((color>>16)&255)*l)<<16)|0xff000000
 }}
 }}}
 function paint(s,cam){
 if(!W||!H)return
 batches??=collect(s)
 depth.fill(2);pixels.fill(0)
 let m=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
 inv=new THREE.Matrix4().multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse).elements
 for(let pass=0;pass<2;pass++)for(let {mesh,points:p,faces:f,projected:v} of batches){
 if(!mesh.parent.visible||!mesh.visible)continue
 pattern=mesh.material.userData.pattern
 for(let i=0;i<p.length;i+=3){
 let x=p[i],y=p[i+1],z=p[i+2]
 if(pass){x+=.59*y;z-=.42*y;y=.175}
 v[i]=(m[0]*x+m[4]*y+m[8]*z+m[12]+1)*W*.5
 v[i+1]=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*H*.5
 v[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14]}
 for(let i=0;i<f.length;i+=4){let a=f[i],b=f[i+1],c=f[i+2]
 if(pass&&Math.max(p[a+1],p[b+1],p[c+1])<.28)continue
 tri(v[a],v[a+1],v[a+2],v[b],v[b+1],v[b+2],v[c],v[c+1],v[c+2],f[i+3],pass)}
 }
 ctx.putImageData(buf,0,0)
 }
 return {domElement:canvas,setSize,shadowMap:{},setPixelRatio(){},render(s,cam){if(!last){last=1;paint(s,cam)}else if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint(s,cam)})}}
}
function renderer3(){
 const canvas=document.createElement('canvas')
 try{let context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(context)return new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})}catch{}
 return raster()
}
