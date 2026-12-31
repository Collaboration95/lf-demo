// The same hoist opens and closes the talk. Each finger rotates about a steel pin.
// Local X runs across the machine, Y comes out of its face, Z points down.
import * as T from '../../shared/three.module.min.js'
import {Casting,clamp} from './viaduct.js'
const ink=0x081a2b,black=0x041224,slate=0x183e54,steel=0x49798b,silver=0x9dc1bd
const light=0xfffac8,yellow=0xffee50,amber=0xf3a328,red=0xff5151,ox=0x872138
const pi=Math.PI
export const closeAt=3000
function casting(a,col,d,y,h,b,gloss=.5){
 const f=new T.Shape()
 for(const [i,[x,z]] of d.entries())i?f.lineTo(x,-z):f.moveTo(x,-z)
 f.closePath()
 const g=new T.ExtrudeGeometry(f,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5})
 g.rotateX(-pi/2)
 a.add(g,col,0,y+b,0,1,1,1,gloss)
 g.dispose()
}
function pin(a,x,y,z,r){
 for(const [size,off,col,n] of [[1,0,ink,56],[.86,2,silver,56],[.76,4,steel,56],[.53,6,black,6],[.37,7,slate,6]]){
   a.rod(col,x,y+off,z,2*r*size,4,2*r*size,.62,n)
 }
}
function axle(a,x,y,z,k){
 function disc(col,r,h,off){a.rod(col,x,y+off*k,z,2*r*k,h*k,2*r*k,.61,80)}
 disc(ink,77,18,0);disc(steel,74,10,10);disc(silver,71,3,16)
 disc(black,68,6,20);disc(slate,63,5,25)
 for(let i=0;i<40;i++){
   const t=i*pi/20
   a.box(i%5?steel:light,x+55*k*Math.sin(t),y+28*k,z+55*k*Math.cos(t),2*k,2,9*k,-.65,0,t)
 }
 disc(black,47,10,30);disc(ox,42,7,36);disc(red,40,7,40)
 pin(a,x,y+44*k,z,25*k)
}
function head(){
 const a=new Casting()
 // Drum, suspension straps, ribbed steel collar.
 for(const j of [-1,1]){
   a.slab(ink,j*106,0,-219,68,113,316,16,4)
   a.slab(steel,j*106,59,-219,51,7,318,9,2)
   a.box(ink,j*105,64,-219,27,5,318)
   for(let i=0;i<6;i++)a.box(silver,j*105,67,-147-29*i,25,2,5)
 }
 a.slab(ink,0,0,-122,366,181,121,31,10)
 a.slab(steel,0,0,-116,378,192,86,28,8)
 a.slab(slate,0,0,-109,367,200,79,23,7)
 for(let j=-6;j<=6;j++)a.box(black,24*j,101,-119,12,6,39)
 a.slab(ink,0,-24,18,554,163,242,68,12)
 a.slab(steel,0,24,18,560,48,248,69,7)
 a.slab(ink,0,66,18,553,46,239,67,6)
 for(const j of [-1,1]){
   a.slab(amber,0,94*j,6,540,25,222,55,7)
   a.slab(light,0,107*j,5,539,6,219,55,2)
 }
 a.slab(yellow,0,122,4,530,29,211,52,9)
 a.slab(amber,0,137,3,500,4,182,39,1)
 a.slab(yellow,0,140,3,494,5,176,37,2)
 for(const j of [-1,1]){
   pin(a,j*211,143,-57,10)
   pin(a,j*211,143,66,10)
 }
 // Inspection cover on the drive end, louvred intake on the other.
 axle(a,-100,146,2,1.07)
 for(let i=-2;i<=2;i++){
   a.slab(0xfff8a4,92,143,i*15-13,142,3,10,4,1)
   a.slab(0xd1922a,92,145,i*15-16,142,3,9,4,1)
   a.slab(slate,92,147,i*15-17,138,2,5,2,.5)
 }
 a.slab(ink,92,144,48,146,9,22,8,3)
 a.box(amber,92,150,48,136,4,11,-1)
 a.box(light,92,153,47,124,2,6,-1)
 a.slab(ink,0,-8,140,165,124,35,9,4)
 a.slab(steel,0,-8,158,147,112,14,5,3)
 a.box(0xffc363,0,-7,166,128,98,6,-1)
 return a.mesh()
}
function finger(closing){
 const a=new Casting()
 // The opening shot uses long, inward-offset jaws. At zero rotation the
 // flat faces of their rubber teeth meet exactly on the centre line.
 const insetX=closing?99:0
 const arm=points=>points.map(([x,z])=>[x-(z>=350?insetX:0),z])
 const outline=[[-57,-18],[59,-23],[175,142],[176,208],[70,483],[37,543],[-24,548],[-24,380],[42,202],[42,172],[-57,59]]
 casting(a,ink,arm(outline),-60,117,9)
 casting(a,ox,arm(outline),-38,91,8)
 casting(a,red,arm(outline),47,26,7)
 const inset=[[3,83],[55,80],[146,160],[146,207],[45,469],[12,486],[7,403],[73,199],[73,160]]
 casting(a,ox,arm(inset),72,8,3)
 casting(a,0xc42d3d,arm(inset),76,8,2)
 const ridge=[[30,107],[51,108],[130,171],[130,202],[41,437],[27,444],[27,406],[92,202],[92,158]]
 casting(a,red,arm(ridge),83,10,3)
 for(let i=0;i<3;i++){
   a.box(ink,91-8*i-insetX*(.23+i*.1),95,253+22*i,33,4,10,.3,0,closing?-.73:-.36)
   a.box(0xff9a67,90-8*i-insetX*(.23+i*.1),96,258+22*i,32,3,2,-.6,0,closing?-.73:-.36)
 }
 axle(a,107,78,184,.56)
 pin(a,37-insetX,79,497,11)
 a.slab(black,-12-insetX,2,464,55,163,184,14,5)
 a.slab(steel,-13-insetX,83,461,43,9,173,7,3)
 a.slab(slate,-14-insetX,90,460,40,10,166,6,3)
 for(let i=0;i<9;i++){
   const z=391+i*17
   a.slab(ink,-28-insetX,1,z,34,199,14,2,2)
   a.box(steel,-29-insetX,101,z-4,27,2,2,.55)
 }
 return a.mesh()
}
export function hoist(scene,{x,y,open=false,scale=1}){
 const rig=new T.Group()
 rig.position.set(x,1080-y,680)
 rig.rotation.set(1.36,.03,open ? .058 : -.14,'ZXY')
 rig.scale.setScalar(scale)
 scene.add(rig)
 rig.add(head())
 if(!open)loadingBay(scene)
 const right=finger(!open),left=right.clone()
 left.scale.x=-1
 rig.add(right,left)
 right.position.set(144,0,15);left.position.set(-144,0,15)
 return ms=>{
   const u=clamp((ms-(open?55:closeAt))/(open?760:570)), k=u*u*(3-2*u)
   const spread=open ? .365+.205*k : .46*(1-k)
   right.rotation.y=spread
   left.rotation.y=-spread
   return u<1
 }
}


// A single block stays put on the loading platform throughout the missed grasp.
function loadingBay(scene){
 const quay=new Casting()
 quay.slab(ink,0,-124,0,1110,152,289,39,7)
 quay.slab(steel,0,-39,0,1158,30,316,38,7)
 quay.slab(ink,0,-23,0,1166,17,322,43,4)
 quay.slab(0x416c83,0,-9,0,1168,18,325,42,4)
 for(const j of [-1,1]){
   quay.box(silver,0,.5,j*147,1083,2,4)
   quay.box(amber,0,1,j*131,1110,2,10,-.8)
 }
 for(let i=-4;i<=4;i++){
   quay.box(slate,i*119,-103,143,110,95,12)
   quay.box(ink,i*119,-70,150,98,27,6)
   quay.box(amber,i*119,-67,154,76,7,3,-1)
   quay.box(light,i*119,-67,156,69,3,2,-1)
 }
 const base=quay.mesh()
 base.position.set(1160,1080-919,580)
 base.rotation.set(.27,.06,0)
 scene.add(base)
 const cargo=new Casting()
 cargo.slab(0x172e47,10,1,-6,189,3,187,12,1)
 cargo.slab(0x0d1e30,3,3,0,181,5,181,9,2)
 cargo.slab(0x4e9cff,0,91,0,177,177,177,7,6,.68)
 const block=cargo.mesh()
 block.position.set(-384,0,0)
 block.rotation.y=.34
 base.add(block)
 // Soft contact shadow of the cube across the enamel.
 const shadow=new T.Mesh(new T.PlaneGeometry(350,300),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`
     varying vec2 p;
     void main(){
       p=position.xy;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 p;
     void main(){
       vec2 d=max(abs(mat2(.94,-.343,.343,.94)*p)-vec2(87.),0.);
       gl_FragColor=vec4(.012,.07,.16,.65*exp(-length(d)*.061));
     }`
 }))
 shadow.rotation.x=-Math.PI/2
 shadow.position.set(-368,2,0)
 base.add(shadow)
}
