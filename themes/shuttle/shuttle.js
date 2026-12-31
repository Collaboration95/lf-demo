import {cover} from './patch.js'
import {how} from './loom.js'
import {pi,sin,cos,min,max,stamp,sprite,eye,bundle,lettering,fabric,flourish,cream,needle} from './silk.js'
const main=document.querySelector('main'),cloth=document.querySelector('#cloth').getContext('2d')
const work=document.querySelector('#work'),g=work.getContext('2d')
const fit=()=>main.style.setProperty('--fit',min(innerWidth/1920,innerHeight/1080))
fit();addEventListener('resize',fit)
const [story]=await Promise.all([fetch('../../shared/story.json').then(r=>r.json()),document.fonts.load('900 100px Fraunces'),document.fonts.load('700 30px Manrope')])
const moves=story.gap.items.filter(i=>i.kind==='move')
const {items,open,close}=story.final
const final=items.slice(items.findIndex(i=>i.id===open.id)+1,items.findIndex(i=>i.id===close.id))
  .filter(i=>i.kind==='move')
const still=()=>new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=x=>min(1,max(0,x))
const ease=t=>1-(1-clamp(t))**3
const left=246,top=207,start=top+136,radius=306,bottom=861
const upright=bottom-start-radius,across=1920-2*(left+radius)
const length=2*upright+pi*radius+across,pitch=length/moves.length
function path(s){
  const sign=s<length/2?1:-1
  const d=min(s,length-s)-upright,a=clamp(d/(radius*pi/2))*pi/2
  const x=left+radius*(1-cos(a))+max(0,d-pi/2*radius)
  return [sign===1?x:1920-x,start+upright+radius*sin(a)+min(0,d),-pi/2+sign*(pi/2-a)]
}
function turn(i){
  // Interpolate normals on either side of the centre for a mitred, constant gutter.
  const s=(i+.5)*pitch,p=path(s)
  const taper=87*(path(i*pitch)[2]-path((i+1)*pitch)[2])/pitch
  return [...p,bundle(174,pitch,1+taper,1-taper,i%5)]
}
// Alternate the entry end of the thread, as on a shuttle returning through
// the warp. The needle point stays on the centre line while the floss seats.
function weft(sprite,x,y,a,i,time){
  const t=clamp((time-15*i)/280)
  if(t<=0)return
  const pull=ease(t)
  const shift=(i%2?1:-1)*87*(1-pull)
  stamp(g,sprite,x+shift*cos(a),y+shift*sin(a),a,pull+.035*sin(t*pi),ease(t*2))
}
function gap(){
  const [before,after]=story.headlines[2].split(/\s+\d+\s+/)
  stamp(cloth,flourish(),960,228)
  lettering(cloth,before,855,433,116,cream,913)
  lettering(cloth,moves.length+'',1442,431,122,'#fff267',178)
  lettering(cloth,after,960,572,108,cream,1140)
  work.setAttribute('aria-label',story.headlines[2])
  const marks=moves.map((m,i)=>turn(i))
  const lens=eye()
  stamp(cloth,lens,left,top)
  return time=>{
    g.clearRect(0,0,1920,1080)
    marks.forEach(([x,y,a,s],i)=>weft(s,x,y,a,i,time))
    const t=ease((time-15*moves.length-220)/420)
    if(t>0)stamp(g,lens,1920-left,top,0,.9+.1*t,t)
    return t===1
  }
}
function one(){
  const x=1160
  stamp(cloth,flourish(),x,243)
  const [before,after]=story.headlines[3].split(/\s+\d+\s+/)
  lettering(cloth,before,x-64,457,119,cream,1030)
  lettering(cloth,final.length+'',x+516,455,122,'#fff267',98)
  lettering(cloth,after,x,600,116,cream,1230)
  work.setAttribute('aria-label',story.headlines[3])
  const tail=sprite('needle',1920,1080,ctx=>{
    ctx.translate(-960,-540);needle(ctx)
  },1)
  const lens=eye()
  stamp(cloth,lens,left,top)
  return time=>{
    g.clearRect(0,0,1920,1080)
    final.forEach((m,i)=>{
      weft(bundle(174,pitch,1,1,i%5),left,start+(i+.5)*pitch,0,i,time)
    })
    const t=ease((time-15*final.length-220)/420)
    const thread=ease((time-15*final.length-480)/395)
    if(thread>0){
      g.save();g.globalAlpha=thread
      stamp(g,tail,960,540);g.restore()
    }
    if(t>0)stamp(g,lens,left,start+pitch*final.length+136,0,.9+.1*t,t)
    return thread===1
  }
}
const names=['gap','one','cockpit','how','cover']
let frame,active,epoch=0
const stop=()=>{cancelAnimationFrame(frame);active=null}
function play(draw){
  stop()
  window.__ready=false
  let elapsed=0,prev
  function tick(now){
    if(document.hidden)return
    if(prev!=null)elapsed+=now-prev
    prev=now
    if(draw(still()?Infinity:elapsed)){window.__ready=true;active=null}
    else frame=requestAnimationFrame(tick)
  }
  active=()=>{prev=null;tick(performance.now())}
  active()
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)cancelAnimationFrame(frame)
  else active?.()
})
let scene
async function show(){
  const token=++epoch
  stop();window.__ready=false
  const name=location.hash.slice(1)
  scene=names.includes(name)?name:'gap'
  main.dataset.scene=scene
  g.clearRect(0,0,1920,1080)
  fabric(cloth,scene==='one')
  if(scene==='cockpit'){
    const {cockpit}=await import('./cockpit.js')
    const ready=()=>token===epoch
    if(ready())await cockpit({cloth,g,story,main,play,ready})
    return
  }
  if(scene==='how'){
    work.setAttribute('aria-label',how(cloth,story));window.__ready=true;return
  }
  if(scene==='cover'){
    cover(cloth,moves,final)
    work.setAttribute('aria-label','Between Looks. '+story.headlines.slice(2,4).join(' '))
    window.__ready=true;return
  }
  play(({gap,one}[scene]||gap)())
}
addEventListener('hashchange',show)
addEventListener('keydown',e=>{
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
  if(d){e.preventDefault();location.hash=names[(names.indexOf(scene)+d+names.length)%names.length]}
})
addEventListener('message',e=>{
  if(names.includes(e.data?.scene))location.hash=e.data.scene
})
show()
