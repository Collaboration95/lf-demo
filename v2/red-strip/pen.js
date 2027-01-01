import * as T from 'three';
import {W,H,plate,cut,pageVS,distance,printPoses,engrave,panelMaterial} from './press.js';
import {path,polygon,blade,dots,setWord,black,red,white,acid} from './strip.js';
export {W,H,plate,cut,path,polygon,blade,dots,setWord,black,red,white,acid};
export const clamp=t=>Math.min(1,Math.max(t,0));
export const glide=t=>clamp(t)**2*(3-2*clamp(t));
export const pop=t=>1-(1-clamp(t))**3+.085*Math.sin(clamp(t)*Math.PI);
export const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
export const corners=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export const ellipse=(c,x,y,a,b,col,line=0,edge=black)=>{
  c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fillStyle=col;c.fill();
  if(line){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
};
export function line(c,d,col=black,w=6){
  c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d));
}
export function local(c,x,y,angle,fn,k=1,ky=k){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(k,ky);fn(c);c.restore();
}
export function clip(c,points,col,fn){
  c.save();polygon(c,points,col);c.clip();fn(c);c.restore();
}
export function word(c,str,x,y,w,h,col=black,stroke=0,edge=black,font='Bangers'){
  setWord(c,String(str),x-w/2,y,w,h,col,stroke,edge,font);
}
export function speak(c,str,x,y,w,h,col=black){
  word(c,str,x,y,w,h,col,0,col,'Letter');
}
export function mono(c,str,x,y,h,col=white,align='left',maxWidth=1920){
  c.save();c.textAlign=align;c.fillStyle=col;c.font='bold '+h+'px Menlo,monospace';
  const k=Math.min(1,maxWidth/c.measureText(str).width);
  c.translate(x,y);c.scale(k,k);c.fillText(str,0,0);c.restore();
}
export function burst(c,cx,cy,r,n,reach,col,seed=5,heavy=60){
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let j=0;j<n;j++){
    const a=rand()*6.283,dx=Math.cos(a),dy=Math.sin(a);
    const l=r*(.6+rand());
    blade(c,cx+reach*dx,cy+reach*dy,cx+l*dx,cy+l*dy,3+rand()**3*heavy,col);
  }
}
export function impact(c,x,y,k=1,angle=0){
  local(c,x,y,angle,()=>{
    path(c,'M0 0 Q-38 -10 -122 -14 L-120 -50 Q-70 -42 0 0M-4 22 L-119 54 L-114 24 Q-86 18 -4 22 M10 42 L-48 109 L-79 94 Q-51 71 10 42Z',acid,black,6);
  },k);
}
// Each cel has a separate registration depth, so the type and action can enter independently.
export function book(){
  const group=new T.Group();
  function paste(p,z=0,opaque=false){
    const {map,x,y,right,bottom}=p;
    const mesh=cut(corners(x,y,right-x,bottom-y),z,new T.ShaderMaterial({
      transparent:!opaque,depthWrite:opaque,vertexShader:pageVS,fragmentShader:`
      varying vec2 pos; uniform sampler2D plate;
      void main(){gl_FragColor=texture2D(plate,pos);}`,uniforms:{plate:{value:map}}
    }));
    mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
    group.add(mesh);return mesh;
  }
  function cel(fn,z=0,bounds=[0,0,W,H],opaque=false){
    const p=plate(...bounds);
    p.ctx.lineJoin='round';fn(p.ctx);return paste(p,z,opaque);
  }
  function pose(arm,panels,bg){
    const drift=new T.Vector2();
    const art=engrave(printPoses(arm,panels),panels);
    for(const p of panels) group.add(cut(p.pts,p.z||0,panelMaterial(p,art,bg.map,drift)));
    return {art,drift};
  }
  return {group,paste,cel,pose};
}
export function hit(layer,cx,cy,s,dx=0,dy=0){
  const z=layer.geometry.attributes.position.getZ(0),f=1-z/distance;
  layer.scale.set(s,s,1);
  layer.position.set(((cx-W/2)*(1-s)+dx)*f,((H/2-cy)*(1-s)-dy)*f,0);
  layer.visible=s>0;
}
export function panel(record,pts,view,hero=1){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  return {x,y,w,h,ax:x,ay:y,aw:w,ah:h,pts,record,hero,registration:1.4,view:{tip:0,bank:0,...view}};
}
