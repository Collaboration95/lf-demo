import * as T from 'three';
import {pi,pick,rand} from './model.js';
import {kit,daylight,view,print,type,ink,teal,milk,cream,fire,clamp,ease} from './kit.js';
import {fill} from './words.js';

export function notice({M,scene,camera,talk,words,title}){
  const {box,paint,fade}=M;
  const {tiles,soft,tube,pot,pipe}=kit(M);
  words.title.forEach(line=>{
    const half=document.createElement('span');
    half.textContent=line;half.className='fit';
    title.append(half);
  });
  daylight(scene,talk.scripts.at(-1).time,14,-1);
  view(camera,4);
  const y=-4.95;
  box('#ffdfac',0,0,-1.84,32,15,.7);
  tiles(-16,y,-1.47,32,6.9,.68,['#99cfba','#85c6b0','#87ccb6']);
  box(teal,0,2,-1.33,28,.115,.17);
  box(cream,0,y-.11,0,30,.22,15);
  for(let d of [-1,1]){
    pipe(cream,[[d*9.3,y,-1.12],[d*9.3,7,-1.12]],.118);
    for(let j=-4;j<5;j+=2)tube(teal,d*9.3,j,-1.12,.16,.128);
    pot(d*9.51,y,.334,1.37,'#d16a3b',true);
    pot(d*8.44,y,1.227,.621,teal);
    fade(d*8.4,y+.02,.485,3.2,1.6,.52);
  }
  // A cork board and two vertical brass letter racks. No data is hidden
  // under the next envelope. The front edges act as staff lines.
  soft(ink,0,-.121,-.968,17.57,7.61,.815,.138);
  soft('#136569',0,-.121,-.494,17.33,7.46,.171,.105);
  box('#c37a40',-4.25,-.12,-.336,8.31,7.068,.122);
  for(let i=0;i<1580;i++){
    box(pick(['#b86b37','#de9c5d','#da9756']),rand(-8.35,-.147),rand(-3.63,3.37),-.268,rand(.01,.113),.013,.006,0,0,rand(-.7,.7),false);
  }
  for(let i=0;i<3;i++)soft('#cd954f',-.068+i*4.279,-.109,-.146,.122,7.165,.543,.054);
  soft(teal,0,3.68,-.699,17.83,.17,1.71,.066);
  box('#ffce7e',0,3.566,.11,17.56,.066,.09);
  for(const [i,ask] of talk.asks.entries()){
    const x=-4.25+rand(-.106,.115),yy=2.853-i*.985;
    const a=rand(-.013,.013);
    const p=new T.Mesh(new T.BoxGeometry(7.712,.868,.039),new T.MeshStandardMaterial({color:i%2?'#fff1b2':'#fffbe0'}));
    scene.add(p);p.position.set(x,yy,-.183);p.rotation.z=a;p.castShadow=true;
    const label=paint(print(1540,174,g=>{
      type(g,fill(words.ask,ask),770,88,103,1370,ink,900);
    }),x,yy,-.153,7.678,.865);
    label.rotation.z=a;label.receiveShadow=false;
    const px=x+(i%2?1:-1)*3.64;
    tube('#8a4525',px,yy+.29,-.102,.047,.139,pi/2);
    tube(i%3?fire:teal,px,yy+.29,-.021,.097,.062,pi/2);
  }
  const letters=[];
  const rows=Math.ceil(talk.scripts.length/2);
  for(const [i,script] of talk.scripts.entries()){
    const x=2.078+Math.floor(i/rows)*4.28,yy=3.127-(i%rows)*.407;
    const group=new T.Group();scene.add(group);group.position.set(x,yy,.146);
    const page=new T.Mesh(new T.BoxGeometry(3.975,.384,.125),new T.MeshStandardMaterial({color:i%2?'#fff9e2':'#ffdf9b'}));
    group.add(page);page.castShadow=true;
    const c=print(1000,96,g=>{
      g.fillStyle=i<talk.runs[0].scripts?'#008080':'#d54618';g.fillRect(4,3,19,90);
      g.textAlign='left';
      type(g,fill(words.file,script),59,48,76,914,ink,800);
    });
    const text=paint(c,0,0,.071,3.96,.376);
    text.receiveShadow=false;group.add(text);
    letters.push({group,x,yy});
  }
  const total={scripts:talk.scripts.length,blocks:talk.runs.filter(r=>r.scripts).reduce((n,r)=>n+r.blocks,0)};
  soft(ink,0,-4.256,.414,14.372,1.173,.291,.072,0,0,0,'enamel');
  paint(print(2850,228,g=>type(g,fill(words.totals,total),1425,116,174,2692,milk)),0,-4.256,.577,14.22,1.131).receiveShadow=false;
  return p=>{
    for(let [i,{group,x,yy}] of letters.entries()){
      const f=1-ease(clamp((p-.79*i/letters.length)/.211));
      group.visible=f<1;
      group.position.set(x+.75*f,yy+.67*f,.146+2*f);
      group.rotation.set(-1.27*f,0,-.086*f);
    }
  };
}
