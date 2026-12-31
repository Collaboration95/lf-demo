import {loadArm} from '../../shared/arm.js';
import * as THREE from '../../shared/three.module.min.js';
import {wax,lump,group} from './clay.js';
import {strip,straight,pitch,shoulder} from './press.js';

let rig;
const getArm=()=>rig??=loadArm(THREE,{
  shell:0xffe574,servo:0x463155,finger:0xff5d5f,
  // Retain the geometry in depth, compress just its cast relief.
  material:colour=>wax(colour,undefined,0,[.32,65])
});
function overhead(event){
  const frame=event?.frames?.find(f=>f.camera==='overhead');
  return frame?'../../'+frame.src:null;
}
function preload(src){
  const photo=new Image();
  photo.src=src;
  return photo.decode().then(()=>photo);
}

export async function prepareReplay(story,short){
  const data=short?story.final:story.gap;
  // Keep the extra deliveries in the short excerpt, including those with no moves.
  const from=data.items.findIndex(x=>x.id===data.open.id);
  // About a minute of source time, ending on a complete single move.
  // IDs can change between exports. Look for the actual closing delivery.
  const excerpt=data.items.slice(from);
  const to=excerpt.findIndex((e,i)=>e.at-data.open.at>=60000 && e.kind==='look'
    && excerpt[i-1]?.kind==='move' && excerpt[i-2]?.kind==='look');
  const events=short?excerpt.slice(0,to<0?excerpt.findIndex(e=>e.id===data.close.id)+1:to+1)
    :[data.open,...data.items,data.close];
  const tower=short?data.items.at(-1):null;
  const sources=[...new Set([...events,tower].map(overhead).filter(Boolean))];
  const [arm,...photos]=await Promise.all([getArm(),...sources.map(preload)]);
  return {data,events,tower,arm,images:new Map(sources.map((s,i)=>[s,photos[i]]))};
}

function rowsFor(data){
  const lines=new Map();
  let parent;
  for(const row of data.trace){
    if(row.kind==='step')parent=row;
    if(row.kind==='move')lines.set(row.id,{row,parent:row.depth?parent:null});
  }
  return lines;
}

// A closed interval stays on the tray until the next event. Only then
// does the right look become the new left look. Never backfill a picture.
function snapshots(events){
  let start,stop,moves=[],pose,jaw;
  return events.map(event=>{
    if(stop){start=stop;stop=null;moves=[]}
    if(event.kind==='look'){
      if(!start)start=event;
      else stop=event;
    }else{
      moves=[...moves,event];
      if(event.joints)pose=event;
      if(Number.isFinite(event.jaw))jaw=event.jaw;
    }
    return {event,start,stop,moves,pose,jaw};
  });
}

export function cockpit(shop,copy,story,prepared,short,restart){
  const {data,events,tower,images,arm}=prepared;
  const run=story.runs.find(r=>r.id===data.run);
  const rate=short?6:10;
  const timeline=snapshots(events),lines=rowsFor(data);
  const begin=events[0].at;
  // A delivery can follow the move in less than one film frame.
  // Quantise to the next exposure without painting the pair at once.
  let priorFrame=-1;
  const due=events.map(e=>{
    priorFrame=Math.max(priorFrame+1,Math.ceil((e.at-begin)*.012/rate));
    return priorFrame;
  });
  const finish=due.at(-1);
  const call=short?null:story.watcher?.with_meaning;
  const extra=call?.next_step||tower?10:0;
  shop.reset(short?'#393167':'#50203d');
  const tray=shop.scene;
  // Lilac clay folded around the arm. Its broad lip stays outside the joints.
  lump(tray,465,347,17,758,422,20,'#8669b5',{power:5,round:.32,rough:2.2});
  lump(tray,465,338,29,756,418,18,'#b5afea',{power:5,round:.4,rough:2.2,print:[-309,127,1.5]});
  const mount=group(tray,686,498,230);
  mount.rotation.set(.30,-.42,0);
  mount.scale.setScalar(1200);
  mount.add(arm.group);

  const max=timeline.reduce((a,b)=>a.length>=b.moves.length?a:b.moves,[]);
  const coil=strip(group(tray,246,710),max,straight,data.open,data.close);
  const sheet=group(tray,960,978);
  lump(sheet,0,0,19,1752,150,20,'#ffd5ae',{power:9,round:.22,rough:1.45,print:[737,32,1.35]});

  copy.innerHTML=`
    <header><span id="run"></span><span id="source" class="mono"></span></header>
    <nav><button>Replay the gap</button><button>Final run</button></nav>
    <div id="pose" class="mono"></div>
    <section class="trace">
      <div class="mono" id="clock"></div>
      <div id="parent"></div>
      <div id="child" class="mono"></div>
      <div id="move"></div>
      <div id="result" class="mono"></div>
    </section>
    <figure><div id="photo"></div><figcaption class="mono"></figcaption></figure>
    <div id="lens"></div>
    <div class="mono stamp" id="first"></div><div class="mono stamp" id="last"></div>
    <div id="total"></div>
    <aside hidden><div id="cut" class="mono"></div><div id="advice"></div></aside>`;
  const el=id=>copy.querySelector('#'+id);
  const text=(id,value)=>{if(el(id).textContent!==value)el(id).textContent=value};
  copy.querySelectorAll('button').forEach((button,i)=>{
    button.onclick=()=>restart(i===1?'final':'gap');
    button.setAttribute('aria-pressed',String(short===(i===1)));
  });
  text('run',run.label);
  text('source','Saved replay · SGT · '+rate+'×');
  el('total').classList.toggle('short',short);
  const aside=copy.querySelector('aside');
  const caption=copy.querySelector('figcaption');
  let prior,priorStart;
  function picture(item,final){
    const src=overhead(item);
    const img=images.get(src);
    if(img){
      img.alt='Overhead view delivered at '+item.time;
      el('photo').replaceChildren(img);
    }else el('photo').replaceChildren();
    caption.textContent=(final?'End of run':img?'Last look':'Look')+' · '+item.time;
    if(!img)el('photo').textContent='No saved photo';
  }
  function paint(frame){
    const state=timeline[due.findLastIndex(f=>f<=frame)];
    const {start,stop,moves,pose,jaw,event}=state;
    const cut=frame>=finish+extra;
    if(state===prior&&!cut)return false;
    sheet.visible=!!(cut&&call?.next_step);
    aside.hidden=!sheet.visible;
    if(sheet.visible){
      const earlier=call.at<data.open.time.slice(0,5);
      text('cut',(earlier?'Earlier watcher call':'Watcher call')+'\n'+call.at+' SGT');
      text('advice',call.next_step);
      const msg=el('advice');
      for(let size=46;size>=24;size-=2){
        msg.style.fontSize=size+'px';
        if(msg.offsetHeight<=132)break;
      }
    }
    if(cut&&tower)picture(tower,true);
    else if((prior?.stop??prior?.start)!==(stop??start))picture(stop??start,false);
    if(state===prior)return;
    prior=state;
    const move=moves.at(-1);
    const {parent,row}=lines.get(move?.id)??{};
    const kind=event.kind==='look'?'look':'move';
    const look=stop??start;
    text('clock',look.time+'  /  look '+look.id.split('/').at(-1));
    const src=overhead(start);
    el('lens').hidden=!src;
    if(src&&start!==priorStart){
      const photo=images.get(src).cloneNode();
      photo.alt='Opening look at '+start.time;
      el('lens').replaceChildren(photo);
    }
    priorStart=start;
    text('parent',parent?.text??(short?'Model control':move?.script??''));
    text('child',move?move.time+'  /  move '+move.id.split('/').at(-1):'');
    text('move',row?.text??move?.why??'');
    text('result',move?.state??'');
    el('clock').classList.toggle('lit',kind==='look');
    el('child').classList.toggle('lit',kind==='move');
    text('first',start.time);
    text('last',stop?stop.time:'');
    text('total',moves.length+(moves.length===1?' move':' moves')+(stop?' between looks':' since last look'));
    mount.visible=!!pose&&jaw!=null;
    if(mount.visible)arm.pose(pose.joints,jaw);
    text('pose',!pose?'Awaiting joints':move&&!move.joints?'Joints held':pose.jaw==null?'Joint replay · jaw held':'Joint replay');
    coil.start.userData.event=start;
    coil.end.visible=!!stop;
    coil.end.userData.event=stop;
    if(stop)coil.end.position.x=straight(moves.length*pitch+shoulder).x;
    el('last').style.left=coil.end.position.x+246+'px';
    coil.folds.forEach((g,i)=>{
      g.visible=i<moves.length;
      g.userData.event=moves[i];
      g.userData.parent=lines.get(moves[i]?.id)?.parent;
    });
  }
  return {frames:finish+extra,paint,due};
}
