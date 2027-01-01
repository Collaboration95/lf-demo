import * as T from 'three';
import {parent,shop,panel,graphite,iron,rubber,zinc,crane,safety} from './yard.js';
import {sea,shoreline} from './sea.js';
import {canvas,type,display,shade,span} from './lettering.js';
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
 for(const center of [-10.48,10.48]){
 box(center,16.62,-1.4,.74,19.33,1.36,iron);
 for(let j=0;j<16;j++){
  box(center,8.74+j*.96,-.6,.69,.086,.13,0x694a37);
  for(let s of [-1,1])bar([center+s*.285,8.74+j*.96,-.47],[center-s*.285,9.7+j*.96,-.47],.072,.075,zinc);
 }
 }
 build();
}
function slots(scene,calls,side,tries,copy){
 const group=parent(scene,side*20.97,7.12,-.48);
 const cols=calls.length/tries;
 const correct=calls.filter(c=>c.right).length;
 const litOrder=[];
 const pitch=1.677;
 const banks=[shop(group),shop(group)];
 for(let i=0;i<calls.length;i++){
  const lit=calls[i].right;
  const x=(Math.floor(i/tries)-(cols-1)*.5)*pitch,y=(tries-1-i%tries)*2.585+1.283;
  const b=banks[0];
  b.box(x,y,-6.2,1.65,2.52,12.32,0x111b21);
  b.box(x,y,-.037,1.61,2.46,.107,0x45667d);
  for(let s of [-1,1]){
   b.box(x+s*.764,y,.042,.143,2.47,.193,0x40515b);
   b.box(x,y+s*1.178,.065,1.47,.122,.165,iron);
   for(let v of [.17,.55])b.pipe([x+s*v,y-1.09,.053],[x+s*v,y+1.09,.053],.047,iron);
   for(let j of [-1,1])b.box(x+s*.762,y+j*1.145,.18,.128,.131,.022,zinc);
  }
  if(lit){
   litOrder.push(i);
   const bulb=banks[1],tint=side===1?[.16,.878,.72]:[1,.579,.157];
   bulb.box(x,y,.167,1.39,2.174,.06,tint,3);
   for(let j=-2;j<=2;j++)bulb.box(x+j*.272,y,.206,.058,2.15,.027,tint.map(v=>v*.675),3);
   bulb.glow(x,y,.286,3.52,4.41,...tint.map(v=>v*.44));
   bulb.box(x,y+.963,.211,1.32,.176,.063,tint.map(v=>v*1.41),3);
  }
 }
 for(let b of banks)b.build();
 const score=canvas(1320,360);
 score.fillStyle='#0e1a1d';score.fillRect(0,0,1320,360);
 const color=side===1?'#67ffce':'#ffac49';
 const label=copy.labels[side+1].toUpperCase();
 const width=[562,1096,1164][side+1];
 type(score,label,(1320-width)/2,127,width,97,'#fff7df');
 type(score,String(correct),side===1?50:183,315,side===1?227:107,143,color);
 type(score,'/ '+calls.length,324,309,259,107,'#e1f0ef');
 type(score,copy.right.toUpperCase(),624,298,266,74,'#e2f1dd');
 if(side===1)type(score,copy.omitted.toUpperCase(),925,296,350,70,'#ffeeaf');
 for(let k=0;k<360;k+=6){score.fillStyle='#001c242b';score.fillRect(0,k,1320,2)}
 panel(group,0,15.73,.368,20.13,5.49,display(score));
 const lights=group.children.filter(o=>o.isInstancedMesh&&o.geometry.attributes.enamel?.array[3]===3);
 const halo=group.children.find(o=>o.geometry.attributes.hue);
 return u=>{
  const n=litOrder.filter(i=>i<u*calls.length).length;
  for(const mesh of lights)mesh.count=n*7;
  halo.count=n;
 };
}
export function watcher(scene,camera,story,media,copy){
 const {air,ground}=sea(scene);
 shoreline(scene);
 const ship=parent(scene,0,0,-60);
 hull(ship,air);
 // Only the moments before the handoff asked for handing control to the model.
 // Each column is a moment. One container per try, in recorded order.
 const rows=['trace','scores','definition'].map(version=>story.eval.calls
   .filter(c=>c.version===version&&c.at<story.human_call.at)
   .sort((a,b)=>a.at.localeCompare(b.at)||a.try-b.try));
 const reveal=rows.map((calls,i)=>slots(ship,calls,i-1,story.eval.tries,copy));
 const header=canvas(3648,334);
 header.fillStyle='#152e3a';header.fillRect(0,0,3648,334);
 const line=copy.line.toUpperCase();
 header.letterSpacing='4px';type(header,line,120,170,3408,128,'#fff8e1');
 header.letterSpacing='2px';
 const trials=copy.trials.toUpperCase(),wide=span(trials,82,2400);
 type(header,trials,1824-wide/2,291,wide,82,'#ffca6b');
 for(let i=0;i<3648;i+=17){header.fillStyle='#05182727';header.fillRect(i,0,3,334)}
 panel(ship,0,29.48,-.441,62.8,5.53,display(header));
 const paint=canvas(3592,280);
 paint.fillStyle='#182b37';paint.fillRect(0,0,3592,280);
 const rule=copy.rule.toUpperCase(),caveat=copy.caveat.toUpperCase();
 type(paint,rule,58,190,1650,109,'#ffca6b');type(paint,caveat,1770,190,1760,109,'#fff8e9');
 shade(paint,3592,280,.184);
 panel(ship,0,3.821,-.478,63.41,4.64,display(paint));
 camera.fov=36;camera.updateProjectionMatrix();
 return {ground,air,dawn:.64,fill:.64,duration:1640,label:line+' '+copy.trials+'. '+rows.map((r,i)=>copy.labels[i]+' '+r.filter(c=>c.right).length+'/'+r.length).join('. ')+'. '+rule+' '+caveat,pose(u){
  const p=T.MathUtils.smoothstep(u,0,1);
  camera.position.set(6.18+4.171*(1-p),10.78,6.53+6.644*(1-p));
  camera.rotation.set(.078,.074+.057*(1-p),-.008,'YXZ');
  reveal.forEach(fn=>fn(T.MathUtils.smoothstep(u,.13,.93)));
 }};
}
