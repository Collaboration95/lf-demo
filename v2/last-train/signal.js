import * as T from 'three';
import {V,PI,box,pole,flat,lit,plane,paint,mesh} from './model.js';
import {ink,frame,trim,enamel,honey,aluminium,light,glow,group,cast,bulb,sign} from './platform.js';
import {buildTrain} from './train.js';
import {palm} from './waterfront.js';
import {viaduct} from './crossing.js';

// Stop the count at the first crossing. A refused move also occupies a step in the log.
function firstWarning(story){
  const {limit}=story.bell;
  for(const run of story.runs){
    const sequence=run.beat.split('o').find(chunk=>chunk.length>=limit);
    if(sequence)return sequence.slice(0,limit);
  }
}
function semaphore(root,story){
  const beats=firstWarning(story);
  const mast=group(root,-3.47,12.71,.18);
  mast.rotation.y=.193;
  const body=group(mast);
  const graphite=lit(0x172330,.47,.36),rim=lit(0x838989,.39,.67);
  pole(body,trim,V(0,-8,-.63),V(0,.82,-.63),.244,20);
  for(let y of [-3.13,-3.44,-.24,.25]){
    pole(body,graphite,V(0,y,-.63),V(0,y+.186,-.63),.304,20);
    pole(body,honey,V(0,y,-.63),V(0,y+.041,-.63),.317,20);
  }
  box(body,graphite,0,-.662,-.384,2.67,4.09,.577,.29);
  box(body,rim,0,-.642,-.11,2.635,4.02,.13,.064);
  box(body,ink,0,-.642,-.068,2.558,3.933,.133,.065);
  for(const side of [-1,1]){
    for(const y of [-2.35,-1.24,1.069])pole(body,aluminium,V(1.14*side,y,0),V(1.14*side,y,.04),.058,6);
    box(body,trim,1.357*side,-.692,-.382,.103,1.041,.403,.046);
  }
  pole(body,trim,V(0,.157,.001),V(0,.157,.106),1.054,80);
  pole(body,graphite,V(0,.157,.09),V(0,.157,.18),.986,80);
  // Open steel sun hood over the LED array.
  const hood=lit(0x152838,.47,.41,{side:T.DoubleSide});
  for(const [z,depth,r,mat] of [[.386,.736,1.09,hood],[.764,.034,1.109,trim]]){
    const shade=mesh(body,new T.CylinderGeometry(r,r,depth,64,1,true,-1.7,3.4),mat,0,.157,z);
    shade.rotation.x=-PI/2;
  }
  const screen=paint(768,443,(c,w,h)=>{
    c.fillStyle='#0b2231';c.fillRect(0,0,w,h);
    c.fillStyle='#fff2d9';c.textAlign='center';c.font='700 82px Overpass';
    c.fillText('First warning',w/2,298);
    c.fillText('on replay',w/2,392);
  });
  sign(body,0,-1.822,.118,2.257,1.313,screen);
  const time=paint(768,206,(c,w,h)=>{
    c.fillStyle='#ffbe73';
    c.font='800 207px Overpass';c.textAlign='center';c.fillText(story.bell.first.slice(0,5),w/2,178);
  });
  const clock=plane(mast,flat(0xffffff,{map:time,transparent:true}),0,-1.493,.129,2.25,.61);
  cast(body);
  const led=paint(512,512,()=>{}),c=led.image.getContext('2d');
  const matrix=mesh(mast,new T.CircleGeometry(.893,80),flat(0xffffff,{map:led}),0,.157,.186);
  const aura=glow(mast,0,.15,.213,5.9,5.9,0xff1e07,.41);
  const spill=bulb(mast,0,.18,.683,0xff1f06,3.21,3.41);
  const bars=Array.from(beats,(_,i)=>box(mast,flat(0x2a4457),(i-(beats.length-1)/2)*.21,-1.004,.071,.153,.19,.062,.018));
  let previous;
  return count=>{
    if(count===previous)return;
    previous=count;
    const fired=count===beats.length;
    clock.visible=fired;
    bars.forEach((m,i)=>m.material.color.set(count<=i?0x2a4457:fired?0xff3520:0xffc04a));
    const color=fired?0xff1203:0xffa016;
    spill.color.set(color);aura.material.color.set(color);
    spill.intensity=fired?4.71:1.33;
    aura.material.opacity=fired?.43:.19;
    c.fillStyle=fired?'#ec1209':'#ffb32d';c.fillRect(0,0,512,512);
    c.fillStyle=fired?'#fffbdb':'#30251b';c.font='800 344px Overpass';
    c.textAlign='center';c.fillText(String(count),256,387,392);
    c.fillStyle='#0d0b132b';
    for(let k=0;k<512;k+=9){c.fillRect(k,0,2,512);c.fillRect(0,k,512,2)}
    led.needsUpdate=true;
    matrix.material.color.setRGB(fired?2.6:1,1,1);
  };
}

function brake(root,when){
  const bench=group(root,2.137,12.75,-1.2);
  bench.rotation.y=-.122;
  const base=group(bench);
  box(base,frame,3.29,-1.831,-.52,.276,6.042,.547,.067);
  box(base,enamel,.11,.974,-.449,6.776,.246,.41,.105);
  box(base,light,.158,.853,-.228,6.719,.046,.072);
  pole(base,trim,V(3.29,-1.155,-.465),V(1.343,.945,-.465),.082);
  for(let x of [-2.27,2.27])box(base,trim,x,.714,-.234,.176,.412,.152);
  box(base,frame,0,-.369,-.271,6.201,2.133,.357,.116);
  const board=paint(1760,563,(c,w,h)=>{
    c.fillStyle='#0a2431';c.fillRect(0,0,w,h);
    c.textAlign='center';c.fillStyle='#fff0d9';c.font='700 132px Overpass';
    c.fillText('I pulled the brake.',w/2,331);
    c.fillStyle='#acede1';c.font='700 92px Overpass';
    c.fillText('The model would pick each move.',w/2,477,w-117);
  });
  const unlit=paint(16,16,(c,w,h)=>{
    c.fillStyle='#0a2431';c.fillRect(0,0,w,h);
  });
  sign(base,0,-.342,-.007,5.996,1.919,unlit);
  const message=plane(bench,flat(0xffffff,{map:board}),0,-.342,.002,5.996,1.919);
  cast(base);
  const time=paint(840,208,(c,w,h)=>{
    c.fillStyle='#0a2431';c.fillRect(0,0,w,h);c.textAlign='center';
    c.fillStyle='#ffbd59';c.font='800 203px Overpass';c.fillText(when,w/2,178);
  });
  const clock=plane(bench,flat(0xffffff,{map:time}),0,.235,.012,2.73,.675);
  return p=>clock.visible=message.visible=p>=.795;
}

export function signal({root,story,camera}){
  const track=group(root,0,6.07,-11.6);track.rotation.y=-.212;
  track.scale.setScalar(.837);viaduct(track);
  const train=buildTrain(track,story.gap.items[0].state);
  const update=semaphore(root,story),stop=brake(root,story.human_call.at);
  const trees=group(root);
  palm(trees,-10.672,9.46,-5.112,3.69,-.53);
  palm(trees,12.76,9.641,-8.944,3.784,1.2);
  cast(trees,false);
  return {duration:1990,hour:.536,water:true,shift:.101,skyline:-67,focus:10.4,reach:12,
    target:[0,11,-3],sun:[-7,19,3],power:2.74,
    title:'My counter turned red after <em>'+story.bell.limit+' moves without a new photo.</em>',
    draw(p){
      const t=(1-p)**2;
      update(Math.min(story.bell.limit,1+Math.floor(p*story.bell.limit/.46)));
      stop(p);
      // Keep rolling through the warning, decelerating only at the second sign.
      const u=p<.69?p:.69+(p-.69)*(1-(p-.69)/.62);
      train(d=>V(-d,0,0),31-39.72*u/.845);
      camera.position.set(-.61*t,11.9-.43*t,10.12+1.17*t);
      camera.lookAt(0,11.854,0);
    }};
}
