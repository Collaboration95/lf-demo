import * as T from '../../shared/three.module.min.js'
import {loadArm} from '../../shared/arm.js'
import {pi,max,min,stamp,eye,bundle,cord,flourish,mint,lilac,box,ink,stroke,fabric,relief} from './silk.js'

const root=document.createElement('section')
root.innerHTML=`
  <h1></h1>
  <nav><button>Replay the gap</button><button>Final run</button></nav>
  <canvas id="arm"></canvas>
  <div id="clock"><div id="source"></div><time></time><div id="pose"></div></div>
  <div id="trace">
    <div id="label">Saved trace</div>
    <div id="parent"></div>
    <div id="child"></div>
    <div id="state"></div>
    <div id="count"></div>
  </div>
  <div id="photo"><img alt=""><span>Picture unavailable</span></div>
  <div id="delivery"></div>
  <aside><div id="watcher"></div><div id="advice"></div></aside>`
const $=s=>root.querySelector(s)
const set=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
const actions=root.querySelectorAll('button')
let scenePromise
async function studio(){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-.27,.27,.192,-.192,.02,5)
  const renderer=new T.WebGLRenderer({canvas:$('#arm'),alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setSize(680,484)
  const arm=await loadArm(T,{shell:0xffda91,servo:0x284843,finger:0xff5946,material:(color,role)=>{
    const mat=new T.MeshStandardMaterial({color,metalness:.07,roughness:.6})
    // Brushed thread on the shell catches light at grazing angles.
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float light = pow(1.0-max(0.,dot(normalize(vViewPosition),normal)),3.);
        float thread = sin((gl_FragCoord.x+gl_FragCoord.y*.52)*2.2);
        outgoingLight *= 1.+thread*.068;
        outgoingLight += vec3(.49,.37,.24)*light;
        #include <opaque_fragment>`)
    }
    return mat
  }})
  scene.add(arm.group,new T.HemisphereLight(0xfff8f0,0x8deec9,.91))
  const sun=(x,y,z,c,b)=>{
    const light=new T.DirectionalLight(c,b);light.position.set(x,y,z);scene.add(light)
  }
  sun(-3,5,2,0xffebc1,2.1);sun(1,2,-3,0xffdb99,3.4);sun(1,0,2,0xd3c5ff,.65)
  const target=new T.Vector3(-.145,.087,-.04)
  cam.position.set(-.48,.49,1.7).add(target);cam.lookAt(target)
  return (joints,jaw)=>{
    arm.pose(joints,jaw);renderer.render(scene,cam)
  }
}
const source=look=>look?.frames?.find(f=>f.camera==='overhead')?.src
const pictures=new Map()
async function loadPictures(events){
  await Promise.all(events.map(async e=>{
    const file=source(e)
    if(!file||pictures.has(file))return
    const img=new Image()
    img.src='../../'+file
    try{await img.decode()}catch{return}
    pictures.set(file,img)
  }))
}
function picture(look,outcome=false){
  const img=pictures.get(source(look))
  $('#photo').classList.toggle('empty',!img)
  if(img){img.alt='Overhead view at '+look.time;$('#photo img').replaceWith(img)}
  set('#delivery',(outcome?'End of run':'Last look')+' · '+look.time)
}
function rail(g,y){
  cord(g,'M88 '+y+' H1832',mint,4)
  g.save();g.setLineDash([14,10]);g.lineWidth=2;g.strokeStyle='#fff5c190'
  g.beginPath();g.moveTo(88,y+8);g.lineTo(1832,y+8);g.stroke();g.restore()
}
function ground(g,pilot){
  fabric(g,pilot)
  stamp(g,flourish(),954,77,0,.7)
  rail(g,142);rail(g,879)
  const photo=box(1430,215,392,294,7)
  relief(g,photo,'#0d3029',9)
  stroke(g,photo,ink,17);stroke(g,photo,lilac,13)
  g.save();g.setLineDash([1.2,2.1]);stroke(g,photo,'#36325388',12);g.restore()
}
const step=28,first=218,start=first+139
function strip(g,open,moves,close){
  g.clearRect(0,627,1920,248)
  const end=start+step*moves.length+139
  function lens(x,look){
    stamp(g,eye(),x,724,0,.65)
    g.font='700 31px Manrope';g.textAlign='center';g.fillStyle='#fff5bc'
    g.fillText(look.time,x,847)
  }
  lens(first,open)
  moves.forEach((m,i)=>{
    const x=start+(i+.5)*step
    stamp(g,bundle(134,step,1,1,i%5),x,724,-pi/2)
    if(m.state!=='completed')g.clearRect(x-12,720,24,7)
  })
  if(close)lens(end,close)
}

export async function cockpit({cloth,g,story,main,play,ready}){
  main.append(root)
  g.canvas.setAttribute('aria-label','Recorded arm movements between picture deliveries')
  const gap=[story.gap.open,...story.gap.items,story.gap.close]
  const all=story.final.items
  // Observation IDs can change between exports. Find a sequence of complete
  // intervals with photos at the closing looks, preserving source order.
  const first=all.findIndex((i,k)=>i.kind==='look'&&[1,3,5,7].every(d=>
    all[k+d]?.kind==='move'&&source(all[k+d+1])))
  const flight=first<0 ? all.slice(all.findIndex(i=>i.id===story.final.open.id),all.findIndex(i=>i.id===story.final.close.id)+1) : all.slice(first,first+9)
  const last=all.at(-1)
  const [pose]=await Promise.all([scenePromise??=studio(),loadPictures([...gap,...flight,last])])
  if(!ready())return
  function run(pilot,parked=false){
    if(!ready())return
    const data=pilot?story.final:story.gap
    const events=pilot?flight:gap
    const start=events[0].at,stop=events.at(-1).at,speed=(stop-start)/9000
    const trace=new Map(data.trace.map(row=>[row.id,row]))
    const label=story.runs.find(r=>r.id===data.run).label
    const call=pilot?story.watcher?.flying:story.watcher?.with_meaning
    ground(cloth,pilot)
    set('h1',label)
    actions.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(pilot)))
    set('#source','Joint replay · '+speed.toFixed(1)+'×')
    set('#watcher','');set('#advice','')
    let index=-1,open,close,marks=[],child,poseStart,from,target,current
    let jaw,previousTime
    const initial=pilot?all.slice(0,all.indexOf(events[0])).findLast(e=>e.joints)??events.find(e=>e.joints):events.find(e=>e.joints)
    // Jaw samples are sparse. Hold the last known opening until a new measurement.
    if(pilot)jaw=all.slice(0,all.indexOf(events[0])).findLast(e=>e.jaw!=null)?.jaw
    current=initial.joints.concat(jaw??initial.jaw)
    pose(current,current[5])
    function advance(event,ms){
      if(event.kind==='look'){
        if(!open||!marks.length)open=event
        else close=event
        picture(event)
      }else if(event.kind==='move'){
        if(close){open=close;marks=[];close=null}
        child=event;marks.push(event)
        if(event.joints){
          from=current
          target=event.joints.concat(event.jaw??current[5])
          poseStart=ms
        }
      }
      set('#parent',child?.script??child?.why??'')
      set('#child',child?child.time+'   '+(pilot?'move':trace.get(child.id)?.text??child.why):'')
      set('#state',child?.state??'')
      set('#pose',!child?(pilot?'Last recorded pose':'First recorded pose'):!child.joints?'Holding last pose':child.jaw==null?'Jaw held at last sample':'Recorded joints')
      set('#count',marks.length+(marks.length===1?' move':' moves'))
      root.dataset.event=event.id
      root.dataset.look=(close||open).id
      root.dataset.moves=marks.length
      strip(g,open,marks,close)
    }
    play(t=>{
      const ms=parked?Infinity:t,at=min(stop,start+ms*speed)
      while(index+1<events.length&&events[index+1].at<=at){
        const next=events[++index]
        advance(next,(next.at-start)/speed)
      }
      if(target){
        const f=min(1,max(0,(ms-poseStart)/110))
        current=target.map((v,i)=>from[i]+(v-from[i])*f*(2-f))
        pose(current,current[5])
        if(f===1)target=null
      }
      const sec=Math.floor(at/1000)
      if(sec!==previousTime){
        set('time',new Date(at+8*3600000).toISOString().slice(11,19)+' SGT')
        previousTime=sec
      }
      if(ms<9000+(pilot?1050:0))return false
      if(pilot)picture(last,true)
      if(call?.next_step){
        set('#watcher','Watcher · '+call.at)
        set('#advice',call.next_step)
        $('#advice').style.fontSize=call.next_step.length>140?'34px':'42px'
      }
      return true
    })
  }
  actions[0].onclick=()=>run(false)
  actions[1].onclick=()=>run(true)
  run(false,true)
}
