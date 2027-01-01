import {marking,closing} from './end.js';
import {tower} from './tower.js';
import {binding} from './binding.js';
import {bell} from './bell.js';
import {map} from './map.js';
import {copy,preload} from './tools.js';
import {cutArm,replay} from './replay.js';
import {studio} from './studio.js';
import {makeBook, tableReady} from './paper.js';
import {armPop} from './arm.js';
import {paperStorm} from './receipts.js';

const [story,timber,arm] = await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),
  tableReady,cutArm(),
  document.fonts.load('800 96px Fraunces'),
]);
await Promise.all(['./langfuse-icon.svg','./qr.svg',...[story.gap.close,story.final.items.at(-1),story.final.close].map(o=>'../../'+o.frames[0].src)].map(preload));
function paperwork({gap}){
  const ink='#f5ffef',glow='#ffcb70';
  return {
    color:'#00555f',
    left:copy('The robot','picked up air.',ink),
    right:copy('Then it filed',gap.completed+' receipts.',ink,glow),
    alt:'The robot picked up air. Then it filed '+gap.completed+' receipts. Each motor move was marked '+gap.items[0].state+'.',
    mount(left,right){
      const arm=armPop(left),tickets=paperStorm(right,gap.items);
      return angle=>{arm(angle); tickets(angle)};
    }
  };
}
const spreads=[paperwork,binding,replay,bell,tower,map,marking,closing];
const still=new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage=studio(),book=makeBook(stage,timber,still),cache=new Map();
const canvas=document.querySelector('canvas');
window.__slides=spreads.length;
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
  if(idx===current&&!restart)return;
  blank=false;canvas.style.visibility='';
  window.__ready=false;
  if(old)old.root.visible=false;
  old=page;
  dir=idx>current?1:-1;
  current=idx;
  const first=cache.size===0;
  const cached=cache.has(idx);
  if(!cached){
    const data=spreads[idx-1](story,arm);
    cache.set(idx,{...book.prepare(data),time:0,duration:data.duration||0});
  }
  page=cache.get(idx);
  if(first&&!still)stage.prime(book.leaf);
  canvas.setAttribute('aria-label',page.alt);
  if(old&&(still||restart)){old.root.visible=false;old=null}
  if(old?.duration)old.press(old.time);
  if(old&&cached&&page.duration)page.press(0);
  duration=still||(restart&&page.duration)?0:old?1690:1000;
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
  if(key==='f')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  if(key==='c')return window.open('../../cockpit/','_blank','noopener');
  if(key==='0'){blank=!blank;canvas.style.visibility=blank?'hidden':'';start();return;}
  if(key==='r')return goto(current,true);
  const step=['arrowright','arrowdown','pagedown',' '].includes(key)?1:['arrowleft','arrowup','pageup'].includes(key)?-1:0;
  if(!step&&!/^[1-9]$/.test(key))return;
  e.preventDefault();
  const index=Math.max(1,Math.min(spreads.length,step?current+step:+key));
  history.replaceState(null,'','#'+index);
  goto(index);
});
goHash();
