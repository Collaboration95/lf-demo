import * as T from '../../shared/three.module.min.js';
import {group,lump,wax} from './clay.js';
import {strip,aperture,straight} from './press.js';

const coral='#ff595e', plum='#391539', gold='#ffec58', cream='#ffe2b5', iris='#aba2ef';
function disc(obj,x,y,z,r,c){
  return lump(obj,x,y,z,2*r,2*r,Math.min(31,.45*r),c,{power:2,rough:Math.min(1,r/45),seed:x+y});
}
function cord(obj,points,z,r,c){
  const path=new T.CatmullRomCurve3(points.map(([x,y,dz=0])=>new T.Vector3(x,-y,dz)));
  const mesh=new T.Mesh(new T.TubeGeometry(path,60,r,16,false),wax(c));
  mesh.position.z=z;
  obj.add(mesh);
  for(const [x,y,dz=0] of [points[0],points.at(-1)])disc(obj,x,y,z+dz,r,c);
}
function arrow(obj,x,y,angle=0,w=82){
  const g=group(obj,x,y,30,angle);
  for(const [h,a] of [[-14,.74],[14,-.74]]){
    lump(g,-15,h,8,62,20,12,cream,{angle:a,rough:.45,round:.88});
  }
  lump(g,-w/2,0,7,w,20,11,cream,{round:.75,rough:.5});
}
function rivet(obj,x,y,z,angle=.5){
  disc(obj,x,y,z,16,plum);
  disc(obj,x,y,z+7,12,cream);
  lump(obj,x,y,z+12,17,5,2,plum,{angle,rough:.2});
}
function logs(obj){
  const noodles=[
    [[-88,-128],[-117,-91],[-95,-70],[-24,-113],[14,-95],[47,-50],[107,-47]],
    [[-123,-23],[-84,-17],[-31,-53],[7,-44],[34,-22],[106,-24]],
    [[-130,25],[-102,48],[-52,4],[-22,5],[25,8],[106,4]],
    [[-116,114],[-75,77],[-36,53],[5,57],[36,35],[106,33]],
    [[-50,142],[-17,104],[31,105],[63,73],[106,62]]
  ];
  noodles.forEach((points,i)=>cord(obj,points,27+i*3,15,[coral,gold,iris,cream,coral][i]));
  lump(obj,106,6,47,36,163,25,'#603455',{seed:7,power:3.6});
}

function rollers(obj){
  for(const i of [-1,1]){
    lump(obj,i*126,189,18,90,76,16,plum,{power:4});
  }
  lump(obj,0,7,35,408,401,35,'#6356a7',{power:4.3});
  lump(obj,0,0,52,403,389,36,iris,{power:4.5,rough:1.22,print:[131,-77,1.7]});
  lump(obj,0,-37,81,350,241,11,plum,{power:5});
  for(const sign of [-1,1]){
    const y=-37+sign*54;
    lump(obj,2,y,103,324,92,44,sign<0?gold:coral,{power:3.8,rough:1.4,round:.91,seed:sign,print:[-66,25,1.15]});
    for(const x of [-126,126]){
      disc(obj,x,y,135,26,sign<0?'#e49a37':'#b12e48');
      rivet(obj,x,y,145,.34*sign);
    }
  }
  lump(obj,0,132,89,333,72,16,plum,{power:4,round:.5,rough:.78});
  for(const i of [-1,1])rivet(obj,166*i,-166,86,i*1.1);
  // Bent crank and a knob peeking out past the roller housing.
  cord(obj,[[-147,-93],[-205,-93],[-255,-149],[-296,-149]],108,15,plum);
  lump(obj,-295,-151,120,94,55,30,coral,{seed:3,rough:.83});
}
function counter(obj){
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    lump(obj,98*Math.cos(t),98*Math.sin(t),31,55,40,19,'#f9bf4b',{angle:t,rough:.6,seed:i});
  }
  disc(obj,0,0,40,105,gold);
  disc(obj,0,0,65,79,plum);
  disc(obj,0,0,76,66,coral);
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4;
    lump(obj,50*Math.cos(t),50*Math.sin(t),104,14,7,4,cream,{angle:t,rough:.2});
  }
  lump(obj,16,-12,110,69,13,8,plum,{angle:-.71,rough:.4});
  rivet(obj,0,0,117);
}
function loupe(obj){
  lump(obj,89,121,34,72,186,32,'#6143a2',{angle:-.65,power:4});
  lump(obj,104,144,49,70,128,32,iris,{angle:-.65,power:3.8,print:[-2,18,1]});
  disc(obj,0,0,43,154,'#7763b5');
  disc(obj,0,-5,61,151,iris);
  disc(obj,0,-5,87,129,plum);
  const eye=aperture(obj,0,-5,7);
  eye.position.z=102;
  eye.scale.setScalar(.85);
  eye.rotation.z=.13;
}
function slip(obj){
  lump(obj,0,4,28,214,241,17,'#de8852',{power:6});
  lump(obj,0,0,39,218,245,19,cream,{power:7,rough:1.6,print:[67,70,1.5]});
  lump(obj,0,-108,65,250,52,30,'#ffbf80',{power:3.2,seed:2});
  for(let i=0;i<3;i++){
    lump(obj,i===2?-24:0,-33+39*i,61,i===2?82:130,13,6,plum,{power:2.6,rough:.47,seed:i});
  }
}
export function factory(shop,copy,story,pilot){
  shop.reset('#522042');
  const root=shop.scene;
  const input=group(root,217,354);
  logs(input);
  arrow(root,452,360);
  const press=group(root,686,375);
  rollers(press);

  // Feed the selected single-move example through the rollers.
  const record=story.final;
  const sample=group(root,937,340,30);
  sample.scale.setScalar(.293);
  strip(sample,pilot,straight,record.open,record.close);
  arrow(root,1125,339,0,48);
  const watch=group(root,1296,332);
  loupe(watch);
  arrow(root,1547,349);
  const paper=group(root,1722,357,0,.11);
  slip(paper);
  const scorer=group(root,292,766);
  cord(root,[[300,766],[477,765],[532,720],[542,603]],26,15,iris);
  arrow(root,541,597,-Math.PI/2,66);
  counter(scorer);

  // Fork a single input into two arms, then return both to the same loupe.
  cord(root,[[692,562],[690,700],[744,741],[1156,741],[1200,694],[1200,554]],20,14,coral);
  cord(root,[[692,676],[692,843],[749,910],[1271,910],[1330,849],[1330,561]],20,14,iris);
  arrow(root,1200,515,-Math.PI/2,73);
  arrow(root,1330,516,-Math.PI/2,73);
  disc(root,692,680,40,28,plum);
  rivet(root,692,680,54);
  const label=(text,x,y,size,cls='')=>{
    const span=document.createElement('span');
    span.className='factory '+cls;
    span.textContent=text;
    span.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+size+'px';
    copy.append(span);
  };
  label('Day logs',219,98,64);
  label('Local Langfuse',686,98,64);
  label('Watcher',1296,98,64);
  label('Next step',1714,98,64);
  label('Original times',228,581,30,'mono');
  label('Traces + scores',686,508,37);
  label('History so far',1015,241,26,'mono');
  label('Our scorer',292,936,46);
  label('Moves per look',292,989,34,'mono');
  label(story.eval?.table?.find(r=>r.version==='trace')?.label??'Trace',942,681,48);
  label(story.eval?.table?.find(r=>r.version==='scores')?.label??'Trace + scores',965,847,44);
  label('Experiment',1618,721,60,'hi');
  label('Same checkpoint',1618,793,32,'mono');
  label('Compare advice',1618,844,32,'mono');
  const parts=[input,press,scorer,sample,watch,paper];
  return {frames:10,paint:frame=>{
    parts.forEach((part,i)=>{
      const age=frame-i;
      part.scale.y=(part===sample ? .293 : 1)*([.91,1.035,.99][age]??1);
    });
  }};
}
