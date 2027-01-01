import * as T from 'three';
import {V,box,pole,flat,plane,paint,batch} from './model.js';
import {ink,frame,trim,honey,aluminium,copper,apricot,mint,group,cast,bulb,table,pose,shade} from './platform.js';

function screens(desk,gap,photo){
  // The two instruments share the same housing but only the log scrolls.
  const housing=group(desk,-1.458,1.021,.01);
  housing.rotation.x=-.164;
  box(housing,frame,0,-.033,-.262,4.63,2.09,.446,.133);
  box(housing,trim,0,0,-.077,4.555,1.997,.109,.053);
  box(housing,ink,0,0,-.021,4.51,1.952,.05,.025);
  const display=paint(1000,788,()=>{}),view=paint(850,788,()=>{});
  const data=display.image.getContext('2d'),still=view.image.getContext('2d');
  for(const [x,w,tex] of [[-1.186,1.918,view],[1.002,2.257,display]]){
    plane(housing,flat(0xffffff,{map:tex}),x,0,.016,w,1.78);
  }
  for(let i of [-1,1])for(let j of [-1,1]){
    const x=i*2.19,y=j*.893;
    pole(housing,aluminium,V(x,y,.003),V(x,y,.016),.027,12);
    box(housing,ink,x,y,.017,.037,.008,.006).rotation.z=i*.65;
  }
  const white='#ffedd0',orange='#ffb450',teal='#79edd3',blue='#081a27';
  function text(c,s,x,y,size,color=white,align='left'){
    c.font='700 '+size+'px Overpass';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y);
  }
  let last=-1,updated=null;
  return (count,seen)=>{
    if(updated!==seen){
      updated=seen;
      still.fillStyle=blue;still.fillRect(0,0,850,788);
      text(still,seen?'New photo':'Last photo',20,96,72);
      text(still,(seen?gap.close:gap.open).time,830,96,79,seen?teal:orange,'right');
      if(seen)still.drawImage(photo,0,142,850,638);
      else{
        still.fillStyle='#183040';still.fillRect(0,143,850,638);
        still.strokeStyle='#7e9a9c';still.lineWidth=6;
        for(let x of [-1,1])for(let y of [-1,1]){
          const i=425+375*x,j=460+267*y;
          still.beginPath();still.moveTo(i-78*x,j);still.lineTo(i,j);still.lineTo(i,j-78*y);still.stroke();
        }
        text(still,'Picture not shown',425,487,78,white,'center');
      }
      view.needsUpdate=true;
    }
    if(last===count)return;
    last=count;
    data.fillStyle=blue;data.fillRect(0,0,1000,788);
    text(data,'Script moves',27,133,82);
    text(data,count+' / '+gap.moves,973,135,112,orange,'right');
    for(let i=0;i<gap.moves;i++){
      data.fillStyle=i<count?orange:'#394858';data.fillRect(31+i*942/gap.moves,187,16,34);
    }
    for(let k=0;k<5;k++){
      const item=gap.items[count-1-k],y=737-k*107;
      data.fillStyle=k?'#26404d':'#123c48';data.fillRect(0,y-79,1000,k?3:106);
      if(!item)continue;
      text(data,item.time,22,y,55,k?'#b1c9cc':white);
      text(data,item.why,295,y,55,k?'#b1c9cc':white);
      text(data,item.state,982,y,55,k?'#78b6ae':teal,'right');
    }
    display.needsUpdate=true;
  };
}
function outside(root,gap){
  const fixed=group(root);
  for(const i of [-1,1]){
    box(fixed,frame,i*3.76,-.8,-90,2.39,.86,202);
    box(fixed,trim,i*3.7,-.328,-90,2.41,.17,202);
    box(fixed,honey,i*2.816,-.216,-90,.136,.068,202);
    box(fixed,trim,i*4.809,.164,-90,.126,.86,202);
    box(fixed,aluminium,i*4.81,.8,-90,.104,.071,202);
    box(fixed,aluminium,i*1.132,-.243,-90,.135,.159,202);
  }
  box(fixed,ink,0,-.588,-90,6,.429,202);
  batch(fixed);
  const sleepers=group(root);
  for(let j=0;j<175;j++)box(sleepers,frame,0,-.324,-j*.78,3.54,.091,.241);
  batch(sleepers);
  const stops=group(root),plates=[];
  const spacing=8.58;
  for(let j=0;j<gap.moves;j++){
    const z=-j*spacing-3.739;
    for(let side of [-1,1]){
      box(stops,frame,side*4.723,1.72,z,.181,4.075,.193);
      box(stops,trim,side*4.26,3.741,z,1.142,.122,.152);
      box(stops,apricot,side*4.26,3.65,z,.856,.037,.14);
      for(let k=1;k<5;k++)box(stops,frame,side*4.82,.343,z-k*1.716,.086,1.037,.086);
    }
    const plate=group(root,-3.427,2.528,z);plates.push(plate);plate.rotation.y=.116;
    box(plate,frame,0,0,-.114,1.534,1.313,.21,.069);
    const map=paint(320,266,(c,w,h)=>{
      c.fillStyle='#0b1b2a';c.fillRect(0,0,w,h);c.strokeStyle='#97bfb7';c.lineWidth=9;c.strokeRect(5,5,w-10,h-10);
      c.fillStyle='#ffecc7';c.textAlign='center';c.font='800 209px Overpass';c.fillText(j+1,w/2,213);
    });
    plane(plate,flat(0xffffff,{map}),0,0,0,1.471,1.265);
    box(plate,trim,-.05,-1.153,-.168,.141,3.591,.191);
    batch(plate);
  }
  batch(stops);
  return distance=>{
    stops.position.z=distance*spacing;
    plates.forEach((plate,index)=>{
      plate.position.z=(distance-index)*spacing-3.739;
      plate.visible=plate.position.z<-1.93 && plate.position.z>-155;
    });
    sleepers.position.z=distance*spacing%.78;
  };
}
export function cab({root,story,arm,camera,photo}){
  const {gap}=story;
  const desk=group(root),update=screens(desk,gap,photo),pass=outside(root,gap);
  table(desk,0,0,0,10.43,4.791);
  box(desk,ink,0,.092,-2.218,10.4,.32,.416,.089);
  box(desk,trim,0,.22,-2.024,10.4,.067,.061);
  for(let side of [-1,1]){
    box(desk,frame,side*4.706,2.516,-1.524,.613,5.568,.581,.121).rotation.z=side*-.063;
    box(desk,ink,side*4.407,2.511,-1.589,.171,5.593,.214,.067).rotation.z=side*-.063;
    box(desk,honey,side*4.36,2.511,-1.49,.036,5.621,.04).rotation.z=side*-.063;
  }
  for(let i=0;i<8;i++){
    let x=-3.079+.356*i;
    box(desk,ink,x,.046,.614,.302,.082,.327,.024);
    box(desk,i===0?mint:i===7?apricot:trim,x,.101,.614,.238,.05,.249,.022);
  }
  box(desk,frame,-1.19,.024,1.257,5.689,.128,.687,.048);
  for(let i=0;i<68;i++)box(desk,ink,-3.921+.081*i,.095,1.232,.036,.021,.457);
  for(let k=0;k<2;k++){
    box(desk,ink,.149+k*.361,.065,.701,.297,.103,.379,.031);
    box(desk,aluminium,.149+k*.361,.155,.683,.183,.149,.094,.036).rotation.x=-.228;
  }
  const throttle=group(desk,3.984,.133,1.366);
  box(throttle,frame,0,0,0,1.357,.322,1.378,.14);
  box(throttle,ink,0,.162,0,.43,.082,1.169,.04);
  pole(throttle,trim,V(0,.1,-.16),V(0,.582,.09),.101,16);
  box(throttle,ink,0,.626,.14,.809,.237,.29,.107);
  box(throttle,copper,0,.628,.142,.341,.242,.294,.094);
  shade(desk,3.664,.009,-1.13,2.421,1.77);
  cast(desk);
  bulb(root,1.426,3.406,1.45,0xffd38f,8,6.89);
  bulb(root,3.822,2.46,-1.292,0x5ad9ff,6,5.82);
  bulb(root,-1.52,.672,.37,0x44cbd8,1.04,2.27);
  const rowDuration=272,begin=360,finish=begin+rowDuration*gap.moves,duration=finish+416;
  root.position.y=8;
  return {water:true,hour:.192,shift:-.003,skyline:12,duration,target:[2,8,0],sun:[-2,14,-4],reach:6,power:2.14,
    title:'The model went <em>'+gap.seconds+' seconds</em> without a new photo.',
    setup(){root.add(arm.group);pose(arm,gap.items[0],3.864,0,-1.18,6.85,.502)},
    draw(p){
      const time=p*duration;
      const n=T.MathUtils.clamp((time-begin)/rowDuration,0,gap.moves-1),i=Math.floor(n);
      const a=gap.items[i],b=gap.items[Math.min(gap.moves-1,i+1)];
      const fraction=T.MathUtils.smoothstep(n-i,.45,1);
      arm.pose(a.joints.map((v,j)=>T.MathUtils.lerp(v,b.joints[j],fraction)),T.MathUtils.lerp(a.jaw,b.jaw,fraction));
      pass(i+fraction);update(i+1,time>=finish);
      camera.position.set(0,10.54,7.21-.15*(1-T.MathUtils.smoothstep(p,0,.086)));
      camera.rotation.x=-.105;
      return 7;
    }};
}
