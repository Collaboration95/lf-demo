import * as T from 'three';
import {expose} from './film.js';

export const time = {value:0};
const size=512;
const data = new Uint8Array(size*size*4);
let seed=93;
for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  data[i]=seed>>>24;
}
const grain=new T.DataTexture(data,size,size);
grain.wrapT=grain.wrapS=T.RepeatWrapping;
grain.generateMipmaps=true;
grain.minFilter=T.LinearMipmapLinearFilter;
grain.magFilter=T.LinearFilter;
grain.needsUpdate=true;

const shadow=new T.WebGLRenderTarget(1536,1536);
shadow.depthTexture=new T.DepthTexture(1536,1536);
const lens=new T.PerspectiveCamera(86,1,1,80);
lens.position.set(.291,13.9,-10.228);
lens.lookAt(3,1,-19);
lens.updateMatrixWorld();
const depth=new T.MeshDepthMaterial({side:T.DoubleSide});
const mirror=new T.WebGLRenderTarget(1024,576,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const eye=new T.PerspectiveCamera();
export const dawn={value:0};
export const deckLight={value:0};
export const uniforms={dawn,deckLight,
  noiseTex:{value:grain},time,
  depthMap:{value:shadow.depthTexture},
  lightSpace:{value:new T.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)},
  wet:{value:mirror.texture}
};
export function renderPasses(renderer,scene,camera,ground,atmosphere,update,interior){
  if(update){
    if(interior)interior.visible=false;
    ground.visible=false;
    atmosphere.visible=false;
    scene.overrideMaterial=depth;
    renderer.setRenderTarget(shadow);
    renderer.render(scene,lens);
    scene.overrideMaterial=null;
    atmosphere.visible=true;
    eye.copy(camera);
    eye.position.y*=-1;
    eye.rotation.x*=-1;
    renderer.setRenderTarget(mirror);
    renderer.render(scene,eye);
    renderer.setRenderTarget(null);
    ground.visible=true;
    if(interior)interior.visible=true;
  }
  expose(renderer,scene,camera);
}

const common=`
uniform float dawn,deckLight;
uniform sampler2D noiseTex;
uniform float time;
varying vec3 W;
varying vec2 U;
float cloud(vec2 p){
 return texture2D(noiseTex,p/512.).r*.54+texture2D(noiseTex,p*.0043).b*.26
 + texture2D(noiseTex,p*.009).g*.13+texture2D(noiseTex,p*.02).a*.07;
}
vec3 fog(vec3 p){
 float h=max(p.y,0.);
 vec3 sky=mix(vec3(.042,.127,.19), vec3(.003,.011,.027),1.-exp(-h*4.5));
 sky+=vec3(.076,.193,.231)*exp(-length((p.xy-vec2(.43,.16))*vec2(2.3,2.8)))+vec3(.064,.125,.155)*exp(-length((p.xy-vec2(.66,.16))*vec2(2.3,3.8)));
 sky+=vec3(.259,.172,.094)*exp(-length((p.xy-vec2(-.08,.01))*vec2(3.,8.)));
 sky+=vec3(.302,.132,.03)*exp(-length((p.xy-vec2(.162,.04))*vec2(4.7,14.)));
 vec3 early=mix(vec3(.93,.61,.43),vec3(.075,.252,.412),smoothstep(-.02,.49,h));
 early+=vec3(.53,.38,.17)*exp(-length((p.xy-vec2(.37,.044))*vec2(4.,15.)));
 return mix(sky,early,dawn);
}
vec3 rolloff(vec3 light){
 light=max(light,vec3(0.));
 return clamp((light*(2.51*light+.03))/(light*(2.43*light+.59)+.14),.0,1.);
}
float film(){
 return (texture2D(noiseTex,gl_FragCoord.xy/512.).r-.5)*.025;
}
`;
const simple=`
varying vec3 W;
varying vec2 U;
void main(){
  W=(modelMatrix*vec4(position,1.)).xyz;
  U=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`;
export const skyMat=new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,vertexShader:simple,
  fragmentShader:common+`
  void main(){
   vec3 d=normalize(W-cameraPosition);
   vec2 uv=d.xz/(max(.02,d.y)+.08);
   float n=cloud(uv*1.9)+.36*cloud(uv*6.);
   vec3 c=fog(d)*(.64+n*.53)+vec3(.025,.045,.067)*smoothstep(.57,1.,n);
   if (dawn>.9){
    vec3 sun=normalize(vec3(-.258,.093,-1.));
    float dist=distance(d,sun);
    vec3 high=mix(vec3(1.,.579,.331),vec3(.136,.36,.541),smoothstep(.02,.47,d.y));
    vec2 u=d.xy/(abs(d.z)+.19);
    float base=cloud(u*vec2(5.,23.))+.38*cloud(u*vec2(17.,124.));
    float banks=smoothstep(.44,.93,base);
    vec3 puff=mix(vec3(.995,.724,.491),vec3(.363,.396,.484),smoothstep(.53,.89,base));
    c=mix(high,puff,banks*.9);
    c+=vec3(1.,.494,.18)*exp(-dist*5.77)+vec3(.62,.562,.29)*exp(-dist*17.);
    c+=vec3(1.,.81,.71)*(1.-smoothstep(.029,.03,dist));
   }
   gl_FragColor=vec4(c+film(),1.);
  }`
});

const vertex=`
varying vec3 W,N;
varying vec2 U;
varying vec4 pigment;
#ifdef INST
attribute vec4 enamel;
#elif defined(ARM)
uniform vec3 lacquer;
#endif
void main(){
 mat4 transform=modelMatrix;
 #ifdef INST
 transform*=instanceMatrix;
 pigment=enamel;
 #elif defined(ARM)
 pigment=vec4(lacquer,0.);
 #else
 pigment=vec4(1.,1.,1.,0.);
 #endif
 W=(transform*vec4(position,1.)).xyz;
 N=normalize(mat3(transform)*normal);
 U=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`;

const surface=common+`
varying vec3 N;
varying vec4 pigment;
uniform mat4 lightSpace;
uniform sampler2D depthMap;
#ifdef PRINT
uniform sampler2D artwork;
uniform float scroll;
#endif
float shadow(){
 vec4 pos=lightSpace*vec4(W+N*.028,1.);
 vec3 q=pos.xyz/pos.w*.5+.5;
 if (any(greaterThan(abs(q.xy-.5),vec2(.49)))||pos.w<0.)return 1.;
 vec2 r=vec2(.00085,.00028);
 float sum=0.;
 for(int k=0;k<7;k++){
   sum+=smoothstep(-.00024,.00019,texture2D(depthMap,q.xy+r).r-q.z+.00021);
   r=mat2(.623,.782,-.782,.623)*r;
 }
 return sum/7.;
}
vec3 viewDir;
vec3 normalWS;
vec3 paint;
float gloss;
vec3 lamp(vec3 loc,vec3 power,float blur){
 vec3 l=loc-W;
 float d=dot(l,l);
 l=normalize(l);
 float diff=max(0.,dot(normalWS,l));
 float hl=max(0.,dot(normalWS,normalize(l+viewDir)));
 float shiny=pow(hl,blur*gloss);
 return power*(paint*diff+vec3(.38*shiny+.017*pow(hl,9.))*(.09+.91*diff))/(d+1.);
}
void main(){
 viewDir=normalize(cameraPosition-W);
 float dist=distance(cameraPosition,W);
 vec3 air=fog(-viewDir);
 vec3 base=pigment.rgb;
 float mode=pigment.w;
 vec2 uv=vec2(W.x+W.z*.817,W.y+W.z*.17);
 if(abs(N.y)>.91 && W.y<.62)uv=W.xz;
 vec2 du=min(U,1.-U);
 #ifdef ARM
 du=vec2(.48);
 #endif
 float edge=1.-smoothstep(.001,.019,min(du.x,du.y));
 vec2 bevel=(1.-smoothstep(vec2(0.),clamp(fwidth(U)*.93,.0003,.11),du))*sign(U-.5);
 vec4 fine=texture2D(noiseTex,uv*.15);
 float patina=texture2D(noiseTex,uv*vec2(.026,.008)).g;
 vec4 rough=texture2D(noiseTex,uv*.011);
 float streak=texture2D(noiseTex,uv*vec2(.12,.0037)).b;
 float weather=clamp(.76+.28*patina+.21*streak+.37*(rough.g-.5)+(fine.b-.5)*.5,.1,1.52);
 #ifdef PRINT
 #ifdef BOARD
 vec2 led=vec2(U.x,(U.y*3.+2.-scroll)/5.);
 vec4 ink=texture2D(artwork,led);
 float pulse=1.+.19*sin(fract(scroll)*3.14159265);
 gl_FragColor=vec4(ink.rgb*pulse+film(),1.);
 return;
 #else
 vec4 ink=texture2D(artwork,U);
 base=mix(vec3(.022,.064,.09),ink.rgb,ink.a);
 #endif
 #endif
 if(mode>2.5){
  gl_FragColor=vec4(mix(base,air,1.-exp(-dist*.0017))+film(),1.);return;
 }
 if(mode>1.5){
   float line=fract((W.x+W.y*.67)*1.28);
   base=mix(vec3(.009,.009,.007),base,smoothstep(.45,.48,line));
 }
 paint=base*weather;
 float corrosion=smoothstep(.73,.955,patina*.43+rough.r*.38+fine.r*.27+edge*.34);
 paint=mix(paint,vec3(.10,.037,.015),corrosion);
 paint+=edge*max(0.,fine.r+streak-1.05)*.31;
 normalWS=normalize(N+.043*(fine.rgb-.5)+.016*(rough.rgb-.5));
 #if !defined(PRINT) && !defined(ARM)
 vec3 a=dFdx(W),b=dFdy(W);
 vec2 sx=dFdx(U),sy=dFdy(U);
 float orient=sign(sx.x*sy.y-sx.y*sy.x);
 vec3 tangent=normalize(a*sy.y-b*sx.y);
 vec3 bitangent=normalize(b*sx.x-a*sy.x);
 normalWS=normalize(normalWS+.43*orient*(bevel.x*tangent+bevel.y*bitangent));
 #endif
 gloss=.6+fine.b*.45;
 float rim=pow(1.-max(0.,dot(normalWS,viewDir)),3.);
 vec3 light=paint*vec3(.038,.063,.098)*(.63+.54*N.y)+vec3(.017,.032,.046)*rim;
 float shade=dist<42.?shadow():1.;
 light+=lamp(vec3(.291,13.9,-10.228),vec3(97.,126.,162.),75.)*(.105+.895*shade);
 light+=lamp(vec3(15.,13.,-29.),vec3(125.,191.,237.),98.);
 light+=lamp(vec3(-14.,9.,-8.),vec3(56.,21.,8.),56.);
 light+=lamp(vec3(8.,9.,-9.),vec3(34.,31.,23.),103.);
 light+=lamp(vec3(-6.,3.7,-11.7),vec3(6.,8.,10.),65.);
 light+=lamp(vec3(0.,30.,-34.),vec3(36.,67.,99.),73.);
 light*=mix(.29,1.,smoothstep(.0,.76,W.y));
 if(dist<10.5){
   if(cameraPosition.y>4.9&&cameraPosition.y<5.5){
     light+=lamp(vec3(-3.02,7.32,-5.59),vec3(5.73,2.77,.82),54.);
     light+=lamp(vec3(-2.32,4.11,-5.42),vec3(3.18,1.15,.29),41.);
   }
   light+=lamp(vec3(-3.,10.8,-6.8),vec3(4.8,7.9,9.8),65.);
   light+=lamp(vec3(-4.5,6.6,-7.9),vec3(2.9,1.8,.8),58.);
   light+=lamp(vec3(4.,6.6,-7.3),vec3(.72,1.5,2.1),51.);
 }
 light+=dawn*(paint*(vec3(.31,.42,.56)*(.64+.38*N.y)+vec3(.61,.29,.118)*max(0.,dot(normalWS,normalize(vec3(1.,.39,-.38)))))+rim*vec3(.058,.048,.04));
 #ifdef ARM
 light*=.75;
 light+=lamp(vec3(15.,15.,-17.),vec3(32.,29.,27.),96.);
 light+=lamp(vec3(23.,9.,-27.),vec3(147.,72.,12.),52.);
 light+=paint*vec3(.15,.14,.13)+rim*vec3(.13,.205,.255);
 // Compress the floodlight on the wrist so the yellow enamel retains detail.
 light*=1./(1.+.27*max(light.r-1.,0.));

 #endif
 #ifdef PRINT
 light=min(light,vec3(.026,.050,.082)+base*.52);
 #endif
 float haze=1.-exp(-max(0.,dist-12.)*(.002+.0045*exp(-.22*W.y)));
 float farSide=smoothstep(24.,62.,dist);
 light*=1.-farSide*.87;
 light*=mix(.53,1.,1.-smoothstep(9.5,16.,W.y));
 if(deckLight>0.){
  light+=deckLight*paint*(.40+.14*max(0.,N.z)+.19*N.y);
  light+=deckLight*vec3(1.,.5,.21)*paint*(.3+.72*max(0.,N.x))*(.5+.5*sin(W.x*.45+W.y*.13));
  light+=deckLight*.063*vec3(.32,.52,.71)*rim;
  haze*=.31;
 }
 vec3 c=pow(rolloff(light),vec3(.57));
 c=mix(c,air,haze);
 #ifdef PRINT
 float coverage=smoothstep(.5,.96,ink.r)*smoothstep(.52,.93,ink.g);
 c=mix(c,vec3(.99,.976,.91)*(.935+.05*weather),coverage*.82);
 c+=base*.04*(1.-coverage);
 #endif
 gl_FragColor=vec4(c+film(),1.);
}`;
export function robotPaint(color){
 return new T.ShaderMaterial({uniforms:{...uniforms,lacquer:{value:new T.Color(color)}},defines:{ARM:1},vertexShader:vertex,fragmentShader:surface});
}
export function enamel(artwork,board=false){
 return new T.ShaderMaterial({uniforms:{...uniforms,artwork:{value:artwork},scroll:{value:2}},
 defines:artwork?(board?{PRINT:1,BOARD:1}:{PRINT:1}):{INST:1},
 vertexShader:vertex,fragmentShader:surface});
}

export function wetApron(markings,lighting,finish,extra={},declarations=''){
 return new T.ShaderMaterial({
 uniforms:{...uniforms,...extra},vertexShader:simple,fragmentShader:declarations+common+`
 uniform sampler2D wet;
 uniform mat4 projectionMatrix;
 float seam(float x,float w){return 1.-smoothstep(w*.7,w+fwidth(x)*.5,abs(x));}
 void main(){
 vec2 uv=W.xz;
 vec3 d=normalize(W-cameraPosition);
 float dist=length(W-cameraPosition);
 vec4 grit=texture2D(noiseTex,uv*.29);
 vec4 rock=texture2D(noiseTex,uv*.067);
 float pools=cloud(uv*1.4)+.17*cloud(uv*13.);
 float water=smoothstep(.42,.69,pools+grit.g*.15);
 vec2 delta=(grit.xy-.5)*vec2(.011,.105)+(rock.rb-.5)*vec2(.013,.08);
 delta+=vec2(texture2D(noiseTex,uv*.009).rg-.5)*vec2(.004,.032);
 delta*=1.16-.88*water;
 vec2 v=gl_FragCoord.xy;
 vec4 clip=projectionMatrix*viewMatrix*vec4(W,1.);
 vec2 r=clip.xy/clip.w*vec2(.5,-.5)+.5+delta;
 vec3 reflection=texture2D(wet,r,1.2-water).rgb;
 float fr=pow(1.+d.y,4.);
 float slab=seam(mod(uv.x+2.,4.)-2.,.014)+seam(mod(uv.y+.7,5.)-2.5,.016);
${markings} float chipped=smoothstep(.29,.55,.35*grit.r+.35*rock.g+.3*pools);
 vec3 diffuse=mix(vec3(.073,.091,.109),vec3(.91,.61,.19),clamp(lane*chipped,.0,1.));
${lighting} diffuse*=.24+pool*3.45+exp(-length((uv-vec2(-2.,-10.)))*.3);
 diffuse*=.35+.7*grit.r+.34*rock.g;
 vec3 c=mix(diffuse,reflection,clamp(.074+water*.58+fr*.36,.0,.96));
 c*=.8+.27*grit.g;
 c+=pow(pool,1.66)*vec3(.168,.24,.29);
${finish} c=mix(c,fog(d),smoothstep(34.,180.,dist)*.75);
 gl_FragColor=vec4(c+film(),1.);
 }`
});
}
export const paving=wetApron(
` float lane=max(seam(uv.x-1.3,.098),seam(uv.x-15.,.105));
 lane+=seam(uv.x-1.65,.055)*step(1.,mod(-uv.y,2.));
 lane+=seam(uv.y+19.13,.093)*step(1.3,uv.x)*step(uv.x,15.);
 float rail=abs(uv.x-15.44);
 float line=seam(rail,.14);
 lane+=seam(uv.y+16.47,.081)*step(1.3,uv.x)*step(uv.x,15.);
 lane+=seam(uv.y+15.78,.35)*step(1.3,uv.x)*step(uv.x,15.)*step(.45,fract((uv.x+uv.y)*1.25));
`,
` float pool=exp(-length((uv-vec2(5.,-16.9))*vec2(.44,.51)))+exp(-length((uv-vec2(10.,-17.58))*vec2(.44,.51)));
`,
` c=mix(c,reflection*.47,line);
 c*=1.-seam(rail-.138,.026)*.89;
 c*=1.-.6*clamp(slab,.0,1.);
 float ao=length(max(abs(uv-vec2(-5.85,-14.6))-vec2(6.2,1.45),vec2(0.)));
 c*=.19+.81*smoothstep(.0,1.6,ao);
`);

export function glows(sources){
 const geo=new T.PlaneGeometry();
 const material=new T.ShaderMaterial({
   uniforms,blending:T.AdditiveBlending,depthWrite:false,transparent:true,
   vertexShader:`
    varying vec2 st;
    varying vec3 tint;
    attribute vec3 hue;
    void main(){
     vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
     p.xy+=length(modelViewMatrix[0].xyz)*position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
     p.z+=.31;
     gl_Position=projectionMatrix*p;
     st=uv*2.-1.;
     tint=hue;
    }`,
   fragmentShader:`
    varying vec2 st;
    varying vec3 tint;
    void main(){
     float r=length(st);
     float g=exp(-r*5.5)+.56*exp(-r*21.)+1.3*exp(-r*68.);
     g+=.09*exp(-abs(st.y)*85.-abs(st.x)*3.);
     gl_FragColor=vec4(tint*g*(1.-smoothstep(.57,1.,r)),1.);
    }`});
 const lamps=new T.InstancedMesh(geo,material,sources.length);
 let color=[];
 sources.forEach(([x,y,z,width,height,...tint],i)=>{
   lamps.setMatrixAt(i,new T.Matrix4().makeScale(width,height,1).setPosition(x,y,z));
   color.push(...tint);
 });
 geo.setAttribute('hue',new T.InstancedBufferAttribute(new Float32Array(color),3));
 lamps.frustumCulled=false;
 lamps.renderOrder=5;
 return lamps;
}

export function beam(x,y,z,width,length,slant,tint){
 const plane=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({
  uniforms:{...uniforms,slope:{value:slant},tint:{value:new T.Vector3(...tint)}},
  blending:T.AdditiveBlending,depthWrite:false,transparent:true,side:T.DoubleSide,
  vertexShader:`
  uniform float slope;
  varying vec2 U;
  void main(){
   U=uv;
   vec3 v=position;
   v.x=v.x+(1.-uv.y)*slope;
   v.y-=.5;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`
  varying vec2 U;
  uniform vec3 tint;
  uniform sampler2D noiseTex;
  void main(){
   float r=min(1.,abs(U.x-.5)*2./(1.-U.y*.933));
   float m=pow(1.-r*r,3.)*pow(U.y,1.24)*(1.-smoothstep(.975,1.,U.y));
   float haze=texture2D(noiseTex,gl_FragCoord.xy/512.).g;
   gl_FragColor=vec4(tint*m*(.9+.2*haze),1.);
  }`}));
 plane.position.set(x,y,z);
 plane.scale.set(width,length,1);
 return plane;
}

export function rain(rng){
 const geometry=new T.BufferGeometry();
 const count=16500;
 const slots=new Float32Array(count*6);
 for(let i=0;i<count;i++){
  let x=rng()*60-30,y=rng()*22,z=-2-rng()*38;
  slots.set([x,y,z,x,y,z],i*6);
 }
 geometry.setAttribute('position',new T.BufferAttribute(slots,3));
 const drops=new T.LineSegments(geometry,new T.ShaderMaterial({
   uniforms,blending:T.AdditiveBlending,depthWrite:false,transparent:true,
   vertexShader:`
   uniform float time;
   varying float gain;
   void main(){
    float end=mod(float(gl_VertexID),2.);
    float rate=fract(position.z*127.);
    vec3 p=position;
    p.y=mod(p.y-time*(8.+rate*3.),22.);
    p.y+=end*(.132+rate*.18);
    p.x-=p.y*.13;
    float lit=exp(-distance(p,vec3(8.,6.,-20.))*.13)+exp(-distance(p,vec3(.291,13.9,-10.228))*.17);
    gain=(.030+lit*.29)*(.45+rate)*(.06+.94*end);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`
   varying float gain;
   void main(){gl_FragColor=vec4(vec3(.67,.87,1.)*gain,1.);}`}));
 drops.frustumCulled=false;
 drops.renderOrder=6;
 return drops;
}
