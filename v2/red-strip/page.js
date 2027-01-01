import {finale} from './finale.js';
import {alarm} from './bell.js';
import {experiment} from './experiment.js';
import {turn,victory} from './turn.js';
import {machine} from './machine.js';
import * as T from 'three';
import {W,H,renderer,distance,prepareRobot} from './press.js';
import {makeStrip} from './strip.js';
import {hit,glide,pop,clamp} from './pen.js';
import {replay} from './replay.js';
import {opening} from './opening.js';
window.__ready=false;
function signature({arm,gap}){
  const s=makeStrip(arm,gap);
  return {...s,duration:1490,alt:gap.moves+' robot moves, all completed. The model still had the same photo.',
    draw(t,cam){
      const pan=glide(t/.74),pull=glide(t/.754);
      const x=(1-pan)*-645+Math.sin(pan*Math.PI)*42;
      const y=366*(1-glide(t/.645))-46*Math.sin(pan*Math.PI);
      cam.position.set(x,y,distance*(.31+.69*pull));
      cam.rotation.z=-.04*(1-pan)-.075*Math.sin(pan*Math.PI);
      s.drift.set(-x/640,-y/380);
      hit(s.chant,1366,247,pop((t-.554)/.169));
      hit(s.bubble,1297,1030,pop((t-.748)/.252));
    }};
}
const pages=[opening,signature,turn,victory,machine,replay,alarm,experiment,finale];
window.__slides=pages.length;
const [story,arm]=await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),prepareRobot(),
  document.fonts.load('100px Bangers'),document.fonts.load('100px Letter')
]);
const {gap}=story;
async function picture(src){
  const image=new Image();
  image.src=src;await image.decode();return image;
}
const [photo,logo,qr,tower]=await Promise.all([picture('../../'+gap.close.frames[0].src),picture('langfuse-icon.svg'),picture('qr.svg'),picture('../../'+story.final.items.at(-1).frames[0].src)]);
const wrists=story.final.items.filter(m=>m.frames?.some(f=>f.camera==='wrist'));
const photos=await Promise.all([wrists.at(-7),wrists.at(-6)].map(async m=>({time:m.time,img:await picture('../../'+m.frames.find(f=>f.camera==='wrist').src)})));
const assets={arm,gap,story,photo,logo,qr,tower,photos};
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(2*Math.atan(H/(2*distance))*180/Math.PI,W/H,5,16000);
const canvas=renderer.domElement;
canvas.setAttribute('role','img');
const record=document.createElement('ol');
record.id='moves';
record.hidden=true;
for(const move of gap.items){
  const item=document.createElement('li');
  item.textContent=[move.time,move.why,move.state].join(' · ');
  item.dataset.move=move.id;record.append(item);
}
canvas.after(record);
canvas.setAttribute('aria-details',record.id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>new URLSearchParams(location.search).has('still')||reduced.matches;
let page,elapsed=0,last=0,raf=0,blank=false,n=1;
const cache=new Map();
function load(i){
  if(cache.has(i)){
    const recent=cache.get(i);
    cache.delete(i);cache.set(i,recent);return recent;
  }
  // Keep only nearby sheets in the press.
  if(cache.size>=3){
    const [id,old]=cache.entries().next().value;
    old.group.traverse(o=>{
      if(!o.isMesh)return;
      for(const u of Object.values(o.material.uniforms))if(u.value?.isCanvasTexture)u.value.dispose();
      o.geometry.dispose();o.material.dispose();
    });
    old.art?.dispose();cache.delete(id);
  }
  const view=pages[i-1](assets);
  cache.set(i,view);
  return view;
}
function render(){
  camera.position.set(0,0,distance);camera.rotation.set(0,0,0);
  if(!blank)page.draw(clamp(elapsed/page.duration),camera,elapsed);
  scene.visible=!blank;
  renderer.render(scene,camera);
}
function step(now){
  if(document.hidden)return;
  if(last) elapsed=Math.min(page.duration,elapsed+now-last);
  last=now;
  render();
  if(elapsed<page.duration&&!blank)raf=requestAnimationFrame(step);
  else window.__ready=true;
}
function show(i){
  cancelAnimationFrame(raf);
  window.__ready=false;
  blank=i===0;last=0;
  if(!blank)n=Math.max(1,Math.min(i||1,pages.length));
  scene.clear();page=load(n);scene.add(page.group);
  canvas.setAttribute('aria-label',blank?'':page.alt);
  elapsed=still()||blank?page.duration:0;
  raf=requestAnimationFrame(step);
}
function jump(i){
  history.replaceState(null,'','#'+i);show(i);
}
addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(raf);last=0;
  if(!document.hidden)raf=requestAnimationFrame(step);
});
addEventListener('resize',render);
function fromHash(){
  const id=location.hash.slice(1);
  show(/^[0-9]$/.test(id)?Number(id):1);
}
addEventListener('hashchange',fromHash);
reduced.addEventListener('change',()=>show(blank?0:n));
addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return;
  const k=event.key.toLowerCase();
  if(k==='c')window.open('../../cockpit/','_blank','noopener');
  if(k==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  if(/^\d$/.test(k)&&Number(k)<=pages.length)jump(blank&&k==='0'?n:Number(k));
  if(k==='r')jump(n);
  const dir=['arrowleft','arrowup','pageup'].includes(k)?-1:['arrowright','arrowdown','pagedown',' '].includes(k)?1:0;
  if(dir){event.preventDefault();if(n+dir>0 && n+dir<=pages.length)jump(n+dir);else if(blank)jump(n);}
});
fromHash();
