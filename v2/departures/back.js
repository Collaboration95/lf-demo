import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {chassis,ease,ivory,yellow} from './machine.js';
import {casing,strip,bolt,rect,enamel} from './cabinet.js';
import {print,random,surface} from './stock.js';

const X=Math.PI/2;
const v=([x,y,z])=>new T.Vector3(x-960,540-y,z);

export function back(ctx){
  const {scene,view,render}=chassis(ctx,3060);
  const rng=random(700);
  const groups=new Map();
  function material(color,metalness=.67,roughness=.37){
    return new T.MeshStandardMaterial({color,metalness,roughness});
  }
  const nickel=material(0xb9b2a2,.91,.31),iron=material(0x625e55),brass=material(0xb08347,.72,.3);
  const steel=material(0x34312d,.53,.34),coal=material(0x191715,.12,.44),black=material(0x0a0908,.05,.45);
  const copper=material(0xb3612c,.65,.24);
  const ivoryWire=material(0xf5e2b5,.1,.38),signal=material(0xffb313,.13,.29);
  const lit=new T.MeshBasicMaterial({color:0xfff3c2}),amber=new T.MeshBasicMaterial({color:0xffb223});
  const light=scene.children[0];
  light.position.set(-500,830,870);light.intensity=1.52;
  light.castShadow=true;
  light.shadow.mapSize.set(2048,2048);
  Object.assign(light.shadow.camera,{near:60,far:3000,left:-1090,right:1090,top:900,bottom:-900});
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.radius=4;light.shadow.bias=-.00025;light.shadow.normalBias=.8;
  light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;
  scene.environmentIntensity=.41;
  const bulb=new T.PointLight(0xffd28a,85500,1040,2);
  bulb.position.copy(v([833,62,235]));scene.add(bulb);
  const kicker=new T.DirectionalLight(0xcddfff,.91);
  kicker.position.set(900,0,195);scene.add(kicker);

  function part(geom,mat,x,y,z,rx=0,ry=0,rz=0){
    if(!groups.has(mat))groups.set(mat,[]);
    geom.rotateX(rx);geom.rotateY(ry);geom.rotateZ(rz);
    geom.translate(x-960,540-y,z);
    groups.get(mat).push(geom.index?geom.toNonIndexed():geom);
  }
  function box(m,x,y,z,w,h,d,r=0,rot=0){
    part(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,0,0,rot);
  }
  function cylinder(m,x,y,z,r,len,axis='x',n=22){
    part(new T.CylinderGeometry(r,r,len,n),m,x,y,z,axis==='z'?X:0,0,axis==='x'?X:0);
  }
  function screw(x,y,z,r=7){
    cylinder(black,x,y,z,r*1.32,3,'z');
    cylinder(nickel,x,y,z+3,r,5,'z',10);
    box(black,x,y,z+6,r*1.54,r*.26,1,0,rng()*3);
  }
  function mount(x,y,z,w,h,m=iron){
    box(black,x,y,z*.42,w+14,h+14,z*.84,7);
    box(m,x,y,z*.5,w,h,z,8);
    box(steel,x,y,z-4,w-17,h-18,18,4);
    for(const i of [-1,1])for(const j of [-1,1])screw(x+i*(w/2-18),y+j*(h/2-18),z+7);
  }
  const g=casing(1.25);
  strip(g,39,32,1842,1013,['#2f2d28','#0f0e0b','#141410','#25231d']);
  for(let i=0;i<94;i++)for(let j=0;j<49;j++){
    const x=53+i*19.5,y=52+j*20;
    rect(g,x,y,7,9,3,'#3c3831');rect(g,x,y,7,7,3,'#080705');
  }
  function occlusion(x,y,w,h,r){
    g.save();g.shadowColor='#000';g.shadowBlur=r;g.shadowOffsetY=21;
    rect(g,x-w/2,y-h/2,w,h,18,'#040301');g.restore();
  }
  for(const y of [77,329,564,783,996]){
    box(iron,960,y,10,1830,36,24,4);
    for(const j of [-1,1])box(nickel,960,y+j*14,26,1830,3,10);
    for(let x=77;x<1870;x+=63)rect(g,x,y,26,8,3,'#000');
    for(const x of [67,1860])screw(x,y,24);
  }
  for(const x of [79,1852]){
    box(steel,x,529,36,43,971,21,4);
    for(let y=86;y<1020;y+=76)screw(x,y,48,6);
  }
  for(const args of [[943,431,447,553,50],[1590,278,446,306,42],[1590,650,440,270,45],[966,903,851,153,32],[465,501,306,436,48]])occlusion(...args);
  const wall=enamel(scene,g);
  wall.receiveShadow=true;
  wall.material=new T.MeshStandardMaterial({map:wall.material.map,roughness:.85,metalness:.16,color:0x86817a});

  // Screen printed and riveted tags. Artwork sits on the metal, in camera space.
  function tag(x,y,z,w,h,lines,base='#201f1b',a=0,studs=true){
    const paper=surface(w,h,2);
    strip(paper,0,0,w,h,[base,base,base]);
    for(let i=0;i<h*4;i++){
      paper.fillStyle=rng()>.5?'#ffffff09':'#00000013';
      paper.fillRect(rng()*w*.8,rng()*h,rng()*w,.4);
    }
    for(const [str,center,width,height,color=ivory] of lines){
      paper.fillStyle=color;print(paper,str,(w-width)/2,center-height/2,height,width,1.5);
    }
    if(studs)for(const sx of [11,w-11])bolt(paper,sx,h*.5,5,rng()*3);
    const tex=new T.CanvasTexture(paper.canvas);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    box(nickel,x,y,z-4,w+5,h+5,7,3,a);
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
    plane.position.copy(v([x,y,z]));plane.rotation.z=a;scene.add(plane);
  }
  function tube(nodes,m,r){
    const curve=new T.CatmullRomCurve3(nodes.map(v));
    part(new T.TubeGeometry(curve,nodes.length*7,r,10,false),m,960,540,0);
    return curve;
  }
  const pulses=[];
  function pulse(curve,start,duration){
    const glow=new T.Mesh(new T.SphereGeometry(13,12,8),lit);
    scene.add(glow);
    pulses.push(t=>{
      const u=(t-start)/duration;
      glow.visible=u>=0&&u<=1;
      if(glow.visible)curve.getPointAt(u,glow.position);
    });
  }
  function jack(x,y,z,s=1){
    for(const [i,m,r,d] of [[0,black,26,10],[8,nickel,23,9],[19,steel,19,14],[28,brass,17,6],[37,coal,15,14],[47,nickel,13,4]])
      cylinder(m,x+s*i,y,z,r,d,'x',i===8?6:24);
  }
  function arrow(x,y,z,direction,m=lit){
    const a={right:0,left:Math.PI,down:-X}[direction];
    for(const t of [-1,1]){
      const dx=9*t,dy=7;
      box(black,x-dy*Math.cos(a)-dx*Math.sin(a),y+dy*Math.sin(a)-dx*Math.cos(a),z,35,16,8,2,a-t*.84);
      box(m,x-dy*Math.cos(a)-dx*Math.sin(a),y+dy*Math.sin(a)-dx*Math.cos(a),z+5,30,9,5,2,a-t*.84);
    }
  }
  // Harness on the backplane. Loops return under the horizontal mounting rails.
  for(let i=0;i<13;i++){
    const y=84+i*8;
    const m=[coal,coal,iron,steel,coal,brass][i%6];
    tube([[-105,y,58],[333,y,54],[426,y+8,63],[513,247+i*5,60],[680,246+i*5,61],[745,260+i*5,44]],m,4.1);
    tube([[-67,884+i*9,51],[241,910+i*7,53],[336,891+i*7,48],[444,732+i*9,38],[627,713+i*8,54],[775,697+i*6,56]],m,4.8);
    tube([[1152+i*7,1120,44],[1337+i*8,810,64],[1577+i*6,837,53],[1809+i*5,803,43],[1810+i*5,-88,58]],m,4.4);
  }
  for(const x of [131,290,372])box(iron,x,132,64,12,119,13,3);
  // The five input leads, two of which are chat transcripts.
  const sources=[['TWO CHATS',269,183],['ROBOT JOBS',428,190],['CAMERA',584,143],['TERMINAL',744,165]];
  for(let i=0;i<5;i++){
    const k=Math.max(i-1,0),y=sources[k][1]+(i<2?i*32-16:0);
    const plugY=376+i*62;
    const c=tube([[-130,y-70,88],[78,y,100],[216,y,100],[273,y+(plugY-y)*.43,117],[306,plugY,115],[361,plugY,115]],ivoryWire,9);
    pulse(c,20+i*34,382);
    jack(364,plugY,115,-1);
  }
  sources.forEach(([name,y,len],i)=>tag(182,y,158,235,66,[[name,33,len,34,'#201b14']],'#e6d8b9',[.06,-.036,.047,-.068][i]));
  for(const x of [1818,1870])for(const y of [81,291,711])box(iron,x,y,69,65,12,9,2);
  for(const x of [142,240])box(iron,x,929,81,12,119,13,3);
  // Tape drum and retaining rings.
  mount(486,500,90,265,444);
  for(let t=-1;t<=1;t+=2){
    const cy=500+t*132;
    cylinder(coal,489,cy,104,81,247);
    for(let j=0;j<14;j++){
      const x=376+j*17.4;
      cylinder(j%4===0?brass:steel,x,cy,104,86,14);
      cylinder(nickel,x-5.4,cy,104,87,2.6);
      for(let k=-2;k<=2;k++){
        const a=k*.42;
        box(black,x,cy+Math.sin(a)*84,104+Math.cos(a)*84,7,15,6,1);
      }
    }
    for(const x of [363,613])cylinder(nickel,x,cy,104,90,8);
  }
  tag(492,500,206,303,143,[['MY REPLAY',49,236,44],['ORIGINAL TIMES',105,245,29,yellow]]);
  // The Langfuse chassis, with its two separate trace and score sockets.
  mount(949,438,127,444,536,nickel);
  for(let y=212;y<663;y+=21){
    box(black,949,y,134,363,12,5,2);
    box(iron,949,y+7,135,363,2,4);
  }
  tag(949,331,150,394,219,[['LOCAL',42,132,32]],'#191917');
  const logo=ctx.images.get('logo');
  const artwork=surface(1128,300);
  artwork.drawImage(logo,0,0,1128,300);
  const brand=new T.CanvasTexture(artwork.canvas);brand.colorSpace=T.SRGBColorSpace;
  const mark=new T.Mesh(new T.PlaneGeometry(338.25,90),new T.MeshBasicMaterial({map:brand,transparent:true}));
  mark.position.copy(v([949,358,152]));scene.add(mark);
  for(let i=0;i<3;i++){
    const y=493+i*54;
    tube([[612,y-22,102],[659,y-15,131],[689,y,128],[741,y,102]],ivoryWire,9);
    jack(607,y-22,102);jack(733,y,102,-1);
  }
  arrow(691,542,164,'right');
  tag(949,518,157,349,75,[['TRACES',37,175,40]]);
  tag(949,610,157,349,75,[['SCORES',37,172,40,yellow]]);
  // Relays show their copper windings through the open covers.
  function relay(x,y,z){
    box(coal,x,y,z,66,86,49,3);
    cylinder(brass,x,y,z+32,19,63,'y');
    for(let i=0;i<13;i++)cylinder(copper,x,y-23+i*3.7,z+32,21,3.4,'y',14);
    for(const s of [-1,1]){
      box(nickel,x,y+31*s,z+29,58,9,46,1);
      screw(x+21*s,y+31*s,z+53,4);
    }
    box(brass,x-25,y,z+54,5,65,5);
  }
  mount(1598,279,83,438,325);
  mount(1598,649,83,438,278);
  for(let j=0;j<5;j++){
    relay(1439+79*j,187,93);relay(1439+79*j,580,93);
  }
  tag(1598,330,159,401,171,[['MY COUNTER',36,301,39],['WRITES THE SCORE BACK',89,364,32],['MOVES PER LOOK',137,316,35,yellow]],'#201f1b',0,false);
  tag(1598,695,159,395,96,[['MY AI WATCHER',47,342,41]]);
  const circuits=[
    [[[1164,301,92],[1232,296,110],[1313,213,118],[1383,213,92]],ivoryWire,657],
    [[[1383,367,92],[1331,367,104],[1294,394,134],[1250,572,120],[1210,611,105],[1164,611,92]],signal,886],
    [[[1164,519,92],[1211,520,94],[1243,553,84],[1304,681,108],[1383,680,92]],ivoryWire,1116]
  ];
  for(const [nodes,m,at] of circuits){
    const c=tube(nodes,m,13);pulse(c,at,233);
    for(const [x,y,z] of [nodes[0],nodes.at(-1)])jack(x,y,z,x<1300?1:-1);
  }
  arrow(1295,233,158,'right');arrow(1268,507,160,'down',amber);arrow(1317,680,157,'right');
  for(let i=0;i<4;i++){
    const x=1510+i*26;
    tube([[x,778,95],[x,804,106],[x-66,854+i*16,108],[1338,871+i*16,73]],i===1?signal:ivoryWire,6);
    tube([[833+i*43,702,90],[833+i*43,756,104],[854+i*43,808,88]],i===2?signal:ivoryWire,9);
  }
  mount(952,904,90,826,173);
  tag(952,904,107,770,130,[['LANGFUSE EXPERIMENTS',38,529,39],['SAME MOMENTS, DIFFERENT WATCHER INPUTS',93,693,30,yellow]]);
  for(const x of [833,876,919,962,1702]){
    const y=x===1702?778:702;
    cylinder(black,x,y,91,16,20,'y');
    cylinder(brass,x,y+11,91,14,8,'y');
    if(x!==1702){
      cylinder(black,x+21,819,89,15,21,'y');
      cylinder(nickel,x+21,807,89,13,6,'y');
    }
  }
  const output=tube([[1702,780,88],[1701,830,108],[1682,899,131],[1683,1188,80]],signal,14);
  pulse(output,1340,323);
  arrow(1701,849,149,'down',amber);
  tag(1663,919,163,363,86,[['ONE NEXT STEP',42,290,39,'#201b14']],'#ffca39',-.035);
  // Caged service lamp with a halo across the upper lip.
  cylinder(steel,868,85,98,37,639);
  cylinder(lit,868,85,122,19,582);
  for(const i of [-1,1]){
    cylinder(nickel,868+i*289,85,117,32,36);
    cylinder(black,868+i*313,85,117,29,17);
    box(iron,868,85+i*27,137,605,5,6);
  }
  for(let x=631;x<1140;x+=86)part(new T.TorusGeometry(28,2.8,8,22),iron,x,85,119,0,X);
  const haze=surface(512,144);
  haze.filter='blur(19px)';haze.fillStyle='#ffb64e90';haze.fillRect(64,58,384,27);
  const halo=new T.Mesh(new T.PlaneGeometry(787,192),new T.MeshBasicMaterial({map:new T.CanvasTexture(haze.canvas),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  halo.position.copy(v([868,85,171]));scene.add(halo);
  for(const [mat,geos] of groups){
    const mesh=new T.Mesh(mergeGeometries(geos),mat);
    mesh.castShadow=mesh.receiveShadow=!mat.isMeshBasicMaterial;
    scene.add(mesh);
  }
  return {duration:1720,reset(){},tick(t){
    const drift=1-ease(t/1390);
    view(-152-1950*drift,-113+117*drift,3150-950*drift,-14-320*drift,0,-.024*drift);
    pulses.forEach(fn=>fn(t));render();return t>=1720;
  }};
}
