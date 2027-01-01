import * as T from 'three';
import {pi,model,pick,rand} from './model.js';
import {kit,view,daylight,print,type,placeArm,teal,ink,cream,milk,fire,jade,clamp,ease} from './kit.js';
import {tree,skyline} from './surroundings.js';
import {lettering,fill} from './words.js';

// Landing outside the flat. Only the replay can ring this mechanical bell.
export function bell({M,scene,camera,story,title,words}){
  const {box,paint,fade,rod}=M,K=kit(M);
  const {soft,tiles,pot,pipe,tube}=K;
  const {bell,human_call}=story;
  title.textContent=words.title;
  daylight(scene,human_call.at,13,1);
  const y=-4.42;
  box('#d9bc91',0,y-.15,3,40,.3,17);
  for(let i=-10;i<=10;i++)for(let j=0;j<6;j++)box(pick(['#fff0c1','#fce8b4','#f2d7a3']),i*1.6,y,j*1.6,1.59,.025,1.59);
  // The end flat looks out across a parapet to the next block.
  const edge=-7.54;
  box('#f9d9aa',edge+11,.1,-1.26,22,14,.54);
  box('#ffdfae',0,5.31,-1.27,26,3.16,.57);
  tiles(edge,y,-.97,22,2.22,.56,['#61b19b','#5bb99e','#6cc1a8']);
  box(teal,edge+11,y+2.25,-.892,22,.097,.145);
  box(cream,edge+11,y+2.34,-.909,22,.075,.116);
  box(cream,edge,.02,-1.12,.265,8.93,.71);
  box('#ffd099',edge+.21,.04,-.844,.085,8.91,.117);
  skyline(M,-5.9);
  tree(M,-10.83,-7.92,-9,7.58);
  box(cream,-9.83,y+.654,-1.29,4.6,1.3,.55);
  box(teal,-9.83,y+1.31,-1.29,4.6,.108,.62);
  for(let i=0;i<10;i++)rod('#236070',[edge-i*.31,y+1.33,-1.16],[edge-i*.31,y+2.41,-1.16],.029);
  box('#195361',-9.56,y+2.41,-1.16,4.14,.143,.208);
  box(cream,-9.56,y+2.475,-1.16,4.14,.034,.215);
  // A cotton towel drying on the rail.
  soft('#ef6f59',-9.159,y+1.75,-.954,1.148,1.536,.077,.035);
  soft('#f5745b',-9.159,y+2.471,-1.137,1.148,.099,.406,.044);
  for(let i=0;i<3;i++)box(milk,-9.159,y+1.085+i*.093,-.911,1.147,.044,.023);
  for(const dx of [-.401,.292])soft('#ffc142',-9.159+dx,y+2.53,-1.093,.099,.295,.122,.016,.33);
  // The same block number as the end wall, in raised enamel on the pier.
  soft(teal,-6.192,2.96,-.871,1.919,.989,.202,.094);
  soft(milk,-6.192,2.96,-.742,1.812,.879,.09,.067);
  paint(print(428,206,g=>type(g,story.totals.moves,214,100,182,384,ink)), -6.192,2.96,-.682,1.77,.85);
  // Door frame and fluted wood panels.
  const x=3.19,door='#077776';
  box(ink,x,-.43,-.751,9.22,8.46,.51);
  box(door,x,-.59,-.433,8.71,7.682,.178);
  for(let i=0;i<13;i++)box('#14686d',x-4+i*.665,-.682,-.331,.056,7.43,.029);
  for(let d of [-1,1]){
    box(cream,x+4.563*d,-.452,-.31,.384,8.327,.732);
    box('#ebb877',x+4.33*d,-.421,-.196,.139,7.974,.425);
  }
  soft(ink,x,4.042,-.29,10.682,1.38,.801,.109);
  soft(teal,x,4.042,.157,10.54,1.251,.153,.092,0,0,0,'enamel');
  paint(print(2076,248,g=>type(g,words.title,1038,126,163,1970,milk)),x,4.042,.246,10.32,1.224).receiveShadow=false;
  box('#d49b62',x,3.233,-.361,8.991,.144,.631);
  for(let j=0;j<3;j++){
    box('#135557',x,2.68+j*.183,-.267,8.22,.12,.085);
    box(jade,x,2.635+j*.183,-.172,8.21,.053,.21,.12);
  }
  soft('#d5963f',7.057,-1.428,-.166,.421,1.03,.233,.109);
  tube(ink,7.057,-1.68,.017,.077,.13,pi/2);
  tube('#f7c465',7.057,-1.181,.131,.136,.383,pi/2);
  soft('#eab54f',6.84,-1.173,.347,.692,.146,.217);
  for(let [i,[at,label]] of [[bell.first.slice(0,5),words.ring],[human_call.at,words.me]].entries()){
    const yy=1.122-i*2.491;
    soft(ink,2.991,yy,-.261,7.086,2.35,.266,.125);
    soft(i?cream:'#fcaa58',2.991,yy,-.093,6.914,2.178,.105,.087,0,0,0,'enamel');
    const c=print(1392,434,g=>{
      type(g,at,696,148,232,1165,ink);
      type(g,label,696,334,134,1210,ink,800);
    });
    paint(c,2.991,yy,-.022,6.94,2.159).receiveShadow=false;

  }
  // The ringer hangs from an enamel bracket on the end pier. A flared
  // profile leaves the brass clapper visible all the way across the room.
  const bx=-4.51;
  pipe('#a97c4a',[[bx,2.44,-.788],[bx,3.131,-.788],[bx+1.86,3.131,-.788],[bx+1.86,4.06,-.788],[bx+1.86,4.06,-1]],.059);
  for(let i=0;i<3;i++)box('#edd0a3',bx+.19+i*.684,3.131,-.779,.101,.245,.224);
  soft(ink,bx,1.89,-.749,1.256,1.47,.387,.114);
  soft(teal,bx,1.835,-.532,.984,1.279,.132,.065);
  soft(ink,bx,2.246,.518,.487,.351,2.34,.079);
  soft('#438e85',bx,2.392,.566,.467,.079,2.33,.034);
  rod(ink,[bx,1.473,-.561],[bx,2.226,.645],.118);
  tube('#ca8b31',bx,1.949,1.353,.232,.533);
  tube('#ffd573',bx,1.849,1.353,.434,.206);
  const gong=new T.Group();scene.add(gong);
  gong.position.set(bx,1.804,1.353);
  const metal=(colour,profile)=>{
    const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),80);
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:colour,side:T.DoubleSide,roughness:.41,metalness:.17}));
    mesh.castShadow=mesh.receiveShadow=true;gong.add(mesh);
  };
  metal('#e43c19',[[1.931,-2.667],[1.991,-2.552],[1.884,-2.451],[1.723,-2.341],[1.586,-2.179],[1.47,-1.946],[1.376,-1.665],[1.285,-1.012],[1.227,-.766],[1.12,-.552],[.947,-.346],[.744,-.207],[.536,-.112],[.294,-.061],[0,-.033]]);
  metal('#ffac3c',[[1.904,-2.738],[1.998,-2.705],[2.022,-2.629],[1.977,-2.556]]);
  metal('#a1250e',[[0,-2.68],[1.915,-2.741],[1.963,-2.69]]);
  metal('#ff9c31',[[1.288,-1.005],[1.293,-.964],[1.278,-.915]]);
  metal('#ffc350',[[1.27,-.869],[1.26,-.839]]);
  const tongue=new T.Group();gong.add(tongue);
  const brass=new T.MeshStandardMaterial({color:'#ffb432',metalness:.26,roughness:.37});
  const clapper=new T.Mesh(new T.SphereGeometry(.39,40,24),brass);
  clapper.position.y=-3.029;clapper.castShadow=true;tongue.add(clapper);
  const shaft=new T.Mesh(new T.CylinderGeometry(.087,.092,3),brass);
  shaft.position.y=-1.5;tongue.add(shaft);
  soft(ink,bx,-3.20,-.698,5.527,1.791,.58,.114);
  soft(milk,bx,-3.20,-.362,5.388,1.65,.155,.071,0,0,0,'enamel');
  const cards=Array.from({length:bell.limit+1},(_,n)=>{
    const label=paint(print(1120,345,g=>{
      type(g,fill(n===1?words.single:words.count,{n}),560,98,136,1040,ink);
      type(g,words.photo,560,252,144,1040,'#963322',800);
    }),bx,-3.20,-.269,5.24,1.583);
    label.receiveShadow=false;return label;
  });
  pot(8.686,y+.014,.59,1.59,'#b35730',true);
  pot(7.573,y+.014,1.413,.872,'#f69445');
  pot(-8.433,y+.025,.801,1.277,'#a24331');
  pot(-9.211,y+.025,1.94,.68,'#d98945',true);
  // Woven mat and rubber slippers.
  box('#975433',3.199,y+.041,1.384,5.447,.057,2.197);
  for(let k=0;k<28;k++)box(k%3?'#d29a51':'#efc489',.573+k*.194,y+.077,1.384,.137,.034,2.121);
  for(let i=0;i<2;i++){
    const xx=-.135-i*.743,zz=2.064-i*.347;
    soft(i?teal:'#199793',xx,y+.11,zz,.691,.189,1.627,.094,0,-.16+i*.44);
    soft(cream,xx,y+.242,zz-.276,.706,.331,.555,.124,0,-.169+i*.46);
    box('#fc7c3c',xx,y+.413,zz-.256,.626,.022,.114,0,-.169+i*.46);
    fade(xx,y+.025,zz,1.33,2.17,.71);
  }
  return p=>{
    const f=1-ease(clamp(p*3));
    const count=Math.min(bell.limit,Math.floor(p*bell.limit/.61));
    cards.forEach((el,i)=>el.visible=i===count);
    const ring=clamp((p-.61)/.39);
    const swing=Math.sin(ring*15)*(1-ring);
    gong.rotation.z=-.112*ring+swing*.51;
    tongue.rotation.z=.215*ring-swing*.72;
    view(camera,9+f*2,2*f,-f*.836,.13+f*.11,0,1+f*.054);
  };
}

// Seen in the final overhead, with hidden pieces checked against the placement
// commands and intermediate views. Offsets are model-space estimates. The xy
// targets describe the gripper, which did not always grasp a block at centre.
function tower(scene,story,x,y,z){
  const group=new T.Group();scene.add(group);
  const M=model(group),{soft}=kit(M);
  const sky='#3bbbf8',leaf='#17b37a',yellow='#ffcd13',red='#e62949',orange='#ff6820';
  const levels=[
    [[yellow,-23,3,0,.015],[red,21,-2,0,-.025]],
    [[sky,1,-22,1,-.033],[red,-4,23,1,.019]],
    [[sky,-21,0,0,.021],[leaf,20,0,0,-.036]],
    [[yellow,1,-23,1,-.018],[orange,-2,22,1,.027]],
    [[sky,-21,-5,0,.024],[yellow,24,-7,0,.045]],
    [[leaf,1,-7,1,-.016]]
  ];
  const run=story.runs.at(-1);
  if(levels.flat().length!==run.blocks_placed||!run.outcome.includes('six levels'))throw Error('Check block placement');
  const s=.069,h=15.36*s;
  levels.forEach((blocks,i)=>blocks.forEach(([c,dx,dz,side,turn])=>{
    const xx=s*dx,yy=(i+.5)*h,zz=s*dz,a=side*pi/2+turn;
    soft(c,xx,yy,zz,24.5*s,h,74*s,.068,0,a);
    // Brushed colour over timber. A few streaks and end-grain pores.
    for(let j=0;j<74;j++){
      const t=rand(-.76,.76),l=rand(-2.32,2.32);
      const color=new T.Color(c).multiplyScalar(rand(.89,1.08));
      M.box(color,xx+t*Math.cos(a)+l*Math.sin(a),yy+h*.5+.002,zz+l*Math.cos(a)-t*Math.sin(a),rand(.003,.02),.003,rand(.06,.38),0,a,0,false);
    }
    for(let d of [-1,1])for(let k=0;k<32;k++){
      const t=rand(-.688,.688),b=rand(-.44,.44);
      const color=new T.Color(c).multiplyScalar(rand(.84,1.065));
      M.box(color,xx+t*Math.cos(a)+d*37*s*Math.sin(a),yy+b,zz+d*37*s*Math.cos(a)-t*Math.sin(a),rand(.021,.161),.008,.006,0,a,0,false);
    }
    if(i===levels.length-1)M.puff('#247952',xx-.608,yy+h*.5,zz+.111,.087,.017,.072);
  }));
  M.finish();
  group.position.set(x,y,z);group.rotation.y=-.29;
  return group;
}

export function stack({M,scene,camera,story,arm,title,section,words,assets}){
  const {box,fade,rod}=M,K=kit(M);
  const {pot,tiles,window,stripes}=K;
  const run=story.runs.at(-1);
  daylight(scene,run.to,14,-1,true);
  title.innerHTML=words.title;
  lettering(section,'result',fill(words.result,{blocks:run.blocks_placed}));
  lettering(section,'note',words.note);
  const photo=document.createElement('div');
  photo.className='lastPrint';
  // Only the tower and the table. The far corner of the frame is left out.
  const crop=document.createElement('div');crop.append(assets.tower);
  photo.append(crop,fill(words.at,story.final.items.at(-1)));
  section.append(photo);
  const y=-3.244;
  box('#c78047',0,y-.224,1,30,.441,16);
  for(let i=-6;i<=6;i++){
    const z=i*1.14;
    box(pick(['#d99051','#db9a54','#e2a25c','#eaab67']),0,y-.041,z,26,.081,1.132);
    for(let j=0;j<92;j++){
      const X=rand(-11,11),Z=z+rand(-.548,.548);
      box(pick(['#e69f59','#e7aa64','#d98b4b']),X,y,Z,rand(.2,2),.004,rand(.008,.028),0,0,0,false);
    }
  }
  box('#ffdfac',0,2.18,-5.53,30,15,.51);
  tiles(-14,y,-5.224,28,.914,.47,['#9adabe','#90d4b6','#a5dfc5']);
  box(teal,0,y+.94,-5.109,30,.077,.163);
  window(6.126,1.951,-4.571,7.83,7.071,9);
  pot(8.31,y,-3.227,1.23,'#087489');
  stripes(-1,5,2,-1,.49);
  tower(scene,story,3.34,y+.011,.52);
  fade(3.34,y+.016,.5,9.37,7.78,.76);
  for(let k of [-1,1])box('#69422c',3.34,y+.006,.5+k*3.759,10.5,.008,.052);
  box('#69422c',8.59,y+.006,.5,.061,.008,7.52);
  const last=story.final.items.findLast(i=>i.joints);
  const mount=placeArm(scene,arm,0,0,0,35,-.177,last);const tip=arm.tip();
  mount.position.set(8.244,1.872,1.21).sub(tip);
  // The capped blue marker beside the assembly in the overhead photo.
  const pen='#1273aa';
  rod(pen,[6.67,y+.201,4.86],[7.68,y+.2,4.451],.217);
  rod('#a7d5d2',[7.68,y+.2,4.451],[10.7,y+.2,3.231],.182);
  rod(pen,[6.921,y+.414,4.76],[8.221,y+.403,4.238],.049);
  fade(8.1,y+.022,4.49,4.63,1.216,.56);
  return p=>{
    const f=1-ease(p);
    view(camera,16+f*9,-f*6,2.19*f,.02,0,1+f*.36);
    section.style.opacity=clamp(4*p-.51);
  };
}
