import * as T from 'three';
import {mesh,rect,card,group,dot,fitType} from './paper.js';
import {stock,paint} from './studio.js';

export const white='#f8fff2',dark='#10233c',gold='#ffcf65',red='#b62a15';
export function fill(template,values){
  if(Array.isArray(template))return template.map(s=>fill(s,values));
  return template.replace(/\{(\w+)\}/g,(token,key)=>values[key]??token);
}
export const ease=(t,a=0,b=1)=>T.MathUtils.smoothstep(t,a,b);
export const couplet=(first,second,color=white,accent=color)=>[
  [first,4.10,color],[second,5.55,accent]
];
export function print(p,x,y,z,w,h,draw,scale=148){
  const tex=paint(Math.ceil(w*scale),Math.ceil(h*scale),(c,a,b)=>{
    c.scale(a/w,b/h);draw(c,w,h);
  });
  const mat=stock(0xffffff,tex);
  mat.transparent=true;mat.depthWrite=false;mat.side=T.FrontSide;
  return mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z,false);
}
export function letter(c,str,x,y,w,size,col=dark,font='Fraunces'){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
  c.font='800 '+fitType(c,str,w,size,font)+'px '+font;
  c.fillText(str,x,y);
}
export function text(p,x,y,z,str,w,size,col,font){
  const h=size*1.5;
  return print(p,x,y,z,w,h,c=>letter(c,str,w/2,h*.52,w,size,col,font));
}
export function pin(p,x,y,z,r=.14){
  dot(p,x,y,z,r,0x742716,.055);
  dot(p,x,y,z+.056,r*.84,0xffab32,.058);
  dot(p,x,y,z+.12,r*.68,0xffd97e,.025);
  rect(p,x,y,z+.15,r,.03,.01,0x803c1d,.01).rotation.z=.7;
}
export function corners(g,w,h,z,col=0x132437){
  for(const i of [-1,1])for(const j of [-1,1]){
    const t=group(g,i*w*.5,j*h*.5,z);
    t.scale.set(-i,-j,1);
    card(t,[[0,0],[.65,0],[0,.65]],col,0,.042,0x95c6c8);
    card(t,[[.05,.03],[.55,.03],[.47,.1],[.05,.1]],0x629499,.048,.012);
  }
}
const pictures=new Map();
export async function preload(src,crop){
  const t=await new T.TextureLoader().loadAsync(src);
  if(src==='./qr.svg'){
    // The original uses only a viewBox. Give the texture an integral
    // number of pixels per module, including the existing white border.
    const qr=paint(1025,1025,(c,w,h)=>c.drawImage(t.image,0,0,w,h));
    pictures.set(src,qr);
  }else if(crop){
    const [w,h]=crop;
    pictures.set(src,paint(w,h,ctx=>ctx.drawImage(t.image,0,0,w,h,0,0,w,h)));
  }else pictures.set(src,t);
}
export function picture(g,src,x,y,z,w,h){
  const t=pictures.get(src);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  return mesh(g,new T.PlaneGeometry(w,h),stock(0xffffff,t),x,y,z,false);
}
