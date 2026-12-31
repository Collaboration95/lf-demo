import * as THREE from '../../shared/three.module.min.js'
import {loadArm} from '../../shared/arm.js'
import {eye,coral,plate,shape,ridge,tailpiece} from './ink.js'

// The screen is anchored to the page. The normals come from the actual SO-101 links.
function material(color,role){
  return new THREE.ShaderMaterial({
    uniforms:{pigment:{value:new THREE.Color(color)},motor:{value:role==='servo'}},
    vertexShader:`
      varying vec3 n;
      void main(){
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 n;
      uniform vec3 pigment;
      uniform bool motor;
      void main(){
        vec3 N=normalize(n);
        float key=dot(N,normalize(vec3(-.64,.8,.5)));
        vec2 uv=mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/5.;
        float spot=length(fract(uv)-.5);
        vec3 black=vec3(.131,.012,.008);
        vec3 dark=vec3(.42,.021,.016);
        vec3 paper=vec3(1.,.82,.55);
        vec3 col=mix(black,dark,step(-.55,key));
        if(key>-.2)col=mix(dark,pigment,smoothstep(.24,.48,spot+.4*key));
        if(key>.56)col=mix(pigment,paper,.72);
        if(motor)col=mix(black,pigment,step(.36,key));
        if(abs(N.z)<.18)col=paper;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
}
const sample=item=>item?.joints?.length===5&&item.joints.every(Number.isFinite)
async function armPress(){
  const arm=await loadArm(THREE,{shell:0xfbff81,servo:0xff6549,finger:0xff4933,material})
  const scene=new THREE.Scene()
  scene.add(arm.group)
  const camera=new THREE.OrthographicCamera(-.39,.39,.191,-.191,.01,5)
  camera.position.set(.215,.30,1.1)
  camera.lookAt(-.125,.14,0)
  const print=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  print.setSize(840,412,false)
  print.domElement.className='arm'
  print.domElement.setAttribute('aria-label','SO-101 joint replay')
  let last
  return {canvas:print.domElement,pose(a,b,f){
    const key=a.id+' '+f
    if(key===last)return
    last=key
    arm.pose(a.joints.map((v,i)=>v+(b.joints[i]-v)*f),a.jaw+(b.jaw-a.jaw)*f)
    print.render(scene,camera)
  }}
}
let pressPromise
const byId=id=>document.getElementById(id)
const source=look=>look?.frames?.find(f=>f.camera==='overhead')?.src
const row=(k,lit=false)=>'<dt'+(lit?' class="lit"':'')+'>'+k+'</dt><dd></dd>'
const atTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit',second:'2-digit'})
export async function cockpit({story,stock,press,copy,play,current}){
  const {gap,final}=story
  // Select the first three consecutive, pictured intervals after the opening sample.
  const start=final.items.findIndex((it,i,items)=>it.at>final.close.at&&
    items.slice(i,i+7).length===7&&items.slice(i,i+7).every((event,j)=>
      j%2?event.kind==='move'&&sample(event):event.kind==='look'&&source(event)))
  const cadence=final.items.slice(start,start+7)
  const outcome=final.items.at(-1)
  const pictures=[gap.open,gap.close,...cadence,outcome].map(source).filter(Boolean)
  const images=new Map()
  const [printer]=await Promise.all([pressPromise??=armPress(),...pictures.map(async src=>{
    const img=new Image()
    img.src='../../'+src
    await img.decode()
    images.set(src,img)
  })])
  if(!current())return
  plate(stock)
  shape('M138 763H1782M138 770H1782',null,coral,3)
  shape('M725 545 Q942 529 1350 545 Q1100 558 725 545',coral)
  press.canvas.before(printer.canvas)
  copy.innerHTML=`
    <div id="call" aria-live="polite"><span></span><em></em></div>
    <div id="status"><span></span><div></div></div>
    <div id="clock"><span></span><div></div></div>
    <div id="startPhoto" class="print"><img alt="Opening overhead picture"></div>
    <div id="endPhoto" class="print"><img alt="Next overhead picture"></div>
    <div id="openTime" class="time"></div><div id="closeTime" class="time"></div>
    <div id="count"></div>
    <dl></dl>
    <div id="controls"><button>Replay the gap</button><button>Final run</button></div>`
  const buttons=copy.querySelectorAll('button')
  const tag=copy.querySelector('#call span'),advice=copy.querySelector('#call em')
  const latest=byId('clock').lastElementChild,heading=byId('status').lastElementChild
  const dial=byId('clock').firstElementChild,runName=byId('status').firstElementChild
  const log=copy.querySelector('dl')
  const stepByMove=new Map()
  let parent
  for(const event of gap.trace){
    if(event.kind==='step')parent=event
    if(event.kind==='move')stepByMove.set(event.id,[parent,event])
  }
  function photo(id,event,later=false){
    const box=byId(id),src=source(event)
    box.hidden=!src
    if(!src){box.replaceChildren();return}
    box.replaceChildren(images.get(src))
    box.firstElementChild.alt=(later?'Later overhead picture':'Overhead picture')+' at '+event.time
  }
  function begin(pilot){
    const interval=pilot?cadence:[gap.open,...gap.items,gap.close]
    copy.classList.toggle("pilot",pilot)
    const track=pilot?final:gap
    const run=story.runs.find(r=>r.id===track.run)
    const call=pilot?null:story.watcher?.with_meaning
    const origin=interval[0].at,span=interval.at(-1).at-origin
    const speed=pilot?4:10, duration=span/speed
    const history=pilot?final.items.slice(0,start):[]
    let jaw=history.findLast(i=>Number.isFinite(i.jaw))?.jaw
    const poses=[history.findLast(sample),...interval].filter(sample).map(i=>{
      jaw=i.jaw??jaw
      return {...i,jaw}
    }).filter(i=>Number.isFinite(i.jaw))
    let shown=-1,stamp='',later=false
    tag.textContent=advice.textContent=''
    runName.textContent=run.label
    heading.textContent='Joint replay'
    dial.textContent='Saved replay · SGT · '+speed+'×'
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(pilot))))
    play(duration+(pilot?1050:650),t=>{
      const clock=origin+Math.min(t*speed,span)
      const index=interval.findLastIndex(it=>it.at<=clock)
      const second=Math.floor(clock/1000)
      if(second!==stamp){stamp=second;latest.textContent=atTime.format(clock)}
      const poseIndex=poses.findLastIndex(it=>it.at<=clock)
      const a=poses[poseIndex],b=poses[poseIndex+1]
      printer.canvas.hidden=!a
      if(a){
        // Only interpolate during the last fraction of a known sample interval.
        const amount=b?Math.max(0,1-(b.at-clock)/Math.min(b.at-a.at,120*speed)):0
        printer.pose(a,b??a,amount)
      }
      // Hold each closed comparison briefly, then carry its last delivery forward.
      const advance=pilot&&index>0&&index<interval.length-1&&interval[index].kind==='look'&&clock-interval[index].at>speed*850
      const phase=index*2+Number(advance)
      if(phase!==shown){
        shown=phase
        const item=interval[index]
        const close=!advance&&index&&item.kind==='look'?item:null
        const prior=interval.slice(0,index+(close?0:1))
        const left=prior.findLast(i=>i.kind==='look')
        const moves=prior.slice(prior.indexOf(left)+1).filter(i=>i.kind==='move')
        const move=moves.at(-1),[tool,child]=stepByMove.get(move?.id)??[null,move]
        const look=close||left
        const trace=track.trace.find(i=>i.id===look.id)
        const detail=trace?.text??(look.pictures+' picture'+(look.pictures===1?'':'s'))
        const rows=[
          ['Look',look.time+'    '+detail],
          pilot?['Run',run.label]:['Script',tool?.text??''],
          ['Move',move?move.time+'    '+(child.text??move.why)+'    ·    '+move.state:'']
        ]
        log.innerHTML=rows.map(([k,v],i)=>row(k,i===(item.kind==='move'?2:0))).join('')
        log.querySelectorAll('dd').forEach((dd,i)=>{
          dd.textContent=rows[i][1]
          let size=35
          while(dd.scrollWidth>dd.clientWidth&&size>24)dd.style.fontSize=(size-=1)+'px'
        })
        log.dataset.observation=item.id
        const pivot=310,y=632,pitch=1040/gap.items.length
        const right=pivot+pitch*moves.length+260
        plate(press)
        press.clearRect(0,0,1920,1080)
        eye(pivot,y,.62)
        moves.forEach((it,i)=>ridge(pivot+130+pitch*(i+.5),y,0,pitch,108,i,1,it.state!=='completed'))
        if(close)eye(right,y,.62,-1)
        byId('openTime').textContent=left.time
        byId('closeTime').textContent=close?.time??''
        byId('closeTime').style.left=(right-130)+'px'
        byId('count').textContent=moves.length+' move'+(moves.length===1?'':'s')
        press.canvas.setAttribute('aria-label',byId('count').textContent+' since '+left.time)
        photo('startPhoto',left)
        photo('endPhoto',close)
        heading.textContent=!a?'Awaiting joints':move&&!sample(move)?'Joints held':'Joint replay'
        if(a&&pilot&&move?.jaw==null)heading.textContent='Joint replay · jaw held'
        if(!call?.next_step||!close){
          plate(press)
          tailpiece(960,166,.85)
        }
      }
      if(t>duration+450&&!later){
        later=true
        if(call?.next_step){
          tag.textContent='Watcher at the '+call.at+' SGT checkpoint'
          advice.textContent=call.next_step
          advice.style.fontSize=''
          let size=46
          while(advice.offsetHeight>108&&size>26)advice.style.fontSize=(size-=2)+'px'
        }else if(pilot&&source(outcome)){
          photo('endPhoto',outcome,true)
          dial.textContent='Later in the final run'
          latest.textContent=outcome.time
        }
      }
    })
  }
  buttons[0].onclick=()=>begin(false)
  buttons[1].onclick=()=>begin(true)
  begin(false)
}
