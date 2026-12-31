import {cockpit} from './cockpit.js'
import {archive} from './archive.js'
import * as T from '../../shared/three.module.min.js'
import {leatherReady,drawCase} from './leather.js'
import {fan} from './fan.js'

const main=document.querySelector('main'), section=document.querySelector('section')
const fit=()=>main.style.setProperty('--fit',Math.min(innerWidth/1920,innerHeight/1080))
fit();addEventListener('resize',fit)
const [story]=await Promise.all([fetch('../../shared/story.json').then(r=>r.json()),leatherReady,document.fonts.load('900 100px Bodoni'),document.fonts.load('700 30px Public')])
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#fan'),antialias:true,alpha:true})
renderer.setSize(1920,1080,false)
const camera=new T.OrthographicCamera(0,1920,0,1080,1,2000)
camera.position.z=1000
const gap=story.gap.items
const short=story.final.items.filter(e=>e.kind==='move'&&e.at>=story.final.open.at&&e.at<=story.final.close.at)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const still=new URLSearchParams(location.search).has('still')
function slide(mode) {
  const items=mode==='gap'?gap:short
  const h=document.createElement('h1')
  h.innerHTML='The '+(mode==='gap'?'script':'model')+' made <b>'+items.length+'</b><br>move'+(items.length===1?'':'s')+' between looks.'
  section.append(h)
  const open=fan(scene,items)
  return t=>{
    const catchTime=items.length*15+250
    open(Math.min(items.length,1+Math.floor(t/15)),(t-catchTime)/420,t)
    renderer.render(scene,camera)
    return t>=catchTime+420
  }
}
let scene,frame,active,elapsed,last,token=0,onscreen=true
const scenes=['gap','one','cockpit','how','cover']
function tick(time){
  frame=0
  if(!active||document.hidden||!onscreen)return
  if(last!=null)elapsed+=time-last
  last=time
  if(active(still||reduced.matches?Infinity:elapsed)){
    window.__ready=true
    active=null
  }else frame=requestAnimationFrame(tick)
}
function resume(){
  last=null
  if(active&&!frame&&!document.hidden&&onscreen)frame=requestAnimationFrame(tick)
}
function play(fn){
  window.__ready=false
  active=fn;elapsed=0
  resume()
}
document.addEventListener('visibilitychange',resume)
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;resume()}).observe(main)
async function show(){
  const request=++token
  window.__ready=false;active=null
  if(scene)scene.traverse(obj=>{
    obj.geometry?.dispose()
    obj.material?.map?.dispose()
    obj.material?.dispose()
  })
  scene=new T.Scene()
  const mode=scenes.includes(location.hash.slice(1))?location.hash.slice(1):'gap'
  main.dataset.scene=mode
  section.replaceChildren();section.removeAttribute('aria-label')
  renderer.clear()
  drawCase(mode)
  const ctx={section,story,scene,renderer,camera,play}
  let draw
  if(mode==='cockpit')draw=await cockpit(ctx)
  else if(mode==='how')draw=archive(ctx)
  else if(mode==='cover')draw=cover()
  else draw=slide(mode)
  if(request===token)play(draw)
}
addEventListener('keydown',e=>{
  const i=scenes.indexOf(main.dataset.scene)
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')location.hash=scenes[(i+(e.key==='ArrowRight'?1:-1)+scenes.length)%scenes.length]
})
addEventListener('message',e=>{
  if(scenes.includes(e.data?.scene))location.hash=e.data.scene
})
addEventListener('hashchange',show)
show()
function cover(){
  section.innerHTML='<h1>Between Looks</h1>'
  const long=fan(scene,gap,1460,618,.697)
  const quick=fan(scene,short,1460,938,.697)
  return t=>{
    for (const [open,items] of [[long,gap],[quick,short]]) {
      open(Math.min(items.length,1+Math.floor(t/15)),(t-items.length*15-250)/420,t)
    }
    renderer.render(scene,camera)
    return t>=gap.length*15+670
  }
}
