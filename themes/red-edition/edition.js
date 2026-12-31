import {bounded,ease,hero} from './interval.js'
import {workshop} from './workshop.js'
import {tailpiece,arch,frame,eye,grain,ink,plate,ridge} from './ink.js'

const main=document.querySelector('main'),copy=document.querySelector('#copy')
const stock=document.querySelector('#stock').getContext('2d'),press=document.querySelector('#press').getContext('2d')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const still=()=>new URLSearchParams(location.search).has('still')||reduce.matches
function fit(){main.style.transform='scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'}
fit()
addEventListener('resize',fit)
const source=fetch('../../shared/story.json').then(r=>r.json())
const fonts=Promise.all(['900 100px Archivo','600 36px Newsreader','italic 600 90px Newsreader'].map(font=>document.fonts.load(font)))
grain(document.querySelector('#tooth').getContext('2d'))
const [story]=await Promise.all([source,fonts])
const long=bounded(story.gap),short=bounded(story.final)
const scenes=['gap','one','cockpit','how','cover']
let scene,epoch=0,raf=0,resume
function stop(){cancelAnimationFrame(raf);resume=null}
function play(duration,draw){
  stop()
  window.__ready=false
  let prev=0,t=0
  function frame(now){
    if(prev)t+=now-prev
    prev=now
    draw(Math.min(duration,t))
    if(t<duration)raf=requestAnimationFrame(frame)
    else{resume=null; window.__ready=true}
  }
  if(still()||!duration){draw(duration);window.__ready=true;return}
  resume=()=>{prev=0;raf=requestAnimationFrame(frame)}
  if(!document.hidden)resume()
}
document.addEventListener('visibilitychange',()=>document.hidden?cancelAnimationFrame(raf):resume?.())
function cover(){
  frame()
  arch(ink,true)
  const step=990/long.length
  const rows=[{moves:long,y:337},{moves:short,y:740}]
  copy.innerHTML='<h1>Between <em>Looks</em></h1>'
  press.canvas.setAttribute('aria-label',long.length+' commands between looks in Opus scripts, '+short.length+' in the final piloted run.')
  for(const {y} of rows)eye(305,y,.96)
  tailpiece(1275,841,.76)
  const shift=long.length*15+10
  play(shift+short.length*15+530,t=>{
    plate(press)
    press.clearRect(0,0,1920,1080)
    for(const {moves,y} of rows){
      const delay=moves===short?shift:0
      moves.forEach((m,i)=>{
        const s=ease((t-i*15-delay)/280)
        if(s)ridge(465+step*(i+.5),y,0,step,227,i,s,m.state!=='completed')
      })
      const open=ease((t-delay-moves.length*15-110)/420)
      if(open)eye(625+step*moves.length,y,.96,-1,open)
    }
  })
}
async function show(name){
  stop()
  const token=++epoch
  main.querySelector(".arm")?.remove()
  scene=scenes.includes(name)?name:scenes[0]
  main.dataset.scene=scene
  window.__ready=false
  copy.className=""
  copy.replaceChildren()
  press.canvas.removeAttribute('aria-label')
  press.clearRect(0,0,1920,1080)
  plate(stock)
  if(scene==='cockpit'){
    frame()
    arch(ink,true)
    const {cockpit}=await import('./replay.js')
    if(epoch===token)await cockpit({story,stock,press,copy,play,current:()=>epoch===token})
  }else if(scene==='how')workshop({story,stock,press,copy,play,short})
  else if(scene==='cover')cover()
  else hero({one:scene==='one',long,short,story,copy,press,play})
}
addEventListener('hashchange',()=>show(location.hash.slice(1)))
addEventListener('keydown',e=>{
  const dir=(e.key==='ArrowRight')-(e.key==='ArrowLeft')
  if(dir)location.hash=scenes[(scenes.indexOf(scene)+dir+scenes.length)%scenes.length]
})
addEventListener('message',e=>{
  const next=e.data?.scene
  if(scenes.includes(next))location.hash=next
})
reduce.addEventListener('change',()=>show(scene))
show(location.hash.slice(1))
