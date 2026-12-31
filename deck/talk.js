import {story,headline,hero,clock,node,canvas} from '../themes/pocket-bellows/studio.js';
import {robot} from '../themes/pocket-bellows/robot.js';
import {processDay} from '../themes/pocket-bellows/pictures.js';
import {drawBellows} from '../shared/bellows.js';
import {alarm} from './bell.js';
import {notes} from './notes.js';

const sections=[...document.querySelectorAll('section')], aside=document.querySelector('aside');
const [start,day,gap,one,counter,close]=sections;
// Revised last act for the counter replay.
headline(start,0,'closed');
headline(day,1);
headline(counter,4,null,'A simple counter spotted the gap before I did.');
headline(close,5,'from hour','I’d use Langfuse from hour one.');
const qr=node(close,'img','qr');
qr.src='qr.svg';
qr.alt='https://collaboration95.github.io/lf-demo/';
node(close,'div','address').textContent='github.com/Collaboration95/lf-demo';
const mark=new Image();
mark.src='langfuse-icon.svg';
const jaws=node(start,'canvas','jaws');
jaws.width=2240;jaws.height=2160;
const mirror=document.createElement('canvas');
mirror.width=1300; mirror.height=640;
drawBellows(mirror.getContext('2d'),{x:314,y:320,folds:story.final.moves,scale:2});
const [studio]=await Promise.all([robot(jaws,true,mirror),qr.decode(),mark.decode()]);
// The close is explanatory. The cockpit is where original joint samples run.
const pose=[0,0,0,0,0];
if(studio) {
  const reflection=canvas(close,1120,1080,'jaws');
  studio.render(pose,43,-.08);
  reflection.drawImage(jaws,0,0,1120,1080);
  drawBellows(reflection,{folds:story.final.moves,x:503,y:797,scale:.69});
} else {
  // Captured from these very canvases. Keep the talk usable without WebGL.
  jaws.remove();
  await Promise.all([[start,'grip.webp'],[close,'open.webp']].map(([stage,src])=>{
    const still=node(stage,'img','jaws');
    still.src=src;
    return still.decode();
  }));
}
// The fingertip meets the fixed jaw just past the joint’s zero position.
const spread=26, contact=-7.42, closeAt=3050, sweep=540;
let lastJaw;
const paint=[
  t=>{
    const u=Math.min(1,Math.max(0,1+(t-closeAt)/sweep));
    const s=u*u*(3-2*u);
    const jaw=spread+(contact-spread)*s;
    if(jaw!==lastJaw) studio?.render(pose,jaw,.19);
    lastJaw=jaw;
  },
  processDay(day,mark),
  hero(gap,'gap'),hero(one,'one'),alarm(counter),
  ()=>{},()=>{}
];
let active,stop;
function show(index) {
  stop?.(); active=index;
  sections.forEach((section,i)=>section.hidden=i!==index);
  aside.replaceChildren();
  for(const [time,cue] of notes[index]??[]) {
    const row=node(aside,'p');
    node(row,'b').textContent=time;
    row.append('  '+cue);
  }
  aside.scrollTop=0;
  if(index===6) aside.hidden=true;
  stop=clock(paint[index],[closeAt,1110,1080,460,1150,0,0][index],index<5?sections[index]:null);
}
addEventListener('beforeprint',()=>{stop?.();paint.forEach(f=>f(Infinity,0))});
addEventListener('afterprint',()=>show(active));
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  const key=e.key.toLowerCase();
  if(key==='arrowright'||key==='arrowdown'||(key===' '&&!e.shiftKey)) show(active===6?0:Math.min(active+1,5));
  else if(key==='arrowleft'||key==='arrowup'||key===' ') show(active===6?6:Math.max(active-1,0));
  else if(/^[0-6]$/.test(key)) show(+key===0?6:+key-1);
  else if(key==='n') aside.hidden=!aside.hidden;
  else if(key==='c') window.open('../cockpit/','_blank','noopener');
  else if(key==='f') {
    if(document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  } else return;
  e.preventDefault();
});
show(0);
