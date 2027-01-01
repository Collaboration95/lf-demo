import * as T from 'three';
import {stock, paint, random} from './studio.js';
import {group, mesh, rect, flat, lift, rad} from './paper.js';

// X, distance up the carrier, spin, twist. Successive carriers lean
// farther towards the reader. These are cutting positions, never data.
const cuts=[
  [[-.12,5.98,37,-16],[1.8,7.03,-21,-9],[5.1,7.19,15,14],[6.74,6.74,51,-6],[9.1,5.82,-30,-15],
   [3.56,7.46,7,8],[1.29,6.23,68,-7],[5.28,6.12,-31,15],[7.52,4.98,12,-14],[8.08,6.55,-23,9],[-.72,4.51,-45,16]],
  [[.55,3.38,-44,-8],[2.06,5.13,-53,12],[3.26,6.19,8,-13],[9.3,.84,-29,5],[6.91,5.8,8,5],[8.99,4.34,36,13],
   [2.68,3.89,41,-6],[.38,4.81,14,12],[9.88,4.16,61,-8],[8.35,3.13,-24,-11]],
  [[.35,2.17,14,-14],[2.25,3.13,-51,9],[1.78,4.36,14,6],[3.69,5.22,-21,7],[5.63,4.65,29,-10],[7.88,4.27,-34,8],
   [9.24,2.61,39,14],[3.41,3.18,12,6],[5.49,3.22,52,-9],[7.18,2.76,-22,-5]],
  [[1.94,1.38,-27,-16],[2.68,2.53,41,15],[4.08,4.12,-12,4],[6.47,3.97,17,12],[8.35,1.92,-8,-6],
   [4.58,2.56,-25,-8],[6.5,2.36,29,-5],[3.47,1.53,-32,4]],
  [[2.11,.85,14,7],[5.54,1.57,-19,4],[7.27,.98,17,-7],[4.42,.62,9,-3]]
];
// Extra stand-off at each tongue as the curled ends lift free of the stack.
// In book units, measured normal to the five fan layers.
const stack=[
  [0,1,0,1,0,2,3,2,1,2,2],
  [1,0,1,1,1,1,2,2,0,2],
  [0,1,2,0,1,0,1,2,0,2],
  [0,2,1,0,0,3,2,1],
  [1,0,2,2]
];
const landing=[
  [0,1,0,1,0,2,2,2,1,2,2],
  [1,0,0,1,1,1,2,2,0,2],
  [0,0,2,0,1,0,1,2,0,2],
  [0,2,1,0,0,0,2,1],
  [0,0,2,2]
];
const relief=[
  [0,.10,0,0,0,0,.23,0,0,.22,0],
  [0,0,0,0,0,.16,0,0,.31,0],
  [0,.12,0,0,0,0,0,0,0,0],
  [0,.27,0,0,0,0,0,.10],
  [.115,0,.165,0]
];
function ink(){
  const color=paint(648,288,(ctx,w,h)=>{
    const r=random(986);
    ctx.fillStyle='#f8fbef';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#317972';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(51,28);ctx.lineTo(597,28);ctx.moveTo(51,260);ctx.lineTo(597,260);ctx.stroke();
    ctx.setLineDash([10,9]);ctx.lineWidth=4;
    for(const x of [39,609]){
      ctx.beginPath();ctx.moveTo(x,17);ctx.lineTo(x,271);ctx.stroke();
    }
    ctx.translate(w/2,h/2);ctx.rotate(-.038);
    ctx.strokeStyle=ctx.fillStyle='#c12913';
    ctx.setLineDash([]);ctx.lineWidth=6;
    ctx.strokeRect(-268,-91,536,182);
    // The full status is on the active job slip below. The little
    // receipts carry the same red ink as a single large check mark.
    ctx.lineWidth=40;ctx.beginPath();ctx.moveTo(-123,-16);
    ctx.lineTo(-37,52);ctx.lineTo(125,-56);ctx.stroke();
    ctx.fillStyle='#fff9ec';
    for(let i=0;i<5600;i++){
      ctx.globalAlpha=r()*.69;ctx.fillRect(r()*544-272,r()*160-80,r()*3,r()*5);
    }
  });
  return stock(0xffffff,color);
}

// Closed ribbon with a cut edge at each end. Curl by arc length so that
// the type runs with the paper fibres instead of stretching across the bend.
function die(width,height,bow,twist) {
  const geom=new T.BufferGeometry(),pos=[],pressed=[],uv=[],idx=[];
  const cols=18, rows=12;
  for(const k of [0,1]){
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols, v=j/rows;
      let x=(u-.5)*width, y=(v-.5)*height;
      if((i===0||i===cols) && j%2===1) x-=Math.sign(x)*.037;
      const a=x*bow;
      pos.push(Math.sin(a)/bow,y,(1-Math.cos(a))/bow+twist*x*y-k*.03);
      pressed.push(x,y,-k*.024);
      uv.push(u,v);
    }
  }
  const step=cols+1,offset=step*(rows+1);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=j*step+i;
    idx.push(a,a+1,a+step,a+step,a+1,a+step+1);
  }
  geom.addGroup(0,idx.length,0);
  const end=idx.length;
  for(let i=0;i<end;i+=3)idx.push(idx[i]+offset,idx[i+2]+offset,idx[i+1]+offset);
  function join(a,b){idx.push(a,a+offset,b,b,a+offset,b+offset)}
  for(let i=0;i<cols;i++){join(i,i+1);join(i+step*rows+1,i+step*rows)}
  for(let j=0;j<rows;j++){join((j+1)*step,j*step);join(j*step+cols,(j+1)*step+cols)}
  geom.addGroup(end,idx.length-end,1);
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(idx);geom.computeVertexNormals();
  const closed=geom.clone();
  closed.setAttribute('position',new T.Float32BufferAttribute(pressed,3));
  closed.computeVertexNormals();
  geom.morphAttributes.position=[closed.attributes.position];
  geom.morphAttributes.normal=[closed.attributes.normal];
  return geom;
}

export function paperStorm(leaf,items) {
  const r=random(443);
  if(!items.every(item=>item.state==='completed'))throw Error('Only completed jobs can carry a check mark');
  const plate=ink(),tabs=[],slips=[];
  const source=4.95;
  const back=stock(0xf2dbb4);
  flat(leaf,source,1.91,.093,4.11,1.11,.08,0x07383d,.056);
  flat(leaf,source,1.87,.152,3.86,.948,.048,0x010b13,.035);
  flat(leaf,source,2.341,.15,4.16,.209,.016,0x48aba4,.038);
  for(const side of [-1,1]){
    const foot=group(leaf,source+side*1.99,.154,2.15);
    foot.rotation.y=-side*.21;
    flat(foot,0,0,0,.14,.41,.015,0x35928a,.037);
  }
  for(const [i,row] of cuts.entries()){
    const z=1.12+i*.24;
    const tab=lift(leaf,source,z,3.2-i*.48,27+i*11,0x116d72,[-.88+i*.2],1);
    tabs.push(tab);
    for(const [j,[x,h,spin,twist]] of row.entries()) {
      const item=items[slips.length];
      // Offset the overlapping tongues just as one would glue them, back to front.
      const shim=landing[i][j];
      const mount=group(tab.board,x-source,h,.011*r()+.034+.071*shim);
      const tilt=rad((r()-.5)*22);
      const k=(r()*.29+.16)*(r()>.5?1:-1);
      const slip=mesh(mount,die(2.06,.936,k,(r()-.5)*.4),[plate,back]);
      slip.name=item.id;
      slip.userData=item;

      const dx=x-source;
      const rootX=T.MathUtils.clamp(dx*.33,-1.43,1.43);
      const foot=mount.position.z;
      const pad=rect(mount,0,0,-.104-foot,.103,.19,.012,0x327070,.05+foot,0x327070,.002);
      const strip=rect(tab.board,(dx+rootX)*.5,h*.5,-.104, .049,Math.hypot(dx-rootX,h),.024,0x2b7373,.025);
      const packed=.04+i*.094+.056*stack[i][j];
      slips.push({slip,mount,strip,pad,foot,packed,extra:relief[i][j],rootX,tilt,twist,spin,rot:Math.atan2(dx-rootX,h),length:Math.hypot(dx-rootX,h)});
    }
  }
  if(slips.length!==items.length) throw new Error('The cutting pattern must fit the job list.');
  return (angle,progress)=>{
    for(const tab of tabs) tab.set(angle);
    const f=1-Math.cos(angle*.5);
    for(const [i,{slip,mount,strip,pad,foot,packed,extra,rootX,length,rot,tilt,twist,spin}] of slips.entries()){
      const rise=T.MathUtils.smoothstep(progress-i,0,.78);
      mount.visible=strip.visible=rise>0;
      if(!mount.visible)continue;
      const reach=length*rise;
      strip.scale.y=rise;
      const a=rot*(rot < 0 ? .17+.83*f**1.74 : .36+.64*f);
      const y=reach*Math.cos(a), x=reach*Math.sin(a);
      strip.rotation.z=-a;
      strip.position.x=rootX+x*.5;
      strip.position.y=y*.5;
      mount.position.x=rootX+x;
      mount.position.y=y;
      // As the leaves close, the press flattens the curled stock.
      const free=f**3;
      mount.position.z=T.MathUtils.lerp(packed,foot+extra,free);
      pad.position.z=-.104-mount.position.z;
      pad.scale.z=(mount.position.z+.041)/(foot+.05);
      slip.morphTargetInfluences[0]=1-free;
      slip.rotation.set(tilt*free,rad(twist)*free,rad(spin)-(a-rot),'ZXY');
    }
  };
}
