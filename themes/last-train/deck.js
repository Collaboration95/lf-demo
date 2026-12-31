import * as T from '../../shared/three.module.min.js'
import {notes} from '../../deck/notes.js'
import {viaduct} from './viaduct.js'
import {paint} from './bay.js'
import {signal} from './signal.js'
import {interchange} from './day.js'
import {hoist,closeAt} from './gantry.js'

const story=await fetch('../../shared/story.json').then(r=>r.json())
const main=document.querySelector('main'),slides=[...main.children],aside=document.querySelector('aside')
const still=new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches

const canvas=()=>Object.assign(document.createElement('canvas'),{width:1920,height:1080})
const modes=['grasp','how','gap','one','how','release']
function mount(i){
 if(i===6||slides[i].querySelector('.sky'))return
 const c=canvas()
 c.className='sky'
 const other=slides.find((s,j)=>modes[i]===modes[j]&&s.querySelector('.sky'))
 if(other)c.getContext('2d').drawImage(other.querySelector('.sky'),0,0)
 else {
   const water=Object.assign(document.createElement('canvas'),{width:660,height:178})
   const ripple=paint(c,modes[i],water)
   if(ripple){
     ripple(0)
     c.getContext('2d').drawImage(water,995,902)
   }
 }
 slides[i].prepend(c)
}
function headline(i,split,accent){
 const h=document.createElement('h1')
 const text=story.headlines[i]
 const cut=split?text.indexOf(' '+split)+1:0
 const lines=cut?[text.slice(0,cut),text.slice(cut)]:[text]
 for(const line of lines){
   const row=document.createElement('span')
   if(accent&&line.includes(accent)){
     const [a,b]=line.split(accent)
     const key=document.createElement('b')
     key.textContent=accent
     row.append(a,key,b)
   }else row.textContent=line
   h.append(row)
 }
 slides[i].append(h)
}
headline(0,'closed','air.')
headline(1,null,'Langfuse')
headline(2,'between',story.gap.moves+' moves')
headline(3,'between',story.final.moves+' move')
headline(4,null,'before I did.')
const board=document.createElement('div')
board.className='board'
for(const [label,at] of [['Bell',story.bell.first.slice(0,5)],['Me',story.human_call.at]]){
 const group=document.createElement('div')
 const time=document.createElement('time')
 time.textContent=at
 group.append(label,time)
 board.append(group)
}
slides[4].append(board)
headline(5,'from','hour one.')
// The gap contains just the moves. The final run also includes the looks
// before and after the bounded example.
const moves=run=>{
 const start=run.items.findIndex(e=>e.id===run.open.id)
 const stop=run.items.findIndex(e=>e.id===run.close.id)
 return run.items.slice(start+1,stop<0?undefined:stop).filter(e=>e.kind==='move')
}
const long=moves(story.gap),short=moves(story.final)
const live=canvas()
live.className='live'
const cam=new T.OrthographicCamera(0,1920,1080,0,.1,9000)
cam.position.z=4000
const scenes=[]
function build(i){
 const scene=new T.Scene()
 const update=[
   ()=>hoist(scene,{x:1380,y:224,scale:1.06}),
   ()=>interchange(scene,story),
   ()=>viaduct(scene,{x:246,y:746,items:long}).animate,
   ()=>viaduct(scene,{x:246,y:746,items:short}).animate,
   ()=>signal(scene,story),
   ()=>{
     const span=viaduct(scene,{x:1185,y:724,items:short,scale:.85,slope:.21})
     span.animate(Infinity)
     return hoist(scene,{x:1300,y:227,scale:1.05,open:true})
   }
 ][i]()
 return {scene,update}
}
// Print and WebGL fallback use transparent captures of the settled models.
// Keep type, times, the QR and the painted sky live in both paths.
const descriptions=[
 'The gripper shuts on nothing. A single blue block stands untouched beside it.',
 'Five trains bring two agent transcripts, the job list, camera frames and a terminal log to the Langfuse depot. A continuous sequence of red moves and yellow looks emerges.',
 ...[long,short].map(items=>items.length+' red bridge '+(items.length===1?'bay':'bays')+' between two fresh looks.'),
 'The yellow marker points to the first time the move counter reached '+story.bell.limit+'. The second marker is the break between runs when I worked it out.',
 'The gripper opens around the two stations joined by a single short bay.'
]
const plates=modes.map((_,i)=>{
 const img=new Image()
 img.src='files/scene-'+(i+1)+'.webp'
 img.className='plate'
 img.alt=descriptions[i]
 slides[i].prepend(img)
 return img
})
let renderer
try{
 const gl=live.getContext('webgl2',{alpha:true,antialias:true})
 if(gl)renderer=new T.WebGLRenderer({canvas:live,context:gl,alpha:true,antialias:true})
}catch{ /* Some drivers expose a context but cannot initialise Three. */ }
if(!renderer)main.classList.add('flat')
await Promise.all([document.fonts.load('800 122px Barlow'),document.fonts.load('500 129px Plex'),document.querySelector('.code').decode(),document.querySelector('.mark').decode()])
function fit(){
 main.style.setProperty('--fit',Math.min(innerWidth/1920,innerHeight/1080))
}
fit()
addEventListener('resize',fit)
const warm=window.requestIdleCallback?.bind(window)??(fn=>setTimeout(fn,80))
function prepareNext(i){
 if(i>=5||still)return
 warm(()=>{
   if(active!==i||!renderer)return
   mount(i+1)
   scenes[i+1]??=build(i+1)
 })
}
let active,raf
function show(i){
 const start=performance.now()
 cancelAnimationFrame(raf)
 active=i
 window.__ready=false
 mount(i)
 slides.forEach((s,j)=>s.hidden=i!==j)
 aside.replaceChildren()
 for(const [at,words] of notes[i]??[]){
   const row=document.createElement('p'),time=document.createElement('b')
   time.textContent=at
   row.append(time,'  '+words)
   aside.append(row)
 }
 aside.scrollTop=0
 if(i===6){aside.hidden=true;window.__ready=true;return}
 if(!renderer){
   plates[i].decode().then(()=>{if(active===i)window.__ready=true})
   return
 }
 live.setAttribute('aria-label',descriptions[i])
 live.setAttribute('role','img')
 slides[i].append(live)
 const {scene,update}=scenes[i]??=build(i)
 function tick(elapsed){
   const moving=update(elapsed)
   if(i!==0||elapsed===0||elapsed>=closeAt)renderer.render(scene,cam)
   if(moving)raf=requestAnimationFrame(()=>tick(performance.now()-start))
   else {
     window.__ready=true
     prepareNext(i)
   }
 }
 tick(still?Infinity:0)
}
live.addEventListener('webglcontextlost',()=>{
 renderer=null
 main.classList.add('flat')
 show(active)
})
const printLayout=()=>modes.forEach((_,i)=>mount(i))
addEventListener('beforeprint',printLayout)
const print=matchMedia('print')
if(print.matches)printLayout()
print.addEventListener('change',()=>{if(print.matches)printLayout()})
function navigate(i){
 history.replaceState(null,'','#'+(i===6?0:i+1))
 show(i)
}
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 const k=e.key.toLowerCase()
 if(k==='arrowright'||k==='arrowdown'||(k===' '&&!e.shiftKey))navigate(active===6?0:Math.min(5,active+1))
 else if(k==='arrowleft'||k==='arrowup'||k===' ')navigate(active===6?6:Math.max(0,active-1))
 else if(/^[0-6]$/.test(k))navigate(+k?+k-1:6)
 else if(k==='n'&&active!==6)aside.hidden=!aside.hidden
 else if(k==='c')window.open('../../cockpit/','_blank','noopener')
 else if(k==='f'){
   if(document.fullscreenElement)document.exitFullscreen()
   else document.documentElement.requestFullscreen()
 }else return
 e.preventDefault()
})
const fromURL=()=>show(location.hash==='#0'?6:/^#[1-6]$/.test(location.hash)?+location.hash.slice(1)-1:0)
addEventListener('hashchange',fromURL)
fromURL()
