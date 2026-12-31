import {exposeEye,glow,room,stroke,clamp} from './light.js'
import {loadArm} from '../../shared/arm.js'
import * as T from '../../shared/three.module.min.js'

function makeRenderer(canvas,arm) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return null
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
  renderer.setSize(870,520,false)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-.37,.37,.221,-.221,.05,5)
  camera.position.set(-.64,.45,1.38)
  camera.lookAt(-.126,.18,0)
  function key(color,power,x,y,z){
    const l=new T.DirectionalLight(color,power)
    l.position.set(x,y,z);scene.add(l)
  }
  scene.add(arm.group,new T.HemisphereLight(0xdbdfff,0x852519,.8))
  key(0xffeed3,2.32,-.7,.84,.52)
  key(0x579cff,4,.7,.4,-.62)
  key(0xff3822,3,-.3,-.35,-.25)
  return {
    render(joints,jaw){arm.pose(joints,jaw);renderer.render(scene,camera)},
    dispose(){
      renderer.dispose()
      arm.group.traverse(o=>o.geometry?.dispose())
      Object.values(arm.materials).forEach(m=>m.dispose())
    }
  }
}
const markup=`
  <header><strong></strong><div><button value="gap">Replay the gap</button><button value="final">Final run</button></div></header>
  <canvas class="arm" width="870" height="520" hidden></canvas>
  <div class="armNote"></div>
  <div class="trace">
    <div class="meta"></div>
    <div class="parent"></div>
    <div class="child"></div>
    <div class="look"><div><div class="delivered"></div><time></time></div><div class="plate"></div></div>
  </div>
  <div class="marks"></div>
  <div class="count"></div>
  <footer><div>Saved watcher<time></time></div><p></p></footer>`

export function cockpit({section,g,bg,story,play,fixed}){
  section.innerHTML=markup
  const $=s=>section.querySelector(s),canvas=$('.arm'),buttons=section.querySelectorAll('button')
  const {gap,final}=story
  const events=[gap.open,...gap.items,gap.close]
  // Select four contiguous, fully photographed intervals. Export indices can change.
  const frame=e=>e.frames?.find(f=>f.camera==='overhead')
  const startIndex=final.items.findIndex((e,i,items)=>i>0&&i+8<items.length&&
    items.slice(i,i+9).every((item,j)=>j%2?item.kind==='move'&&item.joints:item.kind==='look'&&frame(item)))
  const pilot=startIndex<0?[final.open,...final.items.filter(e=>e.kind==='move'&&e.at>=final.open.at&&e.at<=final.close.at),final.close]:final.items.slice(startIndex,startIndex+9)
  const prior=final.items.filter(e=>e.at<pilot[0].at)
  const firstPose=prior.findLast(e=>e.joints)
  const heldJaw=prior.findLast(e=>Number.isFinite(e.jaw))?.jaw
  let gone=false,renderer,stop=()=>{},version=0
  const media=new Map()
  for(const e of [...events,...pilot]){
    if(!frame(e))continue
    const image=new Image()
    image.alt=frame(e).camera+' · '+e.time;image.src='../../'+frame(e).src
    media.set(e.id,image)
  }
  const assets=Promise.all([
    loadArm(T,{shell:0xe0e0e5,servo:0x252531,finger:0xff4634,
      material:(color,role)=>new T.MeshStandardMaterial({color,roughness:role==='shell' ? .32 : .49,metalness:role==='shell' ? .24 : .12})
    }).then(arm=>{if(!gone)renderer=makeRenderer(canvas,arm)}),
    ...[...media].map(([id,img])=>img.decode().catch(()=>media.delete(id)))
  ])
  room(bg,false,574)
  bg.save();bg.globalCompositeOperation='lighter'
  glow(bg,510,460,580,438,'255,43,22',.205)
  glow(bg,568,235,450,330,'76,132,255',.17)
  bg.restore()
  bg.fillStyle='#070609af';bg.fillRect(0,860,1920,220)
  const stageImage=g.canvas
  async function start(name,initial=false){
    stop();window.__ready=false
    const token=++version
    const isGap=name==='gap',data=story[name],run=story.runs.find(r=>r.id===data.run)
    const stream=isGap?events:pilot
    const first=stream[0],last=stream.at(-1)
    const duration=9000,rate=(last.at-first.at)/duration
    const call=isGap?story.watcher?.with_meaning:story.watcher?.flying
    $('header strong').textContent=run.label
    for(const b of buttons)b.setAttribute('aria-pressed',b.value===name)
    $('footer').hidden=true
    $('.marks').replaceChildren()
    const count=$('.count')
    count.className='count '+(isGap?'long':'short')
    count.textContent=''
    await assets
    if(gone||token!==version)return
    // Keep event IDs and their exact parent observation, including lookup by the canvas slot.
    const rows=new Map()
    let parent
    for(const row of data.trace){
      if(row.kind==='step')parent=row
      rows.set(row.id,{row,parent:row.depth?parent:null})
    }
    const scale=.79,x=195,y=704,offset=132
    const pitch=(1920-2*x-2*offset)/(events.length-2)
    let cursor=x
    const slots=stream.map((e,i)=>{
      if(i)cursor+=stream[i-1].kind==='move'&&e.kind==='move'?pitch:offset+pitch/2
      const label=document.createElement('span')
      label.style.left=cursor+'px';label.dataset.id=e.id
      if(rows.get(e.id)?.parent)label.dataset.parent=rows.get(e.id).parent.id
      if(e.kind==='look')label.textContent=e.time
      $('.marks').append(label)
      return {e,label,x:cursor,ms:(e.at-first.at)/rate}
    })
    let previous=-1,poseKey='',painted=false
    function draw(ms){
      if(gone||token!==version)return
      const done=ms>=duration
      const t=Math.min(duration,ms)
      const index=done?slots.length-1:slots.findLastIndex(s=>s.ms<=t)
      const fired=slots.slice(0,index+1)
      const look=fired.findLast(s=>s.e.kind==='look').e
      const steps=fired.filter(s=>s.e.kind==='move')
      const move=steps.at(-1)?.e
      const atPose=steps.findLast(s=>s.e.joints)
      const pose=atPose?.e||(!isGap&&firstPose)
      if(pose&&renderer){
        const before=steps.slice(0,-1).findLast(s=>s.e.joints)?.e||(!isGap&&firstPose)
        const jaw=steps.findLast(s=>Number.isFinite(s.e.jaw))?.e.jaw??(isGap?undefined:heldJaw)
        const lastJaw=steps.slice(0,-1).findLast(s=>Number.isFinite(s.e.jaw))?.e.jaw??(isGap?jaw:heldJaw)
        const f=before&&atPose?clamp((t-atPose.ms)/88):1
        if(poseKey!==pose.id+':'+f){
          const joints=pose.joints.map((v,k)=>before?before.joints[k]*(1-f)+v*f:v)
          renderer.render(joints,lastJaw*(1-f)+jaw*f);poseKey=pose.id+':'+f
          canvas.hidden=false
        }
      } else canvas.hidden=true
      if(index!==previous){
        const {row,parent}=rows.get(move?.id)||{}
        const child=$('.child')
        if(isGap)count.textContent=steps.length?steps.length+' move'+(steps.length===1?'':'s'):''
        else if(done)count.textContent=run.worst+' move per look'
        const lookRow=rows.get(look.id)?.row
        $('.armNote').textContent=!renderer?'Joint view unavailable':!pose?'Waiting for joint feedback':move&&!move.joints?'Joint replay · pose held':isGap?'Joint replay':'Joint replay · jaw held'
        $('.meta').textContent='Saved replay · SGT · '+rate.toFixed(1)+'×'
        $('.parent').textContent=parent?.text||move?.script||(!isGap?move?.why:'')||''
        child.textContent=move?[move.time,isGap?row?.text||move.why:'move',row?.state||move.state].join('  '):''
        child.dataset.id=move?.id||''
        $('.delivered').textContent='Last look · '+(lookRow?.text||(look.pictures+' picture'+(look.pictures===1?'':'s')))
        $('.look time').textContent=look.time
        if($('.plate').dataset.id!==look.id){
          const img=media.get(look.id)
          const plate=$('.plate')
          plate.dataset.id=look.id;plate.replaceChildren()
          if(img)plate.append(img)
          else plate.textContent='No saved image'
        }
        for(const s of slots)s.label.hidden=s.ms>t&&!done
        stageImage.setAttribute('aria-label',steps.length+' move'+(steps.length===1?'':'s')+', '+(fired.length-steps.length)+' look'+(fired.length-steps.length===1?'':'s'))
        previous=index;painted=false
      }
      // Redraw only while new light is settling, and once at each exposure's end.
      if(!painted){
        g.clearRect(0,0,1920,1080)
        if(pose&&renderer)glow(g,556,579,216,31,'0,0,0',.92)
        for(const slot of fired){
          const age=ms-slot.ms
          if(slot.e.kind==='look')exposeEye(g,slot.x,y,scale,slot===slots[0]?1:clamp((age+1)/420))
          else stroke(g,{x:slot.x,y},stream.indexOf(slot.e),pitch,142,clamp((age+10)/95))
        }
        painted=ms-slots[index].ms>=420
      }
      if(ms>=duration+420&&call?.next_step){
        $('footer time').textContent=call.at+' SGT'
        $('footer p').textContent=call.next_step
        $('footer').hidden=false
      }
    }
    if(initial||fixed()){
      draw(duration+420);window.__ready=true
    }else stop=play(duration+420,draw)
  }
  buttons.forEach(b=>b.addEventListener('click',()=>start(b.value)))
  start('gap',true)
  return ()=>{gone=true;stop();renderer?.dispose()}
}
