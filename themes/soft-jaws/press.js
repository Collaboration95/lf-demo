import {lump,group,rand,spacer} from './clay.js';

export const pitch=26;
export const shoulder=155;
function arc(start,a,b,r){
  return {x:start.x+r*(Math.sin(b)-Math.sin(a)),y:start.y+r*(Math.cos(a)-Math.cos(b)),a:b,k:1/r};
}
function line(start,a,d){
  return {x:start.x+d*Math.cos(a), y:start.y+d*Math.sin(a),a,k:0};
}
export function path(length,entry=-.28,turn=1.23,r=292,tail=224,lead=124){
  const sweep=(turn-entry)*r, straight=length-sweep-(turn-entry)*tail-lead;
  const start=line({x:0,y:0},entry,shoulder+lead);
  const crest=arc(start,entry,turn,r);
  const trough=line(crest,turn,straight);
  const stop=arc(trough,turn,entry,-tail);
  return d=>{
    if(d<=lead)return line(start,entry,d-lead);
    if(d<lead+sweep){const a=entry+(d-lead)/r;return arc(start,entry,a,r);}
    if(d<lead+sweep+straight)return line(crest,turn,d-sweep-lead);
    if(d<length)return arc(stop,entry,entry+(length-d)/tail,-tail);
    return line(stop,entry,d-length);
  };
}
export function aperture(parent,x,y,seed=2){
  const eye=group(parent,x,y);
  lump(eye,0,5,25,257,247,27,'#cd6027',{power:3.1,seed});
  lump(eye,0,0,43,260,247,41,'#ffec54',{power:3.05,seed:seed+4,rough:1.38,print:[-58,84,1.22]});
  lump(eye,0,0,79,218,141,12,'#da8d28',{power:2,almond:true,rough:.52,seed});
  lump(eye,0,0,85,209,129,12,'#21152e',{power:2,almond:true,rough:.61,seed});
  lump(eye,0,0,95,117,117,18,'#43388b',{power:2,rough:.4,seed});
  lump(eye,0,0,104,103,102,17,'#4a9dff',{power:2,rough:.32,seed,polish:.3});
  lump(eye,0,0,117,72,73,15,'#130e25',{power:2,rough:.22,polish:.77});
  lump(eye,-14,-17,131,23,22,5,'#fffdf1',{power:2,rough:.25});
  for(const i of [-1,1]){
    const a=i*.55;
    lump(eye,1,94*i,80,23,23,6,'#c37b30',{power:2,rough:.24});
    lump(eye,1,94*i,84,17,17,6,'#684050',{power:2,rough:.17});
    lump(eye,1,94*i,89,12,4,2,'#251532',{angle:a,rough:.08});
  }
  return eye;
}
function cap(parent,pt,i){
  const obj=group(parent,pt.x,pt.y,0,pt.a);
  lump(obj,115*i,0,23,84,137,29,'#27152e',{power:4,rough:.8});
  lump(obj,142*i,0,38,25,160,27,'#594062',{power:3.6,rough:.75,seed:i});
  const eye=aperture(obj,0,0,4+i);
  eye.rotation.z=pt.a*.72;
  return obj;
}

export function strip(parent,moves,point,first,last){
  const start=cap(parent,point(-shoulder),1);
  const end=cap(parent,point(moves.length*pitch+shoulder),-1);
  start.userData.event=first;
  end.userData.event=last;
  const folds=moves.map((move,i)=>{
    const {x,y,a,k}=point((i+.5)*pitch);
    const g=group(parent,x,y,0,a);
    g.userData.event=move;
    lump(g,0,0,20,28,154,20,'#a52543',{power:3.5,round:.45,curve:k,rough:.2});
    const c=['#ff5858','#ff5d5f','#ff6159','#fc5356'][Math.floor(rand(i+20)*4)];
    spacer(g,i,k,c);
    return g;
  });
  return {start,end,folds};
}

export const tilted=d=>line({x:0,y:0},-.28,shoulder+d);
export const straight=d=>({x:shoulder+d,y:0,a:0,k:0});
export function arrival({folds,end},frame){
  const single=folds.length===1;
  for(const [i,fold] of folds.entries()){
    const age=frame-1-Math.floor(i*12*.015);
    fold.visible=age>=0;
    fold.scale.y=(single?[.42,1.13,.96]:[.61,1.09,.975])[age]??1;
    fold.scale.z=[1.22,.9,1.04][age]??1;
  }
  const seat=frame-2-Math.floor((folds.length-1)*12*.015);
  end.visible=seat>=0;
  end.scale.y=[.75,1.08,.962,1.015][seat]??1;
  end.scale.x=[.94,1.02,1,.995][seat]??1;
}
