import * as T from 'three';
import {parent,shop,panel,harbour,graphite,iron,rubber,zinc,crane,safety} from './yard.js';
import {post} from './locker.js';
import {canvas,type,display,shade} from './lettering.js';
import {beam,wetApron} from './light.js';

function rig(scene,text,color,paint){
 const root=parent(scene);
 const bank=shop(root),{box,disc,pipe,bulb,glow,build}=bank;
 const width=2.45;
 box(0,2.54,-2.57,width,2.71,4.93,color);
 box(0,1.008,-2.57,width,.32,5.07,iron);
 box(0,.72,-3.33,width*.6,.36,6.36,graphite);
 box(0,1.072,-.012,width,.29,.28,graphite);
 box(0,2.52,-.082,2.31,2.53,.112,rubber);
 box(0,2.52,-.013,2.26,2.48,.08,color);
 box(0,2.52,.03,.032,2.47,.065,rubber);
 box(0,.55,.072,2.31,.17,.146,zinc);
 box(0,.55,.151,2.18,.109,.049,color,2);
 for(let s of [-1,1]){
  box(0,2.52+s*1.31,-.012,width,.124,.14,color);
  box(s*1.176,2.52,-.009,.13,2.66,.14,color);
  box(s*1.183,2.52,.068,.068,2.57,.032,zinc);
  box(s*.732,.692,.012,.102,.67,.17,iron);
  for(let k=0;k<4;k++){
   box(s*1.049,1.51+k*.666,.088,.239,.099,.071,iron);
   disc(s*1.104,1.51+k*.666,.131,.025,.018,zinc);
  }
  for(let v of [.84,.21]){
   pipe([s*v,1.32,.075],[s*v,3.714,.075],.029,zinc);
   for(let j of [1.44,1.83,3.2,3.61])box(s*v,j,.085,.096,.072,.07,iron);
   box(s*v,1.641,.116,.317,.056,.061,zinc);
   box(s*v,1.632,.145,.076,.137,.041,iron);
  }
  for(let n=0;n<2;n++)pipe([s*.732,.525,-1.225-n*1.11],[s*1.246,.525,-1.225-n*1.11],.519,rubber);
  box(s*.94,.49,-.843,.56,.649,.079,rubber);
  box(s*.92,1.044,.149,.51,.19,.117,rubber);
  bulb(s*.92,1.044,.212,.396,.07,[1.49,.037,.008],.934);
  glow(s*.91,1.045,.24,1.99,.42,.59,.031,.017);
  bulb(s*1.105,3.817,.095,.136,.066,[1,.41,.012],.596);
  for(let i=0;i<10;i++){
   box(s*1.234,2.55,-.53-i*.486,.041,2.48,.193,color);
   box(i*.242-1.089,3.901,-2.57,.072,.055,4.86,color);
  }
 }
 box(0,2.583,.167,2.31,1.205,.126,graphite);
 box(0,2.583,.236,2.27,1.155,.037,zinc);
 box(0,3.2,.21,2.33,.045,.267,iron);
 const c=canvas(920,464);
 c.fillStyle=paint;c.fillRect(0,0,920,464);
 const lines=text.split(' ');
 c.font='800 226px Barlow';
 c.textAlign='center';
 c.fillStyle='#fff8e1';
 lines.forEach((word,i)=>c.fillText(word,460,311+(i-(lines.length-1)/2)*195));
 shade(c,920,464,.135);
 panel(root,0,2.583,.259,2.22,1.12,display(c));
 for(let s of [-1,1])for(let t of [-1,1])disc(s*1.074,2.583+t*.519,.268,.017,.015,zinc);
 // A short rigid cab, fairing, side glass, mirror stalks and steer axle.
 box(0,1.75,-6.16,2.38,2.35,1.91,color);
 box(0,3.05,-6.15,2.38,1.02,1.94,0x132537);
 box(0,3.65,-6.14,2.41,.22,2.04,color);
 box(0,3.81,-5.99,1.82,.18,1.22,color);
 box(0,.79,-7.01,2.4,.39,.43,graphite);
 for(let s of [-1,1]){
  pipe([s*.73,.525,-5.92],[s*1.23,.525,-5.92],.519,rubber);
  pipe([s*1.23,.525,-5.92],[s*1.26,.525,-5.92],.266,iron);
  box(1.18*s,3.07,-5.43,.08,1.05,.53,color);
  box(1.32*s,3.24,-7.07,.39,.052,.063,iron);
  box(1.46*s,3.01,-7.07,.171,.47,.143,graphite);
  bulb(s*.87,1.1,-7.19,.39,.12,[.84,1.1,1.49],1.74);
  for(let n=0;n<5;n++)bulb(s*1.255,1.09,-.52-n,.07,.046,[.86,.43,.02],.43);
 }
 build();
 return root;
}
function bridge(scene,air,lines){
 const rack=parent(scene,0,0,-34);
 const b=shop(rack),{box,bar,pipe,bulb,build}=b;
 for(let s of [-1,1]){
  const x=12.58*s;
  box(x,5,0,.99,10,1.31,crane);
  box(x,1.056,0,1.63,2.11,1.92,safety,2);
  for(let k of [-1,1]){
   box(x,5.36,k*.681,1.19,10.7,.168,0x972e10);
   bar([x,4.13,k*.54],[x*.759,7.49,k*.54],.484,.273,crane);
  }
  for(let j=0;j<15;j++)box(x,1.18+j*.62,.809,1.24,.064,.128,crane);
  for(let y of [7.44,11.65]){
   box(0,y,0,26.7,.166,2.03,crane);
   box(0,y,.998,27.07,.292,.182,0xa4401d);
  }
 }
 box(0,9.53,.1,25.89,4.114,1.14,graphite);
 for(let i=-4;i<=4;i++){
  const x=i*3;
  box(x,7.217,.1,1.17,.163,.95,graphite);
  bulb(x,7.104,.27,1.036,.065,[.68,.9,1.17],1.69);
  air.add(beam(x,7.081,-33.57,6.38,9.57,0,[.128,.18,.211]));
 }
 for(let x=-13;x<14;x+=1){
  box(x,12.31,.66,.049,1.17,.052,safety);
  bar([x,11.65,.9],[x,10.77,-.24],.092,.056,iron);
 }
 for(let y of [12.3,12.87])pipe([-13.11,y,.66],[13.11,y,.66],.049,safety);
 const c=canvas(3280,493);
 c.fillStyle='#0c2028';c.fillRect(0,0,3280,493);
 c.letterSpacing='4px';
 type(c,lines[0],304,206,2672,145,'#fff4d8');
 type(c,lines[1],199,421,2882,160,'#a2ffd3');
 shade(c,3280,493,.29);
 for(let k=0;k<493;k+=7){c.fillStyle='#09132654';c.fillRect(0,k,3280,1.85)}
 panel(rack,0,9.565,.695,25.51,3.818,display(c));
 build();
}

// Along the quay, positive station is distance away from the camera.
// The outer pair feed the two inner approaches before those join the main lane.
function lane(k,d){
 const s=Math.sign(k);
 const inside=4.63*(1-T.MathUtils.smoothstep(d,22,36));
 const outside=4.88*(1-T.MathUtils.smoothstep(d,17,32));
 return s*(inside+(Math.abs(k)===2?outside:0));
}
function markRoad(scene,air,ground){
 const bank=shop(scene);
 for(let s of [-1,1]){
  post(bank,air,s*15.15,10.38,-36.7,.97,-.35*s);
  post(bank,air,s*6.1,6.4,-42,.88,-.14*s);
  // Studs and chevrons follow the taper of the crash barriers.
  for(let d=9;d<52;d+=1.05){
   const edge=z=>s*2.37+lane(2*s,z);
   const a=edge(d-.53),b=edge(d+.53);
   const pitch=Math.atan2(a-b,1.06);
   const lit=Math.floor(d/1.05)%2;
   bank.box(edge(d),.29,-d,.392,.58,Math.hypot(1.06,a-b),lit?safety:graphite,0,0,pitch);
   if(lit)bank.bulb(edge(d),.623,-d,.118,.082,[1,.4,.016],1.24);
  }
  for(let d=9;d<49;d+=1.45){
   const x=lane(2*s,d)+s*1.99;
   bank.bulb(x,.021,-d,.126,.041,[.87,.63,.23],.57);
  }
  for(let i=0;i<4;i++){
   const p=parent(scene,s*(6.43+i*1.82),.16,-33.45-i*1.87);
   const b=shop(p);
   b.box(0,.38,0,1.96,.85,.26,graphite);
   for(let j=-1;j<=1;j++){
    for(let a of [-1,1])b.box(j*.57,.38+.158*a,.142,.417,.103,.041,[1,.597,.086],3,a*s*.81);
   }
   b.build();
  }
 }
 bank.build();

 // A private wet surface for this bay, keeping the opening's paving unchanged.
 const centres=Array.from({length:5},()=>new T.Vector4());
 ground.material=wetApron(`
 float station=-uv.y;
 float inner=4.63*(1.-smoothstep(22.,36.,station));
 float outer=4.88*(1.-smoothstep(17.,32.,station));
 float across=abs(uv.x);
 float outside=inner+outer;
 float lane=seam(across-outside-1.99,.081);
 float dash=1.-step(1.31,mod(station,2.21));
 lane+=dash*seam(across-inner*.5,.075)*smoothstep(1.9,3.6,inner);
 lane+=dash*seam(across-inner-outer*.5,.075)*smoothstep(1.9,3.6,outer);
 float tip=mod(station+1.1,8.8);
 float arrow=max(seam(uv.x,.14)*step(3.,tip)*step(tip,5.4),
   step(5.1,tip)*step(across,(6.8-tip)*.54));
 lane+=arrow*smoothstep(31.,32.,station);
`,`
 float pool=.56*exp(-abs(station-33.)*.21)+.15;
 vec3 spill=vec3(0.);
 float contact=1.;
 for(int k=0;k<5;k++){
  vec4 rig=vehicles[k];
  vec2 delta=uv-rig.xy;
  vec2 p=vec2(dot(delta,rig.wz),dot(delta,vec2(-rig.z,rig.w)));
  float near=length(max(abs(p+vec2(0.,3.65))-vec2(.97,3.14),0.));
  contact*=.16+.84*smoothstep(0.,.83,near);
  float tail=length(vec2((abs(p.x)-.92)*2.9,(p.y-.7)*.62));
  spill+=vec3(.68,.016,.003)*exp(-tail*1.48)*step(-.2,p.y);
  vec2 head=vec2((abs(p.x)-.83),p.y+8.95);
  spill+=vec3(.18,.31,.44)*exp(-length(head*vec2(.91,.49)))*smoothstep(6.6,7.55,-p.y);
 }
`,`
 c*=1.-.6*clamp(slab,0.,1.);
 c=(c+spill*(.54+grit.r))*contact;
 c+=vec3(.29,.235,.12)*arrow*smoothstep(32.,34.,station)*chipped;
`,{vehicles:{value:centres}},'uniform vec4 vehicles[5];\n');
 return centres;
}
export function merge(scene,camera,{runs}){
 const {ground,air,distant}=harbour(scene,false);
 distant.position.set(-12,0,-16);
 camera.fov=38.65;camera.updateProjectionMatrix();
 const lines=['AFTER THE HACKATHON I USED LANGFUSE','TO PLAY THE FIVE LOGS BACK AS ONE.'];
 bridge(scene,air,lines);
 const centres=markRoad(scene,air,ground);
 const sources=[
  ['PICTURES',0x0b8673,'#065644',16.77],
  [runs[0].agent.split(' ').at(-1).toUpperCase()+' CHAT',0x0a7894,'#075069',21.33],
  ['ROBOT JOBS',0xe29a12,'#202d35',24.45],
  [runs[1].agent.split(' ')[0].toUpperCase()+' CHAT',0xc23c15,'#822811',19.24],
  ['TERMINAL',0x49547f,'#2a365c',17.15]
 ];
 const traffic=sources.map(([text,color,paint])=>rig(scene,text,color,paint));
 return {ground,air,duration:1880,dawn:.27,label:lines.join(' ')+' '+sources.map(s=>s[0]).join(', '),
 pose(u){
  const t=1-T.MathUtils.smoothstep(u,0,1);
  camera.position.set(0,12.28+1.31*t,5.58*t);camera.rotation.x=-.315-.018*t;
  traffic.forEach((lorry,i)=>{
   const k=i-2,d=sources[i][3]-t*(3.18+i*.37);
   const x=lane(k,d);
   const angle=Math.atan2(x-lane(k,d+5.1),5.1);
   lorry.rotation.y=angle;
   lorry.position.set(x,0,-d);
   centres[i].set(x,-d,Math.sin(angle),Math.cos(angle));
  });
 }};
}
