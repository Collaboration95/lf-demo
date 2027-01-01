import * as T from 'three';
import {parent,shop,panel,harbour,freight,graphite,iron,rubber,zinc,crane,safety} from './yard.js';
import {post} from './post.js';
import {canvas,type,display} from './lettering.js';

function radio(root,copy) {
 const rack=parent(root,345,560,0,.034);
 const b=shop(rack);
 b.box(0,0,-37,602,602,71,0x2e4756);
 for(const s of [-1,1]){
  b.box(s*288,0,2,26,604,19,iron);
  b.box(s*281,0,14,4,594,6,zinc);
  for(let i=-5;i<=5;i++)b.disc(s*291,i*55,14,4,5,zinc);
  b.box(0,s*295,1,565,13,26,graphite);
  b.box(s*265,-341,-36,24,116,24,crane);
 }
 b.box(0,0,0,547,564,23,rubber);
 b.box(0,308,0,626,18,112,iron);
 b.box(0,304,57,627,12,6,graphite);
 b.bulb(0,296,35,460,3,[.83,.97,1],194);
 for(let j=0;j<13;j++)b.box(-222+j*13,269,11,6,22,6,graphite);
 for(let j=0;j<6;j++)b.box(192+j*10,269,12,5,14,5,j<4?[.12,.92,.64]:iron,j<4?3:0);
 b.build();
 const c=canvas(1060,1024);
 c.fillStyle='#08191e';c.fillRect(0,0,1060,1024);
 type(c,copy.radio.toUpperCase(),37,125,980,91,'#eeffed');
 const lines=[];
 copy.calls.forEach(({time,text},i)=>{
  const y=160+120*i;
  c.fillStyle='#2c474e';c.fillRect(30,y,998,3);
  type(c,time,33,y+84,159,54,'#ffa940');
  c.font='800 78px Barlow';c.fillStyle=i===copy.calls.length-1?'#8bfbd4':'#f6f7ee';
  c.fillText(text,226,y+83,806);
  const shutter=panel(rack,0,146-i*60,15,523,59,new T.MeshBasicMaterial({color:0x010304}));
  lines.push(shutter);
 });
 panel(rack,0,0,13,530,512,display(c));
 return minute=>lines.forEach((shutter,i)=>shutter.visible=minute<copy.calls[i].time);
}

function cargoLabel(row,i){
 const c=canvas(1120,240);
 const colors=['#15526a','#985028','#176258','#254969','#743a28'];
 const base=colors[(i*3+Math.floor(i/4))%5];
 c.fillStyle=base;c.fillRect(0,0,1120,240);
 for(let x=26;x<1094;x+=34){
  c.fillStyle='#000a1259';c.fillRect(x,0,15,240);
  c.fillStyle='#ccfaff36';c.fillRect(x+15,0,4,240);
 }
 const g=c.createLinearGradient(0,0,0,240);
 g.addColorStop(0,'#000811d9');g.addColorStop(.36,'#00081633');g.addColorStop(1,'#0009105a');
 c.fillStyle=g;c.fillRect(0,0,1120,240);
 c.shadowColor='#000913';c.shadowBlur=12;c.shadowOffsetY=5;
 type(c,row.time,47,169,220,101,'#ffd491');
 c.font='800 134px Barlow';c.fillStyle='#fffaf0';c.fillText(row.name,308,163,772);
 c.shadowBlur=c.shadowOffsetY=0;
 for(const s of [0,1]){
  c.fillStyle='#90a5a6';c.fillRect(0,s*232,1120,6);
  c.fillStyle='#28363a';c.fillRect(1100*s,0,20,240);
  for(let j of [9,202]){
   c.fillStyle='#7e8782';c.fillRect(1087*s,j,33,29);
   c.fillStyle='#141f29';c.fillRect(1087*s+7,j+8,19,13);
  }
 }
 return display(c);
}
export function manifest(scene,camera,story,media,copy){
 const {ground,air,distant}=harbour(scene,false);
 distant.position.z=-28;
 camera.fov=38;camera.updateProjectionMatrix();
 const scale=.0172;
 const plane=parent(scene,-960*scale,0,-540*scale/Math.tan(19*Math.PI/180));
 plane.scale.setScalar(scale);
 camera.position.y=540*scale;
 const b=shop(scene);
 post(b,air,-16,18,-33,1,.19);
 post(b,air,-2,18,-35,1,.22);
 post(b,air,14,18,-36,1,-.18);
 b.build();
 const messages=radio(plane,copy);
 const columns=4, pitch=290;
 const cargo=copy.files.map((row,i)=>{
  const bay=parent(plane,845+pitch*(i%columns),287+63*Math.floor(i/columns),0);
  const metal=shop(bay);
  metal.box(0,0,-30,287,63,58,[0x154358,0x6b2811,0x306257][i%3]);
  metal.build();
  panel(bay,0,0,0,287,63,cargoLabel(row,i));
  return bay;
 });
 const left=freight(plane,[[copy.output,2850,287]],530,16,-31,0,0x133b51);
 left.scale.set(80,89,25);
 const right=freight(plane,[[copy.tally,2640,299]],1435,16,-31,0,0x8e3913);
 right.scale.set(67.5,89,25);
 const rail=shop(plane);
 rail.box(960,8,-41,1847,16,94,iron);
 for(let i=0;i<74;i++)rail.box(52+24.9*i,10,6,24.9,13,5,i%2?safety:rubber);
 rail.build();
 return {ground,air,dawn:.19,fill:.19,duration:1830,
  label:[copy.radio,copy.output,copy.tally].join(' '),
  pose(u){
   const n=u*(cargo.length+2);
   messages(copy.files[Math.min(Math.floor(n),copy.files.length-1)].time);
   cargo.forEach((bay,i)=>{
    const t=T.MathUtils.smoothstep(n-i,0,3);
    bay.visible=t>0;bay.position.y=287+63*Math.floor(i/columns)+76*(1-t);
   });
   camera.position.z=1.18*(1-T.MathUtils.smoothstep(u,0,1));
  }};
}
