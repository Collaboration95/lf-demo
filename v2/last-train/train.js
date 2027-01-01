import * as T from '../../shared/three.module.min.js'
import {cockpit} from './control.js'
import {exchange} from './exchange.js'
import {paint} from './bay.js'
import {viaduct} from './viaduct.js'
const el=id=>document.getElementById(id)
const stage=document.querySelector('main'),copy=el('copy'),world=el('world')
const backdrop=document.createElement('canvas')
backdrop.width=1920;backdrop.height=1080
const still=new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion:reduce)').matches
const story=await fetch('../../shared/story.json').then(r=>r.json())
const moves=story.gap.items.filter(e=>e.kind==='move')
const pilotIndex=look=>story.final.items.findIndex(e=>e.id===look.id)
const one=story.final.items.slice(pilotIndex(story.final.open)+1,pilotIndex(story.final.close)).filter(e=>e.kind==='move')
const renderer=new T.WebGLRenderer({canvas:world,alpha:true,antialias:true})
const cam=new T.OrthographicCamera(0,1920,1080,0,.1,9000)
cam.position.z=4000
const keys=['gap','one','cockpit','how','cover']
let scene,mode,update,raf,clock,start,water,visible=true,token=0
// Match the drawing buffer to the gallery tile to preserve the small rail gaps.
function fit(){
 const ratio=Math.min(innerWidth/1920,innerHeight/1080)
 stage.style.setProperty('--fit',ratio)
 const k=Math.min(1,devicePixelRatio*ratio)
 const sky=el('sky')
 sky.width=Math.max(1,Math.round(1920*k));sky.height=Math.max(1,Math.round(1080*k))
 const ctx=sky.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(backdrop,0,0,sky.width,sky.height)
 if(world.width!==sky.width||world.height!==sky.height){
   renderer.setSize(sky.width,sky.height,false)
   if(scene&&update&&visible&&!document.hidden)renderer.render(scene,cam)
 }
}
addEventListener('resize',fit)
function frame(now){
 if(!visible||document.hidden)return
 if(start===null)start=now-clock
 clock=Math.max(0,now-start)
 const drifting=water&&!still&&clock<62000
 if(water)water(still?0:clock)
 if(!window.__ready){
   const moving=update(clock)
   renderer.render(scene,cam)
   window.__ready=!moving
 }
 if(!window.__ready||drifting)raf=requestAnimationFrame(frame)
}
function play(f,skip=still){
 cancelAnimationFrame(raf);window.__ready=false
 update=f;start=null;clock=skip?1e8:0
 frame(performance.now())
}
function pause(){
 cancelAnimationFrame(raf);start=null
 if(!visible||document.hidden||!update)return
 if(window.__ready)renderer.render(scene,cam)
 if(!window.__ready||water&&!still&&clock<62000)raf=requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',pause)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;pause()}).observe(stage)
function show(key){
 const version=++token
 cancelAnimationFrame(raf);update=null;window.__ready=false
 mode=keys.includes(key)?key:'gap'
 scene?.traverse(o=>{if(o.userData.role)return;o.geometry?.dispose();if(o.material?.isMeshStandardMaterial)o.material.dispose()})
 scene=new T.Scene();stage.dataset.scene=mode
 copy.className='';copy.replaceChildren();water=paint(backdrop,mode);fit()
 if(mode==='cover'){
   world.setAttribute('aria-label','The longest gap between images reaching the model was '+moves.length+' commands with Opus scripts and '+one.length+' in the final piloted run.')
   const upper=viaduct(scene,{x:263,y:435,items:moves,slope:.155,scale:.971})
   const lower=viaduct(scene,{x:263,y:812,items:one,slope:.155,scale:.971,depth:1650})
   copy.innerHTML='<h1>Between Looks</h1>'
   play(ms=>{
     const long=upper.animate(ms),short=lower.animate(ms)
     return long||short
   })
   return
 }
 if(mode==='how'){
   world.setAttribute('aria-label','Five logs meet at the local Langfuse interchange. Our code scores moves per look. The experiment sends trace alone and trace with scores to the watcher for a next step.')
   return exchange(scene,copy,play)
 }
 if(mode==='cockpit'){
   world.setAttribute('aria-label','Recorded robot joint replay under the railway. A yellow station marks each fresh look.')
   return cockpit({scene,copy,story,play,alive:()=>version===token,moves,one})
 }
 const short=mode==='one',items=short?one:moves
 const bridge=viaduct(scene,{x:246,y:746,items})
 const run=short?story.final:story.gap
 bridge.first.userData.event=run.open;bridge.last.userData.event=run.close
 world.setAttribute('aria-label',items.length+' red bridge bays between two yellow stations. Each bay is a robot move and each station is a fresh look.')
 copy.innerHTML='<h1>The '+(short?'model':'script')+' made <b>'+items.length+' '+(short?'move':'moves')+'</b><br>between looks.</h1>'
 play(bridge.animate)
}
await Promise.all([document.fonts.load('800 122px Barlow'),document.fonts.load('500 32px Plex')])
show(location.hash.slice(1))
addEventListener('hashchange',()=>show(location.hash.slice(1)))
addEventListener('message',e=>{if(keys.includes(e.data?.scene))show(e.data.scene)})
addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 const key=keys[(keys.indexOf(mode)+(e.key==='ArrowLeft'?-1:1)+keys.length)%keys.length]
 history.replaceState(null,'','#'+key);show(key)
})
