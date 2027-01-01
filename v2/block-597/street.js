import * as T from 'three';
import {loadArm} from '../../shared/arm.js';
import {finishArm} from './wrist.js';
import {readDay} from './day.js';
import {sunprint} from './sunprint.js';
import {facade} from './facade.js';
import {model} from './model.js';
import {openLive} from '../lib/live.js';
import {copy} from './copy.js';
import {fill,fit} from './words.js';
import {notice} from './notice.js';
import {arrival} from './arrival.js';
import {kitchen,replay} from './kitchen.js';
import {cutaway} from './cutaway.js';
import {post,exit} from './walk.js';
import {bell,stack} from './grounds.js';

const main=document.querySelector('main'),section=main.querySelector('section');
const slides=[facade,arrival,kitchen,notice,stack,cutaway,replay,bell,post,exit];
const still=location.search.includes('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
main.append(renderer.domElement);
renderer.domElement.setAttribute('role','img');
const camera=new T.OrthographicCamera(-9.6,9.6,5.4,-5.4,.2,200);
const render=sunprint(renderer,camera);
const [talk,story,arm]=await Promise.all([
  fetch('../lib/talk.json').then(r=>r.json()),
  fetch('../../shared/story.json').then(r=>r.json()),
  loadArm(T,{shell:'#fff5d4',servo:'#123751',finger:'#f04718',material:(color,role)=>
    new T.MeshStandardMaterial({color,roughness:role==='shell'?.78:.85,metalness:0})})
]);
finishArm(arm);
const day=readDay(story);
document.title=fill(copy[0].name,story.totals);
const assets={};
for(const [id,src] of Object.entries({tower:'../../'+story.final.items.at(-1).frames[0].src,photo:'../../'+story.gap.close.frames[0].src,logo:'./langfuse-icon.svg',qr:'./qr.svg'})){
  const img=new Image();
  img.alt={tower:copy[4].alt,photo:fill(copy[6].alt,story.gap.close),logo:copy[5].logo,qr:copy[9].qr}[id];
  img.src=src;assets[id]=img;
}
await Promise.all(Object.values(assets).map(i=>i.decode()));

let active,request,started,hiddenAt,scene,draw,duration,shadowDirty,liveWidth;
const measure=()=>Math.min(devicePixelRatio*main.clientWidth,2880);
function size(moving){
  const w=Math.round(moving?Math.min(measure(),liveWidth):measure());
  if(renderer.domElement.width!==w)renderer.setSize(w,Math.round(w*9/16),false);
}
function dispose(){
  if(!scene)return;
  arm.group.removeFromParent();
  arm.group.traverse(o=>o.visible=true);
  scene.traverse(o=>{
    o.shadow?.dispose();
    o.geometry?.dispose();
    o.material?.map?.dispose();o.material?.dispose();
    if(o.isInstancedMesh)o.dispose();
  });
  scene.background?.dispose?.();
}
function enter(n){
  cancelAnimationFrame(request);
  window.__ready=false;
  document.body.classList.remove('blank');
  dispose();
  active=n;
  section.className='s'+n;
  section.removeAttribute("style");
  section.innerHTML='<h1></h1>';
  const title=section.firstElementChild;
  renderer.domElement.removeAttribute('aria-label');
  scene=new T.Scene();
  Object.assign(camera,{left:-9.6,right:9.6,top:5.4,bottom:-5.4,zoom:1});
  camera.updateProjectionMatrix();
  const M=model(scene);
  draw=slides[n-1]({scene,camera,main,section,title,story,day,arm,M,renderer,assets,talk,words:copy[n-1]});
  M.finish();
  fit(section);
  renderer.domElement.setAttribute('aria-label',renderer.domElement.getAttribute('aria-label')||section.innerText);
  duration=n===7?13300:n===8?4200:n===4?1750:1420;
  hiddenAt=null;started=null;shadowDirty=true;liveWidth=1920;
  if(!document.hidden)request=requestAnimationFrame(frame);
}
let last=0,slow=0;
function frame(now){
  if(document.hidden)return;
  if(started===null){last=started=now;slow=0;}
  const p=still?1:Math.min(1,(now-started)/duration);
  if(now-last>22 && p>.08 && p<.92 && ++slow===4){
    liveWidth=Math.max(1110,Math.floor(liveWidth*.86));slow=0;
  }
  last=now;
  size(p<1);
  draw(p);
  renderer.shadowMap.needsUpdate=shadowDirty||[2,3,4,6,7,8,9].includes(active)||p===1;
  shadowDirty=false;
  render(scene,p<1);
  if(p<1)request=requestAnimationFrame(frame);
  else window.__ready=true;
}
window.__slides=slides.length;
const current=()=>Math.min(slides.length,Math.max(1,parseInt(location.hash.slice(1))||1));
function jump(n){
  n=Math.max(1,Math.min(slides.length,n));
  if(n!==current())history.replaceState(null,'','#'+n);
  enter(n);
}
window.addEventListener('hashchange',()=>enter(current()));
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  switch(e.key.toLowerCase()){
    case '0':document.body.classList.toggle('blank');syncPlayback();break;
    case 'f':document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();break;
    case 'c':window.open('../../cockpit/','_blank','noopener');break;
    case 't':jump(slides.length);break;
    case 'l':{
      const name=({6:'runs',7:'check',8:'gap',9:'experiments'})[active];
      if(!name||e.repeat)break;
      // Come back to the finished slide, wherever the replay had got to.
      started=-Infinity;
      openLive(name,{saved:e.shiftKey});
      break;
    }
    case 'r':enter(active);break;
    case 'pagedown':case 'arrowright':case 'arrowdown':case ' ':jump(active+1);break;
    case 'pageup':case 'arrowup':case 'arrowleft':jump(active-1);break;
    default:if(/^[1-9]$/.test(e.key))jump(+e.key);else return;
  }
  e.preventDefault();
});
// Blanking and switching tabs can overlap. Pause the animation clock once.
function syncPlayback(){
  cancelAnimationFrame(request);
  if(document.hidden||document.body.classList.contains('blank')){
    hiddenAt??=performance.now();
    return;
  }
  if(started!==null&&hiddenAt!=null){
    const pause=performance.now()-hiddenAt;
    started+=pause;
    last+=pause;
  }
  hiddenAt=null;
  if(!window.__ready)request=requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',syncPlayback);
window.addEventListener('resize',()=>{fit(section);if(window.__ready){size(false);render(scene,false)}});
enter(current());
