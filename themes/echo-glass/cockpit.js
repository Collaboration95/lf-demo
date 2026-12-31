import * as THREE from '../../shared/three.module.min.js';
import {loadArm} from '../../shared/arm.js';
import {loupe} from './optics.js';

const overhead=event=>event?.frames?.find(f=>f.camera==='overhead')?.src;
const source=event=>overhead(event)?'../../'+overhead(event):'';
const timeSGT=new Intl.DateTimeFormat('en-GB',{hour12:false,timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit',second:'2-digit'});

// Render a delivery only once, from its own picture. Keep the table crop away
// from the top of the source photograph. No moving part can write to this target.
async function archive(renderer,events,later){
  const album=new Map(), pictures=new Map();
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z=1;
  const material=new THREE.MeshBasicMaterial();
  const image=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
  // Decode the trace views before replay starts, including the later result.
  // Swapping elements on delivery avoids flashing the previous source while loading.
  await Promise.all([...events,later].filter(overhead).map(async e=>{
    const img=new Image();
    img.alt='Overhead view of the robot work surface';
    img.src=source(e);
    await img.decode();
    pictures.set(e.id,img);
  }));
  for(const e of events.filter(overhead)){
    const t=new THREE.Texture(pictures.get(e.id));
    t.needsUpdate=true;
    const target=new THREE.WebGLRenderTarget(320,240,{depthBuffer:false});
    t.repeat.set(.74,.74);t.offset.set(.13,.067);
    material.map=t;
    renderer.setRenderTarget(target);
    renderer.render(image,camera);
    album.set(e.id,target);
    t.dispose();
  }
  renderer.setRenderTarget(null);
  material.dispose();image.geometry.dispose();
  return {album,pictures};
}
function inspection(renderer,surface,arm){
  const mesh=new THREE.Scene();
  mesh.add(arm.group,new THREE.HemisphereLight(0xccdaff,0x73457e,1.54));
  for(const [color,power,position] of [[0xfff4df,2.7,[-1,2,1]],[0x659eff,4.4,[.4,.2,-1]],[0xf16585,1.35,[1,-.2,0]]]){
    const lamp=new THREE.DirectionalLight(color,power);
    lamp.position.set(...position);mesh.add(lamp);
  }
  const camera=new THREE.OrthographicCamera(-.254,.254,.254,-.254,.01,4);
  camera.position.set(-1.06,.48,1.38);
  camera.lookAt(-.18,.129,0);
  const target=new THREE.WebGLRenderTarget(740,740,{samples:4});
  const lens=surface(loupe,660,660,{robot:target.texture});
  lens.place(414,419);
  lens.visible=false;
  return (joints,jaw)=>{
    lens.visible=true;
    arm.group.visible=Boolean(joints);
    if(joints)arm.pose(joints,jaw);
    renderer.setRenderTarget(target);
    renderer.setClearColor(0,0);
    renderer.render(mesh,camera);
    renderer.setRenderTarget(null);
  };
}

export async function createCockpit({renderer,surface,unit,story,copy,play,light}){
  const {gap,final}=story;
  // A continuous, fully bounded excerpt around seating the green cap.
  const pilot=final.items;
  const first=pilot.findIndex(e=>e.id.endsWith('/0460'));
  const last=pilot.findIndex(e=>e.id.endsWith('/0484'));
  const series=pilot.slice(first,last+1);
  const later=pilot.findLast(overhead);
  const script=[gap.open,...gap.items,gap.close];
  const [arm,{album,pictures}]=await Promise.all([
    loadArm(THREE,{shell:0xc7d9fa,servo:0x29263a,finger:0xff534e,
      material:(color,role)=>new THREE.MeshStandardMaterial({color,metalness:role==='servo' ? .44 : .23,roughness:.34})}),
    archive(renderer,[...script,...series],later)
  ]);
  const pose=inspection(renderer,surface,arm);
  const trace=new Map();
  let parent;
  for(const row of gap.trace){
    if(row.kind==='step')parent=row;
    if(row.kind==='move')trace.set(row.id,{row,parent});
  }
  return ()=>{
    copy.innerHTML=`
      <div class="context"><span>Saved replay</span><strong id="run"></strong></div>
      <div class="missing" id="waiting">Waiting for joint data</div>
      <div class="controls"><button id="again">Replay the gap</button><button id="final">Final run</button></div>
      <div class="trace">
        <div id="clock"></div><div class="mono" id="rate"></div>
        <div id="tool"><span class="mono" id="kind"></span><div id="parent"></div></div>
        <div id="child"><span class="mono" id="stamp"></span><div id="action"></div></div>
        <div id="count"></div>
        <div id="exposure"><div class="mono" id="shotTime"></div>
          <div id="crop"></div>
        </div>
      </div>
      <div class="mono" id="lower"></div><div class="mono" id="upper"></div>
      <div id="watch"><span class="mono" id="checkpoint"></span><div id="advice"></div></div>
    `;
    const ui=Object.fromEntries([...copy.querySelectorAll('[id]')].map(el=>[el.id,el]));
    function replay(isFinal){
      const feed=isFinal?series:script, end=feed.at(-1);
      const duration=end.at-feed[0].at;
      const speed=isFinal?6:10;
      const run=story.runs.find(r=>r.id===(isFinal?final:gap).run);
      light.u.cool.value=+isFinal;
      ui.run.textContent=run.label;
      ui.rate.textContent='Joint replay  /  '+speed+'× speed';
      ui.kind.textContent=isFinal?'Opening look':'Script';
      ui.watch.hidden=true;
      ui.again.setAttribute('aria-pressed',String(!isFinal));
      ui.final.setAttribute('aria-pressed',String(isFinal));
      let prior=null,settled=false;
      // The previous pose and last jaw sample come from this run alone.
      const history=isFinal?pilot.slice(0,first):[];
      const origin=history.findLast(e=>e.joints);
      const jawStart=history.findLast(e=>Number.isFinite(e.jaw))?.jaw;
      play(elapsed=>{
        const time=feed[0].at+Math.min(duration,elapsed*speed);
        const after=elapsed-duration/speed;
        let base=feed[0], tip,move, prev=origin, jaw=jawStart,oldJaw=jawStart;
        const moves=[];
        for(const e of feed.slice(1)){
          if(e.at>time)break;
          if(e.kind==='look'){
            if(tip){base=tip;moves.length=0}
            tip=e;
          }else if(e.kind==='move'){
            if(tip){base=tip;tip=null;moves.length=0}
            moves.push(e);
            if(move?.joints)prev=move;
            move=e;
            oldJaw=jaw;
            if(Number.isFinite(e.jaw))jaw=e.jaw;
          }
        }
        const progress=move?Math.min(1,((time-move.at)/speed+Math.max(0,after))/85):0;
        const blend=progress*progress*(3-2*progress);
        const joints=move?.joints?.map((v,i)=>THREE.MathUtils.lerp(prev?.joints[i]??v,v,blend))??prev?.joints;
        if(prior!==move||!settled){
          pose(joints,THREE.MathUtils.lerp(oldJaw??jaw??0,jaw??0,blend));
          prior=move;settled=!move||progress===1;
        }
        ui.waiting.hidden=Boolean(joints);
        ui.clock.textContent=timeSGT.format(time)+' SGT';
        ui.parent.textContent=isFinal?base.time:(trace.get(move?.id)?.parent?.text??'');
        ui.tool.hidden=!isFinal&&!move;
        ui.child.hidden=!move;
        ui.stamp.textContent=move?move.time+'  /  '+move.state:'';
        ui.action.textContent=trace.get(move?.id)?.row.text??move?.why??'';
        const n=moves.length;
        ui.count.textContent=n+(n===1?' move':' moves')+(tip?' between looks':' since last look');
        const x=1611,y=766,scale=.776;
        // A travelling reflection follows the growing stack. The actual delivery
        // ids alone select the frozen textures, including when the tip becomes the base.
        const sweep=(time-base.at)/(end.at-base.at);
        const beam=isFinal?(time-(move?.at??0))/180:Math.min(n-1,sweep*n)+(tip?Math.max(0,after)/28:0);
        unit({x,y,scale,moves,closed:Boolean(tip),photos:[album.get(base.id),album.get(tip?.id)],beam});
        ui.lower.textContent='Look  '+base.time;
        ui.upper.hidden=!tip;
        ui.upper.style.top=y-scale*(200+14*n)-119+'px';
        ui.upper.textContent=tip?'Look  '+tip.time:'';
        const outcome=isFinal&&after>=660;
        const pic=outcome?later:(tip??base);
        const img=pictures.get(pic.id);
        ui.exposure.hidden=!img;
        if(img){
          if(ui.crop.firstElementChild!==img)ui.crop.replaceChildren(img);
          ui.shotTime.textContent=(outcome?'Later overhead  ':'Model view  ')+pic.time;
        }
        const call=story.watcher?.with_meaning;
        if(!isFinal&&after>=470&&call?.next_step&&ui.watch.hidden){
          ui.watch.hidden=false;
          const earlier=call.at<gap.open.time.slice(0,5);
          ui.checkpoint.textContent=(earlier?'Earlier watcher call':'Watcher call')+'\n'+call.at+' SGT';
          ui.advice.textContent=call.next_step;
          for(let px=44;px>=22;px-=2){
            ui.advice.style.fontSize=px+'px';
            if(ui.advice.offsetHeight<=145)break;
          }
        }
        return after>=720;
      });
    }
    ui.again.onclick=()=>replay(false);
    ui.final.onclick=()=>replay(true);
    replay(false);
  };
}
