import {graphite,iron} from './yard.js';
import {beam} from './light.js';

export function post(bank,air,x,y,z,w=1,angle=0){
 const {pipe,bar,box,bulb,glow}=bank;
 pipe([x,0,z],[x,y,z],.137*w,iron);
 pipe([x,0,z],[x,y*.31,z],.221*w,graphite);
 for(let j=-1;j<=1;j++){
  box(x+j*.87*w,y,z,.83*w,1.12*w,.35*w,graphite);
  for(let k of [-1,1])bulb(x+j*.87*w,y+k*.23*w,z+.21*w,.70*w,.39*w,[1.05,1.16,1.22],3.13*w);
 }
 for(let side of [-1,1]){
  bar([x,y-1.8,z],[x+side*1.34*w,y-.44*w,z],.085,.12,iron);
 }
 glow(x,y,z+.31,28*w,4*w,.16,.28,.43);
 air.add(beam(x,y,z+.3,22*w,y*1.38,angle,[.16,.22,.28]));
}
