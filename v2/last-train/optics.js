import * as T from 'three';

const vertexShader=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
function filter(fragmentShader,uniforms) {
  let quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,depthWrite:false,depthTest:false
  }));quad.frustumCulled=false;return quad;
}
const spread=`
varying vec2 vUv;
uniform sampler2D frame;
uniform vec2 axis;
uniform float threshold;
void main(){
  vec3 sum=vec3(0.);
  float weight=0.;
  for(int i=-6;i<=6;i++){
    vec3 c=texture2D(frame,vUv+float(i)*axis).rgb;
    float w=exp(-.084*float(i*i));weight+=w;
    sum+=min(vec3(1.36),max(vec3(0.),c-threshold))*w;
  }
  gl_FragColor=vec4(sum/weight,1.);
}`;
// Depth-sensitive contact shading, mild field curvature, diffusion around practical lights.
const finish=`
varying vec2 vUv;
uniform sampler2D frame;
uniform sampler2D bloom;
uniform sampler2D depth;
uniform vec2 pixel;
uniform vec2 clip;
uniform float lens;
uniform float focus;
float dist(vec2 uv){
  float d=texture2D(depth,uv).x;
  return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
}
float random(vec2 co){return fract(52.982*fract(dot(co,vec2(.06711056,.00583715))));}
void main(){
  vec2 uv=vUv;
  float z=dist(uv);
  float grain=random(gl_FragCoord.xy);
  float blur=smoothstep(1.5,12.,max(0.,focus-z))*3.5+smoothstep(31.,148.,z)*1.55;
  float a=grain*6.283;
  vec2 v=vec2(cos(a),sin(a));
  vec3 c=texture2D(frame,uv).rgb;
  float occ=0.;
  const mat2 rotate=mat2(-.73737,.67549,-.67549,-.73737);
  if(z<110.){
    float sampleSize=clamp(lens*.44/z,2.,40.);
    float r=.157;
    for(int i=0;i<8;i++){
      vec2 d=pixel*v*sampleSize*r;
      float h=z-dist(uv+d),l=z-dist(uv-d);
      // Opposed probes cancel the slope of an unoccluded surface.
      vec2 delta=vec2(h,l);
      vec2 occl=delta*inversesqrt(delta*delta+vec2(.194*r*r));
      occl*=vec2(1.)-smoothstep(vec2(.37),vec2(1.37),abs(delta));
      occ+=clamp(occl.x+occl.y-.045,0.,1.);
      r+=.114;v=rotate*v;
    }
    occ*=.098;
  }
  if(blur>.05){
    for(int i=0;i<10;i++){
      c+=texture2D(frame,uv+pixel*v*sqrt((float(i)+.5)*.1)*blur).rgb;
      v=rotate*v;
    }
    c/=11.;
  }
  c*=1.-occ;
  vec3 glow=texture2D(bloom,uv).rgb;
  c+=glow*vec3(.56,.41,.28);
  vec3 p=pow(max(c,vec3(.0)),vec3(.45454));
  float luma=dot(p,vec3(.243,.67,.087));
  p=mix(vec3(luma),p,1.135);
  p=(p-.39)*1.094+.39;
  p+=vec3(.006,.017,.036)*(1.-smoothstep(.0,.55,luma));
  p+=vec3(.046,.006,-.013)*smoothstep(.39,.9,luma);
  float vignette=dot(uv-.5,uv-.5);
  p*=1.-.48*vignette;
  p+=(grain-.5)*.027;
  gl_FragColor=vec4(p,1.);
}`;
export function optics(r,scene,camera){
  let frame=new T.WebGLRenderTarget(1,1,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)});
  const glow1=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
  const glow2=glow1.clone();
  const horizontal=filter(spread,{frame:{value:frame.texture},axis:{value:new T.Vector2()},threshold:{value:.57}});
  const vertical=filter(spread,{frame:{value:glow1.texture},axis:{value:new T.Vector2()},threshold:{value:0}});
  const uniforms={frame:{value:frame.texture},bloom:{value:glow2.texture},depth:{value:frame.depthTexture},
    clip:{value:new T.Vector2(camera.near,camera.far)},pixel:{value:new T.Vector2()},lens:{value:1},focus:{value:18}};
  const develop=filter(finish,uniforms);
  const ortho=new T.Camera();
  return (focus)=>{
    let w=r.domElement.width,h=r.domElement.height;
    if(frame.width!==w||frame.height!==h){
      frame.setSize(w,h);glow1.setSize(Math.round(w/4),Math.round(h/4));glow2.setSize(glow1.width,glow1.height);
      horizontal.material.uniforms.axis.value.set(.00252,0);vertical.material.uniforms.axis.value.set(0,.00448);
      uniforms.pixel.value.set(1/w,1/h);
    }
    uniforms.lens.value=h/(2*Math.tan(camera.fov*Math.PI/360));
    uniforms.focus.value=focus;
    r.setRenderTarget(frame);r.render(scene,camera);
    r.setRenderTarget(glow1);r.render(horizontal,ortho);
    r.setRenderTarget(glow2);r.render(vertical,ortho);
    r.setRenderTarget(null);r.render(develop,ortho);
  };
}
