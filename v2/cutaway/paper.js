import * as T from '../../shared/three.module.min.js';
export const {sin, cos, PI} = Math;
export const tau = 2*PI;
export const clamp = t=>Math.max(0,Math.min(1,t));
export const ease = t=>1-(1-clamp(t))**3;
export function group(parent,x=0,y=0,z=0,rotation=0,scale=1){
  const g=new T.Group();
  g.position.set(x,-y,z);
  g.rotation.z=-rotation;
  g.scale.set(scale,scale,1);
  parent.add(g);
  return g;
}
export const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export const disk=(r,n=60,x=0,y=0,a=0)=>Array.from({length:n},(_,i)=>[x+r*cos(a+i*tau/n),y+r*sin(a+i*tau/n)]);
export function path(x,y,...commands){
  const points=[[x,y]];
  for(const p of commands){
    if(p.length===2)points.push(p);
    else{
      const [a,b]=points.at(-1), [c,d,e,f,g,h]=p;
      for(let i=1;i<=24;i++){
        const t=i/24,u=1-t;
        points.push([a*u**3+3*c*u*u*t+3*e*u*t*t+g*t**3,b*u**3+3*d*u*u*t+3*f*u*t*t+h*t**3]);
      }
    }
  }
  return points;
}

// Ink in linear light, with one colour per vertex to shade the planes of each fold.
const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
ink.userData.keep=true;
const colors=new Map();
function dye(c){
  if(c.isColor)return c;
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c);
}
export const mix=(a,b,q)=>dye(a).clone().lerp(dye(b),clamp(q));
export class Stock{
  vertices=[]; colors=[]; indices=[];
  point(x,y,z,color){
    this.vertices.push(x,-y,z);
    const {r,g,b}=dye(color);
    this.colors.push(r,g,b);
  }
  plane(points,colors){
    const k=this.vertices.length/3;
    points.forEach(([x,y,z],i)=>this.point(x,y,z,Array.isArray(colors)?colors[i]:colors));
    this.indices.push(k,k+1,k+2);
    if(points.length===4)this.indices.push(k,k+2,k+3);
  }
  // The front sheet sits slightly up and left of the backing, exposing a dyed edge.
  card(outline,z,paint,thickness=2){
    const k=this.vertices.length/3;
    const pts=outline.map(([x,y])=>new T.Vector2(x,y));
    const tri=T.ShapeUtils.triangulateShape(pts,[]);
    const ys=pts.map(p=>p.y),top=Math.min(...ys),h=Math.max(...ys)-top;
    const color=(x,y)=>typeof paint==='function'?paint(x,y):Array.isArray(paint)?mix(paint[0],paint[1],(y-top)/h):paint;
    pts.forEach(({x,y})=>this.point(x,y,z,color(x,y)));
    for(const [a,b,c] of tri)this.indices.push(k+a,k+b,k+c);
    if(thickness){
      const w=thickness*.42;
      const cw=T.ShapeUtils.isClockWise(pts)?-1:1;
      pts.forEach(({x,y},i)=>{
        const {x:u,y:v}=pts[(i+1)%pts.length];
        const light=cw*((u-x)*.87-(v-y)*.46)/Math.hypot(u-x,v-y);
        const edge=light>.05?mix(color(x,y),0xfffaff,.27*light):mix(color(x,y),0x0b0d32,.67);
        this.plane([[x-w*.4,y-thickness*.4,z-.02],[u-w*.4,v-thickness*.4,z-.02],[u+w,v+thickness,z-thickness],[x+w,y+thickness,z-thickness]],edge);
      });
    }
    return this;
  }
  mount(parent){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geo.setIndex(this.indices);
    const m=new T.Mesh(geo,ink);
    parent.add(m);
    return m;
  }
}
export function card(g,...args){return new Stock().card(...args).mount(g)}
export function canvas(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d');
}
export function print(g,c,x,y,z,w,h){
  const tex=new T.CanvasTexture(c.canvas);
  tex.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  m.position.set(x+w/2,-y-h/2,z);
  g.add(m);
  return m;
}
// Two light sources. Stamp each cut silhouette only once, then move it with its caster.
export function shadow(g,points,z,drop=20,opacity=.62,rise=false){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const k=drop>10?.5:1,pad=drop*2.7;
  const x=Math.min(...xs)-pad,y=Math.min(...ys)-pad,w=Math.max(...xs)-x+pad,h=Math.max(...ys)-y+pad;
  const c=canvas(Math.ceil(k*w),Math.ceil(k*h));
  c.scale(k,k);c.translate(-x,-y);c.beginPath();
  points.forEach(([a,b])=>c.lineTo(a,b));c.closePath();
  c.fillStyle='#0a0931';c.shadowColor='#090627';
  for(const s of [1,.34]){
    c.globalAlpha=opacity*(s===1?1:.72);
    c.shadowBlur=drop*k*s*1.32;c.shadowOffsetY=drop*k*s*(rise?-.42:1);c.shadowOffsetX=drop*k*s*.51;c.fill();
  }
  return print(g,c,x,y,z,w,h);
}
export function sheet(g,outline,z,paint,drop=18,edge=4,rise=false){
  shadow(g,outline,z-Math.min(8,drop*.55),drop,.62,rise);
  return card(g,outline,z,paint,edge);
}
export function grain(){
  let seed=725;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const c=document.querySelector('#stock').getContext('2d'),pixels=c.createImageData(480,360);
  for(let i=0;i<pixels.data.length;i+=4){
    let v=rand()*255;
    pixels.data.set([v,v,v,255],i);
  }
  c.putImageData(pixels,0,0);
  for(let i=0;i<3400;i++){
    const x=rand()*480,y=rand()*360,l=rand()*6;
    c.strokeStyle=rand()>.5?'#0005':'#fff6';c.beginPath();c.moveTo(x,y);c.lineTo(x+l*rand(),y+l*(rand()-.6));c.stroke();
  }
  const film=document.createElement('div');
  film.style.cssText='position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.105';
  film.style.backgroundImage='url('+c.canvas.toDataURL()+')';
  document.querySelector('main').append(film);
}
export function clear(g){
  g.traverse(o=>{
    o.geometry?.dispose();
    if(o.material && !o.material.userData.keep){o.material.map?.dispose();o.material.dispose()}
  });
  g.clear();
}
