import * as THREE from '../../shared/three.module.min.js';
import {notes} from '../../deck/notes.js';
import {vertexShader,field,lens,wafers} from './optics.js';
import {record,spectrumStrip,inputs} from './spectrum.js';
import {chime} from './chime.js';
import {gripper,shaft,block} from './gripper.js';

const main=document.querySelector('main'), canvas=document.querySelector('#bench');
const sections=[...main.querySelectorAll('section')], aside=document.querySelector('aside');
const story=await fetch('../../shared/story.json').then(r=>r.json());
const day=record(story);
const bandWidth=1688,mark=116+day.alarm*bandWidth;
const times=document.createElement('div');
times.className='times';
function dial(name,value){
  const dial=document.createElement('div'),label=document.createElement('strong');
  label.textContent=name;
  dial.append(label,value);
  return dial;
}
times.append(dial('Bell',story.bell.first.slice(0,5)),document.createElement('i'),dial('Me',story.human_call.at));
sections[4].append(times);
for(const [position,owner] of [[mark,'bell'],[116+day.decision*bandWidth,'me']]){
  const pointer=document.createElement('div');
  pointer.className='pointer '+owner;
  pointer.style.left=position+'px';
  sections[4].append(pointer);
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>motion.matches || new URLSearchParams(location.search).has('still');
function fit(){main.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080))}
fit();
addEventListener('resize',fit);

// Captured from the settled shader pass, before type, times, marker and QR.
// These are also the print plates, so print can be requested mid-animation.
const plates=sections.slice(0,6).map((section,i)=>{
  const picture=new Image();
  picture.className='plate';
  picture.alt='';
  const name=['closed','prism'][i]??'plate'+(i+1);
  picture.src='files/'+name+'.webp';
  section.prepend(picture);
  return picture;
});
const breaks=['closed',null,'moves','move',null,'from'];
story.headlines.forEach((text,i)=>{
  const h=document.createElement('h1');
  const count=i===2?story.gap.moves:i===3?story.final.moves:null;
  const at=breaks[i]?text.indexOf(' '+breaks[i]+' '):-1;
  const start=at<0?text:text.slice(0,at);
  if(count){
    const b=document.createElement('b');
    b.textContent=count;
    h.append(start.slice(0,-String(count).length),b);
  }else h.append(start);
  if(at>=0)h.append(document.createElement('br'),text.slice(at));
  sections[i].append(h);
});

const clamp=t=>Math.min(1,Math.max(0,t));
function ease(t){const u=clamp(t);return u*u*(3-2*u)}
function studio(){
  const renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:false});
  renderer.debug.onShaderError=fallback;
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(0,1920,1080,0,.1,10);
  camera.position.z=2;
  const quad=new THREE.PlaneGeometry(1,1);
  function surface(fragmentShader,width,height,params,add=false){
    const uniforms={extent:{value:new THREE.Vector2(width,height)}};
    for(const [key,value] of Object.entries(params))uniforms[key]={value};
    const material=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,
      blending:add?THREE.AdditiveBlending:THREE.NormalBlending,depthTest:false,depthWrite:false});
    const mesh=new THREE.Mesh(quad,material);
    mesh.renderOrder=scene.children.length;
    mesh.place=(x,y,s=1,angle=0,across=1)=>{
      mesh.position.set(x,1080-y,0);mesh.rotation.z=angle;mesh.scale.set(width*s*across,height*s,1);
      mesh.visible=true;
    };
    mesh.set=values=>{for(const [key,value] of Object.entries(values))uniforms[key].value=value};
    scene.add(mesh);
    return mesh;
  }
  const focus=new THREE.Vector2();
  const light=surface(field,1920,1080,{focus,mode:0,cool:0});
  const beam=surface(shaft,1200,1080,{light:1,finish:0,tilt:0,closure:0},true);
  const cube=surface(block,500,340,{});
  const hand=surface(gripper,1080,1080,{light:1,finish:0,tilt:0,open:0});
  const sources=surface(inputs,760,800,{progress:1});
  const strip=surface(spectrumStrip,1810,360,{tape:day.tape,size:day.size,width:day.size,progress:1,scaleY:1});
  const bell=surface(chime,650,540,{swing:0,shock:0});
  const pitch=14;
  const stack=surface(wafers,510,story.gap.moves*pitch,{pitch,elapsed:0,count:0,beam:0,refused:-1});
  function objective(side){
    return surface(lens,460,206,{side,cover:0,opacity:1,frame:null,photo:0,aspect:new THREE.Vector2(.75,1)});
  }
  const bottom=objective(-1),top=objective(1);
  function tower(count,ms,x=1460,y=941,s=1,opacity=1){
    const t=1-(1-clamp((ms-count*15-170)/420))**3;
    stack.place(x,y-s*(100+pitch*story.gap.moves/2),s);
    stack.set({count,elapsed:ms,beam:ms/19-5});
    bottom.place(x,y,s);bottom.set({opacity});
    if(t>0){
      top.place(x,y-s*(200+pitch*count+31*(1-t)),s);
      top.set({opacity:t});
    }
  }
  return (i,ms)=>{
    for(const child of scene.children)child.visible=false;
    light.place(960,540);
    focus.set(1460,i===3?830:540);
    light.set({mode:0,cool:+(i===3||i===5)});
    if(i===0||i===5){
      const end=+(i===5);
      const tilt=end?0:.105,x=1370,y=552;
      const progress=end?ease((ms-70)/685):ease((ms-3000)/585);
      const open=end ? .383*progress : .383-.439*progress;
      focus.set(x+Math.sin(tilt)*458,550);
      const params={tilt,finish:end,light:end?0:.46+.54*progress};
      beam.place(x,y);beam.set({...params,closure:end?0:progress});
      if(!end)cube.place(845,901);
      hand.place(x,y);hand.set({...params,open});
      if(end&&ms>470){
        const entry=ease((ms-470)/150);
        tower(story.final.moves,ms-570,x,901+18*(1-entry),.79,entry);
      }
    }else if(i===1){
      light.set({mode:2,cool:.36});
      focus.set(610,623);
      sources.place(380,610);
      sources.set({progress:ease(ms/430)});
      strip.place(659+day.size/2,610);
      strip.set({width:day.size,progress:ease((ms-365)/810),scaleY:1.25});
    }else if(i===2||i===3){
      tower((i===2?story.gap:story.final).moves,ms);
    }else if(i===4){
      focus.set(mark,635);
      light.set({mode:2,cool:.13});
      const t=clamp(ms/1150);
      const swing=.44*Math.sin(t*15.7)*(1-t)**2;
      bell.place(mark,446);bell.set({swing,shock:Math.sin(t*Math.PI)});
      strip.place(960,848);
      strip.set({progress:1,width:bandWidth,scaleY:1});
    }
    renderer.render(scene,camera);
  };
}

await Promise.all([
  document.fonts.load('700 100px Space'),document.fonts.load('26px Mono'),
  document.querySelector('.mark').decode(),document.querySelector('.qr').decode(),...plates.map(img=>img.decode())
]);
let draw,active,raf,delay;
function fallback(){
  draw=null;
  canvas.hidden=true;
  main.classList.add('offline');
}
canvas.addEventListener('webglcontextlost',fallback);
try{
  if(canvas.getContext('webgl2'))draw=studio();
  else fallback();
}catch(error){
  console.warn(error);
  fallback();
}
const duration=[3585,1190,story.gap.moves*15+650,story.final.moves*15+650,1170,1190,0];
function show(i){
  cancelAnimationFrame(raf);
  clearTimeout(delay);
  window.__ready=false;
  active=i;
  sections.forEach((s,j)=>s.hidden=j!==i);
  aside.replaceChildren();
  for(const [time,line] of notes[i]??[]){
    const p=document.createElement('p'),b=document.createElement('b');
    b.textContent=time;
    p.append(b,'  '+line);
    aside.append(p);
  }
  aside.scrollTop=0;
  if(i===6)aside.hidden=true;
  let start;
  function frame(now){
    start??=now;
    const ms=still()||!draw?duration[i]:Math.max(0,Math.min(now-start,duration[i]));
    draw?.(i,ms);
    if(i===0&&ms<3000)delay=setTimeout(()=>raf=requestAnimationFrame(frame),3000-ms);
    else if(ms<duration[i])raf=requestAnimationFrame(frame);
    else window.__ready=true;
  }
  frame(performance.now());
}
const read=()=>/^#[0-6]$/.test(location.hash)?(+location.hash[1]||7)-1:0;
function go(i){
  history.replaceState(null,'','#'+(i===6?0:i+1));
  show(i);
}
addEventListener('hashchange',()=>show(read()));
motion.addEventListener('change',()=>show(active));
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const key=e.key.toLowerCase();
  if(key==='arrowright'||key==='arrowdown'||key===' '&&!e.shiftKey)go(active===6?0:Math.min(5,active+1));
  else if(key==='arrowleft'||key==='arrowup'||key===' ')go(active===6?6:Math.max(0,active-1));
  else if(/^[0-6]$/.test(key))go((+key||7)-1);
  else if(key==='n'&&active!==6)aside.hidden=!aside.hidden;
  else if(key==='f'){
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  }else if(key==='c')window.open('../../cockpit/','_blank','noopener');
  else return;
  e.preventDefault();
});
show(read());
