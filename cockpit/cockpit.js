import {drawBellows} from '../shared/bellows.js';
import {makeArm} from './arm-view.js';

const $ = id => document.getElementById(id);
const stage = $('stage');
// A fixed grain softens colour bands on the projected field.
function texture() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=160;
  const g=canvas.getContext('2d'), noise=g.createImageData(160,160);
  let seed=417;
  for(let i=0;i<noise.data.length;i+=4) {
    seed=Math.imul(seed,16807)>>>0;
    const value=seed&0x80000000 ? 255 : 0;
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=value;
    noise.data[i+3]=(seed>>>26)/8;
  }
  g.putImageData(noise,0,0);
  stage.style.setProperty('--grain','url('+canvas.toDataURL()+')');
}
texture();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const view = matchMedia('(max-aspect-ratio: 4/5)');
function resize() {
  const width = view.matches ? 420 : 1920;
  const height = view.matches ? 900 : 1080;
  stage.style.setProperty('--fit', Math.min(innerWidth/width,innerHeight/height));
  if (!$('answer').hidden) fitAnswer();
}
resize();
window.addEventListener('resize',resize);

async function localSource() {
  // Public Pages and ordinary static previews must never probe a local service.
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname) || location.port!=='4300') return;
  try {
    const res = await fetch('/api/live',{cache:'no-store',signal:AbortSignal.timeout(4500)});
    const data = await res.json();
    if (res.ok && data.runs) return data;
  } catch { /* The exported day works offline. */ }
}
const [story, live, pose] = await Promise.all([
  fetch('../shared/story.json').then(r=>r.json()), localSource(), makeArm($('arm')).catch(()=>null),
  document.fonts.ready
]);
if (!pose) {
  stage.dataset.noArm='';
  $('arm').hidden=true;
  $('basis').textContent='Trace replay';
}
const {gap,final,bell} = story;
const saved = story.watcher.with_meaning;
$('answer').setAttribute('aria-label','First checkpoint after the '+(live?.alarm?.time??bell.first)+' bell');
const gapEvents = [gap.open,...gap.items,gap.close];
const GAP_MS=9000;
const ratio=(gap.close.at-gap.open.at)/GAP_MS;
const liveGap=live?.runs[gap.run]?.longest;
const comparison = new Map(story.runs.map(r=>{
  const run=live?.runs[r.id];
  const worst=run?.longest?.moves ?? run?.worst_moves_per_look ?? r.worst;
  return [r.id,{worst, changed:!!run && (r.moves!==run.moves || r.looks!==run.looks || r.worst!==worst)}];
}));
if (live) {
  $('ask').hidden=false;
  if (liveGap?.url) $('open').href=liveGap.url;
}

const pictures = new Map();
async function readFrame(e) {
  const path=e.frames?.find(f=>f.camera==='overhead')?.src;
  if (!path) return;
  const frame=new Image();
  frame.src=new URL('../'+path,import.meta.url);
  frame.alt='Overhead view delivered at '+e.time+' SGT';
  try {
    await frame.decode();
    pictures.set(e.id,frame);
  } catch { /* Keep the aperture in this slot. Never substitute another look. */ }
}
await Promise.all([readFrame(gap.open),readFrame(gap.close),readFrame(final.items.at(-1))]);
const preload=final.items.filter(e=>e.frames&&!pictures.has(e.id));
async function loadQueue() {
  while (preload.length) await readFrame(preload.shift());
}
const loaded=Promise.all(Array.from({length:6},loadQueue));

// Hold for missing feedback, including the jaw channel. A run is staged in
// its first available pose, then advances only at measured move events.
function measured(events) {
  let latest, jaw;
  const poses=events.map(e=>{
    if (e.state==='completed' && e.joints) {
      jaw=e.jaw??jaw;
      latest={joints:e.joints,jaw};
    }
    return latest;
  });
  const first=poses.find(Boolean);
  return poses.map(p=>p??first);
}
const gapPoses=measured(gapEvents), finalPoses=measured(final.items);
const records=new Map(gap.trace.map(row=>[row.id,row]));
const traceRows=gapEvents.map(e=>records.get(e.id)??e);
const rows=Array.from({length:4},()=>{
  const row=document.createElement('div');
  row.innerHTML='<span></span><span></span><span></span>';
  $('rows').append(row);
  return row;
});
function trace(items,index,title) {
  const closed=stage.classList.contains('closed');
  const size=closed?3:4;
  const first=Math.max(0,Math.min(index-2,items.length-size));
  $('parent').textContent=title;
  rows.forEach((row,n)=>{
    const j=first+n, e=items[j];
    row.hidden=n>=size || !e;
    if (row.hidden) return;
    row.className='row '+(j===index?'current':j>index?'future':'');
    row.dataset.observation=e.id;
    const [time,name,result]=row.children;
    time.textContent=e.time;
    name.textContent=e.kind==='look'?'look':e.text??'move';
    result.textContent=e.kind==='look'?(e.text??e.pictures+(e.pictures===1?' picture':' pictures')):e.state;
  });
}

const optics=$('optics');
optics.width=1920*1.5;
optics.height=350*1.5;
const ctx=optics.getContext('2d');
ctx.scale(1.5,1.5);
// Animate only the arriving part. The existing pixels, especially those of
// the left lens, stay registered through the entire interval.
let arrival;
function strip(left,folds,right,animated=false) {
  ctx.clearRect(0,0,1920,350);
  const {endX}=drawBellows(ctx,{x:246,y:175,folds,still:true,
    left:pictures.get(left.id)??true,right:right?(pictures.get(right.id)??true):false});
  arrival=null;
  if (animated && (right || folds.length)) {
    const fold=folds.at(-1);
    const x=right ? endX-155 : endX-181;
    const options=right
      ? {x:endX-310,folds:[],right:pictures.get(right.id)??true}
      : {x:x-155,folds:[fold],right:false};
    arrival=elapsed=>{
      const u=Math.min(1,elapsed/(right?190:122));
      ctx.clearRect(x,0,right?286:26,350);
      ctx.save();
      ctx.translate(0,175);
      ctx.scale(1,1-(right ? .18 : .35)*(1-u)**2*Math.cos(u*5.4));
      drawBellows(ctx,{...options,y:0,left:false,still:true});
      ctx.restore();
      if (u===1) arrival=null;
    };
  }
  $('left').textContent=left.time;
  $('right').textContent=right?.time??'';
  $('right').style.left=endX/19.2+'%';
  optics.setAttribute('aria-label',left.time+', '+folds.length+(folds.length===1?' move':' moves')+(right?', '+right.time:''));
}
function showPicture(event) {
  const image=pictures.get(event?.id);
  $('picture').hidden=!image;
  if (image && image!==$('picture').firstChild) $('picture').replaceChildren(image);
}
function count(n,label) {
  $('count').textContent=n;
  $('unit').textContent=label;
}
const strike=(gap.items[bell.limit-1].at-gap.open.at)/ratio;
$('alarm').style.left=(401+(bell.limit-.5)*26)/19.2+'%';
$('alarm').textContent='Bell · '+bell.in_gap;
const knob=document.querySelector('.knob'), waves=document.querySelector('.waves');
const glow=document.querySelector('.light');
let ringing=false;
function ring(ms) {
  const t=Math.min(1,Math.max(0,ms/1080));
  ringing=t<1;
  const hit=Math.sin(Math.min(1,t*6)*Math.PI);
  const wobble=16*Math.sin(11*Math.PI*t)*(1-t)**3;
  $('bell').style.transform='rotate('+wobble+'deg) translateY('+(-26*Math.sin(Math.min(1,t*3.5)*Math.PI))+'px)';
  knob.style.transform='translateY('+hit*53+'%)';
  waves.style.transform='scale('+(1+t*.24)+')';
  waves.style.opacity=(1-t)*(0.8+0.2*Math.cos(4*Math.PI*t));
  glow.style.opacity=.92*(1-t)**2;
}
function drawGap(i) {
  const e=gapEvents[i],closed=e===gap.close;
  const n=Math.min(i,gap.items.length);
  stage.classList.toggle('closed',closed);
  stage.classList.toggle('rung',n>=bell.limit);
  $('alarm').hidden=n<bell.limit;
  pose?.(gapPoses[i]);
  strip(gap.open,gap.items.slice(0,n),closed?gap.close:null,playing);
  trace(traceRows,i,e.script??gap.items[Math.max(0,n-1)].script);
  showPicture(closed?e:null);
  $('counter').style.left=481+26*n+'px';
  $('counter').classList.toggle('compact',!closed && n>25);
  const maximum=comparison.get(gap.run).worst;
  const label=maximum===gap.items.length?'moves between looks':'moves in live gap';
  count(closed?maximum:n,closed?label:(n===1?'move':'moves')+' since last look');
}

// Ease into the time-lapse and back out for the last attempted move. Give
// every event a slot even for a look delivered 0.2 s after a command.
const events=final.items;
const limited=events.findIndex(e=>e.state && e.state!=='completed');
const schedule=[0];
for(let i=1;i<events.length;i++) {
  const dt=events[i].at-events[i-1].at;
  const beat=i<11 ? 265 : i<16 ? 140 : i===limited+1 ? 640 : i>=limited-1 ? 194 : 23;
  schedule.push(schedule[i-1]+beat+Math.min(dt,16000)*.0022);
}
const finalEnd=schedule.at(-1);
function drawFinal(i) {
  const last=i===events.length-1;
  const e=events[i];
  const j=events.findLastIndex((item,k)=>k<=i && item.kind==='look');
  const previous=events.findLastIndex((item,k)=>k<j && item.kind==='look');
  // During the fast flipbook take each delivery directly to the left slot.
  // Flashing an entire second yellow housing on every beat would strobe.
  const rapid=i>=16 && i<limited-1;
  const right=j===i && previous>=0 && !rapid;
  const left=right?previous:j;
  const folds=events.slice(left+1,right?j:i+1).filter(x=>x.kind==='move');
  pose?.(finalPoses[i]);
  strip(events[left],folds,right?e:null,!rapid && !last);
  showPicture(events[j]);
  const move=events.findLast((item,k)=>k<=i && item.kind==='move');
  trace(events,i,rapid?'':move?.why??'');
  stage.classList.toggle('rapid',rapid);
  stage.classList.toggle('finished',last);
  const n=comparison.get(final.run).worst;
  count(n,(n===1?'move':'moves')+' per look at most');
}

let controller;
function answer(text,kind='saved') {
  $('answer').hidden=false;
  $('answer').classList.toggle('pending',kind==='waiting');
  $('who').textContent=kind==='saved'?'Watcher · Saved':kind==='waiting'?'Asking watcher':'Watcher · Live';
  $('when').textContent=saved.at+' SGT';
  $('advice').textContent=text;
  fitAnswer();
}
function fitAnswer() {
  $('advice').style.fontSize='';
  const max=view.matches?89:141;
  while ($('advice').scrollHeight>max && parseFloat(getComputedStyle($('advice')).fontSize)>(view.matches?17:32)) {
    $('advice').style.fontSize=parseFloat(getComputedStyle($('advice')).fontSize)-1+'px';
  }
}
async function ask() {
  if (!live || controller) return;
  waitingForFinal=false;
  $('final').textContent='Final run';
  if (mode!=='gap') begin('gap',true);
  const request=controller=new AbortController();
  const timer=setTimeout(()=>request.abort(),12000);
  $('ask').disabled=true;
  answer('Reading the trace up to '+saved.at+'…','waiting');
  try {
    const res=await fetch('/api/watch?at='+saved.at+'&version='+saved.version,{signal:request.signal,cache:'no-store'});
    const call=await res.json();
    if (!res.ok || !call.next_step?.trim() || request.signal.aborted) throw new Error('No call');
    if (controller===request) answer(call.next_step,'live');
  } catch {
    if (controller===request) answer(saved.next_step);
  } finally {
    clearTimeout(timer);
    if (controller===request) {
      controller=null;
      $('ask').disabled=false;
    }
  }
}

let mode,frame,started,index,hiddenAt,playing;
let framesReady=false, waitingForFinal=false;
function tick(now) {
  if (!playing || document.hidden) return;
  const elapsed=Math.max(0,now-started);
  const isGap=mode==='gap';
  const i=isGap ? gapEvents.findLastIndex(e=>e.at<=gap.open.at+elapsed*ratio) : schedule.findLastIndex(t=>t<=elapsed);
  if (i!==index) {
    index=i;
    if (isGap) drawGap(i);
    else drawFinal(i);
  }
  if (arrival) {
    const start=isGap?(gapEvents[i].at-gap.open.at)/ratio:schedule[i];
    arrival(Math.max(0,elapsed-start));
  }
  if (isGap && elapsed>=strike && (elapsed<strike+1080 || ringing)) ring(elapsed-strike);
  if (elapsed>=(isGap?GAP_MS+480:finalEnd)) {
    playing=false;
    if (isGap && $('answer').hidden) answer(saved.next_step);
    return;
  }
  frame=requestAnimationFrame(tick);
}
function begin(next,still=false) {
  // The first screen is usable while Pages fetches the other run. A later
  // reset or replay cancels any pending start, including a keyboard request.
  waitingForFinal=next==='final' && !framesReady;
  $('final').textContent=waitingForFinal?'Loading…':'Final run';
  if (waitingForFinal) return;
  cancelAnimationFrame(frame);
  controller?.abort();
  controller=null;
  $('ask').disabled=false;
  $('answer').hidden=true;
  $('alarm').hidden=true;
  $('counter').classList.remove('compact');
  const pilot=next==='final';
  mode=next;
  stage.className=pilot?'pilot':'';
  $('open').hidden=next!=='gap' || !liveGap?.url;
  $('play').hidden=!$('open').hidden;
  const run=pilot?final.run:gap.run;
  $('run').textContent=pilot?'Astra flies the arm':story.runs.find(r=>r.id===run).label;
  $('speed').textContent=pilot?'Time-lapse':ratio.toFixed(1)+'×';
  $('source').textContent=live?'Local Langfuse':'Saved replay';
  if (pose) $('basis').textContent=comparison.get(run).changed?'Saved poses':'Joint replay';
  ring(Infinity);
  index=-1;
  playing=next!=='ready';
  started=performance.now();
  hiddenAt=document.hidden?started:null;
  if (!playing) drawGap(0);
  else {
    if (still || motion.matches) started-=pilot?finalEnd+1:GAP_MS+500;
    tick(performance.now());
  }
}
document.addEventListener('visibilitychange',()=>{
  stage.classList.toggle('paused',document.hidden);
  if (!playing) return;
  if (document.hidden) {
    hiddenAt=performance.now();
    cancelAnimationFrame(frame);
  } else {
    started+=performance.now()-hiddenAt;
    frame=requestAnimationFrame(tick);
  }
});
motion.addEventListener('change',()=>{if (motion.matches && playing) begin(mode,true)});
$('play').onclick=()=>begin('gap');
$('final').onclick=()=>begin('final');
$('ask').onclick=ask;
const keys={
  g:()=>begin('gap'), f:()=>begin('final'), w:ask,
  l:()=>{if (liveGap?.url) $('open').click()},
  d:()=>location.assign('../deck/'), r:()=>begin('ready')
};
document.addEventListener('keydown',event=>{
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  keys[event.key.toLowerCase()]?.();
});
const still=new URLSearchParams(location.search).has('still');
begin(still?'gap':'ready',still);
await loaded;
framesReady=true;
$('final').textContent='Final run';
if (waitingForFinal) begin('final');
window.__ready=true;
