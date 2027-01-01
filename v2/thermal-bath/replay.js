import * as T from '../../shared/three.module.min.js';
import {loadArm} from '../../shared/arm.js';

const $=s=>document.querySelector(s);
const clock=at=>new Date(at+8*3600000).toISOString().slice(11,19);
const overhead=look=>look?.frames?.find(f=>f.camera==='overhead')?.src;
const src=look=>'../../'+overhead(look);
const duration=9;
export async function createDesk(story){
  const model=new T.Scene(),cam=new T.OrthographicCamera(-.295,.295,.275,-.275,.01,10);
  cam.position.set(-.52,.46,1.48);cam.lookAt(-.165,.16,0);
  const layer=await loadArm(T,{
    shell:0xfff9ce,servo:0x332165,finger:0xff525c,
    material:(color,role)=>{
      const m=new T.MeshStandardMaterial({color,roughness:.32,metalness:role==='servo'?.56:.18});
      m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float edge = pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
          outgoingLight+=mix(vec3(.39,.11,1.),vec3(1.,.42,.26),normal.y*.5+.5)*edge;
          #include <opaque_fragment>`);
      };
      return m;
    }
  });
  model.add(layer.group,new T.HemisphereLight(0xf5eaff,0xbb5be8,1.11));
  function lamp(color,intensity,x,y,z){
    const l=new T.DirectionalLight(color,intensity);
    l.position.set(x,y,z);model.add(l);
  }
  lamp(0xfff3df,2.05,-.6,1,1);
  lamp(0x837bff,3.7,1,.22,-.5);
  lamp(0xff5f64,4.2,-.7,.6,-1);
  const {gap,final}=story;
  // Start after the first complete interval, retaining the last recorded joint and jaw samples.
  const sequence=final.items.slice(final.items.findIndex(e=>e.id===final.close.id));
  let completed=0;
  const end=sequence.findIndex((e,i)=>e.kind==='look'&&sequence[i-1]?.kind==='move'&&++completed===4);
  const pilot=sequence.slice(0,end+1);
  const morning=[gap.open,...gap.items,gap.close];
  const last=final.items.findLast(e=>overhead(e));
  const images=[gap.close,...pilot,last].filter(overhead);
  await Promise.all(images.map(e=>{const img=new Image();img.src=src(e);return img.decode()}));
  const rows=new Map(gap.trace.map(row=>[row.id,row]));
  let events,samples,isPilot,run,previous,ratio,active,pose;
  function begin(finalRun){
    isPilot=finalRun;
    events=isPilot?pilot:morning;
    const history=isPilot?final.items.filter(e=>e.at<=events.at(-1).at):events;
    let jaw;
    samples=[];
    for(const e of history){
      jaw=e.jaw??jaw;
      if(e.joints)samples.push({...e,jaw});
    }
    run=story.runs.find(r=>r.id===(isPilot?final:gap).run);
    ratio=(events.at(-1).at-events[0].at)/(duration*1000);
    $('#again').setAttribute('aria-pressed',!isPilot);
    $('#pilot').setAttribute('aria-pressed',isPilot);
    $('h2').textContent=run.label;
    previous=null;
    active=null;
  }
  function tick(seconds){
    const stopped=seconds>=duration;
    const at=stopped?events.at(-1).at:events[0].at+seconds*1000*ratio;
    const index=events.findLastIndex(e=>e.at<=at);
    const current=events[index];
    // A closed interval can stay on screen until the next event. An extra look
    // replaces the prior one even if there is no corresponding public frame.
    const close=index>0&&current.kind==='look'?current:null;
    const past=events.slice(0,index+(close?0:1));
    const open=past.findLast(e=>e.kind==='look');
    const moves=past.filter(e=>e.kind==='move'&&e.at>open.at);
    const move=moves.at(-1), look=close||open;
    const sample=samples.findLast(e=>e.at<=at);
    pose=sample;
    if(sample){
      const upcoming=samples.find(e=>e.at>at);
      let a=sample.joints,b=sample.jaw;
      if(upcoming){
        const portion=Math.max(0,1-(upcoming.at-at)/Math.min(1250,upcoming.at-sample.at));
        const u=portion*portion*(3-2*portion);
        a=a.map((v,i)=>v+(upcoming.joints[i]-v)*u);
        b+=(upcoming.jaw-b)*u;
      }
      layer.pose(a,b);
    }
    $('#clock').textContent='Saved replay  ·  '+clock(at)+' SGT  ·  '+ratio.toFixed(1)+'×';
    if(active!==current){
      active=current;
      const row=rows.get(move?.id)??move;
      $('#opening').textContent=open.time;
      $('#closing').textContent=close?.time??'';
      $('#desk').classList.toggle('flying',isPilot);
      $('#closing').classList.toggle('empty',!move);
      $('#joint').textContent=sample?'Joint replay':'Awaiting joint data';
      $('#parent').textContent=move?.script??move?.why??'';
      $('#child').textContent=row?[row.time,row.text,row.state].filter(Boolean).join('  '):'';
      $('#child').dataset.event=row?.id??'';
      if(row){
        const y=$('#child').offsetTop+114;
        $('#branch').setAttribute('d','M9 27 C42 27 19 '+y+' 80 '+y);
      }
      $('#total').textContent=moves.length+(moves.length===1?' move':' moves');
      $('#latest').textContent='Last look  '+look.time+'\n'+(rows.get(look.id)?.text??look.pictures+' picture'+(look.pictures===1?'':'s'));
      const photo=$('#picture');
      photo.hidden=!overhead(look);
      if(!photo.hidden){
        photo.src=src(look);
        photo.alt='Overhead view delivered at '+look.time+' SGT';
      }else photo.removeAttribute('src');
      const call=story.watcher?.with_meaning;
      $('aside').hidden=isPilot||!stopped||!call?.next_step;
      if(!$('aside').hidden){
        $('#checkpoint').textContent='Saved watcher call  ·  '+call.at+' SGT';
        $('#call').textContent=call.next_step;
      }
      $('#outcome').hidden=!(isPilot&&stopped&&last);
      if(!$('#outcome').hidden){
        $('#outcome img').src=src(last);
        $('#outcome div').textContent='End of run · '+last.time;
      }
    }
    const reset=open!==previous;
    previous=open;
    return {count:moves.length,arrived:+!!close,reset,stopped,final:isPilot};
  }
  function paint(renderer){
    if(!pose)return;
    renderer.setViewport(294,432,580,540);
    renderer.render(model,cam);
    renderer.setViewport(0,0,1920,1080);
  }
  return {begin,tick,paint};
}
