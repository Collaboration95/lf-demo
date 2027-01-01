import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const v = (...p) => new T.Vector3(...p);
export const finish = (color,roughness=.5,metalness=0,props={}) =>
  new T.MeshStandardMaterial({color,roughness,metalness,...props});
export function put(parent,o,x=0,y=0,z=0) {
  parent.add(o);
  o.position.set(x,y,z);
  return o;
}
export function mesh(parent,geo,mat,...p) {
  const m=put(parent,new T.Mesh(geo,mat),...p);
  m.castShadow=m.receiveShadow=true;
  return m;
}
export function box(parent,mat,w,h,d,r,...p) {
  const g=r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d);
  return mesh(parent,g,mat,...p);
}
export function drum(parent,mat,r,h,...p) {
  return mesh(parent,new T.CylinderGeometry(r,r,h,48),mat,...p);
}
export function wire(parent,mat,r,pts) {
  const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)));
  const steps=pts.length*9;
  const jacket=mesh(parent,new T.TubeGeometry(curve,steps,r,14),mat);
  // A diffuse contact shadow follows a lead, fading as it leaves the desk.
  if(pts.some(p=>p[1]<=r*1.5) && pts.every(p=>p[1]>=r*.65)){
    const strip=new T.PlaneGeometry(1,1,6,steps);
    const color=[];
    for(let i=0;i<=steps;i++){
      const center=curve.getPointAt(i/steps),tangent=curve.getTangentAt(i/steps);
      const soft=Math.max(1,center.y/r);
      for(let k=-3;k<=3;k++){
        const d=k*r*(.87+soft*.14);
        strip.attributes.position.setXYZ(7*i+3+k,center.x+tangent.z*d,r*.055,center.z-tangent.x*d);
        color.push(0,0,0,.73*Math.exp(-.37*k*k)/soft);
      }
    }
    strip.setAttribute('color',new T.Float32BufferAttribute(color,4));
    jacket.add(new T.Mesh(strip,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})));
  }
  return jacket;
}
export function texture(w,h,draw) {
  const c=document.createElement('canvas');
  c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return map;
}
export function surface(parent,mat,w,h,x,y,z,vertical=false) {
  const m=mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z);
  if(!vertical)m.rotation.x=-Math.PI/2;
  m.castShadow=false;
  return m;
}
// A short-range, diffuse occlusion footprint for resting objects.
export function contact(parent,w,d,x,y,z,blur=.014,opacity=.64) {
  const map=texture(256,256,(c,W,H)=>{
    const bx=blur/(w+blur*2),by=blur/(d+blur*2);
    const data=c.createImageData(W,H);
    for(let i=0;i<W*H;i++){
      const dx=Math.max(0,1-Math.min(i%W,W-i%W)/W/bx);
      const dy=Math.max(0,1-Math.min(i/W,H-i/W)/H/by);
      data.data[i*4+3]=255*Math.exp(-6*(dx*dx+dy*dy));
    }
    c.putImageData(data,0,0);
  });
  return surface(parent,new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}),w+blur*2,d+blur*2,x,y,z);
}
export function laptop(table,state) {
  const computer=put(table,new T.Group(),-.21,0,-.544);
  computer.rotation.y=-.562;
  const alloy=finish(0x9ca2aa,.5,.71);
  const edge=finish(0x282929,.29,.53);
  const rubber=finish(0x101114,.62);
  const chassis=box(computer,alloy,.332,.012,.224,.005,0,.008,.105);
  contact(computer,.325,.211,0,.0002,.104);
  box(computer,edge,.136,.001,.081,.0004,0,.014,.17);
  box(computer,alloy,.135,.001,.080,.0003,0,.0143,.17);
  box(computer,rubber,.287,.0015,.108,.0007,0,.014,.064);
  const bed=finish(0x0d0e11,.64);
  box(computer,edge,.327,.0007,.219,.0003,0,.0044,.105);
  box(computer,alloy,.327,.0037,.219,.0016,0,.0023,.105);
  for(const iz of [.028,.045,.065]){
    box(computer,bed,.00065,.0039,.011,.00031,.166,.0081,iz);
    box(computer,alloy,.00074,.0011,.008,.00028,.166,.0081,iz);
  }
  box(computer,rubber,.101,.0012,.002,.00055,0,.011,.2165);
  const keyGeo=new RoundedBoxGeometry(.0159,.0023,.015,2,.00065);
  const buttons=[];
  const layout=[
    [1.3,...Array(12).fill(1),1.7],
    [...Array(13).fill(1),2],
    [1.54,...Array(12).fill(1),1.46],
    [1.82,...Array(11).fill(1),2.18],
    [2.32,...Array(10).fill(1),2.68],
    [1,1,1,1.32,5.36,1.32,1,1,1,1]
  ];
  layout.forEach((row,iz)=>{
    let x=-7.5;
    for(const width of row){
      const g=keyGeo.clone();
      g.scale((width*.01895-.00265)/.0159,1,iz===0?.76:1);
      buttons.push(g.translate((x+width/2)*.01895,.01555,.019+iz*.0179));
      x+=width;
    }
  });
  mesh(computer,mergeGeometries(buttons),finish(0x20242a,.69,0,{envMapIntensity:.34}));
  const grille=texture(96,960,(c,w,h)=>{
    c.fillStyle="#272829";
    for(let x=0;x<w;x+=8)for(let z=0;z<h;z+=8){
      c.beginPath();c.arc(x+4,z+4,2.8,0,2*Math.PI);c.fill();
    }
  });
  for(const side of [-1,1]) surface(computer,finish(0x151718,.7,0,{map:grille,transparent:true}),.0102,.102,.155*side,.01412,.064);
  drum(computer,rubber,.0058,.274,0,.013,.0005).rotation.z=Math.PI/2;
  const lid=put(computer,new T.Group(),0,.013,0);
  lid.rotation.x=-.214;
  box(lid,alloy,.332,.209,.005,.0025,0,.104,-.001);
  box(lid,rubber,.330,.207,.002,.0009,0,.104,.001);
  const display=texture(2048,1250,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,w,h);
    gradient.addColorStop(0,'#364957');gradient.addColorStop(.55,'#0f191f');gradient.addColorStop(1,'#17242b');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.filter='blur(42px)';
    ctx.transform(1,0,-.36,1,0,0);
    for(let i=0;i<4;i++){
      ctx.fillStyle='rgba(167,211,239,.115)';
      ctx.fillRect(i*355-100,-120,303,620);
    }
    ctx.restore();
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='700 264px Mono';
    ctx.shadowColor='#51ffad';ctx.shadowBlur=36;ctx.fillStyle='#a4ffcf';
    ctx.fillText(state,w/2,h*.54);
    ctx.shadowBlur=6;ctx.fillText(state,w/2,h*.54);
    ctx.shadowBlur=0;
    ctx.fillStyle='rgba(213,236,255,.07)';
    for(let row=0;row<h;row+=4)ctx.fillRect(0,row,w,1);
    let seed=261;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<1400;i++){
      ctx.fillStyle='rgba(222,236,252,'+random()*.36+')';
      ctx.fillRect(random()*w,random()*h,random()*2+1,random()+1);
    }
  });
  const screen=surface(lid,new T.MeshBasicMaterial({map:display}),.317,.191,0,.107,.00215,true);
  const glass=surface(lid,finish(0x161c21,.18,.35,{transparent:true,opacity:.134,depthWrite:false}),.329,.206,0,.104,.0023,true);
  return {computer,screen,glass,chassis,lid};
}

export function block(parent,wood,pigment,painted,index){
  const piece=put(parent,new T.Group());
  const grain=wood[0].clone();
  grain.repeat.set(.38,.19);grain.offset.set((index*.316)%1,(index*.793)%1);grain.needsUpdate=true;
  const m=finish(pigment,.56,0,{map:grain});
  m.onBeforeCompile=s=>{
    s.uniforms.paintAll={value:painted?1:0};
    s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
    s.fragmentShader='uniform float paintAll; varying vec3 localP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec3 d=vec3(.035,.007,.0115)-abs(localP);
      float endGrain=smoothstep(.032,.0325,abs(localP.x));
      float g=texture2D(map,vMapUv).r*10.;
      float edge=1.-smoothstep(.0004,.00115,min(d.x+d.y,min(d.x+d.z,d.z+d.y)));
      float scratch=texture2D(map,vMapUv*vec2(1.83,2.47)).r*14.-.52;
      float chip=smoothstep(.29,.54,edge*(g+.10+scratch*.52))*.7;
      float woodgrain=texture2D(map,vMapUv*vec2(.4,1.6)).r*9.;
      g=.35*g+.65*woodgrain;
      vec3 plain=vec3(.752,.462,.171)*(.44+g*1.17);
      diffuseColor.rgb=mix(plain,diffuseColor.rgb*(.64+g*.61),max(endGrain,paintAll)*(1.-chip));
      diffuseColor.rgb*=mix(.62,1.,smoothstep(-.007,-.0028,localP.y));
    `);
  };
  box(piece,m,.07,.014,.023,.00086,0,.007,0);
  contact(piece,.069,.022,0,.00007,0,.005,.71);
  return piece;
}

export function marker(parent,x,y,z,angle){
  const pen=put(parent,new T.Group(),x,y+.009,z);
  pen.rotation.y=angle;
  const blue=finish(0x1349a7,.32),paper=finish(0xebebe2,.48);
  function barrel(mat,r,l,t){drum(pen,mat,r,l,t,0,0).rotation.z=Math.PI/2}
  barrel(paper,.0083,.10,.018);
  barrel(blue,.0093,.04,-.05);
  barrel(blue,.0086,.011,.067);
  barrel(blue,.0086,.008,-.022);
  barrel(blue,.0084,.00096,-.0149);
  barrel(blue,.0084,.00054,-.012);
  barrel(blue,.0084,.00074,.058);
  barrel(blue,.0084,.00054,.06);
  barrel(blue,.00945,.002,-.032);
  for(let i=0;i<28;i++){
    const a=2*Math.PI*i/28;
    box(pen,blue,.026,.00094,.00094,.00035,-.054,.00915*Math.sin(a),.00915*Math.cos(a));
  }
  box(pen,blue,.045,.0018,.004,.00075,-.043,.0108,0);
  box(pen,blue,.004,.0038,.004,.001,-.064,.0094,0);
  contact(pen,.135,.012,0,-.00886,0,.009,.67);
  return pen;
}

export function roll(parent,x,y,z){
  const tape=put(parent,new T.Group(),x,y,z);
  const kraft=finish(0x946029,.4),rim=finish(0xe0b776,.62),core=finish(0xb09b7e,.78);
  function hoop(r1,r2,h,mat){
    const profile=[[r1,0],[r1,h],[r2,h],[r2,0],[r1,0]].map(a=>new T.Vector2(...a));
    mesh(tape,new T.LatheGeometry(profile,96),mat).material.side=T.DoubleSide;
  }
  hoop(.034,.036,.036,core);hoop(.036,.045,.036,rim);hoop(.0449,.0454,.0358,kraft);
  for(let i=1;i<9;i++){
    const r=.036+i*.001;
    mesh(tape,new T.RingGeometry(r,r+.00014,96),kraft,0,.03604,0).rotation.x=-Math.PI/2;
  }
  box(tape,kraft,.021,.0355,.00042,.00017,-.011,.018,.0455);
  return tape;
}

export function bench(scene,wood,state){
  const table=put(scene,new T.Group());
  const [map,normalMap,roughnessMap]=wood;
  map.colorSpace=T.SRGBColorSpace;
  for(const t of wood){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1.8,2);t.anisotropy=8}
  const varnish=finish(0xfff7eb,.70,0,{map,normalMap,normalScale:new T.Vector2(.18,.18)});
  varnish.color.multiplyScalar(5.18);
  // Break up the broad reflection with the varnish map. Skim light
  // across the grain and let the window frame interrupt it.
  varnish.roughnessMap=roughnessMap;
  varnish.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=.52+.36*roughnessFactor;
    `).replace('#include <map_fragment>',`
      #include <map_fragment>
      float ray=vMapUv.x-.33*vMapUv.y;
      float shade=smoothstep(.039,.084,abs(fract(ray*1.42+.38)-.5));
      diffuseColor.rgb*=mix(vec3(.59,.68,.81),vec3(1.10,1.003,.94),shade);
    `);
  };
  const top=box(table,varnish,1.27,.041,1.6,.005,-.568,-.0205,0);
  const paper=put(table,new T.Group(),-.264,.00035,-.064);
  paper.rotation.y=-.308;paper.scale.set(1.27,1,1.27);
  box(paper,finish(0xfafbf9,.89),.21,.00023,.297,.0001,0,0,0);
  contact(paper,.209,.295,0,-.00027,0,.002,.56);
  const ink=finish(0x242528,.57);
  for(let x of [-1,1])for(let z of [-1,1]){
    const dot=drum(paper,finish(0x122b60,.75),.003,.00003,x*.100,.000124,z*.143);
    dot.scale.x=.89;dot.rotation.y=x*z;
  }
  const blocks=[];
  for(const [x,z,a,col] of [
    [-.024,-.195,.51,0xffb31b],[-.207,.114,-.36,0xb92143],[-.104,-.093,-1.12,0x1758b3],
    [-.108,.188,-.21,0x329662],[-.317,.125,1.08,0xffad22],[-.16,.245,.28,0xe9e4ce]
  ]) {
    const piece=block(table,wood,col,false,blocks.length);
    piece.position.set(x,.0005,z);piece.rotation.y=a;
    blocks.push(piece);
  }
  const notebook=laptop(table,state);
  const host=notebook.computer;
  const leads=put(host,new T.Group());
  const outlet=put(leads,new T.Group(),.211,0,.099);
  outlet.rotation.y=Math.PI*.5;
  box(outlet,finish(0x8a8d97,.39,.69),.086,.012,.027,.002,0,.006,0);
  for(let side of [-1,1])box(outlet,ink,.0007,.009,.024,.0003,side*.043,.006,0);
  drum(outlet,new T.MeshBasicMaterial({color:0x54dba6}),.0008,.0001,.034,.01205,0);
  contact(outlet,.085,.025,0,.00012,0);
  for(let k=-1;k<=1;++k)box(outlet,ink,.011,.005,.002,.0007,k*.021,.006,.013);
  const ivory=finish(0xe6e0cd,.58);
  box(leads,ivory,.014,.005,.011,.0017,.173,.008,.045);
  wire(leads,ivory,.0017,[[.178,.008,.045],[.189,.007,.045],[.2,.006,.037],[.209,.006,.039],[.211,.006,.057]]);
  box(outlet,ink,.012,.006,.017,.001,-.021,.006,.022);
  const start=outlet.localToWorld(v(-.021,.006,.028));
  const cord=wire(table,ink,.0022,[start.toArray(),[start.x+.022,.0038,start.z+.017],[-.079,.0023,-.248],
    [-.042,.0023,-.227],[.03,.0023,-.199],[.046,.0023,-.13],[.008,.025,-.04]]);
  const pen=marker(table,-.44,0,.135,.25);
  const tape=roll(table,-.02,0,.17);
  return {table,top,paper,blocks,notebook,cord,pen,tape,outlet,leads,wood};
}
