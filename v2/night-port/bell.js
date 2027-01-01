import * as T from 'three';
import {parent,shop,panel,harbour,freight,graphite,iron,rubber,zinc,crane,safety} from './yard.js';
import {post} from './post.js';
import {canvas,type,display} from './lettering.js';
import {uniforms} from './light.js';

// Turned bronze. Broad reflections of the horizon, a strip lamp, a sodium
// flood and the uprights in the metal give the bell its outline.
function bronze(){
 return new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,vertexShader:`
  varying vec3 W,N,P;
  void main(){
   P=position;
   W=(modelMatrix*vec4(position,1.)).xyz;
   N=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
  }`,fragmentShader:`
  varying vec3 W,N,P;
  uniform sampler2D noiseTex;
  float gauss(float x,float w){return exp(-x*x/(w*w));}
  void main(){
   vec2 uv=vec2(atan(P.z,P.x),P.y);
   vec4 fine=texture2D(noiseTex,uv*.79);
   vec4 grit=texture2D(noiseTex,uv*.126);
   vec4 wear=texture2D(noiseTex,uv*vec2(.31,.018));
   float tarnish=smoothstep(.51,.89,fine.r*.28+grit.r*.37+wear.g*.35);
   vec3 n=normalize(N+.034*(fine.rgb-.5)+.045*(grit.brg-.5)+.019*(wear.rgb-.5));
   vec3 v=normalize(cameraPosition-W);
   vec3 r=reflect(-v,n);
   float a=atan(r.z,r.x);
   float y=r.y;
   vec3 col=vec3(.55,.302,.076)*(.4+.5*y);
   col+=vec3(.67,.47,.24)*gauss(y-.218,.25);
   col+=vec3(.083,.092,.126)*gauss(y+.7,.5);
   col*=.64+.18*sin(a*4.)+.145*sin(a*7.);
   col+=vec3(1.,.74,.22)*gauss(a-.61,.29);
   col+=vec3(.79,.76,.61)*gauss(a-2.77,.24);
   col+=vec3(.83,.48,.12)*gauss(a-2.16,.085);
   col+=vec3(.5,.37,.18)*gauss(a+.215,.05);
   col+=vec3(.69,.48,.17)*gauss(y+.59,.057);
   col+=vec3(1.,.97,.82)*gauss(a-2.8,.64)*gauss(y-.42,.138);
   col+=vec3(.45,.44,.38)*pow(1.-abs(dot(n,v)),3.);
   if(!gl_FrontFacing)col*=.14;
   col=mix(col,vec3(.12,.095,.052),tarnish*.79);
   col*=.76+fine.g*.24+grit.g*.097;
   gl_FragColor=vec4(col,1.);
  }`
 });
}
function bellAssembly(scene){
 const root=parent(scene,3.87,6.89,-8.36,-.168);
 const b=shop(root),{box,bar,pipe,disc,bulb,glow,build}=b;
 box(2.14,-3.34,-.017,.494,8.72,.733,crane);
 for(let j of [-1,1]){
  box(2.14,-3.34,j*.374,.721,8.71,.106,0x933510);
  box(2.14,-3.34,j*.43,.141,8.71,.033,crane);
  box(.46,.74,j*.437,4.312,.519,.26,0xb2380a);
  box(.46,1.02,j*.437,4.364,.081,.408,crane);
  box(.46,.488,j*.437,4.364,.081,.408,crane);
  bar([2.16,-.77,j*.42],[1.21,.53,j*.42],.215,.241,crane);
  for(let i=0;i<8;i++){
   box(2.14,-.946-i*.86,j*.46,.708,.057,.101,crane);
   for(let s of [-1,1])disc(2.148+s*.263,-.854-i*.86,j*.495,.046,.105,zinc);
  }
 }
 box(.05,.784,0,.67,.545,1.19,graphite);
 box(0,.551,0,.531,.632,.53,iron);
 box(.05,.784,.617,.69,.531,.058,iron);
 for(let k=0;k<4;k++)box(.05,.648+k*.091,.659,.51,.033,.039,graphite);
 box(.05,1.191,0,.78,.291,.91,graphite);
 for(let i=0;i<8;i++)box(.05,1.118+i*.031,.46,.73,.014,.04,iron);
 for(let x of [-1.47,-.77,.61,1.41,2.14])for(let y of [.624,.855])disc(x,y,.616,.053,.091,zinc);
 for(let i=0;i<6;i++){
  const curve=t=>[2.18-2.02*t,1.0+.23*t+.33*Math.sin(t*Math.PI),-.28+.114*i];
  for(let k=0;k<19;k++)pipe(curve(k/19),curve((k+1)/19),.04,graphite);
 }
 box(0,.385,0,1.05,.132,1.19,iron);
 bulb(-1.13,.365,.51,.924,.048,[1.34,1.1,.68],1.33);
 glow(-1.12,.36,.64,4.27,.71,.54,.34,.15);
 box(2.18,-3.59,0,.84,.96,1.16,graphite);
 box(2.18,-3.55,.59,.68,.57,.08,iron);
 for(let i of [-1,1])disc(2.19+i*.28,-3.54,.644,.039,.077,zinc);
 for(let n=0;n<6;n++)box(2.19,-3.74+n*.072,.64,.379,.036,.053,rubber);
 pipe([2.14,-4.04,.56],[2.14,-7.4,.56],.071,rubber);
 build();
 const swing=parent(root,0,.33,0);
 const outline=[[1.66,-2.525],[1.681,-2.497],[1.684,-2.41],[1.65,-2.38],[1.60,-2.35],[1.56,-2.341],[1.52,-2.309],[1.45,-2.255],[1.32,-2.116],[1.245,-2.022],[1.24,-1.99],[1.226,-1.957],[1.181,-1.94],[1.151,-1.893],[1.058,-1.697],[.968,-1.40],[.886,-1.002],[.85,-.736],[.875,-.713],[.874,-.681],[.849,-.653],[.841,-.598],[.877,-.574],[.875,-.534],[.827,-.509],[.795,-.414],[.745,-.333],[.688,-.268],[.598,-.215],[.496,-.17],[.351,-.148],[.314,-.106],[.331,-.086],[.332,-.028],[.316,0],[.001,0]];
 const geo=new T.LatheGeometry(outline.map(([x,y])=>new T.Vector2(x,y)),144);
 swing.add(new T.Mesh(geo,bronze()));
 const hammer=parent(swing,0,-.32,0);
 const clapper=shop(hammer);
 clapper.pipe([0,0,0],[0,-2.89,0],.094,graphite);
 clapper.pipe([0,-2.48,0],[0,-2.84,0],.171,iron);clapper.build();
 const ball=new T.Mesh(new T.SphereGeometry(.313,48,32),bronze());
 ball.position.y=-2.165;
 hammer.add(ball);
 const rope=shop(hammer);
 for(let i=0;i<84;i++){
  for(let j=0;j<3;j++){
   const point=t=>[.027*Math.sin(t*1.47+j*2.094)-.09*Math.sin(t*.07),-2.86-t*.039,.047*Math.cos(t*1.47+j*2.094)];
   rope.pipe(point(i),point(i+1),.028,0x96713b);
  }
 }
 rope.build();
 return u=>{
  const amount=u===0?0:(1-u)**2;
  swing.rotation.z=.27*amount*Math.sin(u*14);
  hammer.rotation.z=.39*amount*Math.sin(u*14-.61);
 };
}
function times(scene,story,copy){
 const root=parent(scene,-5.77,5.222,-14.77,.064);
 const bank=shop(root),{box,disc,bar,bulb,build}=bank;
 box(0,0,0,11.804,4.764,.621,graphite);
 for(let s of [-1,1]){
  box(0,2.37*s,.266,12.01,.156,.471,iron);
  box(5.865*s,0,.266,.194,4.66,.493,iron);
  box(s*4.18,-2.12,-.53,.49,6.16,.472,crane);
  for(let j=-4;j<=4;j++)disc(s*5.87,j*.495,.509,.038,.063,zinc);
  for(let i=-9;i<=9;i++)disc(i*.615,s*2.36,.528,.039,.069,zinc);
  bar([s*4.23,-2.41,-.761],[s*4.23,-4.28,-2.011],.285,.285,crane);
 }
 box(0,2.51,0,12.21,.131,1.87,iron);
 box(0,0,.42,11.67,.107,.135,rubber);
 for(let k=-1;k<=1;k++)bulb(k*4.91,-2.49,.542,1.24,.048,[.73,.902,.97],1.95);
 build();
 const c=canvas(2310,900);
 c.fillStyle='#10191a';c.fillRect(0,0,2310,900);
 const times=[story.bell.first.slice(0,5),story.human_call.at];
 times.forEach((t,i)=>{
  const color=i?'#91e8f8':'#ffaf49';
  c.shadowBlur=24;c.shadowColor=i?'#1280b2':'#ee4606';
  type(c,t,66,379+i*450,823,309,color);
  c.shadowBlur=8;
  if(i)type(c,copy.me.toUpperCase(),1003,766,1242,176,'#f5f3e2');
  else{
   type(c,copy.alarm.toUpperCase(),1003,225,1242,170,'#f5f3e2');
   type(c,copy.replay.toUpperCase(),1007,381,684,102,'#ffce86');
  }
 });
 c.shadowBlur=0;c.fillStyle='#0c14144f';
 for(let i=0;i<2310;i+=10)c.fillRect(i,0,2,900);
 for(let i=0;i<900;i+=10)c.fillRect(0,i,2310,2);
 panel(root,0,0,.363,11.509,4.5,display(c));
 return times;
}
function meter(scene,limit,copy){
 const console=parent(scene,-5.77,8.89,-14.77,.064);
 const bank=shop(console);
 bank.box(0,0,0,11.74,2.14,.57,iron);
 bank.box(0,0,.31,11.44,1.97,.146,rubber);
 for(let s of [-1,1]){
  bank.box(0,s*1.07,.07,11.92,.116,.87,graphite);
  for(let n=-4;n<=4;n++)bank.disc(n*1.31,s*1.048,.522,.038,.072,zinc);
 }
 const c=canvas(2192,360),mat=display(c,true);
 panel(console,0,0,.399,11.25,1.848,mat);
 bank.build();
 let prev=-1;
 return n=>{
  if(n===prev)return;
  prev=n;
  c.fillStyle='#0c181e';c.fillRect(0,0,2192,360);
  const lit=n===limit?'#ffb24c':'#a5f6e0';
  type(c,copy.meter.toUpperCase(),35,147,1560,108,'#edfff2');
  type(c,String(n),n<10?1850:1683,304,n<10?182:402,249,lit);
  for(let i=0;i<limit;i++){
   const x=36+158*i;
   c.fillStyle='#35474d';c.fillRect(x,197,136,117);
   c.fillStyle='#060d11';c.fillRect(x+4,201,128,109);
   if(i<n){
    c.shadowColor=n===limit?'#ff5a00':'#00cddf';c.shadowBlur=31;
    c.fillStyle=lit;c.fillRect(x+9,206,118,99);c.shadowBlur=0;
    for(let j=0;j<6;j++){c.fillStyle='#62210138';c.fillRect(x+9,212+j*16,118,3)}
   }
  }
  mat.map.needsUpdate=true;
 };
}
export function bell(scene,camera,story,media,copy){
 const {ground,air,distant}=harbour(scene,false);
 distant.position.set(2,0,-36);
 const b=shop(scene);
 post(b,air,-1.04,11.41,-19.2,.88,-.21);
 for(let s of [-1,1])for(let i=0;i<24;i++){
  const x=(s>0?9:-12)+i*.42*s;
  b.box(x,.93,-10,.388,.21,.234,i%2?0xed7d17:0x252824);
  b.box(x,1.47,-10,.388,.078,.172,i%2?safety:0x353733);
  if(i%6===0)b.box(x,.818,-10,.121,1.628,.147,graphite);
 }
 b.build();
 const swing=bellAssembly(scene);
 const [first,second]=times(scene,story,copy);
 const count=meter(scene,story.bell.limit,copy);
 const line=copy.lines;
 freight(scene,[[line[0],2910,178],[line[1],2850,194]],-5.77,0,-15.61,.064);
 return {ground,air,dawn:.53,duration:1930,label:[...line,first,copy.alarm,copy.replay,second,copy.me].join(' '),pose(u){
  camera.position.set(.29*(1-u)**3,2.43,.46+.55*(1-u)**2);
  camera.rotation.set(.153,-.019*(1-u)**2,0,'YXZ');
  count(Math.floor(story.bell.limit*Math.min(1,u/.635)));
  swing(Math.max(0,(u-.635)/.365));
 }};
}
