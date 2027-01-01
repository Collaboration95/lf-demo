import * as T from 'three';
import {parent,shop,panel,graphite,iron,rubber,zinc,crane,safety} from './yard.js';
import {sea,shoreline} from './sea.js';
import {canvas,type,display,shade} from './lettering.js';
import {beam} from './light.js';

function hull(scene,air){
 const bank=shop(scene),{box,bar,bulb,disc,glow,pipe,build}=bank;
 box(0,3.47,-8,75,6.917,15,0x192d3d);
 box(0,.6,-7.7,75,1.21,14.74,0xb33a12);
 box(0,6.89,-7.814,75,.32,15.61,iron);
 box(0,6.619,-.217,74.98,.16,.45,0xda6626);
 for(let i=-32;i<=32;i+=2){
  box(i,6.53,-.207,.207,.192,.458,graphite);
  box(i,7.49,-.18,.061,.98,.077,zinc);
 }
 for(let y of [7.4,7.87])pipe([-37,y,-.145],[37,y,-.145],.046,zinc);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   let x=s*(32.71+i*1.46);
   box(x,3.344,-.356,.26,5.892,.372,iron);
   box(x,4.908,-.135,.941,.548,.47,graphite);
   box(x,4.908,.128,.715,.337,.083,rubber);
   bar([x,4.908,.183],[x+6*s,-.03,2.46],.127,.11,0x7b6f5b);
  }
  const x=32.25*s;
  box(x,16.7,-1.12,1.48,33,1.988,crane);
  box(x,26.4,-1.12,1.96,14,2.49,0x9e3916);
  for(let y=7.38;y<=32;y+=1.71){
   box(x,y,.143,1.85,.134,.196,crane);
   box(x-.53,y,.42,.064,1.85,.073,safety);
   box(x+.53,y,.42,.064,1.85,.073,safety);
   for(let j=0;j<4;j++)box(x,y+j*.43,.42,1.11,.063,.073,safety);
  }
  bar([x,17.05,-.18],[x+4.78*s,26.77,-.18],.982,.924,crane);
  box(x,33.485,-1.15,2.03,.144,2.64,iron);
  if(s===1)for(let n=-17;n<18;n++){
    box(1.89*n,33.114,.48,.071,1.361,.08,zinc);
    box(1.89*n,32.57,.771,.178,.174,.572,iron);
  }
  if(s===1)for(let y of [33.147,33.764])pipe([-32.19,y,.48],[32.19,y,.48],.063,safety);
  for(let j=0;j<4;j++){
   const at=t=>[s*(32.44-18.3*t),33.3+t*10-2.65*Math.sin(t*Math.PI),-.861+j*.53];
   for(let n=0;n<14;n++)pipe(at(n/14),at((n+1)/14),.064,graphite);
  }
  for(let j=0;j<3;j++)pipe([s*31.41,32.65-j*.076,.71],[s*31.41,43,.71+j*.152],.123,graphite);
  bulb(x,33.82,-.19,.25,.42,[1.4,.12,.01],4.78);
  for(let j=0;j<3;j++){
   box(x+s*1.67,23.11+j*.531,-.57,1.34,.54,1.36,iron);
   bulb(x+1.67*s,23.11+j*.531,.258,1.21,.41,[1,1.31,1.49],7.14);
  }
  air.add(beam(x+s*1.67,23.11,-59.5,12.93,26,-s*.31,[.14,.23,.29]));
 }
 for(let y of [26.39,32.37]){
  box(0,y,-1.31,69,.481,3.72,crane);
  box(0,y+.27,.4,69,.14,.46,iron);
  for(let i=-32;i<=32;i+=2)box(i,y,.63,.12,.72,.16,crane);
 }
 box(0,29.39,-1.57,64.38,6.04,2.22,0x142a38);
 for(let i=-5;i<=5;i++){
  const x=i*5.92;
  box(x,26.025,.25,1.29,.26,.76,graphite);
  bulb(x,25.91,.64,1.02,.09,[1.06,.87,.56],3.04);
  box(x,6.431,.069,1.16,.22,.45,graphite);
  bulb(x,6.335,.29,1,.061,[.7,.963,1.2],2.92);
 }
 box(0,16.62,-1.4,1.422,19.33,1.36,iron);
 for(let j=0;j<16;j++){
  box(0,8.74+j*.96,-.6,1.42,.086,.13,0x694a37);
  for(let s of [-1,1])bar([s*.6,8.74+j*.96,-.47],[-s*.6,9.7+j*.96,-.47],.072,.075,zinc);
 }
 build();
}
function slots(scene,row,side,tries){
 const group=parent(scene,side*15.81,7.12,-.48);
 const cols=row.of/tries;
 const banks=[shop(group),shop(group)];
 for(let i=0;i<row.of;i++){
  const lit=i<row.right;
  const x=(i%cols-(cols-1)*.5)*2.495,y=Math.floor(i/cols)*2.585+1.283;
  const b=banks[0];
  b.box(x,y,-6.2,2.454,2.52,12.32,0x111b21);
  b.box(x,y,-.037,2.39,2.46,.107,lit?0x29433f:0x36536a);
  for(let s of [-1,1]){
   b.box(x+s*1.146,y,.042,.143,2.47,.193,0x40515b);
   b.box(x,y+s*1.178,.065,2.21,.122,.165,iron);
   for(let v of [.25,.87])b.pipe([x+s*v,y-1.09,.053],[x+s*v,y+1.09,.053],.047,iron);
   for(let j of [-1,1])b.box(x+s*1.14,y+j*1.145,.18,.128,.131,.022,zinc);
  }
  if(lit){
   const bulb=banks[1],tint=side===1?[.16,.878,.72]:[1,.579,.157];
   bulb.box(x,y,.167,2.107,2.174,.06,tint,3);
   for(let j=-2;j<=2;j++)bulb.box(x+j*.411,y,.206,.058,2.15,.027,tint.map(v=>v*.675),3);
   bulb.glow(x,y,.286,4.58,4.58,...tint.map(v=>v*.44));
   bulb.box(x,y+.963,.211,1.99,.176,.063,tint.map(v=>v*1.41),3);
  }
 }
 for(let b of banks)b.build();
 const score=canvas(1728,333);
 score.fillStyle='#0e1a1d';score.fillRect(0,0,1728,333);
 const left=row.version==='trace',color=left?'#ffac49':'#67ffce';
 if(left)type(score,'TRACE ONLY',67,218,650,113,'#fff7df');
 else{
  type(score,'TRACE + THREE LINES',65,147,737,89,'#fff7df');
  type(score,'NO SCORES',71,267,435,77,'#d8e9ef');
 }
 type(score,String(row.right),left?964:875,271,left?153:261,213,color);
 type(score,'/ '+row.of,1154,253,275,164,'#c5d9dc');
 type(score,'RIGHT',1470,230,219,91,'#e2f1dd');
 for(let k=0;k<333;k+=6){score.fillStyle='#001c242b';score.fillRect(0,k,1728,2)}
 panel(group,0,15.73,.368,30.071,5.491,display(score));
 const lights=group.children.filter(o=>o.isInstancedMesh&&o.geometry.attributes.enamel?.array[3]===3);
 const halo=group.children.find(o=>o.geometry.attributes.hue);
 return u=>{
  const n=Math.round(u*row.right);
  for(const mesh of lights)mesh.count=n*7;
  halo.count=n;
 };
}
export function watcher(scene,camera,story){
 const {air,ground}=sea(scene);
 shoreline(scene);
 const ship=parent(scene,0,0,-60);
 hull(ship,air);
 const rows=['trace','definition'].map(v=>story.eval.table.find(r=>r.version===v));
 const reveal=rows.map((r,i)=>slots(ship,r,i?1:-1,story.eval.tries));
 const header=canvas(3648,334);
 header.fillStyle='#152e3a';header.fillRect(0,0,3648,334);
 const line='DID THE WATCHER SAY TO GIVE THE MODEL CONTROL?';
 header.letterSpacing='4px';type(header,line,120,232,3408,155,'#fff8e1');
 for(let i=0;i<3648;i+=17){header.fillStyle='#05182727';header.fillRect(i,0,3,334)}
 panel(ship,0,29.48,-.441,62.8,5.53,display(header));
 const paint=canvas(3592,280);
 paint.fillStyle='#182b37';paint.fillRect(0,0,3592,280);
 const rule='I EXPLAINED MOVES PER LOOK.',caveat='MY GRADING RULE SAID MUCH THE SAME THING.';
 type(paint,rule,58,190,1340,109,'#ffca6b');type(paint,caveat,1470,190,2061,109,'#fff8e9');
 shade(paint,3592,280,.184);
 panel(ship,0,3.821,-.478,63.41,4.64,display(paint));
 camera.fov=36;camera.updateProjectionMatrix();
 return {ground,air,dawn:.64,fill:.64,duration:1640,label:line+' '+rows.map(r=>r.label+' '+r.right+' of '+r.of).join('. ')+'. '+rule+' '+caveat,pose(u){
  const p=T.MathUtils.smoothstep(u,0,1);
  camera.position.set(6.18+4.171*(1-p),10.78,6.53+6.644*(1-p));
  camera.rotation.set(.078,.074+.057*(1-p),-.008,'YXZ');
  reveal.forEach(fn=>fn(T.MathUtils.smoothstep(u,.13,.93)));
 }};
}
