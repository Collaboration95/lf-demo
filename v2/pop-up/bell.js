import * as T from 'three';
import {group,mesh,card,rect,dot,line,lift,rad} from './paper.js';
import {couplet,fill,white,gold,red,dark,letter,print,pin,text,ease} from './tools.js';

const redCard=0xd52724,sun=0xffc344,shine=0xffe08b,orange=0xff8623,navy=0x12263f;
function schoolBell(board){
  const pivot=group(board,0,6.605,.11);
  pivot.scale.setScalar(.93);
  const bell=group(pivot);
  rect(bell,0,.29,0,.73,1.37,.18,navy,.16);
  // Facets cut from a single sheet. Each sector is bounded by two
  // consecutive score lines, with a darker glue lap on the right.
  const profile=[[.05,.53],[-.26,1.08],[-.74,1.55],[-1.13,1.68],[-2.8,1.82],[-3.26,2.21],[-3.53,2.66],[-3.94,2.7]];
  const shades=[0xf18e11,0xffbb20,0xffd250,0xffec8a,0xffd13e,0xffba0e,0xf99915,0xe76b13,0xb84413];
  const arc=10;
  for(let i=0;i<arc;i++){
    const a=(i/arc-.5)*Math.PI,b=((i+1)/arc-.5)*Math.PI;
    const p=[];
    for(const [y,r] of profile){
      for(const angle of [a,b])p.push(Math.sin(angle)*r,y+.19*Math.cos(angle),.39*r*Math.cos(angle));
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    const indices=[];
    for(let j=0;j<profile.length-1;j++){
      const k=j*2;indices.push(k,k+2,k+1,k+2,k+3,k+1);
    }
    g.setIndex(indices);g.computeVertexNormals();
    mesh(bell,g,shades[Math.min(i,shades.length-1)]);
  }
  for(const [y,r,col,width] of [[-1.01,1.62,orange,.077],[-1.22,1.71,shine,.043],[-2.71,1.819,0xbc4715,.061],[-2.87,1.88,shine,.052],[-3.51,2.67,sun,.077],[-3.94,2.7,orange,.064]]){
    line(bell,Array.from({length:11},(_,i)=>{
      const phi=(i/10-.5)*Math.PI;
      return [r*Math.sin(phi),y+.19*Math.cos(phi),r*.4*Math.cos(phi)];
    }),col,width);
  }
  const mouth=dot(bell,0,-3.96,-.047,2.68,0x813113,.07);
  mouth.scale.z=.137;
  const clapper=group(bell,0,-3.48,.11);
  rect(clapper,0,-.59,0,.21,1.42,.04,navy,.15);
  dot(clapper,0,-1.23,.16,.46,orange,.14);
  const bow=group(bell,0,.31,.25);
  for(const s of [-1,1]){
    const loop=group(bow);loop.scale.x=s;
    card(loop,[[.17,.21],[1.29,1.19],[1.72,.76],[1.91,-.26],[.83,-.47],[.13,-.23]],redCard,0,.16,0xff814b);
    card(loop,[[.26,-.14],[1.18,.28],[1.93,-.2],[.82,-.47]],0x8a1730,.17,.034);
    card(loop,[[.22,.18],[1.28,1.19],[1.69,.75],[1.39,.81]],0xff862c,.17,.034);
  }
  pin(bow,0,0,.26,.433);
  // Two die-cut strokes swing with the lip of the bell.
  const sound=group(board);
  for(const s of [-1,1]){
    const ray=group(sound,s*2.79,3.57,.9);ray.scale.x=s;
    card(ray,[[.09,.72],[.57,1.61],[.81,1.41]],shine);
    card(ray,[[.21,.32],[1.24,.87],[1.28,.51]],shine);
  }
  return {pivot,clapper,sound,bell};
}
function dial(board,time){
  const root=group(board,0,4.32,0);
  const bezel=group(root);
  for(const [r,z,c,d] of [[3.39,0,navy,.34],[3.28,.35,orange,.145],[3.17,.51,sun,.105],[3.05,.62,navy,.13],[2.87,.76,0xfffae4,.08]])dot(bezel,0,0,z,r,c,d);
  print(bezel,0,0,.856,5.76,5.76,(c,w,h)=>{
    c.translate(w/2,h/2);
    for(let i=0;i<60;i++){
      c.fillStyle=i%5?dark:red;c.fillRect(i%5?-.023:-.055,-2.74,i%5?.046:.11,i%5?.175:.29);
      c.rotate(Math.PI/30);
    }
    for(let i=1;i<=12;i++){
      const a=i*Math.PI/6;letter(c,String(i),Math.sin(a)*2.05,-Math.cos(a)*2.05,.75,.52);
    }
  });
  const [h,m]=time.split(':').map(Number);
  const hands=[[1.51,(h%12+m/60)*30,navy],[2.34,m*6,redCard]].map(([length,deg,col],i)=>{
    const hand=group(bezel,0,0,.88+.096*i);
    card(hand,[[-.087,-.46],[-.13,length-.38],[0,length],[.13,length-.38],[.087,-.46]],col,0,.066);
    return {hand,deg};
  });
  pin(bezel,0,0,1.103,.228);
  return hands;
}
export function bell(c,{bell,human_call:call}){
  const period=215,ring=period*bell.limit;
  return {
    color:'#8f203c',
    left:couplet(...c.headline,white,gold),
    right:couplet(...c.result,white,gold),
    duration:ring+1160,
    mount(left,right){
      const a=lift(left,-5.29,2.08,3.84,41,0x591838,[0]);
      const b=lift(right,5.15,2.06,3.67,42,0x671437,[-1.51,1.51]);
      const {pivot,clapper,sound,bell:shell}=schoolBell(a.board);
      const hands=dial(b.board,call.at);
      const tab=group(b.board,0,.16,1.11);
      tab.rotation.z=-.059;
      // The count advances behind a rectangular cut in the bell.
      rect(shell,0,-1.99,.83,2.09,1.41,.136,navy,.14,orange);
      const digits=Array.from({length:bell.limit+1},(_,count)=>
        text(shell,0,-1.96,1,fill(c.count,{count}),1.74,1.27,count===bell.limit?gold:white));
      for(const [g,words,col] of [[group(a.board,0,-.394,0),[c.counter,...c.rule],navy],[tab,c.quote,0xffeed3]]){
        const h=g===tab?1.77:2.086,z=g===tab?0:1.05;
        rect(g,0,h/2,z,8.18,h,.11,col,.107,0xff9433);
        print(g,0,h/2,z+.131,8,h,(ctx,w,h)=>{
          words.forEach((s,i)=>letter(ctx,s,w/2,h*(i+.51)/words.length,w-.71,g===tab?.76:i?.597:.674,g===tab?dark:i?white:gold));
        });
        for(const s of [-1,1])pin(g,s*3.87,h/2,z+.14,.134);
      }
      return (angle,ms)=>{
        const f=angle/Math.PI;a.set(angle);b.set(angle);
        const n=Math.min(bell.limit,Math.floor(ms/period));
        digits.forEach((digit,i)=>digit.visible=i===n);
        const t=Math.max(ms-ring,0)/1000;
        const swing=Math.sin(t*15)*Math.exp(-t*3.1);
        sound.visible=n===bell.limit;
        pivot.rotation.z=.16*ease(t,0,.8)+swing*.49;
        clapper.rotation.z=.36*ease(t,0,.8)-swing*.93;
        for(const {hand,deg} of hands)hand.rotation.z=rad(-deg+176*(1-f));
        tab.position.y=.16+.93*(1-ease(f,.51,1));
      };
    }
  };
}
