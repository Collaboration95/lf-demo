import {fill,lettering} from './words.js';
import * as T from 'three';
import {pi,model,pick,rand} from './model.js';
import {kit,view,daylight,print,type,teal,ink,cream,milk,fire,clamp,ease} from './kit.js';
import {tree,hedge,skyline} from './surroundings.js';
import {slab} from './slab.js';

export function post({M,scene,camera,story,title,section,words}){
  daylight(scene,story.runs.at(-1).to,14,-1);
  const {box,rod,paint,fade}=M;
  const {tiles,soft,tube,pot,pipe}=kit(M);
  title.textContent=words.title;
  const comparison=['trace','scores','definition'].map(version=>{
    const row=story.eval.table.find(r=>r.version===version);
    const calls=story.eval.calls.filter(c=>c.version===version && c.at<story.eval.human)
      .sort((a,b)=>a.at.localeCompare(b.at)||a.try-b.try);
    if(calls.length!==row.of || calls.filter(c=>c.right).length!==row.right)throw Error('Watcher results changed');
    return {...row,calls};
  });
  const moments=comparison[0].of/story.eval.tries;
  lettering(section,'answer',fill(words.answer,{moments,tries:story.eval.tries}));
  const y=-4.72;
  box('#ffdfad',0,.13,-1.6,31,14,.57);
  tiles(-13,y,-1.297,26,7.02,.776,['#9bd5c2','#91cdb9','#9fd6c2']);
  box(teal,0,2.311,-1.193,24,.154,.21);
  box('#f9cf89',0,2.481,-1.17,24,.183,.28);
  box('#ffedb4',0,y-.153,1,31,.297,13);
  for(let i=-8;i<=8;i++)for(let j=0;j<5;j++){
    box(pick(['#ffdfa7','#fff0bc','#ffdc96']),i*1.45,y,j*1.45-.166,1.442,.04,1.444);
  }
  for(let d of [-1,1]){
    pipe(cream,[[d*8.962,y,-.826],[d*8.962,6.456,-.826]],.127);
    for(let h=-4;h<=5;h+=2)tube(teal,d*8.962,h,-.826,.162,.137);
    pot(d*9.517,y+.02,1.371,1.262,d<0?'#c85829':teal,true);
    pot(d*8.617,y+.02,1.995,.577,'#df7b45');
  }
  // A half-row represents five independent tries at one moment.
  // The brass divider separates the two moments in each row.
  const columns=2*story.eval.tries,doors=[];
  const hinge=new T.BoxGeometry(.463,.481,.046);
  const post=new T.MeshStandardMaterial({color:fire,roughness:.78});
  const open=new T.InstancedMesh(hinge,post,comparison.reduce((sum,row)=>sum+row.right,0));
  open.castShadow=open.receiveShadow=true;open.frustumCulled=false;scene.add(open);
  for(const [bank,row] of comparison.entries()){
    const cx=(bank-1)*5.741;
    const top=2.49,w=5.594,h=5.904,mid=top-h*.5;
    soft(ink,cx,mid,-.396,w,h,1.278,.105);
    box('#0a5463',cx,mid,.234,w-.127,h-.13,.096);
    soft('#f7f4da',cx,top-1.102,.334,w-.133,2.112,.187,.057);
    soft(teal,cx,top-.003,-.296,w+.152,.137,1.666,.05);
    const c=print(1130,427,g=>{
      g.textAlign='right';type(g,row.right,500,138,211,333,'#ad2811');g.textAlign='left';
      type(g,fill(words.outOf,{total:row.of}),548,150,135,435,ink,800);g.textAlign='center';
      const [a,b]=words.labels[bank];
      type(g,a,565,b?271:310,110,1046);
      if(b)type(g,b,565,366,99,1026,'#874225',800);
    });
    paint(c,cx,top-1.107,.437,w-.25,2.017).receiveShadow=false;
    const cw=.525,ch=.574;
    for(const [i,call] of row.calls.entries()){
      const x=cx+(i%columns-(columns-1)/2)*cw+(i%columns<story.eval.tries?-.036:.036);
      const y=top-2.555-Math.floor(i/columns)*ch;
      box('#113947',x,y,.306,cw-.017,ch-.021,.067);
      if(call.right){
        box('#e14b21',x,y,.356,cw-.042,ch-.044,.064);
        box('#ffe180',x,y+.034,.435,.426,.326,.04);
        for(let d of [-1,1])rod('#9b511b',[x+d*.207,y+.179,.473],[x,y+.021,.473],.012);
        doors.push({x,y,i,bank});
      }else{
        box('#70bba8',x,y,.355,cw-.033,ch-.026,.087);
        box('#b7dccc',x,y-.019,.402,cw-.072,ch-.106,.033);
        box('#547b77',x,y+.091,.428,.386,.081,.026);
        box('#304d54',x,y+.076,.446,.347,.049,.021);
        box(cream,x,y+.144,.452,.404,.031,.087);
        box('#52837f',x+.082,y-.136,.433,.117,.042,.047);
      }
      for(let d of [-1,1])box('#e4b870',x+d*.16,y-.251,.512,.086,.047,.061);
    }
    box('#ffb550',cx,-1.497,.381,.046,3.461,.067);
    for(let d of [-1,1]){
      box(ink,cx+d*2.293,y+.677,-.107,.369,1.451,.546);
      box(teal,cx+d*2.293,y+.101,-.137,.477,.211,.716);
    }
    fade(cx,y+.022,.217,7.27,3.29,.75);
  }
  soft('#105e69',0,-4.058,.856,15.48,1.023,.329,.05,0,0,0,'enamel');
  paint(print(2952,192,g=>type(g,words.caveat,1476,92,127,2820,milk,800)),0,-4.048,1.038,14.966,.931).receiveShadow=false;
  const unit=new T.Object3D();
  return p=>{
    const f=1-ease(p);
    view(camera,7+f*5,-f*6,0,0,0,1+f*.083);
    doors.forEach(({x,y,i,bank},k)=>{
      const a=ease(clamp((p-.161*bank-.0065*i)/.272))*1.629;
      unit.rotation.x=a;
      unit.position.set(x,y-.242+.241*Math.cos(a),.517+.241*Math.sin(a));
      unit.updateMatrix();open.setMatrixAt(k,unit.matrix);
    });
    open.instanceMatrix.needsUpdate=true;
  };
}

import {sky} from './sky.js';
export function exit({M,scene,camera,story,title,day,section,assets,talk,words}){
  const {box,paint,fade,leaf}=M;
  const {soft,pot}=kit(M);
  const y=-3.66,sign=5.166;
  const sun=daylight(scene,story.runs.at(-1).to,23,-1);
  sun.position.set(-27,12,11);
  scene.background.dispose();sky(scene,true);
  title.innerHTML=words.title;
  const qr=assets.qr;section.append(qr);
  const group=new T.Group();scene.add(group);
  const tiny=model(group);slab(tiny,day,words.endWall);
  tiny.finish();
  group.scale.setScalar(.253);
  group.position.set(-2.01,y+.038,-4.613);group.rotation.y=.295;
  box('#8fbb3f',0,y-.15,-.2,68,.284,47);
  skyline(M,y);
  box('#ffddae',-3.924,y+.024,.537,27,.048,2.9);
  box('#b97a42',-5.67,y+.036,4.63,15,.071,4.682);
  // Mosaic paving widens towards the notice board.
  const paving=new T.Group();scene.add(paving);
  paving.rotation.y=-.605;
  paving.position.set(-3.25,y+.072,4.515);
  const k=model(paving);
  for(let i=-10;i<=11;i++)for(let j=0;j<7;j++)k.box(pick(['#ffdda4','#fcc581','#f9cd8c']),i*.86,.003,(j-3)*.765,.851,.05,.76);
  k.finish();
  // Same covered link and planting as the view across the street.
  for(let i=-6;i<4;i++){
    const a=i*1.77;
    for(let d of [-1,1]){
      box(cream,a,y+.81,.69+d*.627,.084,1.54,.095);
      box(teal,a,y+.153,.69+d*.627,.098,.292,.102);
    }
    box(teal,a,y+1.496,.69,.128,.074,1.615);
  }
  for(let d of [-1,1])box(teal,-3.014,y+1.623,.69+d*.448,17.93,.103,.974,d*.237);
  box(cream,-3.049,y+1.554,1.581,17.93,.062,.112);
  hedge(M,-7.652,y+.042,1.999,7.785,.803);
  hedge(M,.091,y+.042,1.978,1.996,.856);
  for(let [x,z,h] of [[-10.44,2.481,4.758],[-8.993,.71,2.838],[-5.856,-.907,1.871],[.046,1.139,3.273],[9.809,.773,6.158],[-11.663,9.161,3.82]])
    tree(M,x,y,z,h);
  hedge(M,-7.253,y+.134,6.087,8.1,.813);
  hedge(M,7.21,y+.024,6.737,7.259,1.34);
  for(let i=0;i<69;i++){
    const x=rand(-7.24,5.331),z=rand(3.27,12.64);
    leaf(pick(['#c77b37','#ffd135','#ec6b5c']),x,y+.135,z,rand(.043,.131),.027,rand(.039,.114),0,rand(0,pi));
  }
  // A directory on the covered walk, in front of the same numbered slab.
  const cx=-3.96,cy=-1.29;
  for(const d of [-1,1]){
    box(ink,cx+4.35*d,y+1.04,3.641,.17,2.08,.211);
    box(cream,cx+4.35*d,y+.172,3.641,.324,.338,.42);
  }
  soft(ink,cx,cy,3.74,10.275,3.567,.304,.098);
  soft(cream,cx,cy,3.93,10.086,3.366,.135,.075,0,0,0,'enamel');
  const directory=print(2024,670,g=>{
    g.fillStyle='#07515a';g.fillRect(0,0,2024,165);
    const table=[words.columns,...talk.any_agent.map(row=>words.row.map(t=>fill(t,row)))];
    for(const [i,row] of table.entries()){
      for(let [j,line] of row.entries()){
        type(g,line,[399,1067,1694][j],82+167*i,i?102:96,j===0?687:556,i?(j===0?ink:'#8e3017'):milk,i&&j?800:1000);
      }
      if(i>1){g.fillStyle='#d4af77';g.fillRect(32,i*167,1960,4)}
    }
    g.fillStyle='#d4af77';
    for(let x of [755,1378])g.fillRect(x,165,4,490);
  });
  paint(directory,cx,cy,4.013,10.005,3.311).receiveShadow=false;
  // White enamel sign, a cap of green roof tiles and the block address.
  for(let d of [-1,1]){
    box(ink,sign+2.97*d,y+3.867,4.354,.266,7.697,.328);
    box(cream,sign+2.97*d,y+.391,4.354,.486,.811,.527);
    fade(sign+2.97*d,y+.032,4.354,1.723,1.143,.71);
  }
  soft(ink,sign,1.178,4.5,7.049,7.01,.49,.155);
  soft(teal,sign,1.195,4.766,6.881,6.839,.16,.113);
  soft(milk,sign,1.206,4.862,6.555,6.557,.135,.116);
  box(cream,sign,4.624,4.685,7.394,.159,1.198);
  box(teal,sign,4.769,4.634,7.537,.153,1.357,.186);
  for(let i=0;i<25;i++)box('#218983',sign-3.602+i*.301,4.862,4.634,.058,.052,1.35,.186);
  soft(cream,sign,-2.806,4.674,3.188,.958,.31,.081);
  paint(print(712,218,g=>type(g,story.totals.moves,356,106,193,552)),sign,-2.806,4.864,3.099,.916);
  pot(1.697,y+.022,5.177,.942,'#bb4823',true);
  pot(8.616,y+.052,4.942,1.137,'#c23e1d',true);
  return p=>{
    const f=1-ease(p);
    view(camera,9.58+f*4,-f*4,-f*4,0,0,1+.246*f);
    title.style.opacity=clamp(p*4-.39);
    qr.style.opacity=clamp(5*p-3.7);
  };
}
