import {group,card,Stock,sheet,shadow,rect,disk,cos,sin,tau,PI,ease} from './paper.js';
import {valley} from './valley.js';
import {bridge,span} from './bridge.js';

const navy='#171947',blue='#403bbc',lilac='#b5afea',lemon='#fbff81',gold='#ffbc2d',coral='#ff5d5f';
const punched=(g,x,y,z,r=8)=>{
  card(g,disk(r+2,24,x,y+1),z,lilac,1);
  card(g,disk(r,24,x,y),z+1,navy,1);
};
function logbook(g,beats){
  const file=group(g,0,0,0,-.055);
  sheet(file,[[-175,-80],[-175,-139],[-66,-139],[-47,-111],[166,-111],[166,111],[-174,111]],0,[blue,navy],31,6);
  // A fanned set of folded logs. The tiny perforations are drawn from the run strings.
  for(let i=0;i<beats.length;i++){
    const slip=group(file,(-1+i)*63,-1,15+i*12,(-1+i)*.35);
    const slipColor=[['#9888f0','#6963d4'],['#75c3ff','#4086f5'],['#f0d1ff','#b39df5']][i];
    sheet(slip,rect(-65,-174,130,217),0,slipColor,12,3);
    const marks=new Stock();
    for(let j=0;j<4;j++)marks.card(rect(-46+22*j,-163,12,8),2,navy,0);
    [...beats[i].slice(0,28)].forEach((b,j)=>{
      const x=-49+(j%7)*15,y=-127+Math.floor(j/7)*22;
      marks.card(b==='o'?disk(5,12,x+4,y+3):rect(x,y-3,7,15),2,b==='o'?navy:b==='x'?coral:blue,0);
    });
    marks.mount(slip);
  }
  sheet(file,[[-192,-44],[-75,-44],[-55,-20],[184,-20],[165,130],[-169,130]],68,[lemon,'#ffd144'],16,5);
  sheet(file,[[-167,85],[-117,130],[-167,130]],79,[gold,'#f98b1e'],7,2);
  const buckle=group(file,0,48,83);
  card(buckle,disk(19,32),1,'#f69924',3);
  card(buckle,disk(14,32),4,navy,3);
  card(buckle,rect(-8,-2,16,4),6,lilac,0);
}
function house(g,items,open){
  const house=group(g,0,0,0);
  sheet(house,[[-234,-123],[-190,-167],[185,-167],[228,-123],[228,140],[-234,140]],0,['#4357dc','#23205b'],31,7);
  card(house,[[-235,-121],[-190,-167],[185,-167],[229,-121]],4,['#94b8ff','#5a73ed'],3);
  card(house,rect(-230,-120,462,260),6,['#535fdd','#322890'],5);
  sheet(house,rect(-208,-98,418,214),12,['#111341','#272769'],13,4);
  const k=.575;
  const roller=bridge(group(house,0,-1,21,0,k),s=>({x:s-span(items.length)/2,y:0,a:0}),items,open);
  roller(()=>1,1);
  for(const x of [-198,198])punched(house,x,130,15,5);
  sheet(house,rect(-255,148,507,64),110,['#ffe86a','#ffb73c'],11,3);
  card(house,[[-255,148],[-228,130],[234,130],[252,148]],111,'#fff594',2);
  for(const x of [-227,224])card(house,disk(7,20,x,181),115,'#865220',1);
}
function scope(g){
  const foot=group(g,0,53,0);
  sheet(foot,[[-81,84],[-25,-27],[17,-27],[81,84],[49,84],[0,6],[-45,84]],0,['#2945b0',navy],14,4);
  sheet(foot,rect(-115,82,230,21),6,[lemon,gold],11,4);
  const loupe=group(g,-11,-26,19,-.68);
  sheet(loupe,rect(-23,83,46,140),5,[coral,'#a01d45'],19,5);
  card(loupe,rect(-20,117,40,19),9,navy,2);
  card(loupe,rect(-20,123,40,7),11,lemon,1);
  sheet(loupe,disk(120,32),12,[navy,'#39379c'],18,6);
  card(loupe,disk(111,32),15,['#ffd12e',lemon],3);
  card(loupe,disk(96,32),19,navy,3);
  card(loupe,disk(87,32),23,['#4051e3','#72d4ff'],2);
  const paper=group(loupe,0,3,27,.4);
  sheet(paper,rect(-44,-53,88,106),0,['#dbcbff','#898ce4'],9,2);
  for(const [i,w] of [58,37,47,55,27].entries())card(paper,rect(-29,-32+i*15,w,6),4,navy,1);
  card(loupe,[[-75,-38],[-48,-65],[5,-85],[-74,7]],38,'#b5efff',0);
  for(let i=0;i<8;i++)card(loupe,disk(3.25,12,104*cos(i*PI/4),104*sin(i*PI/4)),23,'#b07218',0);
}
function plane(g){
  const p=group(g,5,-11,0,-.21);
  sheet(p,[[-148,-95],[148,-57],[-74,86],[-79,4]],1,['#ffe027','#f17826'],28,4);
  card(p,[[-148,-95],[148,-57],[-77,6]],5,[lemon,'#ffce33'],2);
  card(p,[[-77,6],[148,-57],[-43,22],[-74,86]],8,['#e38f24','#b2581d'],3);
  sheet(p,[[-41,14],[148,-57],[-7,119]],15,[lemon,'#ffd532'],8,3);
}
function arrow(g,x,y,length,rot=0,paint=navy,z=285){
  const a=group(g,x,y,z,rot);
  const h=length-39;
  sheet(a,[[0,-11],[h,-11],[h,-36],[length,0],[h,36],[h,11],[0,11]],1,paint,9,3);
  card(a,[[0,0],[h,0],[h,11],[0,11]],3,paint===navy?'#2d3082':'#efac27',1);
  card(a,[[h,0],[length,0],[h,36]],3,paint===navy?'#383b99':gold,1);
}
function cog(g,x,y,r,z,body,edge){
  const wheel=group(g,x,y,z,-.24,r/100);
  const outline=Array.from({length:48},(_,i)=>{
    const a=tau*(i+.5)/48,u=i%4<2?100:83;
    return [cos(a)*u,sin(a)*u];
  });
  sheet(wheel,outline,1,[body,edge],14,5);
  card(wheel,disk(64,36),5,navy,3);
  card(wheel,disk(57,36),7,[edge,body],2);
  for(let i=0;i<5;i++)card(wheel,disk(11,28,38*cos(tau*i/5),38*sin(tau*i/5)),10,navy,2);
  card(wheel,disk(18,24),14,navy,2);
  card(wheel,disk(10,24),16,lilac,2);
  return wheel;
}
function experiment(g){
  // Die-cut Y tabs route both versions up to one watcher.
  sheet(g,[[756,630],[784,630],[784,784],[848,784],[848,810],[784,810],[784,906],[848,906],[848,932],[756,932]],218,['#d2cbff','#828df7'],14,4);
  sheet(g,[[1265,784],[1377,784],[1377,568],[1405,568],[1405,932],[1265,932],[1265,906],[1377,906],[1377,810],[1265,810]],218,['#d2cbff','#828df7'],14,4);
  for(const y of [797,919]){
    const tab=group(g,1057,y,250);
    sheet(tab,[[-226,-41],[166,-41],[219,0],[166,41],[-226,41],[-203,0]],1,[lemon,'#ffcf41'],12,4);
    card(tab,[[166,-41],[219,0],[166,41]],5,'#ffb427',2);
  }
  arrow(g,1391,707,126,-PI/2,lemon);
}
export function workshop(g,type,story,items){
  valley(g,'how');
  const positions=[256,812,1374,1720];
  const parts=positions.map(x=>group(g,x,404,302));
  logbook(parts[0],story.runs.slice(0,3).map(r=>r.beat));
  house(parts[1],items,story.final.open);
  scope(parts[2]);
  plane(parts[3]);
  arrow(g,459,399,96);
  arrow(g,1072,399,132);
  arrow(g,1517,399,71);
  const wheels=[cog(g,371,771,112,240,lemon,gold),cog(g,509,688,62,247,coral,'#d42148')];
  arrow(g,544,757,168,-.7,lemon);
  experiment(g);
  function label(text,x,y,size,color=navy,font='Josefin'){
    const el=document.createElement('div');
    el.className='caption';
    el.textContent=text;
    el.style.cssText='left:'+x+'px;top:'+y+'px;color:'+color+';font:'+('700 '+size+'px/1.1 '+font);
    type.append(el);
    return el;
  }
  const headings=['Day logs','Local Langfuse','Watcher','Next step'].map((t,i)=>label(t,positions[i],166,i===1?76:52));
  label('Traces and scores',812,583,39,navy,'Source');
  label('Our code',425,927,45,lemon);
  label('Moves per look',425,975,41,'#dfd4ff','Source');
  label('Experiment',1064,701,49,lemon);
  label('Trace',1040,795,39,navy,'Source');
  label('Trace + meaning',1040,918,39,navy,'Source');
  return t=>{
    parts.forEach((p,i)=>{
      const u=ease((t-i*115)/530);
      p.position.y=-404+(1-u)*12;
      p.scale.y=.78+.22*u;
      headings[i].style.opacity=.45+.55*u;
    });
    wheels.forEach((wheel,i)=>wheel.rotation.z=-.24+(1-ease(t/1100))*(i?1.5:-.8));
    return t>=1100;
  };
}
