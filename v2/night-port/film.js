import * as T from 'three';

// The yard is shaded in display space. Keep the board pin-sharp and let
// only the distant ship lights scatter beyond a pixel.
const frame=new T.WebGLRenderTarget(1,1,{samples:4});
frame.depthTexture=new T.DepthTexture(1,1);
const smaller=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true});
const stage=new T.Scene();
const screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
const uniforms={
 image:{value:frame.texture},depth:{value:frame.depthTexture},
 veil:{value:smaller.texture},pixel:{value:new T.Vector2()}
};
const vertexShader=`
 varying vec2 p;
 void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const blur=new T.ShaderMaterial({
 uniforms,vertexShader,
 fragmentShader:`
 varying vec2 p;
 uniform sampler2D image;
 uniform vec2 pixel;
 void main(){
  vec3 c=vec3(0.);
  for(int i=0;i<4;i++){
    vec3 light=texture2D(image,p+pixel*vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)).rgb;
    c+=light*light*smoothstep(.48,.95,max(max(light.r,light.b),light.g));
  }
  gl_FragColor=vec4(.25*c,1.);
 }`
});
const grade=new T.ShaderMaterial({
 uniforms,vertexShader,
 fragmentShader:`
 varying vec2 p;
 uniform sampler2D image,depth,veil;
 uniform vec2 pixel;
 float readZ(vec2 uv){
  return .4/(1.-texture2D(depth,uv).r*(1.-.4/740.));
 }
 void main(){
  float z=readZ(p);
  vec4 source=texture2D(image,p);
  // Keep the two original SVGs out of the bloom and colour grade.
  if(abs(source.a-.4)<.002){gl_FragColor=vec4(source.rgb,1.);return;}
  vec3 color=source.rgb;
  if(z>36.){
   float radius=smoothstep(36.,310.,z)*1.21;
   vec2 off=vec2(.419,.909)*radius*pixel;
   vec3 b=color;
   for(int i=0;i<6;i++){
    b+=texture2D(image,p+off).rgb;
    off=mat2(.5,-.866,.866,.5)*off;
   }
   color=b/7.;
  }else{
   // Depth discontinuities at the steel seams and guide pivots.
   float occlusion=0.;
   vec2 dir=vec2(.924,.382);
   for(int j=0;j<6;j++){
    vec2 d=dir*pixel*(3.+float(j)*1.65);
    float a=z-readZ(p+d),b=z-readZ(p-d);
    occlusion+=smoothstep(.023,.19,a+b)*(1.-smoothstep(.2,1.03,max(abs(a),abs(b))));
    dir=mat2(.500,-.866,.866,.500)*dir;
   }
   color*=1.-.053*occlusion;
  }
  vec3 haze=textureLod(veil,p,1.7).rgb*.117+textureLod(veil,p,3.7).rgb*.23+textureLod(veil,p,5.1).rgb*.326;
  color+=haze*(1.-.7*color);
  color*=1.047-.45*dot(p-.5,p-.5);
  color=clamp((color-.21)*1.055+.21,0.,1.);
  gl_FragColor=vec4(color,1.);
 }`
});
const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur);
quad.frustumCulled=false;
stage.add(quad);

export function expose(renderer,scene,camera){
 const {x:w,y:h}=renderer.getDrawingBufferSize(new T.Vector2());
 frame.setSize(w,h);
 smaller.setSize(w>>2,h>>2);
 uniforms.pixel.value.set(1/w,1/h);
 renderer.setRenderTarget(frame);
 renderer.render(scene,camera);
 quad.material=blur;
 renderer.setRenderTarget(smaller);
 renderer.render(stage,screen);
 quad.material=grade;
 renderer.setRenderTarget(null);
 renderer.render(stage,screen);
}
