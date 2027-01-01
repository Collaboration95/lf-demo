import * as T from 'three';
import {V,PI,lit,flat,box,plane,paint,batch,pole,glowSprite,gradient} from './model.js';

export const ink=lit(0x0a1825,.44,.24), frame=lit(0x183246,.32,.34), trim=lit(0x4b707b,.25,.58),
  aluminium=lit(0xbac6b9,.35,.46), enamel=lit(0x049a94,.32,.31), cream=lit(0xffeed7),
  honey=lit(0xffa82b,.32,.24), copper=lit(0xb0662d,.32,.53),
  light=flat(new T.Color(2.52,1.7,.76)), apricot=flat(0xffb444), mint=flat(0x5ce2cf), 
  coal=flat(0x091522), glow=glowSprite();
export function group(g,x=0,y=0,z=0){
  const p=new T.Group();p.position.set(x,y,z);g.add(p);return p;
}
export function cast(g,shadows=true){
  batch(g);
  g.traverse(o=>{if(o.isMesh){o.castShadow=shadows;o.receiveShadow=true}});
  return g;
}
export function bulb(g,x,y,z,col,power,radius){
  const p=new T.PointLight(col,power,radius);g.add(p);p.position.set(x,y,z);return p;
}
export function table(g,x,y,z,w,d){
  const map=paint(1024,512,(c,w,h)=>{
    c.fillStyle=gradient(c,0,h,[[0,'#a05931'],[.5,'#ed9b52'],[1,'#9a5631']]);c.fillRect(0,0,w,h);
    for(let i=0;i<1600;i++){
      c.strokeStyle=i%2?'#4311091c':'#ffe2a413';c.lineWidth=.4+i%4*.4;
      let a=i*11.73%520;c.beginPath();c.moveTo(0,a);c.bezierCurveTo(437,a+Math.sin(i)*14,657,a+Math.cos(i)*12,w,a-1);c.stroke();
    }
  });
  const lid=lit(0xffffff,.34,.08,{map});
  box(g,lid,x,y-.05,z,w,.1,d,.03);
  box(g,copper,x,y-.11,z,w,.04,d,.018);
  box(g,frame,x,y-.24,z,w,.234,d,.045);
}
export function pose(arm,row,x,y,z,scale,angle=0){
  arm.pose(row.joints,row.jaw);arm.group.position.set(x,y,z);arm.group.scale.setScalar(scale);
  arm.group.rotation.y=angle;
}
export function sign(g,x,y,z,w,h,map,edge=trim){
  box(g,ink,x,y,z-.103,w+.121,h+.121,.191,.042);
  box(g,edge,x,y,z-.029,w+.058,h+.058,.052,.021);
  plane(g,flat(0xffffff,{map}),x,y,z,w,h);
}
export function shade(g,x,y,z,w,d,a=.73){
  const tex=paint(128,128,c=>{
    const fade=c.createRadialGradient(64,64,0,64,64,64);
    fade.addColorStop(0,'#000');fade.addColorStop(.5,'#0009');fade.addColorStop(1,'#0000');
    c.fillStyle=fade;c.fillRect(0,0,128,128);
  });
  plane(g,flat(0x020817,{map:tex,transparent:true,opacity:a,depthWrite:false}),x,y,z,w,d).rotation.x=-PI/2;
}
