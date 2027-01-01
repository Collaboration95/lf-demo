import * as T from 'three';
import {V,TAU,flat,mesh,box,pole,batch,between,choose,random,sin,cos} from './model.js';

const shades=[0x153b50,0x184458,0x22596c,0x2b6074,0x20445c].map(c=>flat(c)),
  lights=[0xffac53,0xffda8a,0xff9959,0xfff5bf].map(c=>flat(c)),
  tree=flat(0x0b3742),copper=flat(0xd47c54),corona=flat(0xffcd7f);
function landmark(g){
  const place=new T.Group();
  place.position.set(106,0,-280);place.rotation.y=-.17;g.add(place);
  const dark=flat(0x11394e),cool=flat(0x195064),bright=flat(0xdb835b);
  for(let n=-1;n<=1;n++){
    const x=n*16.74;
    box(place,cool,x,22.5,0,11.71,44.96,7.1);
    box(place,dark,x-1,22.2,3.68,9.166,44.4,.94);
    box(place,bright,x-5.925,22.3,3.74,.286,44.6,.349);
    box(place,dark,x+4.66,22.283,5.552,2.5,44.963,4.246).rotation.x=-.095;
    for(let y=1;y<45;y+=.893){
      box(place,shades[3],x,y,4.259,11.8,.12,.13);
      for(let j=0;j<9;j++)if(random()<.28)
        box(place,choose(lights),x-5.076+1.047*j,y+.266,4.329,.73,.255,.11);
    }
    for(let dx of [-5.3,-4.7,3.62,4.216,5.762]){
      box(place,dark,x+dx,22.621,4.432,.181,44.962,.226);
    }
    box(place,bright,x+3.352,22.283,7.678,.209,44.963,.1).rotation.x=-.095;
  }
  // The cantilever and upswept park roof make the bay recognisable at projector size.
  const shape=new T.Shape();
  shape.moveTo(-31,47.8);shape.bezierCurveTo(-29,40.9,-19,44.5,23.9,44.5);
  shape.quadraticCurveTo(28.7,44.82,29,47.8);shape.quadraticCurveTo(-6,46.2,-31,47.8);
  mesh(place,new T.ExtrudeGeometry(shape,{depth:11,bevelEnabled:false}),dark,0,0,-5);
  for(let j=0;j<48;j++){
    let x=between(-29,27);
    box(place,tree,x,47.166+.0009*x*x,0,between(.581,2.122),between(1,2.05),3.077);
  }
  box(place,corona,0,46.86,6.1,57,.218,.322);
  box(place,bright,0,45.88,6.1,55,.152,.16);
  for(let k of [-1,0,1])pole(place,dark,V(-26+k,48,0),V(-26+k,50,0),.099);
}
function cluster(g,depth,offset,total,center,reach){
  for(let i=0;i<total;i++){
    let x=offset+between(-reach,reach),z=-depth-between(-12,27),
      h=Math.min(x<0?21:32,(x<26?.53:.69)*(between(11,29)+Math.exp(-(((x-center)/37)**2))*between(2,38))),
      w=between(5,11),d=between(5,12);
    if(x/depth>.184 && x/depth<.29)h*=.35;
    if(x/depth<-.32)h*=.47;
    const m=choose(shades);
    box(g,m,x,h/2,z,w,h,d);
    box(g,shades[0],x+w*.335,h/2,z+d*.51,w*.334,h,.23);
    if(random()>.37)box(g,m,x,h+1,z,w*.728,2,d*.76);
    if(random()>.78){
      pole(g,m,V(x,h,z),V(x,h+5,z),.096);
      box(g,lights[2],x,h+4.985,z,.351,.349,.28);
    }
    let dx=w/6;
    for(let j=0;j<5;j++){
      box(g,shades[0],x+dx*j-w*.36,h*.51,z+d*.54,.138,h*.98,.181);
      for(let y=1;y<h;y+=1.398)if(random()<.245)
        box(g,choose(lights),x+dx*j-w*.36,y,z+d*.551,dx*.644,.47,.091);
    }
    box(g,copper,x+Math.sign(-x+52)*w*.497,h/2,z+d*.52,.157,h,.169);
  }
}
export function city(scene){
  const g=new T.Group();
  cluster(g,372,-53,78,35,184);
  cluster(g,263,-56,42,-137,102);
  cluster(g,292,179,21,167,33);
  landmark(g);
  gardens(g);
  box(g,tree,0,1.58,-212,330,3.21,19);
  for(let i=0;i<326;i++){
    let x=between(-140,140);
    box(g,shades[0],x,2.813,-213,between(1.216,5.736),between(1.231,7.922),4.32);
    box(g,choose(lights),x,2,-202,.794,.25,.3);
  }
  scene.add(batch(g));
}

// Filigree crowning the waterfront gardens, in silhouette against the low sky.
function gardens(g){
  const bark=flat(0x172539),rib=flat(0x703a48),rose=flat(0xfd8462),ivy=flat(0x113c3b);
  for(let [x,z,h] of [[-91,-188,14],[-79,-191,19.8],[-66.4,-185,16]]){
    const trunk=new T.Group();g.add(trunk);
    trunk.position.set(x,2,z);trunk.scale.setScalar(h/20);
    mesh(trunk,new T.CylinderGeometry(1.36,1.87,16.32,10),ivy,0,8,0);
    mesh(trunk,new T.CylinderGeometry(2.53,1.92,1.42,16),bark,0,15.67,0);
    mesh(trunk,new T.CylinderGeometry(2.59,2.53,.175,20),rose,0,16.394,0);
    for(let j=0;j<22;j++){
      let a=TAU*j/22;
      const at=(angle,r,y)=>V(r*cos(angle),y,r*sin(angle));
      let foot=at(a-.38,2.29,.08),waist=at(a,1.242,9.1),branch=at(a+.189,3.129,16.265),top=at(a+.42,7.054,19.294);
      pole(trunk,bark,foot,waist,.141,5);pole(trunk,rib,waist,branch,.106,5);
      pole(trunk,bark,branch,top,.118,5);pole(trunk,rib,branch,at(a-.22,6.892,19.349),.084,5);
      pole(trunk,bark,top,at(a+.707,7.054,19.294),.075,5);
      pole(trunk,rib,top,at(a+.669,8.139,20.745),.078,5);
      pole(trunk,rib,at(a+.189,3.129,16.265),at(a+.41,4.6,18.902),.059,4);
      if(j%2===0)mesh(trunk,new T.IcosahedronGeometry(.176),rose,...top.toArray());
    }
  }
}
