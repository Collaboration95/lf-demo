import * as T from 'three';
import {parent,shop,panel,harbour,freight,container,graphite,iron,rubber,zinc,crane,safety} from './yard.js';
import {canvas,type,display,shade} from './lettering.js';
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
function readout(check){
 const c=canvas(1720,1076);
 c.fillStyle='#281b12'; c.fillRect(0,0,1720,1076);
 shade(c,1720,1076,.84);
 c.fillStyle='#c69254';c.fillRect(94,263,1532,4);
 c.letterSpacing='6px';c.shadowColor='#ff6514';c.shadowBlur=19;
 type(c,'SCRIPT GRIP CHECK',94,194,838,96,'#ffd187');
 type(c,check.time,1105,194,521,96,'#ffd187');
 c.shadowBlur=46;
 type(c,check.held?'HOLDING':'EMPTY',112,741,1496,398,'#ffab3e');
 c.shadowBlur=16;
 type(c,Math.round(check.confidence*100)+'% SURE',498,967,724,123,'#ffdf9f');
 c.shadowBlur=0;c.fillStyle='#0d11154d';
 for(let i=0;i<1076;i+=7)c.fillRect(0,i,1720,2.6);
 const gloss=c.createLinearGradient(0,0,120,885);
 gloss.addColorStop(0,'#b7d6ff35');gloss.addColorStop(.2,'#8bcbff0c');gloss.addColorStop(.6,'#27779300');
 c.fillStyle=gloss;c.fillRect(0,0,1720,1076);
 return display(c);
}
function cabinet(scene,check){
 const rig=parent(scene,-3.02,4.53,-7.37,.158);
 const b=shop(rig),{box,pipe,bar,disc,build,bulb,glow}=b;
 // Pressed steel shell, gaskets and the cutout around the tube.
 box(0,-.4,-.85,5.81,9.36,1.27,0x435762);
 box(0,0,-.23,5.52,7.93,.21,0x0d181c);
 box(0,.23,.05,5.04,3.59,.57,0x485055);
 box(0,.23,.36,4.76,3.26,.12,0x161c1e);
 box(0,.23,.416,4.43,2.89,.095,0x394041);
 box(0,.23,.472,4.34,2.77,.053,rubber);
 panel(rig,0,.23,.501,4.23,2.647,readout(check));
 for(let s of [-1,1]){
  const x=2.86*s;
  box(x,0,.08,.2,8.06,.58,crane);
  box(x,0,.416,.24,8.06,.122,0xbf481e);
  box(x,0,.489,.144,8.06,.023,iron);
  box(2.71*s,0,.38,.074,8.06,.13,rubber);
  box(s*2.54,0,.19,.107,7.21,.31,iron);
  for(let n=-7;n<=7;n++){
   disc(x,n*.49,.52,.03,.042,zinc);
   disc(s*2.54,.035+n*.29,.366,.018,.027,zinc);
   box(2.296*s,.235+n*.164,.437,.116,.046,.064,graphite);
  }
  for(let y of [-1.42,1.88]){
   disc(s*2.42,y,.342,.058,.022,graphite);disc(s*2.42,y,.363,.032,.026,zinc);
   box(s*2.42,y,.378,.041,.009,.013,rubber,0,s*.8);
  }
  for(let i=0;i<4;i++){
   box(s*2.84,2.45-i*1.73,.57,.31,.49,.18,iron);
   box(s*2.84,2.45-i*1.73,.69,.222,.17,.16,zinc);
  }
 }
 for(let i=0;i<9;i++){
  const x=-1.76+i*.4;
  box(x,2.42,0,.32,.68,.32,iron);
  box(x,2.42,.176,.246,.49,.128,i<3?0x855228:0x383936);
  for(let j of [-1,1]){
   disc(x,2.42+j*.162,.24,.052,.069,graphite);
   disc(x,2.42+j*.162,.273,.027,.038,zinc);
   box(x,2.42+j*.162,.294,.041,.007,.014,rubber,0,.7);
  }
  box(x,2.42,.267,.21,.123,.067,i<2?crane:rubber);
  for(let j=0;j<13;j++){
   const at=t=>[x+.23*t*t,2.74+t*.51,.053+.3*Math.sin(t*Math.PI)];
   pipe(at(j/13),at((j+1)/13),.028,[0xb32408,0x187480,rubber,safety][i%4]);
  }
 }
 for(let n=0;n<6;n++)pipe([-2.59,3.12+n*.072,.25],[2.57,3.12+n*.072,.25],.033,n===1?crane:rubber);
 // Warm inspection strip above, cool light from the open quay to the right.
 box(0,3.02,.63,5.89,.23,1.07,graphite);
 box(0,2.934,1.168,5.96,.112,.072,iron);
 bulb(-.1,2.864,.95,3.97,.049,[1.4,.93,.43],.31);
 for(let i=-3;i<=3;i++)glow(i*.53,2.83,1.24,2.1,.94,.32,.16,.034);
 for(let i of [-1,1]){
  bar([2.54*i,2.24,.32],[2.54*i,2.94,1.09],.121,.14,iron);
  box(i*2.23,2.88,.91,.31,.229,.32,iron);
 }
 box(0,-1.926,.072,4.96,.611,.51,graphite);
 for(let j=-7;j<=7;j++){
  const x=j*.126-1.28;
  box(x,-1.92,.346,.072,.35,.031,rubber);
  box(x,-1.92,.368,.02,.31,.014,zinc);
 }
 for(let i=0;i<4;i++){
  let x=.48+i*.482;
  disc(x,-1.92,.381,.167,.144,rubber);
  disc(x,-1.92,.466,.146,.063,iron);
  if(!i){disc(x,-1.92,.526,.108,.125,crane);glow(x,-1.92,.59,.78,.74,.39,.045,0)}
  else{disc(x,-1.92,.504,.108,.11,graphite);box(x,-1.92,.557,.129,.023,.016,zinc,0,.69*i)}
 }
 const tray=parent(rig,0,-2.39,.96);
 tray.rotation.x=.17;
 const keys=shop(tray);
 keys.box(0,0,0,5.2,.125,1.79,0x445456);
 keys.box(0,.08,0,4.47,.19,1.42,graphite);
 for(let row=0;row<5;row++){
  for(let k=0;k<17;k++){
   const wide=row===4&&k===5;
   if(row===4&&k>5&&k<11)continue;
   const x=(k-8+(wide?2.5:0))*.246,z=(row-2)*.248;
   keys.box(x,.208,z,wide?1.46:.23,.108,.229,rubber);
   keys.box(x,.26,z,wide?1.42:.191,.042,.194,k===16&&row===2?crane:iron);
  }
 }
 keys.build();
 for(let s of [-1,1])bar([s*2.54,-1.93,.38],[s*2.56,-2.472,1.81],.044,.04,zinc);
 for(let i=0;i<6;i++){
  const z=-.07+i*.06;
  for(let j=0;j<19;j++){
   const at=t=>[spline(t),-2.02-t*2.33,z+.23*Math.sin(t*7)];
   function spline(t){return -.71+i*.146+2.31*Math.sin(t*3.17)}
   pipe(at(j/19),at((j+1)/19),.049,i===1?safety:rubber);
  }
 }
 build();
 return rig;
}
export function locker(scene,camera,{gap}){
 const {ground,air}=harbour(scene);
 const interior=cabinet(scene,gap.check);
 const bank=shop(scene);
 const base=shop(parent(scene,6.93,0,-16.62,-.085));
 container(base,0,0,0,0x843518);base.build();
 const copy=['NOBODY WAS READING','THE TERMINAL.'];
 const sign=freight(scene,[[copy[0],2800,193],[copy[1],2050,205]],6.93,2.61,-16.62,-.085);
 sign.scale.y=1.19;
 post(bank,air,10.37,11.7,-19.8,1.14,-.35);
 for(let n=0;n<4;n++){
  const x=1.6+n*3.54;
  bank.box(x,.64,-11.95,.34,1.28,.34,0xf29802,2);
  bank.bulb(x,1.32,-11.91,.329,.062,[1,.27,.015],1.36);
 }
 bank.build();
 return {ground,air,interior,ambient:true,duration:1210,label:'Script grip check. '+gap.check.time+'. Empty. '+copy.join(' '),
 pose(u){
  const t=1-T.MathUtils.smoothstep(u,0,1);
  camera.position.set(.89*t,5.11+.27*t,.66*t);
  camera.rotation.set(-.059,-.074*t,-.029,'YXZ');
 }};
}
