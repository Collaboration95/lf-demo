// A single clock drives the studio. The film of grain never moves.
import {drawBellows} from '../../shared/bellows.js';

export const story=await fetch(new URL('../../shared/story.json',import.meta.url)).then(r=>r.json());
export const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export const still=()=>reduced.matches || new URLSearchParams(location.search).has('still');
export function node(parent,tag,cls='') {
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  parent.append(el);
  return el;
}
export function canvas(parent,w,h,cls='',d=2) {
  const el=node(parent,'canvas',cls);
  el.width=w*d; el.height=h*d;
  el.style.width=w+'px'; el.style.height=h+'px';
  const g=el.getContext('2d'); g.scale(d,d);
  return g;
}
function fit() {
  document.documentElement.style.setProperty('--fit',Math.min(innerWidth/1920,innerHeight/1080));
}
fit(); addEventListener('resize',fit);
const grain=document.createElement('canvas');
grain.width=grain.height=192;
const g=grain.getContext('2d'), pixels=g.createImageData(192,192);
let seed=17;
for(let i=0;i<pixels.data.length;i+=4) {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const v=seed>>>24;
  pixels.data.set([v,v,v,15],i);
}
g.putImageData(pixels,0,0);
document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')');
await Promise.all([document.fonts.load('700 100px Geist'),document.fonts.load('500 32px Mono')]);

export function headline(parent,index,split,text=story.headlines[index]) {
  const title=node(parent,'h1');
  const lines=split ? [text.slice(0,text.indexOf(split)),text.slice(text.indexOf(split))] : [text];
  for(const [i,line] of lines.entries()) {
    if(i) title.append(document.createElement('br'));
    for(const part of line.split(/(\d+)/)) {
      if(/^\d+$/.test(part)) node(title,'b').textContent=part;
      else title.append(part);
    }
  }
  return title;
}
export function pair(stage,key,y) {
  const g=canvas(stage,1920,320,'instrument');
  g.canvas.style.top=(y-160)+'px';
  const count=story[key].moves;
  const folds=key==='gap' ? story.gap.items : count;
  g.canvas.setAttribute('role','img');
  g.canvas.setAttribute('aria-label',story.headlines[key==='gap'?2:3]);
  let settled=false, lastLight;
  return (elapsed,light)=>{
    if(settled && lastLight===light) return;
    g.clearRect(0,0,1920,320);
    settled=drawBellows(g,{y:160,folds,elapsed,light}).settled;
    lastLight=light;
  };
}
export function hero(stage,name) {
  if(name==='cover') {
    node(stage,'h1').textContent='Between Looks';
    const long=pair(stage,'gap',452), short=pair(stage,'final',812);
    return (t,a)=>{long(t,a); short(t,a)};
  }
  const gap=name==='gap';
  const h=headline(stage,gap?2:3,gap?null:String(story.final.moves));
  const draw=pair(stage,gap?'gap':'final',593);
  return (t,a)=>{
    if(!gap) h.style.opacity=Math.min(1,t/280);
    draw(t,a);
  };
}
// The only ambient movement is a pool of reflected light behind the product.
// Composite a separate layer so the whole illustration needn't be re-rasterised.
export function clock(paint,settle=1200,ambientStage=null) {
  const lamp=ambientStage && node(ambientStage,'div','lamp');
  let start, raf, paused, done=false;
  window.__ready=false;
  function tick(now) {
    if(done||document.hidden) return;
    start ??= now;
    const frozen=still(), elapsed=frozen?Infinity:now-start;
    const phase=frozen?0:now*.00055;
    if(!window.__ready || frozen) paint(elapsed,phase);
    if(lamp) lamp.style.transform='translate3d('+Math.sin(phase)*95+'px,'+Math.sin(phase*.67)*39+'px,0)';
    window.__ready=elapsed>=settle;
    if(!frozen && (!window.__ready || lamp)) raf=requestAnimationFrame(tick);
  }
  function visibility() {
    cancelAnimationFrame(raf);
    if(document.hidden) paused=performance.now();
    else {
      if(start!=null && paused!=null) start+=performance.now()-paused;
      paused=null;
      tick(performance.now());
    }
  }
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',visibility);
  tick(performance.now());
  return ()=>{done=true;lamp?.remove();cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',visibility)};
}
