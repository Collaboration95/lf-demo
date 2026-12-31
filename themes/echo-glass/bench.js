import * as THREE from '../../shared/three.module.min.js';
import {vertexShader, field, wafers, lens} from './optics.js';
import {createExperiment} from './experiment.js';
import {createCockpit} from './cockpit.js';

const main=document.querySelector('main'), copy=document.querySelector('#copy');
function fit(){main.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080))}
fit();
addEventListener('resize',fit);
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('#bench'),alpha:false,antialias:false});
const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(0,1920,1080,0,.1,10);
camera.position.z=2;
const quad=new THREE.PlaneGeometry(1,1);
let order=0;
function surface(fragmentShader,width,height,params) {
  const uniforms={extent:{value:new THREE.Vector2(width,height)}};
  for(const [key,value] of Object.entries(params)) uniforms[key]={value};
  const material=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthTest:false,depthWrite:false});
  const m=new THREE.Mesh(quad,material);
  m.renderOrder=order++;
  m.place=(x,y,s=1,angle=0,across=1)=>{
    m.position.set(x,1080-y,0);m.rotation.z=angle;m.scale.set(width*s*across,height*s,1);
  };
  m.u=uniforms;
  m.place(960,540);scene.add(m);
  return m;
}
const light=surface(field,1920,1080,{focus:new THREE.Vector2(1460,540),mode:0,cool:0});
const story=await fetch('../../shared/story.json').then(r=>r.json());
const long=story.gap.items.filter(e=>e.kind==='move');
const short=story.final.items.filter(e=>e.kind==='move'&&e.at>story.final.open.at&&e.at<story.final.close.at);
const pitch=14;
function tower(){
  const stack=surface(wafers,510,pitch*long.length,{pitch,elapsed:0,count:0,beam:0,refused:-1});
  const eyes=[-1,1].map(side=>surface(lens,460,206,{frame:null,aspect:new THREE.Vector2(1,1),opacity:1,photo:0,side,cover:0}));
  return ({x=1460,y=941,scale=1,moves=long,ms=2000,closed=true,beam=1e4,photos=[],angle=0,across=1})=>{
    const n=moves.length;
    const place=(m,d)=>m.place(x+Math.sin(angle)*scale*d,y-Math.cos(angle)*scale*d,scale,-angle,across);
    stack.visible=n>0;
    place(stack,100+pitch*long.length/2);
    stack.u.count.value=n;
    stack.u.elapsed.value=ms;
    stack.u.beam.value=beam;
    stack.u.refused.value=moves.findIndex(m=>m.state!=='completed');
    const t=THREE.MathUtils.clamp((ms-n*15-170)/420,0,1);
    eyes.forEach((m,i)=>{
      m.visible=!i||(closed&&t>0);
      m.u.frame.value=photos[i]?.texture??null;
      m.u.photo.value=Number(Boolean(photos[i]));
      m.u.aspect.value.set(.75,1);
      m.u.cover.value=Number(angle!==0);
      place(m,i*(200+pitch*n+31*(1-t)**3));
      m.u.opacity.value=i?1-(1-t)**3:1;
    });
  };
}
const unit=tower();
const scenes=['gap','one','cockpit','how','cover'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>new URLSearchParams(location.search).has('still')||motion.matches;
let active,draw,previous,ms,raf,visible=true,version=0;
function request(){
  if(!document.hidden && visible && draw && !raf)raf=requestAnimationFrame(tick);
}
function tick(now){
  raf=0;
  if(!draw||document.hidden||!visible)return;
  ms+=previous===undefined?0:now-previous;
  previous=now;
  const done=draw(still()?Infinity:ms);
  renderer.render(scene,camera);
  if(done){window.__ready=true;draw=null}
  else request();
}
function play(fn){
  window.__ready=false;
  draw=fn;ms=0;previous=undefined;
  request();
}
function resume(){previous=undefined;request()}
document.addEventListener('visibilitychange',resume);
new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;resume()}).observe(main);
let cockpit,experiment,pair;
function choose(){return scenes.includes(location.hash.slice(1))?location.hash.slice(1):'gap'}
async function show(){
  const id=++version;
  active=choose();
  window.__ready=false;
  draw=null;
  copy.replaceChildren();
  main.dataset.scene=active;
  main.removeAttribute('aria-label');
  scene.children.forEach(m=>m.visible=m===light);
  const one=active==='one';
  light.u.cool.value=+one;
  light.u.mode.value=0;
  light.u.focus.value.set(1460,one?830:540);
  if(active==='gap'||one){
    const moves=one?short:long;
    const h=document.createElement('h1');
    h.innerHTML=(one?'The model made ':'The script made ')+'<b>'+moves.length+'</b><br>'+(one?'move':'moves')+' between looks.';
    copy.append(h);
    play(elapsed=>{
      const ms=Math.min(elapsed,1450);
      unit({moves,ms,beam:ms/19-5});
      return elapsed>=moves.length*15+650;
    });
  }else if(active==='cockpit'){
    light.u.mode.value=1;
    light.u.focus.value.set(1610,510);
    cockpit??=createCockpit({renderer,surface,unit,story,copy,play,light});
    const enter=await cockpit;
    if(id===version)enter();
  }else if(active==='how'){
    experiment??=createExperiment(surface,story.runs);
    await experiment(copy);
    if(id===version)play(()=>true);
  }else if(active==='cover'){
    pair??=tower();
    light.u.mode.value=2;
    light.u.focus.value.set(1010,345);
    copy.innerHTML='<h1>Between Looks</h1>';
    main.setAttribute('aria-label','Between Looks. Longest gap in Opus scripts, '+long.length+' moves. Longest gap in the final piloted run, '+short.length+' move.');
    play(elapsed=>{
      const ms=Math.min(1450,elapsed);
      const config={x:259,scale:1.745,angle:Math.PI/2,across:.49,ms,beam:ms/19-5};
      unit({...config,y:314});
      pair({...config,y:782,moves:short});
      return elapsed>=1350;
    });
  }
}
function select(name){
  if(!scenes.includes(name))return;
  if(active===name)show();
  else location.hash=name;
}
await Promise.all([document.fonts.load('700 100px Space'),document.fonts.load('26px Mono')]);
addEventListener('hashchange',show);
addEventListener('message',e=>select(e.data?.scene));
addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    select(scenes[(scenes.indexOf(active)+(e.key==='ArrowRight'?1:-1)+scenes.length)%scenes.length]);
  }
});
motion.addEventListener('change',show);
show();
