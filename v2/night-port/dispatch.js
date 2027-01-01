import * as T from 'three';
import {canvas,type,display} from './lettering.js';
import {uniforms} from './light.js';

// The yard plan uses a survey grid, with height above the road in the third axis.
const asphalt='#213440',white='#eef9f7',amber='#ffab18';
const scale=.016;
const rows=['#93472d','#1b404c','#236068','#32444d','#6e8e8b','#a05133','#493e36','#8b331d','#364e60'];
function artist(ctx){
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function pool(x,y,r,c,o=1){
  ctx.save();ctx.translate(x,y);ctx.scale(1,o);
  const g=ctx.createRadialGradient(0,0,.1,0,0,r);
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');box(-r,-r,r*2,r*2,g);ctx.restore();
 }
 function line(path,color,w,dashes=[]){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dashes);
  ctx.stroke(new Path2D(path));ctx.setLineDash([]);
 }
 function lamp(x,y,warm=false){
  ctx.save();ctx.globalCompositeOperation='lighter';
  pool(x,y,99,warm?'#fb5c083b':'#3182bc44');
  pool(x,y,35,warm?'#fe720898':'#2493d994');
  pool(x,y,19,warm?'#ff961dff':'#5de2ffff',.58);
  pool(x,y,48,warm?'#fa7b3f8a':'#69c4fe97',.07);
  box(x-4,y-2,8,4,'#ffefd9');ctx.restore();
 }
 function shadow(x,y,w,h,reach=25,blur=9){
  ctx.save();ctx.shadowColor='#000b';ctx.shadowBlur=blur*2;
  ctx.shadowOffsetY=reach*.82;ctx.shadowOffsetX=-reach;
  box(x,y,w,h,'#071014');ctx.restore();
 }
 function rib(x,y,w,h,c,bay=8){
  box(x,y,w,h,c);
  for(let i=3;i<w-2;i+=bay){
   box(x+i,y+1,1,h-2,'#010a123f');
   box(x+i+2,y+1,1.3,h-2,'#ccf3fb30');
  }
  box(x,y,w,1.5,'#e0f9ff53');
  box(x,y+h-2,w,2,'#0007118a');
  for(let i of [2,w-5])box(x+i,y+1,2.6,h-3,'#a5c6d14d');
 }
 function trailer(x,y,w,h,color){
  shadow(x,y,w,h,9,4);
  rib(x,y,w,h,color,4.6);
  for(let k of [1,w-3])for(let j of [1,h-3])box(x+k,y+j,2,2,'#d4cbaa');
 }
 return {box,pool,line,lamp,shadow,rib,trailer};
}

function terminal(w,h,paint,roof){
 const c=canvas(w*2,h*2);
 c.scale(2,2);
 const {box,rib,pool}=artist(c);
 rib(0,0,w,h,paint,8);
 for(let i=4;i<h;i+=34){
  box(6,i,w-12,1,'#1b16193f');box(6,i+1,w-12,1,'#dddddd29');
 }
 box(3,h/2-2,w-6,5,'#05121943');box(3,h/2-4,w-6,2,'#bbd7d6a2');
 pool(w*.65,-15,w*.45,'#81cded47');pool(w*.16,h,w*.45,'#ff99522d');
 const g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'#00081891');g.addColorStop(.38,'#01142240');
 g.addColorStop(.5,'#03030d65');g.addColorStop(.506,'#dceafa07');g.addColorStop(1,'#00102091');
 box(0,0,w,h,g);
 for(let s of [0,h-9]){
  box(0,s,w,9,'#18252a');box(0,s,w,2,'#92abb0');
  for(let i=0;i<w;i+=19)box(i,s+1,2,6,'#54717a');
 }
 for(let i of [8,w-65]){
  for(let j of [13,h-30]){
   box(i,j+2,57,17,'#0e1f29');
   rib(i+2,j,53,15,'#5f777e',4);
   box(i+5,j+4,47,8,'#1b2933');
   for(let k=0;k<9;k++)box(i+6+k*5,j+4,1,8,'#b2bcb5');
  }
 }
 // Recessed edge strips keep the roof lettering outside the light pools.
 for(let j of [5,h-5])for(let i=88;i<w-70;i+=153){
  pool(i,j,39,paint==='#ad451e'?'#ff8a2280':'#63caff73',.42);
  box(i-9,j-1.5,18,3,paint==='#ad451e'?'#ffca77':'#98e7ff');
 }
 for(const [word,x,y,a,b,color=white] of roof){
  c.shadowBlur=7;c.shadowOffsetY=3;c.shadowColor='#000b';
  c.letterSpacing='4px';
  type(c,word,x-a/2,y+b/2,a,b,color);c.shadowBlur=c.shadowOffsetY=0;
 }

 for(let n=14;n<w-13;n+=27)for(let y of [4,h-5]){
  box(n-1,y-1,3,4,'#101f23');box(n-1,y-1,3,1.5,'#e9f7ec');
 }
 return c;
}

function tarmac(copy){
 const c=canvas(4032,2352);c.scale(2,2);c.translate(48,48);
 const {box,line,shadow,trailer,lamp,pool}=artist(c);
 let seed=92;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 box(-48,-48,2016,1176,asphalt);
 for(let x=-74;x<2000;x+=77)for(let y=-69;y<1140;y+=102){
  box(x,y,76,101,rand()>.5?'#6287940d':'#09131c25');
  box(x,y,76,1,'#020f13ae');box(x,y,1,101,'#020f13bb');
  if(rand()>.84)line('M'+(x+14)+' '+y+'l17 8 -4 7 12 10 5 -1 2 6','#020e1659',1.1);
 }
 for(let i=0;i<6300;i++){
  let x=rand()*1960,y=rand()*1110;
  box(x,y,rand()**3*19+1,rand()**3*4+.7,rand()>.4?'#76b2be0c':'#0000001d');
 }
 function road(path,color=white){
  c.lineJoin='round';
  line(path,'#060e13',91);
  line(path,'#2c3a40',84);
  line(path,'#e4e8ca99',74);line(path,'#192831',69);
  line(path,'#0a161d93',25);line(path,'#20323ac4',16);
  line(path,color===white?'#ecfaffac':'#ff9f00',color===white?4:7,color===white?[19,11]:[]);
 }
 function arrow(x,y,angle,color=white){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle=color;
  c.fill(new Path2D('M-22 -6 H-3 V-19 L25 0 -3 19 V6 H-22 Z'));
  c.restore();
 }
 function stack(x,y,n,m){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const X=x+i*122,Y=y+j*29;
   box(X-2,Y-2,116,28,'#b2c2bd5d');box(X-1,Y-1,114,26,'#061822');
   if(rand()>.11)trailer(X,Y,112,24,rows[Math.floor(rand()*rows.length)]);
  }
 }
 stack(-16,-41,17,3);stack(-91,1018,18,4);
 stack(-15,770,2,8);stack(464,234,2,3);stack(455,643,2,4);
 stack(1483,208,4,2);stack(1485,713,4,3);
 for(let [x,y,r] of [[533,113,316],[1700,670,361],[141,887,281],[816,872,241],[1300,306,242],[240,322,300],[926,490,214]]){
  pool(x,y,r,'#569bb043');pool(x,y,r*.66,'#98ecff30',.21);
 }
 for(let [x,y,rot] of [[333,194,-.2],[758,1028,.3],[1414,137,.16],[1872,769,-.05],[241,853,.04],[716,698,.15]]){
  c.save();c.translate(x,y);c.rotate(rot);
  line('M0 0 l-173 28','#040b11a3',7);
  line('M-176 5 l8 49','#030b108a',12);
  pool(54,-12,207,'#db79243b');pool(45,7,150,'#529fbe30');
  box(-4,-20,10,40,'#1f2628');
  for(let i=-2;i<=2;i++)box(-3,i*8-3,9,6,'#8b9a99');
  lamp(6,0,y>700);c.restore();
 }
 for(let [x,y,w,h] of [[139,49,1642,129],[425,346,247,262],[806,221,571,498],[1520,291,347,196],[279,799,413,178],[1393,827,476,158]]){
  shadow(x-9,y-8,w+12,h+16,36,13);
  box(x-13,y-8,w+26,h+21,'#19222b');
  for(let i=4;i<w;i+=31){
   box(x+i,y+h,19,23,'#545958');box(x+i,y+h+4,17,15,'#0c1a1d');
  }
 }
 for(let i=0;i<copy.sources.length;i++){
  const y=273+102*i;
  road('M-52 '+y+' H310 Q386 '+y+' 386 '+(y+(477-y)*.5)+' T468 477');
 }
 road('M644 477 H850');
 road('M1365 386 H1580');
 road('M1695 439 V596');
 road('M865 697 V833 H638');
 road('M635 944 H1105 Q1149 944 1149 900 V683',amber);
 road('M1310 698 V898 H1482');
 arrow(753,477,0);arrow(1450,386,0);arrow(1695,563,Math.PI/2);
 arrow(780,833,Math.PI);arrow(865,771,Math.PI*.5);
 arrow(784,944,0,amber);arrow(1091,944,0,amber);arrow(1149,785,-Math.PI/2,amber);
 arrow(1310,790,Math.PI*.5);arrow(1358,898,0);
 for(let [x,y] of [[131,126],[1795,126],[715,310],[237,779],[1445,704],[1883,612],[1018,1010]]){
  pool(x,y,155,'#ff730621');lamp(x,y,true);
 }
 for(let [x,y] of [[519,193],[740,615],[1420,281],[159,1004],[1451,999],[44,211],[1820,203]])lamp(x,y);
 function paint(s,x,y,w,h,color=white){
  c.shadowColor='#000811';c.shadowBlur=9;c.shadowOffsetY=3;
  type(c,s.toUpperCase(),x,y,w,h,color);c.shadowBlur=c.shadowOffsetY=0;
 }
 copy.sources.forEach((s,i)=>{
  const y=273+102*i;
  box(19,y-34,237,68,'#0e2028');
  box(23,y-32,4,64,'#96e1d6');
  paint(s,42,y+17,[173,173,182,193,162][i],33);
 });
 box(1445,604,452,84,'#0b1a22');box(1445,604,5,84,'#96e1d6');
 paint(copy.advice,1473,670,396,54,'#fff2d5');
 copy.score.forEach((s,i)=>paint(s,916,822+i*43,175,34,'#ffc15a'));
 return c;
}
function lorry(orange){
 const c=canvas(604,248);
 c.scale(4,4);c.translate(53,31);
 const {box,shadow,rib,pool}=artist(c);
 pool(35,0,63,orange?'#ff790778':'#9ccff938',.55);
 shadow(-45,-10,87,20,6,3);
 box(-45,-10,87,20,'#0a1013');
 rib(-45,-10,62,20,orange?'#ff9c0c':'#afc7c7',3);
 box(-45,-9,62,1,'#ffeecc');box(-45,9,62,1,'#8b9298');
 box(21,-10,21,20,orange?'#ffab08':'#eee8cf');
 box(31,-9,8,18,'#172b35');box(29,-7,5,14,orange?'#ffb825':'#a1bdc2');
 for(let i of [-1,1]){
  box(27,12*i-1,8,2,'#b4c2bd');
  pool(-45,7*i,12,'#ff2704bf');box(-45,7*i-2,2,4,'#ff3e11');
  c.save();c.globalCompositeOperation='lighter';
  pool(42,7*i,18,orange?'#ff9f04ff':'#89d8ffff');
  pool(57,7*i,31,orange?'#ff900880':'#9addff55',.38);c.restore();
  box(40,7*i-2,4,4,'#fff');
 }
 return c;
}
// Rail-mounted Docker loads, viewed from directly above.
function load(name,paint){
 const c=canvas(1040,302);c.scale(4,4);
 const {rib,box}=artist(c);
 rib(0,0,260,75,paint,8);
 const g=c.createLinearGradient(0,0,0,75);
 g.addColorStop(0,'#00122099');g.addColorStop(.49,'#0817232b');g.addColorStop(1,'#01111b84');
 box(0,0,260,75,g);
 for(let x of [2,249])for(let y of [2,66]){
  box(x,y,9,7,'#abb6ac');box(x+2,y+2,5,3,'#172a37');
 }
 c.shadowColor='#031622';c.shadowBlur=10;c.shadowOffsetY=4;
 const w=Math.min(231,17*name.length);
 type(c,name,130-w/2,50,w,30,white);
 return c;
}

export function dispatch(scene,camera,story,{logo},copy){
 const z=4100;
 camera.fov=2*Math.atan(540/z)*180/Math.PI;camera.updateProjectionMatrix();
 camera.position.z=z*scale;
 const plan=new T.Group();plan.scale.setScalar(scale);scene.add(plan);
 const locate=(mesh,x,y,h)=>mesh.position.set(x-960,540-y,h);
 function slab(ctx,x,y,w,h,level,lit=false){
  const mat=display(ctx);
  if(lit){mat.transparent=true;mat.depthWrite=false}
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  plan.add(mesh);locate(mesh,x,y,level);
  return mesh;
 }
 const surface=slab(tarmac(copy),960,540,2016,1176,0);
 surface.material.onBeforeCompile=s=>{
  s.uniforms.noiseTex=uniforms.noiseTex;
  s.fragmentShader='uniform sampler2D noiseTex;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 q=vMapUv*vec2(1.8,1.);
  vec4 g=texture2D(noiseTex,q*3.);
  vec4 n=texture2D(noiseTex,q*.177);
  vec3 painted=diffuseColor.rgb;
  diffuseColor.rgb*=.68+.34*g.x+.24*n.g+.14*(texture2D(noiseTex,q*.041).r-.5);
  diffuseColor.rgb+=.06*(g.y-.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,painted,smoothstep(.52,.86,painted.r));`);
 };
 function building(x,y,w,h,color,roof){
  const depth=33;
  const wall=new T.Mesh(new T.BoxGeometry(w,h,depth),new T.MeshBasicMaterial({color:0x41494f}));
  locate(wall,x,y,depth/2);plan.add(wall);
  slab(terminal(w,h,color,roof),x,y,w,h,depth+.1);
 }
 const cap=s=>s.toUpperCase();
 building(960,113,1642,129,'#265067',[[cap(copy.line),823,66,1440,66]]);
 building(549,477,247,262,'#a64c22',[
  [cap(copy.replay),123,73,206,44],[cap(copy.timing),123,138,195,28],
  [cap(copy.steps),123,193,196,32,'#fff7be']]);
 building(1091,470,571,498,'#1f4759',[
  [cap(copy.product),225,74,242,50],[cap(copy.docker),452,74,180,38,'#8affe0'],
  [copy.host,284,149,415,52,'#affff0'],[copy.start,286,457,290,34]]);
 const mark=canvas(320,320);mark.fillStyle='white';mark.fillRect(0,0,320,320);
 mark.drawImage(logo,0,0,320,320);
 const icon=slab(mark,863,298,72,72,34);
 icon.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.4);')};
 const colors=['#127861','#166988','#9b4627','#266296','#986026','#387862'];
 copy.containers.forEach((s,i)=>{
  const x=957+268*(i%2),y=454+79*Math.floor(i/2);
  const steel=new T.Mesh(new T.BoxGeometry(262,76,25),new T.MeshBasicMaterial({color:0x151f21}));
  locate(steel,x,y,46);plan.add(steel);
  slab(load(s,colors[i]),x,y,260,72,59);
 });
 building(1694,389,347,196,'#127066',[[cap(copy.watcher),173,99,285,51]]);
 building(485,888,413,178,'#ad451e',[
  [cap(copy.counter),207,62,300,46],[cap(copy.measure),207,122,290,33]]);
 building(1631,913,476,196,'#27546a',[
  [cap(copy.experiments),238,57,318,46],...copy.compare.map((s,i)=>[cap(s),238,112+i*47,[305,362][i],33])]);
 const trucks=[];
 const ivory=lorry(false),gold=lorry(true);
 function truck(x,y,angle,length,special=false){
   const m=slab(special?gold:ivory,x,y,151,62,11,true);
   m.rotation.z=-angle;
   trucks.push(u=>locate(m,x-Math.cos(angle)*length*(1-u),y-Math.sin(angle)*length*(1-u),11));
 }
 copy.sources.forEach((s,i)=>truck(334,273+i*102,0,271+i*18));
 truck(954,944,0,309,true);
 return {duration:1590,label:[copy.line,...copy.sources,copy.replay,copy.docker,copy.host,...copy.containers,copy.counter,copy.measure,...copy.score,copy.watcher,copy.advice,copy.experiments,...copy.compare].join(' '),
  pose(u){
   const t=T.MathUtils.smoothstep(u,0,1);
   for(const move of trucks)move(t);
   camera.position.z=z*scale*(.82+.18*t);
   camera.position.x=-5.16*(1-t);
  }};
}
