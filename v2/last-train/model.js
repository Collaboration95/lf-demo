import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
export const TAU = 2*Math.PI, {sin,cos,abs,pow,exp,PI} = Math;
let seed=2099;
export function seedScene(n){seed=n}
export const random = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const between=(l,h)=>l+(h-l)*random();
export const choose=a=>a[Math.floor(a.length*random())];
export function paint(w,h,fn) {
  let c=document.createElement('canvas');c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return t;
}
export function gradient(c,y1,y2,stops){
  const g=c.createLinearGradient(0,y1,0,y2);
  for(let [k,v] of stops)g.addColorStop(k,v);
  return g;
}
export const lit=(color,roughness=.38,metalness=.12,add={})=>new T.MeshStandardMaterial({color,roughness,metalness,...add});
export const flat=(color,add={})=>new T.MeshBasicMaterial({color,...add});
export function mesh(g,geom,mat,x=0,y=0,z=0) {
  let m=new T.Mesh(geom,mat);m.position.set(x,y,z);g.add(m);return m;
}
const cube=new T.BoxGeometry(), quad=new T.PlaneGeometry(), round=new Map();
export function box(g,mat,x,y,z,w,h,d,r=0) {
  if(!r){let m=mesh(g,cube,mat,x,y,z);m.scale.set(w,h,d);return m}
  const k=[w,h,d,r].join(',');
  if(!round.has(k))round.set(k,new RoundedBoxGeometry(w,h,d,2,r));
  return mesh(g,round.get(k),mat,x,y,z);
}
export function plane(g,mat,x,y,z,w,h,ry=0) {
  let m=mesh(g,quad,mat,x,y,z);m.scale.set(w,h,1);m.rotation.y=ry;return m;
}
const cylinders=new Map();
export function pole(g,mat,a,b,rad,segments=8){
  if(!cylinders.has(segments))cylinders.set(segments,new T.CylinderGeometry(1,1,1,segments));
  const m=mesh(g,cylinders.get(segments),mat);
  m.position.lerpVectors(a,b,.5);m.scale.set(rad,a.distanceTo(b),rad);
  m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m;
}
// Bake rigid subassemblies once. Instance repeated geometry, including the little rail fittings.
export function batch(g) {
  let groups=new Map();
  g.updateWorldMatrix(true,true);
  const fromWorld=g.matrixWorld.clone().invert();
  g.traverse(m=>{
    if(!m.isMesh)return;
    const key=m.material.uuid+Object.keys(m.geometry.attributes).sort().join();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(m);
  });
  const baked=new T.Group();
  for(let objects of groups.values()){
    const {geometry,material}=objects[0];
    if(objects.length>4 && objects.every(o=>o.geometry===geometry)){
      const b=new T.InstancedMesh(geometry,material,objects.length);
      objects.forEach((o,i)=>b.setMatrixAt(i,new T.Matrix4().multiplyMatrices(fromWorld,o.matrixWorld)));
      baked.add(b);
    }else{
      const gs=objects.map(o=>{
        const x=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
        x.applyMatrix4(new T.Matrix4().multiplyMatrices(fromWorld,o.matrixWorld));
        return x;
      });
      mesh(baked,gs.length===1?gs[0]:mergeGeometries(gs),material);
    }
  }
  g.clear();g.add(baked);return g;
}
export function glowSprite(){
  const tex=paint(128,128,(c,w)=>{
    const fall=c.createRadialGradient(64,64,0,64,64,64);
    for(let [s,a] of [[0,1],[.08,.78],[.19,.41],[.4,.14],[.65,.045],[1,0]])fall.addColorStop(s,'rgba(255,255,255,'+a+')');
    c.fillStyle=fall;c.fillRect(0,0,w,w);
  });
  return (g,x,y,z,w,h,color,opacity)=>{
    const m=new T.Sprite(new T.SpriteMaterial({map:tex,color,opacity,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
    m.position.set(x,y,z);m.scale.set(w,h,1);g.add(m);return m;
  };
}
