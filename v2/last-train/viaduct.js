import * as T from '../../shared/three.module.min.js'
const PI=Math.PI, TAU=2*PI, {sin,cos}=Math
const V=T.Vector3, elevation=.91
const metal=new T.ShaderMaterial({
 vertexShader:`
   attribute vec4 tint;
   varying vec4 paint;
   varying vec3 n;
   varying vec3 v;
   varying vec3 local;
   void main(){
     local=position;n=normalize(normalMatrix*normal);
     v=(modelViewMatrix*vec4(position,1.)).xyz;
     paint=tint;
     gl_Position=projectionMatrix*vec4(v,1.);
   }`,
 fragmentShader:`
   varying vec4 paint;
   varying vec3 n;
   varying vec3 v;
   varying vec3 local;
   void main(){
     vec3 N=normalize(n);
     vec3 key=normalize(vec3(-.38,.72,.74));
     vec3 rim=normalize(vec3(.92,.45,-.18));
     float light=max(0.,dot(N,key));
     float edge=max(0.,dot(N,rim));
     float fresnel=pow(clamp(1.-N.z,0.,1.),3.);
     float glaze=paint.w;
     float glint=pow(max(0.,dot(N,normalize(key+vec3(0.,0.,1.)))),36.);
     float gold=pow(max(0.,dot(N,normalize(rim+vec3(0.,0.,1.)))),18.);
     float shade=clamp(.6+N.y*.5+N.z*.17,0.,1.);
     vec3 indirect=mix(vec3(.18,.22,.39),vec3(.61,.64,.72),shade);
     vec3 c=paint.rgb*(indirect+vec3(.49,.45,.36)*light+vec3(.6,.38,.21)*edge);
     c+=glaze*(glint*vec3(.37,.4,.43)+gold*vec3(.74,.46,.27)+fresnel*vec3(.17,.31,.39));
     c+=vec3(.006,.025,.044)*(1.-light);
     c=mix(c,paint.rgb,clamp(-glaze,0.,1.));
     // Brushed highlights across the enamel, dark seams where the rails meet it.
     if(glaze>0. && paint.r>.73 && N.y>.42) {
       float z=local.z;
       if(paint.g<.5){
         float shadow=exp(-abs(abs(z-4.)-54.)*.11);
         c*=1.-shadow*.68;
         c*=.86+.12*(1.-smoothstep(-100.,115.,z));
         c+=vec3(.32,.24,.2)*exp(-pow(abs(z+19.-18.*sin(v.x*.005))*.048,2.));
         c+=vec3(.21,.15,.1)*exp(-pow(abs(z+110.)*.1,2.));
       }else{
         float fall=clamp(.39+.0026*z-.0016*local.x,0.,1.);
         c=mix(c,vec3(1.,.69,.055),.60*fall*fall);
         c+=vec3(.1,.08,.25)*exp(-abs(z+.24*local.x+95.)*.024);
         float well=length(vec2(local.x/118.,(z-7.)/93.));
         c*=.78+.22*smoothstep(.93,1.2,well);
       }
     }
     if(local.y< -153. && glaze>=0.) {
       c+=vec3(.07,.28,.32)*(.24+.76*smoothstep(0.,.8,N.x))*smoothstep(0.,680.,-local.y-153.);
       c*=.65+.35*smoothstep(0.,139.,-local.y-153.);
       float lamp=length(vec2(local.x*2.,local.y+(local.z>70.?220.:189.)));
       c+=vec3(.89,.42,.075)*exp(-lamp*.053);
     }
     gl_FragColor=vec4(c,1.);
   }`
})
const unit=new T.BoxGeometry()
const shapes=new Map()
function cached(key,build){
 if(!shapes.has(key))shapes.set(key,build())
 return shapes.get(key)
}
// One batch per moving part. Local Y points up, X follows the track.
export class Casting{
 pos=[]; norm=[]; color=[]; indices=[]
 add(geom,col,x,y,z,w,h,d,shine=0,rx=0,ry=0,rz=0){
   const tint=[col>>16,(col>>8)&255,col&255].map(x=>x/255)
   const rot=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   const m=new T.Matrix4().compose(new V(x,y,z),rot,new V(w,h,d)), nm=new T.Matrix3().getNormalMatrix(m)
   let i=this.pos.length/3
   const v=new V()
   for(let j=0;j<geom.attributes.position.count;j++){
     v.fromBufferAttribute(geom.attributes.position,j).applyMatrix4(m)
     this.pos.push(v.x,v.y,v.z)
     v.fromBufferAttribute(geom.attributes.normal,j).applyMatrix3(nm).normalize()
     this.norm.push(v.x,v.y,v.z);this.color.push(...tint,shine)
     if(!geom.index)this.indices.push(i+j)
   }
   if(geom.index)for(const j of geom.index.array)this.indices.push(i+j)
 }
 box(col,x,y,z,w,h,d,s=.18,rx=0,ry=0,rz=0){this.add(unit,col,x,y,z,w,h,d,s,rx,ry,rz)}
 rod(col,x,y,z,w,h,d,s=.18,n=32){
   this.add(cached('rod'+n,()=>new T.CylinderGeometry(.5,.5,1,n)),col,x,y,z,w,h,d,s)
 }
 slab(col,x,y,z,w,h,d,r,b=1,s=.45){
   this.add(cached([w,h,d,r,b].join(),()=>{
     const f=new T.Shape(), u=w/2-b, v=d/2-b
     f.moveTo(-u+r,-v);f.lineTo(u-r,-v);f.quadraticCurveTo(u,-v,u,-v+r)
     f.lineTo(u,v-r);f.quadraticCurveTo(u,v,u-r,v);f.lineTo(-u+r,v)
     f.quadraticCurveTo(-u,v,-u,v-r);f.lineTo(-u,-v+r);f.quadraticCurveTo(-u,-v,-u+r,-v)
     return new T.ExtrudeGeometry(f,{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6}).center().rotateX(-PI/2)
   }),col,x,y,z,1,1,1,s)
 }
 mesh(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(this.norm,3))
   g.setAttribute('tint',new T.Float32BufferAttribute(this.color,4))
   g.setIndex(this.indices)
   return new T.Mesh(g,metal)
 }
}
const glass=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`
   varying vec3 point;
   void main(){
     point=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
 `,fragmentShader:`
   varying vec3 point;
   void main(){
     vec2 p=point.xz;
     float y=p.y+.18*p.x;
     float edge=smoothstep(.65,1.,length(p));
     float sky=1.-smoothstep(-.9,.01,y+.19*p.x*p.x);
     float catchlight=smoothstep(.5,.84,p.y)*(1.-smoothstep(.1,.75,abs(p.x-.17)));
     gl_FragColor=vec4(mix(vec3(.33,.63,1.),vec3(.95,1.,1.),sky),
       .04+.41*sky+.18*edge+.49*catchlight);
   }
 `
})
export function dome(parent,y=33,radius=70){
 const cover=new T.Mesh(new T.SphereGeometry(1,64,24,0,TAU,0,PI*.5),glass)
 cover.position.y=y;cover.scale.set(radius,16,radius);parent.add(cover)
}
const charcoal=0x123145, black=0x081624, steel=0x4c7889, rim=0x82b4b4, amber=0xffa144, lemon=0xfbff81, light=0xfff3bc
export function pier(a,x,top,long,station){
 const w=station?94:47, d=station?119:68
 for(const j of [-1,1]){
   const z=j*d*.51
   a.box(charcoal,x,top-long/2,z,w,long,d*.49)
   a.box(steel,x-w*.35,top-long/2,z+d*.24,4,long,3)
   a.box(0x071929,x,top-long/2,z+d*.244,w*.45,long,3)
   a.box(0x214659,x,top-87,z+d*.25,w*.32,46,3)
   a.box(amber,x,top-88,z+d*.27,w*.29,7,3,-1)
   a.box(light,x,top-89,z+d*.28,w*.24,3,3,-1)
   a.box(0x2e6076,x-w*.31,top-long/2,z+d*.265,3,long,5)
   a.box(0x4e7681,x+w*.4,top-long/2,z+d*.258,2,long,4)
   for(let t=123;t<long;t+=174){
     a.box(black,x,top-t,z,w+2,6,d*.57)
     a.box(steel,x,top-t-4,z,w+2,2,d*.56)
   }
   a.box(black,x,top-26,z,w+4,54,d*.51)
 }
 for(const j of [-1,1]){
   a.box(charcoal,x+j*w*.59,top-34,0,w*.36,66,d*1.22,.3,0,0,-j*.64)
   a.box(0x3a6675,x+j*w*.6,top-31,d*.64,4,71,4,.3,0,0,-j*.64)
 }
 a.box(steel,x,top-19,0,w+12,18,d*1.75)
 for(const j of [-1,1])a.box(charcoal,x,top-39,j*d*.73,w+10,18,d*.58,.24,-j*.8)
 a.box(black,x,top-6,0,w+21,15,d*1.9)
 a.box(0x346079,x,top+2,0,w+24,10,d*1.97)
}
export function concourse(a){
 // A stepped roof, balcony fascia, glazed platform and canopy louvres.
 a.slab(black,0,-118,0,291,26,304,30,4)
 a.slab(steel,0,-103,0,299,14,312,33,3)
 a.slab(rim,0,-95,0,296,4,309,33,1)
 a.slab(0x0c2337,0,-63,0,262,62,266,21,2)
 for(const j of [-1,1]){
   for(let i=-3;i<=3;i++){
     const x=i*34
     a.box(0xcb7139,x,-65,j*134,30,43,2,-1)
     a.box(0xffcf7a,x,-60,j*136,29,32,2,-1)
     a.box(0xfff4c4,x,-50,j*137,29,8,2,-1)
     a.box(black,x+16,-65,j*136,5,59,6)
     a.box(black,j*132,-65,x,3,58,5)
     a.box(0xefa968,j*132,-66,x+15,2,36,24,-1)
   }
   a.box(black,0,-77,j*138,247,3,3)
   for(let x of [-121,121])a.rod(steel,x,-63,j*133,13,60,13,.8)
   a.box(0xffdea0,0,-90,j*145,250,2,3,-1)
 }
 a.slab(black,0,-33,0,276,23,297,26,3)
}
export function canopy(a){
 concourse(a)
 a.slab(0xe99235,0,-22,0,281,9,307,31,2)
 a.slab(0x795027,0,-15,0,278,9,303,30,1)
 a.slab(0xfacf43,0,-6,0,284,17,310,30,4)
 a.slab(0xfffbb2,0,2,0,282,6,308,30,2)
 a.slab(0xe2ad32,0,5,0,271,4,296,27,1)
 a.slab(0xffef56,0,7,0,268,7,293,27,2.5)
 for(let j of [-1,1]){
   for(let i=-2;i<=2;i++){
     a.box(0xd8a732,0,10.6,j*(119+4*i),107-6*Math.abs(i),.6,1,.1)
   }
   for(let i of [-1,1]){
     a.rod(0xe5ac33,104*i,11,117*j,10,2,10)
     a.rod(0x495263,104*i,12,117*j,6,2,6,.7,8)
   }
 }
 // Cast almond rim with a recessed optical well.
 const f=new T.Shape()
 f.moveTo(-115,0);f.bezierCurveTo(-55,-117,55,-117,115,0);f.bezierCurveTo(55,117,-55,117,-115,0)
 const ring=cached('almond',()=>new T.ExtrudeGeometry(f,{depth:2,bevelSize:2,bevelThickness:2,bevelSegments:4,curveSegments:48}).rotateX(-PI/2))
 a.add(ring,0xfffdb5,0,12,1,1.055,1,1.07)
 a.add(ring,0xd39a2b,0,14,-1,1.035,1,1.04)
 a.add(ring,0x102237,0,17,0,1,1,1,.7)
 a.add(ring,0x040d20,0,20,0,.96,1,.93)
 a.rod(0x305075,0,23,0,153,7,153,.8,80)
 a.rod(black,0,27,0,149,5,149,.7,80)
 a.rod(0x489aff,0,30,0,141,3,141,-1,80)
 a.rod(0x1a4eba,0,32,0,133,3,133,.6,80)
 for(let j=0;j<88;j++){
   const t=j*TAU/88
   a.box(j%4===0?0xa2f4ff:0x559aff,sin(t)*59,33.8,cos(t)*59,1.35,1,j%4===0?12:7,-1,0,t)
 }
 a.rod(0x061225,0,34,0,102,5,102,.8,80)
 a.rod(0x183573,0,37,0,96,3,96,.3,80)
 a.rod(0x050d21,0,39,0,79,3,79,.1,80)
 a.rod(0xffffff,-19,41,-22,26,1,26,-1)
 a.rod(0x93cfff,4,41,-31,8,1,8,-1)
}
function connector(a,x,w){
 a.box(charcoal,x,-71,0,w,55,212)
 a.box(steel,x,-82,0,w,15,218)
 a.box(black,x,-46,0,w,22,218)
 for(let j of [-1,1]){
   a.box(rim,x,-39,j*108,w,6,6)
   a.box(black,x,-31,j*54,w,12,12)
   a.box(steel,x,-23,j*54,w,6,9)
 }
}
function tie(a,p,mark,refused){
 const w=p*.805
 a.box(black,0,-66,0,p+.05,47,215)
 a.box(0x452039,0,-48,0,p+.05,31,241)
 a.box(0x344c5e,0,-83,0,p+.05,9,227)
 a.box(steel,0,-90,0,p+.05,6,213)
 a.box(0x131e31,0,-96,0,p+.05,7,197)
 a.slab(0xb22238,0,-43,0,w+1,40,252,3,3)
 a.slab(0xff5050,0,-28,0,w,23,252,3,4,.32)
 a.box(0xffa175,-w*.36,-16.4,0,2,1,242,-1)
 a.box(0xbf2536,w*.39,-16.4,0,1.8,1,242,-1)
 a.box(0xec3548,0,-48,126,w-5,18,1,-.56)
 for(let j of [-1,1]){
   a.box(0x99213b,0,-16,j*56,w,2,31)
   a.box(black,0,-14,j*54,w,4,19)
   a.box(steel,0,-9,j*54,p+.05,8,8,.8)
   a.box(0xb5d7cb,0,-4,j*54,p+.05,3,8,.8)
   a.box(light,0,-2,j*54-2,p+.05,1,2,-1)
   if(mark)a.box(light,0,-16,j*111,9,2,13,-1)
 }
 if(refused)a.box(black,0,-15,0,p*.99,5,9,.1,0,.32)
}
export const clamp=t=>Math.max(0,Math.min(1,t))
export function viaduct(scene,{x,y,items,slope=.345,scale=1,columns=true,depth=0}){
 const theta=Math.atan(slope/sin(elevation)), unitX=1/cos(theta)
 const track=new T.Group(), run=new T.Group()
 scene.add(track);track.position.set(x,1080-y,depth)
 track.rotation.x=elevation;track.scale.setScalar(scale)
 track.add(run);run.rotation.y=theta
 const p=26*unitX, start=155*unitX, end=start+p*items.length
 function station(X,side){
   const a=new Casting()
   if(columns)pier(a,0,-132,1650,true)
   canopy(a)
   const len=start-128
   connector(a,side*(128+len/2),len)
   const o=a.mesh();o.position.x=X;run.add(o)
   dome(o)
   return o
 }
 const first=station(0,1), last=station(end+start,-1)
 const bays=items.map((it,i)=>{
   const a=new Casting()
   tie(a,p,(i+1)%5===0,it.state&&it.state!=='completed')
   const support=columns&&[9,21,35].includes(i)&&items.length-i>4
   if(support)pier(a,0,-101,1650,false)
   const m=a.mesh();m.userData.event=it;m.userData.pier=support
   run.add(m);m.position.x=start+p*(i+.5)
   return m
 })
 function pose(n,second,age){
   bays.forEach((o,i)=>{
     const t=age===undefined?Number(i<n):clamp((age-15*i)/280)
     o.visible=t>0
     const k=(1-t)**3
     o.position.y=k*54
     o.scale.z=1-k*.76;o.rotation.z=o.userData.pier?0:-k*.34
   })
   last.visible=second>0
   last.position.y=145*(1-second)**3
   last.scale.setScalar(1-.14*(1-second)**3)
 }
 return {first,bays,last,track,pose,animate(ms){
   let delay=(items.length-1)*15+350
   pose(items.length,clamp((ms-delay)/420),ms)
   return ms<delay+420
 }}
}
