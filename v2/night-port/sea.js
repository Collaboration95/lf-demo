import * as T from 'three';
import {uniforms,skyMat} from './light.js';
import {parent,shop,iron,graphite,rubber,crane,zinc,safety} from './yard.js';
export function sea(scene){
 const sky=new T.Mesh(new T.SphereGeometry(641,64,32),skyMat);
 sky.renderOrder=-2;
 const air=parent(scene);air.add(sky);
 const ground=new T.Mesh(new T.PlaneGeometry(890,890),new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec3 W; varying vec4 proj;
   void main(){
    W=(modelMatrix*vec4(position,1.)).xyz;
    proj=projectionMatrix*viewMatrix*vec4(W,1.);
    gl_Position=proj;
   }`,
  fragmentShader:`
  varying vec3 W;
  varying vec4 proj;
  uniform sampler2D noiseTex,wet;
  uniform float time,dawn;
  void main(){
   vec2 uv=W.xz;
   vec2 s=vec2(1.,3.7);
   vec3 a=texture2D(noiseTex,uv*s*.0035+time*.00042).rgb-.5;
   vec3 b=texture2D(noiseTex,uv*s*.011-time*.0007).rgb-.5;
   vec3 c=texture2D(noiseTex,uv*s*.039+time*.00083).rgb-.5;
   vec3 slope=a+b*.63+c*.44;
   vec3 d=normalize(W-cameraPosition);
   vec2 q=proj.xy/proj.w*vec2(.5,-.5)+.5;
   vec2 delta=slope.xy*vec2(.015,.152)*smoothstep(.0,.15,-d.y);
   vec3 ref=texture2D(wet,q+delta,.76).rgb;
   float f=pow(1.+d.y,3.);
   vec3 sea=mix(vec3(.03,.102,.154),ref,.42+.47*f)+.043*slope.x;
   float glint=exp(-abs(d.x-(dawn>.9?-.247:.392)+delta.y*1.23)*28.);
   sea+=vec3(1.,.61,.35)*glint*(.1+(1.-smoothstep(-.67,-.31,slope.y))*1.44);
   gl_FragColor=vec4(sea,1.);
  }`
 }));
 ground.rotation.x=-Math.PI/2;
 scene.add(ground);
 return {air,ground};
}
export function shoreline(scene,offset=0){
 const b=shop(parent(scene,offset)),{box,pipe,bulb,bar,build}=b;
 for(let i=-4;i<=4;i++){
  const x=i*64+18,z=-339-44*Math.cos(i*7.5);
  for(let s of [-1,1]){
   bar([x+s*15,0,z],[x+s*8,45,z],1.68,1.71,graphite);
   bar([x+s*15,4,z],[x+s*3,16,z],.98,1.22,iron);
   bar([x+s*8,45,z],[x,68,z],1.36,1.84,graphite);
   pipe([x,68,z],[x+s*35+9,45,z],.24,graphite);
   bar([x+s*15,0,z-8],[x+s*8,45,z-8],1.54,1.71,graphite);
  }
  box(x,15.4,z,30,2,2,graphite);
  box(x+9,45,z,83,2.26,3.05,graphite);box(x-18,48,z,10,5,5,iron);
  for(let n=-3;n<=3;n++)bulb(x+10+n*10,44,z+1.73,.64,.53,[.97,.62,.26],6.27);
  bulb(x,68,z,.63,.72,[1.3,.09,.02],7.2);
  for(let k=0;k<9;k++){
   const h=2.3+1.4*Math.cos(k*4.68);
   box(x-32+k*8,h*.5,-292,9,h,14,iron);
   bulb(x-32+k*8,h,-284,.52,.27,[1,.6,.24],6);
  }
 }
 build();
}
