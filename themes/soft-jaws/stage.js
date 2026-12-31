import {factory} from './factory.js';
import {studio,group} from './clay.js';
import {pitch,path,strip,arrival,tilted,straight} from './press.js';

import {cockpit,prepareReplay} from './replay.js';

const stage=document.querySelector('main'),copy=document.querySelector('#copy');
const shop=studio(document.querySelector('canvas'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>reduced.matches || new URLSearchParams(location.search).has('still');
const story=await fetch('../../shared/story.json').then(r=>r.json());

// The script export contains only moves. The final export is a complete
// stream. Slice by delivery IDs so equal timestamps keep their source order.
function interval({items,open,close,run}){
  const from=items.findIndex(e=>e.id===open.id);
  const to=items.findIndex(e=>e.id===close.id);
  const segment=from<0?items:items.slice(from+1,to);
  const moves=segment.filter(e=>e.kind==='move');
  const beat=story.runs.find(r=>r.id===run).beat;
  const bounded=beat.split('o').slice(1,-1);
  if(moves.length!==Math.max(...bounded.map(s=>s.length))){
    throw new Error('Selected interval and longest bounded beat disagree for '+run);
  }
  return moves;
}
const gap=interval(story.gap),pilot=interval(story.final);
function fit(){
  const factor=Math.min(innerWidth/1920,innerHeight/1080);
  stage.style.setProperty('--fit',factor);
  shop.size(1920*factor*devicePixelRatio);
}
fit();
addEventListener('resize',()=>{fit();if(visible())shop.draw()});

function hero(short){
  shop.reset(short?'#353472':'#582143');
  const base=group(shop.scene,246,306);
  base.scale.setScalar(1.25);
  const record=short?story.final:story.gap;
  const coil=strip(base,short?pilot:gap,short?tilted:path(gap.length*pitch),record.open,record.close);
  const line=story.headlines[short?3:2];
  const claim=document.createElement('h1');
  const [before,after]=line.split(/\d+/);
  const count=document.createElement('b');
  count.textContent=coil.folds.length;
  claim.append(before,count,document.createElement('br'),after.trim());
  copy.append(claim);
  return {frames:short?7:14,paint:frame=>arrival(coil,frame)};
}

function cover(){
  shop.reset('#592146');
  const long=strip(group(shop.scene,246,330),gap,straight,story.gap.open,story.gap.close);
  const short=strip(group(shop.scene,246,725),pilot,straight,story.final.open,story.final.close);
  copy.innerHTML='<h1>Between Looks</h1>';
  return {frames:14,paint:frame=>{arrival(long,frame);arrival(short,frame)}};
}

const scenes=['gap','one','cockpit','how','cover'];
let current,currentRun,active,elapsed=0,previous=null,raf=0,inView=true,revision=0;
const visible=()=>inView&&!document.hidden;
function draw(now){
  raf=0;
  if(!active||!visible())return;
  if(previous!==null)elapsed+=now-previous;
  previous=now;
  let frame=Math.min(active.frames,Math.floor(elapsed*.012));
  if(still())frame=active.frames;
  else if(active.due){
    // Even after a slow draw, visit every recorded event in order.
    const next=active.due.find(i=>i>(active.last??-1));
    if(next!=null)frame=Math.min(frame,next);
  }
  if(frame!==active.last){
    if(active.paint(frame)!==false)shop.draw();
    active.last=frame;
  }
  if(frame<active.frames)raf=requestAnimationFrame(draw);
  else window.__ready=true;
}
function resume(){
  if(!visible()){
    cancelAnimationFrame(raf);
    raf=0;
    previous=null;
  }else if(!raf)raf=requestAnimationFrame(draw);
}
document.addEventListener('visibilitychange',resume);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;resume()}).observe(stage);
async function show(name,run='gap'){
  const id=++revision;
  window.__ready=false;
  cancelAnimationFrame(raf);
  active=null;raf=0;
  copy.replaceChildren();
  currentRun=run;
  current=scenes.includes(name)?name:'gap';
  stage.dataset.scene=current;
  let scene;
  if(current==='cockpit'){
    const prepared=await prepareReplay(story,run==='final');
    if(id!==revision)return;
    scene=cockpit(shop,copy,story,prepared,run==='final',choice=>show('cockpit',choice));
  }else if(current==='how')scene=factory(shop,copy,story,pilot);
  else if(current==='cover')scene=cover();
  else scene=hero(current==='one');
  await document.fonts.ready;
  if(id!==revision)return;
  active=scene;elapsed=0;previous=null;
  resume();
}
function navigate(name){
  if(!scenes.includes(name))return;
  if(location.hash==='#'+name)show(name);
  else location.hash=name;
}
addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  const step=e.key==='ArrowRight'?1:-1;
  navigate(scenes[(scenes.indexOf(current)+scenes.length+step)%scenes.length]);
});
addEventListener('message',e=>navigate(e.data?.scene));
addEventListener('hashchange',()=>show(location.hash.slice(1)));
reduced.addEventListener('change',()=>show(current,currentRun));
show(location.hash.slice(1));
