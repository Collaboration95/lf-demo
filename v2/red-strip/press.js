import * as T from 'three';
import { loadArm } from '../../shared/arm.js';

export const W=1920,H=1080, distance=1750;
export const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});
renderer.setClearColor(0x100e10);
const canvas=renderer.domElement;
document.querySelector('main').append(canvas);
function fit(){
  const width=Math.min(innerWidth,innerHeight*W/H)*Math.min(devicePixelRatio,2);
  renderer.setSize(Math.min(3840,width),Math.min(2160,width*H/W),false);
}
fit();
addEventListener('resize',fit);
const pressScale=2;
export function plate(x=0,y=0,right=W,bottom=H){
  const c=document.createElement('canvas');
  c.width=(right-x)*pressScale; c.height=(bottom-y)*pressScale;
  const ctx=c.getContext('2d');
  ctx.scale(pressScale,pressScale);
  ctx.translate(-x,-y);
  const map=new T.CanvasTexture(c);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  return {ctx,map,x,y,right,bottom};
}

// One impression of the same real arm per logged move. Keep continuous normals,
// link material and linear depth together so the pen can follow every silhouette.
const normalVS=`
varying vec3 n;
varying float z;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  n=normalMatrix*normal;
  z=p.z+1.;
  gl_Position=projectionMatrix*p;
}`;
const normalFS=`
varying vec3 n;
varying float z;
uniform float stock;
void main(){
  gl_FragColor=vec4(normalize(n).xy,z,stock);
}`;
const stocks={shell:1,servo:2,finger:3};
const material=(_,role)=>new T.ShaderMaterial({
  uniforms:{stock:{value:stocks[role]}},vertexShader:normalVS,fragmentShader:normalFS
});
export const prepareRobot=()=>loadArm(T,{material});

export function printPoses(arm, panels, target){
  const raw=target??new T.WebGLRenderTarget(W*pressScale,H*pressScale,{
    type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter
  });
  const scene=new T.Scene();
  scene.add(arm.group);
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,2);
  const v=new T.Vector3();
  renderer.setRenderTarget(raw);
  renderer.setClearColor(0,0);
  renderer.clear();
  renderer.autoClear=false;
  renderer.setScissorTest(true);
  for(const p of panels){
    const {w,h,record,view}=p;
    arm.pose(record.joints,record.jaw);
    arm.group.updateMatrixWorld(true);
    const {az,el,bank,zoom,cx,cy,tip}=view;
    const dir=new T.Vector3().setFromSphericalCoords(1, Math.PI/2-el,az);
    camera.position.copy(dir);
    camera.lookAt(0,0,0);
    camera.rotateZ(bank);
    camera.updateMatrixWorld();
    // The panel crop follows the real bounds. Zoom into the jaws on close-ups.
    const box=new T.Box3(),matrix=new T.Matrix4();
    arm.group.traverse(o=>{
      if(!o.isMesh)return;
      const geo=o.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      const {min,max}=geo.boundingBox;
      matrix.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
      for(let j=0;j<8;j++)
        box.expandByPoint(v.set(j&1?min.x:max.x,j&2?min.y:max.y,j&4?min.z:max.z).applyMatrix4(matrix));
    });
    const centre=box.getCenter(new T.Vector3());
    const size=box.getSize(new T.Vector3());
    const scale=view.scale??(Math.min(w/size.x,h/size.y)*zoom);
    const grip=arm.tip().applyMatrix4(camera.matrixWorldInverse);
    centre.lerp(grip,tip);
    if(view.anchor)centre.fromArray(view.anchor).applyMatrix4(camera.matrixWorldInverse);
    camera.left=centre.x-cx*w/scale;
    camera.right=camera.left+w/scale;
    camera.top=centre.y+cy*h/scale;
    camera.bottom=camera.top-h/scale;
    camera.updateProjectionMatrix();
    if(view.lens){
      const focal=view.lens;
      const l=-cx*w/scale,r=l+w/scale,t=cy*h/scale,b=t-h/scale;
      camera.position.copy(centre.clone().applyMatrix4(camera.matrixWorld)).addScaledVector(dir,focal);
      camera.updateMatrixWorld();
      const k=camera.near/focal;
      camera.projectionMatrix.makePerspective(l*k,r*k,t*k,b*k,camera.near,camera.far);
    }
    p.worldScale=scale;
    const {ax,ay,aw,ah}=p;
    const a=[ax,(raw.density?0:H-ay-ah),aw,ah].map(n=>Math.round(n*(raw.density??pressScale)));
    renderer.setViewport(...a);
    renderer.setScissor(...a);
    renderer.render(scene,camera);
  }
  renderer.autoClear=true;
  renderer.setScissorTest(false);
  renderer.setRenderTarget(null);
  renderer.setViewport(0,0,canvas.width,canvas.height);
  renderer.setClearColor(0x100e10);
  return raw;
}

export const pageVS=`
varying vec2 pos;
void main(){
  pos=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const inkFS=`
varying vec2 pos;
uniform sampler2D scan;
uniform float scale;
uniform float hero;
uniform float registration;
uniform vec4 mask;
uniform vec4 toAtlas;
const vec2 size=vec2(1920.,1080.);
const vec3 black=vec3(.054,.042,.054);
const vec3 red=vec3(.997,.146,.100);
const vec3 white=vec3(1.,.982,.918);
float grain(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 a=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(grain(a),grain(a+vec2(1,0)),u.x),
    mix(grain(a+vec2(0,1)),grain(a+vec2(1)),u.x),u.y);
}
float screen(vec2 p,float radius){
  vec2 st=mat2(.866,.5,-.5,.866)*p;
  return 1.-smoothstep(radius-.065,radius+.065,length(fract(st)-.5));
}
vec4 pick(vec2 p){
  if(any(lessThan(p,mask.xy)) || any(greaterThan(p,mask.zw)))return vec4(0.);
  return texture2D(scan,(p*toAtlas.xy+toAtlas.zw)/size);
}
void main(){
  vec2 p=pos*size;
  vec3 color=black;
  float opacity=1.;
  float dust=grain(floor(p*1.65));
  float ink=noise(p*.071)-.5;
  float tooth=noise(p*.31)-.5;
  // Let pressure change slowly along the contour. Reserve the dry nib
  // and its little flecks of unprinted paper for the shadows.
  float pressure=noise(p*.012);
  vec2 q=p+vec2(ink,noise(p*.084)-.5)*mix(.45,.21,hero);
  vec4 c=pick(q);
  // Tiny replay frames are printed as solid silhouettes. Leave the
  // halftone, inset outlines and registration offset for the big panel.
  if(hero==0.){
    gl_FragColor=c.a>.5 ? vec4(black,1.) : vec4(0.);
    return;
  }
  float outer=0.,edge=0.,ao=0.;
  float width=mix(1.24,4.5,hero)*(.54+.97*pressure);
  for(int j=0;j<8;j++){
    float a=float(j)*.785398;
    vec2 d=vec2(cos(a),sin(a));
    vec4 b=pick(q+width*(d+vec2(.28,-.25)));
    float dz=(b.z-c.z)*scale;
    float solid=step(.5,b.a);
    outer=max(outer,solid);
    ao+=solid*smoothstep(1.,6.,dz);
    float line=max(step(.5,abs(c.a-b.a)),smoothstep(width*1.25,width*3.,abs(dz)));
    line=max(line,smoothstep(.65,1.25,length(b.xy-c.xy)));
    edge=max(edge,line*(.72+.28*dot(d,vec2(.6,-.8))));
  }
  if(outer>0.) color=black;
  else if(pick(q+vec2(1.,1.)*width*1.6).a>0.) color=red;
  else if(c.a<.5)opacity=0.;
  if(c.a>.5){
    vec3 n=vec3(c.xy,sqrt(max(.0,1.-dot(c.xy,c.xy))));
    float light=dot(n,vec3(-.56,.64,.52))-ao*.065+ink*.035;
    vec2 offset=vec2(registration,-.8);
    float dots=screen((p+offset)/mix(4.2,7.1,hero),.33-ink*.08);
    float hatch=step(.79,fract(dot(q,vec2(.92,-.38))/6.));
    if(c.a<1.5){
      color=white;
      if(light<.42) color=mix(white,red,dots);
      if(light<.03) color=red;
      if(light<-.22)color=mix(red,black,dots);
      if(light<-.44)color=black;
      if(light>.27 && light<.38)color=mix(color,black,hatch*.67);
    }else{
      color=black;
      if(light>.36)color=mix(black,red,dots);
      if(light>.6)color=red;
      if(light>.79)color=white;
      if(c.a>2.5) color=light>.38?white:light>-.11?mix(red,white,dots):light>-.4?mix(black,red,dots):black;
      if(c.a>2.5 && hero<.5)color=light>.05?white:light>-.45?mix(red,white,dots):red;
    }
    if(edge>.675+ink*.03) color=black;
  }
  color+=(.012+.048*step(color.g,.18))*(dust-.5)+.018*tooth;
  gl_FragColor=vec4(color,1.)*opacity;
}`;

// Run the heavy brush once at double resolution and retain the cut-out ink.
// Keeping the paper on its own plane avoids re-screening the dots every frame.
export function engrave(raw,panels,live=false){
  const art=new T.WebGLRenderTarget(raw.width,raw.height,{
    depthBuffer:false,generateMipmaps:!live,minFilter:live?T.LinearFilter:T.LinearMipmapLinearFilter
  });
  const scene=new T.Scene();
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const quad=new T.PlaneGeometry(2,2);
  for(const p of panels){
    const {x,y,w,h,ax,ay,aw,ah,i}=p;
    const transform=new T.Vector4(aw/w,ah/h,ax-x*aw/w,H-ay-ah-(H-y-h)*ah/h);
    if(live)transform.set(W/w,H/h,-x*W/w,-(H-y-h)*H/h);
    const mask=new T.Vector4(x,H-y-h,x+w,H-y);
    const uniforms={
      scan:{value:raw.texture},scale:{value:p.worldScale},
      hero:{value:p.hero??(i===panels.length-1?1:0)},
      registration:{value:p.registration},
      mask:{value:mask},toAtlas:{value:transform}
    };
    const mat=new T.ShaderMaterial({
      vertexShader:`
        varying vec2 pos;
        uniform vec4 mask;
        uniform vec4 toAtlas;
        void main(){
          vec2 size=vec2(1920.,1080.);
          vec2 page=mix(mask.xy,mask.zw,uv);
          pos=page/size;
          gl_Position=vec4(2.*(page*toAtlas.xy+toAtlas.zw)/size-1.,0.,1.);
        }`,
      fragmentShader:inkFS,uniforms
    });
    scene.add(new T.Mesh(quad,mat));
    p.transform=transform;
    p.mask=mask;
  }
  function print(){
    renderer.setRenderTarget(art);
    renderer.setClearColor(0,0);
    renderer.render(scene,cam);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x100e10);
  }
  print();
  if(live){
    art.reprint=print;
    art.addEventListener('dispose',()=>{raw.dispose();scene.children.forEach(m=>m.material.dispose());quad.dispose()});
    return art;
  }
  raw.dispose();
  scene.children.forEach(m=>m.material.dispose());
  quad.dispose();
  return art;
}

export function panelMaterial(p,art,paper,drift){
  return new T.ShaderMaterial({
    vertexShader:pageVS,fragmentShader:`
      varying vec2 pos;
      uniform sampler2D arms;
      uniform sampler2D background;
      uniform vec4 mask;
      uniform vec4 toAtlas;
      uniform vec2 drift;
      uniform float height;
      void main(){
        vec2 size=vec2(1920.,1080.);
        vec2 px=pos*size-drift*height;
        vec3 bg=texture2D(background,pos).rgb;
        vec4 cutout=texture2D(arms,(px*toAtlas.xy+toAtlas.zw)/size,-.58);
        if(any(lessThan(px,mask.xy+.4))||any(greaterThan(px,mask.zw-.4)))cutout=vec4(0.);
        vec3 paper=mix(bg,vec3(0.),cutout.a)+cutout.rgb;
        vec2 g=fract(floor(pos*size*1.5)*vec2(.1031,.11369));
        g+=dot(g,g.yx+19.19);
        gl_FragColor=vec4(paper+.040*(fract(g.x*g.y)-.5),1.);
      }`,
    uniforms:{
      arms:{value:art.texture},background:{value:paper},drift:{value:drift},
      mask:{value:p.mask},toAtlas:{value:p.transform},height:{value:p.view.lens?43:7}
    }
  });
}

export function cut(points,z,material){
  // Stage units are printer's pixels. The shallow planes register precisely
  // from the reading position, but pull apart on a fast turn across the page.
  const f=1-z/distance;
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(
    ([x,y])=>[(x-W/2)*f,(H/2-y)*f,z]),3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(([x,y])=>[x/W,1-y/H]),2));
  geom.setIndex([0,3,1,1,3,2]);
  return new T.Mesh(geom,material);
}
