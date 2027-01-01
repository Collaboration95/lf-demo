import * as T from 'three';
import {enamel,skyMat,paving,glows,beam,rain} from './light.js';
import {logbook,stencil} from './lettering.js';

const graphite=0x242e32, iron=0x40505b, rubber=0x10181e, zinc=0x889298;
const crane=0xc3401b, web=0x802813, safety=0xffb00b;
const V=(...xyz)=>new T.Vector3(...xyz);
const up=V(0,1,0);
let seed=171;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function parent(obj,x=0,y=0,z=0,angle=0){
 const part=new T.Group();
 obj.add(part);part.position.set(x,y,z);part.rotation.y=angle;
 return part;
}
function panel(group,x,y,z,w,h,mat){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 group.add(mesh);
 mesh.position.set(x,y,z);
 return mesh;
}

// Bake repeated steelwork into a few draw calls while leaving the hoist mobile.
const metal=enamel();
function shop(group){
 const batches=[[],[],[]],lights=[];
 function insert(k,p,s,q,c,mode){
  const value=Array.isArray(c)?c:new T.Color(c).toArray();
  batches[k].push([new T.Matrix4().compose(p,q,s),...value,mode]);
 }
 function box(x,y,z,w,h,d,c,mode=0,roll=0,yaw=0){
  const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),roll);
  if(yaw)q.premultiply(new T.Quaternion().setFromAxisAngle(up,yaw));
  insert(0,V(x,y,z),V(w,h,d),q,c,mode);
 }
 function bar(a,b,w,d,c,k=0,mode=0){
  const v=V(...b).sub(V(...a));
  insert(k,V(...a).lerp(V(...b),.5),V(w,v.length(),d),
    new T.Quaternion().setFromUnitVectors(up,v.normalize()),c,mode);
 }
 function pipe(a,b,r,c=graphite){bar(a,b,r,r,c,1)}
 function disc(x,y,z,r,length,c){bar([x,y,z-length*.5],[x,y,z+length*.5],r,r,c,2)}
 function glow(x,y,z,w,h,...rgb){lights.push([x,y,z,w,h,...rgb])}
 function bulb(x,y,z,w,h,color,r){
   box(x,y,z,w,h,.08,color,3);
   glow(x,y,z+.05,r,r,...color);
 }
 function build(){
  batches.forEach((set,k)=>{
   if(!set.length)return;
   const geo=k?new T.CylinderGeometry(1,1,1,k===1?8:24):new T.BoxGeometry();
   const all=new T.InstancedMesh(geo,metal,set.length);
   const cs=[];
   set.forEach(([m,...rgba],i)=>{all.setMatrixAt(i,m);cs.push(...rgba)});
   geo.setAttribute('enamel',new T.InstancedBufferAttribute(new Float32Array(cs),4));
   group.add(all);
  });
  if(lights.length)group.add(glows(lights));
 }
 return {box,bar,pipe,disc,build,glow,bulb};
}

function billboard(scene,items){
 const mount=parent(scene,-6.82,6.45,-15.45,-.165);
 const {box,pipe,disc,bar,build,bulb}=shop(mount);
 const board=panel(mount,0,0,.251,11.5,4.88,logbook(items));
 box(0,0,-.11,12.08,5.46,.70,graphite);
 for(const side of [-1,1]){
  const x=side*5.86,y=side*2.545;
  box(0,y,.26,11.98,.21,.26,iron);
  box(x,0,.26,.215,5.1,.26,iron);
  box(0,y*.96,.34,11.53,.036,.20,rubber);
  box(x*.981,0,.34,.04,4.90,.2,rubber);
  box(x,0,.40,.15,5.07,.024,graphite);
  box(0,y,.40,11.98,.147,.024,graphite);
  for(let i=-5;i<=5;i++)disc(x,i*.48,.43,.036,.04,zinc);
  for(let i=-11;i<=11;i++)disc(i*.524,y,.43,.036,.04,zinc);
  box(side*4.5,-1.32,-.72,.44,10.3,.42,web);
  box(side*4.5,0,-2.65,.40,.54,4.6,web);
  bar([side*4.5,0,-4.8],[side*4.5,-2.4,-.55],.24,.32,crane);
 }
 box(0,2.74,.18,12.3,.085,1.42,iron);
 box(0,2.72,.89,12.3,.108,.082,graphite);
 box(0,2.785,.931,12.32,.022,.035,iron);
 for(let x of [-5.56,-4.7,-4.45,4.47,4.79,5.39]){
  bar([x,2.635,.33],[x,2.735,.86],.058,.048,iron);
 }
 for(let side of [-1,1]){
   for(let j=-2;j<=2;j+=2){
    box(side*6.03,j,-.192,.23,.654,.681,iron);
    box(side*6.03,j,.167,.131,.38,.1,rubber);
   }
   for(let j=0;j<4;j++){
    box(side*5.95,2.78,j*.27-.22,.135,.099,.1,zinc);
   }
 }
 for(let y of [-.809,.809]){
  box(0,y,.297,11.52,.028,.106,iron);
  box(0,y-.012,.366,11.52,.044,.076,rubber);
 }
 box(0,-2.745,-.1,12.19,.12,.91,iron);
 for(let j=-1;j<=1;j++){
  box(j*4.5,-2.88,.36,1.35,.16,.45,rubber);
  bulb(j*4.5,-2.957,.56,1.21,.042,[.46,.62,.69],1.35);
 }
 for(let n=0;n<4;n++){
  const z=-.25+n*.11;
  for(let i=0;i<16;i++){
   const at=t=>[5.98+Math.sin(t*Math.PI)*(.5+n*.065),1.9-t*3.8,z];
   pipe(at(i/16),at((i+1)/16),.034,rubber);
  }
 }
 build();
 return board.material.uniforms.scroll;
}

function container(bank,x,y,z,c,detail=1){
 const {box,disc}=bank;
 box(x,y+1.29,z,12.09,2.50,2.36,c);
 for(let s of [-1,1]){
  box(x+s*6,y+1.3,z,.17,2.59,2.44,c);
  box(x,y+1.29+s*1.23,z,12.17,.129,2.44,c);
  if(detail)for(let i=0;i<4;i++){
   box(x+s*6.106,y+1.3,z+(i-1.5)*.62,.06,2.5,.056,zinc);
  }
 }
 if(detail)for(let i=0;i<32;i++)box(x+(i-15.5)*.367,y+1.3,z+1.185,.16,2.31,.07,c);
}

function freight(scene,line,x=-5.97,y=0,z=-14.72,angle=-.126,color=0x1b4056){
 const frame=parent(scene,x,y,z,angle);
 const bank=shop(frame),{box,disc,build}=bank;
 const navy=color;
 box(0,1.30,0,12.1,2.45,2.30,navy);
 const side=new T.PlaneGeometry(11.8,2.30,32*6,1);
 const points=side.attributes.position;
 for(let i=0;i<points.count;i++){
  const k=i%193%6;
  points.setZ(i,(k===2||k===3||k===4)?.057:0);
 }
 side.computeVertexNormals();
 const face=new T.Mesh(side,stencil(line,color));
 frame.add(face);face.position.set(0,1.30,1.16);
 for(let s of [-1,1]){
  box(s*6,1.29,0,.18,2.57,2.44,navy);
  box(0,1.30+s*1.217,0,11.9,.15,2.445,navy);
  box(0,1.30+s*1.216,1.229,11.92,.042,.02,graphite);
  for(let j of [-1,1]){
   box(s*6,1.30+j*1.21,1.10,.195,.18,.284,iron);
   box(s*6,1.30+j*1.21,1.25,.092,.052,.02,rubber);
  }
  for(let i=0;i<16;i++)disc((i-7.5)*.736,1.3+s*1.216,1.24,.021,.019,zinc);
  box(s*1.15,.1,1.24,.4,.11,.04,rubber);
 }
 build();
 return frame;
}

function spreader(scene){
 const lift=parent(scene,7.86,6.51,-17.43,.286);
 const {box,bar,disc,pipe,build,glow,bulb}=shop(lift);
 for(const s of [-1,1]){
  // Telescoping arms, side channels and lower twist-lock housings.
  box(0,0,s*.84,11.65,.52,.43,0xe78c06);
  box(0,.25,s*.84,11.5,.066,.49,safety);
  box(0,-.25,s*.84,11.8,.068,.51,safety);
  box(0,.02,s*.83,6.4,.79,.61,safety);
  box(0,.40,s*.84,6.56,.094,.71,safety);
  box(0,-.36,s*.84,6.56,.094,.71,0xc87805);
  box(0,.02,s*1.144,6.02,.512,.018,0xffc120,2);
  box(0,.264,s*1.157,6.08,.035,.041,zinc);
  box(0,-.244,s*1.157,6.08,.052,.041,graphite);
  for(let j=-7;j<=7;j++)box(j*.404,.02,s*1.16,.04,.64,.072,0x995405);
  const x=s*5.81;
  box(x,0,0,.58,.89,2.57,safety);
  // Bolt heads and grease ports on the outboard flanges.
  for(let i=-4;i<=4;i++){
   for(let j of [-1,1]){
    pipe([x+s*.28,j*.31,i*.269],[x+s*.33,j*.31,i*.269],.04,graphite);
   }
  }
  for(let j of [-1,1]){
   box(x+s*.321,-.015,.919*j,.077,.851,.079,0xd28302);
   box(x+s*.321,.04,.446*j,.052,.318,.638,graphite);
   for(let k=-1;k<=1;k++){
    box(x+s*.352,.04+k*.095,.446*j,.029,.037,.553,iron);
   }
   box(x+s*.32,.36,.444*j,.069,.062,.58,zinc);
  }
  box(x,.482,0,.65,.085,2.65,safety);
  box(x,-.423,0,.61,.13,2.64,graphite);
  for(let z of [-1,1]){
   box(x,-.54,z*1.05,.43,.22,.42,rubber);
   pipe([x,-.63,z*1.05],[x,-.83,z*1.05],.082,iron);
   box(x,-.81,z*1.05,.26,.09,.148,iron);
   const a=[x,.10,z*1.22],b=[s*6.52,-1.48,z*1.22];
   bar(a,b,.37,.21,safety);
   bar([x+s*.05,.02,z*1.334],[s*6.49,-1.42,z*1.334],.235,.038,0x181d1a);
   bar([s*6.21,-1.14,z*1.22],[s*6.52,-1.48,z*1.22],.42,.26,safety);
   disc(x,.12,z*1.29,.207,.33,graphite);
   disc(x,.12,z*1.29,.105,.38,zinc);
   pipe([x-s*.91,.24,z*1.18],[x+s*.31,-.56,z*1.18],.06,zinc);
   pipe([x-s*.92,.24,z*1.18],[x-s*.06,-.32,z*1.18],.098,graphite);
   box(s*4.11,.14,z*.84,.22,.76,.59,0xffa008);
   box(s*3.41,0,z*.84,.21,.69,.57,graphite);
  }
  box(x,.72,.42,.22,.52,.20,graphite);
  bulb(x,.99,.42,.176,.18,[1,.14,.016],3.05);
  for(let k of [-1,1]){
   pipe([x+.141*k,.74,.57],[x+.141*k,1.111,.57],.016,graphite);
  }
  box(x,1.111,.57,.306,.032,.035,graphite);
  box(s*3.1,.94,0,.91,.98,2.28,0xbd7406);
  for(let j of [-1,1]){
   const z=.85*j;
   disc(s*3.1,1.52,z,.54,.29,rubber);
   disc(s*3.1,1.52,z,.432,.305,iron);
   disc(s*3.1,1.52,z,.229,.365,graphite);
   disc(s*3.1,1.52,z,.112,.41,zinc);
   box(s*3.10,1.12,z,.96,.54,.52,safety);
   box(s*3.10,1.4,z,.18,.61,.45,safety);
   for(let i=-1;i<=1;i++)disc(s*3.1+i*.26,1.09,z*1.315,.048,.06,graphite);
   bar([s*2.63,1.12,z],[s*1.82,.56,z],.17,.17,safety);
   box(0,.723,z,5.4,.45,.29,graphite);
   box(0,.946,z,5.54,.071,.34,safety);
  }
  box(s*2.48,-.49,.88,.92,.21,.60,graphite);
  for(let n=0;n<7;n++)box(s*2.48+(n-3)*.121,-.493,1.18,.072,.174,.04,iron);
  bulb(s*2.48,-.625,1.16,.73,.065,[.68,.9,1.02],2.83);
  lift.add(beam(s*2.48,-.62,1.2,6.8,8.54,.10*s,[.24,.31,.35]));
  for(let i=0;i<13;i++){
   const at=t=>[s*(3.58+2*t),.67-.29*Math.sin(Math.PI*t),.71];
   pipe(at(i/13),at((i+1)/13),.039);
  }
  for(let i=0;i<3;i++){
   box(s*(4.4+i*.42),-.02,1.064,.22,.41,.021,rubber,0,-.54);
  }
 }
 for(let x=-2;x<=2;x++)box(x,.02,0,.24,.6,2.2,graphite);
 for(let s of [-1,1]){
  for(let n=0;n<2;n++){
   let z=.31+n*.36;
   for(let j=0;j<22;j++){
    const at=t=>[s*(3.3+t*2.34),.56+.25*Math.sin(t*Math.PI),z];
    pipe(at(j/22),at((j+1)/22),.021,iron);
   }
  }
  for(let z of [.24,.64,1.04]){
   pipe([s*5.72,.495,z],[s*5.72,.581,z],.048,graphite);
   pipe([s*5.93,.495,z],[s*5.93,.581,z],.048,graphite);
  }
  for(let j of [-1,1]){
   for(let n=-1;n<=1;n++){
    disc(s*(5.81+j*.221),.26+n*.193,1.293,.032,.046,rubber);
    disc(s*(5.81+j*.221),.26+n*.193,1.322,.02,.019,zinc);
   }
  }
  box(s*2.36,.96,.85,.25,.21,.49,0xa85100);
  box(s*1.44,1.01,.68,.52,.13,.94,graphite);
  for(let j=0;j<6;j++)box(s*(1.39+j*.052),1.02,1.16,.021,.08,.04,zinc);
  for(let z of [-.51,.54]){
   box(s*2.47,1.12,z,.075,.93,.077,graphite);
   pipe([s*2.48,1.58,z],[s*1.36,1.58,z],.036,iron);
   pipe([s*1.36,1.58,z],[s*1.36,.97,z],.036,iron);
  }
  for(let i=0;i<3;i++){
   const x=s*(.57+i*.76);
   box(x,.66,1.012,.28,.23,.18,iron);
   disc(x,.66,1.13,.072,.099,rubber);
   disc(x,.66,1.18,.043,.036,zinc);
  }
  for(let i=0;i<11;i++){
   const x=s*(.10+i*.28);
   disc(x,-.314,1.19,.026,.041,zinc);
   disc(x,.34,1.19,.026,.041,zinc);
  }
 }
 box(.15,1.18,.04,2.48,.78,1.28,0x4d5655);
 for(let i=0;i<17;i++)box(-1+i*.132,1.21,.71,.04,.52,.08,rubber);
 for(let i=0;i<4;i++){
  for(let j=0;j<25;j++){
   const at=t=>[-1.14+t*1.97,1.49+(.43+.083*i)*Math.sin(t*Math.PI), .48-i*.23];
   pipe(at(j/25),at((j+1)/25),.043,rubber);
  }
 }
 build();
 // Reeving follows the moving head all the way to the trolley.
 const lines=[];
 const steel=new T.MeshBasicMaterial({color:0x0b151c});
 const geo=new T.CylinderGeometry(1,1,1,8);
 for(let side of [-1,1])for(let j of [-1,1])for(let sign of [-1,1]){
  const line=new T.Mesh(geo,steel);
  const start=V(side*3.1+.51*sign,1.5,j*.85);
  const end=V(side*3.1+sign*2.4,52,j*3.22);
  scene.add(line);
  lines.push({line,start,end});
 }
 return (p)=>{
  lift.position.y=6.51+3.37*(1-p);
  lift.rotation.y= .286-.052*(1-p);
  lift.updateMatrixWorld();
  for(let {line,start,end} of lines){
   const a=start.clone().applyMatrix4(lift.matrixWorld);
   const b=end.clone().applyAxisAngle(up,.286).add(V(lift.position.x,0,lift.position.z));
   line.position.lerpVectors(a,b,.5);
   line.scale.set(.034,a.distanceTo(b),.034);
   line.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
  }
 };
}

function gantry(scene,haze){
 const bank=shop(scene),{box,bar,pipe,disc,bulb,glow,build}=bank;
 function flood(x,y,z,scale,angle=0){
  box(x,y,z,1.65*scale,.81*scale,.42*scale,rubber);
  for(let j=-1;j<=1;j++){
   for(let k of [-1,1]){
    box(x+j*.512*scale,y+k*.173*scale,z+.225*scale,.47*scale,.295*scale,.048,[1.7,2.1,2.3],3);
   }
  }
  glow(x,y,z+.29*scale,12*scale,11*scale,.69,.9,1.11);
  glow(x,y,z+.31*scale,28*scale,5*scale,.095,.158,.19);
  haze.add(beam(x,y-.1*scale,z+.26*scale,17*scale,24*scale,angle,[.138,.205,.253]));
  for(let s of [-1,1]){
   bar([x+s*.9*scale,y,z],[x+s*.91*scale,y+1.1*scale,z-.23],.076,.087,iron);
   disc(x+s*.875*scale,y,z+.04,.094*scale,.104,iron);
  }
 }
 for(let side of [-1,1]){
  const near=side===-1;
  let x=near?-12:54;
  for(let z of [-23,-42]){

   const to=x-side*7;
   bar([x,1,z],[to,51,z],2.36,2.54,crane);
   for(let k of [-1,1]){
    bar([x,1,z+k*1.28],[to,51,z+k*1.28],2.7,.16,web);
    bar([x+1.04*k,1,z+1.37],[to+1.04*k,51,z+1.37],.127,.21,crane);
   }
   for(let i=0;i<14;i++){
    box(x-side*(i*3.5+.84)*.14,1.84+i*3.5,z+1.42,2.65,.11,.17,crane);
   }
   box(x,1.8,z,3.2,3.32,4.12,web);
   box(x,3.49,z,3.53,.18,4.39,iron);
   box(x,1.08,z,3.5,.82,6.08,safety,2);
   for(let k=-2;k<=2;k++)disc(x+k*.56,.46,z+2.23,.45,.29,graphite);
   if(!near&&z===-42)continue;
   bar([x,3,z],[near?-1:46,16,z],1.13,1.46,crane);
   for(let k of [-1,1])bar([x,3,z+k*.76],[near?-1:46,16,z+k*.76],1.36,.12,web);
  }

  box(x,15,-32.5,2.09,2.1,22.21,web);
  box(x,2,-32.5,2.65,1.31,23.72,crane);
  bar([x,3,-23],[x-side*2,14,-42],1.21,1.40,crane);
  bar([x,3,-42],[x-side*2,14,-23],1.21,1.40,web);
  box(x,52,-32.5,4,5,114,crane);
  bar([x,53,-14],[x-side*1,80,-29],1.65,1.82,crane);
  bar([x,53,-47],[x-side*1,80,-29],1.65,1.82,crane);
  for(let p of [-84,-62,20])pipe([x-side*1,80,-29],[x,53,p],.087,graphite);
 }
 for(let z of [-23]){
  box(21,16.64,z,64.7,2.19,2.5,crane);
  for(let side of [-1,1]){
   box(21,16.64+side*1.11,z,65.2,.18,2.88,web);
   box(21,16.64+side*1.11,z+1.49,65.2,.095,.07,crane);
  }
  for(let i=0;i<41;i++)box(-11+i*1.35,16.64,z+1.35,.10,2.2,.22,web);
  box(16,15.04,z+1.91,55,.21,1.61,iron);
  for(let i=0;i<65;i++){
   const x=-11+i*.85;
   box(x,15.61,z+2.7,.047,1.1,.046,safety);
   if(i%2===0)bar([x,15,z+2.62],[x,14,z+1.15],.107,.11,graphite);
  }
  for(let i of [15.48,16.14])pipe([-11,i,z+2.7],[43,i,z+2.7],.038,safety);
  for(let k of [0,1,2])pipe([-11,14.8-k*.144,z+1.64],[43,14.8-k*.144,z+1.64],.065,graphite);
 }
 for(const z of [-17,-22,-42]){
  box(21,51,z,55,3.1,2.6,crane);
  box(21,52.7,z,55,.3,3.1,iron);
 }
 box(7.75,53.3,-18,13,1.1,10,graphite);
 for(const x of [4.6,10.9]){
  box(x,51.2,-18,2.1,2.88,6.74,web);
  disc(x,50.4,-18,1.55,7,iron);
 }
 // Braced light bridge and service ladder.
 bar([-12,11,-21],[-1.65,13.95,-10.91],.32,.42,web);
 bar([-10,14.8,-21],[-1.65,13.95,-10.91],.18,.21,crane);
 bar([-3.65,15,-21],[-1.65,13.95,-10.91],.18,.17,graphite);
 for(let j=0;j<=35;j++){
  const x=-10+j*.91;
  box(x,14.9,-20.24,.09,.23,2.17,iron);
  box(x,14.74,-20.24,.152,.047,2.17,iron);
  for(let z of [-19.31,-19.86]){
   pipe([x,14.59,z],[x,14.99,z],.028,zinc);
  }
 }
 for(let i=0;i<6;i++)pipe([-10,14.64,-19.36-i*.09],[22,14.64,-19.36-i*.09],.041,i%2?graphite:rubber);
 for(let j=0;j<10;j++)box(-5+j*2.75,16.91,-21.57,.324,.45,.18,web);
 for(let x of [-1.65,14.5,-7.6])flood(x,14.12,-20.16,1.04,x<0?.32:-.11);
 flood(-1.65,13.9,-10.8,.84,.24);
 
 for(let x of [-8.73,-8.05])pipe([x,3,-19.6],[x,15,-19.6],.048,zinc);
 for(let n=0;n<38;n++){
  pipe([-8.73,3+n*.315,-19.6],[-8.05,3+n*.315,-19.6],.024,zinc);
 }
 for(let i=0;i<5;i++){
  for(let n=0;n<23;n++){
   const at=t=>[-10+16*t,14.88-(1.9+i*.17)*Math.sin(Math.PI*t),-19.8+i*.1];
   pipe(at(n/23),at((n+1)/23),.037,rubber);
  }
 }
 build();
}

function ships(scene,haze){
 const bank=shop(scene),{box,bar,pipe,bulb,build,glow}=bank;
 const palette=[0x405d66,0x973f26,0x6d8b89,0x24535a,0x984328,0x13394c,0x355975,0x824330,0xbba574];
 for(let row=0;row<5;row++){
  for(let k=-5;k<=6;k++){
   if(k>=0&&k<=(row>1?3:1))continue;
   const n=1+Math.floor(rnd()*(k>1?1.85:5));
   for(let i=0;i<n;i++)container(bank,k*12.47+6,2.605*i,-36-row*8,palette[Math.floor(rnd()*palette.length)],row===0&&Math.abs(k)<4);
  }
 }
 for(let i=-2;i<=3;i++){
  const x=56*i+37,z=-185-rnd()*39;
  pipe([x,0,z],[x,25,z],.21,iron);
  box(x,24,z,4,1.2,1,iron);
  for(let k=-2;k<=2;k++)bulb(x+k*.8,24,z+.54,.61,.82,[.25,.36,.44],7);
  haze.add(beam(x,24,z+1,29,29,-.12,[.125,.21,.28]));
 }
 for(let i=0;i<8;i++){
  const x=i*94-244+(i===3?28:0),z=-[369,288,344,399,507,396,346,462][i];
  const c=i%2===0?0x143144:0x282e39;
  for(let s of [-1,1]){
   bar([x+s*15+4,0,z-13],[x+s*9+4,52,z-13],1.39,2,c);
   bar([x+s*15+4,0,z-13],[x+s*9,18,z],1.11,1.47,c);
   bar([x+s*15,0,z],[x+s*9,52,z],2,3,c);
   bar([x+s*15,1,z],[x+s*3,19,z],1.6,2,c);
   bar([x+s*9,52,z],[x,77,z],1.53,2.4,c);
  }
  box(x,19,z,27,2.4,3,c);
  box(x+9,52,z,86,2.6,5,c);
  box(x+13,52,z-13,86,2.3,5,c);
  box(x+29,49.3,z,6,5,7,c);
  box(x-18,46,z,2,9,4,c);
  for(let k=0;k<4;k++)pipe([x-19+k*.64,42,z],[x-17+k*.3,13,z],.12,c);
  for(let k=0;k<3;k++)bulb(x-25+5*k,56,z+2.6,1.6,.53,[.6,.66,.7],6);
  box(x-21,56,z,14,6,5,c);
  for(let j=-1;j<=1;j++)pipe([x,77,z],[x+j*36+9,53,z],.22,c);
  for(let j=0;j<8;j++){
   bulb(x-26+j*10,50.34,z+2,.63,.38,[.88,.57,.27],8.3);
  }
  bulb(x,77,z,.76,.92,[1,.035,.018],13);
  bulb(x+52,53,z,.74,.63,[1,.08,.01],12);
 }
 for(let i=0;i<160;i++){
  const x=(rnd()-.5)*240,z=-112-rnd()*70,h=rnd()*3+2.8;
  box(x,h*.5,z,3+rnd()*9,h,5,iron);
  const c=rnd()>.4?[.78,.35,.081]:[.5,.69,.75];
  bulb(x,h,z+2.6,.13+rnd()*.39,.18,c,3+rnd()*5);
 }
 // Berth lights and service walk.
 for(let i=0;i<13;i++){
  const x=1.2+i*1.82;
  box(x,.525,-59,.054,1.05,.054,zinc);
  if(i%4===1){
   box(x,.78,-58.6,.28,.23,.17,graphite);
   bulb(x,.78,-58.5,.19,.077,[1.1,.392,.04],4.58);
  }
 }
 for(let y of [.55,1.01])pipe([1.2,y,-59],[23.04,y,-59],.032,zinc);
 for(let n=0;n<36;n++){
  let x=rnd()*160,z=-92-rnd()*73;
  const h=1+rnd()*2.4;
  for(let i=0;i<5;i++){
   const tone=rnd()<.29?[.46,.59,.68]:[1.,.501,.133];
   bulb(x+1.28*i,h,z,.248,.187,tone,3+rnd()*3);
  }
 }
 for(let i=0;i<5;i++){
  const x=1.4+14.6*i;
  box(x,.081,-34,.83,.162,.82,graphite);
  pipe([x,.12,-34],[x,.62,-34],.235,0xd78400);
  pipe([x,.52,-34],[x,.68,-34],.352,graphite);
 }
 // Edge of the bay, crash barriers and tie-downs.
 for(let i=0;i<18;i++){
  let x=-5+i*2.45;
  box(x,.19,-59,2.46,.38,.59,i%2?safety:graphite);
  box(x,.11,-58.64,.51,.11,.21,[.78,.41,.07],3);
  if(i%4===0){
   box(x,.64,-55,.35,1.28,.34,safety,2);
   box(x,1.29,-55,.35,.1,.35,graphite);
  }
 }
 build();
}

export function harbour(scene,showRain=true){
 const air=parent(scene);
 const sky=new T.Mesh(new T.SphereGeometry(590,36,18),skyMat);
 sky.renderOrder=-2;
 air.add(sky);if(showRain)air.add(rain(rnd));
 const ground=new T.Mesh(new T.PlaneGeometry(850,850),paving);
 ground.rotation.x=-Math.PI/2;
 scene.add(ground);
 const distant=parent(scene);
 ships(distant,air);
 return {ground,air,distant};
}
export function yard(scene,story,line){
 const {ground,air}=harbour(scene);
 const pivot=parent(scene,3,0,-23,.155);
 gantry(parent(pivot,-3,0,23),parent(pivot,-3,0,23));
 freight(scene,line);
 const feed=billboard(scene,story.gap.items);
 const lower=spreader(scene);
 return {ground,air,lower,feed};
}

export {shop,parent,panel,container,freight,graphite,iron,rubber,zinc,crane,web,safety,V};
