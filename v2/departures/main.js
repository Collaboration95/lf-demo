import {robot} from './robot.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Clatter} from './clatter.js';
import {opening,clocks} from './front.js';
import {prepareReplay} from './replay.js';
import {back} from './back.js';
import {day} from './hall.js';
import {handover} from './change.js';
import {experiment,takeaway} from './closing.js';
const builders=[opening,day,ctx=>ctx.replay,clocks,handover,back,experiment,takeaway];
window.__slides=builders.length;
const clatter=new Clatter();
const canvas=document.querySelector('canvas');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
const query=new URLSearchParams(location.search);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let dpr=1;
function size(limit=2){
  dpr=Math.min(limit,devicePixelRatio,3072/canvas.clientWidth);
  renderer.setSize(Math.round(canvas.clientWidth*dpr),Math.round(canvas.clientWidth*dpr*9/16),false);
}
size();
const data=await (await fetch('../../shared/story.json')).json();
const pmrem=new T.PMREMGenerator(renderer);
const studio=new RoomEnvironment();
const env=pmrem.fromScene(studio,.035).texture;
studio.dispose();pmrem.dispose();
const images=new Map();
const ctx={data,renderer,env,clatter,images,...await robot(data)};
const photos=[data.gap.close, ...data.final.items.slice(250,261).filter(r=>r.frames),data.final.items.at(-1)];
async function load(key,url){
  const img=new Image();
  img.src=url;
  await img.decode();
  images.set(key,img);
}
await Promise.all([...photos.map(({frames:[{src}]})=>load(src,'../../'+src)),
  load('logo','langfuse-by-clickhouse-white.svg'),load('qr','qr.svg')]);
ctx.replay=await prepareReplay(ctx);
const boards=[];
let board,current=0,elapsed=0,last=0,request=0,samples=0,cost=0,blank=false,freeze=false;
function frame(t){
  if(blank||document.hidden||!board)return;
  const dt=last?Math.max(t-last,0):0;
  last=t;
  elapsed=Math.min(board.duration,elapsed+(board.period?Math.min(dt,46):dt));
  if(samples<40&&dt>0&&dt<110){
    samples++;cost+=dt;
    if(samples===40&&cost/samples>20&&dpr>1)size(Math.max(1,dpr*.74));
  }
  window.__ready=board.tick(elapsed);
  if(!window.__ready&&!freeze)request=requestAnimationFrame(frame);
}
function redraw(){
  cancelAnimationFrame(request);last=0;
  if(!blank&&!document.hidden&&board)request=requestAnimationFrame(frame);
}
function show(n,reset=false){
  current=n;
  samples=cost=0;
  board=boards[n]??=builders[n-1](ctx);
  board.reset();
  window.__ready=false;
  blank=false;canvas.style.visibility='visible';
  elapsed=query.has('still')||reduced.matches?board.duration:0;
  freeze=query.has('t')&&!reset&&!query.has('still')&&!reduced.matches;
  if(freeze){
    elapsed=T.MathUtils.clamp(Number(query.get('t')),0,board.duration);
    if(board.period)board.tick(Math.max(0,elapsed-board.period));
  }
  redraw();
}
const clamp=n=>T.MathUtils.clamp(Math.trunc(n)||1,1,builders.length);
function go(n){
  n=clamp(n);
  if(n===current&&!blank)return;
  history.replaceState(null,'','#'+n);show(n);
}
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  if(['arrowright','arrowdown','pagedown',' '].includes(k))go(current+1);
  else if(['arrowleft','arrowup','pageup'].includes(k))go(current-1);
  else if(/^[1-9]$/.test(k))go(+k);
  else if(k==='0'){
    blank=!blank;canvas.style.visibility=blank?'hidden':'visible';redraw();
  }
  else if(k==='r')show(current,true);
  else if(k==='s')clatter.toggle();
  else if(k==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  else if(k==='c')window.open('../../cockpit/','_blank','noopener');
  else return;
  e.preventDefault();
});
function route(){show(clamp(Number(location.hash.slice(1))))}
addEventListener('hashchange',route);
addEventListener('resize',()=>{size();redraw()});
document.addEventListener('visibilitychange',redraw);
reduced.addEventListener('change',()=>show(current));
route();
