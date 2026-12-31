import {prism} from './prism.js';
import * as THREE from '../../shared/three.module.min.js';
import {opticalParts} from './optics.js';

// One texel per event, with empty space at each session boundary. The counter
// starts fresh on a delivery or a new run, including refused moves in its count.
export function record({runs,bell,human_call}){
  const marks=[];
  const gap=11;
  let decision;
  for(const run of runs){
    if(marks.length){
      // The decision fell between runs. Use the middle of the blank strip.
      if(run.from>human_call.at)decision??=marks.length+gap/2;
      marks.push(...Array(gap).fill(null));
    }
    let count=0;
    for(const [index,kind] of [...run.beat].entries()){
      count=kind==='o'?0:count+1;
      marks.push({run:run.id,index,kind,count});
    }
  }
  const bytes=new Uint8Array(4*marks.length);
  marks.forEach((m,i)=>{
    if(m)bytes.set([255,+(m.kind==='o')*255,+(m.kind==='x')*255,255],i*4);
  });
  const tape=new THREE.DataTexture(bytes,marks.length,1);
  tape.needsUpdate=true;
  const first=marks.findIndex(m=>m?.count===bell.limit);
  return {tape,size:marks.length,alarm:(first+.5)/marks.length,decision:decision/marks.length};
}

export const spectrumStrip=opticalParts+`
uniform sampler2D tape;
uniform float size,width,progress,scaleY;
vec3 band(float x,float y){
  float t=x/width;
  if(t<0.||t>=progress)return vec3(0.);
  float cell=t*size;
  vec3 data=texture2D(tape,vec2((floor(cell)+.5)/size,.5)).rgb;
  if(data.x<.5)return vec3(0.);
  float on=data.y,failed=data.z;
  float h=mix(73.,106.,on);
  float d=abs(y)-h;
  vec3 color=mix(coral,vec3(1.,.88,.31),on);
  vec3 c=color*(.49+.49*g(y+19.,42.)+.45*g(y-59.,19.));
  c+=color*.19*g(y-31.,14.)+lilac*.14*g(y-51.,15.);
  c+=color*.36*g(y+64.,9.);
  c+=ice*.41*g(y+46.+3.*sin(x*.018),4.5);
  c+=ice*(.43*g(d+1.,1.7)+.22*g(d+7.,1.));
  c+=ice*.21*g(y-27.,3.);
  c+=ice*.22*g(y,13.)+vec3(.32,.22,.17)*g(y,1.8);
  c*=1.-.87*failed*cut(9.,11.,abs(y));
  c*=.9+.1*cos(cell*6.283);
  c*=.81+.19*noise(vec2(floor(cell)));
  c*=mix(.59,1.,on+ramp(-72.,-67.,y)*(1.-on));
  c+=gold*on*(.35*g(y,64.)+.34*g(y+99.,9.)+.31*g(y-101.,9.));
  return c*mask(d);
}
void main(){
  float x=p.x+width*.5,y=p.y/scaleY;
  // Integrate across one screen pixel. The short strip has exactly one
  // column per event. Supersampling preserves thin cuts on the larger one.
  vec3 c=(band(x-.375,y)+band(x-.125,y)+band(x+.125,y)+band(x+.375,y))*.25;
  float ahead=progress*width-x;
  float alpha=smoothstep(.001,.03,c.r);
  vec3 halo=(coral*.36+ice*.19)*g(y,113.)*ramp(-23.,27.,ahead)*ramp(-24.,12.,x);
  halo+=ice*g(ahead,27.)*g(y,127.)*cut(.92,1.,progress)*ramp(0.,.07,progress);
  halo*=cut(132.,178.,abs(p.y));
  float a=alpha+.41*halo.r*(1.-alpha);
  gl_FragColor=vec4(mix(vec3(.89,.17,.38),c,alpha),a);
}`;

// Glass speech bubbles face one another. A queue, a photo folder and
// a terminal prompt supply the three machine records.
export const inputs=opticalParts+`
${prism}
uniform float progress;
vec3 sourceColor(int i){
  if(i==0)return vec3(.68,.44,1.);
  if(i==1)return vec3(.18,.89,1.);
  if(i==2)return coral;
  if(i==3)return vec3(.24,.51,1.);
  return vec3(.86,.88,1.);
}
float stroke(vec2 v,vec2 a,vec2 b){
  vec2 ab=b-a;
  return length(v-a-ab*clamp(dot(v-a,ab)/dot(ab,ab),0.,1.));
}
vec3 source(vec2 v,int i,vec3 col,inout float alpha){
  float d=box(v,vec2(65.,47.),14.);
  float ink=99.;
  if(i<=1){
    vec2 q=vec2(i==0?v.x:-v.x,v.y+6.);
    d=min(box(q,vec2(65.,44.),23.),tri(q,vec2(-39.,31.),vec2(-4.,33.),vec2(-43.,64.)));
    ink=min(box(q-vec2(0.,-11.),vec2(38.,5.),4.),box(q-vec2(-11.,11.),vec2(27.,5.),4.));
  }else if(i==2){
    d=box(v,vec2(56.,59.),12.);
    vec2 q=vec2(v.x,mod(v.y+12.,24.)-12.);
    ink=min(box(q-vec2(14.,0.),vec2(21.,4.),3.),length(q-vec2(-26.,0.))-6.);
    ink=max(ink,abs(v.y)-34.);
  }else if(i==3){
    d=min(box(v-vec2(0.,6.),vec2(67.,44.),10.),box(v-vec2(-37.,-35.),vec2(30.,19.),9.));
    float hill=min(stroke(v,vec2(-41.,25.),vec2(-17.,3.)),stroke(v,vec2(-17.,3.),vec2(-6.,13.)));
    hill=min(hill,min(stroke(v,vec2(-6.,13.),vec2(16.,-9.)),stroke(v,vec2(16.,-9.),vec2(41.,25.))));
    ink=min(length(v-vec2(-29.,-12.))-7.,min(hill,stroke(v,vec2(-41.,25.),vec2(41.,25.)))-4.);
  }else{
    float slash=stroke(vec2(v.x,abs(v.y)),vec2(-12.,0.),vec2(-32.,20.));
    ink=min(slash,stroke(v,vec2(1.,18.),vec2(31.,18.)))-5.;
  }
  float k=v.x-.2*v.y;
  vec3 c=vec3(.008,.012,.047)+col*(.16+.34*g(v.y+38.,18.)+.39*g(k+53.,12.));
  c+=col*.86*g(d+5.,5.)+ice*.44*g(d+2.,1.)+dispersion(d+1.,1.2,.9)*.65;
  c+=chrome(k/67.)*.54*g(d+5.,4.)+ice*.35*g(k-28.,4.)*g(v.y+37.,15.);
  c+=col*.51*g(d+9.,1.3);
  c+=col*.53*g(ink,5.)+vec3(.97,.99,1.)*mask(ink);
  alpha=mask(d);
  return c;
}
void main(){
  vec2 v=p+vec2(380.,400.);
  vec3 c=vec3(0.);
  float opacity=0.;
  vec3 glow=vec3(0.);
  for(int i=0;i<5;i++){
    float stepY=float(i-2);
    vec2 src=vec2(147.+12.*sq(stepY),400.+stepY*146.);
    vec2 dst=vec2(453.,400.);
    vec2 axis=normalize(dst-src);
    vec2 q=v-src;
    vec2 n=vec2(dot(q,axis),dot(q,vec2(-axis.y,axis.x)));
    vec3 col=sourceColor(i);
    float d=n.y;
    float t=n.x/length(dst-src);
    float pulse=g(t-progress,.13)*cut(.87,1.,progress);
    float on=ramp(-.04,.06,t)*cut(.96,1.04,t)*(.18+.82*ramp(-.015,.045,progress-t));
    glow+=on*(col*(.17*g(d,41.)+.73*g(d,9.)+.93*g(d,4.))
        +vec3(.72)*g(d,1.66)+ice*pulse*g(d,17.));
    glow+=col*.31*ball(q,vec2(78.,69.));
    if(abs(q.x)<70.&&abs(q.y)<66.){
      float a=0.;
      vec3 body=source(q,i,col,a);
      c=mix(c,body,a);
      opacity=max(opacity,a);
    }
  }
  vec2 tip=v-vec2(659.,400.);
  float spread=clamp((tip.x+100.)*.01,0.,1.);
  float fan=abs(tip.y)/(5.+130.*spread);
  glow+=progress*ramp(.0,.06,spread)*cut(-1.,1.,tip.x)*cut(.96,1.,fan)*mix(ice,gold,fan)*
        (.21+.33*g(fan,.49)+.37*pow(abs(cos(28.*fan)),12.));
  glow+=ice*ball(tip,vec2(74.,24.))*progress+blue*.6*ball(tip,vec2(144.,176.))*progress;
  glow+=coral*.58*ball(tip,vec2(39.,102.))*progress;
  glow*=cut(350.,399.,abs(p.y))*cut(299.,379.,abs(p.x));
  float a=clamp(max(glow.x,max(glow.y,glow.z)),.0,1.);
  vec3 color=mix(glow/max(.001,a),c,opacity);
  vec2 local=(v-vec2(458.,400.))/.84;
  vec3 crystal=glass(vec3(0.),local);
  float fill=step(.001,length(crystal));
  gl_FragColor=vec4(mix(color,crystal,fill),max(fill,max(opacity,a)));
}`;

