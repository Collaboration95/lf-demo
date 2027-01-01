import * as T from 'three';
import {quay,shop,parent,freight,spreader,billboard,graphite,iron,zinc,safety} from './yard.js';
import {display,canvas,type,logbook} from './lettering.js';
import {beam} from './light.js';

const smooth=T.MathUtils.smoothstep;

function boardFace(){
 const c=canvas(2070,878);
 c.fillStyle='#07171d';c.fillRect(0,0,2070,878);
 c.strokeStyle='#25505b';c.lineWidth=2;
 for(let x=65;x<=2010;x+=121){
  c.beginPath();c.moveTo(x,38);c.lineTo(x,835);c.stroke();
  for(let i=0;i<4;i++)c.fillStyle='#45717d',c.fillRect(x+i*30,13,3,i?9:20);
 }
 return c;
}

// A schematic waterfall on the berth board. A short slider on each rail
// marks the end of the span. No invented service names or timings.
export function arrival(scene,camera,story,media,copy){
 const {ground,air}=quay(scene);
 const board=boardFace();
 const colors=['#6affc2','#72c7ff','#ffb150','#9ae4e6'];
 const spans=[
  [65,1936,0],[115,470,1],[167,183,2],[394,143,3],[608,1174,1],
  [665,728,2],[727,244,3],[1028,315,3],[1440,284,2],[1787,156,1]
 ];
 spans.forEach(([x,w,k],i)=>{
  const y=53+i*79;
  const parent=spans.slice(0,i).reverse().find(([a,l])=>a<x&&a+l>x+w);
  if(parent){
    const prev=spans.indexOf(parent)*79+83;
    board.strokeStyle='#78acba';board.lineWidth=5;
    board.beginPath();board.moveTo(parent[0]+13,prev);board.lineTo(parent[0]+13,y+26);board.lineTo(x,y+26);board.stroke();
  }
 });
 spans.forEach(([x,w,k],i)=>{
  const y=53+i*79;
  board.fillStyle=board.shadowColor=colors[k];board.shadowBlur=24;
  board.fillRect(x,y,w,54);board.shadowBlur=0;
  board.fillStyle='#0426358c';board.fillRect(x+w-18,y,7,54);
 });
 for(let y=0;y<878;y+=8){board.fillStyle='#00111139';board.fillRect(0,y,2070,2)}
 billboard(scene,display(board));
 const lift=spreader(scene,[[copy.load[0],2740,186],[copy.load[1],2500,194]]);
 freight(scene,[[copy.lines[0],2490,191],[copy.lines[1],2830,188]]);
 return {ground,air,dawn:.104,duration:1460,ambient:true,label:[...copy.lines,...copy.load].join(' '),
  pose(u){
   const t=1-smooth(u,0,1);
   camera.position.set(.33*t,1.83+.72*t,1.18*t);
   camera.rotation.set(.198,-.01*t,0,'YXZ');
   lift(.83+.17*t);
  }};
}

// The same bench, arm and blocks on slides 2 and 3. Slide 3 stands closer.
function bench(scene,air,arm,story,jaw,near=1){
 const set=parent(scene,1.76*(1-near),1.38*(1-near),-15.41*(1-near));
 set.scale.setScalar(near);
 // A bench lit by the crane bridge. The desktop is the arm's local y=0.
 const base=parent(set,near>1?7.75:9.42,1.38,-15.5,-.78);
 base.scale.setScalar(16.7);
 const pose=story.gap.items.at(-1);
 arm.pose(pose.joints,jaw??pose.jaw);
 const replica=arm.group.clone();
 base.add(replica);
 const b=shop(set);
 b.box(7.42,.646,-15.41,11.31,1.292,5.46,graphite);
 b.box(7.42,1.304,-15.41,11.5,.152,5.53,zinc);
 b.box(7.42,1.193,-12.666,11.39,.087,.046,safety,2);
 for(let k=0;k<24;k++){
  b.box(2.15+k*.46,.68,-12.668,.057,.91,.041,iron);
  b.disc(2.15+k*.46,.977,-12.634,.028,.045,zinc);
 }
 for(let [x,z,a,color] of [[3.12,-13.66,.32,0xff9814],[4.7,-14.92,-.46,0x158ad2],[5.35,-13.45,.1,0xf24010],[6.91,-14.1,.79,0xffb50a],[8.1,-13.48,-.09,0x069e64],[3.19,-15.51,.4,0x03996b]]){
  b.box(x,1.394,z,1.39,.025,.477,graphite,0,0,a);
  b.box(x,1.585,z,1.392,.38,.48,color,0,0,a);
 }
 b.build();
 air.add(beam(8.04,13.88,-14.32,17,17,-.06,[.25,.28,.32]));
}

export function hackathon(scene,camera,story,{arm},copy){
 const {ground,air}=quay(scene);
 const c=boardFace();
 c.fillStyle='#0b191fe5';c.fillRect(0,0,2070,878);
 for(let j=0;j<878;j+=6){c.fillStyle='#aac4ca09';c.fillRect(0,j,2070,2)}
 type(c,copy.date.toUpperCase(),89,169,713,107,'#ffbe56');
 type(c,copy.event.toUpperCase(),85,396,1898,174,'#f9f2df');
 type(c,copy.hosts.toUpperCase(),91,551,1626,97,'#b7cfd1');
 c.fillStyle='#527380';c.fillRect(86,617,1884,5);
 type(c,copy.job.toUpperCase(),90,791,1870,111,'#fff8e9');
 billboard(scene,display(c));
 freight(scene,[[copy.lines[0],2700,202],[copy.lines[1],2430,204]],-5.97,0,-14.72,-.126,0x80320e);
 bench(scene,air,arm,story);
 return {ground,air,dawn:.132,duration:1360,ambient:true,label:[copy.date,copy.event,copy.hosts,copy.job,...copy.lines].join(' '),
  pose(u){
   const t=1-smooth(u,0,1);
   camera.position.set(.42*t,3.64-1.81*t,1.16-.87*t);
   camera.rotation.set(.082+.116*t,0,0,'YXZ');
  }};
}
export function empty(scene,camera,story,{arm},copy){
 const {ground,air}=quay(scene);
 const feed=billboard(scene,logbook(copy),true).material.uniforms.scroll;
 // The jaws are shut all the way, as in the day's empty closes.
 bench(scene,air,arm,story,-7.35,1.36);
 freight(scene,[[copy.lines[0],2830,190],[copy.lines[1],2180,198]]);
 return {ground,air,ambient:true,duration:1490,label:[copy.motor,copy.result,...copy.lines].join(' '),
  pose(u){
   const p=smooth(u,0,1);
   feed.value=smooth(u,.19,.274)+smooth(u,.68,.771);
   camera.position.set(-.55*(1-p),1.69,.85*(1-p));
   camera.rotation.set(.192+.062*(1-p),-.021*(1-p),0,'YXZ');
  }};
}
