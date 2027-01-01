import {workshop} from "./workshop.js";
import * as T from '../../shared/three.module.min.js';
import {group,grain,clear,ease} from './paper.js';
import {bridge,valleyCurve,span} from './bridge.js';
import {armModel,cockpit} from './cockpit.js';
import {valley} from './valley.js';
const stage=document.querySelector('#stage'),type=document.querySelector('#lettering');
function fit(){stage.style.transform='scale('+Math.min(innerWidth/1920,innerHeight/1080)+') translate(-50%,-50%)'}
fit();
addEventListener('resize',fit);
const still=()=>new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#theatre'),antialias:true,alpha:false});
const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1920,0,-1080,1,1800);
camera.position.z=1200;
grain();
const [story]=await Promise.all([fetch('../../shared/story.json').then(r=>r.json()),document.fonts.load('700 116px Josefin'),document.fonts.load('700 32px Source')]);
const long=story.gap.items,curve=valleyCurve(long.length);
const {final}=story;
const short=final.items.filter(e=>e.kind==='move'&&e.at>=final.open.at&&e.at<=final.close.at);
function slide(key){
  const one=key==='one',items=one?short:long;
  const part=valley(scene,key);
  const strip=bridge(group(scene,0,0,253),curve,items,one?final.open:story.gap.open,true);
  type.innerHTML=one?'<h1>The model made <b>'+short.length+'</b><br>move between looks.</h1>':'<h1>The script made <b>'+long.length+'</b><br>moves between looks.</h1>';
  return t=>{
    part(ease(t/1060));
    const delay=15*items.length+315;
    strip(i=>(t-i*15)/280,(t-delay)/420);
    return t>=Math.max(1060,delay+420);
  };
}
function cover(){
  const part=valley(scene,'cover');
  const half=span(long.length)/2,r=1740;
  const arc=y=>s=>{
    const a=(half-s)/r;
    return {x:960-r*Math.sin(a),y:y+r*(Math.cos(a)-Math.cos(half/r)),a};
  };
  const top=bridge(group(scene,0,0,255),arc(333),long,story.gap.open);
  const bottom=bridge(group(scene,0,0,460),arc(691),short,final.open);
  type.innerHTML='<h1>Between Looks</h1>';
  return t=>{
    part(ease(t/1000));
    top(i=>(t-i*15)/280,(t-long.length*15-300)/420);
    bottom(i=>(t-i*15)/280,(t-short.length*15-300)/420);
    return t>=long.length*15+720;
  };
}
let raf,elapsed,tick,last,animation=0;
function frame(now){
  if(document.hidden)return;
  elapsed+=last===null?0:Math.max(0,now-last);
  last=now;
  const done=tick(still()?1e6:elapsed);
  renderer.render(scene,camera);
  if(done){
    const waiting=Array.from(type.querySelectorAll('img')).filter(i=>!i.complete);
    const revision=animation;
    Promise.allSettled(waiting.map(i=>i.decode())).then(()=>{if(animation===revision)window.__ready=true});
  }
  else raf=requestAnimationFrame(frame);
}
function play(fn){
  animation++;
  cancelAnimationFrame(raf);
  window.__ready=false;
  tick=fn;elapsed=0;last=null;
  frame(performance.now());
}
const keys=['gap','one','cockpit','how','cover'];
let model,ticket=0;
async function show(){
  animation++;
  window.__ready=false;
  cancelAnimationFrame(raf);
  const current=++ticket;
  tick=null;
  clear(scene);type.replaceChildren();
  const key=location.hash.slice(1)||'gap';
  stage.dataset.scene=key;
  if(key==='cockpit'){
    const arm=await (model??=armModel());
    if(ticket===current)cockpit(scene,type,story,arm,play);
  }else if(key==="how")play(workshop(scene,type,story,short));
  else if(key==='cover')play(cover());
  else play(slide(key));
}
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(raf);
  last=null;
  if(!document.hidden&&tick&&!window.__ready)raf=requestAnimationFrame(frame);
});
addEventListener('hashchange',show);
addEventListener('keydown',e=>{
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(d)location.hash=keys[(keys.indexOf(stage.dataset.scene)+d+keys.length)%keys.length];
});
addEventListener('message',e=>{
  if(keys.includes(e.data?.scene))location.hash=e.data.scene;
});
show();
