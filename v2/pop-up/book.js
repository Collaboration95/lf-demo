import {marking,closing} from './end.js';
import {tower} from './tower.js';
import {intro,december,empty,scripts} from './binding.js';
import {bell} from './bell.js';
import {map} from './map.js';
import {preload,fill} from './tools.js';
import {cutArm,replay} from './replay.js';
import {studio} from './studio.js';
import {makeBook, tableReady} from './paper.js';
import {copy} from './copy.js';
import {openLive} from '../lib/live.js';

const json=src=>fetch(src).then(r=>r.json());
const [story,talk,timber,arm] = await Promise.all([
  json('../../shared/story.json'),json('../lib/talk.json'),tableReady,cutArm(),
  document.fonts.load('800 96px Fraunces'),preload('./langfuse-icon.svg'),preload('./qr.svg')
]);
const {gap,human_call,bell:alarm}=story;
const lastLook=story.final.items.at(-1);
await Promise.all([
  preload('../../'+gap.close.frames[0].src),
  preload('../../'+lastLook.frames[0].src,[396,297])
]);
const spreads=[intro,december,empty,scripts,tower,map,replay,bell,marking,closing];
const screens={6:'runs',7:'check',8:'gap',9:'experiments'};
const still=new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage=studio(),book=makeBook(stage,timber,still),cache=new Map();
const canvas=document.querySelector('canvas');
window.__slides=spreads.length;
document.title=copy[0].title;
const [begin,end]=human_call.text.split('. ')[1].replace("'",'’').split(/ (?=the controller)/);
const numbers={
  date:new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Singapore'}).format(gap.open.at),
  state:gap.items[0].state,blocks:talk.runs.filter(r=>r.scripts).reduce((n,r)=>n+r.blocks,0),
  towerTime:lastLook.time,tries:story.eval.tries,
  moments:story.eval.table.find(t=>t.version==='trace').of/story.eval.tries,
  scripts:talk.scripts.length,standing:story.runs.at(-1).blocks_placed,
  first:talk.runs[0].agent,second:talk.runs[1].agent,steps:talk.docker.steps.toLocaleString('en-US'),url:talk.docker.url,
  moves:gap.items.length,open:gap.open.time,close:gap.close.time,start:gap.items[0].time,
  check:gap.check.time,confidence:Math.round(gap.check.confidence*100),
  limit:alarm.limit,ring:alarm.first.slice(0,5),call:human_call.at,begin,end
};
let current=0,page,old,dir,request,blank=false,last,elapsed=0,duration;
function draw(){
  const t=duration?Math.min(1,elapsed/duration):1;
  if(old&&t===1){old.root.visible=false;old=null}
  const f=old?t:t*t*(3-2*t);
  page.time=Math.min(page.duration,Math.max(0,elapsed-duration));
  const settled=t===1&&page.time>=page.duration;
  book.show(page,old,dir,f,page.time);
  stage.show(settled,old?1-.6*Math.sin(Math.PI*t)**2:1-.56*(1-f));
  window.__ready=settled;
  return settled;
}
function frame(now){
  if(document.hidden||blank)return;
  const dt=last==null?0:now-last;
  last=now;
  if(elapsed>125)stage.adapt(dt);
  elapsed+=dt;
  if(!draw())request=requestAnimationFrame(frame);
}
function start(){
  cancelAnimationFrame(request);
  last=null;
  if(!blank&&!document.hidden)request=requestAnimationFrame(frame);
}
function goto(idx,restart=false){
  idx=Math.max(1,Math.min(spreads.length,idx));
  if(blank){blank=false;canvas.style.visibility='';start()}
  if(idx===current&&!restart)return;
  window.__ready=false;
  if(old)old.root.visible=false;
  old=page;
  dir=idx>current?1:-1;
  current=idx;
  const first=cache.size===0;
  const cached=cache.has(idx);
  if(!cached){
    const words=Object.fromEntries(Object.entries(copy[idx-1]).map(([k,v])=>[k,fill(v,numbers)]));
    const data=spreads[idx-1](words,story,talk,arm);
    data.alt=Object.values(words).flat().filter(s=>!s.includes('{')).join(' ');
    cache.set(idx,{...book.prepare(data),time:0,duration:data.duration||0});
  }
  page=cache.get(idx);
  if(first&&!still)stage.prime(book.leaf);
  canvas.setAttribute('aria-label',page.alt);
  if(old&&(still||restart)){old.root.visible=false;old=null}
  if(old?.duration)old.press(old.time);
  if(old&&cached&&page.duration)page.press(0);
  duration=still||(restart&&page.duration)?0:old?1480:980;
  elapsed=still?page.duration:0;
  start();
}
addEventListener('resize',start);
addEventListener('visibilitychange',start);
const goHash=()=>goto(parseInt(location.hash.slice(1),10)||1);
addEventListener('hashchange',goHash);
addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.key.toLowerCase();
  if(key==='l'){
    if(screens[current]&&!blank&&!e.repeat){
      cancelAnimationFrame(request);
      if(!window.__ready){elapsed=duration+page.duration;draw()}
      openLive(screens[current],{saved:e.shiftKey});
    }
    return;
  }
  if(key==='f')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  if(key==='c')return window.open('../../cockpit/','_blank','noopener');
  if(key==='0'){blank=!blank;canvas.style.visibility=blank?'hidden':'';start();return;}
  if(key==='r')return goto(current,true);
  const step=['arrowright','arrowdown','pagedown',' '].includes(key)?1:['arrowleft','arrowup','pageup'].includes(key)?-1:0;
  if(!step&&!/^[1-9t]$/.test(key))return;
  e.preventDefault();
  const index=Math.max(1,Math.min(spreads.length,step?current+step:key==='t'?10:+key));
  history.replaceState(null,'','#'+index);
  goto(index);
});
goHash();
