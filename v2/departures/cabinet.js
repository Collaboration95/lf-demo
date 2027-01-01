import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {random,surface,print} from './stock.js';

function strip(g,x,y,w,h,colors,vertical=true){
  const grd=g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
  colors.forEach((c,i)=>grd.addColorStop(i/(colors.length-1),c));
  g.fillStyle=grd;g.fillRect(x,y,w,h);
}
function rect(g,x,y,w,h,r,fill){
  g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
}
function bolt(g,x,y,r,t){
  g.save();g.translate(x,y);
  g.shadowColor='#000';g.shadowOffsetY=2;g.shadowBlur=4;
  rect(g,-r-1,-r-1,2*r+2,2*r+2,r+1,'#171614');
  g.shadowColor='transparent';
  const chrome=g.createLinearGradient(-r*.3,-r,r*.3,r);
  ['#fff7df','#635f56','#37352f','#928b7c','#45433c','#26221c'].forEach((c,i)=>chrome.addColorStop(i/5,c));
  rect(g,-r,-r,2*r,2*r,r,chrome);
  g.rotate(t);
  rect(g,-.73*r,-.15*r,r*1.46,.35*r,.7,'#13110c');
  rect(g,-.68*r,.19*r,r*1.36,.12*r,.35,'#d0cabb');
  g.restore();
}
function well(g,x,y,w,h,r=5){
  rect(g,x-3,y-2,w+6,h+6,r+2,'#766e5f');
  rect(g,x-3,y-3,w+6,h+5,r+2,'#161412');
  rect(g,x-1,y-2,w+2,h+3,r+1,'#393630');
  rect(g,x,y,w,h,r,'#0a0907');
  strip(g,x+1,y+1,w-2,Math.min(21,h/2),['#000','#030301','#0a0907']);
}
function screenPrint(g,words,x,y,h,w,tracking,ink='#f5f1e5'){
  g.fillStyle='#070706';print(g,words,x+1,y+2,h,w,tracking);
  g.fillStyle=ink;print(g,words,x,y,h,w,tracking);
}
export {strip,rect,bolt,well,screenPrint};
export function casing(scale=1.5){
  const g=surface(2016,1176,scale);
  g.translate(48,48);
  const frame=['#0c0c0a','#44423c','#797366','#c1b9a6','#767368','#9b9485','#625e54','#383530','#100f0c'];
  g.fillStyle='#171611';g.fillRect(-48,-48,2016,1176);
  strip(g,-48,-25,2016,55,frame);
  strip(g,-48,1047,2016,60,frame);
  strip(g,-36,-48,72,1176,frame,false);
  strip(g,1884,-48,72,1176,frame,false);
  // Mitred corners on the extrusion.
  g.save();
  g.beginPath();g.moveTo(-48,-48);g.lineTo(1968,-48);g.lineTo(1884,29);g.lineTo(35,29);g.closePath();
  g.moveTo(-48,1128);g.lineTo(1968,1128);g.lineTo(1884,1048);g.lineTo(35,1048);g.closePath();
  g.strokeStyle='#272521';g.lineWidth=2;g.stroke();g.clip();
  strip(g,-48,-25,2016,55,frame);
  strip(g,-48,1047,2016,60,frame);
  g.restore();
  const falloff=g.createLinearGradient(-30,0,1870,0);
  ['#16120a22','#00000055','#fffadf42','#110e07a0','#f7e9cc15','#140e0999','#f6faff27'].forEach((c,i)=>falloff.addColorStop(i/6,c));
  g.fillStyle=falloff;g.fillRect(-48,-48,2016,1176);
  rect(g,31,23,1858,1034,13,'#050403');
  rect(g,36,28,1848,1024,10,'#615e55');
  rect(g,37,30,1846,1021,9,'#292926');
  strip(g,38,34,1844,1012,['#141311','#302f2c','#2a2925','#292824','#181716']);
  strip(g,38,31,1844,23,['#0c0c0bcc','#0e0e0e38','#00000000']);
  strip(g,38,31,21,1012,['#0008','#0000'],false);
  return g;
}
export function plate(scene,layout){
  const {fields,centres,counter,bay,photo}=layout;
  const g=casing();
  const rng=random(43);
  const inset=7;
  well(g,counter.x-inset,counter.y-counter.h/2-inset,counter.w+inset*2,counter.h+inset*2);
  well(g,bay.x-7,bay.y-7,bay.w+14,bay.h+14,10);
  screenPrint(g,'MOVES WITH',465,116,67,506,2);
  screenPrint(g,'NO NEW PICTURE',465,220,67,546,2);
  well(g,photo.x-6,photo.y-6,photo.w+12,photo.h+12);
  screenPrint(g,'PICTURE',photo.x+53,157,31,160,3,'#c6bda9');
  screenPrint(g,'NOT SHOWN',photo.x+26,208,31,214,2,'#c6bda9');

  well(g,photo.x-5,43,274,46);
  well(g,photo.x-5,315,274,67);
  strip(g,38,398,1844,8,['#58554f','#13120f','#090807','#080705','#59564b']);
  strip(g,38,406,1844,68,['#33322f','#302f2d','#22211f']);
  strip(g,38,474,1844,6,['#5f5d52','#11110e','#0a0906','#43423b']);
  for(const {x,label,width,heading,gold} of fields){
    screenPrint(g,label,x+1,424,31,heading,2,gold?'#ffcd4f':'#fcf8eb');
    if(x>100)strip(g,x-16,412,2.5,56,['#1d1b18','#655f50'],false);
    for(const y of centres){
      well(g,x-4,y-41,width+8,82,3);
      // Edges of the other leaves, stacked behind the two visible faces.
      for(let j=0;j<3;j++){
        g.fillStyle=['#24221d','#39362e','#28251f'][j];g.fillRect(x,y+35+j*1.8,width,.95);
      }
    }
  }
  for(const x of [49,1870]){
    for(const y of [47,384,440,493,1034])bolt(g,x,y,5.6,rng()*Math.PI);
  }
  for(const x of [445,1029,1475]){
    for(const y of [centres[0],centres.at(-1)])bolt(g,x,y,4.2,rng()*Math.PI);
  }
  enamel(scene,g);
  // Raised channels around the two openings, machined from a common profile.
  const patinated=new T.MeshStandardMaterial({color:0x59574f,roughness:.37,metalness:.81});
  function surround(x,y,w,h){
    const profile=[[-3,-.4],[-2,1],[-1.5,3],[.8,3.25],[1.35,2.9],[2,.15]];
    const verts=[],uv=[],ix=[];
    for(const [i,[d,z]] of profile.entries()){
      const r=10-d,n=40;
      for(let k=0;k<n;k++){
        const t=(Math.floor(k/10)+(k%10)/9)*Math.PI*.5;
        const vx=(k<10||k>=30?1:-1)*(w*.5-10)+r*Math.cos(t);
        const vy=(k<20?1:-1)*(h*.5-10)+r*Math.sin(t);
        verts.push(vx,vy,z);
        uv.push((vx/w)+.5,(vy/h)+.5);
        if(i>0){
          const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;
          ix.push(a,b,b+n,a,b+n,a+n);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(ix);geo.computeVertexNormals();
    const rim=new T.Mesh(geo,patinated);
    rim.position.set(x-960,540-y,0);scene.add(rim);
  }
  surround(bay.x+bay.w/2,bay.y+bay.h/2,bay.w+14,bay.h+14);
  surround(photo.x+photo.w/2,photo.y+photo.h/2,photo.w+12,photo.h+12);
  surround(counter.x+counter.w/2,counter.y,counter.w+14,counter.h+14);
}
export function hinges(scene,cells){
  const metal=new T.MeshStandardMaterial({color:0x877e6b,metalness:.63,roughness:.35});
  const black=new T.MeshStandardMaterial({color:0x28251d,metalness:.26,roughness:.48});
  const rods=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,14),metal,cells.length*2);
  const cleats=new T.InstancedMesh(new T.BoxGeometry(),black,cells.length*2);
  const catchBody=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,2,.14),black,cells.length*8);
  const latch=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.17),metal,cells.length*4);
  catchBody.count=latch.count=0;
  const matrix=new T.Matrix4(),scale=new T.Vector3();
  rods.count=cleats.count=0;
  for(const c of cells){
    for(const sign of [-1,1]){
      const k=c.h>150?3:1;
      if(k>1){
        for(const side of [-1,1]){
          const x=c.x+side*c.w*.306;
          const y=c.y+sign*(c.h/2-1.5);
          matrix.makeScale(12,18,8).setPosition(x,y,13);
          catchBody.setMatrixAt(catchBody.count++,matrix);
          matrix.makeScale(6,12,6).setPosition(x,y-sign*3,15);
          latch.setMatrixAt(latch.count++,matrix);
        }
        for(const s of [0,1]){
          const x=c.x+sign*(c.w/2-6+s*6);
          matrix.makeScale(1.8,12,6).setPosition(x,c.y,14);
          catchBody.setMatrixAt(catchBody.count++,matrix);
        }
      }
      matrix.makeRotationZ(Math.PI/2).scale(scale.set(1.6*k,4.2*k,1.6*k));
      matrix.setPosition(c.x+sign*(c.w/2-k*.8),c.y,8+k);
      rods.setMatrixAt(rods.count++,matrix);
      matrix.makeScale(1.85*k,10*k,3*k);
      matrix.setPosition(c.x+sign*(c.w/2+.84*k),c.y,8);
      cleats.setMatrixAt(cleats.count++,matrix);
    }
  }
  scene.add(rods,cleats,catchBody,latch);
}

export function enamel(scene,g){
  const rng=random(743);
  // Grain runs along the extrusion. Printing and enamel wear together.
  for(let i=0;i<4600;i++){
    const y=rng()*1130-30;
    g.fillStyle=rng()>.5?'#ffffe8':'#0e0d0b';
    g.globalAlpha=rng()*(y<29||y>1048?.14:.023);
    g.fillRect(rng()*2160-400,y,rng()*1200,.65);
  }
  g.globalAlpha=1;
  const light=g.createLinearGradient(0,0,1440,653);
  ['#fff3d42a','#fff3d408','#120f0d00','#08080833','#ffffff05','#00000023'].forEach((c,i)=>light.addColorStop(i/5,c));
  g.fillStyle=light;g.fillRect(-48,-48,2016,1176);
  for(let i=0;i<48000;i++){
    const x=rng()*1920,y=rng()*1080,a=rng();
    g.fillStyle=rng()>.5?'#fff0cf':'#070706';g.globalAlpha=.19*a*a;
    g.fillRect(x,y,rng()*1.35+.24,.48+rng()*.68);
  }
  for(let i=0;i<700;i++){
    const x=rng()*1920,y=rng()*1080;
    g.strokeStyle=rng()>.25?'#f0e4cd':'#15140e';g.lineWidth=.38+rng()*.52;
    g.globalAlpha=.25*rng();
    g.beginPath();g.moveTo(x,y);g.lineTo(x+2+rng()*14,y+(rng()-.5)*3);g.stroke();
  }
  const tex=new T.CanvasTexture(g.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  if(scene.userData.suspended){
    tex.offset.set(26/2016,30/1176);tex.repeat.set(1964/2016,1116/1176);
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(...(scene.userData.suspended?[1964,1116]:[2016,1176])),new T.MeshBasicMaterial({map:tex}));
  scene.add(mesh);
  return mesh;
}
