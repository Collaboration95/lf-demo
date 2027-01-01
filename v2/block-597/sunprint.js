import * as T from 'three';

// The near-orthographic camera gives every texel the same world scale.
// Add a contact term from the depth buffer, keeping the slide type in the DOM.
export function sunprint(renderer,camera){
  const target=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:4,
    colorSpace:T.SRGBColorSpace
  });
  const screen=new T.Scene(), quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={
    image:{value:target.texture},depth:{value:target.depthTexture},
    size:{value:new T.Vector2()},zoom:{value:1},
    clip:{value:new T.Vector2(camera.near,camera.far)}
  };
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
    varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    uniform sampler2D image;
    uniform sampler2D depth;
    uniform vec2 size,clip;
    uniform float zoom;
    varying vec2 st;
    float viewZ(vec2 uv){return mix(clip.x,clip.y,texture2D(depth,uv).x);}
    float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      float z=viewZ(st);
      vec3 c=texture2D(image,st).rgb;
      float g=grain(gl_FragCoord.xy);
      vec2 slope=vec2(dFdx(z),dFdy(z));
      float scale=size.x*zoom/56.;
      vec2 d=vec2(cos(g*6.283),sin(g*6.283));
      mat2 turn=mat2(-.737,.676,-.676,-.737);
      if(z<108.){
        float occ=0.;
        for(int i=0;i<12;i++){
          float s=(float(i)+.8)/12.;
          float r=(.035+.56*s*s);
          vec2 o=d*r*scale;
          float dz=z-viewZ(st+o/size);
          float bias=clamp(dot(o,slope),-7.*r,7.*r);
          bias+=min(0.,-length(slope)*.63);
          occ+=smoothstep(.025,.055+r*.42,dz+bias)*(1.-smoothstep(.12,1.15,abs(dz)));
          d=turn*d;
        }
        c*=exp(-vec3(1.62,1.42,1.21)*occ/12.);
      }
      float blur=clamp(max(65.-z,z-92.)*.22,0.,2.9);
      if(blur>.15 && z<150.){
        vec3 a=c;
        for(int i=0;i<8;i++){
          a+=texture2D(image,st+d*(blur*sqrt((float(i)+1.)*.125)*size.x/1920.)/size).rgb;
          d=turn*d;
        }
        c=a/9.;
      }
      float l=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(l),c,1.075);
      c=mix(c,c*vec3(1.025,1.,.955),smoothstep(.33,1.,l));
      c+=vec3(.001,.003,.008)*(1.-l);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=.012*(g-.5);
    }`
  })));
  return (scene,moving)=>{
    const size=renderer.getDrawingBufferSize(uniforms.size.value);
    const samples=moving?0:4;
    if(target.samples!==samples)target.dispose();
    target.samples=samples;
    target.setSize(size.x,size.y);
    uniforms.zoom.value=camera.zoom*56/(camera.right-camera.left);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(screen,quadCam);
  };
}
