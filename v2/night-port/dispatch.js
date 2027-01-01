import * as T from 'three';
import {canvas,type,display} from './lettering.js';
import {uniforms} from './light.js';

// The yard plan uses a survey grid, with height above the road in the third axis.
const asphalt='#192932',white='#eef9f7',amber='#ffab18';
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

function terminal(w,h,paint,roof,logo){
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
 if(logo){
  box(25,57,118,118,'#fff');
  c.drawImage(logo,25,57,118,118);
 }
 for(let n=14;n<w-13;n+=27)for(let y of [4,h-5]){
  box(n-1,y-1,3,4,'#101f23');box(n-1,y-1,3,1.5,'#e9f7ec');
 }
 return c;
}

function tarmac(){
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
 road('M135 294 H1675');
 road('M917 383 V472 Q917 534 855 534 H359 Q281 534 281 609 V744');
 road('M385 775 H990 Q1054 775 1054 711 V357',amber);
 road('M1218 379 V934');
 road('M1660 350 V585');
 for(let x of [404,798,1401])arrow(x,294,0);
 for(let [x,y,angle] of [[917,467,1.57],[741,534,Math.PI],[454,534,Math.PI],[281,612,1.57],[1218,477,1.57],[1218,707,1.57],[1660,549,1.57]])arrow(x,y,angle);
 for(let [x,y,angle] of [[611,775,0],[971,775,0],[1054,623,-1.57],[1054,474,-1.57]])arrow(x,y,angle,amber);
 function stack(x,y,n,m,rotation=0){
  c.save();c.translate(x,y);c.rotate(rotation);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const X=i*122,Y=j*29;
   box(X-2,Y-2,116,28,'#b2c2bd5d');box(X-1,Y-1,114,26,'#061822');
   if(rand()>.12)trailer(X,Y,112,24,rows[Math.floor(rand()*rows.length)]);
  }
  c.restore();
 }
 stack(-34,-49,18,5);
 stack(-44,915,8,7);
 stack(17,451,2,5,0);stack(-67,596,2,2);
 stack(401,372,3,3);stack(460,123,2,1);
 stack(1467,436,1,5);stack(1732,447,2,5);
 stack(1422,714,5,2);
 stack(1144,1054,8,3);
 for(let x of [107,694,1430,1840]){
  for(let y of [113,895]){
   if(y===895&&x>1100)continue;
   shadow(x-46,y,92,6,16,6);box(x-53,y-4,106,8,'#111d27');
   for(let j=-2;j<=2;j++)box(x+j*20-7,y-7,14,14,'#6e8082');
   lamp(x-29,y);lamp(x+29,y);
  }
 }
 for(let i=0;i<5;i++){
  const x=71+i*112;
  box(x,874,98,18,'#89652266');
  for(let j=0;j<9;j++)line('M'+(x+13+j*10)+' 874l-16 18','#df9e32',4);
 }
 for(let [x,y,r] of [[719,112,326],[1700,670,361],[141,887,281],[816,872,241],[1300,306,242],[240,322,300],[926,490,214]]){
  pool(x,y,r,'#569bb043');pool(x,y,r*.66,'#98ecff30',.21);
 }
 for(let [x,y] of [[417,470],[1366,557],[948,919],[1878,161],[114,470],[577,875],[1743,108]]){
  pool(x,y,224,'#ff730623');lamp(x,y,true);
 }
 for(let [x,y,w,h] of [[57,206,244,176],[459,206,234,176],[861,176,434,236],[1464,196,386,196],[74,650,421,174],[1133,790,700,214]]){
  shadow(x-10,y-8,w+15,h+23,55,13);
  box(x-16,y-8,w+32,h+25,'#19222b');
  for(let i=4;i<w;i+=31){
   box(x+i,y+h,19,29,'#545958');box(x+i,y+h+4,17,21,'#0c1a1d');
  }
  for(let i of [x-19,x+w+19])for(let j of [y+22,y+h-21]){
   if(x===74 && i>x && j<y+h*.5)continue;
   box(i-4,j-12,8,24,'#8fa2a2');
   pool(i,j,38,'#40b5ff99',.69);box(i-2,j-9,4,18,'#adf1ff');
  }
 }
 type(c,'ONE NEXT STEP',1454,680,413,66,'#f2efd8');
 type(c,'SCORE',671,639,197,44,'#ffb331');
 type(c,'MOVES PER LOOK',552,705,438,47,'#ffd28a');
 // Long-mast shadows run across the outer parking aprons.
 for(let [x,y,rot] of [[286,118,-.2],[755,933,.3],[1414,102,.16],[1056,946,-.38],[1872,769,-.05]]){
  c.save();c.translate(x,y);c.rotate(rot);
  line('M0 0 l-173 28','#040b11a3',7);
  line('M-176 5 l8 49','#030b108a',12);
  pool(54,-12,207,'#db79243b');pool(45,7,150,'#529fbe30');
  box(-4,-20,10,40,'#1f2628');
  for(let i=-2;i<=2;i++){box(-3,i*8-3,9,6,'#8b9a99')}
  lamp(6,0,y>700);c.restore();
 }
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
export function dispatch(scene,camera,story,{logo}){
 const z=540/Math.tan(16*Math.PI/180);
 camera.fov=32;camera.updateProjectionMatrix();
 camera.position.z=z*scale;
 const plan=new T.Group();plan.scale.setScalar(scale);scene.add(plan);
 const locate=(mesh,x,y,h)=>mesh.position.set(x-960,540-y,h);
 function slab(ctx,x,y,h,lit=false,logo=false){
  const mat=display(ctx);
  if(h>30){
   mat.customProgramCacheKey=()=>logo?"marked":"roof";
   mat.onBeforeCompile=s=>{
    s.uniforms.noiseTex=uniforms.noiseTex;
    s.fragmentShader='uniform sampler2D noiseTex;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 c=diffuseColor.rgb;
     vec2 q=vMapUv;
     float g=texture2D(noiseTex,q*1.86).r;
     float light=.59+.32*g+.57*pow(max(0.,1.-distance((q-.5)*vec2(1.,.54),vec2(.32,.18))),3.);
     diffuseColor.rgb=mix(c*light,c,smoothstep(.48,.86,max(max(c.r,c.g),c.b)));`);
    if(logo)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 l=q*vec2(434.,236.);
     bool ink=l.x>25.&&l.x<143.&&l.y>61.&&l.y<179.;
     gl_FragColor=ink?vec4(c,.4):vec4(outgoingLight,1.);`);

   };
  }
  if(lit){mat.transparent=true;mat.depthWrite=false}
  const mesh=new T.Mesh(new T.PlaneGeometry(ctx.canvas.width/2,ctx.canvas.height/2),mat);
  plan.add(mesh);locate(mesh,x,y,h);
  return mesh;
 }
 const surface=slab(tarmac(),960,540,0);
 surface.material.onBeforeCompile=s=>{
  s.uniforms.noiseTex=uniforms.noiseTex;
  s.fragmentShader='uniform sampler2D noiseTex;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 q=vMapUv*vec2(1.8,1.);
  vec4 g=texture2D(noiseTex,q*3.);
  vec4 n=texture2D(noiseTex,q*.177);
  diffuseColor.rgb*=.67+.36*g.x+.23*n.g+.17*(texture2D(noiseTex,q*.041).r-.5);
  diffuseColor.rgb+=.06*(g.y-.5);`);
 };
 const tints=['#385466','#a44725','#225e77','#17736c','#ad451e','#32596c'];
 const buildings=[
  [179,294,244,176,[['LOGS',122,88,173,66]]],
  [576,294,234,176,[['MY REPLAY',117,88,215,51]]],
  [1078,294,434,236,[['LOCAL',223,83,134,43],['LANGFUSE',280,150,256,59]],logo],
  [1657,294,386,196,[['MY AI WATCHER',193,98,343,54]]],
  [284,737,421,174,[['MY COUNTER',210,66,321,48],['MOVES BETWEEN PICTURES',211,119,356,28]]],
  [1483,897,700,214,[['LANGFUSE EXPERIMENT',350,77,540,51],['SAME WATCHER, SAME MOMENTS, DIFFERENT INPUTS',350,144,638,30]]]
 ];
 buildings.forEach(([x,y,w,h,roof,mark],i)=>{
  const height=i===2?67:43;
  const wall=new T.Mesh(new T.BoxGeometry(w,h,height),new T.MeshBasicMaterial({color:0x474e51}));
  locate(wall,x,y,height/2);plan.add(wall);
  slab(terminal(w,h,tints[i],roof,mark),x,y,height+.1,false,!!mark);
 });
 const trucks=[];
 const ivory=lorry(false),gold=lorry(true);
 function truck(x,y,angle,length,special=false){
   const t=slab(special?gold:ivory,x,y,11,true);
   t.scale.setScalar(special?.57:.446);
   t.rotation.z=-angle;
   trucks.push(u=>locate(t,x-Math.cos(angle)*length*(1-u),y-Math.sin(angle)*length*(1-u),11));
 }
 for(let x of [342,735,1340])truck(x,294,0,112);
 truck(564,534,Math.PI,232);truck(1660,467,Math.PI/2,124);truck(1218,590,Math.PI/2,194);
 truck(833,775,0,363,true);
 return {
  duration:1590,
  label:'My code replays the logs into local Langfuse. My counter writes back a score, moves per look. My AI watcher gives one next step. The Langfuse experiment gives the same watcher different inputs at the same moments.',
  pose(u){
   const t=T.MathUtils.smoothstep(u,0,1);
   for(let truck of trucks)truck(t);
   camera.position.z=z*scale*(.85+.15*t);
   camera.position.x=-21*(1-t);
  }
 };
}
