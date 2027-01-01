import * as T from '../../shared/three.module.min.js'
import {Casting,canopy,clamp,dome} from './viaduct.js'
const tau=2*Math.PI, sin=Math.sin, cos=Math.cos
const ink=0x072131, rail=0x7aa7b0, metal=0x345e73, bright=0xffedba, gold=0xffad40, lemon=0xfbff81, blue=0x479fff
const angle=.96, lift=sin(angle)
const loc=(scene,part,x,y,scale=1,turn=0)=>{
 const g=new T.Group(),obj=part.mesh()
 g.position.set(x,1080-y,0);g.rotation.x=angle;g.scale.setScalar(scale)
 g.add(obj);obj.rotation.y=turn;scene.add(g)
 return g
}
export function railway(scene,feedersOnly=false){
 const geo=new Casting(),trains=[]
 const slabs=[
   [0,-31,69,22,ink],[0,-19,64,10,metal],[0,-11,60,7,ink],
   [22,0,5,6,rail],[-22,0,5,6,rail],[22,3,3,1,bright],[-22,3,3,1,bright]
 ]
 // Sweep each moulding as a continuous strip, mitring corners on the branching lines.
 function line(points,col,lvl=0,sw=1){
   const path=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,lvl,y/lift)))
   const count=Math.ceil(path.getLength()/7)
   const normals=[]
   const centers=path.getSpacedPoints(count)
   for(let i=0;i<=count;i++){
     const d=path.getTangentAt(i/count)
     normals.push(new T.Vector3(-d.z,0,d.x))
   }
   for(const [x,h,w,d,color] of [...slabs,[0,1,23,8,col]]){
     let pos=[],ix=[]
     for(let i=0;i<=count;i++){
       for(const [u,v] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
         let p=centers[i].clone().addScaledVector(normals[i],sw*(x+w*u/2))
         pos.push(p.x,p.y+h+d*v/2,p.z)
       }
       if(i<count)for(let j=0;j<4;j++){
         const a=i*4+j,b=i*4+(j+1)%4
         ix.push(a,a+4,b,b,a+4,b+4)
       }
     }
     const buf=new T.BufferGeometry()
     buf.setAttribute('position',new T.Float32BufferAttribute(pos,3));buf.setIndex(ix)
     const flat=buf.toNonIndexed();flat.computeVertexNormals()
     geo.add(flat,color,0,0,0,1,1,1,color===col?-.92:.25)
   }
 }
 const colors=[0x70c1fb,0xff9274,0xf5de76,0x4be5c9,0x92a3fe]
 for(let i=0;i<5;i++){
   const j=i-2, y=429+j*91
   line([[feedersOnly?-60:91,y],[247,y],[312,y-j*5],[435,419+j*39],[625,419+j*17]],colors[i],-i*.25, .83)
   const wagon=new Casting()
   commuter(wagon,190+(i%2)*41,y/lift,colors[i],feedersOnly?i:null)
   const train=wagon.mesh()
   train.rotation.x=angle;train.position.y=1080;scene.add(train);trains.push(train)
 }
 if(feedersOnly){
   const obj=geo.mesh()
   obj.rotation.x=angle;obj.position.y=1080;scene.add(obj)
   return trains
 }
 line([[650,404],[795,404],[959,299],[1191,299],[1357,404],[1432,404]],blue)
 line([[650,426],[795,426],[959,535],[1191,535],[1357,426],[1432,426]],0x5de2c7)
 line([[922,300],[985,323],[1165,514],[1222,538]],blue,-12,.78)
 line([[922,534],[985,511],[1165,320],[1222,296]],0x5de2c7,-8,.78)
 line([[1380,415],[1720,415]],lemon)
 line([[632,504],[632,659],[576,731],[431,732]],gold,-11,.7)
 for(const [x,y,angle] of [[436,419,0],[1080,299,0],[1080,535,0],[1562,415,0],[621,680,1.04]]){
   for(const j of [-1,1])geo.box(ink,x+11*j*sin(angle),11,y/lift+j*11*cos(angle),43,5,15,0,0,angle+j*.66)
   for(const j of [-1,1])geo.box(bright,x+11*j*sin(angle),14,y/lift+j*11*cos(angle),39,4,10,-1,0,angle+j*.66)
 }
 let obj=geo.mesh()
 obj.rotation.x=angle;obj.position.y=1080;scene.add(obj)
 return trains
}
function commuter(a,x,z,col,source){
 a.slab(ink,x,10,z,168,14,61,14,2)
 for(let j of [-1,1]){
   a.slab(ink,x-43*j,18,z,41,12,65,5,2)
   a.box(rail,x-43*j,20,z+32,28,5,3)
 }
 a.slab(col,x,24,z,172,15,65,14,3)
 a.slab(0x102c44,x,43,z,169,25,63,14,3)
 a.slab(0xecf4de,x-9,58,z,146,9,62,12,3)
 for(let j of [-1,1]){
   a.box(0xffdc93,x+80,35,z+j*20,11,6,6,-1)
   for(let i=-2;i<=2;i++){
     a.box(0xe8e6ce,x+26*i-11,43,z+j*32,3,20,1)
     a.box(0x53849a,x+26*i+2,43,z+j*32,19,13,1)
   }
 }
 a.slab(col,x-10,64,z,130,5,52,9,1)
 if(source===null){
   a.slab(rail,x-30,68,z,42,5,22,3,1)
   for(let j=-3;j<=3;j++)a.box(ink,x-30+j*5,71,z,2,1,15)
 }else cargo(a,x-10,z,source,col)
 a.slab(0x0e2e40,x+69,55,z,22,8,51,6,1)
 a.slab(0x47758d,x+69,59,z,15,3,39,5,1)
}
function station(scene){
 const s=new Casting()
 canopy(s)
 const base=loc(scene,s,632,425,.93,.14)
 base.position.z=500;dome(base.children[0])
 return base
}
function gear(scene,x,y,scale){
 const a=new Casting()
 for(let j=0;j<18;j++){
   const t=j/18*tau
   a.box(gold,sin(t)*80,11,cos(t)*80,19,27,25,.7,0,t)
 }
 a.rod(0x865331,0,5,0,164,22,164,.5,60)
 a.rod(gold,0,18,0,161,15,161,.7,60)
 a.rod(0xffde75,0,26,0,154,4,154,.8,60)
 a.rod(ink,0,28,0,130,4,130,.3,60)
 a.rod(metal,0,34,0,54,15,54,.7)
 for(let j=0;j<6;j++){
   const t=j*tau/6
   a.box(gold,sin(t)*47,33,cos(t)*47,14,9,42,.8,0,t)
   a.rod(0xb57436,sin(t)*71,29,cos(t)*71,8,3,8)
 }
 a.rod(rail,0,44,0,38,9,38,.9,8)
 a.rod(ink,0,49,0,15,4,15,.45,8)
 const obj=loc(scene,a,x,y,scale);obj.position.z=690
 return obj.children[0]
}
function watcher(scene){
 const a=new Casting()
 a.rod(ink,0,-62,0,218,26,218,.4,64)
 a.rod(rail,0,-46,0,213,9,213,.5,64)
 a.rod(metal,0,-20,0,170,55,170,.5,64)
 a.rod(ink,0,-6,0,180,21,180,.5,64)
 for(let i=0;i<25;i++){
   let t=i*tau/25
   a.box(0xffc470,sin(t)*91,-5,cos(t)*91,14,12,3,-1,0,t)
 }
 a.rod(gold,0,11,0,196,14,196,.5,64)
 a.rod(0xff6c4d,0,19,0,191,11,191,.4,64)
 a.rod(ink,0,27,0,172,13,172,.7,64)
 a.rod(0x417c98,0,40,0,152,20,152,1,64)
 a.rod(ink,0,50,0,138,14,138,.8,64)
 a.rod(blue,0,59,0,125,6,125,-1,64)
 for(let j=0;j<40;j++){
   let t=j*tau/40
   a.box(0x89ebff,sin(t)*55,63,cos(t)*55,2,2,8,-1,0,t)
 }
 a.rod(0x092551,0,64,0,98,7,98,.9,64)
 a.rod(0x040e23,0,69,0,77,6,77,.7,64)
 a.rod(0xffffff,-18,73,-18,25,2,25,-1)
 a.rod(0xa8def1,7,73,-25,8,2,8,-1)
 for(let j of [-1,1]){
   a.rod(metal,87*j,35,0,14,79,14)
   a.rod(lemon,87*j,78,0,18,10,18,-1)
 }
 const obj=loc(scene,a,1412,431,1.01);obj.position.z=570;dome(obj.children[0],65,60)
}
function ticket(scene){
 const a=new Casting()
 a.slab(ink,0,-7,0,178,21,220,12,3)
 a.slab(gold,0,6,0,178,13,220,12,3)
 a.slab(0xfff6cf,0,16,0,173,10,216,11,3)
 a.box(0x00696e,0,22,-67,171,2,37)
 for(let i=-4;i<=4;i++)a.box(metal,i*18,22,62,10,1,2)
 a.rod(ink,-85,22,62,19,2,19)
 a.rod(ink,85,22,62,19,2,19)
 for(let i=-10;i<=10;i++)a.box(ink,i*6,22,83,1+(i*i%4),2,18)
 a.box(0x07857f,-23,23,12,46,3,17,.2,0,-.78)
 a.box(0x07857f,16,23,-2,83,3,17,.2,0,.88)
 const t=loc(scene,a,1733,432,1,.16);t.position.z=570
 return t
}
export function exchange(scene,copy,play){
 const trains=railway(scene)
 station(scene);watcher(scene)
 const slip=ticket(scene)
 const gears=[gear(scene,352,758,1),gear(scene,478,716,.53)]
 copy.innerHTML=`<section class="map">
   <h2 style="--x:212px;--y:85px">Day logs</h2>
   <h2 style="--x:632px;--y:86px">Local Langfuse</h2>
   <h2 style="--x:1077px;--y:85px">Experiment</h2>
   <h2 style="--x:1412px;--y:194px">Watcher</h2>
   <h2 style="--x:1733px;--y:194px">Next step</h2>
   <span style="--x:632px;--y:174px">Traces and scores</span>
   <span style="--x:1077px;--y:217px">Trace</span>
   <span style="--x:1077px;--y:624px">Trace + scores</span>
   <h3 style="--x:360px;--y:868px">Moves per look</h3>
   <span style="--x:360px;--y:930px">Our code</span>
 </section>`
 play(ms=>{
   const t=clamp(ms/1030)
   trains.forEach((train,i)=>train.position.x=-92*(1-clamp((ms-51*i)/610))**3)
   gears[0].rotation.y=-1.9*(1-t)**2;gears[1].rotation.y=3.8*(1-t)**2
   slip.position.x=1733-72*(1-clamp((ms-710)/410))**3
   return ms<1120
 })
}

// Relief on the roofs of the five feeder cars, only in the talk.
function cargo(a,x,z,source,col){
 const bar=(dx,dz,w,d,angle=0)=>a.box(ink,x+dx,70,z+dz,w,4,d,-1,0,angle)
 if(source<2){
   const side=source?1:-1
   a.slab(ink,x,69,z-3,68,4,33,9,1,-1)
   a.box(ink,x+side*19,69,z+13,16,4,15,-1,0,.78)
   for(const i of [-1,0,1])a.rod(col,x+i*16,72,z-3,8,3,9,-1)
 }else if(source===2){
   for(const i of [-1,0,1]){
     bar(-30,i*16,9,10)
     bar(8,i*16,49,7)
   }
 }else if(source===3){
   a.slab(ink,x,69,z,71,4,45,5,1,-1)
   a.slab(col,x,72,z,59,3,33,3,1,-1)
   a.rod(ink,x+16,75,z-6,11,3,12,-1)
   for(const [dx,dz,w,angle] of [[-19,4,26,.77],[-4,4,26,-.77],[10,9,16,.76],[19,9,16,-.76]]){
     a.box(ink,x+dx,76,z+dz,w,4,8,-1,0,angle)
   }
 }else{
   bar(-18,-9,31,10,-.67)
   bar(-18,9,31,10,.67)
   bar(19,16,32,9)
 }
}
