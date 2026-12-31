import {story,node,clock,canvas} from './studio.js';
import {drawBellows} from '../../shared/bellows.js';
import {robot} from './robot.js';

const gap=story.gap, final=story.final;
// Take complete intervals from the supplied cadence, stopping at a delivery.
const moves=final.items.filter(e=>e.kind==='move');
const closeAt=final.items.findIndex(e=>e.kind==='look' && e.at>moves[4].at);
const cadence=final.items.slice(0,closeAt+1);
const streams=[[gap.open,...gap.items,gap.close],cadence];
const duration=9000;
const imagePath=e=>e.frames?.find(f=>f.camera==='overhead')?.src;
async function loadPicture(event) {
  if(!imagePath(event)) return;
  const img=new Image();
  img.src=new URL('../../'+imagePath(event),import.meta.url);
  await img.decode();
  // Crop out the edge of the table. Use this one delivery only.
  const c=document.createElement('canvas');
  c.width=img.width; c.height=Math.round(img.height*.76);
  c.getContext('2d').drawImage(img,0,-Math.round(img.height*.2));
  return [event.id,c];
}
export async function cockpit(stage) {
  const el=(cls,text='',tag='div')=>{const e=node(stage,tag,cls);e.textContent=text;return e};
  const name=el('run'), replay=el('replay','Replay the gap','button'), pilot=el('pilot','Final run','button');
  const arm=node(stage,'canvas','arm');
  arm.width=1720; arm.height=950;
  const [studio,images]=await Promise.all([robot(arm),Promise.all(streams.flat().filter(imagePath).map(loadPicture))]);
  if(!studio) {
    arm.hidden=true;
    el('noGPU','3D arm unavailable');
  }
  const frames=new Map(images);
  const trace=el('trace'), source=node(trace,'div','source'), parent=node(trace,'div','parent');
  const child=node(trace,'div','child'), look=node(trace,'div','look');
  const strip=canvas(stage,1920,300,'instrument');
  const leftTime=el('leftTime'), rightTime=el('rightTime');
  const call=el('call'), moment=el('moment'), preview=el('preview');
  let stop;
  function play(index) {
    stop?.();
    const data=[gap,final][index], items=streams[index];
    const start=items[0].at, end=items.at(-1).at, ratio=(end-start)/duration;
    const watch=index ? null : story.watcher?.with_meaning;
    name.textContent=story.runs.find(r=>r.id===data.run).label;
    source.textContent='Saved replay · Joints · SGT · '+ratio.toFixed(1)+'×';
    replay.setAttribute('aria-pressed',!index); pilot.setAttribute('aria-pressed',!!index);
    let displayed=-1, shown=false, lastPose=-1;
    call.textContent=moment.textContent='';
    preview.replaceChildren();
    const moves=items.filter(e=>e.joints);
    function draw(t) {
      const now=Math.min(end,start+t*ratio);
      const i=items.findLastIndex(e=>e.at<=now);
      const seen=items.slice(0,i+1);
      const j=seen.findLastIndex(e=>e.kind==='look');
      const current=seen[j], last=seen.findLast(e=>e.kind==='move');
      // Keep each complete interval until the next event. Its closing
      // delivery becomes the next opening eye, including consecutive looks.
      const delivered=i===j && i>0;
      const from=delivered ? seen.findLastIndex((e,k)=>k<j&&e.kind==='look') : j;
      const left=seen[from], right=delivered?current:null;
      const folds=seen.slice(from+1,delivered?j:undefined).filter(e=>e.kind==='move');
      // The first pose is a staging pose until feedback starts. Only blend
      // consecutive measured endpoints, never displace an unmeasured refusal.
      const k=moves.findLastIndex(e=>e.at<=now);
      const a=moves[Math.max(0,k)], b=moves[Math.max(0,k-1)];
      const mix=Math.min(1,Math.max(0,(now-a.at)/(ratio*95)));
      if(lastPose!==k+mix) {
        lastPose=k+mix;
        const joints=a.joints.map((v,n)=>b.joints[n]+mix*(v-b.joints[n]));
        const jaw=seen.findLast(e=>e.jaw!=null)?.jaw ?? moves[0].jaw;
        studio?.render(joints,jaw);
      }
      if(i!==displayed) {
        displayed=i;
        const row=data.trace.find(r=>r.id===last?.id);
        parent.textContent=last?.script ?? (index?'Final run':'Opus scripts');
        child.textContent=last ? [last.time,row?.text??last.why,last.state].join('  ') : '';
        look.textContent=current.time+'  '+(data.trace.find(r=>r.id===current.id)?.text??current.pictures+' pictures');
        strip.clearRect(0,0,1920,300);
        const {endX}=drawBellows(strip,{y:150,folds,left:frames.get(left.id)??true,right:right?(frames.get(right.id)??true):false});
        leftTime.textContent=left.time;
        rightTime.style.left=endX+'px';
        rightTime.textContent=right?.time??'';
        if(delivered && frames.has(current.id)) preview.replaceChildren(frames.get(current.id));
        else preview.replaceChildren();
      }
      if(t>=duration+450 && !shown && watch?.next_step) {
        shown=true;
        moment.textContent=watch.at+' SGT · Watcher';
        call.textContent=watch.next_step;
      }
    }
    stop=clock(draw,duration+500);
  }
  replay.onclick=()=>play(0); pilot.onclick=()=>play(1);
  if(stage.isConnected) play(0);
  return ()=>{stop?.();studio?.dispose()};
}
