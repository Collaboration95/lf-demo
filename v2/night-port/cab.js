import * as T from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {parent,shop,panel,harbour,freight,graphite,iron,rubber,zinc,safety} from './yard.js';
import {beam} from './light.js';
import {canvas,type,display,shade} from './lettering.js';

function fit(group,camera,scale=.008){
 group.scale.setScalar(scale);
 group.quaternion.copy(camera.quaternion);
 group.position.set(0,0,-540*scale/Math.tan(camera.fov*Math.PI/360)).applyQuaternion(camera.quaternion).add(camera.position);
}
function monitor(group,gap,photo,copy){
 const m=parent(group,-579,217,0,.037);
 const {box,disc,build,bulb}=shop(m);
 box(0,0,-43,673,558,104,0x273d45);
 box(0,0,7,619,507,28,iron);
 box(0,0,19,610,498,13,rubber);
 for(let s of [-1,1]){
  box(0,s*269,-9,682,26,43,graphite);
  box(325*s,0,7,32,524,37,graphite);
  for(let n=-2;n<=2;n++)disc(s*323,n*119,27,5,5,zinc);
  for(let i=0;i<6;i++)box(s*325,98+i*13,27,17,6,3,rubber);
  for(let i=0;i<15;i++)box((i-7)*16,s*266,14,10,8,8,rubber);
  box(0,256*s,12,610,6,8,zinc);
 }
 bulb(-283,-267,18,18,6,[.08,.96,.55],81);
 box(0,288,7,698,17,114,0x324754);
 box(0,281,65,698,12,5,iron);
 build();
 const ctx=canvas(1160,936);
 const mat=display(ctx,true);
 panel(m,0,0,27,580,468,mat);
 return closed=>{
  ctx.fillStyle='#06181c';ctx.fillRect(0,0,1160,936);
  if(closed)ctx.drawImage(photo,108,0,944,708);
  else{
   ctx.strokeStyle='#31605c';ctx.lineWidth=5;
   for(let i of [-1,1])for(let j of [-1,1]){
    let x=580+i*510,y=401+j*329;
    ctx.beginPath();ctx.moveTo(x-i*84,y);ctx.lineTo(x,y);ctx.lineTo(x,y-j*84);ctx.stroke();
   }
   type(ctx,gap.open.time,174,418,812,170,'#82ffc8');
   type(ctx,copy.missing.toUpperCase(),229,583,702,78,'#bdded9');
  }
  shade(ctx,1160,936,.32);
  const band=closed?708:806;
  ctx.fillStyle='#0b2e32';ctx.fillRect(0,band,1160,936-band);
  type(ctx,(closed?copy.next:copy.last).toUpperCase(),closed?33:206,closed?806:904,closed?450:748,66,'#e6fff7');
  if(closed){
   type(ctx,gap.close.time,718,808,410,71,'#81ffc4');
   type(ctx,copy.since.toUpperCase(),33,906,1095,62,'#ffc978');
  }
  ctx.fillStyle='#00272621';
  for(let i=0;i<936;i+=5)ctx.fillRect(0,i,1160,1.6);
  mat.map.needsUpdate=true;
 };
}

function printer(group,copy){
 const printer=parent(group,-561,-312,2,.061);
 const {box,disc,build,bulb}=shop(printer);
 box(0,0,-54,728,536,100,0x233138);
 box(0,175,4,682,109,39,0x152022);
 box(0,168,19,635,95,26,rubber);
 box(0,75,20,663,52,55,graphite);
 box(0,66,46,633,33,24,0x080e0e);
 box(0,83,59,639,10,19,zinc);
 for(let s of [-1,1]){
  box(s*333,-80,5,65,354,63,iron);
  for(let j=0;j<10;j++)box(s*333,-44-j*13,41,46,6,10,rubber);
  for(let y of [61,-18,-197,212])disc(s*340,y,42,6,9,zinc);
 }
 box(-12,60,56,590,9,5,[1,.74,.36],3);
 for(let i=-2;i<=2;i++)bulb(i*108,67,58,102,4,[.95,.61,.27],92);
 build();

 const digits=canvas(1210,172),count=display(digits,true);
 panel(printer,0,168,34,605,86,count);
 const paper=canvas(1210,696),mat=display(paper,true);
 const curve=new T.PlaneGeometry(605,348,1,32),p=curve.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,31*Math.sin(i/65*Math.PI)+i/65*37);
 const receipt=new T.Mesh(curve,mat);
 receipt.position.set(0,-118,51);
 printer.add(receipt);
 return n=>{
  digits.fillStyle='#161e1f';digits.fillRect(0,0,1210,172);
  type(digits,copy.count.toUpperCase(),44,127,741,89,'#e7e3ce');
  digits.shadowColor='#fe6215';digits.shadowBlur=37;
  type(digits,String(n),n<10?983:847,150,n<10?155:315,132,'#ffb144');
  digits.shadowBlur=0;
  count.map.needsUpdate=true;
  const lit=paper.createLinearGradient(0,0,0,696);
  for(const [s,c] of [[0,'#977349'],[.11,'#fff6d2'],[.8,'#f0e1c0'],[1,'#b79d80']])lit.addColorStop(s,c);
  paper.fillStyle=lit;paper.fillRect(0,0,1210,696);
  for(let side of [18,1192]){
   for(let j=0;j<16;j++){paper.beginPath();paper.arc(side,j*44+19,10,0,2*Math.PI);paper.fillStyle='#273032';paper.fill()}
  }
  for(let j=0;j<3;j++){
   const row=copy.rows[n-1-j];
   if(!row)break;
   const y=122+j*113;
   paper.fillStyle='#50281b47';paper.fillRect(48,y+27,1112,3);
   const ink='#131919';
   type(paper,row.time,57,y,272,58,ink);
   type(paper,row.why,371,y-5,Math.min(402,row.why.length*36),53,ink);
   type(paper,row.state,835,y-5,316,53,'#005b42');
  }
  mat.map.needsUpdate=true;
 };
}

function drips(root,seed=874){
 const ctx=canvas(2880,1620);
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 for(let n=0;n<4500;n++){
  const x=rand()*2880,y=rand()*1620,r=1.2+rand()**5*7;
  if(x>1090 && x<2700 && y<395)continue;
  const d=Math.hypot(x-2120,y-1700);
  if(x>995&&d<1300&&d>340&&rand()<.973)continue;
  ctx.save();ctx.translate(x,y);ctx.rotate(.14);
  ctx.scale(r,r*(1+rand()**2*1.46));
  const g=ctx.createLinearGradient(0,-1,0,1);
  g.addColorStop(0,'#c5f1ffb0');g.addColorStop(.18,'#00101c82');g.addColorStop(.73,'#01223a26');g.addColorStop(1,'#daf8ffa0');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,2*Math.PI);ctx.fill();
  ctx.restore();
 }
 const mat=display(ctx);mat.transparent=true;mat.depthWrite=false;
 const glass=panel(root,0,0,-119,2190,1232,mat);glass.renderOrder=7;
}

function glass(group,check,copy){
 const {box,bar,pipe,disc,bulb,build}=shop(group);
 box(-641,0,-102,806,1302,78,0x2b3d47);
 box(-243,0,-66,61,1290,89,iron);
 box(-210,0,-89,44,1302,86,rubber);
 for(let j=0;j<12;j++)disc(-234,-546+j*98,-18,6,14,zinc);
 for(let i=0;i<6;i++)pipe([-208-i*6,588,-22],[-208-i*6,-509,-22],4,i===2?safety:rubber);
 box(264,-489,-38,1490,148,100,0x15242b);
 box(354,-399,-79,1410,41,89,iron);
 box(354,-381,-99,1440,13,67,rubber);
 const replay=canvas(1980,172);
 replay.fillStyle='#191d1d';replay.fillRect(0,0,1980,172);
 type(replay,check.time,30,124,379,85,'#ffbb63');
 type(replay,copy.check.toUpperCase(),452,119,366,74,'#f0eee2');
 type(replay,copy.empty.toUpperCase(),873,119,638,74,'#ffbd6d');
 type(replay,copy.confidence.toUpperCase(),1565,119,380,74,'#ffbd6d');
 box(354,243,12,1046,106,34,iron);
 panel(group,354,243,31,1026,89,display(replay));
 bar([1037,594,-101],[899,-491,-101],97,97,iron);
 bar([986,594,-93],[848,-491,-93],28,85,rubber);
 for(let j=0;j<9;j++)disc(909+j*13,-399+j*102,-53,6,14,zinc);
 box(378,553,-65,1330,49,89,rubber);
 build();
 drips(group);
 const wiper=parent(group,745,-413,-61);
 const w=shop(wiper);
 w.disc(0,0,0,45,47,graphite);
 w.disc(0,0,32,24,24,zinc);
 for(let s of [-1,1])w.bar([0,s*11,0],[-482,s*7+99,0],10,8,graphite);
 w.disc(-485,99,0,13,29,iron);
 for(let i of [-1,1])w.bar([-485,98,-2],[-485+i*212,71,-2],8,15,iron);
 w.bar([-886,61,-17],[-104,61,-17],16,17,rubber);
 w.bar([-885,70,-19],[-104,70,-19],3,10,zinc);
 w.build();
 return wiper;
}

// The board in the shared CAD is a solid envelope. Fit a matte housing,
// a folded metal shoe and a short strain-relieved lead in gripper space.
export function wrist(arm){
 const smooth=new Set();
 arm.group.traverse(o=>{
  if(o.userData.role!=='shell'||smooth.has(o.geometry))return;
  smooth.add(o.geometry);
  toCreasedNormals(o.geometry,Math.PI*.31);
 });
 const mount=arm.links.wrist_camera_board_link;
 mount.children[0].visible=false;
 const b=shop(mount);
 b.box(0,0,-.003,.029,.032,.013,0x162027);
 b.box(0,0,.004,.03,.033,.002,graphite);
 b.box(0,0,.006,.028,.031,.002,rubber);
 for(let s of [-1,1]){
  b.box(.015*s,.006,-.004,.002,.023,.014,iron);
  b.box(.015*s,.017,-.012,.002,.003,.019,zinc);
 }
 for(let i=-2;i<=2;i++)b.box(.003*i,0,-.010,.0014,.024,.002,graphite);
 b.box(-.008,.017,-.004,.008,.006,.007,rubber);
 b.box(-.008,.021,-.004,.004,.005,.004,zinc);
 b.build();
 const loop=new T.CatmullRomCurve3([
  [-.005,.054,.015],[-.012,.061,.035],[-.022,.057,.051],[-.029,.033,.051],
  [-.025,.014,.038],[-.018,.004,.025]
 ].map(p=>new T.Vector3(...p)));
 const wire=new T.Mesh(new T.TubeGeometry(loop,28,.0018,8,false),arm.materials.servo);
 arm.links.gripper_link.add(wire);
}

export function cab(scene,camera,{gap},{arm,photo},copy){
 const {ground,air,distant}=harbour(scene);
 distant.position.x=-6;
 camera.position.set(0,8.53,0);
 camera.rotation.x=.012;
 const rig=parent(scene,15.4,.39,-25,-1.01);
 rig.scale.setScalar(47.5);

 rig.add(arm.group);
 const yard=shop(scene);
 yard.box(15.3,.174,-25,4.8,.348,5.9,graphite);
 for(let s of [-1,1]){
  yard.box(15.3,.35,-25+s*2.7,4.77,.11,.27,safety,2);
  for(let n=0;n<5;n++)yard.disc(13.3+n,.24,-21.96,.067,.22,iron);
 }
 for(let x of [-4,24]){
  yard.pipe([x,0,-31],[x,15,-31],.19,iron);
  yard.box(x,14.76,-31,3,.83,.54,graphite);
  for(let i=-2;i<=2;i++)yard.bulb(x+i*.56,14.76,-30.667,.5,.56,[1,1.4,1.7],6);
  air.add(beam(x,14.6,-30.5,19,18,x<0?.42:-.69,[.28,.39,.53]));
 }
 yard.build();
 const line=copy.lines;
 const heading=freight(scene,[[line[0],2680,197],[line[1],1950,198]],4.17,12.42,-13.55,0,0x25465a);
 heading.scale.set(.96,.76,.82);
 const interior=parent(scene);
 fit(interior,camera);
 const wiper=glass(interior,gap.check,copy);
 const screen=monitor(interior,gap,photo,copy);
 const print=printer(interior,copy);
 let old=-1,shown=null;
 return {ground,air,interior,duration:13200,label:[...line,gap.check.time,copy.check,copy.empty,copy.confidence].join(' '),
  pose(u){
   const step=T.MathUtils.clamp((u-.085)/.878*gap.items.length,0,gap.items.length);
   const n=Math.floor(step);
   const a=gap.items[Math.max(0,n-1)],b=gap.items[Math.min(n,gap.items.length-1)];
   const t=T.MathUtils.smoothstep(step-n,.16,1);
   arm.pose(a.joints.map((v,i)=>T.MathUtils.lerp(v,b.joints[i],t)),T.MathUtils.lerp(a.jaw,b.jaw,t));
   // Travel with the final lift, after the last low search has cleared the jamb.
   const push=T.MathUtils.smoothstep(u,.945,1);
   camera.position.set(4.02*push,8.53,-3.05*push);
   heading.position.set(4.17+camera.position.x,12.42,-13.55+camera.position.z);
   fit(interior,camera);
   if(n!==old){print(n);old=n}
   if(shown!==(u===1)){shown=u===1;screen(shown)}
   wiper.rotation.z=-.024-.92*Math.pow(Math.max(0,Math.sin(Math.min(1,u*12)*Math.PI)),6);
  }
 };
}
