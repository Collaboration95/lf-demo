import { createTube } from './tube.js';
import { bench } from './bench.js';
import { sweep } from './signal.js';

const main=document.querySelector('main'),labels=document.querySelector('section');
function fit(){main.style.transform='scale('+Math.min(innerWidth/1920,innerHeight/1080)+')'}
fit(); addEventListener('resize',fit);
const tube=createTube(document.querySelector('#tube'));
const {g}=tube;
const story=await (await fetch('../../shared/story.json')).json();
const gap=story.gap.items.filter(m=>m.kind==='move');
const {items,open,close}=story.final;
const pilot=items.slice(items.findIndex(m=>m.id===open.id)+1,
  items.findIndex(m=>m.id===close.id)).filter(m=>m.kind==='move');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>new URLSearchParams(location.search).has('still')||reduce.matches;
const scenes=['gap','one','cockpit','how','cover'];
let cockpit,scene,raf,draw,elapsed,last,duration;
function animate(ms,render) {
  cancelAnimationFrame(raf);
  window.__ready=false;
  duration=ms;draw=render;last=null;elapsed=still()?ms:0;
  tick(performance.now());
}
function tick(now) {
  if(document.hidden)return;
  if(last!==null)elapsed=Math.min(duration,elapsed+Math.max(0,now-last));
  last=now;
  g.clearRect(0,0,1920,1080);
  draw(elapsed);
  if(elapsed<duration)raf=requestAnimationFrame(tick);
  else window.__ready=true;
}
addEventListener('resize',()=>{
  if(draw&&window.__ready&&!document.hidden)tick(performance.now());
});
document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(raf);last=null;
  if(!document.hidden&&draw)tick(performance.now());
});
async function show(){
  scene=scenes.includes(location.hash.slice(1))?location.hash.slice(1):'gap';
  main.className=scene;
  cancelAnimationFrame(raf);
  window.__ready=false;draw=null;
  labels.replaceChildren();
  if(scene==='cockpit'){
    g.clearRect(0,0,1920,1080);
    tube.show();
    cockpit??=import('./cockpit.js').then(module=>module.prepare(story));
    const start=await cockpit;
    if(scene==='cockpit')start(labels,tube,animate);
    return;
  }
  if(scene==='how')return bench(labels,tube,story.runs,gap,pilot,animate);
  if(scene==='cover'){
    labels.innerHTML='<h1>Between Looks</h1>';
    return animate(1430,t=>{
      sweep(g,gap,{elapsed:t,y:238,drop:31});
      sweep(g,pilot,{elapsed:t-820,y:808});
      tube.show(.18);
    });
  }
  const single=scene==='one',moves=single?pilot:gap;
  labels.innerHTML='<h1>The '+(single?'model':'script')+' made <b>'+moves.length+'</b> move'+(moves.length===1?'':'s')+' <span>between looks.</span></h1>';
  animate(moves.length*15+560,t=>{sweep(g,moves,{elapsed:t});tube.show(single?1:0)});
}
addEventListener('hashchange',show);
addEventListener('message',({data})=>{if(scenes.includes(data?.scene))location.hash=data.scene});
addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const step=e.key==='ArrowRight'?1:-1;
    location.hash=scenes[(scenes.indexOf(scene)+step+scenes.length)%scenes.length];
  }
});
reduce.addEventListener('change',show);
await Promise.all([document.fonts.load('700 100px Chakra'),document.fonts.load('500 32px Plex')]);
show();
