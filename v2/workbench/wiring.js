import * as T from 'three';
import {put,box,wire,drum,finish,contact,texture,surface} from './objects.js';
import {type,tape,print,terminal,cream,navy,green} from './lettering.js';

// Work in the coordinates of a 1920 wide cutting mat. The cable radii,
// port heights, shadows and connectors share the same scale as the laptop.
export function wiring({world,props,story,view,logo}){
  const root=put(world,new T.Group());
  const scale=.00052;
  const x0=-.969,z0=-.281;
  const X=x=>x0+x*scale,Z=z=>z0+z*scale;
  const jig=put(root,new T.Group(),x0,0,z0);
  jig.scale.setScalar(scale);
  const eye=view(X(960),Z(540),1920*scale);
  const {notebook,pen}=props;
  const {computer,screen,lid}=notebook;
  const black=finish(0x181b20,.46),ivory=finish(0xf4f0e6,.49),grey=finish(0x83898f,.42,.69);
  const blue=finish(0x184785,.43);
  const title='After the hackathon, I pieced the day together.';
  const map=texture(1792,1080,(c,w,h)=>{
    terminal(c,w,h);
    c.drawImage(logo,w/2-170,10,340,340);
    type(c,'Local Langfuse',w/2,401,207,720,cream,'Geist','center');
    type(c,story.totals.moves+' moves   '+story.totals.looks+" photo updates",w/2,611,105,560,green,'Geist','center',w-116);
    const runs=story.runs.map(r=>r.beat).join('  ');
    const dx=(w-208)/runs.length;
    c.fillStyle='#ffffff45';c.fillRect(104,861,w-208,3);
    for(let i=0;i<runs.length;i++){
      const m=runs[i];if(m===' ')continue;
      c.fillStyle=m==='o'?'#a8d3ff':m==='x'?'#fa9478':green;
      c.fillRect(104+dx*i,m==='o'?866:749,dx*.82,m==='o'?98:108);
    }
  });
  function label(x,z,y,w,h,a,lines,size,color){
    return tape(root,X(x),y*scale,Z(z),w*scale,h*scale,a,(c,W,H)=>{
      const fs=W*size/w;
      lines.forEach((line,i)=>type(c,line,W/2,H*.5+(i-(lines.length-1)/2)*fs*1.12,fs,690,navy,'Geist','center',W*.918));
    },color);
  }
  function unit(x,z,w,d,h,mat){
    box(jig,mat,w,h,d,Math.min(7,h*.35),x,h/2,z);
    contact(jig,w-5,d-5,x,.3,z,18,.78);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const u=x+sx*(w/2-13),v=z+sz*(d/2-13);
      drum(jig,grey,5,1.7,u,h,v);
      box(jig,black,6,1,1.3,.25,u,h+1,v).rotation.y=sx*.67;
    }
  }
  function plug(x,z,d,mat,h=15){
    box(jig,black,10,14,34,3,x,h,z);
    box(jig,mat,44,16,27,4,x+22*d,h,z);
    box(jig,mat,21,12,18,3,x+47*d,h,z);
    for(let i=0;i<3;i++)box(jig,mat,2,13,19,1,x+(42+i*5)*d,h,z);
    box(jig,grey,7,13,26,2,x+4*d,h,z);
  }
  function cable(mat,points,r=7){
    wire(jig,mat,r,points.map(([x,z,y])=>[x,y??r,z]));
  }
  // Two transcripts, job list, camera folder and terminal converge at replay.
  unit(389,407,101,355,32,grey);
  for(let i=0;i<5;i++){
    const mat=[black,ivory,ivory,black,black][i],z=285+i*61;
    plug(340,z,-1,mat);
    cable(mat,[[-90,z-81+32*i],[10,z-41+14*i],[221,z],[284,z,15]]);
  }
  const ports=Array.from({length:5},(_,i)=>drum(jig,
    new T.MeshBasicMaterial({color:0x46ed8b,toneMapped:false}),5,1,389,33,285+i*61));
  label(160,405,27,265,337,.024,["Astra chat","Opus chat","Robot jobs","Pictures","Terminal"],45,"#ffedb8");
  plug(438,476,1,ivory);
  cable(ivory,[[491,476,15],[549,497],[530,616],[563,682],[587,682,15]],8);
  plug(641,682,-1,ivory);
  label(469,588,35,310,76,-.053,["My replay code →"],39);
  // A return path for the score, separate from the trace input.
  unit(249,833,373,253,39,black);
  plug(641,755,-1,black);plug(435,775,1,black);
  cable(black,[[589,755,15],[552,758],[513,775],[488,775,15]]);
  plug(435,905,1,blue);plug(641,906,-1,blue);
  cable(blue,[[488,905,15],[535,914],[588,906,15]],9);
  label(229,795,40,382,178,.022,["My code counts","moves between","pictures"],42);
  label(534,763,26,170,62,.044,["← Trace"],37);
  label(386,982,42,460,77,-.024,["Write the score back →"],40);
  for(let i=0;i<7;i++)box(jig,grey,21,2,4,1,108+i*34,40,903);
  // A landscape phone shows one piece of advice.
  const phone=put(jig,new T.Group(),1619,0,390);
  phone.rotation.y=-.038;
  box(phone,grey,469,23,276,10,0,13,0);
  box(phone,black,464,15,271,7,0,19,0);
  box(phone,black,78,8,5,2,-116,13,-138);
  contact(phone,459,266,0,.3,0,22,.77);
  // Take the first two clauses of the recorded 12:20 answer, split into sentences.
  const call=story.eval.calls.find(c=>c.at===story.watcher.with_meaning.at&&c.version==='definition'&&c.try===3);
  const [stop,check]=call.next_step.split(': ')[1].split(', ');
  const advice=texture(1350,750,(c,w,h)=>{
    terminal(c,w,h);
    type(c,'My AI watcher',w/2,112,133,720,green,'Geist','center');
    type(c,'One next step',w/2,258,104,620,'#b8d5df','Geist','center');
    c.fillStyle='#94acb3';c.fillRect(100,347,w-200,4);
    type(c,stop[0].toUpperCase()+stop.slice(1)+'.',w/2,479,114,650,cream,'Geist','center',w-115);
    type(c,check[0].toUpperCase()+check.slice(1)+'.',w/2,610,114,650,cream,'Geist','center',w-115);
  });
  surface(phone,new T.MeshBasicMaterial({map:advice,toneMapped:false}),439,245,0,27,0);
  plug(1279,656,1,black);plug(1386,381,-1,black);
  cable(black,[[1335,656,15],[1392,610],[1321,454],[1333,381,15]]);
  label(1404,589,26,202,67,.028,["Trace ↗"],39);
  // Experiment notes are a paper record beside the laptop.
  const slips=put(root,new T.Group(),X(1623),0,Z(821));slips.rotation.y=.054;
  for(let i=0;i<4;i++){
    print(slips,0,.001*i+.0033,0,.242,.151,i*.036-.108,(c,w,h)=>{
      c.fillStyle='#fffcf5';c.fillRect(0,0,w,h);
      if(i!==3)return;
      type(c,'I changed the inputs',w/2,311,108,645,navy,'Geist','center');
      type(c,'for the same watcher',w/2,454,108,645,navy,'Geist','center');
      type(c,'at the same moments.',w/2,597,108,645,navy,'Geist','center');
    });
  }
  label(1614,714,15,515,85,.04,['Langfuse Experiments'],41,'#ffe594');
  label(960,103,3,1776,135,.007,[title],79,'#ffefc7');
  return {
    title,root,camera:eye,
    enter(){
      notebook.glass.visible=false;props.leads.visible=false;computer.visible=true;computer.position.set(X(960),0,Z(600));
      computer.rotation.y=0;lid.rotation.x=-Math.PI/2;screen.material.map=map;
      pen.visible=true;pen.position.set(X(1686),.009,Z(1023));pen.rotation.y=.075;
    },
    frame(t){
      ports.forEach((led,i)=>led.material.color.setHex(t>.052*i?0x46ed8b:0x273639));
      screen.material.color.setScalar(.34+.66*T.MathUtils.smoothstep(t,.14,.42));
      eye.zoom=1+.174*(1-t)**3;
      eye.position.x=X(960-343*(1-t)**3);
      eye.updateProjectionMatrix();
    }
  };
}
