import {paintReef} from './reef.js';
import {createSea} from './water.js';
import {curl,track,strip} from './hardware.js';

const $=s=>document.querySelector(s);
const main=$('main'), title=$('h1'), coil=$('#coil').getContext('2d');
const sea=createSea($('#water'));
const story=await fetch('../../shared/story.json').then(r=>r.json());
const long=story.gap.items;
const short=story.final.items.filter(e=>e.kind==='move'&&e.at>story.final.open.at&&e.at<story.final.close.at);
const line=track(curl), pitch=(line.L-286)/long.length;
const coverPath=track('M312 266 C313 427 546 423 532 261 C512 58 185 50 150 275 C112 480 332 632 740 523 C1143 416 1262 154 1702 303');
const coverRadius=80,coverPitch=(coverPath.L-2*coverRadius*143/119)/long.length;
const mq=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>mq.matches||new URLSearchParams(location.search).has('still');
const scenes=['gap','one','cockpit','how','cover'];
let architecture,replay,pending,scene,elapsed=0,last=null,raf,visible=true;
function fit(){
  main.style.transform='scale('+Math.min(innerWidth/1920,innerHeight/1080)+')';
  if(scene)sea(elapsed/1000,scene);
}
function reveal(path,items,ms,spacing=pitch,r=119,h=174){
  const count=Math.min(items.length,Math.ceil(ms/15));
  const t=Math.max(0,Math.min(1,(ms-items.length*15-225)/420));
  strip(coil,path,items,spacing,count,1-(1-t)**3,r,h,ms);
  return t===1;
}
function draw(ms){
  if(scene==='cockpit')return replay.render(ms);
  if(scene==='how'){architecture.lab(coil,story,short);return true;}
  coil.clearRect(0,0,1920,1080);
  if(scene==='cover'){
    const ready=reveal(coverPath,long,ms,coverPitch,coverRadius,113);
    coil.save();coil.translate(0,508);
    reveal(coverPath,short,ms,coverPitch,coverRadius,113);
    coil.restore();return ready;
  }
  return reveal(line,scene==='one'?short:long,ms);
}
function tick(now){
  if(last!=null)elapsed+=now-last;
  last=now;
  sea(elapsed/1000,scene);
  if(!window.__ready)window.__ready=draw(still()?Infinity:elapsed);
  if(!still()&&!document.hidden&&visible)raf=requestAnimationFrame(tick);
}
function resume(){
  cancelAnimationFrame(raf);last=null;
  if((scene==='cockpit'&&!replay)||(scene==='how'&&!architecture))return;
  if(visible&&!document.hidden)tick(performance.now());
}
function play(pilot){
  replay.startRun(pilot);
  elapsed=0;window.__ready=false;resume();
}
$('#replay').onclick=()=>play(false);
$('#pilot').onclick=()=>play(true);
async function show(){
  cancelAnimationFrame(raf);
  coil.clearRect(0,0,1920,1080);
  scene=scenes.includes(location.hash.slice(1))?location.hash.slice(1):'gap';
  main.dataset.scene=scene;
  delete coil.canvas.dataset.observations;
  elapsed=0;last=null;window.__ready=false;
  paintReef($('#reef').getContext('2d'),scene);
  if(scene==='cockpit'){
    $('#controls').inert=true;
    pending??=import('./replay.js').then(m=>m.buildReplay(story,coil));
    replay=await pending;
    $('#controls').inert=false;
    if(scene==='cockpit')play(false);
    return;
  }
  if(scene==='how'){
    const art=await import('./lab.js');
    await art.logoReady;
    architecture=art;
    if(scene!=='how')return;
    coil.canvas.setAttribute('aria-label','Day logs replay into local Langfuse. Our code scores moves per look. The watcher uses earlier evidence to suggest a next step. The experiment compares the same checkpoint with and without the definition.');
    resume();return;
  }
  const single=scene==='one';
  const records=scene==='cover'?[...long,...short]:single?short:long;
  coil.canvas.dataset.observations=JSON.stringify(records.map(e=>e.id));
  title.innerHTML=single?'The model made <b>'+short.length+'</b><br> move between looks.':
                         'The script made <b>'+long.length+'</b><br> moves between looks.';
  if(scene==='cover'){
    title.textContent='Between Looks';
    coil.canvas.setAttribute('aria-label','Longest gaps between looks. Opus scripts, '+long.length+' moves. Final piloted run, '+short.length+' move.');
  }else coil.canvas.setAttribute('aria-label',title.textContent);
  resume();
}
addEventListener('resize',fit);fit();
await Promise.all([document.fonts.load('700 84px Unbounded'),document.fonts.load('600 32px Figtree')]);
addEventListener('hashchange',show);
addEventListener('message',({data})=>{if(scenes.includes(data?.scene))location.hash=data.scene});
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const offset=e.key==='ArrowLeft'?-1:1;
    location.hash=scenes[(scenes.indexOf(scene)+offset+scenes.length)%scenes.length];
  }
});
mq.addEventListener('change',show);
document.addEventListener('visibilitychange',resume);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(main);
show();
