import * as T from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {V,box,lit,flat,mesh} from './model.js';

// Keep the recorded wrist transform and soften the CAD tessellation on this copy.
export function fitCamera(arm){
  arm.group.traverse(m=>{
    if(m.userData.role==='shell')m.geometry=toCreasedNormals(m.geometry,.88,.00005);
  });
  const board=arm.links.wrist_camera_board_link;
  board.clear();
  const matte=lit(0x121a25,.82,.08),rubber=lit(0x17222e,.69,.02);
  const clamp=lit(0x59707a,.55,.38);
  box(board,matte,0,0,.002,.034,.031,.014,.0025);
  box(board,rubber,0,0,.01,.03,.027,.005,.001);
  box(board,clamp,0,0,-.006,.029,.027,.002);
  for(let i=-2;i<=2;i++)box(board,clamp,i*.004,.0157,.002,.002,.0008,.008);
  box(board,flat(0x62dfbb),-.011,.0158,.003,.003,.001,.003);
  box(board,rubber,.017,0,0,.01,.009,.007,.001);
  // A short service loop returning along the bracket to the wrist.
  const mount=arm.links.gripper_link;
  const path=new T.CatmullRomCurve3([V(.02,.071,.002),V(.034,.074,.01),
    V(.038,.06,.037),V(.026,.025,.047),V(.019,.012,.026),V(.018,.008,0)]);
  mesh(mount,new T.TubeGeometry(path,30,.0024,8),matte);
  box(mount,clamp,.019,.011,.019,.008,.009,.009,.001);
}
