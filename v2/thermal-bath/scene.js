import * as T from '../../shared/three.module.min.js';

import {bench} from './bench.js';
import {createDesk} from './replay.js';

const $=s=>document.querySelector(s), stage=$('main'), screen=$('canvas'), title=$('h1');
const fit=()=>stage.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080));
fit();
addEventListener('resize',fit);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const instant=()=>reduced.matches||new URLSearchParams(location.search).has('still');
const [story,fragmentShader]=await Promise.all([
  fetch('../../shared/story.json').then(r=>r.json()),
  fetch('./bath.frag').then(r=>r.text()),
  document.fonts.load('800 100px Sora'),document.fonts.load('500 26px Mono')
]);
const long=story.gap.items.filter(e=>e.kind==='move');
const short=story.final.items.filter(e=>e.kind==='move'&&e.at>story.final.open.at&&e.at<story.final.close.at);
const renderer=new T.WebGLRenderer({canvas:screen,antialias:true,alpha:false});
renderer.autoClear=false;
const pass=new T.Scene(), camera=new T.Camera();
const rad=Math.PI/180;
const banner={origin:[960,-1372],radius:1780,span:109,start:Math.PI/2+.422,
  collar:.092,pitch:.66/(long.length-1),bend:.18,banner:1,secondRow:433};
const lower={...banner,origin:[banner.origin[0],banner.origin[1]+banner.secondRow]};
const hero={bend:1,banner:0,secondRow:0,origin:[576,540],radius:366,span:109,start:-42*rad,collar:24*rad,pitch:228*rad/(long.length-1)};

// Finite-difference diffusion on a ten-pixel grid. Each move deposits heat down its
// blade and keeps a weak source alive. No feedback from the simulation to the masks.
const W=192,H=108;
let heat=new Float32Array(W*H), next=heat.slice();
const source=heat.slice(), pixels=new Uint8Array(W*H);
const field=new T.DataTexture(pixels,W,H,T.RedFormat);
field.minFilter=field.magFilter=T.LinearFilter;
const uniforms={};
const set=obj=>{for(const [key,value] of Object.entries(obj)){
  (uniforms[key]??={}).value=value;
}};
set({...hero,count:0,singleCount:short.length,elapsed:0,arrived:0,phase:0,art:0,cool:0,eyeScale:1,ui:0,field});
pass.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,fragmentShader,depthTest:false,depthWrite:false,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}'
})));
function inject(x,y){
  const i=Math.floor(y/10)*W+Math.floor(x/10);
  source[i]=.11; heat[i]=1.;
}
function addBlade(i,g){
  for(let dr=-g.span;dr<=g.span;dr+=5){
    let z=dr/g.span, a=g.start-g.collar-i*g.pitch-g.bend*(.068*z+.042*z*z);
    inject(g.origin[0]+(g.radius+dr)*Math.cos(a),g.origin[1]+(g.radius+dr)*Math.sin(a));
  }
}
function diffuse(steps){
  for(let n=0;n<steps;n++){
    for(let j=W;j<W*(H-1);j++){
      const t=heat[j];
      next[j]=Math.min(1,t*.994+.235*(heat[j-1]+heat[j+1]+heat[j-W]+heat[j+W]-4*t)+source[j]);
    }
    [next,heat]=[heat,next];
  }
  for(let i=0;i<pixels.length;i++)pixels[i]=255*heat[i];
  field.needsUpdate=true;
}
let scene,startTime,request,emitted,previous;
// Offscreen gallery frames and inactive tabs consume neither GPU time nor replay time.
let visible=true,pausedAt=null,pending=false;
function schedule(){
  pending=true;
  if(visible&&!document.hidden)request=requestAnimationFrame(draw);
}
function visibility(){
  if(document.hidden||!visible){
    cancelAnimationFrame(request);
    pausedAt??=performance.now();
  }else if(pausedAt!==null){
    if(startTime!=null)startTime+=performance.now()-pausedAt;
    pausedAt=null;
    if(pending)schedule();
  }
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  visibility();
}).observe(stage);
document.addEventListener('visibilitychange',visibility);
const order=['gap','one','cockpit','how','cover'];
const clamp=n=>Math.max(0,Math.min(n,1));
const dial={...hero,origin:[556,436],radius:336,span:66,eyeScale:.676,ui:1};
let desk, loading, generation=0, playing=false;
$('#again').onclick=()=>show('cockpit','gap');
$('#pilot').onclick=()=>show('cockpit','final');
async function show(id,replay){
  cancelAnimationFrame(request);
  pending=false;
  const token=++generation;
  window.__ready=false;
  scene=order.includes(id)?id:'gap';
  stage.dataset.scene=scene;
  startTime=null; previous=emitted=0;
  source.fill(0); heat.fill(0); next.fill(0);
  set({...hero,ui:0,eyeScale:1});
  const cockpit=scene==='cockpit';
  const how=scene==='how';
  title.hidden=cockpit||how;
  set({art:+how});
  if(how&&!$('#bench'))stage.append(bench(story));
  if($('#bench'))$('#bench').style.display=how?'block':'none';
  $('#desk').hidden=!cockpit;
  playing=!!replay&&!instant();
  if(cockpit){
    desk=await (loading??=createDesk(story));
    if(token!==generation)return;
    desk.begin(replay==='final');
    set(dial);
  }
  const single=scene==='one';
  set({cool:+single});
  title.innerHTML=single?'The model made <strong>'+short.length+'</strong><br>move between looks.':
    'The script made <strong>'+long.length+'</strong><br>moves between looks.';
  screen.setAttribute('aria-label',single?'One coral fin between two eyes.':long.length+' coral fins between two eyes.');
  if(cockpit)screen.setAttribute('aria-label','Recorded joint replay with a fin per move and an eye per look.');
  if(scene==='cover'){
    set(banner);
    title.textContent='Between Looks';
    screen.setAttribute('aria-label',long.length+' script moves above '+short.length+' model move between looks.');
  }
  if(how)screen.setAttribute('aria-label','Watcher lens');
  schedule();
}
function draw(now){
  pending=false;
  startTime??=now;
  if(scene==='cockpit'){
    const t=playing?(now-startTime)/1000:Infinity;
    const {count,arrived,reset,stopped,final}=desk.tick(t);
    if(reset){heat.fill(0);next.fill(0);source.fill(0);emitted=0}
    while(emitted<count)addBlade(emitted++,dial);
    diffuse(stopped?180:2);
    set({count,arrived,cool:+final,elapsed:2,phase:Math.min(t,9)*.16});
    renderer.clear(); renderer.render(pass,camera); desk.paint(renderer);
    window.__ready=stopped;
    if(!stopped)schedule();
    return;
  }
  const settle=1.42;
  const t=instant()?settle:Math.min(settle,(now-startTime)/1000);
  const count=scene==='how'?0:scene==='one'?short.length:long.length;
  const cover=scene==='cover';
  while(emitted<count&&emitted*.015<=t){
    if(cover&&emitted<short.length)addBlade(emitted,lower);
    addBlade(emitted++,cover?banner:hero);
  }
  diffuse(Math.round(t*126)-Math.round(previous*126));
  previous=t;
  set({count,elapsed:t,arrived:clamp((t-count*.015-.098)/.42),phase:t});
  renderer.clear(); renderer.render(pass,camera);
  window.__ready=t>=settle;
  if(!window.__ready)schedule();
}
const fromHash=()=>show(location.hash.slice(1));
addEventListener('hashchange',fromHash);
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    const i=(order.indexOf(scene)+(e.key==='ArrowLeft'?-1:1)+order.length)%order.length;
    history.replaceState(null,'','#'+order[i]);show(order[i]);
  }
});
addEventListener('message',e=>{if(order.includes(e.data?.scene))show(e.data.scene)});
reduced.addEventListener('change',()=>show(scene));
fromHash();
