import * as T from 'three';
import {enamel} from './light.js';

export function canvas(w,h){
 const el=document.createElement('canvas');
 el.width=w;el.height=h;
 return el.getContext('2d');
}
function sign(ctx,board=false){
 const map=new T.CanvasTexture(ctx.canvas);
 map.anisotropy=8;
 return enamel(map,board);
}
export function type(ctx,text,x,y,w,h,style){
 ctx.save();
 ctx.font='800 250px Barlow';
 ctx.fillStyle=style;
 const width=ctx.measureText(text).width;
 ctx.translate(x,y);
 ctx.scale(w/width,h/175);
 ctx.fillText(text,0,0);
 ctx.restore();
}
// Width of a line at its drawn cap height, held to the room available.
export function span(text,h,max){
 const ctx=canvas(1,1);
 ctx.font='800 250px Barlow';
 return Math.min(max,ctx.measureText(text).width*h/175);
}
export function logbook(copy){
 const width=2400,height=1700;
 const ctx=canvas(width,height);
 ctx.fillStyle='#061115';ctx.fillRect(0,0,width,height);
 const leds=canvas(9,9);
 leds.fillStyle='#14232a';leds.fillRect(0,0,9,9);
 leds.fillStyle='#192d33';leds.beginPath();leds.arc(4,4,3,0,Math.PI*2);leds.fill();
 ctx.globalAlpha=.55;ctx.fillStyle=ctx.createPattern(leds.canvas,'repeat');ctx.fillRect(0,0,width,height);
 ctx.globalAlpha=1;
 const ink=canvas(width,height);
 for(let i=0;i<5;i++){
   let y=i*340;
   if(i){
    ctx.fillStyle='#020507';ctx.fillRect(0,y-6,width,12);
    ctx.fillStyle='#253239';ctx.fillRect(0,y+6,width,3);
   }
   type(ink,copy.motor.toUpperCase(),69,y+240,872,140,'#fba458');
   type(ink,copy.result.toUpperCase(),1036,y+270,1292,200,'#69f495');
 }
 ctx.drawImage(ink.canvas,0,0);
 ctx.save();
 ctx.globalCompositeOperation='lighter';
 for(const [amount,radius] of [[.24,11],[.18,38],[.16,80]]){
  ctx.globalAlpha=amount;
  ctx.filter='blur('+radius+'px)';
  ctx.drawImage(ink.canvas,0,0);
 }
 ctx.restore();
 ctx.globalAlpha=.38;
 ctx.fillStyle='#001311';
 for(let i=0;i<width;i+=9)ctx.fillRect(i,0,1.8,height);
 for(let j=0;j<height;j+=9)ctx.fillRect(0,j,width,2);
 ctx.globalAlpha=1;
 return sign(ctx,true);
}

export function stencil(message,color){
 const ctx=canvas(3200,640);
 const base=new T.Color(color);
 ctx.fillStyle='#'+base.getHexString(T.LinearSRGBColorSpace);
 ctx.fillRect(0,0,3200,640);
 ctx.letterSpacing="5px";
 const lines=[message].flat();
 lines.forEach((s,i)=>{
  const [line,w,h]=typeof s==='string'?[s,2800,lines.length===1?239:185]:s;
  type(ctx,line.toUpperCase(),(3200-w)/2,324+(i-(lines.length-1)*.5)*254+h*.5,w,h,'#fffde8');
 });
 return sign(ctx);
}
// Instruments are exposed independently of the yard lamps.
export function display(ctx,live=false){
 const map=new T.CanvasTexture(ctx.canvas);
 if(live){map.generateMipmaps=false;map.minFilter=T.LinearFilter}
 else map.anisotropy=4;
 return new T.MeshBasicMaterial({map});
}
export function shade(ctx,w,h,amount=.5){
 const g=ctx.createRadialGradient(.48*w,.38*h,.18*h,.48*w,.38*h,.59*w);
 g.addColorStop(0,'rgba(0,10,12,0)');
 g.addColorStop(1,'rgba(0,10,12,'+amount+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
}
