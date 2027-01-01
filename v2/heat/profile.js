import * as T from 'three';
import {noise,rise} from './field.js';
import {section,fade,aim} from './tools.js';

// Cross sections share stage pixels and the summit's vertical unit.
// Each texel is an event in the trace, including the pictures.
export function samples(values,w=values.length){
  const data=new T.DataTexture(new Float32Array(values),w,values.length/w,T.RedFormat,T.FloatType);
  data.needsUpdate=true;
  return data;
}
export function profile({scene,camera,field},params,fragment) {
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{size:{value:new T.Vector2()},progress:{value:0},rise:{value:rise},
      ...Object.fromEntries(Object.entries(params).map(([k,value])=>[k,{value}]))},
    vertexShader:`
      uniform vec2 size;
      varying vec2 st;
      void main(){
        st=vec2(960.,540.)+position.xy*size*vec2(1.,-1.);
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float progress,rise;
      ${noise}
      float spike(float x,float k){return exp(-abs(x)*k);}
      float rule(float v,float width){
        float d=max(fwidth(v),.00001);
        float a=abs(fract(v+.5)-.5)/d;
        return (1.-smoothstep(width-.5,width+.5,a))*(1.-smoothstep(.2,.55,d));
      }
      ${fragment}
      void main(){
        vec3 c=surface(st);
        c+=(hash(gl_FragCoord.xy)-.5)*.037;
        gl_FragColor=vec4(c,1.);
      }`
  });
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);
  plane.frustumCulled=false;
  plane.visible=false;
  scene.add(plane);
  return function paint(t){
    field.visible=false;
    plane.visible=true;
    material.uniforms.size.value.set(camera.right,camera.top);
    material.uniforms.progress.value=t;
  };
}

export function calm(ctx) {
  const {story,day}=ctx;
  const run=story.runs.at(-1);
  const last=day.events.filter(e=>e.run===run.id);
  const photos=story.final.items.filter(e=>e.frames);
  const close=photos.at(-1);
  const track=samples(last.map(r=>r.count));
  const paint=profile(ctx,{track,lengthOfRun:last.length},`
    uniform sampler2D track;
    uniform float lengthOfRun;
    float heightAt(float x){
      float a=clamp(x,0.,1919.9)*lengthOfRun/1920.;
      float h=texture2D(track,vec2((floor(a)+.5)/lengthOfRun,.5)).r;
      return h*max(0.,1.-abs(fract(a)-.5)*2.);
    }
    vec3 surface(vec2 p){
      float y=p.y-795.;
      float x=p.x;
      float focus=progress*2460.-195.;
      float m=heightAt(x);
      float tip=y+m*rise;
      float glow=spike(x-focus,.012);
      vec3 ink=vec3(.056,.049,.092);
      vec3 dawn=vec3(.18,.098,.55)+vec3(.12,.13,.27)*glow;
      vec3 c=ink+dawn*(.40*spike(y,.007)+.7*spike(y,.022));
      c+=vec3(.46,.33,.62)*spike(y,.088);
      if(tip>0.){
        float z=max(0.,y);
        float d=pow(z*.003, .62);
        vec2 at=vec2(x*.006,log(1.+z*.035)*4.);
        float wave=rock(at+vec2(.05*progress,1.));
        float shine=heightAt(x+(14.+d*88.)*wave);
        float r=wave*.65+.31*shine;
        float line=rule(at.y*2.35+wave*3.,.58);
        vec3 floorColor=ink+vec3(.11,.051,.45)*spike(y,.0037);
        c=mix(c,floorColor,smoothstep(-rise,52.,y));
        c+=vec3(.38,.23,.65)*(r+.49*shine*spike(y,.03)+line*.34)*spike(y,.004);
        c+=vec3(.38,.34,.53)*spike(y,.033);
        c+=vec3(.44,.33,.55)*m*spike(y,.095);
      }
      c+=vec3(.55,.53,.62)*(spike(tip,.68)+glow*spike(tip,.055));
      return mix(c,ink,.84*smoothstep(38.,152.,y));
    }`);
  const cool=section('cool',`
    <h1><b>${run.blocks_placed}</b> blocks standing.</h1>
    <figure class="print"><img src="../../${close.frames[0].src}" alt="The blocks in the last overhead photo"></figure>
    <div class="maximum"><b>${run.worst}</b> move, a new picture, then the model chose again.
      <span>I’d recalibrated the arm and rewritten the brief too.</span></div>`);
  const moveNearLeft = last.findIndex((e,i)=>i>14&&e.count);
  cool.querySelector('.maximum').style.left=(moveNearLeft+.5)*1920/last.length-16+'px';
  const {camera,field}=ctx;
  const peak=day.peak;
  const end=section('end',`
    <h1>Start in hour one.</h1>
    <p>Trace each action with<br><b>what the agent saw.</b></p>
    <div class="point"><div class="label">${peak.count} moves</div></div>
    <img src="qr.svg" alt="QR code for the project">`);
  const point=end.querySelector('.point');
  return [
    {root:cool,duration:1460,draw(t){
      paint(fade(t,0,1));
      cool.querySelector('figure').style.opacity=fade(t,.36,.82);
    }},
    {root:end,duration:1520,draw(t){
      const u=fade(t,0,1);
      aim(camera,[peak.x,peak.count*rise,peak.z],1010,793,1.52-.85*u,1.08+.44*u,.14+.50*u);
      field.material.uniforms.underlay.value=1;
      field.material.uniforms.reveal.value=u;
      point.style.opacity=fade(t,.58,.91);
    }}
  ];
}
