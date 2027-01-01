import * as T from 'three';
import {V,lit,flat,mesh,box,plane,batch,paint,PI} from './model.js';

export const step=5.7, height=8.3;
export function timetable(story){
  const stops=[];
  for(const run of story.runs){
    let moves=0;
    for(let beat of run.beat){
      moves=beat==='o'?0:moves+1;
      stops.push({run:run.id,beat,moves});
    }
  }
  const end=stops.findIndex(s=>s.run===story.gap.run && s.moves===story.gap.moves);
  return stops.map((s,i)=>({...s,d:(end-i)*step}));
}
function curve(){
  const control=[[-56,62],[-14,13],[-4.45,-16],[5,-34],[21,-53],[26,-74],[17,-95],[-3,-116],[-25,-146],[-38,-182],[-59,-259]];
  const road=new T.CatmullRomCurve3(control.map(([x,z])=>V(x,height,z)));
  road.arcLengthDivisions=2000;
  const length=road.getLength(),origin=road.getLengths(2000)[400];
  return d=>road.getPointAt(T.MathUtils.clamp((d+origin)/length,0,1));
}
const beam=lit(0x67808a,.72),under=lit(0x203c4b,.82),edge=lit(0x8f9e99,.82),
  shadow=lit(0x0b202c,.79),rails=lit(0x809193,.61,.46),bolt=lit(0x725749,.56,.34),
  gold=lit(0xcd8430,.6),teal=lit(0x008682,.43),
  signal=flat(0xffeba0),black=lit(0x142733,.54);
function frame(line,g,d){
  let a=line(d-.07),b=line(d+.07);
  g.position.copy(line(d));g.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);return g;
}
function extrusion(line,g,x,y,w,h,mat,start=-18){
  const pos=[],uv=[],ids=[];
  for(let i=0;i<=300;i++){
    const d=start+i/300*(258-start),point=line(d),n=line(d+.1).sub(line(d-.1)).normalize(),right=V(-n.z,0,n.x);
    for(let [dx,dy] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      let p=point.clone().addScaledVector(right,x+dx*w/2);
      pos.push(p.x,p.y+y+h*dy/2,p.z);uv.push(i/300,dy);
    }
    if(i)for(let j=0;j<4;j++){
      const a=(i-1)*4+j,b=(i-1)*4+(j+1)%4;
      ids.push(a,b,a+4,b,b+4,a+4);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(ids);
  const geo=geom.toNonIndexed();geo.computeVertexNormals();mesh(g,geo,mat);
}
function numberBoard(n){
  return flat(0xffffff,{map:paint(192,142,(c,w,h)=>{
    c.fillStyle='#092433';c.fillRect(0,0,w,h);
    c.strokeStyle='#5c7c81';c.lineWidth=5;c.strokeRect(3,3,w-6,h-6);
    c.fillStyle='#c5d5ce';c.textAlign='center';c.font='700 119px Overpass';c.fillText(n,w/2,115);
  })});
}
function stop(group,line,{moves,d,beat}){
  const g=frame(line,new T.Group(),d);group.add(g);
  const photo=beat==='o',span=step-.23;
  box(g,under,2.88,-.814,0,1.93,.497,span);
  box(g,beam,2.823,-.222,0,1.837,.741,span);
  box(g,edge,2.914,.194,0,1.851,.142,span);
  box(g,black,3.812,-.267,0,.139,.893,span);
  box(g,photo?signal:teal,3.89,.124,0,.042,.09,span);
  box(g,photo?signal:gold,2.215,.273,0,.146,.02,span);
  if(d<=step*11){
    for(let k=0;k<23;k++){
      box(g,black,2.41,.276,k*.227-2.491,.131,.023,.092);
      box(g,shadow,3.858,-.809,k*.227-2.502,.148,.108,.098);
    }
    for(let k=-2;k<=2;k++)box(g,under,2.923,.269,k*1.08,1.729,.008,.013);
  }
  for(let a of [-1,1]){
    box(g,steelBlue,3.695,.584,2.473*a,.083,.732,.093);
    box(g,black,3.695,.898,2.473*a,.156,.2,.268);
    box(g,photo?signal:beam,3.697,.944,2.473*a,.164,.097,.244);
  }
  box(g,steelBlue,3.695,.687,0,.048,.044,4.933);
  box(g,steelBlue,3.695,.497,0,.038,.036,4.933);
  if(d<=step*7 && !photo){
    const sign=new T.Group();g.add(sign);sign.position.set(3.914,.099,0);sign.rotation.y=PI/2-.36;
    box(sign,shadow,0,0,.066,1.463,1.105,.285,.045);
    plane(sign,numberBoard(moves),0,0,.214,1.386,1.027);
  }
  if(photo||d>step*10){
    // Canopies stay across the track from the platform numbers.
    for(let a of [-1,1])box(g,under,-3.15,1.699,a*2,.129,3.54,.18);
    box(g,under,-3.09,0,0,2.038,.517,span);
    box(g,photo?signal:under,-3.14,3.368,0,2.44,.126,span);
    box(g,beam,-3.14,3.534,0,2.763,.262,span-.76);
    box(g,steelBlue,-3.14,3.694,0,2.622,.067,span-.919);
    for(let a of [-1,1])box(g,under,-3.14+a*1.221,3.748,0,.069,.122,span-.89);
  }
}
const steelBlue=lit(0x425e65,.58,.38);
function pier(g){
  box(g,under,0,-7.94,0,4.383,1.134,3.109,.18);
  box(g,beam,0,-5.147,0,2.443,5.812,1.875,.153);
  box(g,under,0,-2.755,0,2.515,.807,1.964);
  for(let side of [-1,1]){
    box(g,under,.62*side,-5.682,1.001,.19,5.347,.091);
    box(g,beam,1.266*side,-2.782,0,1.463,2.738,1.736).rotation.z=-side*.842;
  }
  box(g,beam,0,-2.005,0,5.495,.659,2.054);
  box(g,under,0,-1.65,0,5.205,.2,1.836);
}
export function buildLine(scene,stops){
  const line=curve(),g=new T.Group();
  for(let k=0;k<2;k++){
    extrusion(line,g,2.83,-1.156-k*.122,.123,.081,steelBlue);
    extrusion(line,g,2.193,-1.237-k*.126,.173,.081,black);
  }
  extrusion(line,g,2.873,.093,1.627,.179,under,-step/2+.1);
  extrusion(line,g,0,-1.197,4.179,.835,under);
  extrusion(line,g,0,-.783,5.422,.535,beam);
  extrusion(line,g,0,-.444,5.64,.238,edge);
  extrusion(line,g,0,-.293,5.13,.083,shadow);
  extrusion(line,g,0,-.178,1.534,.14,shadow);
  for(let i of [-1,1]){
    extrusion(line,g,i*2.384,-.926,.095,.112,black);
    extrusion(line,g,i*2.058,-.066,.257,.476,under);
    extrusion(line,g,i*2.058,.189,.284,.057,edge);
    extrusion(line,g,i*.979,-.105,.136,.164,bolt);
    extrusion(line,g,i*.979,-.02,.169,.072,rails);
    extrusion(line,g,i*1.722,-.014,.085,.137,steelBlue);
  }
  for(let d=-16;d<121;d+=.67){
    const sleep=frame(line,new T.Group(),d);g.add(sleep);
    box(sleep,under,0,-.208,0,3.03,.13,.254);
    if(d<40)for(let x of [-1.167,1.167,-.797,.797])box(sleep,bolt,x,-.112,0,.161,.089,.153);
  }
  for(let d=-10;d<240;d+=2*step){
    let p=frame(line,new T.Group(),d);g.add(p);pier(p);
  }
  for(let stopData of stops)if(stopData.d>=0 && stopData.d<248)stop(g,line,stopData);
  batch(g);g.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true});scene.add(g);return line;
}
