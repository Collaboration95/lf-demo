import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {loadArm} from '../../shared/arm.js';
import {random,surface} from './stock.js';

function solid(parent,geometry,material,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

// Work in the camera's mounting frame. Only the back, port and heat sink face out.
function camera(links){
  const board=links.wrist_camera_board_link;
  board.remove(board.children[0]);
  const matte=new T.MeshStandardMaterial({color:0x151719,roughness:.79});
  const edge=new T.MeshStandardMaterial({color:0x424244,metalness:.46,roughness:.55});
  const cord=new T.MeshStandardMaterial({color:0x1d1917,roughness:.59});
  const band=new T.MeshStandardMaterial({color:0xe4a331,metalness:.28,roughness:.5});
  links.wrist_camera_mount_link.children[0].material=edge;
  const box=(m,x,y,z,w,h,d,r=.0006)=>solid(board,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
  box(matte,0,0,.001,.034,.025,.015,.002);
  box(edge,0,0,.004,.0348,.0258,.001);
  box(matte,.005,.003,-.008,.011,.009,.006);
  for(let i=0;i<6;i++)box(edge,-.014+.002*i,0,-.007,.001,.018,.002);
  box(band,.005,.003,-.011,.008,.005,.001);
  const path=[[5,3,-11],[5,5,-21],[2,21,-33],[-5,57,-32],[-12,76,-3],[-15,79,33],[-13,84,52]];
  const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p).multiplyScalar(.001)));
  solid(board,new T.TubeGeometry(line,42,.0023,10,false),cord);
}
export async function robot(data){
  const arm=await loadArm(T,{
    shell:0xd0c9be,servo:0x343335,finger:0xc38d44,
    material:(color,role)=>new T.MeshStandardMaterial({color,roughness:role==='shell'?.54:.63,metalness:role==='shell'?.12:.25})
  });
  const smooth=new Set();
  arm.group.traverse(node=>{
    if(node.userData.role==='shell'&&!smooth.has(node.geometry)){
      smooth.add(node.geometry);
      toCreasedNormals(node.geometry,Math.PI*.29,.00004);
    }
  });
  camera(arm.links);
  // Clone once at the recorded high park. Navigating from a moving replay
  // must never leave the opening illustration partway through a grasp.
  const park=data.gap.items.at(-1);
  arm.pose(park.joints,park.jaw);
  return {arm,parked:arm.group.clone()};
}

function walnut(){
  const g=surface(2048,1024),rng=random(282);
  g.fillStyle='#4f3125';g.fillRect(0,0,2048,1024);
  for(let i=0;i<19000;i++){
    g.globalAlpha=rng()*.085;
    g.fillStyle=rng()<.5?'#231409':'#d49e62';
    g.fillRect(rng()*2900-850,rng()*1024,60+rng()*820,.5+rng()*2);
  }
  for(let i=0;i<480;i++){
    const y=rng()*1024,phase=rng()*6,cycles=2+5*rng();
    g.strokeStyle=i%3?'#261508':'#f18d59';
    g.globalAlpha=.03+.045*rng();
    g.lineWidth=.8+rng()*2;
    g.beginPath();
    for(let x=0;x<=2048;x+=16){
      const ray=Math.sin(x*.003+y*.018)*6+Math.sin(x*.011+y*.04)*1.6;
      g.lineTo(x,y+ray+Math.sin(x*cycles*.001+phase)*4);
    }
    g.stroke();
  }
  const map=new T.CanvasTexture(g.canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return map;
}

export function bench(ctx,scene){
  const deck=new T.Group();
  deck.position.set(1600,-535,570);deck.scale.setScalar(3300);
  scene.add(deck);
  const rig=new T.Group();
  rig.rotation.y=.68;rig.add(ctx.parked);deck.add(rig);
  // A rubber-backed mounting plate beds the arm on the counter.
  const surfaceY=-.007;
  const metal=new T.MeshStandardMaterial({color:0x8d877e,roughness:.39,metalness:.76});
  const rubber=new T.MeshStandardMaterial({color:0x16171a,roughness:.82});
  solid(rig,new RoundedBoxGeometry(.135,.0035,.131,2,.0014),rubber,-.025,-.00525,0);
  solid(rig,new RoundedBoxGeometry(.134,.004,.13,3,.0018),metal,-.025,-.0017,0);
  for(const x of [-.083,.033])for(const z of [-.056,.056]){
    solid(rig,new T.CylinderGeometry(.0047,.0047,.0026,16),rubber,x,.001,z);
    solid(rig,new T.CylinderGeometry(.0034,.0034,.003,6),metal,x,.002,z);
  }
  const wood=new T.MeshStandardMaterial({map:walnut(),roughness:.37,metalness:.12});
  solid(deck,new T.BoxGeometry(1.5,.032,.56),wood,-.329,surfaceY-.016,.22);
  const patch=surface(128,128);
  const fade=patch.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#000');fade.addColorStop(.5,'#0009');fade.addColorStop(1,'#0000');
  patch.fillStyle=fade;patch.fillRect(0,0,128,128);
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(patch.canvas),transparent:true,depthWrite:false});
  function contact(x,z,w,h,yaw){
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),shade);
    plane.rotation.set(-Math.PI/2,0,yaw);
    plane.position.set(x,surfaceY+.0002,z);deck.add(plane);
  }
  contact(-.018,.016,.286,.231,.68);
  function block(x,z,yaw,color){
    const lacquer=new T.MeshStandardMaterial({color,roughness:.4,metalness:.03});
    const block=solid(deck,new RoundedBoxGeometry(.078,.026,.026,3,.0017),lacquer,x,surfaceY+.013,z);
    block.rotation.y=yaw;
    contact(x,z,.132,.052,yaw);
  }
  block(-.162,.144,-.53,0x047565);
  block(-.084,.224,.28,0xf3aa13);
  block(-.272,.205,.22,0xb62b21);
  block(-.301,.116,1.36,0x175fba);
  block(-.454,.158,-.15,0xe69911);
  const glint=new T.PointLight(0xffce8d,425000,1920,2);
  glint.position.set(428,30,386);
  scene.add(glint);
  const key=scene.children[0];
  key.position.set(390,1460,1540);key.intensity=2.03;
  key.target.position.set(1460,-150,890);scene.add(key.target);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-1260,right:870,top:1200,bottom:-1030,near:50,far:4000});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.radius=5;key.shadow.bias=-.0002;key.shadow.normalBias=2;
  key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;
  const rim=new T.DirectionalLight(0xffce86,2.6);
  rim.position.set(2250,850,105);rim.target=key.target;
  rim.castShadow=true;
  rim.shadow.camera.copy(key.shadow.camera);
  rim.shadow.mapSize.set(1024,1024);
  rim.shadow.radius=7;rim.shadow.bias=-.0004;rim.shadow.normalBias=2;
  rim.shadow.autoUpdate=false;rim.shadow.needsUpdate=true;
  scene.add(rim);
  scene.environmentIntensity=.31;
}
