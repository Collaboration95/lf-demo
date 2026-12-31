import * as T from '../../shared/three.module.min.js'
import {loadArm} from '../../shared/arm.js'
import {fan} from './fan.js'
import {dial} from './dial.js'
import {shade,rect,screw,gold} from './leather.js'

let jointModel,renderRobot
function well() {
  const g=document.querySelector('#case').getContext('2d')
  g.save()
  const bevel=shade(g.createLinearGradient(87,180,808,800),gold)
  rect(g,95,182,698,612,36,'#2a0815')
  rect(g,100,187,688,602,32,bevel)
  rect(g,109,196,670,584,26,shade(g.createRadialGradient(350,343,10,400,466,430),['#76324d','#3c122a','#1d0919']))
  for(const x of [131,757])for(const y of [218,757])screw(g,x,y,7,.7)
  g.restore()
}
function robot(model) {
  const stage=new T.Scene()
  stage.add(model.group)
  const camera=new T.OrthographicCamera(-.32,.32,.244,-.244,.1,5)
  camera.position.set(-.59,.47,1.48)
  camera.lookAt(-.15,.13,0)
  stage.add(new T.HemisphereLight(0xffece3,0xe68784,1.35))
  const sun=new T.DirectionalLight(0xffeacb,2.65)
  sun.position.set(-.59,1.1,.52)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-.54,right:.32,bottom:-.57,top:.47,near:.35,far:2.2})
  sun.shadow.normalBias=.0012;sun.shadow.bias=-.00032
  const rim=new T.DirectionalLight(0xffc396,2.4);rim.position.set(.92,.53,-.63)
  const fill=new T.DirectionalLight(0xadabff,1.7);fill.position.set(-1,.15,-.15)
  stage.add(sun,rim,fill)
  const plinth=(r,h,y,color,metal)=>{
    const m=new T.Mesh(new T.CylinderGeometry(r,r,h,96),new T.MeshStandardMaterial({color,roughness:.84,metalness:metal}))
    m.position.set(-.145,y,0);m.receiveShadow=true;stage.add(m)
  }
  plinth(.286,.018,-.022,0x361325,.35)
  plinth(.285,.006,-.011,0xf5bb76,.5)
  plinth(.277,.009,-.005,0x5b2337,.2)
  return (renderer,pose,jaw)=>{
    model.group.visible=!!pose
    if(pose)model.pose(pose,jaw)
    renderer.autoClear=false
    renderer.clearDepth()
    renderer.shadowMap.enabled=true
    renderer.setViewport(114,1080-707,660,503)
    renderer.render(stage,camera)
    renderer.setViewport(0,0,1920,1080)
    renderer.autoClear=true
    renderer.shadowMap.enabled=false
  }
}

export async function cockpit({section,story,scene,renderer,camera,play}) {
  well()
  section.innerHTML=`
    <div class="caption"></div>
    <div class="controls"><button>Replay the gap</button><button>Final run</button></div>
    <div class="clock"><span>Joint replay</span><time></time></div>
    <div class="trace"><div class="step"></div><div class="move"></div><div class="source"></div></div>
    <div class="delivery"><img hidden alt="Last overhead view delivered to the model"><div></div></div>
    <div class="count"></div>
    <div class="note" hidden><aside>Saved watcher<time></time></aside><strong></strong></div>`
  const find=s=>section.querySelector(s)
  const label=find('.caption'),clock=find('.clock time'),image=find('img'),aperture=dial(),delivery=find('.delivery')
  delivery.prepend(aperture)
  const [replay,final]=section.querySelectorAll('button')
  const gap=[story.gap.open,...story.gap.items,story.gap.close]
  // For the pilot, take consecutive complete intervals with available pictures.
  const pilot=story.final.items
  const from=pilot.findIndex((e,i)=>i>0&&e.kind==='look'&&e.frames&&pilot.slice(i,i+7).every((a,k)=>k%2?a.kind==='move':a.kind==='look'&&a.frames))
  const events=pilot.slice(from,from+7)
  const cached=new Map()
  for(const e of [...gap,...events]){
    if(!e.frames)continue
    const im=new Image()
    im.src='../../'+e.frames[0].src
    cached.set(e,im)
  }
  jointModel??=loadArm(T,{
    shell:0xffdc9b,servo:0x432238,finger:0xff4b48,
    material:(color,role)=>new T.MeshStandardMaterial({color,metalness:role==='shell'?.31:.14,roughness:.35})
  })
  const [model]=await Promise.all([jointModel,...Array.from(cached.values(),im=>im.decode())])
  if(!section.contains(delivery))return
  model.links.wrist_camera_board_link.visible=false
  model.links.wrist_camera_mount_link.visible=false
  const drawArm=renderRobot??=robot(model)
  const longGroup=new T.Group(),shortGroup=new T.Group()
  scene.add(longGroup,shortGroup)
  const longFan=fan(longGroup,story.gap.items,1574,770,.496)
  const shortFan=fan(shortGroup,[events[1]],1574,770,.496)
  function run(isFinal) {
    replay.setAttribute('aria-pressed',!isFinal);final.setAttribute('aria-pressed',isFinal)
    const data=isFinal?story.final:story.gap
    const sequence=isFinal?events:gap
    const first=sequence[0].at,end=sequence.at(-1).at,rate=(end-first)/9000
    const watcher=isFinal?story.watcher?.flying:story.watcher?.with_meaning
    label.textContent=story.runs.find(r=>r.id===data.run).label
    find('.source').textContent='Saved replay · SGT · '+rate.toFixed(1)+'×'
    shortGroup.visible=isFinal;longGroup.visible=!isFinal
    const initial=pilot.slice(0,from).findLast(e=>e.joints)
    let index=-1,look,move,previous,pose=isFinal?initial?.joints:null
    let jaw=isFinal?pilot.slice(0,from).findLast(e=>e.jaw!=null)?.jaw:null
    let n=0,wasMoving=false
    return t=>{
      const now=Math.min(first+t*rate,end)
      const k=sequence.findLastIndex(e=>e.at<=now)
      const changed=k!==index
      if(changed){
        for(let j=index+1;j<=k;j++){
          const current=sequence[j]
          if(current.kind==='look'){
            look=current
            if(cached.has(look))image.src=cached.get(look).src
            image.hidden=!cached.has(look);aperture.hidden=!image.hidden
            find('.delivery div').textContent='Last look · '+look.time
          }else{
            if(isFinal)n=0
            n++
            move=current
            previous={pose,jaw}
            pose=move.joints??pose;jaw=move.jaw??jaw
          }
        }
        index=k
        const closed=k>0&&sequence[k].kind==='look'
        const row=data.trace.find(e=>e.id===move?.id)
        find('.step').textContent=move?.script??move?.why??'Waiting for the first move'
        const line=find('.move')
        line.replaceChildren()
        if(move){
          const when=document.createElement('time'),state=document.createElement('span')
          when.textContent=move.time;state.textContent=move.state
          line.append(when,isFinal?'Move':row?.text??move.why,state)
        }
        line.classList.toggle('active',!closed)
        delivery.classList.toggle('active',closed)
        find('.count').innerHTML='<b>'+n+'</b> '+(n===1?'move':'moves')+(closed?' between looks':' since last look')
        ;(isFinal?shortFan:longFan)(n,closed?1:0)
      }
      const stamp=new Date(now+8*3600000).toISOString().slice(11,19)
      if(clock.textContent!==stamp)clock.textContent=stamp
      // Short, causal interpolation after joint samples. Hold the last known jaw.
      const ease=move?Math.min(1,(first+t*rate-move.at)/(rate*104)):1
      const mix=(a,b)=>a+(b-a)*ease*(2-ease)
      if(changed||ease<1||wasMoving){
        renderer.render(scene,camera)
        drawArm(renderer,previous?.pose?pose.map((v,i)=>mix(previous.pose[i],v)):pose,previous?.jaw!=null?mix(previous.jaw,jaw):jaw)
      }
      wasMoving=ease<1
      const note=find('.note')
      note.hidden=!(watcher?.next_step&&t>=9300)
      if(!note.hidden){
        find('.note time').textContent=watcher.at+' SGT'
        find('.note strong').textContent=watcher.next_step
      }
      return t>=9300
    }
  }
  replay.onclick=()=>play(run(false))
  final.onclick=()=>play(run(true))
  return run(false)
}
