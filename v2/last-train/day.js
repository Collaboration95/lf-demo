import * as T from '../../shared/three.module.min.js'
import {Casting,concourse,clamp,pier} from './viaduct.js'
import {railway} from './exchange.js'

// Fold the same ribbon round two bends at the interchange and unroll it at
// the bell. Distance along the line encodes order only. Each slot is tied
// to one run and beat, including the cuts in the enamel for refused moves.
export function dayTrack(scene,story,path,width){
 const length=path.getLength(),gap=16
 const slots=story.runs.reduce((n,run)=>n+run.beat.length,0)
 const pitch=(length-gap*(story.runs.length-1))/slots
 const pos=[],attrs=[],phases=[],index=[],events=[]
 let distance=0,first,human
 function sample(at){
   const t=clamp(at/length)
   const center=path.getPoint(t),dir=path.getTangent(t)
   return (u,h)=>{
     const across=u*width/2
     const y=center.y+dir.x*across
     pos.push(center.x-dir.y*across,1080-y-h,y*.43-h)
   }
 }
 // Continuous dark girder under the separate bays. The bevel and the
 // enamel are drawn in track coordinates, so they also follow the turns.
 const profile=[[-1,0],[1,0],[1,20],[.96,24],[.96,31],[.94,40],[-.94,40],[-.96,31],[-.96,24],[-1,20],[-1,0]]
 function bay(from,to,kind){
   const left=sample(from),right=sample(to)
   const start=pos.length/3
   for(const [i,[u,h]] of profile.entries()){
     left(u,h);right(u,h)
     phases.push(0,1)
     attrs.push(from,u,h,kind,to,u,h,kind)
     if(i){
       const a=start+i*2
       index.push(a-2,a-1,a,a-1,a+1,a)
     }
   }
   for(let j=0;j<2;j++){
     if((j===0&&from===0)||(j===1&&to>=length-.01)){
       for(let i=2;i<profile.length;i++)index.push(start+j,start+j+i*2-2,start+j+i*2)
     }
   }
 }
 for(const [r,run] of story.runs.entries()){
   if(r){
     // The builder's call fell between runs. Mark the break itself without
     // adding a beat or treating the event ribbon as a time axis.
     if(story.runs[r-1].to<story.human_call.at&&story.human_call.at<run.from){
       human=path.getPoint((distance+gap/2)/length)
     }
     bay(distance,distance+gap,-1)
     distance+=gap
   }
   let count=0
   for(const [i,beat] of [...run.beat].entries()){
     count=beat==='o'?0:count+1
     events.push({run:run.id,i,beat})
     if(count===story.bell.limit&&!first)first=path.getPoint((distance+pitch/2)/length)
     bay(distance,distance+pitch,beat==='o'?1:beat==='x'?2:0)
     distance+=pitch
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('phase',new T.Float32BufferAttribute(phases,1))
 g.setAttribute('track',new T.Float32BufferAttribute(attrs,4))
 g.setIndex(index)
 const material=new T.ShaderMaterial({
   side:T.DoubleSide,
   uniforms:{reach:{value:length},span:{value:width}},
   vertexShader:`
    attribute vec4 track;
    attribute float phase;
    varying float edge;
    varying vec4 p;
    void main(){
      p=track;edge=phase;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec4 p;
    varying float edge;
    uniform float reach;
    uniform float span;
    void main(){
      if(p.x>reach)discard;
      float v=abs(p.y),h=p.z;
      bool eye=p.w>.5&&p.w<1.5;
      vec3 base=eye?vec3(1.,.95,.29):vec3(1.,.28,.27);
      vec3 c=base*(.92-.21*p.y);
      float phase=p.y-.16*sin(p.x*.011);
      c+=vec3(.32,.29,.16)*exp(-50.*phase*phase);
      c+=vec3(.36,.22,.20)*exp(-90.*pow(abs(p.y+.78),2.));
      if(p.w>1.5&&v<.23)c=vec3(.07,.08,.14);
      if(v>.93)c*=.75;
      if(h>0.){
        c=base*.63;
        if(h>16.)c=vec3(.18,.08,.16);
        if(h>22.)c=vec3(.05,.16,.22);
        if(h>24.&&h<28.)c=vec3(.41,.62,.7);
        if(h>32.)c=vec3(.018,.067,.12);
      }
      c*=.92+.10*sin(4.45*edge);
      if(p.w<0.)c=vec3(.035,.096,.16);
      float rail=abs(v-.50)*span*.5;
      if(rail<11.)c*=.58+.42*smoothstep(6.,11.,rail);
      if(rail<6.)c=vec3(.025,.082,.129);
      if(rail<3.8)c=vec3(.38,.59,.68);
      if(rail<2.)c=vec3(.92,.95,.77);
      gl_FragColor=vec4(c,1.);
    }`
 })
 const mesh=new T.Mesh(g,material)
 mesh.userData.events=events
 scene.add(mesh)
 return {first,human,reveal:progress=>material.uniforms.reach.value=progress*length+.01}
}

export function support(scene,x,y,scale){
 const base=new Casting()
 pier(base,0,-132,2200,true)
 const p=base.mesh()
 p.scale.setScalar(scale)
 p.rotation.set(.91,.18,0)
 p.position.set(x,1080-y+132*Math.cos(.91)*scale,-500)
 scene.add(p)
 return p
}
export function interchange(scene,story){
 const feeders=new T.Group()
 scene.add(feeders)
 const k=1.34
 feeders.position.set(-21,1080-28-1080*k,0)
 feeders.scale.setScalar(k)
 const trains=railway(feeders,true)
 const station=new Casting()
 concourse(station)
 // Separate from the yellow optical canopies. A ribbed steel roof with a
 // porcelain sign carries the original two-colour mark on its own surface.
 station.slab(0x86baba,0,-19,0,286,12,311,23,3)
 station.slab(0x12364a,0,-7,0,282,19,307,22,4)
 station.slab(0x54869b,0,3,0,277,6,300,21,2)
 station.slab(0x173c54,0,8,0,271,6,294,20,2)
 for(const side of [-1,1]){
   for(let i=-7;i<=7;i++){
     station.box(0x061a29,11*i,13,side*122,8,6,29)
     station.box(0x6e9fad,11*i-3,17,side*122,2,3,29)
   }
   for(const edge of [-1,1]){
     station.slab(0x081624,side*105,13,edge*122,34,7,26,6,2)
     station.box(0xffb73f,side*105,18,edge*122,26,5,14,-1)
     station.box(0xfffaca,side*105,21,edge*122,24,2,9,-1)
   }
 }
 station.slab(0x071c30,0,14,0,253,14,211,17,4)
 station.slab(0x9ebfca,0,22,0,248,9,205,14,3)
 station.slab(0xf6f6f3,0,27,0,241,8,198,12,2,-1)
 const building=station.mesh()
 building.rotation.set(.96,.185,0)
 building.position.set(790,1080-582,850)
 building.scale.setScalar(1.36)
 scene.add(building)
 support(scene,790,701,1.36)
 support(scene,233,833,.8)
 const path=new T.Path()
 const r=114,turnA=644,turnB=225
 path.moveTo(0,0)
 path.lineTo(turnA,0)
 path.absarc(turnA,r,r,-Math.PI/2,Math.PI/2,false)
 path.lineTo(turnB,2*r)
 path.absarc(turnB,3*r,r,-Math.PI/2,-3*Math.PI/2,true)
 path.lineTo(742,4*r)
 const track=new T.Group()
 track.position.set(976+1080*Math.sin(.169),1080-467-1080*Math.cos(.169),0)
 track.rotation.z=.169
 scene.add(track)
 // The short unpainted joint keeps the first beat clear of the canopy.
 const joint=new Casting()
 joint.box(0x071929,-32,-13,0,65,39,157)
 for(const j of [-1,1]){
   joint.box(0x4c7889,-32,7,j*43,65,10,9)
   joint.box(0xfff3bc,-32,13,j*43,65,2,6,-1)
 }
 const link=joint.mesh()
 link.rotation.x=.97
 link.position.set(0,1080,-90)
 track.add(link)
 const strip=dayTrack(track,story,path,141)
 const piers=[support(scene,1278,919,.79),support(scene,1691,851,.79)]
 return ms=>{
   trains.forEach((t,i)=>t.position.x=-85*(1-clamp((ms-i*42)/525))**3)
   const progress=clamp((ms-242)/1060)
   strip.reveal(progress)
   piers.forEach((p,i)=>p.visible=progress>[.72,.93][i])
   return progress<1
 }
}
