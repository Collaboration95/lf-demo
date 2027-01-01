import * as T from 'three';
import {pi,model,pick,rand} from './model.js';
import {kit,view,daylight,print,type,teal,ink,cream,milk,fire,jade,clamp,ease} from './kit.js';
import {tree,hedge,skyline} from './surroundings.js';
import {slab} from './slab.js';

export function post({M,scene,camera,story,title,section}){
  daylight(scene,story.runs.at(-1).to,14,-1);
  const {box,rod,paint,fade}=M;
  const {tiles,soft,tube,pot,pipe}=kit(M);
  title.textContent='Three lines changed what the watcher said.';
  const answer=document.createElement('div');answer.className='answer';
  const comparison=['trace','definition'].map(key=>story.eval.table.find(row=>row.version===key));
  const moments=comparison[0].of/story.eval.tries;
  answer.innerHTML='I wanted <strong>“Let the model pick each move”</strong> at the same '+moments+' moments, '+story.eval.tries+' tries each.';
  section.append(answer);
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
  const columns=10,doors=[];
  for(const [bank,row] of comparison.entries()){
    const cx=(bank?1:-1)*4.245;
    const top=2.38;
    const w=8.181,h=5.816,mid=top-h*.5;
    soft(ink,cx,mid,-.396,w,h,1.278,.105);
    box('#0a5463',cx,mid,.234,w-.127,h-.13,.096);
    soft('#f7f4da',cx,top-.849,.334,w-.133,1.551,.187,.057);
    soft(teal,cx,top-.003,-.296,w+.152,.137,1.666,.05);
    const c=print(1664,320,g=>{
      type(g,row.right,194,163,256,337,'#ad2811');
      type(g,'of '+row.of,506,190,143,285,ink,800);
      g.fillStyle=teal;g.fillRect(703,34,10,249);
      if(bank){
        type(g,'Trace + score definition',1188,93,101,810);
        type(g,'No scores',1188,228,105,789,'#884623',800);
      }else type(g,'Trace alone',1188,154,143,787);
    });
    paint(c,cx,top-.873,.437,w-.253,1.511);
    const cw=.793,ch=.661;
    for(let i=0;i<row.of;i++){
      const x=cx+(i%columns-(columns-1)/2)*cw;
      const y=top-2.041-Math.floor(i/columns)*ch;
      box('#113947',x,y,.306,cw-.027,ch-.027,.067);
      // Closed boxes have a nickel slot, a key and a thumb tab. Open
      // boxes hold mail behind the door, with one letter for each right call.
      if(i<row.right){
        box('#e14b21',x,y,.356,cw-.069,ch-.065,.064);
        box('#ffdf86',x,y+.034,.435,.621,.426,.04);
        for(let d of [-1,1])rod('#b46728',[x+d*.304,y+.237,.473],[x,y+.021,.473],.014);
        const g=new T.Group();
        const b=model(g);scene.add(g);g.position.set(x,y-.292,.517);
        b.box(fire,0,.29,0,.739,.588,.057);
        b.box('#ffad63',0,.54,-.051,.629,.055,.059);
        b.box('#ffa848',0,.297,-.041,.583,.076,.029);
        b.finish();doors.push({g,i,bank});
      }else{
        box('#7abdaa',x,y,.355,cw-.043,ch-.037,.087);
        box('#b7dccc',x,y-.019,.402,cw-.082,ch-.106,.033);
        box('#547b77',x,y+.111,.428,.569,.091,.026);
        box('#304d54',x,y+.101,.446,.508,.048,.021);
        box(cream,x,y+.163,.452,.574,.031,.087);
        tube('#426268',x+.192,y-.123,.436,.081,.054,pi/2);
        tube('#ffe3a2',x+.192,y-.123,.473,.054,.021,pi/2);
        box(ink,x+.192,y-.127,.497,.017,.068,.022);
      }
      for(let d of [-1,1])box('#e4b870',x+d*.256,y-.287,.544,.108,.064,.064);
    }
    for(let d of [-1,1]){
      box(ink,cx+d*3.541,y+.677,-.107,.369,1.451,.546);
      box(teal,cx+d*3.541,y+.101,-.137,.477,.211,.716);
    }
    fade(cx,y+.022,.217,10.69,3.29,.75);
  }
  soft('#105e69',0,-4.058,.856,15.48,1.023,.329,.05,0,0,0,'enamel');
  paint(print(2952,192,g=>type(g,'My definition nearly gave away how I’d mark the answer.',1476,92,127,2820,milk,800)),0,-4.048,1.038,14.966,.931).receiveShadow=false;
  return p=>{
    const f=1-ease(p);
    view(camera,7+f*5,-f*6,0,0,0,1+f*.083);
    for(const {g,i,bank} of doors)g.rotation.x=ease(clamp((p-.18*bank-.014*i)/.287))*1.624;
  };
}

import {sky} from './sky.js';
export function exit({M,scene,camera,story,title,day,section,assets}){
  const {box,paint,rod,fade,puff,leaf}=M;
  const {soft,tube,pot,pipe}=kit(M);
  const y=-3.66,sign=5.166;
  const sun=daylight(scene,story.runs.at(-1).to,23,-1);
  sun.position.set(-27,12,11);
  scene.background.dispose();sky(scene,true);
  title.innerHTML='From hour one, trace each<br>move with <strong>what the agent saw.</strong>';
  const qr=assets.qr;section.append(qr);
  const group=new T.Group();scene.add(group);
  const tiny=model(group);slab(tiny,day);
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
  for(let [x,z,h] of [[-10.44,2.481,4.758],[-8.993,.71,2.838],[-5.856,-.907,1.871],[.046,1.139,3.273],[9.809,.773,6.158],[-10.433,9.161,4.28]])
    tree(M,x,y,z,h);
  hedge(M,-7.253,y+.134,6.087,8.1,1.989);
  hedge(M,7.21,y+.024,6.737,7.259,1.34);
  for(let i=0;i<69;i++){
    const x=rand(-7.24,5.331),z=rand(3.27,12.64);
    leaf(pick(['#c77b37','#ffd135','#ec6b5c']),x,y+.135,z,rand(.043,.131),.027,rand(.039,.114),0,rand(0,pi));
  }
  // Bicycle leant against a pillar: metal mudguard, chain and rattan crate.
  const b=new T.Group();scene.add(b);b.position.set(-5.53,y+.052,1.85);
  const bike=model(b);
  for(let a of [-.685,.685]){
    for(let i=0;i<36;i++){
      const u=i*pi/18,v=u+pi/18;
      bike.rod(ink,[a+.412*Math.cos(u),.431+.412*Math.sin(u),0],[a+.412*Math.cos(v),.431+.412*Math.sin(v),0],.029);
      if(i%3===0)bike.rod(cream,[a,.431,0],[a+.408*Math.cos(u),.431+.408*Math.sin(u),0],.008);
    }
  }
  for(let [a,c] of [[[-.685,.431],[-.192,.896]],[[-.192,.896],[.052,.387]],[[.052,.387],[-.685,.431]],[[.052,.387],[.483,.962]],[[.483,.962],[-.192,.896]],[[.685,.431],[.39,1.198]]])
    bike.rod(fire,[...a,.045],[...c,.045],.033);
  bike.rod(ink,[-.266,1.017,0],[-.192,.896,0],.024);
  bike.box(ink,-.253,1.027,0,.289,.071,.178);
  bike.rod(ink,[.39,1.198,-.197],[.39,1.198,.239],.027);
  for(let j=0;j<4;j++)bike.box('#b47130',.767,.979+j*.068,.013,.41+j*.025,.061,.428);
  bike.finish();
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
