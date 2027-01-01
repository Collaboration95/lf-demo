import * as T from 'three';
import {noise} from './field.js';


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
    uniforms:{size:{value:new T.Vector2()},progress:{value:0},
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
      uniform float progress;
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
