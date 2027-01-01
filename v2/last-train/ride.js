import {fitCamera} from "./wrist.js";
import {signal} from "./signal.js";
import {trials,end} from "./night.js";
import {crossing,tower} from "./crossing.js";
import {interchange} from "./interchange.js";
import * as T from 'three';
import {loadArm} from '../../shared/arm.js';
import {optics} from './optics.js';
import {dusk,bay} from './dusk.js';
import {waterfront} from './waterfront.js';
import {city} from './city.js';
import {buildTrain} from './train.js';
import {buildLine,timetable,step} from './line.js';
import {cab} from './cab.js';
import {doors} from './doors.js';
import {group} from './platform.js';
import {lit,seedScene} from './model.js';

const still=new URL(location.href).searchParams.has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=document.querySelector('canvas'),title=document.querySelector('h1'),stage=document.querySelector('main');
const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
const [story,arm,logo,code]=await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),
  loadArm(T,{shell:0xfff2ce,servo:0x1d3042,finger:0xff7628,material:(col,role)=>lit(col,role==='servo'?.64:.54,.08)}),
  loadImage('langfuse-icon.svg'),loadImage('qr.svg'),
  document.fonts.load('700 116px Overpass'),document.fonts.load('800 240px Overpass')
]);
function loadImage(src){const img=new Image();img.src=src;return img.decode().then(()=>img)}
fitCamera(arm);
// Three consecutive moves taking the top block from the table to the tower.
const first=story.final.items.findIndex(x=>x.why?.startsWith('Grip last green'));
const looks=[1,3,5].map(offset=>story.final.items[first+offset]);
const [photo,...stills]=await Promise.all([story.gap.close,...looks,story.final.items.at(-1)]
  .map(item=>loadImage('../../'+item.frames.find(frame=>frame.camera==='overhead').src)));
const pictures=[...looks,story.final.items.at(-1)].map(({time},i)=>({time,image:stills[i]}));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,16/9,.215,700);
const env=dusk(renderer,scene);
const shore=group(scene);
const track=group(scene);
const line=buildLine(track,timetable(story));
const train=buildTrain(track,story.gap.items.at(-1).state,story.gap.open.time);
city(shore);
const boat=waterfront(track);
const reflect=bay(scene,env.tex), develop=optics(renderer,scene,camera);
const shots=[doors,nonstop,cab,crossing,tower,interchange,signal,trials,end];
const cache=[];
window.__slides=shots.length;
let slide=-1,shot,scale=1,elapsed=0,previous=0,request=0,blank=false,slow=0;
function resize(){
  const width=Math.min(stage.clientWidth*devicePixelRatio,2704)*scale;
  renderer.setSize(Math.round(width),Math.round(width*9/16),false);
}
function nonstop(){
  return {water:true,duration:1650,
    title:'<b>'+story.gap.moves+'</b><span>scripted moves.<br>No new photo for the AI.</span>',
    draw(progress){
      const delta=1-progress*progress*(3-2*progress);
      const offset=delta*step*6;
      train(line,offset);boat(progress);
      const head=line(offset);
      camera.position.set(head.x+4.45-3.74*delta,13.38+5.75*delta*delta,head.z+16-3.2*delta);
      camera.rotation.set(-.09-.077*delta-.365*delta*delta,-.068*delta,.064*Math.sin(Math.PI*delta),'YXZ');
      title.style.opacity=T.MathUtils.smoothstep(progress,.63,.83);
      return 18-3*delta;
    }};
}
function draw(){
  const progress=still?1:Math.min(1,elapsed/shot.duration);
  if(progress===1 && scale<1){scale=1;resize()}
  const focus=shot.draw(progress)??shot.focus;
  renderer.shadowMap.needsUpdate=true;
  if(shot.water)reflect(renderer,camera,shot.hour);
  develop(focus);
  // Keep printed route signs, the brand artwork and the QR out of the optical grade.
  if(shot.print){
    renderer.autoClear=false;renderer.clearDepth();camera.layers.set(1);
    renderer.render(shot.root,camera);
    camera.layers.set(0);renderer.autoClear=true;
  }
  window.__ready=progress===1;
}
function frame(t){
  if(document.hidden||blank)return;
  if(previous){
    const dt=t-previous;
    elapsed+=slide===2?Math.min(116,dt):dt;
    slow=dt>22?slow+1:Math.max(0,slow-1);
    if(slow>=5 && scale>.7 && elapsed<shot.duration-360){
      scale*=.82;slow=0;resize();
    }
  }
  previous=t;
  draw();
  if(!window.__ready)request=requestAnimationFrame(frame);
}
function resume(){
  cancelAnimationFrame(request);
  previous=0;
  if(!document.hidden && !blank && !window.__ready){
    request=requestAnimationFrame(()=>{request=requestAnimationFrame(frame)});
  }
}
function play(index){
  slide=T.MathUtils.clamp(index,0,shots.length-1);
  elapsed=slow=0;blank=false;stage.style.visibility='visible';stage.dataset.shot=slide+1;
  window.__ready=false;
  if(shot)shot.root.visible=false;
  if(!cache[slide]){
    seedScene(6111+slide);
    const root=group(scene);
    cache[slide]={root,duration:1450,hour:0,focus:12,...shots[slide]({root,arm,story,camera,photo,pictures,code,logo})};
  }
  shot=cache[slide];shot.root.visible=true;
  track.visible=slide===1;shore.visible=!shot.noCity;shore.position.x=shot.skyline||0;
  title.innerHTML=shot.title;title.style.opacity=1;
  const {sky,hemi,sunlight,key}=env, hour=Math.max(0,shot.hour);
  sky.material.uniforms.hour.value=shot.hour;sky.material.uniforms.shift.value=shot.shift||0;
  scene.fog.color.set(0xe88c6e).lerp(new T.Color(0xab5960),Math.min(1,hour*1.18));
  scene.environmentIntensity=.61-hour*.15;
  hemi.intensity=.74-hour*.19;key.intensity=.71-hour*.19;
  sunlight.position.set(...(shot.sun||[12,22,-52]));
  sunlight.target.position.set(...(shot.target||[-2,8,-21]));
  sunlight.intensity=shot.power??3.54*Math.max(.075,1-hour*1.66);
  const reach=shot.reach??23;
  const shadow=sunlight.shadow;
  Object.assign(shadow.camera,{left:-reach,right:reach,top:reach*.66,bottom:-reach*.66,far:110});
  shadow.normalBias=Math.min(.026,reach*.001);shadow.camera.updateProjectionMatrix();
  camera.rotation.set(0,0,0,'YXZ');camera.fov=shot.fov||36;camera.updateProjectionMatrix();
  shot.setup?.();
  if(!document.hidden)draw();
  resume();
}
function hashIndex(){return (parseInt(location.hash.slice(1),10)||1)-1}
function jump(index){
  const next=T.MathUtils.clamp(index,0,shots.length-1);
  if(slide!==next)history.replaceState(null,'','#'+(next+1));
  if(slide!==next||blank)play(next);
}
addEventListener('hashchange',()=>play(hashIndex()));
addEventListener('resize',()=>{resize();if(!document.hidden&&!blank)draw()});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&!blank&&window.__ready)draw();
  resume();
});
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='f'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();return}
  if(k==='c'){window.open('../../cockpit/','_blank','noopener');return}
  if(k==='0'){blank=!blank;stage.style.visibility=blank?'hidden':'visible';if(!blank&&window.__ready)draw();resume();return}
  if(k==='r'){play(slide);return}
  if(/^[1-9]$/.test(k)){jump(Number(k)-1);return}
  if(k===' '||k.startsWith('arrow')||k==='pageup'||k==='pagedown'){
    e.preventDefault();
    jump(slide+(k==='arrowleft'||k==='arrowup'||k==='pageup'?-1:1));
  }
});
resize();play(hashIndex());
