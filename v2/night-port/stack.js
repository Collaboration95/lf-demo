import * as T from 'three';
import {parent,shop,panel,harbour,freight,graphite,iron,rubber,zinc,safety} from './yard.js';
import {post} from './post.js';
import {canvas,type,display} from './lettering.js';

function block(bank,x,y,z,c,level){
 const {box,disc,pipe}=bank;
 box(x,y+1.3,z,11.94,2.42,2.29,c);
 for(let s of [-1,1]){
  box(x+s*5.978,y+1.3,z,.18,2.58,2.44,c);
  box(x,y+1.3+s*1.225,z,12.05,.145,2.45,c);
  for(let j of [-1,1]){
   box(x+s*5.983,y+1.3+1.205*j,z,.19,.19,2.47,iron);
   box(x+s*6.086,y+1.3+1.205*j,z+1.06,.02,.091,.116,rubber);
   box(x+s*6.085,y+1.3,z+.56*j,.065,2.14,1.01,c);
   box(x+s*6.13,y+1.3,z+.58*j,.034,1.99,.84,level);
   for(let k of [-1,1]){
    let v=z+(j*.52+k*.29);
    pipe([x+6.179*s,y+.14,v],[x+6.179*s,y+2.46,v],.043,zinc);
    for(let n=0;n<4;n++)box(x+s*6.17,y+.27+.689*n,v,.115,.096,.146,iron);
    box(x+6.24*s,y+.613,v,.063,.059,.357,iron);
   }
  }
  for(let i=-15;i<=15;i++)box(x+i*.371,y+1.3,z+s*1.161,.204,2.31,.089,c);
  box(x,y+1.3+s*1.141,z+1.22,11.89,.056,.062,level);
  box(x+5.42*s,y+2.31,z+1.221,.58,.13,.027,0xfbdd7b,2);
  box(x+4.86*s,y+.059,z+1.232,.47,.083,.024,rubber);
 }
 for(let i=0;i<4;i++)box(x-5.44+.087*i,y+.321,z+1.227,.053,.285,.02,0xdfdbbc);
}
function towerOfBoxes(scene){
 const tower=parent(scene,-9.61,0,-26.75,1.111);
 const red=0xcb3214,blue=0x0788c4,yellow=0xffba01,green=0x049d63,orange=0xff6906;
 // The sequence is the actual placement order in final.items.
 // Turn the whole stack towards the corner so each pair shows both door ends.
 const arrangement=[[yellow,red],[blue,red],[green,blue],[yellow,orange],[blue,yellow],[green]];
 const levels=arrangement.map((pair,i)=>{
  const part=parent(tower,0,i*2.61,0,i%2?0:Math.PI/2);
  const bank=shop(part);
  pair.forEach((color,k)=>{
   const shade=new T.Color(color).multiplyScalar(.56).toArray();
   block(bank,0,0,pair.length===1?0:(k?3.82:-3.82),color,shade);
  });
  bank.build();
  return part;
 });
 return u=>{
  levels.forEach((level,i)=>{
   level.position.y=2.61*i+(i===levels.length-1?2.17*(1-u):0);
  });
 };
}
function board(parentNode,copy){
 const b=shop(parentNode);
 b.box(0,1.3,0,12.02,2.57,2.38,graphite);
 const c=canvas(2352,460);
 c.fillStyle='#071c20';c.fillRect(0,0,2352,460);
 type(c,copy.tally.toUpperCase(),95,239,2160,182,'#89ffbd');
 type(c,copy.changes.toUpperCase(),95,402,2160,108,'#e0f2ec');
 for(let n=0;n<460;n+=5){c.fillStyle='#03172240';c.fillRect(0,n,2352,1.19)}
 panel(parentNode,0,1.3,1.205,11.76,2.30,display(c));
 for(let s of [-1,1]){
  b.box(5.965*s,1.3,1.2,.142,2.51,.166,iron);
  b.box(0,1.30+s*1.23,1.20,12.09,.141,.174,iron);
  for(let n=0;n<20;n++)b.disc(n*.605-5.76,1.30+s*1.23,1.302,.028,.036,zinc);
 }
 b.build();
}
function proof(row,photo,copy){
 const rig=parent(row,0,8.79,.07);
 const bank=shop(rig);
 bank.box(0,0,0,8.15,6.49,.69,iron);
 bank.box(0,0,.37,7.96,6.32,.11,rubber);
 for(let sign of [-1,1]){
  bank.box(sign*3.38,-2.9,-.29,.28,1.38,.52,graphite);
  bank.box(0,sign*3.19,.48,8.06,.12,.23,zinc);
  for(let j=-5;j<=5;j++)bank.disc(sign*4,j*.573,.44,.045,.069,zinc);
 }
 bank.box(0,3.26,.21,8.47,.08,1.62,graphite);
 bank.bulb(-3.52,-3.05,.5,.24,.061,[.13,.95,.61],.57);
 bank.build();
 const c=canvas(1280,960);
 // Only the tower and the table. The far corner of the frame is left out.
 c.drawImage(photo,0,0,396,297,0,0,1280,960);
 c.fillStyle='#051117ec';c.fillRect(0,825,492,135);
 type(c,copy.time,30,934,425,84,'#ecfff9');
 panel(rig,0,0,.446,7.76,5.82,display(c));
}
export function stack(scene,camera,story,{tower},copy){
 const {ground,air,distant}=harbour(scene,false);
 distant.position.set(-20,0,-27);
 const lift=towerOfBoxes(scene);
 const bank=shop(scene);
 post(bank,air,-22.2,14.5,-29.8,.9,.69);
 post(bank,air,.43,16.42,-32,.81,-.34);
 post(bank,air,17.4,14.3,-22.9,.94,-.34);
 for(let i=0;i<16;i++){
  const x=-17.3+i*2.25;
  bank.box(x,.268,-34,.56,.54,.8,iron);
  bank.bulb(x,.49,-33.53,.35,.091,[1,.42,.04],2);
 }
 for(let i=0;i<3;i++){
  const x=-16.76+.18*i;
  bank.pipe([x,0,-19],[x,.84,-19],.06,iron);
 }
 bank.build();
 const row=parent(scene,7.63,0,-18.59,.095);
 const first=copy.lines;
 proof(row,tower,copy);
 freight(row,[[first[0],2700,202],[first[1],2850,202]],0,2.61,0,0,0x123b50);
 board(row,copy);
 return {ground,air,dawn:.325,duration:1540,label:[...first,copy.changes,copy.tally].join(' '),pose(u){
  const p=T.MathUtils.smoothstep(u,0,1);
  camera.position.set(-1.11*(1-p),5.46+.74*(1-p),-1.72*(1-p));
  camera.rotation.set(.059+.074*(1-p),.036*(1-p),0,'YXZ');
  lift(T.MathUtils.smoothstep(u,0,.93));
 }};
}
