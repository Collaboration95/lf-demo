import {prism} from './prism.js';
import * as THREE from '../../shared/three.module.min.js';
import {opticalParts,lens} from './optics.js';

// The spools are individual run records. Each texel contains one look,
// completed command or refusal, in source order, from that run's beat.
function record(runs){
  const width=Math.max(...runs.map(r=>r.beat.length));
  const bytes=new Uint8Array(width*runs.length*4);
  runs.forEach(({beat},i)=>{
    for(let j=0;j<beat.length;j++){
      const offset=4*(j+Math.floor((width-beat.length)/2)+width*i);
      bytes.set(beat[j]==='o'?[251,255,129,255]:beat[j]==='|'?[255,93,95,255]:[100,39,111,255],offset);
    }
  });
  const tape=new THREE.DataTexture(bytes,width,runs.length);
  tape.needsUpdate=true;
  return tape;
}

const apparatus=opticalParts+`
uniform sampler2D tape;
uniform float rows;
vec3 ray(vec2 v, vec2 a, vec2 b, vec3 dye,float power){
  vec2 ab=b-a;
  float u=dot(v-a,ab)/dot(ab,ab);
  float d=length(v-mix(a,b,clamp(u,0.,1.)));
  float trail=.58+.42*g(u-.46,.36);
  vec3 c=dye*(.16*g(d,49.)+.4*g(d,12.)+.87*g(d,3.4))+vec3(.75)*g(d,1.38);
  return c*power*trail;
}
${prism}
vec3 arrow(vec3 back,vec2 v,vec3 color){
  float d=abs(v.y)*.93+v.x;
  return mix(back,color+ice*g(d+2.,2.),mask(max(max(-23.-v.x,d),-d-10.)));
}
vec3 spools(vec3 c,vec2 v){
  float u=v.x/132.;
  float z=sqrt(max(0.,1.-u*u));
  float h=260./rows;
  float y=(v.y-18.*z+130.)/h;
  float sector=floor(y);
  float f=fract(y);
  if(abs(u)<1.&&sector>=0.&&sector<rows){
    float r=asin(u)/pi+.5;
    vec4 data=texture2D(tape,vec2(r,(sector+.5)/rows));
    float k=ramp(.19,.26,f)*cut(.75,.81,f);
    c=chrome(u)*.84+vec3(.014,.039,.13);
    c+=.18*lilac*g(f-.52,.35);
    c+=data.rgb*k*.76*data.a*(.39+.61*z);
    c+=ice*(.44*g(f-.08,.042)+.53*g(f-.86,.037));
    c+=vec3(.37,.37,.44)*g(u+.46,.087)+blue*.31*g(u+.3,.23);
    c*=.41+.59*ramp(.015,.21,f);
    c+=dispersion(u-.61,.018,.015)*.58;
    c+=ice*g(abs(u)-.986,.013);
  }
  vec2 lid=vec2(v.x,(v.y+130.)*7.33);
  float r=length(lid);
  if(r<132.){
    c=chrome(sin(atan(lid.y,lid.x)+.5))*.87;
    c+=ice*g(r-129.,7.)+blue*.51*g(r-84.,45.)+.23;
    c*=.85+.15*sin(r*1.1);
    c*=.28+.72*ramp(32.,37.,r);
  }
  return c;
}
vec3 dart(vec3 c,vec2 v){
  vec2 A=vec2(-145,-21),B=vec2(144,-93),C=vec2(-57,38),D=vec2(7,121),E=vec2(-8,7),F=vec2(-63,83);
  vec3 sun=vec3(1.,.67,.32);
  float b=v.y+v.x*.285;
  vec3 face=coral*.83+sun*.63*g(b+40.,27.)+ice*.45*g(b+31.,6.);
  face+=dispersion(v.x-v.y*.58-11.,26.,17.)*.34;
  c=facet(c,tri(v,A,B,C),face,.55);
  c=facet(c,tri(v,C,B,F),vec3(.42,.021,.11)+coral*.19*g(b,9.),.12);
  c=facet(c,tri(v,F,B,E),vec3(.72,.044,.14),.11);
  c=facet(c,tri(v,E,B,D),coral*.73+sun*.61*g(b-42.,26.)+lilac*.36*g(b-21.,12.),.44);
  return c;
}
vec3 gear(vec3 c,vec2 v){
  float u=atan(v.y,v.x);
  float d=length(v);
  float r=d-104.-10.*ramp(-.63,.13,cos(26.*u));
  if(r>=1.)return c;
  vec3 met=chrome(sin(u*2.+.58));
  vec3 wheel=met*(.7+.21*sin(1.46*d))+.075;
  wheel+=.67*ice*g(r+2.,1.52)+blue*.69*g(d-90.,8.);
  wheel+=ice*.86*g(d-96.,1.7);
  wheel+=ice*.52*g(d-76.,6.)*ramp(.42,.88,cos(60.*u));
  wheel+=gold*.9*g(d-62.,2.);
  vec3 part=vec3(.026,.037,.127)+.41*lilac*g(v.x-v.y*.36+24.,18.);
  float t=length(v);
  part+=ice*.42*g(t-47.,1.);
  part+=vec3(.25,.39,.61)*g(t-38.,5.)*ramp(.62,.97,cos(36.*u));
  vec2 needle=rot(.76)*v;
  part+=coral*mask(box(needle-vec2(16.,0.),vec2(24.,2.6),2.6));
  part+=gold*mask(t-6.);
  part+=gloss(v/55.)*.65;
  wheel=mix(wheel,part,mask(d-55.));
  return mix(c,wheel,mask(r));
}
void main(){
  vec2 v=p+vec2(960.,540.);
  vec3 c=vec3(.013,.018,.056);
  c+=vec3(.044,.078,.27)*ball(v-vec2(570,431),vec2(788.,377.));
  c+=vec3(.21,.063,.22)*ball(v-vec2(1470,436),vec2(550.,291.));
  c+=blue*.18*ball(v-vec2(797,1150),vec2(958.,249.));
  float q=length((v-vec2(787,366))*vec2(.34,1.))-672.;
  c+=dispersion(q,29.,18.)*vec3(.057,.081,.21)*g(v.x-420.,616.);
  c+=blue*.43*ball(v-vec2(654,526),vec2(284.,201.));
  c+=coral*.31*ball(v-vec2(1694,433),vec2(144.,120.));
  c+=ice*.24*ball(v-vec2(226,610),vec2(136.,21.));
  c+=blue*.41*ball(v-vec2(659,597),vec2(310.,29.));
  c+=ray(v,vec2(637,839),vec2(637,517),ice,1.);
  c+=ray(v,vec2(222,447),vec2(640,447),ice,1.);
  c+=ray(v,vec2(1301,447),vec2(1611,447),gold,1.);
  for(int i=0;i<2;i++){
    float y= i==0?370.:524.;
    vec3 color= i==0?vec3(.23,.63,1.):coral;
    c+=ray(v,vec2(637,447),vec2(902,y),color,.95);
    c+=ray(v,vec2(902,y),vec2(1090,y),color,1.);
    c+=ray(v,vec2(1090,y),vec2(1286,447),color,.97);
    c=arrow(c,v-vec2(1013,y),color);
  }
  c=arrow(c,v-vec2(473,447),ice);
  c=arrow(c,v-vec2(1551,447),gold);
  c=arrow(c,rot(1.570796)*(v-vec2(637,660)),ice);
  c=spools(c,v-vec2(222.,447.));
  c=glass(c,v-vec2(652.,447.));
  c=gear(c,v-vec2(637,839));
  c=dart(c,v-vec2(1719.,447.));
  c+=.029*(noise(floor(v))-.5);
  gl_FragColor=vec4(c,1.);
}`;
export function createExperiment(surface,runs){
  const art=surface(apparatus,1920,1080,{tape:record(runs),rows:runs.length});
  const watcher=surface(lens,460,206,{side:-1,cover:0,opacity:1,photo:0,aspect:new THREE.Vector2(1,1),frame:null});
  watcher.place(1321,447,.843);
  return copy=>{
    art.visible=watcher.visible=true;
    copy.innerHTML=`
      <div class="title" style="left:222px">Day logs</div>
      <div class="title" style="left:652px">Local Langfuse</div>
      <div class="title" style="left:1321px">Watcher</div>
      <div class="title" style="left:1719px">Next step</div>
      <img class="brand" src="langfuse-icon.svg" alt="">
      <div class="path top">Trace</div><div class="path bottom">Trace + scores</div>
      <div class="score"><span class="mono">Our code</span><br>Moves per look</div>
      <div class="fork"></div><div class="comparison">Experiment<br><span class="mono">Compare both answers at the same cutoff</span></div>
    `;
    return copy.querySelector('img').decode();
  };
}
