import {darkroom} from "./darkroom.js"
import {cockpit} from "./replay.js"
import {clamp,grain,room,stroke,spill,exposeEye,glow} from './light.js'
const $=s=>document.querySelector(s)
const stage=$('main'),section=$('section'),light=$('#light'),g=light.getContext('2d'),bg=$('#studio').getContext('2d')
const order=['gap','one','cockpit','how','cover']
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const fixed=()=>reduced.matches||new URLSearchParams(location.search).has('still')
const fit=()=>stage.style.transform='scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'
fit();addEventListener('resize',fit)
grain($('#film').getContext('2d'))
const [story]=await Promise.all([fetch('../../shared/story.json').then(r=>r.json()),document.fonts.load('850 110px Anybody'),document.fonts.load('500 28px GeistMono')])
const moves=data=>data.items.filter(e=>e.kind==='move'&&e.at>=data.open.at&&e.at<=data.close.at)
const long=moves(story.gap),short=moves(story.final)
let stop=()=>{},scene
function play(duration,draw){
  let start,hiddenAt,frame
  function tick(t){
    if(document.hidden)return
    start??=t
    const elapsed=fixed()?duration:Math.min(duration,t-start)
    draw(elapsed)
    if(elapsed<duration)frame=requestAnimationFrame(tick)
    else {window.__ready=true;document.removeEventListener('visibilitychange',pause)}
  }
  function pause(){
    if(document.hidden){cancelAnimationFrame(frame);hiddenAt=performance.now()}
    else {
      if(start!==undefined)start+=performance.now()-hiddenAt
      frame=requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange',pause)
  frame=requestAnimationFrame(tick)
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',pause)}
}
function heading(parts,xWidth,number){
  const h=document.createElement('h1')
  for(const part of parts){
    const span=document.createElement('span')
    span.textContent=part
    if(number!==undefined&&!h.childElementCount){
      const b=document.createElement('b')
      b.textContent=number
      span.append(b,' ')
    }
    h.append(span)
  }
  section.append(h)
  for(const line of h.children)line.style.transform='scaleX('+xWidth/line.offsetWidth+')'
}
const x0=213,y0=744,lead=166,R=140,left=300,right=853,arc=Math.PI*R
const leg=right-x0-lead,mid=right-left,pitch=(leg*2+mid+2*arc)/long.length
function route(d){
  const p=path(d)
  return {...p,y:2*y0-p.y,a:-(p.a||0),bend:-(p.bend||0)}
}
function path(d){
  if(d<leg)return {x:x0+lead+d,y:y0}
  d-=leg
  if(d<arc){
    const a=d/R
    return {x:right+R*Math.sin(a),y:y0+R*(1-Math.cos(a)),a,bend:1}
  }
  d-=arc
  if(d<mid)return {x:right-d,y:y0+2*R,a:Math.PI}
  d-=mid
  if(d<arc){
    const a=Math.PI-d/R
    return {x:left-R*Math.sin(a),y:y0+R*(3+Math.cos(a)),a,bend:-1}
  }
  return {x:left+d-arc,y:y0+4*R}
}
function slide(one){
  const list=one?short:long,n=list.length
  const [intro,rest]=story.headlines[one?3:2].split(/\d+/)
  heading([intro,rest.trim()],one?1020:698,n)
  light.setAttribute('aria-label',n+' robot move'+(n===1?'':'s')+' between two deliveries of images')
  room(bg,one)
  bg.save();bg.globalCompositeOperation="lighter"
  bg.translate(1460,320);bg.rotate(-.9)
  glow(bg,0,0,1300,340,"62,100,188",one ? .26 : .11)
  glow(bg,85,-80,840,120,"92,137,250",one ? .17 : .064)
  bg.restore()
  const end=route(pitch*n)
  const delay=15*n+154
  return play(delay+420,ms=>{
    g.clearRect(0,0,1920,1080)
    const finish=clamp((ms-delay)/420)
    exposeEye(g,x0,y0)
    spill(g,x0,835,1220,369,1,'gold')
    for(let i=0;i<n&&15*i<ms;i++){
      const p=route((i+.5)*pitch),t=clamp((ms-15*i)/280)
      if(p.y>620)spill(g,p.x,841,620,319,(one ? .96 : .52)*t)
      stroke(g,p,i,pitch,171,t)
    }
    if(finish>0){
      exposeEye(g,end.x+lead,end.y,1,finish)
      spill(g,end.x+lead,837,1150,410,(one?1:.15)*clamp(finish*4),'gold')
    }
  })
}
function cover(){
  heading(['Between Looks'],1420)
  room(bg,false,868)
  light.setAttribute('aria-label',long.length+' moves between looks in the script and '+short.length+' in the final run')
  const scale=1.01,left=224,lead=160,pitch=(1920-2*(left+lead))/long.length
  return play(long.length*15+675,ms=>{
    g.clearRect(0,0,1920,1080)
    for(const [items,y,offset] of [[long,447,0],[short,753,long.length*15+90]]){
      const t=ms-offset
      if(t<0)continue
      exposeEye(g,left,y,scale,offset?clamp(t/420):1)
      for(let i=0;i<items.length;i++){
        const x=left+lead+pitch*(i+.5)
        const a=clamp((t-i*15)/280)
        stroke(g,{x,y},i,pitch,195,a)
        spill(g,x,855,626,360,(offset ? .83 : .085)*a)
      }
      const last=left+lead*2+items.length*pitch
      const progress=clamp((t-items.length*15-130)/420)
      exposeEye(g,last,y,scale,progress)
      if(offset)spill(g,left,855,1245,382,clamp(t/260),'gold')
      spill(g,last,855,1245,382,(offset?1:.43)*progress,'gold')
    }
  })
}
function show(){
  stop();window.__ready=false
  scene=order.includes(location.hash.slice(1))?location.hash.slice(1):order[0]
  stage.className=scene;section.replaceChildren()
  light.removeAttribute('aria-label')
  g.clearRect(0,0,1920,1080)
  if(scene==="how"){
    light.setAttribute("aria-label","Day logs replayed in local Langfuse. Our code counts moves per look. The experiment compares watcher advice with and without scores.")
    darkroom({bg,story,long});stop=()=>{};window.__ready=true;return
  }
  if(scene==="cover"){stop=cover();return}
  stop=scene==="cockpit"?cockpit({section,g,bg,story,play,fixed}):slide(scene==='one')
}
addEventListener('hashchange',show)
addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')location.hash=order[(order.indexOf(scene)+(e.key==='ArrowRight'?1:-1)+order.length)%order.length]
})
addEventListener('message',e=>{if(order.includes(e.data?.scene))location.hash=e.data.scene})
reduced.addEventListener('change',show)
show()
