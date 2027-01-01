import {group,card,rect,flat,lift,rad} from './paper.js';
import {couplet,ease,picture,white,gold,text,pin} from './tools.js';

const palette={
  red:[0xff3943,0x952032,0xff9963],
  blue:[0x36bfee,0x1269ac,0xaceefa],
  green:[0x32bd77,0x08695b,0x83efa1],
  orange:[0xff7732,0xd53b14,0xffb15a],
  yellow:[0xffd324,0xf27717,0xfff587]
};
// From the last run's placement rows and the final overhead frame.
// First entry of each pair is left (odd floors), or back (even floors).
const plan=[['yellow','red'],['blue','red'],['blue','green'],['yellow','orange'],['blue','yellow'],['green']];
export function block(p,color,x,skew){
  const [top,side,cut]=palette[color];
  const base=group(p,x,0,0);base.rotation.y=skew;
  const w=1.48,h=.939,l=4.94;
  const lid=group(base);
  flat(lid,0,0,0,w,l,.042,top,.048,cut);
  flat(lid,.56,0,.051,.032,l-.11,.013,cut,.008);
  flat(lid,0,2.04,.053,w-.053,.027,.009,side,.006);
  flat(lid,.639,0,.051,.038,l-.16,.017,cut,.007);
  // A collapsible parallelogram sleeve and two end flaps.
  const walls=[],ends=[];
  for(const s of [-1,1]){
    const wall=group(base,w*.49*s,0,0);
    wall.rotation.y=rad(s*90);
    const panel=group(wall);
    rect(panel,0,h/2,0,l,h,.018,side,.037,cut);
    rect(panel,0,.81,.042,l-.084,.061,.013,top,.018);
    rect(panel,-2.11,.46,.048,.038,.84,.012,top,.015);
    walls.push({panel,s});
    const end=group(base,0,0,s*l*.5);
    end.rotation.y=s<0?Math.PI:0;
    const flap=group(end);
    rect(flap,0,h/2,0,w,h,.038,side,.043,cut);
    card(flap,[[-.71,.9],[-.48,.68],[.48,.68],[.71,.9]],top,.05,.023,cut);
    card(flap,[[-.68,.1],[-.45,.28],[.45,.28],[.68,.1]],top,.05,.019);
    rect(flap,0,.44,.071,1.11,.49,.05,top,.021);
    ends.push(flap);
  }
  return f=>{
    const a=rad(90)*f;
    lid.position.set(-h*Math.cos(a),h*Math.sin(a),0);
    for(const {panel,s} of walls)panel.rotation.x=s*(a-rad(90));
    for(const e of ends)e.rotation.x=rad(-90)*(1-ease(f,.62,1));
  };
}
function stack(right,count){
  const tray=group(right,5.03,.17,-.91);
  tray.rotation.y=-.345;
  flat(tray,0,0,0,5.7,5.7,.16,0x132e41,.07,0x559595);
  flat(tray,0,0,.082,5.47,5.47,.105,0x328b86,.058,0x93c6b4);
  for(const x of [-1,1])for(const z of [-1,1]){
    const g=group(tray,x*2.39,.145,z*2.39);g.scale.set(x,1,z);
    flat(g,-.34,0,0,.75,.096,.016,0xffe890,.017);
    flat(g,0,-.34,0,.096,.75,.016,0xffe890,.017);
  }
  if(plan.flat().length!==count)throw Error('Block count disagrees with final run');
  const levels=plan.map((floor,i)=>{
    const lift=group(tray,.04*Math.cos(i),0,.06*Math.sin(i));lift.rotation.y=i%2?rad(-90):0;
    return {lift,fold:floor.map((name,j)=>block(lift,name,floor.length===1?0:(j-.5)*3.13,Math.sin(i*9+j*17)*.036))};
  });
  return f=>{
    let height=.154;
    for(const [i,{lift,fold}] of levels.entries()){
      const rise=ease(f,i*.135,.322+i*.135);
      lift.position.y=height;
      // The paper walls meet the lid as the ends unfold. Keep unopened
      // levels stacked by the thickness of their packed sleeves.
      lift.scale.y=.15+rise*.85;
      for(const set of fold)set(rise);
      height+=(.939*Math.sin(rad(90)*rise)+.06)*lift.scale.y+.04*(1-rise);
    }
  };
}
export function tower(c,{runs,final}){
  const count=runs.at(-1).blocks_placed;
  return {
    color:'#154d37',left:couplet(...c.headline).map(([s,y,col])=>[s,y+.18,col]),
    right:couplet(...c.result,gold,white),
    mount(left,right){
      const a=lift(left,-5.08,2.67,3.17,46,0x0e3328,[-2.43,1.84]);
      const frame=group(a.board,0,1.68,0);
      frame.rotation.z=.028;
      rect(frame,0,2.783,0,6.66,5.56,.043,0x13323e,.12,0x4da59d);
      rect(frame,0,3.088,.13,6.49,4.91,.036,0xfffeed,.08);
      picture(frame,'../../'+final.items.at(-1).frames[0].src,0,3.088,.228,6.28,4.71);
      text(frame,0,.337,.143,c.time,5.7,.486,white);
      const instruction=group(frame,0,6.244,.36);
      rect(instruction,0,0,0,7.94,1.38,.05,0x11323e,.07,0xffcb58);
      text(instruction,0,.307,.084,c.instructions[0],7.46,.54,white);
      text(instruction,0,-.299,.084,c.instructions[1],7.46,.57,gold);
      const memo=group(a.board,0,.696,.36);
      memo.rotation.z=-.015;
      rect(memo,0,0,0,8.27,1.49,.09,0xffcb58,.085,0xfff9b1);
      text(memo,0,.338,.12,c.memo[0],6.84,.67);
      text(memo,0,-.338,.12,c.memo[1],7.62,.65);
      for(const x of [-3.83,3.83])pin(memo,x,.46,.118,.16);
      const rise=stack(right,count);
      return angle=>{a.set(angle);rise(angle/Math.PI)};
    }
  };
}
