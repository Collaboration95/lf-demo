import * as T from '../shared/three.module.min.js';
import {loadArm} from '../shared/arm.js';

// A fixed orthographic camera. One drawing unit is one metre in the joint file.
export async function makeArm(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true, premultipliedAlpha:true});
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true, antialias:true});
  renderer.setSize(1260,750,false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const arm = await loadArm(T, {
    shell:0xffed79, servo:0x25203d, finger:0xff4641,
    material(color, role) {
      return new T.MeshStandardMaterial({
        color, roughness:role==='servo' ? .39 : .28,
        metalness:role==='servo' ? .52 : .17
      });
    }
  });
  scene.add(arm.group);

  // Sharp rectangular reflections on the moulded edges and black servos.
  const w=512,h=256;
  const pixels=new Float32Array(w*h*4);
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const u=x/w, v=y/h;
    const key=u>.64 && u<.88 && v>.58 && v<.82 ? 5 : 0;
    const edge=u>.14 && u<.19 && v>.42 && v<.78 ? 8 : 0;
    const rim=u>.39 && u<.52 && v>.47 && v<.56 ? 3 : 0;
    pixels.set([key+edge*.6+rim, key+edge*.78+rim*.27, key+edge+rim*.21, 1],(y*w+x)*4);
  }
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.needsUpdate=true;
  scene.environment=map;
  for (const m of Object.values(arm.materials)) m.envMapIntensity=.16;
  const camera = new T.OrthographicCamera(-.453,.147,.318,-.048,.01,4);
  camera.position.set(-.32,.135,1);
  camera.lookAt(0,0,0);
  function softbox(color, power, x,y,z) {
    const light = new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
    return light;
  }
  scene.add(new T.HemisphereLight(0xeeeaff,0x6654ae,.68));
  const key = softbox(0xfff9db,2.12,-.64,1,.51);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera, {left:-.52,right:.27,top:.45,bottom:-.26,near:.1,far:3});
  key.shadow.normalBias=.0007;
  key.shadow.bias=-.00015;
  softbox(0xb6dbff,.76,.6,.4,.8);
  softbox(0x6cc7ff,5.5,.4,.35,-.8);
  softbox(0xff5a4b,1.9,-.58,-.6,.05);
  const floor = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShadowMaterial({opacity:.27,color:0x060325}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.001;
  floor.receiveShadow=true;
  scene.add(floor);
  let last;
  function render(event) {
    // Missing jaw samples hold the previous measured jaw, never the wrist angle.
    if (!event || event===last) return;
    last=event;
    arm.pose(event.joints,event.jaw);
    renderer.render(scene,camera);
  }
  canvas.addEventListener('webglcontextrestored',()=>{const pose=last;last=null;render(pose)});
  return render;
}
