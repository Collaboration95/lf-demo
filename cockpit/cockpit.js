window.__ready=false;
const $ = id => document.getElementById(id);
const stage = $('stage');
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

async function localSource(response) {
  // Python’s static preview has no API. Probe only the serving loopback origin.
  if (response.headers.get('server')?.startsWith('SimpleHTTP/')) return;
  if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return;
  try {
    const res = await fetch('/api/live',{cache:'no-store',signal:AbortSignal.timeout(4500)});
    const data = await res.json();
    if (res.ok && data.runs) return data;
  } catch { /* The exported day works offline. */ }
}
const armModule=import('./arm-view.js').catch(()=>null);
const storyResponse=await fetch('../shared/story.json');
const liveSource=localSource(storyResponse);
const story=await storyResponse.json();
const {gap,final,bell} = story;
const saved = story.watcher.with_meaning;
const gapEvents = [gap.open,...gap.items,gap.close];
const GAP_MS=9000;
const ratio=(gap.close.at-gap.open.at)/GAP_MS;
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
  } catch { /* Leave this print blank. Never substitute another photo. */ }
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
const poses=[...gapEvents.map((e,i)=>[e,gapPoses[i]]),...final.items.map((e,i)=>[e,finalPoses[i]])];
const arm=await armModule;
const drawing=await arm?.makeArm($('arm'),poses).catch(()=>null);
if (!drawing) {
  stage.dataset.noArm='';
  $('arm').textContent='Joint view unavailable';
}
await document.fonts.ready;
let live;
function maximum(id) {
  const card=live?.runs[id];
  return card?.longest?.moves??card?.worst_moves_per_look??story.runs.find(r=>r.id===id).worst;
}
function finalCount(){
  const n=maximum(final.run);
  $('count').textContent=n===1?'One':n;
  $('noun').textContent=n===1?'move':'moves';
  $('unit').textContent='per photo at most';
}
function gapCount(n,closed){
  const total=closed?maximum(gap.run):n;
  $('count').textContent=total;
  $('noun').textContent=total===1?'move':'moves';
  $('unit').textContent=!closed?'since the last photo':total===n?'before the next photo':'in the local trace';
}

function source() {
  const run=mode==='final'?final.run:gap.run;
  const card=live?.runs[run],record=story.runs.find(r=>r.id===run);
  const worst=maximum(run);
  const changed=card && (card.moves!==record.moves || card.looks!==record.looks || worst!==record.worst);
  $('source').textContent=card?'Local Langfuse':'Saved replay';
  $('basis').textContent=changed?'Saved poses':drawing?'Joint replay':'Trace replay';
  $('ask').hidden=!live;
  const url=card?.longest?.url;
  $('open').hidden=!url;
  if (url) $('open').href=url;
  else $('open').removeAttribute('href');
  $('answer').setAttribute('aria-label','First checkpoint after the '+(live?.alarm?.time??bell.first)+' bell');
}

const {check}=gap;
$('check').hidden=!check || check.held!==false;
if (!$('check').hidden) {
  for(const value of [check.time,'Empty gripper',Math.round(check.confidence*100)+'% sure']) {
    const span=document.createElement('span');
    span.textContent=value;
    $('check').append(span);
  }
}
const records=new Map(gap.trace.map(row=>[row.id,row]));
const traceRows=gapEvents.map(e=>records.get(e.id)??e);
const rows=Array.from({length:6},()=>{
  const row=document.createElement('div');
  row.innerHTML='<span></span><span></span><span></span>';
  $('rows').append(row);
  return row;
});
function trace(items,index,title) {
  const size=stage.classList.contains('closed') || !$('answer').hidden?3:6;
  const first=Math.max(0,Math.min(index-2,items.length-size));
  if($('parent').textContent!==title)$('parent').textContent=title;
  rows.forEach((row,n)=>{
    const j=first+n, e=items[j];
    row.hidden=n>=size || !e;
    if(row.hidden)return;
    row.className='row '+(j===index?'current':j>index?'future':'');
    if(row.dataset.observation===e.id)return;
    row.dataset.observation=e.id;
    const [time,name,result]=row.children;
    time.textContent=e.time;
    name.textContent=e.kind==='look'?'photo':e.text??'move';
    result.textContent=e.kind==='look'?(e.text??e.pictures+(e.pictures===1?' picture':' pictures')):e.state;
  });
}

// The first photo has a delivery time, but no publishable pixels.
$('left').textContent=gap.open.time;
function photo(canvas,event) {
  const image=pictures.get(event.id);
  canvas.hidden=!image;
  if (!image)return;
  const ctx=canvas.getContext('2d');
  const [w,h]=event===gap.close?[image.width,image.height]:[396,297];
  ctx.drawImage(image,0,0,w,h,0,0,canvas.width,canvas.height);
}
function print(event) {
  const end=$('end');
  if(end.dataset.observation===(event?.id??''))return;
  end.dataset.observation=event?.id??'';
  end.classList.toggle('waiting',!event);
  $('right').textContent=event?.time??'';
  end.querySelector('div').textContent=event?'Photo not shown':'Next photo';
  if(event)photo($('picture'),event);
  else $('picture').hidden=true;
}

function tile(e,number) {
  const li=document.createElement('li');
  li.dataset.observation=e.id;
  li.title=[e.time,e.why??'photo',e.state].filter(Boolean).join(' · ');
  li.setAttribute('aria-label',li.title);
  const canvas=document.createElement('canvas');
  canvas.width=240;canvas.height=180;
  if(e.kind==='look'){
    li.className='photo';
    const time=document.createElement('time');
    time.textContent=e.time;
    photo(canvas,e);
    if(canvas.hidden){
      const label=document.createElement('span');
      label.textContent='Photo not shown';
      li.append(label);
    }else li.append(canvas);
    li.append(time);
  }else if(e.state!=='completed'){
    li.className='limited';
    li.textContent=e.state;
  }else if(drawing){
    drawing.stamp(canvas.getContext('2d'),e.id);
    li.append(canvas);
  }else li.textContent=number;
  return li;
}
const moves=$('moves');
const panels=gap.items.map((e,i)=>{
  const item=tile(e,i+1);
  if(i+1===bell.limit)item.className='strike';
  return item;
});
const arrow=document.createElement('li');
arrow.className='arrow';
arrow.setAttribute('aria-hidden','true');
function resetStrip(pilot){
  moves.replaceChildren();
  if(pilot)return;
  for(const item of panels){
    item.classList.remove('arrive');
    item.classList.add('empty');
    item.setAttribute('aria-hidden','true');
    moves.append(item);
  }
  moves.append(arrow);
}
const strike=(gap.items[bell.limit-1].at-gap.open.at)/ratio;
const gong=document.querySelector('.gong');
let ringing=false;
function ring(ms) {
  const t=Math.min(1,Math.max(0,ms/1080));
  ringing=t<1;
  const wobble=36*Math.sin(11*Math.PI*t)*(1-t)**3;
  stage.classList.toggle('ringing',t<.8);
  gong.style.transform='rotate('+(12+wobble)+'deg)';
}
function drawGap(i) {
  const e=gapEvents[i],closed=e===gap.close;
  const n=Math.min(i,gap.items.length);
  stage.classList.toggle('closed',closed);
  stage.classList.toggle('rung',n>=bell.limit);
  const alarm=n<bell.limit?'Rings at '+bell.limit:'Move '+bell.limit+' · '+bell.in_gap;
  if($('alarm').textContent!==alarm)$('alarm').textContent=alarm;
  drawing?.pose(gapPoses[i]);
  for(let j=0;j<n;j++){
    const item=panels[j];
    if(!item.classList.contains('empty'))continue;
    item.classList.remove('empty');
    item.removeAttribute('aria-hidden');
    if(playing && !closed)item.classList.add('arrive');
  }
  print(closed?e:null);
  $('strip').classList.toggle('complete',closed);
  trace(traceRows,i,e.script??gap.items[Math.max(0,n-1)].script);
  gapCount(n,closed);
}

// Ease into the time-lapse and back out for the last attempted move. Give
// every event a slot even for a photo delivered 0.2 s after a command.
const events=final.items;
const outcome=story.runs.find(r=>r.id===final.run).outcome;
const limited=events.findIndex(e=>e.state && e.state!=='completed');
const schedule=[0];
for(let i=1;i<events.length;i++) {
  const dt=events[i].at-events[i-1].at;
  const beat=i<11 ? 265 : i<16 ? 140 : i===limited+1 ? 640 : i>=limited-1 ? 194 : 23;
  schedule.push(schedule[i-1]+beat+Math.min(dt,16000)*.0022);
}
const finalEnd=schedule.at(-1);
// Turn one row at a time. Extra photo deliveries remain adjacent, and
// a refused move has a state but no invented pose.
let pageStart;
function drawFinal(i) {
  const j=events.findLastIndex((item,k)=>k<=i && item.kind==='look');
  const rapid=i>=16 && i<limited-1;
  const start=Math.max(0,Math.min(events.length-16,Math.ceil((i+1-16)/8)*8));
  if(start!==pageStart){
    const remove=start-pageStart;
    if(remove>0 && remove<moves.childElementCount) {
      for(let k=0;k<remove;k++)moves.firstChild.remove();
    } else moves.replaceChildren();
    pageStart=start;
  }
  for(let k=start+moves.childElementCount;k<=i;k++){
    const item=tile(events[k],k+1);
    if(!rapid && k===i && i!==events.length-1)item.classList.add('arrive');
    moves.append(item);
  }
  drawing?.pose(finalPoses[i]);
  print(events[j]);
  const move=events.findLast((item,k)=>k<=i && item.kind==='move');
  const last=i===events.length-1;
  const title=rapid || !move?'Astra picked each move.':move.why;
  trace(events,i,last?outcome:title);
  stage.classList.toggle('finished',last);
}

let controller;
function answer(text,kind='saved') {
  $('answer').hidden=false;
  trace(traceRows,index,$('parent').textContent);
  $('who').textContent=kind==='saved'?'Watcher · Saved':kind==='waiting'?'Asking watcher':'Watcher · Live';
  $('when').textContent=saved.at+' SGT';
  $('advice').textContent=text;
  fitAnswer();
}
function fitAnswer() {
  $('advice').style.fontSize='';
  const max=view.matches?62:105;
  while ($('advice').scrollHeight>max && parseFloat(getComputedStyle($('advice')).fontSize)>(view.matches?12:22)) {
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
  const pilot=next==='final';
  mode=next;
  stage.className=pilot?'pilot':'';
  stage.toggleAttribute('data-still',still);
  const caption=$('parent');
  if(pilot)$('trace').prepend(caption);
  else $('scene').append(caption);
  resetStrip(pilot);
  $('strip').classList.remove('complete');
  $('run').textContent=pilot?'Astra’s final run':story.runs.find(r=>r.id===gap.run).label;
  $('speed').textContent=pilot?'Time-lapse':ratio.toFixed(1)+'×';
  source();
  if(pilot){
    finalCount();
    $('alarm').textContent='Rings at '+bell.limit;
  }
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
  l:()=>{if (!$('open').hidden) $('open').click()},
  d:()=>location.assign('../v2/red-strip/'), r:()=>begin('ready')
};
document.addEventListener('keydown',event=>{
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  keys[event.key.toLowerCase()]?.();
});
const still=new URLSearchParams(location.search).has('still');
begin(still?'gap':'ready',still);
liveSource.then(data=>{
  live=data;
  source();
  if(mode==='final')finalCount();
  else if(index===gapEvents.length-1)gapCount(gap.items.length,true);
});
await Promise.all([loaded,liveSource]);
framesReady=true;
$('final').textContent='Final run';
if (waitingForFinal) begin('final');
window.__ready=true;
