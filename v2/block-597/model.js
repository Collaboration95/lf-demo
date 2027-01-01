import * as T from 'three';
export const pi = Math.PI;
let seed = 15237;
export const rand = (a=0,b=1) => {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
  return a+(b-a)*seed/4294967296;
};
export const pick = a => a[Math.floor(rand(0,a.length))];

export function model(scene){
  seed=15237;
  const cube = new T.BoxGeometry(), cylinder = new T.CylinderGeometry(1,1,1,8);
  const cap = new T.IcosahedronGeometry(1,0), ball = new T.IcosahedronGeometry(1,1);
  const standard = new T.MeshStandardMaterial({roughness:.87, metalness:0});
  const batches = new Map();
  const obj = new T.Object3D();
  const palette = new T.Color();
  const yAxis = new T.Vector3(0,1,0);
  function shape(geometry, color, x, y, z, w,h,d, rx=0,ry=0,rz=0,cast=true,key=''){
    if(!batches.has(geometry)) batches.set(geometry,new Map());
    const groups = batches.get(geometry);
    const bucket = key || (cast?'sun':'fill');
    if(!groups.has(bucket)) groups.set(bucket,{cast,parts:[]});
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    if(rx.isQuaternion) obj.quaternion.copy(rx);
    else obj.rotation.set(rx,ry,rz);
    obj.updateMatrix();
    groups.get(bucket).parts.push([obj.matrix.clone(),palette.set(color).clone()]);
  }
  const box = (...args)=>shape(cube,...args);
  const puff = (...args)=>shape(ball,...args);
  const leaf = (...args)=>shape(cap,...args);
  function rod(color, a,b, radius, cast=true){
    const v = new T.Vector3().fromArray(a), t = new T.Vector3().fromArray(b);
    const c = v.clone().lerp(t,.5), length = v.distanceTo(t);
    const q = new T.Quaternion().setFromUnitVectors(yAxis, t.sub(v).normalize());
    shape(cylinder,color,c.x,c.y,c.z,radius,length,radius,q,0,0,cast);
  }
  // Soft local occlusion under structures, recessed walls and overhangs.
  const fades = {};
  function fade(x,y,z,w,h,alpha=.4,mode='ground',tint='#362846'){
    if(!fades[mode]){
      const dim = 64;
      const canvas = document.createElement('canvas');
      canvas.width=canvas.height=dim;
      const ctx=canvas.getContext('2d');
      const grad=mode==='ground'?ctx.createRadialGradient(32,32,0,32,32,32):ctx.createLinearGradient(0,0,0,64);
      grad.addColorStop(0,'#ffffff');grad.addColorStop(.44,'#ffffff58');grad.addColorStop(1,'#ffffff00');
      ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
      fades[mode] = new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false});
    }
    const mat=fades[mode].clone();
    mat.opacity=alpha;mat.color.set(tint);
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    plane.position.set(x,y,z);
    if(mode==='ground')plane.rotation.x=-pi/2;
    scene.add(plane);
    return plane;
  }
  function paint(canvas,x,y,z,w,h,ry=0){
    const map = new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.minFilter=T.LinearFilter;map.generateMipmaps=false;
    const mat = new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.92});
    const wall=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    wall.receiveShadow=true;wall.position.set(x,y,z);wall.rotation.y=ry;
    scene.add(wall);
    return wall;
  }
  function finish(){
    const byName={};
    for (const [geometry, groups] of batches) for (const [key,{cast,parts}] of groups) {
      const mesh = new T.InstancedMesh(geometry,standard,parts.length);
      parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
      mesh.castShadow=cast;mesh.receiveShadow=key!=='enamel';
      mesh.name=key;
      if(key==="sunshade") mesh.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
      scene.add(mesh);byName[key]=mesh;
    }
    batches.clear();return byName;
  }
  return {box,puff,leaf,rod,shape,fade,paint,finish};
}
