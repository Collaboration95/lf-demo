import {board,yellow,ease} from './machine.js';
import {bench} from './robot.js';
import {hang,concourse} from './hall.js';
import {strip,bolt} from './cabinet.js';

export function opening(ctx){
  const {check,items}=ctx.data.gap;
  const {type,label,band,view,finish,g,scene}=board(ctx,2180);
  hang(scene);bench(ctx,scene);
  label('I ASKED MY ROBOT TO STACK BLOCKS.',111,76,1692,74);
  label('CAMERA CHECK',113,461,468,47);
  label(check.time,775,461,374,47);
  label(Math.round(check.confidence*100)+'% SURE',1455,461,346,47,yellow);
  type(108,302,1704,207,check.held?'GRIPPER FULL':'GRIPPER EMPTY',true);
  band(553,81);
  label('TIME',112,570,146,47);
  label('SCRIPT MOVE',547,570,335,47);
  label('MOTORS',1020,570,231,47);
  items.slice(0,3).forEach(({time,why,state},i)=>{
    const y=709+i*128,at=160+i*370;
    type(111,y,383,94,time,false,at,.85);
    type(546,y,422,89,why.toUpperCase().padEnd(11),false,at+58);
    type(1016,y,790,103,state.toUpperCase(),false,at+166,1.12,i===2?0:10);
  });
  for(const x of [520,992]){
    strip(g,x-2,555,4,482,['#090804','#6b645a'],false);
    for(const y of [593,1020])bolt(g,x,y,6,x);
  }
  return finish(1470,t=>{
    const drift=1-ease(t/1460);
    view(397-108*drift,138,3680-80*drift,534-14*drift,-105,.003);
  });
}

const minute=time=>{
  const [h,m]=time.split(':').map(Number);
  return h*60+m;
};
const face=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
export function clocks(ctx){
  const {data:{bell,human_call}}=ctx;
  const first=minute(bell.first),last=minute(human_call.at);
  const {type,label,view,finish,g,mech,band,scene}=board(ctx,2360);
  concourse(scene);
  const w=1075;
  type(93,280,w,391,face(first));
  const bottom=type(93,800,w,391,face(first),true);
  function plaque(y){
    strip(g,1217,y-190,5,380,['#080806','#786f5a'],false);
    for(const s of [-1,1])bolt(g,1219,y+s*170,8,y);
  }
  plaque(280);plaque(800);
  label('ON REPLAY',1270,97,314,63,yellow);
  label('MY COUNTER FIRST RANG',1270,193,539,59);
  label('AFTER '+bell.limit+' MOVES',1270,292,378,55);
  label('WITHOUT A NEW PICTURE',1270,376,541,55);
  label('AT THE HACKATHON',1270,633,495,57,yellow);
  label('I DECIDED THE MODEL',1270,752,512,56);
  label('WOULD PICK EACH MOVE',1270,842,541,56);
  band(530,20);
  const start=310,step=1450/(last-first);
  let now;
  return finish(1970,t=>{
    const n=first+Math.floor(Math.max(t-start,0)/step);
    if(now!==n&&n>first){
      const next=Math.min(n,last);
      const when=start+(next-first)*step;
      mech.set(bottom,face(next),when,0,next===last?.7:step/269,0);
      now=next;
    }
    const p=1-ease((t-94)/1606);
    view(-1910+2120*p,-173-91*p,2990-2610*p,-184+147*p,-90-168*p,.04*p);
  },()=>now=first);
}
