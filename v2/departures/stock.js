import * as T from 'three';

export function random(seed) {
  return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
export function surface(w,h,scale=1){
  const c=document.createElement('canvas');
  c.width=w*scale; c.height=h*scale;
  const g=c.getContext('2d');
  g.scale(scale,scale);
  return g;
}
export function print(g,s,x,y,h,w,tracking=0){
  g.save();
  g.font='bold 240px "DIN Alternate", "Arial Narrow", sans-serif';
  g.textAlign='left';
  g.textBaseline='alphabetic';
  const m=g.measureText('H'), a=g.measureText(s);
  const sy=h/m.actualBoundingBoxAscent;
  const sx=(w-tracking*(s.length-1))/(a.actualBoundingBoxRight+a.actualBoundingBoxLeft);
  g.translate(x+sx*a.actualBoundingBoxLeft,y+h);
  g.scale(sx,sy);
  if(tracking){
    let off=0;
    for(const ch of s){
      g.fillText(ch,off,0);
      off+=g.measureText(ch).width+tracking/sx;
    }
  }else g.fillText(s,0,0);
  g.restore();
}
export const letters=" ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.'/-+|#";
export function atlas(){
  const g=surface(2048,2048), size=256;
  g.fillStyle='#000';g.fillRect(0,0,2048,2048);
  g.fillStyle='#fff';
  for(let i=1;i<letters.length;i++) {
    let c=letters[i],w=172;
    if(c==='|'||c==='#'){
      g.fillRect((i%8)*size,Math.floor(i/8)*size,size,size);
      continue;
    }
    if('MW'.includes(c))w=204;
    if('IL1:'.includes(c))w=({I:44,L:152,'1':95,':':51})[c];
    if(c===':'){
      const x=(i%8)*size+128,y=Math.floor(i/8)*size+128;
      for(const off of [-48,48]){
        g.beginPath();g.roundRect(x-21,y+off-14,42,28,4);g.fill();
      }
      continue;
    }
    const h=176;
    print(g,c,(i%8)*size+(size-w)/2,Math.floor(i/8)*size+(size-h)/2,h,w);
  }
  const tex=new T.CanvasTexture(g.canvas);
  tex.anisotropy=4;
  return tex;
}
export function flecks(){
  const rng=random(9);
  const data=new Uint8Array(512*512*4);
  for(let i=0;i<data.length;i+=4){
    data[i]=rng()*255;
    data[i+1]=rng()*255;
    data[i+2]=rng()>.997?rng()*255:0;
    data[i+3]=255;
  }
  const tex=new T.DataTexture(data,512,512);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
  return tex;
}
