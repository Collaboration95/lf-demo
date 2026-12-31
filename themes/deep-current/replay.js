import * as THREE from '../../shared/three.module.min.js';
import {loadArm} from '../../shared/arm.js';
import {eye,track,strip} from './hardware.js';
const $=s=>document.querySelector(s);
const put=(id,value)=>{const target=$(id);if(target.textContent!==value)target.textContent=value;};
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit',second:'2-digit'});
const pictureOf=e=>e.frames?.find(f=>f.camera==='overhead')?.src;

async function instrument(){
  const arm=await loadArm(THREE,{
    shell:0xfff57a,servo:0x163356,finger:0xff4d45,
    material:(color,role)=>new THREE.MeshStandardMaterial({
      color,roughness:role==='shell'?.33:.46,metalness:role==='servo'?.43:.09
    })
  });
  const world=new THREE.Scene();
  const renderer=new THREE.WebGLRenderer({canvas:$('#model'),alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(930,593,false);
  const view=new THREE.OrthographicCamera(-.32,.32,.32*395/620,-.32*395/620,.02,5);
  view.position.set(-.52,.40,1.1);view.lookAt(-.177,.101,0);
  const sun=new THREE.DirectionalLight(0xfff3d6,2.6);sun.position.set(-1,2,1);
  const rim=new THREE.DirectionalLight(0x79eaff,3.3);rim.position.set(1,1,-1.2);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-.58,right:.58,bottom:-.48,top:.5,near:1,far:4.5});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.0016;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShadowMaterial({color:0x001532,opacity:.30}));
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.001;
  floor.receiveShadow=true;
  world.add(floor,arm.group,new THREE.HemisphereLight(0xf9ffff,0x85b8ff,1.55),sun,rim);
  return sample=>{
    $('#model').hidden=!sample;
    if(!sample)return;
    arm.pose(sample.slice(0,5),sample[5]);
    renderer.render(world,view);
  };
}

export async function buildReplay(story,g){
  const final=story.final.items;
  const start=final.findIndex(e=>e.id===story.final.open.id);
  // Keep each actual delivery, including looks with no intervening move.
  const excerpt=[];
  let moves=0;
  for(const e of final.slice(start)){
    excerpt.push(e);
    if(e.kind==='move')moves++;
    if(e.kind==='look'&&moves>=5)break;
  }
  const gap=[story.gap.open,...story.gap.items,story.gap.close];
  const last=final.at(-1);
  const stills=new Map();
  for(const e of [...gap,...excerpt,last]){
    const path=pictureOf(e);
    if(!path||stills.has(path))continue;
    const img=new Image();img.src='../../'+path;img.alt='Overhead view at '+e.time+' SGT';
    stills.set(path,img);
  }
  const [pose]=await Promise.all([instrument(),...[...stills.values()].map(img=>img.decode())]);
  const aperture=document.createElement('canvas');aperture.width=aperture.height=280;
  eye(aperture.getContext('2d'),140,140);
  const rail=track('M185 735 Q960 777 1735 735');
  const radius=90,spacing=(rail.L-2*radius*143/119)/story.gap.items.length;
  const r=$('#cockpit');
  const traces=new Map([...story.gap.trace,...story.final.trace].map(x=>[x.id,x]));
  let stream,version,rate,opening,group,previous,current,frame,mark,index,delivered,finished;

  function startRun(pilot){
    version=pilot?'final':'gap';
    stream=pilot?excerpt:gap;
    rate=(stream.at(-1).at-stream[0].at)/9000;
    r.classList.toggle('final',pilot);
    $('#pilot').setAttribute('aria-pressed',pilot);
    $('#replay').setAttribute('aria-pressed',!pilot);
    put('h2',story.runs.find(x=>x.id===story[version].run).label.replace(': ',' · '));
    for(const id of ['#child','#result','#opening','#closing','#checkpoint','#call','#outcome','#parent','#delivery','#picture'])put(id,'');
    put('#basis','Joint replay');
    put('#waiting','Waiting for joint feedback');
    delete $('#child').dataset.observation;
    index=0;opening=null;group=[];previous=null;current=null;mark=null;frame=null;delivered=null;finished=false;
    pose(null);
  }
  function deliver(e){
    const img=stills.get(pictureOf(e));
    $('#picture').replaceChildren(img??aperture,document.createTextNode((img?'Last look':'No saved image')+' · '+e.time));
    put('#delivery',e.time+" · "+(traces.get(e.id)?.text??(e.pictures+' picture'+(e.pictures===1?'':'s'))));
  }
  function advance(e){
    if(e.kind==='look'){
      if(!opening){opening=e;}
      else if(delivered){opening=delivered;group=[];delivered=e;}
      else delivered=e;
      deliver(e);
      return;
    }
    if(delivered){opening=delivered;group=[];delivered=null;}
    group.push(e);
    const tr=traces.get(e.id);
    put('#parent',e.script??'Model move');
    put('#child',e.time+" · "+(tr?.text??e.why));
    put('#result',(tr?.state??e.state));
    $('#child').dataset.observation=e.id;
    previous=current;mark=e.at;
    if(e.joints){
      current=[...e.joints,e.jaw??previous?.[5]];
      put('#waiting','');
    }
    put('#basis',!e.joints?'Joint replay · No new feedback':e.jaw==null?'Joint replay · Jaw held at last reading':'Joint replay');
  }
  function drawInterval(){
    g.clearRect(0,0,1920,1080);
    strip(g,rail,group,spacing,group.length,!!delivered,radius,130);
    const end=rail.at(2*radius*143/119+group.length*spacing);
    $('#opening').style.left=(rail.at(0).x-radius)+'px';
    $('#closing').style.left=(end.x-radius)+'px';
    $('#closing').style.top=(end.y+105)+'px';
    g.canvas.dataset.observations=JSON.stringify(group.map(item=>item.id));
    put('#opening',opening.time);put('#closing',delivered?.time??'');
    g.canvas.setAttribute('aria-label',opening.time+' · '+group.length+' moves'+(delivered?' · '+delivered.time:''));
  }
  function finish(){
    put('#result',group.length+(group.length===1?' move':' moves')+' between looks · '+group.at(-1).state);
    const action=version==='gap'?story.watcher?.with_meaning:story.watcher?.flying;
    if(action?.next_step){
      put('#checkpoint','Watcher '+action.at+' SGT');put('#call',action.next_step);
    }
    if(version==='final'&&stills.has(pictureOf(last))){
      $('#outcome').replaceChildren(stills.get(pictureOf(last)),document.createTextNode('End of run · '+last.time));
    }
    finished=true;
  }
  function render(ms){
    const time=Math.min(stream[0].at+rate*ms,stream.at(-1).at);
    put('#clock','Saved replay · '+clock.format(time)+' SGT · '+rate.toFixed(1)+'×');
    const before=index;
    while(index<stream.length&&stream[index].at<=time)advance(stream[index++]);
    if(before!==index)drawInterval();
    if(current){
      const mix=previous&&index<stream.length?Math.min(1,(time-mark)/(rate*82)):1;
      const next=mix===1?current:current.map((v,i)=>previous[i]+(v-previous[i])*mix);
      if(frame!==next){pose(next);frame=next;}
    }
    const end=index===stream.length;
    if(end&&!finished)finish();
    return end;
  }
  return {startRun,render};
}
