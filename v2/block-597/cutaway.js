import {fill} from './words.js';
import * as T from 'three';
import {pi,pick,rand,model} from './model.js';
import {kit,daylight,view,print,type,ink,teal,jade,fire,milk,wood,cream,clamp,ease} from './kit.js';
import {tree,hedge,skyline,fan,laundry} from './surroundings.js';

export function cutaway({scene,M,story,title,camera,assets,section,words,talk}){
  const {box,rod,paint,fade}=M,K=kit(M);
  const {tube,pipe,pot,mug,soft,window}=K;
  daylight(scene,story.runs.at(-1).to,12,-1);
  title.textContent=words.title;
  const pitch=5.65,lo=-4.05,hi=-.41,roof=3.23,base=-5.02;
  const glass='#2f7290',sea='#0c5e70',dark='#173f51',apricot='#ffa565',lime='#c7e879',sand='#ffd99a';
  box('#a6cb58',0,base-.14,-1,70,.26,46);
  box('#f7d19a',0,base-.04,1,18.5,.098,3.96);
  skyline(M,base);
  for(let d of [-1,1]){
    tree(M,d*10.52,base,-3.72,d<0?5.62:4.67);tree(M,d*9.8,base,3.3,2.8);
    hedge(M,d*8.65,base,2.54,4.32);
  }
  for(let i=-8;i<=8;i+=2){
    box(cream,i,base+.413,-.43,.24,.841,.34);
    box(teal,i,base+.14,-.43,.26,.3,.37);
  }
  box('#7da5a3',0,base+.49,-1.92,16.97,1,1.2);
  for(let i=0;i<6;i++){
    const x=(i%3-1)*pitch,y=i<3?hi:lo;
    const wall=['#74c3a5','#f3ac78','#83bfc0','#8fcac1','#edb278','#85cdaf'][i];
    box(wall,x,y+1.81,-2.41,pitch,3.66,.21);
    box('#80a89b',x,y+.12,-2.28,pitch,.23,.074);
    for(let j=0;j<11;j++)box(pick(['#f1cc95','#ffd298','#f7c486']),x+(j-5)*.508,y-.039,-.82,.506,.075,3.18);
    box(cream,x,y-.117,-.78,pitch,.22,3.23);
    box(teal,x,y-.152,.82,pitch,.085,.074);
    fade(x,y+2,-2.29,5.55,1.51,.52,'wall');
    for(let k of [-1,1]){
      box(cream,x+pitch*.5*k,y+1.72,-.89,.15,3.82,3.43);
      box(milk,x+pitch*.5*k,y+1.72,.791,.21,3.82,.063);
    }
  }
  // Roof access, aerials, a shaded water tank and the block number.
  box('#edd2a3',0,roof,-.77,17.52,.182,3.78);
  box(teal,0,roof-.06,1.11,17.54,.084,.063);
  box(cream,0,roof+.118,-.74,17.65,.106,3.9);
  for(const x of [-6.64,1.67,6.47]){
    box(cream,x,roof+.37,-1.1,1.12,.49,1.64);
    box(apricot,x,roof+.615,-1.1,1.23,.097,1.76);
    box(milk,x,roof+.677,-1.1,1.28,.045,1.81);
    for(let i=0;i<4;i++)box(sea,x+.198,roof+.277+i*.079,-.26,.49,.045,.082);
    box(teal,x-.305,roof+.33,-.26,.261,.36,.06);
    for(let j=0;j<3;j++){
      box('#afa590',x-1-j*.39,roof+.27,-1.21,.291,.211,.434);
      box(milk,x-1-j*.39,roof+.39,-1.21,.34,.056,.481);
    }
  }
  for(let x of [-4.6,3.71]){
    tube('#669e92',x,roof+.454,-.68,.411,.598);
    for(let j=0;j<3;j++)tube('#276173',x,roof+.302+j*.149,-.68,.424,.035);
    tube(cream,x,roof+.752,-.68,.46,.058);
    pipe(teal,[[x+.3,roof+.3,-.49],[x+.55,roof+.3,-.49],[x+.55,roof+.184,-.49]],.044);
  }
  for(let x of [-5.8,7.68]){
    rod(ink,[x,roof+.16,-1],[x,roof+.82,-1],.016);
    for(let i=0;i<3;i++)rod(ink,[x-.31,roof+.67+.07*i,-1],[x+.22,roof+.67+.07*i,-1],.009);
  }
  const beaconX=-1.69;
  box(cream,beaconX,roof+.464,-.55,1.56,.58,.56);
  paint(print(650,250,g=>type(g,story.totals.moves,325,125,227,528)),beaconX,roof+.464,-.259,1.46,.57);
  const names=[
    [words.logs,''],[words.replay,fill(words.steps,{steps:talk.docker.steps.toLocaleString('en-US')})],
    [words.host,fill(words.address,talk.docker)],[words.experiment,words.inputs],
    [words.watcher,words.next],[words.counter,words.score]
  ];
  const logo=assets.logo;
  section.append(logo);
  const labelAnchor=new T.Vector3(pitch-2.23,hi+2.93,.905);
  names.forEach(([line,sub],i)=>{
    const x=(i%3-1)*pitch,y=i<3?hi+2.93:lo+2.67;
    soft(cream,x,y,.753,pitch-.16,1.084,.221,.017,0,0,0,'enamel');
    box(i===2||i===3?glass:teal,x,y-.501,.866,pitch-.18,.068,.088);
    const c=print(1248,236,g=>{
      type(g,line,624+(i===2?88:0),sub?69:116,sub?112:132,i===2?965:1162,ink);
      if(sub)type(g,sub,i===2?711:624,174,i===2?112:98,i===2?945:1177,'#754124',800);
    });
    const sign=paint(c,x,y,.879,pitch-.28,1.008);
    sign.receiveShadow=false;
    sign.material.emissiveMap=sign.material.map;sign.material.emissive.set(0x333333);
  });
  function desk(x,y,z,w){
    box(wood,x,y+.754,z,w,.135,.94);
    box(sand,x,y+.817,z,w+.03,.056,.984);
    for(let d of [-1,1]){
      box('#915632',x+(w/2-.18)*d,y+.395,z,.126,.79,.71);
      box('#633d31',x+(w/2-.18)*d,y+.076,z,.152,.117,.74);
    }
    fade(x,y+.009,z,w*1.44,1.94,.63);
  }
  function stool(x,y,z,c){
    tube(c,x,y+.43,z,.375,.109);
    for(let j=0;j<4;j++){
      const a=j*pi/2+.69,dx=Math.sin(a),dz=Math.cos(a);
      rod(wood,[x+dx*.22,y+.43,z+dz*.22],[x+dx*.337,y,z+dz*.337],.046);
    }
    fade(x,y+.01,z,1.41,1.1,.61);
  }
  function tray(x,y,z,w){
    for(let j=0;j<7;j++)box(j===0?fire:j%2?milk:'#d8bd91',x+rand(-.03,.03),y+.027+j*.045,z,w,.046,.56,0,rand(-.064,.064));
  }
  function monitor(x,y,z,w,c,logs=false){
    soft(ink,x,y+.055,z,w*.55,.084,.39,.03);
    box(ink,x,y+.29,z,w*.13,.38,.092);
    soft(milk,x,y+.56,z,w,.68,.271,.071);
    soft(dark,x,y+.56,z+.137,w-.104,.58,.066,.044);
    if(logs){
      for(const [i,row] of story.gap.items.slice(-5).entries()){
        const yy=y+.744-.091*i;
        const width=row.why.length*.052;
        box('#ffd58b',x-.431,yy,z+.182,.236,.043,.017);
        box(milk,x-.245+width*.5,yy,z+.182,width,.039,.017);
        box(c,x+.463,yy,z+.182,.196,.041,.017);
      }
      return;
    }
    for(const [i,row] of story.eval.table.entries()){
      const h=.45*row.right/story.eval.table.at(-1).right;
      box(c,x+(i-2.5)*w*.13,y+.34+h*.5,z+.178,w*.072,h,.013);
    }
  }
  // Five separate sources in the archive, each with a labelled spine.
  const left=-pitch,right=pitch;
  const shelf=left-.27;
  box(wood,shelf,hi+.092,-.735,3.61,.174,1.62);
  for(const [i,source] of words.sources.entries()){
    const y=hi+1.972-i*.397,x=shelf+rand(-.064,.066);
    const c=[teal,fire,glass,'#e4841d','#277147'][i];
    soft(c,x,y,-.73,3.27,.391,1.53,.037);
    soft(cream,x-.093,y,.043,2.693,.357,.046,.022,0,0,0,'enamel');
    paint(print(674,88,g=>type(g,source,337,43,83,650,ink,900)),x-.093,y,.073,2.68,.35).receiveShadow=false;
    tube(dark,x+1.421,y,.063,.089,.064,pi/2);
    box('#ffdd8f',x-1.51,y,.045,.063,.373,.039);
  }
  pot(left+1.82,hi,-1.22,.78,'#ba532d',true);
  fan(M,K,left-2.217,hi,-.338,.844);
  // Playback room. Wall clock, tape reader and the original row of shutters.
  desk(.04,hi,-.65,3.45);
  window(1.653,hi+1.22,-2.07,1.57,1.57,5);
  pot(2.05,hi,-.227,.535);
  soft(teal,-1.594,hi+1.411,-1.83,1.215,1.215,.223,.11);
  soft(milk,-1.594,hi+1.411,-1.692,1.089,1.089,.066,.031);
  for(let i=0;i<12;i++)box(ink,-1.594+.454*Math.sin(i*pi/6),hi+1.411+.454*Math.cos(i*pi/6),-1.633,.041,.097,.024,0,0,-i*pi/6);
  const [hr,min,sec]=story.gap.open.time.split(':').map(Number);
  for(const [a,r] of [[(hr+min/60)*pi/6,.281],[min*pi/30,.395],[sec*pi/30,.454]])
    rod(r>.4?fire:ink,[-1.594,hi+1.411,-1.609],[-1.594+r*Math.sin(a),hi+1.411+r*Math.cos(a),-1.609],r>.4?.016:.032);
  soft(ink,.09,hi+1.357,-.71,1.57,1.026,.547);
  soft('#b2e4d2',.09,hi+1.366,-.405,1.45,.898,.075);
  for(let j=0;j<5;j++)for(let i=0;i<10;i++)box(j===1?fire:teal,-.49+i*.128,hi+1.668-j*.152,-.353,.105,.118,.032);
  box(cream,.056,hi+.879,-.219,1.266,.061,.35);
  mug(1.244,hi+.85,-.612,.61);
  stool(-.992,hi,.289,fire);
  // Docker is one flat with six individual service bays. The pipes
  // represent access to Langfuse as a whole, not container dependencies.
  for(const [i,name] of talk.docker.containers.entries()){
    const x=right+(i%2?1.176:-1.176),y=hi+1.903-.641*Math.floor(i/2);
    soft(ink,x,y,-.81,2.338,.632,1.363,.068);
    soft(i<2?'#0a7075':'#275665',x,y,-.103,2.291,.571,.106,.033,0,0,0,'enamel');
    for(let k=0;k<4;k++)box(dark,x-.992+.16*k,y-.207,-.039,.093,.06,.041);
    box(i<2?apricot:lime,x+.908,y-.191,-.038,.218,.064,.039);
    const panel=paint(print(690,128,g=>type(g,fill(words.unit,{container:name}),345,64,109,661,milk,800)),x,y+.042,-.027,2.179,.399);
    panel.receiveShadow=false;
    panel.material.emissiveMap=panel.material.map;panel.material.emissive.set(0x888888);
  }
  for(let d of [-1,1])box(dark,right+1.179*d,hi+.21,-.77,2.256,.371,1.163);
  // Counter. This is the computed worst interval on the replay.
  const x=right;
  desk(x,lo,-.656,3.65);
  soft(fire,x,lo+1.403,-.658,2.06,1.135,.886,.155);
  for(let [i,d] of [...String(story.gap.moves)].entries()){
    const a=x-.416+.804*i;
    soft(ink,a,lo+1.39,-.177,.757,.884,.139);
    paint(print(200,240,g=>type(g,d,100,116,221,194,cream)),a,lo+1.398,-.096,.723,.867);
  }
  for(let j=0;j<4;j++)tray(x+1.527,lo+.853+j*.206,-.678,.636);
  pot(x-1.59,lo+.849,-.678,.42);
  stool(x+.29,lo,.343,'#26a7a6');
  // One suggestion comes out on a single slip of paper.
  window(-1.39,lo+1.317,-2.028,1.447,1.62);
  desk(0,lo,-.517,3.58);
  monitor(-.76,lo+.853,-.63,1.424,lime,true);
  soft(teal,.879,lo+1.151,-.56,1.093,.606,.749,.084);
  box(dark,.879,lo+1.468,-.58,.895,.056,.139);
  box(milk,.879,lo+1.814,-.68,.711,.751,.034,-.24,0,-.066);
  mug(-1.492,lo+.852,-.157,.46);
  stool(-.36,lo,.24,'#ffb52b');
  pot(2.076,lo,-.95,.834,fire,true);
  // Experiment workshop. Two benches receive copies of the same task.
  desk(left,lo,-.64,4.24);
  for(let d of [-1,1]){
    monitor(left+d*1.1,lo+.849,-.83,1.524,d<0?'#ffac43':jade);
    tray(left+d*1.83,lo+.851,-.251,.422);
    stool(left+d*1.165,lo,.272,d<0?'#ffa72c':jade);
  }
  pot(left,lo+.85,-.478,.39,'#f07449');
  laundry(M,-8.72,lo+1.8,.167,.52);
  // Cast directional arrows set into the service pipes.
  function arrow(x,y,rot=0,c=fire,r=1,drop=false){
    const s=new T.Shape();
    const outline=drop?
      [[-.22,-.145],[0,-.145],[0,-.37],[.48,0],[0,.37],[0,.145],[-.22,.145]]:
      [[-.61,-.125],[.049,-.125],[.049,-.325],[.559,0],[.049,.325],[.049,.125],[-.61,.125]];
    for(const [i,[a,b]] of outline.entries())s[i?'lineTo':'moveTo'](a,b);
    s.closePath();
    const geo=new T.ExtrudeGeometry(s,{depth:.09,bevelSegments:2,bevelThickness:.024,bevelSize:.021});
    M.shape(geo,cream,x,y,1.114,r*1.19,r*1.28,1,0,0,rot);
    M.shape(geo,c,x,y,1.254,r,r,1,0,0,rot);
  }
  for(const a of [-pitch/2,pitch/2])arrow(a,hi+1.2);
  // One supply pipe from local Langfuse, with a take-off for each reader.
  // The red return line carries only the counter's score.
  const feed=right-1.17,level=hi+.14;
  const path=[[feed,hi+.373,1.085],[feed,level,1.085],[left,level,1.085]];
  pipe(cream,path,.163);
  pipe(teal,path.map(([x,y])=>[x,y,1.201]),.104);
  soft(ink,feed,hi+.369,1.067,.49,.349,.214,.043);
  soft(teal,feed,hi+.369,1.206,.352,.236,.088,.033);
  for(const x of [left,0,feed]){
    arrow(x,level-.143,-pi/2,teal,.71,true);
  }
  for(const x of [-pitch*.5,pitch*.5])arrow(x,level,pi,teal,.69);
  const up=right+2.293;
  pipe(cream,[[up,hi-.675,1.08],[up,hi+.528,1.08]],.159);
  pipe(fire,[[up,hi-.675,1.21],[up,hi+.528,1.21]],.106);
  arrow(up,hi+.168,pi/2,fire,.969);
  // Lift the front wall off in a single piece.
  const skin=new T.Group();scene.add(skin);
  const cover=model(skin);
  cover.box(cream,0,-.46,1.76,17.04,7.53,.16);
  for(let j=0;j<5;j++){
    cover.box(j===1?fire:jade,0,2.499-j*1.466,1.886,17,1.38,.16);
    for(let i=-6;i<=6;i++){
      const x=i*1.296,y=2.51-j*1.466;
      cover.box(milk,x,y,2,1.13,1.13,.135);
      cover.box(ink,x,y,2.08,1,1,.08);
      for(let k=-2;k<=2;k++)cover.box(j===1?fire:jade,x,y+k*.193,2.165,1,j===1?.172:.056,.092,-.312);
    }
  }
  cover.finish();
  return p=>{
    const t=ease(clamp(p*1.3));
    skin.position.y=t*11;skin.visible=t<.96;
    title.style.opacity=clamp(5*p-2.29);
    view(camera,8.3+4*(1-t),-8-5*(1-t),-.11,.038,0,.991+.136*(1-t));
    // Keep the original SVG out of the lighting and colour grade.
    camera.updateMatrixWorld();
    const v=labelAnchor.clone().project(camera);
    logo.style.left=(v.x+1)*50+'%';
    logo.style.top=(1-v.y)*50+'%';
    logo.style.opacity=clamp(8*p-3);
  };
}
