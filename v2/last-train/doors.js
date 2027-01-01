import {V,box,pole,flat,lit,plane,paint} from './model.js';
import {ink,frame,trim,enamel,honey,light,apricot,mint,glow,group,cast,bulb,table,pose,shade} from './platform.js';
import {rollingStock} from './train.js';
import {palm} from './waterfront.js';

export function doors({root,arm,story,camera}){
  const train=rollingStock(true,story.gap.items[0].state,undefined,true);
  root.add(train);train.position.y=8;
  const deck=group(train);
  box(deck,frame,0,2.693,-2.12,3.54,2.17,.122);
  box(deck,ink,0,2.6,-1.994,3.21,1.3,.122,.061);
  for(let side of [-1,1]){
    box(deck,enamel,side*1.54,2.89,-.67,.33,1.78,1.78,.158);
    box(deck,frame,side*1.37,2.86,-.367,.21,1.81,.647,.081).rotation.x=-.196;
    box(deck,trim,side*1.614,2.89,-.29,.42,1.78,.501,.19);
    box(deck,ink,side*1.78,2.82,-1.06,.1,1.67,1.6);
    for(let j=0;j<12;j++)box(deck,trim,side*(.89+j*.036),2.659,-1.911,.024,.562,.04);
    box(deck,light,side*1.29,2.588,-1.81,.026,.824,.064);
    pole(deck,honey,V(side*.763,2.06,-1.878),V(side*.763,3.14,-1.878),.023);
  }
  for(let j=0;j<4;j++)box(deck,frame,0,2.196+.183*j,-1.906,1.442,.022,.041);
  box(deck,apricot,0,3,-1.9,2.18,.027,.03);
  box(deck,ink,0,3.233,-1.191,2.885,.161,1.38);
  box(deck,light,0,3.109,-.611,2.226,.039,.067);
  table(deck,0,2.074,-.91,2.678,1.733);
  shade(deck,.188,2.077,-.48,1.68,1.19);
  for(let j=0;j<7;j++){
    box(deck,j===1?mint:trim,-1.216+.057*j,2.134,-1.021,.035,.039,.11);
    box(deck,ink,-1.216+.057*j,2.097,-1.021,.051,.035,.128);
  }
  box(deck,frame,-1.047,2.166,-.832,.521,.131,.185,.028);
  for(let j=0;j<11;j++)box(deck,j<6?apricot:ink,-1.242+.04*j,2.178,-.733,.027,.053,.009);
  box(deck,ink,1.112,2.186,-.898,.342,.220,.405,.031);
  for(let j=0;j<7;j++)box(deck,trim,1.108,2.129+.021*j,-.691,.265,.008,.021);
  for(const [x,z,angle,col] of [[-.916,-.307,.27,0xffc739],[-.545,-.195,-.32,0x13b9c4],[-.105,-.246,.13,0xff8d28],[.281,-.216,-.19,0xf14332]]){
    const base=group(deck,x,2.075,z);base.rotation.y=angle;
    shade(base,0,.001,0,.47,.256,.88);
    box(base,lit(col,.51,.04),0,.052,0,.321,.104,.132,.009);
  }
  const film=paint(1024,512,(c,w,h)=>{
    c.transform(1,0,-.49,1,0,0);c.fillStyle='#7acaff10';c.fillRect(350,0,126,h);c.fillRect(502,0,24,h);c.fillRect(1100,0,77,h);
  });
  plane(deck,flat(0xffffff,{map:film,transparent:true,depthWrite:false}),0,2.56,-.058,2.61,1.07).rotation.x=-.196;
  cast(deck);
  bulb(train,-.43,2.88,-.085,0xffd99c,.68,2.49);
  bulb(train,.89,2.842,-1.13,0x62ebff,1.31,2.53);
  glow(train,-1.276,2.507,-1.73,.61,1.43,0xff882b,.33);
  const trees=group(root);
  palm(trees,-5.97,9.18,-4.78,2.06,-1.2);palm(trees,-7,8.44,-8.797,2.22,1.7);
  cast(trees,false);
  return {hour:-.08,shift:.309,skyline:-151,focus:4.95,water:true,
    title:'My robot kept saying<br>“completed”.<br><em>It kept grabbing air.</em>',
    setup(){train.add(arm.group);pose(arm,story.gap.items.at(-1),.44,2.075,-.9,3.38,.84)},
    draw(p){
      const t=(1-p)**3;
      camera.position.set(-1.388+.168*t,10.78+.105*t,4.699-.658*t);
      camera.rotation.set(-.029-.019*t,.006*t,0,'YXZ');
    }};
}
