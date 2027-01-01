import * as T from 'three';
import {put,texture,box,surface,finish,contact} from './objects.js';

export const navy='#17202a', green='#90ffc4', cream='#fffbee';
export function type(c,str,x,y,size,weight=670,color=navy,face='Geist',align='left',limit=Infinity){
  c.save();
  c.font=weight+' '+size+'px '+face;
  c.letterSpacing=(face==='Mono'?-.035:-.039)*size+'px';
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;
  if(limit<Infinity)c.fillText(str,x,y,limit);
  else c.fillText(str,x,y);
  c.restore();
}
export function terminal(c,w,h){
  const g=c.createLinearGradient(0,0,w,h);
  g.addColorStop(0,'#304256');g.addColorStop(.51,'#0b151d');g.addColorStop(1,'#172732');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.transform(1,0,-.49,1,0,0);
  c.fillStyle='rgba(223,246,255,.018)';
  for(let i=0;i<3;i++)c.fillRect(i*w*.228,0,w*.216,h);
  c.restore();
}
// Share the cellulose texture across strips. Tearing is unique to each cut.
let fibres;
function paperFibre(){
  if(!fibres){
    fibres=document.createElement('canvas');
    fibres.width=512;fibres.height=512;
    const c=fibres.getContext('2d');
    let seed=647;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<512*512/22;i++){
      c.fillStyle=rand()>.42?'rgba(99,55,18,.065)':'rgba(255,255,255,.24)';
      c.fillRect(rand()*512,rand()*512,rand()*25,rand()*3);
    }
  }
  return fibres;
}

// Real-size irregular ends and a fine fibre texture, with the ink laid on top.
export function tape(parent,x,y,z,width,height,angle,draw,color='#ffe4a5'){
  const w=2048,h=Math.round(w*height/width);
  const map=texture(w,h,c=>{
    let seed=29781+Math.trunc(Math.abs(x+z)*1223);
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    c.fillStyle=color;c.fillRect(0,0,w,h);
    c.fillStyle=c.createPattern(paperFibre(),'repeat');c.fillRect(0,0,w,h);
    const edge=c.createLinearGradient(0,0,0,h);
    edge.addColorStop(0,'#ffffff9a');edge.addColorStop(.022,'#ffffff00');edge.addColorStop(.95,'#ffffff00');edge.addColorStop(1,'#55300045');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    const slope=rand()*33-16;
    for(let i=0;i<h;i++){
      c.clearRect(0,i,19+rand()*10+slope*i/h,1);
      c.clearRect(w-18-rand()*11+slope*i/h,i,50,1);
    }
    draw(c,w,h);
  });
  const root=put(parent,new T.Group(),x,y,z);root.rotation.y=angle;
  const paper=surface(root,finish(0xffffff,.81,0,{map,alphaTest:.47}),width,height,0,.00032,0);
  paper.castShadow=true;
  contact(root,width*.972,height*.998,0,.00005,.0003,.0018,.47);
  return root;
}

export function print(parent,x,y,z,width,height,angle,draw){
  const root=put(parent,new T.Group(),x,y,z);root.rotation.y=angle;
  box(root,finish(0xfffdf6,.58),width,.00076,height,.00026,0,.00045,0);
  contact(root,width,height,0,.00006,.0001,.004,.72);
  const map=texture(1280,Math.round(1280*height/width),draw);
  surface(root,finish(0xffffff,.75,0,{map}),width,height,0,.0009,0);
  return root;
}
