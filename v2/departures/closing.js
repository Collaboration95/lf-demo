import {board,ease,picture,yellow} from './machine.js';
import {bolt,strip,well} from './cabinet.js';
import {surface} from './stock.js';
import {hang} from './hall.js';

export function experiment(ctx){
  const {label,g,type,view,finish,scene}=board(ctx,2890);
  hang(scene);
  const [a,b,c]=['trace','scores','definition'].map(v=>ctx.data.eval.table.find(r=>r.version===v));
  const one=ctx.data.runs.at(-1).worst,ten=ctx.data.bell.limit;
  label(a.of+' CHANCES TO SAY “LET THE MODEL PICK EACH MOVE”',110,123,1640,69);
  strip(g,48,245,1824,8,['#736e65','#070606','#151413','#a19a89']);
  label('WATCHER’S RIGHT CALLS',109,307,748,51);
  type(109,511,182,204,String(a.right),false,60);
  type(109,756,182,204,String(b.right),false,225);
  label('TRACE ALONE',343,478,431,59);
  label('TRACE + ALL SCORES',343,727,508,55);
  strip(g,900,260,7,612,['#090807','#807e73'],false);
  for(let y of [298,630,844])bolt(g,903,y,8,y);
  label('TRACE + THREE LINES, NO SCORES',966,297,792,48,yellow);
  type(998,514,712,269,String(c.right),true,940,1.32,23);
  label('MOVES PER LOOK = MOVES BETWEEN PICTURES.',966,693,831,38);
  label('AT '+one+', THE MODEL SEES EACH RESULT.',966,755,706,38);
  label('AT '+ten+', IT GOES '+ten+' MOVES WITH NO NEW PICTURE.',966,817,821,38);
  strip(g,48,891,1824,7,['#7c756a','#11100e','#080706','#59554b']);
  label('THOSE LINES WERE CLOSE TO HOW I DEFINED A RIGHT CALL.',113,935,1571,50);
  return finish(1590,t=>{
    const p=1-ease(t/1580);
    view(1420-2010*p,-323+596*p,2590-10*p,135-553*p,0,.006);
  });
}

export function takeaway(ctx){
  const {scene,g,view,finish,label,type}=board(ctx,3310,1.5);
  label('TRACE BOTH FROM HOUR ONE',108,114,1026,76);
  strip(g,78,240,1085,7,['#7c756a','#11100e','#080706','#59554b']);
  label('WHAT THE',108,353,564,85);
  label('AGENT',108,482,382,85);
  label('AND WHAT IT',108,776,583,83);
  type(743,460,399,309,'DID',true,273,1.14,20);
  type(743,815,399,309,'SAW',true,706,1.14,20);
  const x=1217,y=241,size=606;
  strip(g,x-33,62,5,951,['#070706','#706955'],false);
  for(const u of [x+9,x+size-9]){
    for(const y of [86,1000])bolt(g,u,y,6,u);
  }
  well(g,x-9,y-9,size+18,size+18,10);
  const code=surface(1230,1230);
  code.drawImage(ctx.images.get('qr'),0,0,1230,1230);
  picture(scene,code.canvas,x,y,size,size);
  for(let i=0;i<31;i++){
    const u=x+15+i*19;
    well(g,u,120,7,67,3);well(g,u,898,7,67,3);
  }
  return finish(1420,t=>{
    const p=1-ease(t/1420);
    view(-50-410*p,-68,3350-1470*p,-7-190*p,-8-43*p);
  });
}
