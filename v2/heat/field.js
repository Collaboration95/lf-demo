import * as T from 'three';

const extent = 3200;
const size = 1536;
export const rise = 13.6;

const passVertex = `
varying vec2 st;
void main(){
  st = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`;
export const noise = `
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float cloud(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float rock(vec2 p){
  float f=0.,a=.5;
  for(int i=0;i<7;i++){
     f+=a*(.47-abs(2.*cloud(p)-1.));
     p=mat2(1.71,1.31,-1.31,1.71)*p+vec2(3.3,71.);
     a*=.515;
  }
  return f;
}`;

// Every move contributes one patch. Max blending constructs the upper
// surface without a full-screen loop over even the very shortest streaks.
const footprintVertex = `
attribute vec4 source;
varying vec3 vSource;
varying vec2 vLocation;
uniform float span;
void main(){
  vSource = source.xyz;
  vLocation = source.xy + position.xy * source.w;
  gl_Position = vec4(2.*vLocation/span, 0., 1.);
}`;
const footprintFragment = `
uniform sampler2D stone;
uniform float span;
varying vec3 vSource;
varying vec2 vLocation;
void main(){
  vec2 p=vLocation-vSource.xy;
  float t=vSource.z;
  vec3 n=texture2D(stone,vLocation/span+.5).rgb;
  vec3 summit=texture2D(stone,vSource.xy/span+.5).rgb;
  float q=smoothstep(0.,330.,length(p));
  p+=clamp(4.*t,18.,125.)*(n.rg-summit.rg)*(.33+.67*q);
  p.x+=.4*p.y;
  p.y*=mix(2.7,.91,smoothstep(-100.,110.,p.y));
  float radius=24.+t*19.;
  vec2 slope=p/vec2(mix(.90,.62,smoothstep(-.4,.4,p.x/radius)),1.18);
  float d=length(slope)/radius;
  d*=clamp(1.-.60*n.b,.52,1.54);
  float h=pow(max(0.,1.-d),1.33);
  gl_FragColor=vec4(t*h,0.,0.,1.);
}`;

function terrainTexture(renderer, day) {
  const target = () => new T.WebGLRenderTarget(size,size,{
    type:T.HalfFloatType,depthBuffer:false,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter
  });
  const field = target(), stone = target(), lit = target();
  renderer.setClearColor(0x000000);
  const cam = new T.Camera();
  function draw(geometry, shader, dst) {
    const material = new T.ShaderMaterial({
      depthTest:false,depthWrite:false, ...shader
    });
    const plane = new T.Mesh(geometry,material);
    plane.frustumCulled = false;
    renderer.setRenderTarget(dst);
    renderer.render(plane,cam);
    renderer.setRenderTarget(null);
    geometry.dispose();
    material.dispose();
  }
  draw(new T.PlaneGeometry(2,2),{vertexShader:passVertex,fragmentShader:`
    varying vec2 st;
    ${noise}
    void main(){
      vec2 p=st*12.;
      gl_FragColor=vec4(rock(p*1.23),rock(p+57.),rock(p*1.91+7.),1.);
    }`},stone);

  const patches=new T.InstancedBufferGeometry();
  const unit=new T.PlaneGeometry(2,2);
  patches.index=unit.index;
  patches.setAttribute('position',unit.attributes.position);
  patches.setAttribute('source',new T.InstancedBufferAttribute(new Float32Array(
    day.events.filter(e=>e.count).flatMap(r=>[r.x,r.z,r.count,65+r.count*39])
  ),4));
  patches.instanceCount=day.events.at(-1).moves;
  draw(patches,{vertexShader:footprintVertex,fragmentShader:footprintFragment,
    uniforms:{span:{value:extent},stone:{value:stone.texture}},
    transparent:true,blending:T.CustomBlending,blendEquation:T.MaxEquation,
    blendSrc:T.OneFactor,blendDst:T.OneFactor
  },field);

  draw(new T.PlaneGeometry(2,2),{
    vertexShader:passVertex,
    uniforms:{heightMap:{value:field.texture},span:{value:extent},rise:{value:rise}},
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D heightMap;
      uniform float span, rise;
      float level(vec2 p){return texture2D(heightMap,st+p/span).r;}
      void main(){
        float h=level(vec2(0));
        float ao=0.,shadow=0.;
        vec2 dir=vec2(-.95,-.31225);
        float dist=5.;
        for(int i=0;i<10;i++){
          float dh=(level(dist*dir)-h)*rise/dist;
          shadow=max(shadow,dh);
          float a=(level(vec2(dist,0))+level(vec2(-dist,0))+
            level(vec2(0,dist))+level(vec2(0,-dist)))*.25;
          ao+=clamp((a-h)*rise/dist,0.,1.);
          dist*=1.72;
        }
        gl_FragColor=vec4(h,exp(-.29*ao),1.-smoothstep(.45,1.4,shadow),1.);
      }`
  },lit);
  stone.dispose();
  field.dispose();
  return lit;
}

export function makeField(renderer, day) {
  const map=terrainTexture(renderer, day);
  const geo=new T.PlaneGeometry(extent,extent,768,768);
  const marks = day.earlier
    .map(r => new T.Vector3(r.x, r.count * rise, r.z));
  const material = new T.ShaderMaterial({
    uniforms:{
      reveal:{value:1}, underlay:{value:0}, burn:{value:-1}, stageHeight:{value:540}, circuit:{value:null}, etch:{value:-1},
      marks:{value:marks},
      peakAt:{value:new T.Vector3(day.peak.x,day.peak.count*rise,day.peak.z)},
      survey:{value:map.texture},span:{value:extent},rise:{value:rise},
      highest:{value:day.peak.count}
    },
    vertexShader:`
    uniform sampler2D survey;
    uniform float rise, burn, highest, stageHeight;
    uniform vec3 peakAt, marks[2];
    varying vec4 nearby;
    varying vec2 screen;
    varying vec2 projected;
    varying vec2 st;
    void main(){
      st=uv;
      float h=texture2D(survey,uv).r;
      vec2 xy = position.xy + sign(position.xy)*step(vec2(1599.),abs(position.xy))*7000.;
      float elevation=burn>=0. ? 0. : rise;
      vec3 p = vec3(xy.x,h*elevation,xy.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      screen=(modelViewMatrix*vec4(p,1.)).xy*projectionMatrix[1][1]*stageHeight;
      projected=(mat3(modelViewMatrix)*(p-vec3(peakAt.x,highest*elevation,peakAt.z))).xy;
      nearby = vec4((mat3(modelViewMatrix)*(p-marks[0])).xy,
                    (mat3(modelViewMatrix)*(p-marks[1])).xy);
    }`,
    fragmentShader:`
    varying vec2 st;
    uniform sampler2D survey;
    uniform float highest,rise,span;
    uniform float reveal, burn, etch, underlay;
    uniform sampler2D circuit;
    varying vec4 nearby;
    varying vec2 screen;
    varying vec2 projected;
    ${noise}
    vec3 thermal(float t){
      vec3 c=mix(vec3(.067,.058,.094),vec3(.19,.078,.55),smoothstep(.0,.1,t));
      c=mix(c,vec3(.33,.18,1.),smoothstep(.06,.24,t));
      c=mix(c,vec3(.89,.22,.69),smoothstep(.22,.45,t));
      c=mix(c,vec3(1.,.28,.26),smoothstep(.43,.64,t));
      c=mix(c,vec3(1.,.60,.20),smoothstep(.61,.8,t));
      return mix(c,vec3(1.,1.,.47),smoothstep(.74,.96,t));
    }
    float level(vec2 p){return texture2D(survey,st+p/span).r;}
    float contour(float v,float width){
      float dx=max(fwidth(v),.0001);
      float l=abs(fract(v+.5)-.5);
      return (1.-smoothstep(width-.5,width+.5,l/dx))*(1.-smoothstep(.22,.5,dx));
    }
    void main(){
      vec3 data=texture2D(survey,st).rgb;
      float h=data.r;
      float t=h/highest;
      vec2 tangents=vec2(level(vec2(-3,0))-level(vec2(3,0)),
                         level(vec2(0,-3))-level(vec2(0,3)));
      vec3 N=normalize(vec3(tangents.x*rise,6.,tangents.y*rise));
      vec3 L=normalize(vec3(-.95,.86,-.32));
      float light=clamp(dot(N,L),0.,1.)*data.b;
      float glow=smoothstep(.28,.9,t);
      float grain=hash(gl_FragCoord.xy)-.5;
      float diffuse=(.45+.67*light)*mix(data.g,1.,.3);
      vec3 color=thermal(t)*mix(diffuse,1.08,glow*.86);
      color+=vec3(.23,.18,.29)*pow(1.-max(0.,(mat3(viewMatrix)*N).z),3.)*light;
      float line=contour(h,.55);
      float index=contour(h/5.,.94);
      color+=vec3(.75,.67,.83)*(line*.2+index*.29)*smoothstep(.2,2.,h);
      float halo=exp(-length(projected*vec2(.94,1.27))/126.);
      float wash=exp(-length(projected*vec2(.97,1.6))/400.);
      color+=vec3(1.,.25,.04)*halo*.50+vec3(.19,.024,.09)*wash;
      color+=vec3(.91,.63,.09)*exp(-length(projected)*.022)*.35;
      float front=(reveal*1.35-.15-t);
      color+=vec3(.7,.37,.11)*exp(-front*front*250.)*smoothstep(.05,.11,t)*(.43+line*.54);
      color+=vec3(.25,.06,.02)*exp(-length(nearby.xy)*.013);
      color+=vec3(.21,.02,.09)*exp(-length(nearby.zw)*.014);
      if(burn>=0.){
        float pool = length(projected*vec2(.78,1.88));
        vec3 hot = thermal(.14+.77*burn);
        vec3 lava = thermal(.02+t*(.16+.72*burn));
        float horizon=1.-smoothstep(-12.,260.,projected.y);
        float left=smoothstep(-625.,-390.,projected.x);
        color=vec3(.065,.053,.09)+lava*mix(.23+.35*light,.70,t*t)*horizon*left;
        color+=vec3(.91,.6,.66)*(.15*line+.26*index)*smoothstep(.01,.16,t)*horizon*left;
        color+=mix(vec3(.2,.06,.68),vec3(1.,.07,.045),burn)*(.1+burn*.24)*exp(-pool*.0035);
        color+=hot*(exp(-pool*.011)*.45+exp(-pool*.022)*.24);
        color+=hot*exp(-abs(h-burn*highest)*1.3)*.56*smoothstep(.1,.25,t)*horizon*left;
      }
      if(etch>=0.) {
        vec2 uv=screen/vec2(1920.,1080.)+.5;
        vec3 paths=texture2D(circuit,uv).rgb;
        float front=uv.y>.34 ? uv.x : .62+abs(uv.x-.25)*.68;
        float pulse=1.-smoothstep(.0,.16,abs(front-(etch*1.5-.15)));
        float paper=light*.50+t*.32+line*.24+index*.32;
        color=vec3(.054,.039,.081)+vec3(.15,.112,.34)*paper*smoothstep(.0,.2,t);
        color+=paths*(.69+.46*light+.47*pulse);
        color+=paths*paths*.18;
      }
      if(underlay>0.){
        float fall=(1.-smoothstep(-165.,30.,screen.y));
        float boundary=max(abs(st.x-.5),abs(st.y-.5));
        color=mix(vec3(.063,.047,.094),color,(.06+.94*fall)*(1.-smoothstep(.435,.495,boundary)));
      }
      color+=grain*.035;
      gl_FragColor=vec4(color,1.);
    }`,
    side:T.DoubleSide
  });
  const mesh=new T.Mesh(geo,material);
  mesh.frustumCulled=false;
  return mesh;
}
