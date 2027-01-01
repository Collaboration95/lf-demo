import * as T from '../../shared/three.module.min.js'
import {Casting,clamp} from './viaduct.js'
import {dayTrack,support} from './day.js'
const ink=0x071b2c,steel=0x4c7889,silver=0x98bcbf,gold=0xffb534,lemon=0xffec58,red=0xff514e
const tau=Math.PI*2

// Revolved brass skirt, nested lip and ironwork of the station bell.
// A longer, softer highlight than the station lacquer. Keep the bright
// reflection on one side of the dome, and pick up the water in the lip.
const brass=new T.ShaderMaterial({
 vertexShader:`
   attribute vec4 tint;
   varying vec4 paint;
   varying vec3 n;
   void main(){
     paint=tint;
     n=normalize(normalMatrix*normal);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
 fragmentShader:`
   varying vec4 paint;
   varying vec3 n;
   void main(){
     vec3 N=normalize(n);
     float light=max(0.,dot(N,normalize(vec3(-.38,.72,.74))));
     float rim=max(0.,dot(N,normalize(vec3(.92,.45,-.18))));
     float edge=pow(1.-max(0.,N.z),3.);
     vec3 indirect=mix(vec3(.19,.21,.36),vec3(.68,.68,.75),clamp(.6+.5*N.y+.17*N.z,0.,1.));
     vec3 c=paint.rgb*(indirect+vec3(.49,.45,.36)*light+vec3(.6,.38,.21)*rim);
     float stripe=exp(-48.*pow(abs(N.x+.44+.12*N.y),2.));
     float gold=exp(-33.*pow(abs(N.x-.79),2.));
     if(paint.r>.8 && paint.g>.5){
       c*=vec3(.97,.77,.46)+vec3(.13,.22,.32)*smoothstep(-.1,.88,-N.x);
       c+=(vec3(.53,.52,.41)*stripe+vec3(.63,.3,.07)*gold)*max(0.,N.z);
       c+=edge*vec3(.33,.44,.57);
     }else{
       c+=paint.w*(vec3(.45,.47,.52)*stripe*max(0.,N.y)+edge*vec3(.19,.34,.48));
     }
     gl_FragColor=vec4(c,1.);
   }`
})
function casting(){
 const a=new Casting()
 const v=(x,y)=>new T.Vector2(x,y)
 function turn(col,points,shine=.58){
   const g=new T.LatheGeometry(points,128)
   a.add(g,col,0,0,0,1,1,1,shine)
   g.dispose()
 }
 const shoulder=new T.CubicBezierCurve(v(197,1),v(73,82),v(190,220),v(44,252))
 turn(lemon,shoulder.getPoints(48),.86)
 turn(gold,[v(181,-9),v(197,-11),v(201,-6),v(201,2),v(198,7),v(182,14),v(178,8)],.7)
 turn(0x8f4820,[v(128,51),v(168,7),v(180,-10),v(194,-12),v(201,-8)])
 turn(ink,[v(0,50),v(132,50),v(169,4),v(179,-7)],.23)
 for(const [t,col] of [[.074,0xc4731e],[.11,gold],[.79,0xbc6817],[.82,gold]]){
   const p=shoulder.getPoint(t)
   a.rod(col,0,p.y,0,p.x*2+10,5,p.x*2+10,.76,96)
 }
 for(const [y,r,h,col] of [[247,63,11,0xbd6a26],[257,68,12,gold],[265,64,6,lemon],[276,40,19,ink],[286,42,7,steel]]){
   a.rod(col,0,y,0,2*r,h,2*r,.65,80)
 }
 // A bolted axle above the dome.
 for(const [r,z,col] of [[43,0,ink],[39,21,steel],[33,26,silver],[29,30,ink],[23,34,red],[14,38,ink],[10,42,silver]]){
   a.add(new T.CylinderGeometry(r,r,z===0?48:7,r===10?6:64),col,0,304,z,1,1,1,.6,Math.PI/2)
 }
 const body=a.mesh()
 body.material=brass
 return body
}
function peal(scene,x,y){
 const swivel=new T.Group()
 swivel.position.set(x,1080-y,660)
 scene.add(swivel)
 const bell=casting()
 bell.rotation.x=-.295
 bell.position.set(0,-291,88)
 swivel.add(bell)
 const a=new Casting()
 a.rod(ink,0,42,0,25,103,25)
 a.add(new T.SphereGeometry(46,64,40),gold,0,-28,0,1,1,1,.72)
 const ball=a.mesh()
 ball.material=brass
 ball.position.set(0,-307,91)
 swivel.add(ball)
 const waves=new Casting()
 for(const j of [-1,1]){
   for(const r of [237,286]){
     const curve=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>{
       const t=.29+i*.61/16
       return new T.Vector3(j*r*Math.cos(t),-281+r*Math.sin(t),0)
     }))
     waves.add(new T.TubeGeometry(curve,48,7,12,false),0xfbff81,0,0,0,1,1,1,-1)
     for(const t of [0,1]){
       const p=curve.getPoint(t)
       waves.add(new T.SphereGeometry(7,16,16),0xfbff81,p.x,p.y,p.z,1,1,1,-1)
     }
   }
 }
 const sound=waves.mesh()
 scene.add(sound)
 sound.position.copy(swivel.position)
 return ms=>{
   const t=clamp(ms/1140)
   swivel.rotation.z=.31*Math.sin(16*t)*(1-t)**2
   ball.position.x=-68*Math.sin(16*t-1)*(1-t)**2
   sound.visible=t>.08
   sound.scale.x=1+.105*(1-clamp((t-.08)/.35))**2
   return t<1
 }
}
export function signal(scene,story){
 const path=new T.Path()
 path.moveTo(110,831)
 path.lineTo(1810,831)
 const {first,human}=dayTrack(scene,story,path,160)
 const ring=peal(scene,1534,304)
 const marker=new T.Shape()
 marker.moveTo(-19,0);marker.lineTo(19,0);marker.lineTo(0,-43);marker.closePath()
 for(const [i,point] of [first,human].entries()){
   if(!point)continue
   const mark=new T.Mesh(new T.ShapeGeometry(marker),new T.MeshBasicMaterial({color:i?0xfffce5:0xfbff81}))
   mark.position.set(point.x,1080-686,820)
   scene.add(mark)
 }
 for(const x of [209,685,1170,1698])support(scene,x,876,.97)
 return ring
}
