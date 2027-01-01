import * as T from 'three';
import {parent,panel,shop,freight,iron,graphite,rubber,zinc,safety} from './yard.js';
import {sea,shoreline} from './sea.js';
import {canvas,display,type} from './lettering.js';

function door(root,x,y,z,c){
 const frame=parent(root,x,y,z);
 const {box,disc,pipe,bar,build}=shop(frame);
 box(0,1.296,-6.16,2.382,2.496,12.021,c);
 for(let i=0;i<32;i++){
  box(-1.187,1.29,-.59-i*.356,.064,2.367,.172,c);
 }
 for(let s of [-1,1]){
  box(0,1.29+s*1.216,-6.116,2.45,.155,12.191,c);
  box(1.155*s,1.298,-.11,.141,2.586,.186,c);
  box(.538*s,1.29,-.111,1.017,2.318,.089,rubber);
  box(.538*s,1.29,-.07,.988,2.257,.06,c);
  for(let i=0;i<4;i++){
   const h=.454+i*.559;
   box(.561*s,h,-.04,.91,.178,.08,c);
   box(1.065*s,h,.006,.218,.081,.083,iron);
   pipe([1.117*s,h-.067,.052],[1.117*s,h+.067,.052],.022,zinc);
   for(let n=0;n<3;n++)disc((.993+n*.036)*s,h,.068,.009,.014,zinc);
  }
  for(let dx of [.168,.914]){
   pipe([dx*s,.12,.058],[dx*s,2.445,.058],.028,zinc);
   for(let j=0;j<5;j++){
    box(dx*s,.22+j*.532,.049,.093,.061,.091,iron);
    disc((dx+.036)*s,.22+j*.532,.092,.006,.015,zinc);
   }
   box(dx*s,.803,.072,.112,.142,.096,iron);
   box((dx+(dx>.4?-.104:.097))*s,.807,.12,.311,.038,.028,zinc);
   box((dx+(dx>.4?-.17:.171))*s,.788,.119,.063,.071,.046,graphite);
  }
  for(let k of [-1,1]){
   box(s*1.145,1.294+k*1.216,-.061,.164,.153,.189,iron);
   box(s*1.145,1.294+k*1.216,.036,.058,.086,.009,rubber);
   box(s*1.146,1.294+k*.954,-.007,.102,.198,.022,safety,2);
  }
 }
 build();
 return frame;
}
function tag(root,image){
 const b=shop(root);
 const ctx=canvas(1230,1230);
 ctx.fillStyle='white';ctx.fillRect(0,0,1230,1230);
 ctx.drawImage(image,0,0,1230,1230);
 b.box(0,1.29,.132,2.135,2.135,.068,graphite);
 b.box(0,1.29,.172,2.10,2.10,.024,0xd8dfd8);
 const sign=display(ctx);
 sign.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.4);')};
 panel(root,0,1.29,.19,2.066,2.066,sign);
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   b.disc(s*1.038,1.29+k*1.037,.191,.014,.022,iron);
  }
 }
 b.build();
}
function manifest(root,copy){
 const c=canvas(3000,830);
 c.fillStyle='#112632';c.fillRect(0,0,3000,830);
 const x=[84,1081,1836],w=[893,685,1002];
 copy.columns.forEach((word,i)=>type(c,word.toUpperCase(),x[i],145,[375,607,935][i],100,'#ffc474'));
 copy.examples.forEach(({agent,did,saw},j)=>{
  const y=197+j*208;
  c.fillStyle='#779095';c.fillRect(49,y,2900,4);
  [agent,did,saw].forEach((word,i)=>{
    c.font='800 179px Barlow';c.fillStyle=i?'#f5f1da':'#9cf5e3';
    c.fillText(word,x[i],y+154,w[i]);
  });
 });
 const bank=shop(root);
 bank.box(0,1.7,0,12.12,3.38,2.31,iron);
 bank.box(0,1.7,1.139,11.98,3.33,.141,rubber);
 panel(root,0,1.7,1.213,11.83,3.23,display(c));
 for(let s of [-1,1]){
   bank.box(5.999*s,1.69,1.207,.16,3.34,.16,graphite);
   for(let j=0;j<8;j++)bank.disc(5.99*s,.167+j*.43,1.318,.031,.064,zinc);
 }
 bank.build();
}
export function sunrise(scene,camera,story,{qr},copy){
 const {ground,air}=sea(scene);
 shoreline(scene,2);
 const b=shop(scene);
 b.box(0,.278,1.54,67,.556,34.09,0x374043);
 for(let i=-6;i<5;i++)b.box(i*2.87,.56,-8.69,.032,.008,12,rubber);
 for(let i=-3;i<3;i++)b.box(0,.56,-8.92+i*2.54,38,.009,.031,graphite);
 for(let i=0;i<33;i++){
  b.box(-21.59+i*1.324,.651,-15.41,1.318,.198,.413,i%2?graphite:safety);
 }
 for(let i=-9;i<=4;i++){
  const x=i*1.25;
  b.box(x,.562,-9.607,.817,.015,.11,0xccaa42);
  b.box(x,.57,-10.352,1.25,.017,.092,0xbd7921);
 }
 for(let s of [-1,1]){
  const x=-3.45+s*4.47;
  b.box(x,.64,-9.63,.79,.16,.62,graphite);
  b.pipe([x,.686,-9.63],[x,.891,-9.63],.233,0xbb5d0b);
  b.pipe([x,.863,-9.63],[x,.964,-9.63],.325,graphite);
 }
 b.build();
 const lines=copy.lines;
 const desk=parent(scene,-4.37,.563,-14.25,.021);
 desk.scale.set(.973,.759,1);
 manifest(desk,copy);
 freight(desk,[[lines[0],2760,200],[lines[1],2640,210]],0,3.41,0,0,0x124358);
 door(scene,2.77,.563,-5.001,0x085467);
 const upper=door(scene,2.77,3.171,-5.001,0xa43e14);
 tag(upper,qr);
 return {ground,air,dawn:1,duration:1600,label:lines.join(' '),pose(u){
  const t=1-T.MathUtils.smoothstep(u,0,1);
  camera.position.set(-.92*t,4.92+.25*t,.14*t);
  camera.rotation.set(-.046,-.053*t,0,'YXZ');
 }};
}
