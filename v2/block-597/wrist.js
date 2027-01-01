import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Angle weighting keeps long triangles on the moulded shell from pulling a
// whole bevel flat. Preserve the hard edges of the large planar faces.
function soften(geometry){
  const {position,normal}=geometry.attributes;
  const vertices=new Map(),corners=[];
  const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  const a=new T.Vector3(),b=new T.Vector3(),sum=new T.Vector3();
  for(let i=0;i<position.count;i+=3){
    points.forEach((v,k)=>v.fromBufferAttribute(position,i+k));
    const face=a.subVectors(points[1],points[0]).cross(b.subVectors(points[2],points[0])).normalize().clone();
    for(let k=0;k<3;k++){
      const v=points[k],key=v.toArray().map(n=>Math.round(n*20000)).join();
      if(!vertices.has(key))vertices.set(key,[]);
      const angle=a.subVectors(points[(k+1)%3],v).angleTo(b.subVectors(points[(k+2)%3],v));
      const shared=vertices.get(key);
      shared.push({face,angle});
      corners.push({face,shared});
    }
  }
  corners.forEach(({face,shared},i)=>{
    sum.set(0,0,0);
    for(const other of shared)if(face.dot(other.face)>.55)sum.addScaledVector(other.face,other.angle);
    sum.normalize();normal.setXYZ(i,sum.x,sum.y,sum.z);
  });
  normal.needsUpdate=true;
}

export function finishArm(arm){
  const shells=new Set();
  arm.group.traverse(o=>{if(o.userData.role==='shell')shells.add(o.geometry)});
  shells.forEach(soften);
  const {wrist_camera_board_link:camera,wrist_camera_mount_link:bracket}=arm.links;
  const rubber=new T.MeshStandardMaterial({color:'#122838',roughness:.95});
  const steel=new T.MeshStandardMaterial({color:'#56747d',roughness:.78});
  bracket.children[0].material=steel;
  const body=camera.children[0];
  body.material=rubber;
  body.geometry.dispose();
  body.geometry=new RoundedBoxGeometry(.032,.027,.014,3,.003);
  const add=(group,geo,material,...xyz)=>{
    const m=new T.Mesh(geo,material);m.position.set(...xyz);
    m.castShadow=m.receiveShadow=true;group.add(m);
  };
  // Matte cable clips over the paired fasteners on the joint covers.
  const clip=new T.MeshStandardMaterial({color:'#247879',roughness:.91});
  add(arm.links.wrist_link,new RoundedBoxGeometry(.018,.013,.006,2,.002),clip,0,-.004,.045);
  add(arm.links.upper_arm_link,new RoundedBoxGeometry(.022,.015,.005,2,.002),clip,-.003,.002,.052);
  add(arm.links.wrist_link,new RoundedBoxGeometry(.006,.013,.021,2,.002),arm.materials.shell,-.021,-.046,.02);
  // A ribbed cover over the round servo cap in the opening side view.
  const hand=arm.links.gripper_link;
  add(hand,new RoundedBoxGeometry(.035,.0025,.021,2,.001),arm.materials.shell,-.011,-.026,-.024);
  for(let k=0;k<7;k++)add(hand,new RoundedBoxGeometry(.0016,.00155,.015,2,.0006),arm.materials.shell,-.023+k*.004,-.0276,-.024);
  // Recessed bands, heat sink and strain relief on the back of the board.
  add(camera,new RoundedBoxGeometry(.033,.0275,.002,2,.001),steel,0,0,.006);
  for(let i=-2;i<=2;i++)add(camera,new T.BoxGeometry(.021,.0015,.002),steel,0,i*.0037,.012);
  add(camera,new T.BoxGeometry(.009,.007,.009),rubber,0,-.015,.005);
  const leads=[[.003,.084,-.009],[.003,.092,.007],[.002,.089,.033],[-.005,.065,.046],[-.01,.026,.042],[-.006,.011,.034],[0,0,.025]];
  const cable=new T.CatmullRomCurve3(leads.map(p=>new T.Vector3(...p)));
  add(bracket,new T.TubeGeometry(cable,28,.0023,8),rubber,0,0,0);
}
