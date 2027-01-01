import * as T from 'three';
import {parent,panel,shop,freight,iron,graphite,rubber,crane,zinc,safety} from './yard.js';
import {sea,shoreline} from './sea.js';
import {canvas,display} from './lettering.js';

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
function launch(scene,x,z,scale){
 const boat=parent(scene,x,.044,z,-.37);
 boat.scale.setScalar(scale);
 const b=shop(boat);
 b.box(0,.28,0,9.224,.55,2.91,graphite);
 b.box(0,.876,0,9.189,.732,2.933,0x5b2e19);
 b.box(0,1.291,0,9.24,.119,2.98,rubber);
 b.box(1.33,1.93,0,3.31,1.19,1.96,0x99917c);
 b.box(1.22,2.863,0,2.76,.764,2.05,iron);
 b.box(1.22,3.202,0,3.07,.105,2.212,0x70402c);
 for(let i=0;i<4;i++)b.box(.26+i*.61,2.911,1.029,.523,.431,.022,rubber);
 for(let i=-3;i<=3;i++){
  b.disc(i*1.31,.907,1.478,.346,.176,rubber);b.disc(i*1.31,.907,1.571,.137,.028,graphite);
 }
 b.pipe([1.11,3.179,0],[1.11,5.197,0],.045,iron);
 b.pipe([.39,4.262,0],[1.87,4.262,0],.039,iron);
 b.bulb(1.11,5.184,0,.093,.115,[1,.33,.019],1.314);
 b.box(-1.487,2.138,.26,.642,2.13,.661,graphite);
 b.box(.02,.779,1.52,9.19,.49,.11,[.166,.128,.114],3);
 for(let i=0;i<4;i++)b.box(.26+i*.61,2.911,1.048,.523,.431,.029,[.84,.561,.215],3);
 b.bulb(2.43,3.41,1.07,.243,.154,[.99,.57,.18],2.56);
 for(let i=-4;i<=4;i++)b.pipe([i,1.24,1.391],[i,1.91,1.391],.037,iron);
 b.pipe([-4,1.89,1.391],[4,1.89,1.391],.038,graphite);
 b.build();
}

export function sunrise(scene,camera,story,{qr}){
 const {ground,air}=sea(scene);
 shoreline(scene,2);
 launch(scene,-35.6,-65,1.14);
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
  const x=-3.29+s*4.41;
  b.box(x,.64,-9.63,.79,.16,.62,graphite);
  b.pipe([x,.686,-9.63],[x,1.288,-9.63],.233,0xbb5d0b);
  b.pipe([x,1.251,-9.63],[x,1.359,-9.63],.325,graphite);
 }
 b.build();
 const lines=['START THE LOG IN HOUR ONE.','TRACE WHAT THE AGENT DOES AND SEES.'];
 freight(scene,[[lines[0],2440,188],[lines[1],2730,177]],-4.06,.563,-13.91,.021,0x163e51);
 door(scene,2.577,.563,-5.001,0x085467);
 const upper=door(scene,2.577,3.171,-5.001,0xa43e14);
 tag(upper,qr);
 return {ground,air,dawn:1,duration:1600,label:lines.join(' '),pose(u){
  const t=1-T.MathUtils.smoothstep(u,0,1);
  camera.position.set(-.92*t,4.41+.25*t,.14*t);
  camera.rotation.set(-.011,-.053*t,0,'YXZ');
 }};
}
