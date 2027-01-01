import * as T from '../../shared/three.module.min.js'
import {loadArm} from '../../shared/arm.js'
import {viaduct,clamp} from './viaduct.js'
const $=id=>document.getElementById(id)
let robot
const arm=()=>robot??=loadArm(T,{
 shell:0xfff4bc,servo:0x123547,finger:0xff5156,
 material:(color,role)=>new T.MeshStandardMaterial({color,
   metalness:role==='servo' ? .36 : .11,roughness:role==='shell' ? .32 : .52})
})
const frameOf=e=>e.frames?.find(f=>f.camera==='overhead')
function rig(scene,model){
 const mount=new T.Group()
 mount.rotation.set(.24,-.35,0,'XYZ')
 mount.position.set(807,1080-758,1150);mount.scale.setScalar(1220);scene.add(mount)
 mount.add(model.group)
 const hemi=new T.HemisphereLight(0xe3faff,0x76b4df,1.62)
 scene.add(hemi)
 for(const [color,x,y,z,strength] of [[0xfff2d2,-1,2,1.3,2.65],[0x69ecff,1,1,-1,3.9],[0xff9074,-1,.24,-1,1.75]]){
   const l=new T.DirectionalLight(color,strength);l.position.set(x,y,z);scene.add(l)
 }
 for(const [radius,y,height,color] of [[.137,-.022,.02,0x041e30],[.133,-.014,.01,0x81cecd],[.13,-.009,.012,0x0a3d52],[.118,-.003,.006,0x254865],[.076,-.002,.005,0x0a2032]]){
   const m=new T.Mesh(new T.CylinderGeometry(radius,radius,height,80),new T.MeshStandardMaterial({color,metalness:.23}))
   m.position.y=y;mount.add(m)
 }
 
}
function format(at){
 return new Date(at+8*3600*1000).toISOString().slice(11,19)
}
const photos=new Map()
function putFrame(e){
 const f=frameOf(e),frame=$('frame')
 frame.hidden=!f
 $('event').classList.toggle('narrow',!!f)
 if(!f)return
 const img=photos.get(f.src)
 frame.querySelector('img').replaceWith(img)
 img.alt='Overhead view delivered at '+e.time+' SGT'
 frame.querySelector('figcaption').textContent=e.time+' · '+f.camera
}
function entry(parent,title,text,highlight=false){
 const box=document.createElement('article'), label=document.createElement('div')
 label.className='mono';label.textContent=title
 box.append(label,document.createTextNode(text))
 if(highlight)box.classList.add('active')
 parent.append(box)
 return box
}
function info(trace,event,first,last,final,closed,moves){
 const row=trace.find(r=>r.id===event?.id), out=$('event')
 out.replaceChildren()
 const current=closed?last:first
 putFrame(current)
 const time=document.createElement('time')
 time.textContent=first.time+' SGT'
 $('frozen').replaceChildren(document.createTextNode(closed?'Opening look':'Last look'),time)
 if(final){
   entry(out,'Look · '+current.time,current.pictures+(current.pictures===1?' picture':' pictures'),closed)
 }else if(event){
   entry(out,'Script',event.script)
 }else entry(out,'Look · '+first.time,trace.find(r=>r.id===first.id).text,true)
 if(event){
   const child=entry(out,'Move · '+event.time,row?.text||event.why,!closed)
   const state=document.createElement('div');state.className='state'
   state.textContent=event.state;child.append(state)
 }
 const note=document.createElement('footer')
 note.textContent=closed?(final?moves+' move between looks':'Look · '+last.time+'   /   '+moves+' moves'):event?'Since last look · '+moves:''
 out.append(note)
}
function advice(call){
 const bar=$('advice')
 bar.replaceChildren()
 if(!call?.next_step)return
 const label=document.createElement('label'),t=document.createElement('time')
 t.textContent=call.at+' SGT';label.append('Watcher',t)
 const p=document.createElement('p');p.textContent=call.next_step
 bar.append(label,p)
 let px=45
 while(p.offsetHeight>146&&px>26)p.style.fontSize=(--px)+'px'
}
export async function cockpit({scene,copy,story,play,alive,moves,one}){
 const all=story.final.items
 // End on a complete delivery even when observation IDs change on re-import.
 const cadence=story.runs.find(r=>r.id===story.final.run).beat
 const opening=all.findIndex(e=>e.id===story.final.open.id)
 let closures=0
 const pilot=[]
 for(let i=opening;i<all.length;i++){
   pilot.push(all[i])
   if(i>opening&&cadence[i]==='o'&&cadence[i-1]==='|'&&++closures===5)break
 }
 const gap=story.gap
 const captures=[gap.open,gap.close,...pilot,all.at(-1)].filter(frameOf)
 const [model]=await Promise.all([arm(),...captures.map(e=>{
   const im=new Image(),file=frameOf(e).src;photos.set(file,im);im.src='../../'+file;return im.decode()
 })])
 if(!alive())return
 rig(scene,model)
 const options={x:246,y:201,slope:.028,columns:false}
 const spans=[viaduct(scene,{...options,items:moves}),viaduct(scene,{...options,items:one})]
 copy.innerHTML=`
   <div id="frozen"></div>
   <div id="run"></div><div id="source">Saved replay</div>
   <div id="actions"><button>Replay the gap</button><button>Final run</button></div>
   <div id="joint">Joint replay</div>
   <section id="board"><div id="clock" class="mono"><time></time><span></span></div>
     <div id="event"></div><figure id="frame" hidden><img><figcaption></figcaption></figure>
   </section>
   <section id="advice"></section><figure id="outcome" hidden></figure>`
 const buttons=Array.from(copy.querySelectorAll('button'))
 function replay(final){
   const run=final?story.final:gap
   $('outcome').hidden=true
   copy.classList.toggle('pilot',final)
   const timeline=final?pilot:[gap.open,...moves,gap.close]
   const first=timeline[0], end=timeline.at(-1)
   const speed=final?6:10
   const duration=(end.at-first.at)/speed
   const bridge=spans[+final]
   buttons.forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(i===+final))
     spans[i].track.visible=i===+final
   })
   $('run').textContent=final?'Final run':'Opus scripts'
   $('clock').lastElementChild.textContent=speed+'× replay'
   const display=$('clock').firstElementChild
   let prev=-1,concluded=false
   advice(null)
   const pairs=timeline.map((e,i)=>{
     const prior=timeline.slice(0,i+1),move=prior.findLast(x=>x.kind==='move')
     const closed=e.kind==='look'&&timeline[i-1]?.kind==='move'
     const base=closed?prior.slice(0,-1).findLast(x=>x.kind==='look'):prior.findLast(x=>x.kind==='look')
     const active=closed||e.kind==='move'
     const sample=prior.findLast(x=>x.joints),jaw=prior.findLast(x=>x.jaw!=null)?.jaw
     const earlier=sample?prior.slice(0,prior.indexOf(sample)):[]
     const past=earlier.findLast(e=>e.joints),priorJaw=earlier.findLast(e=>e.jaw!=null)?.jaw
     const n=active?prior.slice(prior.indexOf(base)+1).filter(x=>x.kind==='move').length:0
     return {base,closed,move:active?move:null,n,sample,jaw,past,priorJaw}
   })
   function tick(ms){
     const at=Math.min(end.at,first.at+ms*speed)
     const i=timeline.findLastIndex(e=>e.at<=at)
     const {base,move,closed,n,sample,jaw,past,priorJaw}=pairs[i]
     const event=timeline[i]
     if(prev!==i){
       prev=i
       info(run.trace,move,base,event,final,closed,n)
       bridge.pose(n,Number(closed))
       if(final&&move)bridge.bays[0].userData.event=move
       bridge.first.userData.event=base
       bridge.last.userData.event=closed?event:null
       model.group.visible=!!sample
       $('joint').textContent=sample?move&&!move.joints?'Joint replay · held':sample.jaw==null?'Joint replay · jaw held':'Joint replay':'Awaiting joint data'
     }
     const text=format(at)+' SGT'
     if(display.textContent!==text)display.textContent=text
     if(sample){
       const k=past?clamp((first.at+ms*speed-sample.at)/(speed*113)):1
       const blend=(a,b)=>a+(b-a)*k*k*(3-2*k)
       model.pose(sample.joints.map((q,i)=>blend(past?.joints[i]??q,q)),blend(priorJaw??jaw,jaw))
     }
     if(ms>=duration+(final?1500:530)&&!concluded){
       concluded=true
       if(final){
         const photo=all.at(-1)
         const card=$('outcome');card.hidden=false
         card.innerHTML='<label>Final overhead<time></time></label><img alt="Blocks at the end of the run">'
         card.querySelector('time').textContent=photo.time+' SGT'
         const result=photos.get(frameOf(photo).src)
         result.alt='Blocks at the end of the run'
         card.querySelector('img').replaceWith(result)
       }else advice(story.watcher?.with_meaning)
     }
     return !concluded
   }
   play(tick)
 }
 buttons.forEach((el,i)=>el.onclick=()=>replay(i===1))
 replay(false)
}
