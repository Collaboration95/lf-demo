import * as T from 'three';
import {V,PI,TAU,lit,flat,mesh,box,pole,batch,between,choose,sin,cos,glowSprite} from './model.js';

// A crown is a fan of curved spines. Each leaflet hangs into its own plane.
export function palm(g,x,y,z,size,lean){
  let base=V(x,y,z),pos=[],colors=[];
  const brown=lit(0x4d3430,.78,.02),ridge=lit(0x795543,.58,.05);
  let old=base;
  for(let i=1;i<=16;i++){
    const f=i/16;
    const current=V(x+lean*f*f,y-f*size*2.6,z+sin(f*3)*.6);
    pole(g,brown,old,current,size*(.053+.021*f),9);
    pole(g,ridge,current,old.clone().lerp(current,.94),size*(.055+.021*f),9);
    old=current;
  }
  function tri(a,b,c,col){
    pos.push(...a.toArray(),...b.toArray(),...c.toArray());colors.push(...col.toArray(),...col.toArray(),...col.toArray());
  }
  for(let i=0;i<15;i++){
    let a=i*2.4+between(-.15,.15);
    const direction=V(cos(a),0,sin(a)),side=V(-sin(a),0,cos(a));
    const length=size*between(.77,1.07)*(i<4?.58:1),
      lift=between(.79,1.24),fall=i<4?.56:i<11?1.17:1.76;
    const tone=new T.Color(choose([0x103e3c,0x144941,0x1b392f,0x17574d]));
    function rib(t){
      return base.clone().addScaledVector(direction,length*t).add(V(0,size*t*(lift-fall*t),0));
    }
    let spine=base;
    for(let j=1;j<=8;j++){
      const next=rib(j/8);
      pole(g,brown,spine,next,.009*size*(1-j*.085),4);
      spine=next;
    }
    for(let j=1;j<29;j++)for(let k of [-1,1]){
      const t=j/31+between(-.009,.009),w=size*(.069+.118*sin(t*PI))*between(.77,1.23);
      const q=rib(t),r=rib(t+.044);
      const end=rib(t+.068).addScaledVector(side,w*k).addScaledVector(direction,w*.34);
      end.y-=w*between(.89,1.58);
      const mid=r.clone().lerp(end,.44).add(V(0,w*.39,0));
      const near=mid.clone().addScaledVector(direction,-.041*length);
      const color=tone.clone().multiplyScalar(between(.5,1.27));
      tri(q,r,mid,color);tri(q,mid,near,color);tri(near,mid,end,color);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  mesh(g,geo,lit(0xffffff,.62,.06,{vertexColors:true,side:T.DoubleSide}));
}
const glow=glowSprite();
function bumboat(scene){
  const g=new T.Group();
  const keel=lit(0x5b211b,.69),wood=lit(0xb35a27,.48),lacquer=lit(0x103841,.33),light=flat(new T.Color(2.5,1.08,.23)),orange=flat(0xff8c3e);
  const hull=new T.Shape();
  hull.moveTo(-4.07,-.24);hull.lineTo(3.451,-.24);hull.quadraticCurveTo(4.25,-.22,4.926,1.214);
  hull.lineTo(3.463,.852);hull.lineTo(-4.627,.861);hull.closePath();
  mesh(g,new T.ExtrudeGeometry(hull,{depth:2.544,bevelEnabled:false}),keel,0,0,-1.272);
  box(g,wood,-.51,.748,0,8.19,.111,2.61);
  box(g,lacquer,-.376,1.466,0,6.372,1.239,2.344);
  for(let i=0;i<8;i++){
    let p=-3.104+i*.778;
    box(g,light,p,1.553,1.19,.642,.78,.064);
    box(g,orange,p,1.061,1.188,.642,.049,.067);
  }
  box(g,light,2.82,1.458,0,.089,.77,1.996);
  box(g,wood,-.34,2.171,0,7.455,.188,2.851);
  box(g,lacquer,-.34,2.32,0,7.139,.133,2.651);
  box(g,keel,-.34,2.461,0,5.67,.179,1.922);
  pole(g,wood,V(1.74,2.446,0),V(1.74,3.464,0),.052);
  box(g,light,1.74,3.496,0,.182,.159,.182);
  for(let n=0;n<4;n++)
    mesh(g,new T.TorusGeometry(.263,.097,6,12),lacquer,-3.831+n*2.14,.59,1.315);
  batch(g);
  glow(g,1.75,3.484,.18,1.1,1.1,0xffb651,.71);
  g.rotation.y=.29;g.scale.setScalar(.889);scene.add(g);
  return t=>{g.position.set(-32.7+t*.91,.014,-71.25-t*.31)};
}
export function waterfront(scene){
  const palms=new T.Group();
  palm(palms,-11.65,9.128,-19.76,2.49,-2.56);
  palm(palms,9.431,9.01,-15.164,2.921,2.168);
  palm(palms,11.243,6.49,-20.33,2.254,-1.923);
  scene.add(batch(palms));
  const park=new T.Group();
  const leaf=[0x092c39,0x0e3945,0x153443,0x194039].map(c=>flat(c));
  const sphere=new T.IcosahedronGeometry(1,0);
  const lamp=flat(new T.Color(3.5,1.76,.52)),bark=flat(0x122b33);
  // Trees and pools of light along the seawall.
  for(let i=0;i<488;i++){
    const x=between(-126,125),z=between(-209,-201);
    mesh(park,sphere,choose(leaf),x,between(3.95,6.658),z).scale.set(between(1.6,4.77),between(1.61,3.961),3.872);
  }
  for(let i=-22;i<22;i++){
    box(park,bark,i*6,3.15,-197,.083,4.61,.154);
    box(park,lamp,i*6,5.465,-197,.35,.344,.341);
  }
  box(park,bark,0,.4,-200,260,1.095,5.671);
  scene.add(batch(park));
  return bumboat(scene);
}
