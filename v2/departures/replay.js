import {chassis,ease,picture,smooth} from './machine.js';
import {Mechanism} from './mechanism.js';
import {armBay} from './arm-bay.js';
import {plate,hinges,screenPrint} from './cabinet.js';
import {surface} from './stock.js';

export async function prepareReplay(ctx){
  const {scene,view,render}=chassis(ctx);
  const layout={
    counter:{x:63,y:217,w:358,h:318},
    bay:{x:1051,y:57,w:505,h:320},
    photo:{x:1589,y:100,w:264,h:198},
    centres:[536,626,716,806,896,986],
    fields:[
      {label:'TIME',x:61,width:368,heading:93,count:8},
      {label:'SCRIPT MOVE',x:461,width:552,heading:254,count:12},
      {label:'MOTORS',x:1045,width:414,heading:165,count:9},
      {label:'MODEL’S LAST PICTURE',x:1491,width:368,heading:350,count:8,gold:true}
    ]
  };
  const {counter,centres,fields,photo}=layout;
  const mech=new Mechanism(scene,ctx.clatter);
  const total=mech.register(counter.x,counter.y,counter.w/2,counter.h,2);
  const rows=centres.map(y=>fields.map(f=>mech.register(f.x,y,f.width/f.count,75,f.count,f.gold)));
  const clock=mech.register(photo.x,348,33,57,8);
  const gap=ctx.data.gap,moves=gap.items;
  const shot=picture(scene,ctx.images.get(gap.close.frames[0].src),photo.x,photo.y,photo.w,photo.h);
  const captions=['LAST PICTURE','NEXT PICTURE'].map(words=>{
    const panel=surface(photo.w,46,2);
    panel.fillStyle='#13120f';panel.fillRect(0,0,photo.w,46);
    screenPrint(panel,words,13,7,32,photo.w-26,2);
    return picture(scene,panel.canvas,photo.x,43,photo.w,46);
  });
  plate(scene,layout);
  hinges(scene,mech.cells);
  const pose=await armBay(ctx,scene,layout.bay);
  const period=275;
  const closing=moves.length*period+865;
  const duration=closing+525;
  let index,lastPose;
  function reset(){
    mech.reset();
    index=lastPose=-1;
    for(const row of rows)mech.set(row[3],gap.open.time,-Infinity);
    mech.set(clock,gap.open.time,-Infinity);
  }
  function tick(ms){
    const i=Math.min(moves.length-1,Math.floor(ms/period));
    const elapsed=ms-i*period;
    if(i!==index){
      const at=i*period;
      mech.set(total,String(i+1).padStart(2,'0'),at,0,.83);
      rows.forEach(([time,why,state],r)=>{
        const item=moves[Math.max(0,i+1-rows.length)+r];
        const filled=item&&r<=i;
        const delay=(rows.length-1-r)*5;
        mech.set(time,filled?item.time:'',at,delay,.72,4);
        mech.set(why,filled?item.why.toUpperCase():'',at,delay+17,.72,4);
        mech.set(state,filled?item.state.toUpperCase():'',at,delay+38,.72,4);
      });
      index=i;
    }
    if(ms>=closing){
      mech.set(clock,gap.close.time,closing,0,.88,3);
    }
    captions[1].visible=shot.visible=ms>=closing+189;
    captions[0].visible=!shot.visible;
    const p=smooth(elapsed,0,226);
    if(lastPose!==i+p){
      pose(moves[Math.max(i-1,0)],moves[i],p);
      lastPose=i+p;
    }
    mech.draw(ms);
    const settle=1-ease(ms/1250);
    view(-128+settle*229,-209-81*settle,3420-48*settle);
    render();
    return ms>=duration;
  }
  return {tick,duration,reset,period};
}
