import {kit,daylight,placeArm,view,print,type,ease,ink,teal,milk,fire} from './kit.js';
import {fill} from './words.js';
import {counter,timber} from './kitchen.js';

export function arrival({M,scene,camera,story,arm,title,words}){
  const {box,paint,fade}=M;
  const {soft,tiles,window,mug,pot,stripes,pipe}=kit(M);
  title.innerHTML=words.title;
  daylight(scene,story.runs[0].from,14,1,true);
  const y=-2.54,z=-5.4;
  counter(M,y,z,17);
  tiles(-16,y,z,32,14,1.14,['#ffdda0','#ffdfa2','#ffe0a9'],'#e2bb89');
  box(teal,0,y+.14,z+.103,34,.285,.15);
  window(6.77,2.61,z+.74,8.28,8.94,10);
  stripes(1,7,5,1,.61);
  pot(8.58,y,z+1.8,1.4,teal,true);
  // Thick local calendar with green buckram back and punched metal binding.
  const dx=-4.53,dy=-.946;
  soft('#964426',dx,dy,z+.168,8.36,3.46,.297,.112);
  soft('#d4ae73',dx,dy,z+.41,8.21,3.33,.23,.045);
  for(let j=0;j<6;j++)box(j%2?milk:'#d09e59',dx,dy-1.61,z+.542+j*.035,8.15,.06,.027);
  soft(milk,dx,dy,z+.743,8.16,3.26,.099,.041,0,0,0,'enamel');
  soft(teal,dx,dy+1.24,z+.807,8.21,.88,.14,.048);
  const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',day:'numeric',month:'long',year:'numeric'}).format(story.gap.open.at);
  paint(print(1632,672,g=>{
    type(g,fill(words.date,{date}),816,102,125,1480,milk);
    type(g,words.event,816,292,151,1514,ink);
    type(g,words.organisers,816,432,98,1504,'#82422a',800);
    type(g,words.task,816,584,111,1510,ink);
  }),dx,dy,z+.9,8.13,3.31).receiveShadow=false;
  for(let j=-5;j<=5;j++){
    const x=dx+.702*j;
    pipe(ink,[[x,dy+1.61,z+.96],[x,dy+1.85,z+.96],[x,dy+1.85,z+.24],[x,dy+1.61,z+.24]],.039);
  }
  const pose=story.gap.items.at(-1);
  placeArm(scene,arm,7.23,y+.11,-.38,25.5,.18,pose,43);
  soft(ink,6.59,y+.059,-.38,3.52,.117,3.54,.04);
  fade(7.23,y+.007,-.38,5,5,.8);
  pipe(ink,[[7.68,y+.19,-.56],[8.26,y+.15,-2.16],[9.8,y+.13,-2.47]],.054);
  for(const [x,zz,a,end] of [[-5.8,3.13,1.03,'#d6342d'],[-3.76,5.74,-1.18,'#326eac'],[-2.26,2.51,.48,'#129c70'],[.42,4.99,1.24,'#ffbc15'],[2.87,2.4,-.78,'#e74769'],[4.36,5.34,.5,teal],[.16,.1,.16,fire],[7.49,4.58,-.76,'#2373ac']])
    timber(M,y+.006,x,zz,2.83,a,end);
  mug(-8.16,y,5.25,1.76);
  return p=>{
    const r=1-ease(p);
    view(camera,19+r*6,-r*5,0,.03,0,1+.115*r);
  };
}
