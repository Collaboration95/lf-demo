import {alarm} from "./alarm.js";
import {trials} from "./trials.js";
import {takeaway} from "./takeaway.js";
import {missed} from "./terminal.js";
import {tower} from "./tower.js";
import {wiring} from "./wiring.js";
import {replay} from "./replay.js";
import * as T from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { loadArm } from '../../shared/arm.js';
import { put, bench } from './objects.js';
import { plastic, details, edgeLight } from './macro.js';
import { lens,windows } from './lens.js';

const canvas=document.querySelector('canvas');
const stage=document.querySelector('main');
const headline=document.querySelector('h1');
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(24.45,16/9,.035,5);
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.03;
const optics=lens(renderer,camera);
const loader=new T.TextureLoader();
const [story,arm,light,wood]=await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),
  loadArm(T,{material:plastic}),
  new HDRLoader().loadAsync('./daylight.hdr'),
  Promise.all(['diff','nor_gl','rough'].map(k=>loader.loadAsync('./cherry_'+k+'.jpg')))
]);
light.mapping=T.EquirectangularReflectionMapping;
scene.background=windows();scene.environment=light;
scene.backgroundBlurriness=.028;scene.backgroundIntensity=1;
scene.environmentIntensity=.70;
scene.environmentRotation.y=scene.backgroundRotation.y=3.32;
const sun=put(scene,new T.DirectionalLight(0xffeed8,3.47),.23,.65,.42);
sun.target=put(scene,new T.Object3D(),-.19,0,0);
sun.castShadow=true;
sun.shadow.camera.layers.enable(1);
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.00034;
sun.shadow.bias=-.00012;
sun.shadow.radius=4.3;
Object.assign(sun.shadow.camera,{near:.08,far:2,left:-.95,right:.83,top:.82,bottom:-.82});
put(scene,new T.DirectionalLight(0xd4e6ff,.83),-.65,.02,-.17);
put(scene,new T.PointLight(0xfff6e7,.024,.67,2),-.26,.276,.149);
put(scene,new T.DirectionalLight(0xffedc7,.35),.21,.03,-.7);
scene.add(arm.group);
scene.traverse(o=>{if(o.isLight)o.layers.enable(1)});
await Promise.all([document.fonts.load('700 64px Geist'),document.fonts.load('700 64px Mono')]);
details(arm);
// An illustrative close-up. The log supplies a neutral high pose and the
// reported motor state, not footage or telemetry of the earlier failed grasp.
// Turn the wrist towards this lens, then close on air. Replay can call arm.pose
// directly with each recorded pair of joints and jaw, without these offsets.
const park=story.gap.items.at(-1);
const props=bench(scene,wood,park.state);
const world=put(scene,new T.Group());
function view(x,z,width,angle=Math.PI/2){
  const h=width*9/16;
  const eye=new T.OrthographicCamera(-width/2,width/2,h/2,-h/2,.04,4);
  eye.position.set(x,1.35*Math.sin(angle),z+1.35*Math.cos(angle));
  eye.up.set(0,Math.cos(angle),-Math.sin(angle));
  eye.lookAt(x,0,z);
  return eye;
}
async function picture(url){
  const image=new Image();image.src=url;await image.decode();return image;
}
const [photo,logo,photoEnd,qr]=await Promise.all([picture("../../"+story.gap.close.frames[0].src),picture("./langfuse-icon.svg"),picture("../../"+story.final.items.at(-1).frames[0].src),picture("./qr.svg")]);
const data={photoEnd,qr,world,arm,props,story,photo,logo,view,scene,renderer,camera,optics,sun};
const opening={
  title:'My robot kept grabbing air.',
  overlay:true,
  enter(){
    arm.group.visible=true;
    for(const o of props.table.children)o.visible=true;
  },
  frame(t) {
    const ease=1-(1-t)**3;
    const close=T.MathUtils.smoothstep(t,.16,.79);
    const joints=park.joints.slice();
    joints[4]+=28*ease;
    arm.pose(joints,T.MathUtils.lerp(park.jaw,3.4,close));
    camera.position.set(-.372-.031*(1-ease),.093+.033*(1-ease),.278+.14*(1-ease));
    camera.lookAt(-.20,.077,-.149-.013*(1-ease));
    const reveal=T.MathUtils.smoothstep(t,.12,.55);
    props.notebook.screen.material.color.setScalar(.026+.974*reveal);
    optics.render(scene,arm.group,6-2.9*reveal);
  }
};
const slides=[opening,()=>missed(data),()=>replay(data),()=>tower(data),()=>wiring(data),()=>alarm(data),()=>trials(data),()=>takeaway(data)];
const snapshots=props.table.children.concat(props.notebook.lid).map(o=>[o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
const monitor=props.notebook.screen.material;
const greenText=monitor.map;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
let index=0,raf=0,elapsed=0,last=0,ratio=1,slow=0,idle=0;
// Between shots, prepare the next set of objects with the camera stopped.
// Never advance poses, touch the shared laptop, or draw a hidden frame.
function prepare(){
  if(idle||!window.requestIdleCallback||!window.__ready||document.hidden||stage.hidden)return;
  const i=slides.findIndex(o=>typeof o==='function');
  if(i<0)return;
  idle=requestIdleCallback(()=>{
    idle=0;
    if(!window.__ready||document.hidden||stage.hidden)return;
    if(typeof slides[i]==='function'){
      slides[i]=slides[i]();
      slides[i].root.visible=false;
      const {root,camera:eye}=slides[i];
      renderer.compileAsync(root,eye,scene);
      root.traverse(o=>{if(o.material?.map)renderer.initTexture(o.material.map)});
    }
    prepare();
  });
}
const nativeRatio=()=>Math.min(devicePixelRatio,Math.max(1,2560/stage.clientWidth));
function size(){
  renderer.setPixelRatio(ratio);
  renderer.setSize(stage.clientWidth,stage.clientHeight,false);
  if(slides[index]===opening)optics.resize();
}
function frame(now){
  if(document.hidden||stage.hidden)return;
  const slide=slides[index];
  const delta=last?now-last:0;
  elapsed+=Math.min(96,delta);
  last=now;
  if(delta>23&&++slow===5&&ratio>.76){ratio=Math.max(.76,ratio*.8);size();slow=0}
  const still=params.has('still');
  const t=(still||reduced.matches)?1:Math.min(1,elapsed/(slide.duration||1400));
  if(t===1&&ratio<nativeRatio()){ratio=nativeRatio();size()}
  renderer.shadowMap.needsUpdate=true;
  slide.frame(t,still);
  if(slide.camera)renderer.render(scene,slide.camera);
  headline.style.opacity=T.MathUtils.smoothstep(t,.56,.925);
  if(t<1)raf=requestAnimationFrame(frame);
  else {window.__ready=true;prepare()}
}
function show(n){
  cancelAnimationFrame(raf);
  stage.hidden=false;
  window.__ready=false;
  index=T.MathUtils.clamp(Math.trunc(n)-1,0,slides.length-1);
  if(typeof slides[index]==='function')slides[index]=slides[index]();
  const slide=slides[index];
  for(const o of world.children)o.visible=o===slide.root;
  for(const [o,p,q,s] of snapshots){
    o.visible=o===props.top||o===props.notebook.lid;
    o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);
  }
  props.notebook.glass.visible=true;
  monitor.toneMapped=slide===opening;monitor.color.setScalar(1);monitor.map=greenText;
  arm.group.visible=false;
  props.leads.visible=true;props.leads.position.set(0,0,0);
  for(const o of props.leads.children)o.visible=true;
  sun.color.setHex(0xffeed8);sun.position.set(.23,.65,.42);
  edgeLight.value=0;
  slide.enter();
  headline.textContent=slide.overlay?slide.title:'';
  canvas.setAttribute('aria-label',slide.title);
  elapsed=last=slow=0;ratio=nativeRatio();size();
  raf=requestAnimationFrame(frame);
}
function jump(n){
  n=T.MathUtils.clamp(n,1,slides.length);
  history.replaceState(null,'','#'+n);show(n);
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(['arrowright','arrowdown','pagedown',' '].includes(k))jump(index+2);
  else if(['arrowleft','arrowup','pageup'].includes(k))jump(index);
  else if(k==='0'){
    if(e.repeat)return;
    stage.hidden=!stage.hidden;
    resume();
  }
  else if(/^[1-9]$/.test(k))jump(+k);
  else if(k==='r')show(index+1);
  else if(k==='c')window.open('../../cockpit/','_blank','noopener');
  else if(k==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  else return;
  e.preventDefault();
});
addEventListener('hashchange',()=>show(+location.hash.slice(1)||1));
function resume(){
  cancelAnimationFrame(raf);last=0;
  if(!document.hidden&&!stage.hidden){window.__ready=false;ratio=nativeRatio();size();raf=requestAnimationFrame(frame)}
}
addEventListener('resize',resume);
document.addEventListener('visibilitychange',resume);
reduced.addEventListener('change',resume);
window.__slides=slides.length;
show(+location.hash.slice(1)||1);
