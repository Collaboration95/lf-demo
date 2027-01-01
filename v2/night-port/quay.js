import {dispatch} from './dispatch.js';
import {wording} from './copy.js';
import {openLive} from '../lib/live.js';
import {arrival,hackathon,empty} from './arrivals.js';
import {stack} from './stack.js';
import {manifest} from './manifest.js';
import {bell} from './bell.js';
import {watcher} from './watcher.js';
import {sunrise} from './sunrise.js';
import * as T from 'three';
import {time,renderPasses,dawn,deckLight,robotPaint} from './light.js';
import {expose} from './film.js';
import {loadArm} from '../../shared/arm.js';
import {cab,wrist} from './cab.js';

window.__ready=false;
const canvas=document.querySelector('canvas');
const [story,talk]=await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),
  fetch('../lib/talk.json').then(r=>r.json()),
  document.fonts.load('800 250px Barlow')
]);
const words=wording(story,talk);
const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>new URLSearchParams(location.search).has('still')||reduced.matches;

function read(src){
 const i=new Image();
 i.src=src;
 return i.decode().then(()=>i);
}
const media=Promise.all([
 loadArm(T,{shell:0xffad0e,servo:0x313f47,finger:0xf17618,material:robotPaint}),
 read('../../'+story.final.items.at(-1).frames[0].src),
 read('../../'+story.gap.close.frames[0].src),
 read('./langfuse-icon.svg'),read('./qr.svg')
]).then(([arm,tower,photo,logo,qr])=>{wrist(arm);return {arm,tower,photo,logo,qr}});

const stops=[arrival,hackathon,empty,manifest,stack,dispatch,cab,bell,watcher,sunrise];
const live={6:'runs',7:'check',8:'gap',9:'experiments'};
window.__slides=stops.length;
const scenes=[];
let index=0,elapsed=0,last=0,raf=0,blank=false,refresh=true;
let ratio=1,samples=0,total=0,active;
function resize(){
  const w=canvas.getBoundingClientRect().width;
  const px=Math.max(16,Math.round(Math.min(w*devicePixelRatio,2560)*ratio));
  renderer.setSize(px,Math.round(px*9/16),false);
  refresh=true;
  requestFrame();
}
function requestFrame(){
  if(!raf&&!document.hidden&&!blank&&active)raf=requestAnimationFrame(frame);
}
function frame(now){
  raf=0;
  if(document.hidden||blank||!active)return;
  const dt=last?Math.max(0,Math.min(100,now-last)):0;
  last=now;
  const {scene,camera,stop}=active;
  const change=refresh||elapsed<stop.duration;
  elapsed=still()?stop.duration:Math.min(stop.duration,elapsed+dt);
  if(change)stop.pose(elapsed/stop.duration);
  if(!still())time.value+=dt/1000;
  if(stop.ground)renderPasses(renderer,scene,camera,stop.ground,stop.air,change,stop.interior);
  else expose(renderer,scene,camera);
  refresh=false;
  window.__ready=elapsed===stop.duration;
  if(still()||window.__ready&&!stop.ambient)return;
  if(dt>0){
    total+=dt;
    if(++samples===45){
      if(total/samples>21&&ratio>.72){
        ratio=Math.max(.72,ratio-.1);
        resize();
      }
      samples=total=0;
    }
  }
  requestFrame();
}
function setBlank(value){
  blank=value;
  canvas.style.visibility=blank?'hidden':'visible';
  last=0;
  if(!blank)requestFrame();
}
let ticket=0;
async function enter(n,writeHash=false){
  const token=++ticket;
  setBlank(false);
  index=T.MathUtils.clamp(n,0,stops.length-1);
  if(writeHash)history.replaceState(null,'','#'+(index+1));
  window.__ready=false;
  active=null;
  if(!scenes[index]){
    const resources=index?await media:null;
    if(token!==ticket)return;
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(52,16/9,.4,740);
    const stop=stops[index](scene,camera,story,resources,words[index]);
    scenes[index]={scene,camera,stop};
  }
  active=scenes[index];
  dawn.value=active.stop.dawn||0;
  deckLight.value=active.stop.fill||0;
  canvas.setAttribute('aria-label',active.stop.label);
  refresh=true;
  last=elapsed=samples=total=0;
  requestFrame();
}
function fromHash(){enter((parseInt(location.hash.slice(1),10)||1)-1)}
window.addEventListener('resize',resize);
window.addEventListener('hashchange',fromHash);
reduced.addEventListener('change',()=>enter(index));
document.addEventListener('visibilitychange',()=>{
  last=0;
  if(document.hidden){cancelAnimationFrame(raf);raf=0}
  else {refresh=true;requestFrame()}
});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const key=e.key.toLowerCase();
  if(key==='0')setBlank(!blank);
  else if(/^[1-9]$/.test(key)&&+key<=stops.length)enter(+key-1,true);
  else if(key==='t')enter(9,true);
  else if(key==='l'&&!e.repeat&&!blank&&live[index+1]){
    if(active&&!window.__ready){
      elapsed=active.stop.duration;
      refresh=true;
      requestFrame();
    }
    openLive(live[index+1],{saved:e.shiftKey});
  }
  else if(key==='r')enter(index);
  else if(key==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  else if(key==='c'&&!e.repeat)window.open('../../cockpit/','_blank','noopener');
  else {
    const dir=['arrowdown','arrowright','pagedown',' '].includes(key)?1:['arrowup','arrowleft','pageup'].includes(key)?-1:0;
    if(!dir)return;
    e.preventDefault();
    if(stops[index+dir])enter(index+dir,true);
    else if(blank)setBlank(false);
  }
});
resize();
fromHash();
