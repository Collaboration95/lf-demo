import * as T from 'three';
import {V,PI,random,between,paint,gradient} from './model.js';

export const sun=V(.237,.054,-1).normalize();
const fullVert=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const noise=`
uniform sampler2D uNoise;
float n(vec2 p){
  vec2 f=fract(p);
  return texture2D(uNoise,(floor(p)+f*f*(3.-2.*f)+.5)/512.).r;
}
float clouds(vec2 p) {
  mat2 r=mat2(1.69,-1.21,1.21,1.69);
  float c=.5*n(p);p=r*p;
  c+=.25*n(p);p=r*p;
  c+=.125*n(p);p=r*p;
  c+=.0625*n(p);p=r*p;
  c+=.031*n(p);p=r*p;
  c+=.016*n(p);return c;
}
`;
const paintSky=`
varying vec2 vUv;
uniform vec3 sun;
`+noise+`
void main(){
  vec2 p=(vUv-.5)*vec2(2.,1.)+vec2(0.,.1);
  vec3 ray=normalize(vec3(p,-1.));
  float y=ray.y;
  float radius=distance(ray,sun);
  float light=exp(-5.95*radius);
  vec3 bottom=vec3(1.,.574,.303);
  vec3 middle=vec3(.014,.312,.383);
  vec3 zenith=vec3(.003,.117,.15);
  float t=max(0.,y-.032*light);
  vec3 col=mix(bottom,middle,smoothstep(.0,.099,t));
  col=mix(col,zenith,smoothstep(.07,.265,t));
  col+=vec3(.03,.106,.126)*exp(-abs(y-.112)*44.);
  col+=vec3(.69,.24,.035)*light;
  vec2 a=p*vec2(4.1,31.)+vec2(72.,12.);
  float cirrus=clouds(a+clouds(p*13.)*.8);
  col=mix(col,vec3(1.06,.79,.533),smoothstep(.485,.78,cirrus)*(.079+.58*light));
  // Layered banks stacked higher at the edge of the bay.
  for(int i=0;i<3;i++){
    float k=float(i),x=p.x;
    float stretch=1.+k*.46;
    vec2 b=p*vec2(10.,18.)*stretch+vec2(9.6,26.)*k+vec2(3.,1.);
    float cap=.023+.019*exp(-pow(abs(6.*(x+.43)),2.))+.167*exp(-pow(abs(6.7*(x-.564)),2.));
    float cloud=clouds(b+clouds(1.98*b)*.44)+.187+(cap-y)*5.-.063*k;
    cloud-=max(0.,.033-y)*20.;
    float c=smoothstep(.578,.606,cloud);
    vec3 high=vec3(1.,.607,.39)+light*vec3(.3,.34,.27);
    vec3 shade=mix(vec3(.27,.371,.43),vec3(.68,.426,.37),light*1.36);
    vec3 bank=mix(high,shade,smoothstep(.605,.865,cloud));
    bank+=vec3(.125,.056,.022)*(clouds(b*1.7)-.35);
    col=mix(col,bank,c*(.55+k*.115)*smoothstep(.0,.07,y)*(.25+.75*smoothstep(-.16,.17,p.x)));
  }
  float low=clouds(p*vec2(8.,67.)+vec2(49.,32.));
  col+=vec3(.14,.074,.028)*smoothstep(.47,.72,low)*exp(-22.*abs(y-.041));
  col+=vec3(.44,.193,.021)*exp(-15.*radius);
  col+=vec3(.34,.253,.057)*exp(-39.*abs(radius-.042))*.54;
  col=mix(col,vec3(1.,1.,.833),1.-smoothstep(.0417,.0426,radius));
  gl_FragColor=vec4(col,1.);
}`;
function makeNoise(){
  let data=new Uint8Array(512*512);
  for(let i=0;i<data.length;i++)data[i]=random()*256;
  let t=new T.DataTexture(data,512,512,T.RedFormat);
  t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;
}
export function dusk(renderer,scene){
  const tex=makeNoise(),skymap=new T.WebGLRenderTarget(3456,1728,{depthBuffer:false});
  const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    vertexShader:fullVert,fragmentShader:paintSky,uniforms:{uNoise:{value:tex},sun:{value:sun}}
  }));
  renderer.setRenderTarget(skymap);renderer.render(pass,new T.Camera());renderer.setRenderTarget(null);
  const sky = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    vertexShader:fullVert,depthWrite:false,depthTest:false,
    fragmentShader:`
      varying vec2 vUv;
      uniform mat4 inverseProj;
      uniform mat4 viewWorld;
      uniform sampler2D sky;
      uniform float hour, shift;
      void main(){
        vec3 ray=mat3(viewWorld)*(inverseProj*vec4(vUv*2.-1.,1.,1.)).xyz;
        vec2 uv=ray.xy/max(.01,-ray.z)*vec2(.5,1.)+vec2(.5,.4);
        uv.x+=shift;
        uv.y+=min(.052,hour*.067);
        vec3 col=texture2D(sky,uv).rgb;
        float a=max(ray.y,0.);
        // Let the low sun fade into apricot and russet, keeping colour in the bay.
        vec3 dusk=mix(vec3(1.,.529,.33),vec3(.62,.283,.358),smoothstep(-.025,.101,a));
        dusk=mix(dusk,vec3(.055,.245,.327),smoothstep(.067,.263,a));
        dusk+=col*vec3(.116,.109,.152);
        col=mix(col,dusk,.78*smoothstep(.22,1.,hour));
        gl_FragColor=sRGBTransferEOTF(vec4(col,1.));
        #include <colorspace_fragment>
      }`,uniforms:{hour:{value:0},shift:{value:0},sky:{value:skymap.texture},inverseProj:{value:new T.Matrix4()},viewWorld:{value:new T.Matrix4()}}
  }));
  sky.onBeforeRender=(r,s,c)=>{
    sky.material.uniforms.inverseProj.value=c.projectionMatrixInverse;
    sky.material.uniforms.viewWorld.value=c.matrixWorld;
  };
  sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
  const env=paint(1024,512,(c,w,h)=>{
    c.fillStyle=gradient(c,0,h,[[0,'#84d2e9'],[.32,'#4588b1'],[.4,'#6eaebe'],[.486,'#ffca9c'],[.514,'#093342'],[.62,'#789396'],[.74,'#29536a'],[1,'#061e2d']]);
    c.fillRect(0,0,w,h);
    for(let i=0;i<190;i++){
      let x=between(0,w),y=between(183,262),width=between(3,19);
      c.fillStyle=i%2?'#102e40':'#1b4456';c.fillRect(x,y,width,275-y);
      c.fillStyle='#fa986b';c.fillRect(x,y,1,265-y);
      c.fillStyle='#ffe9ae';
      for(let j=y+4;j<258;j+=5)if(random()>.66)c.fillRect(x+2,j,width-4,1.5);
    }
    c.fillStyle='#fff6d2';c.fillRect(626,92,110,128);c.fillRect(51,95,38,130);
    c.fillStyle='#cce7ff';c.fillRect(828,65,31,148);
  });
  env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.61;
  const hemi=new T.HemisphereLight(0x8cd9ff,0x3b6472,.74);
  const sunlight=new T.DirectionalLight(0xffa459,3.54);sunlight.position.set(12,22,-52);
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
  sunlight.target.position.set(-2,8,-21);scene.add(sunlight.target);sunlight.castShadow=true;
  const shadow=sunlight.shadow;shadow.mapSize.set(2048,2048);shadow.radius=3;
  Object.assign(shadow.camera,{left:-23,right:23,top:15,bottom:-15,near:1,far:79});
  shadow.camera.updateProjectionMatrix();shadow.bias=-.0002;shadow.normalBias=.026;
  const key=new T.DirectionalLight(0x93c8ff,.71);key.position.set(-12,12,16);
  scene.add(hemi,sunlight,key);
  scene.fog=new T.FogExp2(0xe88c6e,.00106);
  return {tex,sunlight,key,hemi,sky};
}

export function bay(scene,noiseMap){
  const target=new T.WebGLRenderTarget(896,504,{type:T.HalfFloatType});
  const water=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.ShaderMaterial({
    uniforms:{hour:{value:0},uNoise:{value:noiseMap},reflection:{value:target.texture},sun:{value:sun},vp:{value:new T.Matrix4()}},
    vertexShader:`
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:`
    varying vec3 world;
    uniform vec3 sun;
    uniform mat4 vp;
    uniform sampler2D reflection;
    uniform float hour;
    `+noise+`
    void main(){
      vec3 d=normalize(world-cameraPosition);
      vec2 p=world.xz*vec2(1.92,4.48);
      vec2 w=vec2(n(p*.54)+.43*n(p*1.613),n(p)+.38*n(p*2.37))-.695;
      vec4 projected=vp*vec4(world,1.);
      vec2 uv=projected.xy/projected.w*.5+.5;
      vec3 ref=texture2D(reflection,clamp(uv+w*vec2(.02,.086),.001,.999)).rgb;
      vec3 r=reflect(d,normalize(vec3(.121*w.x,1.,.25*w.y)));
      float spec=pow(max(0.,dot(r,sun)),650.);
      float streak=exp(-abs(r.x-sun.x)*16.)*exp(d.y*4.);
      vec3 rgb=mix(vec3(.007,.092,.13)*(1.-hour*.47),ref,.38+.28*w.y+.27*exp(d.y*12.));
      rgb+=vec3(1.,.464,.187)*max(.07,1.-hour*1.81)*(spec*2.1+streak*max(.0,.54+w.x));
      rgb+=vec3(.006,.053,.047)*w.y*(1.-hour*.96);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`
  }));
  water.rotation.x=-PI/2;scene.add(water);
  const mirror=new T.PerspectiveCamera();
  return (r,c,hour)=>{
    water.material.uniforms.hour.value=hour;
    mirror.copy(c);mirror.position.y*=-1;
    const dir=c.getWorldDirection(V());dir.y*=-1;
    mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld();
    water.material.uniforms.vp.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    water.visible=false;r.setRenderTarget(target);r.render(scene,mirror);r.setRenderTarget(null);water.visible=true;
  };
}
