import * as T from '../../shared/three.module.min.js';

const vertexShader = `
varying vec3 N;
varying vec3 P;
varying vec2 stamp;
void main(){
  N = normalMatrix * normal;
  P = (modelMatrix * vec4(position,1.)).xyz;
  stamp = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(P,1.);
}`;

// Each impression has an oval whorl, an off-centre core, and broken ridges.
// The dents and the ridges perturb the same normal, before lighting.
const fragmentShader = `
uniform sampler2D grain;
uniform vec3 tint;
uniform vec3 print;
uniform float polish;
uniform vec2 depthRange;
varying vec3 N, P;
varying vec2 stamp;
float noise(vec2 p){return texture2D(grain,(p+.5)/256.).r-.5;}
float relief(vec2 p){
  vec2 q = stamp - print.xy;
  q *= mat2(.8,.6,-.6,.8);
  q.y *= .76;
  q += vec2(2.7*sin(q.y*.073), 3.*cos(q.x*.064));
  float r = length(q);
  float whorl = sin(r*1.74 + noise(p*.077)*1.1 + 1.6*sin(q.x*.17));
  float press = 1.-smoothstep(5.,42.,r);
  return noise(p*.94)*.102 + noise(p*.25)*.26 + noise(p*.07)*.33
       + noise(p*.028)*1.3 + (whorl*.16 - 4.6)*press*print.z;
}
void main(){
  vec2 p = P.xy + vec2(19.,7.)*print.z;
  float h = relief(p);
  vec3 n = normalize(N);
  vec3 bump = vec3(dFdx(h), dFdy(h), 0.);
  n = normalize(n - (1.-polish*.85)*bump);
  vec3 light = normalize(vec3(-.66,.84,.69));
  vec3 halfV = normalize(light+vec3(0.,0.,1.));
  float key = smoothstep(-.58,.96,dot(light,n));
  float shine = max(dot(n,halfV),0.);
  float rim = pow(max(0.,dot(n,normalize(vec3(.84,-.5,.14)))),3.);
  float fill = pow(max(0.,dot(n,normalize(vec3(.75,.55,.15)))),4.);
  vec3 wax = tint * mix(vec3(.53,.30,.47),vec3(1.09,1.02,.94),key);
  wax += vec3(.118,.055,.024)*key*key + rim*vec3(.12,.066,.088)+ fill*vec3(.08,.06,.12);
  wax += vec3(1.,.89,.77)*(.11*pow(shine,12.)+.068*pow(shine,40.))*(1.-polish);
  wax += polish*(.35*pow(shine,45.)+.28*pow(fill,2.));
  wax += noise(p*1.64)*.04;
  gl_FragColor = vec4(wax,clamp((P.z*depthRange.x+depthRange.y)/255.,.005,1.));
}`;

// Orthographic relief pass. Alpha stores the surface height in stage units.
// Neighbouring heights occlude a broad window light and a diffuse sky.
const finish = `
uniform sampler2D mould,grain;
uniform vec3 ground;
uniform vec2 stepUV;
varying vec2 coords;
float noise(vec2 p){return texture2D(grain,(p+.5)/256.).r-.5;}
void main(){
  vec2 p = coords*vec2(1920.,1080.);
  vec4 sample0 = texture2D(mould, coords);
  float z = sample0.a*255.;
  vec3 colour = sample0.rgb;
  float speck = noise(p*.98);
  if(z<.5){
    float v = 1.2-.46*length(coords-vec2(.24,.8));
    v += noise(p*.006)*.068 + noise(p*.027)*.03 + noise(p*.16)*.047 + speck*.07;
    float spill = 1.-smoothstep(.08,.64,length((coords-vec2(.78,.8))*vec2(.88,1.)));
    v += .35*spill-.1;
    colour = ground * v + vec3(.10,.015,.005)*coords.y + speck*.023;
    colour += vec3(.06,.014,.01)*spill;
  }
  float ao = 0., shadow = 0.;
  float a = 6.283185*fract(dot(gl_FragCoord.xy,vec2(.754877666,.569840296)));
  vec2 d = vec2(cos(a),sin(a));
  for(int i=0;i<32;i++){
    float t = (float(i)+.5)/32.;
    float r = 1.+t*t*62.;
    float dz = texture2D(mould,coords+stepUV*r*d).a*255.-z;
    ao += smoothstep(.06,1.65,(dz-.65)/r)*(1.-t*.5);
    vec2 s = vec2(-.58,.78)+d*.49;
    float occ = texture2D(mould,coords+stepUV*s*(3.+t*99.)).a*255.-z;
    shadow += smoothstep(0.,22.,occ-1.-t*99.);
    d = mat2(-.73737,.67549,-.67549,-.73737)*d;
  }
  colour *= exp(-ao*vec3(.043,.06,.05)-shadow*vec3(.056,.072,.046));
  gl_FragColor=vec4(colour+speck*.014,1.);
}`;

function noiseTile(){
  let seed=85482;
  const bytes=new Uint8Array(256*256);
  for(let i=0;i<bytes.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    bytes[i]=seed>>>24;
  }
  const tex=new T.DataTexture(bytes,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}
const grain=noiseTile();
const rgb=hex=>new T.Color(hex).convertLinearToSRGB();

export function studio(canvas){
  const render=new T.WebGLRenderer({canvas,alpha:false,preserveDrawingBuffer:true});
  const cam=new T.OrthographicCamera(0,1920,0,-1080,1,2400);
  cam.position.z=1200;
  const scene=new T.Scene();
  const target=new T.WebGLRenderTarget(1920,1080,{samples:4});
  const grade=new T.Scene();
  const uniforms={mould:{value:target.texture},ground:{value:rgb('#682144')},
    grain:{value:grain},stepUV:{value:new T.Vector2(1/1920,1/1080)}};
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader:`varying vec2 coords; void main(){coords=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:finish
  }));
  plane.frustumCulled=false;
  grade.add(plane);
  render.setClearColor(0,0);
  function draw(){
    render.setRenderTarget(target);
    render.render(scene,cam);
    render.setRenderTarget(null);
    render.render(grade,cam);
  }
  function size(w){
    const width=Math.min(1920,Math.round(w)), height=Math.round(width*9/16);
    if(canvas.width===width && canvas.height===height)return;
    render.setSize(width,height,false);
    // Keep coverage on small gallery previews without allocating a full
    // HD multisampled target for every thumbnail.
    const bufferWidth=Math.min(1920,Math.max(640,width*2));
    target.setSize(bufferWidth,Math.round(bufferWidth*9/16));
  }
  function reset(bg){
    scene.traverse(o=>{
      if(o.isMesh && !o.userData.role){o.geometry.dispose();o.material.dispose()}
    });
    scene.clear();
    uniforms.ground.value=rgb(bg);
  }
  return {scene,draw,reset,size};
}
export function wax(colour,print=[0,0,0],polish=0,range=[1,0]){
  return new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{
    depthRange:{value:new T.Vector2(...range)},
    tint:{value:rgb(colour)},grain:{value:grain},
    print:{value:new T.Vector3(...print)},polish:{value:polish}
  }});
}
export function place(parent,obj,x,y,z,angle=0){
  obj.position.set(x,-y,z);
  obj.rotation.z=-angle;
  parent.add(obj);
  return obj;
}
export const group=(parent,x=0,y=0,z=0,a=0)=>place(parent,new T.Group(),x,y,z,a);
export const rand=i=>{const s=Math.sin(i*76.237+8.4)*42352.46;return s-Math.floor(s)};

// A hand-pinched lump. The rings go from the foot of the mould to its crown.
// The tapered sides of a spacer are warped along the strip's centreline.
export function lump(parent,x,y,z,w,h,depth,colour,options={}){
  const {power=2.6, round=.6, rough=1, seed=1, curve=0, angle=0,
    almond=false, print, polish, bend=0}=options;
  const vertices=[], indices=[];
  const count=w+h>115?96:48, rings=24;
  const phase=rand(seed)*6.28;
  const sw=Math.min(1,w/60),sh=Math.min(1,h/60);
  for(let j=0;j<=rings;j++){
    const theta=(j/rings*1.42-.42)*Math.PI/2;
    const r=j===rings?0:Math.pow(Math.cos(theta),round);
    for(let i=0;i<count;i++){
      const t=i*2*Math.PI/count;
      let u=Math.cos(t), v=Math.sin(t);
      const d=(Math.abs(u)**power + Math.abs(v)**power)**(-1/power);
      u*=d;v*=d;
      if(almond)v*=1-.59*Math.pow(Math.abs(u),1.8);
      const s=u*r, b=v*r;
      const wiggle=(.52*Math.sin(3*t+phase)+.34*Math.sin(7*t-phase)+.21*Math.cos(11*t+phase))*rough;
      let X=s*(w/2+sw*wiggle*2.1),Y=b*(h/2+sh*wiggle*3.1);
      X+=rough*sw*1.9*Math.sin(b*5+phase)+bend*b*b;
      Y+=rough*sh*1.5*Math.cos(s*5+phase);
      let Z=depth*Math.sin(theta);
      Z+=rough*(1.25*Math.sin(s*4+phase)*Math.cos(b*4-phase)+.68*Math.cos(b*12+phase));
      X*=1+Y*curve;
      vertices.push(X,Y,Z);
      if(j<rings){
        const k=j*count+i, l=j*count+(i+1)%count;
        indices.push(k,l,k+count,l,l+count,k+count);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return place(parent,new T.Mesh(g,wax(colour,print,polish)),x,y,z,angle);
}

// Roll out a short cord with round end caps, flatten both faces and
// pinch the inner edge of each turn. No perturbation of the pitch.
export function spacer(parent,i,k,c){
  const geo=new T.PlaneGeometry(1,1,20,48);
  const pos=geo.attributes.position;
  const half=95+rand(i+23)*11, phase=rand(i+70)*6.28;
  const thumb=rand(i+87)*128-64;
  for(let j=0;j<pos.count;j++){
    const y=pos.getY(j)*2;
    const t=pos.getX(j)*4.2;
    const a=Math.max(0,Math.abs(y)-.75)*Math.PI*2;
    const v=Math.sign(y)*(Math.min(1,Math.abs(y)/.75)*(half-15)+15*Math.sin(a));
    const u=v/half;
    const f=Math.cos(a);
    const radius=12-.35*Math.sin(u*8+phase)+.24*Math.cos(23*u-phase);
    const x=(Math.sin(t)*f*radius+Math.sin(u*6+phase)*.85+.28*Math.cos(u*11))*(1+v*k);
    const z=23*f*Math.cos(t)-5*Math.exp(-((x-3)**2+(v-thumb)**2)/336)
      +1.1*Math.cos(u*9+phase)+2*Math.sin(u*4+phase);
    pos.setXYZ(j,x,v,z);
  }
  geo.computeVertexNormals();
  return place(parent,new T.Mesh(geo,wax(c,[rand(i)*23-12,thumb,1.23])),0,0,43+rand(i)*6);
}
