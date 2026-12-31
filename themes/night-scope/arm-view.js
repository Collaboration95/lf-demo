import * as THREE from '../../shared/three.module.min.js';
import {loadArm} from '../../shared/arm.js';

// Render an electric-blue ceramic shell with a pale edge and black chrome drives.
// This is fed to the phosphor pass along with the count, never to the photo.
function material(_,role) {
  return new THREE.ShaderMaterial({
    uniforms:{base:{value:new THREE.Vector3(...{
      shell:[.21,.69,.84],servo:[.04,.17,.24],finger:[.94,.96,.32]
    }[role])}},
    vertexShader:`
      varying vec3 N,V;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        N=normalMatrix*normal; V=-view.xyz;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec3 N,V;
      uniform vec3 base;
      void main(){
        vec3 n=normalize(N),v=normalize(V);
        vec3 r=reflect(-v,n);
        float key=max(0.,dot(n,normalize(vec3(-.58,.85,.42))));
        float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
        float light=pow(max(0.,dot(r,normalize(vec3(-.6,.8,.6)))),19.);
        float strip=smoothstep(.78,.93,r.x);
        vec3 col=base*(.32+.85*key)+vec3(.7,1.,1.)*(.59*light+.7*rim);
        col+=vec3(.2,.59,.99)*strip+vec3(.27,.06,.05)*max(0.,-n.y);
        gl_FragColor=vec4(col,1.);
      }`
  });
}
export async function armView() {
  const arm=await loadArm(THREE,{material});
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setSize(820,510,false);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(24.6,820/510,.01,5);
  camera.position.set(-.49,.36,1.02);
  camera.lookAt(-.155,.094,0);
  scene.add(arm.group);
  let last;
  return (g,pose)=>{
    if(!pose)return;
    if(last!==pose){
      arm.pose(pose.joints,pose.jaw);renderer.render(scene,camera);
      last=pose;
    }
    g.drawImage(renderer.domElement,1030,100);
  };
}
