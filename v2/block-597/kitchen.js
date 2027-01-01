import * as T from 'three';
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {pi,rand,pick} from './model.js';
import {kit,view,daylight,print,type,placeArm,teal,ink,cream,milk,fire,jade,clamp,ease} from './kit.js';

function counter(M,y,z,depth){
  const {box}=M;
  box('#c48b5b',0,y-.27,z+depth/2,36,.46,depth);
  for(let i=0;i<Math.ceil(depth/.83);i++){
    const zz=z+(i+.5)*.83;
    box(pick(['#ffca83','#ffc482','#ffce90','#f7bc7b']),0,y-.046,zz,35,.089,.828);
    for(let j=0;j<35;j++)box(pick(['#fdcf8e','#ecb170','#fbc280']),rand(-11,11),y,zz+rand(-.39,.39),rand(.32,2.7),.002,rand(.004,.022),0,0,0,false);
  }
}
function receipt(item){
  return print(1520,218,(g,w,h)=>{
    g.fillStyle='#fffbe7';g.fillRect(0,0,w,h);
    g.fillStyle='#d4b683';
    for(let j=0;j<40;j++)g.fillRect(14+j*38,h-19,23,5);
    type(g,item.time,301,76,103,515,ink,800);
    g.translate(1034,71);g.rotate(-.014);
    g.strokeStyle='#00775b';g.lineWidth=6;
    g.strokeRect(-411,-55,822,110);
    type(g,item.state,0,4,92,763,'#00775b');
  });
}
// Unpainted timber with a dab of colour on the cut end.
function timber(M,y,x,z,length,angle,end){
  const {soft}=kit(M);
  const w=length*.332,h=length*.209;
  const place=(dx,dz)=>[x+dx*Math.cos(angle)+dz*Math.sin(angle),z+dz*Math.cos(angle)-dx*Math.sin(angle)];
  soft('#eeb55c',x,y+h/2,z,w,h,length,length*.018,0,angle);
  const [xx,zz]=place(0,length*.497);
  soft(end,xx,y+h/2,zz,w*.96,h*.96,length*.016,length*.008,0,angle);
  for(let i=0;i<48;i++){
    const [a,b]=place(rand(-.43,.43)*w,rand(-.39,.39)*length);
    M.box(pick(['#e0a149','#ffcf7d','#f6bf62']),a,y+h+.001,b,rand(.004,.019)*w,.002,rand(.025,.15)*length,0,angle,0,false);
  }
  M.fade(x,y+.003,z,length*.88,length*1.38,.77).rotation.set(-pi/2,angle,0,'YXZ');
}

export function kitchen({M,scene,camera,story,arm,title}){
  const {gap}=story,{check,items}=gap;
  const {box,paint,fade,rod}=M;
  const {soft,tiles,window,mug,pot,stripes,tube}=kit(M);
  title.innerHTML='My robot kept<br><strong>grabbing air.</strong>';
  daylight(scene,check.time,12,1,true);
  const y=-2.74,z=-4.7;
  counter(M,y,z,16);
  tiles(-17,y,z,34,13,1.09,['#bde7cb','#bbe3c5','#bfe7cb','#bce6cf'],'#9ec6ad');
  box(teal,0,y+.12,z+.06,34,.24,.15);
  window(7.73,2.25,z+.72,6.5,8.4,10);
  pot(8.44,y,z+1.51,1.27,'#ef6844',true);
  stripes(1,7,4,-2,.43);
  // Enamel tally behind the pile, with the earlier camera check.
  soft(teal ,-4.36,.37,-3.74,8.35,1.37,.21,.11);
  soft(milk ,-4.36,.37,-3.613,8.19,1.215,.09,.08,0,0,0,'enamel');
  paint(print(1720,240,g=>{
    type(g,check.time,246,120,116,433,ink,800);
    type(g,'Empty gripper',859,124,117,678,'#a42512');
    type(g,Math.round(check.confidence*100)+'% sure',1450,123,100,438,'#a42512');
  }) ,-4.36,.37,-3.55,8.03,1.15).receiveShadow=false;
  for(let x of [-8.35,-.37])tube('#478087',x,.73,-3.54,.042,.065,pi/2);
  // The depth of a desk spike, the pitch of a kitchen order rail.
  soft(ink,-4.46,y+.17,1.28,7.53,.32,5.35,.135);
  soft(teal,-4.46,y+.3,1.29,7.44,.24,5.19,.095);
  fade(-4.46,y+.009,1.18,10,9,.75);
  const slips=[];
  for(let [i,m] of items.entries()){
    const n=items.length-1-i;
    const offset=Math.min(n,4);
    const x=-4.48+rand(-.29,.29),yy=y+1.01+offset*.602,zz=3.37-offset*.26-n*.029;
    const tilt=-.38,angle=0,roll=rand(-.006,.006);
    const group=new T.Group();
    const paper=paint(receipt(m),0,0,.021,7.23,1.04);
    paper.material.transparent=false;paper.material.depthWrite=true;
    const base=new T.Mesh(new T.BoxGeometry(7.25,1.05,.021),new T.MeshStandardMaterial({color:i%2?'#ffdda1':'#fff3cf'}));
    base.castShadow=base.receiveShadow=true;
    group.add(paper,base);scene.add(group);
    group.rotation.set(tilt,angle,roll);
    slips.push({group,x,yy,zz,i,roll});
  }
  // An illustration of an empty close, separate from the timed replay.
  // Sight along the hinge and crop the wrist above the moulded hand.
  const mount=placeArm(scene,arm,0,0,0,64,0,items.at(-1),-7.35);
  for(const link of ['base_link','shoulder_link','upper_arm_link','lower_arm_link'])
    for(const part of arm.links[link].children)if(part.isMesh)part.visible=false;
  const local=arm.links.gripper_link.getWorldQuaternion(new T.Quaternion());
  mount.rotation.set(-pi/2-.065,-.105,-.59,'ZXY');
  mount.quaternion.multiply(local.invert());
  const tip=arm.tip();
  mount.position.set(2.82,.56,2.18).sub(tip);
  fade(3.43,y+.01,2.37,5.8,2.83,.42);
  timber(M,y+.007,1.47,3.4,3.31,.31,'#dd3852');
  timber(M,y+.007,4.45,3.91,3.31,-.115,'#3c8fbc');
  timber(M,y+.007,5.54,-.03,3.31,-1.22,'#129c70');
  mug(7.88,y,3.92,1.83);
  return p=>{
    const r=1-ease(p);
    view(camera,20+r*2,0,0,.1,0,1+r*.072);
    for(const {group,x,yy,zz,i,roll} of slips){
      const f=clamp((p-.79*i/items.length)/.206);
      group.visible=f>0;
      const a=1-ease(f);
      group.position.set(x+a*(i%2?.51:-.65),yy-a*(yy-y-.4),zz+1.29*a);
      group.rotation.z=roll+a*.08;
      group.rotation.x=-.38-a*.87;
    }
  };
}

export function replay({M,scene,camera,story,arm,title,section,assets}){
  const {gap}=story,{items,open,close}=gap;
  const {box,paint,fade,rod}=M;
  const {soft,tiles,window,pot,stripes,tube,pipe,mug}=kit(M);
  daylight(scene,open.time,13,1,true);
  const y=-2.83,z=-5.62;
  counter(M,y,z,15);
  tiles(-16,y,z,32,13,1.05,['#b2e3d3','#afe1ce','#bbe6cf']);
  window(8.2,.11,z+.7,4.72,5.4);
  pot(8.83,y,z+1.2,1.18,'#167d78');
  stripes(1,8,6,0,.37);
  box(teal,0,y+.11,z+.12,34,.27,.14);
  // The date on a tear-off calendar comes from the recorded Singapore day.
  const localDate=options=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',...options}).format(open.at);
  const dx=.332;
  soft('#b54b27',dx,.93,z+.13,1.465,1.862,.127,.054);
  soft('#e7c693',dx,.754,z+.256,1.367,1.439,.165,.022);
  soft(milk,dx,.781,z+.354,1.349,1.416,.052,.022);
  soft(fire,dx,1.708,z+.244,1.466,.418,.216,.038);
  paint(print(320,320,g=>{
    type(g,localDate({month:'short'}).toUpperCase(),160,66,79,265,ink);
    type(g,localDate({day:'numeric'}),160,211,204,271,'#b22814');
  }),dx,.779,z+.391,1.289,1.332);
  for(let i=-2;i<=2;i++)soft(ink,dx+i*.242,1.82,z+.324,.057,.288,.103,.023);
  // The order pad stands forward of the worktop, square to the audience.
  const theta=14*pi/180;
  view(camera,14);
  title.innerHTML='As a script moved the arm, the model went<br><strong>'+gap.seconds+' seconds</strong> without a new photo.';
  const board=new T.Group();scene.add(board);
  board.rotation.x=-theta;
  const cx=-5.12,cy=-.72;
  board.position.set(cx,cy*Math.cos(theta)+8.19*Math.sin(theta),-cy*Math.sin(theta)+8.19*Math.cos(theta));
  const panel=(w,h,d,c,z,r=.06)=>{
    const g=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color:c}));
    g.castShadow=g.receiveShadow=true;
    board.add(g);g.position.z=z;return g;
  };
  panel(7.68,7.71,.26,ink,0);
  panel(7.56,7.61,.14,teal,.157);
  panel(7.22,7.25,.089,'#fff7df',.254);
  panel(2.08,.41,.16,'#a2bab7',.34).position.y=3.59;
  panel(1.86,.16,.11,ink,.46).position.y=3.72;
  const pane=document.createElement('div');
  pane.className='pad';
  pane.innerHTML='<div class="print"><div class="picture">picture not shown</div><div class="clock"></div></div><div class="tally"></div><div class="tape"></div>';
  section.append(pane);
  const tape=pane.querySelector('.tape'),photo=pane.querySelector('.picture'),clock=pane.querySelector('.clock'),tally=pane.querySelector('.tally');
  clock.innerHTML='Last photo<br><b>'+open.time+'</b>';
  const mount=placeArm(scene,arm,7.25,y+.11,.29,22.7,.485,items[0]);
  soft('#19545c',7.25,y+.059,.29,2.51,.117,3.1,.04);
  fade(7.25,y+.007,.29,4.25,5,.72);
  pipe(ink,[[7.67,y+.17,-.17],[8.08,y+.11,-2.95],[8.88,y+.06,-3.38],[9.38,y+.05,-4.71],[10.1,y+.05,-4.98]],.046);
  soft('#f4f2df',2.48,y+.038,4.114,6.7,.041,6.24,.019);
  for(let i=0;i<4;i++)tube('#50626c',2.48+(i%2?.5:-.5)*6.32,y+.062,4.114+(i<2?.5:-.5)*5.85,.061,.015);
  // The row on the overhead sheet lies behind the low sweeps of the jaws.
  const ends=['#cf3342','#bdd2ca','#89b2a9','#366a99'];
  for(const [i,c] of ends.entries())timber(M,y+.062,.49+i*1.293,3.56-i*.13,1.89,i===1?.05:.123,c);
  const shadow=fade(0,y+.077,1.56,2.7,1.7,.36);
  const first=.042,last=.954;
  // Visit every pose exactly, including after a late frame. Keep the log entry
  // on the pad as the arm eases forward to the following command.
  const times=items.map(m=>first+(last-first)*(m.at-items[0].at)/(items.at(-1).at-items[0].at));
  let done=-1;
  tally.innerText='0 moves';
  return p=>{
    const next=items[done+1];
    if(next&&p>=times[done+1]){
      done=p===1?items.length-1:done+1;
      const m=items[done];
      arm.pose(m.joints,m.jaw);
      tally.innerText=(done+1)+(done?' moves':' move');
      tape.innerHTML=items.slice(Math.max(done-3,0),done+1).map(m=>
        '<div><time>'+m.time+'</time><span>'+m.why+'</span><b>'+m.state+'</b></div>').join('');
    }else if(done>=0&&next){
      const f=T.MathUtils.smoothstep(p,times[done]*.8+times[done+1]*.2,times[done+1]);
      const prev=items[done];
      arm.pose(prev.joints.map((a,i)=>T.MathUtils.lerp(a,next.joints[i],f)),T.MathUtils.lerp(prev.jaw,next.jaw,f));
    }
    const tip=arm.tip();
    shadow.position.x=tip.x;shadow.position.z=tip.z;
    shadow.material.opacity=clamp(.43-(tip.y-y)*.18);
    if(p>=.987&&done===items.length-1){
      clock.innerHTML='Next photo<br><b>'+close.time+'</b>';
      photo.replaceChildren(assets.photo);
    }
  };
}
