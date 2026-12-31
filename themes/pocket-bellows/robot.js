import {finish} from './finish.js';
import * as T from '../../shared/three.module.min.js';
import {loadArm} from '../../shared/arm.js';

// All views share the native joint frames of the SO-101. Units are metres.
export async function robot(canvas,detail=false,mirrored=null) {
  const opts={antialias:true,alpha:true,preserveDrawingBuffer:true};
  const context=canvas.getContext('webgl2',opts) || canvas.getContext('webgl',opts);
  if(!context) return null;
  const renderer=new T.WebGLRenderer({canvas,context,...opts});
  const scene=new T.Scene();
  const height=detail ? .135 : .349, width=height*canvas.width/canvas.height;
  const cam=new T.OrthographicCamera(-width/2,width/2,height/2,-height/2,.001,5);
  const arm=await loadArm(T,{
    shell:0xfbff81,servo:0x272443,finger:detail?0x282849:0xff5356,
    material:(color,role)=>new T.MeshStandardMaterial({
      color,metalness:role==='servo' ? .53 : .13,roughness:role==='finger' ? .34 : .32,
    })
  });
  function key(hex,x,y,z,intensity) {
    const light=new T.DirectionalLight(hex,intensity);
    light.position.set(x,y,z); scene.add(light);
    return light;
  }
  const main=key(0xfff4e0,-1,1.7,1,2.55);
  key(0xbfdfff,1,.25,.5,1.2);
  key(0x96caff,-.3,.4,-1,3.4);
  key(0xff7b65,-.8,-.45,-.22,2.35);
  scene.add(new T.HemisphereLight(0xfffaff,0xc4b3ff,1.18));
  const closeup=arm.links.gripper_link;
  const glint={value:0};
  let block;
  if(detail) {
    // Camera and wrist stay outside this cutaway. The joint is still live.
    arm.links.wrist_camera_mount_link.visible=false;
    arm.links.wrist_camera_board_link.visible=false;
    scene.add(closeup);
    finish(arm,glint,mirrored);
    // A small enamel block just outside the fixed finger's reach.
    const box=new T.BoxGeometry(1,1,1,16,16,16);
    const {position,normal}=box.attributes;
    const p=new T.Vector3(), core=new T.Vector3();
    for(let i=0;i<position.count;i++) {
      p.fromBufferAttribute(position,i);
      core.copy(p).clampScalar(-.4375,.4375);
      p.sub(core).normalize();
      normal.setXYZ(i,p.x,p.y,p.z);
      p.multiplyScalar(.0625).add(core);
      position.setXYZ(i,p.x,p.y,p.z);
    }
    block=new T.Mesh(box,new T.MeshStandardMaterial({color:0x14d8c8,roughness:.26}));
    block.scale.setScalar(.022);
    block.position.set(-.042,-.037,0);
    block.rotation.set(.57,-.33,-.19);
    scene.add(block);
    closeup.rotation.set(-Math.PI/2,0,0);
    cam.position.set(.27,-.26,1); cam.lookAt(0,0,0);
  } else {
    scene.add(arm.group);
    cam.position.set(-.47,.34,1.23); cam.lookAt(-.169,.125,.045);
  }
  function render(joints,jaw,angle=0,light=0) {
    arm.pose(joints,jaw);
    if(detail) {
      glint.value=angle<0?1:0;
      block.visible=angle>=0;
      closeup.rotation.set(-Math.PI/2,0,angle,'ZXY');
      closeup.position.set(-.009,.052,0);
    }
    main.position.x=-1+.12*Math.sin(light);
    renderer.render(scene,cam);
  }
  function dispose() {
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    renderer.dispose();
  }
  return {render,dispose};
}
