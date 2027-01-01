import * as T from '../../shared/three.module.min.js';
import {loadArm} from '../../shared/arm.js';
import {valley} from './valley.js';
import {group,card,sheet,shadow,disk,rect,ease,clear,sin,cos} from './paper.js';
import {bridge,span} from './bridge.js';

export function armModel(){
  return loadArm(T,{
    shell:0xffed60,servo:0x212050,finger:0xff394c,
    material:(color,role)=>new T.MeshStandardMaterial({color,roughness:.88,metalness:0,emissive:color,emissiveIntensity:role==='servo'?.15:.07})
  });
}
function armStand(g,arm){
  const stand=group(g,693,476,525);
  stand.rotation.set(.24,-.26,0);
  stand.scale.setScalar(1160);
  stand.add(arm.group);
  const key=new T.DirectionalLight(0xfffcf5,2.55),edge=new T.DirectionalLight(0xb4cdff,2);
  key.position.set(-300,420,900);edge.position.set(260,150,-480);
  g.add(new T.HemisphereLight(0xfff3fd,0x7464cd,1.12),key,edge);
  const foot=group(g,693,477,293,0);
  foot.scale.y=.245;
  sheet(foot,disk(141,48,0,53),4,'#17145d',24,5);
  card(foot,disk(141,48),8,['#a5a6fd','#5956d3'],4);
  shadow(foot,disk(84,52),10,27,.84);
}
const source=item=>item?.frames?.find(f=>f.camera==='overhead')?.src;
const setText=(node,val)=>{node.textContent=val??''};
function traceSheet(g){
  const fly=group(g,944,0,246);
  const outline=[[0,-80],[862,-80],[862,443],[796,509],[0,509]];
  sheet(fly,outline,1,['#d7cdff','#aaa2eb'],29,6);
  sheet(fly,[[795,509],[794,441],[862,443]],12,['#e9ddff','#796dd6'],10,2);
  for(const x of [32,830]){
    card(fly,disk(9,24,x,29),7,'#8176c3',1);
    card(fly,disk(7,24,x,28),9,'#1b1f60',1);
    card(fly,rect(x-2,-30,4,57),10,'#474499',1);
  }
  card(fly,rect(47,120,762,2),5,'#827cc6',1);
  return fly;
}
function labels(root){
  root.innerHTML=`
    <section class="run">
      <div id="name"></div><div id="motion"></div>
    </section>
    <section class="fly">
      <div class="controls"><button id="again">Replay the gap</button><button id="pilot">Final run</button></div>
      <div class="source">Saved replay</div>
      <div class="step"></div>
      <div class="child"></div>
      <div class="delivery"></div>
      <img class="photo" hidden alt="Overhead view delivered to the model">
    </section>
    <div id="times"></div>
    <div class="outcome" hidden>
      <img alt="Overhead view at the end of the final run">
      <div></div>
    </div>
    <section class="apron">
      <div class="cutoff"></div><div class="call"></div>
    </section>`;
  return q=>root.querySelector(q);
}
function track(n){
  const radius=3400,m=span(n)/2;
  return s=>{
    const a=(m-s)/radius;
    return {x:960-radius*sin(a),y:669+radius*(cos(a)-cos(m/radius)),a};
  };
}
function markTime(el,at,event){
  const stamp=document.createElement('span');
  stamp.className='stamp';
  stamp.textContent=event.time;
  stamp.style.left=at.x+'px';stamp.style.top=at.y+141+'px';
  stamp.dataset.look=event.id;
  if(source(event)){
    const img=document.createElement('img');
    img.className='lens-photo';
    img.alt='';
    img.src='../../'+source(event);
    stamp.append(img);
  }
  el.append(stamp);
  return stamp;
}
function interval(g,el,curve,a,b,moves){
  const progress=bridge(g,curve,moves,a);
  markTime(el,curve(0),a);
  const end=markTime(el,curve(span(moves.length)),b);
  return (at,speed)=>{
    end.hidden=at<b.at;
    progress(i=>at>=moves[i].at?Math.min(1,.65+(at-moves[i].at)/(speed*72)):0,at>=b.at?1:0);
  };
}
function delivered($,event,text){
  const photo=$('.photo'),src=source(event);
  if(src&&$('.delivery').dataset.look!==event.id)photo.src='../../'+src;
  photo.hidden=!src;
  setText($('.delivery'),'Last look   '+event.time+'\n'+(text??event.pictures+' picture'+(event.pictures===1?'':'s')));
  $('.delivery').dataset.look=event.id;
}
function showTrace($,run,move,look,isFinal){
  const child=run.trace.find(e=>e.id===move?.id);
  const title=isFinal?move?.why:move?.script;
  setText($('.step'),title);
  setText($('.child'),move?[move.time,isFinal?'Move':child.text,move.state].join('    '):'');
  $('.child').dataset.move=move?.id??'';
  delivered($,look,run.trace.find(e=>e.id===look.id)?.text);
}
function call($,saved){
  setText($('.cutoff'),saved?.next_step?'Watcher\n'+saved.at+' SGT':'');
  setText($('.call'),saved?.next_step);
  const line=$('.call');
  line.style.fontSize='44px';
  while(line.offsetHeight>138&&parseInt(line.style.fontSize)>30)line.style.fontSize=(parseInt(line.style.fontSize)-1)+'px';
}
export function cockpit(scene,type,story,arm,play){
  valley(scene,'cockpit');
  const fly=traceSheet(scene);
  armStand(scene,arm);
  sheet(scene,rect(-40,885,2000,270),745,['#2b318a','#17184e'],26,5,true);
  const $=labels(type),belt=group(scene,0,0,655);
  const outcome=story.final.items.at(-1);
  const finalRun=story.runs.find(r=>r.id===story.final.run);
  if(source(outcome)){
    $('.outcome img').src='../../'+source(outcome);
    setText($('.outcome div'),'Later at '+outcome.time+' SGT\n'+finalRun.outcome);
  }
  function run(isFinal){
    const data=isFinal?story.final:story.gap;
    const trackPoint=track(story.gap.items.length);
    const curve=isFinal?s=>({x:trackPoint(0).x+s,y:669,a:0}):trackPoint;
    $('.outcome').hidden=true;
    // The pilot excerpt begins after the survey and spans four complete move/look pairs.
    const firstMove=data.items.findIndex(e=>e.kind==='move'&&e.at>data.close.at);
    const events=isFinal?data.items.slice(firstMove-1,firstMove+8):[data.open,...data.items,data.close];
    const start=events[0],stop=events.at(-1),speed=(stop.at-start.at)/9000;
    const pilotHistory=isFinal?data.items.slice(0,data.items.indexOf(start)):[];
    const before=pilotHistory.findLast(e=>e.joints);
    const moves=events.filter(e=>e.kind==='move');
    const poses=moves.map((e,i)=>({
      ...e,jaw:e.jaw??moves.slice(0,i).findLast(m=>m.jaw!=null)?.jaw??before?.jaw
    }));
    const label=story.runs.find(r=>r.id===data.run).label;
    setText($('#name'),label);
    $('#again').setAttribute('aria-pressed',String(!isFinal));
    $('#pilot').setAttribute('aria-pressed',String(isFinal));
    call($,null);
    let shown=-1,active=-1,updateStrip;
    function prepare(i){
      clear(belt);
      $('#times').replaceChildren();
      const a=isFinal?events[2*i]:start;
      const b=isFinal?events[2*i+2]:stop;
      updateStrip=interval(belt,$('#times'),curve,a,b,isFinal?[moves[i]]:moves);
      active=i;
    }
    play(t=>{
      const at=Math.min(start.at+speed*t,stop.at);
      const latest=events.findLastIndex(e=>e.at<=at);
      const i=moves.findLastIndex(m=>m.at<=at);
      const look=events.findLast(e=>e.kind==='look'&&e.at<=at);
      // Keep the preceding pair visible until the next move picks up its closing eye.
      if(active<0||(isFinal&&active!==Math.max(0,i)))prepare(isFinal?Math.max(0,i):0);
      updateStrip(at,speed);
      if(latest!==shown){
        shown=latest;
        showTrace($,data,moves[i],look,isFinal);
        const basis='Saved replay  ·  SGT  ·  '+speed.toFixed(1)+'×';
        setText($('.source'),basis);
        const mode=i<0&&!before?'Awaiting joint data':isFinal?'Joint replay · Jaw held at last sample':'Joint replay';
        setText($('#motion'),mode);
      }
      const pose=poses[i]??before;
      arm.group.visible=!!pose;
      if(pose){
        const prior=poses[i-1]??before??pose;
        const p=ease((at-pose.at)/(speed*105));
        const lerp=(a,b)=>a+(b-a)*p;
        arm.pose(pose.joints.map((v,j)=>lerp(prior.joints[j],v)),lerp(prior.jaw,pose.jaw));
      }
      const shift=(1-ease(t/490))*-545;
      fly.position.y=-shift;
      $('.fly').style.transform='translateY('+shift+'px)';
      if(t>=9270){
        $('.outcome').hidden=!isFinal||!source(outcome);
        call($,isFinal?story.watcher?.flying:story.watcher?.with_meaning);
        return true;
      }
      return false;
    });
  }
  $('#again').onclick=()=>run(false);
  $('#pilot').onclick=()=>run(true);
  run(false);
}
